import { useEffect, type ReactNode } from 'react';
import Logo from '../components/Logo';

export function Letterhead({ title, subtitle, date }: { title: string; subtitle: string; date: Date }) {
  return (
    <header className="rp-head">
      <div className="rp-brand"><Logo className="rp-logo" /><div><h1>{title}</h1><p>{subtitle}</p></div></div>
      <p className="rp-date">Prepared<br /><strong>{date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
    </header>
  );
}

export function Page({ title, children, first }: { title: string; children: ReactNode; first?: boolean }) {
  return (
    <section className={first ? 'rp-page' : 'rp-page rp-break'}>
      <h2 className="rp-title">{title}</h2>
      {children}
    </section>
  );
}

/** Contents page. The list is filled synchronously just before printing from the report's own section titles. */
export function Toc() {
  useEffect(() => {
    const fill = () => {
      document.querySelectorAll<HTMLElement>('.rp-toc').forEach((box) => {
        let root: HTMLElement | null = box;
        while (root && root.querySelectorAll('.rp-title').length < 2) root = root.parentElement;
        if (!root) return;
        const titles = Array.from(root.querySelectorAll('.rp-title')).map((h) => (h.textContent || '').trim()).filter((x) => x && x !== 'Contents');
        const ol = document.createElement('ol');
        titles.forEach((x) => { const li = document.createElement('li'); li.textContent = x; ol.appendChild(li); });
        box.replaceChildren(ol);
      });
    };
    window.addEventListener('beforeprint', fill);
    return () => window.removeEventListener('beforeprint', fill);
  }, []);
  return <Page title="Contents"><div className="rp-toc" /></Page>;
}
