import type { ReactNode } from 'react';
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
