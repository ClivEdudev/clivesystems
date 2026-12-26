# Clive · the orbit

Everything Clive makes, in one site: **Gap** (Russian in chats), **ClivEdu Class** (clivedu.me), **Sprachwerk**, the Whop shop, client work, and a brand-new product, **Vaqt**, a focus timer and time tracker that grows an Uzbek garden.

Plain HTML, CSS and JavaScript. No framework, no build step needed to deploy. Every page works in **English, Uzbek and Russian**.

## What's inside

| Page | File | What it does |
|---|---|---|
| Home | `public/index.html` | Animated orbit (click a planet), live “next class” countdown, focus summary, products, selected work, word of the day in 4 languages |
| Orbit | `public/ecosystem.html` | How the products connect (diagram), one section per product with live status, comparison table |
| Work | `public/work.html` | Client sites with real screenshots and filters, the lab, how I build |
| Learn | `public/learn.html` | Both English groups on Tashkent time, live countdown, weekly timetable, recent lessons, German Linie A1 |
| Journal | `public/journal.html` + `feed.xml` | Dated log of launches, builds, classes and German, filterable, with RSS |
| Shop | `public/shop.html` | The Technical Issues Q&A eBook ($9 on Whop) with gallery, contents and FAQ |
| About | `public/about.html` | Story, a tilting Clive ID card, five rules, toolkit |
| Contact | `public/contact.html` | Telegram, email, Tashkent clock, a form that goes to Netlify Forms |
| Clive ID | `public/me.html` | Visitor profile, look and feel, saved words, Vaqt stats, sync code, backups |
| Brand kit | `public/brand.html` | Mark, colours (tap to copy), type, product marks, SVG downloads |
| Links | `public/links.html` | Link-in-bio page for Telegram and Instagram bios |
| Products | `public/products/*.html` | One page each: Vaqt, Gap, Clivo, Reja, ClivEdu Class, Sprachwerk |
| **Clivo messenger** | `public/clivo/` | Chats for every project, DMs, groups, progress cards and games (see below) |
| **Vaqt app** | `public/vaqt/` | The focus garden itself (see below) |
| 404 | `public/404.html` | “Lost in orbit” |

Site-wide: language switch (EN/UZ/RU), settings drawer (night/day/auto, 7 accent colours, calm motion, text size), command palette (press `/` or `Ctrl K`), and an easter egg (type `clive` anywhere).

## Vaqt, the focus garden

- **Timer** (drag the dial, arrow keys or one-tap presets), **Pomodoro** with short and long breaks, and **Flow** that counts up.
- **34 Uzbek plants in five rarity tiers** (common → legendary), drawn in `public/assets/js/garden.js` with light from the upper left (shaded leaves, layered crowns, bark, fruit glints). Lola and paxta are free; the rest are bought in the Bazaar. Bigger plants need longer sessions. About 1 session in 25 grows a **golden** plant.
- **Bazaar**: seeds, 16 decorations, 6 sceneries for the garden, and streak freezes (hold up to two; they cover missed days automatically).
- **Levels and titles**: every focused minute is 1 XP (Seed → Sprout → Sapling → Gardener → Master gardener → Elder chinor). Each level-up pays coins.
- **Daily quests**: three per day, picked from a pool, claimed for coins.
- **57 awards** in nine categories and five tiers (bronze 15 → diamond 400 coins), with filters and progress bars. The list lives in `AW` in `source/p_vaqt.py`; `build.py` writes it to `public/vaqt/catalog.js`.
- **Living dial**: the sky inside the dial follows the local time of day; breaks show a breathing circle and a stretch tip.
- **After each session**: coins, XP bar, a 1–5 focus rating and a note.
- **Deep focus**: *Strict* wilts the plant if you leave the tab longer than the grace time (15 s by default); *Gentle* only counts interruptions; *Off*. Cancelling in the first 10 seconds costs nothing.
- **Garden** by day, week, month, year or all time, in any owned scenery and with decorations; save it as an image.
- **Stats**: 12 KPIs, week by tag, tag breakdown, month calendar, best hours, 26-week heatmap, insights, seed collection.
- **Tasks** linked to sessions, **time log** with a 24-hour timeline, manual entries, edit/delete with undo, CSV export, backup import/export.
- **Ambient sounds**: ten real recordings in `public/vaqt/sounds/` (rain drops, thunderstorm, mountain stream, ocean waves, campfire, wind in the trees, birdsong, night crickets, wind chimes, ticking clock), each trimmed into a seamless loop and played with Web Audio through a soft limiter. They load on first play and are cached for offline use. Sources and licences: `public/vaqt/sounds/CREDITS.md`.
- Welcome tour, confetti, haptics on phones, chime, optional system notifications, screen wake lock, full-screen zen mode, a floating **mini timer** (Chrome's Document Picture-in-Picture), a live favicon and tab title.
- **Works offline** and installs like an app (`vaqt/sw.js`, `vaqt/manifest.webmanifest`). When you change Vaqt files, bump `ASSET_V` in `source/p_vaqt.py` and `CACHE`/`V` in `public/vaqt/sw.js` so returning visitors get the new version.
- “Load a sample fortnight” fills an empty garden for demos; sample data is marked, removable, and never counts towards awards, levels or quests.

Keyboard: `Space` start/pause · `1 2 3` modes · `↑ ↓` ±5 min · `F` full screen · `M` sounds · `G B A S T` garden, Bazaar, awards, stats, tasks.

All Vaqt data lives in the browser under `clive.vaqt.v1`. The Clive ID page reads it for the stats and moves it between devices.

## Put it online (Netlify)

1. Create a GitHub repository (for example `ClivEdudev/clive`) and upload this whole folder.
2. Netlify → **Add new site → Import an existing project** → pick the repository. `netlify.toml` already says: publish `public`, functions in `netlify/functions`. Deploy.
3. **Site configuration → Forms**: make sure form detection is on, so the contact form arrives in Netlify → Forms → `contact`. Add an email notification there.
4. Domain: `clivedu.me` currently points to ClivEdu Class, so give this site its own name (for example `clive.netlify.app`) or a subdomain such as `orbit.clivedu.me` in **Domain management**.
5. Optional: set the real address in the sitemap and RSS feed: `SITE_URL=https://your-domain python3 source/build.py`, then push.

Nothing else needs configuring. The sync function uses Netlify Blobs, which works on Netlify with no setup.

### Clive ID sync

`netlify/functions/sync.mjs` answers `/api/sync`. “Upload now” on the Clive ID page creates a code like `CLV-7K2Q-9MXA-4PRT` and stores the visitor's profile, settings, saved words and Vaqt garden under a hash of that code. Typing the code on another device restores it. The code is the only key, so it works like a password: don't post it publicly. Each backup is capped at 600 KB.

## Editing text and translations

Every page is generated from the Python files in `source/` (English, Uzbek and Russian side by side in one place), which also write `public/assets/js/i18n.js`.

```
python3 source/build.py          # rebuilds every page and the translations
npm run serve                    # preview at http://localhost:8765
```

- New journal entry: add a line at the top of `JOURNAL` in `source/p_more.py`.
- Class times: `CLASSES` in `public/assets/js/core.js` (Tashkent time) and the timetable/text in `learn_body()` in `source/p_more.py`.
- Product facts: `source/p_data.py`. Product pages: `source/p_products.py`.
- Client work: `WORKS` and `LAB` in `source/p_orbit_work.py`. Screenshots are in `public/assets/img/work/` (960×600 WebP).
- Shop: `shop_body()` in `source/p_more.py`.

You can also edit the HTML in `public/` directly; just remember the next `build.py` run will overwrite it.

## Files

```
public/
  index.html, ecosystem.html, work.html, learn.html, journal.html, shop.html,
  about.html, contact.html, me.html, brand.html, links.html, 404.html
  products/        vaqt, gap, reja, class, sprachwerk
  vaqt/            the app: index.html, vaqt.css, vaqt.js, catalog.js (generated), sw.js, manifest, icons
  assets/css/      core.css (design tokens and components)
  assets/js/       core.js (settings, languages, palette), i18n.js (generated),
                   garden.js (all plants and gardens), orbit.js (home canvas), page scripts
  assets/img/      screenshots, phone shots, shop images, icons, og.png
  assets/brand/    clive-mark.svg, clive-wordmark.svg, vaqt-icon.svg
  feed.xml, sitemap.xml, robots.txt, site.webmanifest, favicon.svg
netlify/functions/sync.mjs
source/            page generator (Python 3, no packages needed)
```

Made by Clive · Telegram @clive077 · clivesystems94@gmail.com

## Gap, Russian on the streets of Tashkent (`public/gap/`)

A standalone app at `/gap/` (plain HTML, CSS and JS, no build step). The learner walks a map of Tashkent;
every place is an illustrated scene where someone speaks Russian to them (Dima at the university, Aunt Galya in
the mahalla, Rustam aka in his taxi, Anna at a job interview). Replies: pick, build from word tiles, type
(Latin turns into Cyrillic), say it into the mic, or answer about a voice message. Padej-bot explains Russian
cases through Uzbek suffixes and hands out a stamp for each rule (-da = в … -е, -dan = из … -а, menda bor = у меня есть).

- `gap/content.js` is the whole course: people, scenes (`order`), lines and rule stamps.
- `gap/art.js` draws the scenes and people as SVG; `gap/gap.js` is the app.
- Progress lives in localStorage `gap.v1` and syncs to c-ID through `assets/js/cidsync.js` (`gapMerge`).

## Clivo, the messenger of the orbit (`public/clivo/`)

A Telegram-style messenger for everyone with a c-ID. Every project has an official chat (Choyxona, English,
Русский, Deutsch, Vaqt, Reja, O‘yinxona) plus Clive's news channel; people can also write privately and make
groups. The **+** button sends photos, progress cards (Vaqt, Gap, English points) and starts games: tic-tac-toe,
word duel, group quiz, focus together (lands in Vaqt), word chain, role-play with secret goals, rock-paper-scissors,
dice and question cards. Safety: c-ID numbers are never shown, anyone can block or close their DMs, messages can be
reported and the owner (c-ID 265366036787) sees reports and can delete messages or ban.

- `clivo/clivo.js` is the app, `clivo/clivo-db.js` the data layer, `clivo/games.js` the game rules (every game is a
  list of moves, so all players compute the same board), `clivo/i18n.js` the uz/en/ru text.
- The server is **Supabase**: `supabase/clivo.sql` creates the tables, row-level security rules, the functions and the
  official chats (safe to run again). `netlify/functions/clivo.mjs` turns a c-ID sign-in into a Clivo session.

### Turning Clivo on (once)

1. Create a free project at supabase.com (region: Frankfurt is closest).
2. In the project's **SQL editor**, paste all of `supabase/clivo.sql` and run it.
3. In Netlify → Site configuration → Environment variables, add:
   - `SUPABASE_URL`: Project Settings → API → Project URL
   - `SUPABASE_ANON_KEY`: the **anon / publishable** key
   - `SUPABASE_SERVICE_ROLE_KEY`: the **service_role / secret** key (never put this in any page)
4. Redeploy. Until these are set, `/clivo/` shows a friendly "almost ready" screen.

## Reja, the study and life planner (`public/reja/`)

A standalone app at `/reja/` (plain HTML, CSS and JS, no build step).

- Timetable with numbered pairs and an alternating A/B week (the Thursday ICT lecture is week A only). Edit pairs, class times and the week parity in Settings.
- Calendar: day, week, month and agenda views; lectures, seminars and labs styled differently; deadlines shown as flags; tap an empty slot to add an event.
- Assignments with a deadline date and time, priority, status (list or board), reminders (at the deadline up to 1 week before) and attached files of any type (up to 60 MB each, stored in IndexedDB in the browser).
- Quick notes during a live class: plain notes, homework (becomes an assignment due at the next class of that subject), or an extra lesson (added to the calendar).
- Reminders: browser notifications while Reja is open or installed, plus a `.ics` export with alarms for phone calendars.
- Data stays in the browser (`localStorage` key `reja.v1`, files in IndexedDB `reja-files`); JSON backup and restore in Settings.

## Hosting: Cloudflare Pages

The site moved from Netlify to Cloudflare Pages (December 2026).

- Static files: `public/` (set as the build output directory; no build command).
- API: `functions/api/*` are Pages Functions (`/api/site`, `/api/admin/*`, `/api/clivo/*`, `/api/sync`, `/api/contact`).
  They keep their data in one KV namespace bound as `KV` (see `wrangler.toml`), with prefixes `admin:`, `sync:`, `rl:`, `contact:`.
- `wrangler.toml` holds the public settings. Secrets go in the Pages project under Settings > Variables and Secrets:
  `SUPABASE_SERVICE_ROLE_KEY` (needed for Clivo sign-in), and optionally `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`
  (contact form messages to Telegram), `CF_TURN_KEY_ID` + `CF_TURN_API_TOKEN` (Clivo call relays), `CLIVE_OWNER_UID`.
- Headers and redirects: `public/_headers`, `public/_redirects`. Pages serves `about.html` at `/about`.
- Local run: `npx wrangler pages dev public --kv KV`.
- `netlify.toml` and `netlify/functions/` are the old Netlify setup, kept only until the move is finished.
