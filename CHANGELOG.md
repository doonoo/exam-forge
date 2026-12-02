# Changelog

## 1.0.0 (2026-12-02): first open-source release

- Named **Exam Forge**. Website on GitHub Pages and an **Android app** (Capacitor, fully offline). In the app, Save & Backup writes the backup to Documents and opens the share sheet.

- Offline, installable web app (PWA): service worker caches every file, plus a manifest and app icons.
- Home page lists the exams from `exams.js`, shows each exam's saved progress, an install button and online/offline status.
- **CompTIA Network+ (N10-009)** game, based on the Claude-hosted "Net+ Game Master" v30:
  - Renamed to Exam Forge. Added an unofficial/trademark notice to the footer.
  - Fonts bundled locally, so there are no outside requests.
  - Backup download works in any browser (normal file download).
  - Save screen wording updated for device-only saving. The AI tutor falls back to the built-in offline tutor.
  - Exam countdown no longer depends on how the date is formatted.
- MIT license for code, CC BY-SA 4.0 for study content, contributing guide, headless test suite (`npm test`).
