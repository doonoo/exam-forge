/* =====================================================================
   UI — home screen and top bar laid out exactly like the Network+ game
   (Training Grounds title, Continue banner, Streak / This week / Exam day
   tiles, quests with XP, Daily Challenge banner, Learn / Practice / Test
   sections, Domain readiness, Achievements). Loaded last, after fx.js.
   ===================================================================== */
const QXP={ans:60,ok:60,streak:50,review:60,boss80:90,rapid:70,daily:50,lab:70,case:70,fc:50,sim:70,study:50,coach:70,custom:60};
const _qevUi=qev;qev=function(ev,n,isMax){const Q=questsToday(),before=Q.list.filter(q=>q.n>=q.g).map(q=>q.id);_qevUi(ev,n,isMax);
  Q.list.forEach(q=>{if(q.n>=q.g&&!before.includes(q.id)&&!q.paid){q.paid=1;addXp(QXP[q.id]||50)}});save()};
const QGO={ans:["Practice","practiceSetup()"],ok:["Practice","practiceSetup()"],streak:["Practice","practiceSetup()"],review:["Review Mistakes","startRound('review')"],
  boss80:["Boss Battle","startRound('boss')"],rapid:["Rapid Fire","rapidHub()"],daily:["Daily Challenge","startRound('daily')"],lab:["Hands-On Labs","labList()"],case:["Troubleshooting case","caseList()"],
  fc:["Flashcards","fcHome()"],sim:["Sim Lab","simList()"],study:["Study Guide","studyHome()"],coach:["Coach","coachHome()"],custom:["Custom Game","customSetup()"]};
const _nextStepUi=nextStep;nextStep=function(){const Q=questsToday(),open=Q.list.find(q=>q.n<q.g&&QGO[q.id]&&(q.id!=="review"||S.miss.length));if(open){const g=QGO[open.id];return {l:g[0],w:"Quest: "+open.t,a:g[1]}}
  if(S.dchal.last!==dayKey())return {l:"Daily Challenge",w:"Keep your streak alive",a:"startRound('daily')"};return _nextStepUi()};
function streakNow(){return S.daily.last===dayKey()||S.daily.last===dayKey(Date.now()-DAY)?S.daily.streak:0}
function fcDueAll(){const now=Date.now();return Object.values(decks()).reduce((t,d)=>t+d.cards.filter(c=>!S.fc[c.k]||S.fc[c.k].due<=now).length,0)}
function setExamAsk(){document.getElementById("modal").innerHTML=`<div class="modal"><div class="card" style="max-width:380px;width:100%"><h3 style="margin-top:0">📅 When is your exam?</h3>
  <p class="sub">Set the date and the home screen counts down the days.</p><input class="ans" id="examin" type="date" value="${esc(S.examDate)}">
  <div class="row"><button class="btn" onclick="S.examDate=(document.getElementById('examin').value||'');save();closeModal();home()">Save</button><button class="btn ghost" onclick="closeModal()">Cancel</button>${S.examDate?`<button class="btn ghost" onclick="S.examDate='';save();closeModal();home()">Clear</button>`:""}</div></div></div>`}
function missionHtml(){const Q=questsToday(),days=daysLeft(),wx=S.week.k===weekKey()?S.week.xp:0,g=S.wgoal,st=streakNow(),nx=nextStep(),done=Q.list.every(q=>q.n>=q.g),rp=readiness().pct;
  const ql=Q.list.map(q=>{const ok=q.n>=q.g;return `<div class="quest ${ok?"qdone":""}"><div class="qt">${ok?"✅":"◻️"} ${esc(q.t)}<span class="qx">+${QXP[q.id]||50} XP</span></div><div class="bar"><i style="width:${Math.round(Math.min(q.n,q.g)/q.g*100)}%"></i></div><div class="qp mono">${Math.min(q.n,q.g).toLocaleString()}/${q.g.toLocaleString()}</div></div>`}).join("");
  return `<button class="continue" onclick="${nx.a}"><span class="cl">▶ Continue</span><span class="cw">${esc(nx.l)}</span><span class="cy">${esc(nx.w)}</span></button>
  <div class="mission">
   <div class="mcard"><div class="mh">🔥 Streak</div><div class="mbig">${st}<span> day${st===1?"":"s"}</span></div><div class="ms">${"🧊".repeat(S.freezes||0)||"No freezes yet"}<br><span class="sub" style="font-size:11px">best ${S.daily.best||0} · earn a freeze every 7 days</span></div></div>
   <div class="mcard"><div class="mh">🏆 This week</div><div class="mbig">${wx.toLocaleString()}<span> / ${g.toLocaleString()} XP</span></div><div class="bar"><i style="width:${Math.min(100,Math.round(wx/g*100))}%"></i></div></div>
   <div class="mcard" onclick="setExamAsk()" style="cursor:pointer"><div class="mh">📅 Exam day</div>${days==null?`<div class="ms">Tap to set your exam date</div>`:days>=0?`<div class="mbig">${days}<span> day${days===1?"":"s"} left</span></div><div class="ms">${rp!=null?`Readiness ${rp}%`:""}</div>`:`<div class="ms">Exam date passed. Tap to update.</div>`}</div>
  </div>
  <div class="card quests"><div class="row" style="justify-content:space-between;align-items:center;margin:0"><h3 style="margin:0">🎯 Today's quests</h3><span class="sub" style="margin:0;font-size:12px">New quests every day</span></div>${ql}
   ${done&&!Q.claimed?`<button class="btn chestbtn" onclick="openChest()">🎁 Open your chest</button>`:Q.claimed?`<p class="sub" style="margin:8px 0 0">🎁 Chest opened. New quests tomorrow!</p>`:`<p class="sub" style="margin:8px 0 0;font-size:12px">Finish all three to open a bonus chest (XP, streak freezes, rare themes).</p>`}
   <div class="row" style="margin-top:8px"><button class="btn ghost" onclick="themeScreen()">🎨 Themes (${THEMES.filter(themeOk).length}/${THEMES.length})</button></div></div>`}
function tutorHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);const m=OBJS.filter(([o])=>S.tut[o]).length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button><span class="counter">${m}/${OBJS.length} finished</span></div><h1>🧑‍🏫 Interactive Tutor</h1><p class="sub">Pick an objective. The tutor walks through it one idea at a time, checks you with quick questions and ends with a 3-question final check.</p>
  ${Object.entries(DOMS).map(([d,v])=>`<h2>${d}.0 ${esc(v[0])}</h2><div class="modes">${OBJS.filter(([o])=>String(domOf(o))===d).map(([o,t])=>`<button class="mode ${S.tut[o]?"m6":"mT"}" onclick="tutorStart('${o}')"><span class="ic">${S.tut[o]?"✔ "+S.tut[o].p+"%":"🧑‍🏫 "+o}</span><h3>${o}</h3><p>${esc(t)}</p></button>`).join("")}</div>`).join("")}`}
function confirmReset(){document.getElementById("modal").innerHTML=`<div class="modal"><div class="card"><h3 style="margin-top:0">Reset all progress?</h3>
  <p class="sub">This clears your XP, stats, mistakes pile, achievements, labs and cases for this exam on this device. Download a backup first if you might want it back.</p>
  <div class="row"><button class="btn" style="background:var(--red);color:#2a0606" onclick="resetProgress()">Yes, reset</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div></div></div>`}
home=function(){stopTimer();keyHandler=null;R=null;window.scrollTo(0,0);muScene("home");
  const mc=S.miss.length,got=ACH.filter(a=>S.ach[a[0]]).length,cases=EXAM.cases||[],dd=S.dchal.last===dayKey(),r=readiness(),bestOf=k=>{const v=S.exams.filter(e=>e.k===k).map(e=>e.p);return v.length?Math.max(...v):null};
  const LI=labItems().filter(x=>x.n!=null),msum=typeof savedMockSummary==="function"?savedMockSummary():null;
  const resumeBanner=msum?`<div class="card resumebar"><div class="row" style="margin:0;justify-content:space-between;align-items:center"><div><b>📝 Mock Exam in progress</b><div class="sub" style="font-size:13px;margin:2px 0 0">${msum.answered}/${msum.total} answered${msum.rem!=null?` · ${Math.floor(Math.ceil(msum.rem/1000)/60)}:${String(Math.ceil(msum.rem/1000)%60).padStart(2,"0")} left`:""}</div></div><div class="row" style="margin:0"><button class="btn" onclick="resumeMock()">▶ Resume exam</button><button class="btn ghost" onclick="discardMock()">Discard</button></div></div></div>`:"";
  const doms=Object.entries(DOMS).map(([k,v])=>{const s=S.dom[k]||{c:0,a:0},p=s.a?Math.round(s.c/s.a*100):0;return `<div class="dom"><div>${k}.0 ${esc(v[0])} <span class="tag">${v[1]}% of exam</span></div><div class="meta">${s.a?p+"% · "+s.c+"/"+s.a:"—"}</div><div class="bar"><i style="width:${p}%"></i></div></div>`}).join("");
  const counts=[`${WRITTEN.length} written questions`,(EXAM.tools||[]).length?`${EXAM.tools.length} tools`:"",`${EXAM.acr.length} acronyms`,NL_SCEN.length?`${NL_SCEN.length} ${NW_LAB.name} tickets`:"",LI.length?`${LI.length} other labs`:"",cases.length?`${cases.length} cases`:"",`${EXAM.sims.length} sims`].filter(Boolean).join(" · ");
  const bb=bestOf("boss"),mb=bestOf("mock"),sc=seenCount(),bmc=bmCount();
  app.innerHTML=`<div id="homeMark"></div><h1>${EXAM.code} Training Grounds</h1>
  <p class="sub">Pick a mode. Every question is mapped to an official ${EXAM.code} objective, and every answer earns XP and counts toward your stats.<br><span class="mono">${counts}</span></p>
  ${resumeBanner}${missionHtml()}
  <button class="daily ${dd?"done":""}" onclick="startRound('daily')"><div><div class="dt">${dd?"✔ Daily Challenge done":"⚡ Daily Challenge"}</div>
    <div class="dd">${dd?"Come back tomorrow to keep your streak. You can replay for practice.":"10 mixed exam-weighted questions. +50 bonus XP and keeps your streak alive."}</div></div><div class="streak">🔥 ${S.dchal.last===dayKey()||S.dchal.last===dayKey(Date.now()-DAY)?S.dchal.streak:0}<span>day streak</span></div></button>
  <h2>📚 Learn <span class="tag">read and memorize</span></h2><div class="modes">
   <button class="mode m0" onclick="studyHome()"><span class="ic">📖 STUDY</span><h3>Study Guide</h3><p>Notes, deep dives, scenarios and traps for all ${OBJS.length} objectives.<br><span class="mono">${Object.keys(S.studied).length}/${OBJS.length} studied</span></p></button>
   <button class="mode mT" onclick="tutorHome()"><span class="ic">🧑‍🏫 TUTOR</span><h3>Interactive Tutor</h3><p>Learn an objective one idea at a time, with quick checks and a final check.<br><span class="mono">${OBJS.filter(([o])=>S.tut[o]).length}/${OBJS.length} finished</span></p></button>
   <button class="mode m11" onclick="fcHome()"><span class="ic">🃏 CARDS</span><h3>Flashcards</h3><p>Spaced-repetition decks: ${Object.values(decks()).filter(d=>d.cards.length).map(d=>d.t.toLowerCase()).join(", ")}. <span class="mono">${fcDueAll()} due</span></p></button>
   <button class="mode m3" onclick="refHome()"><span class="ic">📋 REFERENCE</span><h3>Cheat Sheets &amp; Map</h3><p>Quick-reference sheets, the acronym glossary and the Objectives Map with your accuracy on each one.</p></button>
   <button class="mode m2" onclick="cramSheet()"><span class="ic">⚡ CRAM</span><h3>Pre-Exam Cram Sheet</h3><p>Printable summary built from your weakest objectives, missed questions and ★ bookmarks.</p></button></div>
  <h2>🎯 Practice <span class="tag">untimed, answers shown</span></h2><div class="modes">
   <button class="mode mP" onclick="practiceSetup()"><span class="ic">🎯 PRACTICE</span><h3>Practice Questions</h3><p>Your everyday mode. Pick a domain, objective, unseen or bookmarked filter, then go endless or quick 10.<br><span class="mono">${sc}/${WRITTEN.length} seen${bmc?` · ★ ${bmc} saved`:""}</span></p></button>
   <button class="mode mL" onclick="coachHome()"><span class="ic">🧭 COACH</span><h3>Coach</h3><p>Finds your 3 weakest objectives and builds a 12-question round from them.</p></button>
   ${NL_SCEN.length||LI.length?`<button class="mode m3" onclick="labList()"><span class="ic">🧪 LABS</span><h3>Hands-On Labs</h3><p>${NL_SCEN.length?`${NW_LAB.ic} ${NW_LAB.name}: ${NL_SCEN.length} tickets with ${nwAll()} possible causes. `:""}${esc(EXAM.labsBlurb||"")}<br><span class="mono">${nwHave()}/${nwAll()} causes fixed · ${LI.filter(x=>x.n).length}/${LI.length} labs done</span></p></button>`:""}
   ${cases.length?`<button class="mode m8" onclick="caseList()"><span class="ic">🕵️ CASES</span><h3>Troubleshooting Cases</h3><p>${cases.length} tickets${ON_CALL.length?`, including ${ON_CALL.length} On Call cases with follow-up questions`:""}.<br><span class="mono">${cases.filter(c=>S.cases[c.id]).length}/${cases.length} solved</span></p></button>`:""}
   <button class="mode mC" onclick="simList()"><span class="ic">🧩 PBQ</span><h3>Sim Lab</h3><p>${EXAM.sims.length} performance-based matching tasks like the exam's PBQs.</p></button>
   <button class="mode m6" onclick="startRound('review')" ${mc?"":"disabled"}><span class="ic">🩹 REVIEW</span><h3>Review Mistakes</h3><p>${mc?`<span class="mono">${missDueN()} due now · ${mc} in the pile</span> `:"Nothing here yet. "}Missed questions come back after 1 day, then 3 days.</p></button></div>
  <h2>⏱️ Test yourself <span class="tag">timed</span></h2><div class="modes">
   <button class="mode mR" onclick="rapidHub()"><span class="ic">⚡ RAPID FIRE</span><h3>Rapid Fire</h3><p>Classic, Blitz, Survival (3 lives) and a Sprint warm-up. Ten in a row starts Fever for double points.</p></button>
   <button class="mode m5" onclick="startRound('boss')"><span class="ic">👹 BOSS</span><h3>Boss Battle (30 Q)</h3><p>30 exam-weighted questions with the answer after each one. Get 24 of 30 right to win.${bb!=null?`<br><span class="mono">Best: ${bb}%</span>`:""}</p></button>
   <button class="mode m8" onclick="startRound('mock')"><span class="ic">📝 MOCK</span><h3>Full Mock Exam (${EXAM.questions} Q)</h3><p>${EXAM.questions} questions in ${EXAM.minutes} minutes, opening with PBQs, flag and review, answers only at the end, estimated 100–900 score.${mb!=null?`<br><span class="mono">Best: ${mb}%</span>`:""}</p></button>
   <button class="mode mC" onclick="customSetup()"><span class="ic">⚙️ CUSTOM</span><h3>Custom Game</h3><p>Build any round you want: domains, source, length, timers and when answers are shown.</p></button></div>
  <p class="sub" style="font-size:13px">Not sure where to start? <b>Study</b> an objective, <b>Practice</b> it, then take the <b>Boss Battle</b>. When you score 80%+ there, try the <b>Mock Exam</b>.</p>
  <h2>Domain readiness</h2>
  <div class="card"><div class="ready"><div class="rn" style="color:${r.pct==null?"var(--muted)":r.pct>=80?"var(--green)":r.pct>=65?"var(--amber)":"var(--red)"}">${r.pct==null?"—":r.pct+"%"}</div>
    <div><b>Practice readiness</b><div class="sub" style="margin:0;font-size:13px">Your accuracy weighted by each domain's share of the exam. Aim for 80%+. This is a practice gauge, not a predicted score. <a href="#" onclick="progressScreen();return false">See full progress</a></div></div></div>${doms}
    <div class="row" style="margin-top:4px;gap:18px"><button class="toggle" onclick="progressScreen()">📈 Progress</button><button class="toggle" onclick="saveScreen()">💾 Save &amp; backup</button><button class="toggle" onclick="confirmReset()">Reset progress</button></div></div>
  <h2>Achievements <span class="tag">${got}/${ACH.length}</span></h2>
  <div class="achs">${ACH.map(a=>`<div class="ach ${S.ach[a[0]]?"got":""}"><b>${S.ach[a[0]]?"★":"☆"} ${esc(a[1])}</b>${esc(a[2])}</div>`).join("")}</div>`};
/* top bar: music state on the 🎵 button */
const _muNowUi=muNow;muNow=function(){_muNowUi();const b=document.getElementById("sndbtn");if(b&&b.classList)b.classList.toggle("playing",!!MU.tr)};
