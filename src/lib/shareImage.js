// Arma la imagen para compartir en redes (formato historia 1080×1350) con el logo de la app.
// Se dibuja en un <canvas> y se convierte en archivo PNG.
import { APP_NAME, LOGO_SRC } from '../config/app.js';
import { rankByKey } from './ranks.js';

const SIZE = { width: 1080, height: 1350 };

function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null); // sin logo igual se arma la imagen
    image.src = src;
  });
}

function drawPlate(ctx, rank, cx, cy, radius) {
  ctx.fillStyle = rank.plate;
  ctx.strokeStyle = rank.rim;
  ctx.lineWidth = radius * 0.04;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.arc(cx, cy, radius * 0.79, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#171C21';
  ctx.beginPath(); ctx.arc(cx, cy, radius * 0.23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rank.ink;
  ctx.font = `800 ${radius * 0.34}px "Big Shoulders Display", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(`${rank.kg} KG`, cx, cy + radius * 0.56);
}

function drawMedal(ctx, medal, cx, cy, radius) {
  const rank = rankByKey(medal.color);
  ctx.fillStyle = rank.rim;
  ctx.beginPath(); ctx.moveTo(cx - radius * 0.7, cy - radius * 1.6); ctx.lineTo(cx - radius * 0.15, cy - radius * 1.6); ctx.lineTo(cx + radius * 0.3, cy - radius * 0.2); ctx.lineTo(cx - radius * 0.25, cy - radius * 0.2); ctx.fill();
  ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.moveTo(cx + radius * 0.7, cy - radius * 1.6); ctx.lineTo(cx + radius * 0.15, cy - radius * 1.6); ctx.lineTo(cx - radius * 0.3, cy - radius * 0.2); ctx.lineTo(cx + radius * 0.25, cy - radius * 0.2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = rank.plate; ctx.strokeStyle = rank.rim; ctx.lineWidth = radius * 0.07;
  ctx.beginPath(); ctx.arc(cx, cy + radius * 0.2, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rank.ink; ctx.textAlign = 'center';
  ctx.font = `800 ${radius * (medal.glyph.length > 3 ? 0.55 : 0.8)}px "Big Shoulders Display", Impact, sans-serif`;
  ctx.fillText(medal.glyph, cx, cy + radius * 0.2 + radius * 0.27);
}

/**
 * @param {{ title:string, subtitle?:string, rankKey:string, medal?:object, level?:number, playerName?:string }} data
 * @returns {Promise<Blob>}
 */
export async function buildShareImage({ title, subtitle = '', rankKey, medal, level, playerName }) {
  try { await document.fonts.load('800 80px "Big Shoulders Display"'); } catch { /* usa la tipografía de reemplazo */ }
  const canvas = document.createElement('canvas');
  canvas.width = SIZE.width;
  canvas.height = SIZE.height;
  const ctx = canvas.getContext('2d');
  const rank = rankByKey(rankKey);
  const display = '"Big Shoulders Display", Impact, sans-serif';

  // Fondo
  ctx.fillStyle = '#0F1317';
  ctx.fillRect(0, 0, SIZE.width, SIZE.height);
  ctx.fillStyle = rank.plate;
  ctx.globalAlpha = 0.12;
  ctx.beginPath(); ctx.arc(SIZE.width / 2, 600, 520, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  // Logo y nombre de la app
  const logo = await loadImage(LOGO_SRC);
  if (logo) ctx.drawImage(logo, 80, 80, 96, 96);
  ctx.fillStyle = '#ECEFF2'; ctx.textAlign = 'left';
  ctx.font = `800 48px ${display}`;
  ctx.fillText(APP_NAME.toUpperCase(), logo ? 196 : 80, 142);

  // Disco o medalla
  if (medal) drawMedal(ctx, medal, SIZE.width / 2, 560, 200);
  else drawPlate(ctx, rank, SIZE.width / 2, 560, 250);

  // Textos
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ECEFF2';
  ctx.font = `800 110px ${display}`;
  ctx.fillText(title.toUpperCase(), SIZE.width / 2, 960, 920);
  if (subtitle) {
    ctx.fillStyle = '#98A2AD';
    ctx.font = `600 46px ${display}`;
    ctx.fillText(subtitle, SIZE.width / 2, 1030, 920);
  }
  ctx.fillStyle = rank.plate;
  ctx.font = `800 64px ${display}`;
  ctx.fillText([playerName, level ? `NIVEL ${level}` : ''].filter(Boolean).join(' · ').toUpperCase(), SIZE.width / 2, 1150, 920);
  ctx.fillStyle = '#98A2AD';
  ctx.font = `600 36px ${display}`;
  ctx.fillText('¡VENÍ A ENTRENAR CON NOSOTROS!', SIZE.width / 2, 1260);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

/** Descarga la imagen en el celular o la compu. */
export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
