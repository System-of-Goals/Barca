import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { asset } from '../data/useSiteData';
import { contracts, contractSources, payroll } from '../data/contracts';
import type { SiteData, Squad } from '../data/types';
import { useJson } from '../data/useJson';
import {
  bridge, cap, creditors, debt, docs, eras, firstTeamCost, grades, income, lastYear,
  revenueBySeason, spending, stadium, target, updated, wageMeasures,
} from '../data/finance';

// "€1,060 מ׳" and, when the rate is known, "כ-₪3.9 מיליארד". Also used on the squad page.
export function Money({ m, rate, big }: { m: number; rate?: number; big?: boolean }) {
  const eur = m >= 1000 ? `€${(m / 1000).toLocaleString('he-IL', { maximumFractionDigits: 2 })} מיליארד` : `€${m.toLocaleString('he-IL', { maximumFractionDigits: 2 })} מיליון`;
  const ilsM = rate ? m * rate : undefined;
  const ils = ilsM === undefined ? '' : ilsM >= 1000 ? `כ-₪${(ilsM / 1000).toLocaleString('he-IL', { maximumFractionDigits: 1 })} מיליארד` : `כ-₪${Math.round(ilsM).toLocaleString('he-IL')} מיליון`;
  return (
    <span className="money">
      <b className={big ? 'money-big' : ''}>{eur}</b>
      {ils && <span className="small"> · {ils}</span>}
    </span>
  );
}

// Short euro text: €1.195B / €606.6M / -€17.8M
const eur = (m: number, sign = false) => {
  const s = m < 0 ? '-' : sign && m > 0 ? '+' : '';
  const a = Math.abs(m);
  return `${s}€${a >= 1000 ? `${(a / 1000).toLocaleString('en', { maximumFractionDigits: 3 })}B` : `${a.toLocaleString('en', { maximumFractionDigits: 2 })}M`}`;
};
const E = ({ m, sign }: { m: number; sign?: boolean }) => <bdi dir="ltr">{eur(m, sign)}</bdi>;

function Card({ q, title, children, cls = '' }: { q: string; title: ReactNode; children: ReactNode; cls?: string }) {
  return (
    <section className={`card bd-card ${cls}`}>
      <div className="bd-q"><i />{q}</div>
      <h2 className="bd-t">{title}</h2>
      {children}
    </section>
  );
}

const Mean = ({ tone = 'good', children }: { tone?: 'good' | 'mid' | 'bad'; children: ReactNode }) => (
  <div className={`bd-mean ${tone}`}><b>{tone === 'good' ? '✓' : '⚠'} מה זה אומר?</b> {children}</div>
);

function Term({ word, children }: { word: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="bd-term" onClick={() => setOpen(!open)}>{word} <span className="bd-i">i</span></button>
      {open && <div className="bd-tip"><b>{word}</b> – {children}</div>}
    </>
  );
}

const Src = ({ children }: { children: ReactNode }) => <div className="bd-src">מקור: {children}</div>;
const Doc = ({ d }: { d: { name: string; url: string } }) => <a href={d.url} target="_blank" rel="noreferrer">{d.name} ↗</a>;

function Finances({ topic }: { topic: string }) {
  const [openIncome, setOpenIncome] = useState<number>();
  const incomeMax = Math.max(...income.map((i) => i.now));
  const spendTotal = spending.reduce((s, x) => s + x.now, 0);
  const revMax = Math.max(...revenueBySeason.map((r) => r.revenue));
  const bridgeMax = 1195;

  return (
    <>
      {topic === 'summary' && (
        <>
      <section className="card bd-hero">
        <div className="bd-q"><i />בקצרה · מעודכן ל-{updated}</div>
        <h2 className="bd-t">מתאוששת – אבל עוד לא יציבה</h2>
        <div className="bd-tiles">
          <div><span>הכנסות מתוכננות</span><b className="bd-g"><E m={1195} /></b><em>‎+12.7% · 2026/27</em></div>
          <div><span>הוצאות מתוכננות</span><b><E m={1133} /></b><em>הפעלת המועדון</em></div>
          <div><span>חוב נטו</span><b className="bd-r"><E m={606.6} /></b><em>בלי מימון האצטדיון</em></div>
          <div><span>רווח מתוכנן</span><b className="bd-y"><E m={1} /></b><em>כמעט אפס</em></div>
        </div>
        <p className="bd-p">
          ברצלונה מכניסה יותר כסף מאי פעם, אבל גם החובות וההוצאות גבוהים מאוד. בעונה שעברה הכניסה מעל מיליארד – ועדיין הפסידה <E m={17.8} />.
        </p>
        <div className="bd-ask">
          <b>איך מכניסים מיליארד ומפסידים?</b>
          <span>הכנסות הן לא רווח. מהן יורדים שכר, תפעול, פריסת דמי הרכישה של שחקנים, ריבית וחובות מהעבר – ומה שנשאר קטן מאוד.</span>
        </div>
      </section>

      <Card q="הציון שלנו" title="המצב הכלכלי במבט אחד">
        <div className="bd-grades">
          {grades.map((g) => <div key={g.area} className={g.tone}><span>{g.area}</span><b>{g.grade}</b></div>)}
        </div>
      </Card>

      <section className="card bd-hero bd-verdict">
        <div className="bd-q"><i />השורה התחתונה</div>
        <h2 className="bd-t">טוב יותר משנות המשבר – עדיין לא בריא</h2>
        <ol>
          <li><b>יודעים להכניס כסף.</b> המסחר חזק, המותג מושך חסויות והחזרה לקאמפ נואו מוסיפה הכנסות.</li>
          <li><b>החובות הם הבעיה.</b> החוב נטו עלה, ועליו נוסף מימון כבד של האצטדיון – המשבר עוד לא נגמר.</li>
          <li><b>אין מרווח ביטחון.</b> רווח של מיליון על 1.195 מיליארד לא מגן מפני עיכובים או חריגות.</li>
        </ol>
        <div className="bd-ask"><b>מה לבדוק בדוח הבא?</b><span>האם התזרים חיובי, האם החוב נטו ירד, והאם הרווח השתפר בלי חוב חדש.</span></div>
      </section>

      <Card q="לאן זה הולך?" title={`היעד של המועדון ל-${target.season}`}>
        <div className="bd-tiles two">
          <div><span>הכנסות בשנה – לפחות</span><b className="bd-g"><E m={target.revenue} /></b></div>
          <div><span>רווח תפעולי (EBITDA) – לפחות</span><b className="bd-g"><E m={target.ebitda} /></b></div>
        </div>
        <div className="bd-p small">תלוי בהשלמת האצטדיון, מכירת ה-VIP, צמיחה מסחרית, הצלחה על המגרש, שליטה בשכר ועמידה בהחזרי החוב.</div>
      </Card>

        </>
      )}
      {topic === 'income' && (
        <>
      <Card q="מאיפה הכסף מגיע?" title={<>תקציב 2026/27: <E m={1195} /></>}>
        <div className="bd-legend"><span><i className="now" />2026/27 תקציב</span><span><i className="before" />2025/26 בפועל</span></div>
        {income.map((x, i) => (
          <div key={x.name}>
            <button className={`bd-inc${openIncome === i ? ' open' : ''}`} onClick={() => setOpenIncome(openIncome === i ? undefined : i)}>
              <span className="ic">{x.icon}</span>
              <span className="nm">
                <b>{x.name}</b>
                <span className="track"><i className="before" style={{ width: `${(x.before / incomeMax) * 100}%` }} /><i className="now" style={{ width: `${(x.now / incomeMax) * 100}%` }} /></span>
              </span>
              <span className="v"><E m={x.now} /><small className={x.now >= x.before ? 'bd-g' : 'bd-r'}><E m={x.now - x.before} sign /></small></span>
            </button>
            {openIncome === i && <div className="bd-tip">{x.text}</div>}
          </div>
        ))}
        <div className="bd-hint">לחיצה על שורה מסבירה מה כלול בה</div>
        <Mean>כמעט חצי מהכסף מגיע מספונסרים ומסחר. הקפיצה הגדולה צפויה מהאצטדיון (<E m={60} sign />) – אם הפתיחה של הקאמפ נואו תתעכב, זה המקום שבו התקציב עלול להיפגע.</Mean>
        <Src><Doc d={docs.budget} /></Src>
      </Card>

      <Card q="ההכנסות גדלות?" title="כן – כמעט €200M בשנתיים">
        <div className="bd-bars">
          {revenueBySeason.map((r, i) => (
            <div key={r.season} className={`col${r.budget ? ' bud' : ''}`}>
              {i > 0 && <em><bdi dir="ltr">+{(((r.revenue - revenueBySeason[i - 1].revenue) / revenueBySeason[i - 1].revenue) * 100).toFixed(1)}%</bdi></em>}
              <b><E m={r.revenue} /></b>
              <i style={{ height: `${(r.revenue / revMax) * 110}px` }} />
              <span>{r.season}{r.budget ? ' · תקציב' : ''}</span>
            </div>
          ))}
        </div>
        <div className="bd-eras">
          {eras.map((e) => (
            <div key={e.years} className={e.tone}>
              <span className="bd-y"><bdi dir="ltr">{e.years}</bdi></span>
              <span><b>{e.title}</b> – {e.text}</span>
            </div>
          ))}
        </div>
        <div className="bd-hint">העמודה המקווקוות היא תחזית, לא תוצאה</div>
      </Card>

        </>
      )}
      {topic === 'costs' && (
        <>
      <Card q="לאן הכסף הולך?" title={<>הוצאות 2026/27: <E m={spendTotal} /></>}>
        <div className="bd-stack">
          {spending.map((x, i) => <i key={x.name} className={`s${i}`} style={{ width: `${(x.now / spendTotal) * 100}%` }} />)}
        </div>
        {spending.map((x, i) => (
          <div key={x.name} className="bd-sp">
            <i className={`s${i}`} />
            <span className="nm"><b>{x.name}</b><span>{x.text}</span></span>
            <span className="v"><E m={x.now} /><small>{Math.round((x.now / spendTotal) * 100)}%</small></span>
          </div>
        ))}
        <Mean tone="mid">עלות הספורט היא כ-56% מההוצאות – וכוללת את כל ענפי הספורט ואת פריסת דמי הרכישה, לא רק את משכורות הקבוצה הראשונה.</Mean>
      </Card>

      <Card q="כמה נשאר בסוף?" title={<>רווח מתוכנן: <E m={1} /> בלבד</>}>
        <div className="bd-bridge">
          {bridge.map((b) => (
            <div key={b.label} className={`row${b.sum ? ' sum' : ''}`}>
              <span className="nm">{b.label}</span>
              <span className="bd-bar"><i className={b.v < 0 ? 'neg' : b.sum ? 'tot' : 'pos'} style={{ width: `${Math.max(1.5, (Math.abs(b.v) / bridgeMax) * 100)}%` }} /></span>
              <span className={`v ${b.v < 0 ? 'bd-r' : b.sum ? 'bd-y' : 'bd-g'}`}><E m={b.v} sign={!b.sum} /></span>
            </div>
          ))}
        </div>
        <Mean tone="bad">מכמעט 1.2 מיליארד נשאר מיליון אחד – רווח של 0.08%. חריגה קטנה בהוצאות או הכנסה שלא תגיע יהפכו את הרווח להפסד.</Mean>
        <Src><Doc d={docs.budget} /></Src>
      </Card>

      <Card q="מה קרה באמת בעונה שעברה?" title={<>עונת {lastYear.season} – הדוח המבוקר</>}>
        <div className="bd-tiles two">
          <div><span>הכנסות</span><b className="bd-g"><E m={lastYear.revenue} /></b></div>
          <div><span>הוצאות תפעול</span><b><E m={lastYear.expenses} /></b></div>
          <div><span>שורה תחתונה</span><b className="bd-r"><E m={lastYear.net} /></b><em>אחרי מימון וסעיפים חשבונאיים</em></div>
          <div><span>רווח תפעולי (EBITDA)</span><b className="bd-g"><E m={lastYear.ebitda} /></b></div>
        </div>
        <Term word="מה זה EBITDA?">כמה הרוויח המועדון מהפעילות הרגילה, לפני ריבית, מסים ופחת. בדוח: €149.8M (בהודעת המועדון €140M, לפי הגדרה אחרת).</Term>
        <div className="bd-list">
          <div><span>שכר וכוח אדם</span><b><E m={lastYear.wages} /></b></div>
          <div><span>הוצאות מימון</span><b><E m={lastYear.financeCost} /></b></div>
          <div><span>ריבית ששולמה במזומן</span><b><E m={lastYear.interestPaid} /></b></div>
          <div><span>השקעות במזומן</span><b><E m={lastYear.investments} /></b></div>
          <div className="warn"><span><Term word="תזרים מהפעילות">כמה מזומן נכנס או יצא מהפעילות הרגילה בפועל – לא לפי החשבונאות.</Term></span><b className="bd-r"><E m={lastYear.operatingCash} /></b></div>
        </div>
        <Mean tone="bad">הדבר המדאיג הוא לא ההפסד הקטן אלא התזרים השלילי: יצא יותר מזומן ממה שנכנס, ולכן צריך לגייס חוב חדש כדי לשלם.</Mean>
        <Src><Doc d={docs.accounts} /></Src>
      </Card>

        </>
      )}
      {topic === 'debt' && (
        <>
      <Card q="כמה חובות יש?" title="החוב נטו עלה ב-29% בשנה" cls="bd-debt">
        <div className="bd-big"><E m={606.6} /> <small>חוב נטו לפי לה ליגה · 30/06/2026</small></div>
        <div className="bd-dtable">
          <div className="h"><span /><span>2025</span><span>2026</span></div>
          {debt.rows.map((r) => (
            <div key={r.label} className={r.label === 'חוב נטו' ? 'tot' : ''}><span>{r.label}</span><span><E m={r.a} /></span><span><E m={r.b} /></span></div>
          ))}
        </div>
        <div className="bd-p small">העלייה (<E m={debt.growth} sign />) באה גם מכך שבקופה נשאר פחות כסף, לא רק מחובות חדשים.</div>

        <div className="bd-sub">למה רואים בכתבות מספרים שונים?</div>
        <div className="bd-ladder">
          <div><b><E m={606.6} /></b><span>חוב נטו (לה ליגה) – בלי האצטדיון</span></div>
          <div><b><E m={910.3} /></b><span>ההתחייבויות שבחישוב – לפני קיזוז הכסף שבקופה</span></div>
          <div className="wide"><b><E m={debt.wide} /></b><span>כל החוב הפיננסי כולל האצטדיון – הערכה חיצונית</span></div>
        </div>
        <div className="bd-p small">המספרים לא סותרים – הם מודדים דברים שונים, ואסור לחבר אותם (חלקם כבר כוללים זה את זה).</div>

        <div className="bd-sub">למי ברצלונה חייבת?</div>
        <div className="bd-cred">
          {creditors.map((c) => <div key={c.name}><span>{c.icon}</span><b>{c.name}</b><em>{c.text}</em></div>)}
        </div>

        <div className="bd-sub">הון עצמי שלילי</div>
        <div className="bd-list">
          <div className="warn"><span><Term word="הון עצמי">מה נשאר אם מוכרים את כל הנכסים לפי המאזן ומשלמים את כל החובות.</Term></span><b className="bd-r"><E m={debt.equity} /></b></div>
          <div className="warn"><span><Term word="הון חוזר">הכסף והנכסים לטווח קצר פחות החובות שצריך לשלם בשנה הקרובה.</Term></span><b className="bd-r"><E m={debt.workingCapital} /></b></div>
        </div>
        <Mean tone="mid">החובות במאזן גדולים מהנכסים – סימן לחולשה, אבל לא פשיטת רגל: שחקנים מהאקדמיה (כמו ימאל) שווים הון ולא רשומים במאזן. רואה החשבון אישר את הדוחות בלי הסתייגות.</Mean>
        <Src><Doc d={docs.accounts} /> · {debt.wideSource}</Src>
      </Card>

        </>
      )}
      {topic === 'stadium' && (
        <>
      <Card q="קאמפ נואו – השקעה או נטל?" title="השיפוץ התייקר ב-€510M">
        <div className="bd-list">
          {stadium.funding.map((f) => <div key={f.label}><span>{f.label}</span><b><E m={f.v} /></b></div>)}
          <div className="tot"><span>חבילת הגיוס הנוספת</span><b className="bd-y"><E m={510} /></b></div>
        </div>
        <div className="bd-p small">{stadium.bond}.</div>
        <div className="bd-sub">למה צריך עוד כסף?</div>
        <div className="bd-chips">{stadium.why.map((w) => <span key={w}>{w}</span>)}</div>
        <div className="bd-tiles two">
          <div><span>הכנסה נוספת צפויה בשנה</span><b className="bd-g"><E m={stadium.extraPerYear} sign /></b><em>תחזית יועצים – עוד לא מומשה</em></div>
          <div><span>עלות כוללת עם ריבית</span><b className="bd-r">כ-<E m={stadium.totalCostIncInterest} /></b><em>הערכה לאורך שנים, לא חוב של היום</em></div>
        </div>
        <Mean tone="mid">בטווח הארוך זה יכול להשתלם, אבל העיכובים וההלוואות הנוספות מראים שהתוכנית המקורית הייתה אופטימית. כל שנה בלי אצטדיון מלא מקשה להוריד חובות. חלק מההכנסות העתידיות של האצטדיון כבר שמורות לנושים.</Mean>
      </Card>

        </>
      )}
      {topic === 'cap' && (
        <>
      <Card q="אפשר לקנות שחקנים?" title="תקרת הסגל של לה ליגה">
        <div className="bd-big"><E m={cap.limit} /> <small>מותר ל-2026/27</small></div>
        <div className="bd-meter"><i style={{ width: `${(cap.before / cap.limit) * 100}%` }} /><span>אחרי חלון החורף הקודם: כ-<E m={cap.before} /></span></div>
        <Mean>לה ליגה קובעת לכל קבוצה כמה מותר לסגל לעלות – שכר, מענקים, עמלות ופריסת דמי רכישה. זו לא קופה של 582 מיליון לקניות, אלא הגבול שבתוכו אפשר לרשום שחקנים. העלייה הגדולה = יותר חופש בשוק.</Mean>
        <Src><Doc d={docs.cap} /></Src>
      </Card>

        </>
      )}
    </>
  );
}


function Wages({ rate }: { rate?: number }) {
  const squad = useJson<Squad>('players.json');
  const [sort, setSort] = useState<'fixed' | 'value'>('fixed');
  const [all, setAll] = useState(false);
  const squadValue = Math.round(contracts.reduce((s, c) => s + c.value, 0) * 10) / 10;
  const rows = [...contracts].sort((a, b) => (sort === 'value' ? b.value - a.value : b.fixed - a.fixed));
  const top = rows[0];
  const max = sort === 'value' ? top.value : top.fixed;
  const ftMax = firstTeamCost.total;

  return (
    <>
      <Card q="שלושה מספרים, שלוש משמעויות" title="כמה עולה הסגל?">
        {wageMeasures.map((w, i) => (
          <div key={w.name} className="bd-wm">
            <span className={`n s${i}`}>{i + 1}</span>
            <span className="nm"><b>{w.name}</b><span>{w.text}</span></span>
            <b className="v"><E m={w.v} /></b>
          </div>
        ))}
        <Mean>שלושת המספרים לא אמורים להיות שווים – כל אחד סופר דברים אחרים.</Mean>
      </Card>

      <Card q="מה אומר הדוח הרשמי?" title={<>הקבוצה הראשונה עלתה <E m={firstTeamCost.total} /></>}>
        <div className="bd-stack">
          {firstTeamCost.parts.map((p, i) => <i key={p.name} className={`s${i}`} style={{ width: `${(p.v / ftMax) * 100}%` }} />)}
        </div>
        {firstTeamCost.parts.map((p, i) => (
          <div key={p.name} className="bd-sp">
            <i className={`s${i}`} />
            <span className="nm"><b>{p.name}</b></span>
            <span className="v"><E m={p.v} /></span>
          </div>
        ))}
        <div className="bd-hint">עונת {firstTeamCost.season}, כולל הצוות המקצועי – נתון אמיתי מהדוח המבוקר, לא הערכה</div>
      </Card>

      <section className="card bd-card">
        <div className="bd-q"><i />שכר השחקנים · 2026/27</div>
        <div className="bd-tiles two">
          <div><span>שכר קבוע לשנה</span><b className="bd-y"><E m={payroll.fixed} /></b><em>{rate ? `כ-₪${Math.round(payroll.fixed * rate)} מיליון` : 'כל הסגל'}</em></div>
          <div><span>כולל בונוסים</span><b><E m={payroll.total} /></b><em>אם כל היעדים יושגו</em></div>
          <div><span>שווי השוק של הסגל</span><b className="bd-g"><E m={squadValue} /></b><em>{contracts.length} שחקנים</em></div>
          <div><span>השכר הגבוה בסגל</span><b>{[...contracts].sort((a, b) => b.fixed - a.fixed)[0].name}</b><em><E m={[...contracts].sort((a, b) => b.fixed - a.fixed)[0].fixed} /> לשנה</em></div>
        </div>
        <div className="chips bd-sort">
          <button className={sort === 'fixed' ? 'chip active' : 'chip'} onClick={() => setSort('fixed')}>לפי שכר</button>
          <button className={sort === 'value' ? 'chip active' : 'chip'} onClick={() => setSort('value')}>לפי שווי שוק</button>
        </div>
        {(all ? rows : rows.slice(0, 10)).map((c, i) => {
          const p = squad?.players.find((x) => x.number === c.number);
          const v = sort === 'value' ? c.value : c.fixed;
          const body = (
            <>
              <span className="p">{i + 1}</span>
              <span className="ph">{p?.photo ? <img src={asset(p.photo)} alt="" loading="lazy" /> : c.number}</span>
              <span className="nm">
                <b>{c.name}</b>
                <span>{sort === 'value' ? <>שכר <E m={c.fixed} /></> : <>שבועי <bdi dir="ltr">€{c.weekly.toLocaleString('en')}</bdi> · שווי <E m={c.value} /></>}</span>
                <i style={{ width: `${(v / max) * 100}%` }} />
              </span>
              <span className="v"><E m={v} /><small>{sort === 'value' ? 'שווי' : 'לשנה'}</small></span>
            </>
          );
          return p ? <Link key={c.number} to={`/players/${p.id}`} className="bd-w">{body}</Link> : <div key={c.number} className="bd-w">{body}</div>;
        })}
        <button className="tt-more" onClick={() => setAll(!all)}>{all ? 'פחות ⌃' : `כל הסגל · ${contracts.length} שחקנים ›`}</button>
        <div className="bd-hint">ברצלונה לא מפרסמת שכר – אלה הערכות, ברוטו ובלי בונוסים. מקורות: <a href={contractSources.salaries.url} target="_blank" rel="noreferrer">{contractSources.salaries.name} ↗</a> · <a href={contractSources.value.url} target="_blank" rel="noreferrer">{contractSources.value.name} ↗</a></div>
      </section>

      <Card q="למה שחקן עולה יותר מהמשכורת שלו?" title="דמי הרכישה נפרסים על החוזה">
        <div className="bd-eq">
          <div><span>שכר שנתי</span><b><E m={10} /></b></div>
          <em>+</em>
          <div><span>מחיר הרכישה ÷ 4 שנים</span><b><E m={20} /></b></div>
          <em>=</em>
          <div className="tot"><span>עלות בשנה</span><b className="bd-y"><E m={30} /></b></div>
        </div>
        <div className="bd-p small">דוגמה: שחקן שנקנה ב-€80M לחוזה של 4 שנים, עם שכר של €10M לעונה. לכן רכישה יקרה מכבידה על התקציב כמה עונות, לא רק בשנת הקנייה.</div>
      </Card>
    </>
  );
}

const TOPICS = [
  { id: 'summary', label: '📋 סיכום' },
  { id: 'income', label: '💶 הכנסות' },
  { id: 'costs', label: '📉 הוצאות ורווח' },
  { id: 'debt', label: '🏦 חובות' },
  { id: 'stadium', label: '🏟️ קאמפ נואו' },
  { id: 'wages', label: '👕 שכר' },
];

export function Budget({ data }: { data: SiteData }) {
  const [topic, setTopic] = useState('summary');
  const pick = (id: string) => {
    setTopic(id);
    document.getElementById(`bd-t-${id}`)?.scrollIntoView({ inline: 'center', block: 'nearest' });
    window.scrollTo({ top: 0 });
  };
  return (
    <main className="page">
      <h1 className="page-title">💰 תקציב המועדון</h1>
      <div className="bd-topics">
        {TOPICS.map((t) => (
          <button key={t.id} id={`bd-t-${t.id}`} className={topic === t.id ? 'on' : ''} onClick={() => pick(t.id)}>{t.label}</button>
        ))}
      </div>
      {topic === 'wages' ? (
        <>
          <Wages rate={data.eurIls} />
          <Finances topic="cap" />
        </>
      ) : (
        <Finances topic={topic} />
      )}
      <div className="bd-docs">
        <span>📄 המסמכים הרשמיים:</span>
        {[docs.accounts, docs.budget, docs.cap].map((d) => <a key={d.url} href={d.url} target="_blank" rel="noreferrer">{d.name} ↗</a>)}
      </div>
      <div className="small" style={{ textAlign: 'center' }}>
        מעודכן ל-{updated} · כל הסכומים באירו{data.eurIls ? ` · €1 = ₪${data.eurIls.toFixed(2)}` : ''}
      </div>
    </main>
  );
}
