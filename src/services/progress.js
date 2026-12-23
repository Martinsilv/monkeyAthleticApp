// Guardar entrenamientos y asistencia. Es el único lugar que escribe XP, medallas y marcas.
//
// users/{uid}/sets/{id}                  -> cada serie registrada
// users/{uid}/exercises/{ejercicio}      -> marcas por ejercicio (récords e historial para el gráfico)
// users/{uid}/challengeProgress/{reto}   -> avance de cada reto semanal
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from './firebase.js';
import { todayStr } from '../lib/dates.js';
import {
  applyAttendance,
  applyChallengeDone,
  applyFriends,
  applySet,
  combineEvents,
  toPublicProfile,
} from '../lib/gamification.js';
import { applyChallengeSet } from '../lib/challenges.js';
import { computeAttendance } from '../lib/streak.js';

const userRef = (uid) => doc(db, 'users', uid);
const bodyOf = (profile) => ({ bodyWeightKg: profile.bodyWeightKg, heightCm: profile.heightCm });

/** Escribe el estado de juego nuevo en el perfil privado y en el público. */
function writeGame(batch, profile, game) {
  batch.update(userRef(profile.uid), { game });
  batch.set(doc(db, 'publicProfiles', profile.uid), toPublicProfile(profile.uid, profile, game), { merge: true });
}

/** Marcas de un ejercicio (null si nunca lo hizo). */
export async function loadExerciseMarks(uid, exerciseId) {
  const snap = await getDoc(doc(db, 'users', uid, 'exercises', exerciseId));
  return snap.exists() ? snap.data() : null;
}

/** Últimas series registradas, de la más nueva a la más vieja. */
export async function loadRecentSets(uid, count = 10) {
  const snap = await getDocs(query(collection(db, 'users', uid, 'sets'), orderBy('createdAt', 'desc'), limit(count)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Avance de los retos activos: { [idReto]: { value, done } } */
export async function loadChallengeProgress(uid, challenges) {
  const entries = await Promise.all(
    challenges.map(async (challenge) => {
      const snap = await getDoc(doc(db, 'users', uid, 'challengeProgress', challenge.id));
      return [challenge.id, snap.exists() ? snap.data() : { value: 0, done: false }];
    }),
  );
  return Object.fromEntries(entries);
}

/**
 * Registrar una serie. Calcula XP, récords, medallas y retos, y guarda todo junto.
 * @returns {{ event, set }} event es lo que se festeja en pantalla
 */
export async function recordSet({ profile, set, challenges = [] }) {
  const today = todayStr();
  const marksRef = doc(db, 'users', profile.uid, 'exercises', set.exerciseId);
  const marks = await getDoc(marksRef);

  const base = applySet({ game: profile.game, exercise: marks.exists() ? marks.data() : null, set, body: bodyOf(profile), today });
  let game = base.game;
  const events = [base.event];

  const batch = writeBatch(db);
  const progressBefore = await loadChallengeProgress(profile.uid, challenges);
  for (const challenge of challenges) {
    const progress = applyChallengeSet(progressBefore[challenge.id], challenge, set);
    batch.set(doc(db, 'users', profile.uid, 'challengeProgress', challenge.id), {
      value: progress.value,
      done: progress.done,
      ...(progress.justDone ? { doneOn: today } : {}),
    });
    if (progress.justDone) {
      const done = applyChallengeDone({ game, xpReward: challenge.xpReward, challengeTitle: challenge.title, body: bodyOf(profile), today });
      game = done.game;
      events.push(done.event);
    }
  }

  batch.set(marksRef, base.exercise);
  batch.set(doc(collection(db, 'users', profile.uid, 'sets')), { ...set, date: today, createdAt: serverTimestamp() });
  writeGame(batch, profile, game);
  await batch.commit();

  return { event: combineEvents(events), set: { ...set, date: today } };
}

/**
 * Actualizar asistencia con los días de check-in que devuelve el gimnasio.
 * Solo escribe si algo cambió. Devuelve el evento a festejar (o null).
 */
export async function saveAttendance({ profile, days, minDays }) {
  const today = todayStr();
  const attendance = computeAttendance(days, today, minDays);
  const result = applyAttendance({ game: profile.game, attendance, body: bodyOf(profile), today });

  const before = profile.game?.attendance || {};
  const after = result.game.attendance;
  const changed =
    before.totalDays !== after.totalDays ||
    before.weekStreak !== after.weekStreak ||
    before.daysThisWeek !== after.daysThisWeek ||
    before.lastDay !== after.lastDay ||
    result.event.medals.length > 0;
  if (!changed) return null;

  const batch = writeBatch(db);
  writeGame(batch, profile, result.game);
  await batch.commit();
  return result.event;
}

/** Actualizar la cantidad de amigos (para las medallas sociales). */
export async function saveFriendCount({ profile, friends }) {
  if ((profile.game?.stats?.friends || 0) === friends) return null;
  const result = applyFriends({ game: profile.game, friends, body: bodyOf(profile), today: todayStr() });
  const batch = writeBatch(db);
  writeGame(batch, profile, result.game);
  await batch.commit();
  return result.event;
}
