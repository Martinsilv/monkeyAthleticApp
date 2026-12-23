# Monkey Athletic Workout App

App para alumnos del gym: registran sus pesos y repeticiones, ganan XP, suben de nivel y de rango (discos de colores), desbloquean medallas, hacen retos semanales y se comparan con amigos. El profe maneja todo desde un panel.

Hecha con **React + Vite + Tailwind CSS + Firebase** (Auth, Firestore y Cloud Functions).

---

## 1. Puesta en marcha

```bash
npm install
cp .env.example .env      # y completá los datos de Firebase
npm run dev               # http://localhost:5173
npm test                  # tests de la lógica y de las pantallas
npm run build             # versión para publicar (carpeta dist)
```

### Datos de Firebase
1. En Firebase Console, entrá al **mismo proyecto de tu sistema de gestión del gym** (así las asistencias y las cuotas quedan conectadas).
2. Configuración del proyecto → Tus apps → agregá una **app web** y copiá los valores al archivo `.env`.
3. **Authentication** → Método de acceso → activá **Correo/contraseña** y **Google**.
4. **Authentication** → Configuración → Dominios autorizados: agregá el dominio donde publiques la app.

### Reglas de seguridad
Abrí `firestore.rules`. **No reemplaces tus reglas actuales**: copiá los bloques `match` dentro de las que ya tenés, desde Firebase Console → Firestore → Reglas. Antes, revisá en Firestore → Datos que no existan ya colecciones llamadas `users`, `publicProfiles`, `exercises`, `challenges`, `config` o `mail`: si alguna existe, hay que renombrar la de esta app.

### Tu logo
Reemplazá `public/logo.svg` por tu logo (si es PNG, ponelo en `public/` y cambiá `LOGO_SRC` en `src/config/app.js`). También se usa en las imágenes para compartir en redes.

### Tu primer usuario profe
1. Registrate en la app con tu mail.
2. En Firebase Console → Firestore → `users` → tu documento → cambiá el campo `role` de `student` a `admin`.
3. Volvé a abrir la app: aparece el botón **Panel**. Desde ahí podés dar permiso de profe a otras personas.

### Conectar con tu sistema (cuotas y check-in)
1. Abrí `functions/gymSystem.js` y poné los **nombres reales** de tus colecciones y campos (`socios`, `asistencias`, `dni`, `vencimiento`, `fecha`).
2. Plan **Blaze** de Firebase (pago por uso, para un gym chico queda dentro de la cuota gratis). Después:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use <tu-proyecto>
   cd functions && npm install && cd ..
   firebase deploy --only functions
   ```
3. Si la cuota está vencida, el alumno ve una pantalla de aviso y no puede usar la app (los profes sí). Si el DNI no aparece en el gym, la app se usa igual y en **Mi perfil** dice "Sin vincular".

### Mails motivadores
Instalá la extensión **Trigger Email from Firestore** (Firebase Console → Extensions) con la colección `mail` y tu servidor SMTP. Todos los días a las 10:00 la función `sendReminders` pone en esa colección los mails para quienes llevan varios días sin venir, o cuya cuota vence hoy o mañana. Desde el panel (**Programa**) elegís cuántos días sin venir y las frases.

### Apple
El botón de Apple ya está programado. Para activarlo necesitás una cuenta de Apple Developer (USD 99 al año), activar **Apple** en Firebase Authentication y poner `VITE_ENABLE_APPLE=true` en `.env`.

### Publicar
1. En Firebase Console → **Hosting** → *Agregar otro sitio* (por ejemplo `monkey-athletic`). **Así no pisás la web de tu sistema del gym.**
2. Poné el id de ese sitio en `firebase.json` (`"site"`).
3. Publicá:
```bash
npm run build
firebase deploy --only hosting
```
Las reglas de Firestore **se pegan a mano** en la consola (ver arriba): `firebase.json` no las publica a propósito, para no reemplazar las reglas de tu sistema.

---

## 2. Cómo está ordenado el código

```
src/
  config/app.js        Nombre, logo, redes sociales y frases por defecto
  lib/                 REGLAS DEL JUEGO (funciones simples, sin Firebase, con tests)
    ranks.js             Discos y niveles
    medals.js            Catálogo de medallas
    gamification.js      XP, récords y cómo se ganan las medallas
    strength.js          Metas de fuerza según peso y altura
    streak.js            Asistencia y racha semanal
    challenges.js        Retos semanales
  services/            ÚNICOS archivos que hablan con Firebase
  hooks/               Datos listos para usar en las pantallas
  components/          Piezas reutilizables (disco, medalla, festejos, menú)
  pages/               Una pantalla por archivo
  pages/admin/         Panel del profe
  data/baseExercises.js  Biblioteca inicial de 57 ejercicios
functions/             Servidor: cuota y asistencias, mails diarios
```

### Dónde toco para…
| Quiero… | Archivo |
|---|---|
| Cambiar cuánta XP da cada cosa | `XP` en `src/lib/gamification.js` |
| Agregar o cambiar una medalla | `MEDALS` en `src/lib/medals.js` (una línea por medalla) |
| Cambiar qué tan rápido se sube de nivel | `xpForLevel` en `src/lib/ranks.js` |
| Cambiar los niveles de cada disco | `from` en `RANKS`, `src/lib/ranks.js` |
| Cambiar colores y tipografías | `src/index.css` |
| Cambiar el nombre, logo o redes | `src/config/app.js` |
| Agregar un ejercicio o su GIF | Panel → Ejercicios |
| Crear un reto semanal | Panel → Retos |
| Cambiar días por semana de la racha o las frases | Panel → Programa |

### Cómo funciona el juego
- **XP:** 5 por serie, +20 la primera vez que hacés un ejercicio, +25 por récord de peso, +15 por récord de repeticiones, +30 por medalla y +10 por cada día nuevo en el gym.
- **Medallas de fuerza** (sentadilla, banca, peso muerto): se calculan con tu peso corporal, limitado a la franja de IMC saludable para tu altura (`src/lib/strength.js`).
- **Racha:** semanas seguidas con al menos N días en el gym (por defecto 3). La semana en curso no corta la racha hasta que termina.
- **Rendimiento:** la app guarda marcas por ejercicio y un perfil resumido, así que mostrar el inicio cuesta pocas lecturas. Firestore guarda datos en el dispositivo para abrir rápido y funcionar con mala señal. Las pantallas del profe se descargan solo cuando se usan.

---

## 3. Cosas a tener en cuenta

- **Los puntos los calcula la app en el celular del alumno.** Alcanza para un gym y para motivar, pero un alumno con conocimientos técnicos podría modificar sus propios datos. Si más adelante importa (premios, rankings públicos), conviene mover `src/lib/gamification.js` a una Cloud Function.
- **Vinculación por DNI:** quien escribe un DNI queda vinculado a esa cuota, igual que en el check-in. En **Panel → Alumnos** ves el nombre del gym al lado de cada alumno para detectar errores y podés **desvincular el DNI**.
- **Imágenes de ejercicios:** vienen de la biblioteca abierta [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (dominio público) y se descargan de GitHub. Para tener control total, subí tus propios GIFs o videos y pegá el link en **Panel → Ejercicios**. Los nombres están en español y los consejos están escritos para esta app.
- **Compartir en Instagram:** Instagram no deja publicar directo desde una web. El botón **Compartir** abre el menú del celular con la imagen lista (ahí aparece Instagram, WhatsApp, etc.). El botón **Instagram** descarga la imagen y abre Instagram para subirla como historia.
- **Amigos:** se agrega por código; el amigo ve tu nivel, medallas y racha, nunca tu peso, DNI ni mail. La lista es de una sola vía: si vos lo agregás, él no te ve a vos hasta que te agregue.
- **Notificaciones:** son por mail. Si más adelante querés avisos en el celular, se pueden sumar con Firebase Cloud Messaging.
# monkeyAthleticApp
