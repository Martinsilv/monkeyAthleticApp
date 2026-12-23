// Quién está logueado y cuál es su perfil. Toda la app lee esto con useAuth().
//
// status:
//   'loading'         -> todavía no sabemos si hay sesión
//   'signedOut'       -> hay que mostrar el login
//   'needsOnboarding' -> inició sesión pero falta DNI, peso o altura
//   'ready'           -> todo listo
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase.js';
import { createProfile, hasCompletedOnboarding, subscribeProfile, touchLastSeen } from '../services/profiles.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(undefined); // undefined = cargando
  const [profile, setProfile] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  // 1) Sesión de Firebase Auth
  useEffect(() => onAuthStateChanged(auth, (user) => {
    setAuthUser(user);
    if (!user) {
      setProfile(null);
      setProfileLoaded(false);
    }
  }), []);

  // 2) Perfil en tiempo real (se crea solo la primera vez)
  useEffect(() => {
    if (!authUser) return undefined;
    let creating = false;
    const stop = subscribeProfile(
      authUser.uid,
      (data) => {
        if (data) {
          setProfile(data);
          setProfileLoaded(true);
        } else if (!creating) {
          creating = true;
          createProfile(authUser).catch(console.error);
        }
      },
      console.error,
    );
    return stop;
  }, [authUser]);

  // 3) Último ingreso (una vez por sesión)
  useEffect(() => {
    if (profile?.uid && !sessionStorage.getItem('seenMarked')) {
      sessionStorage.setItem('seenMarked', '1');
      touchLastSeen(profile.uid).catch(() => {});
    }
  }, [profile?.uid]);

  const value = useMemo(() => {
    let status = 'ready';
    if (authUser === undefined) status = 'loading';
    else if (!authUser) status = 'signedOut';
    else if (!profileLoaded) status = 'loading';
    else if (!hasCompletedOnboarding(profile)) status = 'needsOnboarding';
    return { status, authUser, profile, isAdmin: profile?.role === 'admin' };
  }, [authUser, profile, profileLoaded]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth se usa dentro de <AuthProvider>');
  return value;
}
