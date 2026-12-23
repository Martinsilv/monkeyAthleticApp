// ADAPTADOR con el sistema de gestión del gym (cuotas y check-in por DNI).
//
// ⚠️ Ajustá estos nombres a las colecciones y campos REALES de tu Firestore.
//    Es el único archivo que "conoce" cómo se llama todo en tu sistema actual.
const { normalizeDay } = require('./dates');

const GYM_SYSTEM = {
  members: {
    collection: 'socios',
    dni: 'dni',
    name: 'nombre',
    /** Fecha de vencimiento de la cuota (Timestamp, 'YYYY-MM-DD' o 'DD/MM/YYYY'). */
    dueDate: 'vencimiento',
  },
  attendance: {
    collection: 'asistencias',
    dni: 'dni',
    /** Día del check-in (Timestamp, 'YYYY-MM-DD' o 'DD/MM/YYYY'). */
    date: 'fecha',
  },
};

const MAX_ATTENDANCE_DOCS = 600;

/** El DNI puede estar guardado como texto o como número: se buscan las dos formas. */
const dniVariants = (dni) => {
  const text = String(dni).replace(/\D/g, '');
  return Number.isNaN(Number(text)) ? [text] : [text, Number(text)];
};

/**
 * Busca la cuota y las asistencias de un DNI.
 * @returns {Promise<{ member: null | {name: string, dueDay: string|null}, attendanceDays: string[] }>}
 */
async function readGymData(db, dni) {
  const variants = dniVariants(dni);
  const { members, attendance } = GYM_SYSTEM;

  const [memberSnap, attendanceSnap] = await Promise.all([
    db.collection(members.collection).where(members.dni, 'in', variants).limit(1).get(),
    db.collection(attendance.collection).where(attendance.dni, 'in', variants).limit(MAX_ATTENDANCE_DOCS).get(),
  ]);

  let member = null;
  if (!memberSnap.empty) {
    const data = memberSnap.docs[0].data();
    member = { name: String(data[members.name] || ''), dueDay: normalizeDay(data[members.dueDate]) };
  }
  const attendanceDays = [...new Set(attendanceSnap.docs.map((d) => normalizeDay(d.data()[attendance.date])).filter(Boolean))].sort();
  return { member, attendanceDays };
}

module.exports = { GYM_SYSTEM, readGymData };
