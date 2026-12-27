# Developer guide

Exam Forge is one engine and four sets of content. The build puts them together into pages that need nothing else: no server, no libraries, no requests to the internet.

| Folder | What it holds |
|---|---|
| `engine/` | The game: every screen, mode, sound and style. No exam facts. |
| `content/<exam>/` | One exam as data: a global `EXAM` object spread over a few files, and `exam.json` (page title, footer, extra modules). |
| `exams/<exam>/index.html` | Built pages. **Never edit them**, the next build overwrites them. |
| `tests/` | What must hold for every page. |
| `scripts/` | The build, the web folder for the Android app, icons. |

```bash
python3 scripts/build-exam.py                               # all four exams
python3 scripts/build-exam.py content/network-plus-n10-009  # one of them
python3 scripts/build-exam.py --claude dist/index.html      # the Network+ version for claude.ai
npm test                                                    # build, then every check
```

## Two editions

The website and the Android app keep progress on the device. The **Claude edition** (Net+ Game Master, a claude.ai artifact) is the same Network+ game with `engine/claude.js` and `engine/claude.css` added. It saves to the player's Claude account, reads the answers they type in the Tutor, and answers questions about what is on the screen.

`exam.json` says what that edition changes, under `"claude"`: title, search text, save key, how fast levels come, and the module it adds. In the engine, everything that differs goes through the `EDITION` object in `core.js`. Add to that object rather than asking anywhere else which edition is running.

On claude.ai a page can't print, open dialogs, read the clipboard or load anything from elsewhere. After an update the open page is reloaded, so `claude.js` hands over the open screen, round or lesson (`hotState()`, `hotStart()`).

## Rules that keep saves working

- **Never change a save key.** `netplus-n10-009-v2`, `aplus1-220-1201-v1`, `aplus2-220-1202-v1`, `secplus-sy0-801-v1`, and `netplus-gm-v1` for the Claude edition. Beside the save: `<key>:mock` (paused mock exam), `<key>:before-restore` (the save that was replaced) and `<key>:ticket` (open ticket). `exam-forge:look` holds the theme and text size for the first page, where you pick an exam.
- **Never rename or reuse a field of `S`.** Add new ones to `DEFAULTS` (`core.js`, or the module that owns them). Old saves are merged into the defaults and checked by `checkedProgress()` in `progress.js`. A field that isn't a plain number or switch needs its own check there.
- **Only append questions.** A question's key is its position (`q<index>`), and saved statistics point at it. The same goes for `EXAM.facts` (flashcards `f<index>`). Ids of labs, cases, sims, tickets and trophies are saved too.
- **A paused exam can be from an older version.** Each kind of task packs its state and unpacks it again (`TASK.<kind>.pack` and `unpack`). `unpack` fills in what is new since then. When a lab's machine changes so much that an old one can't be finished, raise `v` in `pack` and let `unpack` start such a lab over.
- `save(true)` is for housekeeping, such as rolling today's quests. It doesn't count as progress, so it can't make an empty save look newer than a real one.
- **Version 42 and older** of the Claude edition had another shape. `oldsave.js` reads and writes it: `OLD.read()` and `OLD.write()`. Old question keys `cq<n>` are `q<n>`, and `hq<n>` are `q<181+n>`. The Claude edition still writes the old fields, with the complete save beside them under `forge`.

## The engine

The files are joined in the order of `ENGINE` in `scripts/build-exam.py`. A module may use what an earlier one defined while the page loads. `*` stands for the modules an exam asks for in `exam.json`, `+` for those of the Claude edition.

| Module | What it does |
|---|---|
| `core` | Helpers, events, saved state, XP and trophies, the question bank, drills, the review pile, the numbers screens show |
| `kit` | Icons, header and tabs, `view()` and `focusView()`, sheets, messages, link lights and the patch panel, themes |
| `round` | Every mode that asks one question at a time: answer, how sure you are, reasons, results |
| `pbq` | Task boards (`EXAM.sims`) and Sim Lab, and how boards, labs and tickets behave inside an exam |
| `exam` | Mock exam, timed task set, and Custom Games graded at the end: moving around, flags, pausing, the report |
| `audio`, `music`, `fx` | Player and sound effects, the 16 tracks, what a right or wrong answer looks like |
| `shell`, `terminal`, `linux`, `windows` | What every hands-on lab shares: the frame, the console, the text editor. Then the doors to the two command lines, and the command lines themselves |
| `labs`, `configlab`, `realgear` | Settings labs, network device console, real-gear mode and Break/Fix |
| `ticketlab`, `labhub`, `bench` | Ticket lab, the Labs page, and the worlds written as data that the tickets of A+ and Security+ run in |
| `netsim`, `ios`, `netbox` | Network+ only: the simulated network, the console of its switches and routers (Config Labs use it too), and its Windows PCs and Linux servers |
| `subnet`, `sprint`, `walk`, `calc` | Subnetting trainer and VLSM planner, the 90-second game, the walkthrough, the calculators |
| `arcade`, `boss`, `practice`, `cases`, `coach` | Rapid Fire, boss fights, Practice with Review, Daily and Custom, troubleshooting cases, Coach |
| `learn`, `cards`, `refs` | Study guide, lessons, search and Tutor; flashcards; reference sheets, Objectives Map and Cram Sheet |
| `home`, `progress` | Home with quests; Progress, trophies, settings, saving and backups. `progress` is last because it reads the save |

**Events** connect modules: `on("answer",…)`, `emit("lab",{id})`. The list is at the top of `core.js`. Listen to an event instead of wrapping another module's function.

**A new mode** needs four things:

1. A starter: `KIND.mymode=()=>launch({kind:"mymode",name:"My mode"},questions)`. The fields a round can have are described at the top of `round.js`. Draw questions with `genQ`, `examSet` or `distinct`, which avoid repeats. `tags(q)` says what a question asks about.
2. A way in: a `rowBtn()` on the page it belongs to and, for a page of its own, a name in `SCREENS` (`kit.js`) so that Back and reload find it.
3. Results that lead somewhere: `on("round:end",…)` can add `r.lines`.
4. A check in `tests/engine.page.js` that plays it.

**Screens** are functions that call `view(html,{tab,nav,scene})`, or `focusView()` for something you work in without tabs. Use the parts in `kit.js` (`pageHead`, `rowBtn`, `seg`, `chipSet`, `swToggle`, `meter`, `dial`, `leds`, `sheet`) before writing new markup. Text that didn't come from our own content goes through `esc()`.

### Look

`engine/forge.css` defines the colors as variables. `html.light` is Daylight, and the other themes only set variables. The picture behind the design is a patch panel: one port per objective, with a link light that is green, amber or red.

- Sentence case, plain verbs, no labels in capitals, no emoji as status marks, no arrows on buttons.
- The mono font is for commands, addresses and output only.
- Color never carries a meaning alone. A light always has a word, a number or a label beside it.
- Check new screens at 320, 390 and 1280 px, with extra large text (Settings) and in Daylight, with a save that has long names and big numbers. Nothing may scroll sideways except tables.
- The text size setting zooms the page, and a media query doesn't notice that: on a 390 px phone with the largest text, a screen has 312 px. Make narrow layouts depend on their own width, with container queries, `minmax()` or wrapping, and keep `@media` for the choice between phone and computer.
- What the player just did must stay in view. After an answer in a boss fight the arena shrinks and stays at the top (`.arena.pin`), and `showVerdict` puts the right option in the free space under it. On a board, `rowSee` lifts the open row above the action bar.
- A class that marks a state (`.x.on`) must not share its name with a component of its own. Test `18a` in `tests/regression.test.cjs` finds these.
- Motion stops with "reduce motion", and focus stays visible.

## Content

`EXAM` is built up by the files in `content/<exam>/`, in name order. `01-meta.js` starts it: `id`, `key`, `codePrefix`, `pass`, `questions`, `minutes`, `domains`, `objs` (the official objectives) and the thresholds the tests hold the exam to. Every file is a script inside the page, so it must not contain `</script` or `<!--`. The page shows these texts as HTML: write `&lt;` for an angle bracket that is part of the text, as in `net user &lt;name&gt;`. The tests point out the ones you miss.

Write everything yourself and map it to an official objective. Never copy from practice exams, books or courses.

**Questions**, appended at the end with `EXAM.qs.push(…)`:

```js
["2.3",                        // official objective
 "Scenario stem ending in a question? Use BEST, FIRST, NEXT or MOST likely.",
 null,                         // or an exhibit: console output, a table, a log
 "Right answer",               // or ["Right 1","Right 2"] for "Choose two"
 ["Wrong 1","Wrong 2","Wrong 3"],
 "Explanation: why the answer is right, and what to remember for the exam.",
 ["Why wrong 1 fails","Why wrong 2 fails","Why wrong 3 fails"]]   // same order
```

The game shows every reason after every answer, so the reasons have to stand on their own. Wrong options should be as long and as specific as the right one.

**Lessons**, `EXAM.lessons["2.3"]={sum,k,s,sc,tr,chk}`: a one-paragraph opening, key points, sections `[heading, html]`, scenarios `[question, answer]`, exam traps, and the official checklist `[title, what it means]`. The Tutor makes its steps and checks from the same lesson, and the search in the Study Guide reads all of it. `EXAM.minLesson` sets how deep a lesson must be, and `EXAM.requireChk` that every checklist title has its text.

`rich()` in `learn.js` prepares these texts for the screen, the reference sheets included. A table turns into one card per row on a phone, so it needs a header row. Keep preformatted text to 54 characters a line: that is what fits a phone at a size you can read.

**Terms**: `EXAM.acr` `[short, meaning, objective, note]`, `EXAM.tools` `[name, what it does, objective, note, other names?]`, `EXAM.ports` `[number, protocol, service, note]`, `EXAM.facts`. They feed drills, flashcards, reference sheets, Link-Up and Fact or Fake. A drill carries the key of its flashcard, so a term missed in a drill is due in its deck.

**Task boards**, `EXAM.sims`: match rows, sort into groups, put steps in order, or place devices on a diagram. Every row has its reason. The shapes are described at the top of `pbq.js`. The rows of a diagram stand beside it on a wide screen, and on a phone the open row moves right under it (`.plc`). A board with `build()` makes new values every time.

**Troubleshooting cases**, `EXAM.cases`: `{id, obj, title, story, steps:[{q, o:[[text, good, feedback],…], m?, r?, evidence?}], wrap}` with one good option per step. `m` is the step of the troubleshooting method, `evidence` what the player sees, `r` what the right choice brings to light.

**Bosses**, `EXAM.bosses`: one per domain and `final`. `ab` is the trick a boss uses from half health on (see `BOSS_AB` in `boss.js`).

**Reference sheets**, `EXAM.refs=[{id, t, html}]`. Tables can be covered up and drilled.

### Hands-on labs

**Settings labs** (`EXAM.labs`, run by `labs.js`): `{id, obj, title, icon, device, brief, panels:[{name, fields}], tasks:[[text, st=>done]], hints, solution:[[fieldId, value]], wrap}`. Fields are `select`, `toggle`, `text`, `info` and `calc`. Tasks look at the settings `st`.

**Command-line labs** are the same objects with `term:"win"` or `term:"linux"` and `init()`, which returns one machine as plain data. Describe only what is special about it: `linux.js` and `windows.js` add everything else a normal computer has, so `ls`, `ps`, `sc query` or `reg query` always find a complete system.

- `linux.js` runs a line the way bash does (quotes, variables, wildcards, pipes, `&&`, redirections, `sudo`, a root shell), and `windows.js` the way cmd does, with diskpart, nslookup and the everyday part of PowerShell. Both open files in the editor of `shell.js`, as nano and as Notepad. Type `help` in a lab for the list of commands.
- What a command did is noted in `st.flags`. Tasks read that or the state itself: `st=>st.flags.pingOk.includes("8.8.8.8")`. A lab that needs a flag of its own sets `watch:{name:"pattern"}`, which looks for the pattern in what the screen shows.
- `solution` is a list of commands, with `"@elevate"` for an administrator prompt.
- What belongs to the window (variables, an open question or editor) is in `st.sh`. `st` must stay plain JSON, because a paused mock exam saves it.
- To add a command, write it where its neighbors are: `cmd("name",c=>…)` gets the arguments and returns what it prints, `{o,e,x}` when it also has error output and an exit code. Then add a line to the list in `tests/shell.page.js`.

**Config Labs** (`EXAM.clabs`, run by `configlab.js`): devices from `clSw`, `clRouter`, `clWlc`, `clCloud` and `clDns`, tasks that look at their configuration, and a `solution` of commands per device. A command is an entry `[mode, "keywords N W IP IF REST", handler(dev,args,neg)]` in `CL_IOS`.

The console reads a line word by word like a real switch: a short form works as long as only one word fits. With the usual rules it also takes `show` in configuration mode and adds how a real device wants it. Tickets and real-gear mode refuse it. `ios.js` adds to the parser:

- the show commands. They ask the network model, so a Config Lab is turned into a small network for them (`iosNet`). `wires` in a lab says what is plugged in where;
- `IOS_KEEP`: settings that are kept in the running configuration although nothing in the labs reacts to them;
- `IOS_KNOWN`: real commands that the labs say they don't simulate. Add a command here rather than let the console claim it's a typing error.

Notes that come from the lab and not from the device stand in (parentheses). In a ticket they must not give the cause away.

**Break/Fix** tickets are Config Labs with `base` (a working network) and `faults:[{cause, proof, t, apply(D), fix, hint, note}]`. `realgear.js` breaks one at random. The player types the cause in their own words, which is scored against key points in `EXAM.bfWhy`. Those must match the fault's own text and no other fault's.

### The ticket lab

One lab with the same screens in every exam: Network Lab, Repair Bench, Help Desk and Incident Desk. A ticket is one complaint with a pool of possible causes. Opening it picks one, preferring causes that aren't fixed yet. The flow is ask, look, repair, prove, name the root cause, debrief.

**Nothing is canned.** A cause only changes the simulated world. Every check, every console and the final proof read that same world, so the evidence can't disagree with the behavior, and any repair that would work on the real thing works here.

A world plugs in as a **kit** in `NW_KITS`. `netsim.js` is the kit `net`. `bench.js` runs worlds written as data in `EXAM.kits`, and the comment at its top documents every field.

In the Network Lab, the PCs and servers run the same command lines as the labs. `netbox.js` stands in between: before a command it draws the computer the way the network model says it is (services, ports, files, logs), and afterwards it brings back what the command changed. So a config file counts once its service has read it, and what `ip` changes on a server is gone after `netplan apply`, as on a real one. The tips under the console are in `NL_TIPS` (`netsim.js`): the first pattern that fits the command and the kind of device wins. `EXAM.ticketLab` holds the lab's name and texts.

**Ticket** (an entry of `EXAM.nlabs`): `{id, obj, lvl:1-3, kit, title, tag, ticket, goal, tip, pool:[…]}`. `goal` is what the user must be able to do again.

**Cause** (an entry of `pool`):

- `do(W)` (network) or `set(s,W)` (other kits) breaks the world.
- `chg` is what the user says changed. `cause`, `fix`, `why` and `stop` (prevention) are for the debrief.
- `tell:[device, check, pattern, "what you'd see", line]` is the evidence. It must match with this cause and with no other cause of the ticket. `see` lists other patterns that count as evidence too.
- `sol` is one correct repair. The tests run it.

**To add a cause:** break the world, open the checks and write `tell` from what they really show, then write `sol`. The tests prove that the user notices the fault, that the evidence is there and points to one cause, that the repair works and leaves nothing broken or unsaved, and that the repair for another cause doesn't close the ticket. The few pairs where one repair honestly cures both are in `TK_SAME_CURE` in `tests/ticketlab.page.js`.

## Adding an exam

Create `content/<exam-id>/` with `01-meta.js`, lessons, questions and `exam.json`. Add an entry to `exams.js`, the page to `PRECACHE` in `sw.js`, and the folder to the default list at the top of `tests/forge.test.js`.

## Testing

| File | What it checks |
|---|---|
| `tests/forge.test.js` | Content of each exam (objectives, reasons, duplicates, giveaways, lesson depth, boards, cases, labs), then every screen and mode, played without a browser |
| `tests/engine.page.js` | The engine's own rules: exam sets, tools, paused exams, Review, estimates, music, drills. Runs inside the page |
| `tests/ticketlab.page.js` | Every ticket and every cause, the Labs page, the walkthrough. Runs inside the page |
| `tests/shell.page.js` | Windows and Linux: hundreds of everyday commands on every lab machine, as a normal user and as administrator. None may be unknown or crash, and none may change the machine unless it should. Runs inside the page |
| `tests/console.page.js` | Switches, routers and the computers of the Network Lab: commands in every mode, short forms, settings typed and taken back. Network+ only, runs inside the page |
| `tests/claude.test.js` | The Claude edition: build, old saves both ways, account save, backups, Tutor, Ask Claude, an update of the open page. Then the engine test on the same page |
| `tests/regression.test.cjs` | Bugs that must not come back |

`node tests/forge.test.js exams/network-plus-n10-009/index.html` checks one built page. Many checks draw questions, labs and tickets at random, so a check has to hold for every draw, "Choose two" included. After changing one, run the file a dozen times: a check that fails once in twenty runs also stops a release once in twenty times. Fix a failure in the game, not by weakening the test.

**Giveaways** (`tests/giveaways.js`): no right answer may repeat two or more telling words of the question that no wrong option uses, repeat a number from it that no wrong option has, be the only option that echoes the question, or stand beside an option that rules itself out. Where the wrong options echo the question as well, a single shared word is allowed up to `EXAM.maxSingleEcho`. Lower that number when you fix some, never raise it. Fix a flagged question with better wrong options, not by rewording the right one until the test stops noticing.

## Releasing

1. Raise the version in `package.json`, `package-lock.json`, `sw.js` (`VERSION`) and `android/app/build.gradle` (`versionName`, and `versionCode` by one), then run `npm test`. The build writes the version into the pages.
2. A file the game needs goes into `PRECACHE` in `sw.js`, or it won't work offline. Pages and `exams.js` come from the network first and everything else from the offline copy first, so a page may only depend on `exams.js` and on files that never change.
3. Merging to `main` deploys the website. A changed version in `package.json` also releases the Android app.
4. The Claude edition is updated separately: build it with `--claude`, run `node tests/claude.test.js <file>`, then update the artifact's `index.html`. Its fonts are already there under `assets/fonts/`.
