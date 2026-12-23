// Resumen: cuántos alumnos hay, quiénes vinieron esta semana, quiénes están por abandonar y el ranking.
import { card } from '../../components/ui.js';
import Plate from '../../components/Plate.jsx';
import { rankForLevel } from '../../lib/ranks.js';
import { todayStr, weekKey } from '../../lib/dates.js';
import { useStudents } from './useStudents.js';

function Stat({ title, value }) {
  return (
    <div className={`${card} p-3`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{title}</p>
      <p className="font-display text-4xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { students, error } = useStudents();
  if (error) return <p className="font-semibold text-danger" role="alert">{error}</p>;
  if (!students) return <p className="text-muted">Cargando…</p>;

  const only = students.filter((s) => s.role !== 'admin');
  const monday = weekKey(todayStr());
  const thisWeek = only.filter((s) => s.lastDay && s.lastDay >= monday).length;
  const expired = only.filter((s) => s.membership.state === 'expired').length;
  const atRisk = only.filter((s) => s.atRisk).sort((a, b) => (b.daysAway ?? 999) - (a.daysAway ?? 999));
  const top = [...only].sort((a, b) => b.xp - a.xp).slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat title="Alumnos" value={only.length} />
        <Stat title="Vinieron esta semana" value={thisWeek} />
        <Stat title="Cuota vencida" value={expired} />
        <Stat title="En riesgo" value={atRisk.length} />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-2xl font-extrabold uppercase">En riesgo de abandonar</h2>
          <p className="mb-2 text-sm text-muted">Más de 7 días sin venir (o que nunca vinieron) y con la cuota al día.</p>
          <ul className="flex flex-col gap-1.5">
            {atRisk.slice(0, 8).map((s) => (
              <li key={s.uid} className={`${card} flex justify-between gap-3 p-2.5`}><b className="truncate">{s.displayName}</b><span className="shrink-0 text-muted">{s.daysAway === null ? 'Nunca vino' : `${s.daysAway} días`}</span></li>
            ))}
            {!atRisk.length && <li className="text-muted">Nadie en riesgo por ahora.</li>}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-extrabold uppercase">Ranking de XP</h2>
          <ol className="flex flex-col gap-1.5">
            {top.map((s, i) => (
              <li key={s.uid} className={`${card} flex items-center gap-3 p-2.5`}>
                <span className="w-5 text-center font-display text-xl font-extrabold text-muted">{i + 1}</span>
                <Plate rankKey={rankForLevel(s.level).key} size={32} showKg={false} />
                <b className="min-w-0 flex-1 truncate">{s.displayName}</b>
                <span className="tabular-nums text-muted">Nv {s.level} · {s.xp} XP</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
