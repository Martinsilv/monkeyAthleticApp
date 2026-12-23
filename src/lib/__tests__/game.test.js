// Tests de la lógica del juego. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { xpForLevel, levelFromXp, rankForLevel, levelProgress } from '../ranks.js';
import { referenceWeight, e1rm } from '../strength.js';
import { computeAttendance } from '../streak.js';
import { normalizeDay, weekKey } from '../dates.js';
import { membershipStatus } from '../membership.js';
import { emptyGame, applySet, applyAttendance, applyChallengeDone, combineEvents, XP } from '../gamification.js';
import { applyChallengeSet, currentChallenges } from '../challenges.js';
import { mediaFromUrl } from '../media.js';
import { describeEvent } from '../celebration.js';
import { filterExercises } from '../exerciseSearch.js';

const body = { bodyWeightKg: 75, heightCm: 175 };
const today = '2026-12-18'; // viernes

describe('niveles y rangos', () => {
  it('calcula el nivel desde la XP', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(xpForLevel(8) - 1)).toBe(7);
    expect(levelFromXp(xpForLevel(8))).toBe(8);
  });
  it('el nivel 8 es Disco Azul', () => {
    expect(rankForLevel(7).key).toBe('amarillo');
    expect(rankForLevel(8).key).toBe('azul');
    expect(levelProgress(xpForLevel(7)).rankUp).toBe(true);
  });
});

describe('fuerza relativa', () => {
  it('usa el peso corporal si está dentro de la franja saludable', () => {
    expect(referenceWeight(75, 175)).toBe(75);
  });
  it('limita el peso de referencia según la altura', () => {
    expect(referenceWeight(100, 175)).toBeCloseTo(25 * 1.75 * 1.75, 5);
    expect(referenceWeight(45, 175)).toBeCloseTo(18.5 * 1.75 * 1.75, 5);
  });
  it('estima el 1RM', () => {
    expect(e1rm(100, 1)).toBe(100);
    expect(e1rm(100, 6)).toBeCloseTo(120, 5);
  });
});

describe('fechas, racha y cuota', () => {
  it('normaliza fechas de distintos formatos', () => {
    expect(normalizeDay('18/12/2026')).toBe('2026-12-18');
    expect(normalizeDay('2026-12-18T10:00:00Z')).toBe('2026-12-18');
    expect(normalizeDay(new Date(2026, 11, 18))).toBe('2026-12-18');
    expect(normalizeDay(null)).toBe(null);
  });
  it('la semana empieza el lunes', () => {
    expect(weekKey(today)).toBe('2026-12-14');
  });
  it('cuenta semanas seguidas con la meta de días', () => {
    const days = ['2026-12-14', '2026-12-16', '2026-12-07', '2026-12-09', '2026-12-11', '2026-11-30', '2026-12-02', '2026-12-04', '2026-11-25'];
    const result = computeAttendance(days, today, 3);
    expect(result.weekStreak).toBe(2); // la semana en curso (2 días) todavía no corta la racha
    expect(result.totalDays).toBe(9);
    expect(result.bestWeekDays).toBe(3);
    expect(result.daysThisWeek).toBe(2);
  });
  it('detecta el estado de la cuota', () => {
    expect(membershipStatus('2026-12-17', today).state).toBe('expired');
    expect(membershipStatus('2026-12-18', today).state).toBe('today');
    expect(membershipStatus('2026-12-19', today).state).toBe('tomorrow');
    expect(membershipStatus('2026-12-25', today)).toEqual({ state: 'ok', daysLeft: 7 });
    expect(membershipStatus(null, today).state).toBe('unknown');
  });
});

describe('registrar series', () => {
  it('la primera serie da debut y la medalla Debut', () => {
    const { game, exercise, event } = applySet({
      game: emptyGame(), exercise: null, body, today,
      set: { exerciseId: 'sentadilla', weight: 60, reps: 8 },
    });
    expect(event.tags).toEqual(['debut']);
    expect(event.medals).toEqual(['debut']);
    expect(event.xpGain).toBe(XP.set + XP.debut + XP.medal);
    expect(game.stats.lifts.squat).toBe(60);
    expect(exercise.history).toHaveLength(1);
  });

  it('más peso es récord de peso y suma la medalla Primer récord', () => {
    const first = applySet({ game: emptyGame(), exercise: null, body, today, set: { exerciseId: 'sentadilla', weight: 60, reps: 8 } });
    const second = applySet({ game: first.game, exercise: first.exercise, body, today, set: { exerciseId: 'sentadilla', weight: 65, reps: 8 } });
    expect(second.event.tags).toEqual(['weightPr']);
    expect(second.event.medals).toContain('pr1');
    expect(second.game.stats.prs).toBe(1);
  });

  it('más repeticiones con el mismo peso es récord de repeticiones', () => {
    const first = applySet({ game: emptyGame(), exercise: null, body, today, set: { exerciseId: 'press-banca', weight: 50, reps: 8 } });
    const second = applySet({ game: first.game, exercise: first.exercise, body, today, set: { exerciseId: 'press-banca', weight: 50, reps: 10 } });
    expect(second.event.tags).toEqual(['repsPr']);
  });

  it('muy poco peso con muchas reps no es récord', () => {
    const first = applySet({ game: emptyGame(), exercise: null, body, today, set: { exerciseId: 'press-banca', weight: 80, reps: 5 } });
    const second = applySet({ game: first.game, exercise: first.exercise, body, today, set: { exerciseId: 'press-banca', weight: 10, reps: 50 } });
    expect(second.event.tags).toEqual([]);
  });

  it('los ejercicios sin peso (dominadas) cuentan repeticiones', () => {
    const first = applySet({ game: emptyGame(), exercise: null, body, today, set: { exerciseId: 'dominadas', weight: 0, reps: 5 } });
    const second = applySet({ game: first.game, exercise: first.exercise, body, today, set: { exerciseId: 'dominadas', weight: 0, reps: 7 } });
    expect(second.event.tags).toEqual(['repsPr']);
  });

  it('puede subir de nivel y de rango', () => {
    const game = { ...emptyGame(), xp: xpForLevel(8) - 10 };
    const first = applySet({ game, exercise: { maxWeight: 50, count: 3 }, body, today, set: { exerciseId: 'press-banca', weight: 55, reps: 5 } });
    expect(first.event.levelBefore).toBe(7);
    expect(first.event.levelAfter).toBeGreaterThanOrEqual(8);
    expect(describeEvent(first.event, { exerciseName: 'Press banca' }).kind).toBe('rank');
  });

  it('las medallas de fuerza usan peso y altura', () => {
    const game = emptyGame();
    const tall = applySet({ game, exercise: null, body: { bodyWeightKg: 75, heightCm: 175 }, today, set: { exerciseId: 'sentadilla', weight: 76, reps: 5 } });
    expect(tall.event.medals).toContain('sq1'); // 76 kg >= 1 × 75 kg
    const heavy = applySet({ game, exercise: null, body: { bodyWeightKg: 110, heightCm: 175 }, today, set: { exerciseId: 'sentadilla', weight: 76, reps: 5 } });
    expect(heavy.event.medals).not.toContain('sq1'); // con 110 kg la referencia sube a 76,6 kg y 76 ya no alcanza
  });
});

describe('asistencia', () => {
  const attendance = { totalDays: 9, weekStreak: 2, daysThisWeek: 2, bestWeekDays: 3, lastDay: '2026-12-16' };
  it('la primera sincronización no da XP por días anteriores', () => {
    const { game, event } = applyAttendance({ game: emptyGame(), attendance, body, today });
    expect(event.newDays).toBe(0);
    expect(game.attendance.counted).toBe(9);
    expect(event.medals).toContain('att5');
  });
  it('cada día nuevo suma XP', () => {
    const first = applyAttendance({ game: emptyGame(), attendance, body, today });
    const second = applyAttendance({ game: first.game, attendance: { ...attendance, totalDays: 11 }, body, today });
    expect(second.event.newDays).toBe(2);
    expect(second.game.xp).toBeGreaterThanOrEqual(first.game.xp + 2 * XP.attendanceDay);
  });
});

describe('buscador de ejercicios', () => {
  const list = [
    { name: 'Extensión de tríceps en polea con soga', group: 'Tríceps', equipment: 'Polea', aliases: 'extensiones en polea' },
    { name: 'Curl de bíceps con barra', group: 'Bíceps', equipment: 'Barra', aliases: 'curl biceps' },
  ];
  it('encuentra sin tildes ni mayúsculas', () => {
    expect(filterExercises(list, 'EXTENSIONES polea')).toHaveLength(1);
    expect(filterExercises(list, 'biceps')).toHaveLength(1);
    expect(filterExercises(list, '', 'Tríceps')).toHaveLength(1);
  });
});

describe('retos semanales', () => {
  const reps = { id: 'c1', metric: 'reps', exerciseId: 'dominadas', target: 30, xpReward: 80 };
  it('suma repeticiones del ejercicio del reto y lo completa', () => {
    let progress = { value: 0, done: false };
    progress = applyChallengeSet(progress, reps, { exerciseId: 'dominadas', weight: 0, reps: 12 });
    expect(progress).toMatchObject({ value: 12, done: false, justDone: false });
    progress = applyChallengeSet(progress, reps, { exerciseId: 'press-banca', weight: 50, reps: 10 });
    expect(progress.value).toBe(12); // otro ejercicio: no suma
    progress = applyChallengeSet(progress, reps, { exerciseId: 'dominadas', weight: 0, reps: 20 });
    expect(progress).toMatchObject({ value: 32, done: true, justDone: true });
    progress = applyChallengeSet(progress, reps, { exerciseId: 'dominadas', weight: 0, reps: 5 });
    expect(progress.justDone).toBe(false); // ya estaba completo
  });
  it('el reto de peso usa el máximo, no la suma', () => {
    const weight = { id: 'c2', metric: 'weight', exerciseId: 'sentadilla', target: 100, xpReward: 60 };
    let progress = applyChallengeSet(null, weight, { exerciseId: 'sentadilla', weight: 90, reps: 5 });
    progress = applyChallengeSet(progress, weight, { exerciseId: 'sentadilla', weight: 80, reps: 5 });
    expect(progress.value).toBe(90);
  });
  it('detecta qué retos están activos esta semana', () => {
    const list = [
      { id: 'a', active: true, weekStart: '2026-12-14' },
      { id: 'b', active: true, weekStart: '2026-12-07' },
      { id: 'c', active: false, weekStart: '2026-12-14' },
    ];
    expect(currentChallenges(list, today).map((c) => c.id)).toEqual(['a']);
  });
});

describe('festejos', () => {
  it('une la serie con un reto completado en un solo evento', () => {
    const set = applySet({ game: emptyGame(), exercise: null, body, today, set: { exerciseId: 'dominadas', weight: 0, reps: 8 } });
    const challenge = applyChallengeDone({ game: set.game, xpReward: 80, challengeTitle: '30 dominadas', body, today });
    const event = combineEvents([set.event, challenge.event]);
    expect(event.xpGain).toBe(set.event.xpGain + challenge.event.xpGain);
    expect(event.challenges).toEqual(['30 dominadas']);
    expect(describeEvent(event, { exerciseName: 'Dominadas' }).items).toContain('Reto completado: 30 dominadas');
  });
  it('detecta el tipo de video de un ejercicio', () => {
    expect(mediaFromUrl('https://x.com/a.mp4').type).toBe('video');
    expect(mediaFromUrl('https://x.com/a.gif').type).toBe('gif');
    expect(mediaFromUrl('https://youtu.be/abc123XYZ_-').type).toBe('youtube');
    expect(mediaFromUrl('https://youtu.be/abc123XYZ_-').embedUrl).toContain('/embed/abc123XYZ_-');
    expect(mediaFromUrl('https://x.com/a.jpg').type).toBe('images');
  });
});
