# Classic Network+ game

`netplus-classic/index.html` is the original hand-built Network+ (N10-009) game. Since 1.13.0 the website and Android app use the engine version built from `content/network-plus-n10-009/`, but this classic file is still the source of the Claude artifact edition (which adds Claude cloud save and the AI tutor). It isn't published on the website.

- Test it: `node tests/netplus.test.js` (runs as part of `npm test`).
- Make the Claude artifact build: `python3 to_artifact.py legacy/netplus-classic/index.html netplus-game-master.html` (script kept with the project files).
