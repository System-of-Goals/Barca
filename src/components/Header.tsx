import { formatTime } from '../lib/format';
import { asset } from '../data/useSiteData';

// Compact header: crest with a soft glow, title, and a small "updated" pill.
export function Header({ updatedAt, crest }: { updatedAt: string; crest?: string }) {
  return (
    <header className="top">
      <img className="top-crest" src={asset(crest) ?? `${import.meta.env.BASE_URL}icons/crest.svg`} alt="סמל המועדון" />
      <div className="top-text">
        <div className="top-title">ברצלונה</div>
        <div className="top-tagline">פינת האוהדים</div>
      </div>
      <span className="top-updated"><i />עודכן {formatTime(updatedAt)}</span>
    </header>
  );
}
