import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useJson } from '../data/useJson';
import { asset } from '../data/useSiteData';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  chapters,
  clasico,
  coaches,
  greatSeasons,
  legends,
  masia,
  masiaGraduates,
  stadium,
  titles,
  titlesAsOf,
  todayInHistory,
} from '../data/history';
import { colourTheories, founders, foundingLead, gamper, idTiles, membersGrowth } from '../data/founding';
import { bigMoments, eras, leagueTitleYears, moodLabel, type Era } from '../data/eras';
import { legendStories, legendStoriesSource } from '../data/legendStories';
import { legendHonours, legendHonoursNote } from '../data/legendHonours';

const Paragraphs = ({ items }: { items: string[] }) => (
  <section className="card prose">{items.map((t, i) => <p key={i}>{t}</p>)}</section>
);

function Legends() {
  const photos = useJson<Record<string, { photo: string; credit: string }>>('legends.json');
  return (
    <section className="card">
      {legends.map((l, i) => {
        const ph = photos?.[i];
        return (
          <Link key={l.name} to={`/history/legends/${i + 1}`} className="legend-row legend-link">
            {ph ? (
              <span className="legend-photo"><img src={asset(ph.photo)} alt={l.name} loading="lazy" /></span>
            ) : (
              <span className="legend-num">{i + 1}</span>
            )}
            <div className="legend-body">
              <div className="spell-team">{l.name} <span className="small">· <bdi dir="ltr">{l.years}</bdi></span></div>
              <div className="history-text">{l.text}</div>
              <span className="legend-more">לסיפור המלא ›</span>
            </div>
          </Link>
        );
      })}
      <div className="small" style={{ marginTop: 8 }}>לחיצה על אגדה פותחת את הסיפור המלא. תמונות: ויקישיתוף (Wikimedia Commons).</div>
    </section>
  );
}

export function LegendPage() {
  const { n } = useParams();
  const navigate = useNavigate();
  const photos = useJson<Record<string, { photo: string; credit: string }>>('legends.json');
  const i = Number(n) - 1;
  const l = legends[i];
  const st = legendStories[i];
  if (!l || !st) return <main className="page"><h1 className="page-title">האגדה לא נמצאה</h1><Link to="/history/legends" className="more">לכל האגדות ›</Link></main>;
  const ph = photos?.[i];
  const hon = legendHonours[i];
  const prev = i > 0 ? i : undefined;
  const next = i < legends.length - 1 ? i + 2 : undefined;
  return (
    <main className="page">
      <button className="back" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/history/legends'))}>
        <ChevronRight size={20} /> האגדות
      </button>

      <section className="card legend-hero">
        <div className="legend-hero-photo">{ph ? <img src={asset(ph.photo)} alt={l.name} /> : <span>{i + 1}</span>}</div>
        <h1 className="legend-hero-name">{l.name}</h1>
        <div className="legend-hero-latin" dir="ltr">{st.fullName}</div>
        <div className="legend-hero-years"><bdi dir="ltr">{l.years}</bdi></div>
        <div className="legend-tags">
          <span className="legend-tag">{st.role}</span>
          {st.nickname && <span className="legend-tag gold">הכינוי: {st.nickname}</span>}
          {st.extra && <span className="legend-tag">{st.extra}</span>}
        </div>
      </section>

      {hon && (
        <>
          <div className="legend-stats">
            <div><b>{hon.apps}</b><span className="small">הופעות רשמיות</span></div>
            <div><b>{hon.goals}</b><span className="small">שערים</span></div>
          </div>
          <div className="legend-stats three">
            <div><b>{hon.liga}</b><span className="small">אליפויות ספרד</span></div>
            <div><b>{hon.copa}</b><span className="small">גביעי המלך</span></div>
            <div><b>{hon.ucl}</b><span className="small">ליגת האלופות</span></div>
          </div>
          <section className="card">
            <h2 className="card-title">🌍 תארים עם הנבחרת</h2>
            {hon.national.map((t) => <div key={t} className="honour-item">🏆 {t}</div>)}
          </section>
          <section className="card">
            <h2 className="card-title">⭐ פרסים אישיים</h2>
            {hon.personal.map((t) => <div key={t} className="honour-item">⭐ {t}</div>)}
            {hon.note && <div className="small" style={{ marginTop: 8 }}>ⓘ {hon.note}</div>}
          </section>
        </>
      )}

      {st.sections.map((sec) => (
        <section key={sec.title} className="card story">
          <h2 className="card-title">{sec.title}</h2>
          {sec.paras.map((t, k) => <p key={k}>{t}</p>)}
        </section>
      ))}

      {st.note && <div className="card small legend-note">ⓘ {st.note}</div>}

      <div className="legend-nav">
        {prev !== undefined ? <Link to={`/history/legends/${prev}`} className="chip">› {legends[prev - 1].name}</Link> : <span />}
        {next !== undefined ? <Link to={`/history/legends/${next}`} className="chip">{legends[next - 1].name} ‹</Link> : <span />}
      </div>
      <div className="small" style={{ textAlign: 'center' }}>
        {legendHonoursNote} {legendStoriesSource}
        {ph && <> · <a href={ph.credit} target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>זכויות התמונה ↗</a></>}
      </div>
    </main>
  );
}

function Founding() {
  const photos = useJson<Record<string, { photo: string; credit: string }>>('legends.json');
  const gamperPhoto = photos?.[20];
  const crest = `${import.meta.env.BASE_URL}icons/crest.svg`;
  const max = Math.max(...membersGrowth.map((m) => m.value));
  return (
    <>
      <div className="fd-lead">{foundingLead}</div>

      <section className="card fd-id">
        <div className="fd-id-top">
          <img src={crest} alt="" />
          <div><b dir="ltr">Futbol Club Barcelona</b><span>נוסד ב-29 בנובמבר 1899 · ברצלונה, קטלוניה</span></div>
        </div>
        <div className="fd-tiles">{idTiles.map((t) => <div key={t.label}><b>{t.value}</b><span>{t.label}</span></div>)}</div>
      </section>

      <section className="card">
        <div className="b-label"><i />האיש שהקים את ברצלונה</div>
        <div className="fd-who">
          <span className="fd-av">{gamperPhoto ? <img src={asset(gamperPhoto.photo)} alt="ז׳ואן גאמפר" /> : '👤'}</span>
          <div><b>ז׳ואן גאמפר</b><div className="small">{gamper.dates}</div><div className="small">{gamper.role}</div></div>
        </div>
        <p className="fd-p">{gamper.text}</p>
        <div className="fd-pr">{gamper.principles.map((x) => <span key={x}>{x}</span>)}</div>
        <p className="fd-p">{gamper.end}</p>
      </section>

      <section className="card">
        <span className="fd-date">22 באוקטובר 1899</span>
        <div className="b-label"><i />המודעה ששינתה את ההיסטוריה</div>
        <p className="fd-p">גאמפר, בסיוע ואלטר וילד, פרסם מודעה קטנה במגזין <bdi dir="ltr">Los Deportes</bdi>: הוא מחפש חובבי כדורגל כדי לארגן משחקים ולהקים קבוצה. קצת יותר מחודש אחר כך – המועדון קם.</p>
      </section>

      <section className="card">
        <span className="fd-date">29 בנובמבר 1899 · 21:00</span>
        <div className="b-label"><i />יום ההקמה</div>
        <p className="fd-p">12 איש התכנסו במכון הספורט Solé והחליטו להקים את <b dir="ltr">Foot-Ball Club Barcelona</b>. הנשיא הראשון: ואלטר וילד – לבקשת גאמפר עצמו. כבר מהיום הראשון, מועדון בינלאומי:</p>
        <div className="fd-founders">
          {founders.map((f) => <span key={f.name} className={f.founder ? 'gold-border' : ''}>{f.name}<small>{f.from}</small></span>)}
        </div>
      </section>

      <section className="card">
        <span className="fd-date">8 בדצמבר 1899</span>
        <div className="b-label"><i />המשחק הראשון · ולודרום בונאנובה</div>
        <div className="fd-score">
          <div><img src={crest} alt="" />ברצלונה</div>
          <b dir="ltr">1–0</b>
          <div><span className="fd-opp">🏴</span>הקהילה האנגלית</div>
        </div>
        <div className="fd-facts">
          <span>👕 כנראה בחולצות לבנות – הצבעים עוד לא נקבעו</span>
          <span>🔢 שיחקו עם 9 או 10 שחקנים בלבד</span>
          <span>🤝 אחרי המשחק הצטרפו שחקנים אנגלים למועדון</span>
        </div>
      </section>

      <section className="card">
        <span className="fd-date">13 בדצמבר 1899</span>
        <div className="b-label"><i />כחול ובורדו · <bdi dir="ltr">Blaugrana</bdi></div>
        <p className="fd-p">בפגישה השנייה נבחרו הצבעים (המכנסיים היו לבנים). מאיפה הם הגיעו? אין הוכחה חד-משמעית – שלוש תאוריות:</p>
        <div className="fd-three">
          {colourTheories.map((t) => <div key={t.title} className={t.best ? 'best' : ''}><b>{t.title}</b>{t.text}{t.best && <em>הכי סבירה</em>}</div>)}
        </div>
      </section>

      <section className="card">
        <div className="b-label"><i />הסמל</div>
        <div className="fd-crests">
          <div><span>1899</span><b>סמל העיר</b><small>בהתחלה השתמשו בסמל של ברצלונה העיר</small></div>
          <div><span>1910</span><b>סמל עצמאי</b><small>נבחר בתחרות – הבסיס לסמל של היום</small></div>
          <div><span>2002</span><b>העיצוב היום</b><small>עיצוב מחודש ומודרני</small></div>
        </div>
        <div className="fd-crest-parts">
          <span>✚ צלב סנט ג׳ורג׳</span><span>🟥🟨 דגל קטלוניה</span><span>FCB</span><span>⚽ כדור וכחול-בורדו</span>
        </div>
      </section>

      <section className="card">
        <span className="fd-date">23 במרץ 1902</span>
        <div className="b-label"><i />התואר הראשון · <bdi dir="ltr">Copa Macaya</bdi></div>
        <div className="fd-tiles three">
          <div><b>8</b><span>ניצחונות</span></div>
          <div><b dir="ltr">60:2</b><span>שערים</span></div>
          <div><b dir="ltr">15–0</b><span>על קטאלה</span></div>
        </div>
        <p className="fd-p">גאמפר עצמו כבש שלושער במשחק המכריע.</p>
      </section>

      <section className="card">
        <span className="fd-date">2 בדצמבר 1908</span>
        <div className="b-label"><i />ברצלונה כמעט נעלמת</div>
        <p className="fd-p">חובות, אין מגרש קבוע, אין הצלחות – נשארו 38 חברים בלבד. גאמפר נכנס לנשיאות, פנה אישית לכל מי שעזב, והציל את המועדון. ב-1909 נחנך המגרש הקבוע הראשון.</p>
        <div className="fd-bars">
          {membersGrowth.map((m) => (
            <div key={m.year}><b>{m.label}</b><i style={{ height: `${Math.max(3, (m.value / max) * 100)}%` }} /><span>{m.year}</span></div>
          ))}
        </div>
        <div className="small" style={{ textAlign: 'center', marginTop: 6 }}>חברי המועדון לאורך השנים</div>
      </section>

      <section className="card">
        <div className="b-label"><i />למה האוהדים נקראים <bdi dir="ltr">Culés</bdi>?</div>
        <p className="fd-p">במגרש אינדוסטריה (1909–1922) לא היה מספיק מקום, ואוהדים ישבו על החומה החיצונית. מי שעבר ברחוב ראה שורה של… ישבנים. בקטלאנית <bdi dir="ltr">Cul</bdi> = ישבן – ומכאן <bdi dir="ltr">Culés</bdi>, היום כינוי של גאווה.</p>
      </section>
      <div className="small" style={{ textAlign: 'center' }}>מבוסס על ההיסטוריה הרשמית של FC Barcelona. מקור הצבעים ומספר השחקנים במשחק הראשון שנויים במחלוקת.</div>
    </>
  );
}

type Photos = Record<string, { photo: string; credit: string }>;

function EraCard({ era, open, onToggle, photos }: { era: Era; open: boolean; onToggle: () => void; photos?: Photos }) {
  const crest = `${import.meta.env.BASE_URL}icons/crest.svg`;
  return (
    <section id={`era-${era.id}`} className={`card era ${era.mood} ${open ? 'open' : ''}`}>
      <button className="era-head" onClick={onToggle} aria-expanded={open}>
        <span className="era-yr"><bdi dir="ltr">{era.years}</bdi></span>
        <b>{era.title}</b>
        <span className={`era-tag ${era.mood}`}>{moodLabel[era.mood]}</span>
      </button>
      {!open && (
        <button className="era-closed" onClick={onToggle}>
          <div className="era-one">{era.one}</div>
          <div className="era-cnt">{era.events.length} אירועים ›</div>
        </button>
      )}
      {open && (
        <>
          {era.people && (
            <div className="era-ppl">
              {era.people.map((x) => {
                const ph = x.p !== undefined ? photos?.[x.p] : undefined;
                return (
                  <div key={x.name}>
                    <span className="era-av">{ph ? <img src={asset(ph.photo)} alt="" loading="lazy" /> : x.name.slice(0, 1)}</span>
                    {x.name}
                  </div>
                );
              })}
            </div>
          )}
          <div className="era-ev">
            {era.events.map((e, i) => (
              <div key={i} className={`era-e ${e.big ? 'big' : ''}`}>
                <bdi className="era-y" dir={/[֐-׿]/.test(e.y) ? 'rtl' : 'ltr'}>{e.y}</bdi>
                <b>{e.t}</b>
                {e.p && <p>{e.p}</p>}
                {e.game && (
                  <div className="era-game">
                    <span className="t"><img src={crest} alt="" />ברצלונה</span>
                    <span className="s">
                      <bdi dir="ltr">{e.game.oppGoals}–{e.game.barca}</bdi>
                      {e.game.note && <small>{e.game.note}</small>}
                    </span>
                    <span className="t opp">{e.game.opp}</span>
                  </div>
                )}
                {e.tiles && (
                  <div className="era-tiles">{e.tiles.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
                )}
              </div>
            ))}
          </div>
          <div className="era-mean"><em>משמעות התקופה</em>{era.meaning}</div>
          <button className="era-close" onClick={onToggle}>סגירה ⌃</button>
        </>
      )}
    </section>
  );
}

function Timeline() {
  const photos = useJson<Photos>('legends.json');
  const [open, setOpen] = useState<Set<string>>(() => new Set([eras[eras.length - 1].id]));
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const jump = (id: string) => {
    setOpen((s) => new Set(s).add(id));
    requestAnimationFrame(() => {
      document.getElementById(`chip-${id}`)?.scrollIntoView({ inline: 'center', block: 'nearest' });
      const el = document.getElementById(`era-${id}`);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'smooth' });
    });
  };
  const decades = Array.from({ length: 11 }, (_, i) => 1920 + i * 10);
  // A season belongs to the decade it ended in (1929 → 1920s, 1960 → 1960s).
  const count = decades.map((d) => leagueTitleYears.filter((y) => y >= d && y < d + 10).length);
  const max = Math.max(...count);
  const eraOf = (year: number) => [...eras].reverse().find((e) => Number(e.id) <= year)?.id ?? eras[0].id;
  return (
    <>
      <div className="fd-lead">127 שנים ב-{eras.length} תקופות: מ-12 מייסדים ב-1899 ועד מיליוני אוהדים היום.</div>

      <section className="card">
        <div className="b-label"><i />גל ההצלחה · אליפויות לפי עשור</div>
        <div className="tl-wave">
          {decades.map((d, i) => (
            <button key={d} className={count[i] ? '' : 'zero'} onClick={() => jump(eraOf(d + 5))}>
              <b>{count[i]}</b>
              <i style={{ height: `${count[i] ? (count[i] / max) * 80 : 3}%` }} />
              <span>{d}</span>
            </button>
          ))}
        </div>
        <div className="small" style={{ textAlign: 'center', marginTop: 6 }}>{leagueTitleYears.length} אליפויות · לחיצה על עשור קופצת לתקופה</div>
      </section>

      <section className="card">
        <div className="b-label"><i />10 הרגעים הגדולים</div>
        <div className="tl-moments">
          {bigMoments.map((m, i) => (
            <button key={i} onClick={() => jump(m.era)}>
              <span className="n">{i + 1}</span>
              <b>{m.y}</b>
              <span>{m.t}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="tl-chips">
        {eras.map((e) => (
          <button key={e.id} id={`chip-${e.id}`} className={open.has(e.id) ? 'on' : ''} onClick={() => jump(e.id)}>{e.id}</button>
        ))}
      </div>

      {eras.map((e) => <EraCard key={e.id} era={e} open={open.has(e.id)} onToggle={() => toggle(e.id)} photos={photos ?? undefined} />)}
      <div className="small" style={{ textAlign: 'center' }}>מבוסס על ההיסטוריה הרשמית של FC Barcelona. נכון ל-3 בדצמבר 2026.</div>
    </>
  );
}

function ChapterBody({ id }: { id: string }) {
  switch (id) {
    case 'founding':
      return <Founding />;
    case 'timeline':
      return <Timeline />;
    case 'titles':
      return (
        <>
          {(['ספרד', 'אירופה', 'עולם'] as const).map((g) => (
            <section key={g} className="card">
              <h2 className="card-title">{g}</h2>
              {titles.filter((t) => t.group === g).map((t) => (
                <div key={t.name} className="title-row">
                  <span className="title-count">{t.count}</span>
                  <div>
                    <div className="spell-team">{t.name}</div>
                    {t.note && <div className="small">{t.note}</div>}
                  </div>
                </div>
              ))}
            </section>
          ))}
          <div className="small" style={{ textAlign: 'center' }}>{titlesAsOf} · לא מתעדכן אוטומטית</div>
          <h2 className="month">העונות הגדולות</h2>
          {greatSeasons.map((s) => (
            <section key={s.season} className="card">
              <div className="small gold">{s.season}</div>
              <div className="spell-team">{s.title}</div>
              <div className="history-text">{s.text}</div>
            </section>
          ))}
        </>
      );
    case 'legends':
      return <Legends />;
    case 'coaches':
      return (
        <section className="card">
          {coaches.map((c) => (
            <div key={c.name} className="legend-row">
              <div>
                <div className="spell-team">{c.name} <span className="small">· {c.years}</span></div>
                <div className="history-text">{c.text}</div>
              </div>
            </div>
          ))}
          <div className="small" style={{ marginTop: 8 }}>המאמנים הבולטים בלבד – לא הרשימה המלאה.</div>
        </section>
      );
    case 'stadium':
      return <Paragraphs items={stadium} />;
    case 'clasico':
      return (
        <>
          <Paragraphs items={clasico.intro} />
          <h2 className="month">משחקים בלתי נשכחים</h2>
          <section className="card">
            {clasico.games.map((g) => (
              <div key={g.date} className="legend-row">
                <div>
                  <div className="small gold">{g.date}</div>
                  <div className="spell-team">{g.score}</div>
                  <div className="history-text">{g.text}</div>
                </div>
              </div>
            ))}
          </section>
        </>
      );
    case 'masia':
      return (
        <>
          <Paragraphs items={masia} />
          <section className="card">
            {masiaGraduates.map((g) => (
              <div key={g.era} className="legend-row">
                <div>
                  <div className="spell-team">{g.era}</div>
                  <div className="history-text">{g.names}</div>
                </div>
              </div>
            ))}
          </section>
        </>
      );
    default:
      return null;
  }
}

export function History() {
  const today = todayInHistory();
  return (
    <main className="page">
      <h1 className="page-title">ההיסטוריה של ברצלונה</h1>
      <div className="small" style={{ margin: '-6px 4px 0' }}>"יותר ממועדון" · נוסד ב-1899</div>
      <div className="chapter-grid">
        {chapters.map((c) => (
          <Link key={c.id} to={`/history/${c.id}`} className="chapter-card">
            <span className="chapter-icon">{c.icon}</span>
            <span className="chapter-title">{c.title}</span>
            <span className="small">{c.summary}</span>
          </Link>
        ))}
      </div>
      {today && (
        <section className="card">
          <h2 className="card-title">📅 {today.today ? 'היום בהיסטוריה' : 'בקרוב בהיסטוריה'}</h2>
          <div><span className="gold">{today.date}/{today.year}</span> · {today.text}</div>
        </section>
      )}
    </main>
  );
}

export function HistoryChapter() {
  const { chapter } = useParams();
  const navigate = useNavigate();
  const i = chapters.findIndex((c) => c.id === chapter);
  const c = chapters[i];
  if (!c) return <main className="page"><h1 className="page-title">הפרק לא נמצא</h1><Link to="/history" className="more">להיסטוריה ›</Link></main>;
  const next = chapters[(i + 1) % chapters.length];
  return (
    <main className="page">
      <button className="back" onClick={() => navigate('/history')}><ChevronRight size={20} /> היסטוריה</button>
      <h1 className="page-title">{c.icon} {c.title}</h1>
      <ChapterBody id={c.id} />
      <Link to={`/history/${next.id}`} className="card card-link next-chapter">
        <span className="small">הפרק הבא</span>
        <span className="spell-team">{next.icon} {next.title}</span>
        <ChevronLeft size={20} />
      </Link>
    </main>
  );
}
