/** Original geometric ornament built from rotated shapes. */
export default function Mandala({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={`mandala no-print pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth=".45">
      <g className="m-spin loop">
        {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx="0" cy="-62" rx="9" ry="30" transform={`rotate(${i * 15})`} />)}
        <circle r="96" strokeDasharray="1 4" />
      </g>
      <g className="m-spin-rev loop">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -46 C14 -30 14 -16 0 -6 C-14 -16 -14 -30 0 -46Z" transform={`rotate(${i * 30})`} />)}
        <circle r="48" /><circle r="32" strokeDasharray="3 3" />
      </g>
    </svg>
  );
}
