// Reglas del juego (XP, récords, medallas). Todo son funciones puras: reciben datos y devuelven datos nuevos,
// sin tocar Firebase. Así se pueden probar (npm test) y es fácil ver qué hace cada una.
//
// ¿Querés cambiar cuántos puntos da algo? Tocá XP acá abajo.
import { MEDALS, isMedalEarned } from './medals.js';
import { levelFromXp, rankForLevel } from './ranks.js';
import { e1rm, referenceWeight } from './strength.js';

export const XP = {
  set: 5, // por cada serie registrada
  debut: 20, // primera vez que hacés un ejercicio
  weightPr: 25, // récord de peso
  repsPr: 15, // récord de repeticiones
  medal: 30, // por cada medalla nueva
  attendanceDay: 10, // por cada día nuevo de check-in
};

/** Ejercicios que usan las medallas de fuerza (ids de la biblioteca de ejercicios). */
export const KEY_LIFTS = { squat: 'sentadilla', bench: 'press-banca', deadlift: 'peso-muerto' };

const HISTORY_LIMIT = 40; // puntos que se guardan para el gráfico de cada ejercicio
const ENDURANCE_FACTOR = 0.4; // "peso exigente" para la medalla de resistencia

/** Estado de juego de un alumno (se guarda dentro de users/{uid}.game). */
export const emptyGame = () => ({
  xp: 0,
  medals: {}, // { idMedalla: 'YYYY-MM-DD' }
  stats: {
    sets: 0,
    prs: 0,
    exercisesTried: 0,
    maxWeight: 0,
    enduranceReps: 0,
    lifts: { squat: 0, bench: 0, deadlift: 0 },
    challengesDone: 0,
    friends: 0,
  },
  attendance: { totalDays: 0, weekStreak: 0, daysThisWeek: 0, bestWeekDays: 0, lastDay: null, recentDays: [], counted: 0, syncedAt: 0 },
});

/** Marcas de un ejercicio (se guardan en users/{uid}/exercises/{id}). */
export const emptyExercise = () => ({ maxWeight: 0, repsAtMax: 0, maxReps: 0, bestE1rm: 0, count: 0, history: [] });

/** Completa los campos que falten (por si el documento viene de una versión vieja). */
export function normalizeGame(game) {
  const base = emptyGame();
  return {
    ...base,
    ...game,
    stats: { ...base.stats, ...game?.stats, lifts: { ...base.stats.lifts, ...game?.stats?.lifts } },
    attendance: { ...base.attendance, ...game?.attendance },
  };
}

const refOf = (body) => referenceWeight(body?.bodyWeightKg, body?.heightCm);

/** Revisa qué medallas nuevas se ganaron y suma su XP. */
function settleMedals(game, body, today) {
  const ctx = { stats: game.stats, attendance: game.attendance, refWeight: refOf(body) };
  const earned = MEDALS.filter((medal) => !game.medals[medal.id] && isMedalEarned(medal, ctx)).map((m) => m.id);
  if (!earned.length) return { game, earned };
  const medals = { ...game.medals };
  earned.forEach((id) => {
    medals[id] = today;
  });
  return { game: { ...game, medals, xp: game.xp + earned.length * XP.medal }, earned };
}

/** Arma el "evento" que la pantalla usa para festejar (animaciones, avisos). */
function makeEvent(type, before, after, earned, extra = {}) {
  return {
    type,
    xpGain: after.xp - before.xp,
    levelBefore: levelFromXp(before.xp),
    levelAfter: levelFromXp(after.xp),
    medals: earned,
    tags: [],
    challenges: [],
    ...extra,
  };
}

/**
 * Registrar una serie.
 *   - Debut: primera vez en el ejercicio.
 *   - Récord de peso: más peso que nunca.
 *   - Récord de reps: más repeticiones que nunca con al menos la mitad de tu peso máximo
 *     (así 1 kg × 200 reps no cuenta como récord).
 * @returns {{ game, exercise, event }}
 */
export function applySet({ game: rawGame, exercise: rawExercise, set, body, today }) {
  const game = normalizeGame(rawGame);
  const exercise = { ...emptyExercise(), ...rawExercise };
  const { exerciseId, weight, reps } = set;

  const tags = [];
  let gain = XP.set;
  const firstTime = exercise.count === 0;
  if (firstTime) {
    tags.push('debut');
    gain += XP.debut;
  } else if (weight > exercise.maxWeight) {
    tags.push('weightPr');
    gain += XP.weightPr;
  } else if (weight >= exercise.maxWeight * 0.5 && reps > exercise.maxReps) {
    tags.push('repsPr');
    gain += XP.repsPr;
  }
  const isPr = tags.includes('weightPr') || tags.includes('repsPr');

  const maxWeight = Math.max(exercise.maxWeight, weight);
  const nextExercise = {
    maxWeight,
    repsAtMax: weight > exercise.maxWeight ? reps : weight === exercise.maxWeight ? Math.max(exercise.repsAtMax, reps) : exercise.repsAtMax,
    maxReps: weight >= maxWeight * 0.5 ? Math.max(exercise.maxReps, reps) : exercise.maxReps,
    bestE1rm: Math.max(exercise.bestE1rm, e1rm(weight, reps)),
    count: exercise.count + 1,
    history: [...exercise.history, { d: today, w: weight, r: reps, pr: isPr }].slice(-HISTORY_LIMIT),
  };

  const lifts = { ...game.stats.lifts };
  Object.entries(KEY_LIFTS).forEach(([key, id]) => {
    if (id === exerciseId) lifts[key] = Math.max(lifts[key], weight);
  });
  const isEndurance = weight > 0 && weight >= ENDURANCE_FACTOR * refOf(body);
  const stats = {
    ...game.stats,
    sets: game.stats.sets + 1,
    prs: game.stats.prs + (isPr ? 1 : 0),
    exercisesTried: game.stats.exercisesTried + (firstTime ? 1 : 0),
    maxWeight: Math.max(game.stats.maxWeight, weight),
    enduranceReps: isEndurance ? Math.max(game.stats.enduranceReps, reps) : game.stats.enduranceReps,
    lifts,
  };

  const withXp = { ...game, xp: game.xp + gain, stats };
  const { game: settled, earned } = settleMedals(withXp, body, today);
  return {
    game: settled,
    exercise: nextExercise,
    event: makeEvent('set', game, settled, earned, { exerciseId, weight, reps, tags }),
  };
}

/**
 * Sincronizar asistencia (check-in del gym). `attendance` viene de computeAttendance().
 * La primera sincronización toma los días anteriores como base y NO da XP por ellos
 * (sí pueden dar medallas); desde ahí, cada día nuevo suma XP.
 */
export function applyAttendance({ game: rawGame, attendance, body, today }) {
  const game = normalizeGame(rawGame);
  const firstSync = !game.attendance.syncedAt;
  const newDays = firstSync ? 0 : Math.max(0, attendance.totalDays - game.attendance.counted);
  const next = {
    ...game,
    xp: game.xp + newDays * XP.attendanceDay,
    attendance: {
      ...attendance,
      counted: firstSync ? attendance.totalDays : Math.max(game.attendance.counted, attendance.totalDays),
      syncedAt: Date.now(),
    },
  };
  const { game: settled, earned } = settleMedals(next, body, today);
  return { game: settled, event: makeEvent('attendance', game, settled, earned, { newDays }) };
}

/** Completar un reto semanal. */
export function applyChallengeDone({ game: rawGame, xpReward, challengeTitle, body, today }) {
  const game = normalizeGame(rawGame);
  const next = {
    ...game,
    xp: game.xp + xpReward,
    stats: { ...game.stats, challengesDone: game.stats.challengesDone + 1 },
  };
  const { game: settled, earned } = settleMedals(next, body, today);
  return { game: settled, event: makeEvent('challenge', game, settled, earned, { challenges: [challengeTitle] }) };
}

/** Actualizar la cantidad de amigos. */
export function applyFriends({ game: rawGame, friends, body, today }) {
  const game = normalizeGame(rawGame);
  const next = { ...game, stats: { ...game.stats, friends } };
  const { game: settled, earned } = settleMedals(next, body, today);
  return { game: settled, event: makeEvent('friends', game, settled, earned) };
}

/** Datos públicos del alumno (los ven sus amigos). No incluye peso, altura, DNI ni mail. */
export function toPublicProfile(uid, user, game) {
  const level = levelFromXp(game.xp);
  return {
    uid,
    displayName: user.displayName || 'Alumno',
    photoURL: user.photoURL || null,
    friendCode: user.friendCode,
    xp: game.xp,
    level,
    rankKey: rankForLevel(level).key,
    medals: Object.keys(game.medals),
    weekStreak: game.attendance.weekStreak,
    totalDays: game.attendance.totalDays,
    prs: game.stats.prs,
  };
}

/**
 * Junta varios eventos seguidos (por ejemplo: la serie + un reto que se completó con esa serie)
 * en uno solo, para mostrar un único festejo.
 */
export function combineEvents(events) {
  const [first, ...rest] = events;
  return rest.reduce(
    (all, next) => ({
      ...all,
      xpGain: all.xpGain + next.xpGain,
      levelAfter: next.levelAfter,
      medals: [...new Set([...all.medals, ...next.medals])],
      challenges: [...all.challenges, ...next.challenges],
    }),
    first,
  );
}
