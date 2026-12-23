// Datos que cambian poco y se leen una sola vez por sesión: ejercicios, programa y retos.
// Los guardamos en memoria para que la app no vaya lenta ni gaste lecturas de más.
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase.js';
import { BASE_EXERCISES } from '../data/baseExercises.js';
import { DEFAULT_PROGRAM } from '../config/app.js';
import { sortExercises } from '../lib/exerciseSearch.js';

const cache = new Map();

/** Ejecuta `loader` una sola vez por clave y recuerda el resultado. */
export function cached(key, loader) {
  if (!cache.has(key)) cache.set(key, loader().catch((error) => { cache.delete(key); throw error; }));
  return cache.get(key);
}

/** Borra la memoria (el panel del profe lo llama después de guardar cambios). */
export const clearLibraryCache = () => cache.clear();

/** Ejercicios activos. Si el profe todavía no cargó ninguno en la base, se usa la biblioteca base. */
export const loadExercises = () =>
  cached('exercises', async () => {
    const snap = await getDocs(collection(db, 'exercises'));
    const fromDb = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return sortExercises((fromDb.length ? fromDb : BASE_EXERCISES).filter((ex) => ex.active !== false));
  });

/** Todos los ejercicios para el panel del profe (incluye los desactivados). */
export async function loadAllExercisesForAdmin() {
  const snap = await getDocs(collection(db, 'exercises'));
  const fromDb = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return { list: sortExercises(fromDb.length ? fromDb : BASE_EXERCISES), seeded: fromDb.length > 0 };
}

export const loadProgram = () =>
  cached('program', async () => {
    const snap = await getDoc(doc(db, 'config', 'program'));
    return { ...DEFAULT_PROGRAM, ...(snap.exists() ? snap.data() : {}) };
  });

export const loadActiveChallenges = () =>
  cached('challenges', async () => {
    const snap = await getDocs(query(collection(db, 'challenges'), where('active', '==', true)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  });
