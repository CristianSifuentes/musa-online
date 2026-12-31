// A list kept in this browser. Storage may be blocked (private mode) or hold
// something else: then the list just lasts for this visit.
export function readList<T>(key: string, isItem: (value: unknown) => value is T): T[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isItem) : [];
  } catch {
    return [];
  }
}

export function writeList<T>(key: string, items: readonly T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Kept for this visit only.
  }
}

// What is stored now, before adding to it: another tab may have changed it
// and this one not know yet (a tab asleep in the background). If storage is
// blocked or empty, what this tab has is all there is.
export function latestList<T>(key: string, isItem: (value: unknown) => value is T, current: readonly T[]): readonly T[] {
  try {
    return localStorage.getItem(key) === null ? current : readList(key, isItem);
  } catch {
    return current;
  }
}

// Tells when another tab changes the list. The browser never tells the tab
// that made the change. For services that live as long as the page.
export function onListChange<T>(key: string, isItem: (value: unknown) => value is T, changed: (items: T[]) => void): void {
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      // Without a key, everything was cleared.
      if (event.key === key || event.key === null) {
        changed(readList(key, isItem));
      }
    });
  }
}
