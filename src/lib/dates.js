// Fechas como texto "YYYY-MM-DD" (día local). Así no hay problemas de zona horaria.

const pad = (n) => String(n).padStart(2, '0');

/** Date -> "2026-12-18" (día local) */
export const toDayString = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayStr = () => toDayString(new Date());

/** "2026-12-18" -> Date (al mediodía, para evitar saltos por horario de verano) */
export const parseDay = (day) => new Date(`${day}T12:00:00`);

export function addDays(day, amount) {
  const date = parseDay(day);
  date.setDate(date.getDate() + amount);
  return toDayString(date);
}

/** Cantidad de días entre dos fechas (a - b). */
export const diffDays = (a, b) => Math.round((parseDay(a) - parseDay(b)) / 86400000);

/** Devuelve el lunes de la semana de `day`. Sirve para agrupar por semana. */
export function weekKey(day) {
  const date = parseDay(day);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return toDayString(date);
}

/**
 * Convierte lo que venga de Firestore a "YYYY-MM-DD".
 * Acepta Timestamp, Date, milisegundos, "YYYY-MM-DD" y "DD/MM/YYYY". Si no entiende, devuelve null.
 */
export function normalizeDay(value) {
  if (value == null || value === '') return null;
  if (typeof value.toDate === 'function') return toDayString(value.toDate());
  if (value instanceof Date) return toDayString(value);
  if (typeof value === 'number') return toDayString(new Date(value));
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) return `${match[3]}-${pad(match[2])}-${pad(match[1])}`;
  }
  return null;
}

/** "2026-12-18" -> "18/12" */
export const formatShort = (day) => {
  const [, month, d] = day.split('-');
  return `${Number(d)}/${Number(month)}`;
};

/** "2026-12-18" -> "18 de diciembre" */
export const formatLong = (day) =>
  parseDay(day).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });
