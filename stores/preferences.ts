const listeners = new Set<() => void>();
export function subscribeMotion(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function readMotion() {
  try {
    return localStorage.getItem('qilu-reduced-motion') === 'true';
  } catch {
    return false;
  }
}
export function writeMotion(value: boolean) {
  try {
    localStorage.setItem('qilu-reduced-motion', String(value));
  } catch {
    /* The active page still respects the preference. */
  }
  document.documentElement.dataset.reduceMotion = String(value);
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event('qilu-motion-change'));
}
