// Muestra cómo se hace un ejercicio: imágenes que alternan (efecto GIF), un GIF, un video o YouTube.
import { useEffect, useState } from 'react';

export default function ExerciseMedia({ exercise, className = '' }) {
  const urls = exercise.mediaUrls || [];
  const [frame, setFrame] = useState(0);

  // Alterna entre la posición inicial y final cada ~0,9 segundos.
  useEffect(() => {
    if (exercise.mediaType !== 'images' || urls.length < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setFrame((n) => (n + 1) % urls.length), 900);
    return () => clearInterval(timer);
  }, [exercise.mediaType, urls.length]);

  const frame0 = 'aspect-[4/3] w-full bg-line object-contain';
  if (!urls.length) {
    return <div className={`${frame0} grid place-items-center text-sm text-muted ${className}`}>Sin imagen todavía</div>;
  }
  const url = urls[Math.min(frame, urls.length - 1)];

  if (exercise.mediaType === 'youtube') {
    return <iframe title={exercise.name} src={urls[0]} className={`${frame0} border-0 ${className}`} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />;
  }
  if (exercise.mediaType === 'video') {
    return <video src={urls[0]} className={`${frame0} ${className}`} autoPlay loop muted playsInline controls />;
  }
  return <img src={url} alt={`Cómo hacer ${exercise.name}`} className={`${frame0} ${className}`} loading="lazy" />;
}
