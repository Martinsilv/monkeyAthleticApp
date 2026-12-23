// Conexión con el sistema de gestión del gym (cuotas y check-in por DNI).
// La consulta la hace una Cloud Function (functions/index.js > syncGymData), así los alumnos
// nunca leen directamente la lista de socios.
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase.js';

/**
 * @returns {Promise<{ member: null | {name:string, dueDay:string|null}, attendanceDays: string[] }>}
 */
export async function syncGymData() {
  const { data } = await httpsCallable(functions, 'syncGymData')();
  return data;
}
