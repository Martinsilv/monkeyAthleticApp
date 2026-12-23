// Festejos: cartel con animación cuando se sube de nivel/rango o se gana una medalla, y avisos cortos para el resto.
// Cualquier pantalla puede hacer:  const celebrate = useCelebrate();  celebrate(evento, { exerciseName });
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { describeEvent } from '../lib/celebration.js';
import { MEDAL_BY_ID } from '../lib/medals.js';
import { RANKS } from '../lib/ranks.js';
import { useAuth } from '../context/AuthContext.jsx';
import MedalBadge from './MedalBadge.jsx';
import Plate from './Plate.jsx';
import ShareActions from './ShareActions.jsx';
import { btnGhost } from './ui.js';

const CelebrationContext = createContext(() => {});
export const useCelebrate = () => useContext(CelebrationContext);

const CONFETTI_COLORS = RANKS.map((rank) => rank.plate);
const confettiPieces = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 97) % 100}%`,
  delay: `${(i % 9) * 0.07}s`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  rotate: (i * 37) % 360,
}));

function Visual({ view }) {
  if (view.kind === 'rank') {
    return (
      <div className="relative grid place-items-center">
        <span className="anim-ring absolute h-32 w-32 rounded-full border-4 border-accent" />
        <Plate rankKey={view.rankKey} size={140} className="anim-pop" />
      </div>
    );
  }
  if (view.kind === 'level') return <div className="anim-pop font-display text-7xl font-extrabold text-accent">NV {view.level}</div>;
  if (view.kind === 'medal') return <div className="anim-pop"><MedalBadge medal={MEDAL_BY_ID[view.medalId]} width={96} /></div>;
  const text = { challenge: 'RETO', record: 'PR', debut: '1ª' }[view.kind];
  return <div className="anim-pop font-display text-7xl font-extrabold text-accent">{text}</div>;
}

export function CelebrationProvider({ children }) {
  const { profile } = useAuth();
  const [view, setView] = useState(null);
  const [toast, setToast] = useState('');
  const timer = useRef(null);

  const celebrate = useCallback((event, options) => {
    const result = describeEvent(event, options);
    if (!result) return;
    if (result.kind === 'toast') {
      setToast(result.message);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(''), 2600);
    } else {
      setView(result);
    }
  }, []);

  useEffect(() => {
    if (!view) return undefined;
    const onKey = (event) => event.key === 'Escape' && setView(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [view]);

  const shareData = view && {
    title: view.title.replace(/[¡!]/g, ''),
    subtitle: view.items[0] || '',
    rankKey: view.rankKey,
    level: view.level,
    medal: view.medalId ? MEDAL_BY_ID[view.medalId] : undefined,
    playerName: profile?.displayName,
  };
  const value = useMemo(() => celebrate, [celebrate]);

  return (
    <CelebrationContext.Provider value={value}>
      {children}

      {toast && (
        <div role="status" aria-live="polite" className="fixed left-1/2 z-40 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-sm bg-ink px-4 py-2.5 font-semibold text-bg" style={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom, 0px))' }}>
          {toast}
        </div>
      )}

      {view && (
        <>
          <div className="confetti" aria-hidden="true">
            {confettiPieces.map((piece, i) => (
              <i key={i} style={{ left: piece.left, animationDelay: piece.delay, background: piece.color, transform: `rotate(${piece.rotate}deg)` }} />
            ))}
          </div>
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4" onClick={() => setView(null)}>
            <div role="dialog" aria-modal="true" aria-labelledby="celebration-title" className="flex max-h-full w-full max-w-md flex-col items-center gap-3 overflow-y-auto border-t-[6px] border-accent bg-surface p-6 text-center" onClick={(event) => event.stopPropagation()}>
              <Visual view={view} />
              <h2 id="celebration-title" className="text-4xl font-extrabold uppercase">{view.title}</h2>
              <ul className="flex flex-col gap-1 text-muted">
                {view.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              {view.xp > 0 && <p className="font-display text-2xl font-extrabold text-accent">+{view.xp} XP</p>}
              <ShareActions data={shareData} />
              <button type="button" className={`${btnGhost} w-full`} onClick={() => setView(null)} autoFocus>Seguir</button>
            </div>
          </div>
        </>
      )}
    </CelebrationContext.Provider>
  );
}
