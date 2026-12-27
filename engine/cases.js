/* =====================================================================
   TROUBLESHOOTING CASES — a ticket worked one decision at a time, driven by
   EXAM.cases. Every option has feedback. The ticket keeps its own notes and
   its age: a wrong turn costs the user downtime.
   Case: {id, obj, also?, icon, title, story, steps:[{q, o:[[text, good, feedback]]}], wrap, followUp?}
   Exactly one good option per step. Optional per step: m (CompTIA troubleshooting step 1–7, or the phase in EXAM.caseSteps),
   evidence (what you can see before you decide) and r (what you see after the right pick).
   followUp is the index of a written question about the same skill in a new situation.
   ===================================================================== */
/* On Call cases pair each decision with visible evidence and end with a written question */
const ON_CALL=(EXAM.cases||[]).filter(c=>Number.isInteger(c.followUp));
const OTHER_CASES=(EXAM.cases||[]).filter(c=>!Number.isInteger(c.followUp));
const CASES=ON_CALL.concat(OTHER_CASES);
/* the bar above each decision: CompTIA's troubleshooting method, or the exam's own process (Security+: incident response) */
const METH_STEPS=[""].concat(EXAM.caseSteps||["Identify the problem","Establish a theory","Test the theory","Plan of action","Implement or escalate","Verify functionality","Document findings"]);
const METH_FULL=EXAM.caseSteps?METH_STEPS:["","Identify the problem","Establish a theory of probable cause","Test the theory","Establish a plan of action","Implement the solution or escalate","Verify full system functionality","Document findings, actions and outcomes"];
const METH_NAME=EXAM.caseSteps?"Incident response process":"Troubleshooting steps";
let CS=null,CASE_F={d:"all",s:"all"};
const casesFor=o=>CASES.filter(c=>c.obj===o||(c.also||[]).includes(o));
/* minutes the user has been down: 5 per decision, 10 more for each wrong turn */
const caseAge=()=>CS.i*5+CS.miss*10;

/* ---------- the list ---------- */
const caseRow=c=>{const s=S.cases[c.id];return `<button class="rw" onclick="startCase('${c.id}')"><span class="rw-i emo">${c.icon||ic("cases")}</span><span class="rw-t"><b>${esc(c.title)}</b><small>${c.obj} ${esc(OBJ_T[c.obj])}, ${c.steps.length} decisions</small></span><span class="rw-m">${s?starsHtml(s.stars):"new"}</span></button>`};
function caseList(stay){const done=CASES.filter(c=>S.cases[c.id]).length,F=CASE_F,hit=c=>(F.d==="all"||String(domOf(c.obj))===F.d)&&(F.s==="all"||(F.s==="open"?!S.cases[c.id]:S.cases[c.id]&&S.cases[c.id].stars<3)),A=ON_CALL.filter(hit),B=OTHER_CASES.filter(hit),nx=CASES.find(c=>!S.cases[c.id]);
  view(`${pageHead("Troubleshooting Cases",`Read the ticket, decide what to do next, and see why. ${done?`${done} of ${CASES.length} closed.`:"Three stars for closing one without a wrong turn."}`,{back:["Practice","playHub()"]})}
   ${chipSet([["all","All topics"]].concat(Object.entries(DOMS).filter(([d])=>CASES.some(c=>String(domOf(c.obj))===d)).map(([d,v])=>[d,esc(v[0])])),v=>F.d===v,v=>`CASE_F.d='${v}';caseList(true)`)}
   ${seg("Show",[["all","All"],["open","Not closed"],["more","Below 3 stars"]],F.s,v=>`CASE_F.s='${v}';caseList(true)`)}
   ${A.length?`<h2>On Call</h2><p class="note">You get the evidence at each step, and a follow-up question when the ticket is closed.</p><div class="rows two">${A.map(caseRow).join("")}</div>`:""}
   ${B.length?`<h2>${A.length?"More cases":"Cases"}</h2><div class="rows two">${B.map(caseRow).join("")}</div>`:""}
   ${A.length+B.length?"":`<div class="empty">${ic("check")}<p>${F.s==="open"?"Every case here is closed.":"No cases match."}</p></div>`}
   ${nx?`<div class="actbar"><span class="hint">Next: <b>${esc(nx.title)}</b></span><button class="btn" onclick="startCase('${nx.id}')">Open ticket</button></div>`:""}`,{tab:"practice",nav:["caseList"],stay})}

/* ---------- a case ---------- */
function startCase(id){const c=CASES.find(x=>x.id===id);if(!c)return caseList();CS={c,i:0,miss:0,tried:[],order:c.steps.map(s=>shuffle(s.o.map((_,k)=>k))),log:[],bad:null,done:false,stepMiss:false};caseScreen()}
/* the seven steps of the method. The current decision's step isn't shown before the pick, because it would give the answer away */
const methBar=(m,past)=>`<ol class="meth" aria-label="${METH_NAME}">${METH_STEPS.slice(1).map((t,k)=>`<li class="${k+1===m?"now":past.includes(k+1)?"on":""}" ${k+1===m?'aria-current="step"':""} title="${METH_FULL[k+1]}"><i>${k+1}</i><span>${t}</span></li>`).join("")}</ol>`;
/* a decision that has been made: what you did, why it was right, what you saw, and why the others weren't */
const caseMade=(e,open)=>`<div class="made ${e.miss?"late":""}"><div class="vd ok" role="status"><div class="vd-h"><b>${e.miss?"Got there":"Good call"}</b>${e.m?`<small>${METH_STEPS[e.m]}</small>`:""}</div><span>${e.t}</span></div><p>${e.f}</p>${e.r?logHtml(e.r):""}<details class="fold" ${open?"open":""}><summary>Why not the others</summary>${e.no.map(([t,f])=>`<p class="wn"><b>${t}</b> ${f}</p>`).join("")}</details></div>`;
const caseNotes=L=>L.length?`<details class="fold notes"><summary>Ticket notes (${L.length})</summary><ol>${L.map(e=>`<li><small>${e.q}</small><b>${e.t}</b>${e.r?logHtml(e.r):""}</li>`).join("")}</ol></details>`:"";
function caseScreen(){const {c,i,done}=CS,st=c.steps[i],n=c.steps.length,last=CS.log[CS.log.length-1],past=c.steps.slice(0,i).map(s=>s.m),hasM=c.steps.some(s=>s.m);
  const head=`<div class="rh"><button class="ib" onclick="caseLeave()" aria-label="Back to the cases">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>${esc(c.title)}</b><span>${done?"Closed":`${i+1} of ${n}`}</span></div>${leds(c.steps.map((_,k)=>CS.log[k]?(CS.log[k].miss?"a":"g"):k===i?" now":""),done?`${n} decisions`:`Decision ${i+1} of ${n}`)}</div><span class="rh-s age" title="${EXAM.caseSteps?"Time since the ticket was opened":"How long the user has been waiting"}">${ic("clock")}<b class="num">${caseAge()} min</b></span></div>`;
  if(done)return caseClosed(head);
  focusView(`${head}${hasM?methBar(last&&last.m,past):""}
   ${last&&!CS.bad&&!CS.tried.length?caseMade(last,true):""}
   ${i?`<details class="fold"><summary>The ticket</summary><p>${c.story}</p></details>${caseNotes(CS.log.slice(0,last&&!CS.bad&&!CS.tried.length?-1:undefined))}`:`<div class="qmeta"><span class="qobj">${c.obj} ${esc(OBJ_T[c.obj])}</span></div><div class="story"><span class="emo">${c.icon||""}</span><p>${c.story}</p></div>`}
   <div class="prompt">${st.q}</div>${st.evidence?logHtml(esc(st.evidence),"Evidence"):""}
   <div class="opts">${CS.order[i].map((k,x)=>{const [t,,f]=st.o[k],bad=CS.tried.includes(k);return bad?`<div class="opt done bad" id="co${k}"><span class="k">${ic("x")}</span><span class="ot"><span class="oa">${t}</span><span class="wt">${f}</span></span></div>`:`<button class="opt" id="co${k}" onclick="casePick(${k})"><span class="k">${LET[x]}</span><span class="ot">${t}</span></button>`}).join("")}</div>
   ${CS.bad!=null?`<div class="actbar"><div class="vd no" role="status"><b>Not the best next step</b><span>10 minutes lost. Try another one.</span></div></div>`:""}`,{keys:caseKeys,nav:["caseList"],scene:"study",stay:CS.bad!=null})}
function caseKeys(e){if(typing(e)||!CS)return;if(CS.done){if(e.key==="Enter"){if(Number.isInteger(CS.c.followUp))caseFollowUp();else caseNext()}return}
  const o=CS.order[CS.i],n=+e.key>=1?+e.key-1:/^[a-f]$/i.test(e.key)?LET.indexOf(e.key.toUpperCase()):-1;if(n>=0&&n<o.length&&!CS.tried.includes(o[n]))casePick(o[n])}
function casePick(k){if(!CS||CS.done)return;const {c,i}=CS,st=c.steps[i],o=st.o[k];if(!o||CS.tried.includes(k))return;
  if(!o[1]){CS.miss++;CS.stepMiss=true;CS.tried.push(k);CS.bad=k;sfx("bad");return caseScreen()}
  record(c.obj,!CS.stepMiss);qev("ans",1);if(!CS.stepMiss)qev("ok",1);sfx("ok",i);
  CS.log.push({q:st.q,t:o[0],f:o[2]||"",r:st.r||"",miss:CS.stepMiss,m:st.m,no:st.o.filter((x,j)=>j!==k).map(x=>[x[0],x[2]||""])});CS.tried=[];CS.bad=null;CS.stepMiss=false;CS.i++;
  if(CS.i>=c.steps.length)return caseFinish();save();caseScreen()}
function caseFinish(){const {c}=CS,stars=CS.miss===0?3:CS.miss<=2?2:1,prev=S.cases[c.id];S.cases[c.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};
  if(!prev)addXp(20);CS.gain=prev?0:20;if(Object.keys(S.cases).length>=5)award("detective");CS.done=true;CS.stars=stars;logDay("l");markActive();emit("case",{id:c.id,stars});save();if(stars===3){sfx("perfect");fxBurst(60)}caseScreen()}
function caseClosed(head){const {c}=CS,best=c.steps.length*5,late=CS.log.filter(e=>e.miss),fu=Number.isInteger(c.followUp),ls=labsFor(c.obj)[0];
  focusView(`${head}<section class="res"><div class="res-n">${starsHtml(CS.stars)}<span>Ticket closed</span></div><p>${EXAM.caseSteps?"It took you":"The user waited"} <b>${caseAge()} minutes</b>${CS.miss?`. Without wrong turns it would have been ${best}.`:", the shortest time possible."}</p>${CS.gain?`<p class="res-x">+${CS.gain} XP</p>`:""}</section>
   ${caseMade(CS.log[CS.log.length-1],false)}
   <h2>Root cause and lesson</h2><div class="lesson">${c.wrap||""}</div>
   ${late.length?`<h2>Where it took longer</h2><div class="bd">${late.map(e=>`<div class="bd-r done bad"><div class="bd-l"><span>${e.q}</span></div><div class="bd-a"><b>${e.t}</b></div><p class="bd-w">${e.f}</p></div>`).join("")}</div>`:""}
   ${caseNotes(CS.log)}
   <div class="rows">${rowBtn({icon:"learn",t:`Read ${c.obj} ${esc(OBJ_T[c.obj])}`,go:`studyObj('${c.obj}')`,cls:"slim"})}${ls?rowBtn({icon:"labs",t:`Do it hands-on: ${esc(plain(ls.title))}`,go:`startLab('${ls.id}')`,cls:"slim"}):""}${rowBtn({icon:"cases",t:"All cases",go:"caseList()",cls:"slim"})}</div>
   <div class="actbar"><button class="btn ghost" onclick="caseNext()">Next case</button>${fu?`<button class="btn" onclick="caseFollowUp()">Try the follow-up</button>`:`<button class="btn" onclick="startCase('${c.id}')">Work it again</button>`}</div>`,{keys:caseKeys,nav:["caseList"],scene:"home"})}
function caseLeave(){if(CS&&!CS.done&&CS.i>0)return sheet("Leave this ticket?","<p>You'll start it from the beginning next time.</p>",`<button class="btn ghost" onclick="closeModal();CS=null;caseList()">Leave</button><button class="btn" onclick="closeModal()">Keep working</button>`,"ask");CS=null;caseList()}
function caseNext(){const i=CASES.findIndex(x=>x.id===(CS&&CS.c.id));startCase(CASES[(i+1)%CASES.length].id)}
/* the same skill in a new situation */
function caseFollowUp(){if(!CS||!CS.done||!Number.isInteger(CS.c.followUp))return;launch({kind:"followUp",name:"On Call follow-up",from:["caseList"],next1:["Next case","caseNext()"]},[mk(WRITTEN[CS.c.followUp])])}
if(CASES.length)ACH.push(["detective","Detective","Close 5 troubleshooting cases"],["perfectcase","By the Book","Close a case with every step right on the first try"],["closer","Ticket Closer","Close every troubleshooting case"]);
if(CASES.length){ACH_P.detective=()=>[Object.keys(S.cases).length,5];ACH_P.closer=()=>[CASES.filter(c=>S.cases[c.id]).length,CASES.length]}
on("totals",()=>{if(!CASES.length)return;if(CASES.some(c=>S.cases[c.id]&&S.cases[c.id].stars===3))award("perfectcase");if(CASES.every(c=>S.cases[c.id]))award("closer")});
