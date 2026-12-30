/* =====================================================================
   PRACTICE — the Practice tab, question practice by topic, saved questions,
   Review (missed questions on a schedule), the Daily Challenge with its
   calendar, and Custom Games with saved presets.
   ===================================================================== */

/* ---------- the Practice tab ---------- */
function playHub(){const due=missDueN(),dd=S.dchal.last===dayKey(),ds=dailyStreak(),p=savedMockSummary(),bm=bestExam("mock"),won=Object.keys(DOMS).filter(d=>S.bosses[d]).length,cs=EXAM.cases||[],sims=EXAM.sims.filter(s=>S.simBest[s.id]!=null).length,top=Object.values(S.best).length;
  view(`${pageHead("Practice")}
   <div class="rows">${rowBtn({icon:"bolt",t:"Start today's session",d:`15 questions: ${due?`${Math.min(6,due)} due from Review, then `:""}your weak spots and some new ones`,go:"startRound('smart')",cls:"hot"})}</div>
   <h2>Questions</h2><div class="rows two">${rowBtn({icon:"practice",t:"Practice questions",d:"Pick your topics and a kind of question",go:"practiceSetup()",m:pct0(seenCount(),WRITTEN.length)+"% seen"})}
    ${rowBtn({icon:"review",t:"Review",d:"What you missed, on a schedule",go:"reviewHub()",m:due?due+" due":S.miss.length?"none due":"",mc:due?"a":""})}
    ${rowBtn({icon:"cal",t:"Daily Challenge",d:"The same 10 questions for everyone",go:"dailyHub()",m:dd?"done":ds?plural(ds,"day"):"new",mc:dd?"g":""})}
    ${rowBtn({icon:"coach",t:"Coach",d:"A plan for today, up to your exam",go:"coachHome()"})}</div>
   <h2>Hands-on</h2><div class="rows two">${rowBtn({icon:"pbq",t:"Sim Lab",d:"Match, sort and order, like the exam's PBQs",go:"simList()",m:`${sims}/${EXAM.sims.length}`})}
    ${cs.length?rowBtn({icon:"cases",t:"Troubleshooting Cases",d:"Work a ticket one decision at a time",go:"caseList()",m:`${cs.filter(c=>S.cases[c.id]).length}/${cs.length}`}):""}</div>
   <h2>Games</h2><div class="rows two">${rowBtn({icon:"clock",t:"Rapid Fire",d:"Seven short games against the clock",go:"rapidHub()",m:top?`${top}/7 played`:""})}
    ${rowBtn({icon:"boss",t:"Boss Gauntlet",d:"A boss for every domain, then the final one",go:"bossHub()",m:`${won}/${Object.keys(DOMS).length}`})}</div>
   <h2>Test yourself</h2><div class="rows two">${rowBtn({icon:"mock",t:"Mock Exam",d:p?`Paused at ${p.answered} of ${p.total}`:`${EXAM.questions} questions, ${EXAM.minutes} minutes`,go:"mockHub()",m:p?"resume":bm!=null?`best ${bm}%`:"",mc:p?"a":""})}
    ${rowBtn({icon:"custom",t:"Custom Game",d:"Your own mix of topics, timers and rules",go:"customSetup()"})}</div>`,{tab:"practice",nav:["playHub"]})}

/* ---------- question practice: topic, kind, how many ---------- */
let PF={objs:[],drills:true,type:"mixed",n:0};
/* the patch panel as a picker: any number of ports and domains. Nothing picked means everything */
function pickPanel(){const L=PF.objs,whole=!L.length||L.length===OBJS.length,W=wholeDoms(L);return `<div class="pp pick"><button class="pp-all ${whole?"on":""}" aria-pressed="${whole}" onclick="pfAll()">Everything</button>
  ${Object.entries(DOMS).map(([d,v])=>{const on=W.includes(d);return `<div class="pp-row ${on?"on":""}"><button class="pp-h" aria-pressed="${on}" onclick="pfDom('${d}')"><span>${esc(v[0])}</span><span class="num">${v[1]}% of the exam</span></button><div class="ports">${objsOf(d).map(([o])=>{const s=L.includes(o);return port(o,`pfTopic('${o}')`).replace('class="port ',`aria-pressed="${s}" class="port ${s?"sel ":""}`)}).join("")}</div></div>`}).join("")}</div>`}
/* a new list each time: a running round keeps the one it started with */
function pfPick(L){PF.objs=OBJS.map(([o])=>o).filter(o=>L.includes(o));practiceSetup(true)}
function pfAll(){pfPick([])}
function pfTopic(o){pfPick(PF.objs.includes(o)?PF.objs.filter(x=>x!==o):PF.objs.concat(o))}
function pfDom(d){const D=objsOf(d).map(([o])=>o);pfPick(D.every(o=>PF.objs.includes(o))?PF.objs.filter(o=>!D.includes(o)):PF.objs.concat(D))}
/* open the page with just one domain picked */
function pfOnly(d){PF.objs=objsOf(d).map(([o])=>o);practiceSetup()}
function pfName(){const L=PF.objs,W=wholeDoms(L);return !L.length||L.length===OBJS.length?"Every topic":L.length===1?`${L[0]} ${esc(OBJ_T[L[0]])}`:W.length===1&&objsOf(W[0]).length===L.length?esc(domName(W[0])):L.length<5?`Topics ${L.slice(0,-1).join(", ")} and ${L[L.length-1]}`:`${L.length} topics`}
function practiceSetup(stay){const f=t=>poolFor(Object.assign({},PF,{type:t})).length,fit=drillsFit(PF);if(PF.type==="drills"&&!fit)PF.type="mixed";
  const n=poolFor(PF).length,sc=seenCount(),some=PF.objs.length&&PF.objs.length<OBJS.length,labs=some?allLabs().filter(L=>[L.obj,...L.also].some(o=>PF.objs.includes(o))):[],what=pfName(),DD=drillDomsOf(PF),from=DD&&DD.length&&PF.objs.some(o=>!DD.includes(String(domOf(o))))?` Drills come from ${DD.map(d=>esc(domName(d))).join(" and ")}.`:"";
  const T=[["mixed",fit?"Everything":"All questions"],["unseen",`Unseen only (${f("unseen")})`],["exam",`Exam-style only (${f("exam")})`],["bookmarked",`Saved (${f("bookmarked")})`]].concat(fit?[["written","No quick drills"],["drills","Only quick drills"]]:[]);
  const note={mixed:fit?"Written questions with a few quick drills on ports, terms and tools.":"Written questions.",unseen:"Questions you haven't had yet.",exam:"Exhibits and \"choose two\", the ones that take longer on the real exam.",bookmarked:"The questions you saved with the star.",written:"Written questions only.",drills:"Generated recall drills from the exam's lists. They never run out."}[PF.type];
  view(`${pageHead("Practice questions",`Bank coverage: ${sc} of ${WRITTEN.length} questions seen.`,{back:["Practice","playHub()"]})}${meter(pct0(sc,WRITTEN.length),"thin")}
   <h2>Topics</h2><p class="note">Pick as many as you like. Tap a domain's name for all of its topics.</p>${pickPanel()}
   <h2>Question type</h2>${chipSet(T,v=>PF.type===v,v=>`PF.type='${v}';practiceSetup(true)`)}<p class="note">${note}${["mixed","drills"].includes(PF.type)?from:""}</p>
   <h2>How many</h2>${seg("How many",[[0,"Until I stop"],[10,"10"],[20,"20"],[40,"40"]],PF.n||0,v=>`PF.n=${v};practiceSetup(true)`)}
   ${labs.length?`<h2>Labs for this selection</h2><div class="rows">${labs.slice(0,4).map(L=>rowBtn({icon:"labs",t:esc(plain(L.title)),d:`Objective ${L.obj}`,go:`startLab('${L.id}')`,cls:"slim"})).join("")}</div>`:""}
   <div class="actbar"><span class="hint"><b>${what}</b><br>${PF.type==="drills"?"unlimited drills":plural(n,"question")}</span><button class="btn" onclick="pfStart()" ${n||PF.type==="drills"?"":"disabled"}>Start</button></div>`,{tab:"practice",nav:["practiceSetup"],stay,keys:e=>{if(e.key==="Enter"&&!typing(e))pfStart()}})}
function pfStart(){startRound(PF.n?"quick":"practice",Object.assign({},PF))}
on("round:end",({r,n,pct})=>{if(r.kind==="quick"&&r.f&&r.f.type==="exam"&&n===10&&pct===100)award("hardcore")});

/* ---------- Review: missed questions on a schedule ---------- */
KIND.review=a=>{a=a||{};const pile=a.obj?S.miss.filter(m=>QBY[m.key]&&QBY[m.key].obj===a.obj):S.miss,d=missPick(a.n||10,pile);if(!d.length){toast("Nothing to review yet. Missed questions land here.");return reviewHub()}
  return launch({kind:"review",name:a.obj?`Review ${a.obj}`:"Review",go:"reviewHub()"},d.map(fromMiss))};
let RVQ=12;
function reviewHub(stay){const now=Date.now(),P=S.miss,due=P.filter(m=>isDue(m,now)),by={};P.forEach(m=>{const q=QBY[m.key];if(q)(by[q.obj]=by[q.obj]||[]).push(m)});if(!stay)RVQ=12;
  const step=[["New misses",P.filter(m=>m.box===0).length],["Right once",P.filter(m=>m.box===1).length],["Right twice",P.filter(m=>m.box===2).length]],in1=P.filter(m=>!isDue(m,now)&&m.due<=now+DAY).length,rest=P.length-due.length-in1;
  const objs=Object.keys(by).sort((a,b)=>by[b].length-by[a].length),list=P.slice().sort((a,b)=>a.due-b.due).filter(m=>QBY[m.key]);
  view(`${pageHead("Review",P.length?`${due.length?`${plural(due.length,"question")} due now.`:"Nothing is due right now."}${in1?` ${in1} more within a day.`:""}${rest>0?` ${rest} later.`:""}`:"",{back:["Practice","playHub()"]})}
   ${P.length?`<div class="steps3">${step.map(([l,n],i)=>`<div class="${n?"on":""}"><b class="num">${n}</b><span>${l}</span><small>${["due at once","comes back after 1 day","comes back after 3 days"][i]}</small></div>`).join("")}</div>
   <p class="note">Get a question right three times, each time after a longer break, and it leaves the pile. A miss starts it over.</p>
   <h2>By objective</h2><div class="rows">${objs.slice(0,8).map(o=>{const d=by[o].filter(m=>isDue(m,now)).length;return rowBtn({lead:`<i class="led ${ledOf(objStat(o).p)}"></i>`,t:`${o} ${esc(OBJ_T[o])}`,d:`${plural(by[o].length,"question")} in the pile`,m:d?d+" due":"",mc:"a",go:`startRound('review',{obj:'${o}',n:20})`,cls:"slim"})}).join("")}</div>
   <h2>In the pile</h2><div class="rvs">${list.slice(0,RVQ).map(m=>pileRow(m,now)).join("")}${list.length>RVQ?`<button class="btn ghost" onclick="RVQ+=30;reviewHub(true)">Show ${list.length-RVQ} more</button>`:""}</div>
   <div class="actbar"><span class="hint">${due.length?"Oldest first":"You can review ahead of time"}</span>${due.length>10?`<button class="btn ghost" onclick="startRound('review',{n:${due.length}})">All ${due.length}</button>`:""}<button class="btn" onclick="startRound('review')">Review ${Math.min(10,due.length||P.length)}</button></div>`
   :`<div class="empty">${ic("review")}<p>Nothing here yet. When you miss a question or guess one right, it lands here and comes back until it sticks.</p><button class="btn" onclick="startRound('smart')">Start today's session</button></div>`}`,{tab:"practice",nav:["reviewHub"],stay})}
const whenDue=(m,now)=>isDue(m,now)?"due":m.due-now<DAY?"within a day":`in ${Math.ceil((m.due-now)/DAY)} days`;
function pileRow(m,now){const q=QBY[m.key];return `<details class="rv"><summary><i class="led ${["r","a","g"][m.box]||""}"></i><span class="rv-q">${esc(plain(q.prompt))}</span><span class="rv-o">${whenDue(m,now)}</span></summary><div class="rv-b">${promptHtml({prompt:q.prompt,cs:[].concat(q.c),multi:Array.isArray(q.c)},"sm")}${exhibitHtml(q)}<details class="fold"><summary>Show the answer</summary><p><b>${[].concat(q.c).join(" and ")}</b></p><p>${q.ex}</p></details><div class="qlinks"><button class="lk" onclick="lessonPeek('${q.obj}')">${ic("learn")}Notes for ${q.obj}</button><button class="lk" onclick="pileDrop('${m.key}')">${ic("x")}Take it out</button></div></div></details>`}
function pileDrop(k){S.miss=S.miss.filter(m=>m.key!==k);save();toast("Taken out of Review");reviewHub(true)}

/* ---------- Daily Challenge ---------- */
const DLOG_MAX=400;
KIND.daily=day=>{const t=dayKey(),d=day||t;return launch({kind:"daily",name:d===t?"Daily Challenge":`Daily, ${dayName(d)}`,day:d,go:"dailyHub()",report:dailyReport},dailyQs(d))};
const dayDate=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const dayName=k=>dayDate(k).toLocaleDateString("en-US",{month:"short",day:"numeric"});
on("round:end",({r})=>{if(r.kind!=="daily"||r.qs.some(q=>!q.answered))return;const t=dayKey(),day=r.day||t,first=day===t&&S.dchal.last!==t;
  if(!S.dlog[day]){S.dlog[day]=r.qs.map(q=>q.ok?1:0).join("");const k=Object.keys(S.dlog);if(k.length>DLOG_MAX)k.sort().slice(0,k.length-DLOG_MAX).forEach(x=>delete S.dlog[x])}
  if(!first)return;const D=S.dchal;D.streak=D.last===dayKey(Date.now()-DAY)?D.streak+1:1;D.best=Math.max(D.best,D.streak);D.last=t;addXp(50);if(D.streak>=3)award("daily3");
  r.lines=[`Daily streak: ${plural(D.streak,"day")}, and +50 bonus XP.`];qev("daily",1)});
const dlogScore=s=>[...s].filter(c=>c==="1").length;
const dailyText=day=>{const s=S.dlog[day]||"",t=day===dayKey();return `${EXAM.code} daily, ${dayName(day)}: ${dlogScore(s)}/10\n${[...s].map(c=>c==="1"?"🟩":"🟥").join("")}${t&&dailyStreak()>1?`\n${dailyStreak()} days in a row`:""}`};
function dailyReport(){const d=this.day||dayKey();return S.dlog[d]?`<div class="share"><div>${leds([...S.dlog[d]].map(c=>c==="1"?"g":"r"),`${dlogScore(S.dlog[d])} of 10`)}</div><button class="btn ghost" onclick="dailyShare('${d}')">${ic("share")}Copy result</button></div>`:""}
function dailyShare(d){const t=dailyText(d),bad=()=>sheet("Your result",`<p>Copy this text. It doesn't give anything away.</p><textarea class="ans" rows="4" readonly onfocus="this.select()">${esc(t)}</textarea>`);
  try{navigator.clipboard.writeText(t).then(()=>toast("Copied, without spoilers"),bad)}catch(e){bad()}}
let DCAL=0;
function dailyHub(off,stay){DCAL=off||0;const now=new Date(),M=new Date(now.getFullYear(),now.getMonth()+DCAL,1),t=dayKey(),lead=(M.getDay()+6)%7,len=new Date(M.getFullYear(),M.getMonth()+1,0).getDate(),done=S.dchal.last===t||!!S.dlog[t],ks=Object.keys(S.dlog),avg=ks.length?ks.reduce((a,k)=>a+dlogScore(S.dlog[k]),0)/ks.length:0;
  const cells=Array(lead).fill("<span></span>").concat(Array.from({length:len},(_,i)=>{const k=dayKey(new Date(M.getFullYear(),M.getMonth(),i+1,12).getTime()),s=S.dlog[k],n=s?dlogScore(s):null,fut=k>t;
    return `<button class="cd ${n==null?"":n>=8?"g":n>=6?"a":"r"} ${k===t?"now":""}" ${fut?"disabled":""} onclick="${n!=null?`dailyDay('${k}')`:`startRound('daily','${k}')`}" aria-label="${dayName(k)}${n!=null?`, ${n} of 10`:fut?"":", not played"}"><span>${i+1}</span>${n!=null?`<b>${n}</b>`:""}</button>`})).join("");
  view(`${pageHead("Daily Challenge",done?"Today's ten are done. The next set comes at midnight.":"Ten questions, the same for everyone today. Finishing them earns 50 bonus XP.",{back:["Practice","playHub()"]})}
   <div class="stat3"><div><b class="num">${dailyStreak()}</b><span>day streak</span></div><div><b class="num">${S.dchal.best}</b><span>longest</span></div><div><b class="num">${ks.length?avg.toFixed(1):"–"}</b><span>average of 10</span></div></div>
   ${done&&S.dlog[t]?`<div class="share"><div>${leds([...S.dlog[t]].map(c=>c==="1"?"g":"r"),"Today's answers")}</div><button class="btn ghost" onclick="dailyShare('${t}')">${ic("share")}Copy result</button></div>`:""}
   <div class="cal"><div class="cal-h"><button class="ib" onclick="dailyHub(${DCAL-1},true)" aria-label="Previous month" ${DCAL<=-11?"disabled":""}>${ic("left")}</button><b>${M.toLocaleDateString("en-US",{month:"long",year:"numeric"})}</b><button class="ib" onclick="dailyHub(${DCAL+1},true)" aria-label="Next month" ${DCAL>=0?"disabled":""}>${ic("right")}</button></div>
    <div class="cal-g">${["M","T","W","T","F","S","S"].map(x=>`<i>${x}</i>`).join("")}${cells}</div></div>
   <p class="note">Missed a day? Tap it to play its ten questions. Older days don't add to the streak.</p>
   <div class="actbar"><span class="hint">${done?"Playing again is just practice":"About 8 minutes"}</span><button class="btn ${done?"ghost":""}" onclick="startRound('daily')">${done?"Play today's again":"Start today's ten"}</button></div>`,{tab:"practice",nav:["dailyHub"],stay})}
function dailyDay(k){const s=S.dlog[k];if(!s)return startRound("daily",k);sheet(dayName(k),`<div class="res-n"><b class="big num">${dlogScore(s)}/10</b></div>${leds([...s].map(c=>c==="1"?"g":"r"),`${dlogScore(s)} of 10`)}`,`<button class="btn ghost" onclick="closeModal();dailyShare('${k}')">Copy result</button><button class="btn" onclick="closeModal();startRound('daily','${k}')">Play it again</button>`)}

/* ---------- Custom Game ----------
   type: mixed | written | exam | unseen | mistakes | bookmarked | drills. fam: which kinds of drills, everything if there are none */
const ALL_DOMS=()=>Object.keys(DOMS);
let CG={doms:ALL_DOMS(),type:"mixed",n:20,qt:0,lim:0,end:false};
const PRESETS=[["Exam simulation",{doms:ALL_DOMS(),type:"written",n:EXAM.questions,qt:0,lim:EXAM.minutes,end:true}],["Quick 10 with a timer",{doms:ALL_DOMS(),type:"mixed",n:10,qt:45,lim:0,end:false}],["Mistakes only",{doms:ALL_DOMS(),type:"mistakes",n:20,qt:0,lim:0,end:false}],["Unseen 20",{doms:ALL_DOMS(),type:"unseen",n:20,qt:0,lim:0,end:false}],["Exam-style 20",{doms:ALL_DOMS(),type:"exam",n:20,qt:90,lim:0,end:false}],
  ["Drill warm-up",{doms:ALL_DOMS(),type:"drills",n:20,qt:20,lim:0,end:false}],["Acronym sprint",{doms:ALL_DOMS(),type:"drills",fam:["acr"],n:20,qt:10,lim:0,end:false}]].concat(EXAM.subnet?[["Subnetting 10",{doms:ALL_DOMS(),type:"drills",fam:["subnet"],n:10,qt:90,lim:0,end:false}]]:[]);
/* the kinds of drills this exam has */
const cgFams=()=>DRILLS.filter(([,,make])=>make(null)).map(([k,l])=>[k,l]);
const cgPool=c=>WRITTEN.filter(q=>c.doms.map(String).includes(String(domOf(q.obj)))&&(c.type!=="unseen"||!S.seen[q.key])&&(c.type!=="bookmarked"||S.bm[q.key])&&(c.type!=="exam"||q.exhibit||Array.isArray(q.c)));
function customQs(c){if(c.type==="drills"){const f=drillFamilies(null,c.fam&&c.fam.length?c.fam:null);return f.length?distinct(c.n,()=>pick(f)()):[]}
  const doms=c.doms.map(String),pool=cgPool(c);
  if(c.type==="mistakes"){const keys=new Set(pool.map(q=>q.key));return missPick(c.n,S.miss.filter(m=>keys.has(m.key))).map(fromMiss)}
  if(c.type==="unseen"||c.type==="bookmarked"||c.type==="exam")return shuffle(pool).slice(0,c.n).map(mk);
  const written=shuffle(pool),out=[],used=new Set(),drills=c.type==="mixed"&&drillFamilies(doms).length;
  while(out.length<c.n&&(written.length||drills)){const q=drills&&(!written.length||Math.random()<.25)?genDrill(doms,used):mk(written.pop());useQ(used,q);out.push(q)}
  return out}
KIND.custom=c=>{c=c||CG;const qs=customQs(c);if(!qs.length){toast("No questions match. Change the topics or the source.");return customSetup()}
  const o={kind:"custom",name:"Custom Game",custom:copyOf(c),hideObj:false};if(c.end)o.nav=true;else if(c.qt)o.qlimit=c.qt;if(c.lim){o.deadline=Date.now()+c.lim*6e4;o.total=c.lim*60}
  return launch(o,qs)};
on("round:end",({r})=>{if(r.kind==="custom"&&r.custom)CG=copyOf(r.custom)});
function customSetup(stay){const c=CG,drill=c.type==="drills",fam=c.fam&&c.fam.length?c.fam:cgFams().map(f=>f[0]),av=drill?c.n:c.type==="mistakes"?S.miss.filter(m=>QBY[m.key]&&c.doms.includes(String(domOf(QBY[m.key].obj)))).length:cgPool(c).length,n=c.type==="mixed"?c.n:Math.min(c.n,av),mins=c.lim||Math.max(1,Math.round(n*(c.qt?Math.min(c.qt,50):55)/60));
  const row=(l,h)=>`<div class="set"><span class="lbl2">${l}</span>${h}</div>`,S1=(k,items)=>seg(k,items,c[k],v=>`cgSet('${k}','${v}')`);
  view(`${pageHead("Custom Game","Set the rules, or start from a preset.",{back:["Practice","playHub()"]})}
   <div class="chips">${PRESETS.map((p,i)=>`<button class="chipt" onclick="cgPreset(${i})">${p[0]}</button>`).join("")}${S.presets.map((p,i)=>`<span class="chipt own"><button onclick="cgSaved(${i})">${esc(p.n)}</button><button onclick="cgDrop(${i})" aria-label="Delete ${esc(p.n)}">${ic("x")}</button></span>`).join("")}</div>
   ${drill?row("Kinds of drills",chipSet(cgFams(),k=>fam.includes(k),k=>`cgFam('${k}')`)):row("Topics",chipSet(Object.entries(DOMS).map(([d,v])=>[d,esc(v[0])]),d=>c.doms.includes(d),d=>`cgDom('${d}')`))}
   ${row("Questions from",chipSet([["mixed","Everything"],["written","Written only"],["exam","Exam-style"],["unseen","Unseen"],["mistakes","My mistakes"],["bookmarked","Saved"],["drills","Quick drills"]],v=>c.type===v,v=>`cgSet('type','${v}')`))}
   ${row("How many",S1("n",[5,10,20,30,60,90].map(x=>[x,x])))}
   ${row("Show answers",seg("Show answers",[[0,"After each one"],[1,"At the end"]],c.end?1:0,v=>`cgSet('end','${v}')`))}
   ${c.end?"":row("Time per question",S1("qt",[[0,"Off"],[10,"10 s"],[20,"20 s"],[45,"45 s"],[90,"90 s"]]))}
   ${row("Minutes for the whole game",S1("lim",[[0,"Off"],[15,"15"],[30,"30"],[60,"60"],[90,"90"]]))}
   <div class="actbar"><span class="hint"><b>${plural(n,"question")}</b><br>${av<c.n&&c.type!=="mixed"?`only ${av} match`:c.lim?`${c.lim} minutes on the clock`:`about ${mins} min`}</span><button class="btn ghost" onclick="cgSaveAsk()">Save</button><button class="btn" onclick="startRound('custom',CG)" ${n?"":"disabled"}>Start</button></div>`,{tab:"practice",nav:["customSetup"],stay})}
function cgSet(k,v){CG[k]=k==="type"?v:k==="end"?v==="1":+v;customSetup(true)}
function cgDom(d){CG.doms=CG.doms.includes(d)?CG.doms.filter(x=>x!==d):CG.doms.concat(d);if(!CG.doms.length)CG.doms=[d];customSetup(true)}
function cgFam(k){const A=cgFams().map(f=>f[0]),on=CG.fam&&CG.fam.length?CG.fam:A,L=on.includes(k)?on.filter(x=>x!==k):on.concat(k);CG.fam=L.length&&L.length<A.length?L:[];customSetup(true)}
function cgPreset(i){CG=copyOf(PRESETS[i][1]);customSetup(true)}
function cgSaved(i){if(S.presets[i]){CG=copyOf(S.presets[i].c);customSetup(true)}}
function cgSaveAsk(){sheet("Save these rules",`<label class="fld"><span>Name</span><input class="ans" id="cgname" maxlength="28" placeholder="Security, 20 with a timer"></label>`,`<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn" onclick="cgSave()">Save</button>`,"ask");const e=document.getElementById("cgname");if(e&&e.focus)e.focus()}
function cgSave(){const e=document.getElementById("cgname"),n=String(e&&e.value||"").trim().slice(0,28)||`${CG.n} questions`;S.presets=S.presets.filter(p=>p.n!==n).concat({n,c:copyOf(CG)}).slice(-6);save();closeModal();customSetup(true);toast("Saved")}
function cgDrop(i){S.presets.splice(i,1);save();customSetup(true)}
