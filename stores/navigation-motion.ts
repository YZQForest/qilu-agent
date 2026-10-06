// Only transient navigation metadata. No model keys, draft content or storage.
export type NavigationMotion = { destination: string; startedAt: number; sequence: number };
let current: NavigationMotion | null = null;
let sequence = 0;
const listeners = new Set<() => void>();
export function requestNavigationMotion(destination: string) {
  current = { destination, startedAt: Date.now(), sequence: ++sequence };
  listeners.forEach((listener) => listener());
}
export function readNavigationMotion() {
  return current;
}
export function readServerNavigationMotion() {
  return null;
}
export function subscribeNavigationMotion(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
