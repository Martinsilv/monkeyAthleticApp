// Biblioteca de ejercicios: agregar, editar, desactivar y cambiar el GIF o video de cada uno.
import { useEffect, useMemo, useState } from 'react';
import ExerciseMedia from '../../components/ExerciseMedia.jsx';
import { btn, btnDanger, btnGhost, card, chip, errorText, input, label } from '../../components/ui.js';
import { GROUPS, filterExercises } from '../../lib/exerciseSearch.js';
import { buildExercise, deleteExercise, saveExercise, seedBaseExercises } from '../../services/admin.js';
import { loadAllExercisesForAdmin } from '../../services/library.js';

const EMPTY = { name: '', group: 'Pecho', equipment: '', bodyweight: false, aliases: '', tip: '', mediaUrl: '', active: true };
const slugify = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function AdminExercises() {
  const [list, setList] = useState(null);
  const [seeded, setSeeded] = useState(true);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // { id|null, form }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = () => loadAllExercisesForAdmin().then(({ list: items, seeded: isSeeded }) => { setList(items); setSeeded(isSeeded); });
  useEffect(() => { reload().catch(() => setError('No se pudo cargar la lista.')); }, []);

  const shown = useMemo(() => filterExercises(list || [], query), [list, query]);

  const edit = (exercise) => setEditing({
    id: exercise?.id || null,
    form: exercise ? { ...EMPTY, ...exercise, mediaUrl: exercise.mediaUrls?.[0] || '' } : EMPTY,
  });
  const setField = (field) => (event) => setEditing((prev) => ({ ...prev, form: { ...prev.form, [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value } }));

  const wrap = async (action) => {
    setBusy(true);
    setError('');
    try { await action(); await reload(); } catch (e) { console.error(e); setError('No se pudo guardar. Revisá tu conexión y tus permisos.'); }
    setBusy(false);
  };

  const save = (event) => {
    event.preventDefault();
    const { form } = editing;
    if (!form.name.trim()) return setError('El ejercicio necesita un nombre.');
    const id = editing.id || slugify(form.name);
    if (!editing.id && list.some((ex) => ex.id === id)) return setError('Ya existe un ejercicio con ese nombre.');
    wrap(async () => { await saveExercise(id, buildExercise(form)); setEditing(null); });
  };

  const remove = () => wrap(async () => { await deleteExercise(editing.id); setEditing(null); });

  if (!list) return <p className="text-muted">{error || 'Cargando…'}</p>;

  if (editing) {
    const { form } = editing;
    const preview = { ...buildExercise(form), name: form.name || 'Vista previa' };
    return (
      <form className="flex max-w-xl flex-col gap-3" onSubmit={save} noValidate>
        <h2 className="text-3xl font-extrabold uppercase">{editing.id ? 'Editar ejercicio' : 'Nuevo ejercicio'}</h2>
        <label className={label} htmlFor="ex-name">Nombre<input id="ex-name" className={input} value={form.name} onChange={setField('name')} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label} htmlFor="ex-group">Grupo muscular
            <select id="ex-group" className={input} value={form.group} onChange={setField('group')}>{GROUPS.map((g) => <option key={g}>{g}</option>)}</select>
          </label>
          <label className={label} htmlFor="ex-eq">Equipo<input id="ex-eq" className={input} value={form.equipment} onChange={setField('equipment')} placeholder="Polea, barra…" /></label>
        </div>
        <label className={label} htmlFor="ex-media">Link del GIF o video
          <input id="ex-media" className={input} value={form.mediaUrl} onChange={setField('mediaUrl')} placeholder="https://… (.gif, .mp4 o YouTube)" />
        </label>
        <p className="text-xs text-muted">Pegá el link directo a un GIF, un video .mp4 o un video de YouTube. Si lo dejás vacío no se muestra imagen.</p>
        <div className={`${card} overflow-hidden`}><ExerciseMedia exercise={preview} /></div>
        <label className={label} htmlFor="ex-tip">Consejo<input id="ex-tip" className={input} value={form.tip} onChange={setField('tip')} /></label>
        <label className={label} htmlFor="ex-alias">Otros nombres para buscarlo<input id="ex-alias" className={input} value={form.aliases} onChange={setField('aliases')} placeholder="extensiones en polea, pushdown…" /></label>
        <label className="flex items-center gap-3 font-semibold" htmlFor="ex-bw"><input id="ex-bw" type="checkbox" className="h-5 w-5" checked={form.bodyweight} onChange={setField('bodyweight')} />Se hace con el peso del cuerpo (dominadas, flexiones)</label>
        <label className="flex items-center gap-3 font-semibold" htmlFor="ex-active"><input id="ex-active" type="checkbox" className="h-5 w-5" checked={form.active !== false} onChange={setField('active')} />Visible para los alumnos</label>
        {error && <p className={errorText} role="alert">{error}</p>}
        <button className={btn} type="submit" disabled={busy}>Guardar</button>
        <button className={btnGhost} type="button" onClick={() => { setEditing(null); setError(''); }}>Cancelar</button>
        {editing.id && seeded && <button className={btnDanger} type="button" onClick={remove} disabled={busy}>Eliminar ejercicio</button>}
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {!seeded && (
        <div className={`${card} flex flex-col gap-2 border-l-4 border-l-accent p-4`}>
          <p><b>Estás viendo la biblioteca base ({list.length} ejercicios).</b> Para poder editarla, copiala a tu base de datos una sola vez.</p>
          <button className={btn} type="button" disabled={busy} onClick={() => wrap(() => seedBaseExercises())}>Copiar biblioteca base</button>
        </div>
      )}
      <div className="flex gap-2">
        <input id="admin-ex-search" className={input} type="search" placeholder="Buscar ejercicio" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar ejercicio" />
        <button className={`${btn} shrink-0`} type="button" onClick={() => edit(null)} disabled={!seeded}>Nuevo</button>
      </div>
      {error && <p className={errorText} role="alert">{error}</p>}
      <ul className="flex flex-col gap-1.5">
        {shown.map((ex) => (
          <li key={ex.id} className={`${card} flex items-center gap-3 p-2.5`}>
            <div className="min-w-0 flex-1"><b className="block truncate">{ex.name}</b><span className="text-xs text-muted">{ex.group} · {ex.equipment}</span></div>
            {ex.active === false && <span className={chip}>Oculto</span>}
            <button type="button" className={btnGhost} onClick={() => edit(ex)} disabled={!seeded}>Editar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
