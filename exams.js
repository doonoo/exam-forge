// Exam registry: the home page builds its list of games from this file.
// To add an exam: put its game in exams/<id>/index.html, add an entry below,
// and add its file to the PRECACHE list in sw.js so it works offline.
// Name certifications the way their owners ask (e.g. "CompTIA Security+", never "Security+" alone).
window.EXAMS = [
  {
    id: "network-plus-n10-009",
    path: "exams/network-plus-n10-009/index.html",
    title: "CompTIA Network+",
    code: "N10-009",
    status: "ready",          // "ready" | "beta" | "planned"
    blurb: "Study guide for all 25 objectives, 654 original practice questions, exam-style PBQs, a 90-question mock exam, a Network Lab with 20 tickets on a simulated office network, 23 Config Labs where you type real commands, a subnetting walkthrough, trainer and VLSM planner, and 27 troubleshooting cases.",
    saveKey: "netplus-n10-009-v2",  // localStorage key the game saves under (used to show progress here)
    weights: { 1: 23, 2: 20, 3: 19, 4: 14, 5: 24 }
  },
  {
    id: "a-plus-core1-220-1201",
    path: "exams/a-plus-core1-220-1201/index.html",
    title: "CompTIA A+ Core 1",
    code: "220-1201",
    status: "ready",
    blurb: "Study guide for all 27 objectives, 438 original practice questions, a Tutor, Coach and cheat sheets, a Repair Bench with 18 PC, printer, laptop and network tickets, 6 command-line troubleshooting labs, 3 Break/Fix terminal tickets, 8 hands-on settings labs, 16 troubleshooting cases, 10 PBQ sims, flashcards, Daily Challenge, Custom Game, music and themes, and a 90-question mock exam.",
    saveKey: "aplus1-220-1201-v1",
    examId: "aplus-core1-220-1201",
    weights: { 1: 13, 2: 23, 3: 25, 4: 11, 5: 28 }
  },
  {
    id: "a-plus-core2-220-1202",
    path: "exams/a-plus-core2-220-1202/index.html",
    title: "CompTIA A+ Core 2",
    code: "220-1202",
    status: "ready",
    blurb: "Study guide for all 36 objectives, 546 original practice questions, a Tutor, Coach and cheat sheets, a Help Desk with 15 tickets on a simulated Windows 11 PC and phone, a Windows and Linux command-line simulator with 11 terminal labs, 3 Break/Fix terminal tickets, 12 settings labs, 16 troubleshooting cases, 10 PBQ sims, tool and acronym flashcards, Daily Challenge, Custom Game, music and themes, and a 90-question mock exam.",
    saveKey: "aplus2-220-1202-v1",
    examId: "aplus-core2-220-1202",
    weights: { 1: 28, 2: 28, 3: 23, 4: 21 }
  },
  {
    id: "security-plus-sy0-801",
    path: "exams/security-plus-sy0-801/index.html",
    title: "CompTIA Security+",
    code: "SY0-801",
    status: "ready",
    blurb: "Study guide for all 27 SY0-801 (V8) objectives with the full official checklist, 524 original practice questions with exhibits and Choose-two items, detailed explanations, a Tutor, Coach and cheat sheets, an Incident Desk with 14 attacks to investigate and contain, 4 command-line labs (log hunting, hashing, openssl, nmap/ss), 3 Break/Fix terminal tickets, 3 interactive PBQs, 6 settings labs, 18 security cases, 15 PBQ sims, flashcards and a 90-question mock exam.",
    saveKey: "secplus-sy0-801-v1",
    weights: { 1: 16, 2: 24, 3: 19, 4: 27, 5: 14 }
  }
];
