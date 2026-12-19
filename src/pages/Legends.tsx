import { useState } from 'react';
import { Link } from 'react-router-dom';
import { asset } from '../data/useSiteData';
import { useJson } from '../data/useJson';
import { eras, giants, legends50, legendsSource, seasons, topTen, worldVsClub, type Legend50, type PosGroup } from '../data/legends50';

type Photos = Record<string, { photo: string; credit: string }> | null | undefined;

const GROUPS: { id: PosGroup | 'all'; label: string }[] = [
  { id: 'all', label: 'כולם' },
  { id: 'gk', label: 'שוערים' },
  { id: 'df', label: 'הגנה' },
  { id: 'mf', label: 'קישור' },
  { id: 'fw', label: 'התקפה' },
];

const byName = (name: string) => legends50.find((l) => l.name === name)!;

function Face({ l, photos, cls = '' }: { l: Legend50; photos: Photos; cls?: string }) {
  const ph = l.photo !== undefined ? photos?.[l.photo] : undefined;
  return (
    <span className={`lg-av ${cls}`}>
      {ph ? <img src={asset(ph.photo)} alt="" loading="lazy" /> : l.name.split(' ').slice(-1)[0].slice(0, 1)}
    </span>
  );
}

function Sheet({ l, photos, onClose }: { l: Legend50; photos: Photos; onClose: () => void }) {
  const era = eras.find((e) => e.id === l.era)!;
  const n = seasons(l.years);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet lg-sheet" role="dialog" aria-label={l.name} onClick={(e) => e.stopPropagation()}>
        <button className="sheet-grab" onClick={onClose} aria-label="סגירה" />
        <div className="lg-sh">
          <Face l={l} photos={photos} cls="big" />
          <div>
            <b>{l.name} <span className="fl">{l.flag}</span></b>
            <span>{l.pos} · <bdi dir="ltr">{l.years}</bdi></span>
            <span className="era">{era.title}</span>
          </div>
        </div>
        <div className="lg-facts">
          <div><b>{n}</b><span>{n === 1 ? 'עונה' : 'עונות'}</span></div>
          {l.fact && <div><b><bdi dir="ltr">{l.fact.v}</bdi></b><span>{l.fact.l}</span></div>}
          {l.rank ? <div className="gold"><b>#{l.rank}</b><span>בטופ 10 של האתר</span></div> : <div><b className="pos">{l.pos.split(' ')[0]}</b><span>עמדה</span></div>}
        </div>
        <p className="lg-txt">{l.text}</p>
        {l.full ? <Link to={`/history/legend/${l.full}`} className="lg-btn">לסיפור המלא ›</Link>
          : l.story && <Link to={`/history/legends/${l.story}`} className="lg-btn">לסיפור המלא ›</Link>}
      </div>
    </div>
  );
}

export function Legends() {
  const photos = useJson<Record<string, { photo: string; credit: string }>>('legends.json');
  const [era, setEra] = useState('all');
  const [group, setGroup] = useState<PosGroup | 'all'>('all');
  const [open, setOpen] = useState<Legend50>();

  const pickEra = (id: string) => {
    setEra(id);
    document.getElementById(`lg-e-${id}`)?.scrollIntoView({ inline: 'center', block: 'nearest' });
    document.getElementById('lg-list')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const shownEras = era === 'all' ? eras : eras.filter((e) => e.id === era);

  return (
    <>
      <p className="lg-intro">{legends50.length} השחקנים שעיצבו את ברצלונה – מ-1899 ועד היום, לפי תקופות.</p>

      <section className="card lg-giants">
        <div className="bd-q"><i />שלושת הענקים</div>
        <h2 className="bd-t">במעמד היסטורי מיוחד</h2>
        <div className="lg-g3">
          {giants.map((g) => {
            const l = byName(g.name);
            return (
              <button key={g.name} onClick={() => setOpen(l)}>
                <Face l={l} photos={photos} cls="giant" />
                <b>{g.short}</b>
                <em>{g.line}</em>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card bd-card">
        <div className="bd-q"><i />טופ 10 <span className="lg-badge">הדירוג של האתר</span></div>
        <div className="lg-top">
          {topTen.map((t) => {
            const l = byName(t.name);
            return (
              <button key={t.rank} className={`r${t.rank}`} onClick={() => setOpen(l)}>
                <span className="wrap"><Face l={l} photos={photos} /><span className="n">{t.rank}</span></span>
                <b>{t.short}</b>
                <em>{t.line}</em>
              </button>
            );
          })}
        </div>
      </section>

      <div className="bd-topics lg-eras" id="lg-list">
        <button id="lg-e-all" className={era === 'all' ? 'on' : ''} onClick={() => pickEra('all')}>הכול</button>
        {eras.map((e) => (
          <button key={e.id} id={`lg-e-${e.id}`} className={era === e.id ? 'on' : ''} onClick={() => pickEra(e.id)}>{e.short}</button>
        ))}
      </div>
      <div className="lg-pos">
        {GROUPS.map((g) => (
          <button key={g.id} className={group === g.id ? 'on' : ''} onClick={() => setGroup(g.id)}>{g.label}</button>
        ))}
      </div>

      {shownEras.map((e) => {
        const list = legends50.filter((l) => l.era === e.id && (group === 'all' || l.group === group));
        if (!list.length) return null;
        return (
          <div key={e.id}>
            <div className="lg-era">
              <span className="y"><bdi dir="ltr">{e.years}</bdi></span>
              <b>{e.title}</b>
              <span>{e.text} · {legends50.filter((l) => l.era === e.id).length} אגדות</span>
            </div>
            <div className="lg-grid">
              {list.map((l) => (
                <button key={l.name} className={`lg-pc${l.rank ? ' gold' : ''}`} onClick={() => setOpen(l)}>
                  {l.rank && <span className="rk">#{l.rank}</span>}
                  <span className="wrap"><Face l={l} photos={photos} /><span className="fl">{l.flag}</span></span>
                  <b>{l.name}</b>
                  <span className="yr"><bdi dir="ltr">{l.years}</bdi></span>
                  <span className={`lg-tag ${l.group}`}>{l.pos}</span>
                  <span className="ln">{l.line}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })}

      <section className="card bd-card">
        <div className="bd-q"><i />אגדת עולם מול אגדת מועדון</div>
        <p className="bd-p">{worldVsClub}</p>
      </section>
      <div className="small" style={{ textAlign: 'center' }}>לחיצה על שחקן פותחת את הכרטיס המלא. {legendsSource} תמונות: ויקישיתוף (Wikimedia Commons).</div>

      {open && <Sheet l={open} photos={photos} onClose={() => setOpen(undefined)} />}
    </>
  );
}
