import { useEffect, useRef, useState } from 'react';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts from 0 to `target` with an ease-out curve. */
export function useCountUp(target: number, ms = 1400): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reducedMotion()) { setValue(target); return; }
    let frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - start) / ms));
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return value;
}

/** Adds `is-in` once the element scrolls into view. Pair with the `reveal` class. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('is-in'); io.disconnect(); }
    }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** One observer for the whole app: reveals `.reveal` elements and drives the pointer spotlight on `.spot`. */
export function useAmbientMotion() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); }
    }, { threshold: 0.06 });
    const scan = () => document.querySelectorAll('.reveal:not([data-in])').forEach((el) => io.observe(el));
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    scan();

    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.('.spot') as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    // Click feedback: a ripple inside the button, plus a small spark burst on main actions.
    const add = (parent: HTMLElement, cls: string, css: Record<string, string>) => {
      const el = document.createElement('i');
      el.className = cls;
      el.setAttribute('aria-hidden', 'true');
      for (const [k, v] of Object.entries(css)) el.style.setProperty(k, v);
      el.addEventListener('animationend', () => el.remove());
      parent.appendChild(el);
    };
    const press = (e: PointerEvent) => {
      const b = (e.target as Element).closest?.('.btn, .nav-btn, [role=tab], .mode-switch button') as HTMLButtonElement | null;
      if (!b || b.disabled || reducedMotion()) return;
      const r = b.getBoundingClientRect();
      const size = Math.hypot(r.width, r.height) * 2;
      add(b, 'ripple', { width: `${size}px`, height: `${size}px`, left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px` });
      if (!b.classList.contains('btn-primary')) return;
      for (let i = 0; i < 12; i++) add(document.body, 'spark no-print', { left: `${e.clientX}px`, top: `${e.clientY}px`, '--a': `${i * 30}deg`, '--d': `${40 + (i % 3) * 18}px` });
    };
    // Soft light that follows a mouse, plus buttons that lean toward it.
    let glow: HTMLElement | null = null;
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion()) return;
      if (!glow) { glow = document.createElement('div'); glow.className = 'cursor-glow no-print'; glow.setAttribute('aria-hidden', 'true'); document.body.appendChild(glow); }
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const m = (e.target as Element).closest?.('.btn-primary') as HTMLElement | null;
      document.querySelectorAll<HTMLElement>('.btn-primary[data-lean]').forEach((x) => { if (x !== m) { x.style.translate = ''; x.removeAttribute('data-lean'); } });
      if (m && !(m as HTMLButtonElement).disabled) {
        const r = m.getBoundingClientRect();
        m.setAttribute('data-lean', '');
        m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.14}px ${(e.clientY - r.top - r.height / 2) * 0.22 - 2}px`;
      }
    };
    document.addEventListener('pointermove', follow, { passive: true });
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty('--scroll', String(max > 0 ? scrollY / max : 0));
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();
    return () => { io.disconnect(); mo.disconnect(); document.removeEventListener('pointermove', move); document.removeEventListener('pointerdown', press); document.removeEventListener('pointermove', follow); document.querySelector('.cursor-glow')?.remove(); window.removeEventListener('scroll', scroll); };
  }, []);
}
