/* Review: SRS flashcard session. Space = flip, 1-4 = rate, L/S = listen. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h } = App.util;
  const { icon } = App.ui;

  const GRADES = [
    { g: 1, he: 'שוב', en: 'Again', cls: 'g-again' },
    { g: 2, he: 'קשה', en: 'Hard', cls: 'g-hard' },
    { g: 3, he: 'טוב', en: 'Good', cls: 'g-good' },
    { g: 4, he: 'קל', en: 'Easy', cls: 'g-easy' },
  ];

  let session = null; // { queue, index, flipped, done, again, startSize, root }

  function start(root, extraNew) {
    const queue = App.Study.buildQueue(extraNew || 0);
    session = { queue, index: 0, flipped: false, done: 0, again: 0, startSize: queue.length, root };
    draw();
  }

  function current() { return session && session.queue[session.index]; }

  function flip() {
    if (!session || session.flipped || !current()) return;
    session.flipped = true;
    draw();
  }

  function rate(grade) {
    const card = current();
    if (!card || !session.flipped) return;
    const prev = App.Repo.getProgress(card.id);
    const next = App.SRS.schedule(prev, grade, App.util.today());
    App.Repo.setProgress(card.id, next);
    App.Repo.recordReview(!prev);
    session.done++;
    if (grade === 1) {
      session.again++;
      session.queue.push(card); // see it again later in this session
    }
    session.index++;
    session.flipped = false;
    draw();
  }

  function drawEmpty(root) {
    const unseen = App.Study.unseenCards().length;
    root.appendChild(h('section', { class: 'empty-state' },
      h('div', { class: 'empty-icon' }, icon('check')),
      h('h2', null, session && session.done ? 'סיימת את הסשן!' : 'אין כרטיסים לחזרה כרגע'),
      session && session.done
        ? h('p', null, 'עברת על ' + session.done + ' כרטיסים' + (session.again ? ', ' + session.again + ' מהם חזרו ל"שוב".' : '.'))
        : h('p', { class: 'muted' }, 'המערכת תחזיר מילים בדיוק כשהן מתחילות להישכח.'),
      h('div', { class: 'row gap center' },
        unseen > 0 ? h('button', { class: 'btn btn-primary', type: 'button', onclick: () => start(root, 5) }, icon('plus'), 'עוד 5 מילים חדשות') : null,
        h('a', { class: 'btn btn-secondary', href: '#/practice' }, 'תרגול צירופים'),
        h('a', { class: 'btn btn-ghost', href: '#/lexicon' }, 'הוספת מילה משלי'))));
  }

  function draw() {
    const root = session.root;
    App.util.clear(root);
    const card = current();
    if (!card) { drawEmpty(root); return; }

    const remaining = session.queue.length - session.index;
    const pct = session.startSize ? Math.min(100, Math.round((session.done / (session.done + remaining)) * 100)) : 0;
    const isNew = !App.Repo.getProgress(card.id);

    root.appendChild(h('div', { class: 'review-head' },
      h('div', { class: 'muted' }, 'נותרו ', h('strong', null, String(remaining)), ' · נסקרו ', String(session.done)),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': 'התקדמות הסשן' },
        h('div', { class: 'progress-fill', style: 'width:' + pct + '%' }))));

    const cardEl = h('article', { class: 'smart-card review-card' + (session.flipped ? ' flipped' : '') },
      h('div', { class: 'card-top' },
        isNew ? h('span', { class: 'badge st-new' }, h('span', { class: 'dot' }), 'מילה חדשה') : App.ui.statusBadge(App.ui.statusOf(card.id)),
        h('span', { class: 'muted small' }, card.source === 'user' ? 'המילון שלי' : (App.content.packs.find((p) => p.id === card.packId) || {}).title)),
      App.ui.renderFront(card));

    if (session.flipped) {
      cardEl.appendChild(h('hr', { class: 'divider' }));
      cardEl.appendChild(App.ui.renderBack(card));
    } else {
      cardEl.appendChild(h('button', { class: 'btn btn-primary btn-lg flip-btn', type: 'button', onclick: flip }, 'הצג תשובה', h('kbd', null, 'רווח')));
    }
    root.appendChild(cardEl);

    if (session.flipped) {
      const iv = App.SRS.intervalsFor(App.Repo.getProgress(card.id));
      root.appendChild(h('div', { class: 'grades', role: 'group', 'aria-label': 'כמה טוב זכרת?' },
        GRADES.map((gr) => h('button', { class: 'grade ' + gr.cls, type: 'button', onclick: () => rate(gr.g) },
          h('span', { class: 'grade-name' }, gr.he),
          h('span', { class: 'grade-when' }, App.SRS.intervalLabel(iv[gr.g])),
          h('kbd', null, String(gr.g))))));
    }
  }

  const Review = {
    title: 'חזרה',
    render(root) { start(root, 0); },
    onKey(e) {
      if (!session) return false;
      const card = current();
      if (!card) return false;
      const k = e.key;
      if ((k === ' ' || k === 'Enter') && !session.flipped) { flip(); return true; }
      if (session.flipped && ['1', '2', '3', '4'].includes(k)) { rate(Number(k)); return true; }
      if (k === 'l' || k === 'L') { App.tts.speak(card.term, 'normal'); return true; }
      if (k === 's' || k === 'S') { App.tts.speak(card.term, 'slow'); return true; }
      return false;
    },
    destroy() { session = null; },
  };

  App.screens = App.screens || {};
  App.screens.review = Review;
})(typeof window !== 'undefined' ? window : globalThis);
