import { APP_NAME, APP_SHORT_NAME, LOGO_SRC } from '../config/app.js';

/** Logo + nombre de la app. `compact` muestra el nombre corto (para el encabezado en el celular). */
export default function Logo({ size = 36, compact = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={LOGO_SRC} alt="" width={size} height={size} className="rounded-lg object-contain" style={{ width: size, height: size }} />
      <span className="font-display text-xl font-extrabold uppercase leading-none tracking-wide">
        {compact ? APP_SHORT_NAME : APP_NAME}
      </span>
    </span>
  );
}
