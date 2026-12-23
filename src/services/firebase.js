// Conexión con Firebase. Los datos del proyecto salen del archivo .env (ver .env.example).
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** false si todavía no se completó el .env: la app muestra una pantalla de ayuda en vez de romperse. */
export const firebaseReady = Boolean(config.apiKey && config.projectId);

const app = initializeApp(config);

export const auth = getAuth(app);
export const functions = getFunctions(app); // región por defecto: us-central1

// La caché local hace que la app abra rápido y funcione aunque la señal del gym sea mala.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
