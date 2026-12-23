/**
 * Opening the centred windows (About's frame). Modal, in the browser's top layer, except in mixed reality on a phone
 * (src/xr/HandheldSession.ts): there the browser draws the page's `#app` alone over the camera image, and a modal
 * window, outside of it, would block the page without being seen. It then opens in place, above the panels
 * (`body.xr-handheld`, src/styles.css).
 */
let inOverlay = false;

export function setOverlayDialogs(on: boolean): void {
  if (on === inOverlay) return;
  inOverlay = on;
  // A window left open changes layer with the page.
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) dialog.close();
}

export function openDialog(dialog: HTMLDialogElement): void {
  if (dialog.open) return;
  if (inOverlay) dialog.show();
  else dialog.showModal();
}
