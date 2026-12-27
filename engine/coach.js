/* =====================================================================
   COACH — what to do today. Builds a short plan from your exam date, your
   review pile, your weak objectives and what you haven't seen, and ticks
   things off as you do them.
   ===================================================================== */
KIND.coach=()=>{const w=coachWeak(3);let qs=[];w.forEach(x=>{const pool=poolFor({obj:x.o}),un=shuffle(pool.filter(q=>!S.seen[q.key])),old=shuffle(pool.filter(q=>S.seen[q.key]));qs=qs.concat(un.slice(0,2),old,un.slice(2)).slice(0,qs.length+4)});
  qs=qs.map(mk);const used=new Set(qs.map(q=>q.key));while(qs.length<12){const q=genQ({},used);useQ(used,q);qs.push(q)}
  return launch({kind:"coach",name:"Coached round",go:"startRound('coach')",was:Object.fromEntries(w.map(x=>[x.o,x.p])),report:coachReport},shuffle(qs).slice(0,12))};
on("round:end",({r})=>{if(r.kind==="coach"){S.coachN++;award("coached");qev("coach",1)}});
/* how the three objectives moved */
function coachReport(){const r=this;return `<h2>Your three weak spots</h2><div class="rows">${Object.entries(r.was).map(([o,p])=>{const now=objStat(o).p,d=p==null||now==null?null:Math.round((now-p)*100);return rowBtn({lead:`<i class="led ${ledOf(now)}"></i>`,t:`${o} ${esc(OBJ_T[o])}`,d:p==null?"First answers on this one":d>0?`Up ${d} points overall`:d<0?`Down ${-d} points overall`:"Unchanged overall",m:now==null?"":Math.round(now*100)+"%",mc:ledOf(now),go:`objSheet('${o}')`,cls:"slim"})}).join("")}</div>`}

/* ---------- today's plan ---------- */
/* the objective to read next: a weak one you've tried, otherwise the next in order */
function nextLesson(){const w=coachWeak(8).find(x=>x.a>=5&&x.p<.6&&!S.studied[x.o]);if(w)return w.o;const n=OBJS.find(([o])=>!S.studied[o]);return n?n[0]:weakest()}
const readParts=o=>(S.read[o]||[]).length;
/* something to do with your hands, a different kind each day */
function nextHandsOn(){const wk=coachWeak(OBJS.length).map(x=>x.o),rank=L=>L.sort((a,b)=>wk.indexOf(a.obj)-wk.indexOf(b.obj))[0],C=rank(CASES.filter(c=>!S.cases[c.id])),M=rank(EXAM.sims.filter(s=>!(S.simBest[s.id]>=80))),T=typeof labTodo==="function"?rank(labTodo()):null,P=[];
  if(T)P.push({t:plain(T.title),d:"Hands-on lab",go:`startLab('${T.id}')`,icon:"labs"});if(C)P.push({t:C.title,d:"Troubleshooting case",go:`startCase('${C.id}')`,icon:"cases"});if(M)P.push({t:M.title,d:"Sim Lab task",go:`startSim('${M.id}')`,icon:"pbq"});
  return P.length?P[Math.floor(seeded("hands"+dayKey())()*P.length)]:null}
const lastMock=()=>{const e=S.exams.filter(x=>x.k==="mock").pop();return e?Math.floor((Date.now()-e.t)/DAY):null};
/* how many questions a day it takes to see the whole bank before the exam */
function paceGoal(){const un=WRITTEN.length-seenCount(),dl=daysLeft();return dl!=null&&dl>1?clamp(Math.ceil(un/Math.max(1,dl-3)/5)*5,15,60):15}
function dayPlan(){const L=today(),dl=daysLeft(),due=missDueN(),P=[],goal=paceGoal();
  if(dl===0)return [{id:"cram",icon:"cram",t:"Skim the Cram Sheet",d:"Exam day. Nothing new today, just the things you know you mix up.",go:"cramSheet()",n:0,g:1,min:20}];
  if(due||L.r)P.push({id:"rev",icon:"review",t:due?`Clear ${plural(due,"review")}`:"Reviews cleared",d:"Questions you missed that are due again",go:`startRound('review',{n:${clamp(due,1,20)}})`,n:L.r||0,g:Math.max(1,(L.r||0)+Math.min(due,20)),min:Math.ceil(due*.7)});
  P.push({id:"ses",icon:"bolt",t:`Answer ${goal} questions`,d:"Start today's session: 15 at a time, weak and new ones first",go:"startRound('smart')",n:L.a||0,g:goal,min:goal});
  const fd=fcDueAll(),fl=L.f||0;P.push({id:"fc",icon:"cards",t:fd&&!fl?`Go through ${plural(Math.min(fd,20),"card")}`:"Flashcards",d:fd?`${fd} due now`:"A few new cards",go:"startFC('due')",n:fl,g:10,min:5});
  if(dl!==1){const o=nextLesson();P.push({id:"les",icon:"learn",t:`Read ${o} ${OBJ_T[o]}`,d:readParts(o)?"Pick up where you stopped":S.studied[o]?"Your weakest objective, worth a second read":"The next lesson for you",go:`studyObj('${o}')`,n:L.s||0,g:1,min:10})}
  const h=nextHandsOn();if(h||L.l)P.push({id:"lab",icon:h?h.icon:"labs",t:h?h.t:"Hands-on",d:h?h.d:"Done for today",go:h?h.go:"labList()",n:L.l||0,g:1,min:10});
  const lm=lastMock(),mockDay=dl!=null?dl>1&&dl<=28&&(lm==null||lm>=6):(pct0(seenCount(),WRITTEN.length)>=50&&(lm==null||lm>=14));
  if(mockDay||(L.e&&lm===0))P.push({id:"mock",icon:"mock",t:"Take a mock exam",d:lm==null?"Your first one shows where you stand":`The last one was ${plural(lm,"day")} ago`,go:"mockHub()",n:lm===0?1:0,g:1,min:EXAM.minutes});
  if(dl===1)P.push({id:"cram",icon:"cram",t:"Read the Cram Sheet",d:"Light day before the exam. Stop early and sleep.",go:"cramSheet()",n:0,g:1,min:20});
  return P}
const planDone=p=>p.n>=p.g;
const planRow=p=>rowBtn({lead:`<span class="tick ${planDone(p)?"on":""}">${ic(planDone(p)?"check":p.icon)}</span>`,t:esc(p.t),d:esc(p.d),go:p.go,m:planDone(p)?"done":p.g>1&&p.n?`${p.n}/${p.g}`:`${p.min} min`,mc:planDone(p)?"g":"",cls:planDone(p)?"isdone":""});
/* the last seven days, one bar a day */
function weekStrip(){const D=Array.from({length:7},(_,i)=>{const k=dayKey(Date.now()-(6-i)*DAY),l=S.log[k]||{};return {k,a:l.a||0,on:!!(l.a||l.f||l.l||l.s||l.e)}}),max=Math.max(20,...D.map(d=>d.a));
  return `<div class="week" role="img" aria-label="Answers in the last seven days: ${D.map(d=>d.a).join(", ")}">${D.map((d,i)=>`<div class="${d.on?"on":""} ${i===6?"now":""}" data-tip="${dayName(d.k)}: ${plural(d.a,"answer")}"><span><i style="height:${d.a?Math.max(8,d.a/max*100):0}%"></i></span><b>${dayDate(d.k).toLocaleDateString("en-US",{weekday:"narrow"})}</b></div>`).join("")}</div>`}
function paceLine(){const un=WRITTEN.length-seenCount(),dl=daysLeft(),L=[];for(let i=0;i<14;i++){const x=S.log[dayKey(Date.now()-i*DAY)];if(x&&x.a)L.push(x.a)}
  if(!un)return "You've seen every question in the bank. Now it's about the ones you missed.";
  const avg=L.length?L.reduce((a,b)=>a+b,0)/L.length:0;if(L.length<2||avg<3)return dl!=null&&dl>1?`${un} questions are still new to you. At ${paceGoal()} a day you'd see them all in time.`:`${un} questions are still new to you.`;
  const days=Math.ceil(un/avg);return `You answer about ${Math.round(avg)} a day when you study. At that pace you'd have seen all ${WRITTEN.length} in ${plural(days,"day")}${dl!=null&&dl>0?days<=dl?", in time for the exam.":`, but the exam is in ${dl}. Aim for ${paceGoal()} a day.`:"."}`}
/* one thing to do about a weak objective */
function coachStep(x){if(!x.a)return ["Read the lesson",`studyObj('${x.o}')`,"You haven't tried it yet, so start with the lesson."];if(x.p<.6){const half=tutorHalf(x.o),drill=S.tut[x.o]&&!half;return [drill?"Practice 10":half?"Finish the Tutor lesson":"Take the Tutor lesson",drill?`startRound('obj','${x.o}')`:`tutorStart('${x.o}')`,`${Math.round(x.p*100)}% of ${plural(x.a,"answer")}. The ideas aren't settled yet.`]}
  return ["Practice 10",`startRound('obj','${x.o}')`,`${Math.round(x.p*100)}% of ${plural(x.a,"answer")}. ${x.a<8?"Too few answers to be sure.":"Close, it needs more repetition."}`]}
function coachHome(){const P=dayPlan(),dn=P.filter(planDone).length,dl=daysLeft(),rp=readiness().pct,est=passEst(),W=coachWeak(3),nx=P.find(p=>!planDone(p));
  view(`${pageHead("Coach",dl==null?"Set your exam date and the plan paces itself to it.":dl>1?`${dl} days until your exam.`:dl===1?"Your exam is tomorrow.":dl===0?"Good luck today.":"Your exam date has passed. Set the next one?",{back:["Practice","playHub()"],right:`<button class="btn ghost sm" onclick="setExamAsk('coachHome()')">${dl==null?"Set exam date":"Change date"}</button>`})}
   <h2>Today${dn?`<span class="h-n">${dn} of ${P.length} done</span>`:""}</h2><div class="rows">${P.map(planRow).join("")}</div>
   <h2>Your last seven days</h2>${weekStrip()}<p class="note">${paceLine()}</p>
   <h2>Work on these three</h2><div class="weak">${W.map(x=>{const [l,go,why]=coachStep(x);return `<div class="wk"><i class="led ${ledOf(x.p)}"></i><div><b>${x.o} ${esc(x.t)}</b><p>${why}</p></div><div class="wk-b"><button class="btn ghost sm" onclick="${go}">${l}</button><button class="ib" onclick="objSheet('${x.o}')" aria-label="Everything for ${x.o}">${ic("more")}</button></div></div>`}).join("")}</div>
   <div class="rows">${rowBtn({icon:"coach",t:"Coached round (12 questions)",d:"Built from these three objectives",go:"startRound('coach')",cls:"hot"})}</div>
   <h2>Everything you know so far</h2>${patchPanel()}${panelKey()}
   <p class="note">${rp==null?"Answer 10 questions in a domain to get a readiness score.":`Readiness ${rp}%: your accuracy weighted like the exam. Aim for 80%.`}${est?` Your last exams suggest a ${est.p}% chance of passing.`:""}</p>
   ${nx?`<div class="actbar"><span class="hint">${dn?"Next up":"Start here"}</span><button class="btn" onclick="${nx.go}">${esc(nx.t.length>30?nx.t.slice(0,28)+"…":nx.t)}</button></div>`:""}`,{tab:"practice",nav:["coachHome"]})}
