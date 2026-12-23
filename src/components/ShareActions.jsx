// Botones para compartir un logro: menú del celular (Instagram, WhatsApp, etc.), Instagram y Facebook.
//
// Instagram no permite publicar directo desde una web: se descarga la imagen lista y se abre Instagram
// para subirla como historia. En el celular, el botón "Compartir" abre el menú nativo con la imagen adjunta.
import { useState } from 'react';
import { APP_NAME, SOCIAL } from '../config/app.js';
import { buildShareImage, downloadBlob } from '../lib/shareImage.js';
import { ShareIcon } from './Icons.jsx';
import { btn, btnGhost } from './ui.js';

export default function ShareActions({ data }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const text = `${data.title} en ${APP_NAME}`;

  const makeFile = async () => {
    const blob = await buildShareImage(data);
    return { blob, file: new File([blob], 'monkey-athletic.png', { type: 'image/png' }) };
  };

  const run = async (action) => {
    setBusy(true);
    setMessage('');
    try { await action(); } catch (error) { if (error?.name !== 'AbortError') setMessage('No se pudo compartir. Probá de nuevo.'); }
    setBusy(false);
  };

  const share = () => run(async () => {
    const { blob, file } = await makeFile();
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text });
    else { downloadBlob(blob, file.name); setMessage('Imagen descargada. Subila a tus redes.'); }
  });

  const instagram = () => run(async () => {
    const { blob, file } = await makeFile();
    downloadBlob(blob, file.name);
    setMessage('Imagen descargada. Elegila como historia en Instagram.');
    window.open(SOCIAL.instagramUrl, '_blank', 'noopener');
  });

  const facebook = () => {
    const link = `${SOCIAL.facebookShareUrl}${encodeURIComponent(window.location.origin)}&quote=${encodeURIComponent(text)}`;
    window.open(link, '_blank', 'noopener');
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <button type="button" className={btn} onClick={share} disabled={busy}>
        <ShareIcon className="h-5 w-5" /> {busy ? 'Preparando…' : 'Compartir'}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={btnGhost} onClick={instagram} disabled={busy}>Instagram</button>
        <button type="button" className={btnGhost} onClick={facebook}>Facebook</button>
      </div>
      {message && <p className="text-center text-sm text-muted" role="status">{message}</p>}
    </div>
  );
}
