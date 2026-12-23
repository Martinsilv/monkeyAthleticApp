// Sincroniza con el sistema del gym: cuota y asistencia (check-in).
// Se hace una vez al abrir la app (y como máximo cada 30 minutos) para no gastar lecturas.
import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCelebrate } from '../components/CelebrationProvider.jsx';
import { useProgram } from './useLibrary.js';
import { syncGymData } from '../services/gym.js';
import { saveAttendance } from '../services/progress.js';

const EVERY_MS = 30 * 60 * 1000;
const STORAGE_KEY = 'gymSyncedAt';

export function useGymSync() {
  const { profile } = useAuth();
  const program = useProgram();
  const celebrate = useCelebrate();
  const running = useRef(false);

  useEffect(() => {
    if (!profile?.dni || running.current) return;
    if (Date.now() - Number(sessionStorage.getItem(STORAGE_KEY) || 0) < EVERY_MS) return;
    running.current = true;

    syncGymData()
      .then(async ({ attendanceDays }) => {
        sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
        const event = await saveAttendance({ profile, days: attendanceDays, minDays: program.streakMinDaysPerWeek });
        if (event) celebrate(event);
      })
      .catch((error) => console.warn('No se pudo sincronizar con el gym:', error))
      .finally(() => { running.current = false; });
    // Solo depende del DNI y del programa: no queremos volver a sincronizar cada vez que cambia el perfil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.dni, program.streakMinDaysPerWeek]);
}
