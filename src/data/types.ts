// Shape of the data the site reads. scripts/fetch-data.mjs writes it to
// public/data/site.json; the sample data is used when that file is missing.

export interface Team {
  name: string; // Hebrew display name
  crest?: string; // image URL; a placeholder is drawn when missing
}

export interface Match {
  id: string;
  competition: string; // Hebrew name, e.g. "לה ליגה"
  round: string; // e.g. "מחזור 14"
  kickoff: string; // ISO time (UTC); shown in Israel time
  venue: string;
  home: boolean; // true when Barcelona plays at home
  opponent: Team;
  status: 'scheduled' | 'live' | 'finished';
  barcaGoals?: number;
  opponentGoals?: number;
  minute?: number; // while live
}

export interface StandingSummary {
  competition: string;
  position: number;
  points: number;
  played: number;
  note?: string; // e.g. "2 נק׳ לפני ריאל מדריד"
}

export interface Leader {
  playerId: string;
  name: string;
  photo?: string;
  value: number;
  competition?: string; // which competition the count is for
}

// A post from the Telegram channel (public/data/news.json). The full post is shown
// with Telegram's embed widget; the fields here are for lists and the home page.
export interface NewsItem {
  id: string; // message number in the channel
  post: string; // "barcamaniail/1234"
  title: string; // first line of the post
  text?: string; // short preview
  media?: 'photo' | 'video';
  image?: string; // thumbnail on Telegram's image server
  hasText?: boolean;
  source: string; // channel name
  publishedAt: string; // ISO
  url: string; // https://t.me/barcamaniail/1234
}

export interface HistoryEvent {
  year: number;
  text: string;
}

export interface SiteData {
  isSample: boolean;
  updatedAt: string; // ISO
  crest?: string; // club crest, relative to the site root
  eurIls?: number; // today's euro → shekel rate
  leagueMini?: { competition: string; rows: { position: number; team: string; crest?: string; points: number; barca: boolean }[] };
  matches: Match[]; // the whole season, any order
  standings: StandingSummary[];
  topScorer?: Leader;
  topAssister?: Leader;
  todayInHistory?: HistoryEvent;
  news: NewsItem[];
}

// Details of a single match: public/data/matches/<id>.json
export interface MatchEvent {
  minute: string;
  side: 'barca' | 'opp';
  kind: 'goal' | 'yellow' | 'red' | 'sub' | 'other';
  label: string; // Hebrew, from the source
  player?: string;
  extra: string[]; // assist, or the player coming on
}

export interface LineupPlayer {
  id: string;
  name: string;
  number?: number;
  starting: boolean;
  position?: string;
  line?: number; // 0 = own goal line … 100 = opponent's
  side?: number; // 0 = left touchline … 100 = right (facing the attack)
  rating?: number;
  photo?: string;
  stats?: { name: string; value: string; cat?: number; top?: boolean }[]; // match stats, Hebrew names
  heatMap?: string; // image URL (365Scores)
  missing?: { kind: 'injury' | 'suspension'; reason?: string; expectedReturn?: string }; // not available for this match
}

export interface Lineup {
  formation?: string;
  players: LineupPlayer[];
}

export interface MatchStat {
  name: string;
  barca: string;
  opp: string;
  barcaShare?: number; // 0..1
}

export interface FormGame {
  date: string;
  opponent: string;
  crest?: string;
  home: boolean;
  for: number;
  against: number;
  result: 'win' | 'draw' | 'loss';
  competition: string;
}

export interface MissingPlayer {
  playerId: string;
  name?: string;
  kind: 'injury' | 'suspension';
  reason?: string;
  expectedReturn?: string;
  photo?: string;
}

export interface MatchPreview {
  /** Expected starting elevens (365Scores' prediction, or the official team sheet when `confirmed`). */
  lineups?: { barca?: Lineup & { confirmed?: boolean }; opp?: Lineup & { confirmed?: boolean } };
  form: { barca: FormGame[]; opp: FormGame[] };
  missing: { barca: MissingPlayer[]; opp: MissingPlayer[] };
  h2h: FormGame[]; // from Barcelona's side
}

export interface MatchDetail {
  id: string;
  preview?: MatchPreview;
  venue?: string;
  attendance?: number;
  referee?: string;
  events: MatchEvent[];
  lineups: { barca?: Lineup; opp?: Lineup };
  stats: MatchStat[];
}

// public/data/tables.json: one entry per competition Barcelona plays in.
export interface TableRow {
  position: number;
  team: string;
  crest?: string;
  barca: boolean;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  home?: { won: number; drawn: number; lost: number };
  away?: { won: number; drawn: number; lost: number };
  form: ('win' | 'draw' | 'loss')[];
}

export interface RankingRow {
  playerId: string;
  name: string;
  team?: string;
  barca: boolean;
  value: string;
  photo?: string;
}

export interface Ranking {
  name: string; // e.g. "שערים"
  rows: RankingRow[];
}

export interface CompetitionTables {
  competition: string;
  rows: TableRow[]; // empty for cups
  barcaRankings: Ranking[];
  allRankings: Ranking[];
}

// public/data/players.json: the squad and each player's season.
export interface SeasonStats {
  apps: number;
  starts: number;
  minutes: number;
  goals: number;
  assists: number;
  yellow: number;
  red: number;
  rating?: number; // average
}

export interface Player {
  id: string;
  name: string;
  fullName: string;
  number?: number;
  position?: string; // שוער / מגן / קשר / חלוץ
  detailedPosition?: string;
  age?: number;
  birthdate?: string;
  height?: number;
  nationality?: string;
  photo?: string;
  season?: SeasonStats;
  byCompetition?: (SeasonStats & { competition: string })[];
  unavailable?: { kind: 'injury' | 'suspension'; reason?: string; expectedReturn?: string };
  // From Wikidata
  career?: CareerSpell[];
  awards?: { name?: string; year?: number }[];
  titles?: { competition: string; seasons: string[] }[]; // won with Barcelona, e.g. "2024/25"
  wikipedia?: string;
}

export interface CareerSpell {
  team?: string;
  from?: number;
  to?: number; // missing = still there
  apps?: number;
  goals?: number;
  loan: boolean;
  national: boolean;
}

export interface Squad {
  coach?: Player & { formations?: { formation: string; games: number }[] };
  players: Player[];
  // Which match the injured/suspended list comes from.
  unavailableSource?: { opponent?: string; date: string; upcoming: boolean };
}

// public/data/highlights.json: match id → the ONE YouTube highlights video found for it.
export type Highlights = Record<string, { videoId: string; title: string }>;

// public/data/awards.json: the Golden Shoe race and the site's own Ballon d'Or index.
export interface AwardPlayer {
  id: string;
  name: string;
  team?: string;
  league: string;
  flag: string;
  photo?: string;
  barca: boolean;
  rank: number;
  goals: number;
  assists: number;
  rating: number;
  uclGoals: number;
  uclAssists: number;
  teamPos: number;
  points?: number; // Golden Shoe
  score?: number; // Ballon d'Or index, 0-100
}
export interface Awards {
  updatedAt: string;
  leagues: string[];
  goldenShoe: AwardPlayer[];
  goldenShoeBarca?: AwardPlayer;
  ballon: AwardPlayer[];
}
