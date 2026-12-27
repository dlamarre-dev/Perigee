# Trailer

Makes the 45-second video trailer of perigee.info: English and French, 3840 × 2160 and 2160 × 3840, 60 fps. The
videos and their clips stay out of the repository; only this code is versioned.

```bash
npm run data:pull && npm run ext:build     # the published data, the browser extension's panel
npm run dev                                # leave it running
npx tsx tools/trailer/shoot.ts --out=<dir>       # films each scene to <dir>/clips
npx tsx tools/trailer/music.ts --wav=<dir>/music.wav
npx tsx tools/trailer/assemble.ts --out=<dir>    # <dir>/perigee-trailer-{en,fr}-{4k,vertical}.mp4
```

Needs a GPU, `ffmpeg` (libx264) and about 6 GB of free memory per scene filmed at once (`--workers=`, 1 by default). `<dir>` must be outside the repository.
`--draft` on `shoot.ts` and `assemble.ts` makes a quick low-resolution proof first; `--scenes=`, `--formats=` and
`--langs=` limit the work; existing clips are kept unless `--force`.

- `scenes.ts`: the script. Scenes last whole numbers of half or full beats at 80 BPM, so cuts fall on the music.
- `shoot.ts`: films the real site frame by frame. Its clock is virtual (`virtualClock.ts`), so loading never shows
  and motion is even; the camera is driven through the `?e2e` hook (`director.ts`).
- `stage.ts`: the browser window around the extension's panel, the phone and the headset. **The virtual reality and
  mixed reality scenes run the site's own WebXR code on an emulated device** (IWER), in front of a photo of a room.
- `music.ts`: the score, original, synthesised from scratch: nothing to license.
- `titles.ts`, `assemble.ts`: the titles, then the final encoding.

Downloaded to `<dir>/vendor` when filming, never committed: [IWER](https://github.com/meta-quest/immersive-web-emulation-runtime)
(MIT) and the Poly Haven panorama [Photo Studio Loft Hall](https://polyhaven.com/a/photo_studio_loft_hall) (CC0).
The GitHub mark on the end card points to the repository, as GitHub's logo rules allow.
