/**
 * Page side of the shoot: places the app's own camera from angles that make sense for a shot. Installed with
 * `addInitScript`; needs `?e2e` (the shell then exposes its controls, clock and renderer, src/app/main.ts).
 */
export interface Pose {
  /**
   * What the angles are measured from, around the followed object (else the view's body):
   * - `local`: on or above a surface; `el` above its horizon, `az` clockwise from north;
   * - `sun`: `az` from the direction of the Sun (0 = fully lit, 90 = half lit), `el` above the J2000 equator;
   * - `geo`: `az` longitude, `el` latitude in the scene's frame;
   * - `jupiter`: 0, 0 puts the object right in front of Jupiter.
   */
  readonly frame: 'local' | 'sun' | 'geo' | 'jupiter';
  readonly az: number;
  readonly el: number;
  readonly distKm: number;
  readonly roll?: number;
}

interface Shell {
  controls: {
    state: {
      targetKm: number[];
      distanceKm: number;
      orientation: { x: number; y: number; z: number; w: number };
    };
    followedKm?: number[];
    constrain(s: unknown): void;
    setState(s: unknown): void;
  };
  clock: { jumpTo(d: Date): void; setRate(r: number): void };
  sky: { requestDetail(): void; mesh: unknown };
  view: () => unknown;
  renderer: {
    scene: { traverse(f: (o: unknown) => void): void };
    adaptive: { record: () => undefined };
    applyPixelRatio(r: number): void;
    resize(): void;
  };
}

export function installDirector(): void {
  type V = [number, number, number];
  const w = window as unknown as Record<string, unknown> & { __perigeeShell?: Shell };
  const rad = Math.PI / 180;
  const norm = (a: V): V => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const cross = (a: V, b: V): V => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const mix = (a: V, x: number, b: V, y: number, c: V, z: number): V => [
    a[0] * x + b[0] * y + c[0] * z,
    a[1] * x + b[1] * y + c[1] * z,
    a[2] * x + b[2] * y + c[2] * z,
  ];
  const sunFrom = (target: V): V => {
    // Heliocentric scene (solar view): the Sun is at the origin.
    if (Math.hypot(...target) > 1e7) return norm([-target[0], -target[1], -target[2]]);
    let found: V | undefined;
    w.__perigeeShell?.renderer.scene.traverse((o) => {
      const u = (
        o as { material?: { uniforms?: Record<string, { value: { x: number; y: number; z: number } }> } }
      ).material?.uniforms;
      const v = u?.['sunDirection']?.value ?? u?.['uSunDirection']?.value;
      if (!found && v) found = [v.x, v.y, v.z];
    });
    return norm(found ?? [1, 0, 0]);
  };

  w['__pose'] = (p: Pose, cut = false): void => {
    const c = w.__perigeeShell?.controls;
    if (!c) return;
    const target = [...(c.followedKm ?? c.state.targetKm)] as V;
    const pole: V = [0, 0, 1];
    let up: V;
    let fwd: V;
    let side: V;
    if (p.frame === 'local') {
      up = norm(target);
      side = norm(cross(pole, up));
      fwd = cross(up, side);
    } else if (p.frame === 'jupiter') {
      const j = view().planets?.find((x) => x.info.id === 'jupiter')?.scene ?? [0, 0, 0];
      fwd = norm([target[0] - j[0], target[1] - j[1], target[2] - j[2]]);
      side = norm(cross(pole, fwd));
      up = cross(fwd, side);
    } else if (p.frame === 'sun') {
      up = pole;
      const s = sunFrom(target);
      fwd = norm([s[0], s[1], 0]);
      side = cross(up, fwd);
    } else {
      up = pole;
      fwd = [1, 0, 0];
      side = [0, 1, 0];
    }
    const ce = Math.cos(p.el * rad);
    const se = Math.sin(p.el * rad);
    const ca = Math.cos(p.az * rad);
    const sa = Math.sin(p.az * rad);
    const z = norm(mix(fwd, ce * ca, side, ce * sa, up, se));
    // The derivative of the direction with the elevation: a camera "up" without a singularity overhead.
    let y = norm(mix(fwd, -se * ca, side, -se * sa, up, ce));
    let x = cross(y, z);
    if (p.roll) {
      const cr = Math.cos(p.roll * rad);
      const sr = Math.sin(p.roll * rad);
      const x2 = mix(x, cr, y, sr, z, 0);
      y = mix(x, -sr, y, cr, z, 0);
      x = x2;
    }
    // Rotation matrix (columns x, y, z) to quaternion.
    const m = [x, y, z] as const;
    const tr = m[0][0] + m[1][1] + m[2][2];
    let q: [number, number, number, number];
    if (tr > 0) {
      const s = 2 * Math.sqrt(tr + 1);
      q = [(m[1][2] - m[2][1]) / s, (m[2][0] - m[0][2]) / s, (m[0][1] - m[1][0]) / s, s / 4];
    } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
      const s = 2 * Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]);
      q = [s / 4, (m[1][0] + m[0][1]) / s, (m[2][0] + m[0][2]) / s, (m[1][2] - m[2][1]) / s];
    } else if (m[1][1] > m[2][2]) {
      const s = 2 * Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]);
      q = [(m[1][0] + m[0][1]) / s, s / 4, (m[2][1] + m[1][2]) / s, (m[2][0] - m[0][2]) / s];
    } else {
      const s = 2 * Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]);
      q = [(m[2][0] + m[0][2]) / s, (m[2][1] + m[1][2]) / s, s / 4, (m[0][1] - m[1][0]) / s];
    }
    const state = {
      targetKm: target,
      distanceKm: p.distKm,
      orientation: { x: q[0], y: q[1], z: q[2], w: q[3] },
    };
    // `constrain` keeps the move a move, so the warp effect sees the camera's speed; `setState` is a cut.
    if (cut) c.setState(state);
    else c.constrain(state);
  };

  /** Draws at the output's full resolution, whatever the quality tier's cap and the time a frame takes. */
  w['__sharp'] = (ratio: number): void => {
    const r = w.__perigeeShell?.renderer;
    if (!r) return;
    r.adaptive.record = () => undefined;
    r.applyPixelRatio(ratio);
    r.resize();
  };

  interface Markers {
    points: { visible: boolean; material: { size: number } };
    setPosition(i: number, x: number, y: number, z: number): void;
    hide(i: number): void;
  }
  /** Parts of the views the film holds or hurries (private in the app: the names are checked below). */
  interface Parts {
    earth?: { requestDetail(): void };
    surface?: { requestDetail(): void };
    siteMarkers?: Markers;
    sites?: { id: string }[];
    planets?: { info: { id: string }; scene?: V }[];
    selection?: { site?: { id: string } };
    traverseBuiltMs?: number;
    groundCheckedMs?: number;
    siteModelDue?: () => boolean;
    terrain?: { refinePx: number; fadeValue: number };
    sceneModel?: { high?: object; entry?: { high?: { minPx: number } } };
  }
  const view = (): Parts => (w.__perigeeShell?.view() ?? {}) as Parts;

  /** The finest maps the site has, wherever the camera is; then the widths of the maps now drawn. */
  w['__detail'] = (): { maps: number[]; high: boolean } => {
    const v = view();
    w.__perigeeShell?.sky.requestDetail();
    v.earth?.requestDetail?.();
    v.surface?.requestDetail?.();
    // The full-quality model stays until it is small (150 px on the site: the change would show).
    if (v.sceneModel?.entry?.high) v.sceneModel.entry.high.minPx = 90;
    const maps = new Set<number>();
    w.__perigeeShell?.renderer.scene.traverse((o) => {
      const m = (
        o as {
          material?: {
            map?: { image?: { width?: number } };
            uniforms?: Record<string, { value?: { image?: { width?: number } } }>;
          };
        }
      ).material;
      for (const t of [m?.map, ...Object.values(m?.uniforms ?? {}).map((u) => u.value)])
        if ((t?.image?.width ?? 0) >= 2048) maps.add(t?.image?.width ?? 0);
    });
    return { maps: [...maps], high: v.sceneModel?.high !== undefined };
  };

  /**
   * Before each redraw: only the selected site keeps its marker, its path is laid again on the ground of this very
   * frame (the app does so every 1.5 s: it was seen to jump), terrain is refined to the film's resolution.
   */
  w['__ground'] = (): void => {
    const v = view();
    const own = v.siteMarkers;
    if (!own || !v.sites) return;
    if (!Object.hasOwn(own, 'setPosition')) {
      const place = own.setPosition.bind(own);
      own.setPosition = (i, x, y, z) => {
        if (v.sites?.[i]?.id === v.selection?.site?.id) place(i, x, y, z);
        else own.hide(i);
      };
      v.siteModelDue = () => true;
    }
    v.traverseBuiltMs = -1e9;
    v.groundCheckedMs = -1e9;
    if (!v.terrain) return;
    v.terrain.refinePx = 2.5;
    // Faded in within a third of a second: the dive is fast, and the fade's dither shows.
    if (v.terrain.fadeValue > 0) v.terrain.fadeValue = Math.min(1, v.terrain.fadeValue + 0.025);
  };

  /** Screen-sized points scaled, once: the waypoint markers, the satellites and the selection reticle. */
  w['__markers'] = (markers: number, dots: number, reticle: number): void => {
    w.__perigeeShell?.renderer.scene.traverse((o) => {
      const m = o as {
        isPoints?: boolean;
        userData: Record<string, unknown>;
        material?: { type: string; size?: number; uniforms?: { uSize?: { value: number } } };
      };
      if (!m.isPoints || !m.material || m.userData['scaled']) return;
      // Shaders of the app: the reticle (24 px) or the satellites (3 px).
      const size = m.material.uniforms?.uSize;
      if (size) {
        m.userData['scaled'] = true;
        size.value *= size.value > 10 ? reticle : dots;
        return;
      }
      if (m.material.type !== 'PointsMaterial' || !m.material.size) return;
      m.userData['scaled'] = true;
      m.material.size *= markers;
    });
  };

  /** Leaves orbits, trajectories and selection marks out of the picture (layer mask 0: the views keep updating them). */
  w['__noLines'] = (points: boolean): void => {
    w.__perigeeShell?.renderer.scene.traverse((o) => {
      const part = o as {
        isLine?: boolean;
        isSprite?: boolean;
        isPoints?: boolean;
        layers: { mask: number };
      };
      if (part.isLine || part.isSprite || (points && part.isPoints)) part.layers.mask = 0;
    });
  };

  /** Picks a rate in the time bar (its buttons, or the phone layout's list); returns the control's centre. */
  w['__rate'] = (rate: number, pick: boolean): [number, number] | undefined => {
    const shown = (e: HTMLElement | null): boolean => Boolean(e?.offsetParent);
    const button = document.querySelector<HTMLElement>(`.time-control [data-rate="${rate}"]`);
    const select = document.querySelector<HTMLSelectElement>('.time-control .rate-select');
    const el = shown(button) ? button : select;
    if (!el) return undefined;
    if (pick && el === button) el.click();
    if (pick && el === select && select) {
      select.value = String(rate);
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  };

  /** A drawn pointer for the scenes with the interface (CSS px); `press` 0–1 shows the click. */
  w['__cursor'] = (x: number, y: number, press: number, opacity: number): void => {
    let el = document.getElementById('trailer-cursor');
    if (!el) {
      el = document.createElement('div');
      el.id = 'trailer-cursor';
      el.innerHTML =
        '<i></i><svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 11.2-6.6.9L16 21l-3 1.4-3.4-7L4 19.8z" fill="#fff" stroke="#02050a" stroke-width="1.4" stroke-linejoin="round"/></svg>';
      document.body.append(el);
    }
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;opacity:${opacity};z-index:2147483647;pointer-events:none`;
    const ring = el.firstElementChild as HTMLElement;
    ring.style.cssText = `position:absolute;left:4px;top:2px;width:44px;height:44px;margin:-22px;border-radius:50%;border:2.5px solid #9fe6ff;box-sizing:border-box;transform:scale(${0.3 + press * 0.9});opacity:${press > 0 && press < 1 ? 1 - press : 0}`;
  };
}
