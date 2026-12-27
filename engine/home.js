/* =====================================================================
   HOME — where you stand and what to do next: a paused exam, today's plan,
   the patch panel, quests with a chest, and every mode one tap away.
   ===================================================================== */

/* ---------- daily quests: [event, how many, text, group, XP, where to go] ---------- */
const QUESTS=[["ans",20,"Answer 20 questions",0,60,["Practice","practiceSetup()"]],["ok",15,"Get 15 answers right",0,60,["Practice","practiceSetup()"]],["daily",1,"Finish the Daily Challenge",0,50,["Daily Challenge","dailyHub()"]],
  ["streak",5,"Get 5 right in a row",1,50,["Practice","practiceSetup()"]],["review",5,"Clear 5 questions from Review",1,60,["Review","reviewHub()"]],["boss80",1,"Beat a boss",1,90,["Boss Gauntlet","bossHub()"]],["rapid",3000,"Score 3,000 in a Rapid Fire game",1,70,["Rapid Fire","rapidHub()"]],["custom",20,"Answer 20 in a Custom Game",1,60,["Custom Game","customSetup()"]],
  ["lab",1,"Finish a hands-on lab",2,70,["Labs","labList()"]],["case",1,"Close a troubleshooting case",2,70,["Cases","caseList()"]],["fc",20,"Rate 20 flashcards",2,50,["Flashcards","fcHome()"]],["sim",1,"Score 80% on a Sim Lab task",2,70,["Sim Lab","simList()"]],["study",2,"Mark 2 objectives as studied",2,50,["Study guide","studyHome()"]],["coach",1,"Finish a coached round",2,70,["Coach","coachHome()"]]]
 .filter(q=>(q[0]!=="lab"||(EXAM.labs||[]).length||(EXAM.nlabs||[]).length)&&(q[0]!=="case"||(EXAM.cases||[]).length));
const QXP=Object.fromEntries(QUESTS.map(q=>[q[0],q[4]])),QGO=Object.fromEntries(QUESTS.map(q=>[q[0],q[5]]));
function questsToday(){const d=dayKey();if(S.q.d!==d){const rnd=seeded(EXAM.id+"q"+d),one=t=>sShuffle(QUESTS.filter(q=>q[3]===t),rnd)[0];S.q={d,list:[one(0),one(1),one(2)].filter(Boolean).map(q=>({id:q[0],g:q[1],t:q[2],n:0})),claimed:false};save(true)}
  let fx=false;(S.q.list||[]).forEach(q=>{if(!isFinite(q.n)){q.n=0;fx=true}});if(fx)save(true);return S.q}
/* something happened: n more of it, or with isMax the best value so far */
function qev(ev,n,isMax){n=n==null?1:Number(n);if(!isFinite(n))n=0;const Q=questsToday();let ch=false;
  Q.list.forEach(q=>{if(q.id!==ev||q.n>=q.g)return;q.n=isMax?Math.max(q.n,n):q.n+n;if(q.n>=q.g){q.n=q.g;ch=true;toast(`Quest done: ${esc(q.t)}`,"quest")}});
  Q.list.forEach(q=>{if(q.n>=q.g&&!q.paid){q.paid=1;if(ch)addXp(QXP[q.id]||50)}});
  if(ch&&Q.list.every(q=>q.n>=q.g)){award("quest");toast("All quests done. Your chest is on the home screen.","quest")}save()}
on("answer",({q,r,ok})=>{qev("ans",1);if(ok)qev("ok",1);qev("streak",r.streak,true);if(r.kind==="review"&&ok)qev("review",1)});
on("round:end",({r,n,pass})=>{if((r.kind==="boss"&&pass)||(r.kind==="fight"&&r.won))qev("boss80",1);if(r.rapid)qev("rapid",r.points||0,true);if(r.kind==="custom")qev("custom",n,true);if(r.nav&&n)qev("ans",r.qs.filter(q=>q.answered).length)});
on("sim",({pct})=>{if(pct>=80)qev("sim",1);logDay("l")});on("case",()=>qev("case",1));on("lab",()=>{qev("lab",1);logDay("l")});
function openChest(){const Q=questsToday();if(Q.claimed||!Q.list.every(q=>q.n>=q.g))return;Q.claimed=true;S.chests=(S.chests||0)+1;if(S.chests>=5)award("chest");const xp=75+ri(126);let extra="";
  const locked=THEMES.filter(t=>t.chest&&!S.unl[t.id]);if(locked.length&&Math.random()<.35){const t=pick(locked);S.unl[t.id]=1;extra=`<p>And a new theme: <b>${t.n}</b>. You'll find it in Settings.</p>`}else if(S.freezes<2&&Math.random()<.4){S.freezes++;extra=`<p>And a streak freeze, so you can miss a day. You have ${S.freezes}.</p>`}
  addXp(xp);sfx("achieve");fxBurst(90);sheet("Quest chest",`<div class="chest">${ic("gift")}<b class="big num">+${xp} XP</b></div>${extra}`,`<button class="btn" onclick="closeModal();home()">Nice</button>`,"ask");save()}

/* ---------- the exam date ---------- */
function setExamAsk(back){back=back||"home()";sheet("When is your exam?",`<p>The Coach plans toward it and Home counts down the days.</p><label class="fld"><span>Exam date</span><input class="ans" id="examin" type="date" value="${esc(S.examDate)}"></label>`,`${S.examDate?`<button class="btn ghost" onclick="S.examDate='';save();closeModal();${back}">Clear</button>`:`<button class="btn ghost" onclick="closeModal()">Not yet</button>`}<button class="btn" onclick="S.examDate=(document.getElementById('examin').value||'');save();closeModal();${back}">Save</button>`,"ask")}
function confirmReset(){sheet("Reset all progress?",`<p>This clears your XP, stats, Review pile, achievements, labs and cases for this exam on this device. Download a backup first if you might want it back.</p>`,`<button class="btn ghost" onclick="closeModal();saveScreen()">Back up first</button><button class="btn danger" onclick="resetProgress()">Reset everything</button>`,"ask")}

/* ---------- what's next ---------- */
function nextStep(){const Q=questsToday(),open=Q.list.find(q=>q.n<q.g&&QGO[q.id]&&(q.id!=="review"||S.miss.length));if(missDueN()>=5)return {l:"Review",w:`${missDueN()} questions are due`,a:"startRound('review')"};
  if(open){const g=QGO[open.id];return {l:g[0],w:"Quest: "+open.t,a:g[1]}}
  if(S.dchal.last!==dayKey())return {l:"Daily Challenge",w:"Keep your streak alive",a:"startRound('daily')"};
  const p=dayPlan().find(x=>!planDone(x));return p?{l:p.t,w:p.d,a:p.go}:{l:"Practice "+weakest(),w:OBJ_T[weakest()],a:`startRound('obj','${weakest()}')`}}
const greet=()=>{const h=new Date().getHours();return h<5?"Late shift":h<12?"Good morning":h<18?"Good afternoon":"Good evening"};

/* ---------- the screen ---------- */
/* every mode, two taps from anywhere */
const MODES=()=>[["learn","Study Guide","studyHome()"],["tutor","Tutor","tutorHome()"],["cards","Flashcards","fcHome()"],["list","Reference","refHome()"],["cram","Cram Sheet","cramSheet()"],["practice","Practice","practiceSetup()"],["coach","Coach","coachHome()"],["review","Review","reviewHub()"],["cal","Daily","dailyHub()"],
  ["labs","Hands-On Labs","labList()"],["pbq","Sim Lab","simList()"],["cases","Cases","caseList()"],["clock","Rapid Fire","rapidHub()"],["boss","Boss Gauntlet","bossHub()"],["mock","Mock Exam","mockHub()"],["custom","Custom Game","customSetup()"]].filter(m=>(m[0]!=="cases"||CASES.length));
function questsHtml(){const Q=questsToday(),done=Q.list.every(q=>q.n>=q.g);
  return `<div class="h2r"><h2>Today's quests</h2><span class="num">${Q.list.filter(q=>q.n>=q.g).length} of 3</span></div><div class="quests">${Q.list.map(q=>{const ok=q.n>=q.g,g=QGO[q.id];return `<button class="qst ${ok?"on":""}" onclick="${g?g[1]:"home()"}"><span class="tick ${ok?"on":""}">${ok?ic("check"):""}</span><span class="qst-t"><b>${esc(q.t)}</b>${meter(q.n/q.g*100,"thin")}</span><span class="num">${ok?"done":q.g>1?`${Math.min(q.n,q.g).toLocaleString()}/${q.g.toLocaleString()}`:""}<small>+${QXP[q.id]||50} XP</small></span></button>`}).join("")}
   ${done&&!Q.claimed?`<button class="btn chestb" onclick="openChest()">${ic("gift")}Open your chest</button>`:`<p class="note">${Q.claimed?"Chest opened. New quests tomorrow.":"Finish all three to open a chest with XP, streak freezes or a rare theme."}</p>`}</div>`}
function home(){if(typeof R!=="undefined"&&R&&R.kind==="mock"&&!R.finished)saveMock();R=null;const P=dayPlan(),dn=P.filter(planDone).length,nx=P.find(p=>!planDone(p)),dl=daysLeft(),r=readiness(),st=streakNow(),p=savedMockSummary(),on7=S.daily.last===dayKey(),dd=S.dchal.last===dayKey(),wx=weekXp(),day=today(),goBtn=nx?`<button class="btn" onclick="${nx.go}">${nx.id==="ses"?"Start today's session":esc(nx.t.length>30?nx.t.slice(0,28)+"…":nx.t)}</button>`:"";
  view(`<section class="hero"><div><h1>${greet()}</h1><p class="lead">${EXAM.title} <span class="mono">${EXAM.code}</span>${dl==null?`. <button class="lk" onclick="setExamAsk()">Set your exam date</button>`:dl>=0?`. <button class="lk" onclick="setExamAsk()"><b class="num">${dl}<span> day${dl===1?"":"s"} left</span></b></button>`:`. <button class="lk" onclick="setExamAsk()">Exam date passed, set the next one</button>`}</p></div><div class="wide-only">${goBtn}</div></section>
   ${p?`<section class="res paused"><div class="h2r"><h2>Mock exam paused</h2><span class="num">${p.rem!=null?mmss(p.rem/1000)+" left":""}</span></div><p>${p.answered} of ${p.total} answered.</p><div class="row"><button class="btn" onclick="resumeMock()">Resume exam</button><button class="btn ghost" onclick="mockHub()">Details</button></div></section>`:""}
   <div class="home2"><div class="half"><section class="stand"><div class="stand-t">${dial(r.pct,"ready")}<div><b>${r.pct==null?"Your panel is dark":r.pct>=80?"Ready for the exam":r.pct>=65?"Getting close":"Building up"}</b><p>${r.pct==null?"Each port is one exam objective. Answer questions to light them up.":`${OBJS.filter(([o])=>ledOf(objStat(o).p)==="g").length} of ${OBJS.length} objectives at 80% or better.`}</p><button class="lk" onclick="progressScreen()">See all progress</button></div></div>${patchPanel()}${panelKey()}</section>
   <div class="h2r"><h2>Today's plan</h2><button class="lk" onclick="coachHome()">${dn} of ${P.length} done</button></div><div class="rows">${P.slice().sort((a,b)=>planDone(a)-planDone(b)).slice(0,4).map(planRow).join("")}</div></div>
   <div class="half"><div class="trio"><button onclick="coachHome()"><span>${ic("flame")}<b class="num">${st}</b></span><small>day streak${S.freezes?`, ${plural(S.freezes,"freeze")}`:""}${st&&!on7?". Study today to keep it":""}</small></button><button onclick="settingsScreen()"><span>${ic("trophy")}<b class="num">${wx.toLocaleString()}</b></span>${meter(wx/S.wgoal*100,"thin")}<small>of ${S.wgoal.toLocaleString()} XP this week</small></button><button onclick="${dd?"dailyHub()":"startRound('daily')"}"><span>${ic("cal")}<b>${dd?`${dlogScore(S.dlog[dayKey()]||"")||"Done"}${S.dlog[dayKey()]?"/10":""}`:"Daily"}</b></span><small>${dd?`${plural(dailyStreak(),"day")} in a row`:"10 questions, +50 XP"}</small></button></div>
   ${questsHtml()}</div></div>
   <h2>All modes</h2><div class="modes">${MODES().map(([i,t,go])=>{const n=i==="review"?missDueN():i==="cards"?fcDueAll():0;return `<button class="md" onclick="${go}">${ic(i)}<span>${t}</span>${n?`<i class="bdg num">${n>99?"99+":n}</i>`:""}</button>`}).join("")}</div>
   ${nx?`<div class="actbar small-only"><span class="hint">${dn||day.a?"Next up":`About ${nx.min} minutes`}</span>${goBtn}</div>`:""}`,{tab:"home",nav:["home"],scene:"home"})}
