import { useState } from 'react';
import { useJson } from '../data/useJson';
import { asset } from '../data/useSiteData';
import type { AwardPlayer, Awards as AwardsData } from '../data/types';
import {
  ballonWinners, ballonPending, ballonNote, ballonRecords,
  shoeWinners, shoePending, shoeNote, shoeRecords, byClub, type PastWinner,
} from '../data/awardsHistory';

function Past({ kind }: { kind: 'ballon' | 'shoe' }) {
  const [onlyBarca, setOnlyBarca] = useState(false);
  const [all, setAll] = useState(false);
  const shoe = kind === 'shoe';
  const list = shoe ? shoeWinners : ballonWinners;
  const pending = shoe ? shoePending : ballonPending;
  const records = shoe ? shoeRecords : ballonRecords;
  const clubs = shoe ? [] : byClub(list);
  const rows = onlyBarca ? list.filter((w) => w.barca) : list;
  const shown = all || onlyBarca ? rows : rows.slice(0, 9);
  const row = (w: PastWinner) => (
    <div key={w.y} className={`aw-pw ${w.barca ? 'me' : ''} ${shoe ? 'wg' : ''}`}>
      <bdi dir="ltr" className="y">{w.y}</bdi>
      <span className="aw-av">{w.name.split(' / ')[0].split(' ').slice(-1)[0].slice(0, 1)}</span>
      <span className="n"><b>{w.name}</b><span>{w.club}</span></span>
      {shoe && <span className="gl">{w.goals}</span>}
    </div>
  );
  return (
    <>
      <div className="aw-sub">השיאנים</div>
      <div className="aw-rec">
        {records.map((r) => (
          <div key={r.name}>
            <span className="aw-av">{r.name.split(' ').slice(-1)[0].slice(0, 1)}<em>×{r.n}</em></span>
            {r.name.split(' ').slice(-1)[0]}
          </div>
        ))}
      </div>
      {clubs.length > 0 && (
        <>
          <div className="aw-sub">לפי מועדון</div>
          {clubs.map(([c, n]) => (
            <div key={c} className={`aw-cl ${c === 'ברצלונה' ? 'me' : ''}`}>
              <span>{c}</span>
              <i style={{ width: `${(n / clubs[0][1]) * 100}%` }} />
              <b>{n}</b>
            </div>
          ))}
        </>
      )}
      <div className="aw-fl">
        <button className={!onlyBarca ? 'on' : ''} onClick={() => setOnlyBarca(false)}>כל הזוכים</button>
        <button className={onlyBarca ? 'on' : ''} onClick={() => setOnlyBarca(true)}>
          רק ברצלונה ({list.filter((w) => w.barca).length})
        </button>
      </div>
      {shoe && <div className="aw-pw wg aw-pwh"><span>עונה</span><span /><span>שחקן</span><span>שערים</span></div>}
      {!onlyBarca && (
        <div className={`aw-pw q ${shoe ? 'wg' : ''}`}>
          <bdi dir="ltr" className="y">{pending.y}</bdi>
          <span className="aw-av">?</span>
          <span className="n"><b>{pending.note}</b></span>
          {shoe && <span className="gl" />}
        </div>
      )}
      {shown.map(row)}
      {!onlyBarca && (
        <button className="tt-more" onClick={() => setAll(!all)}>
          {all ? 'פחות ⌃' : shoe ? 'כל העונות מאז 1967/68 ›' : 'כל השנים מאז 1956 ›'}
        </button>
      )}
      <div className="aw-note">{shoe ? shoeNote : ballonNote}</div>
    </>
  );
}

function Tabs({ tab, set, first }: { tab: number; set: (n: number) => void; first: string }) {
  return (
    <div className="tabs aw-tabs">
      <button className={tab === 0 ? 'active' : ''} onClick={() => set(0)}>{first}</button>
      <button className={tab === 1 ? 'active' : ''} onClick={() => set(1)}>זוכי עבר</button>
    </div>
  );
}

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
  const [shoeTab, setShoeTab] = useState(0);
  const [ballonTab, setBallonTab] = useState(0);

  const wait = data === undefined ? 'טוען…' : !data ? 'נתוני העונה יופיעו בעדכון הבא' : '';
  const shoe = data?.goldenShoe ?? [];
  const podium = [shoe[1], shoe[0], shoe[2]].filter(Boolean); // second, first, third
  const max = data?.ballon[0]?.score || 100;

  return (
    <>
      <section className="card">
        <div className="b-label"><i />👟 נעל הזהב</div>
        <Tabs tab={shoeTab} set={setShoeTab} first="המרוץ העונה" />
        {shoeTab === 1 ? <Past kind="shoe" /> : wait || !data ? <div className="soon">{wait}</div> : (<>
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
        </>)}
      </section>

      <section className="card">
        <div className="b-label"><i />⚽ כדור הזהב{ballonTab === 0 && <span className="aw-badge">מדד של האתר · לא רשמי</span>}</div>
        <Tabs tab={ballonTab} set={setBallonTab} first="מדד העונה" />
        {ballonTab === 1 ? <Past kind="ballon" /> : wait || !data ? <div className="soon">{wait}</div> : (<>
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
        </>)}
      </section>
      {data && <div className="small" style={{ textAlign: 'center' }}>מתעדכן כל רבע שעה · {data.leagues.join(' · ')}</div>}
    </>
  );
}
