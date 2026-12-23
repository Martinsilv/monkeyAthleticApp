// Catálogo de medallas. Para agregar una, sumá una línea a MEDALS.
//
// Cada medalla tiene:
//   current(ctx) -> cuánto lleva el alumno      target(ctx) -> cuánto necesita
// donde ctx = { stats, attendance, refWeight } (ver emptyGame() en gamification.js).
import { fmt } from './format.js';

export const MEDAL_GROUPS = ['Inicio', 'Fuerza', 'Récords', 'Asistencia', 'Racha', 'Retos', 'Social'];

const LIFT_NAMES = { squat: 'Sentadilla', bench: 'Press banca', deadlift: 'Peso muerto' };

/** Medalla simple de "llegar a una cantidad". */
const count = (id, group, name, description, glyph, color, unit, target, current) => ({
  id, group, name, description, glyph, color, unit, current, target: () => target,
});

/** Medalla de fuerza relativa: levantar `factor` veces tu peso de referencia (peso + altura). */
const strength = (id, liftKey, factor, glyph, color) => ({
  id,
  group: 'Fuerza',
  name: `${LIFT_NAMES[liftKey]} ${String(factor).replace('.', ',')}×`,
  description: `${LIFT_NAMES[liftKey]} con ${String(factor).replace('.', ',')} veces tu peso (ajustado a tu altura).`,
  glyph,
  color,
  unit: 'kg',
  current: (ctx) => ctx.stats.lifts[liftKey] || 0,
  target: (ctx) => factor * ctx.refWeight,
});

export const MEDALS = [
  // Inicio
  count('debut', 'Inicio', 'Debut', 'Registrá tu primera serie.', '1', 'blanco', 'serie', 1, (c) => c.stats.sets),
  count('tried5', 'Inicio', 'Todoterreno', 'Probá 5 ejercicios distintos.', '5', 'amarillo', 'ejercicios', 5, (c) => c.stats.exercisesTried),
  count('tried15', 'Inicio', 'Explorador', 'Probá 15 ejercicios distintos.', '15', 'azul', 'ejercicios', 15, (c) => c.stats.exercisesTried),

  // Fuerza (dependen de tu peso y altura)
  strength('sq1', 'squat', 1, '1×', 'verde'),
  strength('sq15', 'squat', 1.5, '1,5×', 'rojo'),
  strength('bp075', 'bench', 0.75, '0,75×', 'verde'),
  strength('bp1', 'bench', 1, '1×', 'azul'),
  strength('dl15', 'deadlift', 1.5, '1,5×', 'amarillo'),
  strength('dl2', 'deadlift', 2, '2×', 'negro'),
  count('club100', 'Fuerza', 'Club de los 100', 'Levantá 100 kg en cualquier ejercicio.', '100', 'azul', 'kg', 100, (c) => c.stats.maxWeight),
  {
    id: 'res15',
    group: 'Fuerza',
    name: 'Resistencia',
    description: 'Hacé 15 repeticiones con un peso exigente (40% de tu peso).',
    glyph: '15',
    color: 'amarillo',
    unit: 'reps',
    current: (c) => c.stats.enduranceReps,
    target: () => 15,
  },

  // Récords personales
  count('pr1', 'Récords', 'Primer récord', 'Rompé un récord personal.', 'PR', 'verde', 'récord', 1, (c) => c.stats.prs),
  count('pr10', 'Récords', 'Diez récords', 'Acumulá 10 récords personales.', '10 PR', 'azul', 'récords', 10, (c) => c.stats.prs),
  count('pr25', 'Récords', 'Cazarrécords', 'Acumulá 25 récords personales.', '25 PR', 'rojo', 'récords', 25, (c) => c.stats.prs),
  count('pr50', 'Récords', 'Máquina de récords', 'Acumulá 50 récords personales.', '50 PR', 'negro', 'récords', 50, (c) => c.stats.prs),

  // Asistencia (check-in del gym)
  count('att5', 'Asistencia', 'Cinco días', 'Vení al gym 5 días.', '5', 'blanco', 'días', 5, (c) => c.attendance.totalDays),
  count('att10', 'Asistencia', 'Diez días', 'Vení al gym 10 días.', '10', 'verde', 'días', 10, (c) => c.attendance.totalDays),
  count('att25', 'Asistencia', 'Veinticinco días', 'Vení al gym 25 días.', '25', 'amarillo', 'días', 25, (c) => c.attendance.totalDays),
  count('att50', 'Asistencia', 'Cincuenta días', 'Vení al gym 50 días.', '50', 'rojo', 'días', 50, (c) => c.attendance.totalDays),
  count('att100', 'Asistencia', 'Cien días', 'Vení al gym 100 días.', '100', 'negro', 'días', 100, (c) => c.attendance.totalDays),
  count('week5', 'Asistencia', 'Semana completa', 'Entrená 5 días en una misma semana.', '5/7', 'azul', 'días', 5, (c) => c.attendance.bestWeekDays),

  // Racha de semanas cumpliendo la meta de días
  count('streak2', 'Racha', 'Racha de 2', '2 semanas seguidas cumpliendo tu meta de días.', '2 sem', 'verde', 'semanas', 2, (c) => c.attendance.weekStreak),
  count('streak4', 'Racha', 'Racha de 4', '4 semanas seguidas cumpliendo tu meta de días.', '4 sem', 'amarillo', 'semanas', 4, (c) => c.attendance.weekStreak),
  count('streak8', 'Racha', 'Racha de 8', '8 semanas seguidas cumpliendo tu meta de días.', '8 sem', 'azul', 'semanas', 8, (c) => c.attendance.weekStreak),
  count('streak12', 'Racha', 'Racha de 12', '12 semanas seguidas cumpliendo tu meta de días.', '12 sem', 'rojo', 'semanas', 12, (c) => c.attendance.weekStreak),

  // Retos semanales
  count('ch1', 'Retos', 'Retador', 'Completá un reto semanal.', '1', 'verde', 'retos', 1, (c) => c.stats.challengesDone),
  count('ch5', 'Retos', 'Campeón de retos', 'Completá 5 retos semanales.', '5', 'rojo', 'retos', 5, (c) => c.stats.challengesDone),

  // Social
  count('fr1', 'Social', 'Con compañía', 'Sumá un amigo.', '+1', 'blanco', 'amigos', 1, (c) => c.stats.friends),
  count('fr5', 'Social', 'Equipo', 'Sumá 5 amigos.', '5', 'azul', 'amigos', 5, (c) => c.stats.friends),
];

export const MEDAL_BY_ID = Object.fromEntries(MEDALS.map((medal) => [medal.id, medal]));

export function medalProgress(medal, ctx) {
  const target = medal.target(ctx);
  const current = Math.min(medal.current(ctx), target);
  return { current, target, ratio: target > 0 ? current / target : 0 };
}

export const isMedalEarned = (medal, ctx) => {
  const target = medal.target(ctx);
  return target > 0 && medal.current(ctx) >= target;
};
