// Ficha de un ejercicio: cómo se hace (imágenes, GIF o video), consejo y mis marcas.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ExerciseMedia from '../components/ExerciseMedia.jsx';
import { btn, card, chip } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useExercises } from '../hooks/useLibrary.js';
import { fmt } from '../lib/format.js';
import { loadExerciseMarks } from '../services/progress.js';

export default function ExercisePage() {
  const { id } = useParams();
  const { profile } = useAuth();
  const exercises = useExercises();
  const exercise = exercises.find((ex) => ex.id === id);
  const [marks, setMarks] = useState(null);

  useEffect(() => { loadExerciseMarks(profile.uid, id).then(setMarks).catch(() => {}); }, [id, profile.uid]);

  if (!exercise) {
    return <p className="mx-auto max-w-xl py-10 text-center text-muted">No encontramos ese ejercicio. Elegí otro de la lista.</p>;
  }
  return (
    <article className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="flex flex-wrap gap-2"><span className={chip}>{exercise.group}</span><span className={chip}>{exercise.equipment}</span></div>
      <h1 className="text-4xl font-extrabold uppercase">{exercise.name}</h1>
      <div className={`${card} overflow-hidden`}><ExerciseMedia exercise={exercise} /></div>
      {exercise.tip && <p className="border-l-4 border-accent bg-surface p-3"><b>Consejo:</b> {exercise.tip}</p>}
      <p className="text-muted">
        {marks ? `Tu mejor marca: ${fmt(marks.maxWeight)} kg × ${marks.repsAtMax} repeticiones. Lo hiciste ${marks.count} ${marks.count === 1 ? 'vez' : 'veces'}.` : 'Todavía no registraste este ejercicio.'}
      </p>
      <Link className={btn} to={`/entrenar?ex=${exercise.id}`}>Registrar serie</Link>
    </article>
  );
}
