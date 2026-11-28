# Features: Fairytales with Spice rebuild

Seam-v2 step 1. Every line has an ID; at planning, each one must map to at least one promise
(the trace table), or it shows up on the freeze page as uncovered.
**Waiting for approval 1** together with `INVENTORY.md`.

## Stack

- **Angular, kept**, moved up to the current version (22). Reason: current Angular's built-in
  test runner is Vitest, which seam-v2 requires, so staying on Angular costs nothing.
  Standalone components and signals, as now. **No SSR**: a plain single-page app (the old SSR
  server only ran in Docker; Vercel served the SPA anyway).
- TypeScript strict, **Zod** contracts in `seam-app/contracts/`, **Vitest** (+ Angular Testing
  Library for screens).
- Vercel serverless functions in `seam-app/api/` hold the xAI and ElevenLabs keys. No database.
- Built in `seam-app/` on this branch, beside the old app, which stays untouched and runnable.

## F1. Order a story (the blueprint)

- F1.1 Pick a creature (10), up to 3 theme seeds (12), spice level 1–5, tone, chapter length
  (600/900/1200/1500 words).
- F1.2 Optional: a one-line premise, the two leads' names, world details.
- F1.3 Heat contract: confirm adults only (required to start), tension mode, intimacy boundary,
  a no-go list that every prompt must respect.
- F1.4 Choose 1, 2 or 3 chapters for the first batch.
- F1.5 The form refuses to send until required fields are valid, and says which one is missing.

## F2. Write and read

- F2.1 Generate the first chapters from the blueprint with Grok (`grok-4.3`).
- F2.2 Reader: chapter list, current chapter in readable prose, story title.
- F2.3 Continue: next 1–3 chapters, with a picked direction, a typed direction, or "surprise me".
- F2.4 Steering dials folded into the continue request: villain pressure, pacing, how it should end.
- F2.5 Continuity memory: after each batch, the app records characters, relationships, open plot
  threads and objects, and sends them with the next request so the story doesn't forget.
- F2.6 The reader can pin, edit or delete a memory card, and the change is used next time.
- F2.7 Honest failures: no key, timeout and rate limit each show their own plain message
  (wording in `INVENTORY.md`); nothing fake is ever shown as a story.

## F3. Cast and narrate (the VividVoice merge)

- F3.1 "Cast this chapter": one Grok call splits the chapter into ordered lines (Narrator for
  prose), each with a speaker and an emotion, plus a short actor brief per character.
- F3.2 Voices are chosen from the account's real ElevenLabs voices; a character keeps the same
  voice for the whole story (saved with the story).
- F3.3 Director's Room: before any audio is made, the reader can change a line's speaker, text,
  emotion or voice.
- F3.4 Narrate the **whole** chapter, line by line (the old app read the first ~400 words).
- F3.5 Player: play/pause, skip line back/forward, speed 0.75–1.5x.
- F3.6 Read-along: the line being spoken is highlighted and kept in view.
- F3.7 A failed line shows a retry button; the rest still play.
- F3.8 No ElevenLabs key: casting still works, the narrate button says narration is off.

## F4. Extras

- F4.1 Illustrate a chapter on request (xAI images), shown above the chapter, saved with it.
- F4.2 Export the story as plain text, HTML, EPUB or PDF, built in the browser.
- F4.3 Copy a chapter to the clipboard.
- F4.4 *(Optional, your call)* Interview a character: ask a cast member a question and they
  answer in character, using their brief and the story so far.
- F4.5 The Wombat's margin notes: on request, the Skeptical Wombat reads a chapter and leaves
  2–4 dry, funny notes in the margin (one fast Grok call). A skepticism dial (mild / dry /
  merciless) sets how hard it goes. Its notes can be sent as a direction for the next chapter.

## F5. Library

- F5.1 Stories save automatically on this device: blueprint, chapters, memory, cast, voice map,
  illustrations.
- F5.2 Library screen: open, rename, delete a story.
- F5.3 Reload in the middle of a story resumes where you were.

## F6. Site basics

- F6.1 `GET /api/health` says which services are configured, never key values.
- F6.2 Per-IP rate limit on every paid endpoint.
- F6.3 Security headers and a CSP that still allows the app's own calls.
- F6.4 Works at phone and laptop width with no sideways scroll.
- F6.5 The **Skeptical Wombat** world (see below) runs every screen, not the template
  hero-and-cards look.

## Choices I made (change any of them before you approve)

1. **No accounts or cloud library.** It never worked in any deployment. Stories live on the device.
2. **Export: TXT, HTML, EPUB, PDF.** The old app writes real, paginated PDFs (and real DOCX);
   the PDF writer gets ported. **DOCX is dropped** as a scope cut: it's the least-used format
   and the biggest of the writers. Say if you want it kept.
3. **Narration is per line**, so a whole chapter fits under Vercel's response limit and
   highlighting uses real timings. More calls, same total characters (same ElevenLabs cost).
4. **Branch name** is this thread's `claude/project-thread-w3dej5`, not seam-v2's default
   `seam/rebuild` (my tools may only push here). The app still lives in `seam-app/`.
5. **World: the Skeptical Wombat** (your umbrella brand, your pick). The app is the Wombat's
   burrow, a dubious little publishing house for spicy fairytales, run by a jaded but not cruel
   wombat editor in the deadpan voice of Wombat Border Control. You file a commission (the
   blueprint), the Wombat raises an eyebrow and stamps it, the chapters arrive as manuscripts
   with its margin notes, and the cast reads them aloud in the recording booth. Colours from
   VividVoice's wombat theme: wombat brown, nose orange, jacket teal, on warm burrow dark.
   Every error message is the Wombat talking ("The ink's run dry. Someone forgot to pay Grok.").
6. **Name:** keeping "Fairytales with Spice". Say if you want ideas.
