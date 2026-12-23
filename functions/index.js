// Funciones del servidor (Firebase Cloud Functions). Requieren el plan Blaze de Firebase.
//
//  1) syncGymData   -> la app la llama al abrir: devuelve la cuota y las asistencias del alumno.
//  2) sendReminders -> todos los días a las 10:00 manda mails motivadores (o aviso de cuota).
//
// Los mails se mandan escribiendo documentos en la colección "mail", que lee la extensión
// "Trigger Email from Firestore" de Firebase (ver README).
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');
const { diffDays, phraseOfTheDay, todayInArgentina } = require('./dates');
const { readGymData } = require('./gymSystem');

initializeApp();
const db = getFirestore();

const APP_NAME = 'Monkey Athletic Workout App';
const APP_URL = process.env.APP_URL || ''; // opcional: link de la app para los mails
const DEFAULT_REMINDER_AFTER_DAYS = 2;

/** 1) Cuota y asistencias del alumno que llama. */
exports.syncGymData = onCall({ region: 'us-central1' }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Tenés que iniciar sesión.');
  const uid = request.auth.uid;

  const userSnap = await db.doc(`users/${uid}`).get();
  const dni = userSnap.exists ? userSnap.data().dni : '';
  if (!dni) return { member: null, attendanceDays: [] };

  const { member, attendanceDays } = await readGymData(db, dni);
  await db.doc(`users/${uid}`).update({
    membership: member ? { dueDay: member.dueDay, name: member.name, checkedAt: FieldValue.serverTimestamp() } : null,
  });
  return { member, attendanceDays };
});

/** Arma el mail (texto y HTML simple). */
function buildMail({ to, name, subject, lines }) {
  const text = [`Hola ${name}!`, '', ...lines, '', APP_URL, `— ${APP_NAME}`].filter((l, i, all) => l !== undefined && !(l === '' && all[i - 1] === '')).join('\n');
  const html = `<p>Hola ${name}!</p>${lines.map((l) => `<p>${l}</p>`).join('')}${APP_URL ? `<p><a href="${APP_URL}">Abrir la app</a></p>` : ''}<p>— ${APP_NAME}</p>`;
  return { to: [to], message: { subject, text, html } };
}

/** 2) Mails diarios. */
exports.sendReminders = onSchedule(
  { schedule: 'every day 10:00', timeZone: 'America/Argentina/Buenos_Aires', timeoutSeconds: 540, memory: '512MiB' },
  async () => {
    const today = todayInArgentina();
    const programSnap = await db.doc('config/program').get();
    const program = programSnap.exists ? programSnap.data() : {};
    if (program.reminderEmails === false) return;
    const afterDays = program.reminderAfterDays || DEFAULT_REMINDER_AFTER_DAYS;

    const students = await db.collection('users').where('role', '==', 'student').get();
    let sent = 0;

    for (const doc of students.docs) {
      const user = doc.data();
      if (!user.email || !user.dni || user.emailReminders === false || user.lastReminderDay === today) continue;

      try {
        const { member, attendanceDays } = await readGymData(db, user.dni);
        const name = (user.displayName || 'campeón').split(' ')[0];
        const daysLeft = member?.dueDay ? diffDays(member.dueDay, today) : null;
        if (daysLeft !== null && daysLeft < 0) continue; // cuota vencida: la app ya se lo avisa

        let mail = null;
        if (daysLeft === 0 || daysLeft === 1) {
          mail = buildMail({
            to: user.email, name,
            subject: daysLeft === 0 ? 'Tu cuota vence hoy' : 'Mañana vence tu cuota',
            lines: [daysLeft === 0 ? 'Tu cuota vence hoy.' : 'Mañana vence tu cuota.', 'Pasá por recepción para renovarla y no perder tu racha.'],
          });
        } else {
          const lastDay = attendanceDays[attendanceDays.length - 1];
          const away = lastDay ? diffDays(today, lastDay) : null;
          if (away === null || away >= afterDays) {
            mail = buildMail({
              to: user.email, name,
              subject: 'Hoy toca gym',
              lines: [phraseOfTheDay(program.phrases, today) || 'Hoy toca gym. ¡No faltes!', 'Tus medallas y tu racha te esperan.'],
            });
          }
        }
        if (!mail) continue;
        await db.collection('mail').add(mail);
        await doc.ref.update({ lastReminderDay: today });
        sent += 1;
      } catch (error) {
        console.error(`No se pudo procesar a ${doc.id}:`, error);
      }
    }
    console.log(`Mails de recordatorio en cola: ${sent}`);
  },
);
