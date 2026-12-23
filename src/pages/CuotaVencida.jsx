// Pantalla que reemplaza a la app cuando la cuota está vencida.
import Logo from '../components/Logo.jsx';
import { btn, btnGhost } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatLong } from '../lib/dates.js';
import { logout } from '../services/auth.js';

export default function CuotaVencida() {
  const { profile } = useAuth();
  const dueDay = profile?.membership?.dueDay;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-4 py-8 text-center">
      <Logo size={56} className="mx-auto" />
      <h1 className="text-4xl font-extrabold uppercase text-danger">Tu cuota venció</h1>
      <p className="text-lg">
        {dueDay ? `Venció el ${formatLong(dueDay)}. ` : ''}
        Pasá por recepción para renovarla y seguir sumando XP, medallas y racha. Tus avances siguen guardados.
      </p>
      <button type="button" className={btn} onClick={() => window.location.reload()}>Ya renové, actualizar</button>
      <button type="button" className={btnGhost} onClick={logout}>Salir</button>
    </main>
  );
}
