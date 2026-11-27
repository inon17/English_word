/* My Lexicon: capture a word, auto-enrich, review/edit, save into the SRS queue. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h, en } = App.util;
  const { icon } = App.ui;

  let st = null; // { root, draft, editingId, source, query, busy }

  function field(label, input, hint) {
    return h('label', { class: 'field' }, h('span', { class: 'field-label' }, label), input, hint ? h('span', { class: 'muted small' }, hint) : null);
  }

  function enInput(name, value, placeholder) {
    return h('input', { class: 'input en', dir: 'ltr', lang: 'en', name, value: value || '', placeholder: placeholder || '', autocomplete: 'off' });
  }
  function heInput(name, value, placeholder) {
    return h('input', { class: 'input', dir: 'rtl', name, value: value || '', placeholder: placeholder || '', autocomplete: 'off' });
  }

  async function runEnrich(term) {
    term = term.trim();
    if (!term) { App.util.toast('הקלידו מילה או ביטוי באנגלית'); return; }
    if (/[֐-׿]/.test(term)) { App.util.toast('הקלידו את המילה באנגלית — את התרגום נוסיף בהמשך'); return; }
    st.busy = true; draw();
    try {
      const { card, source } = await App.enrich.enrich(term);
      st.draft = card; st.source = source; st.editingId = null; st.scrollToEditor = true;
    } catch (e) {
      App.util.toast('ההעשרה נכשלה: ' + e.message, 'error');
    } finally {
      st.busy = false; draw();
    }
  }

  function readForm(form) {
    const fd = new FormData(form);
    const examples = [];
    for (let i = 0; i < 3; i++) {
      const enText = (fd.get('ex_en_' + i) || '').trim();
      const heText = (fd.get('ex_he_' + i) || '').trim();
      if (!enText) continue;
      const old = st.draft.examples && st.draft.examples[i];
      // keep word hints only if the sentence was not changed
      examples.push({ en: enText, he: heText, hints: old && old.en === enText ? old.hints : [] });
    }
    return App.enrich.sanitizeCard({
      term: fd.get('term'), ipa: fd.get('ipa'), pos: fd.get('pos'), he: fd.get('he'), nuance: fd.get('nuance'), examples,
    });
  }

  function editor() {
    const d = st.draft;
    const sourceNote = {
      remote: ['ok', 'הועשר אוטומטית משירות ההעשרה. בדקו לפני שמירה.'],
      mock: ['ok', 'נמצא במילון המקומי. בדקו ועדכנו לפי הצורך.'],
      draft: ['warn', 'המילה לא נמצאה במילון המקומי, אז זו טיוטה ריקה — מלאו תרגום (חובה) ושאר הפרטים. לחיבור העשרה אוטומטית אמיתית ראו README.'],
      edit: ['ok', 'עריכת מילה קיימת. ההתקדמות בחזרות נשמרת.'],
    }[st.source] || ['ok', ''];

    const posSelect = h('select', { class: 'input', name: 'pos' },
      h('option', { value: '' }, '—'),
      Object.keys(App.ui.POS_HE).map((k) => h('option', { value: k, selected: d.pos === k }, App.ui.POS_HE[k])));

    const form = h('form', {
      class: 'panel editor',
      onsubmit: (e) => {
        e.preventDefault();
        const card = readForm(form);
        if (!card.term) { App.util.toast('חסרה המילה באנגלית', 'error'); return; }
        if (!card.he) { App.util.toast('חסר תרגום לעברית', 'error'); form.elements.he.focus(); return; }
        if (st.editingId) {
          App.Repo.updateUserCard(st.editingId, card);
          App.util.toast('עודכן', 'ok');
        } else {
          if (App.Repo.termExists(card.term) && !confirm('"' + card.term + '" כבר קיים אצלך. להוסיף בכל זאת?')) return;
          delete card.draft;
          App.Repo.addUserCard(card);
          App.util.toast('נוסף לתור החזרה ✓', 'ok');
        }
        st.draft = null; st.editingId = null;
        draw();
      },
    },
      h('div', { class: 'panel-head' }, h('h3', null, st.editingId ? 'עריכת מילה' : 'בדיקה ושמירה'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: () => { st.draft = null; st.editingId = null; draw(); } }, 'ביטול')),
      h('p', { class: 'note ' + sourceNote[0] }, sourceNote[1]),
      h('div', { class: 'grid-2' },
        field('מילה / ביטוי (אנגלית)', enInput('term', d.term)),
        field('תרגום לעברית *', heInput('he', d.he, 'למשל: להתמודד עם'))),
      h('div', { class: 'grid-2' },
        field('הגייה (IPA)', enInput('ipa', d.ipa, '/ˈɛɡzæmpəl/'), 'לא חובה — אפשר להשאיר ריק ולהשתמש בכפתור ההשמעה'),
        field('חלק דיבר', posSelect)),
      field('ניואנס מול עברית / False friend', h('textarea', { class: 'input', name: 'nuance', rows: '3', placeholder: 'במה זה שונה מהעברית? איך לא לתרגם מילולית?' }, d.nuance || '')),
      h('div', { class: 'section-label' }, 'משפטי דוגמה (עד 3)'),
      [0, 1, 2].map((i) => {
        const e = (d.examples || [])[i] || {};
        return h('div', { class: 'grid-2 example-edit' },
          enInput('ex_en_' + i, e.en, 'Example sentence ' + (i + 1)),
          heInput('ex_he_' + i, e.he, 'תרגום'));
      }),
      h('div', { class: 'row gap' },
        h('button', { class: 'btn btn-primary', type: 'submit' }, icon('check'), st.editingId ? 'שמור שינויים' : 'הוסף לתור החזרה'),
        d.term && App.tts.supported ? h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => App.tts.speak(form.elements.term.value, 'normal') }, icon('speaker'), 'השמע') : null));
    return form;
  }

  function capture() {
    const input = h('input', {
      class: 'input en input-lg', dir: 'ltr', lang: 'en', placeholder: 'e.g. cope with', autocomplete: 'off',
      'aria-label': 'מילה או ביטוי באנגלית', disabled: st.busy,
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); runEnrich(input.value); } },
    });
    return h('section', { class: 'panel capture' },
      h('h3', null, 'נתקלתם במילה? הוסיפו אותה'),
      h('div', { class: 'type-row' }, input,
        h('button', { class: 'btn btn-primary', type: 'button', disabled: st.busy, onclick: () => runEnrich(input.value) },
          st.busy ? 'מעשיר…' : 'העשרה אוטומטית'),
        h('button', { class: 'btn btn-secondary', type: 'button', disabled: st.busy, onclick: () => { st.draft = App.enrich.sanitizeCard({ term: input.value, draft: true }); st.source = 'draft'; st.editingId = null; st.scrollToEditor = true; draw(); } }, 'ידני')),
      h('div', { class: 'try-list' },
        h('span', { class: 'muted small' }, App.config.enrichEndpoint ? 'מחובר לשירות העשרה.' : 'במילון המקומי לדוגמה:'),
        App.config.enrichEndpoint ? null : App.enrich.mockTerms.map((t) =>
          h('button', { class: 'chip en', dir: 'ltr', type: 'button', onclick: () => runEnrich(t) }, t))));
  }

  function list() {
    const cards = App.Repo.getUserCards();
    const q = (st.query || '').toLowerCase();
    const shown = cards.filter((c) => !q || c.term.toLowerCase().includes(q) || (c.he || '').includes(st.query));
    const search = h('input', { class: 'input', type: 'search', placeholder: 'חיפוש…', value: st.query || '', 'aria-label': 'חיפוש במילון שלי',
      oninput: (e) => { st.query = e.target.value; const pos = e.target.selectionStart; draw(); const s = document.getElementById('lex-search'); if (s) { s.focus(); s.setSelectionRange(pos, pos); } } });
    search.id = 'lex-search';
    return h('section', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h3', null, 'המילים שלי (' + cards.length + ')'), cards.length > 4 ? search : null),
      cards.length === 0
        ? h('p', { class: 'muted' }, 'עדיין אין מילים. כל מילה שתוסיפו תיכנס אוטומטית לתור החזרה — לפני מילות החבילות.')
        : h('ul', { class: 'word-list' }, shown.map((c) => h('li', { class: 'word-row' },
            h('button', { class: 'word-main', type: 'button', onclick: () => App.ui.openCardModal(Object.assign({ packId: 'mine', source: 'user' }, c)) },
              en('span', { class: 'word-term' }, c.term), h('span', { class: 'word-he' }, c.he)),
            App.ui.statusBadge(App.ui.statusOf(c.id)),
            h('div', { class: 'row-actions' },
              h('button', { class: 'icon-btn', type: 'button', title: 'עריכה', 'aria-label': 'עריכת ' + c.term, onclick: () => { st.draft = c; st.editingId = c.id; st.source = 'edit'; st.scrollToEditor = true; draw(); } }, icon('edit')),
              h('button', { class: 'icon-btn danger', type: 'button', title: 'מחיקה', 'aria-label': 'מחיקת ' + c.term, onclick: () => {
                if (confirm('למחוק את "' + c.term + '" ואת ההתקדמות שלה? אי אפשר לבטל.')) { App.Repo.deleteUserCard(c.id); App.util.toast('נמחק'); draw(); }
              } }, icon('trash')))))));
  }

  function draw() {
    const root = st.root;
    App.util.clear(root);
    root.appendChild(h('div', { class: 'page-head' }, h('div', null,
      h('h1', null, 'המילון שלי'),
      h('p', { class: 'muted' }, 'מילים שפגשתם בקריאה, בסדרה או בעבודה — עם תרגום, ניואנס ודוגמאות, ישר לתור החזרה.'))));
    root.appendChild(capture());
    if (st.draft) {
      const ed = editor();
      root.appendChild(ed);
      // On phones the editor opens below the fold — bring it into view once.
      if (st.scrollToEditor) {
        st.scrollToEditor = false;
        requestAnimationFrame(() => ed.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
    root.appendChild(list());
  }

  const Lexicon = {
    title: 'המילון שלי',
    render(root) { st = { root, draft: null, editingId: null, source: null, query: '', busy: false }; draw(); },
    destroy() {},
  };

  App.screens = App.screens || {};
  App.screens.lexicon = Lexicon;
})(typeof window !== 'undefined' ? window : globalThis);
