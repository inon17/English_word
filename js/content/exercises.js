/*
 * Collocation / fill-in-the-blank exercises.
 * Shape: { id, cardId, sentence (with ___), he, answers: [accepted typed answers],
 *          options: [choices incl. correct], why: Hebrew explanation of the correct
 *          answer, wrong: { option: Hebrew explanation why it doesn't fit } }
 * The first entry of `answers` is the canonical answer and must be in `options`.
 */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  App.content = App.content || {};

  App.content.exercises = [
    {
      id: 'x01', cardId: 'e01',
      sentence: 'I need to ___ a decision by Friday.', he: 'אני צריך לקבל החלטה עד יום שישי.',
      answers: ['make'], options: ['make', 'do', 'receive', 'give'],
      why: 'באנגלית "עושים" החלטה: make a decision.',
      wrong: {
        do: 'do משמש למשימות ופעולות (do homework, do the dishes), לא להחלטות.',
        receive: 'תרגום מילולי של "לקבל". receive a decision נשמע כאילו מישהו אחר החליט ושלח לך את ההחלטה.',
        give: 'give a decision לא קיים בשימוש רגיל.',
      },
    },
    {
      id: 'x02', cardId: 'e06',
      sentence: 'Can you ___ me your charger for an hour?', he: 'תוכל להשאיל לי את המטען שלך לשעה?',
      answers: ['lend'], options: ['lend', 'borrow', 'rent'],
      why: 'lend = לתת בהשאלה. מי שמשאיל הוא "you", לכן lend me.',
      wrong: {
        borrow: 'borrow = לקחת בהשאלה. אפשר לומר "Can I borrow your charger?", אבל לא "borrow me".',
        rent: 'rent = לשכור או להשכיר תמורת תשלום.',
      },
    },
    {
      id: 'x03', cardId: 'w01',
      sentence: "If we don't ___ the deadline, the release will slip.", he: 'אם לא נעמוד בדדליין, השחרור יידחה.',
      answers: ['meet'], options: ['meet', 'stand in', 'hold', 'do'],
      why: 'עומדים בדדליין = meet a deadline.',
      wrong: {
        'stand in': 'תרגום מילולי של "לעמוד ב". באנגלית זה לא מתחבר ל-deadline.',
        hold: 'hold a meeting = לקיים פגישה, אבל לא hold a deadline.',
        do: 'do a deadline לא קיים.',
      },
    },
    {
      id: 'x04', cardId: 'e03',
      sentence: "I'm really looking forward to ___ you.", he: 'אני ממש מחכה לראות אותך.',
      answers: ['seeing'], options: ['seeing', 'see', 'saw'],
      why: 'ב-look forward to, המילה to היא מילת יחס — לכן אחריה בא פועל עם ing.',
      wrong: {
        see: 'הטעות הכי נפוצה! to כאן היא לא "to" של שם הפועל, אלא מילת יחס, ולכן לא to see.',
        saw: 'saw הוא זמן עבר ולא מתאים אחרי to.',
      },
    },
    {
      id: 'x05', cardId: 'i01',
      sentence: "Don't take your family ___ granted.", he: 'אל תיקח את המשפחה שלך כמובן מאליו.',
      answers: ['for'], options: ['for', 'as', 'to', 'in'],
      why: 'הביטוי הקבוע הוא take something for granted.',
      wrong: {
        as: 'as granted לא קיים, למרות ה-"כ" שיש בעברית ב"כמובן מאליו".',
        to: 'to granted לא קיים.',
        in: 'in granted לא קיים.',
      },
    },
    {
      id: 'x06', cardId: 'e05',
      sentence: "Give me ten minutes, I'll ___ a shower first.", he: 'תן לי עשר דקות, אני מתקלח קודם.',
      answers: ['take', 'have'], options: ['take', 'make', 'do'],
      why: 'take a shower (אמריקאית) או have a shower (בריטית) — שניהם נכונים.',
      wrong: {
        make: 'make a shower לא קיים — make הוא ליצור משהו.',
        do: 'do a shower לא קיים.',
      },
    },
    {
      id: 'x07', cardId: 'w07',
      sentence: "He's ___ charge of the backup servers.", he: 'הוא אחראי על שרתי הגיבוי.',
      answers: ['in'], options: ['in', 'on', 'at', 'under'],
      why: 'הביטוי הקבוע: in charge of = אחראי על.',
      wrong: {
        on: 'תרגום של "על" מעברית — אבל באנגלית זה in charge of.',
        at: 'at charge לא קיים.',
        under: 'under charge לא קיים (under someone\'s charge = תחת אחריותו של מישהו, מבנה אחר).',
      },
    },
    {
      id: 'x08', cardId: 'w06',
      sentence: "I'd like to ___ an issue about the release process.", he: 'אני רוצה להעלות בעיה לגבי תהליך השחרור.',
      answers: ['raise'], options: ['raise', 'rise', 'lift', 'up'],
      why: 'raise an issue = להעלות נושא. raise תמיד מקבל מושא (an issue).',
      wrong: {
        rise: 'rise = לעלות בעצמו (המחירים עולים) — אין לו מושא, לכן לא rise an issue.',
        lift: 'lift = להרים פיזית (lift a box).',
        up: 'up היא לא פועל. אפשר לומר bring up an issue, אבל לא up לבד.',
      },
    },
    {
      id: 'x09', cardId: 'e09',
      sentence: "I'm ___ my way — see you in ten minutes.", he: 'אני בדרך — נתראה בעוד עשר דקות.',
      answers: ['on'], options: ['on', 'in', 'at', 'by'],
      why: 'on my way = בדרך (אליך).',
      wrong: {
        in: 'in my way = מפריע לי, חוסם אותי. משמעות הפוכה כמעט!',
        at: 'at my way לא קיים.',
        by: 'by the way = דרך אגב — ביטוי אחר לגמרי.',
      },
    },
    {
      id: 'x10', cardId: 'e10',
      sentence: 'Can you ___ me to call the vendor tomorrow?', he: 'תוכל להזכיר לי להתקשר לספק מחר?',
      answers: ['remind'], options: ['remind', 'remember', 'mention'],
      why: 'remind someone to do something = להזכיר למישהו לעשות משהו.',
      wrong: {
        remember: 'remember = לזכור בעצמך. אי אפשר "remember me to call".',
        mention: 'mention = להזכיר נושא בשיחה, לא לגרום למישהו לזכור.',
      },
    },
    {
      id: 'x11', cardId: 'w08',
      sentence: "Let's ___ a meeting for Tuesday at ten.", he: 'בוא נקבע פגישה ליום שלישי בעשר.',
      answers: ['schedule', 'arrange', 'book', 'set up'], options: ['schedule', 'determine', 'fix', 'decide'],
      why: 'schedule a meeting = לקבוע פגישה. (גם arrange / set up / book נכונים.)',
      wrong: {
        determine: 'determine = לקבוע במובן של להחליט או לברר (determine the cause = לברר את הסיבה).',
        fix: 'fix = לתקן. "fix a meeting" קיים בבריטית לא רשמית, אבל schedule טבעי ובטוח יותר.',
        decide: 'decide a meeting לא קיים — מחליטים על משהו: decide on a time.',
      },
    },
    {
      id: 'x12', cardId: 'e11',
      sentence: "I've lived in Haifa ___ five years.", he: 'אני גר בחיפה כבר חמש שנים.',
      answers: ['for'], options: ['for', 'since', 'from', 'during'],
      why: 'for + משך זמן (five years).',
      wrong: {
        since: 'since בא עם נקודת זמן: since 2020, since I was a child.',
        from: 'from בא בזוג from... to... (from 2015 to 2020).',
        during: 'during = במהלך אירוע (during the meeting), לא עם משך זמן במספרים.',
      },
    },
    {
      id: 'x13', cardId: 'w09',
      sentence: 'The database server ___ down at 3 a.m.', he: 'שרת מסד הנתונים נפל בשלוש לפנות בוקר.',
      answers: ['went'], options: ['went', 'fell', 'dropped', 'got'],
      why: 'go down = קרס, הפסיק לעבוד. בעבר: went down.',
      wrong: {
        fell: 'תרגום מילולי של "נפל". fell down = נפל פיזית על הרצפה.',
        dropped: 'dropped מתאים לחיבור שנותק (the call dropped), לא לשרת שקרס.',
        got: 'got down = ירד (מכיסא) או התייאש — לא קריסת שירות.',
      },
    },
    {
      id: 'x14', cardId: 'n04',
      sentence: "That's a very ___ plan — let's go with it.", he: 'זו תוכנית מאוד הגיונית — בוא נלך עליה.',
      answers: ['sensible'], options: ['sensible', 'sensitive', 'logic'],
      why: 'sensible = הגיוני ושקול.',
      wrong: {
        sensitive: 'sensitive = רגיש. False friend קלאסי מול sensible.',
        logic: 'logic הוא שם עצם (היגיון). שם התואר הוא logical.',
      },
    },
    {
      id: 'x15', cardId: 'n02',
      sentence: 'Is ten a.m. ___ for you?', he: 'עשר בבוקר נוח לך?',
      answers: ['convenient', 'good', 'ok', 'okay'], options: ['convenient', 'comfortable', 'comfort'],
      why: 'לגבי זמן ומיקום אומרים convenient (או פשוט good / OK).',
      wrong: {
        comfortable: 'comfortable = נוח לגוף (כיסא, נעליים), לא שעה ביומן.',
        comfort: 'comfort הוא שם עצם (נוחות, נחמה), לא שם תואר.',
      },
    },
    {
      id: 'x16', cardId: 'w05',
      sentence: 'After three restarts, the service ___ came back up.', he: 'אחרי שלוש הפעלות מחדש, השירות חזר לעבוד בסופו של דבר.',
      answers: ['eventually', 'finally'], options: ['eventually', 'possibly', 'actually'],
      why: 'eventually = בסופו של דבר, אחרי זמן.',
      wrong: {
        possibly: 'possibly = אולי. זו המילה ל"אבנטואלית" העברית — אבל כאן זה כבר קרה.',
        actually: 'actually = בעצם, למעשה. לא מתאר "אחרי זמן".',
      },
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
