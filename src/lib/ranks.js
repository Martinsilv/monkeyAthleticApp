// Niveles y rangos. Cada rango es un disco de colores (como los discos olímpicos).
// Para cambiar qué tan rápido se sube de nivel, tocá xpForLevel().

export const RANKS = [
  { key: 'blanco', name: 'Blanco', kg: 5, from: 1, plate: '#DDE1E5', rim: '#AEB6BD', ink: '#242B32', l: '#4A5560', d: '#C9D0D6', onl: '#FFFFFF', ond: '#10151A' },
  { key: 'verde', name: 'Verde', kg: 10, from: 3, plate: '#2F9E5B', rim: '#1F7A43', ink: '#FFFFFF', l: '#1E7A43', d: '#4CC27F', onl: '#FFFFFF', ond: '#07140C' },
  { key: 'amarillo', name: 'Amarillo', kg: 15, from: 5, plate: '#F2C21B', rim: '#B8900A', ink: '#1D1A00', l: '#8A6A00', d: '#F2C21B', onl: '#FFFFFF', ond: '#1A1500' },
  { key: 'azul', name: 'Azul', kg: 20, from: 8, plate: '#2D6FD6', rim: '#1D4FA0', ink: '#FFFFFF', l: '#1F58B3', d: '#6FA2F2', onl: '#FFFFFF', ond: '#0B1626' },
  { key: 'rojo', name: 'Rojo', kg: 25, from: 11, plate: '#D8372F', rim: '#9E241E', ink: '#FFFFFF', l: '#B3261E', d: '#F2736B', onl: '#FFFFFF', ond: '#2A0A08' },
  { key: 'negro', name: 'Negro', kg: 50, from: 15, plate: '#1E2328', rim: '#9AA4AE', ink: '#F4F6F8', l: '#11151A', d: '#F4F6F8', onl: '#FFFFFF', ond: '#11151A' },
];

/** XP total necesaria para llegar al nivel `level`. */
export const xpForLevel = (level) => 17 * level * (level - 1);

export function levelFromXp(xp) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level += 1;
  return level;
}

export function rankForLevel(level) {
  let current = RANKS[0];
  for (const rank of RANKS) if (level >= rank.from) current = rank;
  return current;
}

export const rankByKey = (key) => RANKS.find((rank) => rank.key === key) || RANKS[0];

/** Todo lo que necesita la barra de progreso de XP. */
export function levelProgress(xp) {
  const level = levelFromXp(xp);
  const rank = rankForLevel(level);
  const nextRank = rankForLevel(level + 1);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    rank,
    nextRank,
    rankUp: nextRank.key !== rank.key,
    xp,
    into: xp - base,
    needed: next - base,
    remaining: next - xp,
    percent: Math.round((100 * (xp - base)) / (next - base)),
  };
}

/** Pinta toda la app con el color del disco del alumno. */
export function applyRankTheme(rank) {
  if (typeof document === 'undefined') return;
  const style = document.documentElement.style;
  style.setProperty('--rank-l', rank.l);
  style.setProperty('--rank-d', rank.d);
  style.setProperty('--on-l', rank.onl);
  style.setProperty('--on-d', rank.ond);
}
