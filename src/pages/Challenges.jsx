// Retos semanales creados por el profe (dominadas, flexiones, etc.).
import { useEffect, useMemo, useState } from 'react';
import ProgressBar from '../components/ProgressBar.jsx';
import { card } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useChallenges, useExercises } from '../hooks/useLibrary.js';
import { METRICS, currentChallenges } from '../lib/challenges.js';
import { addDays, formatLong, todayStr } from '../lib/dates.js';
import { loadChallengeProgress } from '../services/progress.js';

export default function Challenges() {
  const { profile } = useAuth();
  const challenges = useChallenges();
  const exercises = useExercises();
  const today = todayStr();
  const active = useMemo(() => currentChallenges(challenges, today), [challenges, today]);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    if (active.length) loadChallengeProgress(profile.uid, active).then(setProgress).catch(() => {});
  }, [active, profile.uid]);

  const exerciseName = (id) => exercises.find((ex) => ex.id === id)?.name || 'Cualquier ejercicio';

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <h1 className="border-b-[3px] border-ink pb-1.5 text-3xl font-extrabold uppercase">Retos de la semana</h1>
      {!active.length && <p className={`${card} border-dashed p-5 text-muted`}>Todavía no hay retos esta semana. Tu profe los publica los lunes. Mientras tanto, sumá series para subir de rango.</p>}
      <ul className="flex flex-col gap-4">
        {active.map((c) => {
          const state = progress[c.id] || { value: 0, done: false };
          return (
            <li key={c.id} className={`${card} flex flex-col gap-2 p-4`}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-2xl font-extrabold uppercase">{c.title}</h2>
                <span className="shrink-0 font-display text-xl font-extrabold text-accent">+{c.xpReward} XP</span>
              </div>
              {c.description && <p className="text-muted">{c.description}</p>}
              <p className="text-sm text-muted">{exerciseName(c.exerciseId)} · {METRICS[c.metric].label} · hasta el {formatLong(addDays(c.weekStart, 6))}</p>
              <ProgressBar percent={(100 * state.value) / c.target} label={c.title} />
              <p className="text-sm font-semibold tabular-nums">
                {state.done ? 'Reto completado' : `${Math.min(state.value, c.target)} / ${c.target} ${METRICS[c.metric].unit}`}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
