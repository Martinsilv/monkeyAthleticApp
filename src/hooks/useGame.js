// Todo lo que las pantallas necesitan saber del juego del alumno, ya calculado.
import { useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { applyRankTheme, levelProgress } from '../lib/ranks.js';
import { referenceWeight } from '../lib/strength.js';
import { normalizeGame } from '../lib/gamification.js';
import { membershipStatus } from '../lib/membership.js';
import { todayStr } from '../lib/dates.js';

export function useGame() {
  const { profile } = useAuth();
  return useMemo(() => {
    const game = normalizeGame(profile?.game);
    const progress = levelProgress(game.xp);
    const refWeight = referenceWeight(profile?.bodyWeightKg, profile?.heightCm);
    return {
      profile,
      game,
      progress,
      // Lo que necesitan las medallas para saber si se ganaron (ver src/lib/medals.js)
      medalContext: { stats: game.stats, attendance: game.attendance, refWeight },
      membership: membershipStatus(profile?.membership?.dueDay || null, todayStr()),
    };
  }, [profile]);
}

/** Pinta la app con el color del disco actual. Se usa una sola vez, en App. */
export function useRankTheme() {
  const { progress } = useGame();
  useEffect(() => applyRankTheme(progress.rank), [progress.rank]);
}
