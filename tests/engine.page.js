// Checks that were written for the classic Network+ page and run on every exam page since that page was retired (2.0.0):
// what questions and lessons have to look like, the exam tools, a paused exam, the Review pile, the arithmetic behind
// Subnet Sprint, Config Lab setups that must fail, the pass estimate and the music player.
//
// Like ticketlab.page.js, this file does nothing by itself: tests/forge.test.js adds it to the page's own script, so it
// sees the game's functions, and then calls engineChecks(ok). It returns one line for the log.

const egText = s => String(s).replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const egWords = s => egText(s).split(" ").length;
const egPage = () => document.getElementById("app").innerHTML, egSheet = () => document.getElementById("modal").innerHTML;
const egSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// the same content, whatever order the fields are in
const egSort = v => Array.isArray(v) ? v.map(egSort) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, egSort(v[k])])) : v;
const egWrong = q => q.opts.findIndex((o, i) => !q.cs.includes(i));
function egAnswer(q, right) { if (q.multi) { (right ? q.cs : q.opts.map((o, i) => i).filter(i => !q.cs.includes(i)).slice(0, q.cs.length)).forEach(j => answer(j)); submitMulti(); } else answer(right ? q.cs[0] : egWrong(q)); }
const egAnswered = () => Object.values(S.dom).reduce((t, d) => t + d.a, 0);

/* ---------- 1. questions, cases and lessons ---------- */
// words that say nothing about the subject, so finding them in a lesson proves nothing
const EG_PLAIN = new Set(("and the for with from into over not are its other others type types common basic use used using based data system systems device devices network networks networking tool tools setting settings " +
  "option options method methods process general various related additional consideration considerations information concepts concept features feature management security service services purpose purposes").split(" "));
function egTaught(item, lesson) {
  const parts = s => egText(s).toLowerCase().replace(/(\d)([a-z]{2,})/g, "$1 $2").replace(/[^a-z0-9.+/#-]+/g, " ").split(" ").flatMap(w => [w].concat(w.split(/[/-]/))).map(w => w.replace(/^[.]+|[.]+$/g, "")).filter(w => w.length > 1 && !EG_PLAIN.has(w));
  const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w, W = parts(item[0]);
  if (W.length) return W.some(w => lesson.includes(stem(w)));
  const D = parts(item[1]).filter(w => w.length > 4); return D.filter(w => lesson.includes(stem(w))).length >= Math.min(2, D.length);
}
// texts are shown as HTML: a "<word>" that is no tag vanishes on the page, and a "<script>" takes everything after it along
const EG_TAGS = new Set("table tr th td ul ol li p b i em strong code pre br span div sub sup h3 button".split(" "));
function egOdd(v, at) {
  if (typeof v === "string") return [...v.matchAll(/<\/?([a-z!][^\s>/]*)/gi)].filter(m => !EG_TAGS.has(m[1].toLowerCase())).map(m => at + " " + m[0]);
  return v && typeof v === "object" ? Object.keys(v).filter(k => k !== "kitIcons").flatMap(k => egOdd(v[k], at + "." + k)) : [];
}
function egContent(ok) {
  const odd = egOdd(EXAM, "EXAM"); ok(!odd.length, "write &lt; instead of < in: " + odd.slice(0, 6).join("; "));
  const avg = EXAM.qs.reduce((t, q) => t + egWords(q[1]), 0) / EXAM.qs.length; ok(avg >= 22, "questions are scenarios: " + avg.toFixed(1) + " words on average, 22 or more wanted");
  const plainQs = EXAM.qs.filter(q => !q[2]), short = plainQs.filter(q => egWords(q[1]) < 15).length / plainQs.length; ok(short <= .15, Math.round(short * 100) + "% of the questions without an exhibit are shorter than 15 words (15% at most)");
  // the length of an answer must not give it away, neither in questions nor in cases
  const len = s => egText(s).length, sets = { questions: EXAM.qs.map(q => [Math.min(...[].concat(q[3]).map(len)), q[4].map(len)]), cases: (EXAM.cases || []).flatMap(c => c.steps.map(s => [len(s.o.find(o => o[1])[0]), s.o.filter(o => !o[1]).map(o => len(o[0]))])) };
  for (const k in sets) { const A = sets[k]; if (!A.length) continue; const longest = A.filter(([c, w]) => c > Math.max(...w)).length / A.length, clear = A.filter(([c, w]) => c > Math.max(...w) * 1.3 && c - Math.max(...w) >= 10).length / A.length;
    ok(longest >= .1 && longest <= .4, k + ": the right answer is the longest one " + Math.round(longest * 100) + "% of the time (10 to 40% wanted)"); ok(clear <= .03, k + ": the right answer is clearly longer " + (clear * 100).toFixed(1) + "% of the time (3% at most)"); }
  // lessons: deep enough, and every official item is taught in the text, not only ticked off in the checklist
  let items = 0; const missing = [], thin = [];
  for (const o of Object.keys(EXAM.lessons)) { const L = EXAM.lessons[o], text = egText([L.s, L.sc, L.tr].map(x => (x || []).flat().join(" ")).join(" ")), all = egText([L.sum].concat(L.k).join(" ") + " " + text).toLowerCase(), N = EXAM.minLesson;
    if (N && (L.s.length < N.s || L.sc.length < N.sc || L.tr.length < N.tr || text.length < N.chars)) thin.push(o + " (" + [L.s.length, L.sc.length, L.tr.length, text.length].join("/") + ")");
    for (const it of L.chk || []) { items++; if (!egTaught(it, all)) missing.push(o + " " + it[0]); } }
  ok(!thin.length, "lessons thinner than " + JSON.stringify(EXAM.minLesson) + ": " + thin.join(", ")); ok(!missing.length || !EXAM.minLesson, "official items the lesson never teaches: " + missing.join("; "));
  // what the lesson screen makes of the texts: no word lost, every tag closed, loose text in a paragraph, and in a table too wide for a phone each cell knows its heading
  const same = s => plain(s).replace(/\s+/g, ""), html = OBJS.flatMap(([o]) => (lessonOf(o).s || []).map(s => [o + " " + s[0], s[1]])).concat(refList().map(r => ["sheet " + r.t, r.html])); let cards = 0;
  for (const [n, b] of html) { const r = rich(b), open = t => (r.match(new RegExp("<" + t + "[ >]", "g")) || []).length - (r.match(new RegExp("</" + t + ">", "g")) || []).length;
    ok(same(r) === same(b), "all words of " + n + " reach the screen"); ok(["p", "div", "table", "tr", "td", "ul", "ol", "li", "pre"].every(t => !open(t)), "every tag closed in " + n); ok(/^\s*<(p|ul|ol|div|h3)\b/.test(r), "no loose text in " + n); for (const m of b.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)) ok(logFit(m[1]).c <= 54, "the code in " + n + " fits a phone: " + logFit(m[1]).c + " characters in a line, 54 at most");
    for (const t of r.match(/<table class="cheat st"[\s\S]*?<\/table>/g) || []) { cards++; ok(!/<td>/.test(t), "every cell knows its heading in " + n); } }
  { const small = '<table class="cheat"><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>', wide = small.replace(/<th>B/, "<th>Say \"hi\"</th><th>C").replace("<td>2", "<td>" + "long words ".repeat(6) + "</td><td>2"); ok(!/ st"/.test(rich(small)) && /class="cheat st"/.test(rich(wide)) && rich(wide).includes('data-h="Say &quot;hi&quot;"'), "only a table that is too wide becomes cards"); }
  ok(new Set(EXAM.acr.map(a => a[1])).size === EXAM.acr.length && EXAM.acr.every(a => a[3] && a[3].length >= 20), "every acronym has its own meaning and a note");
  ok((EXAM.ports || []).every(p => p[3] && p[3].length > 10 && (!EXAM.portInfo || EXAM.portInfo[p[0]])), "every port has a note");
  return items;
}

/* ---------- 2. games and exams that test you ask exam questions, never plain recall ---------- */
function egLevel(ok) {
  const recall = /^(pn|pp|ac|tl|tn|os|ic|sn)/;
  for (let k = 0; k < 12; k++) for (const kind of ["boss", "mock", "blitz"]) { startRound(kind); const bad = R.qs.find(q => !q.pbq && recall.test(q.key)); ok(!bad, kind + " asks a recall drill: " + (bad && bad.key)); if (kind === "mock") quitRound(); }
  startRound("survival"); for (let i = 0; i < 60; i++) { const q = R.qs[R.i]; ok(!recall.test(q.key), "survival asks a recall drill: " + q.key); R.lives = 3; egAnswer(q, true); nextQ(); } quitRound();
  // long questions get reading time in a game, but a limit you set yourself is exact
  const L = WRITTEN.filter(q => egWords(q.prompt) > 40)[0]; launch({ kind: "blitz", name: "t", rapid: true, limit: 15, points: 0 }, [mk(L)]); ok(R.qs[0].ms >= 23000, "a long question gets reading time: " + R.qs[0].ms); quitRound();
  launch({ kind: "custom", name: "t", qlimit: 15 }, [mk(L)]); ok(R.qs[0].ms === 15000, "your own limit is exact: " + R.qs[0].ms); quitRound();
}

/* ---------- 3. the tools around a question ---------- */
function egTools(ok) {
  const keep = JSON.stringify([S.seen, S.bm, S.miss]); S.seen = {}; S.bm = {};
  const one = WRITTEN.find(q => !Array.isArray(q.c)), two = WRITTEN.find(q => Array.isArray(q.c));
  launch({ kind: "quick", name: "t" }, [mk(one)]); let q = R.qs[0]; const w = egWrong(q);
  toggleStrike(w); ok(egSame(q.strike, [w]) && !q.answered, "cross out an answer"); toggleStrike(w); ok(!q.strike.length, "and take it back");
  toggleBookmark(q.key); ok(S.bm[q.key] && !S.seen[q.key], "save a question for later"); toggleStrike(q.cs[0]); egAnswer(q, true); ok(q.ok && S.seen[q.key] === 1 && seenCount() === 1, "a crossed-out answer can still be picked, and the question counts as seen"); quitRound();
  if (two) { launch({ kind: "quick", name: "t" }, [mk(two)]); q = R.qs[0]; answer(1); toggleStrike(1); ok(!q.sel.length && egSame(q.strike, [1]), "crossing out a picked choice drops the pick"); quitRound(); }
  ok(poolFor({ type: "bookmarked" }).length === 1 && poolFor({ type: "unseen" }).length === WRITTEN.length - 1, "Practice can ask only saved or only new questions");
  startRound("practice", { dom: "all", type: "bookmarked" }); ok(R.qs[0].key === one.key, "a round of saved questions"); quitRound(); startRound("practice", { dom: "all", type: "unseen" }); ok(R.qs.every(x => x.key !== one.key), "a round of new questions"); quitRound();
  startRound("blitz"); ok(!/ruleOut\(\)|toggleScratchpad/.test(egPage()), "no slow tools while the clock runs"); quitRound();
  [S.seen, S.bm, S.miss] = JSON.parse(keep);
}

/* ---------- 4. exams: moving, grading, time, pausing ---------- */
function egExam(ok) {
  ok(scaled(0) === 100 && scaled(100) === 900 && Math.abs(scaled(50) - 500) <= 10, "the scaled score runs from 100 to 900"); const need = passPct(); ok(scaled(need + 1) >= EXAM.pass && scaled(need - 2) < EXAM.pass, "and crosses the pass mark at " + need.toFixed(1) + "%");
  startRound("mock"); const n = R.qs.length; ok(R.qs.slice(0, 3).every(q => q.pbq) && !R.qs.slice(3).some(q => q.pbq), "the tasks come first"); ok(new Set(R.qs.map(q => q.key)).size === n, "no question comes twice");
  const want = {}; Object.entries(EXAM.domains).forEach(([d, v]) => want[d] = v[1] * n / 100); Object.keys(want).forEach(d => ok(Math.abs(R.qs.filter(q => String(q.d) === d).length - want[d]) <= 3, "domain " + d + " has its share of the exam: " + R.qs.filter(q => String(q.d) === d).length + " of " + want[d].toFixed(1)));
  navGo(0); navPick(0); ok(!(R.qs[0].sel || []).length, "a stray key does nothing to a task"); navGo(-1); ok(R.i === 0, "no question before the first"); navGo(n + 5); ok(R.i === 0, "or after the last");
  navGo(5); const q5 = R.qs[5]; navPick(egWrong(q5)); q5.cs.forEach(j => { if (q5.multi) { if (!q5.sel.includes(j)) navPick(j); } else navPick(j); }); navFlag(); ok(q5.flag && !q5.answered && !R.score, "nothing is graded before you submit");
  navReview(); ok(egPage().includes("Review your answers") && egPage().includes("still open") && egPage().includes("1 flagged"), "the overview counts what's open and flagged");
  // running out of time hands the exam in; tasks and questions you never touched don't count as answers
  const a0 = egAnswered(); R.deadline = Date.now() - 1; navGo(6); tickExam(); ok(R.finished && R.graded && R.timedOut, "time's up hands the exam in"); ok(egAnswered() - a0 === 1, "only what you answered counts toward your stats: " + (egAnswered() - a0)); ok(R.qs[5].ok && R.score === 1, "a changed answer is graded as it stands"); ok(!hasSavedMock(), "and nothing is left to resume");
  // a paused exam comes back exactly as it was, with every kind of task
  const kinds = new Set(); for (let run = 0; run < 14; run++) { startRound("mock"); const Q = R.qs, bk = 3 + run, q = Q[bk];
    Q.forEach((t, i) => { if (!t.pbq) return; navGo(i); if (t.tk) { nwRun("help"); nwMockRc(t.co[0]); kinds.add("ticket"); } else if (t.cl) { mockClRun("enable"); mockClRun("show ip route"); kinds.add("config"); }
      else if (t.lab) { kinds.add("lab"); if (t.L.term) termRun("help"); else { const [id, v] = t.L.solution[0]; labSet(id, v); } } else { kinds.add("board"); pbqSet(t.data.kind === "order" ? null : 0, 0, 1); } });
    navGo(bk); q.cs.forEach(j => navPick(j)); const out = egWrong(q); toggleStrike(out); navFlag(); setScratchpad("26 = 64"); const snap = z => JSON.stringify(egSort(JSON.parse(JSON.stringify(serializeMockQ(z))))), was = Q.map(snap), left = R.deadline - Date.now();
    quitRound(); ok(hasSavedMock() && !R, "leaving pauses the exam"); if (!run) { mockHub(); ok(egPage().includes("Paused exam") && egPage().includes("1 of") === false && egPage().includes("resumeMock()"), "the paused exam is offered"); startRound("practice", Object.assign({}, PF)); quitRound(); ok(hasSavedMock(), "practice in between leaves it alone"); mockOver("full"); ok(egSheet().includes("will be replaced"), "a new exam asks before replacing it"); closeModal(); }
    resumeMock(); ok(R.qs !== Q && R.qs.length === n && R.i === bk && R.notes === "26 = 64", "same place, same notes"); ok(Math.abs(R.deadline - Date.now() - left) < 3000, "the clock stood still");
    R.qs.forEach((z, i) => { const o = Q[i], at = "question " + (i + 1) + " (" + z.key + ") "; ok(z.key === o.key && z.obj === o.obj && String(z.d) === String(o.d), at + "is the same question"); if (!z.pbq) ok(z.prompt === o.prompt && egSame(z.opts, o.opts) && egSame(z.cs, o.cs) && egSame(z.why, o.why) && !!z.multi === !!o.multi, at + "has the same answers in the same order");
      const strip = x => x.replace(/"secs":[0-9.]+/g, ""); ok(strip(snap(z)) === strip(was[i]), at + "kept what you did"); ok(qDone(z) === qDone(o), at + "is as finished as before"); });
    ok(R.qs[bk].flag && egSame(R.qs[bk].strike, [out]) && egSame(R.qs[bk].sel.slice().sort(), q.cs.slice().sort()), "flag, crossed-out answer and picks are back"); quitRound(); discardMock(); ok(!hasSavedMock(), "and it can be thrown away"); }
  { const q = mk(WRITTEN.find(x => !Array.isArray(x.c))), s = JSON.parse(JSON.stringify(serializeMockQ(q))), right = q.cs[0]; s.opts[right] = "an older wording"; s.opts[egWrong(q)] = "another older wording"; s.sel = [right];
    const z = restoreMockQ(s); ok(z.opts[right] === q.c && egSame(z.opts.slice().sort(), q.opts.slice().sort()) && egSame(z.sel, [right]), "an answer that an update reworded shows its new text, and the pick stays"); }
  // a lab paused in an older version: solved stays solved, a half-solved command line starts over, and settings get the fields that are new since then
  for (const L of LABS) { const run = n => { const q = mkLabPbq(L); const some = L.solution.slice(0, n); some.forEach(x => { if (!L.term) q.st[x[0]] = x[1]; else if (x === "@elevate") q.st.admin = true; else termExec(q.st, x); }); q.touched = true; const o = JSON.parse(JSON.stringify(serializeMockQ(q))); ok(!L.term || o.v === 2, L.id + ": the pack says which machine it is from"); delete o.v; return o; };
    const done = run(L.solution.length), half = run(1); ok(!L.term || !labChecks(L, half.st).every(r => r[1]), L.id + " isn't solved by one step");
    ok(labChecks(L, restoreMockQ(done).st).every(r => r[1]) && restoreMockQ(done).touched, L.id + ": solved before the update, solved after it"); ok(restoreMockQ(half).touched === !L.term, L.id + ": half-solved before the update");
    if (!L.term) { const id = L.solution[L.solution.length - 1][0]; delete half.st[id]; ok(id in restoreMockQ(half).st, L.id + ": a new field starts out as in a new lab"); } }
  return kinds;
}

/* ---------- 5. Review asks today's version of a question ---------- */
function egReview(ok) {
  const keep = S.miss, D = 864e5, q = WRITTEN[7]; S.miss = [{ key: "zz-gone", box: 0, due: 0, prompt: "OLD PROMPT", c: "OLD" }, { key: q.key, box: 0, due: 0, prompt: "OLD PROMPT", c: "OLD ANSWER", w: ["a", "b", "c"] }];
  startRound("review"); const x = R.qs.find(z => z.key === q.key); ok(x && x.prompt === q.prompt && x.c === q.c && !egPage().includes("OLD PROMPT"), "a missed question comes back with its current text"); quitRound();
  S.miss = [{ key: WRITTEN[1].key, box: 1, due: Date.now() + 5 * D }, { key: WRITTEN[2].key, box: 0, due: 0 }]; ok(missPick(10).length === 2 && missPick(10)[0].key === WRITTEN[2].key, "what's due comes first"); S.miss = [{ key: WRITTEN[1].key }]; ok(isDue(S.miss[0]), "an entry from an old save, without a date, is due");
  addMiss(WRITTEN[1]); addMiss(WRITTEN[1]); ok(S.miss.length === 1, "a question is in the pile only once"); S.miss = keep;
}

/* ---------- 6. the pass estimate and readiness ---------- */
function egEstimate(ok) {
  const keep = JSON.stringify([S.exams, S.dom, S.luck]), need = Math.round(passPct()), at = p => { S.exams = [{ k: "mock", p, t: 1 }, { k: "mock", p: p - 1, t: 2 }, { k: "boss", p, t: 3 }]; return passEst(); };
  S.exams = []; ok(passEst() === null, "no estimate without a result"); S.exams = [{ k: "mock", p: 90, t: 1 }]; ok(passEst() === null, "or with a single one");
  ok(at(Math.min(99, need + 12)).p > 85, "well above the pass mark: likely"); ok(at(need - 18).p < 15, "far below it: unlikely"); ok(Math.abs(at(need).p - 50) <= 12, "right at it: a coin toss, " + at(need).p + "%"); let last = -1; for (let p = 40; p <= 100; p += 5) { const e = at(p).p; ok(e >= last && e >= 0 && e <= 100, "a better score never lowers the estimate"); last = e; }
  Object.keys(EXAM.domains).forEach(d => { S.dom[d] = { c: 40, a: 50 }; }); S.luck = 0; const r1 = readiness().pct; S.luck = Math.round(50 * Object.keys(EXAM.domains).length / 5); const r2 = readiness().pct; ok(r1 === 80 && r2 === 60, "lucky guesses lower your readiness: " + r1 + " to " + r2); [S.exams, S.dom, S.luck] = JSON.parse(keep);
}

/* ---------- 7. the music player ---------- */
function egMusic(ok) {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }), node = o => Object.assign({ connect() {}, start() {}, stop() {}, gain: param(), frequency: param(), detune: param(), Q: param() }, o);
  const fake = { currentTime: 0, sampleRate: 8000, destination: {}, state: "running", createGain: node, createOscillator: node, createBiquadFilter: node, createBufferSource: node, createWaveShaper: node, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
  const a = S.audio, keep = JSON.stringify(a), real = [MU.ctx, MU.master, MU.scene], fresh = () => { MU.tr = null; MU.q = {}; MU.hist = []; a.off = {}; a.fav = {}; }, by = id => TRACKS.find(t => t.id === id), list = f => TRACKS.filter(f).map(t => t.id);
  MU.ctx = fake; MU.master = fake.createGain(); a.on = true; a.announce = false; fresh();
  // every shuffle stays in its group, plays all of it before anything repeats, and never plays a song twice in a row
  const G = { chill: list(t => t.mood === "chill"), hype: list(t => t.mood === "hype"), rock: list(t => t.genre === "rock"), hiphop: list(t => t.genre === "hiphop"), all: list(() => true) };
  for (const [mode, ids] of Object.entries(G)) { fresh(); muSet("mode", mode); ok(ids.length >= 3 && ids.includes(MU.tr.id), mode + " shuffle starts in its group"); let prev = MU.tr.id; const seen = [prev]; for (let i = 0; i < ids.length * 3; i++) { muNext(); ok(ids.includes(MU.tr.id) && MU.tr.id !== prev, mode + " shuffle moves to another song of its group"); prev = MU.tr.id; seen.push(prev); } ok(new Set(seen).size === ids.length, mode + " shuffle plays all of it"); }
  ok(TRACKS.every(t => t.mood && t.genre && GENRE_NAMES[t.genre]) && Object.values(SCENE_MIX).every(p => p.length >= 3 && p.every(by)) && new Set(Object.values(SCENE_MIX).flat()).size >= 14, "every track has a mood and a genre, and the mix uses nearly all of them");
  // Auto fits the music to the screen
  fresh(); MU.scene = "home"; muSet("mode", "auto"); ok(MU.tr.mood === "chill", "calm music to read"); muScene("boss"); ok(MU.tr.id === "epic", "the boss has its own music"); muScene("home"); ok(MU.tr.mood === "chill", "and it calms down afterwards"); muScene("rapid"); ok(MU.tr.mood === "hype", "fast music for the fast games");
  fresh(); muSet("mode", "mix"); muScene("home"); muScene("boss"); ok(SCENE_MIX.boss.includes(MU.tr.id), "the mix changes with the screen"); MU.tr = by("rock"); MU.scene = "round"; muScene("boss"); ok(MU.tr.id === "rock", "but keeps a song that fits both");
  // tracks you switched off are skipped, unless a whole group is off
  fresh(); G.chill.slice(0, 2).forEach(id => muOff(id, false)); muSet("mode", "chill"); for (let i = 0; i < 12; i++) { muNext(); ok(!G.chill.slice(0, 2).includes(MU.tr.id), "a song you took out stays out"); } G.chill.forEach(id => muOff(id, false)); muNext(); ok(G.chill.includes(MU.tr.id), "a group you emptied plays anyway"); fresh();
  // the timer changes the song, whatever its tempo
  for (const id of ["ambient", "dnb"]) { fresh(); a.mode = by(id).mood; a.rot = 1; muPlay(by(id), true); fake.currentTime = MU.t0 + 30; MU.next = fake.currentTime; MU.step = 15; muTick(); ok(MU.tr.id === id, id + " plays its minute"); fake.currentTime = MU.t0 + 61; MU.next = fake.currentTime; MU.step = 15; muTick(); ok(MU.tr.id !== id, "then another song follows " + id); }
  fresh(); muSet("track", "rain"); ok(a.mode === "track" && MU.tr.id === "rain", "one track on repeat"); fake.currentTime += 600; MU.next = fake.currentTime; MU.step = 15; muTick(); ok(MU.tr.id === "rain", "is never changed by the timer"); muNext(); ok(MU.tr.id !== "rain" && a.track === MU.tr.id, "Next moves on"); muPrev(); ok(MU.tr.id === "rain", "Previous comes back");
  a.fav = {}; ok(muPool("fav").length === TRACKS.length, "without favorites, the favorites shuffle plays everything"); muToggle(); ok(!a.on && !MU.tr && !MU.timer, "off is off");
  Object.keys(a).forEach(k => delete a[k]); Object.assign(a, JSON.parse(keep)); [MU.ctx, MU.master, MU.scene] = real; MU.q = {}; MU.hist = []; closeModal();
}

/* ---------- 8. Subnet Sprint: every answer against separate arithmetic ---------- */
function egSprint(ok) {
  const mask = p => p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0, num = s => s.split(".").reduce((a, x) => a * 256 + +x, 0) >>> 0, dot = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join("."), fit = n => { let p = 30; while (Math.pow(2, 32 - p) - 2 < n) p--; return p; };
  for (let i = 0; i < 3000; i++) { const q = spGen(i % 2), t = egText(q.prompt).replace(/ ([/])/g, "$1"), ips = [...t.matchAll(/(\d+\.\d+\.\d+\.\d+) ?\/ ?(\d+)/g)], pre = +(t.match(/\/ ?(\d+)/) || [])[1]; let want = null;
    if (q.t === "net") want = dot((num(ips[0][1]) & mask(pre)) >>> 0); else if (q.t === "bc") want = dot((num(ips[0][1]) | ~mask(pre)) >>> 0);
    else if (q.t === "block") want = String(Math.pow(2, (32 - pre) % 8 || 8)); else if (q.t === "mask") want = dot(mask(pre)); else if (q.t === "hosts") want = String(Math.pow(2, 32 - pre) - 2);
    else if (q.t === "vsize") want = String(fit(+t.match(/needs (\d+)/)[1])); else if (q.t === "vnext") want = dot(num(ips[0][1]) + Math.pow(2, 32 - pre));
    else if (q.t === "vcarve") { const last = ips[ips.length - 1], p = fit(+t.match(/Next: (\d+) hosts/)[1]); want = dot(num(last[1]) + Math.pow(2, 32 - +last[2])) + "/" + p; ok(num(want.split("/")[0]) % Math.pow(2, 32 - p) === 0, "the next VLSM block starts on its own boundary: " + want); }
    ok(want !== null && q.ans === want, "sprint " + q.t + ": " + t + " gives " + q.ans + ", expected " + want); ok(q.ex && q.ex.length > 20, "sprint " + q.t + " explains itself"); }
  ok(spSame("/26", "26") && spSame("26", "26") && spSame("10.001.2.0", "10.1.2.0") && spSame("10.1.2.128 /26", "10.1.2.128/26") && !spSame("10.1.2.128", "10.1.2.128/26") && !spSame("10.1.2.128/25", "10.1.2.128/26"), "sprint reads an answer the way you'd write it");
}

/* ---------- 9. Config Lab: setups that look right but aren't ---------- */
function egConfig(ok) {
  // a switch counts as saved when it would boot with the same settings, in whatever order they are listed
  { const W = nlCopyOf(nwNew(NL_SCEN[0], NL_SCEN[0].pool[0].id).W), id = Object.keys(W.devs).find(k => W.devs[k].kind === "ios"), d = W.devs[id]; d.start = iosRun(d); const B = d.start.split(/\n(?! )/), off = () => nlUnsaved(W).includes(id);
    ok(!off(), "a saved switch"); d.start = [B[0], ...B.slice(1).reverse()].join("\n"); ok(!off(), "the order of the blocks doesn't matter"); const k = B.findIndex(b => /^interface/.test(b) && b.includes("\n")); d.start = B.map((b, i) => i === k ? b.split("\n")[0] : b).join("\n"); ok(off(), "a setting that isn't saved is noticed");
    const m = B.findIndex((b, i) => i > k && /^interface/.test(b)); d.start = B.map((b, i) => i === k ? b.split("\n")[0] : i === m ? b + "\n" + B[k].split("\n").slice(1).join("\n") : b).join("\n"); ok(off(), "also when it stands under another interface"); }
  const has = id => CL_LABS.some(l => l.id === id), run = (id, cmds) => { clStart(id); for (const [dev, list] of cmds) { clSetDev(dev, true); for (const c of list) clCmd(c); } return clChecks().map(x => x[1]); }, iface = (d, n) => CL.devs[d].ifs[n];
  // modes, abbreviations and errors
  clStart("vlan20"); ok(/Invalid input/.test(clExec("conf t")) && /enable/.test(clExec("conf t")), "conf t before enable says what's missing"); clExec("en"); ok(CL.mode === "priv", "en is enable"); ok(/configure terminal/.test(clExec("vlan 20")), "a configuration command in the wrong mode says so");
  clExec("conf t"); clExec("int gi0/3"); ok(CL.mode === "if" && CL.ctx[0] === "Gi0/3", "int gi0/3"); clExec("sw mo acc"); clExec("sw acc vl 20"); ok(iface(0, "Gi0/3").vlan === 20 && CL.devs[0].vlans[20], "abbreviated switchport commands, and the VLAN appears by itself"); ok(/Gi0\/3/.test(clExec("do sh vl br")), "do show from interface mode");
  clExec("interface gi0/4"); ok(CL.ctx[0] === "Gi0/4", "from one interface straight to the next"); ok(/Invalid input/.test(clExec("foo bar")) && /switchport/.test(clExec("?")), "unknown command, and help for this mode"); clExec("end"); ok(CL.mode === "priv" && /\ninterface GigabitEthernet0\/3\n switchport access vlan 20\n switchport mode access\n!/.test(clExec("sh run")) && /\nGigabitEthernet0\/4 +unassigned +YES unset +up +up/.test(clExec("show ip int br")), "end, then show, in the words of a real switch"); clExec("exit"); ok(CL.mode === "exec", "exit");
  ["en", "conf t", "int range gi0/1 - 2", "shut"].forEach(c => clExec(c)); ok(CL.ctx.join() === "Gi0/1,Gi0/2" && iface(0, "Gi0/1").shut && iface(0, "Gi0/2").shut, "a range changes every port in it"); clExec("no shut"); ok(!iface(0, "Gi0/1").shut, "no shutdown");
  // access lists, trunks, link aggregation
  let r = run("acl", [[0, ["en", "conf t", "ip access-list extended PAYROLL", "permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq 443", "permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq 22", "int gi0/2", "ip access-group PAYROLL out"]]]); ok(r[0] && !r[1], "SSH for the whole subnet is too much");
  r = run("acl", [[0, ["en", "conf t", "ip access-list extended PAYROLL", "10 permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq https", "20 permit tcp host 192.168.10.5 host 192.168.50.10 eq ssh", "int gi0/2", "ip access-group PAYROLL out"]]]); ok(r.every(Boolean), "port names and sequence numbers work");
  r = run("lacp", [[0, ["en", "conf t", "int range gi0/23 - 24", "channel-group 1 mode passive", "int po1", "sw mode trunk"]]]); ok(!r[0], "LACP passive on both sides never comes up");
  r = run("trunk", [[0, ["en", "conf t", "vlan 99", "name NATIVE", "int gi0/24", "sw mode trunk", "sw trunk allowed vlan add 10,20,99", "sw trunk native vlan 99"]]]); ok(!r[2], "adding VLANs to a trunk that carries all of them changes nothing"); clStart("vlan20"); ["en", "conf t", "int gi0/24", "sw mode trunk", "switchport trunk allowed vlan add 30"].forEach(c => clExec(c)); ok(iface(0, "Gi0/24").allowed === "all", "as on real gear");
  // wireless, cloud, DNS, hardening, routing
  r = run("chan", [[0, ["ap AP1", "radio 2.4 channel 1", "radio 5 width 40", "radio 5 channel 36", "exit", "ap AP2", "radio 2.4 channel 6", "radio 5 width 40", "radio 5 channel 40", "exit", "ap AP3", "radio 2.4 channel 11", "radio 5 width 40", "radio 5 channel 149"]]]); ok(r[1] && !r[3], "channels 36 and 40 overlap at 40 MHz"); clExec("ap AP1"); ok(/20 MHz/.test(clExec("radio 2.4 width 40")), "a warning about 40 MHz on 2.4 GHz");
  r = run("vpc", [[0, ["security-group web-sg", "inbound allow tcp 443 0.0.0.0/0", "inbound allow tcp 22 198.51.100.7/32", "exit", "route-table public-rt", "route 0.0.0.0/0 igw", "exit", "route-table private-rt", "route 0.0.0.0/0 igw"]]]); ok(!r[1] && !r[3], "a private subnet must not route to the internet gateway");
  run("wlan", [[0, ["wlan 2", "ssid GUEST", "security wpa3-personal", "passphrase short", "enable"]]]); ok(!CL.devs[0].wlans[2].on, "a wireless network with a short passphrase stays off"); run("harden", [[0, ["en", "conf t", "crypto key generate rsa modulus 2048"]]]); ok(!CL.devs[0].ssh, "SSH keys need a domain name first");
  run("dnsrec", [[0, ["zone corp.local", "record cname mail mail2.corp.local", "record a mail 192.168.10.30"]]]); ok(CL.devs[0].zones["corp.local"].recs.filter(x => x.name === "mail").length === 1, "a CNAME can't share its name");
  clStart("ospf"); ["en", "conf t", "router ospf 1", "network 10.0.0.0 0.0.0.255 area 0"].forEach(c => clExec(c)); ok(clOspfArea(CL.devs[0], iface(0, "Gi0/0")) === 0 && clOspfArea(CL.devs[0], iface(0, "Gi0/1")) == null, "the wildcard mask picks the interfaces"); clStart("routes"); clExec("en"); clExec("conf t"); ok(/Inconsistent/.test(clExec("ip route 172.16.20.5 255.255.255.0 10.0.0.2")), "a route to a host address with a /24 mask is refused");
  // NAT
  const acl = "access-list 1 permit 192.168.10.0 0.0.0.255", nat = "ip nat inside source list 1 interface gi0/1", inOut = ["int gi0/0", "ip nat inside", "int gi0/1", "ip nat outside"];
  r = run("pat", [[0, ["en", "conf t", ...inOut, acl, nat]]]); ok(r[2] && !r[3] && /waiting/.test(clExec("do show ip nat translations")), "without overload, one host gets out and the rest wait"); r = run("pat", [[0, ["en", "conf t", "int gi0/1", "ip nat outside", acl, nat + " overload"]]]); ok(!r[0] && /no translations/.test(clExec("do show ip nat translations")), "no inside interface, no translations");
  r = run("pat", [[0, ["en", "conf t", "access-list 1 permit any", ...inOut, nat + " overload"]]]); ok(!r[2], "permit any is broader than the LAN"); run("pat", labOf("pat").solution); ok(/203\.0\.113\.2:10/.test(clExec("show ip nat translations")) && /overload/.test(clExec("show running-config")), "PAT shows its ports");
  // spanning tree, router on a stick, gateway redundancy
  clStart("stproot"); clExec("en"); clExec("conf t"); ok(/4096/.test(clExec("spanning-tree vlan 10 priority 5000")), "STP priorities come in steps of 4096"); r = run("stproot", [[0, ["en", "conf t", "spanning-tree vlan 10,20 root primary"]]]); ok(r[0] && r[1] && !r[2], "without a secondary root the wrong switch takes over");
  r = run("stproot", [[0, ["en", "conf t", "spanning-tree vlan 10 root primary"]], [1, ["en", "conf t", "spanning-tree vlan 10,20 root secondary"]]]); ok(r[0] && !r[1] && /Root ID +Priority +24586\n +Address +0c1a\.22b4\.9e01\n +Cost +4\n/.test(clExec("do show spanning-tree vlan 10")) && /This bridge is the root/.test(clExec("do show spanning-tree vlan 20")), "a VLAN left out has another root");
  r = run("roas", [[0, ["en", "conf t", "int gi0/0", "no shut", "ip address 192.168.10.1 255.255.255.0", "int gi0/0.20", "encapsulation dot1q 20", "ip address 192.168.20.1 255.255.255.0"]]]); ok(!r[1] && !r[3] && r[2], "a gateway on the physical port isn't tagged"); r = run("roas", [[0, ["en", "conf t", "int gi0/0", "no shut", "int gi0/0.10", "ip address 192.168.10.1 255.255.255.0", "int gi0/0.20", "encapsulation dot1q 10", "ip address 192.168.20.1 255.255.255.0"]]]); ok(!r[1] && !r[2], "a missing or wrong tag fails");
  ok(CL.mode === "if" && /\(config-subif\)#$/.test(clPrompt()) && /\nGigabitEthernet0\/0 .*\nGigabitEthernet0\/0\.10 .*\nGigabitEthernet0\/0\.20 .*\nGigabitEthernet0\/1 /.test(clExec("do show ip int br")), "subinterfaces are listed after their port"); clExec("int gi0/1"); ok(/subinterface/.test(clExec("encapsulation dot1q 30")), "a tag belongs on a subinterface");
  const hsrp = (d, ...x) => [d, ["en", "conf t", "int gi0/0", "standby 1 ip 10.1.1.1", ...x]]; r = run("fhrp", [hsrp(0, "standby 1 priority 110"), hsrp(1)]); ok(r[0] && r[1] && !r[2] && /10\.1\.1\.1/.test(clExec("do show standby brief")), "without preempt the old router doesn't take over again"); r = run("fhrp", [hsrp(0, "standby 1 preempt"), hsrp(1, "standby 1 priority 120")]); ok(!r[1], "the wrong router is active"); clStart("fhrp"); ["en", "conf t", "int gi0/0"].forEach(c => clExec(c)); ok(/must not/.test(clExec("standby 1 ip 10.1.1.2")), "the virtual address can't be the router's own");
  // stars: the best result stays, and a lab can be finished with a hint
  run("vlan20", labOf("vlan20").solution); const best = S.clab.vlan20.stars; clStart("vlan20"); clHint(); clHint(); clSolution(); clPlay(true); ok(CL.done && S.clab.vlan20.stars === best && best === 3, "a worse run doesn't take stars away"); ok(["acl", "vpc", "wlan"].every(has), "all of these labs exist");
  // a Config Lab inside an exam: half the work is half the points, and it keeps its console while you move around
  startRound("mock"); const L = labOf("trunk"), q = mkClPbq(L), j = R.qs.findIndex(x => x.pbq); R.qs[j] = q; navGo(j); ["en", "conf t", "vlan 99", "name NATIVE", "int gi0/24", "sw mode trunk"].forEach(c => mockClRun(c)); navGo(j + 1); navGo(j); ok(q.st.log[0].join(" ").includes("sw mode trunk") && egPage().includes("sw mode trunk"), "the console is still there when you come back");
  endRound(); ok(Math.abs(q.credit - .5) < 1e-9 && q.rowRes.length === 4, "half the requirements, half the points: " + q.credit); ok(egPage().includes("switchport trunk native vlan 99"), "the results show the solution"); R = null;
}
const labOf = id => CL_LABS.find(l => l.id === id);

/* ---------- 9. quick drills, their flashcards, the pace of the timed games and the volume of the effects ---------- */
function egDrills(ok) {
  const fc = JSON.stringify(S.fc), kinds = cgFams().map(f => f[0]), pre = { acr: /^ac/, tools: /^t[ln]/, ports: /^p[pn]/, osi: /^os/, subnet: /^s/, class: /^ic/ };
  ok(kinds.includes("acr") && kinds.every(k => pre[k]), "kinds of drills: " + kinds); ok(kinds.includes("osi") === !!EXAM.osi && kinds.includes("subnet") === !!EXAM.subnet, "drills fit the exam");
  // a Custom Game of drills has only the kinds you chose, and no repeats
  for (const k of kinds) { CG = { doms: [ALL_DOMS()[0]], type: "drills", fam: [k], n: 10, qt: 10, lim: 0, end: false }; customSetup(); ok(app.innerHTML.includes("Kinds of drills") && !app.innerHTML.includes(">Topics<") && />10 questions</.test(app.innerHTML), "setup for " + k); startRound("custom", CG);
    ok(R.qs.length === 10 && R.qlimit === 10 && R.qs.every(q => pre[k].test(q.key) && q.gen), k + " drills only: " + R.qs.map(q => q.key)); ok(new Set(R.qs.map(q => q.card || q.key)).size === 10, k + " drills don't ask for a term twice, not even the other way round"); quitRound(); }
  // nor do the rounds that draw as they go
  for (const [k, n] of [["sprint", 25], ["attack", 40], ["practice", 40]]) { startRound(k, k === "practice" ? { dom: "all", obj: "", type: "drills", n: 0 } : undefined); if (k !== "sprint") for (let i = 1; i < n; i++) { const q = R.next ? R.next() : genQ(R.f, R.used); useQ(R.used, q); R.qs.push(q); } const c = R.qs.map(q => q.card).filter(Boolean); ok(c.length - new Set(c).size <= 2, k + " repeats terms: " + (c.length - new Set(c).size)); quitRound(); }
  CG = { doms: ALL_DOMS(), type: "drills", n: 60, qt: 0, lim: 0, end: false }; startRound("custom", CG); ok(kinds.every(k => R.qs.some(q => pre[k].test(q.key))), "without a choice every kind comes up"); quitRound();
  customSetup(); cgFam(kinds[0]); ok(CG.fam.length === kinds.length - 1 && !CG.fam.includes(kinds[0]), "tap a kind to leave it out"); cgFam(kinds[0]); ok(!CG.fam.length, "and again to bring it back"); for (const k of kinds) cgFam(k); ok(!CG.fam.length, "none left means all of them");
  PRESETS.forEach((p, i) => { cgPreset(i); ok(!/undefined|NaN/.test(app.innerHTML) && app.innerHTML.includes("Start</button>"), "preset " + p[0]); const Q = customQs(CG); ok(Q.length > 0 || CG.type === "mistakes", "preset " + p[0] + " has questions"); });
  // a term you miss is due in its deck. A card you knew well keeps a step
  S.fc = {}; for (let i = 0; i < 300; i++) { const q = genDrill(); if (!q.card) { ok(/^(s|ic)/.test(q.key), "a drill without a flashcard: " + q.key); continue; } ok(hasCard(q.card), "the flashcard of " + q.key); }
  CG = { doms: ALL_DOMS(), type: "drills", fam: ["acr", "tools"], n: 10, qt: 0, lim: 0, end: false }; startRound("custom", CG); const Q = R.qs, pile = S.miss.length; S.fc[Q[0].card] = { b: 4, due: Date.now() + 1e9, iv: 14 }; Q.forEach((q, i) => { egAnswer(q, i > 2); if (i < 9) nextQ(); }); endRound();
  ok(Q.slice(0, 3).every(q => cardDue({ k: q.card })) && S.fc[Q[0].card].b === 1 && S.fc[Q[1].card].b === 0 && S.miss.length === pile, "missed drills are due in Flashcards, not in Review"); ok(Q.slice(3).every(q => !S.fc[q.card] || Q.slice(0, 3).some(x => x.card === q.card)), "right ones change nothing"); ok(/The 3 terms you missed are now due in Flashcards/.test(app.innerHTML), "and the results say so");
  for (let i = 0; i < 150; i++) { const q = factQ(); ok(q.src || hasCard(q.card), "a statement has a flashcard or a question behind it: " + q.key); }
  S.fc = {}; startRound("link"); { const x = LK.L[0], y = LK.Rt.findIndex(z => z.k !== x.k); linkTap("a", 0); linkTap("b", y); ok(S.fc[x.k] && cardDue(x), "a wrong pair in Link-Up, too"); linkEnd(); } quitRound();
  // the OSI deck
  if (EXAM.osi) { const D = decks().osi.cards; ok(D.length === EXAM.osi.items.length, "a card for every item"); S.fcm = "pick"; startFC("osi", true); for (let i = 0; i < 5; i++) { ok(/Layer \d/.test(FC.cards[FC.i].b) && !/undefined/.test(app.innerHTML), "layer card"); const o = fcOpts(FC.cards[FC.i]); ok(o.length === 4 && new Set(o).size === 4 && o.every(x => /^Layer [1-7], [A-Z]/.test(x)), "four layers to choose from: " + o); pickFC(o.indexOf(FC.right)); ok(FC.ok, "the right layer"); rateFC(2); }
    S.fcm = "type"; startFC("osi", true); const c = FC.cards[0], L = EXAM.osi.items.find(x => "o" + x[0] === c.k)[1]; for (const say of [String(L), "layer " + L, EXAM.osi.layers[L].toLowerCase()]) ok(c.a.some(a => fcNorm(a) === fcNorm(say)), "typed: " + say); S.fcm = "flip"; fcLeave(); }
  // the pace of the timed games
  const ms = r => { S.rush = r; startRound("sprint"); const q = R.qs[0], m = q.ms, words = Math.min(12, Math.floor(plain(q.prompt).split(/\s+/).length / 5)) * 1000; egAnswer(q, true); const p = Math.round(R.points - words / 100 * (R.rush ? R.rush[1] : 1)); quitRound(); return [m - words, p]; }, calm = ms("calm"), normal = ms("normal"), hard = ms("hard");
  ok(calm[0] === 16000 && normal[0] === 10000 && hard[0] === 6500, "time per question: " + [calm[0], normal[0], hard[0]]); ok(calm[1] <= normal[1] && normal[1] <= hard[1] + 60 && hard[1] >= 140, "points follow it: " + [calm[1], normal[1], hard[1]]);
  S.rush = "hard"; startRound("attack"); ok(R.rush[0] === 1, "games on one clock keep it"); quitRound(); S.rush = "nonsense"; rapidHub(); ok(/20 exam questions, only 15 seconds/.test(app.innerHTML), "an unknown pace is the normal one"); S.rush = "hard"; rapidHub(); ok(/20 exam questions, only 10 seconds/.test(app.innerHTML), "the hub shows the time you chose"); S.rush = "normal";
  // effects
  fxVolume(0); ok(S.snd === false && S.audio.fxv > 0, "effects off"); fxVolume(.4); ok(S.snd && S.audio.fxv === .4, "effects on"); S.audio.fxv = .6; closeModal();
  S.fc = JSON.parse(fc); return kinds.length;
}

/* ---------- 10. a Tutor lesson that you stop in ---------- */
function egTutor(ok) {
  const o = OBJS[2][0], keep = JSON.stringify([S.tut, S.tutAt, S.miss, S.fc]), read = () => TU.steps.slice(0, TU.i).filter(s => s.t === "card").length;
  const on = () => { const s = TU.steps[TU.i]; if (s.t === "q" && !s.q.answered) s.q.cs.forEach(i => tutorPick(i)); if (s.t === "recall") tuRecall(true); else tuNext(); };
  S.tut = {}; S.tutAt = {}; tutorHome(); tutorStart(o); ok(TU.i === 0 && !egPage().includes("You stopped here"), "a new lesson starts at the beginning"); tuNext(); ok(!S.tutAt[o], "one card is nothing to remember");
  while (read() < 5) on(); const all = TU.steps.filter(s => s.t === "card").length, right = TU.ok, says = `You stopped after 5 of ${all} ideas today`;
  tutorLeave(); ok(SCREEN[0] === "tutorHome" && egPage().includes(says) && egPage().includes(`>Continue ${o}</button>`), "the Tutor page offers to go on"); studyObj(o); ok(egPage().includes(says), "so does the lesson"); objSheet(o); ok(egSheet().includes(says), "and the page with everything for the objective"); closeModal();
  tutorHome(); tutorStart(o); const C = TU.steps.filter(s => s.t === "card"); ok(TU.steps[TU.i] === C[4] && egPage().includes(C[4].c.h) && TU.ok === right && egPage().includes("You stopped here today"), "the fifth idea comes back as a reminder"); tuNext(); ok(!egPage().includes("You stopped here"), "said once"); while (TU.steps[TU.i].t !== "card") on(); ok(TU.steps[TU.i] === C[5], "and the sixth is next"); tuNext();
  tutorStart(o, true); ok(TU.i === 0 && TU.ok === 0 && S.tutAt[o].k === 6, "or from the beginning"); tutorLeave(); ok(SCREEN[0] === "tutorHome", "which leads back to the same page");
  S.tutAt[o].t -= 22 * DAY; tutorHome(); ok(!egPage().includes("You stopped after"), "three weeks later"); tutorStart(o); ok(TU.i === 0, "it starts over"); tutorLeave();
  Object.assign(S.tutAt[o], { t: Date.now(), k: 99 }); tutorStart(o); ok(read() === all - 1 && TU.steps[TU.i].t === "card", "a lesson that has fewer cards now goes on with its last one"); while (TU.steps[TU.i]) on(); ok(!S.tutAt[o] && S.tut[o].p >= 0 && egPage().includes("Lesson done"), "a finished lesson isn't half done any more"); tutorLeave();
  S.tutAt = { [o]: { k: 3, of: 12, ok: 1, n: 1, rec: 0, recN: 0, left: ["a"], t: 5 }, a: { k: -1 }, b: 7, c: { k: 3, of: 12, ok: 1, n: 1, rec: 0, recN: 0, left: 5, t: 5 } }; ok(egSame(Object.keys(checkedProgress(copyOf(S)).tutAt), [o]), "a damaged entry is dropped, the save stays");
  [S.tut, S.tutAt, S.miss, S.fc] = JSON.parse(keep);
}

function engineChecks(ok) {
  const keep = JSON.stringify([S.xp, S.nlab, S.clab]), items = egContent(ok); egLevel(ok); egTools(ok); const kinds = egExam(ok); egReview(ok); egEstimate(ok); egMusic(ok); const drills = egDrills(ok); egTutor(ok); if (EXAM.subnet) egSprint(ok); if (CL_LABS.length > 20) egConfig(ok);
  const k = JSON.parse(keep); S.nlab = k[1]; S.clab = k[2]; home();
  return items + " official items, exam-level games, exam tools, 14 paused exams (" + [...kinds].sort().join(", ") + "), Review, estimate, music, " + drills + " kinds of drills" + (EXAM.subnet ? ", 3,000 sprint answers" : "") + (CL_LABS.length > 20 ? ", wrong Config Lab setups" : "");
}
