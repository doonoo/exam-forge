// Exam Forge engine v1: headless test for any data-driven exam page (A+ Core 1, Core 2, ...).
// Usage: node tests/forge.test.js exams/<exam>/index.html [more pages...]
// Validates the EXAM content, renders every screen and plays every mode. Exits non-zero on failure.
const fs = require("fs"), path = require("path");
const files = process.argv.slice(2);
if (!files.length) files.push(...["a-plus-core1-220-1201"].map(d => path.join(__dirname, "..", "exams", d, "index.html")).filter(fs.existsSync));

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
      if (q.pbq) q.data.rows.forEach((r, j) => pbqSet(j, j % 2 ? r.a : q.data.choices[0]));
      else if (i % 9) { (Math.random() < .75 ? q.cs : q.opts.map((o, k) => k).filter(k => !q.cs.includes(k)).slice(0, q.cs.length)).forEach(j => answer(j)); } });
    navFlag(); navReview(); ok(app.innerHTML.length > 100, "mock review grid");
    navSubmitAsk(1); ok(document.getElementById("modal").innerHTML.includes("Submit"), "submit modal");
    endRound(); ok(R.graded, "mock graded"); ok(R.qs.filter(q => q.pbq).every(q => q.credit >= 0 && q.rowRes), "PBQs graded with partial credit");
    ok(/\\b\\d{3}\\b/.test(app.innerHTML), "scaled score shown");

    // sims
    EXAM.sims.forEach(s => { startSim(s.id); SM.data.rows.forEach((r, i) => vals["p" + i] = r.a); submitSim(); ok(S.simBest[s.id] === 100, "sim " + s.id + " perfect score"); });
    // flashcards
    for (const id in decks()) { startFC(id, true); for (let i = 0; i < 6 && FC.cards[FC.i]; i++) { flipFC(); rateFC(i % 3 !== 0); } }
    ok(Object.keys(S.fc).length > 10, "flashcard SRS records");

    // backup round trip
    const xp = S.xp; ok(xp > 0, "xp earned"); const code = backupCode(); ok(code.startsWith(EXAM.codePrefix + ":"), "backup prefix");
    const back = parseBackup(code); ok(back.xp === xp, "backup round trip");
    let bad = false; try { parseBackup("NOPE:xyz"); } catch (e) { bad = true; } ok(bad, "invalid backup rejected");
    saveScreen(); vals.rcode = code; S.xp = 0; restoreAsk(); doRestore(); ok(S.xp === xp, "restore brings progress back");
    save(); ok(store[EXAM.key], "saved under " + EXAM.key);
    home(); return { q: EXAM.qs.length, objs: objIds.length, sims: EXAM.sims.length, xp: S.xp };
  })();`);
  return run(...Object.values(ctx), ok);
}

(async () => {
  for (const f of files) { const r = await runPage(f); console.log("✔ " + path.basename(path.dirname(f)) + ": " + r.q + " questions, " + r.objs + " objectives, " + r.sims + " sims, all modes played"); }
  console.log("ALL TESTS PASSED");
})().catch(e => { console.error("FAIL: " + (e && e.stack || e)); process.exit(1); });
