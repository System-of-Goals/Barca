import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Star, User } from 'lucide-react';
import type { CareerSpell, Player, Squad } from '../data/types';
import { asset } from '../data/useSiteData';
import { useJson } from '../data/useJson';
import { formatDate } from '../lib/format';
import { contractFor, contractSources } from '../data/contracts';
import { honoursFor, honoursSource } from '../data/honours';
import { storyFor, storiesSource } from '../data/stories';
import { coachInfo } from '../data/coach';
import { outcome } from '../lib/format';
import { Money } from './Budget';
import { useSiteData } from '../data/useSiteData';

const GROUPS = [
  { key: 'שוער', title: '🧤 שוערים' },
  { key: 'מגן', title: '🛡 הגנה' },
  { key: 'קשר', title: '⚙️ קישור' },
  { key: 'חלוץ', title: '⚡ התקפה' },
];

function Photo({ p, className }: { p: Player; className: string }) {
  const src = asset(p.photo);
  return <div className={className}>{src ? <img src={src} alt={p.name} /> : <User size={32} />}</div>;
}

export function SquadPage() {
  const squad = useJson<Squad>('players.json');
  const [filter, setFilter] = useState('הכול');

  if (squad === undefined) return <main className="page"><h1 className="page-title">הסגל</h1><div className="soon">טוען…</div></main>;
  if (!squad) return <main className="page"><h1 className="page-title">הסגל</h1><div className="card soon">הסגל יופיע בעדכון הבא</div></main>;

  const groups = filter === 'out' ? [] : GROUPS.filter((g) => filter === 'הכול' || g.key === filter);
  const out = squad.players.filter((p) => p.unavailable);
  const others = squad.players.filter((p) => !GROUPS.some((g) => g.key === p.position));

  return (
    <main className="page">
      <h1 className="page-title">הסגל</h1>
      <div className="chips">
        {['הכול', ...GROUPS.map((g) => g.key)].map((c) => (
          <button key={c} className={c === filter ? 'chip active' : 'chip'} onClick={() => setFilter(c)}>
            {c === 'הכול' ? c : GROUPS.find((g) => g.key === c)!.title.split(' ')[1]}
          </button>
        ))}
        {out.length > 0 && (
          <button className={filter === 'out' ? 'chip active chip-out' : 'chip chip-out'} onClick={() => setFilter('out')}>
            🚑 לא זמינים <span className="chip-count">{out.length}</span>
          </button>
        )}
      </div>

      {filter === 'out' && (
        <section className="card">
          <div className="b-label missing-label"><i />לא זמינים · {out.length}</div>
          <div className="out-grid">
            {out.map((p) => {
              const u = p.unavailable!;
              const sus = u.kind !== 'injury';
              return (
                <Link key={p.id} to={`/players/${p.id}`} className="out-card">
                  <span className="out-av">
                    <Photo p={p} className="out-photo" />
                    <span className="ms-ic">{sus ? '🟥' : '🩹'}</span>
                    {p.number !== undefined && <span className="out-num">{p.number}</span>}
                  </span>
                  <b>{p.name}</b>
                  <span className={`miss-tag ${sus ? 'sus' : 'inj'}`}>{u.reason ?? (sus ? 'השעיה' : 'פציעה')}</span>
                  {u.expectedReturn && <span className="small">חוזר: {u.expectedReturn}</span>}
                  {p.season && p.season.apps > 0 && <span className="out-season">{p.season.apps} מש׳ · {p.season.goals} ש׳ · {p.season.assists} ב׳</span>}
                </Link>
              );
            })}
          </div>
          {squad.unavailableSource && (
            <div className="small" style={{ marginTop: 10 }}>
              לפי {squad.unavailableSource.upcoming ? 'רשימת החסרים למשחק הקרוב' : 'המשחק האחרון'}
              {squad.unavailableSource.opponent ? ` מול ${squad.unavailableSource.opponent}` : ''} ({formatDate(squad.unavailableSource.date)})
            </div>
          )}
        </section>
      )}

      {squad.coach && filter === 'הכול' && (
        <Link to="/coach" className="card coach card-link">
          <Photo p={squad.coach} className="coach-photo" />
          <div>
            <div className="small">המאמן</div>
            <div className="leader-name">{squad.coach.fullName}</div>
            {squad.coach.nationality && <div className="small">{squad.coach.nationality}</div>}
          </div>
          <span className="coach-more">לדף המאמן ›</span>
        </Link>
      )}

      {groups.map((g) => {
        const list = squad.players.filter((p) => p.position === g.key);
        if (!list.length) return null;
        return (
          <section key={g.key}>
            <h2 className="month">{g.title}</h2>
            <div className="squad-grid">
              {list.map((p) => (
                <Link key={p.id} to={`/players/${p.id}`} className="player-card">
                  <Photo p={p} className="player-photo" />
                  <span className="player-num">{p.number ?? ''}</span>
                  {p.unavailable && <span className="player-flag" title={p.unavailable.reason}>{p.unavailable.kind === 'injury' ? '🩹' : '🟥'}</span>}
                  <span className="player-name">{p.name}</span>
                  {p.season && p.season.apps > 0 && (
                    <span className="small">{p.season.apps} מש׳ · {p.season.goals} ש׳</span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {filter === 'הכול' && others.length > 0 && (
        <section>
          <h2 className="month">🧑‍💼 צוות מקצועי</h2>
          <div className="squad-grid">
            {others.map((p) => (
              <Link key={p.id} to={`/players/${p.id}`} className="player-card">
                <Photo p={p} className="player-photo" />
                <span className="player-num">{p.number ?? ''}</span>
                <span className="player-name">{p.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Spell({ c }: { c: CareerSpell }) {
  const years = c.from ? `${c.from} – ${c.to ?? 'היום'}` : '';
  return (
    <div className="spell">
      <span className={`spell-dot ${c.to ? '' : 'now'}`} />
      <div className="spell-main">
        <div className="spell-team">{c.team}{c.loan && <span className="small"> (השאלה)</span>}</div>
        <div className="small">
          <bdi>{years}</bdi>
          {c.apps !== undefined && ` · ${c.apps} משחקים`}
          {c.goals !== undefined && ` · ${c.goals} שערים`}
        </div>
      </div>
    </div>
  );
}

function StatTile({ value, label, star }: { value: string | number; label: string; star?: boolean }) {
  return (
    <div className="stat-tile">
      <div className="stat-tile-num">{value}{star && <Star size={14} fill="currentColor" />}</div>
      <div className="stat-tile-label">{label}</div>
    </div>
  );
}

// Keeps "×3" reading correctly inside Hebrew text.
const Times = ({ text }: { text: string }) => (
  <>{text.split(/(×\d+)/).map((part, i) => (/^×\d+$/.test(part) ? <bdi key={i} dir="ltr">{part}</bdi> : part))}</>
);

export function PlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const squad = useJson<Squad>('players.json');
  const [tab, setTab] = useState<'season' | 'career' | 'titles' | 'contract' | 'story'>('season');
  const [hTab, setHTab] = useState<'team' | 'personal'>('team');
  const site = useSiteData();

  if (squad === undefined) return <main className="page"><div className="soon">טוען…</div></main>;
  const p = squad?.players.find((x) => x.id === id) ?? (squad?.coach?.id === id ? squad?.coach : undefined);
  if (!p) {
    return (
      <main className="page">
        <h1 className="page-title">השחקן לא נמצא</h1>
        <Link to="/squad" className="more">לסגל ›</Link>
      </main>
    );
  }
  const s = p.season;

  return (
    <main className="page player-page">
      <button className="back" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/squad'))}>
        <ChevronRight size={20} /> חזרה
      </button>

      <section className="player-hero">
        <div className="player-hero-top">
          <Photo p={p} className="player-hero-photo" />
          <div className="player-hero-num">{p.number ?? ''}</div>
        </div>
        <div className="player-hero-text">
          <h1>{p.fullName}</h1>
          <div>{[p.detailedPosition ?? p.position, p.age ? `גיל ${p.age}` : '', p.nationality].filter(Boolean).join(' · ')}</div>
          {p.height ? <div className="small" style={{ color: '#fff', opacity: 0.8 }}>גובה {p.height} ס״מ</div> : null}
          {p.unavailable && (
            <div className={`unavailable ${p.unavailable.kind}`}>
              {p.unavailable.kind === 'injury' ? '🩹' : '🟥'} {p.unavailable.reason ?? (p.unavailable.kind === 'injury' ? 'פצוע' : 'מושעה')}
              {p.unavailable.expectedReturn && <> · צפוי לחזור: {p.unavailable.expectedReturn}</>}
            </div>
          )}
        </div>
      </section>

      <div className="stat-tiles">
        <StatTile value={s?.apps ?? 0} label="משחקים" />
        <StatTile value={s?.goals ?? 0} label="שערים" />
        <StatTile value={s?.assists ?? 0} label="בישולים" />
        <StatTile value={s?.rating ? s.rating.toFixed(1) : '–'} label="ציון ממוצע" star />
      </div>

      <div className="tabs">
        <button className={tab === 'season' ? 'active' : ''} onClick={() => setTab('season')}>העונה</button>
        <button className={tab === 'career' ? 'active' : ''} onClick={() => setTab('career')}>קריירה</button>
        <button className={tab === 'titles' ? 'active' : ''} onClick={() => setTab('titles')}>תארים</button>
        <button className={tab === 'contract' ? 'active' : ''} onClick={() => setTab('contract')}>חוזה</button>
        <button className={tab === 'story' ? 'active' : ''} onClick={() => setTab('story')}>הסיפור</button>
      </div>

      {tab === 'season' && (
        <section className="card">
          <h2 className="card-title">כל הטורנירים</h2>
          {s ? (
            <div className="season-grid">
              <span>הרכב פותח</span><b>{s.starts}</b>
              <span>דקות</span><b>{s.minutes.toLocaleString('he-IL')}</b>
              <span>🟨 צהובים</span><b>{s.yellow}</b>
              <span>🟥 אדומים</span><b>{s.red}</b>
            </div>
          ) : (
            <div className="soon">עוד לא שיחק העונה</div>
          )}
          {(p.byCompetition ?? []).length > 0 && (
            <>
              <h2 className="card-title" style={{ marginTop: 14 }}>לפי טורניר</h2>
              {p.byCompetition!.map((c) => (
                <div key={c.competition} className="stand-row">
                  <span className="stand-comp">{c.competition}</span>
                  <span className="small">{c.apps} מש׳ · {c.goals} ש׳ · {c.assists} ב׳{c.rating ? ` · ⭐ ${c.rating.toFixed(1)}` : ''}</span>
                </div>
              ))}
            </>
          )}
        </section>
      )}
      {tab === 'career' && (
        <section className="card">
          {p.career?.length ? (
            <>
              <h2 className="card-title">מועדונים</h2>
              <div className="timeline">{p.career.filter((c) => !c.national).reverse().map((c, i) => <Spell key={i} c={c} />)}</div>
              {p.career.some((c) => c.national) && (
                <>
                  <h2 className="card-title" style={{ marginTop: 14 }}>נבחרות</h2>
                  <div className="timeline">{p.career.filter((c) => c.national).reverse().map((c, i) => <Spell key={i} c={c} />)}</div>
                </>
              )}
              <div className="small" style={{ marginTop: 10 }}>מקור: ויקיפדיה (Wikidata). מספרי המשחקים מופיעים רק כשהם קיימים במקור.</div>
            </>
          ) : (
            <div className="soon">לא נמצא מידע על הקריירה של השחקן בוויקיפדיה</div>
          )}
        </section>
      )}

      {tab === 'titles' && (() => {
        const h = honoursFor(p.number);
        return (
          <>
            <div className="chips">
              <button className={hTab === 'team' ? 'chip active' : 'chip'} onClick={() => setHTab('team')}>🏆 תארים קבוצתיים</button>
              <button className={hTab === 'personal' ? 'chip active' : 'chip'} onClick={() => setHTab('personal')}>⭐ תארים אישיים</button>
            </div>

            {hTab === 'team' && (
              <section className="card">
                {h ? (
                  <>
                    {h.note && <div className="small" style={{ marginBottom: 8 }}>{h.note}</div>}
                    {h.team.length === 0 && <div className="soon">עוד לא זכה בתארים בקבוצה בוגרת</div>}
                    {h.team.map((g) => (
                      <div key={g.with} className="honour-group">
                        <h2 className={`card-title honour-with ${g.kind}`}>
                          {g.kind === 'barca' ? '🔵🔴 עם ברצלונה' : g.kind === 'national' ? `🌍 עם ${g.with}` : `🏟️ עם ${g.with}`}
                          {g.kind !== 'barca' && <span className="honour-tag">{g.kind === 'national' ? 'נבחרת' : 'קבוצה קודמת'}</span>}
                        </h2>
                        {g.items.map((t) => <div key={t} className="honour-item">🏆 <Times text={t} /></div>)}
                      </div>
                    ))}
                  </>
                ) : p.titles?.length ? (
                  <>
                    <h2 className="card-title">🔵🔴 עם ברצלונה</h2>
                    {p.titles.map((t) => <div key={t.competition} className="honour-item">🏆 {t.competition} ×{t.seasons.length} · <bdi dir="ltr">{t.seasons.join(' · ')}</bdi></div>)}
                  </>
                ) : (
                  <div className="soon">עוד לא זכה בתארים</div>
                )}
              </section>
            )}

            {hTab === 'personal' && (
              <section className="card">
                {h ? (
                  h.personal.length ? h.personal.map((a) => <div key={a} className="honour-item">⭐ <Times text={a} /></div>) : <div className="soon">אין פרס אישי מרכזי</div>
                ) : p.awards?.length ? (
                  p.awards.map((a, i) => <div key={i} className="honour-item">⭐ {a.name}{a.year ? ` · ${a.year}` : ''}</div>)
                ) : (
                  <div className="soon">אין פרס אישי מרכזי</div>
                )}
              </section>
            )}

            {h && (
              <div className="small" style={{ textAlign: 'center' }}>
                מקור: <a href={honoursSource.url} target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>{honoursSource.name} ↗</a> · עודכן {honoursSource.updated}
              </div>
            )}
          </>
        );
      })()}
      {tab === 'story' && (() => {
        const st = storyFor(p.number);
        if (!st) return <section className="card soon">עוד אין סיפור רקע לשחקן הזה</section>;
        return (
          <>
            <div className="story-born">🎂 נולד ב-{st.born}</div>
            <section className="card story">
              <h2 className="card-title">🏡 ילדות ומשפחה</h2>
              {st.childhood.map((t, i) => <p key={i}>{t}</p>)}
            </section>
            <section className="card story">
              <h2 className="card-title">🛤️ הדרך לברצלונה</h2>
              {st.path.map((t, i) => <p key={i}>{t}</p>)}
            </section>
            <section className="card story">
              <h2 className="card-title">❤️ חיים אישיים</h2>
              <p>{st.personal}</p>
            </section>
            <section className="card story">
              <h2 className="card-title">⚽ סגנון משחק</h2>
              <p>{st.style}</p>
            </section>
            <div className="small" style={{ textAlign: 'center' }}>
              מקור: {storiesSource.name} · עודכן {storiesSource.updated}. מידע על חיים אישיים מבוסס על פרסומים ועשוי להיות חלקי.
            </div>
          </>
        );
      })()}
      {tab === 'contract' && (() => {
        const c = contractFor(p.number);
        const rate = site?.eurIls;
        return (
          <>
            <section className="card">
              <h2 className="card-title">💶 שכר (הערכה, ברוטו)</h2>
              {c ? (
                <>
                  <div className="budget-row"><span>שכר קבוע לשנה</span><Money m={c.fixed} rate={rate} big /></div>
                  <div className="budget-row">
                    <span>לשבוע</span>
                    <span className="money"><b>€{c.weekly.toLocaleString('en-US')}</b>{rate && <span className="small"> · כ-₪{Math.round(c.weekly * rate).toLocaleString('en-US')}</span>}</span>
                  </div>
                  <div className="budget-row"><span>כולל בונוסים, לשנה</span><Money m={c.total} rate={rate} /></div>
                  <div className="small">
                    <a href={contractSources.salaries.url} target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>{contractSources.salaries.name} ↗</a> · עודכן {contractSources.updated}
                  </div>
                </>
              ) : (
                <div className="soon">לא נמצאה הערכת שכר לשחקן הזה</div>
              )}
            </section>
            {c && (
              <section className="card">
                <h2 className="card-title">📝 חוזה</h2>
                <div className="budget-row"><span>החוזה עד</span><b>{c.until}</b></div>
                <div className="budget-row"><span>הצטרף לברצלונה</span><b>{c.joined}</b></div>
                <div className="budget-row"><span>הגיע מ</span><b>{c.from}</b></div>
                <div className="small">
                  <a href={contractSources.value.url} target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>{contractSources.value.name} ↗</a> · עודכן {contractSources.updated}
                </div>
              </section>
            )}
            {c && (
              <section className="card">
                <h2 className="card-title">📈 שווי שוק</h2>
                <div className="budget-row"><span>שווי מוערך</span><Money m={c.value} rate={rate} big /></div>
                <div className="small">
                  <a href={contractSources.value.url} target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>{contractSources.value.name} ↗</a> · עודכן {contractSources.updated}
                </div>
              </section>
            )}
            <div className="small" style={{ textAlign: 'center' }}>ברצלונה לא מפרסמת שכר שחקנים – אלה הערכות.</div>
            <Link to="/budget" className="more">לדף התקציב ›</Link>
          </>
        );
      })()}

      {p.wikipedia && (
        <a className="more" href={p.wikipedia} target="_blank" rel="noreferrer" style={{ textAlign: 'center' }}>לערך בוויקיפדיה ↗</a>
      )}
    </main>
  );
}

export function CoachPage() {
  const squad = useJson<Squad>('players.json');
  const site = useSiteData();
  const navigate = useNavigate();
  if (squad === undefined) return <main className="page"><div className="soon">טוען…</div></main>;
  const c = squad?.coach;
  if (!c) return <main className="page"><h1 className="page-title">המאמן</h1><div className="card soon">פרטי המאמן יופיעו בעדכון הבא</div></main>;
  const official = (site?.matches ?? []).filter((m) => m.status === 'finished' && !/ידידות|גאמפר/.test(m.competition));
  const n = (o: string) => official.filter((m) => outcome(m) === o).length;
  const pct = (x: number) => (official.length ? Math.round((x / official.length) * 100) : 0);
  const gf = official.reduce((a, m) => a + (m.barcaGoals ?? 0), 0);
  const ga = official.reduce((a, m) => a + (m.opponentGoals ?? 0), 0);
  const top = c.formations?.[0];
  const totalF = (c.formations ?? []).reduce((a, f) => a + f.games, 0);
  return (
    <main className="page">
      <button className="back" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/squad'))}>
        <ChevronRight size={20} /> הסגל
      </button>
      <section className="card coach-hero">
        <Photo p={c} className="coach-hero-photo" />
        <span className="coach-role">המאמן</span>
        <h1 className="coach-name">{c.fullName}</h1>
        <div className="small" dir="ltr">{coachInfo.nameLatin}</div>
        <div className="coach-tags">
          {c.nationality && <span>{c.nationality}</span>}
          {c.age ? <span>גיל {c.age}</span> : null}
          <span>בברצלונה מאז {coachInfo.since}</span>
        </div>
      </section>

      {official.length > 0 && (
        <section className="card">
          <div className="b-label"><i />העונה</div>
          <div className="us-tiles">
            <div><b>{official.length}</b><span>משחקים</span></div>
            <div><b className="win-text">{n('win')}</b><span>ניצחונות</span></div>
            <div><b>{n('draw')}</b><span>תיקו</span></div>
            <div><b className="loss-text">{n('loss')}</b><span>הפסדים</span></div>
          </div>
          <div className="pv-bar">
            <i className="win" style={{ width: `${pct(n('win'))}%` }} />
            <i className="draw" style={{ width: `${pct(n('draw'))}%` }} />
            <i className="loss" style={{ width: `${pct(n('loss'))}%` }} />
          </div>
          <div className="small" style={{ textAlign: 'center' }}>{pct(n('win'))}% ניצחונות · שערים <bdi dir="ltr">{gf}:{ga}</bdi> · משחקים רשמיים</div>
        </section>
      )}

      <section className="card">
        <div className="b-label"><i />תארים</div>
        {coachInfo.titles.map((g) => (
          <div key={g.with}>
            <div className="pv-sub">{g.kind === 'barca' ? '🔵🔴' : g.kind === 'national' ? '🌍' : '🏟️'} עם {g.with}</div>
            {g.items.map((t) => (
              <div key={t.name} className="coach-title">
                <span className="coach-title-n">{t.seasons.length}</span>
                <div><b>{t.name}</b><div className="small">{t.seasons.map((x, i) => <span key={x}>{i ? ' · ' : ''}<bdi dir="ltr">{x}</bdi></span>)}</div></div>
              </div>
            ))}
          </div>
        ))}
      </section>

      {top && (
        <section className="card">
          <div className="b-label"><i />מערך מועדף העונה</div>
          <div className="coach-form">
            <b dir="ltr">{top.formation}</b>
            <span className="small">ב-{top.games} מתוך {totalF} משחקים</span>
          </div>
          {(c.formations ?? []).length > 1 && (
            <div className="small" style={{ marginTop: 6 }}>
              גם: {c.formations!.slice(1).map((f, i) => <span key={f.formation}>{i ? ' · ' : ''}<bdi dir="ltr">{f.formation}</bdi> ({f.games})</span>)}
            </div>
          )}
        </section>
      )}

      <section className="card">
        <div className="b-label"><i />קריירה כמאמן</div>
        <div className="timeline">
          {coachInfo.career.map((x, i) => (
            <div key={i} className="spell">
              <span className={`spell-dot ${x.now ? 'now' : ''}`} />
              <div className="spell-main">
                <div className="spell-team">{x.team}</div>
                <div className="small"><bdi>{x.years}</bdi>{x.role ? ` · ${x.role}` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="small" style={{ textAlign: 'center' }}>{coachInfo.note}</div>
    </main>
  );
}
