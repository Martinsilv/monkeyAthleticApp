// Primer ingreso: DNI (para vincular con el gym), peso corporal y altura (para las metas de fuerza).
import { useState } from 'react';
import Logo from '../components/Logo.jsx';
import { btn, btnGhost, card, errorText, input, label } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { logout } from '../services/auth.js';
import { saveProfileData } from '../services/profiles.js';

const toNumber = (text) => parseFloat(String(text).replace(',', '.'));

export default function Onboarding() {
  const { profile } = useAuth();
  const [form, setForm] = useState({
    displayName: profile.displayName || '',
    dni: profile.dni || '',
    weight: profile.bodyWeightKg ? String(profile.bodyWeightKg) : '',
    height: profile.heightCm ? String(profile.heightCm) : '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const dni = form.dni.replace(/\D/g, '');
    const bodyWeightKg = toNumber(form.weight);
    const heightCm = toNumber(form.height);
    if (!form.displayName.trim()) return setError('Escribí tu nombre.');
    if (dni.length < 6 || dni.length > 9) return setError('Revisá tu DNI: va sin puntos ni espacios.');
    if (!(bodyWeightKg >= 30 && bodyWeightKg <= 250)) return setError('Tu peso tiene que estar entre 30 y 250 kg.');
    if (!(heightCm >= 120 && heightCm <= 230)) return setError('Tu altura tiene que estar entre 120 y 230 cm.');

    setBusy(true);
    setError('');
    try {
      await saveProfileData(profile, { displayName: form.displayName.trim(), dni, bodyWeightKg, heightCm });
    } catch (e) {
      console.error(e);
      setError('No se pudo guardar. Revisá tu conexión e intentá de nuevo.');
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-8">
      <Logo size={56} />
      <form className={`${card} flex flex-col gap-4 p-5`} onSubmit={submit} noValidate>
        <div>
          <h1 className="text-3xl font-extrabold uppercase">Completá tu perfil</h1>
          <p className="mt-1 text-muted">Con tu DNI te vinculamos con tu cuota y tus asistencias del gym. El peso y la altura ajustan tus metas de fuerza.</p>
        </div>
        <label className={label} htmlFor="ob-name">Nombre
          <input id="ob-name" className={input} value={form.displayName} onChange={set('displayName')} autoComplete="name" />
        </label>
        <label className={label} htmlFor="ob-dni">DNI
          <input id="ob-dni" className={input} inputMode="numeric" value={form.dni} onChange={set('dni')} placeholder="Sin puntos" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label} htmlFor="ob-weight">Peso (kg)
            <input id="ob-weight" className={input} inputMode="decimal" value={form.weight} onChange={set('weight')} placeholder="75" />
          </label>
          <label className={label} htmlFor="ob-height">Altura (cm)
            <input id="ob-height" className={input} inputMode="numeric" value={form.height} onChange={set('height')} placeholder="175" />
          </label>
        </div>
        {error && <p className={errorText} role="alert">{error}</p>}
        <button className={btn} type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Empezar'}</button>
        <button type="button" className={btnGhost} onClick={logout}>Salir</button>
      </form>
    </main>
  );
}
