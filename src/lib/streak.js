// Asistencia y racha. La racha cuenta SEMANAS seguidas en las que el alumno vino
// al menos `minDays` días (por defecto 3). Pensada para que venga al gym de seguido.
import { addDays, weekKey } from './dates.js';

/**
 * @param {string[]} days    días con check-in ("YYYY-MM-DD"), pueden venir repetidos
 * @param {string}   today   día de hoy
 * @param {number}   minDays días por semana que hay que cumplir
 */
export function computeAttendance(days, today, minDays = 3) {
  const unique = [...new Set(days)].sort();
  const perWeek = {};
  unique.forEach((day) => {
    const key = weekKey(day);
    perWeek[key] = (perWeek[key] || 0) + 1;
  });

  let key = weekKey(today);
  const daysThisWeek = perWeek[key] || 0;
  // La semana en curso todavía no cortó la racha: si aún no llegó a la meta, miramos la anterior.
  if (daysThisWeek < minDays) key = addDays(key, -7);

  let weekStreak = 0;
  while ((perWeek[key] || 0) >= minDays) {
    weekStreak += 1;
    key = addDays(key, -7);
  }

  return {
    totalDays: unique.length,
    weekStreak,
    daysThisWeek,
    bestWeekDays: Math.max(0, ...Object.values(perWeek)),
    lastDay: unique.length ? unique[unique.length - 1] : null,
    recentDays: unique.slice(-14), // para dibujar la semana en la pantalla de inicio
  };
}
