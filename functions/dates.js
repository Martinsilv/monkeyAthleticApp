// Fechas como texto "YYYY-MM-DD". Es una copia reducida de src/lib/dates.js (las funciones no pueden importar del front).

const pad = (n) => String(n).padStart(2, '0');

/** Día de hoy en Argentina, sin importar la hora del servidor. */
function todayInArgentina() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
}

/** Días entre dos fechas "YYYY-MM-DD" (a - b). */
const diffDays = (a, b) => Math.round((new Date(`${a}T12:00:00Z`) - new Date(`${b}T12:00:00Z`)) / 86400000);

/** Acepta Timestamp, Date, milisegundos, "YYYY-MM-DD" y "DD/MM/YYYY". Devuelve "YYYY-MM-DD" o null. */
function normalizeDay(value) {
  if (value == null || value === '') return null;
  const toDay = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(date);
  if (typeof value.toDate === 'function') return toDay(value.toDate());
  if (value instanceof Date) return toDay(value);
  if (typeof value === 'number') return toDay(new Date(value));
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) return `${match[3]}-${pad(match[2])}-${pad(match[1])}`;
  }
  return null;
}

/** Misma frase del día que ve el alumno en la app (src/lib/quotes.js). */
function phraseOfTheDay(phrases, day) {
  if (!phrases?.length) return '';
  let hash = 0;
  for (const char of day) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return phrases[hash % phrases.length];
}

module.exports = { todayInArgentina, diffDays, normalizeDay, phraseOfTheDay };
