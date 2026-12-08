import type { KeyboardEvent } from 'react';

/**
 * Enter-to-submit without a native <form>. Embedded (sandboxed) viewers block real form
 * submission, which silently killed the Calculate and Reveal buttons.
 */
export const onEnter = (run: () => void) => (e: KeyboardEvent) => {
  const t = e.target as HTMLInputElement;
  if (e.key !== 'Enter' || e.defaultPrevented || t.tagName !== 'INPUT' || t.type === 'checkbox') return;
  e.preventDefault();
  run();
};
