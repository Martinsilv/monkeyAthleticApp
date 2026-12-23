// Búsqueda y orden de ejercicios (sin tildes ni mayúsculas).

export const GROUPS = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Piernas', 'Glúteos', 'Core'];

const clean = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Filtra por texto (todas las palabras tienen que aparecer) y por grupo muscular. */
export function filterExercises(list, query, group = 'Todos') {
  const words = clean(query).split(/\s+/).filter(Boolean);
  return list.filter((ex) => {
    if (group !== 'Todos' && ex.group !== group) return false;
    const haystack = clean(`${ex.name} ${ex.group} ${ex.equipment} ${ex.aliases}`);
    return words.every((word) => haystack.includes(word));
  });
}

export function sortExercises(list) {
  return [...list].sort(
    (a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.name.localeCompare(b.name, 'es'),
  );
}
