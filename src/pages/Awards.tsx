import { useState } from 'react';
import { useJson } from '../data/useJson';
import { asset } from '../data/useSiteData';
import type { AwardPlayer, Awards as AwardsData } from '../data/types';

function Face({ p, size }: { p: AwardPlayer; size?: number }) {
  return (
    <span className="aw-av" style={size ? { width: size, height: size } : undefined}>
      {p.photo ? <img src={asset(p.photo)} alt="" loading="lazy" /> : p.name.slice(0, 1)}
    </span>
  );
}

const podiumColour = ['#F5C518', '#cbd5e1', '#d08b4a'];

function ShoeRow({ p }: { p: AwardPlayer }) {
  return (
    <div className={`aw-row ${p.barca ? 'me' : ''}`}>
      <span className="p">{p.rank}</span>
      <Face p={p} size={34} />
      <span className="n"><b>{p.name}</b><span>{p.team} · {p.flag}</span></span>
      <span className="gl">{p.goals}</span>
      <span className="pt">{p.points}</span>
    </div>
  );
}

export function Awards() {
  const data = useJson<AwardsData>('awards.json');
  const [open, setOpen] = useState<string | null>(null);
  const [allShoe, setAllShoe] = useState(false);
  const [allBallon, setAllBallon] = useState(false);
  const [how, setHow] = useState(false);

  if (data === undefined) return <div className="soon">טוען…</div>;
  if (!data) return <div className="card soon">הפרסים האישיים יופיעו בעדכון הבא</div>;

  const shoe = data.goldenShoe;
  const podium = [shoe[1], shoe[0], shoe[2]].filter(Boolean); // second, first, third
  const max = data.ballon[0]?.score || 100;

  return (
    <>
      <section className="card">
        <div className="b-label"><i />👟 המרוץ לנעל הזהב</div>
        <div className="aw-pod">
          {podium.map((p) => (
            <div key={p.id} className={`aw-pd ${p.rank === 1 ? 'first' : ''}`} style={{ ['--c' as string]: podiumColour[p.rank - 1] }}>
              <Face p={p} size={p.rank === 1 ? 74 : 58} />
              <b>{p.name}</b>
              <span>{p.team}</span>
              <div className="st" style={{ height: [96, 70, 54][p.rank - 1] }}>
                <em>{p.points}</em>
                <small>{p.goals} שערים</small>
              </div>
            </div>
          ))}
        </div>
        <div className="aw-th"><span>#</span><span /><span>שחקן</span><span>שערים</span><span>נק׳</span></div>
        {shoe.slice(3, allShoe ? 10 : 7).map((p) => <ShoeRow key={p.id} p={p} />)}
        {data.goldenShoeBarca && (
          <>
            <div className="aw-gap">· · ·</div>
            <ShoeRow p={data.goldenShoeBarca} />
          </>
        )}
        {shoe.length > 7 && <button className="tt-more" onClick={() => setAllShoe(!allShoe)}>{allShoe ? 'פחות ⌃' : 'עד מקום 10 ›'}</button>}
        <div className="aw-note">שער בחמש הליגות הגדולות = 2 נקודות · שערי ליגה בלבד, בלי גביעים ואירופה</div>
        <div className="aw-hist"><span>🏆 מסי ×6</span><span>רונאלדו 1997</span><span>סוארס 2016</span></div>
      </section>

      <section className="card">
        <div className="b-label"><i />⚽ מדד כדור הזהב<span className="aw-badge">מדד של האתר · לא רשמי</span></div>
        {data.ballon.slice(0, allBallon ? 15 : 5).map((p) => (
          <div key={p.id}>
            <button className={`aw-ix ${p.barca ? 'me' : ''} ${open === p.id ? 'open' : ''}`} onClick={() => setOpen(open === p.id ? null : p.id)}>
              <span className="p">{p.rank}</span>
              <Face p={p} size={40} />
              <div className="m">
                <b>{p.name}</b>
                <div className="t">{p.team} · {p.flag}{p.teamPos ? ` ${p.teamPos}` : ''}</div>
                <div className="bar" style={{ width: `${((p.score ?? 0) / max) * 100}%` }} />
              </div>
              <span className="s">{p.score}</span>
            </button>
            {open === p.id && (
              <div className="aw-br">
                <span>⚽ {p.goals} שערים</span>
                <span>👟 {p.assists} בישולים</span>
                {p.rating > 0 && <span>★ {p.rating.toFixed(1)} ציון</span>}
                {p.teamPos > 0 && <span>🏆 מקום {p.teamPos} בליגה</span>}
                {(p.uclGoals > 0 || p.uclAssists > 0) && <span>⭐ אלופות: {p.uclGoals} ש׳ · {p.uclAssists} ב׳</span>}
              </div>
            )}
          </div>
        ))}
        <button className="tt-more" onClick={() => setAllBallon(!allBallon)}>{allBallon ? 'פחות ⌃' : `עד מקום ${data.ballon.length} ›`}</button>
        <button className="tt-more" onClick={() => setHow(!how)}>{how ? 'סגירה ⌃' : 'איך מחושב? ›'}</button>
        {how && (
          <div className="aw-how">
            הציון מחושב מהנתונים של 365 בחמש הליגות הגדולות: שער = 4, בישול = 3, שער בליגת האלופות = 3, בישול בה = 2, תוספת לציון ממוצע מעל 6.5,
            ותוספת למקום הקבוצה בטבלה (ראשונה 12, שנייה 8, שלישית 6, רביעית 4). המוביל מקבל 100, וכל השאר ביחס אליו.
            זה לא הדירוג של France Football – רק תמונת מצב מהנתונים.
          </div>
        )}
      </section>
      <div className="small" style={{ textAlign: 'center' }}>מתעדכן כל רבע שעה · {data.leagues.join(' · ')}</div>
    </>
  );
}
