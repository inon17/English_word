/*
 * Repository: the only place the UI reads/writes data.
 *
 * Content (pack cards) lives in js/content/*.js and is never stored.
 * Progress (SRS state keyed by card id), user cards, stats and settings are
 * stored through an ADAPTER with two async methods: load() and save(state).
 * Swap LocalStorageAdapter for a REST/DB adapter without touching the UI.
 */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const SCHEMA_VERSION = 1;

  // ---- Adapters ----------------------------------------------------------
  function LocalStorageAdapter(key) {
    return {
      async load() {
        const raw = global.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      },
      async save(state) {
        global.localStorage.setItem(key, JSON.stringify(state));
      },
    };
  }

  // Example remote adapter (not used by default; see README).
  function RestAdapter(baseUrl) {
    return {
      async load() { const r = await fetch(baseUrl + '/state'); return r.ok ? r.json() : null; },
      async save(state) { await fetch(baseUrl + '/state', { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(state) }); },
    };
  }

  function defaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      progress: {},            // cardId -> SRS progress
      userCards: [],           // cards from "My Lexicon"
      stats: {
        streak: 0,
        lastStudyDate: null,
        reviewsByDate: {},     // 'YYYY-MM-DD' -> count
        newByDate: {},         // 'YYYY-MM-DD' -> new cards introduced
        practice: { correct: 0, total: 0 },
      },
      settings: {
        theme: 'light',
        newPerDay: App.config.defaultNewPerDay,
        disabledPacks: [],     // pack ids excluded from new cards
      },
    };
  }

  function migrate(s) {
    // Future schema changes go here, e.g. if (s.schemaVersion < 2) {...}
    s.schemaVersion = SCHEMA_VERSION;
    return s;
  }

  function mergeDefaults(loaded) {
    const d = defaultState();
    if (!loaded || typeof loaded !== 'object') return d;
    return migrate({
      schemaVersion: loaded.schemaVersion || 1,
      progress: loaded.progress && typeof loaded.progress === 'object' ? loaded.progress : {},
      userCards: Array.isArray(loaded.userCards) ? loaded.userCards : [],
      stats: Object.assign(d.stats, loaded.stats || {}),
      settings: Object.assign(d.settings, loaded.settings || {}),
    });
  }

  // ---- Repository --------------------------------------------------------
  let state = defaultState();
  let adapter = null;
  let saveTimer = null;

  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      adapter.save(state).catch((e) => {
        console.error('Save failed', e);
        App.util.toast('שמירה נכשלה: ' + e.message, 'error');
      });
    }, 50);
  }

  function packCards() {
    const out = [];
    for (const pack of App.content.packs) {
      for (const c of pack.cards) out.push(Object.assign({ packId: pack.id, source: 'pack' }, c));
    }
    return out;
  }

  const Repo = {
    async init(customAdapter) {
      adapter = customAdapter || LocalStorageAdapter(App.config.storageKey);
      try {
        state = mergeDefaults(await adapter.load());
      } catch (e) {
        console.error('Load failed, starting fresh', e);
        state = defaultState();
      }
    },

    // Cards
    getAllCards() {
      return packCards().concat(state.userCards.map((c) => Object.assign({ packId: 'mine', source: 'user' }, c)));
    },
    getCard(id) { return Repo.getAllCards().find((c) => c.id === id) || null; },
    getUserCards() { return state.userCards.slice(); },
    addUserCard(card) {
      const c = Object.assign({}, card, { id: App.util.uid('u'), createdAt: new Date().toISOString() });
      state.userCards.unshift(c);
      persist();
      return c;
    },
    updateUserCard(id, patch) {
      const i = state.userCards.findIndex((c) => c.id === id);
      if (i < 0) return null;
      state.userCards[i] = Object.assign({}, state.userCards[i], patch, { id });
      persist();
      return state.userCards[i];
    },
    deleteUserCard(id) {
      state.userCards = state.userCards.filter((c) => c.id !== id);
      delete state.progress[id];
      persist();
    },
    termExists(term) {
      const t = App.util.normalizeAnswer(term);
      return Repo.getAllCards().some((c) => App.util.normalizeAnswer(c.term) === t);
    },

    // Progress
    getProgress(id) { return state.progress[id] || null; },
    setProgress(id, p) { state.progress[id] = p; persist(); },

    // Settings
    getSettings() { return Object.assign({}, state.settings); },
    updateSettings(patch) { Object.assign(state.settings, patch); persist(); },
    isPackEnabled(packId) { return !state.settings.disabledPacks.includes(packId); },
    setPackEnabled(packId, on) {
      const set = new Set(state.settings.disabledPacks);
      if (on) set.delete(packId); else set.add(packId);
      state.settings.disabledPacks = Array.from(set);
      persist();
    },

    // Stats
    getStats() { return JSON.parse(JSON.stringify(state.stats)); },
    newIntroducedToday() { return state.stats.newByDate[App.util.today()] || 0; },
    recordReview(wasNew) {
      const t = App.util.today();
      const s = state.stats;
      s.reviewsByDate[t] = (s.reviewsByDate[t] || 0) + 1;
      if (wasNew) s.newByDate[t] = (s.newByDate[t] || 0) + 1;
      Repo._touchStreak(t);
      persist();
    },
    recordPractice(correct) {
      const s = state.stats;
      s.practice.total += 1;
      if (correct) s.practice.correct += 1;
      Repo._touchStreak(App.util.today());
      persist();
    },
    _touchStreak(t) {
      const s = state.stats;
      if (s.lastStudyDate === t) return;
      s.streak = s.lastStudyDate === App.util.addDays(t, -1) ? s.streak + 1 : 1;
      s.lastStudyDate = t;
    },
    /** Streak as shown today: broken if the last study day is before yesterday. */
    currentStreak() {
      const s = state.stats;
      const t = App.util.today();
      if (s.lastStudyDate === t || s.lastStudyDate === App.util.addDays(t, -1)) return s.streak;
      return 0;
    },

    // Backup
    exportJSON() { return JSON.stringify(state, null, 2); },
    importJSON(text) {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || !('progress' in parsed)) {
        throw new Error('הקובץ לא נראה כמו גיבוי של האפליקציה');
      }
      state = mergeDefaults(parsed);
      persist();
    },
    resetProgress() {
      const keepSettings = state.settings;
      const keepCards = state.userCards;
      state = defaultState();
      state.settings = keepSettings;
      state.userCards = keepCards;
      persist();
    },
  };

  App.Repo = Repo;
  App.adapters = { LocalStorageAdapter, RestAdapter };
})(typeof window !== 'undefined' ? window : globalThis);
