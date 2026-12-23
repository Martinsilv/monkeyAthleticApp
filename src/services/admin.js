// Operaciones del panel del profe. Solo funcionan si el usuario tiene role: 'admin' (ver firestore.rules).
import { collection, deleteDoc, doc, getDocs, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase.js';
import { BASE_EXERCISES } from '../data/baseExercises.js';
import { clearLibraryCache } from './library.js';
import { mediaFromUrl } from '../lib/media.js';

/** Todos los alumnos. Para gimnasios de cientos de alumnos alcanza; si crece, conviene paginar. */
export async function listStudents() {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

export const setUserRole = (uid, role) => updateDoc(doc(db, 'users', uid), { role });

/** Desvincula el DNI del alumno (vuelve a pedirlo al entrar). */
export const unlinkStudent = (uid) => updateDoc(doc(db, 'users', uid), { dni: '', membership: null });

/** Convierte lo que se escribe en el formulario en el documento del ejercicio. */
export function buildExercise(form) {
  const media = mediaFromUrl(form.mediaUrl);
  return {
    name: form.name.trim(),
    group: form.group,
    equipment: form.equipment.trim(),
    bodyweight: Boolean(form.bodyweight),
    aliases: form.aliases.trim(),
    tip: form.tip.trim(),
    mediaType: media.type,
    mediaUrls: form.mediaUrl.trim() ? [media.type === 'youtube' ? media.embedUrl : media.url] : [],
    active: form.active !== false,
  };
}

export async function saveExercise(id, data) {
  await setDoc(doc(db, 'exercises', id), data, { merge: true });
  clearLibraryCache();
}

export async function deleteExercise(id) {
  await deleteDoc(doc(db, 'exercises', id));
  clearLibraryCache();
}

/** Copia la biblioteca base a la base de datos, para poder editarla. No pisa ejercicios que ya existen. */
export async function seedBaseExercises(existingIds = []) {
  const batch = writeBatch(db);
  BASE_EXERCISES.filter((ex) => !existingIds.includes(ex.id)).forEach(({ id, ...data }) => {
    batch.set(doc(db, 'exercises', id), data);
  });
  await batch.commit();
  clearLibraryCache();
}

export async function listAllChallenges() {
  const snap = await getDocs(collection(db, 'challenges'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.weekStart.localeCompare(a.weekStart));
}

export async function saveChallenge(id, data) {
  await setDoc(doc(db, 'challenges', id), data, { merge: true });
  clearLibraryCache();
}

export async function deleteChallenge(id) {
  await deleteDoc(doc(db, 'challenges', id));
  clearLibraryCache();
}

export async function saveProgram(data) {
  await setDoc(doc(db, 'config', 'program'), data, { merge: true });
  clearLibraryCache();
}
