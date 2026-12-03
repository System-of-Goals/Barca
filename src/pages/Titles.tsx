import { useState } from 'react';
import { useJson } from '../data/useJson';
import { asset } from '../data/useSiteData';
import { leagueTitleYears } from '../data/eras';
import {
  ballonDor,
  doubles,
  gamperNote,
  perfectYears,
  records,
  regional,
  topCoaches,
  topPlayers,
  trophies,
  trophiesAsOf,
  trophyTotals,
  vsMadrid,
  vsMadridAsOf,
  type Decorated,
  type Final,
  type Trophy,
} from '../data/trophies';

type Photos = Record<string, { photo: string; credit: string }>;
const crest = () => `${import.meta.env.BASE_URL}icons/crest.svg`;

function Face({ name, p, photos, size }: { name: string; p?: number; photos?: Photos | null; size?: number }) {
  const ph = p !== undefined ? photos?.[p] : undefined;
  return (
    <span className="tt-av" style={size ? { width: size, height: size } : undefined}>
      {ph ? <img src={asset(ph.photo)} alt="" loading="lazy" /> : name.slice(0, 1)}
    </span>
  );
}

function FinalRow({ f }: { f: Final }) {
  const [open, setOpen] = useState(false);
  const more = !!(f.info || f.text);
  const score = f.barca !== undefined && f.oppGoals !== undefined;
  return (
    <div className={`tt-fl ${f.won ? '' : 'lost'} ${open ? 'open' : ''}`}>
      <button className="tt-fl-row" onClick={() => more && setOpen(!open)} disabled={!more}>
        <span className="y">{f.y}</span>
        <span className="o">
          {f.opp}
          {f.note && <small>{f.note}</small>}
        </span>
        {score ? <bdi className="sc" dir="ltr">{f.oppGoals}–{f.barca}</bdi> : <span className="sc">✓</span>}
        <span className={`r ${f.won ? 'w' : 'l'}`}>{f.won ? 'זכייה' : 'הפסד'}</span>
        {more && <span className="chev">{open ? '⌃' : '⌄'}</span>}
      </button>
      {open && (
        <div className="tt-fl-more">
          {f.info?.map(([k, v]) => <div key={k}><span>{k}</span>{v}</div>)}
          {f.text && <p>{f.text}</p>}
        </div>
      )}
    </div>
  );
}

function TrophyPanel({ t }: { t: Trophy }) {
  return (
    <div className="tt-pan">
      <h4>{t.icon} {t.name} · {t.count}</h4>
      <ul className="tt-facts">{t.facts.map((f) => <li key={f}>{f}</li>)}</ul>
      {t.years && <div className="tt-years">{t.years.map((y, i) => <span key={i}>{y}</span>)}</div>}
      {t.finals && (
        <>
          <div className="tt-sub">{t.finalsTitle}{t.finals.some((f) => f.info || f.text) && <span> · לחיצה לפרטים</span>}</div>
          {t.finals.map((f) => <FinalRow key={f.y + f.opp} f={f} />)}
        </>
      )}
      {t.stories && (
        <div className="tt-stories">
          {t.stories.map((s) => <div key={s.title}><b>{s.title}</b><p>{s.text}</p></div>)}
        </div>
      )}
    </div>
  );
}

function Ranking({ list, photos }: { list: Decorated[]; photos?: Photos | null }) {
  const [open, setOpen] = useState<string | null>(null);
  const max = list[0].count;
  return (
    <>
      {list.map((d) => (
        <button key={d.name} className="tt-rk" onClick={() => setOpen(open === d.name ? null : d.name)}>
          <Face name={d.name} p={d.p} photos={photos} />
          <div className="m">
            <b>{d.name}</b>{d.years && <span className="small"> · <bdi dir="ltr">{d.years}</bdi></span>}
            <div className="bb" style={{ width: `${(d.count / max) * 100}%` }} />
            {open === d.name && d.split && <div className="split">{d.split}</div>}
          </div>
          <span className="v">{d.count}</span>
        </button>
      ))}
    </>
  );
}

export function Titles() {
  const photos = useJson<Photos>('legends.json');
  const [sel, setSel] = useState('ucl');
  const [perfect, setPerfect] = useState('six');
  const [who, setWho] = useState<'players' | 'coaches'>('players');
  const [allVs, setAllVs] = useState(false);
  const [allRec, setAllRec] = useState(false);
  const [showRegional, setShowRegional] = useState(false);
  const chosen = trophies.find((t) => t.id === sel)!;
  const py = perfectYears.find((p) => p.id === perfect)!;
  const total = trophyTotals.spain + trophyTotals.europe + trophyTotals.world;
  const madridTotal = vsMadrid.reduce((s, r) => s + r[2], 0);
  const vsMax = Math.max(...vsMadrid.flatMap((r) => [r[1], r[2]]));
  const liga = new Set(leagueTitleYears);
  const seasons = Array.from({ length: 2026 - 1929 + 1 }, (_, i) => 1929 + i);
  const cabinet = (g: Trophy['group']) => (
    <div className="tt-cab">
      {trophies.filter((t) => t.group === g).map((t) => (
        <button key={t.id} className={`tt-tr ${sel === t.id ? 'on' : ''}`} onClick={() => setSel(t.id)}>
          {t.record && <span className="rec">👑</span>}
          <span className="i">{t.icon}</span>
          <b>{t.count}</b>
          <span>{t.name}</span>
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="fd-lead">מגביע מקאיה ב-1902 ועד האליפות ה-29 ב-2026.</div>

      <section className="card tt-hero">
        <div className="tt-big">{trophyTotals.all}</div>
        <div className="tt-hs">תארים מרכזיים</div>
        <div className="tt-bar3">
          <i style={{ width: `${(trophyTotals.spain / total) * 100}%`, background: 'linear-gradient(90deg, var(--garnet), var(--blue))' }} />
          <i style={{ width: `${(trophyTotals.europe / total) * 100}%`, background: 'var(--gold)' }} />
          <i style={{ width: `${(trophyTotals.world / total) * 100}%`, background: '#4ade80' }} />
        </div>
        <div className="tt-leg3">
          <div><b>{trophyTotals.spain}</b>🇪🇸 בספרד</div>
          <div><b>{trophyTotals.europe}</b>🇪🇺 באירופה</div>
          <div><b>{trophyTotals.world}</b>🌍 בעולם</div>
        </div>
        <div className="small" style={{ marginTop: 8 }}>{trophiesAsOf}</div>
      </section>

      <section className="card">
        <div className="b-label"><i />ארון התארים</div>
        <div className="tt-grp">🇪🇸 ספרד</div>
        {cabinet('spain')}
        <div className="tt-grp">🇪🇺 אירופה ועולם</div>
        {cabinet('world')}
        <TrophyPanel key={chosen.id} t={chosen} />
        <div className="small" style={{ textAlign: 'center', marginTop: 8 }}>👑 = שיאנית המפעל · לחיצה על גביע מחליפה את הפרטים</div>
      </section>

      <section className="card">
        <div className="b-label"><i />{leagueTitleYears.length} אליפויות · עונה אחרי עונה</div>
        <div className="tt-dots">
          {seasons.map((y) => <i key={y} className={liga.has(y) ? 'y' : ''} title={`${y - 1}/${String(y).slice(2)}`}>{String(y).slice(2)}</i>)}
        </div>
        <div className="tt-mini">
          <div><b>4</b>רצף שיא (91–94)</div>
          <div><b>100</b>נקודות ב-2013</div>
          <div><b>1929</b>האלופה הראשונה</div>
        </div>
        <div className="small" style={{ textAlign: 'center', marginTop: 6 }}>כל משבצת היא עונה, לפי השנה שבה הסתיימה</div>
      </section>

      <section className="card">
        <div className="b-label"><i />השנים המושלמות</div>
        <div className="tt-ach">
          {perfectYears.map((p) => (
            <button key={p.id} className={perfect === p.id ? 'on' : ''} onClick={() => setPerfect(p.id)}>
              <em>{p.when}</em><b>{p.title}</b><span>{p.sub}</span>
            </button>
          ))}
        </div>
        <div className="tt-pan gold">
          <h4>{py.when} · {py.title}</h4>
          <div className="small">{py.coach}</div>
          {py.steps && (
            <div className="tt-six">
              {py.steps.map((s) => <div key={s.name}><span className="c">{s.icon}</span><b>{s.name}</b>{s.date}</div>)}
            </div>
          )}
          <p>{py.text}</p>
        </div>
      </section>

      <section className="card">
        <div className="b-label"><i />מול ריאל מדריד</div>
        <div className="tt-vs">
          <span className="t"><img src={crest()} alt="" />ברצלונה</span>
          <bdi className="tot" dir="ltr">{madridTotal}–{trophyTotals.all}</bdi>
          <span className="t">ריאל מדריד</span>
        </div>
        {(allVs ? vsMadrid : vsMadrid.slice(0, 6)).map(([lab, b, r]) => (
          <div key={lab} className="tt-vr">
            <span className={`n ${b > r ? 'hi' : ''}`}>{b}</span>
            <span className="bl"><i style={{ width: `${(b / vsMax) * 100}%` }} /></span>
            <span className="lab">{lab}</span>
            <span className="br"><i style={{ width: `${(r / vsMax) * 100}%` }} /></span>
            <span className={`n ${r > b ? 'rm' : ''}`}>{r}</span>
          </div>
        ))}
        <button className="tt-more" onClick={() => setAllVs(!allVs)}>{allVs ? 'פחות ⌃' : `כל ${vsMadrid.length} המפעלים ›`}</button>
        <div className="small" style={{ textAlign: 'center', marginTop: 6 }}>{vsMadridAsOf} · בלי תארים אזוריים ומשחקי ידידות</div>
      </section>

      <section className="card">
        <div className="b-label"><i />המעוטרים</div>
        <div className="tt-tabs">
          <button className={who === 'players' ? 'on' : ''} onClick={() => setWho('players')}>שחקנים</button>
          <button className={who === 'coaches' ? 'on' : ''} onClick={() => setWho('coaches')}>מאמנים</button>
        </div>
        <Ranking key={who} list={who === 'players' ? topPlayers : topCoaches} photos={photos} />
        <div className="small" style={{ textAlign: 'center', marginTop: 6 }}>תארים מרכזיים בקבוצה הבוגרת של ברצלונה · לחיצה לפירוט</div>
      </section>

      <section className="card">
        <div className="b-label"><i />{ballonDor.reduce((s, b) => s + b.years.length, 0)} כדורי זהב</div>
        <div className="tt-bd">
          {ballonDor.map((b) => (
            <div key={b.name}>
              <span className="tt-bd-av">
                <Face name={b.name} p={b.p} photos={photos} size={54} />
                {b.years.length > 1 && <span className="x">×{b.years.length}</span>}
              </span>
              {b.name}
              <small>{b.years.length > 2 ? `${b.years[0]}–${b.years.at(-1)}` : b.years.join(' · ')}</small>
            </div>
          ))}
        </div>
        <div className="small" style={{ marginTop: 8 }}>רק מי שזכה כשחקן ברצלונה. מסי זכה בשמונה, שישה מהם בברצלונה. ב-2010 כל הפודיום היה מלה מאסיה: מסי, אינייסטה וצ׳אבי.</div>
      </section>

      <section className="card">
        <div className="b-label"><i />{doubles.length} דאבלים מקומיים</div>
        <div className="tt-chips">{doubles.map(([s, c]) => <span key={s}><bdi dir="ltr">{s}</bdi><small>{c}</small></span>)}</div>
        <div className="small" style={{ marginTop: 8 }}>אליפות וגביע המלך באותה עונה</div>
      </section>

      <section className="card">
        <div className="b-label"><i />שיאים</div>
        {(allRec ? records : records.slice(0, 3)).map((r, i) => <div key={r} className="tt-rec"><b>{i + 1}</b>{r}</div>)}
        <button className="tt-more" onClick={() => setAllRec(!allRec)}>{allRec ? 'פחות ⌃' : `עוד ${records.length - 3} שיאים ›`}</button>
      </section>

      <section className="card">
        <button className="tt-col" onClick={() => setShowRegional(!showRegional)}>
          תארים היסטוריים ואזוריים<span>{regional.reduce((s, r) => s + r[1], 0)} {showRegional ? '⌃' : '›'}</span>
        </button>
        <div className="small" style={{ marginTop: 4 }}>לא נספרים ב-{trophyTotals.all}, כי שיטות הספירה שלהם לא אחידות</div>
        {showRegional && (
          <>
            {regional.map(([n, c, d]) => (
              <div key={n} className="tt-reg"><b>{c}</b><div><div>{n}</div><div className="small">{d}</div></div></div>
            ))}
            <p className="fd-p">{gamperNote}</p>
          </>
        )}
      </section>
    </>
  );
}
