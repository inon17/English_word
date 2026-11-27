/*
 * App configuration. Edit this file to plug in real services.
 *
 * enrichEndpoint:
 *   null  -> use the built-in mock enricher (works offline).
 *   'https://your-server/api/enrich' -> POST { term } and expect a card JSON
 *   (see README.md "Enrichment API contract").
 *   NEVER put an LLM API key here: this file runs in the browser and anyone
 *   can read it. The key belongs on your backend proxy only.
 */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  App.config = {
    enrichEndpoint: null,
    enrichTimeoutMs: 15000,
    defaultNewPerDay: 10,
    masteredIntervalDays: 21,
    storageKey: 'lexicon-he-en.state',
  };
})(typeof window !== 'undefined' ? window : globalThis);
