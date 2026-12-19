import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { asset } from '../data/useSiteData';
import { useJson } from '../data/useJson';
import { eras, legends50 } from '../data/legends50';
import type { Block, Story } from '../data/stories/types';

// Every story file, loaded only when its page opens.
const files = import.meta.glob<{ default: Story }>('../data/stories/*.ts');
const load = (slug: string) => files[`../data/stories/${slug}.ts`];

// Years, scores and ranges read left to right inside Hebrew text.
const NUM = /(\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)+)/g;
function T({ s }: { s: string }) {
  const parts = s.split(NUM);
  return <>{parts.map((p, i) => (i % 2 ? <bdi key={i} dir="ltr" className="ls-n">{p}</bdi> : p))}</>;
}

function BlockView({ b }: { b: Block }): ReactNode {
  switch (b.t) {
    case 'p':
      return <p className="ls-p"><T s={b.text} /></p>;
    case 'h':
      return <h3 className="ls-h">{b.tag && <span className="ls-tag"><bdi dir="ltr">{b.tag}</bdi></span>}<T s={b.text} /></h3>;
    case 'list':
      return <ul className="ls-list">{b.items.map((x) => <li key={x}><T s={x} /></li>)}</ul>;
    case 'kv':
      return <div className="ls-kv">{b.rows.map(([k, v]) => <div key={k}><span>{k}</span><b><T s={v} /></b></div>)}</div>;
    case 'table':
      return (
        <div className="ls-tw">
          <table className="ls-table">
            <thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><T s={c} /></td>)}</tr>)}</tbody>
            {b.foot && <tfoot><tr>{b.foot.map((c, j) => <td key={j}><T s={c} /></td>)}</tr></tfoot>}
          </table>
        </div>
      );
    case 'tiles':
      return <div className="ls-tiles">{b.items.map((x) => <div key={x.l}><b><bdi dir="ltr">{x.v}</bdi></b><span>{x.l}</span></div>)}</div>;
    case 'quote':
      return <blockquote className="ls-quote"><p><T s={b.text} /></p>{b.by && <cite><T s={b.by} /></cite>}</blockquote>;
    case 'note':
      return <div className="ls-note"><span>ⓘ</span><T s={b.text} /></div>;
    case 'timeline':
      return (
        <ol className="ls-tl">
          {b.items.map((x) => (
            <li key={x.y + x.text} className={x.big ? 'big' : ''}>
              <span className="y"><bdi dir="ltr">{x.y}</bdi>{x.age && <small>גיל {x.age}</small>}</span>
              <span className="tx"><T s={x.text} /></span>
            </li>
          ))}
        </ol>
      );
    case 'facts':
      return (
        <ol className="ls-facts">
          {b.items.map((x, i) => <li key={x.title}><span className="n">{i + 1}</span><div><b><T s={x.title} /></b><span><T s={x.text} /></span></div></li>)}
        </ol>
      );
    case 'bars':
      return (
        <div className="ls-bars">
          {b.items.map((x) => (
            <div key={x.l}>
              <span className="l">{x.l}</span>
              <span className="tr"><i style={{ width: `${(x.v / b.max) * 100}%` }} /></span>
              <b><bdi dir="ltr">{x.v}</bdi></b>
            </div>
          ))}
        </div>
      );
  }
}

export function LegendStory() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [story, setStory] = useState<Story | null>();
  const photos = useJson<Record<string, { photo: string; credit: string }>>('legends.json');
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const f = load(slug);
    if (!f) { setStory(null); return; }
    let live = true;
    f().then((m) => live && setStory(m.default)).catch(() => live && setStory(null));
    return () => { live = false; };
  }, [slug]);

  const back = () => (history.length > 1 ? navigate(-1) : navigate('/history/legends'));
  if (story === undefined) return <main className="page"><div className="soon">טוען…</div></main>;
  if (!story) return <main className="page"><h1 className="page-title">הסיפור לא נמצא</h1><Link to="/history/legends" className="more">לכל האגדות ›</Link></main>;

  const l = legends50.find((x) => x.name === story.name);
  const era = l && eras.find((e) => e.id === l.era);
  const ph = l?.photo !== undefined ? photos?.[l.photo] : undefined;
  const ti = Math.max(0, story.tabs.findIndex((t) => t.id === params.get('tab')));
  const tab = story.tabs[ti];
  const nextTab = story.tabs[ti + 1];
  const go = (id: string) => {
    setParams({ tab: id }, { replace: true });
    const top = tabsRef.current ? tabsRef.current.getBoundingClientRect().top + window.scrollY - 4 : 0;
    if (window.scrollY > top) window.scrollTo({ top });
  };
  // The next legend (in page order) that already has a full story.
  const idx = l ? legends50.indexOf(l) : -1;
  const nextLegend = legends50.slice(idx + 1).find((x) => x.full);

  return (
    <main className="page">
      <button className="back" onClick={back}><ChevronRight size={20} /> האגדות</button>

      <section className="ls-hero">
        <div className="ls-photo">{ph ? <img src={asset(ph.photo)} alt={story.name} /> : <span>{story.name.slice(0, 1)}</span>}{l && <i>{l.flag}</i>}</div>
        <h1>{story.name}</h1>
        <div className="ls-latin" dir="ltr">{story.latin}</div>
        <div className="ls-years">
          {story.lived && <span>חי <bdi dir="ltr">{story.lived}</bdi></span>}
          {l && <span>בברצלונה <bdi dir="ltr">{l.years}</bdi></span>}
        </div>
        <p className="ls-tagline">{story.tagline}</p>
        <div className="ls-chips">{story.tags.map((t) => <span key={t}>{t}</span>)}{era && <span className="era">{era.title}</span>}</div>
      </section>

      <div className="ls-htiles">{story.tiles.map((x) => <div key={x.l}><b><bdi dir="ltr">{x.v}</bdi></b><span>{x.l}</span></div>)}</div>

      <div className="bd-topics ls-tabs" ref={tabsRef}>
        {story.tabs.map((t) => <button key={t.id} className={t.id === tab.id ? 'on' : ''} onClick={() => go(t.id)}>{t.icon} {t.label}</button>)}
      </div>

      {tab.sections.map((s) => (
        <section key={s.title} className="card ls-sec">
          <h2 className="ls-title"><span>{s.icon}</span><T s={s.title} /></h2>
          {s.blocks.map((b, i) => <BlockView key={i} b={b} />)}
        </section>
      ))}

      {nextTab ? (
        <button className="ls-next" onClick={() => go(nextTab.id)}>
          <span>הפרק הבא</span><b>{nextTab.icon} {nextTab.label} ‹</b>
        </button>
      ) : (
        <div className="ls-next end">
          <span>סיימת את הסיפור של {story.name}</span>
          {nextLegend ? <Link to={`/history/legend/${nextLegend.full}`}>לאגדה הבאה: {nextLegend.name} ‹</Link> : <Link to="/history/legends">לכל האגדות ‹</Link>}
        </div>
      )}

      <div className="ls-src">
        <b>מקורות</b>
        <span>{story.sources.join(' · ')}</span>
        <span>על פי סיכום שנערך ב-{story.updated}. נתונים מתחילת המאה ה-20 חלקיים ושונים בין מקורות.{ph && <> · <a href={ph.credit} target="_blank" rel="noreferrer">זכויות התמונה ↗</a></>}</span>
      </div>
    </main>
  );
}
