// Perfil del alumno: documento users/{uid} y su copia pública publicProfiles/{uid} (la ven los amigos).
//
// users/{uid}          -> datos privados: dni, peso, altura, mail, game (XP, medallas, estadísticas)
// publicProfiles/{uid} -> solo lo que pueden ver los amigos: nombre, nivel, medallas, racha
import { collection, doc, getDocs, limit, onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db } from './firebase.js';
import { emptyGame, toPublicProfile } from '../lib/gamification.js';
import { generateFriendCode } from '../lib/friendCode.js';

const userRef = (uid) => doc(db, 'users', uid);
const publicRef = (uid) => doc(db, 'publicProfiles', uid);

/** Escucha el perfil en tiempo real. Devuelve la función para dejar de escuchar. */
export function subscribeProfile(uid, onData, onError) {
  return onSnapshot(userRef(uid), (snap) => onData(snap.exists() ? { uid, ...snap.data() } : null), onError);
}

async function uniqueFriendCode() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateFriendCode();
    const taken = await getDocs(query(collection(db, 'publicProfiles'), where('friendCode', '==', code), limit(1)));
    if (taken.empty) return code;
  }
  return generateFriendCode(8);
}

/** Crea el perfil la primera vez que alguien inicia sesión. Después pasa por la pantalla de datos (Onboarding). */
export async function createProfile(authUser) {
  const friendCode = await uniqueFriendCode();
  const profile = {
    displayName: authUser.displayName || authUser.email?.split('@')[0] || 'Alumno',
    email: authUser.email || '',
    photoURL: authUser.photoURL || null,
    role: 'student',
    dni: '',
    bodyWeightKg: null,
    heightCm: null,
    friendCode,
    emailReminders: true,
    membership: null,
    game: emptyGame(),
    createdAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.set(userRef(authUser.uid), profile);
  batch.set(publicRef(authUser.uid), toPublicProfile(authUser.uid, profile, profile.game));
  await batch.commit();
}

/** Guarda los datos del alumno (nombre, DNI, peso, altura, avisos por mail) y actualiza su perfil público. */
export async function saveProfileData(profile, patch) {
  const next = { ...profile, ...patch };
  const batch = writeBatch(db);
  batch.update(userRef(profile.uid), patch);
  batch.set(publicRef(profile.uid), toPublicProfile(profile.uid, next, next.game), { merge: true });
  await batch.commit();
}

export const hasCompletedOnboarding = (profile) =>
  Boolean(profile?.dni && profile?.bodyWeightKg && profile?.heightCm);

/** Marca de último ingreso (para el panel del profe). */
export const touchLastSeen = (uid) => updateDoc(userRef(uid), { lastSeen: serverTimestamp() });
