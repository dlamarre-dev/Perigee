/**
 * Puts a version of the trailer together: the clips end to end, the titles drawn over them frame by frame, the music.
 *
 *   npx tsx tools/trailer/assemble.ts --out=<dir> [--langs=en] [--formats=portrait] [--stills=1.5,20,43] [--draft]
 */
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { CLIPS, DRAFT as draft, FPS, metrics, SIZES } from './format';
import { perLang, SCENES, type Format, type Lang } from './scenes';
import { titlesPage, TOTAL_S } from './titles';

const arg = (name: string): string | undefined =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const out = resolve(arg('out') ?? '');
if (!arg('out')) throw new Error('--out=<dir> is required (outside the repository)');
const formats = (arg('formats') ?? 'landscape,portrait').split(',') as Format[];
const langs = (arg('langs') ?? 'en,fr').split(',') as Lang[];
const stills = arg('stills')?.split(',').map(Number);

const clipPath = (id: string, ui: boolean | undefined, format: Format, lang: Lang): string =>
  join(out, CLIPS, format, `${id}${ui ? `-${lang}` : ''}.mkv`);

// About -14 LUFS: a fixed gain on the score (-17.4 LUFS) keeps its dynamics, which loudnorm flattened; the limiter
// works oversampled, on the true peaks.
const LOUDNESS = 'volume=3.4dB,aresample=192000,alimiter=limit=0.84:level=false,aresample=48000';

const browser = await chromium.launch();

async function version(format: Format, lang: Lang): Promise<void> {
  const size = SIZES[format];
  const [w, h] = [size.width * size.scale, size.height * size.scale];
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: size.scale,
  });
  const page = await context.newPage();
  await page.setContent(titlesPage(lang, format));
  await page.evaluate(() => document.fonts.ready);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', metrics(format, size.scale));
  await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  let blank: Buffer | undefined;
  const titles = async (t: number): Promise<Buffer> => {
    const any = (await page.evaluate(`__at(${t})`)) as boolean;
    if (!any && blank) return blank;
    const r = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      optimizeForSpeed: true,
    });
    const png = Buffer.from(r.data, 'base64');
    if (!any) blank = png;
    return png;
  };

  // Frames are numbered again: Matroska rounds their times to the millisecond, enough to lose some at the joins.
  const overlay =
    `[0:v]settb=1/${FPS},setpts=N[c];[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[t];` +
    '[c][t]overlay=format=yuv420:eof_action=pass,' +
    'setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709';
  const name = `perigee-trailer-${lang}-${format === 'landscape' ? '4k' : 'vertical'}`;
  if (stills) {
    for (const t of stills) {
      let start = 0;
      const scene = SCENES.find((s) => (start += s.durationS) > t);
      if (!scene) continue;
      const png = join(out, 'titles.tmp.png');
      const clip = clipPath(scene.id, perLang(scene), format, lang);
      writeFileSync(png, await titles(t));
      execFileSync('ffmpeg', [
        '-y',
        '-loglevel',
        'error',
        '-ss',
        String(t - (start - scene.durationS)),
        ...(existsSync(clip) ? ['-i', clip] : ['-f', 'lavfi', '-i', `color=0x335577:s=${w}x${h}`]),
        '-i',
        png,
        '-filter_complex',
        `${overlay},scale=${format === 'landscape' ? 1280 : 540}:-2[v]`,
        '-map',
        '[v]',
        '-frames:v',
        '1',
        '-q:v',
        '3',
        join(out, `still-${name}-${t}.jpg`),
      ]);
    }
    await context.close();
    return;
  }

  const file = join(out, `${name}${draft ? '-draft' : ''}.mp4`);
  const list = join(out, `${name}.txt`);
  writeFileSync(
    list,
    SCENES.map((s) => `file '${clipPath(s.id, perLang(s), format, lang).replace(/\\/g, '/')}'`).join('\n'),
  );
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      // Every decoder thread holds 4K frames: few of them, or a 32 GB computer runs short of memory.
      '-threads',
      '2',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      list,
      '-f',
      'image2pipe',
      '-framerate',
      String(FPS),
      '-c:v',
      'png',
      '-threads',
      '2',
      '-i',
      '-',
      '-i',
      join(out, 'music.wav'),
      '-filter_complex',
      `${overlay}[v];[2:a]${LOUDNESS}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      draft ? 'veryfast' : 'medium',
      '-crf',
      draft ? '22' : '16',
      '-threads',
      '6',
      '-profile:v',
      'high',
      '-pix_fmt',
      'yuv420p',
      '-g',
      String(FPS),
      '-bf',
      '2',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:a',
      'aac',
      '-b:a',
      '320k',
      '-movflags',
      '+faststart',
      '-t',
      String(TOTAL_S),
      '-metadata',
      `title=${lang === 'fr' ? 'Périgée' : 'Perigee'} - perigee.info`,
      file,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const frames = Math.round(TOTAL_S * FPS);
  const closed = once(ff, 'close');
  // ffmpeg may close its input just before the last title is written: the frame count below tells a real failure.
  let open = true;
  ff.stdin.on('error', () => (open = false));
  for (let i = 0; i < frames && open; i++)
    if (!ff.stdin.write(await titles(i / FPS)))
      await Promise.race([once(ff.stdin, 'drain').catch(() => 0), closed]);
  ff.stdin.end();
  const [code] = (await closed) as [number];
  if (code !== 0) throw new Error(`ffmpeg failed on ${name}`);
  const probe = [
    '-v',
    'error',
    '-select_streams',
    'v',
    '-show_entries',
    'stream=nb_frames',
    '-of',
    'csv=p=0',
    file,
  ];
  const written = Number(execFileSync('ffprobe', probe, { encoding: 'utf8' }));
  if (written !== frames) throw new Error(`${name}: ${written} frames instead of ${frames}`);
  await context.close();
  console.log(name, 'done');
}

if (!stills && !existsSync(join(out, 'music.wav')))
  execFileSync('npx', ['tsx', 'tools/trailer/music.ts', `--wav=${join(out, 'music.wav')}`], {
    shell: true,
    stdio: 'inherit',
  });
for (const format of formats) for (const lang of langs) await version(format, lang);
await browser.close();
