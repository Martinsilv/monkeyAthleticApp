// Mi perfil: datos, avisos por mail y cerrar sesión.
import { useState } from 'react';
import { btn, btnGhost, card, errorText, input, label } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatLong } from '../lib/dates.js';
import { logout } from '../services/auth.js';
import { saveProfileData } from '../services/profiles.js';
import { useGame } from '../hooks/useGame.js';

const toNumber = (text) => parseFloat(String(text).replace(',', '.'));

export default function Profile() {
  const { profile } = useAuth();
  const { membership } = useGame();
  const [form, setForm] = useState({ displayName: profile.displayName, weight: String(profile.bodyWeightKg), height: String(profile.heightCm) });
  const [reminders, setReminders] = useState(profile.emailReminders !== false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    const bodyWeightKg = toNumber(form.weight);
    const heightCm = toNumber(form.height);
    if (!form.displayName.trim()) return setError('Escribí tu nombre.');
    if (!(bodyWeightKg >= 30 && bodyWeightKg <= 250)) return setError('Tu peso tiene que estar entre 30 y 250 kg.');
    if (!(heightCm >= 120 && heightCm <= 230)) return setError('Tu altura tiene que estar entre 120 y 230 cm.');
    setError('');
    try {
      await saveProfileData(profile, { displayName: form.displayName.trim(), bodyWeightKg, heightCm, emailReminders: reminders });
      setMessage('Cambios guardados.');
    } catch {
      setError('No se pudo guardar. Intentá de nuevo.');
    }
  };

  const cuota = { ok: `Al día. Vence el ${profile.membership?.dueDay ? formatLong(profile.membership.dueDay) : ''}.`, tomorrow: 'Vence mañana.', today: 'Vence hoy.', expired: 'Vencida.', unknown: 'Todavía no encontramos tu DNI en el gym. Consultá en recepción.' }[membership.state];

  return (
    <form className="mx-auto flex max-w-md flex-col gap-4" onSubmit={save} noValidate>
      <h1 className="border-b-[3px] border-ink pb-1.5 text-3xl font-extrabold uppercase">Mi perfil</h1>
      <p className={`${card} p-3`}><b>Cuota:</b> {cuota}</p>
      <label className={label} htmlFor="p-name">Nombre<input id="p-name" className={input} value={form.displayName} onChange={set('displayName')} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className={label} htmlFor="p-weight">Peso (kg)<input id="p-weight" className={input} inputMode="decimal" value={form.weight} onChange={set('weight')} /></label>
        <label className={label} htmlFor="p-height">Altura (cm)<input id="p-height" className={input} inputMode="numeric" value={form.height} onChange={set('height')} /></label>
      </div>
      <p className="text-sm text-muted">Tu DNI ({profile.dni}) y tu mail ({profile.email}) no se pueden cambiar desde acá. Si hay un error, avisale a tu profe.</p>
      <label className="flex items-center gap-3 font-semibold" htmlFor="p-reminders">
        <input id="p-reminders" type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={reminders} onChange={(e) => setReminders(e.target.checked)} />
        Recibir mails para no faltar al gym
      </label>
      {error && <p className={errorText} role="alert">{error}</p>}
      {message && <p className="text-sm font-semibold text-ok" role="status">{message}</p>}
      <button className={btn} type="submit">Guardar cambios</button>
      <button className={btnGhost} type="button" onClick={logout}>Cerrar sesión</button>
    </form>
  );
}
