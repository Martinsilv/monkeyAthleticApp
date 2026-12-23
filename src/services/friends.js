// Amigos. Agregás a alguien con su código y ves su perfil público (nivel, medallas, racha).
// La lista de amigos es tuya: users/{uid}/friends/{uidDelAmigo}.
import { collection, deleteDoc, doc, documentId, getDocs, limit, query, setDoc, serverTimestamp, where } from 'firebase/firestore';
import { db } from './firebase.js';
import { normalizeFriendCode } from '../lib/friendCode.js';

const MAX_FRIENDS = 50;

export async function listFriends(uid) {
  const links = await getDocs(collection(db, 'users', uid, 'friends'));
  const ids = links.docs.map((d) => d.id).slice(0, MAX_FRIENDS);
  const friends = [];
  // Firestore permite pedir hasta 10 ids por consulta.
  for (let i = 0; i < ids.length; i += 10) {
    const chunk = ids.slice(i, i + 10);
    const snap = await getDocs(query(collection(db, 'publicProfiles'), where(documentId(), 'in', chunk)));
    snap.docs.forEach((d) => friends.push({ uid: d.id, ...d.data() }));
  }
  return friends.sort((a, b) => b.xp - a.xp);
}

/** Agrega un amigo por código. Devuelve su perfil, o lanza un error con un mensaje para mostrar. */
export async function addFriendByCode(uid, rawCode) {
  const code = normalizeFriendCode(rawCode);
  if (code.length < 6) throw new Error('El código tiene 6 letras y números.');
  const snap = await getDocs(query(collection(db, 'publicProfiles'), where('friendCode', '==', code), limit(1)));
  if (snap.empty) throw new Error('No encontramos a nadie con ese código.');
  const friend = { uid: snap.docs[0].id, ...snap.docs[0].data() };
  if (friend.uid === uid) throw new Error('Ese es tu propio código.');
  await setDoc(doc(db, 'users', uid, 'friends', friend.uid), { since: serverTimestamp() });
  return friend;
}

export const removeFriend = (uid, friendUid) => deleteDoc(doc(db, 'users', uid, 'friends', friendUid));
