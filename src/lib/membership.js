// Estado de la cuota según su fecha de vencimiento.
// Mismos avisos que el check-in del gym: "Mañana vence", "Vence hoy" y cuota vencida.
import { diffDays } from './dates.js';

/**
 * @param {string|null} dueDay fecha de vencimiento "YYYY-MM-DD" (null si no hay dato)
 * @param {string}      today  día de hoy
 * @returns {{state: 'ok'|'tomorrow'|'today'|'expired'|'unknown', daysLeft: number|null}}
 */
export function membershipStatus(dueDay, today) {
  if (!dueDay) return { state: 'unknown', daysLeft: null };
  const daysLeft = diffDays(dueDay, today);
  if (daysLeft < 0) return { state: 'expired', daysLeft };
  if (daysLeft === 0) return { state: 'today', daysLeft };
  if (daysLeft === 1) return { state: 'tomorrow', daysLeft };
  return { state: 'ok', daysLeft };
}
