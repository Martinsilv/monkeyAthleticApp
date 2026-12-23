// Fuerza relativa: las metas dependen del peso y la altura de cada alumno.

/** 1RM estimado con la fórmula de Epley. */
export const e1rm = (weight, reps) => (reps <= 1 ? weight : weight * (1 + reps / 30));

/**
 * Peso de referencia para las medallas de fuerza (por ejemplo "sentadilla 1,5×").
 * Usa el peso corporal, pero lo limita a la franja de IMC saludable (18,5 a 25) para tu altura.
 * Así las metas no son imposibles ni demasiado fáciles en los extremos.
 * Si querés usar solo el peso corporal, devolvé `bodyWeightKg` directamente.
 */
export function referenceWeight(bodyWeightKg, heightCm) {
  if (!bodyWeightKg) return 0;
  const meters = (heightCm || 0) / 100;
  if (!meters) return bodyWeightKg;
  const min = 18.5 * meters * meters;
  const max = 25 * meters * meters;
  return Math.min(Math.max(bodyWeightKg, min), max);
}
