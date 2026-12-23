// Inicio: rango y nivel, frase del día, semana de asistencia, retos y próximas medallas.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MedalBadge from '../components/MedalBadge.jsx';
import Plate from '../components/Plate.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { btn, card } from '../components/ui.js';
import { useChallenges, useProgram } from '../hooks/useLibrary.js';
import { useGame } from '../hooks/useGame.js';
import { useAuth } from '../context/AuthContext.jsx';
import { currentChallenges } from '../lib/challenges.js';
import { addDays, todayStr, weekKey } from '../lib/dates.js';
import { MEDALS, medalProgress } from '../lib/medals.js';
import { RANKS } from '../lib/ranks.js';
import { phraseOfTheDay } from '../lib/quotes.js';
import { loadChallengeProgress } from '../services/progress.js';

const WEEK_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function SectionTitle({ children, aside }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3 border-b-[3px] border-ink pb-1.5">
      <h2 className="text-2xl font-extrabold uppercase tracking-wide">{children}</h2>
      {aside && <span className="text-sm text-muted">{aside}</span>}
    </div>
  );
}

function MembershipBanner({ membership }) {
  if (membership.state === 'today') return <p className="border-l-4 border-danger bg-surface p-3 font-semibold" role="status">Tu cuota vence hoy. Renovala en recepción.</p>;
  if (membership.state === 'tomorrow') return <p className="border-l-4 border-accent bg-surface p-3 font-semibold" role="status">Mañana vence tu cuota.</p>;
  return null;
}

function WeekDots({ attendance, goal }) {
  const monday = weekKey(todayStr());
  const today = todayStr();
  const came = new Set(attendance.recentDays);
  return (
    <div>
      <ul className="grid grid-cols-7 gap-1.5 text-center" aria-label="Asistencia de esta semana">
        {WEEK_LETTERS.map((letter, i) => {
          const day = addDays(monday, i);
          const present = came.has(day);
          return (
            <li key={day} className="flex flex-col items-center gap-1 text-xs text-muted">
              <span className={`grid h-9 w-9 place-items-center rounded-full border-2 font-display text-base font-extrabold ${present ? 'border-accent bg-accent text-on-accent' : day === today ? 'border-ink text-ink' : 'border-line-strong'}`}>{present ? '✓' : ''}</span>
              {letter}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-muted">Esta semana: <b className="text-ink">{attendance.daysThisWeek}</b> de {goal} días</p>
    </div>
  );
}

export default function Home() {
  const { profile } = useAuth();
  const { game, progress, medalContext, membership } = useGame();
  const program = useProgram();
  const challenges = useChallenges();
  const today = todayStr();
  const active = useMemo(() => currentChallenges(challenges, today), [challenges, today]);
  const [challengeProgress, setChallengeProgress] = useState({});

  useEffect(() => {
    if (active.length) loadChallengeProgress(profile.uid, active).then(setChallengeProgress).catch(() => {});
  }, [active, profile.uid]);

  const nextMedals = useMemo(
    () => MEDALS.filter((m) => !game.medals[m.id]).map((m) => ({ medal: m, ...medalProgress(m, medalContext) })).sort((a, b) => b.ratio - a.ratio).slice(0, 3),
    [game.medals, medalContext],
  );

  const { rank, nextRank, level } = progress;
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <MembershipBanner membership={membership} />

      <section>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4">
          <Plate rankKey={rank.key} size={112} />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{profile.displayName} · {profile.bodyWeightKg} kg</p>
            <h1 className="text-4xl font-extrabold uppercase sm:text-5xl">Disco {rank.name}</h1>
            <p className="my-1.5 font-display text-2xl font-semibold tabular-nums">Nivel {level} · {progress.into} / {progress.needed} XP</p>
            <ProgressBar percent={progress.percent} label="Progreso al próximo nivel" />
            <p className="mt-2 text-sm text-muted">
              Te faltan {progress.remaining} XP para el nivel {level + 1}{progress.rankUp ? ` y el Disco ${nextRank.name}` : ''}.
            </p>
          </div>
        </div>
        <ol className="mt-5 grid grid-cols-6 gap-2" aria-label="Escalera de discos">
          {RANKS.map((r, i) => {
            const range = i < RANKS.length - 1 ? `Nv ${r.from}–${RANKS[i + 1].from - 1}` : `Nv ${r.from}+`;
            const state = r.key === rank.key ? 'now' : level >= r.from ? 'reached' : 'locked';
            return (
              <li key={r.key} className={`flex flex-col items-center gap-1 text-center text-[11px] leading-tight ${state === 'locked' ? 'opacity-50' : ''} ${state === 'now' ? 'font-semibold text-ink' : 'text-muted'}`} aria-current={state === 'now' ? 'true' : undefined}>
                <span className={state === 'now' ? 'rounded-full outline outline-2 outline-offset-2 outline-accent' : ''}><Plate rankKey={r.key} size={44} showKg={false} /></span>
                {r.name}<span>{range}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <p className={`${card} border-l-4 border-l-accent p-4 font-display text-2xl font-semibold uppercase leading-tight`}>
        {phraseOfTheDay(program.phrases, today)}
      </p>

      <Link to="/entrenar" className={`${btn} w-full`}>Registrar serie</Link>

      <section>
        <SectionTitle aside={`Racha: ${game.attendance.weekStreak} ${game.attendance.weekStreak === 1 ? 'semana' : 'semanas'}`}>Asistencia</SectionTitle>
        <WeekDots attendance={game.attendance} goal={program.streakMinDaysPerWeek} />
        <p className="mt-1 text-sm text-muted">Cumplí {program.streakMinDaysPerWeek} días por semana para mantener la racha.</p>
      </section>

      {active.length > 0 && (
        <section>
          <SectionTitle aside={<Link to="/retos" className="underline">Ver retos</Link>}>Retos de la semana</SectionTitle>
          <ul className="flex flex-col gap-3">
            {active.map((c) => {
              const value = challengeProgress[c.id]?.value || 0;
              return (
                <li key={c.id} className={`${card} p-3`}>
                  <div className="flex justify-between gap-3"><b>{c.title}</b><span className="tabular-nums text-muted">{Math.min(value, c.target)} / {c.target}</span></div>
                  <ProgressBar percent={(100 * value) / c.target} label={c.title} className="mt-2" height="h-2" />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <SectionTitle aside={<Link to="/medallas" className="underline">Ver todas</Link>}>Próximas medallas</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-3">
          {nextMedals.map(({ medal, current, target, ratio }) => (
            <li key={medal.id} className={`${card} flex items-center gap-3 p-3`}>
              <MedalBadge medal={medal} earned={false} width={44} />
              <div className="min-w-0 flex-1">
                <b className="block truncate">{medal.name}</b>
                <ProgressBar percent={ratio * 100} label={medal.name} className="my-1.5" height="h-1.5" />
                <span className="text-xs tabular-nums text-muted">{Math.round(current)} / {Math.round(target)} {medal.unit}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
