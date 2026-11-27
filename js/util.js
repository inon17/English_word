/* Shared helpers: local dates, safe DOM builder, toast. Loaded first. */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});

  // ---- Dates -------------------------------------------------------------
  // Always use the LOCAL calendar date (not toISOString, which is UTC and
  // would shift late-night reviews in Israel to the wrong day).
  function pad(n) { return String(n).padStart(2, '0'); }

  function toLocalDateStr(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseLocalDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function today() { return toLocalDateStr(new Date()); }

  function addDays(dateStr, days) {
    const d = parseLocalDate(dateStr);
    d.setDate(d.getDate() + days);
    return toLocalDateStr(d);
  }

  function daysBetween(a, b) {
    // whole days from a to b (b - a)
    const ms = parseLocalDate(b) - parseLocalDate(a);
    return Math.round(ms / 86400000);
  }

  // ---- DOM ---------------------------------------------------------------
  // h('div', {class: 'x', onclick: fn, dir: 'ltr'}, 'text', child, [children])
  // Strings always become text nodes, so user text can never inject HTML.
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const key of Object.keys(props)) {
        const val = props[key];
        if (val === null || val === undefined || val === false) continue;
        if (key.startsWith('on') && typeof val === 'function') {
          el.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (key === 'class') {
          el.className = val;
        } else if (key === 'dataset') {
          Object.assign(el.dataset, val);
        } else if (key === 'html') {
          // Only for trusted static strings (icons). Never pass user data.
          el.innerHTML = val;
        } else if (key === 'value') {
          el.value = val;
        } else if (val === true) {
          el.setAttribute(key, '');
        } else {
          el.setAttribute(key, val);
        }
      }
    }
    appendChildren(el, children);
    return el;
  }

  function appendChildren(el, children) {
    for (const c of children) {
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) appendChildren(el, c);
      else if (c instanceof Node) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    }
  }

  // English text island inside the RTL page.
  function en(tag, props, ...children) {
    const p = Object.assign({ dir: 'ltr', lang: 'en' }, props || {});
    p.class = 'en ' + (p.class || '');
    return h(tag, p, ...children);
  }

  // Hebrew text with embedded English: wrap each Latin run in an LTR <bdi>
  // so the bidi algorithm doesn't scramble word order or punctuation.
  const LATIN_RUN = /[A-Za-z][A-Za-z0-9'’\-\s.,!?/+…ɐ-ʯːˈˌθðŋʃʒæɪʊəɛɔ]*[A-Za-z0-9'’!?ɐ-ʯːθðŋʃʒæɪʊəɛɔ]|[A-Za-z]/g;
  function mixed(text) {
    const s = String(text == null ? '' : text);
    const out = [];
    let last = 0;
    s.replace(LATIN_RUN, (m, idx) => {
      if (idx > last) out.push(s.slice(last, idx));
      out.push(h('bdi', { dir: 'ltr', lang: 'en', class: 'en-inline' }, m));
      last = idx + m.length;
      return m;
    });
    if (last < s.length) out.push(s.slice(last));
    return out;
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  // ---- Toast -------------------------------------------------------------
  let toastTimer = null;
  function toast(msg, kind) {
    let box = document.getElementById('toast');
    if (!box) {
      box = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.className = 'toast show ' + (kind || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.className = 'toast'; }, 2800);
  }

  // ---- Text --------------------------------------------------------------
  // Normalize answers: case, whitespace, curly quotes/apostrophes.
  function normalizeAnswer(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[‘’ʼ]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[.!?,;:]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isTypingTarget(t) {
    if (!t) return false;
    const tag = (t.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  App.util = {
    toLocalDateStr, parseLocalDate, today, addDays, daysBetween,
    h, en, mixed, clear, toast, normalizeAnswer, isTypingTarget, uid, shuffle,
  };
})(typeof window !== 'undefined' ? window : globalThis);
