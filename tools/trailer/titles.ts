/** The words of the trailer, drawn over the film: few, in the site's own type (Rajdhani, Saira Semi Condensed). */
import { readFileSync } from 'node:fs';
import { SCENES, type Format, type Lang } from './scenes';

type Text = Readonly<Record<Lang, string>>;
const same = (s: string): Text => ({ en: s, fr: s });

interface Caption {
  readonly scene: string;
  readonly text: Text;
  readonly sub?: Text;
  /** Seconds after the scene's start. */
  readonly at?: number;
  /** Portrait: above the phone, window or globe instead of the lower left. */
  readonly top?: boolean;
  /** Landscape: lower right, clear of a panel on the left. */
  readonly right?: boolean;
}

const CAPTIONS: readonly Caption[] = [
  {
    scene: 'swarm',
    at: 1.35,
    text: { en: '17,000 active satellites', fr: '17 000 satellites actifs' },
  },
  {
    scene: 'speed',
    text: { en: 'From real time to ×10,000', fr: 'Du temps réel à ×10 000' },
  },
  { scene: 'apollo', at: 0.9, text: same('Apollo 17'), sub: { en: 'The Moon', fr: 'La Lune' } },
  { scene: 'rover', at: 0.9, text: same('Curiosity'), sub: same('Mars') },
  { scene: 'saturn', text: { en: 'Saturn', fr: 'Saturne' } },
  { scene: 'jupiter', text: { en: 'Io and Jupiter', fr: 'Io et Jupiter' } },
  { scene: 'comet', text: { en: 'Comet Encke', fr: 'Comète Encke' } },
  { scene: 'asteroid', at: 0.1, text: { en: 'Asteroid Bennu', fr: 'Astéroïde Bennu' } },
  { scene: 'extension', top: true, text: { en: 'Browser extension', fr: 'Extension de navigateur' } },
  { scene: 'vr', top: true, right: true, text: { en: 'Virtual reality', fr: 'Réalité virtuelle' } },
  { scene: 'mixed', top: true, text: { en: 'Mixed reality', fr: 'Réalité mixte' } },
];

/** Start of a scene in the film (s). */
export function startOf(id: string): number {
  let t = 0;
  for (const s of SCENES) {
    if (s.id === id) return t;
    t += s.durationS;
  }
  throw new Error(`no scene ${id}`);
}
export const TOTAL_S = SCENES.reduce((t, s) => t + s.durationS, 0);

/** GitHub's mark (its logo guidelines allow it as a link to a repository on GitHub). */
const GITHUB =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z';

const font = (family: string, file: string, weight: number): string =>
  `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${file}-${weight}-normal.woff2`).toString('base64')}) format('woff2'); }`;

/** The layer as a page: `__at(seconds)` draws any instant, on a transparent background. */
export function titlesPage(lang: Lang, format: Format): string {
  const tall = format === 'portrait';
  const end = startOf('end');
  const items = CAPTIONS.map((c) => {
    const scene = SCENES.find((s) => s.id === c.scene);
    const from = startOf(c.scene) + (c.at ?? 0.2);
    const to = startOf(c.scene) + (scene?.durationS ?? 0) - 0.02;
    return `<div class="tag${c.top && tall ? ' top' : c.right && !tall ? ' right' : ''}" data-from="${from}" data-to="${to}"><b>${c.text[lang]}</b>${c.sub ? `<span>${c.sub[lang]}</span>` : ''}</div>`;
  }).join('');
  const free =
    lang === 'fr'
      ? ['Gratuit', 'Sans compte', 'Dans votre navigateur']
      : ['Free', 'No account', 'In your browser'];
  const icon = readFileSync('public/icons/favicon.svg', 'utf8').replace(/<rect[^>]*>/, '');
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
  ${font('Rajdhani', 'rajdhani/files/rajdhani-latin', 600)}
  ${font('Rajdhani', 'rajdhani/files/rajdhani-latin', 700)}
  ${font('Saira', 'saira-semi-condensed/files/saira-semi-condensed-latin', 400)}
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: transparent; color: #eef8ff; }
  .fill { position: absolute; inset: 0; }
  .tag { position: absolute; left: ${tall ? 24 : 72}px; bottom: ${tall ? 158 : 116}px; padding: ${tall ? '9px 18px 9px 16px' : '11px 26px 11px 22px'}; border-left: 4px solid #5ad7ff; background: linear-gradient(90deg, rgb(3 12 22 / 82%), rgb(3 12 22 / 58%)); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 13px), calc(100% - 13px) 100%, 0 100%); font-family: Rajdhani; white-space: nowrap; }
  .tag b { display: block; font-weight: 700; font-size: ${tall ? 29 : 42}px; line-height: 1.08; letter-spacing: 0.05em; text-transform: uppercase; }
  .tag span { display: block; margin-top: 2px; font-weight: 600; font-size: ${tall ? 17 : 22}px; letter-spacing: 0.16em; text-transform: uppercase; color: #8fe3ff; }
  .tag.right { left: auto; right: 72px; }
  .tag.top { left: 50%; bottom: auto; top: 42px; translate: -50% 0; }
  .hero, .end { position: absolute; left: 0; right: 0; text-align: center; font-family: Rajdhani; }
  .hero { top: ${tall ? '15%' : '11%'}; }
  .name { font-weight: 700; font-size: ${tall ? 60 : 118}px; line-height: 1; letter-spacing: ${tall ? '0.05em' : '0.1em'}; text-transform: uppercase; color: #fff; text-shadow: 0 0 34px rgb(90 215 255 / 75%), 0 2px 14px rgb(0 10 25 / 80%); }
  .name i { font-style: normal; color: #7fdfff; }
  .line { margin-top: ${tall ? 12 : 16}px; font-family: Rajdhani; font-weight: 600; font-size: ${tall ? 24 : 38}px; letter-spacing: 0.1em; text-shadow: 0 1px 12px rgb(0 10 25 / 95%); }
  .end { top: ${tall ? '23%' : '17%'}; }
  .end svg.logo { width: ${tall ? 112 : 128}px; height: ${tall ? 112 : 128}px; margin-bottom: 12px; }
  .free { margin-top: ${tall ? 18 : 20}px; font-family: Saira; font-size: ${tall ? 19 : 28}px; letter-spacing: 0.03em; text-shadow: 0 1px 10px #000; }
  .free em { font-style: normal; color: #5ad7ff; margin: 0 ${tall ? 7 : 14}px; }
  .hub { display: inline-flex; align-items: center; gap: ${tall ? 14 : 18}px; margin-top: ${tall ? 66 : 54}px; text-align: left; }
  .hub svg { width: ${tall ? 54 : 66}px; height: ${tall ? 54 : 66}px; fill: #fff; }
  .hub b { display: block; font-weight: 700; font-size: ${tall ? 31 : 40}px; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; }
  .hub span { display: block; margin-top: 5px; font-family: Saira; font-size: ${tall ? 16 : 21}px; color: #b9d9ea; }
  </style></head><body>
  <div class="fill" id="shade" style="background:rgb(1 5 12)"></div>
  <div class="hero" id="hero"><div class="name">Perigee<i>.info</i></div><div class="line">${lang === 'fr' ? 'L’espace en direct, en 3D' : 'Space, live, in 3D'}</div></div>
  ${items}
  <div class="end" id="end"><div data-in="0.35">${icon.replace('<svg', '<svg class="logo"')}</div><div class="name" data-in="0.5">Perigee<i>.info</i></div>
  <div class="free" data-in="1.1">${free.join('<em>·</em>')}</div>
  <div class="hub" data-in="1.8"><svg viewBox="0 0 16 16"><path d="${GITHUB}"/></svg><div><b>Open source</b><span>github.com/dlamarre-dev/Perigee</span></div></div></div>
  <div class="fill" id="black" style="background:#000"></div>
  <script>
  const clamp = (x) => Math.min(1, Math.max(0, x)), out = (x) => 1 - Math.pow(1 - clamp(x), 4);
  const show = (el, o, shift) => { el.style.opacity = o; el.style.visibility = o > 0.002 ? 'visible' : 'hidden'; el.style.transform = shift || ''; };
  const $ = (id) => document.getElementById(id);
  /** Draws the instant t; false when nothing shows. */
  window.__at = (t) => {
    let any = false;
    const see = (el, o, shift) => { if (o > 0.002) any = true; show(el, o, shift); };
    // Never fully opaque: Chromium would drop the alpha channel of that PNG, and ffmpeg loses frames at the change.
    see($('black'), Math.min(0.98, Math.max(1 - t / 0.45, clamp((t - ${TOTAL_S - 0.7}) / 0.6))));
    const hero = Math.min(out((t - 0.3) / 0.8), 1 - clamp((t - 2.75) / 0.25));
    see($('hero'), hero, 'scale(' + (1.05 - 0.05 * out((t - 0.3) / 1.6)) + ')');
    for (const el of document.querySelectorAll('.tag')) {
      const from = +el.dataset.from, to = +el.dataset.to, k = out((t - from) / 0.4);
      see(el, t < to ? k : 0, 'translateX(' + (el.classList.contains('top') ? 0 : -26 * (1 - k)) + 'px)');
    }
    const e = t - ${end};
    see($('shade'), 0.7 * clamp(e / 0.8));
    see($('end'), e >= 0 ? 1 : 0);
    for (const el of $('end').children) { const k = out((e - +el.dataset.in) / 0.8); show(el, k, 'translateY(' + 18 * (1 - k) + 'px)'); }
    return any;
  };
  </script></body></html>`;
}
