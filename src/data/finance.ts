// Budget page content, from the site owner's summary (19/12/2026) of the club's audited
// accounts for 2025/26 and the approved 2026/27 budget. Amounts in millions of euros.

export interface Link { name: string; url: string }

export const docs = {
  accounts: {
    name: 'הדוח הכספי המבוקר 2025/26',
    about: 'רווח והפסד, מאזן, תזרים, חובות, שכר והעברות',
    url: 'https://www.fcbarcelona.com/fcbarcelona/document/2026/10/15/39e277df-1bf8-4361-bcb7-942e566cb3aa/Annual-accounts-and-auditing_ENG.pdf',
  },
  budget: {
    name: 'תקציב 2026/27 – מצגת המועדון',
    about: 'הכנסות והוצאות והשוואה לעונות קודמות',
    url: 'https://www.fcbarcelona.com/fcbarcelona/document/2026/10/15/59a1fa89-b9b7-43e1-a27d-66b7747e4063/3-Pressupost-Exercici-2026-27-CAT-DEF.pdf',
  },
  cap: {
    name: 'תקרת השכר הרשמית',
    about: 'תקרת עלות הסגל שאישרה לה ליגה ל-2026/27',
    url: 'https://www.fcbarcelona.com/fcbarcelona/document/2026/10/23/98d65d87-0e4c-43a7-948c-2a81dfcd4375/Indicador-37-Topall-salarial-LFP-1-.pdf',
  },
};

export const updated = '19/12/2026';

// Revenue by season (operating revenue as the club presents it in the budget).
export const revenueBySeason: { season: string; revenue: number; budget?: boolean }[] = [
  { season: '2024/25', revenue: 994 },
  { season: '2025/26', revenue: 1060 },
  { season: '2026/27', revenue: 1195, budget: true },
];

export const eras = [
  { years: '2019–21', title: 'המשבר', text: 'בקורונה ההכנסות קרסו והחוזים נשארו. ב-2020/21 עלות הספורט הגיעה לכ-98% מההכנסות.', tone: 'bad' },
  { years: '2021–23', title: 'המנופים', text: 'המועדון מכר חלק מההכנסות העתידיות (בעיקר זכויות שידור) כדי לקבל כסף מיד – עזרה לטווח קצר, לא הכנסה שחוזרת.', tone: 'mid' },
  { years: '2023–25', title: 'התייצבות', text: 'יותר הכנסות מסחריות ופחות עלות ספורט ביחס להכנסות – למרות שהקאמפ נואו היה סגור לשיפוץ.', tone: 'mid' },
  { years: '2025–27', title: 'צמיחה', text: 'לראשונה מעל מיליארד אירו בשנה, והתקציב מכוון לכמעט 1.2 מיליארד.', tone: 'good' },
] as const;

// 2026/27 budget: where the money comes from (with 2025/26 actuals).
export const income = [
  { name: 'ספונסרים ומסחר', icon: '🤝', now: 577, before: 527, text: 'חסויות (Nike, Spotify), פרסום, מוצרים ורישוי המותג. המקור הגדול ביותר ופחות תלוי בתוצאה של משחק אחד.' },
  { name: 'אצטדיון וכרטיסים', icon: '🏟️', now: 285, before: 225, text: 'כרטיסים, מנויים, VIP, אירוח עסקי ומוזיאון. תכנון לעלייה של €60M (כ-27%) – הנחה מרכזית בתקציב: אם פתיחת אזורים בקאמפ נואו תתעכב, ייפתח פער.' },
  { name: 'שידורים ומדיה', icon: '📺', now: 247, before: 246, text: 'זכויות השידור של לה ליגה והכסף ממפעלי אופ"א. תלוי בהצלחה ובחוזי השידור.' },
  { name: 'העברות שחקנים', icon: '🔁', now: 74, before: 43, text: 'רווח חשבונאי ממכירות – לא סכום המכירה. שחקן שנמכר ב-€50M ושוויו בספרים €30M מכניס כאן כ-€20M.' },
  { name: 'נכסים ואחר', icon: '📦', now: 13, before: 20, text: 'מכירת נכסים והכנסות שונות.' },
];

// 2026/27 budget: where the money goes.
export const spending = [
  { name: 'עלות ספורט', now: 636, text: 'שכר, פריסת דמי רכישה ועוד – בכל ענפי הספורט, לא רק הקבוצה הראשונה.' },
  { name: 'הנהלה ותפעול', now: 356, text: 'הפעלת המועדון, האצטדיון והפעילות המסחרית.' },
  { name: 'עובדים (לא ספורט)', now: 93, text: 'שכר העובדים במשרדים ובשירותים ועלויות נלוות.' },
  { name: 'אחר', now: 48, text: 'הוצאות שונות.' },
];

// From revenue to net profit, 2026/27 budget.
export const bridge = [
  { label: 'הכנסות', v: 1195 },
  { label: 'הוצאות תפעול', v: -1133 },
  { label: 'נשאר לפני מימון', v: 62, sum: true },
  { label: 'ריבית ומימון (מועדון + אצטדיון)', v: -67 },
  { label: 'התאמות חברות בנות', v: 6 },
  { label: 'רווח נקי מתוכנן', v: 1, sum: true },
];

// Audited 2025/26 results.
export const lastYear = {
  season: '2025/26',
  revenue: 1060,
  expenses: 1022,
  net: -17.8,
  ebitda: 149.8,
  ebitdaClub: 140,
  wages: 573.7,
  financeCost: 114.2,
  interestPaid: 93.9,
  operatingCash: -74.4,
  investments: 422.7,
};

export const debt = {
  rows: [
    { label: 'התחייבויות', a: 867.0, b: 910.3 },
    { label: 'כסף ונכסים שמקזזים', a: 397.6, b: 303.7 },
    { label: 'חוב נטו', a: 469.4, b: 606.6 },
  ],
  growth: 137.2,
  growthPct: 29,
  wide: 2680, // financial debt incl. stadium (external estimate, Nov 2026)
  wideSource: 'ניתוח חיצוני של The Esk, 17/11/2026',
  owedToClubs: 167.4,
  equity: -168.2,
  workingCapital: -376.8,
};

export const creditors = [
  { icon: '🏦', name: 'בנקים ואיגרות חוב', text: 'הלוואות שמחזירים עם ריבית' },
  { icon: '⚽', name: 'מועדונים אחרים', text: 'יתרות על רכישת שחקנים – כ-€167.4M' },
  { icon: '👕', name: 'שחקנים ועובדים', text: 'שכר, מענקים ותשלומים נדחים' },
  { icon: '🧾', name: 'ספקים ומסים', text: 'שירותים, עבודות ותשלומים לרשויות' },
  { icon: '🏗️', name: 'מימון האצטדיון', text: 'הלוואות ייעודיות לשיפוץ הקאמפ נואו' },
];

export const stadium = {
  funding: [
    { label: 'המימון המקורי (בקירוב)', v: 1500 },
    { label: 'תוספת לשיפוץ (ספטמבר 2026)', v: 300 },
    { label: 'גיוס נפרד כנגד זכויות שידור', v: 210 },
  ],
  bond: 'ב-13/11/2026 הושלמה הנפקת חוב של €300M לעבודות (Goldman Sachs)',
  why: ['חיזוק מבני גדול מהצפוי', 'עוד מתחמי VIP, אירוח וטכנולוגיה', 'עיכובים בבנייה ובפתיחה', 'מימון והכנסות שהתעכבו'],
  extraPerYear: 250,
  totalCostIncInterest: 3000,
};

export const cap = { limit: 582.77, before: 432 };

export const target = { season: '2030/31', revenue: 1450, ebitda: 370 };

export const grades: { area: string; grade: string; tone: 'good' | 'mid' | 'bad' }[] = [
  { area: 'הכנסות', grade: 'חזקות וצומחות', tone: 'good' },
  { area: 'מסחר וספונסרים', grade: 'מנוע הצמיחה', tone: 'good' },
  { area: 'עלות הספורט', grade: 'שיפור גדול מאז המשבר', tone: 'good' },
  { area: 'רווח נקי', grade: 'עדיין חלש', tone: 'mid' },
  { area: 'העברות', grade: 'השתפר, עדיין מוגבל', tone: 'mid' },
  { area: 'קאמפ נואו', grade: 'הזדמנות עם סיכון', tone: 'mid' },
  { area: 'מזומנים', grade: 'דורש מעקב', tone: 'bad' },
  { area: 'חובות', grade: 'גבוהים מאוד', tone: 'bad' },
];

// Wages tab.
export const wageMeasures = [
  { v: 636, name: 'עלות הספורט בתקציב', text: 'כל ענפי הספורט, כולל פריסת דמי הרכישה' },
  { v: 582.77, name: 'תקרת הסגל של לה ליגה', text: 'מדד לרישום שחקנים – כולל עלויות נוספות' },
  { v: 251.46, name: 'שכר בסיס של הקבוצה הראשונה', text: 'הערכת Capology – בלי בונוסים ועלויות נלוות' },
];

export const firstTeamCost = {
  season: '2025/26',
  total: 403.8,
  parts: [
    { name: 'שכר בסיס', v: 305.6 },
    { name: 'מענקים קבוצתיים', v: 61.5 },
    { name: 'הטבות ותמורה אחרת', v: 28.6 },
    { name: 'ביטוח סוציאלי', v: 4.1 },
    { name: 'פיצויים', v: 4.0 },
  ],
};
