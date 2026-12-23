// Lista de alumnos con búsqueda, estado de cuota, nivel, racha y acciones (desvincular DNI, dar permiso de profe).
import { useMemo, useState } from 'react';
import { btnDanger, btnGhost, card, chip, input } from '../../components/ui.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatShort } from '../../lib/dates.js';
import { setUserRole, unlinkStudent } from '../../services/admin.js';
import { useStudents } from './useStudents.js';

const CUOTA = {
  ok: ['Al día', 'text-ok'], tomorrow: ['Vence mañana', 'text-muted'], today: ['Vence hoy', 'text-danger'],
  expired: ['Vencida', 'text-danger'], unknown: ['Sin vincular', 'text-muted'],
};

export default function AdminStudents() {
  const { profile } = useAuth();
  const { students, error, reload } = useStudents();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('todos'); // todos | vencida | riesgo
  const [confirm, setConfirm] = useState(null); // { uid, action }

  const shown = useMemo(() => {
    const text = query.trim().toLowerCase();
    return (students || [])
      .filter((s) => !text || `${s.displayName} ${s.email} ${s.dni}`.toLowerCase().includes(text))
      .filter((s) => filter === 'todos' || (filter === 'vencida' ? s.membership.state === 'expired' : s.atRisk))
      .sort((a, b) => a.displayName.localeCompare(b.displayName, 'es'));
  }, [students, query, filter]);

  const run = async (action, s) => {
    if (action === 'unlink') await unlinkStudent(s.uid);
    if (action === 'admin') await setUserRole(s.uid, s.role === 'admin' ? 'student' : 'admin');
    setConfirm(null);
    reload();
  };

  if (error) return <p className="font-semibold text-danger" role="alert">{error}</p>;
  if (!students) return <p className="text-muted">Cargando…</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="student-search" className={input} type="search" placeholder="Buscar por nombre, mail o DNI" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar alumno" />
        <div className="flex gap-1.5" role="group" aria-label="Filtro">
          {[['todos', 'Todos'], ['vencida', 'Cuota vencida'], ['riesgo', 'En riesgo']].map(([key, name]) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`${chip} shrink-0 ${filter === key ? 'border-ink bg-ink text-bg' : ''}`}>{name}</button>
          ))}
        </div>
      </div>
      <p className="text-sm text-muted">{shown.length} de {students.length} alumnos</p>

      <ul className="flex flex-col gap-2">
        {shown.map((s) => (
          <li key={s.uid} className={`${card} flex flex-col gap-2 p-3`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <b className="min-w-0 truncate">{s.displayName} {s.role === 'admin' && <span className={chip}>Profe</span>}</b>
              <span className={`text-sm font-semibold ${CUOTA[s.membership.state][1]}`}>{CUOTA[s.membership.state][0]}</span>
            </div>
            <p className="text-sm tabular-nums text-muted">
              Nv {s.level} · {s.xp} XP · {s.medalCount} medallas · racha {s.weekStreak} · {s.lastDay ? `última visita ${formatShort(s.lastDay)}` : 'sin visitas'}
            </p>
            <p className="truncate text-xs text-muted">{s.email} · DNI {s.dni || '—'}{s.membership?.name ? ` (en el gym: ${s.membership.name})` : ''}</p>
            {s.uid !== profile.uid && (
              confirm?.uid === s.uid ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{confirm.action === 'unlink' ? '¿Desvincular el DNI?' : s.role === 'admin' ? '¿Quitar permiso de profe?' : '¿Dar permiso de profe?'}</span>
                  <button type="button" className={btnDanger} onClick={() => run(confirm.action, s)}>Confirmar</button>
                  <button type="button" className={btnGhost} onClick={() => setConfirm(null)}>Cancelar</button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnGhost} onClick={() => setConfirm({ uid: s.uid, action: 'unlink' })} disabled={!s.dni}>Desvincular DNI</button>
                  <button type="button" className={btnGhost} onClick={() => setConfirm({ uid: s.uid, action: 'admin' })}>{s.role === 'admin' ? 'Quitar permiso de profe' : 'Hacer profe'}</button>
                </div>
              )
            )}
          </li>
        ))}
        {!shown.length && <li className="py-6 text-center text-muted">No hay alumnos con ese filtro.</li>}
      </ul>
    </div>
  );
}
