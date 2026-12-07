/* =====================================================================
   TROUBLESHOOTING CASES — step-by-step scenarios driven by EXAM.cases.
   Case: {id, obj, also?, icon, title, story, steps:[{q, o:[[text, good, feedback]]}], wrap}
   Exactly one good option per step. Wrong picks give feedback and can be retried.
   Optional per step: m (CompTIA troubleshooting step 1–7, shown as a tag) and r (what you see after the
   right pick, such as command output, shown in a log box).
   ===================================================================== */
const CASES=EXAM.cases||[];
const METH_STEPS=["","Identify the problem","Establish a theory of probable cause","Test the theory","Establish a plan of action","Implement the solution or escalate","Verify full system functionality","Document findings, actions and outcomes"];
let CS=null;
function casesFor(o){return CASES.filter(c=>c.obj===o||(c.also||[]).includes(o))}
function caseStars(n){return "★".repeat(n)+"☆".repeat(3-n)}
function caseList(){stopTimer();keyHandler=null;window.scrollTo(0,0);const done=CASES.filter(c=>S.cases[c.id]).length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button><span class="counter">${done}/${CASES.length} solved</span></div><h1>🕵️ Troubleshooting Cases</h1>
  <p class="sub">Work a real ticket one decision at a time. Pick the best next action; a wrong pick explains why, and you can try again. ★★★ = no wrong picks.</p>
  <div class="modes">${CASES.map(c=>`<button class="mode" onclick="startCase('${c.id}')"><span class="ic">${c.icon||"🕵️"} OBJ ${c.obj}</span><h3>${esc(c.title)}</h3><p>${S.cases[c.id]?`<span style="color:var(--amber)">${caseStars(S.cases[c.id].stars)}</span> · `:""}${c.steps.length} decisions</p></button>`).join("")}</div>`}
function startCase(id){const c=CASES.find(x=>x.id===id);if(!c)return caseList();stopTimer();CS={c,i:0,miss:0,tried:[],order:c.steps.map(s=>shuffle(s.o.map((_,k)=>k))),fb:"",done:false,stepMiss:false};window.scrollTo(0,0);caseScreen()}
function caseScreen(){const {c,i}=CS,st=c.steps[i];
  app.innerHTML=`<div class="topline"><button class="back" onclick="caseList()">← Cases</button><span class="tag">Obj ${c.obj}</span><span class="counter">Decision ${Math.min(i+1,c.steps.length)}/${c.steps.length}${CS.miss?" · "+CS.miss+" wrong":""}</span></div>
  <h1>${c.icon||"🕵️"} ${esc(c.title)}</h1><div class="card lesson"><p style="margin:0">${c.story}</p></div>
  ${CS.done?`<div class="fb"><b class="v">✔ Case closed ${caseStars(CS.stars)}</b>${c.wrap||""}</div><div class="row"><button class="btn" onclick="caseNext()">Next case →</button><button class="btn ghost" onclick="caseList()">All cases</button></div>`
  :`${CS.fb}${st.m?`<span class="tag">Step ${st.m}: ${METH_STEPS[st.m]}</span>`:""}<div class="prompt" style="font-size:18px">${st.q}</div><div class="opts">${CS.order[i].map(k=>{const t=CS.tried.includes(k);return `<button class="opt ${t?"bad dim":""}" id="co${k}" onclick="casePick(${k})" ${t?"disabled":""}><span>${st.o[k][0]}</span></button>`}).join("")}</div>`}`;
  keyHandler=null}
function casePick(k){if(!CS||CS.done)return;const {c,i}=CS,st=c.steps[i],o=st.o[k];
  if(o[1]){record(c.obj,!CS.stepMiss);CS.fb="";CS.tried=[];CS.stepMiss=false;CS.i++;if(CS.i>=c.steps.length)return caseFinish();CS.fb=`<div class="fb"><b class="v">✔ Good call</b>${o[2]||""}${st.r?`<div class="log exhibit" style="white-space:pre-wrap;margin-top:8px">${st.r}</div>`:""}</div>`;return caseScreen()}
  CS.miss++;CS.stepMiss=true;CS.tried.push(k);CS.fb=`<div class="fb no"><b class="v">✘ Not the best next step</b>${o[2]||""}</div>`;caseScreen()}
function caseFinish(){const {c}=CS;const stars=CS.miss===0?3:CS.miss<=2?2:1,prev=S.cases[c.id];S.cases[c.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};
  if(!prev)addXp(20);if(Object.keys(S.cases).length>=5)award("detective");CS.done=true;CS.stars=stars;markActive();save();hud();caseScreen()}
function caseNext(){const i=CASES.findIndex(x=>x.id===(CS&&CS.c.id));startCase(CASES[(i+1)%CASES.length].id)}
if(CASES.length){ACH.push(["detective","Detective","Solve 5 troubleshooting cases"]);
  const _studyObjCase=studyObj;studyObj=function(o){_studyObjCase(o);const cs=casesFor(o);if(cs.length)app.innerHTML+=`<h2>🕵️ Cases for ${o}</h2><div class="row">${cs.map(c=>`<button class="btn ghost" onclick="startCase('${c.id}')">${c.icon||"🕵️"} ${esc(c.title)}${S.cases[c.id]?" "+caseStars(S.cases[c.id].stars):""}</button>`).join("")}</div>`}}
