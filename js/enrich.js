/*
 * Enrichment: turn a bare term into a full card draft.
 *
 *  - If App.config.enrichEndpoint is set: POST { term } -> card JSON
 *    (contract in README.md). Falls back to the mock on any error.
 *  - Otherwise: built-in mock dictionary. Unknown terms return an
 *    editable draft marked `draft: true` so the UI asks the user to fill it.
 *
 * Every result is normalized by sanitizeCard() so the UI can trust its shape.
 */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});

  const ex = (en, he, hints) => ({ en, he, hints: hints || [] });

  const MOCK_DICTIONARY = {
    reluctant: {
      ipa: '/rɪˈlʌktənt/', pos: 'adjective', he: 'מסויג, לא ששׂ, עושה בחוסר רצון',
      nuance: 'reluctant to do something = לא מתלהב לעשות, מהסס. אין קשר ל-relaxed. אצל דוברי עברית נפוץ "I don\'t feel like" — reluctant מדויק ורשמי יותר.',
      examples: [ex('He was reluctant to change the config on a Friday.', 'הוא לא ששׂ לשנות את הקונפיגורציה ביום שישי.', [['reluctant to', 'לא ששׂ ל'], ['on a Friday', 'ביום שישי']])],
    },
    thorough: {
      ipa: '/ˈθɜːroʊ/', pos: 'adjective', he: 'יסודי, מקיף',
      nuance: 'מתבלבלים באיות עם through (/θruː/, דרך) ו-though (/ðoʊ/, אף על פי). שלוש מילים דומות בכתב, שונות לגמרי בהגייה ובמשמעות.',
      examples: [ex('We did a thorough check of all the servers.', 'עשינו בדיקה יסודית של כל השרתים.', [['thorough check', 'בדיקה יסודית'], ['all the servers', 'כל השרתים']])],
    },
    nevertheless: {
      ipa: '/ˌnɛvərðəˈlɛs/', pos: 'adverb', he: 'ובכל זאת, למרות זאת',
      nuance: 'רשמי יותר מ-but או still. בדרך כלל בתחילת משפט ואחריו פסיק: "Nevertheless, we continued." בדיבור עדיף "Still," או "Even so,".',
      examples: [ex('The plan was risky. Nevertheless, we went ahead.', 'התוכנית הייתה מסוכנת. ובכל זאת, המשכנו.', [['risky', 'מסוכנת'], ['Nevertheless', 'ובכל זאת'], ['went ahead', 'המשכנו']])],
    },
    overwhelmed: {
      ipa: '/ˌoʊvərˈwɛlmd/', pos: 'adjective', he: 'מוצף, המום (מעומס או מרגש)',
      nuance: '"אני בלחץ" מתורגם לרוב ל-"I\'m stressed" או "I\'m overwhelmed", לא "I\'m in pressure". אפשר לומר "under pressure", אבל overwhelmed מתאר הצפה — יותר מדי בבת אחת.',
      examples: [ex('I feel a bit overwhelmed with all these tickets.', 'אני מרגיש קצת מוצף מכל הקריאות האלה.', [['a bit overwhelmed', 'קצת מוצף'], ['all these tickets', 'כל הקריאות האלה']])],
    },
    apparently: {
      ipa: '/əˈpærəntli/', pos: 'adverb', he: 'כנראה, מסתבר ש..., לפי מה ששמעתי',
      nuance: 'apparently = לפי מה שנראה או שמעתי (לא בטוח). לא "בבירור" — לזה אומרים obviously או clearly.',
      examples: [ex('Apparently, the update broke the login page.', 'מסתבר שהעדכון שבר את דף הכניסה.', [['Apparently', 'מסתבר ש'], ['broke', 'שבר'], ['login page', 'דף הכניסה']])],
    },
    'cope with': {
      ipa: '/koʊp wɪð/', pos: 'phrasal verb', he: 'להתמודד עם',
      nuance: '"להתמודד עם" → cope with או deal with. cope with מדגיש עמידה בקושי; deal with = לטפל בעניין. struggle with = להיאבק, להתקשות — כבר לא "להתמודד בהצלחה".',
      examples: [ex('How do you cope with so many alerts?', 'איך אתה מתמודד עם כל כך הרבה התראות?', [['cope with', 'מתמודד עם'], ['so many alerts', 'כל כך הרבה התראות']])],
    },
    leverage: {
      ipa: '/ˈlɛvərɪdʒ/', pos: 'verb', he: 'למנף, לנצל לטובה',
      nuance: 'מילה של עולם העסקים. בשיחה רגילה עדיף פשוט use או take advantage of. בבריטית ההגייה /ˈliːvərɪdʒ/.',
      examples: [ex('We can leverage our existing scripts for the migration.', 'אנחנו יכולים למנף את הסקריפטים הקיימים שלנו להגירה.', [['leverage', 'למנף'], ['existing scripts', 'סקריפטים קיימים'], ['migration', 'הגירה, מעבר']])],
    },
    'commit to': {
      ipa: '/kəˈmɪt tuː/', pos: 'phrasal verb', he: 'להתחייב ל־',
      nuance: 'כמו look forward to: ה-to היא מילת יחס, לכן "commit to finishing" (ולא commit to finish). בעולם ה-IT, commit לבד = לשמור שינוי ב-git.',
      examples: [ex("I can't commit to finishing it by Monday.", 'אני לא יכול להתחייב לסיים את זה עד יום שני.', [['commit to finishing', 'להתחייב לסיים'], ['by Monday', 'עד יום שני']])],
    },
  };

  function str(v, max) { return typeof v === 'string' ? v.trim().slice(0, max || 500) : ''; }

  /** Normalize any card-like object to the app's card shape. */
  function sanitizeCard(raw, term) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const examples = Array.isArray(r.examples) ? r.examples.slice(0, 3).map((e) => ({
      en: str(e && e.en, 300),
      he: str(e && e.he, 300),
      hints: Array.isArray(e && e.hints)
        ? e.hints.filter((p) => Array.isArray(p) && p.length === 2).map((p) => [str(p[0], 80), str(p[1], 80)]).slice(0, 8)
        : [],
    })).filter((e) => e.en) : [];
    return {
      term: str(r.term, 120) || str(term, 120),
      ipa: str(r.ipa, 80),
      pos: str(r.pos, 40),
      he: str(r.he, 200),
      nuance: str(r.nuance, 1000),
      examples,
      draft: !!r.draft,
    };
  }

  function mockEnrich(term) {
    const key = App.util.normalizeAnswer(term);
    const hit = MOCK_DICTIONARY[key];
    if (hit) return sanitizeCard(Object.assign({ term }, hit), term);
    // Honest fallback: an editable draft, not invented content.
    return sanitizeCard({
      term,
      pos: /\s/.test(term.trim()) ? 'phrase' : '',
      draft: true,
      examples: [],
    }, term);
  }

  async function remoteEnrich(term) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), App.config.enrichTimeoutMs);
    try {
      const res = await fetch(App.config.enrichEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ term, sourceLang: 'en', targetLang: 'he' }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return sanitizeCard(await res.json(), term);
    } finally {
      clearTimeout(timer);
    }
  }

  App.enrich = {
    sanitizeCard,
    mockTerms: Object.keys(MOCK_DICTIONARY),
    /** Returns { card, source: 'remote' | 'mock' | 'draft' } */
    async enrich(term) {
      const clean = str(term, 120);
      if (!clean) throw new Error('empty term');
      if (App.config.enrichEndpoint) {
        try {
          return { card: await remoteEnrich(clean), source: 'remote' };
        } catch (e) {
          console.warn('Remote enrichment failed, using mock', e);
          App.util.toast('שירות ההעשרה לא זמין — עברתי למילון המקומי', 'error');
        }
      }
      const card = mockEnrich(clean);
      return { card, source: card.draft ? 'draft' : 'mock' };
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
