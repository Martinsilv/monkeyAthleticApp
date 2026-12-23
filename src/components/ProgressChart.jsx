// Gráfico de la evolución de un ejercicio (1RM estimado de cada serie). SVG propio, sin librerías.
import { fmt } from '../lib/format.js';
import { formatShort } from '../lib/dates.js';
import { e1rm } from '../lib/strength.js';

const W = 340;
const H = 150;
const PAD = { left: 36, right: 14, top: 14, bottom: 26 };

export default function ProgressChart({ history }) {
  if (!history?.length) return null;
  const points = history.map((item) => ({ date: item.d, value: e1rm(item.w, item.r), pr: item.pr }));
  const values = points.map((p) => p.value);
  const low = Math.floor((Math.min(...values) - 1) / 10) * 10;
  const high = Math.max(Math.ceil((Math.max(...values) + 1) / 10) * 10, low + 10);
  const mid = (low + high) / 2;

  const x = (i) => (points.length === 1 ? PAD.left + (W - PAD.left - PAD.right) / 2 : PAD.left + ((W - PAD.left - PAD.right) * i) / (points.length - 1));
  const y = (v) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - (v - low) / (high - low));
  const last = points[points.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Evolución del 1RM estimado, de ${fmt(points[0].value)} a ${fmt(last.value)} kg`}>
      {[low, mid, high].map((v) => (
        <g key={v}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="var(--line)" />
          <text x={PAD.left - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{fmt(v)}</text>
        </g>
      ))}
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r={p.pr ? 4.5 : 3} fill={p.pr ? 'var(--accent)' : 'var(--surface)'} stroke="var(--accent)" strokeWidth="2" />
      ))}
      <text x={x(points.length - 1)} y={y(last.value) - 9} textAnchor="end" fontSize="12" fontWeight="600" fill="var(--ink)">{fmt(last.value)} kg</text>
      <text x={PAD.left} y={H - 6} fontSize="11" fill="var(--muted)">{formatShort(points[0].date)}</text>
      <text x={W - PAD.right} y={H - 6} textAnchor="end" fontSize="11" fill="var(--muted)">{formatShort(last.date)}</text>
    </svg>
  );
}
