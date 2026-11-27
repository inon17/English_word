/* Topic & Level Packs: browse, enable/disable, open cards. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h, en } = App.util;
  const { icon } = App.ui;

  function packStats(p) {
    const s = { new: 0, learning: 0, reviewing: 0, mastered: 0 };
    for (const c of p.cards) s[App.ui.statusOf(c.id)]++;
    return s;
  }

  function toggle(p, rerender) {
    const on = App.Repo.isPackEnabled(p.id);
    return h('label', { class: 'switch', title: 'כלול בכרטיסים חדשים' },
      h('input', { type: 'checkbox', checked: on, onchange: (e) => { App.Repo.setPackEnabled(p.id, e.target.checked); App.util.toast(e.target.checked ? 'החבילה פעילה' : 'החבילה הושהתה — כרטיסים שכבר התחלת ימשיכו לחזור'); rerender(); } }),
      h('span', { class: 'switch-track', 'aria-hidden': 'true' }),
      h('span', { class: 'small' }, on ? 'פעילה' : 'מושהית'));
  }

  function renderList(root) {
    root.appendChild(h('div', { class: 'page-head' }, h('div', null,
      h('h1', null, 'חבילות נושא'),
      h('p', { class: 'muted' }, 'חבילות פתיחה מוכנות. חבילה פעילה מזינה מילים חדשות לתור החזרה היומי.'))));
    const grid = h('div', { class: 'pack-grid' });
    for (const p of App.content.packs) {
      const s = packStats(p);
      const learned = p.cards.length - s.new;
      grid.appendChild(h('article', { class: 'pack-card' + (App.Repo.isPackEnabled(p.id) ? '' : ' disabled') },
        h('div', { class: 'pack-icon' }, icon(p.icon)),
        h('h3', null, p.title), en('div', { class: 'pack-sub' }, p.subtitle),
        h('p', { class: 'muted' }, p.description),
        h('div', { class: 'progress', 'aria-label': learned + ' מתוך ' + p.cards.length + ' נלמדו' }, h('div', { class: 'progress-fill', style: 'width:' + Math.round((learned / p.cards.length) * 100) + '%' })),
        h('div', { class: 'small muted' }, learned + ' מתוך ' + p.cards.length + ' נלמדו · ' + s.mastered + ' נשלטו'),
        h('div', { class: 'pack-actions' },
          h('a', { class: 'btn btn-secondary btn-sm', href: '#/packs/' + p.id }, 'לכרטיסים'),
          toggle(p, () => App.router.refresh()))));
    }
    root.appendChild(grid);
  }

  function renderPack(root, p) {
    root.appendChild(h('div', { class: 'page-head' },
      h('div', null,
        h('a', { href: '#/packs', class: 'link small' }, '→ כל החבילות'),
        h('h1', null, p.title), en('div', { class: 'pack-sub' }, p.subtitle),
        h('p', { class: 'muted' }, p.description)),
      toggle(p, () => App.router.refresh())));
    root.appendChild(h('ul', { class: 'word-list panel' }, p.cards.map((c) => {
      const card = Object.assign({ packId: p.id, source: 'pack' }, c);
      return h('li', { class: 'word-row' },
        h('button', { class: 'word-main', type: 'button', onclick: () => App.ui.openCardModal(card) },
          en('span', { class: 'word-term' }, c.term), h('span', { class: 'word-he' }, c.he)),
        App.ui.statusBadge(App.ui.statusOf(c.id)));
    })));
  }

  const Packs = {
    title: 'חבילות',
    render(root, params) {
      const p = params && params[0] && App.content.packs.find((x) => x.id === params[0]);
      if (p) renderPack(root, p); else renderList(root);
    },
    destroy() {},
  };

  App.screens = App.screens || {};
  App.screens.packs = Packs;
})(typeof window !== 'undefined' ? window : globalThis);
