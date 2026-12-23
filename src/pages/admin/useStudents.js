// Carga la lista de alumnos y calcula su estado (cuota, última visita, riesgo de abandono).
import { useCallback, useEffect, useState } from 'react';
import { diffDays, todayStr } from '../../lib/dates.js';
import { levelFromXp } from '../../lib/ranks.js';
import { membershipStatus } from '../../lib/membership.js';
import { listStudents } from '../../services/admin.js';

const AT_RISK_DAYS = 7; // días sin venir para marcar a un alumno "en riesgo"

export function describeStudent(user, today = todayStr()) {
  const lastDay = user.game?.attendance?.lastDay || null;
  const daysAway = lastDay ? diffDays(today, lastDay) : null;
  const membership = membershipStatus(user.membership?.dueDay || null, today);
  return {
    ...user,
    xp: user.game?.xp || 0,
    level: levelFromXp(user.game?.xp || 0),
    medalCount: Object.keys(user.game?.medals || {}).length,
    weekStreak: user.game?.attendance?.weekStreak || 0,
    lastDay,
    daysAway,
    membership,
    atRisk: membership.state !== 'expired' && (daysAway === null || daysAway >= AT_RISK_DAYS),
  };
}

export function useStudents() {
  const [students, setStudents] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    listStudents()
      .then((list) => setStudents(list.map((u) => describeStudent(u))))
      .catch((e) => { console.error(e); setError('No se pudo cargar la lista de alumnos.'); });
  }, []);

  useEffect(reload, [reload]);
  return { students, error, reload };
}
