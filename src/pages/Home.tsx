import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import type { CompetitionTables, Leader, Match, SiteData } from '../data/types';
import { useJson } from '../data/useJson';
import { asset } from '../data/useSiteData';
import { todayInHistory } from '../data/history';
import { Header } from '../components/Header';
import { useLiveNews } from '../data/liveNews';
import {
  formatDate,
  formatTime,
  formatWeekday,
  outcome,
  outcomeLabel,
  pad2,
  splitCountdown,
  timeAgo,
} from '../lib/format';

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const byKickoff = (a: Match, b: Match) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime();

const Crest = ({ src, fallback }: { src?: string; fallback?: string }) =>
  src || fallback ? <img className="b-crest" src={asset(src) ?? fallback} alt="" /> : <span className="b-crest crest-ph" />;

function NextMatch({ match, crest }: { match: Match; crest?: string }) {
  const now = useNow(1000);
  const { days, hours, minutes, seconds } = splitCountdown(new Date(match.kickoff).getTime() - now);
  const live = match.status === 'live';
  const ours = `${import.meta.env.BASE_URL}icons/crest.svg`;
  return (
    <Link to={`/matches/${match.id}`} className="b-next card-link">
      <div className="b-label">
        {live ? (
          <span className="live-badge"><span className="live-dot" /> עכשיו {match.minute ? `${match.minute}׳` : ''}</span>
        ) : (
          <><i />המשחק הקרוב · {match.competition}{match.round ? ` · ${match.round}` : ''}</>
        )}
      </div>
      <div className="b-vs">
        <div className="b-team"><Crest src={crest} fallback={ours} /><span>ברצלונה</span></div>
        <div className="b-mid">
          {live ? (
            <b dir="ltr">{match.opponentGoals ?? 0}–{match.barcaGoals ?? 0}</b>
          ) : (
            <>
              <b>{formatTime(match.kickoff)}</b>
              <span>{formatWeekday(match.kickoff)} {formatDate(match.kickoff)}</span>
            </>
          )}
        </div>
        <div className="b-team"><Crest src={match.opponent.crest} /><span>{match.opponent.name}</span></div>
      </div>
      {!live && (
        <div className="b-countdown" aria-label="ספירה לאחור">
          <div><b>{pad2(days)}</b><span>ימים</span></div>
          <div><b>{pad2(hours)}</b><span>שעות</span></div>
          <div><b>{pad2(minutes)}</b><span>דקות</span></div>
          <div><b>{pad2(seconds)}</b><span>שניות</span></div>
        </div>
      )}
      {match.venue && <div className="b-foot">{match.venue}</div>}
    </Link>
  );
}

function LastMatch({ match, crest }: { match: Match; crest?: string }) {
  const o = outcome(match);
  return (
    <Link to={`/matches/${match.id}`} className="g card-link">
      <div className="b-label"><i />המשחק האחרון</div>
      {/* Scoreboard: Barcelona on the right, each score next to its team */}
      <div className="b-board">
        <Crest src={crest} fallback={`${import.meta.env.BASE_URL}icons/crest.svg`} />
        <span className="b-board-score" dir="ltr">{match.opponentGoals}–{match.barcaGoals}</span>
        <Crest src={match.opponent.crest} />
      </div>
      <div className="small b-board-meta">{match.competition} · {formatDate(match.kickoff)}</div>
      {o && <div className={`b-result-bar ${o}`} aria-label={outcomeLabel[o]} />}
    </Link>
  );
}

// Mini league table: Barcelona and the team right above (or below, when we lead), with the gap.
function LeagueMini({ table, fallback }: { table?: CompetitionTables; fallback?: SiteData['standings'][number] }) {
  const rows = table?.rows ?? [];
  const i = rows.findIndex((r) => r.barca);
  if (i < 0) {
    if (!fallback) return null;
    return (
      <Link to="/tables" className="g card-link">
        <div className="b-label"><i />{fallback.competition}</div>
        <div className="b-num gold">{fallback.position}</div>
        <div className="small">מקום · {fallback.points} נק׳</div>
      </Link>
    );
  }
  const us = rows[i];
  const other = i === 0 ? rows[1] : rows[i - 1];
  const pair = [us, other].filter(Boolean).sort((a, b) => a.position - b.position);
  const gap = other ? us.points - other.points : 0;
  return (
    <Link to="/tables" className="g card-link b-mt">
      <div className="b-label"><i />{table!.competition}</div>
      <div className="b-mt-rows">
        {pair.map((r) => (
          <div key={r.position} className={`b-mt-row${r.barca ? ' me' : ''}`}>
            <span className="b-mt-pos">{r.position}</span>
            <span className="b-mt-team">{r.barca ? 'ברצלונה' : r.team}</span>
            <b>{r.points}</b>
          </div>
        ))}
      </div>
      {other && (
        <div className={`b-gap ${gap > 0 ? 'up' : gap < 0 ? 'down' : ''}`}>
          {gap > 0 ? `▲ ${gap} נק׳ פער` : gap < 0 ? `▼ ${-gap} נק׳ מאחור` : 'שוויון בנקודות'}
        </div>
      )}
    </Link>
  );
}

const ringLetter = { win: 'נ', draw: 'ת', loss: 'ה' } as const;

function Form({ matches }: { matches: Match[] }) {
  return (
    <section className="g full">
      <div className="b-label"><i />כושר · {matches.length} המשחקים האחרונים</div>
      <div className="b-form">
        {[...matches].reverse().map((m) => {
          const o = outcome(m)!;
          return (
            <Link key={m.id} to={`/matches/${m.id}`} className={`b-form-item ${o}`}>
              <b>{ringLetter[o]}</b>
              <span dir="ltr">{m.opponentGoals}–{m.barcaGoals}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function LeaderCard({ leader, title }: { leader: Leader; title: string }) {
  const photo = asset(leader.photo);
  return (
    <Link to={`/players/${leader.playerId}`} className="g card-link">
      <div className="b-label"><i />{title}</div>
      <div className="b-lead">
        <div>
          <div className="b-num">{leader.value}</div>
          <div className="small">{leader.name}</div>
        </div>
        <span className="b-avatar">{photo ? <img src={photo} alt={leader.name} /> : <User size={26} />}</span>
      </div>
    </Link>
  );
}

export function Home({ data }: { data: SiteData }) {
  const tables = useJson<CompetitionTables[]>('tables.json');
  const leagueTable = tables?.find((t) => t.rows.length > 0 && t.competition === data.standings[0]?.competition) ?? tables?.find((t) => t.rows.length > 0);
  const homeNews = (useLiveNews(data.news) ?? []).filter((n) => n.hasText ?? Boolean(n.text)).slice(0, 3);
  const sorted = [...data.matches].sort(byKickoff);
  const next = sorted.find((m) => m.status !== 'finished');
  const played = sorted.filter((m) => m.status === 'finished').reverse();
  const last = played[0];

  return (
    <>
      <Header updatedAt={data.updatedAt} crest={data.crest} />
      {data.isSample && <div className="sample-banner">⚠️ נתוני דוגמה – הנתונים האמיתיים יחוברו בהמשך</div>}
      <main className="page">
        <div className="bento">
        {next && <NextMatch match={next} crest={data.crest} />}
        {last && <LastMatch match={last} crest={data.crest} />}
        {(leagueTable || data.standings[0]) && <LeagueMini table={leagueTable} fallback={data.standings[0]} />}
        {data.topScorer && <LeaderCard leader={data.topScorer} title="מלך השערים" />}
        {data.topAssister && <LeaderCard leader={data.topAssister} title="מלך הבישולים" />}
        {played.length > 0 && <Form matches={played.slice(0, 5)} />}

        {data.standings.length > 1 && (
          <section className="g full">
            <div className="b-label"><i />המקום שלנו</div>
            {data.standings.map((s) => (
              <div key={s.competition} className="b-stand">
                <span>{s.competition}</span>
                <span className="small">{s.played ? `${s.played} מש׳ · ` : ''}{s.points} נק׳</span>
                <b className="gold">{s.position}</b>
              </div>
            ))}
            <Link to="/tables" className="more">לטבלאות ›</Link>
          </section>
        )}

        {(() => {
          const h = todayInHistory();
          return h ? (
            <Link to="/history" className="g full card-link">
              <div className="b-label"><i />{h.today ? 'היום בהיסטוריה' : 'בקרוב בהיסטוריה'}</div>
              <div className="b-hist"><b>{h.year}</b><span>{h.text}</span></div>
              <div className="small">{h.date}/{h.year}</div>
            </Link>
          ) : null;
        })()}

        {homeNews.length > 0 && (
        <section className="g full">
          <div className="b-label"><i />חדשות אחרונות</div>
          {homeNews.map((n) => (
            <Link key={n.id} to={`/news/${n.id}`} className="news-item">
              <div className="news-thumb">{n.image && <img src={n.image} alt="" loading="lazy" referrerPolicy="no-referrer" />}</div>
              <div>
                <div className="news-title">{n.title}</div>
                <div className="small">{n.media === 'video' ? '🎬 ' : ''}טלגרם · {timeAgo(n.publishedAt)}</div>
              </div>
            </Link>
          ))}
          <Link to="/news" className="more">לכל החדשות ›</Link>
        </section>
        )}
        </div>

        <div className="footer-note">אתר מעריצים אישי ולא רשמי · אין קשר ל-FC Barcelona<br />גרסה: {__BUILT_AT__}</div>
      </main>
    </>
  );
}
