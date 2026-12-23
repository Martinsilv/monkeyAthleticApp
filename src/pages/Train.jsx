// Registrar una serie y ver las marcas del ejercicio.
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProgressChart from '../components/ProgressChart.jsx';
import { useCelebrate } from '../components/CelebrationProvider.jsx';
import { btn, card, chip, errorText, input, label } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useChallenges, useExercises } from '../hooks/useLibrary.js';
import { currentChallenges } from '../lib/challenges.js';
import { formatShort, todayStr } from '../lib/dates.js';
import { GROUPS, filterExercises } from '../lib/exerciseSearch.js';
import { fmt } from '../lib/format.js';
import { loadExerciseMarks, loadRecentSets, recordSet } from '../services/progress.js';

const toNumber = (text) => parseFloat(String(text).replace(',', '.'));

function Stat({ title, value, note }) {
  return (
    <div className="bg-surface p-3">
      <em className="mb-1.5 block text-[11px] font-semibold uppercase not-italic tracking-wider text-muted">{title}</em>
      <b className="block font-display text-3xl font-extrabold leading-none tabular-nums">{value}</b>
      <span className="mt-1 block text-xs text-muted">{note}</span>
    </div>
  );
}

export default function Train() {
  const { profile } = useAuth();
  const exercises = useExercises();
  const challenges = useChallenges();
  const celebrate = useCelebrate();
  const [params, setParams] = useSearchParams();

  const [group, setGroup] = useState('Todos');
  const [exerciseId, setExerciseId] = useState(params.get('ex') || 'sentadilla');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [marks, setMarks] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const options = useMemo(() => filterExercises(exercises, '', group), [exercises, group]);
  const exercise = exercises.find((ex) => ex.id === exerciseId) || exercises[0];

  // Cuando cambia el ejercicio: traer sus marcas y repetir el último peso usado.
  useEffect(() => {
    if (!exercise) return undefined;
    let alive = true;
    setMarks(null);
    loadExerciseMarks(profile.uid, exercise.id).then((data) => {
      if (!alive) return;
      setMarks(data);
      const last = data?.history?.[data.history.length - 1];
      setWeight(last ? String(last.w) : '');
      setReps(last ? String(last.r) : '');
    }).catch(() => {});
    return () => { alive = false; };
  }, [exercise?.id, profile.uid]);

  useEffect(() => { loadRecentSets(profile.uid).then(setRecent).catch(() => {}); }, [profile.uid]);

  const pick = (event) => {
    setExerciseId(event.target.value);
    setParams({ ex: event.target.value }, { replace: true });
  };

  const submit = async (event) => {
    event.preventDefault();
    const w = exercise.bodyweight && weight === '' ? 0 : toNumber(weight);
    const r = parseInt(reps, 10);
    if (!(w >= 0) || w > 500 || (!exercise.bodyweight && w === 0)) return setError('Ingresá un peso entre 0,5 y 500 kg.');
    if (!(r >= 1) || r > 100) return setError('Las repeticiones van de 1 a 100.');
    setError('');
    setBusy(true);
    try {
      const { event: result, set } = await recordSet({
        profile,
        set: { exerciseId: exercise.id, exerciseName: exercise.name, weight: Math.round(w * 100) / 100, reps: r },
        challenges: currentChallenges(challenges, todayStr()),
      });
      celebrate(result, { exerciseName: exercise.name });
      setRecent((list) => [{ ...set, id: `new-${Date.now()}` }, ...list].slice(0, 10));
      setMarks(await loadExerciseMarks(profile.uid, exercise.id));
    } catch (e) {
      console.error(e);
      setError('No se pudo guardar la serie. Revisá tu conexión e intentá de nuevo.');
    }
    setBusy(false);
  };

  if (!exercise) return null;
  const best = marks?.history?.reduce((a, b) => (b.w > a.w || (b.w === a.w && b.r > a.r) ? b : a), marks.history[0]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <section>
        <h1 className="mb-3 border-b-[3px] border-ink pb-1.5 text-3xl font-extrabold uppercase">Registrar serie</h1>
        <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Grupo muscular">
          {['Todos', ...GROUPS].map((name) => (
            <button key={name} type="button" className={`${chip} shrink-0 ${group === name ? 'border-ink bg-ink text-bg' : ''}`} aria-pressed={group === name} onClick={() => setGroup(name)}>{name}</button>
          ))}
        </div>
        <form className="grid grid-cols-2 gap-3" onSubmit={submit} noValidate>
          <label className={`${label} col-span-2`} htmlFor="train-ex">Ejercicio
            <select id="train-ex" className={input} value={exercise.id} onChange={pick}>
              {!options.some((o) => o.id === exercise.id) && <option value={exercise.id}>{exercise.name}</option>}
              {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
          <label className={label} htmlFor="train-w">{exercise.bodyweight ? 'Peso extra (kg)' : 'Peso (kg)'}
            <input id="train-w" className={input} inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={exercise.bodyweight ? '0' : ''} />
          </label>
          <label className={label} htmlFor="train-r">Repeticiones
            <input id="train-r" className={input} inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} />
          </label>
          {error && <p className={`${errorText} col-span-2`} role="alert">{error}</p>}
          <button className={`${btn} col-span-2`} type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar serie'}</button>
        </form>
        <p className="mt-2 text-sm text-muted">
          {marks
            ? `Tu récord de peso es ${fmt(marks.maxWeight)} kg. Superalo, o hacé más repeticiones, y ganás bonus.`
            : `Primera vez en ${exercise.name}: la serie suma 20 XP de debut.`}
        </p>
      </section>

      {marks && best && (
        <section>
          <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 text-2xl font-extrabold uppercase">Mis marcas</h2>
          <div className="grid grid-cols-3 gap-px border border-line bg-line">
            <Stat title="Mejor peso" value={`${fmt(marks.maxWeight)} kg`} note={`× ${marks.repsAtMax} reps`} />
            <Stat title="Más reps" value={marks.maxReps} note="con peso exigente" />
            <Stat title="1RM estimado" value={`${fmt(marks.bestE1rm)} kg`} note="fórmula de Epley" />
          </div>
          <div className={`${card} border-t-0 p-3`}>
            <p className="mb-1 text-xs text-muted">1RM estimado de cada serie, en kg</p>
            <ProgressChart history={marks.history} />
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 text-2xl font-extrabold uppercase">Últimas series</h2>
          <ul>
            {recent.map((s) => (
              <li key={s.id} className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-line py-2.5">
                <span className="text-sm tabular-nums text-muted">{formatShort(s.date)}</span>
                <span className="min-w-0 truncate font-semibold">{s.exerciseName}</span>
                <span className="font-semibold tabular-nums">{s.weight ? `${fmt(s.weight)} kg × ` : ''}{s.reps}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
