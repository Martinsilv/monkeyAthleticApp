// Amigos: tu código, agregar por código, ranking entre amigos y comparación de medallas.
import { useEffect, useState } from 'react';
import MedalBadge from '../components/MedalBadge.jsx';
import Plate from '../components/Plate.jsx';
import { useCelebrate } from '../components/CelebrationProvider.jsx';
import { btn, btnGhost, card, errorText, input, label } from '../components/ui.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGame } from '../hooks/useGame.js';
import { MEDAL_GROUPS, MEDALS } from '../lib/medals.js';
import { rankByKey } from '../lib/ranks.js';
import { addFriendByCode, listFriends, removeFriend } from '../services/friends.js';
import { saveFriendCount } from '../services/progress.js';

function Compare({ me, friend, onClose }) {
  const mine = new Set(me.medals);
  const theirs = new Set(friend.medals);
  const both = MEDALS.filter((m) => mine.has(m.id) && theirs.has(m.id)).length;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`Comparar con ${friend.displayName}`} className="mx-auto my-4 flex max-w-lg flex-col gap-3 border-t-[6px] border-accent bg-surface p-5" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-3xl font-extrabold uppercase">Vos vs {friend.displayName}</h2>
        <table className="w-full text-center tabular-nums">
          <thead><tr className="text-xs uppercase tracking-wider text-muted"><th /><th>Vos</th><th>{friend.displayName.split(' ')[0]}</th></tr></thead>
          <tbody>
            {[['Nivel', me.level, friend.level], ['XP', me.xp, friend.xp], ['Medallas', me.medals.length, friend.medals.length], ['Racha (sem.)', me.weekStreak, friend.weekStreak], ['Días en el gym', me.totalDays, friend.totalDays], ['Récords', me.prs, friend.prs]].map(([name, a, b]) => (
              <tr key={name} className="border-t border-line">
                <th scope="row" className="py-1.5 text-left font-semibold">{name}</th>
                <td className={a >= b ? 'font-bold text-accent' : ''}>{a}</td>
                <td className={b >= a ? 'font-bold text-accent' : ''}>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm text-muted">Las dos tienen {both} medallas en común.</p>
        {MEDAL_GROUPS.map((group) => (
          <div key={group}>
            <h3 className="mb-1 text-lg font-extrabold uppercase">{group}</h3>
            <ul className="flex flex-wrap gap-2">
              {MEDALS.filter((m) => m.group === group).map((m) => (
                <li key={m.id} className="flex w-14 flex-col items-center gap-0.5 text-center text-[10px] leading-tight" title={m.name}>
                  <MedalBadge medal={m} earned={mine.has(m.id) || theirs.has(m.id)} width={34} />
                  <span className="text-muted">{mine.has(m.id) ? 'Vos' : ''}{mine.has(m.id) && theirs.has(m.id) ? ' + ' : ''}{theirs.has(m.id) ? 'Amigo' : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <button type="button" className={btnGhost} onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
}

export default function Friends() {
  const { profile } = useAuth();
  const { game, progress } = useGame();
  const celebrate = useCelebrate();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [comparing, setComparing] = useState(null);

  const load = () => listFriends(profile.uid).then(setFriends).finally(() => setLoading(false));
  useEffect(() => { load().catch(() => setLoading(false)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const me = {
    displayName: 'Vos', level: progress.level, xp: game.xp, medals: Object.keys(game.medals),
    weekStreak: game.attendance.weekStreak, totalDays: game.attendance.totalDays, prs: game.stats.prs,
  };

  const add = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await addFriendByCode(profile.uid, code);
      setCode('');
      const list = await listFriends(profile.uid);
      setFriends(list);
      const result = await saveFriendCount({ profile, friends: list.length });
      if (result) celebrate(result);
    } catch (e) {
      setError(e.message || 'No se pudo agregar. Intentá de nuevo.');
    }
  };

  const remove = async (uid) => {
    await removeFriend(profile.uid, uid);
    setFriends((list) => list.filter((f) => f.uid !== uid));
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.friendCode); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* el código se ve en pantalla */ }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="border-b-[3px] border-ink pb-1.5 text-3xl font-extrabold uppercase">Amigos</h1>

      <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Tu código</p>
          <p className="font-display text-4xl font-extrabold tracking-[0.2em]">{profile.friendCode}</p>
        </div>
        <button type="button" className={btnGhost} onClick={copy}>{copied ? 'Copiado' : 'Copiar código'}</button>
        <p className="w-full text-sm text-muted">Pasale tu código a un amigo y que lo escriba acá. Tus amigos ven tu nivel y tus medallas, no tus datos personales.</p>
      </section>

      <form className="flex flex-col gap-2" onSubmit={add}>
        <label className={label} htmlFor="friend-code">Agregar un amigo
          <input id="friend-code" className={`${input} uppercase tracking-widest`} maxLength={8} value={code} onChange={(e) => setCode(e.target.value)} placeholder="CÓDIGO" autoCapitalize="characters" />
        </label>
        {error && <p className={errorText} role="alert">{error}</p>}
        <button className={btn} type="submit" disabled={!code.trim()}>Agregar</button>
      </form>

      <section>
        <h2 className="mb-3 text-2xl font-extrabold uppercase">Ranking entre amigos</h2>
        {loading && <p className="text-muted">Cargando…</p>}
        {!loading && !friends.length && <p className={`${card} border-dashed p-5 text-muted`}>Todavía no agregaste amigos. Competir de a dos motiva más.</p>}
        <ul className="flex flex-col gap-2">
          {friends.map((f, i) => (
            <li key={f.uid} className={`${card} flex flex-col gap-2 p-3`}>
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-display text-2xl font-extrabold text-muted">{i + 1}</span>
                <Plate rankKey={rankByKey(f.rankKey).key} size={44} showKg={false} />
                <div className="min-w-0 flex-1">
                  <b className="block truncate">{f.displayName}</b>
                  <span className="text-sm tabular-nums text-muted">Nivel {f.level} · {f.medals.length} medallas · racha {f.weekStreak}</span>
                </div>
              </div>
              <div className="flex gap-2 pl-9">
                <button type="button" className={`${btnGhost} min-h-9 px-3`} onClick={() => setComparing(f)}>Comparar</button>
                <button type="button" className="px-2 text-sm text-muted underline" onClick={() => remove(f.uid)} aria-label={`Quitar a ${f.displayName}`}>Quitar</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {comparing && <Compare me={me} friend={comparing} onClose={() => setComparing(null)} />}
    </div>
  );
}
