import { formatTime } from '../lib/format';
import { asset } from '../data/useSiteData';

const todayLabel = () =>
  new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

// Banner header: club colors, a large faint crest behind, the crest with a gold glow, today's date.
export function Header({ updatedAt, crest }: { updatedAt: string; crest?: string }) {
  const src = asset(crest) ?? `${import.meta.env.BASE_URL}icons/crest.svg`;
  return (
    <header className="top">
      <img className="top-watermark" src={src} alt="" aria-hidden="true" />
      <div className="top-text">
        <div className="top-date">{todayLabel()}</div>
        <h1 className="top-title">ברצלונה</h1>
        <div className="top-motto">יותר ממועדון</div>
        <div className="top-line" />
      </div>
      <img className="top-crest" src={src} alt="סמל המועדון" />
      <span className="top-updated"><i />עודכן {formatTime(updatedAt)}</span>
    </header>
  );
}
