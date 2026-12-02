/**
 * Client of Perigee's embed API (`perigee:v1`, src/app/embedApi.ts) for the side panel's iframe: requests wait for
 * the frame's `ready` event; only messages from that frame, at the site's origin, are read.
 */
export interface EmbedStateLite {
  readonly view: string;
  readonly sel: string | null;
  readonly following: boolean;
  readonly lang: string;
}

type Listener = (event: string, state: EmbedStateLite) => void;

export class EmbedClient {
  private readonly origin: string;
  private ready = false;
  private queue: (() => void)[] = [];
  private next = 1;
  private readonly pending = new Map<number, (reply: { ok: boolean; error?: string }) => void>();
  private readonly listeners = new Set<Listener>();

  constructor(
    private readonly frame: HTMLIFrameElement,
    siteUrl: string,
  ) {
    this.origin = new URL(siteUrl).origin;
    window.addEventListener('message', (e) => this.onMessage(e));
  }

  onEvent(listener: Listener): void {
    this.listeners.add(listener);
  }

  /** The frame is (re)loading: requests wait for its next `ready`. */
  reset(): void {
    this.ready = false;
  }

  /** `set` on the embedded app (after `ready`). */
  set(params: Record<string, unknown>): Promise<void> {
    return new Promise((resolve, reject) => {
      const send = (): void => {
        const id = this.next++;
        this.pending.set(id, (reply) => (reply.ok ? resolve() : reject(new Error(reply.error ?? 'error'))));
        this.frame.contentWindow?.postMessage({ type: 'perigee:v1', id, method: 'set', params }, this.origin);
      };
      if (this.ready) send();
      else this.queue.push(send);
    });
  }

  private onMessage(e: MessageEvent): void {
    if (e.source !== this.frame.contentWindow || e.origin !== this.origin) return;
    const m: unknown = e.data;
    if (typeof m !== 'object' || m === null || (m as { type?: unknown }).type !== 'perigee:v1') return;
    const msg = m as { id?: number; ok?: boolean; error?: string; event?: string; data?: EmbedStateLite };
    if (msg.event) {
      if (msg.event === 'ready') {
        this.ready = true;
        const queued = this.queue;
        this.queue = [];
        for (const send of queued) send();
      }
      if (msg.data) for (const l of this.listeners) l(msg.event, msg.data);
      return;
    }
    // Only ids this client sent have a callback: anything else from the frame is ignored.
    if (typeof msg.id === 'number' && Number.isSafeInteger(msg.id)) {
      const settle = this.pending.get(msg.id);
      if (typeof settle !== 'function') return;
      this.pending.delete(msg.id);
      settle({ ok: msg.ok === true, ...(typeof msg.error === 'string' ? { error: msg.error } : {}) });
    }
  }
}
