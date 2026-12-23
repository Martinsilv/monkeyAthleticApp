// Hooks para leer ejercicios, programa y retos (con memoria, ver services/library.js).
import { useEffect, useState } from 'react';
import { DEFAULT_PROGRAM } from '../config/app.js';
import { BASE_EXERCISES } from '../data/baseExercises.js';
import { loadActiveChallenges, loadExercises, loadProgram } from '../services/library.js';
import { sortExercises } from '../lib/exerciseSearch.js';

/** Carga `loader` y devuelve el resultado (o `initial` mientras llega o si falla). */
function useLoaded(loader, initial) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    let alive = true;
    loader().then((data) => alive && setValue(data)).catch((error) => console.warn(error));
    return () => { alive = false; };
  }, [loader]);
  return value;
}

/** Ejercicios activos (arranca con la biblioteca base para que nunca se vea vacío). */
export const useExercises = () => useLoaded(loadExercises, sortExercises(BASE_EXERCISES));
export const useProgram = () => useLoaded(loadProgram, DEFAULT_PROGRAM);
export const useChallenges = () => useLoaded(loadActiveChallenges, []);
