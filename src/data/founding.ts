// The founding chapter (1899–1909), from the summary the site owner sent (based on the club's official history).

export const foundingLead = 'מודעה קטנה בעיתון, 12 חובבי כדורגל וצעיר שווייצרי עם חלום – כך נולד אחד המועדונים הגדולים בעולם.';

export const idTiles = [
  { value: String(new Date().getFullYear() - 1899 - (new Date() < new Date(new Date().getFullYear(), 10, 29) ? 1 : 0)), label: 'שנים' },
  { value: '12', label: 'מייסדים' },
  { value: 'ואלטר וילד', label: 'נשיא ראשון' },
  { value: 'Barça', label: 'כינוי' },
  { value: 'Culés', label: 'האוהדים' },
  { value: 'Socios', label: 'בעלי המועדון' },
];

export const gamper = {
  dates: '1877–1930 · וינטרטור, שווייץ',
  role: 'מייסד, שחקן, קפטן, ו-5 פעמים נשיא',
  text: 'נולד בשם הנס גאמפר. הגיע לברצלונה ב-1898 לעבוד בחברת החשמליות של סאריה, אחרי שכבר היה מעורב בהקמת פ.צ. ציריך. הוא רצה מועדון:',
  principles: ['🌍 פתוח לכל מוצא', '⚽ אהבת הספורט', '🗳️ החברים מנהלים', '🏙️ שייך לעיר'],
  end: 'אימץ את השם הקטלאני ז׳ואן. נפטר ב-30 ביולי 1930, בגיל 52. גביע ז׳ואן גאמפר ומתחם האימונים של המועדון נקראים על שמו.',
};

export const founders: { name: string; from: string; founder?: boolean }[] = [
  { name: 'ז׳ואן גאמפר', from: 'שווייץ', founder: true },
  { name: 'ואלטר וילד', from: 'שווייץ' },
  { name: 'אוטו קינצלי', from: 'שווייץ' },
  { name: 'ג׳ון פרסונס', from: 'אנגליה' },
  { name: 'ויליאם פרסונס', from: 'אנגליה' },
  { name: 'אוטו מאייר', from: 'גרמניה' },
  { name: 'ליואיס ד׳אוסו', from: 'קטלוניה' },
  { name: 'ברתומאו טראדס', from: 'קטלוניה' },
  { name: 'פרה קאבוט', from: 'קטלוניה' },
  { name: 'קרלס פוז׳ול', from: 'קטלוניה' },
  { name: 'ז׳וזפ ליובט', from: 'קטלוניה' },
  { name: 'אנריק דוקאי', from: 'אראגון' },
];

export const colourTheories = [
  { title: 'ראגבי אנגלי', text: 'בית הספר Merchant Taylors׳ של האחים ויטי', best: true },
  { title: 'פ.צ. באזל', text: 'הקבוצה השווייצרית שבה שיחק גאמפר' },
  { title: 'קבוצות בשווייץ', text: 'השפעה מקבוצות שגאמפר הכיר' },
];

export const membersGrowth = [
  { year: '1908', label: '38', value: 38 },
  { year: '1909', label: '200+', value: 200 },
  { year: '1913', label: '1,000+', value: 1000 },
  { year: '1917', label: '2,000+', value: 2000 },
  { year: '1924', label: '12,207', value: 12207 },
];
