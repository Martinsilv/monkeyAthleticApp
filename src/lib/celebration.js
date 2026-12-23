// Traduce un "evento" de gamification.js a lo que ve el alumno: un cartel de festejo o un aviso corto.
import { fmt } from './format.js';
import { MEDAL_BY_ID } from './medals.js';
import { rankForLevel } from './ranks.js';

/**
 * @returns {null | {kind:'toast', message:string} | {kind:'rank'|'level'|'medal'|'challenge'|'record'|'debut', title:string, items:string[], xp:number, rankKey:string, level:number, medalId?:string}}
 */
export function describeEvent(event, { exerciseName = 'este ejercicio' } = {}) {
  if (!event) return null;

  const rankBefore = rankForLevel(event.levelBefore);
  const rankAfter = rankForLevel(event.levelAfter);
  const rankUp = rankAfter.key !== rankBefore.key;
  const levelUp = event.levelAfter > event.levelBefore;
  const hasMedals = event.medals?.length > 0;
  const tags = event.tags || [];
  const isRecord = tags.includes('weightPr') || tags.includes('repsPr');

  const items = [];
  if (tags.includes('debut')) items.push(`Primera serie de ${exerciseName}`);
  if (tags.includes('weightPr')) items.push(`Récord de peso en ${exerciseName}: ${fmt(event.weight)} kg`);
  if (tags.includes('repsPr')) items.push(`Récord de repeticiones: ${event.reps} con ${fmt(event.weight)} kg`);
  (event.challenges || []).forEach((title) => items.push(`Reto completado: ${title}`));
  if (event.type === 'attendance' && event.newDays > 0) {
    items.push(`${event.newDays} ${event.newDays === 1 ? 'asistencia nueva' : 'asistencias nuevas'}`);
  }
  (event.medals || []).forEach((id) => items.push(`Medalla desbloqueada: ${MEDAL_BY_ID[id].name}`));
  if (levelUp && !rankUp) items.push(`Nivel ${event.levelAfter} alcanzado`);

  let kind = null;
  let title = '';
  if (rankUp) {
    kind = 'rank';
    title = `¡Subiste al Disco ${rankAfter.name}!`;
  } else if (levelUp) {
    kind = 'level';
    title = '¡Subiste de nivel!';
  } else if (hasMedals) {
    kind = 'medal';
    title = event.medals.length > 1 ? '¡Medallas nuevas!' : '¡Medalla nueva!';
  } else if (event.challenges?.length) {
    kind = 'challenge';
    title = '¡Reto completado!';
  } else if (isRecord) {
    kind = 'record';
    title = '¡Nuevo récord!';
  } else if (tags.includes('debut')) {
    kind = 'debut';
    title = `¡Debut en ${exerciseName}!`;
  }

  if (!kind) {
    if (event.type === 'set') return { kind: 'toast', message: `Serie guardada · +${event.xpGain} XP` };
    if (event.type === 'attendance' && event.xpGain > 0) return { kind: 'toast', message: `+${event.xpGain} XP por venir al gym` };
    return null;
  }

  return {
    kind,
    title,
    items,
    xp: event.xpGain,
    rankKey: rankAfter.key,
    level: event.levelAfter,
    medalId: event.medals?.[0],
  };
}
