import { useEffect, useState } from 'react';

const KEY = 'kundli-milan:v1';

/** Whatever was saved last time. Empty when storage is unavailable or damaged. */
export function loadSaved<T extends object>(): Partial<T> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' ? (v as Partial<T>) : {};
  } catch {
    return {};
  }
}

function write(patch: object) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadSaved(), ...patch }));
  } catch { /* private window or blocked storage: the app still works, it just forgets */ }
}

/** Saves `state` on every change, remembers the scroll position, and restores it once on open. */
export function useResume(state: object) {
  // Every launch opens at the top of the Kundli Milan page, so the saved scroll position is ignored.
  const [start] = useState(0);
  useEffect(() => { write(state); });
  useEffect(() => {
    history.scrollRestoration = 'manual';
    let touched = false;
    const stop = () => { touched = true; };
    const restore = () => { if (!touched && start > 0) window.scrollTo({ top: start, behavior: 'instant' }); };
    // Twice: once after first layout, again after fonts and charts settle. Never fights the user.
    const timers = [setTimeout(restore, 50), setTimeout(restore, 500)];
    let pending = 0;
    const save = () => { clearTimeout(pending); pending = 0; write({ scrollY: Math.round(window.scrollY) }); };
    const onScroll = () => { if (!pending) pending = window.setTimeout(save, 150); };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(pending);
      events.forEach((e) => window.removeEventListener(e, stop));
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
    };
  }, [start]);
  return start;
}
