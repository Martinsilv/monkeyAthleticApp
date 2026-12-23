// Inicio de sesión: mail y contraseña, Google y Apple.
import {
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from './firebase.js';

export const loginWithGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());

export function loginWithApple() {
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  return signInWithPopup(auth, provider);
}

export const loginWithEmail = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);

export async function registerWithEmail({ name, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: name.trim() });
  return credential.user;
}

export const sendReset = (email) => sendPasswordResetEmail(auth, email.trim());

export const logout = () => signOut(auth);

/** Mensajes de error en castellano para los códigos de Firebase más comunes. */
export function authErrorMessage(error) {
  const messages = {
    'auth/invalid-email': 'El mail no es válido.',
    'auth/missing-password': 'Escribí tu contraseña.',
    'auth/invalid-credential': 'Mail o contraseña incorrectos.',
    'auth/wrong-password': 'Mail o contraseña incorrectos.',
    'auth/user-not-found': 'Mail o contraseña incorrectos.',
    'auth/email-already-in-use': 'Ese mail ya tiene una cuenta. Probá iniciar sesión.',
    'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
    'auth/popup-closed-by-user': 'Cerraste la ventana antes de terminar.',
    'auth/cancelled-popup-request': 'Cerraste la ventana antes de terminar.',
    'auth/popup-blocked': 'Tu navegador bloqueó la ventana de inicio de sesión. Permitila e intentá de nuevo.',
    'auth/too-many-requests': 'Demasiados intentos. Esperá un rato e intentá de nuevo.',
    'auth/network-request-failed': 'No hay conexión. Revisá tu internet.',
    'auth/operation-not-allowed': 'Este método de inicio de sesión todavía no está activado.',
  };
  return messages[error?.code] || 'No se pudo iniciar sesión. Intentá de nuevo.';
}
