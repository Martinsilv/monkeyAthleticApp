// Configuración general de la app: nombre, logo, redes y valores por defecto del programa.
// Si querés cambiar el nombre, el logo o las frases, es acá.

export const APP_NAME = 'Monkey Athletic Workout App';
export const APP_SHORT_NAME = 'Monkey Athletic';

/** Logo de la app. Reemplazá public/logo.svg por el tuyo (o cambiá esta ruta a tu .png). */
export const LOGO_SRC = '/logo.svg';

/** Carpeta con las imágenes de la biblioteca base de ejercicios (free-exercise-db, dominio público). */
export const EXERCISE_IMAGES_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

export const SOCIAL = {
  instagramUrl: 'https://www.instagram.com/',
  facebookShareUrl: 'https://www.facebook.com/sharer/sharer.php?u=',
};

export const FEATURES = {
  /** Se activa con VITE_ENABLE_APPLE=true cuando Apple ya está configurado en Firebase. */
  appleLogin: import.meta.env.VITE_ENABLE_APPLE === 'true',
};

/** Valores por defecto del programa. El profe los puede cambiar desde el panel (Programa). */
export const DEFAULT_PROGRAM = {
  /** Días por semana que hay que venir para mantener la racha. */
  streakMinDaysPerWeek: 3,
  /** Frases motivadoras (inicio de la app y mails diarios). */
  phrases: [
    'Hoy toca gym. ¡No faltes!',
    'La constancia le gana al talento. Te esperamos hoy.',
    'Un entrenamiento más es un paso más cerca de tu meta.',
    'Tu yo del futuro te agradece que hoy vayas al gym.',
    'No hace falta tener ganas, hace falta ir. Hoy te toca.',
    'Cada serie cuenta. ¡Vení a sumar XP!',
    'Tu racha te está esperando. No la cortes.',
    'Mejor un entrenamiento cortito que ninguno. ¡Vení!',
    'Los discos no se levantan solos. ¡Te esperamos!',
    'La excusa de hoy es el arrepentimiento de mañana. ¡Al gym!',
  ],
};
