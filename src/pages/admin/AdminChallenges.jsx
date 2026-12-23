// Retos semanales: el profe crea uno (ej. "30 dominadas") y los alumnos lo ven en Retos y en el inicio.
import { useEffect, useState } from 'react';
import { btn, btnDanger, btnGhost, card, chip, errorText, input, label } from '../../components/ui.js';
import { useExercises } from '../../hooks/useLibrary.js';
import { METRICS } from '../../lib/challenges.js';
import { addDays, formatLong, todayStr, weekKey } from '../../lib/dates.js';
import { deleteChallenge, listAllChallenges, saveChallenge } from '../../services/admin.js';

const blank = () => ({ title: '', description: '', exerciseId: '', metric: 'reps', target: '30', xpReward: '80', weekStart: weekKey(todayStr()), active: true });

export default function AdminChallenges() {
  const exercises = useExercises();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(null); // null = lista, objeto = formulario
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = () => listAllChallenges().then(setList);
  useEffect(() => { reload().catch(() => setError('No se pudo cargar la lista.')); }, []);
  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));

  const wrap = async (action) => {
    setBusy(true);
    setError('');
    try { await action(); await reload(); setForm(null); } catch (e) { console.error(e); setError('No se pudo guardar. Revisá tu conexión y tus permisos.'); }
    setBusy(false);
  };

  const save = (event) => {
    event.preventDefault();
    const target = Number(form.target);
    const xpReward = Number(form.xpReward);
    if (!form.title.trim()) return setError('El reto necesita un título.');
    if (!(target > 0)) return setError('La meta tiene que ser mayor a 0.');
    if (!(xpReward >= 0 && xpReward <= 1000)) return setError('El premio de XP va de 0 a 1000.');
    // Siempre se guarda el lunes de la semana elegida, aunque el profe haya elegido otro día.
    const weekStart = weekKey(form.weekStart);
    wrap(() => saveChallenge(editingId || `reto-${Date.now()}`, { ...form, title: form.title.trim(), description: form.description.trim(), target, xpReward, weekStart }));
  };

  if (!list) return <p className="text-muted">{error || 'Cargando…'}</p>;

  if (form) {
    return (
      <form className="flex max-w-xl flex-col gap-3" onSubmit={save} noValidate>
        <h2 className="text-3xl font-extrabold uppercase">{editingId ? 'Editar reto' : 'Nuevo reto semanal'}</h2>
        <label className={label} htmlFor="ch-title">Título<input id="ch-title" className={input} value={form.title} onChange={set('title')} placeholder="30 dominadas en la semana" /></label>
        <label className={label} htmlFor="ch-desc">Descripción (opcional)<input id="ch-desc" className={input} value={form.description} onChange={set('description')} /></label>
        <label className={label} htmlFor="ch-ex">Ejercicio
          <select id="ch-ex" className={input} value={form.exerciseId} onChange={set('exerciseId')}>
            <option value="">Cualquier ejercicio</option>
            {exercises.map((ex) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label} htmlFor="ch-metric">Qué se mide
            <select id="ch-metric" className={input} value={form.metric} onChange={set('metric')}>
              {Object.entries(METRICS).map(([key, m]) => <option key={key} value={key}>{m.label}</option>)}
            </select>
          </label>
          <label className={label} htmlFor="ch-target">Meta<input id="ch-target" className={input} inputMode="numeric" value={form.target} onChange={set('target')} /></label>
          <label className={label} htmlFor="ch-xp">Premio (XP)<input id="ch-xp" className={input} inputMode="numeric" value={form.xpReward} onChange={set('xpReward')} /></label>
          <label className={label} htmlFor="ch-week">Semana del<input id="ch-week" className={input} type="date" value={form.weekStart} onChange={set('weekStart')} /></label>
        </div>
        <label className="flex items-center gap-3 font-semibold" htmlFor="ch-active"><input id="ch-active" type="checkbox" className="h-5 w-5" checked={form.active} onChange={set('active')} />Activo</label>
        {error && <p className={errorText} role="alert">{error}</p>}
        <button className={btn} type="submit" disabled={busy}>Guardar reto</button>
        <button className={btnGhost} type="button" onClick={() => { setForm(null); setError(''); }}>Cancelar</button>
        {editingId && <button className={btnDanger} type="button" disabled={busy} onClick={() => wrap(() => deleteChallenge(editingId))}>Eliminar reto</button>}
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <button className={btn} type="button" onClick={() => { setForm(blank()); setEditingId(null); }}>Nuevo reto</button>
      {error && <p className={errorText} role="alert">{error}</p>}
      <ul className="flex flex-col gap-2">
        {list.map((c) => (
          <li key={c.id} className={`${card} flex items-center gap-3 p-3`}>
            <div className="min-w-0 flex-1">
              <b className="block truncate">{c.title}</b>
              <span className="text-xs text-muted">Semana del {formatLong(c.weekStart)} al {formatLong(addDays(c.weekStart, 6))} · meta {c.target} · {c.xpReward} XP</span>
            </div>
            {!c.active && <span className={chip}>Inactivo</span>}
            <button type="button" className={btnGhost} onClick={() => { setForm({ ...blank(), ...c, target: String(c.target), xpReward: String(c.xpReward) }); setEditingId(c.id); }}>Editar</button>
          </li>
        ))}
        {!list.length && <li className="py-6 text-center text-muted">Todavía no creaste retos.</li>}
      </ul>
    </div>
  );
}
