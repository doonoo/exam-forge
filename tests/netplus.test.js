// Exam Forge — Network+ N10-009 game: headless smoke test.
// Usage (from the repo root):  npm test   or   node tests/netplus.test.js [path-to-game.html]
// Extracts the page's <script>, stubs the DOM/browser APIs, validates all content,
// then plays every mode. Exits non-zero on the first failure.
const fs = require("fs");
// single-word echo cap for Network+ lives with the engine copy of the same questions
const NET_SINGLE_CAP = +((fs.readFileSync(require("path").join(__dirname, "..", "content", "network-plus-n10-009", "01-meta.js"), "utf8").match(/EXAM\.maxSingleEcho=(\d+)/) || [])[1] ?? -1);
const file = process.argv[2] || require("path").join(__dirname, "..", "legacy", "netplus-classic", "index.html");
const html = fs.readFileSync(file, "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("FAIL: no <script> block found"); process.exit(1); }
const src = m[1].replace(/hud\(\);home\(\);initCloud\(\);\s*$/, "");

// ---- browser stubs ----
const vals = {};
const mkEl = id => ({ id, innerHTML: "", textContent: "", style: {}, disabled: false, dataset: {},
  focus() {}, select() {}, setSelectionRange() {}, get value() { return vals[id] || ""; }, set value(v) { vals[id] = v; },
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } } });
const els = {};
global.document = { getElementById: id => els[id] || (els[id] = mkEl(id)), addEventListener() {}, querySelector: () => mkEl(), querySelectorAll: () => [] };
const store = {}; let cloudDoc = null; let now = 0; const timers = [];
global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
global.performance = { now: () => now };
global.setInterval = f => { timers.push(f); return timers.length; }; global.clearInterval = () => {};
global.setTimeout = (f, ms) => { if (ms <= 2500) Promise.resolve().then(f); return 1; }; global.clearTimeout = () => {};
global.btoa = s => Buffer.from(s, "binary").toString("base64"); global.atob = s => Buffer.from(s, "base64").toString("binary");
global.navigator = { clipboard: { writeText: async () => {} } };
global.window = { scrollTo() {}, claude: { use: async n => n === "db" ? { doc: () => ({ get: async () => ({ exists: !!cloudDoc, data: () => cloudDoc }), set: async d => { cloudDoc = d; } }) }
  : n === "user" ? { id: async () => "test-user" } : n === "downloads" ? { save: async () => ({ status: "saved" }) } : null } };


// ---- fake Web Audio so music/SFX code paths execute ----
const P = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
class FakeAC { constructor() { this.t = 0; this.state = "running"; this.sampleRate = 8000; this.destination = {}; this.nodes = 0; }
  get currentTime() { return this.t; } resume() { return Promise.resolve(); }
  createGain() { this.nodes++; return { gain: P(), connect() {} }; }
  createOscillator() { this.nodes++; return { type: "", frequency: P(), detune: P(), connect() {}, start() {}, stop() {} }; }
  createBiquadFilter() { return { type: "", frequency: P(), Q: P(), connect() {} }; }
  createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
  createBufferSource() { this.nodes++; return { buffer: null, connect() {}, start() {}, stop() {} }; }
  createWaveShaper() { this.shapers = (this.shapers || 0) + 1; return { curve: null, oversample: "", connect() {} }; } }
const ok = (c, msg) => { if (!c) throw new Error(msg); };
eval(src + `
(async () => {
  const ans = q => { if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(Math.random() < .7 ? q.cs[0] : (q.cs[0] + 1) % q.opts.length); };

  // ---------- content validation ----------
  ok(CONCEPTS.length === CONCEPT_OBJ.length, "CONCEPT_OBJ length mismatch");
  ok(HARD.length === HARD_OBJ.length, "HARD_OBJ length mismatch");
  CONCEPTS.forEach((x, i) => { ok(new Set([x[2], ...x[3]]).size === x[3].length + 1, "duplicate option in cq" + i);
    ok(WHY["cq" + i] && WHY["cq" + i].length === x[3].length, "WHY missing/misaligned for cq" + i); });
  HARD.forEach((x, i) => { const all = [...[].concat(x[3]), ...x[4]]; ok(new Set(all).size === all.length, "duplicate option in hq" + i);
    ok(WHY["hq" + i] && WHY["hq" + i].length === x[4].length, "WHY missing/misaligned for hq" + i); });
  const ac = ACR.map(a => a[0]); ok(new Set(ac).size === ac.length, "duplicate acronym");
  ok(new Set(ACR.map(a => a[1])).size === ACR.length, "duplicate acronym meaning");
  ACR.forEach(a => ok(ACR_DESC[a[0]], "ACR_DESC missing for " + a[0]));
  PORTS.forEach(p => ok(PORT_INFO[p.p], "PORT_INFO missing for " + p.p));
  OBJS.forEach(([o]) => { ok(STUDY[o], "STUDY missing for " + o); ok(objPool(o).length || OBJ_GEN[o], "no questions for objective " + o); });
  SCEN.forEach(s => s.steps.forEach((t, j) => ok(t.o.filter(o => o[1]).length === 1, "case " + s.id + " step " + j + " needs exactly 1 correct")));
  for (const L of [MEDIA, ATTACKS, CMDS, DNSREC]) ok(new Set(L.map(x => x[1])).size === L.length, "duplicate sim choice");
  // ---------- exam-style stems: every written question is a scenario ----------
  { const wc = s => String(s).replace(/<[^>]+>/g, "").split(/\\s+/).filter(Boolean).length;
    ok(Object.keys(STEMS).length === CONCEPTS.length, "every written question needs a scenario stem");
    CONCEPTS.forEach((x, i) => { ok(x[1] === STEMS["cq" + i], "stem not applied cq" + i); ok(wc(x[1]) >= 15, "stem too short cq" + i); ok(/\\?$/.test(x[1].trim()), "stem must end with a question cq" + i); });
    const all = CONCEPTS.map(x => x[1]).concat(HARD.map(x => x[1]));
    const avg = all.reduce((a, s) => a + wc(s), 0) / all.length; ok(avg >= 22, "average stem too short: " + avg.toFixed(1));
    const q = all.filter(s => /\\b(BEST|FIRST|NEXT|MOST|LEAST|MINIMUM|HIGHEST|PRIMARY|MAIN)\\b/.test(s)).length / all.length;
    console.log("✔ scenario stems: avg", avg.toFixed(1), "words,", Math.round(q * 100) + "% qualifier wording"); }
  { const ks = Object.keys(EXPL); ks.forEach(k => { const i = +k.slice(2), arr = k[0] === "c" ? CONCEPTS : HARD; ok(arr[i], "EXPL key out of range " + k); ok((k[0] === "c" ? arr[i][4] : arr[i][5]) === EXPL[k], "EXPL not applied " + k); ok(EXPL[k].split(/\\s+/).length >= 80, "explanation too short " + k); ok(k[0] === "c" ? i < 181 : i < 161, "EXPL should only cover the original questions " + k); });
    console.log("✔ verbose explanations:", ks.length, "of 342 original questions"); }
  console.log("✔ content:", CONCEPTS.length, "written,", HARD.length, "exam-style,", ACR.length, "acronyms,", SCEN.length, "cases,", SIMS.length, "sims");

  // ---------- difficulty: answer length must not give answers away ----------
  { const strip = s => String(s).replace(/<[^>]+>/g, "");
    const rate = (items) => { let l = 0, t = 0; for (const [c, w] of items) { const m = Math.max(...w.map(s => s.length)); if (c > m) l++; if (c > m * 1.3 && c - m >= 10) t++; } return { l: l / items.length, t: t / items.length }; };
    const banks = { written: CONCEPTS.map(x => [strip(x[2]).length, x[3].map(strip)]),
      examstyle: HARD.map(x => [Math.min(...[].concat(x[3]).map(s => strip(s).length)), x[4].map(strip)]),
      cases: SCEN.flatMap(s => s.steps.map(st => [st.o.find(o => o[1])[0].length, st.o.filter(o => !o[1]).map(o => o[0])])) };
    for (const k in banks) { const r = rate(banks[k]);
      ok(r.l >= 0.10 && r.l <= 0.40, k + ": correct answer is the longest option " + Math.round(r.l * 100) + "% of the time (keep 10–40%)");
      ok(r.t <= 0.03, k + ": " + Math.round(r.t * 100) + "% have a clearly-longer correct answer (keep ≤3%)"); }
    console.log("✔ answer-length balance (no length tells)"); }
  // ---------- difficulty: no word-match giveaways or self-eliminating distractors (tests/giveaways.js) ----------
  { const bank = CONCEPTS.map((x, i) => [x[0], x[1], null, x[2], x[3], x[4], WHY["cq" + i]]).concat(HARD.map((x, i) => [x[0], x[1], x[2], x[3], x[4], x[5], WHY["hq" + i]]));
    const G = require("./giveaways.js")(bank, i => i < CONCEPTS.length ? "cq" + i : "hq" + (i - CONCEPTS.length));
    ok(!G.echo.length, "correct option echoes the stem (word-match giveaway): " + G.echo.join("; "));
    ok(!G.silly.length, "wrong option rules itself out: " + G.silly.join(", "));
    ok(!G.number.length, "a number from the stem reappears only in the correct option (like 6 GHz -> Wi-Fi 6E): " + G.number.join("; "));
    ok(!G.lone.length, "the correct option is the only one repeating any key word from the stem: " + G.lone.join("; "));
    ok(NET_SINGLE_CAP >= 0 && G.single.length <= NET_SINGLE_CAP, "single-word echoes " + G.single.length + " (max " + NET_SINGLE_CAP + " from content/network-plus-n10-009/01-meta.js): " + G.single.join("; "));
    ok(Object.keys(GFIX).every(k => { const i = +k.slice(2), c = k[0] === "c", x = c ? CONCEPTS[i] : HARD[i], f = GFIX[k];
      return x && (!f.w || x[c ? 3 : 4] === f.w) && (!f.y || WHY[k] === f.y) && (!f.c || x[c ? 2 : 3] === f.c) && (!f.s || (x[1] === f.s && (!c || STEMS[k] === f.s))) && (!f.e || (x[c ? 4 : 5] === f.e && (!EXPL[k] || EXPL[k] === f.e))); }), "every GFIX rewrite applied");
    console.log("✔ no giveaways:", bank.length, "questions,", Object.keys(GFIX).length, "GFIX rewrites,", G.single.length, "single-word echoes (cap " + NET_SINGLE_CAP + ")"); }

  // ---------- screens ----------
  home(); objMap(); domainPick(); simList(); fcHome(); studyHome(); studyHome("dhcp"); portRef(); glossary(); glossary("vlan");
  practiceSetup(); rapidSetup(); customSetup(); saveScreen(); scenList(); labsHub();
  home(); for (const t of ["Learn", "Practice", "Test yourself", "labsHub()", "mockStart()"]) ok(els.app.innerHTML.includes(t), "home missing " + t);
  ok(!els.app.innerHTML.includes("domainPick()") && !els.app.innerHTML.includes("startRound('hard')"), "redundant modes should be gone from home");
  { let total = 0; OBJS.forEach(([o]) => { const D = DEEP[o]; ok(D && D.s.length >= 3 && D.sc.length >= 3 && D.tr.length >= 3, "deep dive incomplete for " + o);
      const n = (D.s.flat().join(" ") + D.sc.flat().join(" ") + D.tr.join(" ")).replace(/<[^>]+>/g, "").length; ok(n >= 2700, "deep dive too thin for " + o + ": " + n); total += n;
      studyObj(o); ok(els.app.innerHTML.includes("Deep dive") && els.app.innerHTML.includes("Common traps"), "deep dive not rendered " + o); });
    studyHome("spine"); ok(els.app.innerHTML.includes("1.6"), "study search should cover deep-dive text");
    // every official N10-009 item has a checklist entry AND is taught in the lesson text
    { const strip = x => String(x).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&"); let items = 0;
      OBJS.forEach(([o]) => { ok(CHK[o] && CHK[o].length >= 7, "official checklist missing for " + o); const D = DEEP[o];
        const txt = strip(D.s.flat().join(" ") + " " + D.sc.flat().join(" ") + " " + D.tr.join(" ")).toLowerCase();
        CHK[o].forEach(([t, k, d]) => { items++; ok(d && d.length >= 60, "checklist description too thin: " + t); ok(k.split("|").some(w => txt.includes(w.toLowerCase())), "lesson " + o + " never teaches official item: " + t); });
        studyObj(o); ok(els.app.innerHTML.includes("Official objective checklist"), "checklist not rendered " + o); });
      ok(items >= 400, "expected 400+ official items, got " + items); studyHome("band steering"); ok(els.app.innerHTML.includes("2.3"), "search covers checklist");
      console.log("✔ official objective coverage:", items, "items, all taught in the lessons"); }
    console.log("✔ study deep dives:", Math.round(total / 1000) + "k characters across 25 objectives"); }
  console.log("✔ screens render");

  // ---------- classic rounds ----------
  for (let k = 0; k < 40; k++) for (const kind of ["speed", "domain", "hard", "boss", "daily", "obj"]) {
    startRound(kind, kind === "obj" ? pick(OBJS)[0] : String(k % 5 + 1));
    for (const q of R.qs) { ok(q.cs.every(i => i >= 0) && new Set(q.opts).size === q.opts.length, "bad question " + q.key); ok(q.why && q.why.length === q.ds.length, "no why for " + q.key); }
    for (let i = 0; i < R.qs.length; i++) { ans(R.qs[R.i]); nextQ(); }
  }
  if (S.miss.length) { startRound("review"); for (let i = 0; i < R.qs.length; i++) { ans(R.qs[R.i]); nextQ(); } }
  // Mock exam: real-test navigation (pick, change, flag, navigate, review, submit)
  let clMock = 0;
  for (let run = 0; run < 6; run++) {
    startRound("mock"); ok(R.nav && R.qs.length === 90, "mock should be 90 nav questions");
    ok(R.qs.slice(0, 3).every(q => q.pbq) && R.qs.slice(3, 8).every(q => q.exhibit), "mock should open with 3 PBQs then exhibit items");
    ok(R.qs.filter(q => q.pbq).length === 3, "mock should have 3 PBQs");
    ok(R.qs.filter(q => q.d === 1).length === 21 && R.qs.filter(q => q.d === 4).length === 13, "mock domain weights changed");
    ok(new Set(R.qs.map(q => q.key)).size === 90, "mock has duplicate questions");
    const want = [];
    let pbqPts = 0;
    R.qs.forEach((q, i) => { navGo(i); if (q.cl) { clMock++; ok(!qDone(q) && els.app.innerHTML.includes("mterm") && !/cltask ok|✔/.test(els.app.innerHTML), "config lab PBQ shows a terminal and no ticks before submit");
        for (const [dev, cmds] of q.L.solution) { if (q.st.devs.length > 1) mockClDev(dev); for (const c of cmds) mockClRun(c); } ok(qDone(q), "config lab PBQ counts as answered"); pbqPts += 1; return; }
      if (q.pbq) { // fill a PBQ: row 0 wrong, rest right, then fix row 0 on the first PBQ only
        const d = q.data, base = q.s.vlsm ? ip2i([...d.base, 0]) : 0;
        d.rows.forEach((r, j) => { if (q.s.vlsm) { pbqSet("p", j, "/" + r.p); pbqSet("n", j, i2ip(base + r.net)); } else pbqSet("p", j, r.a); });
        navPick(0); ok(!q.sel.length, "navPick must ignore PBQs"); ok(qDone(q), "PBQ should count as answered");
        if (i > 0) { pbqSet("p", 0, q.s.vlsm ? "/24" : "__wrong__"); pbqPts += (d.rows.length - 1) / d.rows.length; } else pbqPts += 1;
        return; }
      if (i % 10 === 9) return; // leave some blank
      const wrong = (q.cs[0] + 1) % q.opts.length; navPick(wrong); // first a wrong pick...
      if (i % 3) { if (q.multi) { q.sel.slice().forEach(s => navPick(s)); ok(!q.sel.length, "deselect"); } q.cs.forEach(c => navPick(c)); want[i] = true; } else want[i] = q.multi ? q.sel.slice().sort().join() === q.cs.join() : false; // ...then change answer
      if (i % 7 === 0) navFlag(); });
    navGo(1); navFlag(); ok(R.qs[1].flag && R.qs[7].flag && !R.qs[8].flag, "flagging"); ok(R.score === 0, "mock must not grade before submit");
    navGo(0); navGo(-1); navGo(999); navReview(); ok(els.app.innerHTML.includes("Review your answers"), "review screen"); navSubmitAsk(9); closeModal();
    endRound(); const exp = want.filter(Boolean).length;
    ok(R.score === exp, "mock graded " + R.score + " expected " + exp);
    const credit = R.qs.filter(q => q.pbq).reduce((t, q) => t + q.credit, 0); ok(Math.abs(credit - pbqPts) < 1e-9, "PBQ partial credit " + credit + " vs " + pbqPts);
    ok(els.app.innerHTML.includes("PBQs:") && els.app.innerHTML.includes("Practice this sim"), "PBQ results shown");
    ok(!S.miss.some(m => String(m.key).startsWith("pbq_")), "PBQs must not enter the mistakes pile"); ok(els.app.innerHTML.includes("Estimated scaled score"), "scaled score shown");
  }
  ok(clMock >= 1, "mock exams include config lab PBQs");
  { // config lab PBQ: partial credit, state kept per question, results show solution + practice link
    startRound("mock"); const L = CL_LABS.find(x => x.id === "trunk"); const q = mkClPbq(L); const j = R.qs.findIndex(x => x.pbq); R.qs[j] = q; navGo(j);
    ["en", "conf t", "vlan 99", "name NATIVE", "int gi0/24", "sw mode trunk"].forEach(c => mockClRun(c)); navGo(j + 1); navGo(j); ok(q.st.log[0].join(" ").includes("sw mode trunk") && els.app.innerHTML.includes("sw mode trunk"), "lab state survives navigation");
    ok(els.mprompt.textContent.includes("(config-if)#"), "prompt restored"); ok(CL === null || CL.L !== L || CL !== q.st, "exam lab doesn't hijack the Config Lab screen state");
    endRound(); ok(Math.abs(q.credit - 0.5) < 1e-9 && q.rowRes.length === 4, "half the requirements = 50% credit: " + q.credit); ok(els.app.innerHTML.includes("Practice this lab") && els.app.innerHTML.includes("switchport trunk native vlan 99"), "results show the lab solution");
    const q2 = mkClPbq(CL_LABS.find(x => x.id === "vpc")); ok(!qDone(q2) && q2.d === 1 && q2.data.rows.length === 4, "fresh lab PBQ"); }
  ok(scaledEst(0) === 100 && scaledEst(100) === 900 && scaledEst(78) >= 720 && scaledEst(76) < 720, "scaled estimate mapping");
  startRound("mock"); navGo(3); navPick(R.qs[3].cs[0]); R.deadline = Date.now() - 1; tickExam(); ok(els.app.innerHTML.includes("time's up"), "mock time-up submits");
  // test-yourself modes must be exam-level only (no recall drills)
  { const recall = /^(pn|pp|os|ic|am|ma|sn|sh)/;
    for (let k = 0; k < 20; k++) { for (const kind of ["boss", "mock"]) { startRound(kind); ok(!R.qs.some(q => !q.pbq && recall.test(q.key)), kind + " contains a recall drill"); }
      startRapid("blitz", 15); ok(!R.qs.some(q => recall.test(q.key)), "rapid contains a recall drill"); }
    const shares = { hard: 0, concept: 0, sub: 0 }; for (let i = 0; i < 3000; i++) { const q = genTest(); if (q.key[0] === "h") shares.hard++; else if (q.key[0] === "c") shares.concept++; else shares.sub++; }
    ok(shares.hard > 1600 && shares.sub > 30, "genTest mix off: " + JSON.stringify(shares));
    for (let i = 0; i < 3000; i++) { const q = G.subHard(); ok(q.cs.length === 1 && new Set(q.opts).size === 4 && q.why.length === 3, "bad subHard " + q.key);
      if (q.key.startsWith("sx")) { const m = q.key.slice(2).split("/"); const ip = ip2i(m[0].split(".").map(Number)), p = +m[1], c = calc(ip, p), pick = ip2i(q.opts[q.cs[0]].split(".").map(Number));
        ok(pick >= c.first && pick <= c.last && pick !== ip, "subHard picked an invalid host " + q.key); } }
    startRapid("blitz", 15); const lq = R.qs.find(q => String(q.prompt).split(" ").length > 25); if (lq) { R.i = R.qs.indexOf(lq); ok(qLimit(lq) > 15, "rapid should add reading time for long questions"); }
    console.log("✔ test modes exam-level only:", JSON.stringify(shares)); }
  console.log("✔ classic rounds + mock exam");
  // ---------- v32: spaced repetition in the mistakes pile ----------
  { const D = 864e5, q = mk(1, "cq0", CONCEPTS[0][1], CONCEPTS[0][2], CONCEPTS[0][3], CONCEPTS[0][4], { obj: CONCEPT_OBJ[0] });
    S.miss = S.miss.filter(m => m.key !== "cq0"); addMiss(q); const m = () => S.miss.find(x => x.key === "cq0");
    ok(m() && m().box === 0 && missIsDue(m()), "new miss is due now"); addMiss(q); ok(S.miss.filter(x => x.key === "cq0").length === 1, "no duplicates in the pile");
    ok(missHit("cq0") === "step" && m().box === 1 && m().due > Date.now() + D * 0.9 && m().due < Date.now() + D * 1.1, "1st right answer → back in 1 day");
    ok(missHit("cq0") === false && m().box === 1, "answering early doesn't advance it");
    m().due = Date.now() - 1; ok(missHit("cq0") === "step" && m().box === 2 && m().due > Date.now() + D * 2.9, "2nd → back in 3 days");
    m().due = Date.now() - 1; addMiss(q); ok(m().box === 0 && missIsDue(m()), "a miss resets it to due now");
    m().box = 2; m().due = Date.now() - 1; ok(missHit("cq0") === "grad" && !m(), "3rd spaced right answer graduates it");
    const keep = S.miss; S.miss = [{ key: "zz1", d: 1, due: Date.now() + 5 * D, box: 1 }, { key: "zz2", d: 1, due: 0, box: 0 }]; ok(missPick(10)[0].key !== "zz1" && missPick(10).some(x => x.key === "zz1"), "due items come first in Review"); S.miss = keep;
    S.miss = S.miss.filter(x => !String(x.key).startsWith("zz")); const old = { key: "cq1", d: 1, prompt: "p", c: "a", ds: ["b", "c", "d"], ex: "e" }; S.miss.push(old); ok(missIsDue(old), "old saves' entries (no box/due) count as due");
    S.miss = S.miss.filter(x => x !== old); home(); ok(els.app.innerHTML.includes("graduates"), "review card explains spacing");
    // v38: Review rebuilds bank questions from the current bank (a rewritten question must not come back with its old options)
    { const keep = S.miss, i = 333, x = HARD[i];
      S.miss = [{ key: "hq" + i, d: x[0], prompt: "OLD PROMPT", c: "OLD ANSWER", ds: ["old 1", "old 2", "old 3"], ex: "old", why: ["a", "b", "c"], box: 0, due: 0 },
        { key: "zzgen", d: 1, prompt: "Generated drill", c: "right", ds: ["w1", "w2", "w3"], ex: "e", why: ["1", "2", "3"], box: 0, due: 0 }];
      startRound("review"); const q = R.qs.find(z => z.key === "hq" + i), g = R.qs.find(z => z.key === "zzgen");
      ok(q && q.prompt === x[1] && q.c === x[3] && q.ds.slice().sort().join("|") === x[4].slice().sort().join("|"), "review shows the current bank text, not the snapshot saved when it was missed");
      ok(g && g.prompt === "Generated drill" && g.c === "right", "generated drills still come back from their snapshot");
      addMiss(q); ok(S.miss.find(m => m.key === "hq" + i).prompt === x[1], "a repeat miss refreshes the saved snapshot");
      S.miss = keep; }
    console.log("✔ spaced-repetition mistakes pile (+ review uses the current bank)"); }

  // ---------- practice / rapid / custom ----------
  for (const t of ["mixed", "written", "hard", "drills"]) for (const d of ["all", "1", "4"]) { PC = { dom: d, type: t }; startPractice(); if (!R || R.kind !== "practice") continue;
    for (let i = 0; i < 30; i++) { ans(R.qs[R.i]); nextQ(); } endRound(); }
  startRapid("blitz", 15); for (let i = 0; i < 20; i++) { if (i === 2) { now += 60000; timers[timers.length - 1](); } else ans(R.qs[R.i]); nextQ(); }
  startRapid("survival", 10); let g = 0; while (g++ < 50 && R.lives > 0) { answer((R.qs[R.i].cs[0] + 1) % R.qs[R.i].opts.length); nextQ(); }
  for (const k in PRESETS) { cusPreset(k); if (k === "weak" && !S.miss.length) continue; startCustom(); for (let i = 0, n = R.qs.length; i < n; i++) { ans(R.qs[R.i]); if (!R.noFb) nextQ(); } }
  for (const t of ["mixed", "written", "hard", "drills"]) for (const d of ["all", "2", "5"]) { PC = { dom: d, type: t }; const before = R; startQuick(); if (R === before) continue;
    ok(R.qs.length === 10, "quick 10 length " + t + d); for (let i = 0; i < 10; i++) { ans(R.qs[R.i]); nextQ(); } }
  console.log("✔ practice (endless + quick 10), rapid fire, custom");

  // ---------- subnetting, cases, sims, flashcards ----------
  startSubnet(); for (let i = 0; i < 200; i++) { vals.snin = sn.q.ans; checkSubnet(); nextSubnet(); }
  // Subnet Sprint: every generated answer is checked against independent math, then played right, wrong, skipped and timed out
  { const mk = p => p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0, toI = s => s.split(".").reduce((a, x) => a * 256 + +x, 0) >>> 0,
      toS = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
    for (let i = 0; i < 3000; i++) { const q = spGen(i % 2), t = q.prompt.replace(/<[^>]+>/g, "");
      let exp = null;
      if (q.t === "net" || q.t === "bc") { const [, ip, p] = t.match(/(\\d+\\.\\d+\\.\\d+\\.\\d+)\\/(\\d+)/); const n = toI(ip) & mk(+p); exp = toS(q.t === "net" ? n >>> 0 : (n | ~mk(+p)) >>> 0); }
      else if (q.t === "block") { const p = +t.match(/\\/(\\d+)/)[1]; exp = String(Math.pow(2, (32 - p) % 8 || 8)); }
      else if (q.t === "mask") { exp = toS(mk(+t.match(/\\/(\\d+)/)[1])); }
      else if (q.t === "hosts") { exp = String(Math.pow(2, 32 - +t.match(/\\/(\\d+)/)[1]) - 2); }
      else if (q.t === "vsize") { const n = +t.match(/needs (\\d+)/)[1]; let p = 30; while (Math.pow(2, 32 - p) - 2 < n) p--; exp = String(p); }
      else if (q.t === "vnext") { const [, ip, p] = t.match(/(\\d+\\.\\d+\\.\\d+\\.\\d+)\\/(\\d+)/); exp = toS(toI(ip) + Math.pow(2, 32 - p)); }
      else if (q.t === "vcarve") { const placed = [...t.matchAll(/(\\d+\\.\\d+\\.\\d+\\.\\d+)\\/(\\d+)/g)].slice(1); const last = placed[placed.length - 1];
        const need = +t.match(/Next: (\\d+) hosts/)[1]; let p = 30; while (Math.pow(2, 32 - p) - 2 < need) p--;
        exp = toS(toI(last[1]) + Math.pow(2, 32 - +last[2])) + "/" + p;
        ok(toI(exp.split("/")[0]) % Math.pow(2, 32 - p) === 0, "vcarve misaligned " + exp); }
      ok(exp !== null && q.ans === exp, \`sprint \${q.t}: \${t} → \${q.ans}, expected \${exp}\`); ok(q.ex && q.ex.length > 20, "sprint explanation " + q.t); }
    ok(spSame("/26", "26") && spSame("26", "26") && spSame("10.001.2.0", "10.1.2.0") && spSame("10.1.2.128 /26", "10.1.2.128/26") && !spSame("10.1.2.128", "10.1.2.128/26") && !spSame("10.1.2.128/25", "10.1.2.128/26"), "sprint answer matching");
    sprintIntro(); ok(els.app.innerHTML.includes("Subnet Sprint"), "sprint intro"); sprintStart();
    for (let i = 0; i < 300; i++) { vals.spin = (SP.q.t === "vsize" && i % 2 ? "/" : "") + SP.q.ans; spCheck(); }
    ok(SP.ok === 300 && SP.combo === 300 && !SP.wait, "sprint right answers " + SP.ok);
    vals.spin = "999"; spCheck(); ok(SP.wait && SP.combo === 0 && SP.miss.length === 1, "sprint miss"); spNext(); spCheck(true); ok(SP.miss.length === 2, "sprint skip"); spNext();
    SP.end = 0; timers[timers.length - 1](); ok(SP.over && els.app.innerHTML.includes("Time!") && S.spBest === 300, "sprint end"); spCheck(); ok(SP.n === 302, "no answers after time"); }
  SCEN.forEach((s, i) => { playScen(i); s.steps.forEach(() => { const k = sc.opts.findIndex(o => o.ok); pickStep(k); advanceStep(); }); });
  for (let k = 0; k < 50; k++) for (const s of SIMS) { startSim(s.id); const d = SM.data;
    d.rows.forEach((r, i) => { if (s.vlsm) { const base = ip2i([...d.base, 0]); vals["p" + i] = "/" + r.p; vals["n" + i] = i2ip(base + r.net); } else vals["p" + i] = r.a; });
    submitSim(); ok(els.simafter.innerHTML.includes("100%"), "sim not perfect: " + s.id); }
  for (const id in DECKS) { startFC(id, true); for (let i = 0; i < 10 && FC && FC.cards[FC.i]; i++) { flipFC(); rateFC(true); } }
  console.log("✔ subnetting, cases, sims, flashcards");


  // ---------- music & sound ----------
  window.AudioContext = FakeAC; audWake(); ok(AUD.ctx, "audio init");
  for (const id in TRACKS) { setAudio("track", id); AUD.trackId = id; AUD.track = TRACKS[id]; for (let i = 0; i < 200; i++) { AUD.ctx.t += 0.05; audSched(); } }
  ok(HYPE.length >= 5 && ["dubstep", "techno", "epic", "dnb", "trance"].every(k => TRACKS[k] && TRACKS[k].hype), "hype tracks present");
  for (const k of HYPE) { const n0 = AUD.ctx.nodes; AUD.track = TRACKS[k]; for (let st = 0; st < 16 * 8; st++) TRACKS[k].play(st, AUD.ctx.t + st * .1, .1); ok(AUD.ctx.nodes - n0 > 150, k + " should schedule plenty of notes across its 8-bar phrase"); }
  ok(AUD.ctx.nodes > 200, "tracks scheduled notes");
  { const rock = Object.keys(TRACKS).filter(k => TRACKS[k].genre === "rock"), hh = Object.keys(TRACKS).filter(k => TRACKS[k].genre === "hiphop");
    ok(rock.length >= 3 && hh.length >= 3, "rock and hip-hop tracks present"); ok(Object.keys(TRACKS).every(k => TRACKS[k].genre), "every track has a genre");
    for (const k of [...rock, ...hh]) { const n0 = AUD.ctx.nodes; for (let st = 0; st < 16 * 12; st++) TRACKS[k].play(st, AUD.ctx.t + st * .1, .1); ok(AUD.ctx.nodes - n0 > 120, k + " should schedule plenty of notes"); }
    ok(AUD.ctx.shapers === 1, "distortion bus built once per audio context"); ok(distBus() === distBus(), "distortion bus cached");
    const mus0 = S.audio.music; S.audio.music = false;
    for (const [mode, pool] of [["shufrock", rock], ["shufhiphop", hh]]) { setAudio("track", mode); for (let i = 0; i < 20; i++) { AUD.shufPick = true; audScene(true); ok(pool.includes(AUD.trackId), mode + " stays in its genre"); } }
    ok(rock.some(k => HYPE.includes(k)) && hh.some(k => HYPE.includes(k)) && hh.some(k => CHILL.includes(k)), "genre tracks join hype/chill pools");
    soundPanel(); ok(["Shuffle rock", "Shuffle hip-hop", "🎸 Rock", "🎤 Hip-hop", "Arena Rock", "Trap Banger"].every(x => els.modal.innerHTML.includes(x)), "panel lists genres"); closeModal();
    // v26: scene maps, Auto: Mix, favorites, tempo
    for (const k in SCENE_HYPE) ok(TRACKS[SCENE_HYPE[k]] && TRACKS[SCENE_HYPE[k]].hype, "hype scene " + k + " must be a hype track");
    for (const k in SCENE_CHILL) ok(TRACKS[SCENE_CHILL[k]] && !TRACKS[SCENE_CHILL[k]].hype, "chill scene " + k + " must be a chill track");
    for (const k in SCENE_MIX) ok(SCENE_MIX[k].length >= 4 && SCENE_MIX[k].every(t => TRACKS[t]), "mix pool " + k);
    ok(Object.keys(SCENE_LABEL).every(k => SCENE_HYPE[k] && SCENE_CHILL[k] && SCENE_MIX[k]), "every scene mapped in all three autos");
    ok(new Set(Object.values(SCENE_MIX).flat()).size >= 14, "mix uses nearly every track");
    setAudio("track", "automix"); home(); ok(sceneKey() === "home", "scene key home"); audScene(true); ok(SCENE_MIX.home.includes(AUD.trackId), "mix home pool");
    startRound("boss"); ok(sceneKey() === "boss", "scene key boss"); audScene(); ok(SCENE_MIX.boss.includes(AUD.trackId), "mix boss pool: " + AUD.trackId);
    { const seen = new Set(); for (let i = 0; i < 30; i++) { const b = AUD.trackId; AUD.shufPick = true; audScene(true); ok(AUD.trackId !== b && SCENE_MIX.boss.includes(AUD.trackId), "mix rotates within the scene pool"); seen.add(AUD.trackId); } ok(seen.size >= 4, "mix covers the pool"); }
    { const b = AUD.trackId; audNext(); ok(AUD.trackId !== b && SCENE_MIX.boss.includes(AUD.trackId), "next track in mix"); }
    { AUD.trackId = "rock"; AUD.track = TRACKS.rock; home(); audScene(); ok(AUD.trackId === "rock", "mix keeps the song when the new screen's pool includes it"); }
    startRapid("blitz", 15); ok(sceneKey() === "rapid", "scene key rapid"); audScene(); ok(SCENE_MIX.rapid.includes(AUD.trackId), "mix rapid pool");
    audToggle("dnb", false); audToggle("punk", false); for (let i = 0; i < 15; i++) { AUD.shufPick = true; audScene(true); ok(!["dnb", "punk"].includes(AUD.trackId), "mix respects the playlist"); } audToggle("dnb", true); audToggle("punk", true);
    { for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); S.audio.bars = 16; audScene(true); const b = AUD.trackId; S.audio.music = true; AUD.ctx.state = "running"; AUD.step = 16 * 16 - 1; AUD.next = AUD.ctx.t; AUD.t0 = AUD.next - 1000; audSched(); S.audio.music = false; for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); ok(AUD.trackId !== b, "mix rotates on the bar timer"); }
    S.audio.fav = {}; audFav("rock"); audFav("trap"); ok(S.audio.fav.rock && S.audio.fav.trap, "favorites saved"); setAudio("track", "shuffav"); for (let i = 0; i < 15; i++) { AUD.shufPick = true; audScene(true); ok(["rock", "trap"].includes(AUD.trackId), "shuffle favorites"); }
    audFav("rock"); audFav("trap"); ok(!Object.keys(S.audio.fav).length && audPool("shuffav").length === Object.keys(TRACKS).length, "no favorites = everything");
    startRapid("blitz", 15); R.fever = true; ok(audTempo() === 1.08, "fever speeds music up"); S.audio.intense = false; ok(audTempo() === 1, "intensity toggle"); S.audio.intense = true; endRound(); ok(audTempo() === 1, "tempo back to normal after the round");
    soundPanel(); ok(["Auto: Mix", "Shuffle favorites", "Which track plays where", "Favorite", "speeds up"].every(x => els.modal.innerHTML.includes(x)), "panel shows v26 controls"); closeModal();
    { const o = S.audio; S.audio = { music: true, track: "autohype", v20: 1, mv: .3, sfx: true, sv: .5, bg: true, fx: true }; ok(audCfg().track === "automix" && audCfg().intense === true, "autohype users move to Auto: Mix once"); S.audio.track = "autohype"; ok(audCfg().track === "autohype", "and can switch back"); S.audio = o; }
    // v27: shuffle chill fixes
    { setAudio("track", "auto"); home(); audScene(true); const cur = AUD.trackId; ok(CHILL.includes(cur), "auto chill plays a chill track");
      for (let i = 0; i < 10; i++) { AUD.trackId = cur; AUD.track = TRACKS[cur]; setAudio("track", "shufchill"); ok(AUD.trackId !== cur && CHILL.includes(AUD.trackId), "choosing Shuffle chill always switches songs"); setAudio("track", "auto"); } }
    for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
    for (const id of ["ambient", "rain", "dnb"]) { setAudio("track", id.length > 3 && !TRACKS[id].hype ? "shufchill" : "shufhype"); for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
      AUD.trackId = id; AUD.track = TRACKS[id]; S.audio.bars = 32; S.audio.music = true; AUD.ctx.state = "running";
      AUD.t0 = AUD.ctx.t - 20; AUD.step = 16 * 8 - 1; AUD.next = AUD.ctx.t; audSched(); for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); ok(AUD.trackId === id, id + " must not switch before the timer");
      AUD.t0 = AUD.ctx.t - 61; AUD.step = 16 * 30 - 1; AUD.next = AUD.ctx.t; audSched(); S.audio.music = false; for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); ok(AUD.trackId !== id, id + " switches after 1 minute regardless of tempo"); }
    // v28: shuffle = real playlist (no repeats until all played), previous, rapid taps
    { S.audio.music = false; S.audio.off = {}; setAudio("track", "shufchill"); AUD.trackId = "boombap"; AUD.track = TRACKS.boombap; AUD.q = null; AUD.hist = [];
      const seen = ["boombap"]; for (let i = 0; i < CHILL.length - 1; i++) { audNext(); seen.push(AUD.trackId); }
      ok(new Set(seen).size === CHILL.length, "Next plays every chill track once before repeating: " + seen.join(","));
      const last = AUD.trackId; audNext(); ok(AUD.trackId !== last && CHILL.includes(AUD.trackId), "after a full cycle it reshuffles without repeating the last song");
      for (let k = 0; k < 3; k++) { const s2 = []; for (let i = 0; i < CHILL.length; i++) { audNext(); s2.push(AUD.trackId); } for (let i = 1; i < s2.length; i++) ok(s2[i] !== s2[i - 1], "never the same song twice in a row"); }
      const a1 = AUD.trackId; audNext(); const a2 = AUD.trackId; audPrev(); ok(AUD.trackId === a1, "Previous goes back"); audNext(); ok(AUD.trackId !== a1, "Next after Previous moves on");
      soundPanel(); ok(els.modal.innerHTML.includes("⏮ Previous"), "panel has Previous"); closeModal();
      // rapid taps while a crossfade is pending (music on): each tap advances from the pending pick
      S.audio.music = true; AUD.ctx.state = "running"; for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
      const st = AUD.trackId, picks = []; for (let i = 0; i < 3; i++) { audNext(); picks.push(AUD.pend); }
      ok(new Set(picks).size === 3 && !picks.includes(st), "fast taps each advance to a new song: " + picks.join(","));
      for (let i = 0; i < 6; i++) await new Promise(r => setImmediate(r)); ok(AUD.trackId === picks[2] && !AUD.pend, "the last tap wins after the fade");
      S.audio.music = false;
      // auto: mix uses the queue too
      setAudio("track", "automix"); startRound("boss"); audScene(true); const m = [AUD.trackId]; for (let i = 0; i < SCENE_MIX.boss.length - 1; i++) { audNext(); m.push(AUD.trackId); }
      ok(new Set(m).size === SCENE_MIX.boss.length, "Auto: Mix Next cycles the scene pool without repeats"); }
    setAudio("track", "autohype"); S.audio.music = mus0; }
  for (const s of ["click","correct","wrong","timeout","tick","flip","neutral","levelup","achieve","perfect","gameover"]) sfx(s, 3);
  setAudio("track", "auto"); home(); ok(sceneFor() === "lofi", "home scene lofi");
  startRapid("blitz", 15); ok(sceneFor() === "chip", "rapid scene chip"); startRound("boss"); ok(sceneFor() === "synth", "boss scene synth");
  home(); ok(sceneHype() === "trance", "hype home"); startRapid("blitz", 15); ok(sceneHype() === "dnb", "hype rapid"); startRound("boss"); ok(sceneHype() === "rock", "hype boss = Arena Rock");
  startRound("mock"); ok(sceneHype() === "epic", "hype mock"); PC = { dom: "all", type: "mixed" }; startPractice(); ok(sceneHype() === "techno", "hype practice");
  S.audio.music = false;
  ok(CHILL.length >= 5 && CHILL.includes("rain") && !CHILL.some(k => HYPE.includes(k)), "chill list incl. Piano Rain");
  const allT = Object.keys(TRACKS), AT = () => AUD.trackId;
  for (const [mode, pool] of [["shufhype", HYPE], ["shufchill", CHILL], ["shufall", allT]]) { setAudio("track", mode); audScene(true); ok(pool.includes(AT()), mode + " picks from its pool");
    const seen = new Set(); for (let i = 0; i < 40; i++) { const b = AT(); AUD.shufPick = true; audScene(true); ok(AT() !== b && pool.includes(AT()), mode + " rotates to a different track"); seen.add(AT()); } ok(seen.size >= Math.min(pool.length, 4), mode + " covers the playlist"); }
  setAudio("track", "shufall"); const seenAll = new Set(); for (let i = 0; i < 80; i++) { AUD.shufPick = true; audScene(true); seenAll.add(AT()); } ok(HYPE.some(k => seenAll.has(k)) && CHILL.some(k => seenAll.has(k)), "shuffle everything mixes hype and chill");
  // playlist exclusions
  setAudio("track", "shufchill"); audToggle("lofi", false); audToggle("ambient", false); for (let i = 0; i < 30; i++) { AUD.shufPick = true; audScene(true); ok(AT() !== "lofi" && AT() !== "ambient", "excluded tracks are skipped"); }
  CHILL.forEach(k => audToggle(k, false)); AUD.shufPick = true; audScene(true); ok(CHILL.includes(AT()), "all-excluded group falls back to the whole group"); CHILL.forEach(k => audToggle(k, true));
  setAudio("track", "autohype"); audToggle("trance", false); home(); audScene(true); const st1 = AT(); for (let i = 0; i < 10; i++) { home(); audScene(); } ok(AT() === st1 && AT() !== "trance", "auto mode with an excluded scene track stays put"); audToggle("trance", true);
  // shuffle timing: scheduler rotates after N bars
  setAudio("bars", "16"); ok(S.audio.bars === 16, "bars numeric"); setAudio("track", "shufhype"); for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); audScene(true); { const b = AT(); S.audio.music = true; AUD.track = TRACKS[b]; AUD.ctx.state = "running"; AUD.step = 16 * 16 - 1; AUD.next = AUD.ctx.t; AUD.t0 = AUD.next - 1000; audSched(); S.audio.music = false; for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); ok(AT() !== b, "scheduler rotates after the chosen bars"); }
  // next track in every mode
  for (const m of ["autohype", "auto", "shufall", "shufhype", "shufchill"]) { setAudio("track", m); home(); audScene(true); const b = AT(); audNext(); ok(AT() !== b, "next track works in " + m); }
  setAudio("track", "auto"); home(); audScene(true); audNext(); const o1 = AT(); audScene(); ok(AT() === o1, "skipped track sticks within the same screen"); startRapid("blitz", 15); audScene(); ok(AT() === "chip", "new screen returns to auto choice");
  setAudio("track", "dnb"); audScene(true); audNext(); ok(S.audio.track !== "dnb" && TRACKS[S.audio.track], "next in single-track mode moves to the next track");
  { const old = S.audio; S.audio = Object.assign({}, old, { track: "shuffle" }); ok(audCfg().track === "shufhype", "old shuffle setting migrates"); S.audio = old; }
  soundPanel(); ok(els.modal.innerHTML.includes("sndhead") && els.modal.innerHTML.includes("Done"), "settings panel has a sticky header with Done"); soundPanel(); ok(els.modal.innerHTML.includes("Shuffle everything") && els.modal.innerHTML.includes("Next track") && els.modal.innerHTML.includes("Playlist"), "panel shows new controls"); closeModal(); S.audio.music = true;
  { const old = S.audio; S.audio = { music: true, track: "auto", mv: .3, sfx: true, sv: .5, bg: true, fx: true }; ok(audCfg().track === "automix", "old saves migrate (auto → hype → mix) once"); S.audio.track = "auto"; ok(audCfg().track === "auto", "migration only once"); S.audio = old; }
  setAudio("track", "auto");
  soundPanel(); setAudio("music", false); setAudio("sfx", false); setAudio("fx", false); setAudio("music", true); setAudio("sfx", true); setAudio("fx", true);
  confetti(50); levelUp(3); hudFx(); home();
  console.log("✔ music (" + Object.keys(TRACKS).length + " tracks incl. rock + hip-hop), sound effects, scenes, settings panel");
  // ---------- interactive tutor ----------
  { const flush = async () => { for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };
    tutorHome(); await flush(); ok(els.tutmode.innerHTML.includes("Offline tutor"), "tutor should report offline when sample is unavailable");
    // offline lesson: answer every check correctly, then the final check
    await tutorStart("2.2"); ok(!T.ai && T.cur && T.cur.type === "mc", "offline tutor should start with a check question");
    let guard = 0; while (!T.done && guard++ < 80) { await flush(); if (T.cur) (T.cur.final ? tutorFinalPick : tutorAnswer)(T.cur.ci); }
    ok(T.done && S.tutor["2.2"] && S.tutor["2.2"].m === S.tutor["2.2"].n, "offline tutor lesson should complete with all concepts mastered"); ok(S.ach.tutor, "tutor achievement");
    // offline: wrong 3x marks review
    await tutorStart("1.1"); for (let k = 0; k < 3; k++) tutorAnswer(T.cur.opts.findIndex((o, j) => !(T.cur.qq ? T.cur.qq.cs : [T.cur.ci]).includes(j))); ok(T.res[0] === "review", "3 wrong answers should mark review");
    tutorHint(); tutorSkip(); ok(T.res[1] === "review", "skip marks review");
    // AI tutor with a fake Claude
    const calls = []; let mode = "ok";
    const fake = async () => { throw new Error("use json"); };
    fake.json = async (prompt) => { calls.push(prompt); if (mode === "deny") throw { code: "not_granted" };
      if (prompt.includes('"hint"')) return { hint: "Think about which MAC the switch learns." };
      if (prompt.includes('"verdict"')) { const q = prompt.includes('3): "idk'), wrong = prompt.includes('3): "wrong');
        return q ? { verdict: "question", feedback: "Good question: <b>x</b>", reteach: "", question: "Now, why?", type: "free", options: [], correct_index: -1, answer_key: "k" }
          : wrong ? { verdict: "incorrect", feedback: "Not quite.", reteach: "Think of it like a mail room.", question: "Try again: why?", type: "free", options: [], correct_index: -1, answer_key: "k" }
          : { verdict: "correct", feedback: "Exactly right.", reteach: "" }; }
      const mc = calls.length % 3 === 0;
      return { teach: "**Switches** learn MACs. <img src=x onerror=alert(1)>", question: "Why does a switch flood unknown frames?", type: mc ? "mc" : "free",
        options: mc ? ["A <script>", "B", "C", "D"] : [], correct_index: mc ? 1 : -1, answer_key: "Because it doesn't know the port yet." }; };
    const realUse = window.claude.use; window.claude.use = async n => n === "sample" ? fake : realUse(n);
    tutorHome(); await flush(); ok(els.tutmode.innerHTML.includes("AI tutor ready"), "AI tutor detected");
    await tutorStart("2.2"); await flush(); ok(T.ai && T.cur, "AI tutor asked a question");
    ok(!els.app.innerHTML.includes("<img src=x") && !els.app.innerHTML.includes("<script>") && els.app.innerHTML.includes("<b>Switches</b>"), "tutor must escape Claude output but keep **bold**");
    guard = 0; let step = 0;
    while (!T.done && guard++ < 120) { await flush(); if (!T.cur || T.busy) continue; if (T.cur.final) { tutorFinalPick(T.cur.ci); continue; }
      if (T.cur.type === "mc") { tutorAnswer(T.cur.ci); continue; }
      step++; const el = document.getElementById("tutin");
      el.value = step === 1 ? "idk what flooding is" : step === 2 ? "wrong guess" : step === 3 ? "wrong again" : "because the destination MAC isn't in its table";
      if (step === 4) { tutorHint(); await flush(); ok(T.log.some(m => m.h.includes("Think about which MAC")), "hint shown"); }
      if (step === 5) { tutorTeach("diff"); await flush(); ok(calls[calls.length - 1].includes("DIFFERENT explanation"), "explain differently re-teaches"); continue; }
      tutorAnswer(); }
    ok(T.done && S.tutor["2.2"].n === DEEP["2.2"].s.length + 1 && T.plan[T.plan.length - 1] === "Official checklist sweep", "AI tutor lesson completes"); ok(calls.some(c => c.includes("Learner's reply")), "AI graded free text");
    ok(calls.every(c => c.includes("N10-009") && c.includes("LESSON NOTES")), "every AI call is grounded in the lesson notes");
    mode = "deny"; await tutorStart("3.4"); await flush(); ok(!T.ai && T.cur && T.cur.qq, "not_granted falls back to the offline tutor");
    window.claude.use = realUse; home(); ok(els.app.innerHTML.includes("tutorHome()"), "tutor card on home");
    console.log("✔ interactive tutor (offline lesson, AI lesson with fake Claude, escaping, fallback)"); }
  // ---------- game loop: quests, chest, streak freeze, themes, weekly goal, continue ----------
  { S.q = null; const Q = questsToday(); ok(Q.list.length === 3 && new Set(Q.list.map(x => x.id)).size === 3, "3 distinct daily quests");
    const Q2 = questsToday(); ok(Q2 === Q, "quests stable within a day");
    // complete every quest by firing its event
    const xp0 = S.xp; for (const it of Q.list) { const q = QUESTS.find(x => x.id === it.id); if (q.max) qev(q.ev, q.g, true); else for (let i = 0; i < q.g; i++) qev(q.ev); }
    ok(Q.list.every(x => x.done) && Q.chest && S.xp > xp0, "quests complete and award XP"); ok(S.ach.quests, "quest master achievement");
    const xp1 = S.xp; openChest(); ok(Q.opened && S.xp >= xp1 + 75 && S.stats.chests >= 1, "chest gives XP"); openChest(); ok(S.stats.chests === 1, "chest opens once");
    // streak + freeze
    const D = 86400000; S.daily = { streak: 6, best: 6, last: dayStr(Date.now() - D) }; S.freezes = 0; markActive(); ok(S.daily.streak === 7 && S.freezes === 1, "7-day streak earns a freeze");
    S.daily.last = dayStr(Date.now() - 2 * D); ok(streakNow() === 7, "freeze keeps streak visible after a missed day"); markActive(); ok(S.daily.streak === 8 && S.freezes === 0, "freeze consumed");
    S.daily.last = dayStr(Date.now() - 3 * D); markActive(); ok(S.daily.streak === 1, "streak resets without a freeze");
    ok(!dailyDone() || S.daily.done, "quest activity must not mark the Daily Challenge done"); S.daily.done = null; S.daily.last = dayStr(Date.now()); S.daily.done = "x"; ok(!dailyDone(), "daily uses its own flag");
    // themes
    S.theme = "default"; setTheme("gold"); ok(S.stats.chests >= 10 ? S.theme === "gold" : S.theme === "default", "locked themes can't be equipped"); S.unl.ice = 1; setTheme("ice"); ok(S.theme === "ice", "unlocked theme equips"); themesScreen(); applyTheme();
    // weekly xp
    S.week = { start: "", xp: 0, goal: 100 }; S.lastXp = S.xp; S.xp += 150; hud(); ok(S.week.xp === 150 && S.ach.week, "weekly XP tracked and goal awarded");
    // exam countdown + mission + continue
    S.examDate = dayStr(Date.now() + 30 * D); ok(examDays() >= 29 && examDays() <= 31, "exam countdown"); home(); ok(els.app.innerHTML.includes("Today's quests") && els.app.innerHTML.includes("days left") && els.app.innerHTML.includes("Continue"), "mission panel renders");
    for (let k = 0; k < 6; k++) { S.q = null; S.q = { day: dayStr(Date.now()), list: [{ id: QUESTS[k * 2].id, p: 0, done: false }], chest: false }; const nx = nextStep(); ok(nx && nx.a && typeof eval(nx.a.split("(")[0].split(";").pop()) === "function", "nextStep action must be a real function: " + nx.a); }
    S.q = null; startRound("boss"); for (let i = 0; i < R.qs.length; i++) { const q = R.qs[R.i]; if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); nextQ(); }
    ok(els.app.innerHTML.includes("qstrip"), "results show the quest strip"); ok(questsToday().list.some(x => x.id === "boss80") ? questsToday().list.find(x => x.id === "boss80").done : true, "boss 80% quest fires");
    setExamAsk(); closeModal();
    console.log("✔ game loop (quests, chest, streak freezes, themes, weekly goal, exam countdown, continue)"); }
  // ---------- arcade game FX (v22) ----------
  { const right = () => { const q = R.qs[R.i]; if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); nextQ(); };
    const wrong = () => { const q = R.qs[R.i]; if (q.multi) { [0, 1, 2, 3].filter(j => !q.cs.includes(j)).slice(0, q.cs.length).forEach(j => answer(j)); submitMulti(); } else answer((q.cs[0] + 1) % q.opts.length); nextQ(); };
    S.audio.fx = true; S.audio.arcade = true; S.audio.shake = true; GFX.log = [];
    PC = { dom: "all", type: "mixed" }; startPractice(); ok(GFX.log.includes("call intro") && GFX.streak === 0, "round intro callout");
    for (let i = 0; i < 10; i++) right(); ok(GFX.streak === 10, "streak counts correct answers: " + GFX.streak);
    ok(GFX.log.filter(c => c === "call").length >= 3 && GFX.log.filter(c => c.startsWith("pop good") || c.startsWith("pop crit")).length >= 8, "hit pops + streak callouts at 3/5/10");
    GFX.log = []; wrong(); ok(GFX.streak === 0 && GFX.log.includes("pop miss") && GFX.log.includes("call lost") && GFX.log.includes("shake2"), "miss pops, big shake, streak lost callout");
    // boss fight: HP = 80% of questions, your HP = misses you can afford
    startRound("boss"); const B = GFX.boss; ok(B && B.r === R && B.max === Math.ceil(R.qs.length * .8) && B.pmax === R.qs.length - B.max + 1, "boss init");
    ok(GFX.log.includes("call intro boss"), "boss FIGHT intro"); for (let i = 0; i < R.qs.length; i++) right();
    ok(B.dead && B.hp === 0 && B.php === B.pmax, "boss defeated at the pass mark"); ok(GFX.lastRank && GFX.lastRank.rk === "S" && GFX.lastRank.st === 3, "perfect boss = S rank, 3 stars");
    startRound("boss"); const B2 = GFX.boss; ok(B2 !== B, "new boss each battle"); for (let i = 0; i < R.qs.length; i++) wrong(); ok(B2.down && B2.php === 0 && !B2.dead && GFX.lastRank.rk === "D", "player goes down when 80% is out of reach");
    { const n = R.qs.length, need = Math.ceil(n * .8); startRound("boss"); const B3 = GFX.boss; for (let i = 0; i < n; i++) (i < need ? right : wrong)(); ok(B3.dead && B3.php === B3.pmax - (n - need), "boss falls exactly at 80%"); }
    // no-feedback modes must never reveal correctness
    startRound("mock"); GFX.log = []; const s0 = GFX.streak; R.qs.forEach((q, i) => { if (q.pbq) return; navGo(i); navPick(q.cs[0]); }); ok(GFX.log.every(c => c.startsWith("call intro")) && GFX.streak === s0, "mock picks must not trigger hit FX");
    cusPreset(Object.keys(PRESETS)[0]); CUS.fb = "end"; startCustom(); if (R && R.noFb) { GFX.log = []; for (let i = 0, n = R.qs.length; i < n && R.qs[R.i] && !R.qs[R.i].answered; i++) answer(R.qs[R.i].cs[0]); ok(GFX.log.every(c => !/^(pop|flash [gr]|call lost|call$)/.test(c)), "answers-at-end custom must not show hit FX"); }
    { const lv = [], real = levelUp; levelUp = l => lv.push(l); cusPreset(Object.keys(PRESETS)[0]); CUS.fb = "end"; startCustom(); if (R && R.noFb) { S.xp = 0; hud(); for (let i = 0; i < 5 && R.qs[R.i] && !R.qs[R.i].answered; i++) { S.xp += 5000; answer(R.qs[R.i].cs[0]); } ok(!lv.length, "no level-up banner mid no-feedback round"); } levelUp = real; }
    // cases get hit FX too
    GFX.log = []; playScen(0); { const k = sc.opts.findIndex(o => o.ok), w = sc.opts.findIndex(o => !o.ok); els["s" + w].disabled = false; pickStep(w); els["s" + k].disabled = false; pickStep(k); }
    ok(GFX.log.includes("pop miss") && GFX.log.some(c => c.startsWith("pop good")), "case steps get hit and miss pops");
    // rank mapping
    const rk = p => gfxRank({ qs: Array.from({ length: 100 }, (_, i) => ({ answered: true, ok: i < p })) }).rk; ok(rk(100) === "S" && rk(90) === "A" && rk(80) === "B" && rk(65) === "C" && rk(40) === "D", "rank letters");
    // toggles: arcade off or animations off = no FX; settings panel shows the toggles
    setAudio("arcade", false); GFX.log = []; PC = { dom: "all", type: "mixed" }; startPractice(); right(); wrong(); ok(!GFX.log.length, "arcade off means no FX");
    setAudio("arcade", true); setAudio("fx", false); GFX.log = []; startPractice(); right(); ok(!GFX.log.length, "animations off means no FX"); setAudio("fx", true);
    setAudio("shake", false); GFX.log = []; startPractice(); wrong(); ok(!GFX.log.some(c => c.startsWith("shake")), "shake toggle"); setAudio("shake", true);
    soundPanel(); ok(els.modal.innerHTML.includes("Arcade effects") && els.modal.innerHTML.includes("Screen shake"), "fx toggles in panel"); closeModal();
    { const o = S.audio; S.audio = { music: true, track: "auto", fx: true }; ok(audCfg().arcade === true && audCfg().shake === true, "old saves get arcade defaults"); S.audio = o; }
    // DOM path with a fake body (elements created, appended, removed; badge + arena + rank stamp markup)
    const made = []; const mkDiv = () => { const e = mkEl("d" + made.length); e.remove = () => { e.removed = true; }; made.push(e); return e; };
    const ins = []; const tl = Object.assign(mkEl("tl"), { insertAdjacentHTML: (w, h) => ins.push(h) }); const card = Object.assign(mkEl("card"), { insertAdjacentHTML: (w, h) => ins.push(h), querySelector: () => null });
    document.body = { appendChild() {} }; document.createElement = mkDiv; app.querySelector = s => s === ".topline" ? tl : s === ".card" ? card : null;
    startRound("boss"); ok(made.length > 0 && ins.some(h => h.includes('id="arena"') && h.includes("HP 100%")) && ins.some(h => h.includes('id="gstreak"')), "arena + badge injected");
    right(); right(); ok(made.some(e => e.className.includes("pop dmg")), "boss damage numbers"); ok(els.bhp.style.width && parseFloat(els.bhp.style.width) < 100, "boss HP bar drops");
    for (let i = 2; i < R.qs.length; i++) right(); ok(ins.some(h => h.includes("rstamp rk-S") && h.includes("rstars")), "rank stamp injected on results");
    for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); ok(made.length > 10 && made.filter(e => String(e.className).startsWith("gfx")).every(e => e.removed), "fx elements clean themselves up"); award("lv5"); levelUp(4); sfx("tick");
    delete document.body; delete document.createElement; delete app.querySelector; home();
    console.log("✔ arcade FX (hit pops, streak callouts, boss fight, rank stamps, no reveals in mock/no-feedback, toggles)"); }
  // ---------- v23: new sims, network lab, coach, progress, confidence, fever, boss phases, display ----------
  { for (const L of [RACK, SHOWOUT, IPV6T, DRT, APPL]) ok(new Set(L.map(x => x[1])).size === L.length, "duplicate sim answer in a sim list");
    ok(new Set(TSTEPS).size === 7 && ["ipv6types", "drterms", "tsteps", "appliances"].every(id => SIMS.some(s => s.id === id)), "v32 sims present");
    { startSim("tsteps"); ok(SM.data.rows.map(r => r.a).join("|") === TSTEPS.join("|") && SM.data.rows[0].a === "Identify the problem" && SM.data.rows[6].a.startsWith("Document"), "troubleshooting order sim"); }
    // firewall order puzzle must have exactly one valid order (brute-force all 120 permutations)
    for (let k = 0; k < 30; k++) { const F = fwSet(), P = F.svc[1], srv = "10.0." + F.s + ".40", oth = "10.0." + (F.a + 40) + ".9";
      const tests = [[{ src: "10.0." + F.a + "." + F.q, dst: srv, proto: "tcp", port: P }, "DENY"], [{ src: "10.0." + F.a + "." + F.q, dst: srv, proto: "tcp", port: 443 }, "DENY"],
        [{ src: "10.0." + F.a + ".20", dst: srv, proto: "tcp", port: P }, "PERMIT"], [{ src: oth, dst: srv, proto: "tcp", port: P }, "DENY"], [{ src: oth, dst: srv, proto: "tcp", port: 443 }, "PERMIT"],
        [{ src: "10.0." + F.a + ".20", dst: srv, proto: "tcp", port: 443 }, "PERMIT"], [{ src: "203.0.113.50", dst: srv, proto: "tcp", port: 443 }, "DENY"]];
      const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
      const good = perms(F.R).filter(R => tests.every(([f, want]) => { const i = fwMatch(R, f); return (i < 0 ? "DENY" : R[i].act) === want; }));
      ok(good.length === 1 && good[0].every((r, i) => r === F.R[i]), "firewall order must have exactly one valid answer, found " + good.length); }
    for (let k = 0; k < 30; k++) { const d = SIMS.find(s => s.id === "fwflow").build(); ok(d.rows.every(r => d.choices.includes(r.a)), "fwflow answer not in choices"); }
    ok(SIMS.length >= 12 && SCEN.length >= 16, "new sims and cases present");
    { let l = 0, n = 0; NL_SCEN.forEach(s => ["fault", "fix"].forEach(k => { const o = s[k], c = o.find(x => x[1])[0].length, m = Math.max(...o.filter(x => !x[1]).map(x => x[0].length)); n++; if (c > m) l++; })); ok(l / n <= .4, "network lab: correct answer is the longest option in " + l + "/" + n + " sets (keep ≤40%)"); }
    // network lab
    const expect = { vlan: [["ipconfig /all", "169.254"], ["ping 8.8.8.8", "General failure"], ["@sw1", "Gi0/5   desk-3-07  connected  99"]],
      dnsbad: [["nslookup www.example.com", "timed-out"], ["nslookup www.example.com 192.168.10.5", "198.51.100.80"], ["ping 8.8.8.8", "Received = 4, Lost = 0"], ["ping www.example.com", "could not find host"]],
      gwbad: [["ping 8.8.8.8", "Destination host unreachable"], ["ping 192.168.10.20", "TTL=128"], ["nslookup www.example.com", "198.51.100.80"]],
      noroute: [["ping 8.8.8.8", "Destination net unreachable"], ["@r1", "Gateway of last resort is not set"], ["nslookup www.example.com", "Server failed"], ["tracert 8.8.8.8", "reports: Destination net unreachable"]],
      acl443: [["curl https://www.example.com", "port 443"], ["curl http://www.example.com", "301"], ["@r1", "deny tcp any any eq 443"], ["ping www.example.com", "Lost = 0"]],
      duplex: [["@sw1", "Half-duplex"], ["@pc", "manually set"], ["ping 192.168.10.1", "Lost = 1"]],
      dupip: [["@pc", "address conflict"], ["@r1", "001b.a9c4.10fe"], ["ping 192.168.10.1", "Lost = 2"]],
      poolfull: [["ipconfig /all", "169.254"], ["@srv", "100 of 100 leases"], ["@sw1", "Gi0/5   desk-3-07  connected  10"]],
      clock: [["curl https://www.example.com", "not yet valid"], ["curl http://www.example.com", "301"], ["date", "03/01/2026"], ["w32tm /query /status", "Local CMOS Clock"], ["@r1", "Nov 30 2026"], ["nslookup www.example.com", "198.51.100.80"]],
      dnsrec: [["nslookup fileserver", "Non-existent domain"], ["ping 192.168.10.20", "TTL=128"], ["ping fileserver", "could not find host"], ["nslookup www.example.com", "198.51.100.80"], ["@srv", "deleted"], ["ipconfig /flushdns", "Successfully flushed"]],
      loop: [["ping 192.168.10.1", "Lost = 2"], ["@sw1", "flapping between port Gi0/7 and port Gi0/8"], ["@sw1", "DISABLED"], ["@sw1", "9813302 broadcasts"]],
      jumbo: [["ping 8.8.8.8", "Lost = 0"], ["ping -l 3000 8.8.8.8", "Request timed out"], ["curl https://www.example.com", "Operation timed out"], ["curl http://www.example.com", "301"], ["@pc", "9014"], ["@sw1", "18422 giants"]],
      rogue: [["ipconfig /all", "DHCP Server . . . . . . . . . . . : 192.168.0.1"], ["ipconfig", "192.168.0.57"], ["ping 192.168.10.1", "Request timed out"], ["ping 192.168.0.1", "TTL=64"], ["nslookup www.example.com", "timed-out"], ["arp -a", "c0-56-27-aa-13-02"], ["@sw1", "snooping is disabled"], ["@srv", "declined"]],
      psec: [["ipconfig", "Media disconnected"], ["ping 192.168.10.1", "General failure"], ["@sw1", "err-disabled"], ["@sw1", "PSECURE_VIOLATION"], ["@pc", "Link DOWN"]],
      relay: [["ipconfig /all", "169.254"], ["@r1", "no ip helper-address"], ["@srv", "0 of 100 leases"], ["@sw1", "20   SALES     active   Gi0/5"]] };
    { nlStart(NL_SCEN.findIndex(s => s.id === "vlan")); const o1 = nlRun("ping -f -l 1472 192.168.10.1"), o2 = nlRun("ping -f -l 1500 192.168.10.1");
      nlStart(NL_SCEN.findIndex(s => s.id === "duplex")); const o3 = nlRun("ping -f -l 1472 192.168.10.1"), o4 = nlRun("ping -f -l 1600 192.168.10.1"), o5 = nlRun("ping -n 2 8.8.8.8");
      ok(o3.includes("Lost = 1") && o4.includes("fragmented but DF set") && o5.includes("Pinging 8.8.8.8"), "ping options (-l, -f, -n) parse correctly"); ok(o1.includes("General failure") && o2.includes("General failure"), "apipa ping with options"); }
    ok(Object.keys(expect).length === NL_SCEN.length, "every lab ticket has expected outputs in the harness");
    { nlStart(NL_SCEN.findIndex(s => s.id === "duplex")); ok(nlRun("nslookup fileserver").includes("192.168.10.20") && !nlRun("curl https://www.example.com").includes("not yet valid"), "healthy tickets aren't affected by the new flags"); }
    const allCmds = ["help", "date", "w32tm /query /status", "w32tm /resync", "ipconfig /flushdns", "ipconfig", "ipconfig /all", "ipconfig /renew", "ipconfig /release", "ping 192.168.10.1", "ping 192.168.10.5", "ping 192.168.10.99", "ping 8.8.8.8", "ping www.example.com", "ping nosuchhost", "tracert 8.8.8.8", "tracert 192.168.10.20",
      "nslookup www.example.com", "nslookup fileserver", "nslookup bad.name", "nslookup www.example.com 8.8.8.8", "arp -a", "curl https://www.example.com", "curl http://www.example.com", "hostname", "show ip route", "foo", "cls"];
    NL_SCEN.forEach((s, i) => { ok(s.fault.filter(o => o[1]).length === 1 && s.fix.filter(o => o[1]).length === 1, "lab " + s.id + " needs exactly 1 correct fault and fix");
      nlStart(i); for (const c of allCmds) { const out = nlRun(c); ok(typeof out === "string" && out.length, "lab command produced nothing: " + c); nlCmd(c); }
      for (const d of ["pc", "sw1", "r1", "srv", "isp"]) { ok(nlDevOut(d).length > 10, "device output empty " + d); nlDev(d); }
      for (const [c, want] of expect[s.id] || []) { const out = c[0] === "@" ? nlDevOut(c.slice(1)) : nlRun(c); ok(out.includes(want), "lab " + s.id + ": '" + c + "' should include '" + want + "' but got: " + out); }
      ok(els.app.innerHTML.includes("nltopo") && els.app.innerHTML.includes("nlterm"), "lab screen renders");
      const fo = NL.fo.findIndex(k => s.fault[k][1]), wrongF = NL.fo.findIndex(k => !s.fault[k][1]); if (i === 0) { document.getElementById("nl" + wrongF).disabled = false; nlPick(wrongF); ok(NL.stage === "fault", "wrong fault keeps you on fault"); }
      document.getElementById("nl" + fo).disabled = false; nlPick(fo); ok(NL.stage === "fix", "correct fault moves to fix"); nlNext();
      const xo = NL.xo.findIndex(k => s.fix[k][1]); document.getElementById("nl" + xo).disabled = false; nlPick(xo); ok(NL.done && S.nlab[s.id], "lab completes");
      ok(S.nlab[s.id].stars === (i === 0 ? 1 : 2), "lab stars (probes were many): " + s.id + " " + S.nlab[s.id].stars); });
    { nlStart(1); NL.probes = 0; nlRun("ipconfig /all"); const s = NL.s; const fo = NL.fo.findIndex(k => s.fault[k][1]); document.getElementById("nl" + fo).disabled = false; nlPick(fo); nlNext(); const xo = NL.xo.findIndex(k => s.fix[k][1]); document.getElementById("nl" + xo).disabled = false; nlPick(xo);
      ok(S.nlab[s.id].stars === 3 && S.ach.netlab, "efficient perfect lab = 3 stars + achievement"); }
    nlHome(); ok(els.app.innerHTML.includes("Network Lab"), "lab list"); labsHub(); ok(els.app.innerHTML.includes("nlHome()"), "labs hub links the network lab");
    // coach
    coachHome(); ok(els.app.innerHTML.includes("Start Coach round") && els.app.innerHTML.includes("heat"), "coach screen");
    const W = coachWeak(3); ok(W.length === 3 && W[0].score <= W[2].score, "coach picks weakest");
    startCoach(); ok(R.kind === "coach" && R.qs.length === 12 && R.qs.every(q => W.some(w => w.o === q.obj) || !q.obj), "coach round from weak objectives"); const n0 = S.coach.n || 0;
    for (let i = 0; i < 12; i++) { const q = R.qs[R.i]; if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); nextQ(); }
    ok(S.coach.n === n0 + 1 && S.coach.last === dayKey(), "coach round logged");
    // progress + pass estimate
    S.ex = []; ok(passEst() === null, "no estimate without exams"); S.ex = [{ k: "mock", p: 90 }, { k: "mock", p: 88 }, { k: "boss", p: 86 }]; const pe = passEst(); ok(pe && pe.p > 80 && pe.mocks === 2, "high scores → high pass estimate " + JSON.stringify(pe));
    S.ex = [{ k: "mock", p: 55 }, { k: "boss", p: 60 }]; ok(passEst().p < 20, "low scores → low estimate"); ok(Math.abs(ncdf(0) - .5) < 1e-6 && Math.abs(ncdf(1.96) - .975) < .002, "normal CDF");
    startRound("boss"); for (let i = 0; i < R.qs.length; i++) { const q = R.qs[R.i]; if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); nextQ(); } ok(S.ex[S.ex.length - 1].k === "boss" && S.ex[S.ex.length - 1].p === 100, "boss result logged for the estimate");
    progressScreen(); ok(["Pass estimate", "Exam scores over time", "Confidence calibration", "heat", "<svg"].every(t => els.app.innerHTML.includes(t)), "progress screen");
    S.rh = [{ d: "2026-11-01", p: 60 }, { d: "2026-11-02", p: 66 }]; progressScreen(); ok(els.app.innerHTML.includes("goal 80%"), "readiness chart");
    // confidence tagging
    S.conf = true; PC = { dom: "all", type: "written" }; startPractice(); { const q = R.qs[R.i]; ok(q._cf && q.conf === "sure", "confidence default sure"); setConf("guess"); const before = S.cf.guess.a, lk = S.luck[q.d] || 0;
      if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); ok(S.cf.guess.a === before + 1 && S.miss.some(m => m.key === q.key) && S.luck[q.d] === lk + 1, "guessed-correct goes to review and counts as luck"); nextQ();
      const q2 = R.qs[R.i]; if (q2.multi) { q2.cs.forEach(j => answer(j)); submitMulti(); } else answer(q2.cs[0]); ok(S.cf.sure.a >= 1, "sure answers counted"); }
    { const d0 = Object.assign({}, S.dom[1]), l0 = S.luck[1]; S.dom[1] = { c: 50, a: 100 }; S.luck[1] = 0; const r1 = readiness().pct; S.luck[1] = 20; const r2 = readiness().pct; ok(r2 < r1, "lucky guesses lower readiness"); S.dom[1] = d0; S.luck[1] = l0; }
    S.conf = false; startPractice(); ok(!R.qs[R.i]._cf, "confidence off"); S.conf = true;
    startRapid("blitz", 15); ok(!R.qs[R.i]._cf, "no confidence chips in rapid fire");
    // fever mode
    { let gotFever = false, p10 = 0, d10 = 0, d11 = 0; for (let i = 0; i < 14 && R.i < R.qs.length; i++) { const q = R.qs[R.i], p = R.points; if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); if (i === 9) d10 = R.points - p; if (i === 10) { d11 = R.points - p; d10 = Math.round((100 + qLimit(q) * 10) * 4); } if (R.fever) gotFever = true; nextQ(); }
      ok(gotFever && S.ach.fever && d11 === 2 * d10, "fever after 10 in a row doubles points: base " + d10 + " → " + d11); if (R.rapid && R.qs[R.i] && !R.qs[R.i].answered) { const q = R.qs[R.i]; if (q.multi) { [0, 1, 2, 3].filter(j => !q.cs.includes(j)).slice(0, q.cs.length).forEach(j => answer(j)); submitMulti(); } else answer((q.cs[0] + 1) % q.opts.length); ok(!R.fever, "a miss ends fever"); } }
    // boss phases
    S.audio.fx = true; S.audio.arcade = true; startRound("boss"); { const B = GFX.boss; const q0 = R.qs[R.i]; answer(q0.multi ? [0, 1, 2, 3].find(j => !q0.cs.includes(j)) : (q0.cs[0] + 1) % q0.opts.length); if (q0.multi) { [0, 1, 2, 3].filter(j => !q0.cs.includes(j)).slice(0, q0.cs.length).forEach(j => { if (!q0.sel.includes(j)) answer(j); }); submitMulti(); }
      ok(B.taunt, "boss taunts on a miss"); nextQ(); while (!B.rage && R.i < R.qs.length - 1) { const q = R.qs[R.i]; if (q.multi) { q.cs.forEach(j => answer(j)); submitMulti(); } else answer(q.cs[0]); nextQ(); }
      ok(B.rage, "boss enrages at half HP"); ok(gfxArena().includes("arena rage") && gfxArena().includes("btaunt"), "arena shows rage + taunt"); }
    // display
    setTheme("light"); ok(S.theme === "light" && THEME_VARS.includes("--text"), "light theme"); themesScreen(); ok(els.app.innerHTML.includes("Text size"), "text size controls"); setFs(1.15); ok(S.ui.fs === 1.15, "text size saved"); setFs(1); setTheme("default");
    home(); ok(els.app.innerHTML.includes("coachHome()") && els.app.innerHTML.includes("progressScreen()") && els.app.innerHTML.includes("Network Lab tickets"), "home links coach, progress, lab");
    { const o = Object.assign({}, S); delete o.cf; delete o.nlab; const m = Object.assign(fresh(), o); ok(m.cf.sure && m.nlab, "old saves get v23 fields"); }
    console.log("✔ v23 (4 new PBQs incl. unique firewall order, network lab x" + NL_SCEN.length + ", coach, progress + pass estimate, confidence, fever, boss phases, light theme/text size)"); }
  // ---------- v33: Config Lab ----------
  { const run = (id, cmds) => { clStart(id); for (const [dev, list] of cmds) { clSetDev(dev, true); for (const c of list) clCmd(c); } return clChecks(); };
    ok(CL_LABS.length >= 16 && new Set(CL_LABS.map(l => l.id)).size === CL_LABS.length, "config labs present with unique ids");
    for (const L of CL_LABS) { clStart(L.id); const c0 = clChecks(); ok(!c0.every(x => x[1]), "lab " + L.id + " must not start solved");
      ok(L.hints.length >= 3 && L.tasks.length >= 3 && L.wrap.length > 200 && OBJS.some(o => o[0] === L.obj), "lab " + L.id + " content complete");
      const ch = run(L.id, L.solution); const bad = ch.filter(x => !x[1]).map(x => x[0]); ok(!bad.length, "solution for " + L.id + " leaves tasks unfinished: " + bad.join(" | "));
      ok(CL.done && S.clab[L.id] && S.clab[L.id].stars === 3, "lab " + L.id + " completes for 3 stars");
      const out = CL.log[CL.dev].join(" "); ok(!/Invalid input|Ambiguous/.test(out), "solution for " + L.id + " produced an error: " + out.slice(-300)); }
    // abbreviations, modes and errors
    clStart("vlan20"); ok(clExec("conf t").includes("Invalid input") && clExec("conf t").includes("enable"), "conf t from user EXEC explains enable");
    clExec("en"); ok(CL.mode === "priv", "en = enable"); ok(clExec("vlan 20").includes("configure terminal"), "config command in priv mode explains conf t");
    clExec("conf t"); ok(CL.mode === "config", "conf t"); clExec("int gi0/3"); ok(CL.mode === "if" && CL.ctx[0] === "Gi0/3", "int gi0/3");
    clExec("sw mo acc"); clExec("sw acc vl 20"); ok(clI(CL.devs[0], "Gi0/3").vlan === 20, "abbreviated switchport commands"); ok(CL.devs[0].vlans[20], "access vlan auto-creates the VLAN");
    ok(clExec("do sh vl br").includes("Gi0/3"), "do show from interface mode"); clExec("interface gi0/4"); ok(CL.ctx[0] === "Gi0/4", "global command from a sub-mode falls back to config");
    ok(clExec("foo bar").includes("Invalid input"), "unknown command"); ok(clExec("?").includes("switchport"), "help lists the mode's commands"); clExec("end"); ok(CL.mode === "priv", "end");
    ok(clExec("sh run").includes("interface Gi0/3") && clExec("show ip int br").includes("Gi0/4"), "show commands"); clExec("exit"); ok(CL.mode === "exec", "exit to user EXEC");
    clExec("en"); clExec("conf t"); clExec("int range gi0/1 - 2"); ok(CL.ctx.join() === "Gi0/1,Gi0/2", "interface range"); clExec("shut"); ok(clI(CL.devs[0], "Gi0/1").shut && clI(CL.devs[0], "Gi0/2").shut, "range applies to every port"); clExec("no shut"); ok(!clI(CL.devs[0], "Gi0/1").shut, "no shutdown");
    // wrong configurations must not pass
    let ch = run("acl", [[0, ["en", "conf t", "ip access-list extended PAYROLL", "permit ip any any", "interface gi0/2", "ip access-group PAYROLL out"]]]); ok(!ch[2][1] && !ch[1][1], "permit ip any any must fail the ACL lab");
    ch = run("acl", [[0, ["en", "conf t", "ip access-list extended PAYROLL", "permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq 443", "permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq 22", "int gi0/2", "ip access-group PAYROLL out"]]]); ok(ch[0][1] && !ch[1][1], "SSH from the whole subnet fails");
    ch = run("acl", [[0, ["en", "conf t", "access-list 101 permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq https", "ip access-list extended PAYROLL", "10 permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq https", "20 permit tcp host 192.168.10.5 host 192.168.50.10 eq ssh", "int gi0/2", "ip access-group PAYROLL out"]]]); ok(ch.every(x => x[1]), "named ports and sequence numbers work");
    ch = run("lacp", [[0, ["en", "conf t", "int range gi0/23 - 24", "channel-group 1 mode passive", "int po1", "sw mode trunk"]]]); ok(!ch[0][1], "LACP passive against a passive partner must fail");
    ch = run("trunk", [[0, ["en", "conf t", "vlan 99", "name NATIVE", "int gi0/24", "sw mode trunk", "sw trunk allowed vlan add 10,20,99", "sw trunk native vlan 99"]]]); ok(!ch[2][1] && ch[1][1] !== undefined, "real IOS: 'add' on a trunk that allows all VLANs changes nothing");
    ch = run("chan", [[0, ["ap AP1", "radio 2.4 channel 1", "radio 5 width 40", "radio 5 channel 36", "exit", "ap AP2", "radio 2.4 channel 6", "radio 5 width 40", "radio 5 channel 40", "exit", "ap AP3", "radio 2.4 channel 11", "radio 5 width 40", "radio 5 channel 149"]]]); ok(ch[1][1] && !ch[3][1], "36 and 40 at 40 MHz overlap");
    ok(clExec("ap AP1") === "" && clExec("radio 2.4 width 40").includes("20 MHz"), "2.4 GHz width warning");
    ch = run("vpc", [[0, ["security-group web-sg", "inbound allow tcp 443 0.0.0.0/0", "inbound allow tcp 22 198.51.100.7/32", "exit", "route-table public-rt", "route 0.0.0.0/0 igw", "exit", "route-table private-rt", "route 0.0.0.0/0 igw"]]]); ok(!ch[1][1] && !ch[3][1], "SSH from anywhere and private→igw must fail");
    ch = run("wlan", [[0, ["wlan 2", "ssid GUEST", "security wpa3-personal", "passphrase short", "enable"]]]); ok(!CL.devs[0].wlans[2].on, "WLAN won't enable with a too-short passphrase");
    ch = run("harden", [[0, ["en", "conf t", "crypto key generate rsa modulus 2048"]]]); ok(!CL.devs[0].ssh, "RSA keys need a domain name first");
    ch = run("dnsrec", [[0, ["zone corp.local", "record cname mail mail2.corp.local", "record a mail 192.168.10.30"]]]); ok(!ch[0][1] || CL.devs[0].zones["corp.local"].recs.filter(r => r.name === "mail").length === 1, "CNAME can't share a name");
    clStart("ospf"); clExec("en"); clExec("conf t"); clExec("router ospf 1"); clExec("network 10.0.0.0 0.0.0.255 area 0"); ok(clOspfArea(CL.devs[0], clI(CL.devs[0], "Gi0/0")) === 0 && clOspfArea(CL.devs[0], clI(CL.devs[0], "Gi0/1")) == null, "wildcard matching selects interfaces");
    clStart("routes"); clExec("en"); clExec("conf t"); ok(clExec("ip route 172.16.20.5 255.255.255.0 10.0.0.2").includes("Inconsistent"), "route with host bits set is rejected");
    // v35 labs: wrong configurations must not pass
    ok(HARD.length >= 338 && SCEN.length >= 21 && ["pat","stproot","roas","fhrp"].every(id => CL_LABS.some(l => l.id === id)) && ["hairpin","olddiagram","restorefail"].every(id => SCEN.some(s => s.id === id)), "v35 content present (338+ exam-style questions, 21+ cases, 4 new labs)");
    if (CL_LABS.some(l => l.id === "pat")) {
      ch = run("pat", [[0, ["en", "conf t", "int gi0/0", "ip nat inside", "int gi0/1", "ip nat outside", "access-list 1 permit 192.168.10.0 0.0.0.255", "ip nat inside source list 1 interface gi0/1"]]]); ok(ch[2][1] && !ch[3][1], "NAT without overload isn't PAT");
      ok(clExec("do show ip nat translations").includes("waiting"), "one-to-one NAT shows waiting hosts");
      ch = run("pat", [[0, ["en", "conf t", "int gi0/1", "ip nat outside", "access-list 1 permit 192.168.10.0 0.0.0.255", "ip nat inside source list 1 interface gi0/1 overload"]]]); ok(!ch[0][1] && clExec("do show ip nat translations").includes("no translations"), "missing ip nat inside means no translations");
      ch = run("pat", [[0, ["en", "conf t", "access-list 1 permit any", "int gi0/0", "ip nat inside", "int gi0/1", "ip nat outside", "ip nat inside source list 1 interface gi0/1 overload"]]]); ok(!ch[2][1], "permit any is broader than the LAN");
      run("pat", CL_LABS.find(l => l.id === "pat").solution); ok(clExec("show ip nat translations").includes("203.0.113.2:10") && clExec("show running-config").includes("overload"), "PAT translations and running-config");
      clStart("stproot"); clExec("en"); clExec("conf t"); ok(clExec("spanning-tree vlan 10 priority 5000").includes("4096"), "STP priority must be a multiple of 4096");
      ch = run("stproot", [[0, ["en", "conf t", "spanning-tree vlan 10,20 root primary"]]]); ok(ch[0][1] && ch[1][1] && !ch[2][1], "no secondary root means SW3 wins if SW1 fails");
      ch = run("stproot", [[0, ["en", "conf t", "spanning-tree vlan 10 root primary"]], [1, ["en", "conf t", "spanning-tree vlan 10,20 root secondary"]]]); ok(ch[0][1] && !ch[1][1], "VLAN 20 left out");
      ok(clExec("do show spanning-tree vlan 10").includes("root is SW1") || clExec("do show spanning-tree vlan 10").includes("This bridge is the root"), "show spanning-tree names the root");
      ch = run("roas", [[0, ["en", "conf t", "int gi0/0", "no shut", "ip address 192.168.10.1 255.255.255.0", "int gi0/0.20", "encapsulation dot1q 20", "ip address 192.168.20.1 255.255.255.0"]]]); ok(!ch[1][1] && !ch[3][1] && ch[2][1], "gateway on the physical port fails");
      ch = run("roas", [[0, ["en", "conf t", "int gi0/0", "no shut", "int gi0/0.10", "ip address 192.168.10.1 255.255.255.0", "int gi0/0.20", "encapsulation dot1q 10", "ip address 192.168.20.1 255.255.255.0"]]]); ok(!ch[1][1] && !ch[2][1], "missing or wrong dot1Q tag fails");
      ok(clExec("do show ip int br").includes("Gi0/0.20"), "subinterfaces listed"); clExec("int gi0/1"); ok(clExec("encapsulation dot1q 30").includes("subinterface"), "encapsulation only on subinterfaces");
      ch = run("fhrp", [[0, ["en", "conf t", "int gi0/0", "standby 1 ip 10.1.1.1", "standby 1 priority 110"]], [1, ["en", "conf t", "int gi0/0", "standby 1 ip 10.1.1.1"]]]); ok(ch[0][1] && ch[1][1] && !ch[2][1], "no preempt fails");
      ok(clExec("do show standby brief").includes("10.1.1.1"), "show standby brief");
      ch = run("fhrp", [[0, ["en", "conf t", "int gi0/0", "standby 1 ip 10.1.1.1", "standby 1 preempt"]], [1, ["en", "conf t", "int gi0/0", "standby 1 ip 10.1.1.1", "standby 1 priority 120"]]]); ok(!ch[1][1], "R2 with the higher priority fails");
      clStart("fhrp"); clExec("en"); clExec("conf t"); clExec("int gi0/0"); ok(clExec("standby 1 ip 10.1.1.2").includes("must not"), "virtual IP can't be the interface address"); }
    clHome(); ok(els.app.innerHTML.includes("Config Lab") && els.app.innerHTML.includes("Services & cloud"), "config lab home"); labsHub(); ok(els.app.innerHTML.includes("clHome()") && els.app.innerHTML.includes("nlHome()"), "labs hub links config lab");
    clStart("vlan20"); clHint(); clHint(); clSolution(); run("vlan20", CL_LABS[0].solution); ok(S.clab.vlan20.stars === 3, "best stars are kept");
    clStart("trunk"); clHint(); for (const c of CL_LABS[1].solution[0][1]) clCmd(c); ok(CL.done, "lab with a hint completes");
    // labs everywhere
    ok(labsFor("4.3").some(x => x.k === "cl") && labsFor("2.3").length >= 2 && labsFor("1.3").length && labsFor("3.4").some(x => x.k === "nl"), "lab index covers the four areas");
    studyObj("2.2"); ok(els.app.innerHTML.includes("Hands-on labs for 2.2") && els.app.innerHTML.includes("clStart("), "study page lists labs");
    { const empty = OBJS.map(o => o[0]).find(o => !labsFor(o).length); if (empty) { studyObj(empty); ok(els.app.innerHTML.includes("Hands-on labs for Domain " + empty[0] + ".0"), "study page falls back to domain labs"); } console.log("  objectives without a direct lab:", OBJS.map(o => o[0]).filter(o => !labsFor(o).length).join(", ") || "none"); }
    PC = { dom: "2", type: "mixed" }; practiceSetup(); ok(els.app.innerHTML.includes("Hands-on labs for Domain 2.0") && els.app.innerHTML.includes("labchip"), "practice setup lists labs");
    PC = { dom: "all", type: "written" }; startPractice(); let tipped = false; for (let k = 0; k < 40 && !tipped; k++) { const q = R.qs[R.i]; const w = (q.cs[0] + 1) % q.opts.length; if (q.multi) { [0, 1, 2, 3].filter(j => !q.cs.includes(j)).slice(0, q.cs.length).forEach(j => answer(j)); submitMulti(); } else answer(w); if (labsFor(q.obj).filter(x => x.k !== "sub").length) { ok(els.after.innerHTML.includes("labtip") && q._lab, "missed practice question offers a lab"); tipped = true; } nextQ(); } ok(tipped, "found a practice question with a lab");
    endRound(); ok(els.app.innerHTML.includes("Labs for what you missed"), "results suggest labs for misses");
    S.obj = {}; coachHome(); ok(els.app.innerHTML.includes("🧪 Lab"), "coach shows lab buttons");
    console.log("✔ config lab (" + CL_LABS.length + " labs solved by their solutions, wrong configs rejected, parser) + labs in study, practice, coach and results"); }
  // ---------- v41 ----------
  { const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    // question tools: cross-out never changes the graded answer, saved/seen tracking feeds Practice
    S.seen = {}; S.bm = {}; launch({ kind: "quick", name: "t", summary: true }, [G.hardAt(5)]);
    let q = R.qs[0]; const w = q.opts.findIndex((o, j) => !q.cs.includes(j)); strike(w); ok(same(q.strike, [w]) && !q.answered, "cross out"); strike(w); ok(!q.strike.length, "undo cross out");
    toggleBm(); ok(S.bm.hq5 && !S.seen.hq5, "save a question"); ok(els.app.innerHTML.includes("padtxt") && els.app.innerHTML.includes("strike("), "tools shown");
    strike(q.cs[0]); q.cs.forEach(j => answer(j)); if (q.multi) submitMulti(); ok(q.ok && S.seen.hq5 && bankCount(S.seen) === 1, "crossed-out option can still be picked; question marked seen");
    { const m = HARD.findIndex(x => Array.isArray(x[3])); launch({ kind: "quick", name: "t", summary: true }, [G.hardAt(m)]); q = R.qs[0]; answer(1); strike(1); ok(!q.sel.length && same(q.strike, [1]), "crossing out a selected choice deselects it"); }
    { const g = makeGen({ doms: [1, 2, 3, 4, 5], types: { written: 1, hard: 1 }, only: "saved" }); ok(g.size === 1 && g().key === "hq5", "saved filter"); }
    { const g = makeGen({ doms: [1, 2, 3, 4, 5], types: { written: 1, hard: 1 }, only: "unseen" }); ok(g.size === CONCEPTS.length + HARD.length - 1, "unseen filter"); }
    PC = { dom: "all", type: "saved" }; startQuick(); ok(R.qs.length === 1 && R.qs[0].key === "hq5", "quick saved round"); PC = { dom: "all", type: "unseen" }; startPractice(); ok(R.qs[0].key !== "hq5", "unseen practice"); PC = null;
    startRapid("blitz", 15); ok(!els.app.innerHTML.includes("strike("), "no tools in timed Rapid Fire");
    // paused mock: every question type survives a save and resume, including Config Lab state
    for (let n = 0; n < 12; n++) { startRound("mock"); let cl = R.qs.findIndex(z => z.cl), sim = R.qs.findIndex(z => z.pbq && !z.cl), bk = R.qs.findIndex(z => !z.pbq);
      if (cl >= 0) { navGo(cl); mockClRun("enable"); } navGo(sim); pbqSet("p", 0, "x"); navGo(bk); q = R.qs[bk]; q.cs.forEach(j => navPick(j)); const o2 = q.opts.findIndex((o, j) => !q.cs.includes(j)); strike(o2); navFlag(); R.notes = "26 = 64"; showNavQ();
      const before = R.qs, keys = before.map(z => z.key), rem = R.deadline - Date.now(); mockExit(); ok(mockLoad() && els.app.innerHTML.includes("Mock Exam paused"), "banner after pausing");
      mockResume(); const a = R.qs; ok(a !== before && same(a.map(z => z.key), keys) && R.i === bk && R.notes === "26 = 64", "same questions, position and notes");
      ok(Math.abs(R.deadline - Date.now() - rem) < 3000, "clock stopped"); a.forEach((z, j) => { ok(z.prompt === before[j].prompt && z.obj === before[j].obj && z.d === before[j].d, "question restored " + z.key); if (!z.pbq) ok(same(z.opts, before[j].opts) && same(z.cs, before[j].cs) && same(z.why, before[j].why) && z.multi === before[j].multi, "options restored " + z.key); });
      ok(a[bk].flag && same(a[bk].strike, [o2]) && same([...a[bk].sel].sort(), a[bk].cs) && a[sim].ans.p[0] === "x", "answers restored"); if (cl >= 0) { const strip = z => { const { L, ...r } = z.st; return r; }; ok(a[cl].st.cmds === 1 && same(strip(a[cl]), strip(before[cl])) && a[cl].st.L === before[cl].st.L && a[cl].st.L.tasks.every(t => { t[1](a[cl].st.devs); return true; }), "config lab restored " + a[cl].key); }
      if (n < 11) { mockExit(); mockDiscard(); ok(!mockLoad(), "discard"); } }
    mockStart(); ok(R.kind === "mock" && els.modal.innerHTML.includes("paused Mock Exam"), "asks before replacing a paused exam"); closeModal();
    { const sim = R.qs.filter(z => z.pbq), was = {}; for (const z of sim) z.ans && (z.ans.p = []); sim.forEach(z => { if (z.cl) z.st.cmds = 0; }); const a0 = Object.values(S.dom).reduce((s, d) => s + d.a, 0); endRound();
      ok(Object.values(S.dom).reduce((s, d) => s + d.a, 0) - a0 === 87, "untouched PBQs add no wrong rows to stats"); ok(!mockLoad(), "submitting clears the paused copy"); home(); ok(!els.app.innerHTML.includes("Mock Exam paused"), "no banner"); }
    // leaving a custom game early only counts what was answered
    { CUS = JSON.parse(JSON.stringify(CUS_DEFAULT)); startCustom(); const a0 = Object.values(S.dom).reduce((s, d) => s + d.a, 0); ans(R.qs[0]); quitExam(); ok(els.modal.innerHTML.includes("R.countUnanswered=false"), "early exit flag"); R.countUnanswered = false; endRound(); ok(Object.values(S.dom).reduce((s, d) => s + d.a, 0) - a0 === 1, "early exit counts 1 answer"); }
    // flashcards known before they are due stay in their box
    { const c = DECKS.ports.cards()[0]; S.fc[c.k] = { b: 2, due: Date.now() + 9e7 }; const due = S.fc[c.k].due; FC = { id: "ports", cards: [c, c], i: 0, flip: true, known: 0, miss: 0 }; rateFC(true); ok(S.fc[c.k].b === 2 && S.fc[c.k].due === due, "early review keeps its box"); S.fc[c.k].due = 0; rateFC(true); ok(S.fc[c.k].b === 3, "due review moves up"); }
    // Network Lab: a stray click between the fault and the fix does nothing. Config Lab: add on an "all" trunk keeps all
    { nlStart(0); const f = NL.fo.findIndex(k => NL.s.fault[k][1]); [0, 1, 2, 3].forEach(j => { document.getElementById("nl" + j).disabled = false; }); nlPick(f); nlPick((f + 1) % 4); ok(NL.xt === 0 && !NL.done, "stray fault click ignored"); nlNext(); ok(!NL.wait, "fix step opens"); }
    { clStart("vlan20"); ["en", "conf t", "int gi0/24", "sw mode trunk", "switchport trunk allowed vlan add 30"].forEach(c => clExec(c)); ok(CL.devs[0].ifs["Gi0/24"].allowed === "all", "add keeps all"); ok(clExec("do show spanning-tree vlan 1").includes("not simulated"), "spanning-tree without a MAC"); }
    // Subnet Walkthrough: check every answer against independent math, then play it
    const I = s => s.split(".").reduce((a, x) => a * 256 + +x, 0), T4 = n => [Math.floor(n / 16777216), Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256].join(".");
    for (let k = 0; k < 1500; k++) { const W = swOne(), [ip, p] = W.title.replace("Find the subnet of ", "").split("/"), size = Math.pow(2, 32 - p), net = Math.floor(I(ip) / size) * size, oct = Math.ceil(p / 8), A = W.steps.map(s => s.a);
      const bl = Math.pow(2, oct * 8 - p); ok(same(A, [String(oct), String(256 - bl), String(bl), T4(net), T4(net + size), T4(net + size - 1), String(size - 2)]), "walkthrough " + W.title + " " + A.join(" "));
      const V = swPlan(); let off = 0; ok(V.steps.length === 17 && V.steps[0].a === V.rows.slice().sort((a, b) => b.n - a.n)[0].l && new Set(V.rows.map(r => r.n)).size >= 3, "plan order");
      V.rows.forEach((r, i) => { let pp = 30; while (Math.pow(2, 32 - pp) - 2 < r.n) pp--; const z = Math.pow(2, 32 - pp), b = I(V.base.join(".")) + off, st = V.steps.slice(1 + i * 4, 5 + i * 4).map(s => s.a); ok(off % z === 0 && same(st, [String(z), String(pp), T4(b), T4(b + z - 1)]), "plan row " + r.l + " " + r.n + " " + st.join(" ")); off += z; }); ok(off <= 256, "plan fits"); 
      for (const s of W.steps.concat(V.steps)) for (const x of ["0", "7", "64", "192.168.1.9", "Sales"]) ok(!/undefined|NaN/.test(s.bad(x) + s.why + s.think + s.q), "walkthrough text " + s.q + s.bad(x)); }
    for (const kind of ["one", "plan"]) { swHome(); swStart(kind); let g = 0; while (SW.i < SW.steps.length && g++ < 99) { const s = SW.steps[SW.i]; if (s.opts) swCheck(s.opts.indexOf(s.a)); else { document.getElementById("swin").value = s.a; swCheck(); } } ok(SW.first === SW.steps.length && S.sw[kind] === 1 && els.app.innerHTML.includes("Your work"), "walkthrough " + kind); }
    swStart("one"); for (let k = 0; k < 3; k++) { document.getElementById("swin").value = "9"; swCheck(); } ok(SW.i === 1 && SW.first === 0, "3 misses reveal the answer"); labsHub(); ok(els.app.innerHTML.includes("swHome()"), "walkthrough on the labs page");
    console.log("✔ v41 (cross-out, notes, saved + unseen, paused mock x12, walkthrough x1,500, lab and stats fixes)"); }
  // ---------- save system ----------
  const r = parseBackup(backupCode()); ok(r.xp === S.xp, "backup round-trip");
  await initCloud(); await new Promise(res => setImmediate(res)); ok(cloudDoc && JSON.parse(cloudDoc.s).xp === S.xp, "cloud save");
  cloudDoc = { s: JSON.stringify(Object.assign(fresh(), { xp: 424242, t: Date.now() + 1e6 })), t: Date.now() + 1e6 };
  await initCloud(); ok(S.xp === 424242, "cloud load of newer save");
  // v41: opening the game must never overwrite a better cloud save. A new device rolls today's quests before the cloud answers.
  { const tick = () => new Promise(res => setImmediate(res)), cx = () => JSON.parse(cloudDoc.s).xp, best = xp => JSON.stringify(Object.assign(fresh(), { xp, t: Date.now() - 36e5 }));
    CLOUD.ref = null; cloudDoc = { s: best(5000), t: Date.now() - 36e5 }; S = fresh(); questsToday(); ok(!S.t, "rolling quests is not progress"); await initCloud(); await tick(); ok(S.xp === 5000 && cx() === 5000, "new device loads the cloud save");
    CLOUD.ref = null; S = Object.assign(fresh(), { xp: 900, t: Date.now() }); await initCloud(); await tick(); ok(S.xp === 5000 && cx() === 5000 && prevSave().xp === 900, "a stale device with a later timestamp loads the cloud save and keeps its own copy");
    CLOUD.ref = null; S = Object.assign(fresh(), { xp: 6000, t: 5 }); await initCloud(); await tick(); ok(cx() === 6000 && S.xp === 6000, "more progress on this device goes up");
    doReset(); ok(S.epoch > 0 && prevSave().xp === 6000, "reset keeps an undo copy"); CLOUD.ref = null; await initCloud(); await tick(); ok(S.xp === 0 && cx() === 0, "a deliberate reset still wins"); restorePrev(); ok(els.modal.innerHTML.includes("6,000"), "previous save can be restored"); closeModal(); }
  console.log("✔ save system (local, backup code, cloud, no overwrite by a new or stale device)");
  console.log("\\nALL TESTS PASSED");
})().catch(e => { console.error("FAIL:", e.stack); process.exit(1); });
`);
