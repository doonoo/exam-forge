# Exam Forge

Free, open-source study games for IT certification exams. They work **offline** and install like an app on your phone or computer.

**Play:** https://doonoo.github.io/exam-forge/ · **Android app:** [download the APK](https://doonoo.github.io/exam-forge/downloads/exam-forge.apk)

> **Unofficial.** Exam Forge is a non-commercial study aid. It is not affiliated with, sponsored by or endorsed by CompTIA or any other certification body. CompTIA, Network+ and other certification names are trademarks of their respective owners. They're used here only to say which exam the material helps you prepare for.

## Exams

| Exam | Status | What's inside |
|---|---|---|
| CompTIA Network+ (N10-009) | ✅ Ready | Study guide for all 25 objectives (every official bullet covered), 397 original questions with detailed explanations of every option, exam-style PBQs, a 90-question mock exam with a navigator, Boss Battles, Rapid Fire, subnetting trainer, troubleshooting cases, Network Lab tickets, flashcards with spaced repetition, Coach, progress tracking, daily quests and music |

More exams can be added (see [CONTRIBUTING.md](CONTRIBUTING.md)).

## Use it

**Android app (APK).** Download [exam-forge.apk](https://doonoo.github.io/exam-forge/downloads/exam-forge.apk) on your phone, open it, and allow "install unknown apps" for your browser when Android asks. Everything is inside the app, so it works with no internet.

**Website, then offline.** Open https://doonoo.github.io/exam-forge/ once. After that it works with no internet.
- **iPhone:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **Computer:** click **Install app** on the home page, or the install icon in Chrome/Edge's address bar.

**Fully offline from the download.** Download the repo as a ZIP, unzip it and double-click `exams/network-plus-n10-009/index.html`. The game runs straight from the file. Only the app-install feature needs a web address.

**Your progress** is saved in your browser on that device. Nothing is sent anywhere. Each game has **Save & Backup**, where you can download a backup file or copy a backup code to move to another device.

## How publishing works

- **Website:** every push to `main` runs `.github/workflows/pages.yml`, which runs the tests and publishes the site to the `gh-pages` branch. GitHub Pages serves that branch (**Settings → Pages → Deploy from a branch → gh-pages / root**).
- **Android app:** built with [Capacitor](https://capacitorjs.com), which wraps the same files in an Android app. Run **Actions → Build Android APK → Run workflow** (or push a tag like `v1.0.1`) to build it in the cloud, or build locally with `npm run android:apk` (needs the Android SDK and Java 21). To publish a new APK, put it on the `gh-pages` branch as `downloads/exam-forge.apk`.
- **Signing:** release APKs are signed with the project key, which is **not** in the repo. Keep `exam-forge-release.jks` and its password private and backed up. Without that key, phones can't update over the existing app. To sign in the cloud, add the secrets listed at the top of `android.yml`.
- **Updates:** when you change files, bump `VERSION` in `sw.js` so installed web copies refresh. For the app, also raise `versionCode` and `versionName` in `android/app/build.gradle`.

## Project layout

```
index.html              Home page: lists the exams from exams.js
exams.js                Exam registry (add one entry per exam)
exams/<exam-id>/        One self-contained game per exam
sw.js                   Service worker (offline cache; list every file here)
android/                Android app project (Capacitor)
capacitor.config.json   Android app id and name
scripts/                build-www.sh (copies the site for the app), android-icons.py
manifest.webmanifest    App name, icons and colors for installing
assets/fonts/           Bundled fonts (SIL Open Font License)
assets/icons/           App icons
tests/                  Headless tests (npm test)
docs/DEV_GUIDE.md       How the Network+ game is built and how to add content
```

## Develop

You need [Node.js](https://nodejs.org). There's nothing to install or build.

```bash
npm test        # plays every mode headlessly and validates all content
npm start       # serves the site at http://localhost:3000 to test offline/install
```

## Content rules

Every question is **original**: written for this project and mapped to the vendor's **public** exam objectives. Never add questions or text copied from real exams ("brain dumps"), practice tests, books, courses or videos. It infringes copyright, and certification bodies can revoke the certification of anyone who uses brain-dump material. Full rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

The official objectives PDFs are **not** included. Download them from the vendor (for Network+: comptia.org → Network+ → exam objectives).

## License

- **Code:** [MIT](LICENSE)
- **Study content** (questions, explanations, lessons): [CC BY-SA 4.0](LICENSE-CONTENT.md)
- **Fonts:** Space Grotesk and JetBrains Mono, [SIL Open Font License 1.1](assets/fonts/)

Created by Emmanuel Davis.
