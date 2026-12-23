// Panel del profe: solo entran usuarios con role: 'admin'.
import { NavLink, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const LINKS = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/alumnos', label: 'Alumnos' },
  { to: '/admin/ejercicios', label: 'Ejercicios' },
  { to: '/admin/retos', label: 'Retos' },
  { to: '/admin/programa', label: 'Programa' },
];

export default function AdminLayout() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/" replace />;
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <h1 className="text-4xl font-extrabold uppercase">Panel del profe</h1>
      <nav className="flex gap-1 overflow-x-auto border-b border-line" aria-label="Panel del profe">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `shrink-0 px-3 py-2 text-sm font-semibold ${isActive ? 'border-b-2 border-accent text-ink' : 'text-muted'}`}>{link.label}</NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
