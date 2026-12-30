// Exam Forge engine 2: headless test for every exam page.
// Usage: node tests/forge.test.js exams/<exam>/index.html [more pages...]
// Validates the EXAM content, renders every screen and plays every mode. Exits non-zero on failure.
const fs = require("fs"), path = require("path");
// checks that run inside the page: the ticket lab, the labs page and the Subnet Walkthrough, then content, exam tools, pausing, music...
const shared = ["ticketlab.page.js", "engine.page.js", "shell.page.js", "console.page.js"].map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
const files = process.argv.slice(2);
if (!files.length) files.push(...["network-plus-n10-009", "a-plus-core1-220-1201", "a-plus-core2-220-1202", "security-plus-sy0-801"].map(d => path.join(__dirname, "..", "exams", d, "index.html")));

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
    console, els, vals, store, giveaways: require("./giveaways.js") };
  const ok = (c, msg) => { if (!c) throw new Error(path.basename(path.dirname(file)) + ": " + msg); };
  const run = new Function(...Object.keys(ctx), "ok", src + "\n" + shared + `
  return (async () => {
    const app = document.getElementById("app");
    const ans = (q, right) => { if (q.multi) { (right ? q.cs : q.opts.map((o, i) => i).filter(i => !q.cs.includes(i)).slice(0, q.cs.length)).forEach(j => answer(j)); submitMulti(); }
      else answer(right ? q.cs[0] : q.opts.findIndex((o, i) => !q.cs.includes(i))); };
    if (EXAM.portInfo && EXAM.ports) for (let k = 0; k < 80; k++) { const q = genPort(); ok(q.why.length === q.w.length && q.why.every(y => y.length >= 40 && /not this (protocol|port)\./.test(y)), "port question explains every wrong option in detail: " + q.key); }
    const playRound = (kind, arg, rightP) => { startRound(kind, arg); ok(R && R.qs.length, kind + " round has questions"); let n = 0;
      while (R && !R.nav && n < 200) { const q = R.qs[R.i]; ok(q && q.prompt && q.opts && q.opts.length >= 2, kind + " question renders");
        ok(app.innerHTML.includes("opt"), kind + " options rendered"); ans(q, Math.random() < rightP); ok(q.answered, kind + " graded");
        const fb = app.innerHTML; ok(/Correct|Not quite/.test(fb), kind + " feedback shown"); ok(fb.includes(q.ex), kind + " explanation shown"); if (q.why && !q.tf) ok(q.w.every((w, k) => fb.includes(q.why[k])), kind + " WHY shown after every answer, right or wrong"); if (!q.ok && !q.tf && q.pick.length) ok(fb.includes("Your pick"), kind + " WHY marks the option you picked");
        if (R.endless && n >= 12) { quitRound(); break; } const last = !R.endless && R.i >= R.qs.length - 1; nextQ(); n++;
        if (last) { ok(/%|correct/i.test(app.innerHTML), kind + " results screen"); break; } } };

    // ---------- content validation ----------
    // achievements: unique ids and unique labels (saved awards are keyed by id)
    { const ids = ACH.map(a => a[0]), names = ACH.map(a => a[1]);
      ids.forEach((x, i) => ok(ids.indexOf(x) === i, "duplicate achievement id " + x));
      names.forEach((x, i) => ok(names.indexOf(x) === i, "duplicate achievement label " + x)); }
    // quests: qev with no count adds 1, and a NaN count from an old save is repaired
    if (typeof qev === "function") { const Q = questsToday(); Q.list.forEach(q => { q.n = 0; });
      const qq = { id: "case_t", g: 2, t: "t", n: 0 }; Q.list.push(qq); qev("case_t"); ok(qq.n === 1, "qev without a count adds 1 (Config/Network Lab case quest)");
      Q.list.forEach(q => ok(Number.isFinite(q.n), "quest count is a number after qev"));
      qq.n = NaN; questsToday(); ok(qq.n === 0, "NaN quest count repaired on load");
      Q.list.pop(); Q.list.forEach(q => { q.n = 0; }); }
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
      if (EXAM.minExplWords) ok(e.split(" ").filter(Boolean).length >= EXAM.minExplWords, tag + " explanation has at least " + EXAM.minExplWords + " words");
      ok(!/\\(Choose (two|three)/.test(p), tag + " prompt must not hard-code (Choose two)");
      if (!Array.isArray(c)) { single++; if (c.length > Math.max(...w.map(s => s.length))) longest++; } });
    if (EXAM.minMulti) ok(EXAM.qs.filter(q => Array.isArray(q[3])).length >= EXAM.minMulti, "at least " + EXAM.minMulti + " Choose-two questions");
    if (EXAM.minExhibits) ok(EXAM.qs.filter(q => q[2]).length >= EXAM.minExhibits, "at least " + EXAM.minExhibits + " exhibit questions");
    if (EXAM.requireChk) objIds.forEach(o => { const C = EXAM.lessons[o].chk; ok(Array.isArray(C) && C.length >= 5, "official checklist for " + o);
      C.forEach((it, j) => ok(Array.isArray(it) && it[0] && it[1] && it[1].length > 15, "checklist item " + o + "#" + j + " has a title and description")); });
    // giveaways (tests/giveaways.js): echo/number/silly must be 0 (an exam may set a temporary echo/silly cap); single-word echoes are capped by EXAM.maxSingleEcho
    { const G = giveaways(EXAM.qs), cap = EXAM.maxGiveaways || 0;
      ok(G.silly.length <= (EXAM.maxSilly || 0), "wrong options that rule themselves out: " + G.silly.length + " (max " + (EXAM.maxSilly || 0) + "): " + G.silly.join(", "));
      ok(G.echo.length <= cap, "giveaway questions (correct option echoes the stem): " + G.echo.length + " (max " + cap + "): " + G.echo.join("; "));
      ok(!G.number.length, "a number from the prompt reappears only in the correct option (like 6 GHz -> Wi-Fi 6E): " + G.number.join("; "));
      ok(!G.lone.length, "the correct option is the only one repeating any key word from the prompt: " + G.lone.join("; "));
      const sc = EXAM.maxSingleEcho || 0;
      ok(G.single.length <= sc, "correct option is the only one repeating a key word from the prompt: " + G.single.length + " (max " + sc + "; give these near-miss wrong options and lower EXAM.maxSingleEcho): " + G.single.join("; "));
      if (G.single.length < sc) console.log("  note: " + EXAM.id + " has " + G.single.length + " single-word echoes; lower EXAM.maxSingleEcho to " + G.single.length); }
    const lp = longest / single; ok(lp <= 0.4, "answer-length balance: correct option is longest in " + Math.round(lp * 100) + "% of questions (max 40%)");
    EXAM.sims.forEach(s => { ok(s.id && s.title && s.obj && (s.build || s.pairs.length >= (s.n || 5)), "sim " + s.id + " pairs"); ok(s.desc && simBuild(s).inst, "sim " + s.id + " says what it is and what to do");
      ok(new Set(s.pairs.map(p => p[0])).size === s.pairs.length, "sim " + s.id + " duplicate row"); ok(objIds.includes(s.obj), "sim " + s.id + " objective"); ok(s.pairs.every(p => p[0] && p[1] && p[2] && p[2].length > 10), "sim " + s.id + " has a reason for every row");
      for (let k = 0; k < (s.build ? 40 : 6); k++) { const d = simBuild(s); ok(d.rows.length >= 4 && d.rows.every(r => r.w && d.choices.includes(r.a)) && new Set(d.choices).size === d.choices.length && new Set(d.rows.map(r => r.l)).size === d.rows.length, "sim " + s.id + " deals a complete board"); } });
    ok(new Set(EXAM.sims.map(s => s.id)).size === EXAM.sims.length && new Set(EXAM.sims.map(s => s.title)).size === EXAM.sims.length, "sim ids and titles unique");
    objIds.forEach(o => ok(EXAM.sims.some(s => s.obj === o), "at least one task board for " + o));
    ok(new Set(EXAM.acr.map(a => a[0])).size === EXAM.acr.length, "duplicate acronym");
    const TL = EXAM.tools || []; ok(new Set(TL.map(t => t[0])).size === TL.length && new Set(TL.map(t => t[1])).size === TL.length, "tools unique");
    TL.forEach(t => ok(objIds.includes(t[2]) && /^[a-z]/.test(t[1]), "tool " + t[0] + " objective and lowercase purpose"));
    if (TL.length) for (let i = 0; i < 600; i++) { const q = genTool(); ok(q.opts.length === 4 && new Set(q.opts).size === 4, "genTool makes 4 distinct options"); }
    ok(new Set(EXAM.ports.map(p => p[0] + p[2])).size === EXAM.ports.length, "duplicate port");
    ok(EXAM.questions && EXAM.minutes && EXAM.pass, "exam format");

    // ---------- screens ----------
    hud(); home(); ok(app.innerHTML.includes(EXAM.title) || app.innerHTML.includes(EXAM.code), "home renders");
    practiceSetup(); ok(app.innerHTML.length > 200, "practice setup"); ok(app.innerHTML.includes("chipt on") && app.innerHTML.includes("Question type") && app.innerHTML.includes("Exam-style only"), "practice setup uses chips like Network+");
    PF.type = "exam"; for (let i = 0; i < 40; i++) { const q = genQ(PF); ok(q.exhibit || q.multi, "exam-style practice gives exhibits or Choose-two"); }
    PF.type = "written"; for (let i = 0; i < 60; i++) ok(/^q\\d/.test(genQ(PF).key), "written practice gives no drills");
    PF.type = "drills"; practiceSetup(); for (let i = 0; i < 20; i++) ok(!/^q\\d/.test(genQ(PF).key), "drills practice gives only drills"); PF.type = "mixed";
    // topics: any number of objectives and domains together
    { const [o1, o2, o3] = [objIds[0], objIds[1], objIds[objIds.length - 1]], dk = Object.keys(DOMS), od = d => objsOf(d).map(x => x[0]), sel = () => (app.innerHTML.match(/class="port sel/g) || []).length, on = s => new RegExp('pp-all on"').test(app.innerHTML) === s;
      const pool = () => [...new Set(poolFor(PF).map(q => q.obj))].sort().join();
      practiceSetup(); ok(on(true) && sel() === 0, "practice starts with every topic");
      pfTopic(o1); pfTopic(o3); ok(sel() === 2 && on(false) && pool() === [o1, o3].sort().join(), "two objectives from different domains can be picked together");
      ok((app.innerHTML.match(/aria-pressed="true" class="port sel/g) || []).length === 2, "picked ports say so to a screen reader");
      for (let i = 0; i < 40; i++) ok([o1, o3].includes(genQ(PF).obj), "questions come only from the picked objectives");
      startRound("quick", Object.assign({}, PF, { n: 10 })); ok(R.qs.length === 10 && R.qs.every(q => [o1, o3].includes(q.obj)), "a round of 10 stays inside the picked objectives");
      const kept = R.f.objs.join(); quitRound(); practiceSetup(); pfTopic(o2); ok(R === null || R.f.objs.join() === kept, "a later pick leaves a played round alone"); pfTopic(o2);
      pfTopic(o1); ok(sel() === 1 && pool() === o3, "a second tap takes an objective out"); pfTopic(o3); ok(on(true) && poolFor(PF).length === WRITTEN.length, "taking out the last one goes back to everything");
      pfTopic(o1); pfDom(dk[0]); ok(sel() === od(dk[0]).length, "a domain adds the rest of its objectives"); pfDom(dk[1]); ok(sel() === od(dk[0]).length + od(dk[1]).length, "two domains can be picked together");
      PF.type = "drills"; practiceSetup(true); const dd = EXAM.drillDoms.map(String), both = dk.slice(0, 2).filter(d => dd.includes(d)); if (both.length) for (let i = 0; i < 40; i++) ok(both.includes(String(domOf(genQ(PF).obj))), "drills stay inside the picked domains"); PF.type = "mixed";
      pfDom(dk[0]); ok(sel() === od(dk[1]).length, "a second tap takes a whole domain out");
      dk.filter(d => d !== dk[1]).forEach(pfDom); ok(on(true) && poolFor(PF).length === WRITTEN.length && drillsFit(PF), "picking every domain is the same as everything");
      pfAll(); ok(on(true) && sel() === 0, "Everything clears the picks");
      pfOnly(dk[1]); ok(sel() === od(dk[1]).length && app.innerHTML.includes("<b>" + esc(domName(dk[1])) + "</b>"), "the exam report opens practice with one domain picked"); pfAll(); }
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
    const labInExam = q => { ok(app.innerHTML.includes(q.L.term ? 'id="tterm"' : "lbscreen"), q.L.id + ": lab PBQ renders its console or settings"); ok(!/cltask (ok|no)/.test(app.innerHTML), q.L.id + ": lab PBQ gives no feedback on the way"); const sol = q.L.solution;
      if (q.L.term) sol.slice(0, Math.ceil(sol.length / 2)).forEach(x => x === "@elevate" ? (q.st.admin || termElevate()) : termRun(x)); else sol.slice(0, Math.ceil(sol.length / 2)).forEach(([id, v]) => labSet(id, v)); ok(qDone(q), q.L.id + ": lab PBQ counts as answered after a change");
      (q.L.panels || []).forEach((p, t) => { labTab(t); const dev = document.getElementById("labdev").innerHTML; ok((q.L.panels.length === 1 || dev.includes(esc(p.name))) && p.fields.every(f => !f.label || dev.includes(f.label)), q.L.id + ": lab PBQ shows the part " + p.name + " with its fields"); }); };
    startRound("mock"); ok(R.nav && R.qs.length === EXAM.questions, "mock has " + EXAM.questions + " items (got " + R.qs.length + ")");
    ok(R.qs.filter(q => q.pbq).length === 3, "mock has 3 PBQs");
    const d = {}; R.qs.filter(q => !q.pbq).forEach(q => d[q.d] = (d[q.d] || 0) + 1);
    ok(Object.keys(d).length === Object.keys(EXAM.domains).length, "mock covers every domain");
    R.qs.forEach((q, i) => { navGo(i); ok(app.innerHTML.length > 100, "mock item " + i + " renders");
      if (q.tk) { ok(app.innerHTML.includes("Troubleshooting task") && !qDone(q), "ticket PBQ shows the ticket and starts unanswered"); const f = q.T.pool.find(x => x.id === q.fid); f.sol.forEach(s => nwChange("fix", W => NL.K.step(W, s))); nwMockRc(q.T.pool.find(x => x !== f).id); ok(qDone(q), "ticket PBQ answered after a change"); }
      else if (q.cl) { ok(app.innerHTML.includes("mterm") && !app.innerHTML.includes("cltask ok"), "config lab PBQ shows a terminal and no ticks"); ok(!qDone(q), "config lab PBQ starts unanswered");
        for (const [dev, cmds] of q.L.solution) { if (q.st.devs.length > 1) mockClDev(dev); cmds.slice(0, Math.ceil(cmds.length / 2)).forEach(c => mockClRun(c)); } ok(qDone(q), "config lab PBQ answered after commands"); }
      else if (q.lab) labInExam(q);
      else if (q.pbq) q.data.rows.forEach((r, j) => pbqSet(j, j % 2 ? r.a : q.data.choices[0]));
      else if (i % 9) { (Math.random() < .75 ? q.cs : q.opts.map((o, k) => k).filter(k => !q.cs.includes(k)).slice(0, q.cs.length)).forEach(j => navPick(j)); } });
    navFlag(); navReview(); ok(app.innerHTML.length > 100, "mock review grid");
    navSubmitAsk(1); ok(document.getElementById("modal").innerHTML.includes("Submit"), "submit modal");
    endRound(); ok(R.graded, "mock graded"); ok(R.qs.filter(q => q.pbq).every(q => q.credit >= 0 && q.rowRes), "PBQs graded with partial credit");
    const tq = R.qs.find(q => q.tk), tGo = "nlStart(" + NL_SCEN.indexOf(tq.T) + ")"; ok(tq && Math.abs(tq.credit - 2 / 3) < .001 && app.innerHTML.includes("What was wrong") && TASK.nl.go(tq) === tGo && app.innerHTML.includes(tGo), "a repaired ticket with the wrong root cause earns 2 of 3 points, and the results explain it");
    if (CL_LABS.length && !(EXAM.labs || []).length) { const ex0 = S.exams.length; let seen = 0; for (let k = 0; k < 8; k++) { startRound("mock"); const cq = R.qs.find(q => q.cl); if (cq) { seen++; const j = R.qs.indexOf(cq); navGo(j); for (const [dev, cmds] of cq.L.solution) { if (cq.st.devs.length > 1) mockClDev(dev); cmds.forEach(c => mockClRun(c)); } endRound(); ok(cq.credit === 1 && app.innerHTML.length > 100, "full config lab solution earns full PBQ credit"); } } ok(seen >= 1, "mocks include config lab PBQs"); S.exams.length = ex0; }
    if ((EXAM.labs || []).length) { const lq = R.qs.find(q => q.lab && !q.tk); ok(lq, "mock includes a hands-on lab PBQ"); ok(lq.credit > 0 && lq.credit < 1, "lab PBQ gets partial credit (" + lq.credit + ")");
      ok(app.innerHTML.includes("Practice this lab") && app.innerHTML.includes("Solution"), "mock results show the lab solution"); }
    ok(/\\b\\d{3}\\b/.test(app.innerHTML), "scaled score shown");
    // an exam draws one lab at random, so every lab takes its turn here
    if (LABS.length) { const kept = R; startRound("mock"); LABS.forEach(L => { R.qs[0] = mkLabPbq(L); navGo(0); labInExam(R.qs[0]); }); clearMock(); stopTimer(); R = kept; }
    nlStart(NL_SCEN.indexOf(tq.T)); ok(NL.t === tq.T && NL.stage === "work" && !NL.mock, "the results link opens that ticket for practice"); nwForget();

    // sims
    const boardFill = (d, set) => { const order = d.kind === "order"; d.rows.forEach((r, i) => { const k = d.choices.indexOf(r.a); ok(k >= 0, "board offers the right answer: " + r.a); set(order ? null : i, k, 1); }); };
    EXAM.sims.forEach(s => { startSim(s.id); const d = SM.data; ok(app.innerHTML.includes(d.kind === "order" ? 'class="od' : 'class="bd-r'), "board " + s.id + " renders"); boardFill(d, simSet); ok(boardFilled(SM) === d.rows.length, "board " + s.id + " can be filled by tapping");
      submitSim(); ok(S.simBest[s.id] === 100, "sim " + s.id + " perfect score"); ok(d.rows.every(r => r.w && app.innerHTML.includes(r.w)), "board " + s.id + " gives the reason for every row"); });
    // a board that isn't right yet: the wrong rows are marked, the best result stays, and only the wrong rows are played again
    { const s = EXAM.sims.find(x => simKindOf(x) === "match"); startSim(s.id); const d = SM.data; boardFill(d, simSet); const other = d.choices.findIndex(c => c !== d.rows[0].a); simSet(0, other, 1); submitSim();
      ok(SM.done && SM.pct < 100 && S.simBest[s.id] === 100, "a wrong row lowers the score, not the best result"); ok(app.innerHTML.includes("bd-r done bad"), "the wrong row is marked"); const again = d.rows.map((r, i) => SM.ans[i] === r.a);
      simFix(); ok(!SM.done && again.every((g, i) => g === (SM.ans[i] === d.rows[i].a)), "Fix keeps the right rows"); simSet(0, d.choices.indexOf(d.rows[0].a), 1); d.rows.forEach((r, i) => { if (SM.ans[i] !== r.a) simSet(i, d.choices.indexOf(r.a), 1); }); submitSim(); ok(SM.pct === 100, "the board can be put right");
      simTable(s.id); ok((s.pairs || []).every(p => document.getElementById("modal").innerHTML.includes(p[2] || p[1])), "the study table shows every row with its reason"); closeModal(); }
    // hands-on labs
    if ((EXAM.labs || []).length) {
      home(); ok(app.innerHTML.includes("Hands-On Labs"), "home lists labs"); labList(); ok(EXAM.labs.every(L => app.innerHTML.includes("startLab('" + L.id + "')")), "lab hub lists every lab");
      ok(new Set(EXAM.labs.map(L => L.id)).size === EXAM.labs.length, "lab ids unique");
      EXAM.labs.forEach((L, li) => { const F = labFields(L), ids = F.map(f => f.id); ok(new Set(ids).size === ids.length, "lab " + L.id + " field ids unique");
        ok(objIds.includes(L.obj) && (L.also || []).every(o => objIds.includes(o)), "lab " + L.id + " objectives exist"); ok(L.tasks.length >= 3 && L.hints.length >= 2 && L.wrap, "lab " + L.id + " tasks/hints/wrap");
        if (!L.term) L.solution.forEach(([id]) => ok(ids.includes(id), "lab " + L.id + " solution field " + id + " exists"));
        F.filter(f => f.type === "select").forEach(f => ok(f.opts.map(optV).includes(labState(L)[f.id]), "lab " + L.id + " select " + f.id + " init is an option"));
        if (!L.term) L.solution.forEach(([id, v]) => { const f = F.find(x => x.id === id); if (f.type === "select") ok(f.opts.map(optV).includes(v), "lab " + L.id + " solution value for " + id + " is an option"); });
        ok(labChecks(L, labState(L)).some(r => !r[1]), "lab " + L.id + " isn't solved at the start");
        startLab(L.id); (L.panels || []).forEach((p, t) => { labTab(t); ok(els.labdev.innerHTML.includes("lbscreen") && (L.panels.length < 2 || els.labdev.innerHTML.includes(esc(p.name))) && p.fields.filter(f => f.id && !/^(info|calc)$/.test(f.type)).every(f => els.labdev.innerHTML.includes('id="lf_' + f.id + '"')), "lab " + L.id + " tab " + t + " renders every field"); });
        labCheck(); ok(!S.labs[L.id] && els.labhint.innerHTML.includes("requirements met"), "lab " + L.id + " partial check reported");
        if (li % 2) { L.hints.forEach((x, n) => { labHint(); ok(els.labhint.innerHTML.includes("Hint " + (n + 1) + " of") && els.labhint.innerHTML.includes(x), "lab " + L.id + " hint " + (n + 1)); }); labShowSol(); ok(els.labhint.innerHTML.includes(L.term ? "labPlay(" : "One working solution"), "lab " + L.id + " solution shown"); labApply(); ok(S.labs[L.id] && S.labs[L.id].stars === 1, "lab " + L.id + " solved via solution = 1 star"); }
        else if (L.term) { L.solution.forEach(x => { if (x === "@elevate") { if (!LB.st.admin) termElevate(); } else termRun(x); }); ok(els.tterm.innerHTML.includes('class="e"'), "lab " + L.id + " console shows what was typed");
          ok(S.labs[L.id] && S.labs[L.id].stars === 3, "terminal lab " + L.id + " solved by typing its solution = 3 stars: " + labChecks(L, LB.st).filter(r => !r[1]).map(r => r[0]).join("; ")); }
        else { L.solution.forEach(([id, v]) => labSet(id, v, typeof v === "string")); const res = labChecks(L, LB.st); ok(res.every(r => r[1]), "lab " + L.id + " own solution passes: " + res.filter(r => !r[1]).map(r => r[0]).join("; "));
          labCheck(); ok(S.labs[L.id] && S.labs[L.id].stars === 3, "lab " + L.id + " solved unaided = 3 stars"); }
        const sol = labState(L); if (L.term) L.solution.forEach(x => { if (x !== "@elevate") termExec(sol, x); else if (!sol.admin) termSwitch(sol); }); else L.solution.forEach(([id, v]) => sol[id] = v); ok(labChecks(L, sol).every(r => r[1]), "lab " + L.id + " solution passes every task: " + labChecks(L, sol).filter(r => !r[1]).map(r => r[0]).join("; "));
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
      if (labById("mfp")) { tryBad("mfp", { ip: "192.168.20.150" }, 0); tryBad("mfp", { path: "\\\\\\\\fs02\\\\scans" }, 5); }
      if (labById("ntfs")) { tryBad("ntfs", { inherit: true }, 2); tryBad("ntfs", { share: "Read" }, 0); tryBad("ntfs", { nFinance: "Full Control", share: "Full Control" }, 0); }
      if (labById("malware")) { const L = labById("malware"), s = labState(L); L.solution.forEach(([k, v]) => s[k] = v); [s.s1, s.s2] = [s.s2, s.s1]; ok(!labChecks(L, s)[0][1], "malware lab rejects swapped first steps"); }
      if (labById("linux")) { tryBad("linux", { tr: true, tx: true }, 1); tryBad("linux", { hosts: "intranet.corp 10.0.5.20" }, 2); }
      if (labById("backup")) { tryBad("backup", { offsite: "USB drive kept in the same office" }, 2); tryBad("backup", { nightly: "Differential" }, 1); }
      if (labById("winsec")) { tryBad("winsec", { uac: "Never notify" }, 6); tryBad("winsec", { tleeExp: "Never" }, 3); }
      if (labById("fworder")) { const RN = labById("fworder").panels[0].fields[0].opts; tryBad("fworder", { p1: RN[1], p2: RN[0] }, 0); tryBad("fworder", { p2: RN[2], p3: RN[1] }, 1); tryBad("fworder", { p4: RN[4] }, 4); }
      if (labById("triage")) { const S = Object.fromEntries(labById("triage").solution); tryBad("triage", { l2: S.l6, l6: S.l2 }, 1); }
      if (labById("volatility")) { const S = Object.fromEntries(labById("volatility").solution); tryBad("volatility", { v1: S.v2, v2: S.v1 }, 0); }
      if (labById("phone")) { tryBad("phone", { wifi: "CORP-GUEST (WPA2-Personal)" }, 0); tryBad("phone", { lock: "4-digit PIN" }, 2); }
      // labs appear where you study
      studyObj(EXAM.labs[0].obj); ok(app.innerHTML.includes("startLab("), "study page links its lab");
      pfOnly(domOf(EXAM.labs[0].obj)); ok(app.innerHTML.includes("Labs for this selection"), "practice setup lists labs"); pfAll();
      Object.keys(EXAM.domains).forEach(d => ok(labsForDom(d).length === allLabs().filter(L => [L.obj].concat(L.also).some(o => String(domOf(o)) === d)).length, "labs of domain " + d));
      startRound("obj", EXAM.labs[0].obj); const q0 = R.qs[0]; ans(q0, false); ok(q0.answered && !q0.ok, "wrong answer graded");
      ok(app.innerHTML.includes("Hands-on practice"), "missed question suggests a lab"); quitRound();
    }
    // troubleshooting cases
    if ((EXAM.cases || []).length) {
      ok(new Set(EXAM.cases.map(c => c.id)).size === EXAM.cases.length, "case ids unique");
      EXAM.cases.forEach(c => { ok(objIds.includes(c.obj) && (c.also || []).every(o => objIds.includes(o)), "case " + c.id + " objectives"); ok(c.steps.length >= 3 && c.wrap, "case " + c.id + " has 3+ steps and a wrap-up");
        c.steps.forEach((s, i) => { ok(s.o.length >= 3 && s.o.filter(o => o[1]).length === 1, "case " + c.id + " step " + i + " has exactly one good option"); ok(s.o.every(o => o[2] && o[2].length > 10), "case " + c.id + " step " + i + " feedback for every option"); }); });
      home(); ok(/onclick="caseList\\(\\)"[^]{0,400}Cases</.test(app.innerHTML), "home opens the cases"); caseList(); ok(app.innerHTML.includes("Troubleshooting Cases") && EXAM.cases.every(c => app.innerHTML.includes(esc(c.title))), "case list shows every case");
      EXAM.cases.forEach((c, ci) => { startCase(c.id); c.steps.forEach((s, i) => { ok(app.innerHTML.includes("Decision " + (i + 1)), "case " + c.id + " shows decision " + (i + 1));
          if (ci === 0) { const bad = s.o.findIndex(o => !o[1]); casePick(bad); ok(CS.miss === i + 1 && CS.i === i, "wrong pick stays on step"); }
          casePick(s.o.findIndex(o => o[1])); });
        ok(CS.done && S.cases[c.id], "case " + c.id + " closes"); ok(S.cases[c.id].stars === (ci === 0 ? (c.steps.length <= 2 ? 2 : 1) : 3), "case " + c.id + " stars"); });
      ok(EXAM.cases.length < 5 || S.ach.detective, "Detective achievement");
      studyObj(EXAM.cases[0].obj); ok(app.innerHTML.includes("startCase("), "study page links cases");
    }
    // config lab (engine/configlab.js)
    if (CL_LABS.length) {
      ok(new Set(CL_LABS.map(l => l.id)).size === CL_LABS.length, "config lab ids unique");
      const run = (id, cmds) => { clStart(id); for (const [dev, list] of cmds) { clSetDev(dev, true); for (const c of list) clCmd(c); } return clChecks(); };
      for (const L of CL_LABS.filter(x => !x.bf)) { clStart(L.id); ok(!clChecks().every(x => x[1]), "config lab " + L.id + " must not start solved"); ok(L.hints.length >= 3 && L.tasks.length >= 3 && objIds.includes(L.obj), "config lab " + L.id + " content");
        const ch = run(L.id, L.solution); ok(ch.every(x => x[1]), "config lab " + L.id + " solved by its solution: " + ch.filter(x => !x[1]).map(x => x[0]).join(" | "));
        ok(CL.done && S.clab[L.id] && S.clab[L.id].stars === 3, "config lab " + L.id + " gives 3 stars"); ok(!/Invalid input|Ambiguous/.test(CL.log[CL.dev].join(" ")), "config lab " + L.id + " solution has no errors"); }
      let ch = run("acl", [[0, ["en", "conf t", "ip access-list extended PAYROLL", "permit ip any any", "interface gi0/2", "ip access-group PAYROLL out"]]]); ok(!ch[2][1], "permit ip any any must fail");
      ch = run("pat", [[0, ["en", "conf t", "int gi0/0", "ip nat inside", "int gi0/1", "ip nat outside", "access-list 1 permit 192.168.10.0 0.0.0.255", "ip nat inside source list 1 interface gi0/1"]]]); ok(!ch[3][1], "NAT without overload isn't PAT");
      // real-gear mode + Break/Fix tickets (engine/realgear.js)
      { const real0 = S.clReal; S.clReal = true; const L = CL_LABS.find(x => x.id === "vlan20");
        clStart(L.id); ok(CL.real && /real gear/i.test(app.innerHTML) && app.innerHTML.includes("clVerify()"), "real-gear lab screen");
        ok(!clVerify() && !CL.done, "verify fails on an unsolved lab"); ok(/0 of \\d+ requirements met/.test(els.clhint.innerHTML), "verify reports a count only");
        clVerify(); ok(els.clhint.innerHTML.includes("clReveal()"), "reveal offered after two failed verifies");
        let out = clCmd("swtchport mode access"); ok(/\\^\\n% Invalid input detected at '\\^' marker\\./.test(out), "IOS-style invalid input with caret: " + out);
        ok(clCmd("show") === "% Incomplete command.", "incomplete command"); ok(/vlan brief/.test(clCmd("show vlan ?")) || /brief/.test(clCmd("show vlan ?")), "context help after a keyword");
        ok(/configure/.test(clCmd("enable") + clCmd("?")), "context help lists keywords"); ok(clCmd("conf?").trim() === "configure", "partial-word help");
        clStart(L.id); CL.real = true; for (const [, cmds] of L.solution) cmds.forEach(c => clCmd(c));
        ok(!CL.done && clChecks().every(x => x[1]), "real gear never auto-completes"); ok(els.cltasks.innerHTML.includes("cltask") && !/cltask (ok|no)/.test(els.cltasks.innerHTML), "real gear doesn't show which requirements are met");
        ok(clVerify() === true && CL.done && S.clabReal[L.id] && S.clab[L.id].stars === 3, "verify closes a solved real-gear lab with 3 stars");
        clStart(L.id); CL.real = true; clHint(); for (const [, cmds] of L.solution) cmds.forEach(c => clCmd(c)); delete S.clabReal.x; const before = Object.keys(S.clabReal).length; clVerify(); ok(CL.done && Object.keys(S.clabReal).length === before, "hinted real-gear clear earns no gear badge");
        S.clReal = real0;
        clStart("acl"); CL.real = false; ["en", "conf t", "ip access-list extended PAYROLL", "permit tcp any host 10.10.10.10 eq 443", "permit ip any any", "do show access-lists"].forEach(c => clCmd(c));
        ok(/10 permit tcp[\\s\\S]*20 permit ip any any/.test(CL.log[0].join("\\n")), "ACL entries get IOS sequence numbers"); clCmd("no 10"); ok(CL.devs[0].acls.PAYROLL.aces.length === 1, "no <seq> removes an ACL entry");
        const BF = CL_LABS.filter(x => x.bf); ok(BF.length >= 6, "at least 6 Break/Fix tickets");
        for (const B of BF) { ok(B.faults.length >= 3 && B.tasks.length >= 3 && objIds.includes(B.obj), "break/fix " + B.id + " content");
          B.faults.forEach((f, i) => { B.force = i; clStart(B.id); ok(CL.real && B._f === i, "break/fix " + B.id + " forced fault " + i);
            ok(!clChecks().every(x => x[1]), "break/fix " + B.id + " fault " + i + " starts broken");
            const fresh0 = B.base(); const good = B.tasks.slice(0, -1).every(([, fn]) => fn(fresh0)); ok(good, "break/fix " + B.id + " working base meets every non-save task");
            ok(f.t && f.note && f.hint && B.hints.length >= 2 && B.hints.slice(-1)[0] === f.hint && B.wrap.includes(cap(f.t)), "break/fix " + B.id + " fault " + i + " text");
            for (const [dev, cmds] of B.solution) { clSetDev(dev, true); cmds.forEach(c => clCmd(c)); }
            ok(!/Invalid input|Ambiguous|Incomplete/.test(CL.log[CL.dev].join(" ")), "break/fix " + B.id + " fault " + i + " fix has no errors");
            ok(!CL.done, "break/fix " + B.id + " waits for Close ticket"); ok(clVerify() === "why" && !CL.done && els.clhint.innerHTML.includes("clwhy"), "break/fix " + B.id + " fault " + i + " asks for an explanation first");
            ok(f.kw && f.kw.length >= 2 && f.kw.every(([l, re]) => l && re instanceof RegExp), "break/fix " + B.id + " fault " + i + " has a rubric");
            const model = f.t + ". " + f.cause + ". " + f.note.replace(/<[^>]+>/g, "") + " I found it with " + ((f.proof && f.proof[0]) || "show running-config") + ".", sc = whyScore(model, f);
            ok(sc.hit === sc.tot, "break/fix " + B.id + " fault " + i + " model answer hits every key point: " + sc.res.filter(x => !x[1]).map(x => x[0]).join(" | "));
            B.faults.forEach((g, j) => { if (j !== i) { const o = whyScore(g.t + ". " + g.cause + ".", f); ok(o.res.slice(0, -1).some(x => !x[1]), "break/fix " + B.id + ": fault " + j + "'s answer doesn't fully explain fault " + i + ": " + g.t); } });
            ok(whyScore("", f).hit === 0 && whyScore("it was broken so i fixed it", f).hit === 0, "break/fix " + B.id + " fault " + i + " vague text scores 0");
            vals.clwhy = "too short"; ok(whySubmit() === "why" && !CL.why, "too-short explanation is refused"); vals.clwhy = model;
            const wn = S.bfWhy.n; ok(whySubmit() === "rc" && CL.why && CL.why.hit === CL.why.tot && S.bfWhy.n === wn + 1, "explanation scored, then the root-cause list");
            ok(clVerify() === "rc" && !CL.done, "break/fix " + B.id + " fault " + i + " fixed by its fix, then asks the root cause: " + clChecks().filter(x => !x[1]).map(x => x[0]).join(" | "));
            ok(CL.rcOpts.length === 4 && new Set(CL.rcOpts).size === 4 && CL.rcOpts[CL.rcAns] === f.cause && CL.rcOpts.includes(B.decoy), "break/fix " + B.id + " root-cause options");
            ok(rgIsCmd(B.solution[0][1][1], (f.proof || []).concat(["show running-config"])), "break/fix " + B.id + " fault " + i + " fix starts with a proving show command");
            ok(rcPick(CL.rcAns) === true && CL.done && S.clabReal[B.id] && els.cldone.innerHTML.includes("You looked before you touched"), "break/fix " + B.id + " fault " + i + " clean close");
            ok(els.cldone.innerHTML.includes("Your explanation") && els.cldone.innerHTML.includes("Model answer") && els.cldone.innerHTML.includes("whySelf("), "break/fix " + B.id + " finish shows the explanation, the model answer and the self-check");
            const sy = S.bfWhy.self.y; ok(whySelf("y") === "y" && S.bfWhy.self.y === sy + 1 && whySelf("n") === undefined, "self-check logged once"); });
          delete B.force; }
        ok(S.ach.breakfix && S.ach.baremetal, "Break/Fix Tech and Bare Metal achievements");
        // explain-it-or-it-doesn't-count: wrong root cause, shotgun fix, looking at the wrong thing
        { const T = BF.find(x => x.id === "bf_acct"), sol = c => { T.force = 0; clStart(T.id); c.forEach(x => clCmd(x)); const r = clVerify(); return r === "why" ? whySubmit(true) : r; }; const base = S.clabReal[T.id]; delete S.clabReal[T.id];
          ok(sol(T.faults[0].fix[0][1]) === "rc"); rcPick((CL.rcAns + 1) % 4); ok(CL.done && !S.clabReal[T.id] && S.clab[T.id] && els.cldone.innerHTML.includes("you picked") && els.cldone.innerHTML.includes("not clean"), "wrong root cause closes the ticket but isn't clean");
          sol(["en", "conf t", "int gi0/5", "switchport access vlan 30", "end", "wr"]); rcPick(CL.rcAns); ok(CL.done && !S.clabReal[T.id] && els.cldone.innerHTML.includes("Shotgun fix"), "fix without any show command is called out");
          sol(["en", "show interfaces trunk", "conf t", "int gi0/5", "switchport access vlan 30", "end", "wr"]); rcPick(CL.rcAns); ok(!S.clabReal[T.id] && els.cldone.innerHTML.includes("Looked, but not at the fault"), "show commands that don't show the fault are called out");
          sol(["en", "conf t", "do sh vl br", "int gi0/5", "switchport access vlan 30", "end", "wr"]); rcPick(CL.rcAns); ok(S.clabReal[T.id] && els.cldone.innerHTML.includes("You looked before you touched"), "an abbreviated do show in config mode counts as looking");
          sol(["en", "show run", "conf t", "int gi0/5", "switchport access vlan 30", "end", "wr"]); ok(rcPick(CL.rcAns) === true, "show running-config counts as evidence"); ok(rcPick(0) === undefined, "root cause can only be answered once");
          // typed explanation: scored separately, skip scores 0, not counted toward the clean clear, text is escaped
          { const f = T.faults[0]; T.force = 0; clStart(T.id); f.fix[0][1].forEach(x => clCmd(x)); ok(clVerify() === "why"); vals.clwhy = "<b>wrong VLAN</b> on GigabitEthernet 0/5, should be vlan 30; sh vlan br showed it";
            const s0 = whyScore(vals.clwhy, f); ok(s0.hit === s0.tot, "normalizes GigabitEthernet 0/5 and abbreviated show commands"); whySubmit(); rcPick(CL.rcAns); ok(!els.cldone.innerHTML.includes("<b>wrong VLAN</b>") && els.cldone.innerHTML.includes("&lt;b&gt;"), "typed text is escaped");
            T.force = 0; clStart(T.id); f.fix[0][1].forEach(x => clCmd(x)); clVerify(); ok(whySubmit(true) === "rc" && CL.why.skip && CL.why.hit === 0, "skip scores 0"); rcPick(CL.rcAns); ok(S.clabReal[T.id] && els.cldone.innerHTML.includes("skipped"), "explanation doesn't change the clean clear");
            const pr = whyScore("show interfaces trunk proved the trunk was missing vlan 30", T.faults[2]); ok(pr.hit === pr.tot, "trunk explanation with evidence"); ok(whyScore("show int trunk", T.faults[2]).res.slice(-1)[0][1] === true, "abbreviated evidence command counts");
            ok(!whyScore("the port was shut down, show vlan brief", T.faults[1]).res.slice(-1)[0][1], "the wrong show command doesn't count as evidence"); }
          clHome(); ok(app.innerHTML.includes("explanations written") || app.innerHTML.includes("explanation written"), "config lab home shows explanation stats");
          if (base) S.clabReal[T.id] = base; delete T.force; }
        // collateral damage is caught: replacing the trunk list instead of adding to it
        const A = BF.find(x => x.id === "bf_acct"); A.force = 2; clStart(A.id); ["en", "conf t", "int gi0/24", "switchport trunk allowed vlan 30", "end", "wr"].forEach(c => clCmd(c)); ok(!clVerify(), "replacing the allowed list breaks the floor and fails"); delete A.force;
        const P = BF.find(x => x.id === "bf_acl"); P.force = 0; clStart(P.id); ["en", "conf t", "interface gi0/2", "no ip access-group PAYROLL out", "end", "wr"].forEach(c => clCmd(c)); ok(!clVerify(), "removing the ACL opens payroll to everyone and fails"); delete P.force;
        clHome(); ok(app.innerHTML.includes("Break/Fix") && BF.every(B => app.innerHTML.includes("clStart('" + B.id + "')")) && app.innerHTML.includes("clToggleReal()"), "the labs page shows every Break/Fix ticket and the real-gear toggle");
        clToggleReal(); ok(S.clReal === !real0, "real-gear toggle"); clToggleReal(); }
      clHome(); ok(CL_LABS.every(L => app.innerHTML.includes("clStart('" + L.id + "')")), "the labs page lists every config lab");
      home(); ok(app.innerHTML.includes("labList()"), "home shows labs when only config labs exist"); studyObj("2.1"); ok(app.innerHTML.includes("Config Labs for 2.1"), "study page lists config labs"); }
    // ticket lab, labs page and walkthrough (engine/ticketlab.js, netsim.js, bench.js, labhub.js, walk.js)
    { const s = S.nlab; console.log("  " + sharedChecks(ok)); ok(S.ach.netlab, "ticket achievement"); S.nlab = s; nlHome(); ok(app.innerHTML.includes(NW_LAB.name), "ticket list"); }
    // subnetting + VLSM (engine/subnet.js)
    if (EXAM.subnet) {
      startSubnet(); for (let k = 0; k < 60; k++) { document.getElementById("snin").value = sn.q.ans; checkSubnet(); ok(sn.ok === k + 1, "typed subnet answer accepted: " + sn.q.prompt); nextSubnet(); }
      ok(S.snBest >= 60 && S.ach.sniper, "subnet streak and Sniper achievement"); for (let k = 0; k < 400; k++) { const q = genSubnetMC(); ok(q.opts.length === 4 && new Set(q.opts).size === 4 && q.cs.length === 1, "subnet drill has 4 distinct options: " + q.prompt + " " + q.opts.join("|")); }
      for (let k = 0; k < 30; k++) { const c = calc(ip2i([10, 1, k, 77]), 26); ok(i2ip(c.net) === "10.1." + k + ".64" && i2ip(c.bc) === "10.1." + k + ".127" && c.hosts === 62, "subnet math"); }
      for (let k = 0; k < 20; k++) { vlsmStart(); const bi = ip2i([...VL.d.base, 0]); let off = 0; VL.d.rows.forEach((r, i) => { ok(r.net === off && Math.pow(2, 32 - r.p) - 2 >= r.hosts && (r.p === 30 || Math.pow(2, 32 - r.p - 1) - 2 < r.hosts), "VLSM plan is largest-first and tight"); off += Math.pow(2, 32 - r.p);
          document.getElementById("vp" + i).value = "/" + r.p; document.getElementById("vn" + i).value = i2ip(bi + r.net); }); ok(off <= 256, "VLSM fits in the /24"); vlsmCheck(); ok(VL.score === VL.d.rows.length, "VLSM correct plan scores full marks"); }
      vlsmStart(); vlsmCheck(); ok(VL.score === 0, "empty VLSM plan scores zero"); labList(); ok(app.innerHTML.includes("startSubnet()") && app.innerHTML.includes("vlsmStart()") && app.innerHTML.includes("sprintIntro()") && app.innerHTML.includes("swHome()"), "labs hub links subnetting, VLSM, Subnet Sprint and the Walkthrough");
      sprintIntro(); sprintStart(); for (let k = 0; k < 120; k++) { document.getElementById("spin").value = SP.q.ans; spCheck(); } ok(SP.ok === 120, "sprint accepts generated answers");
      document.getElementById("spin").value = "1"; spCheck(); ok(SP.wait && SP.miss.length === 1, "sprint miss waits"); spNext(); SP.end = 0; spCheck(true); sprintEnd(); ok(SP.over && app.innerHTML.includes("Time!") && S.spBest === 120, "sprint ends and saves best"); labList(); }
    // flashcards
    for (const id in decks()) { startFC(id, true); for (let i = 0; i < 6 && FC.cards[FC.i]; i++) { flipFC(); rateFC(i % 3 !== 0); } }
    ok(Object.keys(S.fc).length > 10, "flashcard SRS records");

    // ---------- plus.js: confidence, coach, rapid variants, custom, daily, refs, tutor, quests, themes ----------
    const loop = (label, max, rightP, tag) => { let n = 0; while (R && n < max) { const q = R.qs[R.i]; if (q.answered) break; if (tag) setConf(tag); ans(q, Math.random() < rightP); ok(q.answered, label + " graded");
        if (R.lives != null && R.lives <= 0) { nextQ(); break; } const last = !R.endless && R.i >= R.qs.length - 1; nextQ(); n++; if (last) break; } ok(/%|pts|correct/i.test(app.innerHTML), label + " results"); };
    const cf0 = S.cf.unsure.n; startRound("quick"); ok(app.innerHTML.includes("How sure are you?"), "confidence chips shown");
    const lq = R.qs.find(q => !q.gen) || R.qs[0]; R.i = R.qs.indexOf(lq); showQ(); setConf("guess"); const luck0 = S.luck; ans(lq, true);
    ok(S.cf.guess.n >= 1, "guess tagged"); if (!lq.gen) { ok(S.luck === luck0 + 1, "lucky guess counted"); ok(S.miss.some(m => m.key === lq.key), "lucky guess goes to Review"); }
    quitRound && quitRound(); loop("quick-unsure", 0, 1);
    startRound("quick"); loop("quick-tagged", 10, .6, "unsure"); ok(S.cf.unsure.n > cf0, "unsure tags recorded");
    coachHome(); ok(app.innerHTML.includes("Coached round"), "coach screen"); startRound("coach"); ok(R.qs.length === 12, "coach round has 12"); loop("coach", 20, .7); ok(S.ach.coached, "coach achievement");
    rapidHub(); ok(/Blitz/.test(app.innerHTML) && /Survival/.test(app.innerHTML) && /Sprint/.test(app.innerHTML), "rapid hub lists variants");
    startRound("blitz"); ok(R.qs.length === 20 && R.limit === 15, "blitz setup"); loop("blitz", 30, 1);
    startRound("sprint"); ok(R.qs.length === 25 && R.qs.every(q => q.gen), "sprint is drills"); loop("sprint", 30, .8);
    startRound("survival"); ok(R.lives === 3 && R.endless, "survival setup"); loop("survival", 80, 0); ok(R.lives === 0, "survival ends after 3 misses");
    startRound("rapid"); R.qs.forEach(q => q.limitless = 1); let fever = false; for (let i = 0; i < 12 && R; i++) { ans(R.qs[R.i], true); if (R.fever) fever = true; if (i < 11) nextQ(); } ok(fever && S.ach.fever, "fever after 10 in a row"); endRound();
    const d1 = dailyQs().map(q => q.key).join(), d2 = dailyQs().map(q => q.key).join(); ok(d1 === d2 && dailyQs().length === 10, "daily challenge is seeded");
    const xp0 = S.xp; startRound("daily"); loop("daily", 12, .8); ok(S.dchal.last === dayKey() && S.dchal.streak >= 1 && S.xp >= xp0 + 50, "daily streak + bonus");
    customSetup(); ok(app.innerHTML.includes("Custom Game"), "custom setup"); cgPreset(1); ok(CG.n === 10 && CG.qt === 45, "custom preset");
    const d0 = Object.keys(EXAM.domains)[0]; CG = { doms: [d0], type: "written", n: 10, qt: 0, lim: 0, end: false }; startRound("custom", CG); ok(R.qs.every(q => String(domOf(q.obj)) === d0), "custom domain filter"); loop("custom", 12, .5);
    CG = { doms: Object.keys(EXAM.domains), type: "written", n: 5, qt: 0, lim: 0, end: true }; startRound("custom", CG); ok(R.nav && R.deadline == null, "custom answers-at-end honors timers off"); endRound(); ok(/%/.test(app.innerHTML), "custom exam-style results");
    S.miss.forEach(m => m.due = 0); if (S.miss.length) { CG = { doms: Object.keys(EXAM.domains), type: "mistakes", n: 5, qt: 0, lim: 0, end: false }; startRound("custom", CG); ok(R.qs.length >= 1, "custom from mistakes"); loop("custom-miss", 6, 1); }
    CG = { doms: Object.keys(EXAM.domains), type: "mixed", n: 5, qt: 20, lim: 0, end: false }; startRound("custom", CG); ok(R.qlimit === 20 && app.innerHTML.includes("tbar"), "custom per-question timer"); loop("custom-timed", 6, .5);
    refHome(); const rl = refList(); ok(rl.length >= 4 && (EXAM.refs || []).length >= 4, "reference sheets (" + (EXAM.refs || []).length + " custom)"); rl.forEach(r => { refShow(r.id); ok(app.innerHTML.includes("lesson") && r.html.length > 100, "ref " + r.id + " renders"); });
    (EXAM.refs || []).forEach(r => ok(r.id && r.t && r.html, "ref fields " + r.id)); refFilter("ip");
    objMap(); ok(objIds.every(o => app.innerHTML.includes(">" + o + "<")), "objectives map lists every objective");
    const to = objIds[1]; tutorStart(to); ok(TU.steps.length >= 4 && TU.steps.some(s => s.t === "q"), "tutor steps");
    let guard = 0; while (TU.i < TU.steps.length && guard++ < 80) { const s = TU.steps[TU.i]; if (s.t === "q") { const q = s.q; (q.multi ? q.cs : [q.cs[0]]).forEach(j => tutorPick(j)); ok(q.answered && q.ok, "tutor check graded"); } TU.i++; tutorShow(); }
    ok(S.tut[to] && S.tut[to].p === 100 && S.ach.scholar, "tutor complete"); studyObj(to); ok(app.innerHTML.includes("Learn it step by step"), "tutor button on study page");
    S.q.d = ""; const Q = questsToday(); ok(Q.list.length === 3 && new Set(Q.list.map(q => q.id)).size === 3, "3 daily quests"); Q.list.forEach(q => qev(q.id, q.g, true)); ok(Q.list.every(q => q.n >= q.g) && S.ach.quest, "quests complete");
    home(); ok(app.innerHTML.includes("Open your chest"), "chest offered"); const xp1 = S.xp; openChest(); ok(S.q.claimed && S.xp >= xp1 + 75, "chest opened"); closeModal();
    S.daily = { last: dayKey(Date.now() - 2 * DAY), streak: 4, best: 4 }; S.freezes = 1; markActive(); ok(S.daily.streak === 5 && S.freezes === 0, "streak freeze used");
    S.daily = { last: dayKey(Date.now() - DAY), streak: 6, best: 6 }; S.fzAt = 0; markActive(); ok(S.daily.streak === 7 && S.freezes === 1, "freeze earned at 7 days");
    S.week = { k: "", xp: 0, hit: false }; S.wgoal = 750; addXp(800); ok(S.week.hit && S.ach.weekly, "weekly goal");
    S.examDate = dayKey(Date.now() + 10 * DAY); ok(daysLeft() === 10, "exam countdown"); home(); ok(app.innerHTML.includes("10<span> days left"), "countdown on home");
    // home: every mode is one tap away, and every tap opens a real screen
    { const need = ["studyHome()","tutorHome()","fcHome()","refHome()","cramSheet()","practiceSetup()","coachHome()","reviewHub()","dailyHub()","labList()","simList()","rapidHub()","bossHub()","mockHub()","customSetup()","progressScreen()","settingsScreen()"].concat((EXAM.cases || []).length ? ["caseList()"] : []);
      const lost = need.filter(g => !app.innerHTML.includes(g)); ok(!lost.length, "home links every mode, missing: " + lost.join(" ")); ok(objIds.every(o => app.innerHTML.includes("objSheet('" + o + "')")), "the patch panel on home has a port for every objective");
      ok(questsToday().list.every(q => app.innerHTML.includes(esc(q.t))), "home shows today's quests"); ok(dayPlan().slice(0, 1).every(x => app.innerHTML.includes(esc(x.t))), "home shows today's plan");
      const titles = new Set(); need.forEach(g => { eval(g); ok(app.innerHTML.length > 400, g + " opens a screen"); const t = (app.innerHTML.match(/<h1>([\\s\\S]*?)<\\/h1>/) || [])[1]; ok(t && !titles.has(t), g + " has its own title: " + t); titles.add(t); });
      objIds.forEach(o => { objSheet(o); ok(els.modal.innerHTML.includes(o) && els.modal.innerHTML.includes("startRound('obj','" + o + "')") && els.modal.innerHTML.includes("tutorStart('" + o + "')"), "port " + o + " opens everything for its objective"); }); closeModal();
      TABS.forEach(([k, n, go]) => { eval(go); ok(els.tabs.innerHTML.includes(n) && els.tabs.innerHTML.split('aria-current="page"').length === 2, "tab " + n + " opens and is marked"); }); home(); }
    tutorHome(); ok(objIds.every(o => app.innerHTML.includes("tutorStart('" + o + "')")), "tutor home lists every objective"); setExamAsk(); ok(els.modal.innerHTML.includes("examin"), "exam date dialog"); closeModal(); confirmReset(); closeModal();
    { S.q.d = ""; const Q2 = questsToday(); const xq = S.xp; qev(Q2.list[0].id, Q2.list[0].g, true); ok(S.xp >= xq + 40, "quest pays XP"); const xq2 = S.xp; qev(Q2.list[0].id, Q2.list[0].g, true); ok(S.xp === xq2, "quest pays only once"); }
    for (let i = 0; i < 6; i++) S.exams.push({ k: "mock", p: Math.min(100, Math.round((EXAM.pass - 100) / 8) + 10), t: Date.now() }); progressScreen(); ok(/Pass estimate/.test(app.innerHTML) && /calibration/.test(app.innerHTML) && /<svg/.test(app.innerHTML) && passEst().p > 50, "progress: estimate, charts, calibration");
    themeScreen(); ok(THEMES.length === 8, "8 themes"); delete S.unl.royal; setTheme("royal"); ok(S.theme !== "royal", "locked theme refused"); S.unl.royal = 1; setTheme("royal"); ok(S.theme === "royal", "unlocked theme applied"); setTheme("dark");
    S.ui.fs = 1.25; applyTheme(); S.ui.fs = 1;
    // ---------- fx.js ----------
    fxPanel(); ok(els.modal.innerHTML.includes("Boss Battle Epic") && els.modal.innerHTML.includes("Arena Rock") && TRACKS.length === 16 && TRACKS.every(t => t.play && t.bpm && t.n), "music panel lists the 16-track pack");
    { const P = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }); let nodes = 0;
      const fake = { currentTime: 0, sampleRate: 8000, destination: {}, createGain() { nodes++; return { gain: P(), connect() {} }; }, createOscillator() { nodes++; return { type: "", frequency: P(), detune: P(), connect() {}, start() {}, stop() {} }; },
        createBiquadFilter() { return { type: "", frequency: P(), Q: P(), connect() {} }; }, createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }, createBufferSource() { nodes++; return { buffer: null, connect() {}, start() {}, stop() {} }; }, createWaveShaper() { return { curve: null, oversample: "", connect() {} }; } };
      const keepC = MU.ctx, keepM = MU.master; MU.ctx = fake; MU.master = fake.createGain();
      for (const T of TRACKS) { const n0 = nodes; for (let st = 0; st < 128; st++) { MU.step = st; muStep(T, st * .1); } ok(nodes - n0 > 60, T.id + " should schedule plenty of notes"); }
      { const keepS = S.snd; S.snd = true; SFXC = fake; for (const k of ["click","ok","bad","timeout","tick","flip","level","achieve","perfect","gameover"]) { const n0 = nodes; sfx(k, 3); ok(nodes > n0, "sfx " + k + " plays"); }
        { const real = sfx, heard = []; sfx = k => heard.push(k); startRound("blitz"); grade(R.qs[0], []); ok(heard.includes("timeout") && !heard.includes("bad"), "running out of time has its own sound"); heard.length = 0; nextQ(); ans(R.qs[1], false); ok(heard.includes("bad") && !heard.includes("timeout"), "a wrong answer buzzes"); sfx = real; quitRound(); }
        S.snd = false; { const n0 = nodes; sfx("ok"); ok(nodes === n0, "sound effects off = silent"); } S.snd = keepS; SFXC = null; }
      { const a = S.audio, keep = JSON.stringify(a); a.on = true; MU.tr = null; MU.q = {}; MU.hist = [];
        a.mode = "all"; const seen = new Set(); for (let i = 0; i < TRACKS.length; i++) { const T = muChoose(); seen.add(T.id); MU.tr = T; } ok(seen.size === TRACKS.length, "shuffle plays every track before repeating");
        a.mode = "rock"; ok(muPool("rock").length >= 2 && muPool("rock").every(t => t.genre === "rock"), "rock shuffle"); a.mode = "hiphop"; ok(muPool("hiphop").every(t => t.genre === "hiphop") && muPool("hiphop").length >= 3, "hip-hop shuffle");
        a.fav = { rock: 1, trap: 1 }; a.mode = "fav"; for (let i = 0; i < 6; i++) { const T = muChoose(); ok(a.fav[T.id], "favorites shuffle only plays favorites"); MU.tr = T; }
        a.mode = "all"; a.off = {}; TRACKS.forEach((t, i) => { if (i > 1) a.off[t.id] = 1; }); for (let i = 0; i < 5; i++) { const T = muChoose(); ok(!a.off[T.id], "unticked playlist tracks are skipped"); MU.tr = T; } a.off = {};
        a.mode = "mix"; MU.scene = "boss"; ok(muPool("mix").length >= 3 && muPool("mix").some(t => t.id === "epic"), "Auto: Mix boss pool");
        MU.hist = []; a.announce = true; a.mode = "all"; const t1 = TRACKS[0], t2 = TRACKS[3]; muPlay(t1, true); muPlay(t2, true); ok(MU.hist[MU.hist.length - 1] === t1.id, "history records the previous track"); muPrev(); ok(MU.tr === t1, "Previous goes back"); closeModal();
        muFav(t1.id); ok(a.fav[t1.id], "favorite toggles on"); fxPanel(); ok(els.modal.innerHTML.includes("Previous") && els.modal.innerHTML.includes("Playlist") && els.modal.innerHTML.includes("Shuffle rock"), "player panel has Previous, playlist and genre shuffles"); closeModal();
        startRound("practice", Object.assign({}, PF)); a.intense = true; R.fever = true; ok(muTempo() > 1, "Fever speeds the music up"); a.intense = false; ok(muTempo() === 1, "intensity toggle off = normal tempo"); R.fever = false; quitRound && quitRound();
        muStop(); Object.assign(S.audio, JSON.parse(keep)); }
      MU.ctx = keepC; MU.master = keepM; MU.step = 0; } muToggle(); muNext(); muSet("mode", "hype"); muSet("vol", .3); muToggle(); closeModal();
    // extras (engine/extras.js): labs everywhere, OSI / IP class / hard subnet drills, port reference, achievements
    { const val = q => q.opts.length === 4 && new Set(q.opts).size === 4 && q.cs.length === 1 && q.why.length === 3 && q.ex.length > 40;
      if (EXAM.osi) { for (let i = 0; i < 200; i++) { const q = genOsi(); ok(val(q), "OSI drill is well formed"); const it = EXAM.osi.items.find(x => q.key === "os" + x[0]); ok(it && q.opts[q.cs[0]].startsWith("Layer " + it[1] + " "), "OSI drill answer matches its layer"); } }
      if (EXAM.ipclass) { for (let i = 0; i < 300; i++) { const q = genIpClass(); ok(val(q), "IP class drill is well formed"); const o = +q.prompt.split("<b>")[1].split(".")[0], cl = o <= 126 ? "A" : o <= 191 ? "B" : o <= 223 ? "C" : o <= 239 ? "D" : "E"; ok(o !== 127 && q.opts[q.cs[0]] === "Class " + cl, "IP class answer is right for " + o); } }
      if (EXAM.subnet) { const iv = s => ip2i(s.split(".").map(Number));
        for (let i = 0; i < 400; i++) { const q = genSubHard(); ok(val(q) && q.obj === "1.7", "hard subnet drill is well formed");
          if (q.key.startsWith("sx")) { const s = q.key.slice(2).split("/"), c = calc(iv(s[0]), +s[1]), a = iv(q.opts[q.cs[0]]); ok(a >= c.first && a <= c.last && a !== iv(s[0]), "valid-host answer is in the subnet");
            q.opts.forEach((o, j) => { if (j !== q.cs[0]) { const v = iv(o); ok(v < c.first || v > c.last, "valid-host distractor is outside the usable range"); } }); }
          else { const p = +q.opts[q.cs[0]].split(" ")[0].slice(1); const total = +(q.prompt.includes("growth") ? q.prompt.split("(")[1].split(" ")[0] : q.prompt.split("<b>")[1].split("<")[0]);
            ok(Math.pow(2, 32 - p) - 2 >= total && Math.pow(2, 31 - p) - 2 < total, "smallest-subnet answer is the smallest that fits " + total); } }
        let hits = 0; for (let i = 0; i < 20; i++) hits += examSet(90).filter(q => q.key.startsWith("sx") || q.key.startsWith("sz")).length; ok(hits >= 20, "harder subnetting is mixed into boss and mock sets"); }
      if (EXAM.portInfo) { for (let i = 0; i < 40; i++) { const q = genPort(); ok(q.ex.includes("Exam tip"), "port drills use the full port reference"); } const rl = refList(); ok(rl.some(x => x.id === "_portref" && x.html.includes("Security")), "Reference has the full port reference"); }
      if (EXAM.clabs || EXAM.nlabs) { const o = (EXAM.nlabs || EXAM.clabs)[0].obj; const ls = labsFor(o); ok(ls.some(L => L.kind !== "lab"), "labsFor includes Config Lab and ticket entries");
        if (EXAM.nlabs) { const nl = labsFor(EXAM.nlabs[0].obj).find(L => L.kind === "nl"); startLab(nl.id); ok(NL && NL.t === EXAM.nlabs[0] && nl.sub === plain(NW_LAB.name), "startLab opens a ticket"); }
        if (EXAM.clabs) { const cl = labsFor(EXAM.clabs[0].obj).find(L => L.kind === "cl"); startLab(cl.id); ok(typeof CL !== "undefined" && CL && CL.L.id === cl.id, "startLab opens a Config Lab"); }
        home(); }
      { const ob = OBJS.find(([o]) => (EXAM.lessons[o] || {}).chk && EXAM.lessons[o].chk.length); if (ob) { studyObj(ob[0]); ok(app.innerHTML.includes("chkAll(true)") && app.innerHTML.includes("Collapse all"), "checklist has expand/collapse all"); chkAll(true); chkAll(false); } }
      { const keep = JSON.stringify({ d: S.dchal, a: S.ach }); S.dchal.streak = 7; save(); ok(S.ach.streak7, "7-day daily streak achievement"); S.dchal.streak = 30; save(); ok(S.ach.streak30, "30-day streak achievement");
        const k = JSON.parse(keep); S.dchal = k.d; S.ach = k.a; save(); }
      ok(["hardcore", "lightning", "pitcrew", "unstoppable", "centurion", "collector"].every(id => ACH.some(a => a[0] === id)), "new achievements are listed"); }
    // effects (engine/fx.js) and boss fights (engine/boss.js)
    S.audio.arcade = true; S.audio.fx = true; S.audio.shake = true; GFX.log = [];
    startRound("boss"); { const F = R.fight, n = R.qs.length; ok(n === 30 && F && F.max === Math.ceil(n * .8) && F.hp === F.max && F.pmax === n - F.max + 1, "final boss: its health is the 80% you need, your hearts are the misses you can afford"); ok(GFX.log.includes("call intro boss"), "the fight is announced");
      for (let i = 0; i < n; i++) { ans(R.qs[R.i], true); if (i === 11) ok(F.rage && !F.dead, "the final boss is enraged at half health"); if (i === 23) ok(F.dead && F.hp === 0, "the 24th right answer beats it"); ok(app.innerHTML.includes('id="arena"'), "the arena stays on screen"); nextQ(); }
      ok(R.finished && R.res.pass && GFX.lastRank.rk === "S" && S.ach.boss && app.innerHTML.includes("You beat " + esc(F.name)), "a perfect final boss = S rank and the badge"); }
    startRound("boss"); { const F = R.fight; for (let i = 0; i < 30; i++) { ans(R.qs[R.i], false); nextQ(); } ok(F.down && !F.dead && F.taunt && GFX.lastRank.rk === "D" && !R.res.pass, "the final boss runs to the end, taunts on misses, and all wrong = D"); }
    // domain bosses: confidence is the weapon
    { const HITS = { sure: [3, 2], unsure: [2, 1], guess: [1, 0] }, calmDown = F => { F.rage = false; F.hp = F.max; F.php = F.pmax; }, D = Object.keys(EXAM.domains);
      ok(D.concat("final").every(k => EXAM.bosses[k] && EXAM.bosses[k].n && EXAM.bosses[k].line && EXAM.bosses[k].say.length >= 3) && new Set(D.concat("final").map(k => EXAM.bosses[k].n)).size === D.length + 1, "every domain has its own boss, and there's a final one");
      const fight = (d, conf, right) => { const q = R.qs[R.i]; q.sel = right ? q.cs.slice() : q.opts.map((o, i) => i).filter(i => !q.cs.includes(i)).slice(0, q.cs.length); submitAns(conf); return q; };
      for (const conf of ["sure", "unsure", "guess"]) for (const right of [true, false]) { startRound("fight", D[0]); const F = R.fight; F.hp = 20; const q = fight(D[0], conf, right), extra = right && conf === "sure" && (q.exhibit || q.multi) ? 1 : 0;
        ok(F.hp === 20 - (right ? HITS[conf][0] + extra : conf === "guess" ? -1 : 0) && F.php === 5 - (right ? 0 : HITS[conf][1]), "a " + conf + " answer that's " + (right ? "right" : "wrong") + " does what the table says"); quitRound(); }
      // tricks from half health on
      const enrage = ab => { startRound("fight", D[0]); const F = R.fight; F.ab = ab; F.hp = 13; fight(D[0], "sure", true); ok(F.rage, "enraged at half health"); nextQ(); return F; };
      { const F = enrage("shield"), hp = F.hp; fight(0, "unsure", true); ok(F.hp === hp, "Firewall stops hits that aren't Sure"); nextQ(); fight(0, "sure", true); ok(F.hp < hp, "Firewall lets Sure through"); quitRound(); }
      { const F = enrage("rush"); ok(R.qlimit === 25, "Overclock sets a timer"); quitRound(); }
      { const F = enrage("regen"), hp = F.hp; fight(0, "guess", true); ok(F.hp === hp, "Self-repair takes back 1 health each question"); quitRound(); }
      { const F = enrage("jam"), q = R.qs[R.i]; useTool("cut"); ok(!q.strike.length && F.tools.cut === 1, "Jammer blocks the tools"); quitRound(); }
      { enrage("fog"); const q = R.qs[R.i]; q.sel = q.cs.slice(); submitAns("unsure"); ok(!q.answered && confSet().length === 2, "Noise leaves only Sure and Guess"); submitAns("guess"); ok(q.answered, "a guess still counts"); quitRound(); }
      // tools
      { startRound("fight", D[0]); const F = R.fight; let q = R.qs[R.i]; const wrong = q.opts.length - q.cs.length; useTool("cut"); ok(q.strike.length === Math.min(2, wrong) && q.strike.every(i => !q.cs.includes(i)) && !F.tools.cut, "Rule out crosses out two wrong answers, once"); useTool("heal"); ok(F.tools.heal === 1, "Repair waits until a heart is missing");
        fight(0, "sure", false); nextQ(); const php = F.php; useTool("heal"); ok(F.php === php + 1 && !F.tools.heal, "Repair gives a heart back"); q = R.qs[R.i]; useTool("swap"); ok(R.qs[R.i].key !== q.key && !F.tools.swap, "Swap draws another question"); quitRound(); }
      // winning, losing, the gauntlet
      { startRound("fight", D[0]); const F = R.fight; while (!F.down && R.qs.length <= 20) { fight(0, "sure", false); if (!F.down) nextQ(); } ok(F.php === 0 && R.over, "out of hearts ends the fight"); nextQ(); ok(R.finished && app.innerHTML.includes("wins this one") && !S.bosses[D[0]], "a lost fight isn't counted as a win"); }
      for (const d of D) { startRound("fight", d); const F = R.fight; ok(R.pool.length >= 20 && R.pool.every(q => String(domOf(q.obj)) === d), "boss " + d + " asks about its own domain"); let n = 0; while (!F.dead && n++ < 20) { fight(d, "sure", true); if (!F.dead) nextQ(); } const xp0 = S.xp; ok(F.dead, "boss " + d + " falls to sure answers"); nextQ();
        ok(R.finished && S.bosses[d] && S.bosses[d].h === 5 && S.xp >= xp0 + 50 && app.innerHTML.includes("You beat " + esc(F.name)), "boss " + d + " is on the board, with bonus XP"); }
      ok(S.ach.gauntlet && S.ach.untouched, "Gauntlet Runner and Untouchable"); bossHub(); ok(D.every(d => app.innerHTML.includes(esc(EXAM.bosses[d].n)) && app.innerHTML.includes("bossIntro('" + d + "')")) && app.innerHTML.includes("bossIntro('final')"), "the gauntlet page lists every boss");
      for (const k of D.concat("final")) { bossIntro(k); ok(els.modal.innerHTML.includes(esc(EXAM.bosses[k].line)) && els.modal.innerHTML.includes("<svg"), "boss " + k + " introduces itself"); closeModal(); } }
    // hit pops, combos, and nothing that could give an answer away in a mock
    PF.type = "mixed"; startRound("practice", Object.assign({}, PF)); GFX.log = []; for (let i = 0; i < 6; i++) { ans(R.qs[R.i], true); nextQ(); }
    ok(GFX.streak === 6 && GFX.log.filter(c => c === "call").length === 2 && GFX.log.filter(c => /^pop (good|crit)/.test(c)).length === 6, "hit pops and combo callouts at 3 and 5 in a row"); GFX.log = []; ans(R.qs[R.i], false); ok(GFX.streak === 0 && GFX.log.includes("pop miss") && GFX.log.includes("call lost"), "a miss ends the run"); quitRound();
    startRound("mock"); GFX.log = []; R.qs.forEach((q, i) => { if (q.pbq) return; navGo(i); navPick(q.cs[0]); }); ok(!GFX.log.length, "mock picks never trigger effects"); quitRound(); clearMock();
    S.audio.arcade = false; GFX.log = []; startRound("practice", Object.assign({}, PF)); ans(R.qs[R.i], true); ok(!GFX.log.length, "arcade off = no effects"); S.audio.arcade = true; quitRound();
    startRound("quick"); loop("quick-stamp", 12, 1); ok(GFX.lastRank && GFX.lastRank.rk === "S", "rank on quick-10 results");

    // ---------- the games: every statement is true or false as graded, and the clocks and boards keep their rules ----------
    { const bold = h => h.split("<b>").slice(1).map(x => x.split("</b>")[0]), kinds = new Set();
      for (let i = 0; i < 6000; i++) { const q = factQ(), k = q.key[1], b = bold(q.prompt); let t; kinds.add(k);
        if (k === "p") t = EXAM.ports.some(p => p[2] === b[0] && p[0] === b[1]); else if (k === "a") t = EXAM.acr.some(a => esc(a[0]) === b[0] && esc(a[1]) === b[1]);
        else if (k === "t") t = EXAM.tools.some(x => esc(x[0]) === b[0] && x[1] === b[1]); else if (k === "o") t = EXAM.osi.items.some(x => cap(x[0]) === b[0] && b[1] === "Layer " + x[1] + ", " + EXAM.osi.layers[x[1]]);
        else { const s = QBY[q.src]; t = q.prompt.includes("Answer: <b>" + s.c + "</b>"); ok(t || s.w.some(w => q.prompt.includes("Answer: <b>" + w + "</b>")), "the statement shows one of the question's own options"); }
        ok(q.opts[q.cs[0]] === (t ? "Fact" : "Fake") && q.key[0] === (t ? "f" : "x"), "Fact or Fake grades this right: " + plain(q.prompt)); ok(q.ex && !/undefined|null/.test(q.ex + q.prompt), "Fact or Fake explains itself: " + plain(q.ex)); }
      ok(kinds.has("a") && kinds.has("q") && kinds.has("p") === !!(EXAM.ports || []).length && kinds.has("t") === (EXAM.tools || []).length > 5 && kinds.has("o") === !!EXAM.osi, "Fact or Fake draws from every list the exam has: " + [...kinds].join("")); }
    startRound("fact"); ok(R.stopClock && app.innerHTML.includes(">Fact<") && app.innerHTML.includes(">Fake<"), "Fact or Fake shows two buttons"); ans(R.qs[0], true); ok(app.innerHTML.includes(R.qs[0].ex), "and the reason afterwards"); quitRound();
    startRound("attack"); { const gap = () => Math.round((R.left - 60000) / 1000); ok(R.deadline && R.endless, "Time Attack runs on one clock"); ans(R.qs[0], true); ok(R.deadline == null && gap() === 6, "a right answer adds 6 seconds and stops the clock"); nextQ(); ok(R.deadline && R.left == null, "the clock runs again with the next question");
      ans(R.qs[1], false); ok(gap() === 2, "a wrong answer takes 4 seconds"); nextQ(); R.deadline = Date.now() + 3000; ans(R.qs[2], false); ok(R.left === 0 && R.over && app.innerHTML.includes("See results"), "out of time ends the game"); nextQ(); ok(R.finished && S.best.attack && S.best.attack.n === 3 && app.innerHTML.includes("points"), "Time Attack keeps your best"); }
    startRound("link"); { const wrongPair = () => { const j = LK.Rt.findIndex(x => x.k !== LK.L[0].k && !LK.hit.has(x.k)); linkTap("a", 0); linkTap("b", j); }, right = i => { const x = LK.L[i]; linkTap("a", i); linkTap("b", LK.Rt.findIndex(y => y.k === x.k)); };
      for (let b = 0; b < 12; b++) { ok(LK.L.length === 5 && new Set(LK.L.map(x => x.a)).size === 5 && new Set(LK.L.map(x => x.b)).size === 5, "Link-Up deals five distinct pairs"); if (b === 1) { const u = LK.until, a0 = S.miss.length; wrongPair(); ok(LK.until === u - 4000 && !LK.hit.size && LK.run === 0, "a wrong pair costs 4 seconds"); }
        ok(LK.L.every(x => app.innerHTML.includes(esc(x.a)) && app.innerHTML.includes(esc(x.b))), "Link-Up shows every term and meaning"); const n = LK.n; for (let i = 0; i < 5; i++) right(i); ok(LK.n === n + 1, "a finished board deals the next one"); }
      const pts = LK.pts; linkEnd(); ok(R.finished && S.best.link.p === pts && R.qs.filter(q => !q.ok).length === 1 && app.innerHTML.includes("You cleared 12 boards"), "Link-Up results and best score"); }
    startRound("survival"); ans(R.qs[0], false); nextQ(); ok(R.lives === 2, "Survival takes a life"); for (let i = 0; i < 10; i++) { ans(R.qs[R.i], true); nextQ(); } ok(R.lives === 3 && R.limit < 20, "ten in a row repairs a life while the timer gets shorter"); quitRound();
    // ---------- Review: three times right, each after a longer break ----------
    { const keep = JSON.stringify(S.miss), q = WRITTEN[3]; S.miss = []; addMiss(q); ok(S.miss.length === 1 && isDue(S.miss[0]), "a miss is due at once"); reviewHub(); ok(app.innerHTML.includes("1 question due now") && app.innerHTML.includes("pileDrop('" + q.key + "')"), "Review shows the pile");
      ok(missHit(q.key) === "step" && !isDue(S.miss[0]) && S.miss[0].due > Date.now() + .9 * DAY && missHit(q.key) === false && S.miss[0].box === 1, "right once: back in a day, and not before"); S.miss[0].due = 0; missHit(q.key); ok(S.miss[0].box === 2 && S.miss[0].due > Date.now() + 2.9 * DAY, "right twice: back in three days");
      S.miss[0].due = 0; startRound("review"); ok(R.qs.length === 1 && R.qs[0].key === q.key, "Review asks the due question"); ans(R.qs[0], true); ok(!S.miss.length && S.ach.review, "the third time it leaves the pile"); quitRound();
      addMiss(q); S.miss[0].box = 2; S.miss[0].due = 0; startRound("review"); ans(R.qs[0], false); ok(S.miss[0].box === 0 && isDue(S.miss[0]), "a miss starts it over"); quitRound(); pileDrop(q.key); ok(!S.miss.length, "a question can be taken out by hand"); reviewHub(); ok(app.innerHTML.includes("Nothing here yet"), "an empty pile says what to do");
      [5, 6, 7, 8].forEach(i => addMiss(WRITTEN[i])); startRound("smart"); ok(R.qs.length === 15 && [5, 6, 7, 8].every(i => R.qs.some(x => x.key === WRITTEN[i].key)) && new Set(R.qs.map(x => x.key)).size === 15, "today's session starts from what is due"); quitRound(); S.miss = JSON.parse(keep); }
    // ---------- a second try, the daily calendar, saved rules, task sets, the half exam ----------
    startRound("obj", objIds[0]); { const bad = []; for (let i = 0; i < R.qs.length; i++) { const q = R.qs[i]; ans(q, i > 2); if (i < 3) bad.push(q.key); nextQ(); } ok(app.innerHTML.includes("Retry the 3 you missed") && app.innerHTML.includes("startRound('retry')"), "results offer the misses again"); startRound("retry"); ok(R.qs.map(q => q.key).sort().join() === bad.sort().join() && R.qs.every(q => !q.answered), "a second try asks exactly those"); quitRound(); }
    { const day = dayKey(Date.now() - 3 * DAY), st = JSON.stringify(S.dchal); delete S.dlog[day]; dailyHub(0); ok(app.innerHTML.includes("startRound('daily','" + dayKey(Date.now()) + "')") || app.innerHTML.includes("dailyDay('" + dayKey(Date.now()) + "')"), "the calendar has today"); dailyHub(-1); ok(app.innerHTML.includes("startRound('daily','"), "last month can be played");
      startRound("daily", day); const keys = R.qs.map(q => q.key).join(); ok(R.qs.length === 10 && keys === dailyQs(day).map(q => q.key).join() && keys !== dailyQs().map(q => q.key).join(), "a missed day has its own ten questions"); for (let i = 0; i < 10; i++) { ans(R.qs[i], i !== 4); nextQ(); }
      ok(S.dlog[day] === "1111011111" && JSON.stringify(S.dchal) === st, "an older day is logged without touching the streak"); const txt = dailyText(day); ok(txt.includes("9/10") && !R.qs.some(q => txt.includes(plain(q.prompt).slice(0, 20))), "the shared result gives nothing away"); dailyDay(day); ok(els.modal.innerHTML.includes("9/10"), "a played day opens its result"); closeModal(); }
    { S.presets = []; customSetup(); CG = { doms: [Object.keys(EXAM.domains)[1]], type: "exam", n: 5, qt: 90, lim: 15, end: false }; cgSaveAsk(); document.getElementById("cgname").value = "Fifteen <b>minutes</b>"; cgSave(); ok(S.presets.length === 1 && app.innerHTML.includes("cgSaved(0)") && !app.innerHTML.includes("Fifteen <b>"), "own rules are saved, and their name can't break the page");
      cgPreset(0); ok(CG.end && CG.n === EXAM.questions, "exam simulation preset"); cgSaved(0); ok(CG.n === 5 && CG.qt === 90 && CG.lim === 15 && CG.type === "exam", "saved rules come back"); startRound("custom", CG); ok(R.qs.length === 5 && R.qs.every(q => q.exhibit || q.multi) && R.deadline > Date.now(), "and play as saved"); quitRound(); customSetup(); cgDrop(0); ok(!S.presets.length, "saved rules can be deleted"); }
    startRound("tasks"); ok(R.nav && R.qs.length === 6 && R.qs.every(q => q.pbq) && new Set(R.qs.map(q => q.key)).size === 6 && R.total === 1800, "a task set has six different tasks in 30 minutes"); quitRound();
    startRound("mock", "half"); ok(R.qs.length === Math.round(EXAM.questions / 2) && R.qs.filter(q => q.pbq).length === 2 && R.total === Math.round(EXAM.minutes / 2) * 60, "the half exam is half of everything"); navPick(0); quitRound(); ok(savedMockSummary().form === "half", "a paused half exam stays a half exam"); mockHub(); ok(app.innerHTML.includes("resumeMock()"), "and can be resumed"); clearMock();
    // ---------- cases: nothing on the page names the right next step before the pick ----------
    for (const c of CASES.filter(c => c.steps.some(s => s.m)).slice(0, 6)) { startCase(c.id); c.steps.forEach((s, i) => { const bar = (app.innerHTML.match(/aria-current="step" title="([^"]*)"/) || [])[1]; ok(i ? bar === METH_FULL[c.steps[i - 1].m] || !c.steps[i - 1].m : !bar, "case " + c.id + " decision " + (i + 1) + ": the bar shows the step just made, not the one to come");
        const good = s.o.findIndex(o => o[1]); ok(!app.innerHTML.includes(s.o[good][2]) && !s.o.some(o => o[2].length > 30 && app.innerHTML.includes(o[2]) && !(i && c.steps[i - 1].o.includes(o))), "case " + c.id + " keeps its feedback until the pick"); casePick(good); }); }

    console.log("  " + engineChecks(ok));
    { const line = shellChecks(ok); if (!/none/.test(line)) console.log("  " + line); }
    if (typeof NL_IOS !== "undefined") console.log("  " + consoleChecks(ok));

    // backup round trip
    const xp = S.xp; ok(xp > 0, "xp earned"); const code = backupCode(); ok(code.startsWith(EXAM.codePrefix + ":"), "backup prefix");
    const back = parseBackup(code); ok(back.xp === xp, "backup round trip");
    let bad = false; try { parseBackup("NOPE:xyz"); } catch (e) { bad = true; } ok(bad, "invalid backup rejected");
    saveScreen(); vals.rcode = code; S.xp = 0; restoreAsk(); doRestore(); ok(S.xp === xp, "restore brings progress back");
    save(); ok(store[EXAM.key], "saved under " + EXAM.key);
    home(); return { q: EXAM.qs.length, objs: objIds.length, sims: EXAM.sims.length + " sims, " + (EXAM.labs || []).length + " labs, " + (EXAM.cases || []).length + " cases" + (CL_LABS.length ? ", " + CL_LABS.length + " config labs" : "") + (NL_SCEN.length ? ", " + NL_SCEN.length + " " + NW_LAB.name + " tickets" : "") + (EXAM.subnet ? ", subnetting + VLSM" : ""), xp: S.xp };
  })();`);
  return run(...Object.values(ctx), ok);
}

(async () => {
  for (const f of files) { const r = await runPage(f); console.log("✔ " + path.basename(path.dirname(f)) + ": " + r.q + " questions, " + r.objs + " objectives, " + r.sims + ", all modes played"); }
  console.log("ALL TESTS PASSED");
})().catch(e => { console.error("FAIL: " + (e && e.stack || e)); process.exit(1); });
