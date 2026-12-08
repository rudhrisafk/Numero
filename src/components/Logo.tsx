import { useId } from 'react';

/** Brand mark: an eight-petal lotus around a bindu, on a glass-lit tile. Follows the active theme colour. */
export default function Logo({ className = '' }: { className?: string }) {
  const id = useId();
  const petal = 'M32 8C37.5 15 38.5 21.5 32 28C25.5 21.5 26.5 15 32 8Z';
  return (
    <svg viewBox="0 0 64 64" className={`logo ${className}`} aria-hidden>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--color-gold), #ff9a56 45%)' }} />
          <stop offset=".55" style={{ stopColor: 'var(--color-gold)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--color-gold), #12001f 55%)' }} />
        </linearGradient>
        <linearGradient id={`${id}au`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3cf" /><stop offset="1" stopColor="#f2b04c" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill={`url(#${id}bg)`} />
      <path d="M0 19C0 6 6 0 19 0h26c13 0 19 6 19 19v4C44 33 20 33 0 25Z" fill="#fff" opacity=".13" />
      <rect x=".75" y=".75" width="62.5" height="62.5" rx="18.25" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" />
      <g className="logo-petals">
        {[0, 90, 180, 270].map((a) => <path key={a} d={petal} transform={`rotate(${a} 32 32)`} fill={`url(#${id}au)`} />)}
        {[45, 135, 225, 315].map((a) => <path key={a} d={petal} transform={`rotate(${a} 32 32)`} fill="#fff" fillOpacity=".5" />)}
      </g>
      <circle cx="32" cy="32" r="6.5" fill="#fff8e6" />
      <circle cx="32" cy="32" r="2.6" style={{ fill: 'var(--color-gold)' }} />
    </svg>
  );
}
