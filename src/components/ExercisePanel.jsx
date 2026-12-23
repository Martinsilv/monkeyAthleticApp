// Lista de ejercicios con buscador y filtro por grupo. Es el contenido del menú lateral.
import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { SearchIcon } from "./Icons.jsx";
import { useExercises } from "../hooks/useLibrary.js";
import { GROUPS, filterExercises } from "../lib/exerciseSearch.js";
import { chip, input } from "./ui.js";

export default function ExercisePanel({ onPick }) {
  const exercises = useExercises();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("Todos");
  const shown = useMemo(
    () => filterExercises(exercises, query, group),
    [exercises, query, group],
  );

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          id="exercise-search"
          className={`${input} pl-10`}
          type="search"
          placeholder="Buscar: curl, polea, sentadilla…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Buscar ejercicio"
        />
      </div>

      <div
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="group"
        aria-label="Filtrar por grupo muscular"
      >
        {["Todos", ...GROUPS].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setGroup(name)}
            aria-pressed={group === name}
            className={`${chip} shrink-0 ${group === name ? "border-ink bg-ink text-bg" : ""}`}
          >
            {name}
          </button>
        ))}
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto border-t border-line">
        {shown.map((exercise) => (
          <li key={exercise.id}>
            <NavLink
              to={`/ejercicio/${exercise.id}`}
              onClick={onPick}
              className="flex items-center justify-between gap-3 border-b border-line px-1 py-3 hover:bg-line/40 aria-[current=page]:bg-line/60"
            >
              <span className="min-w-0 font-semibold">{exercise.name}</span>
              <span className="shrink-0 text-xs text-muted">
                {exercise.group}
              </span>
            </NavLink>
          </li>
        ))}
        {!shown.length && (
          <li className="py-6 text-center text-muted">
            No hay ejercicios con esa búsqueda.
          </li>
        )}
      </ul>
    </div>
  );
}
