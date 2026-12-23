// Dibujo de una medalla. Ganada: con el color de su disco. Sin ganar: gris y punteada.
import { rankByKey } from '../lib/ranks.js';

export default function MedalBadge({ medal, earned = true, width = 52 }) {
  const rank = rankByKey(medal.color);
  const length = medal.glyph.length;
  const fontSize = length <= 2 ? 26 : length === 3 ? 22 : length === 4 ? 18 : 15;
  const ribbon = earned ? rank.rim : 'var(--line-strong)';
  return (
    <svg viewBox="0 0 64 78" width={width} height={Math.round((width * 78) / 64)} aria-hidden="true">
      <polygon points="16,0 30,0 38,28 24,28" fill={ribbon} />
      <polygon points="48,0 34,0 26,28 40,28" fill={ribbon} opacity=".75" />
      <circle
        cx="32" cy="48" r="26"
        fill={earned ? rank.plate : 'var(--surface)'}
        stroke={earned ? rank.rim : 'var(--line-strong)'}
        strokeWidth="3"
        strokeDasharray={earned ? undefined : '4 3'}
      />
      {earned && <circle cx="32" cy="48" r="20" fill="none" stroke={rank.rim} strokeWidth="1.5" opacity=".6" />}
      <text
        x="32" y={48 + fontSize * 0.35} textAnchor="middle"
        fill={earned ? rank.ink : 'var(--muted)'}
        style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize }}
      >
        {medal.glyph}
      </text>
    </svg>
  );
}
