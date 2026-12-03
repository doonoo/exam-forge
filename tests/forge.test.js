// Exam Forge engine v1: headless test for any data-driven exam page (A+ Core 1, Core 2, ...).
// Usage: node tests/forge.test.js exams/<exam>/index.html [more pages...]
// Validates the EXAM content, renders every screen and plays every mode. Exits non-zero on failure.
const fs = require("fs"), path = require("path");
const files = process.argv.slice(2);
if (!files.length) files.push(...["a-plus-core1-220-1201", "a-plus-core2-220-1202"].map(d => path.join(__dirname, "..", "exams", d, "index.html")).filter(fs.existsSync));

function runPage(file) {
  const html = fs.readFileSync(file, "utf8");
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  if (blocks.length < 2) throw new Error("expected data + engine <script> blocks");
  const src = blocks.join("\n").replace(/hud\(\);home\(\);\s*$/, "");
  const vals = {}, els = {}, store = {};
  const mkEl = id => ({ id, innerHTML: "", textContent: "", style: {}, disabled: false, dataset: {}, scrollHeight: 0,
    focus() {}, select() {}, setSelectionRange() {}, get value() { return vals[id] || ""; }, set value(v) { vals[id] = v; },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } } });
  const ctx = {
    document: { getElementById: id => els[id] || (els[id] = mkEl(id)), addEventListener() {}, querySelector: () => mkEl(), querySelectorAll: () => [], documentElement: { classList: { toggle() {} } }, createElement: () => ({ click() {}, style: {} }), body: { appendChild() {}, removeChild() {} } },
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
    window: { scrollTo() {}, claude: { use: async n => n === "downloads" ? { save: async () => ({ status: "saved" }) } : null } },
    navigator: { clipboard: { writeText: async () => {} } },
    setInterval: () => 1, clearInterval() {}, setTimeout: f => { Promise.resolve().then(f); return 1; }, clearTimeout() {},
    btoa: s => Buffer.from(s, "binary").toString("base64"), atob: s => Buffer.from(s, "base64").toString("binary"),
    URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} }, Blob: class { constructor(p) { this.p = p; } },
    console, els, vals, store };
  const ok = (c, msg) => { if (!c) throw new Error(path.basename(path.dirname(file)) + ": " + msg); };
  const run = new Function(...Object.keys(ctx), "ok", src + `
  return (async () => {
    const app = document.getElementById("app");
    const ans = (q, right) => { if (q.multi) { (right ? q.cs : q.opts.map((o, i) => i).filter(i => !q.cs.includes(i)).slice(0, q.cs.length)).forEach(j => answer(j)); submitMulti(); }
      else answer(right ? q.cs[0] : q.opts.findIndex((o, i) => !q.cs.includes(i))); };
    const playRound = (kind, arg, rightP) => { startRound(kind, arg); ok(R && R.qs.length, kind + " round has questions"); let n = 0;
      while (R && !R.nav && n < 200) { const q = R.qs[R.i]; ok(q && q.prompt && q.opts && q.opts.length >= 2, kind + " question renders");
        ok(app.innerHTML.includes("opt"), kind + " options rendered"); ans(q, Math.random() < rightP); ok(q.answered, kind + " graded");
        const fb = document.getElementById("after").innerHTML; ok(/Correct|Not quite/.test(fb), kind + " feedback shown"); if (!q.ok) ok(fb.includes("Why the other answers"), kind + " WHY shown on a miss");
        if (R.endless && n >= 12) { quitRound(); break; } const last = !R.endless && R.i >= R.qs.length - 1; nextQ(); n++;
        if (last) { ok(/%|correct/i.test(app.innerHTML), kind + " results screen"); break; } } };

    // ---------- content validation ----------
    ok(EXAM.id && EXAM.key && EXAM.codePrefix && EXAM.title, "EXAM header");
    const objIds = EXAM.objs.map(o => o[0]);
    ok(new Set(objIds).size === objIds.length, "duplicate objective id");
    let wsum = 0; for (const k in EXAM.domains) wsum += EXAM.domains[k][1]; ok(wsum === 100, "domain weights sum to 100 (got " + wsum + ")");
    objIds.forEach(o => { ok(EXAM.domains[o.split(".")[0]], "domain for " + o); const L = EXAM.lessons[o];
      ok(L && L.sum && L.k && L.k.length >= 3, "lesson for " + o); ok(EXAM.qs.some(q => q[0] === o), "written questions for " + o); });
    const seen = new Set(); let longest = 0, single = 0;
    EXAM.qs.forEach((q, i) => { const [o, p, ex, c, w, e, why] = q, tag = "q" + i + " (" + o + ")";
      ok(objIds.includes(o), tag + " objective exists"); ok(typeof p === "string" && p.length > 20, tag + " prompt");
      ok(!seen.has(p), tag + " duplicate prompt"); seen.add(p);
      const cs = [].concat(c); ok(cs.length >= 1 && Array.isArray(w) && w.length >= 2, tag + " options");
      ok(new Set([...cs, ...w]).size === cs.length + w.length, tag + " duplicate option");
      ok(Array.isArray(why) && why.length === w.length && why.every(x => x && x.length > 10), tag + " WHY for every wrong option");
      ok(e && e.length >= 80, tag + " explanation");
      ok(!/\\(Choose (two|three)/.test(p), tag + " prompt must not hard-code (Choose two)");
      if (!Array.isArray(c)) { single++; if (c.length > Math.max(...w.map(s => s.length))) longest++; } });
    const lp = longest / single; ok(lp <= 0.4, "answer-length balance: correct option is longest in " + Math.round(lp * 100) + "% of questions (max 40%)");
    EXAM.sims.forEach(s => { ok(s.id && s.title && s.obj && s.pairs.length >= (s.n || 5), "sim " + s.id + " pairs");
      ok(new Set(s.pairs.map(p => p[0])).size === s.pairs.length, "sim " + s.id + " duplicate row"); ok(objIds.includes(s.obj), "sim " + s.id + " objective"); });
    ok(new Set(EXAM.acr.map(a => a[0])).size === EXAM.acr.length, "duplicate acronym");
    const TL = EXAM.tools || []; ok(new Set(TL.map(t => t[0])).size === TL.length && new Set(TL.map(t => t[1])).size === TL.length, "tools unique");
    TL.forEach(t => ok(objIds.includes(t[2]) && /^[a-z]/.test(t[1]), "tool " + t[0] + " objective and lowercase purpose"));
    if (TL.length) for (let i = 0; i < 20; i++) { const q = genTool(); ok(q.opts.length === 4 && new Set(q.opts).size === 4, "genTool makes 4 distinct options"); }
    ok(new Set(EXAM.ports.map(p => p[0] + p[2])).size === EXAM.ports.length, "duplicate port");
    ok(EXAM.questions && EXAM.minutes && EXAM.pass, "exam format");

    // ---------- screens ----------
    hud(); home(); ok(app.innerHTML.includes(EXAM.title) || app.innerHTML.includes(EXAM.code), "home renders");
    practiceSetup(); ok(app.innerHTML.length > 200, "practice setup");
    studyHome(); ok(app.innerHTML.length > 200, "study home");
    objIds.forEach(o => { studyObj(o); ok(app.innerHTML.includes(o), "lesson " + o + " renders"); });
    toggleStudied(objIds[0]); ok(S.studied && S.studied[objIds[0]], "toggle studied");
    progressScreen(); ok(app.innerHTML.length > 200, "progress screen");
    fcHome(); ok(app.innerHTML.length > 100, "flashcard home"); simList(); ok(app.innerHTML.length > 100, "sim list");
    saveScreen(); ok(app.innerHTML.includes(EXAM.codePrefix) || app.innerHTML.includes("backup"), "save screen");

    // ---------- modes ----------
    for (let i = 0; i < 5; i++) { const q = genQ({}); ok(q && q.opts.length >= 2 && q.cs.length >= 1, "genQ"); ok(q.cs.every(j => j < q.opts.length), "genQ answer index"); }
    playRound("practice", undefined, .5);
    playRound("quick", undefined, .5);
    objIds.forEach(o => playRound("obj", o, .3));
    playRound("boss", undefined, .9);
    playRound("rapid", undefined, .7);
    ok(S.miss.length > 0, "missed questions are collected");
    S.miss.forEach(m => m.due = 0); playRound("review", undefined, 1);

    // mock: 3 PBQs + written, flag, review, submit
    startRound("mock"); ok(R.nav && R.qs.length === EXAM.questions, "mock has " + EXAM.questions + " items (got " + R.qs.length + ")");
    ok(R.qs.filter(q => q.pbq).length === 3, "mock has 3 PBQs");
    const d = {}; R.qs.filter(q => !q.pbq).forEach(q => d[q.d] = (d[q.d] || 0) + 1);
    ok(Object.keys(d).length === Object.keys(EXAM.domains).length, "mock covers every domain");
    R.qs.forEach((q, i) => { navGo(i); ok(app.innerHTML.length > 100, "mock item " + i + " renders");
      if (q.lab) { ok(app.innerHTML.includes("lbscreen"), "lab PBQ renders its console"); const sol = q.L.solution; if (q.L.term) { sol.slice(0, Math.ceil(sol.length / 2)).forEach(x => x === "@elevate" ? (q.st.admin || termElevate()) : termRun(x)); } else sol.slice(0, Math.ceil(sol.length / 2)).forEach(([id, v]) => labSet(id, v)); ok(qDone(q), "lab PBQ counts as answered after a change"); (q.L.panels || []).forEach((p, t) => { labTab(t); ok(app.innerHTML.includes(esc(p.name)), "lab PBQ tab " + p.name); }); }
      else if (q.pbq) q.data.rows.forEach((r, j) => pbqSet(j, j % 2 ? r.a : q.data.choices[0]));
      else if (i % 9) { (Math.random() < .75 ? q.cs : q.opts.map((o, k) => k).filter(k => !q.cs.includes(k)).slice(0, q.cs.length)).forEach(j => answer(j)); } });
    navFlag(); navReview(); ok(app.innerHTML.length > 100, "mock review grid");
    navSubmitAsk(1); ok(document.getElementById("modal").innerHTML.includes("Submit"), "submit modal");
    endRound(); ok(R.graded, "mock graded"); ok(R.qs.filter(q => q.pbq).every(q => q.credit >= 0 && q.rowRes), "PBQs graded with partial credit");
    if ((EXAM.labs || []).length) { const lq = R.qs.find(q => q.lab); ok(lq, "mock includes a hands-on lab PBQ"); ok(lq.credit > 0 && lq.credit < 1, "lab PBQ gets partial credit (" + lq.credit + ")");
      ok(app.innerHTML.includes("Practice this lab") && app.innerHTML.includes("Solution"), "mock results show the lab solution"); }
    ok(/\\b\\d{3}\\b/.test(app.innerHTML), "scaled score shown");

    // sims
    EXAM.sims.forEach(s => { startSim(s.id); SM.data.rows.forEach((r, i) => vals["p" + i] = r.a); submitSim(); ok(S.simBest[s.id] === 100, "sim " + s.id + " perfect score"); });
    // hands-on labs
    if ((EXAM.labs || []).length) {
      home(); ok(app.innerHTML.includes("Hands-On Labs"), "home lists labs"); labList(); ok(EXAM.labs.every(L => app.innerHTML.includes(esc(L.title))), "lab hub lists every lab");
      ok(new Set(EXAM.labs.map(L => L.id)).size === EXAM.labs.length, "lab ids unique");
      EXAM.labs.forEach((L, li) => { const F = labFields(L), ids = F.map(f => f.id); ok(new Set(ids).size === ids.length, "lab " + L.id + " field ids unique");
        ok(objIds.includes(L.obj) && (L.also || []).every(o => objIds.includes(o)), "lab " + L.id + " objectives exist"); ok(L.tasks.length >= 3 && L.hints.length >= 2 && L.wrap, "lab " + L.id + " tasks/hints/wrap");
        if (!L.term) L.solution.forEach(([id]) => ok(ids.includes(id), "lab " + L.id + " solution field " + id + " exists"));
        F.filter(f => f.type === "select").forEach(f => ok(f.opts.map(optV).includes(labState(L)[f.id]), "lab " + L.id + " select " + f.id + " init is an option"));
        if (!L.term) L.solution.forEach(([id, v]) => { const f = F.find(x => x.id === id); if (f.type === "select") ok(f.opts.map(optV).includes(v), "lab " + L.id + " solution value for " + id + " is an option"); });
        ok(labChecks(L, labState(L)).some(r => !r[1]), "lab " + L.id + " isn't solved at the start");
        startLab(L.id); (L.panels || []).forEach((p, t) => { labTab(t); ok(app.innerHTML.includes("lbscreen"), "lab " + L.id + " tab " + t + " renders"); });
        labCheck(); ok(!S.labs[L.id] && LB.msg.includes("requirements met"), "lab " + L.id + " partial check reported");
        if (li % 2) { labHint(); labShowSol(); ok(app.innerHTML.includes("Solution"), "lab " + L.id + " solution shown"); labApply(); ok(S.labs[L.id] && S.labs[L.id].stars === 1, "lab " + L.id + " solved via solution = 1 star"); }
        else if (L.term) { L.solution.forEach(x => { if (x === "@elevate") { if (!LB.st.admin) termElevate(); } else termRun(x); }); ok(app.innerHTML.includes("nlterm") || S.labs[L.id], "terminal renders");
          ok(S.labs[L.id] && S.labs[L.id].stars === 3, "terminal lab " + L.id + " solved by typing its solution = 3 stars: " + labChecks(L, LB.st).filter(r => !r[1]).map(r => r[0]).join("; ")); }
        else { L.solution.forEach(([id, v]) => labSet(id, v, typeof v === "string")); const res = labChecks(L, LB.st); ok(res.every(r => r[1]), "lab " + L.id + " own solution passes: " + res.filter(r => !r[1]).map(r => r[0]).join("; "));
          labCheck(); ok(S.labs[L.id] && S.labs[L.id].stars === 3, "lab " + L.id + " solved unaided = 3 stars"); }
        const sol = labState(L); if (L.term) labRunSolution(L, sol); else L.solution.forEach(([id, v]) => sol[id] = v); ok(labChecks(L, sol).every(r => r[1]), "lab " + L.id + " solution passes every task: " + labChecks(L, sol).filter(r => !r[1]).map(r => r[0]).join("; "));
        (L.panels || []).forEach(p => p.fields.filter(f => f.type === "calc").forEach(f => ok(typeof f.fn(sol) === "string" && typeof f.fn(labState(L)) === "string", "lab " + L.id + " calc renders"))); });
      ok(S.ach.tech || EXAM.labs.length < 5, "Bench Pro achievement after 5 labs");
      // wrong configs are rejected
      const tryBad = (id, edits, taskIdx) => { const L = labById(id), s = labState(L); L.solution.forEach(([k, v]) => s[k] = v); Object.assign(s, edits); ok(!labChecks(L, s)[taskIdx][1], "lab " + id + " rejects " + JSON.stringify(edits)); };
      if (labById("uefi")) { tryBad("uefi", { bootmode: "Legacy (CSM)" }, 1); tryBad("uefi", { sata: "RAID (Intel RST)" }, 6); tryBad("uefi", { usbboot: true }, 4); }
      if (labById("build")) { tryBad("build", { board: "MSI Z890 Tomahawk (LGA 1851, ATX, DDR5 DIMM, 3× M.2 NVMe)" }, 0); tryBad("build", { ram: "64 GB (2×32 GB) DDR5-5600 SODIMM" }, 1); tryBad("build", { psu: "750 W 80 PLUS Bronze (2× 8-pin PCIe only)" }, 4); tryBad("build", { case: "Mini-ITX small form factor case" }, 2);
        const L = labById("build"), s = labState(L); Object.assign(s, { cpu: "Intel Core Ultra 7 265K (LGA 1851, 20 cores, 125 W)", board: "MSI Z890 Tomahawk (LGA 1851, ATX, DDR5 DIMM, 3× M.2 NVMe)", ram: "64 GB (2×32 GB) DDR5-6000 DIMM", disk: "2 TB M.2 NVMe PCIe 4.0 SSD", psu: "850 W 80 PLUS Gold ATX 3.1 (1× 12V-2x6)", case: "Mid-tower ATX case (fits ATX, Micro-ATX, Mini-ITX)" }); ok(labChecks(L, s).every(r => r[1]), "build lab accepts the Intel path"); }
      if (labById("soho")) { tryBad("soho", { sec: "WPA2-Personal (TKIP)" }, 4); tryBad("soho", { resip: "192.168.1.1" }, 7); tryBad("soho", { guestiso: false }, 6); }
      if (labById("raid")) { tryBad("raid", { level: "RAID 5" }, 0); tryBad("raid", { b6: true }, 2); tryBad("raid", { b5: false }, 1); }
      if (labById("ipfix")) { tryBad("ipfix", { ip: "10.20.30.25" }, 1); tryBad("ipfix", { gw: "10.20.31.1" }, 3); tryBad("ipfix", { dns2: "8.8.8.8" }, 4);
        const L = labById("ipfix"), s = labState(L); L.solution.forEach(([k, v]) => s[k] = v); const out = L.panels[1].fields[1].fn(s); ok(/Reply from 1\.1\.1\.1/.test(out) && /Address: 10\.20\.30\.40/.test(out), "ipfix test output works when fixed");
        ok(/conflict/i.test(L.panels[1].fields[1].fn(labState(L))), "ipfix shows the IP conflict at the start"); }
      if (labById("vm")) { tryBad("vm", { net: "Bridged" }, 3); tryBad("vm", { ram: "16 GB" }, 1); }
      if (labById("mfp")) { tryBad("mfp", { ip: "192.168.20.150" }, 0); tryBad("mfp", { path: "\\\\fs02\\scans" }, 5); }
      if (labById("ntfs")) { tryBad("ntfs", { inherit: true }, 2); tryBad("ntfs", { share: "Read" }, 0); tryBad("ntfs", { nFinance: "Full Control", share: "Full Control" }, 0); }
      if (labById("malware")) { const L = labById("malware"), s = labState(L); L.solution.forEach(([k, v]) => s[k] = v); [s.s1, s.s2] = [s.s2, s.s1]; ok(!labChecks(L, s)[0][1], "malware lab rejects swapped first steps"); }
      if (labById("linux")) { tryBad("linux", { tr: true, tx: true }, 1); tryBad("linux", { hosts: "intranet.corp 10.0.5.20" }, 2); }
      if (labById("backup")) { tryBad("backup", { offsite: "USB drive kept in the same office" }, 2); tryBad("backup", { nightly: "Differential" }, 1); }
      if (labById("winsec")) { tryBad("winsec", { uac: "Never notify" }, 6); tryBad("winsec", { tleeExp: "Never" }, 3); }
      const runT = (id, cmds) => { const L = labById(id), s = labState(L); cmds.forEach(x => x === "@elevate" ? (s.admin = true, s.cwd = "C:\\Windows\\system32") : termExec(s, x)); return labChecks(L, s); };
      if (labById("t1-disk")) { const r = runT("t1-disk", ["@elevate", "chkdsk D: /r", "robocopy D:\\Projects \\\\fs01\\backup\\Projects /E"]); ok(!r[2][1], "t1-disk: repair before backup is flagged"); }
      if (labById("t1-wifi")) { const r = runT("t1-wifi", ["netsh wlan connect name=Cafe-Guest", "ping 192.168.10.1"]); ok(!r[3][1], "t1-wifi: joining the cafe network is flagged"); }
      if (labById("t1-spool")) { const r = runT("t1-spool", ["@elevate", "del C:\\Windows\\System32\\spool\\PRINTERS\\*.*"]); ok(!r[2][1], "t1-spool: files stay locked while the spooler runs"); }
      if (labById("t1-static")) { const r = runT("t1-static", ["@elevate", 'netsh interface ip set address "Ethernet" static 192.168.10.21 255.255.255.0 192.168.10.1']); ok(!r[0][1], "t1-static: a taken address is rejected"); }
      if (labById("t-diskpart")) { const r = runT("t-diskpart", ["@elevate", "diskpart", "select disk 0", "clean"]); ok(!r[4][1], "t-diskpart: wiping the system disk is flagged"); }
      if (labById("phone")) { tryBad("phone", { wifi: "CORP-GUEST (WPA2-Personal)" }, 0); tryBad("phone", { lock: "4-digit PIN" }, 2); }
      // labs appear where you study
      studyObj(EXAM.labs[0].obj); ok(app.innerHTML.includes("startLab("), "study page links its lab");
      PF.dom = String(domOf(EXAM.labs[0].obj)); PF.obj = ""; practiceSetup(); ok(app.innerHTML.includes("Labs for this selection"), "practice setup lists labs"); PF.dom = "all";
      startRound("obj", EXAM.labs[0].obj); const q0 = R.qs[0]; ans(q0, false); ok(q0.answered && !q0.ok, "wrong answer graded");
      ok(document.getElementById("after").innerHTML.includes("Hands-on practice"), "missed question suggests a lab"); quitRound();
    }
    // troubleshooting cases
    if ((EXAM.cases || []).length) {
      ok(new Set(EXAM.cases.map(c => c.id)).size === EXAM.cases.length, "case ids unique");
      EXAM.cases.forEach(c => { ok(objIds.includes(c.obj) && (c.also || []).every(o => objIds.includes(o)), "case " + c.id + " objectives"); ok(c.steps.length >= 3 && c.wrap, "case " + c.id + " has 3+ steps and a wrap-up");
        c.steps.forEach((s, i) => { ok(s.o.length >= 3 && s.o.filter(o => o[1]).length === 1, "case " + c.id + " step " + i + " has exactly one good option"); ok(s.o.every(o => o[2] && o[2].length > 10), "case " + c.id + " step " + i + " feedback for every option"); }); });
      home(); ok(app.innerHTML.includes("Troubleshooting Cases"), "home lists cases"); caseList(); ok(EXAM.cases.every(c => app.innerHTML.includes(esc(c.title))), "case list shows every case");
      EXAM.cases.forEach((c, ci) => { startCase(c.id); c.steps.forEach((s, i) => { ok(app.innerHTML.includes("Decision " + (i + 1)), "case " + c.id + " shows decision " + (i + 1));
          if (ci === 0) { const bad = s.o.findIndex(o => !o[1]); casePick(bad); ok(CS.miss === i + 1 && CS.i === i, "wrong pick stays on step"); }
          casePick(s.o.findIndex(o => o[1])); });
        ok(CS.done && S.cases[c.id], "case " + c.id + " closes"); ok(S.cases[c.id].stars === (ci === 0 ? (c.steps.length <= 2 ? 2 : 1) : 3), "case " + c.id + " stars"); });
      ok(EXAM.cases.length < 5 || S.ach.detective, "Detective achievement");
      studyObj(EXAM.cases[0].obj); ok(app.innerHTML.includes("startCase("), "study page links cases");
    }
    // flashcards
    for (const id in decks()) { startFC(id, true); for (let i = 0; i < 6 && FC.cards[FC.i]; i++) { flipFC(); rateFC(i % 3 !== 0); } }
    ok(Object.keys(S.fc).length > 10, "flashcard SRS records");

    // backup round trip
    const xp = S.xp; ok(xp > 0, "xp earned"); const code = backupCode(); ok(code.startsWith(EXAM.codePrefix + ":"), "backup prefix");
    const back = parseBackup(code); ok(back.xp === xp, "backup round trip");
    let bad = false; try { parseBackup("NOPE:xyz"); } catch (e) { bad = true; } ok(bad, "invalid backup rejected");
    saveScreen(); vals.rcode = code; S.xp = 0; restoreAsk(); doRestore(); ok(S.xp === xp, "restore brings progress back");
    save(); ok(store[EXAM.key], "saved under " + EXAM.key);
    home(); return { q: EXAM.qs.length, objs: objIds.length, sims: EXAM.sims.length + " sims, " + (EXAM.labs || []).length + " labs, " + (EXAM.cases || []).length + " cases", xp: S.xp };
  })();`);
  return run(...Object.values(ctx), ok);
}

(async () => {
  for (const f of files) { const r = await runPage(f); console.log("✔ " + path.basename(path.dirname(f)) + ": " + r.q + " questions, " + r.objs + " objectives, " + r.sims + ", all modes played"); }
  console.log("ALL TESTS PASSED");
})().catch(e => { console.error("FAIL: " + (e && e.stack || e)); process.exit(1); });
