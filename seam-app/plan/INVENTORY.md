# Inventory: Fairytales with Spice (and VividVoice), and what the rebuild keeps

Seam-v2 step 1 (survey). Done by hand, because only the plugin's guard stage exists.
Surveyed 2026-11-28 from the code, not the 106 handoff docs in the repo root.
**Waiting for approval 1** (this file plus `FEATURES.md`). Nothing is planned or built until then.

## The versions

| Repo | What it is | State |
|---|---|---|
| `FairytaleswithSpice` (root of this repo) | Angular 20 "Story Lab": blueprint form, xAI Grok chapters, continuation, continuity memory, illustration, ElevenLabs narration, export, local + cloud library. 9 Vercel functions. | About 67,000 lines of TypeScript (app 22.8k incl. specs, api 26.2k, shared 5k, tests 32k) for one screen. 250 branches on GitHub. Two runtimes (Vercel functions and an Express SSR server for Docker). Generation works with a key. Narration reads only the first ~400 words. Cloud library needs Clerk + Neon that no deployment has, and the CSP would block Clerk anyway. |
| `VividVoice` | Next.js + Genkit/Gemini: paste a story, an AI "casting director" splits it into speakers with emotions, a Director's Room lets you fix lines, then multi-voice narration with read-along highlighting. 16 literary-analysis tabs, Firebase login. | The parse-and-cast prompt works. The narration itself is broken: wrong voice names for Gemini TTS, a made-up "TRANSCRIPT" mode, ElevenLabs stubbed out with a hard-coded voice. Highlighting depends on the broken transcript. |
| `SpicyFairytales` | Earlier Angular 20 version (Dec 2025, ~8k lines): Grok + ElevenLabs, AI voice assignment by character traits, keys stored in the browser. | Superseded. Its "smart voice assignment" idea is the same one VividVoice does better. |
| `SkepticalWombatSteelman` | Despite the name, a 333-line Angular "Spicy Story Generator" scaffold. | Nothing to keep. |
| `Spiciest-Fairytalee` | Empty repo. | Nothing. |
| `spiciest-fairytales` | Private, I couldn't read it. | Unknown. Tell me if it has anything. |
| `FairyTalesWithSpiceTypingGame` | The typing game. | Separate shipped app, out of scope. |

## Screens (old app)

| Route | What it is | Rebuild |
|---|---|---|
| `/` Story Lab (one 3,096-line component) | Blueprint form, job queue, reader with chapter list, "make the next chapter sharper" notes, "where should it go?" directions and dials, local and cloud library, continuity panel with memory cards, chapter image/audio/export/copy, 3 skins. | **Split into real screens** (see `FEATURES.md`): Order, Reader, Cast & Narration, Library. |
| `/proving-grounds` | Dev-only prompt A/B tests plus AI scoring. | **Drop.** Dev tooling. |
| Debug panel | Health check and a sample generation. | **Drop.** |

## Outside services (exact addresses from the code)

| Service | Address | Model | Key | Rebuild |
|---|---|---|---|---|
| xAI text | `https://api.x.ai/v1/responses` | `grok-4.3` (story and fast) | `XAI_API_KEY` | **Keep.** Also used for casting (see below). |
| xAI images | `https://api.x.ai/v1/images/generations` | `grok-2-image` | `XAI_API_KEY` | **Keep**, on demand per chapter. Model name gets checked by the probe. |
| ElevenLabs TTS | `https://api.elevenlabs.io/v1/text-to-speech/{voiceId}` | `eleven_multilingual_v2` | `ELEVENLABS_API_KEY` | **Keep, but per line** with `/with-timestamps` so read-along highlighting is real. Voice list from `GET https://api.elevenlabs.io/v1/voices` (read-only probe). |
| Clerk | `@clerk/backend`, `@clerk/clerk-js` | – | `CLERK_*` | **Drop** (see below). |
| Neon Postgres | `@neondatabase/serverless` | – | `DATABASE_URL` | **Drop.** |
| picsum.photos, silent WAV, 648-line mock story | fake answers when no key | – | – | **Drop.** Honest "not configured" message instead. Tests use mocks built from probe answers. |
| Alert webhook | `CRITICAL_ALERT_WEBHOOK_URL` | – | – | **Drop.** |

Probe plan (step 3, later): only read-only calls by default (`/v1/voices`, one short xAI text call, one image). Each costs pennies; I'll list them on the freeze page before any are made.

## API endpoints (old) and what happens to them

| Old endpoint | Rebuild |
|---|---|
| `POST /api/story-lab/jobs` (+ `GET /jobs/:id`, SSE `/jobs/:id/events`) | **Replaced by** `POST /api/chapters`: one request writes the next 1–3 chapters and returns them. The "job" layer ran inside the POST anyway. |
| `POST /api/story-lab/stories`, `/stories/:id/continue` | **Merged** into `/api/chapters` (they duplicated the jobs route). |
| `POST /api/audio/convert` | **Replaced by** `POST /api/cast` (split a chapter into speaker lines with emotions and voices) and `POST /api/voice-line` (one line → audio + word timings). |
| `POST /api/image/generate` | **Kept** as `POST /api/illustration`. |
| `POST /api/export/save` | **Moved to the browser.** Text, HTML, EPUB and PDF are built client-side; the old app's real PDF writer (`exportService.ts` `generatePDFContent` / `assemblePdfDocument`, paginated `%PDF-1.4`) is ported. Its real DOCX writer is dropped as a scope cut (see choices). |
| `POST /api/story-lab/evaluate` | **Drop** (Proving Grounds only). |
| `/api/story-lab/account/*` | **Drop** with the cloud library. |
| `GET /api/health` | **Kept**, small: which keys are configured (never their values). |

## Data

- Old: localStorage `fairytales_story_lab_projects_v1` (saved stories), `fairytales_story_lab_skin_v1`; Neon tables for profiles, projects, jobs, job events, rate limits; in-memory maps that vanish between Vercel calls.
- **Rebuild: browser only.** One versioned localStorage key for the library (story, chapters, continuity, cast, voice map). Audio is not stored (too big); it's re-made on demand and cached for the session.
- Domain vocabulary kept from `shared/`: 10 creatures, spice levels 1–5 with their prompt ladder, the 12 Story Lab theme seeds (the duplicate 18 "classic" themes are dropped), word budgets 600/900/1200/1500, chapter batch 1–3, the heat contract (adult-only confirmation, tension mode, intimacy boundary, no-go list), protagonist/antagonist names, world details, author style banks, story prompt tables.

## Auth

- Old: an optional shared API key (open when unset) and optional Clerk login that no deployment turned on.
- **Rebuild: no accounts.** Stories live on the device. The server holds the keys. Abuse control is a per-IP rate limit plus the existing adult-only confirmation. (A login and cloud library can come back as a later feature if you want it.)

## What users see when things fail (kept, made consistent)

- No xAI key: "The story engine isn't switched on for this site yet." No fake story, anywhere.
- Timeout (40 s, one retry): "Grok took too long on this one. Try one chapter instead of three, or try again in a minute."
- Rate limit: "Slow down a little, you've asked for a lot at once. Try again in a few minutes."
- No ElevenLabs key: the story still works; the Cast screen says narration is off.
- One voice line fails: that line shows a retry button, the rest still play.

## Dropped on purpose

- Two runtimes (Express SSR, Docker files). Vercel functions plus a plain Angular SPA.
- The two-layer engine (`storyLabEngine` adapting into `storyService`, 2,700 lines) and its duplicate theme list.
- Job store, SSE replay, durable-job tables, unsupported export/audio job kinds.
- Pluggable Postgres/in-memory stores for jobs, profiles, projects, rate limits.
- Trope database (1,332 lines), cliffhanger and trope-subversion services, content analysis and quality heuristics (2,000+ lines), export sanitizer (1,183), HTML tag scanner, giant logger. Good ideas from these become one or two prompt lines, not code.
- Proving Grounds, debug panel, recovery scripts, line-budget tests, 106 handoff docs.
- From VividVoice: the 16 literary-critic tabs, Gemini TTS, FAISS/LangChain, Firebase, 11-theme cycler.

## Taken from VividVoice

- **Parse-and-cast in one structured call:** ordered `{speaker, line, emotion}` segments, Narrator for prose, a short actor brief per character, and a voice chosen from your real ElevenLabs voices.
- **Emotion per line**, folded into that same call (VividVoice made one call per line), mapped to ElevenLabs voice settings.
- **Director's Room:** fix a speaker, line, emotion or voice before spending audio credits.
- **Read-along highlighting** from the timings ElevenLabs actually returns.
- **The Skeptical Wombat commentary** (`ai/flows/skeptical-wombat.ts`: "jaded but not cynical, dry, clever" commentary on the text) and the wombat colour theme (`src/app/themes/skeptical-wombat.css`, `globals.css` "Wombat's Workshop"). These become the app's world and its margin notes.
- **Interview a character** (Actor's Studio), done with the character brief plus the story so far, no FAISS. Marked optional in `FEATURES.md`.
