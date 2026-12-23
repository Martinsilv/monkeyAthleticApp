// Rutas de la app. Según el estado de la sesión se muestra el login, la carga de datos o la app.
import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import { CelebrationProvider } from './components/CelebrationProvider.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { useGymSync } from './hooks/useGymSync.js';
import { useGame, useRankTheme } from './hooks/useGame.js';
import Challenges from './pages/Challenges.jsx';
import CuotaVencida from './pages/CuotaVencida.jsx';
import ExercisePage from './pages/ExercisePage.jsx';
import Friends from './pages/Friends.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Medals from './pages/Medals.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Profile from './pages/Profile.jsx';
import Train from './pages/Train.jsx';

// El panel del profe se carga solo cuando se entra: los alumnos no lo descargan.
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminStudents = lazy(() => import('./pages/admin/AdminStudents.jsx'));
const AdminExercises = lazy(() => import('./pages/admin/AdminExercises.jsx'));
const AdminChallenges = lazy(() => import('./pages/admin/AdminChallenges.jsx'));
const AdminProgram = lazy(() => import('./pages/admin/AdminProgram.jsx'));

const Loading = () => <p className="grid min-h-screen place-items-center text-muted" role="status">Cargando…</p>;

/** Sincroniza con el gym y bloquea la app si la cuota está vencida. */
function ReadyApp() {
  const { isAdmin } = useAuth();
  const { membership } = useGame();
  useRankTheme();
  useGymSync();

  if (membership.state === 'expired' && !isAdmin) return <CuotaVencida />;
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="entrenar" element={<Train />} />
          <Route path="ejercicio/:id" element={<ExercisePage />} />
          <Route path="medallas" element={<Medals />} />
          <Route path="retos" element={<Challenges />} />
          <Route path="amigos" element={<Friends />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="alumnos" element={<AdminStudents />} />
            <Route path="ejercicios" element={<AdminExercises />} />
            <Route path="retos" element={<AdminChallenges />} />
            <Route path="programa" element={<AdminProgram />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const { status } = useAuth();
  if (status === 'loading') return <Loading />;
  if (status === 'signedOut') return <Login />;
  if (status === 'needsOnboarding') return <Onboarding />;
  return (
    <CelebrationProvider>
      <ReadyApp />
    </CelebrationProvider>
  );
}
