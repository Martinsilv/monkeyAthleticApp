// Disco de rango (como un disco olímpico). Se usa en el inicio, la escalera de rangos y los festejos.
import { rankByKey } from '../lib/ranks.js';

export default function Plate({ rankKey, size = 112, showKg = true, className = '' }) {
  const rank = rankByKey(rankKey);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Disco ${rank.name} de ${rank.kg} kg`} className={className}>
      <circle cx="50" cy="50" r="48" fill={rank.plate} stroke={rank.rim} strokeWidth="2" />
      <circle cx="50" cy="50" r="38" fill="none" stroke={rank.rim} strokeWidth="2" opacity=".7" />
      <circle cx="50" cy="50" r="11" fill="var(--surface)" stroke={rank.rim} strokeWidth="2" />
      {showKg && (
        <text x="50" y="77" textAnchor="middle" fill={rank.ink} style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17 }}>
          {rank.kg} KG
        </text>
      )}
    </svg>
  );
}
