/**
 * Page script making time virtual: `performance.now`, `Date`, timers' animation frames and CSS animations only advance
 * when `__tick(ms)` is called, so a frame may take as long as it needs to load and render, and the film still runs at
 * a perfectly even rate. Injected with `addInitScript` in every frame (iframes included).
 */
export function installVirtualClock(startMs: number): void {
  const w = window as unknown as Record<string, unknown> & Window;
  const RealDate = Date;
  let elapsed = 0;
  let nextId = 1;
  let free = true;
  const realNow = performance.now.bind(performance);
  const realRaf = window.requestAnimationFrame.bind(window);
  let freeStart = realNow();
  // While loading ("free"), time runs in real time; frozen afterwards.
  const now = (): number => (free ? elapsed + realNow() - freeStart : elapsed);
  const callbacks = new Map<number, FrameRequestCallback>();
  performance.now = now;
  class VirtualDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(startMs + now());
      else super(...(args as [number]));
    }
    static override now(): number {
      return startMs + now();
    }
  }
  w['Date'] = VirtualDate;
  const run = (): void => {
    const list = [...callbacks.values()];
    callbacks.clear();
    const t = now();
    for (const f of list) f(t);
  };
  window.requestAnimationFrame = (f) => {
    const id = nextId++;
    callbacks.set(id, f);
    return id;
  };
  window.cancelAnimationFrame = (id) => void callbacks.delete(id);
  const loop = (): void => {
    if (free) run();
    realRaf(loop);
  };
  realRaf(loop);
  const stepAnimations = (ms: number): void => {
    for (const a of document.getAnimations()) {
      if (a.playState === 'running') a.pause();
      a.currentTime = Number(a.currentTime ?? 0) + ms;
    }
  };
  w['__freeze'] = () => {
    if (!free) return;
    elapsed = now();
    free = false;
  };
  w['__thaw'] = () => {
    if (free) return;
    freeStart = realNow();
    free = true;
  };
  w['__tick'] = (ms: number) => {
    elapsed += ms;
    stepAnimations(ms);
    run();
  };
}
