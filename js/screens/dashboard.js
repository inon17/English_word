/* Dashboard: today's work, streak, mastery breakdown, packs, settings. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const { h } = App.util;
  const { icon, statusBadge } = App.ui;

  function greeting() {
    const hr = new Date().getHours();
    if (hr < 5) return 'לילה טוב';
    if (hr < 12) return 'בוקר טוב';
    if (hr < 17) return 'צהריים טובים';
    if (hr < 21) return 'ערב טוב';
    return 'לילה טוב';
  }

  function tile(label, value, sub, cls) {
    return h('div', { class: 'tile ' + (cls || '') },
      h('div', { class: 'tile-label' }, label),
      h('div', { class: 'tile-value' }, String(value)),
      sub ? h('div', { class: 'tile-sub' }, sub) : null);
  }

  function settingsPanel(rerender) {
    const s = App.Repo.getSettings();
    const fileInput = h('input', {
      type: 'file', accept: 'application/json', hidden: true,
      onchange: async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          App.Repo.importJSON(await f.text());
          App.util.toast('הגיבוי שוחזר', 'ok');
          rerender();
        } catch (err) { App.util.toast('שחזור נכשל: ' + err.message, 'error'); }
      },
    });
    return h('section', { class: 'panel settings' },
      h('h3', null, 'הגדרות'),
      h('label', { class: 'field inline' }, 'מילים חדשות ביום',
        h('input', {
          type: 'number', min: '0', max: '100', value: String(s.newPerDay), dir: 'ltr',
          onchange: (e) => {
            const n = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
            App.Repo.updateSettings({ newPerDay: n });
            App.util.toast('נשמר: ' + n + ' מילים חדשות ביום', 'ok');
            rerender();
          },
        })),
      h('div', { class: 'row gap' },
        h('button', {
          class: 'btn btn-secondary', type: 'button',
          onclick: () => {
            const blob = new Blob([App.Repo.exportJSON()], { type: 'application/json' });
            const a = h('a', { href: URL.createObjectURL(blob), download: 'lexicon-backup-' + App.util.today() + '.json' });
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          },
        }, 'ייצוא גיבוי'),
        h('button', { class: 'btn btn-secondary', type: 'button', onclick: () => fileInput.click() }, 'שחזור מגיבוי'),
        fileInput,
        h('button', {
          class: 'btn btn-danger-ghost', type: 'button',
          onclick: () => {
            if (confirm('לאפס את כל ההתקדמות (חזרות, רצף, סטטיסטיקות)?\nהמילים שהוספת ב"המילון שלי" יישמרו.\nאי אפשר לבטל — מומלץ לייצא גיבוי קודם.')) {
              App.Repo.resetProgress();
              App.util.toast('ההתקדמות אופסה');
              rerender();
            }
          },
        }, 'איפוס התקדמות')),
      h('p', { class: 'muted small' }, 'הנתונים נשמרים בדפדפן הזה בלבד. ייצוא גיבוי מאפשר להעביר אותם למחשב אחר.'));
  }

  const Dashboard = {
    title: 'לוח בקרה',
    render(root) {
      const rerender = () => App.router.refresh();
      const c = App.Study.counts();
      const streak = App.Repo.currentStreak();
      const stats = App.Repo.getStats();
      const todayReviews = stats.reviewsByDate[App.util.today()] || 0;
      const workToday = c.due + c.newToday;
      const learned = c.total - c.byStatus.new;

      root.appendChild(h('section', { class: 'hero' },
        h('div', null,
          h('h1', null, greeting() + '!'),
          h('p', { class: 'muted' }, workToday > 0
            ? 'מחכים לך היום ' + c.due + ' כרטיסים לחזרה ו-' + c.newToday + ' חדשים.'
            : 'סיימת את כל החזרות להיום. אפשר לתרגל צירופים או להוסיף מילים משלך.')),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn btn-primary btn-lg', href: '#/review' }, icon('review'), workToday > 0 ? 'התחל חזרה (' + workToday + ')' : 'למסך החזרה'),
          h('a', { class: 'btn btn-secondary', href: '#/practice' }, icon('practice'), 'תרגול צירופים'))));

      root.appendChild(h('section', { class: 'tiles' },
        tile('לחזרה היום', c.due, c.newToday ? '+ ' + c.newToday + ' חדשים' : null, 'accent'),
        tile('רצף ימים', streak, streak ? 'כל הכבוד, אל תשבור אותו' : 'חזרה אחת היום מתחילה רצף', 'streak'),
        tile('נלמדו', learned, 'מתוך ' + c.total),
        tile('חזרות היום', todayReviews, null)));

      root.appendChild(h('section', { class: 'panel' },
        h('h3', null, 'רמת שליטה'),
        h('div', { class: 'mastery' },
          ['new', 'learning', 'reviewing', 'mastered'].map((st) =>
            h('div', { class: 'mastery-item' }, statusBadge(st), h('span', { class: 'mastery-count' }, String(c.byStatus[st]))))),
        h('p', { class: 'muted small' }, 'כרטיס "נשלט" כשהמרווח עד החזרה הבאה הוא 21 יום או יותר.')));

      const packsSection = h('section', { class: 'panel' }, h('div', { class: 'panel-head' }, h('h3', null, 'החבילות שלך'), h('a', { href: '#/packs', class: 'link' }, 'לכל החבילות')));
      const list = h('div', { class: 'pack-mini-list' });
      for (const p of App.content.packs) {
        const done = p.cards.filter((cd) => App.ui.statusOf(cd.id) !== 'new').length;
        list.appendChild(h('a', { class: 'pack-mini' + (App.Repo.isPackEnabled(p.id) ? '' : ' disabled'), href: '#/packs/' + p.id },
          icon(p.icon), h('span', { class: 'pack-mini-title' }, p.title),
          h('span', { class: 'muted small' }, done + '/' + p.cards.length)));
      }
      const mine = App.Repo.getUserCards().length;
      list.appendChild(h('a', { class: 'pack-mini', href: '#/lexicon' }, icon('lexicon'), h('span', { class: 'pack-mini-title' }, 'המילון שלי'), h('span', { class: 'muted small' }, String(mine))));
      packsSection.appendChild(list);
      root.appendChild(packsSection);

      root.appendChild(h('section', { class: 'panel shortcuts' },
        h('h3', null, 'קיצורי מקלדת'),
        h('ul', { class: 'kbd-list' },
          h('li', null, h('kbd', null, 'רווח'), ' הפוך כרטיס'),
          h('li', null, h('kbd', null, '1'), '–', h('kbd', null, '4'), ' דירוג: שוב / קשה / טוב / קל'),
          h('li', null, h('kbd', null, 'L'), ' השמע · ', h('kbd', null, 'S'), ' השמע לאט'),
          h('li', null, h('kbd', null, 'Enter'), ' בדוק / הבא בתרגול'))));

      root.appendChild(settingsPanel(rerender));
    },
  };

  App.screens = App.screens || {};
  App.screens.dashboard = Dashboard;
})(typeof window !== 'undefined' ? window : globalThis);
