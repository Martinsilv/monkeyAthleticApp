// Detecta qué tipo de contenido es el link que pega el profe en un ejercicio:
// imágenes de la biblioteca, GIF, video (mp4/webm) o video de YouTube.

const YOUTUBE = /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/;

export function mediaFromUrl(url) {
  const clean = String(url || '').trim();
  const youtube = clean.match(YOUTUBE);
  if (youtube) return { type: 'youtube', url: clean, embedUrl: `https://www.youtube.com/embed/${youtube[1]}?rel=0` };
  if (/\.(mp4|webm|mov)(\?|$)/i.test(clean)) return { type: 'video', url: clean };
  if (/\.gif(\?|$)/i.test(clean)) return { type: 'gif', url: clean };
  return { type: 'images', url: clean };
}
