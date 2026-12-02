# Contributing

Thanks for helping. Please read the content rules first. They keep the project legal and useful.

## Content rules (non-negotiable)

1. **Original only.** Write every question, explanation and lesson yourself. Don't copy or lightly reword material from real exams, brain dumps, practice tests, books, courses, videos or other study apps. Using brain-dump content can also get a person's certification revoked.
2. **Map to the public objectives.** Tag every question with an official objective number (for example `2.3`). Use the vendor's published objectives document to decide *what* to cover, but don't paste its text into the app.
3. **Accuracy over volume.** Double-check ports, standards, numbers and math. There's exactly one correct answer unless the question says "Choose two."
4. **Explain everything.** Each question needs an explanation of why the answer is right, plus a note for every wrong option saying why it's wrong.
5. **No length tells.** Wrong answers should be as specific and as long as the right one (the tests check this).
6. **Trademarks.** Write certification names in full the way their owner asks ("CompTIA Security+", not "Security+"). Don't use vendor logos, and don't put trademarks in an exam folder name, domain or app name. Don't say or imply the project is official, approved or endorsed.

## Adding a question to the Network+ game

See `docs/DEV_GUIDE.md`. In short: append new exam-style questions to the **end** of the `HARD4` array in `exams/network-plus-n10-009/index.html` (never insert in the middle, because saved progress points at question positions), then run `npm test`.

## Adding a new exam

1. Make a folder `exams/<vendor-exam-code>/`, for example `exams/security-plus-sy0-701/`.
2. Put a self-contained `index.html` game in it. The quickest route is to copy the Network+ game and replace its data (domains, objectives, questions, lessons). Give it its **own** localStorage key so saves don't clash.
3. Link the shared files the same way the Network+ game does (`../../manifest.webmanifest`, `../../assets/...`, register `../../sw.js`) and keep the "not affiliated" footer.
4. Add an entry to `exams.js` and add the page to `PRECACHE` in `sw.js`. Bump `VERSION`.
5. Add a test in `tests/` and make sure `npm test` passes.

## Pull requests

- Keep each pull request focused (one exam, one feature or one batch of questions).
- Run `npm test` before you open it.
- By contributing, you agree that your code is licensed under MIT and your study content under CC BY-SA 4.0.
