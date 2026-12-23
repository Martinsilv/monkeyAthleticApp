// Retos semanales. Los crea el profe desde el panel (Retos).
// Un reto tiene: title, exerciseId ('' = cualquier ejercicio), metric, target, xpReward, weekStart (lunes), active.

export const METRICS = {
  reps: { label: 'Repeticiones totales', unit: 'reps' },
  sets: { label: 'Series', unit: 'series' },
  weight: { label: 'Peso máximo', unit: 'kg' },
};

/** Retos activos esta semana (la fecha de hoy cae entre el lunes de inicio y el domingo). */
export function currentChallenges(list, today) {
  return list.filter((challenge) => {
    if (!challenge.active) return false;
    const start = new Date(`${challenge.weekStart}T12:00:00`);
    const now = new Date(`${today}T12:00:00`);
    const days = Math.round((now - start) / 86400000);
    return days >= 0 && days <= 6;
  });
}

/**
 * Suma una serie al progreso de un reto.
 * @returns {{value:number, done:boolean, justDone:boolean}} justDone es true solo la vez que se completa
 */
export function applyChallengeSet(progress, challenge, set) {
  const before = progress || { value: 0, done: false };
  const matches = !challenge.exerciseId || challenge.exerciseId === set.exerciseId;
  if (!matches) return { ...before, justDone: false };

  let value = before.value;
  if (challenge.metric === 'reps') value += set.reps;
  else if (challenge.metric === 'sets') value += 1;
  else if (challenge.metric === 'weight') value = Math.max(value, set.weight);

  const done = value >= challenge.target;
  return { value, done, justDone: done && !before.done };
}
