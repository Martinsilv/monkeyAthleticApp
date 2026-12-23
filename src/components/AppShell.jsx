// Estructura de la app: encabezado, menú lateral de ejercicios (en el celular se abre desde el botón),
// menú inferior en el celular y menú superior en la compu.
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../lib/format.js';
import ExercisePanel from './ExercisePanel.jsx';
import { CloseIcon, DumbbellIcon, FlagIcon, HomeIcon, ListIcon, MedalIcon, UsersIcon } from './Icons.jsx';
import Logo from './Logo.jsx';

const TABS = [
  { to: '/', label: 'Inicio', Icon: HomeIcon, end: true },
  { to: '/entrenar', label: 'Entrenar', Icon: DumbbellIcon },
  { to: '/medallas', label: 'Medallas', Icon: MedalIcon },
  { to: '/retos', label: 'Retos', Icon: FlagIcon },
  { to: '/amigos', label: 'Amigos', Icon: UsersIcon },
];

const tabClass = ({ isActive }) =>
  `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-accent' : 'text-muted'}`;
const topTabClass = ({ isActive }) =>
  `px-3 py-2 text-sm font-semibold ${isActive ? 'border-b-2 border-accent text-ink' : 'text-muted'}`;

export default function AppShell() {
  const { profile, isAdmin } = useAuth();
  const [drawer, setDrawer] = useState(false);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bg" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="flex items-center gap-3 px-4 py-2.5" style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-sm border border-line-strong lg:hidden" onClick={() => setDrawer(true)} aria-label="Abrir lista de ejercicios">
            <ListIcon className="h-5 w-5" />
          </button>
          <Link to="/" className="min-w-0 flex-1 lg:flex-none"><Logo compact className="max-w-full" /></Link>
          <nav className="ml-6 hidden flex-1 lg:flex" aria-label="Principal">
            {TABS.map((tab) => <NavLink key={tab.to} to={tab.to} end={tab.end} className={topTabClass}>{tab.label}</NavLink>)}
          </nav>
          {isAdmin && <Link to="/admin" className="rounded-sm border border-line-strong px-3 py-2 text-sm font-semibold">Panel</Link>}
          <Link to="/perfil" className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-display text-lg font-extrabold text-on-accent" aria-label="Mi perfil">
            {profile?.photoURL ? <img src={profile.photoURL} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : initials(profile?.displayName)}
          </Link>
        </div>
      </header>

      <div className="flex flex-1 items-start">
        <aside className="sticky top-[var(--header-h,68px)] hidden h-[calc(100vh-68px)] w-80 shrink-0 flex-col border-r border-line p-4 lg:flex" aria-label="Lista de ejercicios">
          <h2 className="mb-3 text-2xl font-extrabold uppercase">Ejercicios</h2>
          <ExercisePanel />
        </aside>
        <main className="min-w-0 flex-1 px-4 pb-28 pt-5 lg:pb-10" style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}>
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-bg lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} aria-label="Principal">
        {TABS.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={tabClass}><Icon className="h-6 w-6" />{label}</NavLink>
        ))}
      </nav>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Lista de ejercicios">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col gap-3 bg-bg p-4" style={{ paddingTop: 'max(16px, env(safe-area-inset-top, 0px))', paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-extrabold uppercase">Ejercicios</h2>
              <button type="button" className="grid h-11 w-11 place-items-center" onClick={() => setDrawer(false)} aria-label="Cerrar"><CloseIcon /></button>
            </div>
            <div className="min-h-0 flex-1"><ExercisePanel onPick={() => setDrawer(false)} /></div>
          </div>
        </div>
      )}
    </div>
  );
}
