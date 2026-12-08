import { useEffect, useState } from 'react';
import { reducedMotion } from '../motion';

const point = (i: number, total: number, r: number) => {
  const a = (i / total) * Math.PI * 2 - Math.PI / 2;
  return { x: 500 + r * Math.cos(a), y: 500 + r * Math.sin(a) };
};

export default function CosmoraIntro() {
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(() => reducedMotion());

  useEffect(() => {
    const a = window.setTimeout(() => setLeaving(true), 3500);
    const b = window.setTimeout(() => setDone(true), 4100);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, []);

  if (done) return null;

  return (
    <div aria-hidden className={`ci no-print${leaving ? ' ci-leave' : ''}`}>
      <style>{css}</style>
      <svg className="ci-logo" viewBox="0 0 1000 1000">
        <defs>
          <radialGradient id="ciDisc"><stop offset=".45" stopColor="#2a0d4a" /><stop offset="1" stopColor="#08020f" /></radialGradient>
          <radialGradient id="ciSoft"><stop offset=".7" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
          <linearGradient id="ciFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" /></linearGradient>
          <mask id="ciMask">
            <circle cx="500" cy="500" r="240" fill="url(#ciSoft)" />
            <rect x="0" y="610" width="1000" height="14" fill="url(#ciFade)" />
            <rect x="0" y="624" width="1000" height="376" fill="#000" />
          </mask>
        </defs>

        <circle cx="500" cy="500" r="488" fill="url(#ciDisc)" stroke="#f2b04c" strokeWidth="5" />
        <image href="./cosmora-core.jpg" x="260" y="260" width="480" height="480" mask="url(#ciMask)" />

        <g className="ci-turn" fill="none" stroke="#f6c477">
          <circle cx="500" cy="500" r="462" strokeWidth="14" strokeDasharray="3 21" />
          <circle cx="500" cy="500" r="440" strokeWidth="2" />
          <circle cx="500" cy="38" r="10" fill="#fff3cf" />
        </g>

        <g className="ci-turn ci-back">
          <circle cx="500" cy="500" r="362" fill="none" stroke="#f6c477" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => (
            <text key={i} {...point(i, 12, 401)} className="ci-sign" style={{ animationDelay: `${i * 0.2}s` }}>{String.fromCharCode(0x2648 + i, 0xfe0e)}</text>
          ))}
        </g>

        <g className="ci-turn ci-mid">
          <circle cx="500" cy="500" r="262" fill="none" stroke="#d58cff" strokeWidth="3" strokeDasharray="60 22 4 22" />
          {Array.from({ length: 9 }, (_, i) => (
            <text key={i} {...point(i, 9, 313)} className="ci-num" style={{ animationDelay: `${i * 0.25}s` }}>{i + 1}</text>
          ))}
        </g>

        <g className="ci-turn ci-fast">
          <circle cx="500" cy="500" r="362" fill="none" />
          <circle cx="500" cy="138" r="9" fill="#fff3cf" />
          <circle cx="500" cy="862" r="6" fill="#d58cff" />
        </g>
      </svg>
    </div>
  );
}

const css = `
.ci { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; background: #fff; pointer-events: none; transition: opacity .6s ease; }
html[data-theme="dark"] .ci { background: #0b0610; }
.ci-leave { opacity: 0; }
.ci-logo { width: min(82vw, 70vh, 440px); border-radius: 50%; box-shadow: 0 0 60px -6px rgba(150, 70, 210, .55); animation: ci-in .6s cubic-bezier(.2,.9,.25,1.3) both; }
@keyframes ci-in { from { transform: scale(.7) rotate(-20deg); opacity: .4; } }
.ci-turn { transform-box: view-box; transform-origin: 500px 500px; animation: ci-spin 24s linear infinite; }
.ci-back { animation-duration: 18s; animation-direction: reverse; }
.ci-mid { animation-duration: 12s; }
.ci-fast { animation-duration: 3s; }
@keyframes ci-spin { to { transform: rotate(360deg); } }
.ci-sign, .ci-num { text-anchor: middle; dominant-baseline: central; fill: #ffd08a; animation: ci-glow 2.4s ease-in-out infinite; }
.ci-sign { font-size: 50px; }
.ci-num { font: 700 36px var(--font-display); }
@keyframes ci-glow { 50% { fill: #fff8e6; opacity: .55; } }
`;
