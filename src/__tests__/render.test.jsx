// Prueba de humo: renderiza cada pantalla con un alumno de ejemplo y verifica que no se rompa.
// (No usa Firebase de verdad: los servicios están reemplazados por versiones vacías.)
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { emptyGame } from '../lib/gamification.js';
import { todayStr } from '../lib/dates.js';

const game = { ...emptyGame(), xp: 400, medals: { debut: '2026-12-01', pr1: '2026-12-02' } };
game.stats.sets = 12;
game.stats.prs = 2;
game.attendance = { ...game.attendance, totalDays: 6, weekStreak: 2, daysThisWeek: 2, recentDays: [todayStr()] };
const profile = {
  uid: 'u1', displayName: 'Lucas Pérez', email: 'lucas@mail.com', role: 'admin', dni: '30111222', bodyWeightKg: 75, heightCm: 175,
  friendCode: 'ABC234', emailReminders: true, game, membership: { dueDay: '2099-01-01', name: 'Lucas Pérez' },
};

vi.mock('../services/firebase.js', () => ({ auth: {}, db: {}, functions: {}, firebaseReady: true }));
vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({ status: 'ready', profile, authUser: { uid: 'u1' }, isAdmin: true }),
  AuthProvider: ({ children }) => children,
}));

const show = async (path, element) => {
  const html = renderToString(
    <MemoryRouter initialEntries={[path]}>
      <Routes><Route path={path.split('?')[0].replace(/\/sentadilla$/, '/:id')} element={element} /></Routes>
    </MemoryRouter>,
  );
  return html;
};

describe('pantallas', () => {
  it('Inicio', async () => {
    const { default: Home } = await import('../pages/Home.jsx');
    const html = await show('/', <Home />);
    expect(html).toContain('Disco');
    expect(html).toContain('Registrar serie');
    expect(html).toContain('Próximas medallas');
  });
  it('Entrenar', async () => {
    const { default: Train } = await import('../pages/Train.jsx');
    const html = await show('/entrenar', <Train />);
    expect(html).toContain('Guardar serie');
  });
  it('Medallas', async () => {
    const { default: Medals } = await import('../pages/Medals.jsx');
    const html = await show('/medallas', <Medals />);
    expect(html).toContain('Mis medallas');
    expect(html).toContain('Debut');
  });
  it('Retos, Amigos y Perfil', async () => {
    const { default: Challenges } = await import('../pages/Challenges.jsx');
    const { default: Friends } = await import('../pages/Friends.jsx');
    const { default: Profile } = await import('../pages/Profile.jsx');
    expect(await show('/retos', <Challenges />)).toContain('Retos de la semana');
    expect(await show('/amigos', <Friends />)).toContain('ABC234');
    expect(await show('/perfil', <Profile />)).toContain('Mi perfil');
  });
  it('Ficha de ejercicio', async () => {
    const { default: ExercisePage } = await import('../pages/ExercisePage.jsx');
    const html = await show('/ejercicio/sentadilla', <ExercisePage />);
    expect(html).toContain('Sentadilla con barra');
  });
  it('Menú y encabezado', async () => {
    const { default: AppShell } = await import('../components/AppShell.jsx');
    const html = renderToString(<MemoryRouter><AppShell /></MemoryRouter>);
    expect(html).toContain('Monkey Athletic');
    expect(html).toContain('Buscar ejercicio');
  });
  it('Panel del profe', async () => {
    const { default: AdminLayout } = await import('../pages/admin/AdminLayout.jsx');
    const html = await show('/admin', <AdminLayout />);
    expect(html).toContain('Panel del profe');
  });
  it('Login, Onboarding y cuota vencida', async () => {
    const { default: Login } = await import('../pages/Login.jsx');
    const { default: Onboarding } = await import('../pages/Onboarding.jsx');
    const { default: CuotaVencida } = await import('../pages/CuotaVencida.jsx');
    expect(await show('/', <Login />)).toContain('Continuar con Google');
    expect(await show('/', <Onboarding />)).toContain('Completá tu perfil');
    expect(await show('/', <CuotaVencida />)).toContain('Tu cuota venció');
  });
});
