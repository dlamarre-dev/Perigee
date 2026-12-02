/**
 * The few extension APIs used (Chrome and Edge, Manifest V3), declared here instead of depending on @types/chrome.
 * `chrome` is undefined when panel.html is opened as a plain page (development, store screenshots).
 */
declare namespace chrome {
  namespace sidePanel {
    function setPanelBehavior(behavior: { openPanelOnActionClick: boolean }): Promise<void>;
  }
  namespace runtime {
    interface Event {
      addListener(callback: () => void): void;
    }
    const onInstalled: Event;
    const onStartup: Event;
  }
  namespace storage {
    interface StorageArea {
      get(keys: string | string[]): Promise<Record<string, unknown>>;
      set(items: Record<string, unknown>): Promise<void>;
    }
    const sync: StorageArea | undefined;
  }
}
