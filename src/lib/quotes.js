/** Elige una frase de la lista que cambia cada día (siempre la misma para un mismo día). */
export function phraseOfTheDay(phrases, day) {
  if (!phrases?.length) return '';
  let hash = 0;
  for (const char of day) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return phrases[hash % phrases.length];
}
