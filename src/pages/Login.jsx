// Registro e inicio de sesión: mail y contraseña, Google y Apple (Apple se activa en .env).
import { useState } from 'react';
import Logo from '../components/Logo.jsx';
import { btn, btnGhost, card, errorText, input, label } from '../components/ui.js';
import { APP_NAME, FEATURES } from '../config/app.js';
import { authErrorMessage, loginWithApple, loginWithEmail, loginWithGoogle, registerWithEmail, sendReset } from '../services/auth.js';

export default function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const run = async (action) => {
    setBusy(true);
    setError('');
    setInfo('');
    try { await action(); } catch (e) { setError(authErrorMessage(e)); }
    setBusy(false);
  };

  const submit = (event) => {
    event.preventDefault();
    if (mode === 'register' && !form.name.trim()) return setError('Escribí tu nombre.');
    run(() => (mode === 'register' ? registerWithEmail(form) : loginWithEmail(form.email, form.password)));
  };

  const reset = () => {
    if (!form.email.trim()) return setError('Escribí tu mail y volvé a tocar "Olvidé mi contraseña".');
    run(async () => { await sendReset(form.email); setInfo('Te enviamos un mail para crear una contraseña nueva.'); });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-8" style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}>
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo size={72} className="flex-col" />
        <p className="text-muted">Registrá tus pesos, ganá medallas y subí de rango.</p>
      </div>

      <div className={`${card} flex flex-col gap-4 p-5`}>
        <h1 className="text-3xl font-extrabold uppercase">{mode === 'login' ? 'Ingresar' : 'Crear cuenta'}</h1>

        <div className="flex flex-col gap-2">
          <button type="button" className={btnGhost} disabled={busy} onClick={() => run(loginWithGoogle)}>Continuar con Google</button>
          {FEATURES.appleLogin && <button type="button" className={btnGhost} disabled={busy} onClick={() => run(loginWithApple)}>Continuar con Apple</button>}
        </div>
        <p className="text-center text-xs uppercase tracking-wider text-muted">o con tu mail</p>

        <form className="flex flex-col gap-3" onSubmit={submit} noValidate>
          {mode === 'register' && (
            <label className={label} htmlFor="login-name">Nombre
              <input id="login-name" className={input} value={form.name} onChange={set('name')} autoComplete="name" />
            </label>
          )}
          <label className={label} htmlFor="login-email">Mail
            <input id="login-email" className={input} type="email" inputMode="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </label>
          <label className={label} htmlFor="login-password">Contraseña
            <input id="login-password" className={input} type="password" value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </label>
          {error && <p className={errorText} role="alert">{error}</p>}
          {info && <p className="text-sm font-semibold text-ok" role="status">{info}</p>}
          <button className={btn} type="submit" disabled={busy}>{busy ? 'Un momento…' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}</button>
        </form>

        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <button type="button" className="font-semibold underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Crear una cuenta' : 'Ya tengo cuenta'}
          </button>
          {mode === 'login' && <button type="button" className="text-muted underline" onClick={reset}>Olvidé mi contraseña</button>}
        </div>
      </div>
      <p className="text-center text-xs text-muted">{APP_NAME}</p>
    </main>
  );
}
