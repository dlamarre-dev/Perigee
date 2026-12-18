/**
 * A flat panel of the headset interface: a plane in the tracking space (metres) carrying a canvas painted in the
 * site's HUD style (chamfered translucent panel, cyan accents, Rajdhani titles, Saira text: src/styles/tokens.css).
 * Painted in immediate mode: each repaint lays out its widgets again and keeps their rectangles, so a controller
 * ray's hit (texture coordinates) finds the widget under it. Repainted only when its content or hover changes.
 */
import {
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Vector2,
} from 'three';

/** Canvas pixels per metre: about one pixel of a Quest 3 eye per pixel at arm's length. */
const PX_PER_M = 1400;

export const XR_THEME = {
  panelTop: 'rgba(12, 22, 34, 0.92)',
  panelBottom: 'rgba(5, 11, 19, 0.92)',
  text: '#dbe8f3',
  muted: '#93a8bb',
  accent: '#5ad7ff',
  accentStrong: '#9fe6ff',
  accentSoft: 'rgba(90, 215, 255, 0.14)',
  accentHover: 'rgba(90, 215, 255, 0.28)',
  live: '#4be3a0',
  paused: '#ffb020',
  danger: '#ff7a6b',
  font: "'Saira Semi Condensed', system-ui, sans-serif",
  display: "'Rajdhani', 'Saira Semi Condensed', system-ui, sans-serif",
} as const;

/** Drawn above the scene (no depth test), after everything else. */
export const XR_UI_RENDER_ORDER = 2e9;

const PAD = 26;
/** Indentation of a nested list entry (canvas px). */
const INDENT_PX = 40;
const CUT = 22;
const LINE = 1.3;

export interface XrWidget {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly run: () => void;
}

export interface ButtonSpec {
  readonly id: string;
  readonly label: string;
  readonly run: () => void;
  readonly active?: boolean;
  readonly disabled?: boolean;
  /** Relative width in its row (1 by default). */
  readonly weight?: number;
  readonly tone?: 'live' | 'paused' | 'danger';
}

export interface ItemSpec {
  readonly id: string;
  readonly name: string;
  readonly detail?: string;
  readonly current?: boolean;
  readonly run: () => void;
  /** A checkbox before the item (visibility of a mission). */
  readonly check?: { readonly checked: boolean; readonly run: () => void };
  /** Indentation levels (a planet's moons under it). */
  readonly indent?: number;
}

/**
 * Immediate-mode layout, top to bottom. Coordinates are canvas pixels; the body scrolls, the header does not.
 */
export class XrPainter {
  y: number;
  readonly width: number;

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly panel: XrPanel,
    private readonly offsetY: number,
    private readonly clip: { readonly top: number; readonly bottom: number },
    top: number,
  ) {
    this.width = ctx.canvas.width;
    this.y = top;
  }

  private visible(y: number, h: number): boolean {
    const sy = y - this.offsetY;
    return sy + h > this.clip.top && sy < this.clip.bottom;
  }

  private widget(id: string, x: number, y: number, w: number, h: number, run: () => void): void {
    const sy = y - this.offsetY;
    const top = Math.max(sy, this.clip.top);
    const bottom = Math.min(sy + h, this.clip.bottom);
    if (bottom > top) this.panel.addWidget({ id, x, y: top, w, h: bottom - top, run });
  }

  private font(size: number, weight: number, display = false): void {
    this.ctx.font = `${weight} ${size}px ${display ? XR_THEME.display : XR_THEME.font}`;
  }

  /** Wraps text to the width; returns the lines. */
  private wrap(text: string, maxW: number): string[] {
    const lines: string[] = [];
    for (const paragraph of text.split('\n')) {
      let line = '';
      for (const word of paragraph.split(/\s+/)) {
        if (!word) continue;
        const test = line ? `${line} ${word}` : word;
        if (this.ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = word;
        } else line = test;
      }
      lines.push(line);
    }
    return lines;
  }

  private fitText(text: string, maxW: number): string {
    if (this.ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 1 && this.ctx.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
    return `${s}…`;
  }

  gap(px = 10): void {
    this.y += px;
  }

  title(text: string): void {
    this.font(40, 700, true);
    const c = this.ctx;
    if (this.visible(this.y, 46)) {
      c.fillStyle = XR_THEME.accent;
      c.shadowColor = 'rgba(90, 215, 255, 0.45)';
      c.shadowBlur = 10;
      c.textBaseline = 'top';
      c.fillText(this.fitText(text.toUpperCase(), this.width - 2 * PAD), PAD, this.y - this.offsetY);
      c.shadowBlur = 0;
    }
    this.y += 50;
  }

  heading(text: string): void {
    this.y += 6;
    this.font(26, 700, true);
    const c = this.ctx;
    if (this.visible(this.y, 30)) {
      c.fillStyle = XR_THEME.accentStrong;
      c.textBaseline = 'top';
      c.fillText(this.fitText(text.toUpperCase(), this.width - 2 * PAD), PAD, this.y - this.offsetY);
      c.fillStyle = 'rgba(90, 215, 255, 0.35)';
      c.fillRect(PAD, this.y - this.offsetY + 30, this.width - 2 * PAD, 1.5);
    }
    this.y += 38;
  }

  text(text: string, options: { muted?: boolean; size?: number; color?: string } = {}): void {
    const size = options.size ?? 24;
    this.font(size, 400);
    const lh = Math.round(size * LINE);
    const c = this.ctx;
    c.fillStyle = options.color ?? (options.muted ? XR_THEME.muted : XR_THEME.text);
    c.textBaseline = 'top';
    for (const line of this.wrap(text, this.width - 2 * PAD)) {
      if (this.visible(this.y, lh)) c.fillText(line, PAD, this.y - this.offsetY);
      this.y += lh;
    }
    this.y += 4;
  }

  /** A picture across the width (never cropped), at most `maxH` canvas pixels tall. */
  picture(source: CanvasImageSource, width: number, height: number, maxH = 420): void {
    const maxW = this.width - 2 * PAD;
    const k = Math.min(maxW / width, maxH / height);
    const w = width * k;
    const h = height * k;
    if (this.visible(this.y, h)) {
      this.ctx.drawImage(source, PAD + (maxW - w) / 2, this.y - this.offsetY, w, h);
    }
    this.y += h + 10;
  }

  /** Label / value rows, the label column a third of the width. */
  rows(rows: readonly (readonly [string, string])[]): void {
    const c = this.ctx;
    const labelW = Math.round((this.width - 2 * PAD) * 0.36);
    const valueX = PAD + labelW + 12;
    const valueW = this.width - PAD - valueX;
    for (const [label, value] of rows) {
      this.font(22, 500);
      const labelLines = this.wrap(label, labelW);
      this.font(24, 500);
      const valueLines = this.wrap(value, valueW);
      const lh = 31;
      const h = Math.max(labelLines.length, valueLines.length) * lh + 6;
      if (this.visible(this.y, h)) {
        c.textBaseline = 'top';
        this.font(22, 500);
        c.fillStyle = XR_THEME.muted;
        labelLines.forEach((l, i) => c.fillText(l, PAD, this.y - this.offsetY + 2 + i * lh));
        this.font(24, 500);
        c.fillStyle = XR_THEME.text;
        valueLines.forEach((l, i) => c.fillText(l, valueX, this.y - this.offsetY + i * lh));
        c.fillStyle = 'rgba(147, 168, 187, 0.15)';
        c.fillRect(PAD, this.y - this.offsetY + h - 3, this.width - 2 * PAD, 1);
      }
      this.y += h;
    }
    this.y += 6;
  }

  /** A row of buttons sharing the width. */
  buttons(specs: readonly ButtonSpec[], height = 54): void {
    const shown = specs.filter(Boolean);
    if (shown.length === 0) return;
    const gap = 10;
    const total = shown.reduce((s, b) => s + (b.weight ?? 1), 0);
    const free = this.width - 2 * PAD - gap * (shown.length - 1);
    let x = PAD;
    for (const b of shown) {
      const w = (free * (b.weight ?? 1)) / total;
      this.button(b, x, this.y, w, height);
      x += w + gap;
    }
    this.y += height + 10;
  }

  private button(b: ButtonSpec, x: number, y: number, w: number, h: number): void {
    const c = this.ctx;
    if (this.visible(y, h)) {
      const sy = y - this.offsetY;
      const hovered = this.panel.hoverId === b.id && !b.disabled;
      const toneColor =
        b.tone === 'live'
          ? XR_THEME.live
          : b.tone === 'paused'
            ? XR_THEME.paused
            : b.tone === 'danger'
              ? XR_THEME.danger
              : XR_THEME.accent;
      chamfer(c, x, sy, w, h, 10);
      c.fillStyle = b.active
        ? 'rgba(90, 215, 255, 0.32)'
        : hovered
          ? XR_THEME.accentHover
          : XR_THEME.accentSoft;
      c.fill();
      c.lineWidth = b.active || hovered ? 2.5 : 1.5;
      c.strokeStyle = b.disabled ? 'rgba(147, 168, 187, 0.3)' : toneColor;
      c.stroke();
      this.font(26, 600, true);
      c.fillStyle = b.disabled ? 'rgba(147, 168, 187, 0.5)' : b.active ? '#ffffff' : XR_THEME.text;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(this.fitText(b.label.toUpperCase(), w - 12), x + w / 2, sy + h / 2 + 1);
      c.textAlign = 'left';
    }
    if (!b.disabled) this.widget(b.id, x, y, w, h, b.run);
  }

  /** A list entry (mission, site, planet…), with an optional visibility checkbox. */
  item(spec: ItemSpec): void {
    const c = this.ctx;
    const h = spec.detail ? 66 : 50;
    const checkW = spec.check ? 52 : 0;
    const x = PAD + checkW + (spec.indent ?? 0) * INDENT_PX;
    const w = this.width - PAD - x;
    if (this.visible(this.y, h)) {
      const sy = this.y - this.offsetY;
      if (spec.check) {
        checkbox(
          c,
          PAD + 4,
          sy + h / 2 - 17,
          34,
          spec.check.checked,
          this.panel.hoverId === `${spec.id}:check`,
        );
      }
      const hovered = this.panel.hoverId === spec.id;
      if (spec.current || hovered) {
        chamfer(c, x, sy + 2, w, h - 4, 8);
        c.fillStyle = spec.current ? 'rgba(90, 215, 255, 0.24)' : XR_THEME.accentSoft;
        c.fill();
        if (spec.current) {
          c.fillStyle = XR_THEME.accent;
          c.fillRect(x, sy + 6, 4, h - 12);
        }
      }
      c.textBaseline = 'top';
      this.font(25, 500);
      c.fillStyle = XR_THEME.text;
      c.fillText(this.fitText(spec.name, w - 24), x + 14, sy + 9);
      if (spec.detail) {
        this.font(20, 400);
        c.fillStyle = XR_THEME.muted;
        c.fillText(this.fitText(spec.detail, w - 24), x + 14, sy + 39);
      }
    }
    if (spec.check) this.widget(`${spec.id}:check`, PAD, this.y, checkW, h, spec.check.run);
    this.widget(spec.id, x, this.y, w, h, spec.run);
    this.y += h + 2;
  }

  /** A checkbox and its label. */
  check(id: string, label: string, checked: boolean, run: () => void): void {
    const c = this.ctx;
    const h = 50;
    if (this.visible(this.y, h)) {
      const sy = this.y - this.offsetY;
      checkbox(c, PAD + 4, sy + 8, 34, checked, this.panel.hoverId === id);
      this.font(24, 500);
      c.fillStyle = XR_THEME.text;
      c.textBaseline = 'middle';
      c.fillText(this.fitText(label, this.width - 2 * PAD - 56), PAD + 54, sy + 25);
    }
    this.widget(id, PAD, this.y, this.width - 2 * PAD, h, run);
    this.y += h + 2;
  }
}

function chamfer(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cut: number): void {
  c.beginPath();
  c.moveTo(x + cut, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w, y + h - cut);
  c.lineTo(x + w - cut, y + h);
  c.lineTo(x, y + h);
  c.lineTo(x, y + cut);
  c.closePath();
}

function checkbox(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  on: boolean,
  hover: boolean,
): void {
  c.lineWidth = 2;
  c.strokeStyle = XR_THEME.accent;
  c.fillStyle = hover ? XR_THEME.accentHover : 'rgba(0, 0, 0, 0.25)';
  c.fillRect(x, y, s, s);
  c.strokeRect(x, y, s, s);
  if (on) {
    c.strokeStyle = XR_THEME.accentStrong;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + s * 0.22, y + s * 0.52);
    c.lineTo(x + s * 0.43, y + s * 0.74);
    c.lineTo(x + s * 0.8, y + s * 0.28);
    c.stroke();
  }
}

export interface XrPanelContent {
  /** Painted at the top, not scrolled. */
  readonly header?: (p: XrPainter) => void;
  readonly body: (p: XrPainter) => void;
}

export class XrPanel {
  readonly mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;
  private readonly texture: CanvasTexture;
  private widgets: XrWidget[] = [];
  hoverId: string | undefined;
  private scrollPx = 0;
  private contentPx = 0;
  private bodyTop = 0;
  private dirty = true;

  constructor(
    readonly widthM: number,
    readonly heightM: number,
    private readonly content: XrPanelContent,
  ) {
    this.canvas.width = Math.round(widthM * PX_PER_M);
    this.canvas.height = Math.round(heightM * PX_PER_M);
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.magFilter = LinearFilter;
    this.texture.anisotropy = 4;
    const material = new MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
      toneMapped: false,
    });
    this.mesh = new Mesh(new PlaneGeometry(widthM, heightM), material);
    this.mesh.renderOrder = XR_UI_RENDER_ORDER;
    this.mesh.frustumCulled = false;
    this.mesh.userData['xrPanel'] = this;
  }

  /** Called by the painter for each widget laid out. */
  addWidget(w: XrWidget): void {
    this.widgets.push(w);
  }

  /** Asks for a repaint at the next `refresh`. */
  invalidate(): void {
    this.dirty = true;
  }

  get visible(): boolean {
    return this.mesh.visible;
  }

  set visible(v: boolean) {
    this.mesh.visible = v;
  }

  /** Repaints when needed (content changed, hover moved, scrolled). */
  refresh(): void {
    if (!this.dirty) return;
    this.dirty = false;
    this.paint();
  }

  private paint(): void {
    const c = this.ctx;
    const { width: W, height: H } = this.canvas;
    c.clearRect(0, 0, W, H);
    // Panel: vertical gradient, chamfered top-left and bottom-right corners, accent brackets.
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, XR_THEME.panelTop);
    g.addColorStop(1, XR_THEME.panelBottom);
    chamfer(c, 1, 1, W - 2, H - 2, CUT);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(90, 215, 255, 0.35)';
    c.lineWidth = 1.5;
    c.stroke();
    c.strokeStyle = XR_THEME.accent;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(2, CUT + 40);
    c.lineTo(2, CUT);
    c.lineTo(CUT, 2);
    c.lineTo(CUT + 60, 2);
    c.moveTo(W - 2, H - CUT - 40);
    c.lineTo(W - 2, H - CUT);
    c.lineTo(W - CUT, H - 2);
    c.lineTo(W - CUT - 60, H - 2);
    c.stroke();

    this.widgets = [];
    const full = { top: 0, bottom: H };
    let top = PAD;
    if (this.content.header) {
      const header = new XrPainter(c, this, 0, full, top);
      this.content.header(header);
      top = header.y;
    }
    this.bodyTop = top;
    const clip = { top, bottom: H - PAD * 0.5 };
    c.save();
    c.beginPath();
    c.rect(0, clip.top, W, clip.bottom - clip.top);
    c.clip();
    const maxScroll = (): number => Math.max(0, this.contentPx - (clip.bottom - clip.top));
    this.scrollPx = Math.min(this.scrollPx, maxScroll());
    const body = new XrPainter(c, this, this.scrollPx, clip, top);
    this.content.body(body);
    c.restore();
    this.contentPx = body.y - top;
    if (this.scrollPx > maxScroll()) {
      this.scrollPx = maxScroll();
      this.dirty = true;
    }
    // Scroll bar.
    const viewPx = clip.bottom - clip.top;
    if (this.contentPx > viewPx) {
      const barH = Math.max(40, (viewPx * viewPx) / this.contentPx);
      const barY = clip.top + (this.scrollPx / (this.contentPx - viewPx)) * (viewPx - barH);
      c.fillStyle = 'rgba(90, 215, 255, 0.45)';
      c.fillRect(W - 9, barY, 4, barH);
    }
    this.texture.needsUpdate = true;
  }

  widgetById(id: string): XrWidget | undefined {
    return this.widgets.find((w) => w.id === id);
  }

  /** Widget under texture coordinates (a ray's hit). */
  widgetAt(uv: Vector2): XrWidget | undefined {
    const x = uv.x * this.canvas.width;
    const y = (1 - uv.y) * this.canvas.height;
    return this.widgets.find((w) => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h);
  }

  setHover(id: string | undefined): void {
    if (id === this.hoverId) return;
    this.hoverId = id;
    this.dirty = true;
  }

  /** Scrolls the body by canvas pixels (positive: down). */
  scrollBy(px: number): void {
    const viewPx = this.canvas.height - PAD * 0.5 - this.bodyTop;
    const next = Math.max(0, Math.min(this.scrollPx + px, Math.max(0, this.contentPx - viewPx)));
    if (next === this.scrollPx) return;
    this.scrollPx = next;
    this.dirty = true;
  }

  scrollToTop(): void {
    if (this.scrollPx === 0) return;
    this.scrollPx = 0;
    this.dirty = true;
  }

  dispose(): void {
    this.texture.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
