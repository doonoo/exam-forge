# Contributing

Thanks for helping. Please read the content rules first. They keep the project legal and useful.

## Content rules (non-negotiable)

1. **Original only.** Write every question, explanation and lesson yourself. Don't copy or lightly reword material from real exams, brain dumps, practice tests, books, courses, videos or other study apps. Using brain-dump content can also get a person's certification revoked.
2. **Map to the public objectives.** Tag every question with an official objective number (for example `2.3`). Use the vendor's published objectives document to decide *what* to cover, but don't paste its text into the app.
3. **Accuracy over volume.** Double-check ports, standards, numbers and math. There's exactly one correct answer unless the question says "Choose two."
4. **Explain everything.** Each question needs an explanation of why the answer is right, plus a note for every wrong option saying why it's wrong.
5. **No length tells.** Wrong answers should be as specific and as long as the right one (the tests check this).
6. **Trademarks.** Write certification names in full the way their owner asks ("CompTIA Security+", not "Security+"). Don't use vendor logos, and don't put trademarks in an exam folder name, domain or app name. Don't say or imply the project is official, approved or endorsed.

## Adding a question to any exam

All exams, including CompTIA Network+, run on the shared engine. Never edit `exams/<exam-id>/index.html` directly: it is generated, and `npm run build:exams` overwrites it.

Questions live in `content/<exam-id>/*.js` as `EXAM.qs.push([...])` entries:
`[objective, prompt, exhibit-or-null, correct (or [two correct]), [wrong options], explanation, [why each wrong option is wrong]]`.
Append new questions after every existing question in script load order. Saved mistakes refer to their positions. The builder reads files in filename order, so use the next available number after the last content file, including the On Call cases. See the [case guide](https://github.com/doonoo/exam-forge/blob/main/docs/on-call.md) for follow-ups.

Don't type "(Choose two.)" in the prompt (the game adds it), then run `npm run build:exams && npm test`. The test also checks that the correct answer isn't usually the longest option. It also fails on **giveaways** (`tests/giveaways.js`): a correct option that repeats two or more distinctive words from the prompt that no wrong option uses (so it can be found by word-matching); a number from the prompt that only the correct option repeats ("6 GHz" → "Wi-Fi 6E", "230 V" → "set it to 230 V"); wrong options that rule themselves out ("regardless of", "doesn't matter", "without checking"...); and a correct option that is the only option repeating any distinctive word from the prompt (a "lone" echo), because someone matching words would pick it. A correct option that is the only one repeating a single key word, while the wrong options repeat other prompt words, is allowed up to the exam's `EXAM.maxSingleEcho` cap, which may only go down. Write wrong options as near-misses someone who half-knows the topic would pick, and when the prompt names a number or a key term, let at least one wrong option use it too.

## Adding a troubleshooting ticket

Tickets for the Network Lab, Repair Bench, Help Desk and Incident Desk live in `content/<exam-id>/` as `EXAM.nlabs` entries. Give each ticket at least three causes that explain the same complaint, and give every cause its own evidence, repair and prevention. The tests prove all of that for every cause. [The ticket lab](https://github.com/doonoo/exam-forge/blob/main/docs/DEV_GUIDE.md#the-ticket-lab-engineticketlabjs) in the developer guide explains the fields.

## The classic CompTIA Network+ game

`legacy/netplus-classic/index.html` is the original hand-built CompTIA Network+ game (new questions go at the end of the `HARD5` array there). It is kept for the Claude artifact build only and is no longer served on the website or in the APK. Content for the website goes in `content/network-plus-n10-009/`. Its ticket lab, labs page and phone layout are generated from `engine/` and `content/network-plus-n10-009/`, so change them there. If you change the classic file, run `node tests/netplus.test.js legacy/netplus-classic/index.html`.

## Adding a new exam

1. Make `content/<vendor-exam-code>/`, for example `content/security-plus-sy0-701/`. Copy the A+ Core 1 folder as a starting point.
2. Edit `exam.json` (page title, badge, footer) and `01-meta.js`: give the exam its **own** `key` (localStorage) and `codePrefix` (backup codes), then replace the domains and weights, objectives, ports, acronyms, facts, sims, lessons and questions with original content.
3. Run `npm run build:exams`. It writes the self-contained page to `exams/<vendor-exam-code>/index.html` with the shared manifest, icons, fonts, service worker and "not affiliated" footer already linked.
4. Add an entry to `exams.js` and add the page to `PRECACHE` in `sw.js`. Bump `VERSION`.
5. Add the folder name to the default list in `tests/forge.test.js` and make sure `npm test` passes.

## Pull requests

- Keep each pull request focused (one exam, one feature or one batch of questions).
- Run `npm test` before you open it.
- By contributing, you agree that your code is licensed under MIT and your study content under CC BY-SA 4.0.
