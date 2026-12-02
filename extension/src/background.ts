/**
 * Service worker of the extension: the toolbar button opens the side panel (extension/panel.html). Nothing else
 * runs in the background: no content script, no network request, no data collected.
 */
const openOnClick = (): void => {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((err: unknown) => console.error(err));
};

chrome.runtime.onInstalled.addListener(openOnClick);
chrome.runtime.onStartup.addListener(openOnClick);
