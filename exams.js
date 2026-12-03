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
    blurb: "Study guide for all 27 objectives, 250 original practice questions, 8 hands-on labs (UEFI setup, PC build, SOHO router, phone setup, printer, sandbox VM, RAID, IPv4 fix), 10 PBQ sims, flashcards and a 90-question mock exam with a lab PBQ.",
    saveKey: "aplus1-220-1201-v1"
  },
  {
    id: "a-plus-core2-220-1202",
    path: "exams/a-plus-core2-220-1202/index.html",
    title: "CompTIA A+ Core 2",
    code: "220-1202",
    status: "ready",
    blurb: "Study guide for all 36 objectives, 250 original practice questions, 8 hands-on labs (Windows hardening, NTFS and share permissions, malware cleanup, client networking, MDM policy, browser security, backups, Linux permissions), 10 PBQ sims, tool and acronym flashcards and a 90-question mock exam.",
    saveKey: "aplus2-220-1202-v1"
  }
  // { id: "security-plus-sy0-701", path: "exams/security-plus-sy0-701/index.html", title: "CompTIA Security+", code: "SY0-701", status: "planned", blurb: "..." }
];
