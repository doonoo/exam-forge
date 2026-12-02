# Developer guide: Network+ (N10-009) game

`exams/network-plus-n10-009/index.html` is one self-contained file (~1.2 MB): a `<style>` block, a small static shell (`header.hud`, `main#app`, `#modal`, `#toast`) and one big `<script>`. There are no libraries and no build step. Each screen is rendered by a function that sets `app.innerHTML`, and handlers are inline `onclick="fn()"` calls to global functions.

## Rules that keep old saves working

- Progress is saved under the localStorage key **`netplus-gm-v1`**. Never rename it or any existing field of the state object `S`. Add new fields with defaults in `fresh()`. Saves load with `Object.assign(fresh(), saved)`.
- Questions are keyed by position (`cq<index>` written, `hq<index>` exam-style). **Append new questions to the end** of their arrays. Inserting in the middle breaks saved stats, the mistakes pile and `WHY` alignment.

## Finding your way (search for these banner comments)

| Banner | What's there |
|---|---|
| `/* ===== DATA ===== */` | `DOMAINS` (5, with exam weights), `PORTS`, `ACR` (acronyms), `CONCEPTS`, `HARD`, `NEWQ`, objective maps, `WHY` |
| `STATE` | `KEY`, `fresh()`, `S`, `save()`, `record()` |
| `QUESTION ENGINE` | `mk()`, generators `G.*`, round engine `R`, `startRound`, `launch`, `showQ`, `answer`, `grade`, `endRound` |
| `PRACTICE MODE` / `RAPID FIRE` / `CUSTOM GAME` | setup screens and starters |
| `SIM LAB` | PBQ-style sims (`SIMS`) |
| `FLASHCARDS` | decks and Leitner spaced repetition |
| `STUDY GUIDE` | `STUDY`, `DEEP` lessons, `CHK` official-objective checklist |
| `SAVE SYSTEM` | local save, backup code `NETPLUS1:<base64>`, backup file download/restore. Optional Claude cloud sync only when `window.claude` exists |
| `INTERACTIVE TUTOR` | AI tutor when hosted on Claude; offline tutor (lessons + graded checks) everywhere else |
| `MUSIC, SOUND & ANIMATION` | all music synthesized live with Web Audio (no audio files) |
| `GAME FX`, `v23` | arcade effects, Network Lab, Coach, Progress, confidence tagging; implemented as wrappers, so keep new wrappers after these |
| last lines | service worker registration, then `hud();home();initCloud();` (the test strips that boot line) |

## Adding questions

**Exam-style questions:** append to the end of `HARD4`. Each entry is:

```js
["2.3",                        // official objective
 "Scenario stem ending in a question? Use BEST/FIRST/MOST wording.",
 null,                         // or an exhibit as a template literal (monospace box)
 "Correct answer",             // or ["Correct 1","Correct 2"] for "Choose two"
 ["Wrong 1","Wrong 2","Wrong 3"],
 "Explanation (~100+ words): why the answer is right, plus an exam tip.",
 ["Why wrong 1 fails","Why wrong 2 fails","Why wrong 3 fails"]]   // same order as the wrong options
```

Keep wrong options as long and specific as the right one. The test fails if the correct answer is the longest option too often.

**Other content:**
- `PORTS`: `{p:"443", n:"HTTPS", t:"TCP", x:"note"}` plus `PORT_INFO[p]`.
- `ACR`: `[acronym, expansion, domain]` plus `ACR_DESC[acronym]`.
- `SCEN` (troubleshooting cases): steps with exactly one correct option each.
- `NL_SCEN` (Network Lab tickets): flags drive the simulated command output. Add expected outputs in the test.
- `DEEP[obj]`: lesson sections `s`, scenarios `sc`, traps `tr`. Content is template literals, so don't use `${` inside.

## Offline/hosting notes

- The game must not load anything from the internet. Fonts come from `../../assets/fonts/`.
- No `alert/confirm/prompt`: use the in-page modals.
- Adding a file that the game needs? Add it to `PRECACHE` in `sw.js` and bump `VERSION`.

## Testing

```bash
npm test
```

The test validates all content (alignment, duplicates, answer-length balance, objective coverage), renders every screen and plays every mode headlessly. Run it a few times before publishing, because some sections are randomized. Fix failures in the game, not by weakening the test.
