# Changelog

## 1.1.0 (2026-12-02): more Network+ content

- **50 new exam-style questions** (bank 397 → 447), aimed at the thinnest objectives: 1.1 OSI ×6, 1.2 ×5, 1.6 ×5, 1.3 ×3, 1.4 ×3, 1.5 ×2, 1.8 ×2, 2.2, 2.4 ×4, 3.1 ×3, 3.2 ×2, 3.3 ×3, 3.5 ×4, 5.1 ×4, 5.4 ×3. Each has a ~100-word explanation and a note on why every wrong answer is wrong.
- **3 new Network Lab tickets:** switching loop / broadcast storm (STP off), jumbo-frame MTU mismatch (giants), and a rogue DHCP server (DHCP snooping). `ping` now supports `-l`, `-f` and `-n`.
- **2 new troubleshooting cases:** crossed fiber strands (Tx/Rx polarity, light levels) and VPN clients missing internal DNS.
- **4 new PBQ sims** (also used in the mock exam): IPv6 Address Types, DR & Availability Terms, Troubleshooting Steps in Order, Which Appliance?
- **Review Mistakes uses spaced repetition:** a missed question comes back when it's due, then 1 day later, then 3 days later, and graduates after 3 spaced correct answers. A wrong answer resets it. Due questions come first.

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
