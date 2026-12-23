// Formateo de números y textos (es-AR).

/** 82.5 -> "82,5" */
export const fmt = (n) => Number(n).toLocaleString('es-AR', { maximumFractionDigits: 1 });

/** "Lucas Pérez" -> "LP" */
export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'A';
