/**
 * Loads files written by scripts/build-static-data.ts. Results are kept for
 * the life of the tab; failures are not, so a later attempt retries.
 */
const cache = new Map<string, Promise<unknown>>();

export function loadStaticData<T>(path: string): Promise<T> {
  let pending = cache.get(path);
  if (!pending) {
    pending = fetch(`/data/${path}`).then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
      return res.json();
    });
    pending.catch(() => cache.delete(path));
    cache.set(path, pending);
  }
  return pending as Promise<T>;
}
