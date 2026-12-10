// Past winners of the Ballon d'Or and the European Golden Shoe (hand-written).
export interface PastWinner {
  y: string;
  name: string;
  club: string;
  goals?: number;
  barca?: boolean;
}

const B = 'ברצלונה';
const RM = 'ריאל מדריד';
const JUV = 'יובנטוס';
const MIL = 'מילאן';
const BAY = 'באיירן מינכן';
const MU = 'מנצ׳סטר יונייטד';

// Newest first. Fill the latest season when it is known.
export const ballonWinners: PastWinner[] = [
  { y: '2025', name: 'אוסמן דמבלה', club: 'פריז סן ז׳רמן' },
  { y: '2024', name: 'רודרי', club: 'מנצ׳סטר סיטי' },
  { y: '2023', name: 'ליונל מסי', club: 'אינטר מיאמי' },
  { y: '2022', name: 'קארים בנזמה', club: RM },
  { y: '2021', name: 'ליונל מסי', club: 'פריז סן ז׳רמן' },
  { y: '2019', name: 'ליונל מסי', club: B, barca: true },
  { y: '2018', name: 'לוקה מודריץ׳', club: RM },
  { y: '2017', name: 'כריסטיאנו רונאלדו', club: RM },
  { y: '2016', name: 'כריסטיאנו רונאלדו', club: RM },
  { y: '2015', name: 'ליונל מסי', club: B, barca: true },
  { y: '2014', name: 'כריסטיאנו רונאלדו', club: RM },
  { y: '2013', name: 'כריסטיאנו רונאלדו', club: RM },
  { y: '2012', name: 'ליונל מסי', club: B, barca: true },
  { y: '2011', name: 'ליונל מסי', club: B, barca: true },
  { y: '2010', name: 'ליונל מסי', club: B, barca: true },
  { y: '2009', name: 'ליונל מסי', club: B, barca: true },
  { y: '2008', name: 'כריסטיאנו רונאלדו', club: MU },
  { y: '2007', name: 'קאקה', club: MIL },
  { y: '2006', name: 'פאביו קנבארו', club: RM },
  { y: '2005', name: 'רונאלדיניו', club: B, barca: true },
  { y: '2004', name: 'אנדריי שבצ׳נקו', club: MIL },
  { y: '2003', name: 'פאבל נדבד', club: JUV },
  { y: '2002', name: 'רונאלדו', club: RM },
  { y: '2001', name: 'מייקל אוון', club: 'ליברפול' },
  { y: '2000', name: 'לואיש פיגו', club: RM },
  { y: '1999', name: 'ריבאלדו', club: B, barca: true },
  { y: '1998', name: 'זינדין זידאן', club: JUV },
  { y: '1997', name: 'רונאלדו', club: 'אינטר' },
  { y: '1996', name: 'מתיאס זאמר', club: 'בורוסיה דורטמונד' },
  { y: '1995', name: 'ג׳ורג׳ וואה', club: MIL },
  { y: '1994', name: 'חריסטו סטויצ׳קוב', club: B, barca: true },
  { y: '1993', name: 'רוברטו באג׳ו', club: JUV },
  { y: '1992', name: 'מרקו פאן באסטן', club: MIL },
  { y: '1991', name: 'ז׳אן-פייר פאפן', club: 'מרסיי' },
  { y: '1990', name: 'לותר מתיאוס', club: 'אינטר' },
  { y: '1989', name: 'מרקו פאן באסטן', club: MIL },
  { y: '1988', name: 'מרקו פאן באסטן', club: MIL },
  { y: '1987', name: 'רוד חוליט', club: MIL },
  { y: '1986', name: 'איגור בלאנוב', club: 'דינמו קייב' },
  { y: '1985', name: 'מישל פלאטיני', club: JUV },
  { y: '1984', name: 'מישל פלאטיני', club: JUV },
  { y: '1983', name: 'מישל פלאטיני', club: JUV },
  { y: '1982', name: 'פאולו רוסי', club: JUV },
  { y: '1981', name: 'קרל-היינץ רומניגה', club: BAY },
  { y: '1980', name: 'קרל-היינץ רומניגה', club: BAY },
  { y: '1979', name: 'קווין קיגן', club: 'המבורג' },
  { y: '1978', name: 'קווין קיגן', club: 'המבורג' },
  { y: '1977', name: 'אלן סימונסן', club: 'מנשנגלדבאך' },
  { y: '1976', name: 'פרנץ בקנבאואר', club: BAY },
  { y: '1975', name: 'אולג בלוחין', club: 'דינמו קייב' },
  { y: '1974', name: 'יוהאן קרויף', club: B, barca: true },
  { y: '1973', name: 'יוהאן קרויף', club: B, barca: true },
  { y: '1972', name: 'פרנץ בקנבאואר', club: BAY },
  { y: '1971', name: 'יוהאן קרויף', club: 'אייאקס' },
  { y: '1970', name: 'גרד מילר', club: BAY },
  { y: '1969', name: 'ג׳אני ריברה', club: MIL },
  { y: '1968', name: 'ג׳ורג׳ בסט', club: MU },
  { y: '1967', name: 'פלוריאן אלברט', club: 'פרנצווארוש' },
  { y: '1966', name: 'בובי צ׳רלטון', club: MU },
  { y: '1965', name: 'אוזביו', club: 'בנפיקה' },
  { y: '1964', name: 'דניס לו', club: MU },
  { y: '1963', name: 'לב יאשין', club: 'דינמו מוסקבה' },
  { y: '1962', name: 'יוזף מאסופוסט', club: 'דוקלה פראג' },
  { y: '1961', name: 'עומר סיבורי', club: JUV },
  { y: '1960', name: 'לואיס סוארס', club: B, barca: true },
  { y: '1959', name: 'אלפרדו די סטפאנו', club: RM },
  { y: '1958', name: 'ריימון קופה', club: RM },
  { y: '1957', name: 'אלפרדו די סטפאנו', club: RM },
  { y: '1956', name: 'סטנלי מתיוס', club: 'בלקפול' },
];

export const ballonPending = { y: '2026', note: 'הזוכה יתווסף בקרוב' };
export const ballonNote = '2020 – הפרס לא חולק בגלל הקורונה';
export const ballonRecords = [
  { name: 'ליונל מסי', n: 8 },
  { name: 'כריסטיאנו רונאלדו', n: 5 },
  { name: 'יוהאן קרויף', n: 3 },
  { name: 'מישל פלאטיני', n: 3 },
  { name: 'מרקו פאן באסטן', n: 3 },
];

// Golden Shoe (European top scorer), newest first.
export const shoeWinners: PastWinner[] = [
  { y: '24/25', name: 'קיליאן אמבפה', club: RM, goals: 31 },
  { y: '23/24', name: 'הארי קיין', club: BAY, goals: 36 },
  { y: '22/23', name: 'ארלינג האלנד', club: 'מנצ׳סטר סיטי', goals: 36 },
  { y: '21/22', name: 'רוברט לבנדובסקי', club: BAY, goals: 35 },
  { y: '20/21', name: 'רוברט לבנדובסקי', club: BAY, goals: 41 },
  { y: '19/20', name: 'צ׳ירו אימובילה', club: 'לאציו', goals: 36 },
  { y: '18/19', name: 'ליונל מסי', club: B, goals: 36, barca: true },
  { y: '17/18', name: 'ליונל מסי', club: B, goals: 34, barca: true },
  { y: '16/17', name: 'ליונל מסי', club: B, goals: 37, barca: true },
  { y: '15/16', name: 'לואיס סוארס', club: B, goals: 40, barca: true },
  { y: '14/15', name: 'כריסטיאנו רונאלדו', club: RM, goals: 48 },
  { y: '13/14', name: 'רונאלדו / סוארס', club: 'ריאל מדריד / ליברפול', goals: 31 },
  { y: '12/13', name: 'ליונל מסי', club: B, goals: 46, barca: true },
  { y: '11/12', name: 'ליונל מסי', club: B, goals: 50, barca: true },
  { y: '10/11', name: 'כריסטיאנו רונאלדו', club: RM, goals: 40 },
  { y: '09/10', name: 'ליונל מסי', club: B, goals: 34, barca: true },
  { y: '08/09', name: 'דייגו פורלאן', club: 'אתלטיקו מדריד', goals: 32 },
  { y: '07/08', name: 'כריסטיאנו רונאלדו', club: MU, goals: 31 },
  { y: '06/07', name: 'פרנצ׳סקו טוטי', club: 'רומא', goals: 26 },
  { y: '05/06', name: 'לוקה טוני', club: 'פיורנטינה', goals: 31 },
  { y: '04/05', name: 'אנרי / פורלאן', club: 'ארסנל / ויאריאל', goals: 25 },
  { y: '03/04', name: 'תיירי אנרי', club: 'ארסנל', goals: 30 },
  { y: '02/03', name: 'רוי מקאי', club: 'דפורטיבו לה קורוניה', goals: 29 },
  { y: '01/02', name: 'מריו ז׳ארדל', club: 'ספורטינג ליסבון', goals: 42 },
  { y: '00/01', name: 'הנריק לרסון', club: 'סלטיק', goals: 35 },
  { y: '99/00', name: 'קווין פיליפס', club: 'סנדרלנד', goals: 30 },
  { y: '98/99', name: 'מריו ז׳ארדל', club: 'פורטו', goals: 36 },
  { y: '97/98', name: 'ניקוס מאכלאס', club: 'ויטסה', goals: 34 },
  { y: '96/97', name: 'רונאלדו', club: B, goals: 34, barca: true },
  { y: '89/90', name: 'הוגו סאנצ׳ס / סטויצ׳קוב', club: 'ריאל מדריד / צסק״א סופיה', goals: 38 },
  { y: '88/89', name: 'דורין מאטאוץ', club: 'דינמו בוקרשט', goals: 43 },
  { y: '87/88', name: 'טאנג׳ו צ׳ולאק', club: 'גלאטסראיי', goals: 39 },
  { y: '86/87', name: 'טוני פולסטר', club: 'אוסטריה וינה', goals: 39 },
  { y: '85/86', name: 'מרקו פאן באסטן', club: 'אייאקס', goals: 37 },
  { y: '84/85', name: 'פרננדו גומש', club: 'פורטו', goals: 39 },
  { y: '83/84', name: 'איאן ראש', club: 'ליברפול', goals: 32 },
  { y: '82/83', name: 'פרננדו גומש', club: 'פורטו', goals: 36 },
  { y: '81/82', name: 'וים קיפט', club: 'אייאקס', goals: 32 },
  { y: '80/81', name: 'גאורגי סלאבקוב', club: 'בוטב פלובדיב', goals: 31 },
  { y: '79/80', name: 'ארווין פאנדנברג', club: 'לירסה', goals: 39 },
  { y: '78/79', name: 'קס קיסט', club: 'אאז אלקמאר', goals: 34 },
  { y: '77/78', name: 'הנס קרנקל', club: 'ראפיד וינה', goals: 41 },
  { y: '76/77', name: 'דודו גאורגסקו', club: 'דינמו בוקרשט', goals: 47 },
  { y: '75/76', name: 'סוטיריס קאיאפס', club: 'אומוניה', goals: 39 },
  { y: '74/75', name: 'דודו גאורגסקו', club: 'דינמו בוקרשט', goals: 33 },
  { y: '73/74', name: 'הקטור יאסאלדה', club: 'ספורטינג ליסבון', goals: 46 },
  { y: '72/73', name: 'אוזביו', club: 'בנפיקה', goals: 40 },
  { y: '71/72', name: 'גרד מילר', club: BAY, goals: 40 },
  { y: '70/71', name: 'יוסיפ סקובלר', club: 'מרסיי', goals: 44 },
  { y: '69/70', name: 'גרד מילר', club: BAY, goals: 38 },
  { y: '68/69', name: 'פטר ז׳קוב', club: 'צסק״א סופיה', goals: 36 },
  { y: '67/68', name: 'אוזביו', club: 'בנפיקה', goals: 42 },
];

export const shoePending = { y: '25/26', note: 'הזוכה יתווסף בקרוב' };
export const shoeNote = 'בין 1991 ל-1996 הפרס לא חולק באופן רשמי';
export const shoeRecords = [
  { name: 'ליונל מסי', n: 6 },
  { name: 'כריסטיאנו רונאלדו', n: 4 },
  { name: 'לואיס סוארס', n: 2 },
  { name: 'רוברט לבנדובסקי', n: 2 },
  { name: 'תיירי אנרי', n: 2 },
];

/** Wins per club, most first (shared years count for each club). */
export function byClub(list: PastWinner[], top = 5) {
  const m = new Map<string, number>();
  for (const w of list) for (const c of w.club.split(' / ')) m.set(c, (m.get(c) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] === B ? -1 : b[0] === B ? 1 : 0)).slice(0, top);
}
