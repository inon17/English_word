/*
 * Spaced Repetition (SM-2 style). Pure functions, no DOM, no storage.
 * Grades: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
 * Dates are local 'YYYY-MM-DD' strings.
 */
(function (global) {
  'use strict';

  const DEFAULT_EASE = 2.5;
  const MIN_EASE = 1.3;
  const MAX_EASE = 3.0;
  const MAX_INTERVAL = 3650;
  const MASTERED_DAYS = 21;
  const REVIEWING_DAYS = 3;

  function addDays(dateStr, days) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + days);
    const p = (n) => String(n).padStart(2, '0');
    return dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate());
  }

  function initial() {
    return { reps: 0, interval: 0, ease: DEFAULT_EASE, lapses: 0, due: null, lastReviewed: null };
  }

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /** Returns the next interval (days) for each grade, without mutating. */
  function intervalsFor(state) {
    const s = Object.assign(initial(), state || {});
    if (s.reps === 0) {
      return { 1: 0, 2: 1, 3: 2, 4: 4 };
    }
    const base = Math.max(1, s.interval);
    const hard = Math.max(base + 1, Math.round(base * 1.2));
    const good = s.reps === 1
      ? Math.max(hard + 1, 6)
      : Math.max(hard + 1, Math.round(base * s.ease));
    const easy = Math.max(good + 1, Math.round((s.reps === 1 ? 6 : base) * s.ease * 1.3));
    return {
      1: 0,
      2: Math.min(MAX_INTERVAL, hard),
      3: Math.min(MAX_INTERVAL, good),
      4: Math.min(MAX_INTERVAL, easy),
    };
  }

  /** Apply a grade. Returns a NEW progress object. */
  function schedule(state, grade, today) {
    if (![1, 2, 3, 4].includes(grade)) throw new Error('grade must be 1-4');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error('today must be YYYY-MM-DD');
    const s = Object.assign(initial(), state || {});
    const next = intervalsFor(s);
    let { reps, ease, lapses } = s;
    let interval;

    if (grade === 1) {
      if (s.reps > 0) lapses += 1;
      reps = 0;
      interval = 0;
      ease = clamp(ease - 0.2, MIN_EASE, MAX_EASE);
    } else {
      interval = next[grade];
      if (grade === 2) ease = clamp(ease - 0.15, MIN_EASE, MAX_EASE);
      if (grade === 4) ease = clamp(ease + 0.15, MIN_EASE, MAX_EASE);
      reps += 1;
    }

    return {
      reps,
      interval,
      ease: Math.round(ease * 100) / 100,
      lapses,
      due: addDays(today, interval),
      lastReviewed: today,
    };
  }

  /** 'new' | 'learning' | 'reviewing' | 'mastered' */
  function statusOf(progress, masteredDays) {
    const md = masteredDays || MASTERED_DAYS;
    if (!progress || !progress.lastReviewed) return 'new';
    if (progress.interval >= md) return 'mastered';
    if (progress.interval >= REVIEWING_DAYS) return 'reviewing';
    return 'learning';
  }

  function isDue(progress, today) {
    return !!(progress && progress.lastReviewed && progress.due && progress.due <= today);
  }

  /** Short Hebrew label for an interval in days. */
  function intervalLabel(days) {
    if (days <= 0) return 'שוב היום';
    if (days === 1) return 'מחר';
    if (days < 30) return days + ' ימים';
    if (days < 365) return Math.round(days / 30) + ' חוד׳';
    return (Math.round((days / 365) * 10) / 10) + ' שנים';
  }

  const SRS = { DEFAULT_EASE, MIN_EASE, MASTERED_DAYS, initial, intervalsFor, schedule, statusOf, isDue, intervalLabel, addDays };

  if (typeof module !== 'undefined' && module.exports) module.exports = SRS;
  const App = (global.App = global.App || {});
  App.SRS = SRS;
})(typeof window !== 'undefined' ? window : globalThis);
