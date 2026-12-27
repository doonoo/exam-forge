// Checks for what every exam page shares: the ticket lab (Network Lab, Repair Bench, Help Desk, Incident Desk),
// the Hands-On Labs page and the Subnet Walkthrough.
//
// This file does nothing by itself. tests/netplus.test.js and tests/forge.test.js add it to the page's own script,
// so it sees the game's functions, and then call sharedChecks(ok). It returns one line for the log.
// The classic Network+ game and the exam pages differ in a few names, hence the typeof tests.

// "The fix for A also cures B" is allowed only where the repair ends in the same configuration or the same step
// (a port that is reset is also switched on, a corrected route is also a present route). ticket:A>B
const TK_SAME_CURE = ["array:bay>lever", "share:group>token", "share:deny>token", "badge:clone>lost", "vlan:sticky>shut", "noroute:wronghop>nodefault", "noroute:nodefault>wronghop",
  "acl443:typo>missing", "acl443:source>missing", "acl443:missing>typo", "acl443:missing>source", "relay:badhelper>nohelper", "relay:nohelper>badhelper", "poe:budget>never", "poe:class>never"];

function tkBad(html) { const s = String(html), i = s.search(/undefined|NaN|\[object/); return i < 0 ? "" : s.slice(Math.max(0, i - 60), i + 50); }
function tkClean(ok, html, what) { ok(!tkBad(html), what + " prints: " + tkBad(html)); }
const tkHit = (re, out) => typeof re === "function" ? !!re(out) : re.test(out);
// the output of the check that proves a cause ("tell"), taken from a copy so that looking never changes the world
const tkTell = (K, W, T) => T[1] === "@cable" ? nlCabTest(nlCopyOf(W), T[0] + ":eth0") : K.exec(nlCopyOf(W), T[0], { mode: "priv" }, T[1]);
const tkAll = f => { for (const t of NL_SCEN) for (const c of t.pool) f(t, c); };

/* ---------- 1. the tickets themselves: complete, and every option can be the right one ---------- */
function tkContent(ok) {
  const objs = new Set((typeof EXAM !== "undefined" ? EXAM.objs : OBJS).map(o => o[0]));
  ok(NL_SCEN.length >= 14, "at least 14 tickets"); ok(new Set(NL_SCEN.map(t => t.id)).size === NL_SCEN.length, "ticket ids are unique");
  ok([1, 2, 3].every(l => NL_SCEN.some(t => t.lvl === l)), "tickets on all three levels");
  for (const t of NL_SCEN) { const at = "ticket " + t.id;
    ok(nwKit(t), at + " has a simulated world"); ok(objs.has(t.obj), at + " objective " + t.obj);
    ok([1, 2, 3].includes(t.lvl) && t.title && t.tag && t.ticket.length > 60 && t.tip.length > 60, at + " title, tag, story and exam tip");
    // with n causes, a rule like "pick the longest option" is right 1 time in n: 3 or more keeps that under 40%
    ok(t.pool.length >= 3 && new Set(t.pool.map(c => c.id)).size === t.pool.length && new Set(t.pool.map(c => c.cause)).size === t.pool.length, at + " has 3 or more different causes");
    for (const c of t.pool) { ok(c.cause.length >= 12 && ["chg", "fix", "why", "stop"].every(k => c[k] && c[k].length >= 30), at + "/" + c.id + " answers, explanation, fix and prevention");
      ok(c.tell.length === 5 && c.tell[3] && c.sol.length, at + "/" + c.id + " evidence and solution"); } } }

/* ---------- 2. the simulated worlds: evidence, repair, side effects ---------- */
function tkWorlds(ok) { NL = { res: null };
  for (const t of NL_SCEN) { const K = nwKit(t), made = {}; for (const c of t.pool) made[c.id] = K.make(t, c.id);
    const H = made[t.pool[0].id].H, hr = K.review(H, H, t);
    K.goals(H, t).forEach(g => { ok(g.ok, t.id + ": the healthy world works: " + g.say); ok(K.trace(H, g.g).every(l => l.ok && !l.steps.some(s => s.bad)), t.id + ": the healthy trace has no failing step"); });
    ok(hr.rest.every(x => x.ok) && !hr.flags.length, t.id + ": the healthy world passes its own review");
    for (const c of t.pool) { const at = t.id + "/" + c.id, W = made[c.id].W, G = K.goals(W, t);
      ok(G.some(g => !g.ok), at + ": the user notices something");
      G.filter(g => !g.ok).forEach(g => { const X = K.trace(W, g.g); ok(X.length && X.some(l => !l.ok && l.steps.some(s => s.bad)), at + ": the trace shows where it stops");
        X.forEach(l => l.steps.forEach(s => tkClean(ok, K.nick(W, s.at) + " " + s.txt, at + " trace"))); });
      // the proof: visible with this cause, invisible in the healthy world and with every other cause
      const own = tkTell(K, W, c.tell); ok(tkHit(c.tell[2], own), at + ": the evidence is there\n" + own); ok(K.tellLine(W, c.tell) || !own.trim() || /no .* line/.test(c.tell[3]), at + ": the debrief can quote the line");
      ok(!tkHit(c.tell[2], tkTell(K, H, c.tell)), at + ": the evidence is absent when nothing is wrong");
      for (const o of t.pool) if (o !== c) ok(!tkHit(c.tell[2], tkTell(K, made[o.id].W, c.tell)), at + ": the evidence also fits " + o.id);
      const R = nlCopyOf(W); K.wait(R); ok(!K.goals(R, t).every(g => g.ok), at + ": waiting doesn't cure it");
      // the documented fix: no errors, solves it, breaks nothing, leaves nothing unsaved
      const X = nlCopyOf(W), out = c.sol.map(s => String(K.step(X, s))); ok(!out.some(o => /^%|\n%|Invalid|undefined/.test(o)), at + ": the fix runs without errors: " + out.join(" / ")); K.wait(X);
      K.goals(X, t).forEach(g => ok(g.ok, at + ": fixed: " + g.say)); const r = K.review(X, H, t); r.rest.forEach(x => ok(x.ok, at + ": still fine after the fix: " + x.label + ": " + x.say)); ok(!r.flags.length, at + ": nothing left behind: " + r.flags.join(" "));
      // somebody else's fix must not close this ticket
      for (const o of t.pool) { if (o === c || TK_SAME_CURE.includes(t.id + ":" + o.id + ">" + c.id) || JSON.stringify(o.sol) === JSON.stringify(c.sol)) continue;
        const Y = nlCopyOf(W); try { o.sol.forEach(s => K.step(Y, s)); } catch (e) { continue; } K.wait(Y); if (!K.goals(Y, t).every(g => g.ok)) continue; const v = K.review(Y, H, t);
        ok(v.flags.length || !v.rest.every(x => x.ok), at + ": cured by the fix for " + o.id); } } } }

/* ---------- 3. every device: each panel draws, each button answers, and looking changes nothing ---------- */
function tkDevices(ok) { NL = { res: null };
  tkAll((t, c) => { const K = nwKit(t), W = K.make(t, c.id).W; if (K.docs) tkClean(ok, K.docs(W, t), t.id + " notes");
    for (const id of Object.keys(K.geo(W).P)) { const f = K.face(W, id), C = K.con(W, id), before = K.sig(W), at = t.id + "/" + c.id + " " + id;
      ok(f.a && f.d, at + " has a name and a description"); if (!K.tabs(W, id).some(x => x[0] === "con")) continue; tkClean(ok, C.view || "", at + " picture");
      for (const x of C.chips) { const cmd = [].concat(x)[0], o = K.exec(nlCopyOf(W), id, { mode: "priv" }, cmd); ok(typeof o === "string" && o.trim(), at + ": " + cmd + " prints something"); tkClean(ok, o, at + ": " + cmd); }
      ok(K.sig(W) === before, at + ": looking doesn't change anything"); } }); }

/* ---------- 4. the screens: every ticket with every cause, once with all the help and once clean ---------- */
function tkPlay(ok) { let n = 0; const look = T => { if (T[1] === "@cable") { nwSel(NL.W.devs[T[0]] && !NL.W.devs[T[0]].hidden ? T[0] : "SW2"); nlCabRun(T[0] + ":eth0"); } else { nwSel(T[0]); nwRun(T[1]); } };
  tkAll((t, c) => { const i = NL_SCEN.indexOf(t), at = t.id + "/" + c.id, T = c.tell; S.nlab = {}; nlStart(i, c.id);
    ok(NL.stage === "work" && nwOpen().fid === c.id, at + " opens and is kept"); tkClean(ok, app.innerHTML, at + " screen"); ok(app.innerHTML.includes("nwmap") && app.innerHTML.includes("nwAsk("), at + " has a map and questions to ask");
    for (const k of ["chg", "see", "oth"]) { nwAsk(k); ok(NL.chat[k].length && NL.chat[k].every(x => x[1] && !tkBad(x[1])), at + " answers " + k); }
    const G = NL.K.geo(NL.W); for (const id in G.P) { nwSel(id); for (const [k] of NL.K.tabs(NL.W, id)) { nwTab(k); const h = nwPanHtml(); tkClean(ok, h, at + " " + id + " " + k);
      if (k === "set") { for (const s of [...h.matchAll(/nwSec\('([^']+)'\)/g)].map(m => m[1])) { NL.sec = null; nwSec(s); tkClean(ok, nwPanHtml(), at + " " + id + " settings " + s); } NL.sec = null; } } }
    ok(!NL.changed, at + ": looking around isn't a change"); look(T); ok(NL.found === 1 && !NL.changed, at + ": the proof is noticed and isn't a change");
    nwVerify(); ok(NL.stage === "work" && NL.msg && NL.tries === 1, at + ": can't be closed before the fix");
    for (let k = 1; k <= 4; k++) { nwHint(); ok(NL.hint === k, at + " hint " + k); tkClean(ok, nwHintHtml(), at + " hint " + k); }
    nlResume(); ok(NL.fid === c.id && NL.hint === 4 && NL.tries === 1, at + " resumes where it was");
    nwAuto(); nwVerify(); ok(NL.stage === "cause", at + ": the shown fix solves it (" + NL.stage + ")");
    t.pool.filter(o => o !== c).forEach(o => { nwCause(o.id); ok(NL.stage === "cause", at + ": " + o.id + " isn't accepted"); tkClean(ok, nwCauseHtml(), at + " unlike " + o.id); });
    nwCause(c.id); ok(NL.stage === "done" && !nwOpen(), at + " closes"); tkClean(ok, app.innerHTML, at + " debrief");
    ok(t.pool.every(o => app.innerHTML.includes(o.cause)) && app.innerHTML.includes(c.why) && app.innerHTML.includes(c.stop), at + ": the debrief explains this cause and compares all of them");
    ok(NL.end.stars === 1 && S.nlab[t.id].stars === 1 && S.nlab[t.id].f[c.id] === 1, at + ": every hint and wrong pick leaves 1 star"); n++;
    // clean work: see the proof, carry out the fix by hand, prove it, name the cause
    const xp = S.xp; nlStart(i, c.id); look(T); for (const s of c.sol) nwAct("x", W => NL.K.step(W, s)); nwVerify(); nwCause(c.id);
    ok(NL.stage === "done" && NL.end.stars === 3 && NL.end.again && S.nlab[t.id].stars === 3 && S.nlab[t.id].f[c.id] === 3 && S.xp > xp, at + ": clean work earns 3 stars"); });
  ok(S.ach.netlab, "a 3-star ticket earns its achievement"); return n; }

/* ---------- 5. how the lab behaves around a ticket ---------- */
function tkFlow(ok) { const t = NL_SCEN[0], c = t.pool[0], keep = S.nlab; S.nlab = {};
  // undo and start over (asks twice) bring back the untouched world
  nlStart(0, c.id); const w0 = NL.K.sig(NL.W); for (const s of c.sol) nwChange("x", W => NL.K.step(W, s)); ok(NL.changed && NL.K.sig(NL.W) !== w0, "a fix changes the world");
  while (NL.undo.length) nwUndo(); ok(NL.K.sig(NL.W) === w0 && !NL.changed, "undo goes all the way back");
  for (const s of c.sol) nwChange("x", W => NL.K.step(W, s)); nwOver(); ok(NL.sure && NL.changed, "start over asks first"); nwOver(); ok(NL.K.sig(NL.W) === w0 && !NL.changed && NL.fid === c.id, "start over keeps the cause and resets the world");
  // the steps of the troubleshooting method follow the work
  nlStart(0, c.id); ok(nwStripHtml().includes("Step 1 of 7"), "step 1 before the first question"); nwAsk("chg"); ok(nwStripHtml().includes("Step 2 and 3 of 7"), "asking leads to a theory");
  nwAuto(); ok(nwStripHtml().includes("Step 4 and 5 of 7"), "a change is step 4 and 5"); nwVerify(); ok(nwStripHtml().includes("Step 7 of 7"), "naming the cause is step 7"); nwCause(c.id);
  // typed text is never treated as HTML, and an unknown command doesn't break the console
  nlStart(0, c.id); const typed = Object.keys(NL.K.geo(NL.W).P).find(id => NL.K.con(NL.W, id).typed); if (typed) { nwSel(typed); nwRun("<img src=x onerror=1>"); ok(!nwConHtml().includes("<img src=x") && nwConHtml().includes("&lt;img"), "typed text is escaped"); }
  // you get causes you haven't fixed yet, and never the same one twice in a row
  { const T = NL_SCEN.find(x => x.pool.length > 3) || t, seen = new Set(); let last = null; S.nlab = {}; for (let k = 0; k < T.pool.length; k++) { const id = nwNext(T); ok(!seen.has(id) && id !== last, "a new cause each time"); seen.add(id); last = id; S.nlab[T.id] = { stars: 3, probes: 1, f: Object.fromEntries([...seen].map(x => [x, 3])) }; }
    ok(seen.size === T.pool.length, "every cause comes up"); for (let k = 0; k < 30; k++) { const id = nwNext(T); ok(id !== last, "no cause twice in a row"); last = id; } }
  // beginners get level 1 tickets from the dice
  S.nlab = {}; for (let k = 0; k < 20; k++) { nlRandom(); ok(NL.t.lvl === 1, "the dice start with easy tickets"); }
  // the ticket list, and an open ticket to resume
  nlHome(); ok(NL_SCEN.every((x, k) => app.innerHTML.includes(`nlStart(${k})`) && app.innerHTML.includes(x.title)) && app.innerHTML.includes("nlResume()"), "the ticket list shows every ticket and the open one"); tkClean(ok, app.innerHTML, "ticket list");
  // damaged or outdated storage never breaks the page
  for (const junk of ["{", "null", "{}", '{"v":1,"tid":"nope"}', JSON.stringify({ v: NW_V, tid: t.id, fid: "nope", W: {} }), JSON.stringify({ v: -1, tid: t.id, fid: c.id, W: {} })]) { localStorage.setItem(NW_KEY, junk); ok(nwOpen() === null, "ignores a damaged ticket: " + junk); nlHome(); nlResume(); }
  // a reset also throws the open ticket away
  nlStart(0, c.id); ok(nwOpen(), "open"); nwForget(); ok(!nwOpen() && NL === null, "reset forgets the open ticket");
  // closing a ticket counts for the daily quests
  { S.nlab = {}; const Q = questsToday(), real = qev, got = []; qev = (e, n, m) => { got.push(e); real(e, n, m); }; nlStart(0, c.id); nwAuto(); nwVerify(); nwCause(c.id); qev = real; ok(Q && got.includes("case") && got.includes("lab"), "a closed ticket counts for the quests"); }
  S.nlab = keep; }

/* ---------- 6. a ticket as a mock exam question ---------- */
function tkMock(ok) { const X = typeof mockExit === "function" ? { pause: mockExit, load: mockLoad, resume: mockResume, save: mockSave } : { pause: quitRound, load: loadMock, resume: resumeMock, save: saveMock };
  const total = typeof EXAM !== "undefined" ? EXAM.questions : 90, ex = (S.exams || []).length, solve = (q, c) => { for (const s of c.sol) nwChange("fix", W => NL.K.step(W, s)); };
  for (let k = 0; k < 9; k++) { startRound("mock"); const i = R.qs.findIndex(q => q.tk); ok(i >= 0 && R.qs.filter(q => q.tk).length === 1 && R.qs.filter(q => q.pbq).length === 3 && R.qs.length === total, "a mock exam has exactly one ticket among its 3 tasks");
    const q = R.qs[i], c = q.T.pool.find(f => f.id === q.fid); navGo(i); ok(q.T.lvl < 3 && !qDone(q), "an untouched ticket is unanswered");
    ok(app.innerHTML.includes("Troubleshooting task") && app.innerHTML.includes("nwmap") && !/nwVerify|nwHint\(/.test(app.innerHTML), "it shows the ticket without hints or a check"); tkClean(ok, app.innerHTML, "mock ticket");
    const chip = Object.keys(NL.K.geo(NL.W).P).map(id => [id, NL.K.con(NL.W, id).chips]).find(x => x[1] && x[1].length); nwSel(chip[0]); nwRun([].concat(chip[1][0])[0]); ok(qDone(q), "a check counts as working on it");
    const world = JSON.stringify(q.nl.W); X.pause(); ok(X.load(), "paused"); X.resume(); const p = R.qs[i]; ok(p.tk && p.fid === q.fid && JSON.stringify(p.nl.W) === world, "pause and resume keep the ticket"); if (NL !== p.nl) navGo(i);
    const wrong = q.T.pool.find(f => f.id !== q.fid).id; if (k % 3 !== 1) solve(p, c); nwMockRc(k % 3 === 2 ? wrong : q.fid); X.save(); X.resume(); const z = R.qs[i]; ok(z.rc === (k % 3 === 2 ? wrong : q.fid), "the chosen root cause is kept");
    endRound(); const want = [1, 1 / 3, 2 / 3][k % 3]; ok(Math.abs(z.credit - want) < .001, q.T.id + "/" + q.fid + " credit " + z.credit + " instead of " + want); ok(want === 1 || app.innerHTML.includes("What was wrong"), "the results show the solution"); tkClean(ok, app.innerHTML, "mock results");
    const now = JSON.stringify(z.nl.W); NL = z.nl; nwRun("help"); nwMockRc(wrong); ok(JSON.stringify(z.nl.W) === now && z.rc !== (k % 3 === 2 ? "" : wrong), "a graded ticket can't be changed"); }
  startRound("mock"); const j = R.qs.findIndex(q => q.tk), key = R.qs[j].key; endRound(); ok(!S.miss.some(m => m.key === key), "a ticket never lands in Review"); ok(R.qs[j].credit === 0 && R.qs[j].rowRes.every(r => r.mine === "Not attempted"), "an untouched ticket scores nothing"); if (S.exams) S.exams.length = ex; NL = null; }

/* ---------- 7. the Hands-On Labs page ---------- */
function tkHub(ok) { const keep = S.nlab; S.nlab = {}; nwForget(); (typeof labList === "function" ? labList : labsHub)(); const H = () => app.innerHTML + document.getElementById("lhbody").innerHTML;
  ok(H().includes("Hands-On Labs") && H().includes("nlRandom()") && H().includes("nlHome()") && H().includes(NW_LAB.name), "the labs page opens with the ticket lab"); tkClean(ok, H(), "labs page"); ok(!H().includes("nlResume()"), "nothing to resume");
  ok(LH.items.length >= 10 && LH.items.every(x => LH_KINDS.some(k => k[0] === x.k) && x.t && x.go && x.sub), "every lab has a section, a title and a target"); ok(new Set(LH.items.map(x => x.go)).size === LH.items.length, "no lab is listed twice");
  LH.items.forEach(x => { ok(app.innerHTML.includes(x.go), "listed: " + x.t); ok(typeof eval(x.go.split("(")[0]) === "function", x.go + " exists"); });
  // every row opens its lab
  for (const x of LH.items.slice()) { app.innerHTML = ""; eval(x.go); ok(app.innerHTML.length > 200, x.go + " opens " + x.t); tkClean(ok, app.innerHTML, x.t); if (typeof stopTimer === "function") stopTimer(); } (typeof labList === "function" ? labList : labsHub)();
  // the domain filter shows exactly that domain's labs, and "All" brings everything back
  for (const [d] of LH.doms) { const L = LH.items.filter(x => lhDom(x) === d); if (!L.length) continue; lhPick(d); const b = document.getElementById("lhbody").innerHTML; LH.items.forEach(x => ok(b.includes(x.go) === (lhDom(x) === d), "domain " + d + " filter: " + x.t)); } lhPick(""); ok(LH.items.every(x => document.getElementById("lhbody").innerHTML.includes(x.go)), "all labs again");
  nlStart(0); (typeof labList === "function" ? labList : labsHub)(); ok(app.innerHTML.includes("nlResume()"), "an open ticket can be resumed from the labs page"); nwForget(); S.nlab = keep; home(); return LH.items.length; }

/* ---------- 8. exact console output, written by hand from how real gear answers (Network Lab) ---------- */
const TK_NET = [ // ticket, cause ("" = the healthy network), device, command, what the output must contain (or not, with a leading "!")
  ["vlan", "", "PC1", "ipconfig /all", "IPv4 Address. . . . . . . . . . . : 192.168.10.132(Preferred)", "DHCP Server . . . . . . . . . . . : 192.168.10.5"],
  ["vlan", "", "PC1", "ping 8.8.8.8", "Reply from 8.8.8.8: bytes=32", "Sent = 4, Received = 4, Lost = 0 (0% loss)"], ["vlan", "", "PC1", "ping -n 2 8.8.8.8", "Sent = 2, Received = 2"],
  ["vlan", "", "PC1", "ping -f -l 1472 192.168.10.1", "bytes=1472", "Lost = 0"], ["vlan", "", "PC1", "ping -f -l 1473 192.168.10.1", "Packet needs to be fragmented but DF set.", "Lost = 4"],
  ["vlan", "", "PC1", "ping nosuchhost", "could not find host nosuchhost"], ["vlan", "", "PC1", "ping 192.168.10.99", "Reply from 192.168.10.132: Destination host unreachable."],
  ["vlan", "", "PC1", "nslookup www.example.com", "Address:  192.168.10.5", "Non-authoritative answer", "198.51.100.80"], ["vlan", "", "PC1", "nslookup fileserver", "192.168.10.20", "!Non-authoritative"], ["vlan", "", "PC1", "nslookup bad.name", "Non-existent domain"],
  ["vlan", "", "PC1", "tracert 8.8.8.8", "  1    <1 ms    <1 ms    <1 ms  192.168.10.1", "Trace complete."], ["vlan", "", "PC1", "curl https://www.example.com", "<h1>Example Domain</h1>"], ["vlan", "", "PC1", "curl -I https://www.example.com", "HTTP/1.1 200 OK"], ["vlan", "", "PC1", "curl http://www.example.com", "301 Moved Permanently"], ["vlan", "", "PC1", "ipconfig /flushdns", "Successfully flushed"],
  ["vlan", "parked", "PC1", "ipconfig /all", "Autoconfiguration IPv4 Address. . : 169.254.", "255.255.0.0", "!DHCP Server"], ["vlan", "parked", "PC1", "ping 8.8.8.8", "General failure"], ["vlan", "parked", "SW1", "show interfaces status", "Gi0/5     Desk 3-07          connected    999"], ["vlan", "parked", "SW1", "show vlan brief", "999  PARKING                          active    Gi0/5"],
  ["dnsbad", "manual", "PC1", "nslookup www.example.com", "Request to UnKnown timed-out"], ["dnsbad", "manual", "PC1", "nslookup www.example.com 192.168.10.5", "198.51.100.80"], ["dnsbad", "manual", "PC1", "ping 8.8.8.8", "Received = 4, Lost = 0"], ["dnsbad", "manual", "PC1", "ping www.example.com", "could not find host"],
  ["gwbad", "typo", "PC1", "ipconfig", "Default Gateway . . . . . . . . . : 192.168.10.254"], ["gwbad", "typo", "PC1", "ping 8.8.8.8", "Reply from 192.168.10.25: Destination host unreachable."], ["gwbad", "typo", "PC1", "ping 192.168.10.5", "TTL=64", "Lost = 0"], ["gwbad", "typo", "PC1", "nslookup www.example.com", "198.51.100.80"],
  ["noroute", "nodefault", "R1", "show ip route", "Gateway of last resort is not set", "!0.0.0.0/0"], ["noroute", "", "R1", "show ip route", "Gateway of last resort is 203.0.113.1 to network 0.0.0.0", "S*"], ["noroute", "nodefault", "PC1", "ping 8.8.8.8", "Reply from 192.168.10.1: Destination host unreachable."], ["noroute", "nodefault", "PC1", "nslookup www.example.com", "Server failed"],
  ["acl443", "denied", "PC1", "curl https://www.example.com", "Failed to connect to www.example.com port 443"], ["acl443", "denied", "PC1", "curl http://www.example.com", "301"], ["acl443", "denied", "PC1", "ping www.example.com", "Lost = 0"], ["acl443", "denied", "R1", "show access-lists", "deny tcp any any eq 443"],
  ["duplex", "nic", "SW1", "show interfaces gi0/5", "Half-duplex, 100Mb/s", "late collision", "0 CRC"], ["duplex", "", "SW1", "show interfaces gi0/5", "Full-duplex, 1000Mb/s", "0 collisions", "0 late collision"], ["duplex", "crc", "SW1", "show interfaces gi0/5", "Full-duplex", "!, 0 CRC"], ["duplex", "nic", "PC1", "ping 192.168.10.1", "Lost = 1"],
  ["dupip", "printer", "PC1", "ping 192.168.10.1", "Lost = 2"], ["dupip", "printer", "R1", "show ip arp", "192.168.10.132           0  b4b5.2fd1.3a66"], ["poolfull", "full", "SRV1", "dhcp-lease-list", "50     50     100%"],
  ["clock", "service", "PC1", "curl https://www.example.com", "certificate is not yet valid"], ["clock", "service", "PC1", "curl http://www.example.com", "301"], ["clock", "service", "PC1", "w32tm /query /status", "0x80070426"], ["clock", "service", "PC1", "date", "2023"], ["clock", "service", "R1", "show clock", "Nov 30 2026"],
  ["dnsrec", "norecord", "PC1", "nslookup fileserver", "can't find fileserver: Non-existent domain"], ["dnsrec", "norecord", "PC1", "ping 192.168.10.20", "TTL=64"], ["dnsrec", "norecord", "PC1", "ping fileserver", "could not find host"], ["dnsrec", "norecord", "PC1", "nslookup www.example.com", "198.51.100.80"],
  ["loop", "loop", "SW1", "show logging", "MACFLAP_NOTIF", "flapping between port Gi0/8 and port Gi0/9"], ["loop", "loop", "PC1", "ping 192.168.10.1", "Lost = 2"], ["jumbo", "swmtu", "PC1", "ping -f -l 1472 192.168.10.20", "Lost = 0"], ["jumbo", "swmtu", "PC1", "ping -f -l 8000 192.168.10.20", "Request timed out", "Lost = 4"], ["jumbo", "", "PC1", "ping -f -l 8000 192.168.10.20", "bytes=8000", "Lost = 0"],
  ["rogue", "router", "PC1", "ipconfig /all", "DHCP Server . . . . . . . . . . . : 192.168.0.1", "Default Gateway . . . . . . . . . : 192.168.0.1"], ["rogue", "router", "SW2", "show ip dhcp snooping", "snooping is disabled"], ["psec", "sticky", "PC1", "ipconfig", "Media disconnected"], ["psec", "sticky", "SW1", "show interfaces status", "err-disabled"], ["psec", "sticky", "SW1", "show logging", "PSECURE_VIOLATION"],
  ["branch", "passive", "R1", "show ip ospf neighbor", "!FULL"], ["branch", "", "R1", "show ip ospf neighbor", "FULL"], ["poe", "budget", "SW2", "show power inline", "power-deny", "352.0"], ["fiber", "optic", "SW1", "show interfaces transceiver", "low alarm"]];
const TK_NET_ANY = ["help", "ipconfig", "ipconfig /all", "ipconfig /renew", "ipconfig /release", "ping 192.168.10.1", "ping 192.168.10.99", "ping 8.8.8.8", "ping www.example.com", "ping nosuchhost", "tracert 8.8.8.8", "tracert 192.168.10.20", "nslookup www.example.com", "nslookup fileserver", "nslookup www.example.com 8.8.8.8", "arp -a", "curl https://www.example.com", "hostname", "foo", "?", "w32tm /resync",
  "ip a", "ip r", "ss -tulpn", "dig www.example.com", "systemctl status named", "journalctl -u named", "show running-config", "show interfaces", "show ip interface brief", "show ip route", "show mac address-table", "show cdp neighbors", "show logging", "show version", "conf t", "interface gi0/1", "do show vlan brief", "end", "traceroute 8.8.8.8"];
function tkNet(ok) { if (!NW_KITS.net) return 0; NL = { res: null }; const K = NW_KITS.net, at = {}; let n = 0;
  for (const [tid, fid, dev, cmd, ...want] of TK_NET) { const t = nwTk(tid); ok(t && (!fid || t.pool.some(f => f.id === fid)), "known ticket " + tid + "/" + fid); const m = at[tid + fid] = at[tid + fid] || K.make(t, fid || t.pool[0].id), out = K.exec(nlCopyOf(fid ? m.W : m.H), dev, { mode: "priv" }, cmd);
    for (const w of want) ok(w[0] === "!" ? !out.includes(w.slice(1)) : out.includes(w), `${tid}/${fid || "healthy"} ${dev}: '${cmd}' should ${w[0] === "!" ? "not " : ""}show '${w.replace(/^!/, "")}' but printed:\n${out}`); n++; }
  // any command on any device answers in text, never crashes
  for (const t of NL_SCEN) { const m = K.make(t, t.pool[0].id); for (const id of Object.keys(K.geo(m.W).P)) { const s = { mode: "priv" }, W = nlCopyOf(m.W); if (!K.tabs(W, id).some(x => x[0] === "con")) continue; for (const c of TK_NET_ANY) { const o = K.exec(W, id, s, c); ok(typeof o === "string", t.id + " " + id + ": " + c); tkClean(ok, o, t.id + " " + id + ": " + c); } } }
  return n; }

/* ---------- 9. the Subnet Walkthrough: every answer checked against independent math, then played ---------- */
function tkWalk(ok, rounds) { if (typeof swOne !== "function") return 0; const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const I = s => s.split(".").reduce((a, x) => a * 256 + +x, 0), T4 = n => [Math.floor(n / 16777216), Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256].join(".");
  for (let k = 0; k < rounds; k++) { const W = swOne(), [ip, p] = W.title.replace("Find the subnet of ", "").split("/"), size = Math.pow(2, 32 - p), net = Math.floor(I(ip) / size) * size, oct = Math.ceil(p / 8), A = W.steps.map(s => s.a), bl = Math.pow(2, oct * 8 - p);
    ok(same(A, [String(oct), String(256 - bl), String(bl), T4(net), T4(net + size), T4(net + size - 1), String(size - 2)]), "walkthrough " + W.title + " " + A.join(" "));
    const V = swPlan(); let off = 0; ok(V.steps.length === 17 && V.steps[0].a === V.rows.slice().sort((a, b) => b.n - a.n)[0].l && new Set(V.rows.map(r => r.n)).size >= 3, "plan order");
    V.rows.forEach((r, i) => { let pp = 30; while (Math.pow(2, 32 - pp) - 2 < r.n) pp--; const z = Math.pow(2, 32 - pp), b = I(V.base.join(".")) + off, st = V.steps.slice(1 + i * 4, 5 + i * 4).map(s => s.a); ok(off % z === 0 && same(st, [String(z), String(pp), T4(b), T4(b + z - 1)]), "plan row " + r.l + " " + r.n + " " + st.join(" ")); off += z; }); ok(off <= 256, "plan fits");
    for (const s of W.steps.concat(V.steps)) for (const x of ["0", "7", "64", "192.168.1.9", "Sales"]) tkClean(ok, s.bad(x) + s.why + s.think + s.q, "walkthrough text " + s.q); }
  const keep = S.sw; S.sw = { one: 0, plan: 0 };
  for (const kind of ["one", "plan"]) { swHome(); swStart(kind); let g = 0; while (SW.i < SW.steps.length && g++ < 99) { const s = SW.steps[SW.i]; if (s.opts) swCheck(s.opts.indexOf(s.a)); else { document.getElementById("swin").value = s.a; swCheck(); } } ok(SW.first === SW.steps.length && S.sw[kind] === 1 && app.innerHTML.includes("Your work"), "walkthrough " + kind); }
  swStart("one"); for (let k = 0; k < 3; k++) { document.getElementById("swin").value = "9"; swCheck(); } ok(SW.i === 1 && SW.first === 0, "3 misses reveal the answer"); S.sw = keep || S.sw; return rounds; }

function sharedChecks(ok) { const keep = JSON.stringify([S.nlab, S.xp]); tkContent(ok); tkWorlds(ok); tkDevices(ok); const plays = tkPlay(ok); tkFlow(ok); tkMock(ok); const labs = tkHub(ok), net = tkNet(ok), walk = tkWalk(ok, 1500); [S.nlab, S.xp] = JSON.parse(keep); home();
  return `${NW_LAB.name}: ${NL_SCEN.length} tickets, ${plays} causes proven and played through twice${net ? `, ${net} exact console outputs` : ""}, mock exam tickets, ${labs} rows on the labs page${walk ? `, walkthrough x${walk.toLocaleString("en-US")}` : ""}`; }
