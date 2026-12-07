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


## Engine-based exams (every exam since 1.13.0)

All exams share one engine. Engine exams: `content/network-plus-n10-009` (save key `netplus-n10-009-v2`, backup prefix `NETPLUS2`, pass 720), `content/a-plus-core1-220-1201`, `content/a-plus-core2-220-1202` and `content/security-plus-sy0-801` (save key `secplus-sy0-801-v1`, backup prefix `SECPLUS`, pass 750).

**Network+ moved to the engine in 1.13.0.** Its content was extracted from the hand-built game: `01-meta.js` (ports, acronyms, commands as tools, OSI facts, 13 static sims), `02-lessons.js` (STUDY + DEEP + official checklist), `03-questions.js` (q0–q180 written concepts, then q181–q518 exam-style; append at the end), `04-cases.js`, `05-refs.js`, `06-config-labs.js`, `07-network-lab.js`, `08-flags.js` (`EXAM.subnet=true`), `09-firewall-sims.js` (generated sims with `build()`). The original game lives on in `legacy/netplus-classic/index.html` as the source of the Claude artifact edition (cloud save + AI tutor); `tests/netplus.test.js` still tests it. The old save key `netplus-gm-v1` is untouched.

**Adding an exam:** create `content/<exam-id>/` with `01-meta.js`, lessons, questions and `exam.json`; add an entry to `exams.js`, the page to `PRECACHE` in `sw.js`, and the folder name to the default list at the top of `tests/forge.test.js`. Map every question to the official objectives and write it yourself.

- `engine/forge.js` — the game: home, study guide, practice setup, Quick 10, objective drills, Boss Battle, Rapid Fire, mistakes pile (spaced repetition: back after 1 day, then 3, graduates after 3 correct), flashcards, PBQ sims, mock exam (flag/review, PBQs with partial credit, scaled 100–900 score), progress/readiness, achievements, Save & Backup (code prefix per exam; downloads via Claude, Capacitor Filesystem/Share, or a Blob link).
- `engine/forge.css` — the shared stylesheet.
- `content/<exam-id>/` — one global `EXAM` object: `01-meta.js` (id, `key`, `codePrefix`, pass score, length, domains + weights, objectives, ports, acronyms, facts, sims), lesson files (`Object.assign(EXAM.lessons, {...})`, each `{sum,k,s,sc,tr,chk}`), question files (`EXAM.qs.push(...)`), and `exam.json` (page title, badge, footer).
- `scripts/build-exam.py` concatenates content files in name order, then the engine, into `exams/<exam-id>/index.html`. `npm run build:exams` rebuilds all of them, and `scripts/build-www.sh` runs it automatically.

Rules: never change an exam's `key`; only add new state fields in `fresh()`; question keys are `q<index>`, so append questions at the end. `tests/forge.test.js` validates the content (objectives, lessons, a WHY for every wrong option, answer-length balance, sims) and plays every mode.

### Hands-on labs (engine/labs.js)

Put labs in a content file as `EXAM.labs=[...]`. Each lab is `{id, obj, also?, title, icon, device, brief, panels:[{name, fields}], tasks:[[text, st => bool]], hints, solution:[[fieldId, value]], wrap}`. Field types: `select` (opts are strings or `[value,label]`), `toggle` (`on`/`off` labels), `text`, `info` (static HTML) and `calc` (`fn(st)` returns HTML that updates as the user types). Tasks read the settings state `st`. `tests/forge.test.js` checks that each lab starts unsolved, that its own solution passes every task, and that the hub, study page, practice setup, missed-question tip and mock PBQ all work. Saved stars live in `S.labs[id]`. Append new labs at the end of the array.

### Command-line labs (engine/terminal.js)

A lab with `term:"win"` or `term:"linux"` (and `elev:true` to show the Run as administrator button) renders a terminal instead of settings panels. `init()` returns the scenario state (see `content/a-plus-core2-220-1202/10-terminal-labs.js` for the Windows and Linux base states: network config, DNS names, shares, processes, disks, files with owner/group/mode, packages, services). Tasks read that state and `st.flags`/`st.hist` (commands typed). `solution` is a list of commands, with `"@elevate"` for opening an elevated prompt. Add a command by extending `winExec` or `linExec`.

`engine/secterm.js` (loaded right after terminal.js) wraps `linExec` with security commands used by the Security+ terminal labs: pipelines (`grep -v/-c/-i`, `awk '{print $N}'`, `sort -rn`, `uniq -c`, `wc`, `head`, `tail`), `sha256sum`/`md5sum` (incl. `-c`; files may carry `sha256`), `openssl genrsa | req -new | x509 -noout -dates/-subject/-issuer/-text` (files may carry `cert:{cn,issuer,from,to,san}`), `nmap [-sV]` (reads `st.env.scan`), `ss`/`netstat` (reads `st.listen`), `kill`, `crontab -l/-r -u` (`st.cron`), `usermod -L`/`passwd -l` (`st.locked`) and `ufw status/enable/deny from` (`st.ufw`). It sets flags such as `F.pipes`, `F.hash`, `F.hashCheck`, `F.genkey`, `F.csr`, `F.x509`, `F.nmap`, `F.nmapSv`, `F.ss`, `F.ssRoot`, `F.cronList` and `F.cronRemoved` that lab tasks can check. Example labs: `content/security-plus-sy0-801/15-terminal-labs.js`.

Optional quality bars an exam can set (see `content/security-plus-sy0-801/28-quality.js`), all enforced by the tests: `EXAM.minExplWords` (minimum words per explanation), `EXAM.minMulti` (minimum Choose-two questions), `EXAM.minExhibits`, and `EXAM.requireChk` (every lesson needs `chk:[[title, description], ...]` with at least 5 items — the official objective checklist). Explanation overrides can live in separate files, e.g. `[[index, "text"], ...].forEach(([i,t]) => { EXAM.qs[i][5] = t });`.

### Network+ modules (engine/compat.js, configlab.js, netlab.js, subnet.js, music.js)

Loaded after `labs.js` (music after `fx.js`). Each one stays inert unless the exam's content turns it on, so any exam can use them.

- **compat.js:** `tEsc`, `rr(a,b)` (random int, inclusive), `confetti()`, `labsHub()` for code moved from the Network+ game. Note the engine's own `ri(n)` takes one argument.
- **configlab.js:** the IOS/WLC/cloud/DNS command simulator. Labs go in `EXAM.clabs=[{id,obj,title,tag,brief,init()→[devices],tasks:[[text,D=>bool]],hints,solution:[[devIdx,[cmds]]],wrap}]` (device builders `clSw`, `clRouter`, `clWlc`, `clCloud`, `clDns`). Add commands by pushing `[mode, "keywords N W IP REST", handler(dev,args,neg)]` onto `CL_IOS`. State `S.clab`. In the mock, one sim PBQ is swapped for a same-domain Config Lab (`mkClPbq`, `mockClRun`), graded on submit by `labPbqGrade`.
- **netlab.js:** troubleshooting tickets with a clickable topology (PC, SW1, R1, SRV1, ISP) and a simulated Windows terminal. Tickets go in `EXAM.nlabs=[{id,obj,title,tag,ticket,st:{flags},fault:[[text,ok,fb]×4],fix:[...]}]`; output comes from the flags in `nlRun`/`nlDevOut`. State `S.nlab`.
- **subnet.js:** with `EXAM.subnet=true`: typed-answer trainer (`startSubnet`, best streak `S.snBest`), VLSM planner (`vlsmStart`, `S.vlsmBest`), the IPv4 helpers (`ip2i`, `i2ip`, `maskOf`, `calc`, `explainBlock`), and generated multiple-choice subnet drills mixed into `genDrill`.
- **gamefx.js** (loaded after music.js): the Network+ arcade layer for every exam — `gfxHit` (pops, flashes, particle burst via `gfxBurst`, combo callouts `GCALLS`), Boss arena (`gfxBossInit/gfxArena/gfxBossHit`, enrage + `GTAUNTS`), `gfxResults` (stars, rank stamp, count-up), `gfxLevelUp`, trophy toasts. Wraps `showQ`, `grade`, `endRound`, `casePick`, `addXp`, `sfx`, `toast`, `award`; skips `R.nav`/`R.noFb` rounds. `GFX.log` records effect names for the tests. fx.js keeps only music, the panel and the background.
- **musicplus.js** (after music.js, before gamefx.js): the full music player and sound effects. New `S.audio` fields `fav`, `off`, `rot` (minutes between tracks), `announce`, `intense`. `muPool(mode)` builds the pool (modes auto, mix, all, chill, hype, rock, hiphop, fav, track; `SCENE_MIX` holds the Auto: Mix pools), `muChoose` uses a no-repeat queue per mode, `muTick` rotates by time and applies `muTempo()` (Fever 1.08×, boss at ≤35% HP 1.06×). `muPrev`, `muFav`, `muOff`; `fxPanel` is replaced. `sfx(k)` is a richer synth (own AudioContext `SFXC`): click, ok/correct (pitch rises with `R.streak`), bad/wrong, timeout (a grade with no picks), tick, flip, level, achieve, perfect, gameover.
- **extras.js** (after gamefx.js): `labExtras()` adds Config Lab and Network Lab entries (`pseudo:"cl"|"nl"`, Network Lab ids `nl:<index>`) to `labsFor`/`labsForDom`, so they show after misses, on results, in Coach and Practice (the study row filters them out because studyObj has its own sections). `genOsi` (needs `EXAM.osi`), `genIpClass` (`EXAM.ipclass` + `EXAM.subnet`), `genSubHard` (valid host / smallest subnet; ~3% of domain-1 questions in `examSet` when `EXAM.subnet`). `EXAM.portInfo` (`{port:{what,sec,tip}}`) enriches port drills and adds "Port reference (full)" to Reference. Also `xpFloat`, the packet background (`fxApplyBg` replaced), `chkAll`, and the extra achievements (checked in a `save` wrapper and on `endRound`).
- **music.js:** the 16 hand-written tracks from the Network+ game, each with `play(step, time, stepDuration)`; it replaces the engine's generated tracks for every exam (the `muStep` wrapper calls `play`).
- **Sims with `build()`:** an `EXAM.sims` entry may supply `build()` returning `{inst, rows:[{l,a}], choices}` instead of static `pairs`.
- **Labs hub:** `labToolList()` in labs.js adds Config Lab, Network Lab, Subnetting and VLSM cards to the Labs screen and home card when present.

### Troubleshooting cases (engine/cases.js)

`EXAM.cases=[{id, obj, also?, icon, title, story, steps:[{q, o:[[text, good, feedback], ...], m?, r?}], wrap}]` with exactly one good option per step. Optional `m` (CompTIA troubleshooting step 1–7, shown as a tag) and `r` (output shown after the right pick). Stars: 3 with no wrong picks, 2 with up to two, otherwise 1. Saved in `S.cases`.

### Plus features (engine/plus.js) and effects (engine/fx.js)

Loaded after `cases.js`. Both modules wrap engine functions (`const _x=fn; fn=function(){...}`) instead of editing `forge.js`.

- **New state fields** (added in `fresh()` and merged into old saves): `conf`, `cf` (confidence counts), `luck`, `rh` (readiness by day), `examDate`, `q` (today's quests), `freezes`, `fzAt`, `week`, `wgoal`, `unl` (unlocked themes), `ui.fs`, `dchal`, `coachN`, `tut`, `chests`, `audio`.
- **Round kinds** added in the `startRound` wrapper: `coach`, `daily` (seeded by exam id + date), `blitz`, `survival` (`lives`), `sprint`, `custom` (settings in `CG`; `end:true` uses the mock navigation with a deadline, `qt` sets `R.qlimit`).
- **Quests:** `QUESTS` holds `[event, goal, text, tier]`; one quest per tier is picked each day. Fire progress with `qev(event, n, isMax)`.
- **Reference sheets:** `EXAM.refs=[{id, t, html}]` in a content file (see `13-refs.js` / `14-refs.js`). Tools, ports, acronyms and facts get automatic sheets.
- **Themes:** `THEMES` sets CSS variables; unlock rules are `lvl`, `streak`, `labsN` or `chest`.
- **Music:** `TRACKS` come from `engine/music.js` (16 tracks with `play()`); the fx.js sequencer schedules them. Auto mode picks a track by scene (`home`, `study`, `round`, `rapid`, `boss`). Music never starts without a tap.
- Everything guards missing browser APIs (AudioContext, matchMedia, canvas), so the headless test can run it.
- **engine/ui.js** (loaded last) replaces `home()` with the Network+ layout and adds `missionHtml()`, `tutorHome()`, `setExamAsk()`, `confirmReset()`, quest XP (`QXP`, paid once per quest via `q.paid`) and quest-first `nextStep()`. Keep A+ and Network+ home screens visually in step when changing either.

