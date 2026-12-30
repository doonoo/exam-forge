// Exam registry: the home page builds its list of games from this file.
// To add an exam: put its game in exams/<id>/index.html, add an entry below,
// and add its file to the PRECACHE list in sw.js so it works offline.
// Name certifications the way their owners ask (e.g. "CompTIA Security+", never "Security+" alone).
// ports: how many official objectives each domain has, one port each on the home page. weights: each domain's share of the exam.
window.EXAMS = [
  {
    id: "network-plus-n10-009",
    path: "exams/network-plus-n10-009/index.html",
    title: "CompTIA Network+",
    code: "N10-009",
    status: "ready",          // "ready" | "beta" | "planned"
    blurb: "654 original practice questions, a Network Lab with 20 tickets, 29 Config Labs, 47 tasks, 27 troubleshooting cases and a subnetting trainer.",
    saveKey: "netplus-n10-009-v2",  // localStorage key the game saves under (the home page shows that progress)
    ports: { 1: 8, 2: 4, 3: 5, 4: 3, 5: 5 },
    weights: { 1: 23, 2: 20, 3: 19, 4: 14, 5: 24 }
  },
  {
    id: "a-plus-core1-220-1201",
    path: "exams/a-plus-core1-220-1201/index.html",
    title: "CompTIA A+ Core 1",
    code: "220-1201",
    status: "ready",
    blurb: "438 original practice questions, a Repair Bench with 18 tickets, 14 hands-on labs, 40 tasks and 16 troubleshooting cases.",
    saveKey: "aplus1-220-1201-v1",
    examId: "aplus-core1-220-1201",
    ports: { 1: 3, 2: 8, 3: 8, 4: 2, 5: 6 },
    weights: { 1: 13, 2: 23, 3: 25, 4: 11, 5: 28 }
  },
  {
    id: "a-plus-core2-220-1202",
    path: "exams/a-plus-core2-220-1202/index.html",
    title: "CompTIA A+ Core 2",
    code: "220-1202",
    status: "ready",
    blurb: "546 original practice questions, a Help Desk with 15 tickets, 23 Windows and Linux labs, 45 tasks and 16 troubleshooting cases.",
    saveKey: "aplus2-220-1202-v1",
    examId: "aplus-core2-220-1202",
    ports: { 1: 11, 2: 11, 3: 4, 4: 10 },
    weights: { 1: 28, 2: 28, 3: 23, 4: 21 }
  },
  {
    id: "security-plus-sy0-801",
    path: "exams/security-plus-sy0-801/index.html",
    title: "CompTIA Security+",
    code: "SY0-801",
    status: "ready",
    blurb: "524 original practice questions, an Incident Desk with 14 attacks to stop, 13 hands-on labs, 61 tasks and 18 security cases.",
    saveKey: "secplus-sy0-801-v1",
    ports: { 1: 3, 2: 6, 3: 4, 4: 8, 5: 6 },
    weights: { 1: 16, 2: 24, 3: 19, 4: 27, 5: 14 }
  }
];
