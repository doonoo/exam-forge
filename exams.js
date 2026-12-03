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
    blurb: "Study guide for all 25 objectives, 469 original practice questions, exam-style PBQs, a 90-question mock exam, 19 Config Labs where you type real commands, 15 Network Lab tickets, subnetting and more.",
    saveKey: "netplus-gm-v1"  // localStorage key the game saves under (used to show progress here)
  },
  {
    id: "a-plus-core1-220-1201",
    path: "exams/a-plus-core1-220-1201/index.html",
    title: "CompTIA A+ Core 1",
    code: "220-1201",
    status: "ready",
    blurb: "Study guide for all 27 objectives, 120 original practice questions, 10 PBQ sims, flashcards, a 90-question mock exam with PBQs, Boss Battles and Rapid Fire. Mobile devices, networking, hardware, virtualization and cloud, troubleshooting.",
    saveKey: "aplus1-220-1201-v1"
  }
  // { id: "security-plus-sy0-701", path: "exams/security-plus-sy0-701/index.html", title: "CompTIA Security+", code: "SY0-701", status: "planned", blurb: "..." }
];
