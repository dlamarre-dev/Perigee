/**
 * What the site alone cannot show: a browser window with the extension's real side panel, and a phone held up in a
 * room for mixed reality. Pages served locally; the panel is `extension/dist`, the app inside is the running site.
 *
 * Downloads (once, into the output directory, never committed): IWER, Meta's WebXR emulator (MIT), which stands in
 * for the headset, and a 360° photograph of a room from Poly Haven (CC0).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize } from 'node:path';
import sharp from 'sharp';
import type { Format, Lang, Scene } from './scenes';

export const STAGE_PORT = 5181;
const STAGE = `http://localhost:${STAGE_PORT}/`;
const IWER = 'iwer@2.10.0';
const ROOM = 'brown_photostudio_04';
const EXTENSION = 'extension/dist';

export async function fetchProps(out: string): Promise<{ iwer: string; room: string }> {
  const dir = join(out, 'vendor');
  mkdirSync(join(dir, 'iwer'), { recursive: true });
  const iwer = join(dir, 'iwer', 'build', 'iwer.min.js');
  if (!existsSync(iwer)) {
    execFileSync('npm', ['pack', IWER, '--silent'], { cwd: dir, shell: true });
    execFileSync('tar', ['xzf', `${IWER.replace('@', '-')}.tgz`, '-C', 'iwer', '--strip-components=1'], {
      cwd: dir,
    });
  }
  const room = join(dir, `${ROOM}-8k.jpg`);
  if (!existsSync(room)) {
    const r = await fetch(`https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/${ROOM}.jpg`);
    if (!r.ok) throw new Error(`room: HTTP ${r.status}`);
    const jpg = await sharp(Buffer.from(await r.arrayBuffer()), { limitInputPixels: false })
      .resize(8192, 4096)
      .jpeg({ quality: 92 })
      .toBuffer();
    writeFileSync(room, jpg);
  }
  return { iwer, room };
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

/** Serves the composed pages, the room and the built extension. */
export async function startStage(room: string, site: string): Promise<Server> {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', STAGE);
    const send = (type: string, body: string | Buffer): void =>
      void res.writeHead(200, { 'content-type': type }).end(body);
    if (url.pathname === '/room.jpg') return send('image/jpeg', readFileSync(room));
    const lang = (url.searchParams.get('lang') ?? 'en') as Lang;
    const app = url.searchParams.get('app') ?? '';
    if (url.pathname === '/window')
      return send(
        'text/html; charset=utf-8',
        windowPage(lang, url.searchParams.get('slots') ?? '', site, url.searchParams.get('format') as Format),
      );
    if (url.pathname === '/phone')
      return send(
        'text/html; charset=utf-8',
        phonePage(`${site}?${app}`, url.searchParams.get('format') as Format),
      );
    const file = normalize(join(EXTENSION, decodeURIComponent(url.pathname)));
    if (!file.startsWith(normalize(EXTENSION)) || !existsSync(file)) return void res.writeHead(404).end();
    send(TYPES[extname(file)] ?? 'application/octet-stream', readFileSync(file));
  });
  await new Promise<void>((resolve) => server.listen(STAGE_PORT, resolve));
  return server;
}

/** Address of a scene: the site itself, or a stage page around it. */
export function sceneUrl(scene: Scene, site: string, lang: Lang, format: Format): string {
  const app = `${scene.query}&lang=${lang}&t=${scene.time}&quality=high&e2e`;
  if (scene.stage === 'window')
    return `${STAGE}window?lang=${lang}&format=${format}&slots=${encodeURIComponent(scene.query)}`;
  if (scene.stage === 'phone') return `${STAGE}phone?format=${format}&app=${encodeURIComponent(app)}`;
  return `${site}?${app}`;
}

const icon = (d: string, size = 16): string =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

/** A neutral browser window on a page of text, the extension's side panel sliding in at the right. */
function windowPage(lang: Lang, slots: string, site: string, format: Format): string {
  const tall = format === 'portrait';
  // Portrait: the window runs off the left edge, so the panel fills the picture.
  const w = tall ? 760 : 1230;
  const h = tall ? 640 : 690;
  const panel = tall ? 396 : 420;
  const zoom = tall ? 1 : 1.14;
  const src = `/panel.html?site=${encodeURIComponent(site)}&slots=${encodeURIComponent(slots)}&lang=${lang}`;
  const line = (width: number, cls = ''): string => `<i class="${cls}" style="width:${width}%"></i>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  .win { zoom: ${zoom}; }
  * { box-sizing: border-box; }
  body { display: flex; align-items: center; justify-content: ${tall ? 'flex-end' : 'center'}; }
  html, body { margin: 0; height: 100%; overflow: hidden; background: radial-gradient(circle at 30% 20%, #10304b, #02050a 72%); font-family: 'Segoe UI', sans-serif; color: #e3e3e3; }
  .win { position: relative; flex: none; ${tall ? 'margin: 88px 10px 0 0;' : ''} width: ${w}px; height: ${h}px; border-radius: 12px; overflow: hidden; background: #3c3c3c; box-shadow: 0 0 0 1px rgb(255 255 255 / 9%), 0 30px 90px rgb(0 0 0 / 75%); }
  .tabs { height: 38px; display: flex; align-items: flex-end; padding-left: 12px; background: #202124; }
  .tab { height: 32px; width: 210px; background: #3c3c3c; border-radius: 10px 10px 0 0; padding: 11px 14px; }
  .tab i, .omni i { display: block; height: 9px; border-radius: 5px; background: #6b6e72; }
  .bar { height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 12px; color: #c4c7c5; }
  .omni { flex: 1; height: 32px; border-radius: 16px; background: #282828; padding: 12px 16px; }
  .on { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: rgb(168 199 250 / 20%); }
  .content { position: absolute; top: 82px; left: 8px; right: 8px; bottom: 8px; display: flex; gap: 8px; }
  .page { flex: 1; min-width: 0; border-radius: 12px; background: #15181d; padding: 44px 9%; overflow: hidden; }
  .page i { display: block; height: 11px; margin: 0 0 15px; border-radius: 6px; background: #2c323b; }
  .page i.t { height: 28px; background: #4a5361; margin-bottom: 28px; }
  .page b { display: block; height: 210px; margin: 12px 0 30px; border-radius: 10px; background: linear-gradient(135deg, #1d2836, #2b3646); }
  .side { width: var(--w, 0px); border-radius: 12px; overflow: hidden; background: #202124; flex: none; }
  .head { height: 42px; width: ${panel}px; display: flex; align-items: center; gap: 9px; padding: 0 14px; font-size: 14px; font-weight: 600; }
  iframe { display: block; border: 0; width: ${panel}px; height: calc(100% - 42px); background: #02050a; }
  </style></head><body><div class="win">
    <div class="tabs"><div class="tab"><i style="width:62%"></i></div></div>
    <div class="bar">${icon('M19 12H5M11 6l-6 6 6 6', 18)}${icon('M5 12h14M13 6l6 6-6 6', 18)}<div class="omni"><i style="width:26%"></i></div><div class="on"><img src="/icons/icon-32.png" width="19" height="19" alt=""></div></div>
    <div class="content"><div class="page">${line(64, 't')}${line(100)}${line(96)}${line(99)}${line(58)}<b></b>${[100, 97, 92, 100, 95, 74, 100, 88].map((n) => line(n)).join('')}</div>
    <div class="side"><div class="head"><img src="/icons/icon-32.png" width="19" height="19" alt="">Perigee.info</div><iframe src="${src}"></iframe></div></div>
  </div><script>
  window.__stage = (u, s) => { const e = 1 - Math.pow(1 - Math.min(1, s / 0.6), 4); document.querySelector('.side').style.setProperty('--w', (${panel} * e) + 'px'); };
  document.querySelector('.side').style.setProperty('--w', '${panel}px');
  </script></body></html>`;
}

/**
 * The room as the visitor sees it (out of focus) and, sharp in the phone's screen, the same room with the app over it:
 * the app's canvas is transparent in mixed reality, so the picture lines up with the room behind.
 */
function phonePage(app: string, format: Format): string {
  const [w, h] = format === 'portrait' ? [318, 640] : [366, 764];
  // The page as wide as on a large phone, scaled into the screen drawn.
  const page = 470;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #000; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .phone { position: absolute; left: calc(50% - ${w / 2}px); top: calc(50% - ${h / 2}px${format === 'portrait' ? ' + 40px' : ''}); width: ${w}px; height: ${h}px; border-radius: 44px; box-shadow: 0 0 0 9px #0c0d10, 0 0 0 11px #4a4e55, 0 40px 90px 10px rgb(0 0 0 / 60%); overflow: hidden; }
  iframe { border: 0; width: ${page}px; height: ${(h * page) / w}px; transform: scale(${w / page}); transform-origin: 0 0; background: transparent; color-scheme: dark; }
  </style></head><body><canvas></canvas><div class="phone"><iframe src="${app.replace(/&/g, '&amp;')}" allow="xr-spatial-tracking"></iframe></div>
  <script>
  const canvas = document.querySelector('canvas');
  canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio;
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, alpha: false });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\\nvoid main(){ vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0., 1.); }'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, \`#version 300 es
  precision highp float; uniform sampler2D room; uniform vec2 size; uniform vec4 rect; uniform float corner; uniform vec3 view; out vec4 o;
  vec3 at(vec2 px, float lod) {
    vec2 q = (px * 2. - size) / size.y * tan(view.z * .5);
    vec3 d = normalize(vec3(q, -1.));
    float c = cos(view.y), s = sin(view.y); d = vec3(d.x, c * d.y - s * d.z, s * d.y + c * d.z);
    float lon = atan(d.x, -d.z) - view.x;
    return 1.12 * pow(textureLod(room, vec2(fract(lon / 6.2831853 + .5), .5 - asin(d.y) / 3.14159265), lod).rgb, vec3(.8));
  }
  void main() {
    vec2 px = gl_FragCoord.xy;
    vec2 half_ = (rect.zw - rect.xy) * .5, e = abs(px - rect.xy - half_) - half_ + corner;
    bool screen = length(max(e, 0.)) + min(max(e.x, e.y), 0.) < corner;
    if (screen) { o = vec4(at(px, 0.), 1.); return; }
    vec3 sum = vec3(0.);
    for (int i = 0; i < 96; i++) { float r = sqrt((float(i) + .5) / 96.), a = float(i) * 2.399963; vec3 c = at(px + size.y * .016 * r * vec2(cos(a), sin(a)), 2.5); sum += c * c; }
    o = vec4(sqrt(sum / 96.) * .92, 1.);
  }\`));
  gl.linkProgram(p); gl.useProgram(p);
  const U = (n) => gl.getUniformLocation(p, n);
  let ready = false;
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    ready = true;
  };
  img.src = '/room.jpg';
  const FOV = ${format === 'portrait' ? 66 : 62} * Math.PI / 180;
  // The part of that field of view the phone's screen covers.
  window.__phoneFov = 2 * Math.atan(Math.tan(FOV / 2) * ${h} / innerHeight);
  window.__room = (yaw, pitch) => {
    if (!ready) return;
    const b = document.querySelector('.phone').getBoundingClientRect(), k = devicePixelRatio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U('size'), canvas.width, canvas.height);
    gl.uniform4f(U('rect'), b.left * k, canvas.height - b.bottom * k, b.right * k, canvas.height - b.top * k);
    gl.uniform1f(U('corner'), 44 * k);
    gl.uniform3f(U('view'), yaw, pitch, FOV);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  </script></body></html>`;
}

/** Page script: an emulated headset (or a phone granted the page as its overlay), driven by `__device`. */
export function installHeadset(kind: 'vr' | 'phone'): void {
  type Point = { set(x: number, y: number, z: number): void };
  type Turn = { set(x: number, y: number, z: number, w: number): void };
  interface Placed {
    position: Point;
    quaternion: Turn;
  }
  interface Device extends Placed {
    fovy: number;
    controllers: { left?: Placed; right?: Placed };
    canvasContainer: HTMLDivElement;
    installRuntime(o: { forceInstall: boolean }): void;
  }
  const w = window as unknown as Record<string, unknown>;
  // The stage pages embed the app: only the app gets a headset.
  if (!/\bview=/.test(location.search) || location.port === '5181') return;
  const IWER = w['IWER'] as { XRDevice: new (c: unknown, o: unknown) => Device; metaQuest3: unknown };
  const device = new IWER.XRDevice(IWER.metaQuest3, {
    stereoEnabled: false,
    fovy: (80 * Math.PI) / 180,
    visibilityMask: null,
  });
  device.installRuntime({ forceInstall: true });
  if (kind === 'phone') {
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      get: () =>
        'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Mobile Safari/537.36',
    });
    const Session = w['XRSession'] as { prototype: object };
    Object.defineProperty(Session.prototype, 'domOverlayState', {
      configurable: true,
      get: () => ({ type: 'screen' }),
    });
    // The camera image and the model are behind the page.
    device.canvasContainer.style.zIndex = '-1';
  }
  const place = (o: Placed, p: readonly [number, number, number], yaw: number, pitch: number): void => {
    o.position.set(...p);
    const [cy, sy, cp, sp] = [Math.cos(yaw / 2), Math.sin(yaw / 2), Math.cos(pitch / 2), Math.sin(pitch / 2)];
    o.quaternion.set(cy * sp, sy * cp, -sy * sp, cy * cp);
  };
  const own = {
    width: Object.getOwnPropertyDescriptor(window, 'innerWidth') ?? {},
    height: Object.getOwnPropertyDescriptor(window, 'innerHeight') ?? {},
  };
  w['__device'] = (
    head: { p: [number, number, number]; yaw: number; pitch: number; fovy?: number },
    left?: { p: [number, number, number]; yaw: number; pitch: number },
    right?: { p: [number, number, number]; yaw: number; pitch: number },
  ): void => {
    place(device, head.p, head.yaw, head.pitch);
    if (head.fovy) device.fovy = head.fovy;
    if (left && device.controllers.left) place(device.controllers.left, left.p, left.yaw, left.pitch);
    if (right && device.controllers.right) place(device.controllers.right, right.p, right.yaw, right.pitch);
  };
  /**
   * The emulator sizes the session's framebuffer by the window, in CSS pixels, and three.js its render target by
   * that, once: while the session starts the window claims the output's size (`sharp` true), then its own again.
   */
  w['__xrSharp'] = (sharp: boolean): void => {
    if (sharp) {
      const [width, height] = [innerWidth * devicePixelRatio, innerHeight * devicePixelRatio];
      Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => Math.round(width) });
      Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => Math.round(height) });
      return;
    }
    Object.defineProperty(window, 'innerWidth', own.width);
    Object.defineProperty(window, 'innerHeight', own.height);
    const canvas = device.canvasContainer.querySelector('canvas');
    if (!canvas) throw new Error('no session');
    canvas.style.cssText += ';width:100%;height:100%';
    // It does so again whenever the session's state is updated (near and far planes): the size stays as it is.
    for (const side of ['width', 'height'] as const) {
      const native = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, side);
      Object.defineProperty(canvas, side, {
        get: () => native?.get?.call(canvas) as number,
        set: () => undefined,
      });
    }
  };
}
