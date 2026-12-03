import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Match, SiteData } from '../data/types';
import { asset } from '../data/useSiteData';
import { formatDate, formatTime, formatWeekday, outcome } from '../lib/format';

const TZ = 'Asia/Jerusalem';
const monthKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' }).format(new Date(iso)); // 2026-11
const dayKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso)); // 2026-11-29
const monthLabel = (key: string) =>
  new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${key}-15T12:00:00Z`));

const isFriendly = (c: string) => /ידידות|גאמפר/.test(c);
const shortComp = (c: string) => (/האלופות/.test(c) ? 'אלופות' : c);
const roundNo = (r?: string) => r?.match(/\d+/)?.[0];

// Remembered per phone: list or calendar.
const VIEW_KEY = 'matches-view';
const readView = (): 'list' | 'calendar' => {
  try {
    return localStorage.getItem(VIEW_KEY) === 'calendar' ? 'calendar' : 'list';
  } catch {
    return 'list';
  }
};

const Crest = ({ m, size }: { m: Match; size?: number }) => {
  const src = asset(m.opponent.crest);
  return src ? <img className="mr-crest" style={size ? { width: size, height: size } : undefined} src={src} alt="" /> : <span className="mr-crest crest-ph" />;
};

function Row({ m }: { m: Match }) {
  const o = outcome(m);
  const r = roundNo(m.round);
  return (
    <Link to={`/matches/${m.id}`} className="mr">
      <Crest m={m} />
      <div className="mr-main">
        <div className="mr-name"><b>{m.opponent.name}</b> <span className="small">{m.home ? 'בית' : 'חוץ'}</span></div>
        <div className="mr-meta">
          <span className={`mr-comp${/האלופות/.test(m.competition) ? ' ucl' : ''}`}>{shortComp(m.competition)}{r ? ` · ${r}` : ''}</span>
          <span>{formatWeekday(m.kickoff)} {formatDate(m.kickoff)}</span>
        </div>
      </div>
      {m.status === 'live' ? (
        <span className="mr-score live" dir="ltr">{m.opponentGoals ?? 0}–{m.barcaGoals ?? 0}</span>
      ) : o ? (
        <span className={`mr-score ${o}`} dir="ltr">{m.opponentGoals}–{m.barcaGoals}</span>
      ) : (
        <span className="mr-score time">{formatTime(m.kickoff)}</span>
      )}
    </Link>
  );
}

function MonthGroup({ month, matches, open, onToggle }: { month: string; matches: Match[]; open: boolean; onToggle: () => void }) {
  return (
    <section className="card mg">
      <button className="mg-head" onClick={onToggle} aria-expanded={open}>
        <b>{monthLabel(month)}</b>
        <span className="small">{matches.length} משחקים</span>
        <span className="mg-dots">
          {[...matches].reverse().map((m) => <i key={m.id} className={outcome(m) ?? 'next'} />)}
        </span>
        <span className="mg-chev">{open ? '▲' : '▼'}</span>
      </button>
      {open && matches.map((m) => <Row key={m.id} m={m} />)}
    </section>
  );
}

function Calendar({ matches, initialMonth }: { matches: Match[]; initialMonth: string }) {
  const months = [...new Set(matches.map((m) => monthKey(m.kickoff)))].sort();
  const [month, setMonth] = useState(initialMonth);
  const [picked, setPicked] = useState<string>();
  useEffect(() => setMonth(initialMonth), [initialMonth]);
  const idx = months.indexOf(month);
  const [y, mo] = month.split('-').map(Number);
  const firstDow = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(); // 0 = Sunday
  const daysIn = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const byDay = new Map(matches.map((m) => [dayKey(m.kickoff), m]));
  const today = dayKey(new Date().toISOString());
  const sel = picked ? byDay.get(picked) : undefined;
  const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: daysIn }, (_, i) => i + 1)];
  return (
    <section className="card cal">
      <div className="cal-head">
        <button className="cal-nav" disabled={idx <= 0} onClick={() => { setMonth(months[idx - 1]); setPicked(undefined); }} aria-label="החודש הקודם"><ChevronRight size={18} /></button>
        <b>{monthLabel(month)}</b>
        <button className="cal-nav" disabled={idx < 0 || idx >= months.length - 1} onClick={() => { setMonth(months[idx + 1]); setPicked(undefined); }} aria-label="החודש הבא"><ChevronLeft size={18} /></button>
      </div>
      <div className="cal-dow">{['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="cal-grid">
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />;
          const key = `${month}-${String(d).padStart(2, '0')}`;
          const m = byDay.get(key);
          const o = m && outcome(m);
          const cls = ['cal-day', m ? `has ${o ?? (m.status === 'live' ? 'live' : 'next')}` : '', key === today ? 'today' : '', key === picked ? 'picked' : ''].join(' ');
          return m ? (
            <button key={key} className={cls} onClick={() => setPicked(key === picked ? undefined : key)}>
              <span className="cal-num">{d}</span>
              <Crest m={m} size={22} />
              <span className="cal-sc" dir="ltr">{o || m.status === 'live' ? `${m.opponentGoals ?? 0}–${m.barcaGoals ?? 0}` : formatTime(m.kickoff)}</span>
            </button>
          ) : (
            <span key={key} className={cls}>{d}</span>
          );
        })}
      </div>
      <div className="cal-legend">
        <span><i className="win" />ניצחון</span><span><i className="draw" />תיקו</span><span><i className="loss" />הפסד</span><span><i className="next" />משחק קרוב</span>
      </div>
      {sel ? <Row m={sel} /> : <div className="small" style={{ textAlign: 'center', marginTop: 10 }}>לחיצה על יום עם משחק מציגה את פרטיו</div>}
    </section>
  );
}

export function Matches({ data }: { data: SiteData }) {
  const [tab, setTab] = useState<'results' | 'fixtures'>('results');
  const [comp, setComp] = useState<string>('הכול');
  const [view, setViewState] = useState<'list' | 'calendar'>(readView);
  const setView = (v: 'list' | 'calendar') => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      // private mode – just don't remember
    }
  };

  // All friendly tournaments (Gamper trophy, club friendlies…) share one chip.
  const group = (c: string) => (isFriendly(c) ? 'ידידות' : c);
  const competitions = ['הכול', ...new Set(data.matches.map((m) => group(m.competition)))];
  const inComp = data.matches.filter((m) => comp === 'הכול' || group(m.competition) === comp);
  const results = inComp.filter((m) => m.status !== 'scheduled').sort((a, b) => b.kickoff.localeCompare(a.kickoff));
  const fixtures = inComp.filter((m) => m.status === 'scheduled').sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  const list = tab === 'results' ? results : fixtures;

  const finished = results.filter((m) => m.status === 'finished');
  const count = (o: string) => finished.filter((m) => outcome(m) === o).length;
  const goalsFor = finished.reduce((s, m) => s + (m.barcaGoals ?? 0), 0);
  const goalsAgainst = finished.reduce((s, m) => s + (m.opponentGoals ?? 0), 0);
  const pct = (n: number) => (finished.length ? Math.round((n / finished.length) * 100) : 0);

  // Group by month, keeping the list order; the first two months start open.
  const groups: { month: string; matches: Match[] }[] = [];
  for (const m of list) {
    const k = monthKey(m.kickoff);
    if (groups.at(-1)?.month !== k) groups.push({ month: k, matches: [] });
    groups.at(-1)!.matches.push(m);
  }
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const isOpen = (month: string, i: number) => toggled[`${tab}:${month}`] ?? i < 2;

  const calMonth = list[0] ? monthKey(list[0].kickoff) : monthKey(new Date().toISOString());

  return (
    <main className="page">
      <h1 className="page-title">משחקים</h1>

      <div className="tabs">
        <button className={tab === 'results' ? 'active' : ''} onClick={() => setTab('results')}>תוצאות</button>
        <button className={tab === 'fixtures' ? 'active' : ''} onClick={() => setTab('fixtures')}>לוח משחקים</button>
      </div>

      <div className="mv-row">
        <div className="chips">
          {competitions.map((c) => (
            <button key={c} className={c === comp ? 'chip active' : 'chip'} onClick={() => setComp(c)}>{c}</button>
          ))}
        </div>
        <div className="mv-switch" role="group" aria-label="תצוגה">
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>רשימה</button>
          <button className={view === 'calendar' ? 'on' : ''} onClick={() => setView('calendar')}>📅</button>
        </div>
      </div>

      {tab === 'results' && finished.length > 0 && (
        <section className="card ms">
          <div className="ms-tiles">
            <div><b>{finished.length}</b><span>משחקים</span></div>
            <div><b dir="ltr">{goalsAgainst}–{goalsFor}</b><span>שערים</span></div>
            <div><b className="win-text">{pct(count('win'))}%</b><span>ניצחונות</span></div>
          </div>
          <div className="pv-bar">
            <i className="win" style={{ width: `${pct(count('win'))}%` }} />
            <i className="draw" style={{ width: `${pct(count('draw'))}%` }} />
            <i className="loss" style={{ width: `${pct(count('loss'))}%` }} />
          </div>
          <div className="pv-legend">
            <span className="win-text">{count('win')} ניצחונות</span>
            <span className="draw-text">{count('draw')} תיקו</span>
            <span className="loss-text">{count('loss')} הפסדים</span>
          </div>
        </section>
      )}

      {list.length === 0 && <div className="card soon">אין משחקים להצגה</div>}

      {list.length > 0 && view === 'calendar' && <Calendar matches={inComp} initialMonth={calMonth} />}

      {view === 'list' &&
        groups.map((g, i) => (
          <MonthGroup
            key={`${tab}:${g.month}`}
            month={g.month}
            matches={g.matches}
            open={isOpen(g.month, i)}
            onToggle={() => setToggled((t) => ({ ...t, [`${tab}:${g.month}`]: !isOpen(g.month, i) }))}
          />
        ))}
    </main>
  );
}
