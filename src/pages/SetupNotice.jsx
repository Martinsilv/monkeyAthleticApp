// Se muestra solo si todavía no se completó el archivo .env con los datos de Firebase.
export default function SetupNotice() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <h1 className="text-4xl font-extrabold uppercase">Falta conectar Firebase</h1>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Copiá el archivo <code>.env.example</code> y llamalo <code>.env</code>.</li>
        <li>Completalo con los datos de tu app web (Firebase Console, Configuración del proyecto).</li>
        <li>Reiniciá <code>npm run dev</code>.</li>
      </ol>
      <p className="text-muted">Los pasos completos están en el README.</p>
    </main>
  );
}
