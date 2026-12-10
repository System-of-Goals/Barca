import { Fragment, useEffect, useState } from 'react';
import { Awards } from './Awards';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import type { CompetitionTables, Ranking, SiteData } from '../data/types';
import { asset } from '../data/useSiteData';
import { formatDate, outcome } from '../lib/format';

function useTables() {
  const [tables, setTables] = useState<CompetitionTables[] | null>();
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/tables.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setTables)
      .catch(() => setTables(null));
  }, []);
  return tables;
}

const ringLetter = { win: 'נ', draw: 'ת', loss: 'ה' } as const;

type Zone = { from: number; to: number; cls: string; label: string };
// What each place is worth. Spanish rules: 4 to the Champions League, 5-6 Europa League, 7 Conference League, last 3 go down.
function zonesFor(competition: string, size: number): Zone[] {
  if (competition.includes('לה ליגה')) return [
    { from: 1, to: 4, cls: 'z-ucl', label: 'ליגת האלופות' },
    { from: 5, to: 6, cls: 'z-uel', label: 'הליגה האירופית' },
    { from: 7, to: 7, cls: 'z-uecl', label: 'הקונפרנס ליג' },
    { from: size - 2, to: size, cls: 'z-down', label: 'ירידה' },
  ];
  if (competition.includes('האלופות')) return [
    { from: 1, to: 8, cls: 'z-ucl', label: 'שמינית הגמר' },
    { from: 9, to: 24, cls: 'z-uel', label: 'פלייאוף' },
    { from: 25, to: size, cls: 'z-down', label: 'הדחה' },
  ];
  return [];
}

const rec = (x: { won: number; drawn: number; lost: number }) => `${x.won}-${x.drawn}-${x.lost}`;

// Where the Champions League league phase splits (after 8 and after 24).
const separatorsFor = (competition: string): Record<number, string> =>
  competition.includes('האלופות') ? { 8: '↑ שמינית הגמר', 24: '↑ פלייאוף · ↓ הדחה' } : {};

function OurStatus({ t }: { t: CompetitionTables }) {
  const us = t.rows.find((r) => r.barca);
  if (!us) return null;
  const i = t.rows.indexOf(us);
  const other = i === 0 ? t.rows[1] : t.rows[i - 1];
  const gap = other ? us.points - other.points : 0;
  const isLeague = t.competition.includes('לה ליגה');
  const total = isLeague ? (t.rows.length - 1) * 2 : 8; // league phase of the Champions League: 8 games
  const left = Math.max(0, total - us.played);
  return (
    <section className="card">
      <div className="b-label"><i />המצב שלנו · {t.competition}</div>
      <div className="us-tiles">
        <div><b className="gold">{us.position}</b><span>מקום</span></div>
        <div><b>{us.points}</b><span>נקודות</span></div>
        <div><b className={gap > 0 ? 'win-text' : gap < 0 ? 'loss-text' : ''} dir="ltr">{gap > 0 ? `+${gap}` : gap}</b><span>{i === 0 ? 'על השנייה' : `מול מקום ${other?.position}`}</span></div>
        <div><b>{left}</b><span>משחקים נותרו</span></div>
      </div>
    </section>
  );
}

function Standings({ t }: { t: CompetitionTables }) {
  const [open, setOpen] = useState<number>();
  const zones = zonesFor(t.competition, t.rows.length);
  const zoneOf = (pos: number) => zones.find((z) => pos >= z.from && pos <= z.to)?.cls ?? '';
  const seps = separatorsFor(t.competition);
  // Open the table on Barcelona's row when it isn't near the top.
  useEffect(() => {
    const us = t.rows.find((r) => r.barca);
    if (us && us.position > 4) document.getElementById('t-barca')?.scrollIntoView({ block: 'center' });
  }, [t]);
  return (
    <>
    <div className="card table-card">
      <div className="t2-row t2-head">
        <span>#</span><span>קבוצה</span><span className="c">כושר</span><span className="c">מש׳</span><span className="c">הפרש</span><span className="c">נק׳</span>
      </div>
      {t.rows.map((r) => {
        const isOpen = open === r.position;
        const diff = r.goalsFor - r.goalsAgainst;
        return (
          <Fragment key={r.position}>
            <button
              id={r.barca ? 't-barca' : undefined}
              className={`t2-row ${zoneOf(r.position)}${r.barca ? ' barca' : ''}${isOpen ? ' open' : ''}`}
              onClick={() => setOpen(isOpen ? undefined : r.position)}
            >
              <span className="t2-pos">{r.position}</span>
              <span className="t2-team">
                {r.crest ? <img src={asset(r.crest)} alt="" /> : <span className="crest-ph" />}
                <span className="t2-name">
                  <b>{r.barca ? 'ברצלונה' : r.team}</b>
                  <span dir="ltr">{r.won}-{r.drawn}-{r.lost}</span>
                </span>
              </span>
              <span className="t2-form" dir="ltr">
                {r.form.slice(-5).map((f, i) => <i key={i} className={f} />)}
              </span>
              <span className="c">{r.played}</span>
              <span className="c" dir="ltr">{diff > 0 ? '+' : ''}{diff}</span>
              <span className="c t2-pts">{r.points}</span>
            </button>
            {isOpen && (
              <div className="t2-more">
                <b>{r.team}</b> · שערים <bdi dir="ltr">{r.goalsFor}:{r.goalsAgainst}</bdi>
                {r.home && <> · בית <bdi dir="ltr">{rec(r.home)}</bdi></>}
                {r.away && <> · חוץ <bdi dir="ltr">{rec(r.away)}</bdi></>}
              </div>
            )}
            {seps[r.position] && r.position < t.rows.length && <div className="t2-sep">{seps[r.position]}</div>}
          </Fragment>
        );
      })}
    </div>
    {zones.length > 0 && (
      <div className="zone-legend">
        {zones.map((z) => <span key={z.cls}><i className={z.cls} />{z.label}</span>)}
      </div>
    )}
    </>
  );
}

const KING_ORDER: [string, string][] = [['שערים', 'מלך השערים'], ['בישולים', 'מלך הבישולים'], ['רשת נקייה', 'רשת נקייה'], ['365 מצטיינים', 'מצטיין 365']];

function Kings({ t, onAll }: { t: CompetitionTables; onAll: () => void }) {
  const kings = KING_ORDER.map(([name, title]) => ({ title, top: t.allRankings.find((r) => r.name === name)?.rows[0] })).filter((k) => k.top);
  if (!kings.length) return null;
  return (
    <section className="card">
      <div className="b-label"><i />מלכי העונה · {t.competition}</div>
      <div className="kings">
        {kings.map(({ title, top }) => {
          const photo = asset(top!.photo);
          const body = (
            <>
              <span className="king-av">{photo ? <img src={photo} alt="" /> : <User size={20} />}</span>
              <div className="king-text">
                <span className="small">{title}</span>
                <b>{top!.value}</b>
                <em>{top!.name}{!top!.barca && top!.team ? ` · ${top!.team}` : ''}</em>
              </div>
            </>
          );
          return top!.barca ? (
            <Link key={title} to={`/players/${top!.playerId}`} className="king barca">{body}</Link>
          ) : (
            <div key={title} className="king">{body}</div>
          );
        })}
      </div>
      <button className="more show-all" onClick={onAll}>כל הדירוגים ›</button>
    </section>
  );
}

function RankingList({ ranking, title }: { ranking?: Ranking; title: string }) {
  if (!ranking) return null;
  return (
    <section className="card">
      <h2 className="card-title">{title}</h2>
      {ranking.rows.map((r, i) => {
        const photo = asset(r.photo);
        const row = (
          <>
            <span className="t-pos">{i + 1}</span>
            <span className="rank-photo">{photo ? <img src={photo} alt="" /> : <User size={18} />}</span>
            <span className="rank-name">
              <b>{r.name}</b>
              {r.team && !r.barca && <span className="small"> · {r.team}</span>}
            </span>
            <span className="rank-value">{r.value}</span>
          </>
        );
        return r.barca ? (
          <Link key={r.playerId} to={`/players/${r.playerId}`} className="rank-row barca">{row}</Link>
        ) : (
          <div key={r.playerId} className="rank-row">{row}</div>
        );
      })}
    </section>
  );
}

export function Tables({ data }: { data: SiteData }) {
  const tables = useTables();
  const [comp, setComp] = useState(0);
  const [view, setView] = useState<'table' | 'rankings'>('table');
  const [rank, setRank] = useState(0);
  const [allRanks, setAllRanks] = useState(false);

  if (tables === undefined) return <main className="page"><h1 className="page-title">טבלאות</h1><div className="soon">טוען…</div></main>;
  if (!tables?.length) return <main className="page"><h1 className="page-title">טבלאות</h1><div className="card soon">הטבלאות יופיעו בעדכון הבא</div></main>;

  // A competition with no table and no games this season (e.g. a cup we are not in yet) is hidden.
  const shown = tables.filter((x) => x.rows.length > 0 || data.matches.some((m) => m.competition === x.competition));
  const t = shown[Math.min(Math.max(comp, 0), shown.length - 1)] ?? tables[0];
  // Same order as the robot (spec order first), across both lists.
  const order = ['שערים', 'בישולים', 'כרטיסים צהובים', 'כרטיסים אדומים', 'רשת נקייה', '365 מצטיינים'];
  const rankOf = (n: string) => (order.includes(n) ? order.indexOf(n) : order.length);
  const names = [...new Set([...t.barcaRankings, ...t.allRankings].map((r) => r.name))].sort((a, b) => rankOf(a) - rankOf(b));
  const rankName = names[Math.min(rank, names.length - 1)];
  // A cup has no table: show Barcelona's path through it instead.
  const path = data.matches.filter((m) => m.competition === t.competition).sort((a, b) => a.kickoff.localeCompare(b.kickoff));

  return (
    <main className="page">
      <h1 className="page-title">טבלאות</h1>
      <div className="chips">
        {shown.map((x, i) => (
          <button key={x.competition} className={i === comp ? 'chip active' : 'chip'} onClick={() => { setComp(i); setRank(0); setAllRanks(false); }}>{x.competition}</button>
        ))}
        <button className={comp === -1 ? 'chip active' : 'chip'} onClick={() => setComp(-1)}>⭐ פרסים אישיים</button>
      </div>
      {comp === -1 && <Awards />}
      {comp !== -1 && (<>
      <div className="tabs">
        <button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')}>{t.rows.length ? 'טבלה' : 'הדרך שלנו'}</button>
        <button className={view === 'rankings' ? 'active' : ''} onClick={() => setView('rankings')}>דירוגים</button>
      </div>

      {view === 'table' && (t.rows.length ? (
        <>
          <OurStatus t={t} />
          <Standings key={t.competition} t={t} />
          <div className="small" style={{ textAlign: 'center' }}>לחיצה על קבוצה מציגה עוד פרטים</div>
        </>
      ) : (
        <section className="card" style={{ padding: '4px 14px' }}>
          {path.length === 0 && <div className="soon">עוד אין משחקים בטורניר הזה</div>}
          {path.map((m) => {
            const o = outcome(m);
            return (
              <Link key={m.id} to={`/matches/${m.id}`} className="match-row">
                {o ? <span className={`ring ${o}`}>{ringLetter[o]}</span> : <span className="match-time">{formatDate(m.kickoff)}</span>}
                <div className="match-main">
                  <div className="match-teams">{m.round || m.competition}</div>
                  <div className="small">{m.opponent.name} · {formatDate(m.kickoff)}</div>
                </div>
                {m.barcaGoals !== undefined && (
                  <span className="score match-score"><span>{m.barcaGoals}</span><span className="score-dash">–</span><span>{m.opponentGoals}</span></span>
                )}
              </Link>
            );
          })}
        </section>
      ))}

      {view === 'rankings' && !allRanks && <Kings t={t} onAll={() => setAllRanks(true)} />}

      {view === 'rankings' && (allRanks || !t.allRankings.length) && (
        <>
          <div className="chips">
            {names.map((n, i) => (
              <button key={n} className={n === rankName ? 'chip active' : 'chip'} onClick={() => setRank(i)}>{n}</button>
            ))}
          </div>
          {names.length === 0 && <div className="card soon">אין דירוגים לטורניר הזה</div>}
          <RankingList ranking={t.barcaRankings.find((r) => r.name === rankName)} title={`${rankName} · ברצלונה`} />
          <RankingList ranking={t.allRankings.find((r) => r.name === rankName)} title={`${rankName} · כל ${t.competition}`} />
        </>
      )}
      </>)}
    </main>
  );
}
