// The head coach: details entered by hand (titles and career). Season record and formation are computed.
// Please check and correct – written from general knowledge, not yet confirmed by the site owner.

export interface CoachInfo {
  nameLatin: string;
  since: string; // MM/YYYY
  titles: { with: string; kind: 'barca' | 'club' | 'national'; items: { name: string; seasons: string[] }[] }[];
  career: { team: string; years: string; role?: string; now?: boolean }[];
  note: string;
}

export const coachInfo: CoachInfo = {
  nameLatin: 'Hans-Dieter Flick',
  since: '05/2024',
  titles: [
    {
      with: 'ברצלונה',
      kind: 'barca',
      items: [
        { name: 'אליפות ספרד', seasons: ['2024/25', '2025/26'] },
        { name: 'גביע המלך', seasons: ['2024/25'] },
        { name: 'סופר קאפ ספרדי', seasons: ['2024/25', '2025/26'] },
      ],
    },
    {
      with: 'באיירן מינכן',
      kind: 'club',
      items: [
        { name: 'ליגת האלופות', seasons: ['2019/20'] },
        { name: 'אליפות גרמניה', seasons: ['2019/20', '2020/21'] },
        { name: 'גביע גרמניה', seasons: ['2019/20'] },
        { name: 'סופר קאפ אירופי', seasons: ['2020'] },
        { name: 'סופר קאפ גרמני', seasons: ['2020'] },
        { name: 'גביע העולם למועדונים', seasons: ['2020'] },
      ],
    },
  ],
  career: [
    { team: 'ברצלונה', years: '2024 – היום', now: true },
    { team: 'נבחרת גרמניה', years: '2021 – 2023', role: 'מאמן ראשי' },
    { team: 'באיירן מינכן', years: '2019 – 2021' },
    { team: 'נבחרת גרמניה', years: '2006 – 2014', role: 'עוזר מאמן' },
    { team: 'הופנהיים', years: '2000 – 2005' },
  ],
  note: 'התארים והקריירה הוזנו ידנית ויעודכנו לפי המקור שתשלח.',
};
