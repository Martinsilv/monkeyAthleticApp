// Colección de medallas, agrupadas. Las ganadas se pueden compartir.
import { useState } from 'react';
import MedalBadge from '../components/MedalBadge.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ShareActions from '../components/ShareActions.jsx';
import { btnGhost, card } from '../components/ui.js';
import { useGame } from '../hooks/useGame.js';
import { formatLong } from '../lib/dates.js';
import { fmt } from '../lib/format.js';
import { MEDAL_GROUPS, MEDALS, medalProgress } from '../lib/medals.js';

export default function Medals() {
  const { profile, game, progress, medalContext } = useGame();
  const [shared, setShared] = useState(null);
  const earned = MEDALS.filter((m) => game.medals[m.id]).length;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <header className="flex items-baseline justify-between gap-3 border-b-[3px] border-ink pb-1.5">
        <h1 className="text-3xl font-extrabold uppercase">Mis medallas</h1>
        <span className="tabular-nums text-muted">{earned} de {MEDALS.length}</span>
      </header>

      {MEDAL_GROUPS.map((group) => {
        const list = MEDALS.filter((m) => m.group === group);
        return (
          <section key={group} aria-labelledby={`group-${group}`}>
            <h2 id={`group-${group}`} className="mb-3 text-2xl font-extrabold uppercase">{group}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((medal) => {
                const date = game.medals[medal.id];
                const { current, target, ratio } = medalProgress(medal, medalContext);
                return (
                  <li key={medal.id} className={`${card} flex min-w-0 flex-col items-start gap-1.5 p-3 ${date ? '' : 'opacity-90'}`}>
                    <MedalBadge medal={medal} earned={Boolean(date)} />
                    <h3 className="text-xl font-extrabold uppercase">{medal.name}</h3>
                    <p className="text-sm text-muted">{medal.description}</p>
                    {date ? (
                      <>
                        <p className="text-sm font-semibold">Ganada el {formatLong(date)}</p>
                        <button type="button" className={`${btnGhost} mt-auto min-h-9 px-3`} onClick={() => setShared(medal)}>Compartir</button>
                      </>
                    ) : (
                      <div className="mt-auto w-full">
                        <ProgressBar percent={ratio * 100} label={medal.name} height="h-1.5" />
                        <p className="mt-1 text-xs tabular-nums text-muted">{fmt(Math.round(current * 10) / 10)} / {fmt(Math.round(target * 10) / 10)} {medal.unit}</p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {shared && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4" onClick={() => setShared(null)}>
          <div role="dialog" aria-modal="true" aria-label={`Compartir ${shared.name}`} className="flex w-full max-w-sm flex-col items-center gap-3 border-t-[6px] border-accent bg-surface p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <MedalBadge medal={shared} width={88} />
            <h2 className="text-3xl font-extrabold uppercase">{shared.name}</h2>
            <ShareActions data={{ title: shared.name, subtitle: shared.description, rankKey: progress.rank.key, level: progress.level, medal: shared, playerName: profile.displayName }} />
            <button type="button" className={`${btnGhost} w-full`} onClick={() => setShared(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}
