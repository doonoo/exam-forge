# Changelog

## 2.1.0 (2026-12-30) — Pick several topics at once

- **Practice questions:** pick any number of topics together, from any domain. Tap a domain's name to add or remove all of its topics, and **Everything** to clear your picks. In all four exams.
- Quick drills cover whole domains, so they join in when at least one domain with drills is picked completely.
- **Android build 40.**

## 2.0.0 (2026-12-28) — Every mode rebuilt

The whole game is new, in all four exams: one engine, one look, and every mode reworked. Your progress stays: XP, streaks, statistics, stars, trophies, the review pile, a paused mock exam and an open ticket carry over. Only a command-line lab that was left half done inside a paused exam starts over, because its machine is new.

- **New look.** A patch panel with one port per exam objective, lit green, amber or red by your answers. Five tabs (Home, Learn, Practice, Labs, Progress), clear type, one action bar per screen, and layouts made for phones and for wide screens. Everything fits a 320-pixel phone, and the largest text size. All 8 themes are back, Daylight included. The page where you pick an exam shows the same panel for all four.
- **Command lines like the real ones.** The labs and tickets now run complete simulated systems. **Windows** has cmd, PowerShell, diskpart, nslookup and Notepad. **Linux** has pipes, wildcards, `sudo`, `systemctl`, `journalctl`, `openssl` and a working nano. **Cisco-style** switches and routers read a line word by word, so short forms, `?` and Tab work as they do on real gear. Commands you type out of curiosity get a real answer, and a typo gets the real error. At the end of a Config Lab you see which lines of the configuration you changed.
- **Network Lab:** PCs and servers follow the simulated network down to speed, duplex and MTU. Config files you edit count once their service has read them. Tab, history, quick keys and a tip for every common command.
- **Lessons:** the lessons of A+ Core 1, A+ Core 2 and Security+ are three to four times as long. Every item of the official objectives, 2,289 in all four exams, has its own explanation. Tables turn into cards on a phone.
- **Tutor:** teaches a lesson one idea at a time, checks each one, and goes on where you stopped.
- **Task boards:** 193 instead of 50, with matching, sorting, ordering and network diagrams, and a reason for every row. The choices stand beside the diagram, or right under it on a phone.
- **Rapid Fire** has seven games. New: Time Attack, Fact or Fake and Link-Up.
- **Boss Gauntlet:** every domain has its own boss with its own trick. Being sure hits harder and costs more when you're wrong. The boss stays in view while you read the explanation, so you see your hit land. The final boss takes 24 right answers out of 30.
- **Mock exam:** a map of all questions, flags, pacing and a pause that keeps boards, labs and tickets as you left them. The report says where the time went and what to study next.
- **Practice:** a daily session made from what's due, your weak spots and something new. Coach plans the days up to your exam. Review brings missed questions back until they stick.
- **Flashcards** can be flipped, chosen or typed. **Reference sheets** can be covered up and drilled. Search finds lessons, terms, ports, tools and sheets.
- **Break/Fix:** 33 faults on the Windows and Linux tickets instead of 27. The fault is in the machine's real state, so any command that shows it counts as proof.
- **Fixed:** one Network+ question about a web attack showed no answers to pick, and eight texts lost a word in angle brackets. Tests now catch both.
- **Claude edition:** built from the same engine and content now, with cloud save, a Tutor that reads typed answers, and Ask Claude. The old hand-built Network+ page (`legacy/`) is retired. Its last state is in the git history.
- **Tests:** every mode, all 325 ticket causes, and more than 25,000 typed commands on every lab machine.
- **Android build 39.**

## 1.25.0 (2026-12-25) — A ticket lab in every exam

- **Troubleshoot like it's your job.** Every exam has a ticket lab, at the top of **Hands-On Labs**. You get a complaint, not a diagnosis: question the user, check the equipment, fix the cause, have the user try again, then name the root cause. **67 tickets with 325 possible causes.** Each run picks one cause at random, preferring causes you haven't fixed yet. A debrief explains the evidence, the fix, how to prevent it, and how to tell the causes apart.
- **Network+: Network Lab, rebuilt from scratch** (20 tickets, 95 causes). The 15 old tickets with canned outputs are gone. Now it's a simulated office network: type commands on any switch, router, server or PC, and your repair really changes what the network does. VLANs, trunks, spanning tree, port security, PoE, OSPF, ACLs, NAT, DHCP relay and snooping, DNS, NTP, firewalls and Wi-Fi. **Follow the packet** shows where the traffic stops.
- **A+ Core 1: Repair Bench** (18 tickets, 88 causes) with a desktop PC, a laser printer, a laptop, a projector, a small-office network and a server's storage.
- **A+ Core 2: Help Desk** (15 tickets, 71 causes) with a simulated Windows 11 PC and a company phone.
- **Security+: Incident Desk** (14 incidents, 71 causes): read the logs, preserve the evidence and contain the attack without shutting down the business. From a stolen session and password spraying to ransomware, prompt injection and a copied door badge.
- **One Hands-On Labs page.** Every lab of an exam on one page, with a domain filter, your stars and what to do next.
- **Subnet Walkthrough** is now in the website's and the app's Network+ exam: solve a subnetting problem step by step, with the reason for each step.
- **Mock exams** include one ticket as a performance-based question, with partial credit for solving the problem, leaving nothing else broken, and naming the root cause.
- **Phones:** one-line top bar, compact home tiles, a command box as wide as the screen, and nothing sticks out sideways on small phones or with extra large text. **Computers:** the ticket and the map stay next to the device you're working on.
- **Your progress stays.** Stars from the old Network Lab carry over, and an open ticket survives closing the app.
- **Claude edition v42** has the same Network Lab, labs page and phone layout.
- **Tests:** all 325 causes are checked for evidence, uniqueness, a working fix and side effects, and every ticket is played through on all five pages.
- **Android build 38** with rebuilt exam pages.

## Claude edition v41 (2026-12-23)

Changed `legacy/netplus-classic/index.html` (the Claude artifact build). The website and Android app only got one reworded WPA3 explanation.

- **Cloud save fix:** opening the game on a new device or a new day could overwrite better cloud progress. Saves are now compared by progress, and the replaced copy can be restored from Save & Backup.
- **Other fixes:** results score stuck at 0, keyboard shortcuts answering questions behind dialogs or with Ctrl/Cmd/Alt, early exits and untouched PBQs counted as wrong, Network Lab and Config Lab errors, late tutor replies replacing the current screen, flashcard boxes, and phone overflow.
- **New:** pause and resume Mock Exams, cross out answers, notes, saved and unseen question filters, a step-by-step Subnet Walkthrough, and 106 questions from the Network+ content files (654 total).

## 1.24.1 (2026-12-22) — Change confidence tags after answering

- **Tag confidence after the fact:** you can now click `😎 Sure`, `🤔 Unsure`, or `🎲 Guessing` (or press `S`, `U`, `G`) *after* answering a question while viewing the explanation. Switching tags cleanly updates your calibration totals, lucky-guess readiness adjustment, and Review Mistakes pile (and switching back to `Sure` restores the exact post-grade Review state).
- **Android build 37** with rebuilt exam pages and 1 new regression check (`17a`).

## 1.24.0 (2026-12-22) — Standard & IPv4 Subnetting Calculators

- **Built-in Standard Calculator (`🧮 Calc`):** available from the top bar on every screen, inside Practice/Boss/Mock/Custom round toolbars beside `📝 Notes`, and in Reference. Safe offline expression parser supporting `+ − × ÷ ^ % ( )`, unary `±`, `2ˣ`, `√`, implicit multiplication, keyboard input (isolated from active round shortcuts; `Escape` closes), recent history chips, automatic `HEX`/`BIN` readout for 32-bit integers, clipboard copy, and **→ Notes** to append results directly to your round scratchpad.
- **Built-in IPv4 Subnetting Calculator (`🌐 Subnetting` tab):** live IPv4/CIDR and dotted-mask breakdown for `/0`–`/32` (including `/31` RFC 3021 P2P and `/32` host routes) showing network, broadcast, wildcard, usable host range, next subnet, class & scope, color-split 32-bit binary view, hosts-needed → smallest subnet VLSM sizer with one-click **Apply**, and a two-IP same-subnet checker.
- **Android build 36** with rebuilt exam pages and 3 new regression checks (`16a`–`16c`).

## 1.23.2 (2026-12-22) — Daylight theme works again

- **Daylight is a real light theme.** Its colors were lost when Network+ features moved to the shared engine, so picking it left the screen dark in every game. It now has a full light palette with readable text contrast. Terminals and exhibits stay dark on purpose. The Claude edition already had a working Daylight theme.
- **Easier to read in every theme:** theme picker badges show their label, and untried objectives in the Coach heatmap are legible.
- **Study Guide list** no longer shows raw `<b>` tags in the previews.
- **Android build 35** with rebuilt exam pages and 2 new regression checks (`15b`, `15c`).

## 1.23.1 (2026-12-22) — Text boxes follow your theme

- **Text boxes match the theme.** The scratchpad, the "explain it in your own words" boxes in Break/Fix tickets, and the box for pasting a backup code were bright white on the dark theme. They now use your theme's colors, with a highlighted border while you type.
- **README:** short highlights, an exam comparison table, click-to-open details, a feedback link, and new screenshots and trailer.
- **Android build 34** with rebuilt exam pages and 1 new regression check (`15a`).

## 1.23.0 (2026-12-22) — Bookmarks, mock resume, exam tools, Cram Sheet, all-in-one backup and Terminal Break/Fix

- **Unseen filter, bank coverage & bookmarks:** track per-question seen status (`S.seen`) and bookmarks (`S.bm`) across Practice, Mock Exams, and Tutor. Filter by **Unseen only** or **Bookmarked** in Practice Setup and Custom Game, see bank coverage (`seen / total`) on Home, Practice, and Progress, and toggle `★ Save` directly on questions and missed-question reviews.
- **Auto-save & resume Mock Exams:** in-progress mock exams automatically persist question order, answers, flags, strikethroughs, scratchpad notes, remaining time, and Sim/Lab/Config Lab PBQ state under `KEY + ":mock"`. Resume or discard cleanly from the Home banner.
- **Real-exam test tools:** cross out eliminated choices with right-click or each option's `✕` toggle (selecting an option un-strikes it), and use the toggleable **📝 Notes** scratchpad drawer during any round (shortcuts pause while typing).
- **All-in-one backup & richer picker (`index.html`):** export/import all four exams in a single JSON file (single-exam backups also supported) with strict validation, diff modal, write verification/rollback, and Undo. Exam cards now show readiness %, active streak, exam countdown, and paused mock status.
- **Personalized Pre-Exam Cram Sheet:** dynamic printable review sheet pulling your 5 weakest objectives (summary, key points, common traps), due/recent missed questions, and bookmarked questions, accessible from Home, Coach, and Reference.
- **Terminal Break/Fix tickets for Security+ and A+ (Core 1 & Core 2):** added **9 new randomized Break/Fix tickets (27 faults)** — 3 Linux incident tickets for Security+, 3 Windows troubleshooting tickets for A+ Core 1, and 3 Windows/Linux tickets for A+ Core 2 — using real-gear rules, read-only diagnostics before mutation, "Explain it in your own words" rubrics, and root-cause checks. Added `net start` listing, `sc query`, and `passwd -S` diagnostics.
- **Maintenance & keyboard polish:** upgraded GitHub Actions workflows (`release.yml`, `pages.yml`, `android.yml`) to Node 24-native action majors (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/setup-java@v6`, `actions/upload-artifact@v7`). Added global `Escape` modal close and full keyboard navigation in Troubleshooting Cases (`1`–`4`, `Enter`) and Interactive Tutor (`1`–`5`, `Enter`).
- **Android build 33** with rebuilt exam pages and 7 new regression check groups (`14a`–`14g`).

## 1.22.0 (2026-12-21) — 514 new practice questions across all four exams

- Added **514 original, objective-mapped practice questions** across all four games (2,162 total), including **109 new exhibit questions** and **115 new "Choose two" questions**, all appended after existing content so saved progress, question indices and On Call follow-ups stay intact.
- **CompTIA Network+ (N10-009):** +100 questions (4 per objective across all 25 objectives; now **654** questions, 112 exhibits, 56 Choose-two).
- **CompTIA A+ Core 1 (220-1201):** +135 questions (5 per objective across all 27 objectives; now **438** questions, 45 exhibits, 33 Choose-two).
- **CompTIA A+ Core 2 (220-1202):** +144 questions (4 per objective across all 36 objectives; now **546** questions, 49 exhibits, 40 Choose-two).
- **CompTIA Security+ (SY0-801):** +135 questions (5 per objective across all 27 objectives; now **524** questions, 62 exhibits, 54 Choose-two).
- Every new question includes a detailed explanation (70+ words) and rationale for every wrong option, with zero new giveaways added across any exam.
- **Android build 32** with rebuilt exam pages and updated question counts in the picker and README.

## 1.21.1 (2026-12-21) — Engine, lab and save bug fixes

- **Achievements and themes.** Collector now unlocks as soon as 4 themes are available, and Network+ learners can unlock Green Screen and Bench Pro through Config Labs and Network Lab tickets.
- **Hands-on and CLI labs.** Network Lab ignores stray fault clicks before moving to the fix step. Config Lab keeps `allowed vlan all` intact on `add` and handles `show spanning-tree vlan` on switches without a MAC address. Windows and Linux terminal labs now handle `cd ..` at drive roots, `net use /delete` with no mapped drives, bare-wildcard `del *.*`, `find /` and `du -sh /`, `grep -v`/`-c`, and missing operands on `chmod`/`chown`/`grep`.
- **Practice, Tutor and Subnet Sprint.** Multi-select Tutor questions now let you deselect a choice before grading. Streak-freeze milestones reset after a broken streak. Untouched Sim PBQs in mock exams no longer record phantom misses in objective stats. Subnet Sprint preserves its `spBest` default on reset and stops its timer cleanly when navigating away.
- **Saves, quests and music.** Reset progress now recovers from an unreadable local save, the home Continue banner skips an empty Review quest, and the top-bar Next track button advances tracks without popping open the music modal.
- **Android build 31** with matching rebuilt exam pages and 9 new regression checks (`13a`–`13i`).

## 1.21.0 (2026-12-19) — On Call

- Play **24 new troubleshooting cases** across all four games. Find **On Call** at the top of **Troubleshooting Cases**. Each ticket includes four decisions, with fresh evidence and feedback for every choice. The evidence stays visible when you retry.
- Close a ticket and select **Try the follow-up** for a different situation using the same skill. The 24 new questions include exhibits and explanations for every option. They also join the regular practice bank. Existing question numbers and case IDs are unchanged.
- **Network+** now has 554 questions and 27 cases. Trace a missing VLAN, a checkout server dropped from rotation, or a DNS lookup that fails only for large answers.
- **A+ Core 1** now has 303 questions and 16 cases. Diagnose a dock with no video, trace an unlabeled cable or restore private printing.
- **A+ Core 2** now has 402 questions and 16 cases. Recover an earlier Mac recording, check Linux and Windows permissions or verify an AI-generated support article.
- **Security+** now has 389 questions and 18 cases. Check recovery targets, review a supplier, or find a privacy risk hidden in a table of totals.

## 1.20.0 (2026-12-19) — Reliable scores, saves and labs

- **Protect progress.** New backup files identify the exam. Restore checks progress before replacing it, keeps one previous save for Undo, and warns when device storage fails. Existing prefixed codes still work. Older JSON files ask you to verify the exam.
- **Score rounds consistently.** Mock rank and percentage count all assigned questions. Untouched labs earn zero. Review every miss with Show more. Timeouts finish once, and keyboard shortcuts stop when you enter review. Boss Battle now uses 24 of 30 for both the arena and the win.
- **Verify repairs.** Break/Fix tickets require saving the repaired configuration. Help prompts no longer count as evidence. Entering a configuration mode without changing anything still lets you gather evidence. Tickets recheck the work before closing.
- **Practice the selected material.** Drills and custom mistake sessions respect domain choices. Tools appear alongside ports. Tutor lessons reserve three distinct questions for the final check.
- **Respect timers and attempts.** Custom Game honors an unlimited session and enforces overall deadlines. Subnet Sprint rejects late answers. Rechecking a sim no longer inflates readiness, and quests use the current attempt.
- **Refresh the picker and offline storage.** Network+ displays current progress, A+ question counts match the banks, and updates only clear older Exam Forge caches.
- **Keep Android downloads in sync.** The website now publishes the same verified APK as the matching GitHub release.
- **Test the actual build.** Regenerate all four pages before testing and run deterministic regression checks in addition to the existing game tests.

## 1.19.0 (2026-12-17): explain the root cause in your own words

Follow-up to Reddit feedback on the Break/Fix tickets: the look-before-you-touch check is a real improvement, but picking the cause from a list still only proves recognition, not explanation.

- **Explain it before you pick it:** when a Break/Fix ticket is fixed, you first type the root cause in your own words (what was broken, where, and which command showed you). Only then do you get the multiple-choice root cause, so the list can't feed you the answer.
- **Scored separately:** an offline keyword rubric checks 3–4 key points per fault: two or three about the cause (for example "VLAN 30 wasn't allowed across the trunk", "the uplink trunk Gi0/24") plus the show command that proves it (abbreviations like `sh int trunk` count). The finish screen shows which points you hit, the model answer, and a self-check (✅ Nailed it / 🟡 Partly / ❌ Missed it), because a keyword match can't read meaning. Skipping scores 0. The explanation score doesn't change whether the clear is clean; the Config Lab screen shows your running explanation stats.
- **New achievement:** Explain It (5 explanations that hit every key point).
- Rubric for all 18 faults in `content/network-plus-n10-009/12-breakfix-why.js`. Tests: every fault's own model answer hits every point, other faults' answers don't, vague text scores 0, too-short text is refused, typed text is escaped, and skipping doesn't change the clean clear.
- Website and Android only; the Claude edition (classic) has no Break/Fix tickets.

## 1.18.0 (2026-12-17): Subnet Sprint, a timed subnetting and VLSM drill

- **New lab: ⏱️ Subnet Sprint** (Network+, Labs). 90 seconds to answer as many typed subnetting and VLSM questions as you can: block size (magic number), prefix → mask, usable hosts, network and broadcast IDs, VLSM sizing (hosts + 2, rounded up to a power of 2), where the next VLSM block starts, and placing the next subnet in a largest-first plan (`network/prefix`). Third-octet prefixes (/17–/23) join after 5 correct.
- Right answers move on instantly and build a combo. A miss shows the worked block-size explanation while the clock keeps running, and every miss is listed for review at the end. Best score is saved.
- Same code in the website/app engine (`engine/sprint.js`) and the Claude edition.
- Tests: 3,000 generated sprint questions are checked against independent math, plus answer formats (`/26` or `26`, leading zeros, `network/prefix`), misses, skips and the time-out.

## 1.17.3 (2026-12-17): see why the other answers are wrong, even when you're right

- **"Why the other answers are wrong" now shows after every answer**, not only after a miss (it already worked that way in the Claude edition). When you miss, the option you picked is marked **Your pick**. Applies to every exam and to the Tutor's questions.
- **Port questions explain each wrong option properly.** Instead of a bare "514 is Syslog", each line names the protocol, says why it isn't the answer and adds a one-sentence description from the port reference (Network+).
- Tests: `tests/forge.test.js` checks the breakdown appears on right and wrong answers, marks your pick, and that every generated port question has a detailed line for each wrong option.
- Website only; the Android app picks this up in the next APK release.

## 1.17.2 (2026-12-15): the last word-match giveaways, and 12 new A+ questions

- **All 261 questions where only the right answer repeated a key word from the question were reviewed, and 194 were rewritten.** 125 were real giveaways: the right answer was the only option that shared any word with the question, so someone matching words would pick it ("a cheap twinax cable" → "A DAC cable"). Each now has a near-miss wrong answer that a half-prepared student would pick, with its own "why it's wrong" note, and explanations that described a replaced option were updated. Examples: an AOC cable beside the DAC, HOTP beside TOTP, BPDU Guard beside PortFast, proxy ARP and a captive portal beside an on-path attack, a replay attack beside a relay, Task Manager's Performance tab beside Performance Monitor, a business impact analysis beside the BCP.
- **69 more were fixed where the matching word was still a clue**, such as "Discretionary access" next to "Role-based access control", or a stem that described a warm site and then asked what a warm site offers. A few stems lost a word that named the answer ("short patch cables", "orders", "the platform handle"), and three Network+ stems lost stray spaces before punctuation.
- **Stricter check:** `tests/giveaways.js` now fails on any question whose correct option is the only one repeating any distinctive word from the prompt (a "lone" echo), folds acronym plurals (VLANs = VLAN) and ignores contraction stems such as "doesn". The 66 single-word echoes left are balanced (for example "The static route" vs "The OSPF route" vs "The EIGRP route" for a prompt that names all three); the caps dropped from 64/76/79/42 to 25/16/16/9 (Network+, A+ Core 1, A+ Core 2, Security+).
- **12 new A+ questions** for the thinnest objectives. Core 1 (297 total): 2.7 evening slowdowns on a shared cable node, cellular internet for a job site that moves, WAN vs MAN; 2.8 the Wi-Fi analyzer; 3.1 color gamut, VA panels for contrast, a damaged digitizer. Core 2 (396 total): 1.3 BitLocker needs Pro, workgroups; 4.2 the responsible staff member and the risk level of a change; 4.10 an AI tool working from outdated data.
- Keys and correct answers are unchanged, so saved progress and the mistakes pile carry over. The Claude edition (v39) has the same Network+ text.

## 1.17.1 (2026-12-14): no more giveaway questions, and the Android app catches up

Prompted by a question where the stem said "6 GHz" and only one option had a 6 in it.

**Follow-up review of the cleanup below** (the first pass missed things):
- **The giveaway test couldn't catch the question that started all this.** `tests/giveaways.js` ignored single digits and needed two matching words, so "6 GHz" → "Wi-Fi 6E" passed. It now also fails on a **number tell** (a number from the prompt that only the correct option repeats, as 6, 6E, 16 GB...), counts all-caps acronyms (NVR, OSPF) and folds plurals, so rewording "all routers" to "every router" no longer hides an echo. **Single-word echoes** (one key word that only the correct option repeats) are a weaker signal; each exam is capped at its current count with `EXAM.maxSingleEcho` in `01-meta.js` (Network+ 64, A+ Core 1 76, A+ Core 2 79, Security+ 42) so new questions can't add more.
- **28 more questions fixed with near-miss wrong options** (keys and answers unchanged). A+ Core 1 still had the exact 6 GHz → Wi-Fi 6E giveaway (now Wi-Fi 6 vs 6E). Its 2.4 GHz question offered "6 GHz" and "60 GHz" on an AP the stem says has only 2.4 and 5 GHz. Others gave the answer away with a number from the stem: 230 V, 2.5 Gbps, 32 GB vs 32-bit, the M.2 2242 size, Windows 11, 16 GB. Four Network+ rewrites from the first pass had only been reworded to get past the test (OSPF reference bandwidth, load balancer health checks, Layer 3 between subnets, the fiber panel), and now have real near-misses: "lower the reference bandwidth", round-robin DNS vs a load balancer, a media converter... Also the Cat 8, VRRP and microwave questions in Network+; dress code, active hours, PSU replacement and page file vs RAM in A+ Core 2; attestation and CVSS prioritization in Security+. A wrong WHY line (a 1,600 W PSU at 33% load isn't "less efficient") was corrected.
- **Claude edition: Review now shows the current version of a question.** The classic game saved a snapshot of each missed question and replayed it, so a rewritten question came back to Review with its old giveaway options. Bank questions are now rebuilt from the current bank; only generated drills use the snapshot. (The website and app already stored only the key.) Four terse WHY lines ("Backwards.", "Swapped.") now match the website's full explanations, and both builds hold identical text for all 548 Network+ questions.
- **Android:** the 1.17.0 release APK was built before the A+ and Security+ questions of 1.17.0 were added (it had 262/362/355 questions instead of 290/391/383), and the website's download link still served 1.16.0. 1.17.1 is a fresh build with everything.
- `sw.js` cache version bumped (1.17.0 had left it at 1.16.0).

**First pass:**

- **Network+: 32 questions rewritten** (same keys, same correct answers, so saved stats and the mistakes pile still point at the right questions). The wrong options are now near-misses instead of answers you can rule out by word-matching: Wi-Fi 6 vs Wi-Fi 6E for the 6 GHz questions, `nmap -sn` and `nmap -p` without `-sV` for the version scan, `show ip arp` / `show interfaces status` / `show cdp neighbors` for finding a MAC's port, real methodology steps in the wrong order for the troubleshooting questions, a standard change vs an emergency change, a transit gateway vs direct connect, Wi-Fi client isolation vs an untrusted zone, and so on. Some stems and correct options were reworded so they no longer repeat each other ("vulnerability scan" → "quarterly scan", "fiber distribution frame/panel"), and every rewritten question has an updated explanation that covers the new wrong options. Same changes in the classic game (`GFIX` block in `legacy/netplus-classic/index.html`, applied after `EXPL`) for the Claude edition.
- **New test: `tests/giveaways.js`**, run by both `tests/netplus.test.js` and `tests/forge.test.js`. It fails on a correct option that echoes 2+ distinctive stem words no wrong option uses (questions with exhibits and Choose-two are exempt, since they must refer to the exhibit), and on wrong options that rule themselves out. Every exam is at 0. (An exam can set `EXAM.maxGiveaways` / `EXAM.maxSilly` as a temporary ratchet, but none does.)
- **A+ and Security+: 33 questions rewritten** the same way (keys and correct answers unchanged). A+ Core 1 ×10: RFID vs NFC/Wi-Fi/IrDA at dock doors, print server vs direct-IP and peer-shared printing, stuck queue (pause/resume, config page, firmware), DP Alt Mode vs USB PD and data-only USB-C, duplex mismatch vs speed mismatch/split pair/loop, a half-seated 12V-2x6 plug vs low wattage or adapters, PSU sizing (550 W, 1,600 W, 750 W without PCIe connectors), suspected exfiltration (scan/QoS/bandwidth), quad-channel memory placement, SSD wear (defrag, TRIM, chkdsk). A+ Core 2 ×15: repair install vs Reset this PC 'Keep my files', domain join on Home (RSAT, Access work or school), missing default gateway (stem no longer names it), dedicated VRAM vs shared memory, 64-bit app vs WOW64, why System Restore is disabled, service logon failures, WinRE Uninstall Updates vs Startup Repair, rogue antivirus vs real alerts, malware blocking security sites vs DNS/GPO/metered, ACL vs security groups/MAC/DLP, full vs incremental/differential, dress code (also fixed a duplicated option and a mismatched WHY), replacing a dead PSU, running late. Security+ ×8: BIA vs BCP/DRP/risk register, Diamond Model vs Kill Chain/ATT&CK/STRIDE, attestation vs internal audit, backout plan vs failing forward, risk exceptions vs informal acceptance/insurance, CI/CD security testing vs pentest/SIEM, EOL appliances vs extended warranty, exceptions vs false-positive marking. Security+ explanation overrides in `20-expl-a.js` and `22-expl-c.js` updated to match.
- `scripts/to_artifact.py` builds the Claude artifact's `index.html` from `legacy/netplus-classic/index.html` (website links, no manifest/icons/service worker, `assets/fonts/` paths).

## 1.17.0 (2026-12-11): more questions for every exam

- **Network+:** 29 new exam-style questions (548 total), aimed at the objectives with the fewest questions: 1.1 OSI (TCP zero window, media converters, the 802.1Q tag, Layer 2 devices), 1.6 topologies (core layer, partial mesh, star single point of failure), 5.3 network services (wrong subnet mask, longest prefix vs administrative distance, a normal STP alternate port, an ACL's implicit deny), 1.7 (a valid .0 host in a /23, loopback), 1.4 (TFTP → SFTP/SCP, DNS zone transfers on TCP 53), 2.4 (80% PDU load, fiber distribution panel), 3.3 (cold site, validation test), 3.5 (client-to-site VPN, console baud rate), 4.3 (NAC posture, guest network as an untrusted zone), 1.2 (NGFW app awareness), 2.1 (OSPF reference bandwidth, eBGP vs OSPF AD), 1.3 (VPC peering isn't transitive), 3.1 (rollback plan) and 5.2 (NEXT from untwisted pairs). 7 have exhibits and 1 is Choose two. Same questions added to the classic game (`HARD4`) for the Claude edition.
- **A+ Core 1:** 28 new questions (290 total) for the thinnest objectives: 2.7 network and connection types (MAN, SAN, symmetrical fiber), 2.8 tools (cable tester, network tap, cable stripper), 3.1 displays (OLED burn-in, adaptive sync), 3.8 printer maintenance (inkjet alignment, impact ribbon, letting the fuser cool), 3.6 power (24-pin + EPS 12V, a half-seated 12V-2x6 GPU plug), 3.7 printer setup (Device Settings for added trays and duplexers, a shared printer whose host PC is off), 2.3 (file server, IoT), 2.5 (unmanaged switch, 2.5 GbE NIC), 2.2 (NFC), 2.4 (TXT verification record, short guest DHCP leases), 2.6 (missing DNS server exhibit, port forwarding instead of DMZ), 3.2 (STP near EMI, Thunderbolt), 1.2 (antenna leads after a screen swap) and 1.1 (swollen battery). 1 is Choose two.
- **A+ Core 2:** 29 new questions (391 total) for the thinnest objectives: 1.11 cloud productivity (view-only expiring share links, sync conflict copies exhibit, the cloud recycle bin), 4.10 AI (private/enterprise AI for company data, review and test AI-written scripts), 1.10 app requirements and impact (RAM below minimum, user training for a changed workflow), 2.3 (TKIP caps speed, Kerberos single sign-on, Choose two: which additions make a login multifactor), 2.9 (SSD secure erase for donation, why degaussing ruins drives you want to reuse), 2.11 (clear the cache, proxy settings), 4.4 (don't open power supplies, mask and goggles for toner), 4.5 (low humidity and ESD, e-waste recycling), 4.9 (Quick Assist, securing VNC), 1.1 (APFS, ext4), 2.6 (educate the user last), 2.8 (lock and locate a lost phone), 2.10 (disable WPS), 4.1 (SOP), 4.6 (PCI DSS), 4.7 (backordered part) and 4.8 (.py needs Python).
- **Security+:** 28 new questions (383 total), each explanation 70+ words, for the thinnest objectives: 4.8 investigation data (brute-force logon events, a spoofed CEO email header and an Office-to-PowerShell process tree, all exhibits), 5.1 (data custodian, centralized governance), 5.3 (vendor questionnaire, MOU), 5.5 (unknown environment test, attestation), 2.2 (shadow IT, BEC by organized crime), 2.6 (Choose two: stopping model extraction; a deepfake CFO voice), 4.2 (end-of-life assets, asset classification), 4.4 (file integrity monitoring, validating an IDS alert exhibit), 4.6 (secrets vault, SIEM-to-ticketing enrichment), 4.7 (analysis phase, isolate without powering off), 5.2 (Choose two: BIA outputs; a documented risk exception), 5.4 (due care and due diligence, data minimization), 5.6 (report phishing, Choose two: found USB drive) and 1.2 (missed dependency in impact analysis).

## 1.16.0 (2026-12-09): explain it or it doesn't count

Follow-up to Reddit feedback that "no hints can teach guessing instead of understanding; the better test is whether a student can explain why a command failed."

- **Root cause before you close:** when a Break/Fix ticket is fixed, you have to say what was broken before it closes. The choices are the ticket's three possible faults plus one plausible decoy (a duplex mismatch, mismatched OSPF timers, an exhausted DHCP scope...). A wrong answer still closes the ticket, but it isn't a clean clear: the finish screen shows what you picked and what it really was.
- **Look before you touch:** the game checks whether you ran a show command that actually reveals the fault (for example `show interfaces trunk` for a missing trunk VLAN, or `show ip ospf interface brief` for a passive OSPF link) *before* your first config change. `show running-config` always counts, and so do abbreviations and `do show` from config mode. Changing config without running any show command first is called out as a **shotgun fix**. Running show commands that don't reveal the fault gets "looked, but not at the fault" plus the command that would have shown it.
- A ⚙ real-gear clear on a Break/Fix ticket now needs no help, the right root cause, and evidence before the change. Missing either of the last two counts like a hint (2 stars).
- Tests: every fault's fix starts with a show command that proves it; wrong answers, shotgun fixes and looking at the wrong thing are all caught, and an abbreviated `do sh vl br` counts as evidence.

## 1.15.0 (2026-12-09): real-gear mode and Break/Fix tickets

Config Lab gets harder, so the jump to a real console is smaller.

- **Real-gear mode** (toggle at the top of Config Lab): no live checkmarks while you type, errors look like real IOS (`% Invalid input detected at '^' marker.` with the caret under the bad word, `% Incomplete command.`), and `?` works like on a real switch: `?`, `show ?`, `show ip ?`, `interface gi0/1 ?` and `conf?` list what can come next. You press **Submit** when you think you're done; it only tells you how many requirements are met, not which. After two misses you can reveal which ones fail (counts as a hint). A clean clear earns ⚙ and a one-time +20 XP.
- **6 Break/Fix tickets** (objective 5.3): a network that used to work now has one fault, picked at random from 3 per ticket (18 in all). The ticket describes only the symptom: a PC with no network (wrong VLAN, shut port or VLAN missing from the trunk), the office losing the internet (bad or missing default route, ISP port shut), HR locked out of payroll (wrong port, rule order, subnet typo in the ACL), a VLAN that can't leave its subnet (SVI down, wrong gateway address, `ip routing` off), a branch with no OSPF neighbor (passive link, wrong area, bad network statement) and new hires stuck on 169.254 addresses (missing, wrong or shut DHCP relay). The fix also has to leave everything else working: replacing a trunk's VLAN list or deleting the ACL fails the ticket. Always played with real-gear rules, and each finish explains which fault it was.
- **Simulator:** ACL entries get IOS sequence numbers (`show access-lists` shows them, `no 20` deletes one, `15 permit ...` inserts one), and a Layer 3 switch with `ip routing` off shows a default gateway instead of a routing table, like real IOS.
- **2 new achievements:** Bare Metal (5 real-gear clears) and Break/Fix Tech (every Break/Fix ticket clean).
- Tests: every fault of every ticket is fixed by its own solution with no errors, the working network meets every requirement, collateral damage fails, and real-gear mode never auto-completes or shows checkmarks.

## 1.14.1 (2026-12-09): fixes from a review


- **Quest fix:** the "Solve a troubleshooting case" quest showed NaN/1 after a Config Lab or Network Lab. Labs now add 1, and a NaN count already saved is reset to 0 when the game loads.
- **Achievements:** removed four duplicate Network+ entries (two of them could never be earned) and renamed two that shared a label with a different badge: the Tutor badge is now **Teacher's Pet** and the weekly XP badge is **Goal Getter**. Earned awards are kept (they are saved by id).
- **Wording:** a 3-star Config Lab no longer says "That's exam-ready"; it says the lab is complete and suggests practice questions on the objective.
- **Docs:** CONTRIBUTING.md and docs/DEV_GUIDE.md now point Network+ contributors to `content/network-plus-n10-009/` instead of the classic game's `HARD4` array.
- Tests: achievement ids and labels must be unique, and quest counts must stay numbers.

## 1.14.0 (2026-12-07): everything else from the classic Network+ game

- **Music player:** ⏮ Previous, ❤️ favorites, a playlist where you untick tracks to skip, new modes (🎲 Auto: Mix across every genre matched to what you're doing, 🎸 rock shuffle, 🎤 hip-hop shuffle, ❤️ favorites shuffle), a no-repeat queue, a "switch tracks every" setting, and a "Now playing" toast. The music speeds up during Rapid Fire Fever and when a boss is close to defeat (can be turned off).
- **Sound effects:** correct-answer chimes that climb in pitch with your combo, a separate time's-up sound, plus level up, achievement, perfect round, game over and button clicks.
- **Labs everywhere:** Config Labs and Network Lab tickets are now suggested after a missed question, on results ("Labs for what you missed"), in Coach and in Practice setup, not only hands-on labs.
- **New drills:** OSI layer and IP class questions in Network+ practice and Sprint, and harder generated subnetting (pick a valid host address, pick the smallest subnet for a host count, with or without 25% growth) mixed into Network+ Boss Battles and mock exams.
- **Full port reference:** every Network+ port with what it does, its security notes and an exam tip, in Reference and in the explanation of every port drill.
- **+XP floats** by your rank, the classic **packet background** (data packets travel along the links), and **Expand all / Collapse all** on each objective checklist.
- **11 new achievements:** On Fire, Unbreakable, Centurion, Collector, Promoted, By the Book, Ticket Closer, Exam Brain, Lightning Reflexes, Pit Crew and Unstoppable.

## 1.13.2 (2026-12-07): one streak counter

- During rounds the streak now shows once, as the 🔥 badge, instead of also appearing next to the score.

## 1.13.1 (2026-12-07): the full arcade effects in every exam

- Every exam now has the same arcade effects as the Claude edition of the Network+ game (new `engine/gamefx.js`): PERFECT / GREAT / CRITICAL hit pops with particle bursts and screen flashes, combo callouts (HEATING UP → ON FIRE! → UNSTOPPABLE! → LEGENDARY!), STREAK LOST, a streak badge, round intros, and a Boss Battle arena with boss and player HP bars, damage numbers, enrage at half HP, taunts and a DEFEATED explosion.
- Results show stars, an S/A/B/C/D rank stamp and a score count-up; leveling up shows a LEVEL UP banner with rings; achievements show a trophy toast.
- Effects never fire during the mock exam or answers-at-end rounds, so they can't give answers away, and they turn off with Arcade effects, Animations or your device's reduced-motion setting.

## 1.13.0 (2026-12-07): Network+ joins the shared engine

- **Network+ now runs on the same engine as A+ and Security+,** so every exam looks and works the same: home screen, Practice, Study Guide, Tutor, Coach, Rapid Fire, Boss Battles, Custom Game, quests, themes and progress charts.
- All Network+ content moved over: 519 questions with full explanations, lessons with deep dives, scenarios, traps and the official checklist for all 25 objectives, 21 troubleshooting cases (now with methodology step tags and command output after each right call), 15 PBQ sims (the firewall rule-order and "allowed or denied?" puzzles are generated fresh each time), ports, acronyms, commands and OSI flashcards, and cheat sheets.
- **Network+-only features are now engine modules any exam can use:** Config Lab (23 labs, also as a live-terminal PBQ in the mock exam), Network Lab (15 tickets), the subnetting trainer, a new VLSM subnet planner, and generated subnetting drills in Practice.
- **16-track music pack for every exam:** the Network+ game's hand-written tracks (lo-fi, chiptune, synthwave, ambient, dubstep, techno, drum & bass, trance, piano, rock, punk, blues, boom bap, trap, G-funk and the boss theme) replace the engine's 8 generated tracks.
- Network+ progress starts fresh on the new version (new save key). The previous save is left untouched in the browser.
- The original hand-built Network+ game is kept in `legacy/netplus-classic/` as the source of the Claude edition and is still tested.

## 1.12.1 (2026-12-07): one Practice screen for every exam

- The A+ and Security+ Practice screens now match Network+: domain chips with a check mark, a styled objective picker, and a **Question type** row — Mixed, Written questions, Exam-style only (exhibits and Choose two), and Drills (ports, acronyms, tools). The question count updates as you choose.

## 1.12.0 (2026-12-07): more Network+ content

- **50 new exam-style questions** (519 total), aimed at the objectives that had the fewest: OSI model, topologies, IPv4 addressing, physical installations, documentation, disaster recovery, network access and management, troubleshooting methodology, ports, appliances, cloud, wireless and performance. 9 exhibits and 7 "Choose two" questions; every one explains why each wrong answer is wrong.
- **4 new Config Labs** (23 total): share one public IP with **PAT**, take back the **STP root bridge**, **router-on-a-stick** subinterfaces for two VLANs, and an **FHRP** virtual gateway that survives a router failure. The simulator learned `ip nat inside/outside`, `ip nat inside source list … overload`, `show ip nat translations`, `spanning-tree vlan … priority/root`, `show spanning-tree vlan`, subinterfaces with `encapsulation dot1Q`, `standby` groups and `show standby brief`.
- **3 new troubleshooting cases** (21 total): branch calls hairpinning through a hub-and-spoke WAN, an outage caused by an out-of-date rack diagram, and "successful" backups that couldn't be restored. Every objective now has at least one lab or case.

## 1.11.0 (2026-12-07): Security+ goes deep

- **355 questions** (was 236): 119 new original questions aimed at the thinner objectives (asset management, automation, incident response, governance, third-party risk, compliance, audits, awareness and AI threats), including 23 "Choose two" questions and 25 exhibits in total. Correct answer is the longest option in only about 24% of questions.
- **Detailed explanations everywhere:** every Security+ question now explains why the right answer is right, why each wrong answer is wrong, and gives an exam tip (about 90 words each).
- **Official objective checklist** on every lesson — all 713 bullets from the SY0-801 objectives, each explained.
- **Command-line labs** for Security+: brute-force hunting in auth.log (grep, awk, sort, uniq, ufw, usermod, crontab, kill), file hashing with sha256sum, keys/CSRs/certificates with openssl, and rogue listeners with nmap and ss (new `engine/secterm.js`).
- **Interactive PBQs:** firewall rule ordering with live test traffic, SOC alert triage, and order of volatility; 3 more PBQ sims (IR phases, secure protocols, data sources).
- **4 more incident cases** (leaked cloud key, DDoS, evil twin, failed change): 12 in total.
- Tests now enforce explanation length, Choose-two and exhibit counts, a checklist on every lesson, and reject wrong answers in the new PBQs.

## 1.10.0 (2026-12-07): CompTIA Security+ (SY0-801)

- New exam: **CompTIA Security+ SY0-801 (V8)**, on the same engine and layout as A+. All 27 official objectives with lessons (key points, deep dives, scenarios, traps), weighted 16/24/19/27/14, pass mark 750.
- 236 original questions with WHY entries for every wrong option, 16 with exhibits; correct answer is the longest option in only about 23% of questions.
- 6 hands-on labs (firewall rules, SPF/DKIM/DMARC, IAM policy, Linux hardening, backup/DR, data protection), 8 incident cases, 12 PBQ sims, 5 cheat sheets, 28 secure-protocol ports, 106 official acronyms and 26 tools for flashcards and drills.
- Tests cover all four exams; the pass-estimate test now adapts to each exam's pass mark.

## 1.9.3 (2026-12-07): updates show up right away

- The website's offline cache now loads pages from the network first when you're online, so a new version appears on the next visit instead of after several reloads (the cached copy is still used offline). Install also bypasses the browser cache.
- Every page footer shows the version (for example "v1.9.3"), so you can tell which build you're on.

## 1.9.2 (2026-12-03): logo goes to all exams

- Tapping **EXAM·FORGE** in the top bar now opens the Exam Forge main page with every exam, on all three exams. Tapping the exam code next to it (N10-009, 220-1201, 220-1202) still returns to that exam's home screen.

## 1.9.1 (2026-12-03): one look for every exam

- The A+ Core 1 and Core 2 home screens now use the same layout as Network+: "Training Grounds" title with content counts, the big Continue banner, Streak / This week / Exam day tiles (tap to set your date), quests with XP rewards, the Daily Challenge banner, Learn / Practice / Test sections, Domain readiness and the achievements grid (new `engine/ui.js`).
- Same top bar on every exam: 💾 Device, ⏭ next track and 🎵 sound buttons.
- New Interactive Tutor page listing every objective; each finished quest now pays XP (+50 to +90).
- Fixed: the animated network background was hidden behind the page on A+.

## 1.9.0 (2026-12-03): Network+ features come to A+

Both A+ games now have the learning, practice and game features that were only in the Network+ game (new engine modules `engine/plus.js` and `engine/fx.js`).

- **Learn smarter:** Coach (your 3 weakest objectives, with study/tutor/drill/lab/case links and a 12-question coached round), a step-by-step offline **Tutor** for every objective (lesson cards with quick checks and a final check), **Reference** cheat sheets (5 per exam plus tools, ports, acronym glossary with filter and key facts) and an **Objectives Map** that shows each objective's questions, labs, cases and your accuracy.
- **Confidence tags:** mark each answer Sure, Unsure or Guessing (keys S/U/G). Right-but-unsure answers go to Review, lucky guesses are subtracted from readiness, and Progress shows your calibration.
- **Progress:** pass-chance estimate from recent Boss Battles and mocks, score-history and readiness-by-day charts, objective heatmap, exam-day countdown, weekly XP goal.
- **New ways to play:** Custom Game (domains, source incl. mistakes only, length, per-question and overall timers, answers at the end like the real exam, presets), Daily Challenge (same 10 for everyone each day, with its own streak and +50 XP), and Rapid Fire variants: Classic, Blitz (15 s), Survival (3 lives) and Sprint (drills). Ten in a row starts **Fever** for double points.
- **Rewards:** 3 daily quests with a chest (XP, theme unlocks, streak freezes), streak freezes that save a missed day (earn one every 7 days, max 2), and 9 new achievements.
- **Look and sound:** 8 themes (unlock by level, streak, labs or chests), 4 text sizes, offline music (8 generated tracks, auto mode that follows what you're doing, shuffle, volume), arcade effects (hit pops, combo callouts, screen shake, Boss HP bar with enrage and taunts, rank stamps, confetti) and an animated background. All effects respect reduced-motion settings.
- **24 exhibit questions** (12 per exam): ipconfig, ping, netstat, Event Viewer, Disk Management, NTFS permissions, firewall and security logs, RAID status, printer status pages, Wi-Fi analyzer, hosts file, backup schedules, `ls -l` and a PowerShell script. Core 1 has 262 questions, Core 2 has 362.

## 1.8.0 (2026-12-03): Command line and cases for A+ Core 1

- **6 Core 1 command-line labs:** Fix a Hand-Typed Static IP (netsh), Find Where the Internet Breaks (ping/tracert/nslookup), Work Around a Dead DNS Server (nslookup against a specific server, netsh DNS order), A Data Drive Is Failing (wmic SMART status, back up with robocopy before chkdsk), Clear a Stuck Print Queue (net stop/start spooler, del), Fix a Weak Wi-Fi Connection (netsh wlan). Core 1 now has 14 labs.
- **10 Core 1 troubleshooting cases** covering POST beep codes, backlight failure, degraded RAID, laser print defects, swollen batteries, Wi-Fi interference, overheating, ISP outages, VM virtualization settings and multi-monitor setup.
- **Simulator:** new Windows commands `netsh interface ip set/add/show`, `netsh wlan show/connect`, `net stop`/`net start`, `del` with wildcards and locked files, and `wmic diskdrive get model,status`; models IP conflicts, dead DNS servers, WAN outages and Wi-Fi signal strength.

## 1.7.0 (2026-12-03): A+ Core 2 expanded: command line, cases and more

- **Command-line simulator** (`engine/terminal.js`): Windows cmd and Linux shell labs checked against what you actually do. 11 Core 2 terminal labs: get a PC off APIPA, clear a stale DNS cache, repair system files (sfc → DISM → sfc, chkdsk), apply Group Policy and map drives, hunt a suspicious connection (netstat/tasklist/taskkill), prepare a USB drive with diskpart, move files with robocopy, fix Linux permissions, free up a full disk (df/du), install and start a service (apt/systemctl/curl), add a hosts entry with sudo tee. Terminal labs can appear as mock-exam PBQs.
- **Troubleshooting cases** (`engine/cases.js`): 10 Core 2 cases worked one decision at a time, with feedback on every option and stars for clean runs. New home card, links on Study Guide pages, and a Detective achievement.
- **4 more settings labs:** Onboard a User in Active Directory, Write a Good Ticket, Submit a Change Request, Secure Remote Access (23 Core 2 labs in all).
- **100 more Core 2 questions (350 total)** aimed at the thinnest objectives; correct answer is the longest option in only 22%.

## 1.6.0 (2026-12-03): CompTIA A+ Core 2 (220-1202)

- **New exam: CompTIA A+ Core 2 (220-1202).** Lessons for all 36 objectives (summary, key points, deep dives, scenarios, traps and the official checklist), 250 original questions weighted 28/28/23/21, 10 PBQ sims, flashcards for Windows/macOS/Linux tools, acronyms and key facts, and a 90-question mock exam with 3 PBQs including a hands-on lab.
- **8 Core 2 hands-on labs:** Lock Down a Shared Office PC, Set Share and NTFS Permissions (live effective access), Clean Up a Malware Infection (CompTIA's step order), Configure a Traveling Laptop's Networking, Build a Mobile Security Policy, Harden a Web Browser, Plan a Backup Schedule (restore-chain preview), Fix Linux Permissions and Name Resolution (live ls -l and chmod value).
- **Engine:** tool/command drills (`EXAM.tools`) for practice, Rapid Fire and flashcards; exams without ports simply skip port drills; per-exam lab blurb.

## 1.5.0 (2026-12-03): A+ Core 1 doubled + hands-on labs

- **130 new A+ Core 1 questions (250 total)**, weighted like the exam: mobile devices ×17, networking ×30, hardware ×32, virtualization and cloud ×14, troubleshooting ×37. Every question explains why each wrong answer is wrong; the correct answer is the longest option in only 27% of questions.
- **8 hands-on labs** (new engine module `engine/labs.js`): UEFI Setup for Windows 11 + Hyper-V, Build a Video-Editing Workstation, Secure a SOHO Router, Set Up a Company Phone, Deploy an Office Multifunction Printer, Build a Malware Sandbox VM, Configure a RAID Array, Fix a PC's IPv4 Settings (with live ipconfig/ping/nslookup results). Requirements are checked against your settings; hints, a solution, and ★★★ for solving without help.
- **Labs everywhere:** a Hands-On Labs card on the home screen, lab buttons on Study Guide pages, labs for the chosen domain in Practice, a lab suggestion after a missed question and on results screens, and one lab as a PBQ in every mock exam (partial credit per requirement, solution in the results).
- New achievement: Bench Pro (finish 5 labs).

## 1.4.0 (2026-12-03): CompTIA A+ Core 1 (220-1201)

- **New exam: CompTIA A+ Core 1 (220-1201).** Study guide for all 27 objectives, 120 original exam-style questions (with "Choose two" items and a WHY for every wrong answer), 10 PBQ sims, flashcards for ports, acronyms and key facts, a 90-question/90-minute mock exam with 3 PBQs and a scaled score, Boss Battle, Rapid Fire, Quick 10, practice by domain or objective, a spaced-repetition mistakes pile, achievements, readiness tracking and Save & Backup.
- **New shared engine for future exams.** `engine/forge.js` + `engine/forge.css` run any exam from a data file in `content/<exam-id>/`; `scripts/build-exam.py` builds the self-contained page. A+ Core 2 is next.
- **New test:** `tests/forge.test.js` validates every engine-based exam (objectives, lessons, WHY entries, answer-length balance, sims) and plays every mode, the mock exam and a backup round trip. `npm test` runs it alongside the Network+ test.

## 1.3.0 (2026-12-02): lab PBQs in the mock exam + thin objectives filled

- **The mock exam now includes a Config Lab PBQ.** One of its 3 PBQs is a live terminal task (matched to that PBQ's domain so exam weights stay the same). Requirements aren't ticked until you submit, each requirement is worth partial credit, your work is kept when you move between questions, and the results show a working solution plus a "Practice this lab" button.
- **22 new exam-style questions** (469 total) for the thinnest objectives: 1.5 ×6 (MPO for SR4, plenum CMP, SR vs LR optics, 6 GHz = Wi-Fi 6E/7, F-type RG-6, Cat 6 vs Cat 6a distance), 1.8 ×6 (zero trust, SSE vs SASE, IaC in Git, SDN southbound API, IPv6-in-IPv4 tunneling, configuration drift), 2.2 ×5 (STP root election exhibit, PortFast, DTP switch spoofing, unknown unicast flooding, LACP per-flow hashing), 3.2 ×5 (baselines, MIBs/OIDs, packet capture vs flow data, configuration monitoring, scheduled discovery).

## 1.2.0 (2026-12-02): hands-on labs everywhere

- **New Config Lab, with 19 labs where you type real commands.** A small device simulator with Cisco IOS-style switches and routers (modes, abbreviations like `conf t` and `int gi0/3`, `no`, `do`, `?` help, `show` commands), plus vendor-neutral wireless controller, cloud and DNS consoles. A live task checklist, hints, a solution, and stars for finishing without help.
  - Routing & switching: VLANs/access ports, 802.1Q trunk + native VLAN, static/default routes, OSPF with passive interface, SVIs/inter-VLAN routing, LACP.
  - Security: port security + BPDU guard, extended ACL (checked by real traffic tests), device hardening/SSH, DHCP snooping, AAA with RADIUS.
  - Wireless: WPA3-Enterprise/Personal WLANs with guest isolation, 2.4/5 GHz channel plan.
  - Services & cloud: DHCP relay, DNS records (A/MX/CNAME/TXT), cloud security groups + route tables, IPv6 dual stack.
  - Management & monitoring: syslog/SNMPv3/NetFlow, management VLAN + VTY access-class.
- **2 new Network Lab tickets** (15 total): port security err-disabled by a new dock, and a missing DHCP relay on a new VLAN.
- **Labs appear wherever you study:** every Study Guide objective lists its labs, Practice setup shows labs for the chosen domain, a missed practice question suggests a matching lab, Coach rows get a 🧪 Lab button, and results screens suggest labs for what you missed.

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
