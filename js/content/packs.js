/*
 * Starter content. Card ids are STABLE: progress is keyed by id, so never
 * rename an id once shipped (editing text is fine).
 *
 * Card shape:
 * { id, term, ipa, pos, he, nuance, examples: [{ en, he, hints: [[chunk, heGloss], ...] }] }
 * hints: each chunk must appear verbatim (case-insensitive) in `en`.
 */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  App.content = App.content || {};

  const ex = (en, he, hints) => ({ en, he, hints: hints || [] });

  App.content.packs = [
    {
      id: 'everyday',
      title: 'יומיום ושיחה',
      subtitle: 'Everyday & Conversational',
      description: 'ביטויים לשיחה טבעית — והמלכודות של תרגום מילולי מעברית.',
      icon: 'chat',
      cards: [
        {
          id: 'e01', term: 'make a decision', ipa: '/meɪk ə dɪˈsɪʒən/', pos: 'collocation',
          he: 'לקבל החלטה',
          nuance: 'בעברית "מקבלים" החלטה, ובאנגלית "עושים" אותה: make a decision. אל תתרגמו מילולית "receive a decision" או "get a decision". (באנגלית בריטית רשמית שומעים גם take a decision, אבל make היא הבחירה הבטוחה.)',
          examples: [
            ex('We need to make a decision by Friday.', 'אנחנו צריכים לקבל החלטה עד יום שישי.', [['need to', 'צריכים'], ['make a decision', 'לקבל החלטה'], ['by Friday', 'עד יום שישי']]),
            ex('She made the decision to leave her job.', 'היא קיבלה את ההחלטה לעזוב את העבודה שלה.', [['made the decision to', 'קיבלה את ההחלטה ל'], ['leave her job', 'לעזוב את העבודה שלה']]),
          ],
        },
        {
          id: 'e02', term: 'actually', ipa: '/ˈæktʃuəli/', pos: 'adverb',
          he: 'בעצם, למעשה, בפועל',
          nuance: 'False friend: actually הוא לא "אקטואלי". אקטואלי בעברית = current / topical / relevant. actually משמש לתיקון או להפתעה: "Actually, I was wrong" = "בעצם, טעיתי".',
          examples: [
            ex("Actually, I've changed my mind.", 'בעצם, שיניתי את דעתי.', [['Actually', 'בעצם'], ['changed my mind', 'שיניתי את דעתי']]),
            ex('Is that actually true?', 'זה באמת נכון?', [['actually', 'באמת, בפועל']]),
            ex('This topic is very relevant right now.', 'הנושא הזה מאוד אקטואלי עכשיו.', [['relevant', 'אקטואלי, רלוונטי'], ['right now', 'עכשיו']]),
          ],
        },
        {
          id: 'e03', term: 'look forward to', ipa: '/lʊk ˈfɔːrwərd tuː/', pos: 'phrasal verb',
          he: 'לצפות ל־, לחכות (בהתרגשות) ל־',
          nuance: 'אחרי to מגיע שם עצם או פועל עם ing: looking forward to seeing you (ולא to see). ו-"I\'m waiting for the trip" לא מבטא התרגשות כמו "מחכה לטיול" בעברית — לזה אומרים I\'m looking forward to the trip.',
          examples: [
            ex("I'm looking forward to seeing you next week.", 'אני מחכה לראות אותך בשבוע הבא.', [['looking forward to', 'מחכה ל'], ['seeing you', 'לראות אותך'], ['next week', 'בשבוע הבא']]),
            ex('We look forward to hearing from you.', 'נשמח לשמוע ממך. (סיום רשמי של מייל)', [['look forward to', 'מצפים ל'], ['hearing from you', 'לשמוע ממך']]),
          ],
        },
        {
          id: 'e04', term: 'How come…?', ipa: '/haʊ ˈkʌm/', pos: 'expression',
          he: 'איך זה ש...? למה?',
          nuance: 'אחרי How come שומרים על סדר מילים של משפט רגיל, בלי היפוך: "How come you\'re late?" ולא "How come are you late?". זה גם רך יותר מ-Why ונשמע פחות מאשים.',
          examples: [
            ex("How come you didn't call me?", 'איך זה שלא התקשרת אליי?', [['How come', 'איך זה ש'], ["didn't call me", 'לא התקשרת אליי']]),
            ex("How come the printer works today?", 'איך זה שהמדפסת עובדת היום?', [['How come', 'איך זה ש'], ['works today', 'עובדת היום']]),
          ],
        },
        {
          id: 'e05', term: 'take a shower', ipa: '/teɪk ə ˈʃaʊər/', pos: 'collocation',
          he: 'להתקלח',
          nuance: 'בעברית זה פועל אחד, באנגלית צירוף: take a shower (אמריקאית) או have a shower (בריטית). אף פעם לא make a shower או do a shower.',
          examples: [
            ex("I'll take a quick shower before dinner.", 'אני אתקלח מהר לפני ארוחת הערב.', [['take a quick shower', 'להתקלח מהר'], ['before dinner', 'לפני ארוחת הערב']]),
          ],
        },
        {
          id: 'e06', term: 'lend', ipa: '/lɛnd/', pos: 'verb',
          he: 'להשאיל (לתת למישהו)',
          nuance: 'בעברית "להשאיל" ו"לשאול" קרובים ומתבלבלים. lend = אני נותן: "Can you lend me your pen?". borrow = אני לוקח: "Can I borrow your pen?". לא אומרים "Can you borrow me".',
          examples: [
            ex('Could you lend me twenty shekels?', 'תוכל להשאיל לי עשרים שקל?', [['Could you', 'תוכל'], ['lend me', 'להשאיל לי']]),
            ex('Can I borrow your car this weekend?', 'אפשר לשאול את האוטו שלך בסוף השבוע?', [['borrow', 'לשאול (לקחת בהשאלה)'], ['this weekend', 'בסוף השבוע הזה']]),
          ],
        },
        {
          id: 'e07', term: 'pretty (= quite)', ipa: '/ˈprɪti/', pos: 'adverb',
          he: 'די, למדי',
          nuance: 'לפני שם תואר pretty לא אומר "יפה" אלא "די": pretty good = די טוב. לכן pretty ugly = די מכוער, וזו לא סתירה.',
          examples: [
            ex('The movie was pretty good.', 'הסרט היה די טוב.', [['pretty good', 'די טוב']]),
            ex("I'm pretty sure he's right.", 'אני די בטוח שהוא צודק.', [['pretty sure', 'די בטוח'], ["he's right", 'הוא צודק']]),
          ],
        },
        {
          id: 'e08', term: "I don't mind", ipa: '/aɪ doʊnt ˈmaɪnd/', pos: 'expression',
          he: 'לא מפריע לי, מבחינתי זה בסדר',
          nuance: '"לא אכפת לי" בעברית יכול להיות נעים או מזלזל. באנגלית יש הבדל ברור: I don\'t mind = זה בסדר מבחינתי (נעים ומסכים). I don\'t care = לרוב נשמע אדיש ואפילו גס.',
          examples: [
            ex("I don't mind waiting.", 'לא מפריע לי לחכות.', [["I don't mind", 'לא מפריע לי'], ['waiting', 'לחכות']]),
            ex('Do you mind if I open the window?', 'אכפת לך אם אפתח את החלון?', [['Do you mind if', 'אכפת לך אם'], ['open the window', 'לפתוח את החלון']]),
          ],
        },
        {
          id: 'e09', term: 'on my way', ipa: '/ɑːn maɪ ˈweɪ/', pos: 'expression',
          he: 'בדרך (אליך)',
          nuance: '"I\'m on my way" = אני בדרך. אבל "in the way" = מפריע, חוסם: "You\'re in the way" = אתה עומד בדרך. מילת יחס אחת מבדילה בין "מגיע" ל"מפריע".',
          examples: [
            ex("I'm on my way — see you in ten minutes.", 'אני בדרך — נתראה בעוד עשר דקות.', [['on my way', 'בדרך'], ['see you', 'נתראה'], ['in ten minutes', 'בעוד עשר דקות']]),
            ex('Sorry, am I in the way?', 'סליחה, אני מפריע?', [['in the way', 'מפריע, חוסם']]),
          ],
        },
        {
          id: 'e10', term: 'remind', ipa: '/rɪˈmaɪnd/', pos: 'verb',
          he: 'להזכיר (למישהו)',
          nuance: 'בעברית "להזכיר" עושה שלושה תפקידים, ובאנגלית לכל אחד מילה: remind someone = לגרום למישהו לזכור; remember = לזכור בעצמך; mention = להזכיר נושא בשיחה. "He mentioned your name" ולא "He reminded your name".',
          examples: [
            ex('Can you remind me to call the bank?', 'תוכל להזכיר לי להתקשר לבנק?', [['remind me to', 'להזכיר לי ל'], ['call the bank', 'להתקשר לבנק']]),
            ex('She mentioned the project in the meeting.', 'היא הזכירה את הפרויקט בישיבה.', [['mentioned', 'הזכירה (בשיחה)'], ['in the meeting', 'בישיבה']]),
            ex('You remind me of my brother.', 'אתה מזכיר לי את אח שלי.', [['remind me of', 'מזכיר לי את']]),
          ],
        },
        {
          id: 'e11', term: 'for (+ duration)', ipa: '/fɔːr/', pos: 'preposition',
          he: '(כבר) ... — משך זמן',
          nuance: '"אני גר פה כבר חמש שנים" — בעברית זה זמן הווה. באנגלית צריך present perfect + for: "I\'ve lived here for five years", ולא "I live here five years". for = משך זמן; since = מנקודת זמן (since 2020).',
          examples: [
            ex("I've worked here for three years.", 'אני עובד כאן כבר שלוש שנים.', [["I've worked", 'אני עובד (כבר)'], ['for three years', 'שלוש שנים']]),
            ex("We've known each other since 2015.", 'אנחנו מכירים מאז 2015.', [['known each other', 'מכירים זה את זה'], ['since', 'מאז']]),
          ],
        },
      ],
    },

    {
      id: 'work',
      title: 'עבודה וטכנולוגיה',
      subtitle: 'Work & Tech',
      description: 'שפת המשרד, המיילים וחדר השרתים — בלי עברית-אנגלית.',
      icon: 'briefcase',
      cards: [
        {
          id: 'w01', term: 'meet a deadline', ipa: '/miːt ə ˈdɛdlaɪn/', pos: 'collocation',
          he: 'לעמוד בדדליין / במועד האחרון',
          nuance: 'בעברית "לעמוד ב...", אבל באנגלית meet a deadline — לא "stand in a deadline". ההפך: miss a deadline (לפספס). להאריך: extend a deadline.',
          examples: [
            ex('We worked late to meet the deadline.', 'עבדנו עד מאוחר כדי לעמוד בדדליין.', [['worked late', 'עבדנו עד מאוחר'], ['meet the deadline', 'לעמוד בדדליין']]),
            ex('If we miss the deadline, the client will be upset.', 'אם נפספס את הדדליין, הלקוח יתעצבן.', [['miss the deadline', 'לפספס את הדדליין'], ['upset', 'כועס, נסער']]),
          ],
        },
        {
          id: 'w02', term: 'follow up', ipa: '/ˌfɑːloʊ ˈʌp/', pos: 'phrasal verb',
          he: 'לחזור אל מישהו בהמשך, להמשיך לטפל בנושא',
          nuance: 'אין לזה מקבילה של מילה אחת בעברית. follow up (on something) = לחזור לנושא ולבדוק מה קורה. כשם עצם: a follow-up (עם מקף). שימו לב: "I\'m following you" = אני מבין אותך — משמעות אחרת לגמרי.',
          examples: [
            ex("I'll follow up with the vendor tomorrow.", 'אחזור לספק מחר.', [['follow up with', 'לחזור אל'], ['vendor', 'ספק']]),
            ex("Just a quick follow-up on yesterday's email.", 'רק המשך קצר למייל של אתמול.', [['follow-up on', 'המשך ל-, מעקב אחרי'], ["yesterday's email", 'המייל של אתמול']]),
          ],
        },
        {
          id: 'w03', term: 'troubleshoot', ipa: '/ˈtrʌbəlʃuːt/', pos: 'verb',
          he: 'לאתר ולפתור תקלה',
          nuance: 'בעברית אומרים "לעשות טרבלשוטינג". באנגלית זה פשוט פועל: "I\'m troubleshooting the VPN". בזמן עבר: troubleshot או troubleshooted (שניהם בשימוש).',
          examples: [
            ex('I spent the morning troubleshooting the network issue.', 'ביליתי את הבוקר באיתור תקלת הרשת.', [['spent the morning', 'ביליתי את הבוקר'], ['troubleshooting', 'באיתור ופתרון תקלה'], ['network issue', 'תקלת רשת']]),
          ],
        },
        {
          id: 'w04', term: 'roll back', ipa: '/roʊl ˈbæk/', pos: 'phrasal verb',
          he: 'להחזיר לגרסה קודמת',
          nuance: 'כפועל: שתי מילים (roll back). כשם עצם: מילה אחת (a rollback). והתרגום המילולי "return back" שגוי — return כבר כולל את "back".',
          examples: [
            ex('We had to roll back the update.', 'נאלצנו להחזיר את העדכון לאחור.', [['had to', 'נאלצנו'], ['roll back the update', 'להחזיר את העדכון לאחור']]),
            ex('Do we have a rollback plan?', 'יש לנו תוכנית חזרה לאחור?', [['rollback plan', 'תוכנית חזרה לאחור']]),
          ],
        },
        {
          id: 'w05', term: 'eventually', ipa: '/ɪˈvɛntʃuəli/', pos: 'adverb',
          he: 'בסופו של דבר',
          nuance: 'False friend קלאסי! "אבנטואלית" בעברית = אולי, אם יהיה צורך. eventually באנגלית = בסוף, אחרי זמן — זה בטוח קורה. ל"אבנטואלית" אומרים possibly או if needed.',
          examples: [
            ex('The service eventually came back up.', 'השירות חזר לעבוד בסופו של דבר.', [['eventually', 'בסופו של דבר'], ['came back up', 'חזר לעבוד']]),
            ex('We may possibly need another server.', 'אבנטואלית נצטרך שרת נוסף.', [['possibly', 'אולי, אבנטואלית'], ['another server', 'שרת נוסף']]),
          ],
        },
        {
          id: 'w06', term: 'raise an issue', ipa: '/reɪz ən ˈɪʃuː/', pos: 'collocation',
          he: 'להעלות נושא / בעיה',
          nuance: '"להעלות" כאן הוא raise — לא lift ולא "up". אפשר גם bring up: "He brought up the budget". ושימו לב: raise = להעלות משהו (יש מושא), rise = לעלות בעצמו.',
          examples: [
            ex("I'd like to raise an issue about the backups.", 'אני רוצה להעלות בעיה לגבי הגיבויים.', [['raise an issue', 'להעלות בעיה'], ['about the backups', 'לגבי הגיבויים']]),
            ex('He brought up the budget at the meeting.', 'הוא העלה את נושא התקציב בישיבה.', [['brought up', 'העלה (נושא)'], ['budget', 'תקציב']]),
          ],
        },
        {
          id: 'w07', term: 'in charge of', ipa: '/ɪn ˈtʃɑːrdʒ əv/', pos: 'expression',
          he: 'אחראי על',
          nuance: '"אחראי על" → in charge of או responsible for. לא "responsible on" — מילת היחס "על" בעברית מטעה כאן.',
          examples: [
            ex("Who's in charge of the backup servers?", 'מי אחראי על שרתי הגיבוי?', [['in charge of', 'אחראי על'], ['backup servers', 'שרתי גיבוי']]),
            ex("She's responsible for security updates.", 'היא אחראית על עדכוני האבטחה.', [['responsible for', 'אחראית על'], ['security updates', 'עדכוני אבטחה']]),
          ],
        },
        {
          id: 'w08', term: 'schedule a meeting', ipa: '/ˈskɛdʒuːl ə ˈmiːtɪŋ/', pos: 'collocation',
          he: 'לקבוע פגישה',
          nuance: '"לקבוע" פגישה ≠ determine או fix. אומרים schedule / set up / arrange a meeting. determine = לקבוע במובן של להחליט או לברר עובדה.',
          examples: [
            ex("Let's schedule a meeting for Tuesday.", 'בוא נקבע פגישה ליום שלישי.', [["Let's", 'בוא נ...'], ['schedule a meeting', 'לקבוע פגישה']]),
            ex('Can you set up a call with the team?', 'תוכל לתאם שיחה עם הצוות?', [['set up a call', 'לתאם שיחה'], ['with the team', 'עם הצוות']]),
          ],
        },
        {
          id: 'w09', term: 'go down', ipa: '/ɡoʊ ˈdaʊn/', pos: 'phrasal verb',
          he: 'לקרוס, "ליפול" (שרת / שירות)',
          nuance: '"השרת נפל" — אל תתרגמו "the server fell". אומרים the server went down או crashed. ההפך: come back up / be back up. אירוע כזה נקרא an outage.',
          examples: [
            ex('The mail server went down at 3 a.m.', 'שרת הדואר נפל בשלוש לפנות בוקר.', [['went down', 'נפל, קרס'], ['at 3 a.m.', 'בשלוש לפנות בוקר']]),
            ex('The outage lasted two hours.', 'ההשבתה נמשכה שעתיים.', [['outage', 'השבתה, נפילה'], ['lasted', 'נמשכה']]),
          ],
        },
        {
          id: 'w10', term: 'heads-up', ipa: '/ˈhɛdz ʌp/', pos: 'noun',
          he: 'עדכון מראש, התראה מוקדמת',
          nuance: 'give someone a heads-up = לעדכן מראש כדי שלא יופתע. קליל ונפוץ מאוד בעבודה — מקביל ל"רק שתדע" או "שיהיה לך בראש".',
          examples: [
            ex('Thanks for the heads-up!', 'תודה שעדכנת מראש!', [['heads-up', 'עדכון מראש']]),
            ex('Just a heads-up: the patch window starts at 22:00.', 'רק שתדע: חלון העדכונים מתחיל ב-22:00.', [['Just a heads-up', 'רק שתדע'], ['patch window', 'חלון עדכונים']]),
          ],
        },
        {
          id: 'w11', term: 'bandwidth (figurative)', ipa: '/ˈbændwɪdθ/', pos: 'noun',
          he: 'פניות, זמן ואנרגיה פנויים',
          nuance: 'בעבודה משתמשים ב-bandwidth גם כדימוי: "I don\'t have the bandwidth" = אין לי פניות כרגע. זה שימוש לא רשמי — במייל רשמי עדיף "I don\'t have the capacity right now".',
          examples: [
            ex("I don't have the bandwidth to take on another project.", 'אין לי פניות לקחת עוד פרויקט.', [['bandwidth', 'פניות, זמן פנוי'], ['take on', 'לקחת על עצמי'], ['another project', 'עוד פרויקט']]),
          ],
        },
      ],
    },

    {
      id: 'idioms',
      title: 'ניבים וניסוח טבעי',
      subtitle: 'Idioms & Natural Phrasing',
      description: 'ניבים שישמעו אותך כמו דובר שוטף — ומה עושים עם "קטן עליי".',
      icon: 'sparkle',
      cards: [
        {
          id: 'i01', term: 'take for granted', ipa: '/teɪk fər ˈɡræntɪd/', pos: 'idiom',
          he: 'לקחת כמובן מאליו',
          nuance: 'המטפורה כמעט זהה לעברית — מצוין. שימו לב למבנה: take something / someone for granted — המושא באמצע. ובסביל: "It\'s taken for granted that..."',
          examples: [
            ex("Don't take your health for granted.", 'אל תיקח את הבריאות שלך כמובן מאליו.', [['take your health for granted', 'לקחת את הבריאות שלך כמובן מאליו']]),
            ex('He felt that his team took him for granted.', 'הוא הרגיש שהצוות שלו לוקח אותו כמובן מאליו.', [['felt that', 'הרגיש ש'], ['took him for granted', 'לקחו אותו כמובן מאליו']]),
          ],
        },
        {
          id: 'i02', term: 'a piece of cake', ipa: '/ə ˌpiːs əv ˈkeɪk/', pos: 'idiom',
          he: 'קלי קלות, "קטן עליי"',
          nuance: '"קטן עליי" — אל תתרגמו "It\'s small on me" (זה נשמע כמו בגד שקטן עליך!). אומרים "It\'s a piece of cake", או פשוט "No problem" / "Easy".',
          examples: [
            ex('The exam was a piece of cake.', 'המבחן היה קלי קלות.', [['exam', 'מבחן'], ['a piece of cake', 'קלי קלות']]),
          ],
        },
        {
          id: 'i03', term: 'not my cup of tea', ipa: '/nɑːt maɪ ˌkʌp əv ˈtiː/', pos: 'idiom',
          he: 'לא הקטע שלי',
          nuance: '"זה לא הקטע שלי" — לא "It\'s not my piece". אומרים "It\'s not my cup of tea", או בקליל "It\'s not really my thing".',
          examples: [
            ex("Horror movies aren't really my cup of tea.", 'סרטי אימה הם לא ממש הקטע שלי.', [['Horror movies', 'סרטי אימה'], ['my cup of tea', 'הקטע שלי']]),
          ],
        },
        {
          id: 'i04', term: 'break the ice', ipa: '/breɪk ði ˈaɪs/', pos: 'idiom',
          he: 'לשבור את הקרח',
          nuance: 'אותה מטפורה בדיוק כמו בעברית, אז אפשר להשתמש בביטחון. שם העצם: an icebreaker = שאלה או פעילות ששוברת את הקרח.',
          examples: [
            ex('He told a joke to break the ice.', 'הוא סיפר בדיחה כדי לשבור את הקרח.', [['told a joke', 'סיפר בדיחה'], ['break the ice', 'לשבור את הקרח']]),
          ],
        },
        {
          id: 'i05', term: 'out of the blue', ipa: '/ˌaʊt əv ðə ˈbluː/', pos: 'idiom',
          he: 'פתאום, משום מקום, בלי הודעה מוקדמת',
          nuance: 'בעברית "פתאום" או "משום מקום". from nowhere קיים, אבל out of the blue טבעי יותר כשמדובר בהפתעה (טלפון, הודעה, החלטה).',
          examples: [
            ex('She called me out of the blue after ten years.', 'היא התקשרה אליי פתאום אחרי עשר שנים.', [['out of the blue', 'פתאום, משום מקום'], ['after ten years', 'אחרי עשר שנים']]),
          ],
        },
        {
          id: 'i06', term: 'beat around the bush', ipa: '/ˌbiːt əˌraʊnd ðə ˈbʊʃ/', pos: 'idiom',
          he: 'לדבר מסביב, "למרוח", לא לגשת לעניין',
          nuance: 'בדרך כלל בא בשלילה: "Stop beating around the bush" = די למרוח, תגיע לעניין. ההפך: get to the point. (בבריטית: beat about the bush.)',
          examples: [
            ex('Stop beating around the bush and tell me what happened.', 'די למרוח ותגיד לי מה קרה.', [['beating around the bush', 'מדבר מסביב, מורח'], ['tell me what happened', 'תגיד לי מה קרה']]),
          ],
        },
        {
          id: 'i07', term: 'on the same page', ipa: '/ɑːn ðə ˌseɪm ˈpeɪdʒ/', pos: 'idiom',
          he: 'מתואמים, "באותו ראש"',
          nuance: '"באותו ראש" לא מתורגם ל-"in the same head". אומרים "We\'re on the same page". נפוץ מאוד לפני פרויקט: "Let\'s make sure we\'re all on the same page".',
          examples: [
            ex("Let's make sure we're all on the same page.", 'בואו נוודא שכולנו מתואמים.', [['make sure', 'לוודא'], ['on the same page', 'מתואמים, באותו ראש']]),
          ],
        },
        {
          id: 'i08', term: 'make sense', ipa: '/meɪk ˈsɛns/', pos: 'collocation',
          he: 'להיות הגיוני / מובן',
          nuance: '"זה הגיוני" → "It makes sense". לא "It\'s logic" (logic הוא שם עצם; שם התואר הוא logical). "Does that make sense?" = "זה מובן?" — שאלה מנומסת ונפוצה מאוד.',
          examples: [
            ex('That makes sense.', 'זה הגיוני.', [['makes sense', 'הגיוני']]),
            ex('Does that make sense to you?', 'זה מובן לך?', [['make sense to you', 'מובן לך']]),
          ],
        },
        {
          id: 'i09', term: 'hang in there', ipa: '/ˌhæŋ ɪn ˈðɛr/', pos: 'idiom',
          he: 'תחזיק מעמד',
          nuance: 'מילת עידוד למי שעובר תקופה קשה — "תחזיק מעמד", "יהיה בסדר". לא להתבלבל עם hold on, שהוא בעיקר "רגע, חכה" (למשל בטלפון).',
          examples: [
            ex("I know it's a tough week — hang in there!", 'אני יודע שזה שבוע קשה — תחזיק מעמד!', [['tough week', 'שבוע קשה'], ['hang in there', 'תחזיק מעמד']]),
          ],
        },
        {
          id: 'i10', term: 'call it a day', ipa: '/ˌkɔːl ɪt ə ˈdeɪ/', pos: 'idiom',
          he: 'לסיים להיום',
          nuance: '"יאללה, סוגרים להיום" → "Let\'s call it a day". בשעות הלילה אפשר גם "call it a night".',
          examples: [
            ex("It's almost seven — let's call it a day.", 'כמעט שבע — בוא נסיים להיום.', [['almost seven', 'כמעט שבע'], ['call it a day', 'לסיים להיום']]),
          ],
        },
        {
          id: 'i11', term: 'the ball is in your court', ipa: '/ðə ˈbɔːl ɪz ɪn jʊr ˈkɔːrt/', pos: 'idiom',
          he: 'הכדור אצלך, תורך לפעול',
          nuance: 'בעברית "הכדור בידיים שלך". באנגלית הכדור במגרש שלך (court = מגרש טניס). in your hands קיים, אבל אומר "באחריותך" באופן כללי, ולא "תורך להגיב".',
          examples: [
            ex("I've sent my offer, so the ball is in their court now.", 'שלחתי את ההצעה שלי, אז עכשיו הכדור אצלם.', [['sent my offer', 'שלחתי את ההצעה שלי'], ['the ball is in their court', 'הכדור אצלם']]),
          ],
        },
        {
          id: 'i12', term: 'speak of the devil', ipa: '/ˌspiːk əv ðə ˈdɛvəl/', pos: 'idiom',
          he: 'מדברים על החמור...',
          nuance: 'בעברית מדברים על החמור — באנגלית על השטן! אומרים כשמישהו שדיברו עליו נכנס בדיוק ברגע זה. לרוב אומרים רק את החצי הראשון: "Speak of the devil!"',
          examples: [
            ex("Speak of the devil — here's Dana now.", 'מדברים על החמור — הנה דנה.', [['Speak of the devil', 'מדברים על החמור'], ["here's Dana now", 'הנה דנה (עכשיו)']]),
          ],
        },
      ],
    },

    {
      id: 'nuanced',
      title: 'שדרוג מילים וניואנסים',
      subtitle: 'Nuanced Adjectives & Verbs',
      description: 'במקום good, get, think, say — ומילים שנשמעות כמו בעברית אבל לא.',
      icon: 'layers',
      cards: [
        {
          id: 'n01', term: 'sympathetic', ipa: '/ˌsɪmpəˈθɛtɪk/', pos: 'adjective',
          he: 'מגלה הבנה, אוהד, משתתף ברגשות',
          nuance: 'False friend! "סימפטי" בעברית = נחמד, נעים. sympathetic באנגלית = מגלה הבנה ואמפתיה לקושי של מישהו. לאדם סימפטי אומרים nice, likeable או pleasant.',
          examples: [
            ex('My manager was very sympathetic when my father was ill.', 'המנהל שלי גילה הרבה הבנה כשאבא שלי היה חולה.', [['very sympathetic', 'מאוד מבין, אוהד'], ['was ill', 'היה חולה']]),
            ex('Your new neighbor seems really nice.', 'השכן החדש שלך נראה ממש סימפטי.', [['seems', 'נראה'], ['really nice', 'ממש נחמד, סימפטי']]),
          ],
        },
        {
          id: 'n02', term: 'convenient', ipa: '/kənˈviːniənt/', pos: 'adjective',
          he: 'נוח (מבחינת זמן, מקום או שימוש)',
          nuance: '"נוח" בעברית מכסה שני דברים: comfortable = נוח לגוף (כיסא, נעליים); convenient = נוח מבחינה מעשית (שעה, מיקום). "Is 5 p.m. convenient for you?" ולא "comfortable for you".',
          examples: [
            ex('Is Thursday convenient for you?', 'יום חמישי נוח לך?', [['convenient for you', 'נוח לך']]),
            ex('These shoes are really comfortable.', 'הנעליים האלה ממש נוחות.', [['comfortable', 'נוחות (לגוף)']]),
          ],
        },
        {
          id: 'n03', term: 'realize', ipa: '/ˈriːəlaɪz/', pos: 'verb',
          he: 'לקלוט, להבין פתאום',
          nuance: 'False friend חלקי: realize הוא בעיקר "לקלוט / להבין פתאום": "I realized I\'d forgotten my keys". המשמעות "לממש" (realize a dream) קיימת אבל פחות נפוצה. ו"ריאלי" בעברית = realistic.',
          examples: [
            ex("I suddenly realized I'd left my laptop at home.", 'פתאום קלטתי שהשארתי את הלפטופ בבית.', [['suddenly realized', 'פתאום קלטתי'], ["I'd left my laptop", 'השארתי את הלפטופ']]),
            ex('Is that plan realistic?', 'התוכנית הזאת ריאלית?', [['realistic', 'ריאלי, מציאותי']]),
          ],
        },
        {
          id: 'n04', term: 'sensible', ipa: '/ˈsɛnsəbəl/', pos: 'adjective',
          he: 'הגיוני, שקול, נבון',
          nuance: 'False friend! sensible ≠ רגיש. sensible = הגיוני ושקול ("a sensible decision"). רגיש = sensitive. ו-sensible shoes = נעליים פרקטיות.',
          examples: [
            ex("That's a sensible approach.", 'זו גישה הגיונית.', [['sensible approach', 'גישה הגיונית']]),
            ex("She's very sensitive to criticism.", 'היא מאוד רגישה לביקורת.', [['sensitive to criticism', 'רגישה לביקורת']]),
          ],
        },
        {
          id: 'n05', term: 'argument', ipa: '/ˈɑːrɡjəmənt/', pos: 'noun',
          he: 'ויכוח, ריב; גם טיעון',
          nuance: 'בעברית "ארגומנט" = טיעון. באנגלית argument הוא קודם כל ויכוח או ריב: "We had an argument" = רבנו. כדי לומר "טיעון טוב" בשיחה רגילה אומרים "That\'s a good point".',
          examples: [
            ex('They had an argument about money.', 'הם רבו על כסף.', [['had an argument', 'רבו, התווכחו'], ['about money', 'על כסף']]),
            ex("That's a fair point.", 'זה טיעון הוגן.', [['fair point', 'טיעון הוגן']]),
          ],
        },
        {
          id: 'n06', term: 'decent', ipa: '/ˈdiːsənt/', pos: 'adjective',
          he: 'סביר, טוב למדי; הגון',
          nuance: 'שדרוג ל-good כשמשהו "טוב מספיק": a decent salary = משכורת סבירה ואפילו טובה. על אדם: a decent person = אדם הגון. אין קשר ל"דיסקרטי" (= discreet).',
          examples: [
            ex('The hotel was decent, nothing special.', 'המלון היה סביר, שום דבר מיוחד.', [['decent', 'סביר'], ['nothing special', 'שום דבר מיוחד']]),
            ex("He's a decent guy.", 'הוא בחור הגון.', [['decent guy', 'בחור הגון']]),
          ],
        },
        {
          id: 'n07', term: 'outstanding', ipa: '/aʊtˈstændɪŋ/', pos: 'adjective',
          he: 'יוצא מן הכלל; גם: פתוח, שטרם שולם',
          nuance: 'שדרוג חזק ל-very good: "outstanding work". אבל בעבודה ובכספים outstanding = עדיין פתוח / לא שולם: "an outstanding invoice", "outstanding issues". ההקשר קובע.',
          examples: [
            ex('Your presentation was outstanding.', 'המצגת שלך הייתה יוצאת מן הכלל.', [['presentation', 'מצגת'], ['outstanding', 'יוצאת מן הכלל']]),
            ex('We still have three outstanding tickets.', 'עדיין יש לנו שלוש קריאות פתוחות.', [['outstanding tickets', 'קריאות פתוחות']]),
          ],
        },
        {
          id: 'n08', term: 'point out', ipa: '/ˌpɔɪnt ˈaʊt/', pos: 'phrasal verb',
          he: 'לציין, להפנות תשומת לב ל...',
          nuance: 'שדרוג ל-say כשמסבים תשומת לב לעובדה: "She pointed out that the backup was outdated" — מדויק וטבעי יותר מ-"She said that...".',
          examples: [
            ex('He pointed out a mistake in the script.', 'הוא הצביע על טעות בסקריפט.', [['pointed out', 'הצביע על, ציין'], ['mistake', 'טעות']]),
            ex('I should point out that this is only a test.', 'כדאי לציין שזה רק ניסוי.', [['point out that', 'לציין ש'], ['only a test', 'רק ניסוי']]),
          ],
        },
        {
          id: 'n09', term: 'figure out', ipa: '/ˌfɪɡjər ˈaʊt/', pos: 'phrasal verb',
          he: 'להבין (אחרי חשיבה), לפצח',
          nuance: 'שדרוג ל-understand / get כשיש תהליך של בירור: "I figured out why the job fails" = הבנתי (אחרי בדיקה). understand מתאר מצב; figure out מתאר גילוי.',
          examples: [
            ex('I finally figured out why the script was failing.', 'סוף סוף הבנתי למה הסקריפט נכשל.', [['finally figured out', 'סוף סוף הבנתי'], ['was failing', 'נכשל']]),
          ],
        },
        {
          id: 'n10', term: 'assume', ipa: '/əˈsuːm/', pos: 'verb',
          he: 'להניח',
          nuance: 'שדרוג ל-think כשמדובר בהנחה בלי הוכחה: "I assume you\'ve read the report". שם העצם: assumption. כאן העברית "אני מניח" מתאימה בדיוק — חבר אמיתי, לא false friend.',
          examples: [
            ex('I assume the backup ran last night.', 'אני מניח שהגיבוי רץ אתמול בלילה.', [['I assume', 'אני מניח'], ['ran last night', 'רץ אתמול בלילה']]),
            ex("Don't make assumptions — check the logs.", 'אל תניח הנחות — תבדוק את הלוגים.', [['make assumptions', 'להניח הנחות'], ['check the logs', 'לבדוק את הלוגים']]),
          ],
        },
        {
          id: 'n11', term: 'significant', ipa: '/sɪɡˈnɪfɪkənt/', pos: 'adjective',
          he: 'משמעותי, ניכר',
          nuance: 'שדרוג ל-big / important: "a significant improvement". בעברית "סיגניפיקנטי" הוא בעיקר מונח מחקרי; באנגלית significant היא מילה יומיומית לגמרי.',
          examples: [
            ex('We saw a significant drop in errors.', 'ראינו ירידה משמעותית בשגיאות.', [['significant drop', 'ירידה משמעותית'], ['errors', 'שגיאות']]),
          ],
        },
      ],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
