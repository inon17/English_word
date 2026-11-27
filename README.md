# Lexicon — English vocabulary for Hebrew speakers

A no-build, offline-first web app (RTL Hebrew UI, LTR English islands) with
smart word cards, SM-2 spaced repetition, a collocation/context trainer, a
personal lexicon with auto-enrichment, and starter packs.

## Run it

**Option A (simplest):** double-click `index.html`. The app uses plain scripts
(no modules), so it is designed to work from `file://` (not yet tested that way).

**Option B (local server, recommended for testing):**

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Then open <http://localhost:8765>.

> **Cache note:** browsers cache the JS/CSS files aggressively when served over
> http. After updating files, do a hard refresh (`Ctrl+F5`, or on a phone, clear
> the site data) or you may run old code mixed with new.

Progress is saved in the browser's `localStorage` under the key
`lexicon-he-en.state`. To reset, run
`localStorage.removeItem('lexicon-he-en.state')` in the browser console.

## On your phone

The commands above only serve this PC. The recommended way to use it on a
phone is **GitHub Pages** (free static hosting from this repository):
repo **Settings → Pages → Deploy from a branch → `main` / root**, then open
`https://<user>.github.io/English_word/` on the phone and "Add to Home screen".

Progress is stored **per browser** (`localStorage`): the phone and the PC do
not share progress unless you plug in a server-side storage adapter (below).

## Features → files

| Feature | File |
|---|---|
| App shell, hash router, theme, keyboard dispatch | `js/app.js` |
| Smart Word Card (IPA, TTS, nuance, examples, word hints) | `js/ui/components.js` |
| SRS algorithm (SM-2 variant: Again/Hard/Good/Easy) | `js/srs.js` |
| Daily queue, new-cards-per-day, mastery status | `js/study.js` |
| Review screen (Space = flip, 1–4 = rate) | `js/screens/review.js` |
| Context & collocation builder (choice / typing + Hebrew feedback) | `js/screens/practice.js`, `js/content/exercises.js` |
| My Lexicon (capture → enrich → review → save to SRS) | `js/screens/lexicon.js`, `js/enrich.js` |
| Starter packs (Everyday, Work & Tech, Idioms, Nuanced) | `js/content/packs.js`, `js/screens/packs.js` |
| Dashboard (learned, due today, streak) | `js/screens/dashboard.js` |
| Persistence (adapter pattern) | `js/storage.js` |
| Text-to-speech (normal / slow) | `js/tts.js` |
| Settings / endpoints | `js/config.js` |

Scripts are plain `<script>` tags sharing a global `App` namespace (order is
listed in `index.html`). No bundler, no dependencies.

## Data model

Content and progress are kept **separate**: pack cards live in code
(`js/content/*.js`) and are never stored; only the learner's progress is.

```text
Card      { id, term, ipa, pos, he, nuance, examples: [{ en, he, hints: [[chunk, heGloss], ...] }] }
Progress  { [cardId]: { reps, interval, ease, lapses, due: 'YYYY-MM-DD', lastReviewed } }
State     { schemaVersion, progress, userCards: Card[],
            stats: { streak, lastStudyDate, reviewsByDate, newByDate, practice },
            settings: { theme, newPerDay, disabledPacks, ... } }
```

Dates are **local** calendar dates (`YYYY-MM-DD`), not UTC, so a late-night
review in Israel counts for the correct day.

Mastery status: `New` (never reviewed) → `Learning` (interval < 3 days) →
`Reviewing` → `Mastered` (interval ≥ `masteredIntervalDays`, default 21).

## Swapping storage for a real database

All reads/writes go through `App.Repo` (`js/storage.js`), which uses an
adapter with two async methods:

```js
{ async load() { /* return State or null */ }, async save(state) { /* persist */ } }
```

A ready example, `App.adapters.RestAdapter(baseUrl)`, does
`GET {baseUrl}/state` and `PUT {baseUrl}/state`. To use it, change the boot
line in `js/app.js`:

```js
await App.Repo.init(App.adapters.RestAdapter('https://your-server/api'));
```

The UI does not change.

## Enrichment API contract (LLM)

Set `enrichEndpoint` in `js/config.js`. With `null` (default) the app uses a
small built-in mock dictionary; unknown words open an empty draft for manual
entry.

**Request:** `POST {enrichEndpoint}`, `Content-Type: application/json`

```json
{ "term": "cope with", "sourceLang": "en", "targetLang": "he" }
```

**Response:** `200`, JSON:

```json
{
  "term": "cope with",
  "ipa": "/koʊp wɪð/",
  "pos": "phrasal verb",
  "he": "להתמודד עם",
  "nuance": "Hebrew-speaker note in Hebrew…",
  "examples": [
    { "en": "She coped with the pressure.", "he": "היא התמודדה עם הלחץ.",
      "hints": [["coped with", "התמודדה עם"]] }
  ]
}
```

`hints` is a list of `[English chunk, Hebrew gloss]` pairs (max 8).
Every field is sanitized client-side (`App.enrich.sanitizeCard`); missing
fields are allowed. The user always reviews the result before saving.

> **Security:** never put an LLM API key in browser code — anyone can read it.
> Run a small backend proxy that holds the key (environment variable / secret
> store), calls the LLM, validates the JSON, and returns the shape above. Add
> rate limiting on the proxy.

## Tests

```powershell
node tests/srs.test.js
```

Covers the SM-2 scheduler (intervals, ease factor floor, lapses, dates).
Syntax check for all scripts:

```powershell
Get-ChildItem js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Mobile

- Below 640px the top navigation becomes a fixed **bottom tab bar**; the rating
  buttons sit above it, and dialogs open as bottom sheets.
- Safe-area insets (`viewport-fit=cover`) handle the iPhone notch / home bar.
- Keyboard-shortcut hints are hidden on narrow screens; everything is tappable
  (targets ≥ 44–48px).
- Speech (TTS) depends on voices installed on the device; if no English voice
  exists, the Listen button may stay silent.
