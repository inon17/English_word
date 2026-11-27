/* App shell: hash router, nav, theme, global keyboard dispatch, boot. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h } = App.util;
  const { icon } = App.ui;

  const NAV = [
    { route: 'dashboard', label: 'בית', icon: 'home' },
    { route: 'review', label: 'חזרה', icon: 'review' },
    { route: 'practice', label: 'צירופים', icon: 'practice' },
    { route: 'lexicon', label: 'המילון שלי', icon: 'lexicon' },
    { route: 'packs', label: 'חבילות', icon: 'packs' },
  ];

  let currentScreen = null;

  function parseHash() {
    const parts = (location.hash || '#/dashboard').replace(/^#\/?/, '').split('/').filter(Boolean);
    const name = App.screens[parts[0]] ? parts[0] : 'dashboard';
    return { name, params: parts.slice(1) };
  }

  function renderNav(active) {
    const nav = document.getElementById('nav');
    App.util.clear(nav);
    const due = App.Study.dueCards().length + App.Study.newCardsForToday().length;
    for (const item of NAV) {
      nav.appendChild(h('a', {
        href: '#/' + item.route, class: 'nav-link' + (item.route === active ? ' active' : ''),
        'aria-current': item.route === active ? 'page' : null,
      }, icon(item.icon), h('span', null, item.label),
      item.route === 'review' && due > 0 ? h('span', { class: 'nav-count', 'aria-label': due + ' לחזרה' }, String(due)) : null));
    }
    const streak = App.Repo.currentStreak();
    const streakEl = document.getElementById('streak');
    App.util.clear(streakEl);
    streakEl.appendChild(icon('flame'));
    streakEl.appendChild(h('span', null, String(streak)));
    streakEl.title = 'רצף ימים: ' + streak;
  }

  function route() {
    if (currentScreen && currentScreen.destroy) currentScreen.destroy();
    const { name, params } = parseHash();
    currentScreen = App.screens[name];
    const main = document.getElementById('main');
    App.util.clear(main);
    main.className = 'main screen-' + name;
    renderNav(name);
    document.title = currentScreen.title + ' · לקסיקון';
    currentScreen.render(main, params);
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  App.router = {
    refresh: route,
    refreshNav() { renderNav(parseHash().name); },
  };

  // ---- Theme -------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#12151c' : '#f6f5f1');
    const btn = document.getElementById('theme-btn');
    App.util.clear(btn);
    btn.appendChild(icon(theme === 'dark' ? 'sun' : 'moon'));
    btn.setAttribute('aria-label', theme === 'dark' ? 'מצב בהיר' : 'מצב כהה');
    btn.title = btn.getAttribute('aria-label');
  }

  // ---- Keyboard ----------------------------------------------------------
  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (App.util.isTypingTarget(e.target)) return;
    if (document.querySelector('dialog[open]')) return;
    if (currentScreen && currentScreen.onKey && currentScreen.onKey(e)) {
      e.preventDefault();
      App.router.refreshNav();
    }
  }

  // ---- Boot --------------------------------------------------------------
  async function boot() {
    await App.Repo.init();
    applyTheme(App.Repo.getSettings().theme);
    document.getElementById('theme-btn').addEventListener('click', () => {
      const next = App.Repo.getSettings().theme === 'dark' ? 'light' : 'dark';
      App.Repo.updateSettings({ theme: next });
      applyTheme(next);
    });
    window.addEventListener('hashchange', route);
    document.addEventListener('keydown', onKeyDown);
    // Refresh nav counters after clicks that change progress (ratings, saves).
    document.addEventListener('click', () => setTimeout(App.router.refreshNav, 0));
    route();
  }

  document.addEventListener('DOMContentLoaded', () => {
    boot().catch((e) => {
      console.error(e);
      document.getElementById('main').textContent = 'שגיאה בטעינת האפליקציה: ' + e.message;
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
