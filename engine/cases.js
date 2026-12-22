/* =====================================================================
   TROUBLESHOOTING CASES — step-by-step scenarios driven by EXAM.cases.
   Case: {id, obj, also?, icon, title, story, steps:[{q, o:[[text, good, feedback]]}], wrap}
   Exactly one good option per step. Wrong picks give feedback and can be retried.
   Optional per step: m (CompTIA troubleshooting step 1–7, shown as a tag) and r (what you see after the
   right pick, such as command output, shown in a log box).
   ===================================================================== */
// On Call cases pair each decision with visible evidence and end with a written question.
// Next case follows the order shown in the two sections.
const ON_CALL=(EXAM.cases||[]).filter(c=>Number.isInteger(c.followUp));
const OTHER_CASES=(EXAM.cases||[]).filter(c=>!Number.isInteger(c.followUp));
const CASES=ON_CALL.concat(OTHER_CASES);
const METH_STEPS=["","Identify the problem","Establish a theory of probable cause","Test the theory","Establish a plan of action","Implement the solution or escalate","Verify full system functionality","Document findings, actions and outcomes"];
let CS=null;
function casesFor(o){return CASES.filter(c=>c.obj===o||(c.also||[]).includes(o))}
function caseStars(n){return "★".repeat(n)+"☆".repeat(3-n)}
function caseCards(cases){
  return `<div class="modes">${cases.map(c=>`<button class="mode" onclick="startCase('${c.id}')">
    <span class="ic">${c.icon||"🕵️"} OBJ ${c.obj}</span>
    <h3>${esc(c.title)}</h3>
    <p>${S.cases[c.id]?`<span style="color:var(--amber)">${caseStars(S.cases[c.id].stars)}</span> · `:""}${c.steps.length} decisions</p>
  </button>`).join("")}</div>`;
}
function caseList(){
  stopTimer();keyHandler=null;window.scrollTo(0,0);
  const done=CASES.filter(c=>S.cases[c.id]).length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button><span class="counter">${done}/${CASES.length} solved</span></div>
    <h1>🕵️ Troubleshooting Cases</h1>
    <p class="sub">Pick the best next action. Every choice has feedback. Earn ★★★ by solving the ticket without a wrong pick.</p>
    ${ON_CALL.length?`<h2>On Call · ${ON_CALL.length} tickets</h2>
    <p class="sub">Read the evidence at each step. After you close a ticket, try the same skill in a new situation.</p>
    ${caseCards(ON_CALL)}${OTHER_CASES.length?"<h2>More cases</h2>":""}`:""}
    ${caseCards(OTHER_CASES)}`;
}
function caseFollowUp(){
  if(!CS?.done||!Number.isInteger(CS.c.followUp))return;
  launch({kind:"followUp",name:"On Call · Follow-up"},[mk(WRITTEN[CS.c.followUp])]);
}
function startCase(id){const c=CASES.find(x=>x.id===id);if(!c)return caseList();stopTimer();CS={c,i:0,miss:0,tried:[],order:c.steps.map(s=>shuffle(s.o.map((_,k)=>k))),fb:"",done:false,stepMiss:false};window.scrollTo(0,0);caseScreen()}
function caseScreen(){const {c,i}=CS,st=c.steps[i];
  if(Number.isInteger(c.followUp))window.scrollTo(0,0);
  app.innerHTML=`<div class="topline"><button class="back" onclick="caseList()">← Cases</button><span class="tag">Obj ${c.obj}</span><span class="counter">Decision ${Math.min(i+1,c.steps.length)}/${c.steps.length}${CS.miss?" · "+CS.miss+" wrong":""}</span></div>
  <h1>${c.icon||"🕵️"} ${esc(c.title)}</h1><div class="card lesson"><p style="margin:0">${c.story}</p></div>
  ${CS.done?`<div class="fb"><b class="v">✔ Case closed ${caseStars(CS.stars)}</b>${Number.isInteger(c.followUp)?`<p>${esc(CS.finalFeedback)}</p>`:""}${c.wrap||""}</div>
    <div class="row">${Number.isInteger(c.followUp)?'<button class="btn" onclick="caseFollowUp()">Try the follow-up →</button>':""}<button class="btn ghost" onclick="caseNext()">Next case →</button><button class="btn ghost" onclick="caseList()">All cases</button></div>`
  :`${CS.fb}${st.m?`<span class="tag">Step ${st.m}: ${METH_STEPS[st.m]}</span>`:""}<div class="prompt" style="font-size:18px">${st.q}</div>
    ${st.evidence?`<div class="log exhibit" style="white-space:pre-wrap;overflow-wrap:anywhere"><div class="xh">EVIDENCE</div>${esc(st.evidence)}</div>`:""}
    <div class="opts">${CS.order[i].map((k,idx)=>{const t=CS.tried.includes(k);return `<button class="opt ${t?"bad dim":""}" id="co${k}" onclick="casePick(${k})" ${t?"disabled":""}><span class="k">${idx+1}</span><span>${st.o[k][0]}</span></button>`}).join("")}</div>`}`;
  keyHandler=e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))return;
    if(CS.done){if(e.key==="Enter"){if(Number.isInteger(c.followUp))caseFollowUp();else caseNext()}return}
    const n=+e.key;if(n>=1&&n<=CS.order[i].length){const k=CS.order[i][n-1];if(!CS.tried.includes(k))casePick(k)}}}
function casePick(k){if(!CS||CS.done)return;const {c,i}=CS,st=c.steps[i],o=st.o[k];
  if(o[1]){record(c.obj,!CS.stepMiss);CS.fb="";CS.tried=[];CS.stepMiss=false;CS.i++;if(CS.i>=c.steps.length){CS.finalFeedback=o[2];return caseFinish()}CS.fb=`<div class="fb"><b class="v">✔ Good call</b>${o[2]||""}${st.r?`<div class="log exhibit" style="white-space:pre-wrap;margin-top:8px">${st.r}</div>`:""}</div>`;return caseScreen()}
  CS.miss++;CS.stepMiss=true;CS.tried.push(k);CS.fb=`<div class="fb no"><b class="v">✘ Not the best next step</b>${o[2]||""}</div>`;caseScreen()}
function caseFinish(){const {c}=CS;const stars=CS.miss===0?3:CS.miss<=2?2:1,prev=S.cases[c.id];S.cases[c.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};
  if(!prev)addXp(20);if(Object.keys(S.cases).length>=5)award("detective");CS.done=true;CS.stars=stars;markActive();save();hud();caseScreen()}
function caseNext(){const i=CASES.findIndex(x=>x.id===(CS&&CS.c.id));startCase(CASES[(i+1)%CASES.length].id)}
if(CASES.length){ACH.push(["detective","Detective","Solve 5 troubleshooting cases"]);
  const _studyObjCase=studyObj;studyObj=function(o){_studyObjCase(o);const cs=casesFor(o);if(cs.length)app.innerHTML+=`<h2>🕵️ Cases for ${o}</h2><div class="row">${cs.map(c=>`<button class="btn ghost" onclick="startCase('${c.id}')">${c.icon||"🕵️"} ${esc(c.title)}${S.cases[c.id]?" "+caseStars(S.cases[c.id].stars):""}</button>`).join("")}</div>`}}
