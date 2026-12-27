/* =====================================================================
   EXAM ENGINE — rounds you can move around in, graded at the end: the mock
   exam, the timed task set and Custom Games with "answers at the end".
   Adds pausing, flags, pacing and the score report to engine/round.js.
   ===================================================================== */
const qDone=q=>!!q&&(q.pbq?taskOf(q).done(q):q.sel.length===q.cs.length);
const MOCK_FORM={full:()=>({n:EXAM.questions,min:EXAM.minutes,tasks:3,name:"Mock Exam"}),half:()=>({n:Math.round(EXAM.questions/2),min:Math.round(EXAM.minutes/2),tasks:2,name:"Half Mock"})};
KIND.mock=form=>{clearMock();const F=(MOCK_FORM[form]||MOCK_FORM.full)();return launch({kind:"mock",form:form==="half"?"half":"full",name:F.name,nav:true,deadline:Date.now()+F.min*6e4,total:F.min*60,report:mockReport,go:"mockHub()"},taskSet(F.tasks).concat(examSet(F.n-F.tasks)))};
KIND.tasks=()=>launch({kind:"tasks",name:"Task set",nav:true,deadline:Date.now()+30*6e4,total:1800,go:"startRound('tasks')"},taskSet(6,2));

/* ---------- moving around ---------- */
/* seconds spent on each question, for the pacing report */
function navTick(){const q=R.qs[R.i];if(q&&R.at)q.secs=(q.secs||0)+Math.min(900,(Date.now()-R.at)/1000);R.at=Date.now()}
const navTop=()=>{const a=R.qs.filter(qDone).length,f=R.qs.filter(q=>q.flag).length;return `${a} answered${f?`, ${f} flagged`:""}`};
function navHead(){const n=R.qs.length,a=R.qs.filter(qDone).length;return `<div class="rh"><button class="ib" onclick="askQuit()" aria-label="${R.kind==="mock"?"Save and exit":"Leave this round"}">${ic("x")}</button>
   <div class="rh-m"><div class="rh-t"><b>Question ${R.i+1} of ${n}</b><span id="topinfo">${navTop()}</span></div><div class="meter thin" role="img" aria-label="${a} of ${n} answered"><i style="width:${a/n*100}%"></i></div></div>
   <b class="rh-s num" id="clock"></b><button class="ib wide ${R.padOpen?"on":""}" id="padbtn" onclick="toggleScratchpad()" aria-label="Notes" title="Notes">${ic("note")}</button><button class="ib wide" onclick="openCalc()" aria-label="Calculator" title="Calculator">${ic("calc")}</button>
   <button class="ib" onclick="roundMenu()" aria-label="Tools and settings">${ic("more")}</button></div>`}
function showNavQ(stay){if(roundClosed())return;if(!R.at)R.at=Date.now();const q=R.qs[R.i],n=R.qs.length;
  const body=q.pbq?`<div class="qmeta"><span class="qobj">${esc(plain(q.s.title))}</span></div>${taskOf(q).body(q)}`
   :`<div class="qmeta"><span class="qobj">${R.hideObj===false?`${q.obj} ${esc(OBJ_T[q.obj]||"")}`:`Domain ${q.d}`}</span><button class="ib ${R.ruling?"on":""}" id="cutbtn" onclick="ruleOut()" aria-pressed="${!!R.ruling}" aria-label="Rule out answers" title="Rule out answers">${ic("cut")}</button>${bmBtnHtml(q)}</div>
     ${promptHtml(q)}${exhibitHtml(q)}<div class="opts">${q.opts.map((_,i)=>optHtml(q,i,"navPick")).join("")}</div>`;
  focusView(`${navHead()}${scratchpadHtml()}${body}
   <div class="actbar nav"><button class="ib big" onclick="navGo(${R.i-1})" ${R.i?"":"disabled"} aria-label="Previous question">${ic("left")}</button><button class="ib big flagb ${q.flag?"on":""}" onclick="navFlag()" aria-pressed="${!!q.flag}" aria-label="Flag for review">${ic("flag")}</button>
    <button class="btn ghost" onclick="navSheet()">${ic("list")}Questions</button>${R.i<n-1?`<button class="btn" onclick="navGo(${R.i+1})">Next</button>`:`<button class="btn" onclick="navReview()">Review</button>`}</div>`,{live:true,stay,keys:navKeys,nav:["round"],scene:"exam"});
  tickExam();if(R&&!R.finished&&R.kind==="mock")saveMock()}
function navKeys(e){if(typing(e)||!R||R.finished)return;const q=R.qs[R.i],k=e.key,i=+k>=1?+k-1:/^[a-e]$/i.test(k)?LET.indexOf(k.toUpperCase()):-1;
  if(k==="ArrowRight"&&R.i<R.qs.length-1)navGo(R.i+1);else if(k==="ArrowLeft"&&R.i)navGo(R.i-1);else if(/^f$/i.test(k))navFlag();else if(!q.pbq&&i>=0&&i<q.opts.length)navPick(i)}
function navPick(i){if(roundClosed())return;const q=R.qs[R.i];if(q.pbq)return;if(R.ruling)return toggleStrike(i);unstrike(q,i);
  if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else{if(q.sel.length>=q.cs.length)q.sel.shift();q.sel.push(i)}}else q.sel=[i];
  if(qDone(q)&&!q.first)q.first=q.sel.slice().sort((a,b)=>a-b);
  sfx("click");showNavQ(true)}
function navFlag(){if(roundClosed())return;const q=R.qs[R.i];q.flag=!q.flag;showNavQ(true)}
function navGo(i){if(roundClosed()||i<0||i>=R.qs.length)return;navTick();if(modalOpen())closeModal();R.ruling=false;R.i=i;showNavQ()}
/* every question as a numbered port: filled when answered, marked when flagged */
function navGrid(f){return `<div class="ngs">${R.qs.map((q,i)=>f&&!f(q)?"":`<button class="ng ${qDone(q)?"done":""} ${q.flag?"fl":""} ${i===R.i?"cur":""}" onclick="navGo(${i})" aria-label="Question ${i+1}, ${qDone(q)?"answered":"not answered"}${q.flag?", flagged":""}">${i+1}</button>`).join("")}</div>`}
const navKey=()=>`<p class="key"><span><i class="ngk done"></i>answered</span><span><i class="ngk"></i>open</span><span><i class="ngk fl"></i>flagged</span></p>`;
function navSheet(){if(roundClosed())return;sheet("Questions",`${navKey()}${navGrid()}`,`<button class="btn ghost" onclick="closeModal()">Back</button><button class="btn" onclick="closeModal();navReview()">Review and submit</button>`)}
function navReview(){if(roundClosed())return;navTick();const un=R.qs.filter(q=>!qDone(q)).length,fl=R.qs.filter(q=>q.flag).length,line=(q,i)=>`<button class="rw slim" onclick="navGo(${i})"><span class="ngk ${qDone(q)?"done":""} ${q.flag?"fl":""}"></span><span class="rw-t"><b>${i+1}. ${esc(plain(q.pbq?q.s.title:q.prompt)).slice(0,120)}</b></span></button>`;
  const list=(t,f)=>{const L=R.qs.map((q,i)=>[q,i]).filter(([q])=>f(q));return L.length?`<h2>${t}</h2><div class="rows">${L.slice(0,40).map(([q,i])=>line(q,i)).join("")}${L.length>40?`<p class="note">and ${L.length-40} more in the grid above</p>`:""}</div>`:""};
  focusView(`${navHead()}<h1>Review your answers</h1><p class="lead">${un?`${plural(un,"question")} still open. A guess can only help: there's no penalty for a wrong answer.`:"Everything is answered."}${fl?` ${fl} flagged.`:""}</p>${navKey()}${navGrid()}
   ${list("Flagged",q=>q.flag)}${list("Not answered",q=>!qDone(q))}
   <div class="actbar"><button class="btn ghost" onclick="navGo(${R.i})">Back to question ${R.i+1}</button><button class="btn" onclick="navSubmitAsk(${un})">Submit</button></div>`,{live:true,nav:["round"]});
  keyHandler=null;tickExam()}
function navSubmitAsk(un){if(roundClosed())return;keyHandler=null;sheet(R.kind==="mock"?"Submit the exam?":"Submit your answers?",`<p>${un?`${plural(un,"open question")} will count as wrong. `:""}You can't change anything after this.</p>`,`<button class="btn ghost" onclick="closeModal()">Keep reviewing</button><button class="btn" onclick="closeModal();endRound()">Submit</button>`,"ask")}

/* ---------- grading ---------- */
function navGradeAll(){if(R.graded)return;if(R.at)navTick();R.graded=true;
  R.qs.forEach(q=>{
    if(q.pbq){const K=taskOf(q);
      if(!K.tried(q)){q.credit=0;q.ok=false;q.answered=false;q.rowRes=q.data.rows.map(r=>({l:r.l,good:false,mine:"Not attempted",ans:r.a||"See the solution",w:r.w}));return}
      q.credit=K.grade(q);q.ok=q.credit===1;q.answered=true;q.pick=[];return}
    if(!qDone(q))return;
    q.answered=true;q.pick=q.sel.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();record(q.obj,q.ok);markSeen(q);
    if(q.ok){R.score++;R.xp+=12;if(missHit(q.key)==="grad")award("review")}else addMiss(q)});
  if(R.qs.some(q=>q.answered))markActive()}

/* ---------- a paused mock exam, kept beside the save ---------- */
function serializeMockQ(q){const base={flag:!!q.flag,secs:Math.round(q.secs||0)};
  if(q.pbq)return Object.assign(taskOf(q).pack(q),base);
  Object.assign(base,{sel:q.sel||[],strike:q.strike||[],first:q.first||null});
  if(q.gen)return {t:"g",secs:base.secs,first:base.first,q:Object.assign({key:q.key,obj:q.obj,prompt:q.prompt,exhibit:q.exhibit,c:q.c,w:q.w,ex:q.ex,why:q.why,opts:q.opts,cs:q.cs,multi:q.multi,d:q.d,gen:true,hard:!!q.hard},{sel:base.sel,flag:base.flag,strike:base.strike})};
  return Object.assign({t:"w",key:q.key,opts:q.opts,cs:q.cs},base)}
const TASK_T={nl:"nl",cl:"cl",lab:"lab",sim:"sim"};
/* an update may have reworded an option since the exam was paused: each old text then gets the new one of its kind, right or wrong */
function fitOpts(b,opts,cs){const now=[].concat(b.c),left=[now,b.w].map(T=>T.filter(t=>!opts.includes(t)));return opts.map((t,i)=>now.includes(t)||b.w.includes(t)?t:left[cs.includes(i)?0:1].shift()||t)}
function restoreMockQ(o){if(!o||typeof o!=="object")return null;const arr=x=>Array.isArray(x)?x:[];let q=null;
  if(TASK_T[o.t]){const K=TASK[TASK_T[o.t]];try{q=K&&K.unpack(o)}catch(e){q=null}if(q)q.flag=!!o.flag}
  else if(o.t==="g"&&o.q&&Array.isArray(o.q.opts)&&Array.isArray(o.q.cs))q=Object.assign({},o.q,{answered:false,sel:arr(o.q.sel),strike:arr(o.q.strike),flag:!!o.q.flag});
  else if(o.t==="w"){const b=QBY[o.key];if(!b||!Array.isArray(o.opts)||!Array.isArray(o.cs))return null;q=Object.assign({},b,{opts:fitOpts(b,o.opts,o.cs),cs:o.cs,multi:o.cs.length>1,d:domOf(b.obj),answered:false,sel:arr(o.sel),strike:arr(o.strike),flag:!!o.flag})}
  if(q){q.secs=+o.secs||0;if(Array.isArray(o.first))q.first=o.first}
  return q}
function saveMock(){if(!R||R.kind!=="mock"||R.finished||R.graded)return;const rem=R.deadline!=null?Math.max(0,R.deadline-Date.now()):null;if(rem===0)return;
  try{localStorage.setItem(MOCK_SAVE,JSON.stringify({v:1,savedAt:Date.now(),i:R.i,rem,form:R.form,total:R.total,notes:R.notes||"",qs:R.qs.map(serializeMockQ)}))}catch(e){}}
function clearMock(){try{localStorage.removeItem(MOCK_SAVE)}catch(e){}}
function loadMock(){try{const d=JSON.parse(localStorage.getItem(MOCK_SAVE)||"null");if(!d||d.v!==1||!Array.isArray(d.qs)||!d.qs.length)return null;if(d.rem!=null&&(!Number.isFinite(d.rem)||d.rem<=0))return null;return d}catch(e){return null}}
const hasSavedMock=()=>!!loadMock();
function savedMockSummary(){const d=loadMock();if(!d)return null;return {answered:d.qs.map(restoreMockQ).filter(Boolean).filter(qDone).length,total:d.qs.length,rem:d.rem,form:d.form||"full"}}
function resumeMock(){const d=loadMock();if(!d){toast("There's no paused exam to resume.");return mockHub()}
  const qs=d.qs.map(restoreMockQ).filter(Boolean);if(!qs.length){clearMock();toast("The paused exam couldn't be read.","warn");return mockHub()}
  const F=(MOCK_FORM[d.form]||MOCK_FORM.full)();return launch({kind:"mock",form:d.form||"full",name:F.name,nav:true,i:clamp(d.i||0,0,qs.length-1),deadline:d.rem!=null?Date.now()+d.rem:null,total:d.total||F.min*60,notes:d.notes||"",report:mockReport,go:"mockHub()",resumed:true},qs)}
function discardMock(){clearMock();stopTimer();R=null;mockHub();toast("The paused exam is gone")}

/* ---------- the page before the exam ---------- */
function mockHub(){const p=savedMockSummary(),ex=S.exams.filter(e=>e.k==="mock"),est=passEst(),dl=daysLeft();
  view(`${pageHead("Mock Exam",`${EXAM.questions} questions in ${EXAM.minutes} minutes, weighted like ${EXAM.code}. No feedback until you hand it in.`,{back:["Practice","playHub()"]})}
   ${p?`<section class="res paused"><h2>Paused exam</h2><p>${p.answered} of ${p.total} answered${p.rem!=null?`, ${mmss(p.rem/1000)} left on the clock`:""}.</p><div class="row"><button class="btn" onclick="resumeMock()">Resume</button><button class="btn ghost" onclick="askFirst('Discard this exam?','Your answers in it will be lost.','Discard','closeModal();discardMock()',true)">Discard</button></div></section>`:""}
   <div class="rows">${rowBtn({icon:"mock",t:"Full exam",d:`${EXAM.questions} questions, ${EXAM.minutes} minutes, 3 hands-on tasks`,go:p?"mockOver('full')":"startRound('mock')",cls:"hot"})}${rowBtn({icon:"clock",t:"Half exam",d:`${Math.round(EXAM.questions/2)} questions, ${Math.round(EXAM.minutes/2)} minutes, 2 hands-on tasks`,go:p?"mockOver('half')":"startRound('mock','half')"})}${rowBtn({icon:"pbq",t:"Hands-on tasks only",d:"6 tasks in 30 minutes",go:"startRound('tasks')"})}</div>
   <h2>How to use your time</h2><ul class="tips"><li>Tasks come first and take longest. Flag one that stalls you and come back to it.</li><li>That leaves about ${Math.round((EXAM.minutes-18)*60/(EXAM.questions-3))} seconds per question.</li><li>Tap an answer you've ruled out with the cross-out tool. Never leave a question empty.</li><li>You can leave at any time. The clock stops until you're back.</li></ul>
   ${ex.length?`<h2>Your mock exams</h2>${examChart(ex.slice(-12))}`:""}
   ${est?`<p class="lead">From your last results, about a ${est.p}% chance of passing today${dl!=null&&dl>=0?`, with ${plural(dl,"day")} to go`:""}.</p>`:`<p class="lead">Two results are enough for a pass estimate.</p>`}`,{tab:"practice",nav:["mockHub"]})}
function mockOver(form){askFirst("Start a new exam?","The paused exam will be replaced.","Start new",`closeModal();startRound('mock','${form}')`,true)}

/* ---------- the score report ---------- */
const mockChanged=q=>!q.pbq&&q.first&&q.pick&&q.pick.length&&q.first.join()!==q.pick.join();
LAST.mock=r=>{const {pct,pass}=r.res,sc=scaled(pct),X=v=>((v-100)/8).toFixed(1)+"%";
  return `<div class="res-n"><b class="big num">${sc}</b><span class="${pass?"good":"bad"}">${ic(pass?"check":"x")}${pass?"Pass":"Not yet"}</span></div>
   <div class="scale" role="img" aria-label="Your score ${sc} on a scale from 100 to 900, pass line ${EXAM.pass}"><i class="sc-f ${pass?"g":"a"}" style="width:${X(sc)}"></i><i class="sc-p" style="left:${X(EXAM.pass)}"></i><span style="left:0">100</span><span class="pl" style="left:${X(EXAM.pass)}">pass ${EXAM.pass}</span><span style="left:100%">900</span></div>
   <p class="note">${pct}% of the points. The scaled score is an estimate: CompTIA doesn't publish its formula.</p>`};
LAST.tasks=r=>`<div class="res-n"><b class="big num">${r.res.pct}%</b><span>of the points</span></div>`;
function mockReport(){const r=this,D=Object.entries(DOMS).map(([d,v])=>{const Q=r.qs.filter(q=>q.d==d),c=Q.reduce((t,q)=>t+credit(q),0);return Q.length?[d,v[0],v[1],Math.round(100*c/Q.length),Q.length]:null}).filter(Boolean);
  const used=r.qs.reduce((t,q)=>t+(q.secs||0),0),wr=r.qs.filter(q=>!q.pbq),avg=wr.length?wr.reduce((t,q)=>t+(q.secs||0),0)/wr.length:0,slow=r.qs.map((q,i)=>[q,i]).filter(([q])=>(q.secs||0)>Math.max(90,avg*2)&&!q.pbq).sort((a,b)=>b[0].secs-a[0].secs).slice(0,3);
  const ch=r.qs.filter(mockChanged),up=ch.filter(q=>q.ok).length,down=ch.filter(q=>!q.ok&&q.first.join()===q.cs.join()).length,left=r.deadline&&!r.timedOut?Math.max(0,(r.deadline-Date.now())/1000):0;
  const low=D.slice().sort((a,b)=>(a[3]-b[3])||(b[2]-a[2]))[0],need=Math.round(passPct());
  return `<h2>By domain</h2><div class="dbars">${D.map(([d,n,w,p,q])=>`<button class="db" onclick="PF.dom='${d}';PF.obj='';practiceSetup()"><span class="db-n">${esc(n)}</span><span class="db-v num">${p}%</span><span class="db-b"><i class="${p>=need?"g":p>=need-20?"a":"r"}" style="width:${p}%"></i><u style="left:${need}%"></u></span><small>${plural(q,"question")}, ${w}% of the exam</small></button>`).join("")}</div>
   <p class="note">The line marks ${need}%, the pass mark. ${low&&low[3]<need?`${esc(low[1])} would raise your score the most.`:"Every domain is above it."}</p>
   ${used>30?`<h2>Pace</h2><p>${Math.round(avg)} seconds per question on average${left>60?`, and ${mmss(left)} left over`:""}.${slow.length?` Slowest: ${slow.map(([q,i])=>`question ${i+1} (${mmss(q.secs)})`).join(", ")}.`:""}</p>${paceChart(r)}`:""}
   ${ch.length?`<h2>Changed answers</h2><p>You changed ${plural(ch.length,"answer")}: ${up} ended up right${down?`, and ${down} had been right before`:""}. ${up>=down?"Changing an answer when you had a reason paid off.":"Next time, change an answer only when you find a concrete reason."}</p>`:""}`}
/* one bar per question in exam order, so a rush at the end is easy to see */
function paceChart(r){const max=Math.max(60,...r.qs.filter(q=>!q.pbq).map(q=>q.secs||0));
  return `<div class="pace" role="img" aria-label="Seconds spent on each question">${r.qs.map((q,i)=>`<i class="${q.pbq?"t":q.ok?"g":"r"}" style="height:${Math.max(3,Math.min(100,(q.secs||0)/max*100))}%" data-tip="Question ${i+1}: ${mmss(q.secs||0)}, ${q.pbq?Math.round((q.credit||0)*100)+"% credit":q.ok?"right":"wrong"}"></i>`).join("")}</div><p class="key"><span><i class="led g"></i>right</span><span><i class="led r"></i>wrong</span><span><i class="led n"></i>task</span></p>`}
