// Reglas del programa: días por semana para la racha, frases motivadoras y recordatorios por mail.
import { useEffect, useState } from 'react';
import { btn, errorText, input, label } from '../../components/ui.js';
import { DEFAULT_PROGRAM } from '../../config/app.js';
import { saveProgram } from '../../services/admin.js';
import { clearLibraryCache, loadProgram } from '../../services/library.js';

export default function AdminProgram() {
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    clearLibraryCache();
    loadProgram().then((p) => setForm({
      streakMinDaysPerWeek: String(p.streakMinDaysPerWeek),
      reminderAfterDays: String(p.reminderAfterDays ?? 2),
      reminderEmails: p.reminderEmails !== false,
      phrases: p.phrases.join('\n'),
    }));
  }, []);

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    const streakMinDaysPerWeek = Number(form.streakMinDaysPerWeek);
    const reminderAfterDays = Number(form.reminderAfterDays);
    const phrases = form.phrases.split('\n').map((p) => p.trim()).filter(Boolean);
    if (!(streakMinDaysPerWeek >= 1 && streakMinDaysPerWeek <= 7)) return setError('Los días por semana van de 1 a 7.');
    if (!(reminderAfterDays >= 1 && reminderAfterDays <= 30)) return setError('Los días sin venir van de 1 a 30.');
    if (!phrases.length) return setError('Escribí al menos una frase.');
    setError('');
    try {
      await saveProgram({ streakMinDaysPerWeek, reminderAfterDays, reminderEmails: form.reminderEmails, phrases });
      setMessage('Programa guardado.');
    } catch {
      setError('No se pudo guardar. Revisá tu conexión y tus permisos.');
    }
  };

  if (!form) return <p className="text-muted">Cargando…</p>;
  return (
    <form className="flex max-w-xl flex-col gap-3" onSubmit={save} noValidate>
      <label className={label} htmlFor="pg-days">Días por semana para mantener la racha
        <input id="pg-days" className={input} inputMode="numeric" value={form.streakMinDaysPerWeek} onChange={set('streakMinDaysPerWeek')} />
      </label>
      <label className="flex items-center gap-3 font-semibold" htmlFor="pg-mail"><input id="pg-mail" type="checkbox" className="h-5 w-5" checked={form.reminderEmails} onChange={set('reminderEmails')} />Enviar mails para que no falten</label>
      <label className={label} htmlFor="pg-after">Mandar el mail cuando pasan estos días sin venir
        <input id="pg-after" className={input} inputMode="numeric" value={form.reminderAfterDays} onChange={set('reminderAfterDays')} />
      </label>
      <label className={label} htmlFor="pg-phrases">Frases motivadoras (una por línea)
        <textarea id="pg-phrases" className={`${input} min-h-48 py-2 text-base`} value={form.phrases} onChange={set('phrases')} />
      </label>
      <p className="text-xs text-muted">Cada día se elige una. Se muestra en el inicio de la app y se usa en los mails. Por defecto hay {DEFAULT_PROGRAM.phrases.length}.</p>
      {error && <p className={errorText} role="alert">{error}</p>}
      {message && <p className="text-sm font-semibold text-ok" role="status">{message}</p>}
      <button className={btn} type="submit">Guardar</button>
    </form>
  );
}
