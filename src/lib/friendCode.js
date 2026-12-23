// Código corto para que los alumnos se agreguen entre sí (sin letras que se confunden: 0/O, 1/I).
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateFriendCode(length = 6) {
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

export const normalizeFriendCode = (text) => String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
