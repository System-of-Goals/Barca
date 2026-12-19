// The shape of a legend's full story page (/history/legend/:slug).
// Each story is its own file in this folder, loaded only when its page opens.

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string; tag?: string } // sub-heading, with an optional chip (a season, a year)
  | { t: 'list'; items: string[] }
  | { t: 'kv'; rows: [string, string][] } // label → value rows (ID card)
  | { t: 'table'; head: string[]; rows: string[][]; foot?: string[] }
  | { t: 'tiles'; items: { v: string; l: string }[] }
  | { t: 'quote'; text: string; by?: string }
  | { t: 'note'; text: string } // ⓘ a caveat about sources or numbers
  | { t: 'timeline'; items: { y: string; age?: string; text: string; big?: boolean }[] }
  | { t: 'facts'; items: { title: string; text: string }[] } // numbered list with a title per item
  | { t: 'bars'; items: { l: string; v: number }[]; max: number }; // scores out of max

export interface StorySection {
  title: string;
  icon: string;
  blocks: Block[];
}

export interface StoryTab {
  id: string;
  icon: string;
  label: string;
  sections: StorySection[];
}

export interface Story {
  slug: string;
  name: string; // must match the name in legends50
  latin: string;
  lived?: string;
  tagline: string;
  tags: string[];
  tiles: { v: string; l: string }[];
  tabs: StoryTab[];
  sources: string[];
  updated: string;
}
