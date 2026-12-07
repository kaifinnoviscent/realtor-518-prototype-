// Viewer preferences kept outside the main demo state: closed help panels and ticked checklists.
const PREFIXES = ['518-help-closed:', '518-checklist:'];
const EVENT = '518-demo-reset';

/** Forget those preferences and tell any open screen to do the same. */
export function resetViewerPreferences() {
  try {
    Object.keys(window.localStorage)
      .filter((key) => PREFIXES.some((prefix) => key.startsWith(prefix)))
      .forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage blocked: nothing was saved in the first place.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Subscribe to a demo reset; returns the unsubscribe function. */
export function onDemoReset(handler: () => void) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
