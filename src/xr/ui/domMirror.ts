/**
 * Reads a side panel of the page (the view's lists and filters, the selected object's details) into plain blocks
 * the headset interface paints (src/xr/ui/XrPanel.ts). The page's panels keep running during a session, merely
 * unseen: mirroring them gives the headset the same content, in the same language, with no second copy of their
 * logic. Actions go back to the page's own controls (`click()`, a checkbox's change, a list's next option).
 */

export type MirrorBlock =
  | { readonly kind: 'title'; readonly text: string }
  | { readonly kind: 'heading'; readonly text: string }
  | { readonly kind: 'text'; readonly text: string; readonly muted: boolean }
  | { readonly kind: 'rows'; readonly rows: readonly (readonly [string, string])[] }
  | {
      readonly kind: 'item';
      readonly name: string;
      readonly detail: string;
      readonly current: boolean;
      readonly el: HTMLElement;
      readonly check: HTMLInputElement | undefined;
      /** Nesting under another entry (a planet's moons: 1). */
      readonly depth: number;
    }
  | {
      readonly kind: 'buttons';
      readonly buttons: readonly {
        readonly label: string;
        readonly pressed: boolean;
        readonly el: HTMLElement;
      }[];
    }
  | {
      readonly kind: 'check';
      readonly label: string;
      readonly checked: boolean;
      readonly el: HTMLInputElement;
    }
  | { readonly kind: 'select'; readonly label: string; readonly el: HTMLSelectElement }
  | {
      /** A photo or an illustration (the preview's image, a star's drawing); `key` changes with its content. */
      readonly kind: 'picture';
      readonly source: HTMLImageElement | HTMLCanvasElement;
      readonly width: number;
      readonly height: number;
      readonly key: string;
    };

/** Enough for any panel; the Earth view's result lists are longer, and their first entries are what matters. */
const MAX_BLOCKS = 400;

const SKIP_TAGS = new Set([
  'CANVAS',
  'IMG',
  'SVG',
  'svg',
  'DIALOG',
  'SCRIPT',
  'STYLE',
  'TEMPLATE',
  'IFRAME',
  'VIDEO',
]);

function shown(el: Element): boolean {
  if ((el as HTMLElement).hidden) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  const style = getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

function clean(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function labelOf(input: HTMLInputElement | HTMLSelectElement): string {
  const byFor = input.id ? input.ownerDocument.querySelector(`label[for="${CSS.escape(input.id)}"]`) : null;
  return clean(
    byFor?.textContent ??
      input.closest('label')?.textContent ??
      input.getAttribute('aria-label') ??
      input.getAttribute('title'),
  );
}

function pressed(el: HTMLElement): boolean {
  return (
    el.getAttribute('aria-pressed') === 'true' ||
    el.getAttribute('aria-current') !== null ||
    el.getAttribute('aria-selected') === 'true' ||
    el.classList.contains('current') ||
    el.classList.contains('is-current')
  );
}

/** Text of an element made of inline parts only (no block or control inside). */
function isTextLeaf(el: Element): boolean {
  return !el.querySelector('button, input, select, ul, ol, dl, p, div, h2, h3, h4, table');
}

export function readPanel(root: HTMLElement): MirrorBlock[] {
  const blocks: MirrorBlock[] = [];
  let buttonRow: { label: string; pressed: boolean; el: HTMLElement }[] | undefined;
  const flushButtons = (): void => {
    if (buttonRow?.length) blocks.push({ kind: 'buttons', buttons: buttonRow });
    buttonRow = undefined;
  };
  const push = (b: MirrorBlock): void => {
    flushButtons();
    if (blocks.length < MAX_BLOCKS) blocks.push(b);
  };

  const walk = (el: Element): void => {
    if (blocks.length >= MAX_BLOCKS || SKIP_TAGS.has(el.tagName) || !shown(el)) return;
    const html = el as HTMLElement;
    // Panel chrome that means nothing in a headset (collapse handle, minimise).
    if (html.classList.contains('panel-minimize') || html.classList.contains('sheet-grab')) return;
    // The info panel's preview: its picture (a 3D preview floats beside the panel instead, src/xr/XrHologram.ts),
    // then its caption and map switch.
    if (el.tagName === 'FIGURE' && html.classList.contains('model-preview')) {
      const picture = previewPicture(el);
      if (picture) push(picture);
      for (const child of el.children) if (!child.classList.contains('model-canvas')) walk(child);
      return;
    }
    switch (el.tagName) {
      case 'H1':
      case 'H2': {
        const text = clean(el.textContent);
        if (text) push({ kind: 'title', text });
        return;
      }
      case 'DETAILS': {
        // A folded section: its summary opens and closes it (as on the page); its content only while open.
        const details = el as HTMLDetailsElement;
        const summary = details.querySelector<HTMLElement>(':scope > summary');
        if (summary) {
          const text = clean(summary.textContent);
          push({
            kind: 'item',
            name: `${details.open ? '▾' : '▸'} ${text}`,
            detail: '',
            current: false,
            el: summary,
            check: undefined,
            depth: 0,
          });
        }
        if (details.open) for (const child of el.children) if (child !== summary) walk(child);
        return;
      }
      case 'H3':
      case 'H4':
      case 'LEGEND':
      case 'SUMMARY': {
        const text = clean(el.textContent);
        if (text) push({ kind: 'heading', text });
        return;
      }
      case 'DL': {
        const rows: [string, string][] = [];
        let label = '';
        for (const child of el.children) {
          if (!shown(child)) continue;
          if (child.tagName === 'DT') label = clean(child.textContent);
          else if (child.tagName === 'DD') rows.push([label, clean(child.textContent)]);
          else if (child.tagName === 'DIV') {
            const dt = child.querySelector('dt');
            const dd = child.querySelector('dd');
            if (dt && dd) rows.push([clean(dt.textContent), clean(dd.textContent)]);
          }
        }
        if (rows.length) push({ kind: 'rows', rows });
        return;
      }
      case 'LI': {
        const box = el.querySelector<HTMLInputElement>(':scope > input[type="checkbox"]');
        const button = el.querySelector<HTMLElement>(':scope > button.result');
        if (button) {
          pushItem(button, box ?? undefined);
          // What the item holds besides (a planet's moons, unfolded while it is selected).
          for (const child of el.children) if (child !== button && child !== box) walk(child);
          return;
        }
        break;
      }
      case 'BUTTON': {
        if (html.classList.contains('result')) {
          pushItem(html, undefined);
          return;
        }
        const label = clean(el.textContent) || clean(el.getAttribute('aria-label'));
        if (!label || (el as HTMLButtonElement).disabled) return;
        buttonRow ??= [];
        buttonRow.push({ label, pressed: pressed(html), el: html });
        if (buttonRow.length >= 4) flushButtons();
        return;
      }
      case 'INPUT': {
        const input = el as HTMLInputElement;
        if (input.type === 'checkbox' || input.type === 'radio') {
          push({ kind: 'check', label: labelOf(input), checked: input.checked, el: input });
        }
        // Text fields need a keyboard: not in this version.
        return;
      }
      case 'SELECT': {
        const select = el as HTMLSelectElement;
        const option = select.selectedOptions[0];
        push({
          kind: 'select',
          label: `${labelOf(select)}${option ? ` : ${clean(option.text)}` : ''}`,
          el: select,
        });
        return;
      }
      case 'LABEL':
        // Read with its control.
        if ((el as HTMLLabelElement).htmlFor || el.querySelector('input, select')) {
          for (const child of el.children) walk(child);
          return;
        }
        break;
      case 'A': {
        const text = clean(el.textContent);
        if (text) push({ kind: 'text', text, muted: true });
        return;
      }
      default:
        break;
    }
    if (el.children.length === 0 || (isTextLeaf(el) && el.tagName !== 'UL' && el.tagName !== 'OL')) {
      const text = clean(el.textContent);
      if (text) {
        const muted = html.classList.contains('muted') || html.classList.contains('small');
        push({ kind: 'text', text, muted });
      }
      return;
    }
    for (const child of el.children) walk(child);
    // A group of buttons ends with its container.
    if (el.classList.contains('segmented') || el.classList.contains('dialog-actions')) flushButtons();
  };

  const pushItem = (button: HTMLElement, check: HTMLInputElement | undefined): void => {
    const name = clean(button.querySelector('.result-name')?.textContent ?? button.textContent);
    const detail = clean(button.querySelector('.result-id')?.textContent);
    // Entries nested in another entry's item (a planet's moons) are indented under it.
    let depth = 0;
    for (let li = button.closest('li')?.parentElement?.closest('li'); li && root.contains(li);) {
      depth++;
      li = li.parentElement?.closest('li');
    }
    push({ kind: 'item', name, detail, current: pressed(button), el: button, check, depth });
  };

  for (const child of root.children) walk(child);
  flushButtons();
  return blocks;
}

function previewPicture(figure: Element): MirrorBlock | undefined {
  const img = figure.querySelector<HTMLImageElement>('img.preview-image');
  if (img?.isConnected && img.closest('[hidden]') === null && img.complete && img.naturalWidth > 0) {
    return {
      kind: 'picture',
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      key: img.currentSrc,
    };
  }
  // A star's illustration is a 2D canvas; the 3D preview's canvas (WebGL) is left out.
  for (const canvas of figure.querySelectorAll('canvas')) {
    if (canvas.width === 0 || canvas.height === 0 || canvas.getContext('2d') === null) continue;
    return {
      kind: 'picture',
      source: canvas,
      width: canvas.width,
      height: canvas.height,
      key: `canvas:${canvas.getAttribute('aria-label') ?? ''}:${canvas.width}x${canvas.height}`,
    };
  }
  return undefined;
}

/** A short key of what the blocks show, to repaint only on change. */
export function blocksKey(blocks: readonly MirrorBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.kind) {
        case 'rows':
          return b.rows.map((r) => r.join('=')).join(';');
        case 'item':
          return `${b.name}|${b.detail}|${b.current}|${b.check?.checked ?? ''}`;
        case 'buttons':
          return b.buttons.map((x) => `${x.label}${x.pressed ? '*' : ''}`).join(',');
        case 'check':
          return `${b.label}${b.checked}`;
        case 'picture':
          return `picture:${b.key}`;
        case 'select':
        case 'title':
        case 'heading':
        case 'text':
          return 'text' in b ? b.text : b.label;
      }
    })
    .join('\n');
}

/** Acts on a mirrored control as a click on the page would. */
export function activate(el: HTMLElement): void {
  if (el instanceof HTMLSelectElement) {
    const n = el.options.length;
    if (n === 0) return;
    el.selectedIndex = (el.selectedIndex + 1) % n;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  el.click();
}
