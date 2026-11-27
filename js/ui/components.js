/* Shared UI pieces: icons, the Smart Word Card, status badges, modal. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h, en } = App.util;

  // Static, trusted SVG strings (never user data).
  const svg = (p) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const icons = {
    home: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    review: svg('<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'),
    practice: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
    lexicon: svg('<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11"/><path d="M12 7v4M10 9h4"/>'),
    packs: svg('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
    speaker: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>'),
    slow: svg('<circle cx="12" cy="13" r="7"/><path d="M12 13V9"/><path d="M10 3h4"/>'),
    moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    flame: svg('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 2 2s-.5-3.5 1-7z"/>'),
    warn: svg('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'),
    check: svg('<path d="M5 12l5 5 9-11"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    chat: svg('<path d="M4 5h16v11H9l-5 4z"/>'),
    briefcase: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'),
    sparkle: svg('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'),
    layers: svg('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/>'),
    hint: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>'),
    trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    eye: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  };
  const icon = (name, cls) => h('span', { class: 'icon ' + (cls || ''), html: icons[name] || '' });

  const STATUS = {
    new: { he: 'חדש', cls: 'st-new' },
    learning: { he: 'בלמידה', cls: 'st-learning' },
    reviewing: { he: 'בחזרות', cls: 'st-reviewing' },
    mastered: { he: 'נשלט', cls: 'st-mastered' },
  };
  function statusOf(cardId) {
    return App.SRS.statusOf(App.Repo.getProgress(cardId), App.config.masteredIntervalDays);
  }
  function statusBadge(status) {
    const s = STATUS[status] || STATUS.new;
    return h('span', { class: 'badge ' + s.cls }, h('span', { class: 'dot', 'aria-hidden': 'true' }), s.he);
  }

  const POS_HE = {
    noun: 'שם עצם', verb: 'פועל', adjective: 'שם תואר', adverb: 'תואר הפועל',
    preposition: 'מילת יחס', 'phrasal verb': 'פועל צירופי', collocation: 'צירוף קבוע',
    idiom: 'ניב', expression: 'ביטוי', phrase: 'צירוף',
  };

  function listenButtons(text) {
    if (!App.tts.supported) return null;
    return h('div', { class: 'listen' },
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', title: 'השמע (L)', onclick: (e) => { e.stopPropagation(); App.tts.speak(text, 'normal'); } }, icon('speaker'), 'השמע'),
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', title: 'השמע לאט (S)', onclick: (e) => { e.stopPropagation(); App.tts.speak(text, 'slow'); } }, icon('slow'), 'לאט'),
    );
  }

  /** English sentence, optionally with inline Hebrew glosses under hint chunks. */
  function renderSentence(sentence, hints, showHints) {
    const p = en('p', { class: 'ex-en' });
    if (!showHints || !hints || !hints.length) { p.textContent = sentence; return p; }
    const lower = sentence.toLowerCase();
    const ranges = [];
    for (const [chunk, gloss] of hints) {
      const idx = lower.indexOf(String(chunk).toLowerCase());
      if (idx < 0) continue;
      const end = idx + chunk.length;
      if (ranges.some((r) => idx < r.end && end > r.start)) continue;
      ranges.push({ start: idx, end, gloss });
    }
    ranges.sort((a, b) => a.start - b.start);
    let pos = 0;
    for (const r of ranges) {
      if (r.start > pos) p.appendChild(document.createTextNode(sentence.slice(pos, r.start)));
      p.appendChild(h('span', { class: 'hint' },
        h('span', { class: 'hint-en' }, sentence.slice(r.start, r.end)),
        h('span', { class: 'hint-he', dir: 'rtl', lang: 'he' }, r.gloss)));
      pos = r.end;
    }
    if (pos < sentence.length) p.appendChild(document.createTextNode(sentence.slice(pos)));
    return p;
  }

  function renderExample(example) {
    let showHints = false;
    const hasHints = example.hints && example.hints.length;
    const wrap = h('li', { class: 'example' });
    const draw = () => {
      App.util.clear(wrap);
      wrap.appendChild(h('div', { class: 'ex-row' },
        renderSentence(example.en, example.hints, showHints),
        h('div', { class: 'ex-actions' },
          App.tts.supported ? h('button', { class: 'icon-btn', type: 'button', title: 'השמע משפט', 'aria-label': 'השמע משפט', onclick: () => App.tts.speak(example.en, 'normal') }, icon('speaker')) : null,
          hasHints ? h('button', { class: 'icon-btn' + (showHints ? ' active' : ''), type: 'button', title: 'רמזים מילה-מילה', 'aria-label': 'רמזים מילה-מילה', 'aria-pressed': String(showHints), onclick: () => { showHints = !showHints; draw(); } }, icon('hint')) : null,
        )));
      if (example.he) wrap.appendChild(h('p', { class: 'ex-he' }, App.util.mixed(example.he)));
    };
    draw();
    return wrap;
  }

  function renderFront(card) {
    return h('div', { class: 'card-front' },
      en('h2', { class: 'term' }, card.term),
      h('div', { class: 'meta' },
        card.ipa ? en('span', { class: 'ipa' }, card.ipa) : null,
        card.pos ? h('span', { class: 'pos' }, POS_HE[card.pos] || card.pos) : null),
      listenButtons(card.term));
  }

  function renderBack(card) {
    return h('div', { class: 'card-back' },
      h('p', { class: 'meaning' }, card.he ? App.util.mixed(card.he) : '—'),
      card.nuance ? h('aside', { class: 'nuance' },
        h('div', { class: 'nuance-title' }, icon('warn'), 'ניואנס ומלכודות תרגום'),
        h('p', null, App.util.mixed(card.nuance))) : null,
      card.examples && card.examples.length
        ? h('div', { class: 'examples' },
            h('div', { class: 'section-label' }, 'דוגמאות'),
            h('ul', null, card.examples.map(renderExample)))
        : null);
  }

  function renderFullCard(card) {
    return h('article', { class: 'smart-card flipped' },
      h('div', { class: 'card-top' }, statusBadge(statusOf(card.id))),
      renderFront(card), h('hr', { class: 'divider' }), renderBack(card));
  }

  // ---- Modal ------------------------------------------------------------
  function openModal(content, opts) {
    const dlg = h('dialog', { class: 'modal', 'aria-label': (opts && opts.label) || 'חלון' },
      h('button', { class: 'icon-btn modal-close', type: 'button', 'aria-label': 'סגור', onclick: () => dlg.close() }, icon('x')),
      content);
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
    dlg.showModal();
    return dlg;
  }
  function openCardModal(card) { return openModal(renderFullCard(card), { label: card.term }); }

  App.ui = { icons, icon, statusBadge, statusOf, STATUS, POS_HE, listenButtons, renderSentence, renderFront, renderBack, renderFullCard, openModal, openCardModal };
})(typeof window !== 'undefined' ? window : globalThis);
