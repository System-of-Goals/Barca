import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { CompetitionTables, FormGame, Highlights, Lineup, LineupPlayer, Squad, Match, MatchDetail, MatchEvent, MatchPreview, MissingPlayer, SiteData } from '../data/types';
import { useJson } from '../data/useJson';
import { asset } from '../data/useSiteData';
import { formatDate, formatTime, formatWeekday, outcome, outcomeLabel, pad2, splitCountdown } from '../lib/format';

function useDetail(id?: string) {
  const [detail, setDetail] = useState<MatchDetail | null>();
  useEffect(() => {
    if (!id) return;
    fetch(`${import.meta.env.BASE_URL}data/matches/${id}.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setDetail)
      .catch(() => setDetail(null));
  }, [id]);
  return detail;
}

const eventIcon: Record<MatchEvent['kind'], string> = { goal: '⚽', yellow: '🟨', red: '🟥', sub: '🔁', other: '•' };

// Events as a timeline: Barcelona on the right, the opponent on the left, minutes in the middle.
const minuteOf = (m: string) => parseInt(m, 10) || 0;

function EventsTimeline({ events, lineups, opponent }: { events: MatchEvent[]; lineups: MatchDetail['lineups']; opponent: string }) {
  const people = (side: 'barca' | 'opp') => lineups[side]?.players ?? [];
  const find = (side: 'barca' | 'opp', name?: string) => (name ? people(side).find((p) => p.name === name) : undefined);
  const isBench = (side: 'barca' | 'opp', name: string) => people(side).some((p) => p.name === name && !p.starting);
  let us = 0;
  let them = 0;
  let halfShown = false;
  const out: React.ReactNode[] = [];
  const sorted = [...events].sort((a, b) => minuteOf(a.minute) - minuteOf(b.minute));
  sorted.forEach((e, i) => {
    if (!halfShown && minuteOf(e.minute) > 45 && !/^45\+/.test(e.minute)) {
      halfShown = true;
      out.push(<div key={`ht${i}`} className="tl-mark"><span>מחצית · <bdi dir="ltr">{them}–{us}</bdi></span></div>);
    }
    let main = e.player ?? e.label;
    let sub = '';
    let icon: React.ReactNode = eventIcon[e.kind];
    let score = '';
    if (e.kind === 'goal') {
      if (e.side === 'barca') us++; else them++;
      score = `${them}–${us}`;
      sub = [e.label !== 'גול' && e.label !== 'שער' ? e.label : '', e.extra[0] ? `בישול: ${e.extra[0]}` : ''].filter(Boolean).join(' · ');
    } else if (e.kind === 'yellow' || e.kind === 'red') {
      icon = <i className={`pm-card ${e.kind}`} />;
      sub = e.kind === 'yellow' ? 'כרטיס צהוב' : 'כרטיס אדום';
    } else if (e.kind === 'sub') {
      const names = [e.player, ...e.extra].filter(Boolean) as string[];
      const inName = names.find((n) => isBench(e.side, n)) ?? e.extra[0] ?? e.player;
      const outName = names.find((n) => n !== inName);
      main = `${inName} ⬆`;
      sub = outName ? `⬇ ${outName}` : '';
    } else {
      sub = e.label;
    }
    const who = e.kind === 'sub' ? find(e.side, main.replace(' ⬆', '')) : find(e.side, e.player);
    out.push(
      <div key={i} className="tl-row">
        <div className={`tl-card ${e.side} ${e.kind}`}>
          <span className={`tl-av ${e.side}`}>
            {who?.photo ? <img src={asset(who.photo)} alt="" loading="lazy" /> : <b>{who?.number ?? (main ?? '?').slice(0, 1)}</b>}
            <span className="tl-ic">{icon}</span>
          </span>
          <div className="tl-text">
            <b>{main}</b>
            {sub && <span className={e.kind === 'sub' ? 'tl-out' : ''}>{sub}</span>}
            {score && <span className="tl-score" dir="ltr">{score}</span>}
          </div>
        </div>
        <span className="tl-min" dir="ltr">{e.minute}</span>
      </div>,
    );
  });
  return (
    <section className="card">
      <div className="tl-head"><span>ברצלונה</span><span>{opponent}</span></div>
      <div className="tl">
        {out}
        <div className="tl-mark"><span>סיום · <bdi dir="ltr">{them}–{us}</bdi></span></div>
      </div>
    </section>
  );
}

interface Marks { goals: string[]; assists: number; yellow: boolean; red: boolean; off?: string }

// One small label above the photo: goals, assists, card and the minute the player came off.
const MarkPill = ({ m }: { m?: Marks }) =>
  m && (m.goals.length || m.assists || m.yellow || m.red || m.off) ? (
    <span className="pm-pill" dir="ltr">
      {m.goals.length > 0 && <span>⚽{m.goals.length > 1 ? m.goals.length : ''}</span>}
      {m.assists > 0 && <span>👟{m.assists > 1 ? m.assists : ''}</span>}
      {(m.red || m.yellow) && <i className={`pm-card ${m.red ? 'red' : 'yellow'}`} />}
      {m.off && <span className="pm-pill-off">⬇{m.off}</span>}
    </span>
  ) : null;

const Avatar = ({ p, small, marks }: { p: LineupPlayer; small?: boolean; marks?: Marks }) => (
  <span className="pm-wrap">
    {p.photo ? (
      <span className={`pitch-photo${small ? ' sm' : ''}`}>
        <img src={asset(p.photo)} alt="" loading="lazy" />
        {p.number !== undefined && <span className="pitch-badge">{p.number}</span>}
      </span>
    ) : (
      <span className={`pitch-num${small ? ' sm' : ''}`}>{p.number ?? ''}</span>
    )}
    <MarkPill m={marks} />
  </span>
);

// Goals, assists, cards and substitutions per player name, from the match events of one team.
function marksFrom(events: MatchEvent[], benchNames: Set<string>) {
  const map = new Map<string, Marks>();
  const get = (n: string) => map.get(n) ?? (map.set(n, { goals: [], assists: 0, yellow: false, red: false }), map.get(n)!);
  for (const e of events) {
    if (e.kind === 'goal' && e.player && !/עצמי/.test(e.label)) {
      get(e.player).goals.push(e.minute);
      if (e.extra[0]) get(e.extra[0]).assists++;
    } else if (e.kind === 'yellow' && e.player) get(e.player).yellow = true;
    else if (e.kind === 'red' && e.player) get(e.player).red = true;
    else if (e.kind === 'sub') {
      const names = [e.player, ...e.extra].filter(Boolean) as string[];
      const off = names.find((n) => !benchNames.has(n));
      if (off && names.length > 1) get(off).off = e.minute;
    }
  }
  return map;
}

const Rating = ({ r }: { r?: number }) =>
  r !== undefined && r > 0 ? <span className={`rating ${r >= 7 ? 'hi' : r < 6 ? 'lo' : ''}`}>{r.toFixed(1)}</span> : null;

// Pop-up card with one player's match stats (opens from the pitch or the substitutions list).
const KEY_FIELD = ['דקות', 'שערים', 'בישולים', 'בעיטות לשער'];
const KEY_GK = ['דקות', 'הצלות שוער', 'ספיגת שערים', 'מסירות שהושלמו'];
const GROUPS: { title: string; match: RegExp }[] = [
  { title: 'שוער', match: /הצל|ספיג|שוער|יציא|פנדל שנעצר|אגרוף/ },
  { title: 'מסירות', match: /מסיר|נגיעות|כדורי רוחב|ארוכ/ },
  { title: 'הגנה', match: /תיקול|חטיפ|הרחק|חסימ|מאבק|השתלט|עבירו|עברו אותו|איבוד/ },
  { title: 'התקפה', match: /שער|בעיט|בישול|נבדל|דריבל|הזדמנו|מצבים|מסגרת/ },
];
const groupOf = (name: string) => GROUPS.find((g) => g.match.test(name))?.title ?? 'נוספים';
const percentOf = (v: string) => {
  const m = v.match(/\((\d+)%\)/);
  return m ? Number(m[1]) : undefined;
};

function PlayerSheet({ players, index, marks, onMove, onClose }: {
  players: LineupPlayer[];
  index: number;
  marks: Map<string, Marks>;
  onMove: (i: number) => void;
  onClose: () => void;
}) {
  const p = players[index];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  if (!p) return null;
  const stats = p.stats ?? [];
  const isGk = /שוער/.test(p.position ?? '');
  const keys = (isGk ? KEY_GK : KEY_FIELD).map((n) => stats.find((x) => x.name === n)).filter(Boolean) as NonNullable<LineupPlayer['stats']>;
  const rest = stats.filter((x) => !keys.includes(x));
  const order = isGk ? ['שוער', 'מסירות', 'הגנה', 'התקפה', 'נוספים'] : ['התקפה', 'מסירות', 'הגנה', 'שוער', 'נוספים'];
  const groups = order.map((t) => ({ title: t, items: rest.filter((x) => groupOf(x.name) === t) })).filter((g) => g.items.length);
  const m = marks.get(p.name);
  // Rendered on <body>: glass cards (backdrop-filter) would otherwise trap a fixed pop-up inside them.
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={p.name} onClick={(e) => e.stopPropagation()}>
        <button className="sheet-grab" onClick={onClose} aria-label="סגירה" />
        <div className="sheet-top">
          <button className="sheet-nav" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label="השחקן הקודם">›</button>
          <div className="sheet-who">
            <span className="sheet-photo">{p.photo ? <img src={asset(p.photo)} alt="" /> : <b>{p.number ?? ''}</b>}</span>
            <div className="sheet-name">{p.name}<Rating r={p.rating} /></div>
            <div className="small">{[p.number !== undefined ? `#${p.number}` : '', p.position].filter(Boolean).join(' · ')}</div>
            {m && (m.goals.length > 0 || m.assists > 0) && (
              <div className="sheet-marks">
                {m.goals.map((g, i) => <span key={i} className="sub-chip">⚽ {g}</span>)}
                {m.assists > 0 && <span className="sub-chip">👟 {m.assists > 1 ? `×${m.assists}` : 'בישול'}</span>}
              </div>
            )}
          </div>
          <button className="sheet-nav" disabled={index === players.length - 1} onClick={() => onMove(index + 1)} aria-label="השחקן הבא">‹</button>
        </div>

        {stats.length === 0 ? (
          <div className="soon">עוד אין נתונים לשחקן הזה במשחק</div>
        ) : (
          <>
            {keys.length > 0 && (
              <div className="sheet-keys">
                {keys.map((k) => <div key={k.name}><b dir="ltr">{k.value}</b><span>{k.name}</span></div>)}
              </div>
            )}
            {p.heatMap && (
              <>
                <div className="b-label" style={{ marginTop: 6 }}><i />מפת חום</div>
                <img className="sheet-heat" src={p.heatMap} alt="מפת חום" loading="lazy" referrerPolicy="no-referrer" />
              </>
            )}
            {groups.map((g) => (
              <div key={g.title} className="sheet-group">
                <div className="b-label"><i />{g.title}</div>
                {g.items.map((x) => {
                  const pct = percentOf(x.value);
                  return (
                    <div key={x.name} className="sheet-row">
                      <div className="sheet-row-line"><span>{x.name}</span><b dir="ltr">{x.value}</b></div>
                      {pct !== undefined && <div className="sheet-bar"><i style={{ width: `${pct}%` }} /></div>}
                    </div>
                  );
                })}
              </div>
            ))}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

// Vertical pitch (fits a phone): own goal at the bottom, attack upwards.
function Pitch({ lineup, events, squad }: { lineup: Lineup; events: MatchEvent[]; squad?: Squad | null }) {
  const subs = events.filter((e) => e.kind === 'sub');
  const starters = lineup.players.filter((p) => p.starting && p.line !== undefined && p.side !== undefined);
  const bench = lineup.players.filter((p) => !p.starting && !p.missing && (p.number ?? 0) >= 0);
  const missing = lineup.players.filter((p) => p.missing);
  // A substitution event names both players; the one sitting on the bench is the one coming on.
  const benchNames = new Set(bench.map((p) => p.name));
  const cameOn = new Map<string, { minute: string; replaced?: string }>();
  for (const e of subs) {
    const names = [e.player, ...e.extra].filter(Boolean) as string[];
    const inName = names.find((n) => benchNames.has(n));
    if (inName) cameOn.set(inName, { minute: e.minute, replaced: names.find((n) => n !== inName) });
  }
  const used = bench.filter((p) => cameOn.has(p.name) || (p.rating ?? 0) > 0)
    .sort((a, b) => parseInt(cameOn.get(a.name)?.minute ?? '99') - parseInt(cameOn.get(b.name)?.minute ?? '99'));
  const unused = bench.filter((p) => !used.includes(p));
  const marks = marksFrom(events, benchNames);
  const clickable = [...starters, ...used].filter((p) => p.stats?.length);
  const [open, setOpen] = useState<number>();
  const openFor = (p: LineupPlayer) => {
    const i = clickable.indexOf(p);
    if (i >= 0) setOpen(i);
  };
  // Rows from attack (top) to goalkeeper (bottom): players whose line values are
  // close share a row, and each row is spread evenly so the shape is symmetric.
  const rows: LineupPlayer[][] = [];
  for (const p of [...starters].sort((a, b) => b.line! - a.line!)) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last[0].line! - p.line!) < 8) last.push(p);
    else rows.push([p]);
  }
  rows.forEach((r) => r.sort((a, b) => a.side! - b.side!));
  const any = [...marks.values()].some((m) => m.goals.length || m.assists || m.yellow || m.red || m.off);
  return (
    <>
      <div className="pitch pitch-rows">
        <div className="pitch-lines" />
        {rows.map((row, ri) => (
          <div key={ri} className="pitch-row">
            {row.map((p) => (
              <div
                key={p.id}
                className={`pitch-slot${p.stats?.length ? ' tappable' : ''}`}
                onClick={() => openFor(p)}
              >
                <Avatar p={p} marks={marks.get(p.name)} />
                <span className="pitch-name">{p.name}</span>
                <span className="pitch-rt">{p.rating ? <Rating r={p.rating} /> : null}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      {any && (
        <div className="pm-legend">
          <span>⚽ שער</span><span>👟 בישול</span><span><i className="pm-card yellow" /> צהוב</span><span><i className="pm-card red" /> אדום</span><span className="loss-text">⬇ יצא</span>
        </div>
      )}
      {used.length > 0 && (
        <div className="bench">
          <div className="b-label"><i />חילופים · {used.length}</div>
          {used.map((p) => {
            const c = cameOn.get(p.name);
            return (
              <div key={p.id} className={`sub-row${p.stats?.length ? ' tappable' : ''}`} onClick={() => openFor(p)}>
                <Avatar p={p} />
                <div className="sub-text">
                  <b>{p.name}</b>
                  {(() => {
                    const m = marks.get(p.name);
                    if (!m) return null;
                    return (
                      <span className="sub-marks">
                        {m.goals.map((g, i) => <span key={i} className="sub-chip">⚽ {g}</span>)}
                        {m.assists > 0 && <span className="sub-chip">👟{m.assists > 1 ? ` ×${m.assists}` : ''}</span>}
                        {(m.red || m.yellow) && <span className="sub-chip"><i className={`pm-card ${m.red ? 'red' : 'yellow'}`} /></span>}
                      </span>
                    );
                  })()}
                  {c && (
                    <div className="sub-when">
                      <span className="sub-min" dir="ltr">⬆ {c.minute}</span>
                      {c.replaced && <span className="small">במקום {c.replaced}</span>}
                    </div>
                  )}
                </div>
                <Rating r={p.rating} />
              </div>
            );
          })}
        </div>
      )}
      {unused.length > 0 && (
        <div className="bench">
          <div className="b-label"><i />{used.length ? 'ספסל · לא שותפו' : 'ספסל'} · {unused.length}</div>
          <div className="bench-grid">
            {unused.map((p) => (
              <div key={p.id} className="bench-p">
                <Avatar p={p} small />
                <span>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {missing.length > 0 && (
        <div className="bench">
          <div className="b-label missing-label"><i />חסרים · {missing.length}</div>
          {missing.map((p) => {
            const info = p.missing!;
            const sus = info.kind === 'suspension';
            const season = squad?.players.find((x) => x.id === p.id)?.season;
            return (
              <div key={p.id} className="miss-row">
                <span className="miss-av">
                  <Avatar p={p} />
                  <span className="miss-ic">{sus ? '🟥' : '🩹'}</span>
                </span>
                <div className="miss-text">
                  <div><b>{p.name}</b> <span className={`miss-tag ${sus ? 'sus' : 'inj'}`}>{info.reason ?? (sus ? 'מושעה' : 'סיבה לא פורסמה')}</span></div>
                  {info.expectedReturn && <div className="small">חוזר: {info.expectedReturn}</div>}
                  {squad && (
                    <div className="small">
                      {season?.apps
                        ? [`${season.apps} הופעות`, season.goals ? `${season.goals} שערים` : '', season.assists ? `${season.assists} בישולים` : ''].filter(Boolean).join(' · ')
                        : 'טרם שותף העונה'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {open !== undefined && (
        <PlayerSheet players={clickable} index={open} marks={marks} onMove={setOpen} onClose={() => setOpen(undefined)} />
      )}
    </>
  );
}

function Countdown({ kickoff }: { kickoff: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (new Date(kickoff).getTime() <= now) return <div className="b-started"><i />המשחק התחיל · התוצאה תתעדכן בדקות הקרובות</div>;
  const { days, hours, minutes, seconds } = splitCountdown(new Date(kickoff).getTime() - now);
  return (
    <div className="b-countdown" aria-label="ספירה לאחור">
      <div><b>{pad2(days)}</b><span>ימים</span></div>
      <div><b>{pad2(hours)}</b><span>שעות</span></div>
      <div><b>{pad2(minutes)}</b><span>דקות</span></div>
      <div><b>{pad2(seconds)}</b><span>שניות</span></div>
    </div>
  );
}

// "היום" / "מחר" / "בעוד N ימים" by Israel calendar days.
function daysAway(kickoff: string) {
  const day = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(d);
  const diff = Math.round((Date.parse(day(new Date(kickoff))) - Date.parse(day(new Date()))) / 86400000);
  return diff <= 0 ? 'היום' : diff === 1 ? 'מחר' : `בעוד ${diff} ימים`;
}

function Hero({ m, crest, venue }: { m: Match; crest?: string; venue?: string }) {
  const o = outcome(m);
  const started = m.status !== 'scheduled';
  return (
    <section className="hero match-hero">
      <div className="hero-label">{m.competition}{m.round ? ` · ${m.round}` : ''}</div>
      <div className="vs">
        <div className="vs-team">
          <img src={asset(crest) ?? `${import.meta.env.BASE_URL}icons/crest.svg`} alt="" />
          <span>ברצלונה</span>
        </div>
        {started ? (
          <div className="vs-score">
            <span>{m.barcaGoals ?? 0}</span>
            <span className="score-dash">–</span>
            <span>{m.opponentGoals ?? 0}</span>
          </div>
        ) : (
          <div className="vs-time">{formatTime(m.kickoff)}</div>
        )}
        <div className="vs-team">
          {m.opponent.crest ? <img src={asset(m.opponent.crest)} alt="" /> : <span className="crest-ph" />}
          <span>{m.opponent.name}</span>
        </div>
      </div>
      <div className="hero-status">
        {m.status === 'live' && <span className="live-badge"><span className="live-dot" /> עכשיו {m.minute ? `${m.minute}׳` : ''}</span>}
        {o && <span className={`badge ${o}`}>{outcomeLabel[o]} · הסתיים</span>}
      </div>
      <div className="hero-meta" style={{ textAlign: 'center' }}>
        {venue ?? m.venue} · {formatWeekday(m.kickoff)} {formatDate(m.kickoff)}{started ? ` · ${formatTime(m.kickoff)}` : ''}
      </div>
      {!started && <div style={{ textAlign: 'center' }}><span className="days-chip">{daysAway(m.kickoff)}</span></div>}
      {!started && <Countdown kickoff={m.kickoff} />}
    </section>
  );
}

const letter = { win: 'נ', draw: 'ת', loss: 'ה' } as const;
const fullDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));

function FormStrip({ title, games }: { title: string; games: FormGame[] }) {
  const n = (r: FormGame['result']) => games.filter((g) => g.result === r).length;
  const tone = n('win') > n('loss') ? 'win' : n('loss') > n('win') ? 'loss' : 'draw';
  return (
    <div className="pv-team">
      <div className="pv-team-head">
        <span>{title}</span>
        {games.length > 0 && <span className={`pv-sum ${tone}`}>{n('win')} נ · {n('draw')} ת · {n('loss')} ה</span>}
      </div>
      {games.length === 0 ? (
        <div className="small">אין נתונים</div>
      ) : (
        <div className="b-form">
          {[...games].reverse().map((g, i) => (
            <div key={i} className={`b-form-item ${g.result}`} title={`${g.opponent} · ${fullDate(g.date)}`}>
              {g.crest ? <img className="b-form-crest" src={asset(g.crest)} alt={g.opponent} /> : <b>{letter[g.result]}</b>}
              <span dir="ltr">{g.against}–{g.for}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Short forms for the compact missing-players strip.
const shortReason = (r?: string) =>
  (r ?? '').replace(/^פציעה\s*(ב|ה)?/, '').replace(/\s+(האחורי|הקדמי|הפנימי|החיצוני)$/, '').replace(/^ה?(שריר|ברך|קרסול)/, '$1').trim();
const shortReturn = (r?: string) => (r ?? '').replace(/^(תחילת|אמצע|סוף)\s+/, '').replace(/\s+20\d\d$/, '').replace('שבועות', 'שב׳');

function MissingStrip({ title, crest, list }: { title: string; crest?: string; list: MissingPlayer[] }) {
  return (
    <div className="ms-team">
      <div className="ms-head">
        <img src={asset(crest) ?? (title === 'ברצלונה' ? `${import.meta.env.BASE_URL}icons/crest.svg` : '')} alt="" style={crest || title === 'ברצלונה' ? undefined : { display: 'none' }} />
        <b>{title}</b>
        <span className={`ms-count${list.length ? '' : ' none'}`}>{list.length ? `${list.length} ${list.length === 1 ? 'חסר' : 'חסרים'}` : 'אין חסרים'}</span>
      </div>
      {list.length > 0 && (
        <div className="ms-strip">
          {list.map((m) => {
            const sus = m.kind === 'suspension';
            return (
              <div key={m.playerId} className="ms-p">
                <span className="ms-av">
                  {m.photo ? <img src={asset(m.photo)} alt="" loading="lazy" /> : <b>{(m.name ?? '?').slice(0, 1)}</b>}
                  <span className="ms-ic">{sus ? '🟥' : '🩹'}</span>
                </span>
                <b className="ms-name">{m.name}</b>
                <span className={`ms-why${sus ? ' sus' : ''}`}>{shortReason(m.reason) || (sus ? 'השעיה' : 'לא פורסם')}</span>
                {m.expectedReturn && <span className="ms-ret">{shortReturn(m.expectedReturn)}</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Both teams side by side from the league table.
function TableBattle({ table, opponent, oppCrest }: { table?: CompetitionTables; opponent: string; oppCrest?: string }) {
  const us = table?.rows.find((r) => r.barca);
  const them = table?.rows.find((r) => !r.barca && ((oppCrest && r.crest === oppCrest) || r.team === opponent));
  if (!table || !us || !them) return null;
  const per = (r: typeof us) => (r.played ? r.goalsFor / r.played : 0);
  const rows: { label: string; a: number; b: number; fmt?: (x: number) => string; lowerBetter?: boolean }[] = [
    { label: 'מקום', a: us.position, b: them.position, lowerBetter: true },
    { label: 'נקודות', a: us.points, b: them.points },
    { label: 'הפרש שערים', a: us.goalsFor - us.goalsAgainst, b: them.goalsFor - them.goalsAgainst, fmt: (x) => (x > 0 ? `+${x}` : `${x}`) },
    { label: 'שערים למשחק', a: per(us), b: per(them), fmt: (x) => x.toFixed(1) },
  ];
  return (
    <section className="card">
      <div className="b-label"><i />קרב בטבלה · {table.competition}</div>
      <div className="pv-battle-head"><span>ברצלונה</span><span>{opponent}</span></div>
      {rows.map((r) => {
        const aBetter = r.lowerBetter ? r.a < r.b : r.a > r.b;
        const bBetter = r.lowerBetter ? r.b < r.a : r.b > r.a;
        const f = r.fmt ?? String;
        return (
          <div key={r.label} className="pv-battle-row">
            <b className={aBetter ? 'better' : ''} dir="ltr">{f(r.a)}</b>
            <span className="small">{r.label}</span>
            <b className={`end ${bBetter ? 'better' : ''}`} dir="ltr">{f(r.b)}</b>
          </div>
        );
      })}
    </section>
  );
}

function HeadToHead({ games, crest, oppCrest, opponent, matches }: { games: FormGame[]; crest?: string; oppCrest?: string; opponent: string; matches: Match[] }) {
  const n = (r: FormGame['result']) => games.filter((g) => g.result === r).length;
  const mmYY = (iso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', month: '2-digit', year: '2-digit' }).format(new Date(iso));
  return (
    <section className="card">
      <div className="b-label"><i />מפגשים קודמים · {games.length} אחרונים</div>
      <div className="h2h-board">
        <div className="h2h-side"><img src={asset(crest) ?? `${import.meta.env.BASE_URL}icons/crest.svg`} alt="" /><span>ברצלונה</span></div>
        <div className="h2h-num"><b className="win-text">{n('win')}</b><span>ניצחונות</span></div>
        <div className="h2h-num"><b>{n('draw')}</b><span>תיקו</span></div>
        <div className="h2h-num"><b className="loss-text">{n('loss')}</b><span>הפסדים</span></div>
        <div className="h2h-side">{oppCrest ? <img src={asset(oppCrest)} alt="" /> : <span className="crest-ph" />}<span>{opponent}</span></div>
      </div>
      <div className="h2h-chips">
        {games.map((g, i) => {
          const local = matches.find((m) => m.status === 'finished' && Math.abs(new Date(m.kickoff).getTime() - new Date(g.date).getTime()) < 36e5 * 6);
          const body = (
            <>
              <b dir="ltr">{g.against}–{g.for}</b>
              <span>{mmYY(g.date)} · {g.home ? 'ב' : 'ח'}</span>
            </>
          );
          return local ? (
            <Link key={i} to={`/matches/${local.id}`} className={`h2h-chip ${g.result}`}>{body}</Link>
          ) : (
            <div key={i} className={`h2h-chip ${g.result}`} title={`${g.competition} · ${fullDate(g.date)}`}>{body}</div>
          );
        })}
      </div>
    </section>
  );
}

function HighlightsCard({ video }: { video: { videoId: string; title: string } }) {
  const [playing, setPlaying] = useState(false);
  return (
    <section className="card">
      <div className="b-label hl-label"><i />תקציר המשחק</div>
      <div className="hl-vid">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&rel=0&playsinline=1`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlaying(true)} aria-label="ניגון התקציר">
            <img src={`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="hl-src">ONE</span>
            <span className="hl-play">▶</span>
          </button>
        )}
      </div>
      <div className="hl-title">{video.title}</div>
      <a className="hl-yt" href={`https://www.youtube.com/watch?v=${video.videoId}`} target="_blank" rel="noopener noreferrer">פתיחה ביוטיוב ›</a>
    </section>
  );
}

function ExpectedLineup({ lineups, opponent }: { lineups: NonNullable<MatchPreview['lineups']>; opponent: string }) {
  const [team, setTeam] = useState<'barca' | 'opp'>(lineups.barca ? 'barca' : 'opp');
  const lu = lineups[team];
  const confirmed = lineups.barca?.confirmed || lineups.opp?.confirmed;
  return (
    <section className="card">
      <div className="b-label"><i />{confirmed ? 'הרכב רשמי' : 'הרכב משוער'}</div>
      <div className="xl-tabs">
        <button className={team === 'barca' ? 'on' : ''} onClick={() => setTeam('barca')}>ברצלונה</button>
        <button className={team === 'opp' ? 'on' : ''} onClick={() => setTeam('opp')}>{opponent}</button>
      </div>
      {lu ? (
        <>
          {lu.formation && <div className="small xl-form">מערך <bdi dir="ltr">{lu.formation}</bdi></div>}
          <Pitch lineup={lu} events={[]} />
        </>
      ) : (
        <div className="soon">אין עדיין הרכב צפוי ל{team === 'barca' ? 'ברצלונה' : opponent}</div>
      )}
      {!confirmed && <div className="small" style={{ textAlign: 'center', marginTop: 8 }}>הערכה של 365Scores · ההרכב הרשמי מתפרסם כשעה לפני המשחק</div>}
    </section>
  );
}

function Preview({ p, match, table, crest, matches }: { p: MatchPreview; match: Match; table?: CompetitionTables; crest?: string; matches: Match[] }) {
  return (
    <>
      <TableBattle table={table} opponent={match.opponent.name} oppCrest={match.opponent.crest} />
      <section className="card">
        <div className="b-label"><i />כושר · 5 המשחקים האחרונים</div>
        <FormStrip title="ברצלונה" games={p.form.barca} />
        <FormStrip title={match.opponent.name} games={p.form.opp} />
      </section>
      <section className="card">
        <div className="b-label missing-label"><i />חסרים</div>
        <MissingStrip title="ברצלונה" crest={crest} list={p.missing.barca} />
        <MissingStrip title={match.opponent.name} crest={match.opponent.crest} list={p.missing.opp} />
        <div className="small" style={{ marginTop: 8 }}>הרשימה מתעדכנת ככל שהמשחק מתקרב.</div>
      </section>
      {p.h2h.length > 0 && <HeadToHead games={p.h2h} crest={crest} oppCrest={match.opponent.crest} opponent={match.opponent.name} matches={matches} />}
    </>
  );
}

export function MatchPage({ data }: { data: SiteData }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const match = data.matches.find((m) => m.id === id);
  const detail = useDetail(match ? id : undefined);
  const squad = useJson<Squad>(match && match.status !== 'scheduled' ? 'players.json' : '');
  const highlights = useJson<Highlights>(match && match.status !== 'scheduled' ? 'highlights.json' : '');
  const tables = useJson<CompetitionTables[]>(match?.status === 'scheduled' ? 'tables.json' : '');
  const [tab, setTab] = useState<'lineups' | 'stats' | 'events'>('lineups');
  const [team, setTeam] = useState<'barca' | 'opp'>('barca');
  const [allStats, setAllStats] = useState(false);

  if (!match) {
    return (
      <main className="page">
        <h1 className="page-title">המשחק לא נמצא</h1>
        <Link to="/matches" className="more">לכל המשחקים ›</Link>
      </main>
    );
  }

  const lineup = detail?.lineups[team];

  return (
    <main className="page">
      <button className="back" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/matches'))}>
        <ChevronRight size={20} /> חזרה
      </button>

      <Hero m={match} crest={data.crest} venue={detail?.venue} />


      {match.status !== 'scheduled' && highlights?.[match.id] && <HighlightsCard video={highlights[match.id]} />}
      {match.status === 'scheduled' && (detail?.preview?.lineups?.barca || detail?.preview?.lineups?.opp) && <ExpectedLineup lineups={detail.preview.lineups} opponent={match.opponent.name} />}
      {match.status === 'scheduled' && detail?.preview && <Preview p={detail.preview} match={match} crest={data.crest} matches={data.matches} table={tables?.find((t) => t.competition === match.competition && t.rows.length > 0)} />}
      {match.status === 'scheduled' && !detail?.preview && detail !== undefined && (
        <div className="card soon">פרטים לקראת המשחק (כושר, חסרים ומפגשים קודמים) יופיעו כשהמשחק יהיה בין שני המשחקים הקרובים.</div>
      )}

      {detail && match.status !== 'scheduled' && (
        <>
          <div className="tabs">
            <button className={tab === 'lineups' ? 'active' : ''} onClick={() => setTab('lineups')}>הרכבים</button>
            <button className={tab === 'stats' ? 'active' : ''} onClick={() => setTab('stats')}>סטטיסטיקה</button>
            <button className={tab === 'events' ? 'active' : ''} onClick={() => setTab('events')}>אירועים</button>
          </div>

          {tab === 'lineups' && (
            <section className="card">
              <div className="chips" style={{ marginBottom: 10 }}>
                <button className={team === 'barca' ? 'chip active' : 'chip'} onClick={() => setTeam('barca')}>ברצלונה</button>
                <button className={team === 'opp' ? 'chip active' : 'chip'} onClick={() => setTeam('opp')}>{match.opponent.name}</button>
                {lineup?.formation && <span className="small" style={{ marginInlineStart: 'auto', alignSelf: 'center' }}>מערך <bdi dir="ltr">{lineup.formation}</bdi></span>}
              </div>
              {lineup ? <Pitch lineup={lineup} events={(detail?.events ?? []).filter((e) => e.side === team)} squad={team === 'barca' ? squad : undefined} /> : <div className="soon">ההרכבים עוד לא פורסמו</div>}
            </section>
          )}

          {tab === 'stats' && (
            <section className="card">
              <div className="stat-head"><span>ברצלונה</span><span>{match.opponent.name}</span></div>
              {detail.stats.length === 0 && <div className="soon">אין סטטיסטיקה למשחק הזה</div>}
              {(allStats ? detail.stats : detail.stats.slice(0, 8)).map((s) => (
                <div key={s.name} className="stat-row">
                  <div className="stat-values">
                    <b>{s.barca}</b>
                    <span>{s.name}</span>
                    <b>{s.opp}</b>
                  </div>
                  <div className="stat-bar">
                    <span style={{ width: `${Math.round((s.barcaShare ?? 0.5) * 100)}%` }} />
                  </div>
                </div>
              ))}
              {!allStats && detail.stats.length > 8 && (
                <button className="more show-all" onClick={() => setAllStats(true)}>הצג את כל {detail.stats.length} הנתונים ›</button>
              )}
            </section>
          )}

          {tab === 'events' && (
            detail.events.length === 0 ? (
              <section className="card"><div className="soon">אין אירועים</div></section>
            ) : (
              <EventsTimeline events={detail.events} lineups={detail.lineups} opponent={match.opponent.name} />
            )
          )}

          {(detail.referee || detail.attendance) && (
            <div className="small" style={{ textAlign: 'center' }}>
              {detail.referee && <>🧑‍⚖️ שופט: {detail.referee}</>}
              {detail.referee && detail.attendance ? ' · ' : ''}
              {detail.attendance ? <>👥 קהל: {detail.attendance.toLocaleString('he-IL')}</> : null}
            </div>
          )}
        </>
      )}
      {match.status !== 'scheduled' && detail === null && <div className="card soon">פרטי המשחק יתווספו בעדכון הבא</div>}
    </main>
  );
}
