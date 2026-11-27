/* Study queue logic shared by Dashboard and Review. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});

  function isEligibleForNew(card) {
    return card.source === 'user' || App.Repo.isPackEnabled(card.packId);
  }

  const Study = {
    dueCards() {
      const t = App.util.today();
      return App.Repo.getAllCards()
        .filter((c) => App.SRS.isDue(App.Repo.getProgress(c.id), t))
        .sort((a, b) => App.Repo.getProgress(a.id).due.localeCompare(App.Repo.getProgress(b.id).due));
    },
    /** Unseen cards: user's own words first, then packs in order. */
    unseenCards() {
      const all = App.Repo.getAllCards().filter((c) => !App.Repo.getProgress(c.id) && isEligibleForNew(c));
      return all.filter((c) => c.source === 'user').concat(all.filter((c) => c.source !== 'user'));
    },
    newAllowanceToday() {
      return Math.max(0, App.Repo.getSettings().newPerDay - App.Repo.newIntroducedToday());
    },
    newCardsForToday(extra) {
      return Study.unseenCards().slice(0, Study.newAllowanceToday() + (extra || 0));
    },
    /** Due first, with new cards woven in every 3rd slot. */
    buildQueue(extraNew) {
      const due = Study.dueCards();
      const fresh = Study.newCardsForToday(extraNew);
      const q = [];
      let i = 0, j = 0;
      while (i < due.length || j < fresh.length) {
        for (let k = 0; k < 3 && i < due.length; k++) q.push(due[i++]);
        if (j < fresh.length) q.push(fresh[j++]);
      }
      return q;
    },
    counts() {
      const all = App.Repo.getAllCards();
      const byStatus = { new: 0, learning: 0, reviewing: 0, mastered: 0 };
      for (const c of all) byStatus[App.ui.statusOf(c.id)]++;
      return {
        total: all.length,
        due: Study.dueCards().length,
        newToday: Study.newCardsForToday().length,
        byStatus,
      };
    },
  };

  App.Study = Study;
})(typeof window !== 'undefined' ? window : globalThis);
