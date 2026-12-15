---
title: Working App Queue - Plan
type: chore
date: 2026-12-15
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# Working App Queue - Plan

Created: 2026-12-15 08:51 EST

## Goal Capsule

- **Objective:** A reader can create a Story Lab chapter and continue it from the public app, on a `main` branch whose open pull requests are only the ones still intentionally held, and whose blocking debt is either fixed on `main` or written down as retired.
- **Means:** Classify each open pull request, land only the change that is still the right one on current `main`, and close the others after a written reason (KTD1, KTD2, KTD5).
- **Authority:** Product behavior is owned by the Requirements. Implementation mechanism is owned by the Key Technical Decisions. This plan does not override `AGENTS.md` publication rules: merged to `origin/main` is the only meaning of done, and a non-claim stays a non-claim until live proof exists.
- **Execution profile:** One slice per pull request. Docs that record a close land before the GitHub close. Dependency work stays off the Angular major. The public-app proof runs after the merges, on current `main`.
- **Stop conditions:** Stop before merging a pull request whose title or body still says not to merge. Stop before closing a pull request that still holds a story-generation or auth idea with no `NOT_TAKEN_FEATURE_LEDGER.md` entry. Stop before claiming signed-in cloud save or crash-safe jobs. Stop if a replacement lockfile cannot install with `npm ci`.
- **Finishes and ships:** The session that executes this plan opens the one lockfile replacement pull request, merges that pull request and #316 when they pass, closes #198, #322, #325, #327, and #367 after their written reasons, leaves #370 open with branch `claude/project-thread-w3dej5`, and leaves `main` matching `origin/main`.

---

## Product Contract

### Summary

This plan clears the open pull-request queue down to the held seam survey, lands the bearer-redaction fix and a lockfile-only advisory cleanup, writes a disposition for every open issue, and proves the public create-and-continue path still works.

### Problem Frame

`main` already runs the public Story Lab demo, and the checkout matches `origin/main` at `3af3e57`. Seven pull requests are still open. Several are mergeable and still the wrong change. Status docs from July and September contradict what later merged, including audio, job-write atomicity, and which pull requests are in review. Thirty-five issues are open, mixing shipped work, real defects, and old product ideas. A reader cannot tell which of those still block the app.

### Key Decisions

- **Right change, not merely mergeable.** A green or mergeable pull request is not enough. Governs R1.
- **Held work stays.** A pull request that says not to merge stays open with its branch. Governs R2.
- **Working is the public story path.** Create and continue on the public app is the working claim. Cloud accounts and crash-safe jobs stay unproven. Governs R8, R9.

### Requirements

**Queue**

- R1. Every open pull request is merged only when it is still the right change on current `main`, or it is closed with a written reason that names the successor or the not-taken entry.
- R2. Pull request #370 stays open, and branch `claude/project-thread-w3dej5` stays.
- R3. After a superseded same-repo pull request is closed, its head branch is deleted.

**Debt**

- R4. Log redaction still hides a bearer token and leaves an ordinary word that merely contains those letters unchanged.
- R5. High and critical advisories that `npm audit` can clear inside the version ranges the manifests already declare are cleared, and the Angular major stays out of that change.
- R6. The status pages a maintainer would read as current do not claim that audio work is entirely deferred, that pull request #357 is still in review, or that issue #341 is still in review. Full-chapter narration and the Story Lab `'audio'` job kind stay deferred.
- R7. Each open issue has a written disposition of fixed here, already shipped, obsolete, or parked.

**Working app**

- R8. The existing root test suite, the Angular test suite, both production builds, and the local Story Lab browser smoke pass on the resulting `main`. After that `main` is what `https://fairytaleswith-spice.vercel.app` serves, the live browser smoke against that URL passes. If the live smoke cannot be run, the done claim says the local path passed and the public reader path was not observed.
- R9. Docs and the app keep signed-in cloud save and job progress labeled unproven until a live tenant and a process-loss check exist.

### Scope Boundaries

- The seam-rebuild survey in #370 is held, not merged and not deleted.
- Full-chapter narration, the Story Lab `'audio'` job kind, durable jobs, and a live Clerk tenant proof are outside this plan.
- Historical product issues are parked with a comment. They are not built here.
- DigitalOcean is not a deployment target.

#### Deferred to Follow-Up Work

- Requiring operators to generate API keys with `openssl rand -hex 24`, which pull request #316 records as an owner posture change.
- Issue #330, the case where `API_KEYS` and Clerk together make generation unreachable from the browser.
- Issues #331 and #332, the sign-in races on generation requests.
- Idempotency-key retries for Postgres job creation, issue #135.
- A root coverage report and the risk-to-test matrix.
- Angular 22.

### Acceptance Examples

- AE1. Covers R1, R2.
  - **Given:** the seven open pull requests on 2026-12-15.
  - **When:** this plan has shipped.
  - **Then:** #316 has merged, the in-range advisory replacement has merged, #198, #322, #325, #327, and #367 are closed, and #370 is still open. If the replacement cannot `npm ci`, #322 and #327 stay open and this example is not met.
- AE2. Covers R4.
  - **Given:** a log line `Authorization: Bearer sk-live-secret` and a sentence containing `torchbearer`.
  - **When:** redaction runs.
  - **Then:** the token is replaced and `torchbearer` is unchanged.
- AE3. Covers R8, R9.
  - **Given:** current `main` after the merges.
  - **When:** the verification contract runs.
  - **Then:** build, tests, and the local browser smoke pass. The live smoke against `https://fairytaleswith-spice.vercel.app` passes once that URL serves this `main`. No doc added here calls jobs durable or cloud save live.

### Sources

- Open pull requests #370, #367, #327, #325, #322, #316, and #198, read 2026-12-15.
- `AGENTS.md` publication and audio scope.
- `LESSONS_LEARNED.md` on split-first Dependabot closes and non-durable wording.
- `NOT_TAKEN_FEATURE_LEDGER.md` on writing an entry before a close.
- `shared/sensitiveTextRedaction.ts` still scans for a standalone `bearer` marker.
- `npm audit --omit=dev` on 2026-12-15: root 3 high; `story-generator` 3 critical, 14 high, 19 moderate, 1 low.
- Pull request #315 is merged. Pull request #357 is merged. Pull request #341 is closed and unmerged.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Write the ledger before the close.** A superseded pull request is closed only after `PR70_RECOVERY_LEDGER.md` names the disposition and, when an idea remains, `NOT_TAKEN_FEATURE_LEDGER.md` has the entry. GitHub mergeability is not the relevance test. This is the challenge to "merge every open pull request": #327 is mergeable and mixes an Angular 20 to 22 bump with unrelated package bumps, which this repo already refuses.
- KTD2. **Replace the advisory branches from current `main`.** Do not merge #327. Do not hand-edit #322's conflicting lockfiles. Open one new lockfile-only pull request from current `origin/main` that stays inside the ranges `package.json` and `story-generator/package.json` already declare. Close #322 and #327 only after that replacement has merged. Do not add `.github/dependabot.yml` in this pull request. `main` has never had that file, and adding it would turn version updates on. Leave Angular major updates out of the lockfile change. If Dependabot opens the same mixed group again after the close, that new pull request gets the same split-first treatment and is not merged as-is.
- KTD3. **Merge the redaction fix without the posture change.** #316 is clean against `main`, #315 has merged, and the token-swallow bug is still in `shared/sensitiveTextRedaction.ts`. Re-check the branch on current `main`, run the redaction tests, and merge. Leave the "require generated keys" note in `SECURITY_IMPLEMENTATION_GUIDE.md` as a recorded non-change. That is the challenge to treating the two owner notes as a merge blocker: the pull request says the array-scanner question was withdrawn, and the length-rule posture was recorded rather than taken.
- KTD4. **Correct only the claims that contradict `main`.** Update the shipping report's audio deferral, the completion plan's "#357 in review" line, the same sentence in `STORY_LAB_LIVING_BOOK_AND_DURABLE_JOBS_EXEC_PLAN.md`, the ledger row that still lists #341 as in review, and a short current-truth note on the concept checklist. Leave the Neon lost-response ambiguity and #135 open. Do not rewrite the other Story Lab plans.
- KTD5. **Delete branches only after the written close, and never the hold.** `delete_branch_on_merge` is false, so branch deletion is its own step. Delete same-repo heads for #198, #322, #325, #327, #367, and, after merge, #316. Do not delete `claude/project-thread-w3dej5`. This is the challenge to "delete the rest" with no exception: #370's title says not to merge yet, and the branch is the only copy of that survey.

### Assumptions

These bets were not confirmed in conversation. They are how this plan fills the gaps.

- "Relevant" means still the right change on current `main`, with checks that can pass, and not a duplicate of work already merged.
- "Deleted" means the pull request is closed and its same-repo head branch is removed. Merged history stays.
- "Dealt with" for an issue that does not block the public story path means a written disposition, not an implementation.
- "Working" means R8 and R9. A live Grok smoke is extra evidence when `XAI_API_KEY` is present. It is not required to call the local path working.
- The required remote check is Recovery CI when that job reports. Depot CI counts only when a Depot check is reported on the pull request. A missing Depot result is not a pass and is not a blocker.

### High-Level Technical Design

```mermaid
flowchart TB
  Q[Open pull request] --> H{Title or body says do not merge}
  H -->|yes| Hold[Leave open and keep the branch]
  H -->|no| Right{Still the right change on main}
  Right -->|redaction fix| Merge316[Revalidate and merge]
  Right -->|advisories inside current ranges| Replace[New lockfile pull request from main]
  Right -->|no, superseded or mixed| Write[Ledger and not-taken entry]
  Replace --> Land[Merge replacement]
  Land --> Write
  Write --> Close[Close pull request]
  Close --> Del[Delete same-repo head branch]
```

### Sequencing

U1 lands the written reasons. U2 is already on `main` as #373. U3 can proceed after U1's entries for the pull requests it supersedes. U4 runs only after U3 has merged. U5 edits `PR70_RECOVERY_CHANGELOG.md` only after U2's changelog entry is on `main`. U6 runs after the closes. U7 is last.

### Risks

- Closing #327 before the replacement merges lets Dependabot open the same two-directory group again. KTD2 orders the replacement first. This plan does not add a Dependabot config to stop that.
- A shallow clone hid a real lockfile conflict on #322 before. Confirm `git rev-parse --is-shallow-repository` is `false` before any merge-base check.
- `PR70_RECOVERY_CHANGELOG.md` and both lockfiles are shared. One writer at a time. Do not union-merge a lockfile.
- `npm run recovery:preflight -- <slice>` only accepts six old slice names. This work uses `scripts/recovery/preflight.sh` and the Depot command split, not a new slice name.
- Merging #316 does not decide the key-generation posture. Shipping that posture here would change operator setup beyond the bug.

---

## Implementation Units

### U1. Record dispositions before any close

- **Goal:** Every pull request this plan will close has a ledger row, and every leftover idea has a not-taken entry, before GitHub changes.
- **Requirements:** R1, R6
- **Dependencies:** none
- **Files:** `PR70_RECOVERY_LEDGER.md`, `NOT_TAKEN_FEATURE_LEDGER.md`, `PR70_RECOVERY_CHANGELOG.md`
- **Approach:** Add ledger rows for #198, #322, #325, #327, #367, and #370. Correct the #341 row from in review to closed unmerged on 2026-10-14. Add a not-taken entry for #325's hosted Account Portal approach, because #326 already shipped the `@clerk/clerk-js` path. Add a not-taken entry for #198's two-plan freeze, because later plans on `main` already cover that sequence. #367 is a September triage note whose only file is the ledger. Fold any fact that is still true into the new ledger section, and do not merge that branch. #370's row says held.
- **Patterns to follow:** The ledger template at the top of `PR70_RECOVERY_LEDGER.md` and the not-taken template in `NOT_TAKEN_FEATURE_LEDGER.md`.
- **Test scenarios:**
  - Happy path: after the edit, each of #198, #322, #325, #327, and #367 has a ledger disposition of close-after-successor or close-as-superseded, and #370 says held.
  - Edge case: the #341 index row and its body section agree, so a reader cannot still find "in review" for that pull request.
  - Error path: a close comment is not posted in this unit. The GitHub pull requests stay open.
- **Verification:** The ledger and not-taken files name the successor or the reason for each pull request U4 will close. `git diff --check` is clean.

### U2. Land the bearer redaction fix

- **Goal:** Bearer tokens in logs are redacted, and words that only contain those letters are not.
- **Requirements:** R4
- **Dependencies:** none. This unit landed as #373, merge commit `82e2d2b`.
- **Files:** `shared/sensitiveTextRedaction.ts`, `tests/log-redaction.test.ts`, `SECURITY_IMPLEMENTATION_GUIDE.md`, `PR70_RECOVERY_CHANGELOG.md`, `PR70_RECOVERY_LEDGER.md`
- **Approach:** #373 took the scanner and tests from #316 and left that branch unmerged because its changelog replayed September history. Do not merge #316 as well. After #373 is on `main`, set the #316 ledger row to closed-as-replaced and close #316. The generated-key posture stays a recorded non-change. `main` already had a word-boundary guard. #373 is the reviewed scanner, including the case where an ordinary word follows a standalone `bearer`.
- **Patterns to follow:** The cases in `tests/log-redaction.test.ts`.
- **Test scenarios:**
  - Happy path: `Authorization: Bearer sk-live-secret` redacts the token and leaves the label.
  - Edge case: `torchbearer` and `forbearer` stay intact, including their following word.
  - Edge case: `the bearer announced victory` keeps `announced` when no authorization field name introduces it.
  - Error path: a line with `bearer` and no following token is unchanged apart from case-preserving the marker.
  - Integration: `npm run test:story-lab-privacy-contracts` still passes.
- **Verification:** #373 is on `origin/main`. The #316 ledger row no longer says in review. Issue #314 can be closed from #373.

### U3. Replace advisory lockfiles

- **Goal:** Clear advisories that fit the versions already declared, without taking the Angular major from #327.
- **Requirements:** R5
- **Dependencies:** U1
- **Files:** `package-lock.json`, `story-generator/package-lock.json`, `PR70_RECOVERY_CHANGELOG.md`, `PR70_RECOVERY_LEDGER.md`
- **Approach:** Branch from current `origin/main`. Regenerate lockfiles so `npm ci` succeeds in both package roots and the high and critical advisories that are fixable inside the existing ranges are cleared. If a fix requires a manifest range change, stop that package and record it. Do not bump `@angular/*` to 22. Do not add `.github/dependabot.yml`. One replacement pull request only. If `npm ci` fails, repair that same pull request. Do not open a second replacement until the failed one is closed and its branch is deleted. A nonzero `npm audit --omit=dev` exit is acceptable when every remaining advisory is named in the changelog. After the replacement merges, close #322 and #327 with a comment that names it.
- **Execution note:** This is packaging. Prove it with `npm ci` and `npm audit --omit=dev` in both roots, then the root test suite. Do not hand-edit a lockfile.
- **Patterns to follow:** The split-first note in `LESSONS_LEARNED.md` and the lockfile-only intent described on #322.
- **Test scenarios:**
  - Happy path: both `npm ci` runs succeed on the new lockfiles, and high plus critical audit counts drop for advisories that were in range.
  - Edge case: `package.json` and `story-generator/package.json` dependency ranges do not move to Angular 22. A lockfile-only fix that cannot clear one advisory leaves that advisory listed in the changelog as remaining.
  - Error path: if `npm ci` fails, that replacement stays the only open replacement and #327 stays open. A second replacement is not opened.
  - Integration: root `npm test` and `story-generator` production build still pass on the new lockfiles.
- **Verification:** The replacement is on `origin/main`. #322 and #327 are closed with the replacement number in the comment. Angular on `story-generator/package.json` is still the 20.x line.

### U4. Close superseded pull requests and delete their branches

- **Goal:** The open queue is the held survey plus any replacement that has not merged yet. Superseded heads are gone.
- **Requirements:** R1, R2, R3
- **Dependencies:** U1. Closing #322 and #327 also waits on U3. Deleting the #316 branch also waits on U2.
- **Files:** `PR70_RECOVERY_LEDGER.md`, `PR70_RECOVERY_CHANGELOG.md`
- **Approach:** Immediately before each close, compare that pull request's head SHA and file list with the ones recorded on 2026-12-15. If either changed, stop and update the ledger before closing. Close #198, #325, and #367 with a comment that points at the ledger entry. Close #316 after #373, without merging its branch. Close #322 and #327 only if U3 has merged. Delete the same-repo branches named in KTD5. Do not close #370 and do not delete its branch. List open pull requests again after the last close.
- **Patterns to follow:** `AGENTS.md` rule that a pull request is closed only after accepted and not-taken material is recorded.
- **Test scenarios:**
  - Happy path: `gh pr list --state open` shows #370 and no longer shows #198, #322, #325, #327, or #367.
  - Edge case: #370's branch still exists on the remote after the deletes.
  - Error path: a close is skipped when its not-taken or ledger entry is missing, and the unit stops on that pull request.
- **Verification:** Open pull requests match AE1. Remote branches for the closed pull requests are gone. `main` is clean and matches `origin/main`.

### U5. Correct the status claims that contradict main

- **Goal:** A maintainer reading the active status pages does not learn a false deferral or a false in-review state.
- **Requirements:** R6, R9
- **Dependencies:** U2, so the changelog edit does not race #373.
- **Files:** `STORY_LAB_SHIPPING_READINESS_REPORT.md`, `STORY_LAB_COMPLETION_HARDENING_EXEC_PLAN.md`, `STORY_LAB_LIVING_BOOK_AND_DURABLE_JOBS_EXEC_PLAN.md`, `STORY_LAB_CONCEPT_CHECKLIST.md`, `PR70_RECOVERY_LEDGER.md`, `PR70_RECOVERY_CHANGELOG.md`, `AGENTS.md`
- **Approach:** In the shipping report, replace the audio-deferred promise with the opening-excerpt preview and the still-deferred full chapter. In the completion plan and in `STORY_LAB_LIVING_BOOK_AND_DURABLE_JOBS_EXEC_PLAN.md`, mark the #357 atomic job write as merged, replace the sentence that still says `createJob()` uses two unwrapped queries, and leave the Neon lost-response ambiguity and #135 open. On the concept checklist, add a dated note that the July percentages are a historical snapshot and point at this plan for the queue. Do not recalculate a new maturity percentage without a new audit. The #341 ledger correction may already be done in U1. Add one pointer in `AGENTS.md` to this plan and update that file's timestamp. Historical not-taken entries that say audio was deferred stay as history.
- **Patterns to follow:** Forward corrections in `PR70_RECOVERY_CHANGELOG.md`, which add a new entry instead of rewriting an old one.
- **Test scenarios:**
  - Happy path: a search of the three status files no longer tells a new reader that audio work is entirely deferred or that #357 is unmerged.
  - Edge case: the concept checklist keeps the July table and labels it historical, so the old percentages are not presented as today's measurement.
  - Error path: durable-job and live-auth sentences stay non-claims. This unit does not check those boxes complete.
- **Verification:** R6 is true on `origin/main`. `git diff --check` is clean.

### U6. Write a disposition on every open issue

- **Goal:** Each open issue is fixed here, closed as shipped or obsolete, or parked with a comment.
- **Requirements:** R7
- **Dependencies:** U2, U4, U5
- **Files:** `PR70_RECOVERY_CHANGELOG.md`
- **Approach:** Confirm a shipped claim against `main` before closing. Starting dispositions:
  - Close #314 when U2 has merged. Close #125 with a comment that #357 merged the atomic job-and-event write and that #135 keeps idempotency. Close #132 as obsolete because #120 and #121 are no longer the queue.
  - Park with a comment, and leave open: #3, #6, #7, #8, #20, #21, #23, #27, #38, #46, #52, #126, #127, #128, #129, #130, #131, #135, #138, #153, #157, #162, #163, #165, #168, #169, #170, #296, #321, #330, #331, #332. The comment names the class. #20 and #46 say the excerpt preview shipped and full-chapter narration did not. #330, #331, and #332 say they are real and out of this plan.
  - If #6's error logger is already on `main`, close it as shipped instead of parking it.
- **Patterns to follow:** Issue comments that name a merged pull request or a plan non-claim, rather than a bare "won't do".
- **Test scenarios:**
  - Happy path: `gh issue list --state open --limit 100` no longer includes #314, #125, or #132, and every remaining issue has a new comment from this work.
  - Edge case: #20 stays open because full-chapter narration is not shipped.
  - Error path: an issue is not closed as shipped when the confirming file or pull request cannot be cited.
- **Verification:** R7 is true. The changelog lists the closes and the parked set.

### U7. Prove the public app

- **Goal:** The resulting `main` builds, tests, and completes the local create-and-continue smoke.
- **Requirements:** R8, R9
- **Dependencies:** U2, U3, U4, U5
- **Files:** `scripts/recovery/story-lab-browser-smoke.mjs`, only if the smoke cannot launch the Chrome binary already on the machine
- **Approach:** Run the verification contract on current `main`. The local smoke proves the UI path. It must launch Chromium from the binary already on the machine when `/opt/pw-browsers/chromium` is absent, instead of treating that missing path as an app failure. After the merged `main` is what `https://fairytaleswith-spice.vercel.app` serves, run the same smoke with `STORY_LAB_SMOKE_URL` set to that URL and `STORY_LAB_SMOKE_LIVE=1`. A provider outage on that live run is recorded as not observed, not as a passing public proof. Do not describe jobs as durable or cloud save as live in the proof notes.
- **Execution note:** Prefer the Depot split, which runs each suite once, over a full `scripts/recovery/preflight.sh` that would run the suites again.
- **Test scenarios:**
  - Happy path: root tests, Angular tests, both builds, and `npm run smoke:story-lab-ui` pass.
  - Edge case: the smoke asserts chapter state through the existing test ids, not a particular generated sentence.
  - Error path: a failing test blocks the done claim. The unit fixes only a failure this work introduced, and records a pre-existing failure as a blocker instead of skipping it silently.
- **Verification:** R8 holds on the merge commit. The changelog records the commands and the results.

---

## Verification Contract

| Check | Command | Applies |
|---|---|---|
| Whitespace | `git diff --check` | U1, U5 |
| Redaction and privacy | `npm run test:story-lab-privacy-contracts` | U2 |
| Install | `npm ci` at the repo root and in `story-generator` | U3, U7 |
| Advisory count | `npm audit --omit=dev` in both package roots. A nonzero exit is acceptable only when every remaining advisory is named in the changelog. | U3 |
| Root tests | `npm test` | U3, U7 |
| Angular tests | `npm test` in `story-generator` with watch off and `ChromeHeadlessNoSandbox` | U7 |
| App build | `npm run build` and `npm run build:verify` | U7 |
| Production Angular build | `npm run build:prod` in `story-generator` | U7 |
| Local story smoke | `npm run smoke:story-lab-ui` | U7 |
| Public story smoke | `STORY_LAB_SMOKE_URL=https://fairytaleswith-spice.vercel.app STORY_LAB_SMOKE_LIVE=1 npm run smoke:story-lab-ui` after that URL serves the merged `main` | U7 |
| Non-test preflight | `scripts/recovery/preflight.sh --skip-status --skip-tests --skip-build` | U7 |
| Publish gate | `npm run recovery:finish` | after U4 and U7 |
| Queue | `gh pr list --state open` and `gh issue list --state open --limit 100` | U4, U6 |

The required remote check is the Recovery CI job `Validate Vercel recovery build` when that job reports. If it fails in a few seconds with no steps, record the billing lock and use this local contract. Do not block on a Depot check unless one is reported on the pull request.

---

## Definition of Done

- AE1, AE2, and AE3 hold on `origin/main`.
- U1 through U7 are true, including the branch deletions in KTD5 and the hold on #370.
- R9 is still a non-claim in the docs this plan touched.
- No experimental lockfile, auth portal, or seam-rebuild code from the closed branches remains in the worktree.
- `main` is clean, matches `origin/main`, and `npm run recovery:finish` does not report a dirty tree or unpushed commits.
- Abandoned attempts from this work are not left as extra files or half-applied lockfile edits.
