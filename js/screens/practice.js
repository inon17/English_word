/*
 * Context & Collocation Builder: fill-in-the-blank with Hebrew feedback.
 * Uses curated exercises + auto-generated ones from "My Lexicon" examples.
 */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h, en, normalizeAnswer, shuffle } = App.util;
  const { icon } = App.ui;
  const ROUND_SIZE = 10;

  let st = null; // { root, mode, items, i, answered, picked, correct, score }

  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  /** Build cloze items from user cards whose example sentence contains the term. */
  function generatedFromLexicon() {
    const userCards = App.Repo.getUserCards();
    const pool = App.Repo.getAllCards().filter((c) => c.term.split(/\s+/).length <= 3).map((c) => c.term.replace(/\s*\(.*\)$/, ''));
    const out = [];
    for (const c of userCards) {
      const term = c.term.trim();
      if (!term || term.split(/\s+/).length > 3) continue;
      const ex = (c.examples || []).find((e) => new RegExp('\\b' + escapeRegExp(term) + '\\b', 'i').test(e.en));
      if (!ex) continue;
      const m = ex.en.match(new RegExp('\\b' + escapeRegExp(term) + '\\b', 'i'));
      const distractors = shuffle(pool.filter((t) => normalizeAnswer(t) !== normalizeAnswer(term))).slice(0, 3);
      const wrong = {};
      for (const d of distractors) wrong[d] = 'המילה "' + d + '" לא מתאימה כאן במשמעות. המילה שמתאימה: ' + term + ' (' + (c.he || '') + ').';
      out.push({
        id: 'gen-' + c.id, cardId: c.id, generated: true,
        sentence: ex.en.slice(0, m.index) + '___' + ex.en.slice(m.index + m[0].length),
        he: ex.he,
        answers: [m[0]],
        options: [m[0]].concat(distractors),
        why: term + ' = ' + (c.he || '') + (c.nuance ? '. ' + c.nuance : ''),
        wrong,
      });
    }
    return out;
  }

  function newRound(root, mode) {
    const items = shuffle(App.content.exercises.concat(generatedFromLexicon())).slice(0, ROUND_SIZE)
      .map((x) => Object.assign({}, x, { shuffled: shuffle(x.options) }));
    st = { root, mode: mode || (st && st.mode) || 'choice', items, i: 0, answered: false, picked: null, correct: false, score: 0, showHe: false };
    draw();
  }

  function item() { return st.items[st.i]; }

  function check(answer) {
    if (st.answered) return;
    const it = item();
    const norm = normalizeAnswer(answer);
    if (!norm) return;
    st.picked = answer;
    st.correct = it.answers.some((a) => normalizeAnswer(a) === norm);
    st.answered = true;
    if (st.correct) st.score++;
    App.Repo.recordPractice(st.correct);
    draw();
  }

  function next() {
    st.i++;
    st.answered = false;
    st.picked = null;
    st.showHe = false;
    draw();
  }

  function sentenceEl(it) {
    const [before, after] = it.sentence.split('___');
    const fill = st.answered ? it.answers[0] : '      ';
    return en('p', { class: 'cloze' },
      before,
      h('span', { class: 'blank' + (st.answered ? (st.correct ? ' ok' : ' bad') : '') }, fill),
      after || '');
  }

  function feedback(it) {
    const pickedKey = Object.keys(it.wrong || {}).find((k) => normalizeAnswer(k) === normalizeAnswer(st.picked));
    const card = it.cardId ? App.Repo.getCard(it.cardId) : null;
    return h('div', { class: 'feedback ' + (st.correct ? 'ok' : 'bad'), role: 'status' },
      h('div', { class: 'feedback-title' }, icon(st.correct ? 'check' : 'x'),
        st.correct ? 'נכון!' : 'לא בדיוק'),
      !st.correct && st.picked ? h('p', null,
        en('strong', null, st.picked), ' — ',
        pickedKey ? App.util.mixed(it.wrong[pickedKey]) : 'זו לא המילה שמתאימה כאן.') : null,
      h('p', null, h('strong', null, 'למה '), en('strong', null, it.answers[0]), h('strong', null, '? '), App.util.mixed(it.why)),
      it.answers.length > 1 ? h('p', { class: 'muted small' }, 'תשובות נוספות שמתקבלות: ', en('span', null, it.answers.slice(1).join(', '))) : null,
      h('div', { class: 'row gap' },
        card ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => App.ui.openCardModal(card) }, icon('eye'), 'פתח כרטיס') : null,
        h('button', { class: 'btn btn-primary', type: 'button', onclick: next, id: 'next-btn' }, st.i + 1 < st.items.length ? 'הבא' : 'סיכום', h('kbd', null, 'Enter'))));
  }

  function draw() {
    const root = st.root;
    App.util.clear(root);

    root.appendChild(h('div', { class: 'page-head' },
      h('div', null, h('h1', null, 'בונה הצירופים'), h('p', { class: 'muted' }, 'השלימו את המילה החסרה במשפט אמיתי — ותקבלו הסבר בעברית למה זה מתאים (או לא).')),
      h('div', { class: 'segmented', role: 'tablist', 'aria-label': 'מצב תרגול' },
        [['choice', 'בחירה'], ['type', 'הקלדה']].map(([m, label]) =>
          h('button', { type: 'button', role: 'tab', 'aria-selected': String(st.mode === m), class: st.mode === m ? 'active' : '', onclick: () => { st.mode = m; draw(); } }, label)))));

    if (st.i >= st.items.length) {
      root.appendChild(h('section', { class: 'empty-state' },
        h('div', { class: 'empty-icon' }, icon('check')),
        h('h2', null, 'ציון: ' + st.score + ' מתוך ' + st.items.length),
        h('p', { class: 'muted' }, st.score === st.items.length ? 'מושלם! הצירופים יושבים לך טבעי.' : 'כל טעות כאן היא תרגום מילולי אחד פחות בשיחה אמיתית.'),
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => newRound(root) }, 'סבב חדש')));
      return;
    }

    const it = item();
    const panel = h('section', { class: 'smart-card practice-card' },
      h('div', { class: 'card-top' },
        h('span', { class: 'muted small' }, 'שאלה ' + (st.i + 1) + ' מתוך ' + st.items.length + ' · ניקוד ' + st.score),
        it.generated ? h('span', { class: 'badge st-learning' }, h('span', { class: 'dot' }), 'מהמילון שלי') : null),
      sentenceEl(it),
      h('div', { class: 'row gap' },
        App.tts.supported ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => App.tts.speak(it.sentence.replace('___', st.answered ? it.answers[0] : '...'), 'normal') }, icon('speaker'), 'השמע') : null,
        it.he ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', 'aria-pressed': String(st.showHe), onclick: () => { st.showHe = !st.showHe; draw(); } }, icon('hint'), st.showHe ? 'הסתר תרגום' : 'הצג תרגום') : null),
      st.showHe || st.answered ? h('p', { class: 'ex-he' }, App.util.mixed(it.he)) : null);

    if (st.mode === 'choice') {
      panel.appendChild(h('div', { class: 'options' },
        it.shuffled.map((opt, idx) => {
          let cls = 'option';
          if (st.answered) {
            if (it.answers.some((a) => normalizeAnswer(a) === normalizeAnswer(opt))) cls += ' ok';
            else if (normalizeAnswer(opt) === normalizeAnswer(st.picked)) cls += ' bad';
          }
          return h('button', { class: cls, type: 'button', disabled: st.answered, onclick: () => check(opt) },
            h('kbd', null, String(idx + 1)), en('span', null, opt));
        })));
    } else {
      const input = h('input', {
        type: 'text', dir: 'ltr', lang: 'en', class: 'input en', placeholder: 'type the missing word…',
        autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', disabled: st.answered,
        value: st.answered ? st.picked : '', 'aria-label': 'המילה החסרה',
        onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); check(input.value); } },
      });
      panel.appendChild(h('div', { class: 'type-row' }, input,
        h('button', { class: 'btn btn-primary', type: 'button', disabled: st.answered, onclick: () => check(input.value) }, 'בדוק')));
      if (!st.answered) setTimeout(() => input.focus(), 0);
    }

    if (st.answered) panel.appendChild(feedback(it));
    root.appendChild(panel);
    if (st.answered) setTimeout(() => { const b = document.getElementById('next-btn'); if (b) b.focus(); }, 0);
  }

  const Practice = {
    title: 'תרגול צירופים',
    render(root) { newRound(root, st && st.mode); },
    onKey(e) {
      if (!st || st.i >= st.items.length) return false;
      if (st.answered && e.key === 'Enter') { next(); return true; }
      if (!st.answered && st.mode === 'choice' && /^[1-9]$/.test(e.key)) {
        const opt = item().shuffled[Number(e.key) - 1];
        if (opt) { check(opt); return true; }
      }
      return false;
    },
    destroy() {},
  };

  App.screens = App.screens || {};
  App.screens.practice = Practice;
})(typeof window !== 'undefined' ? window : globalThis);
