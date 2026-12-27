/* =====================================================================
   LEARN — the Learn tab with the study guide, the lesson reader, search
   across everything there is to read, and the Tutor.
   Lesson: {sum, k:[points], s:[[heading, html]], sc:[[question, answer]], tr:[traps], chk:[[term, what it is]]}
   ===================================================================== */
const PARTS=[["sum","Summary"],["deep","Deep dive"],["chk","Checklist"],["sc","Scenarios"],["tr","Traps"],["do","Practice"]];
const lessonOf=o=>EXAM.lessons[o]||{};
const partHas={sum:()=>true,deep:L=>(L.s||[]).length,chk:L=>(L.chk||[]).length,sc:L=>(L.sc||[]).length,tr:L=>(L.tr||[]).length,do:()=>true};
const partsOf=o=>PARTS.filter(([k])=>partHas[k](lessonOf(o)));
/* minutes to read a lesson, at 200 words a minute */
const readMin=(()=>{const M={};return o=>M[o]||(M[o]=Math.max(2,Math.round(plain(JSON.stringify([lessonOf(o).sum,lessonOf(o).k,lessonOf(o).s,lessonOf(o).sc,lessonOf(o).tr])).split(/\s+/).length/200)))})();
/* headings in the content may start with a picture; the page has its own */
const noPic=s=>String(s).replace(/^[^\p{L}\p{N}<("“'.]+/u,"");
/* Lesson and reference texts, made ready for any screen. A code block keeps its columns like an exhibit does. A table scrolls inside its own
   box, and one that can't fit a phone gets its headings written into every cell, so that each row can stand there as a small card (.st in forge.css) */
const rich=h=>paras(String(h)).replace(/<table(?: class=["']cheat["']([^>]*))?>([\s\S]*?)<\/table>/g,(m,at,x)=>{const R=x.match(/<tr[\s\S]*?<\/tr>/g)||[],cells=(r,t)=>[...r.matchAll(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`,"g"))].map(c=>plain(c[1])),H=cells(R[0]||"","th"),B=R.slice(1).map(r=>cells(r,"td"));
    const st=H.length>1&&B.length&&B.every(r=>r.length===H.length)&&(tableMin([H].concat(B))>265||H.length>2&&H.some((_,i)=>i&&B.reduce((t,r)=>t+r[i].length,0)/B.length>26));
    return `<div class="tw"><table class="cheat${st?" st":""}"${at||""}>${st?R[0]+R.slice(1).map(r=>{let i=0;return r.replace(/<td/g,()=>`<td data-h="${esc(H[i++])}"`)}).join(""):x}</table></div>`})
  .replace(/<pre class=["']mono["']>([\s\S]*?)<\/pre>/g,(m,x)=>{const f=logFit(x);return `<div class="xw"><pre class="mono${f.fit?" fit":""}" style="--c:${f.c}">${x}</pre></div>`});
/* text that stands beside a list or a table on its own becomes a paragraph, so it keeps its distance */
const paras=h=>h.split(/(<(table|ul|ol|pre|p|div|h3)\b[\s\S]*?<\/\2>)/).filter((_,i)=>i%3!==2).map((x,i)=>i%2||!x.trim()?x:`<p>${x}</p>`).join("");
/* the least width of a table in pixels: the longest word of each column, plus the padding */
const tableMin=R=>R[0].reduce((t,_,i)=>t+17+7.6*Math.max(...R.map(r=>Math.max(...r[i].split(/[\s-]+/).map(w=>w.length)))),0);

/* ---------- the Learn tab ---------- */
let LQ="";
function studyHome(q){LQ=q||"";const o=nextLesson(),st=Object.keys(S.studied).length,due=fcDueAll(),p=partsOf(o).length,r=(S.read[o]||[]).length;
  view(`${pageHead("Learn")}
   <label class="find">${ic("search")}<input class="ans" id="lq" type="search" placeholder="Search lessons, terms, ports and tools" value="${esc(LQ)}" oninput="learnFind(this.value)" aria-label="Search lessons, terms, ports and tools"></label>
   <div id="lbody">${LQ?findHtml(LQ):learnBody(o,st,due,p,r)}</div>`,{tab:"learn",nav:["studyHome"],scene:"study"})}
function learnBody(o,st,due,p,r){return `<div class="rows">${rowBtn({icon:"learn",t:`${r?"Continue":st?"Next lesson":"Start here"}: ${o} ${esc(OBJ_T[o])}`,d:`${r?`${r} of ${p} parts read`:`About ${readMin(o)} minutes`}`,go:`studyObj('${o}')`,cls:"hot"})}</div>
   <div class="tiles">${[["tutor","Tutor","One idea at a time","tutorHome()"],["cards","Flashcards",due?`${due} due`:"Learn new cards","fcHome()"],["list","Reference","Ports, terms, sheets","refHome()"],["cram","Cram Sheet","Your weak spots on a page","cramSheet()"]].map(([i,t,d,go])=>`<button class="tile" onclick="${go}">${ic(i)}<b>${t}</b><small>${d}</small></button>`).join("")}</div>
   <div class="h2r"><h2>Study guide</h2><span class="num">${st} of ${OBJS.length} studied</span></div>${meter(pct0(st,OBJS.length),"thin")}
   ${Object.entries(DOMS).map(([d,v])=>`<h3 class="dh">${esc(v[0])}<span>${v[1]}% of the exam</span></h3><div class="rows">${objsOf(d).map(([k,t])=>{const n=partsOf(k).length,x=(S.read[k]||[]).length;return rowBtn({lead:`<i class="led ${ledOf(objStat(k).p)}"></i>`,t:`${k} ${esc(t)}`,d:lessonLine(k),go:`studyObj('${k}')`,m:S.studied[k]?"studied":x?`${x}/${n}`:`${readMin(k)} min`,mc:S.studied[k]?"g":"",cls:"slim"})}).join("")}</div>`).join("")}
   ${panelKey()}`}
/* one line about a lesson, taken from its first key point */
const lessonLine=o=>{const L=lessonOf(o),s=plain((L.k||[])[0]||L.sum||"");return esc(s.length>96?s.slice(0,94).replace(/\s+\S*$/,"")+"…":s)};
function learnFind(v){LQ=String(v||"").trim();if(LQ)put("lbody",findHtml(LQ));else{const o=nextLesson();put("lbody",learnBody(o,Object.keys(S.studied).length,fcDueAll(),partsOf(o).length,(S.read[o]||[]).length))}}

/* ---------- search: every term, port, tool, sheet and lesson ---------- */
let FIND=null;
function findIndex(){if(FIND)return FIND;const L=[],add=(g,t,d,go,w)=>L.push({g,t:plain(t),d:plain(d||""),go,w:w||0});
  EXAM.acr.forEach(a=>add("Terms",a[0],a[1]+(a[3]?". "+a[3]:""),`refShow('_acr','${esc(a[0]).replace(/'/g,"")}')`,3));
  (EXAM.ports||[]).forEach(p=>add("Ports",`${p[2]} ${p[0]}`,`${p[1]} ${p[0]}. ${p[3]||""}`,`refShow('_ports')`,3));
  (EXAM.tools||[]).forEach(t=>add("Tools",t[0],cap(t[1])+(t[3]?". "+t[3]:""),`refShow('_tools')`,3));
  OBJS.forEach(([o,t])=>{const X=lessonOf(o);add("Lessons",`${o} ${t}`,X.sum||"",`studyObj('${o}')`,2);(X.chk||[]).forEach(c=>add("Checklist",c[0],c[1],`studyObj('${o}','chk')`,2));(X.s||[]).forEach(s=>add("Lessons",`${o}: ${noPic(s[0])}`,s[1],`studyObj('${o}','deep')`,1));(X.k||[]).forEach(k=>add("Lessons",`${o} ${t}`,k,`studyObj('${o}')`));(X.sc||[]).forEach(k=>add("Scenarios",k[0],k[1],`studyObj('${o}','sc')`))});
  (EXAM.refs||[]).forEach(r=>add("Sheets",r.t,r.html.replace(/<\/(td|th|li|p|tr)>/g," "),`refShow('${r.id}')`,1));
  L.forEach(x=>{x.lt=x.t.toLowerCase();x.ld=x.d.toLowerCase()});return FIND=L}
function findHits(q){const w=q.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return [];const out=[];
  for(const x of findIndex()){let s=0,all=true;for(const k of w){const a=x.lt.indexOf(k),b=x.ld.indexOf(k);if(a<0&&b<0){all=false;break}s+=(a===0?12:a>0?/[^a-z0-9]/.test(x.lt[a-1])?7:3:0)+(b>=0?1:0);if(x.lt===k)s+=20}if(all)out.push([s+x.w,x])}
  const seen=new Set();return out.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).filter(x=>{const k=x.t+x.go;if(seen.has(k))return false;seen.add(k);return true}).slice(0,40)}
const mark=(s,q)=>{const w=q.split(/\s+/).filter(x=>x.length>1).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));return w.length?esc(s).replace(new RegExp("("+w.map(esc).join("|")+")","gi"),"<mark>$1</mark>"):esc(s)};
function snippet(d,q){const i=Math.max(0,...q.toLowerCase().split(/\s+/).filter(Boolean).map(k=>d.toLowerCase().indexOf(k)));const a=i>70?d.lastIndexOf(" ",i-45)+1:0,s=d.slice(a,a+130);return (a?"…":"")+s+(a+130<d.length?"…":"")}
function findHtml(q){const H=findHits(q);return H.length?`<div class="rows">${H.map(x=>rowBtn({t:mark(x.t,q),d:mark(snippet(x.d,q),q),go:x.go,m:x.g,cls:"slim"})).join("")}</div>`:`<div class="empty">${ic("search")}<p>Nothing for “${esc(q)}”. Try a shorter word, a port number or an acronym.</p></div>`}

/* ---------- the lesson reader: one part at a time, all of it on the page ---------- */
let LS={o:"",tab:"sum",ck:null};
function studyObj(o,tab){const L=lessonOf(o),P=partsOf(o),i=OBJS.findIndex(x=>x[0]===o);if(i<0)return studyHome();
  const at=P.some(p=>p[0]===tab)?tab:(S.read[o]&&!S.studied[o]&&P.find(([k])=>!S.read[o].includes(k))||P[0])[0];LS={o,tab:at,ck:null};
  const body={sum:()=>`<div class="lesson big1"><p>${L.sum||""}</p>${(L.k||[]).length?`<ul class="keys">${L.k.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}</div><div class="rows">${rowBtn({icon:"tutor",t:"Learn it step by step",d:tutorSays(o,"The Tutor teaches this one idea at a time"),go:`tutorStart('${o}')`,cls:"slim"})}</div>`,
   deep:()=>`<div class="lesson">${(L.s||[]).map(([h,b],k)=>`<section id="ds${k}"><h2>${noPic(h)}</h2>${rich(b)}</section>`).join("")}</div><div id="ck">${checkHtml()}</div>`,
   chk:()=>`<p class="lead">Everything CompTIA lists for ${o}. Say what each one is before you open it.</p><div class="row"><button class="btn ghost sm" onclick="chkAll(true)">Expand all</button><button class="btn ghost sm" onclick="chkAll(false)">Collapse all</button><button class="btn ghost sm" onclick="startFC('chk:${o}')">${ic("cards")}Drill as flashcards</button></div><div class="lesson" id="chklist">${(L.chk||[]).map(([t,d])=>`<details class="fold"><summary>${t}</summary><p>${d}</p></details>`).join("")}</div>`,
   sc:()=>`<p class="lead">Decide what you'd say, then look.</p><div class="lesson">${(L.sc||[]).map(([q,a])=>`<details class="fold sc-q"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`,
   tr:()=>`<p class="lead">These pairs and details cost people points.</p><div class="lesson"><ul class="traps">${(L.tr||[]).map(x=>`<li>${x}</li>`).join("")}</ul></div>`,
   do:()=>doPart(o)};
  focusView(`<div class="rh"><button class="ib" onclick="studyHome()" aria-label="Back to Learn">${ic("left")}</button><div class="rh-m"><div class="rh-t"><b>${o} ${esc(OBJ_T[o])}</b></div>${leds(P.map(([k])=>(S.read[o]||[]).includes(k)?"g":k===at?" now":""),"Parts read")}</div>${EDITION.ask("o",o)}<button class="ib" onclick="objSheet('${o}')" aria-label="Everything for ${o}">${ic("more")}</button></div>
   <div class="ptabs" role="tablist" aria-label="Parts of the lesson">${P.map(([k,n])=>`<button role="tab" id="pt_${k}" aria-selected="${k===at}" onclick="partGo('${k}')">${n}</button>`).join("")}</div>
   <h1 class="lt">${esc(OBJ_T[o])}</h1>
   ${P.map(([k])=>`<div class="part" id="pp_${k}" role="tabpanel" aria-labelledby="pt_${k}" ${k===at?"":"hidden"}>${body[k]()}</div>`).join("")}
   <div class="actbar" id="lsbar">${lessonBar()}</div>`,{nav:["studyObj",o],scene:"study",keys:lessonKeys})}
function lessonBar(){const {o,tab}=LS,P=partsOf(o),i=P.findIndex(p=>p[0]===tab),nx=P[i+1],pv=P[i-1],n=OBJS.findIndex(x=>x[0]===o),no=OBJS[n+1];
  return `${pv?`<button class="ib big" onclick="partGo('${pv[0]}')" aria-label="Back to ${pv[1]}">${ic("left")}</button>`:""}<span class="hint">${nx?`Part ${i+1} of ${P.length}`:S.studied[o]?"Studied":"Last part"}</span>${nx?`<button class="btn" onclick="partNext('${nx[0]}')">Next: ${nx[1]}</button>`:`<button class="btn ghost" onclick="toggleStudied('${o}')">${S.studied[o]?"Not studied yet":"Mark as studied"}</button>${S.studied[o]&&no?`<button class="btn" onclick="studyObj('${no[0]}')">Next: ${no[0]}</button>`:`<button class="btn" onclick="startRound('obj','${o}')">Practice 10</button>`}`}`}
function lessonKeys(e){if(typing(e))return;const P=partsOf(LS.o),i=P.findIndex(p=>p[0]===LS.tab);if(e.key==="ArrowRight"&&P[i+1])partNext(P[i+1][0]);else if(e.key==="ArrowLeft"&&P[i-1])partGo(P[i-1][0])}
function markRead(o,k){const r=S.read[o]=S.read[o]||[];if(r.includes(k))return;r.push(k);if(partsOf(o).filter(p=>p[0]!=="do").every(p=>r.includes(p[0]))&&!S.studied[o])logDay("s");markActive();save()}
/* moving on marks the part you were reading */
function partNext(k){markRead(LS.o,LS.tab);partGo(k)}
function partGo(k){const {o}=LS;LS.tab=k;partsOf(o).forEach(([p])=>{const b=document.getElementById("pp_"+p),t=document.getElementById("pt_"+p);if(b)b.hidden=p!==k;if(t&&t.setAttribute){t.setAttribute("aria-selected",p===k);if(p===k&&t.scrollIntoView)t.scrollIntoView({block:"nearest",inline:"center"})}});put("lsbar",lessonBar());window.scrollTo(0,0)}
function chkAll(open){const c=document.getElementById("chklist");if(c&&c.querySelectorAll)c.querySelectorAll("details").forEach(d=>d.open=open)}
function toggleStudied(o){if(S.studied[o])delete S.studied[o];else{S.studied[o]=Date.now();S.read[o]=partsOf(o).map(p=>p[0]);addXp(5);logDay("s");markActive();qev("study",1);toast(`${o} marked as studied`)}
  if(Object.keys(S.studied).length>=10)award("study");save();studyObj(o,"do")}
/* everything you can do with this objective, grouped */
function doPart(o){const x=objStat(o),un=poolFor({obj:o,type:"unseen"}).length,sims=EXAM.sims.filter(s=>s.obj===o),labs=labsFor(o),cs=casesFor(o),own=labs.filter(l=>l.kind==="cl"),other=labs.filter(l=>l.kind!=="cl");
  const list=(h,L)=>L.length?`<h2>${h}</h2><div class="rows">${L.join("")}</div>`:"";
  return `<div class="osum">${dial(x.a?Math.round(x.p*100):null)}<p>${x.a?`You got ${x.c} of ${x.a} right so far.`:"You haven't practiced this one yet."} ${un?`${plural(un,"question")} still new to you.`:"You've seen every question for it."}</p></div>
   <div class="rows">${rowBtn({icon:"practice",t:"Practice 10 questions",d:un?"New ones first":"Mixed",go:`startRound('obj','${o}')`})}${rowBtn({icon:"cards",t:"Flashcards for this objective",go:`startFC('chk:${o}')`,off:!(lessonOf(o).chk||[]).length})}</div>
   ${list("Tasks",sims.map(s=>rowBtn({icon:"pbq",t:esc(s.title),d:esc(s.desc),go:`startSim('${s.id}')`,m:S.simBest[s.id]!=null?S.simBest[s.id]+"%":""})))}
   ${list(`Config Labs for ${o}`,own.map(labRow))}${list("Hands-on labs",other.slice(0,8).map(labRow))}
   ${list("Troubleshooting cases",cs.map(c=>rowBtn({icon:"cases",t:esc(c.title),d:`${c.steps.length} decisions`,go:`startCase('${c.id}')`,m:S.cases[c.id]?starsHtml(S.cases[c.id].stars):""})))}`}
const labRow=L=>rowBtn({icon:"labs",t:esc(plain(L.title)),d:L.sub||"",go:`startLab('${L.id}')`,m:L.stars?starsHtml(L.stars):"",cls:"slim"});

/* ---------- a quick check inside the lesson ---------- */
function checkHtml(){const c=LS.ck;if(!c)return `<div class="ck"><p>Did it stick? Answer one question before you go on.</p><button class="btn ghost sm" onclick="ckNew()">Quick check</button></div>`;
  return `<div class="ck">${promptHtml(c,"sm")}${exhibitHtml(c)}<div class="opts">${c.opts.map((_,i)=>optHtml(c,i,"ckPick")).join("")}</div>${c.answered?`<div class="row"><span class="vd ${c.ok?"ok":"no"}"><b>${c.ok?"Correct":"Not quite"}</b></span><button class="btn ghost sm" onclick="ckNew()">Another one</button></div>`:""}</div>`}
function ckNew(){const pool=poolFor({obj:LS.o}),un=pool.filter(q=>!S.seen[q.key]&&q.key!==(LS.ck||{}).key);LS.ck=mk(pick(un.length?un:pool));put("ck",checkHtml())}
function ckPick(i){const q=LS.ck;if(!q||q.answered)return;if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else q.sel.push(i);if(q.sel.length<q.cs.length)return put("ck",checkHtml())}else q.sel=[i];lessonGrade(q);put("ck",checkHtml())}
/* grading outside a round: counts toward stats, Review and quests */
function lessonGrade(q){q.answered=true;q.pick=q.sel.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();record(q.obj,q.ok);markSeen(q);if(q.ok)missHit(q.key);else addMiss(q);sfx(q.ok?"ok":"bad");qev("ans",1);if(q.ok)qev("ok",1);markActive();save()}

/* ---------- Tutor: one idea at a time ----------
   steps: card (read) · recall (say it, then look) · sc (a situation, then look) · q (a question; the last three are final) */
let TU=null;
const tutorOld=o=>S.tut[o]&&(S.tut[o].p<80||Date.now()-S.tut[o].t>21*DAY);
/* what you couldn't explain the last time */
const goOver=x=>Array.isArray(x.r)&&x.r.length?`. Go over: ${x.r.slice(0,3).map(t=>esc(plain(String(t)))).join(", ")}`:"";
/* a lesson you stopped in goes on with the last card you read, as a reminder. After three weeks it starts from the beginning */
const tutorHalf=o=>{const x=S.tutAt[o];return x&&Date.now()-x.t<21*DAY?x:null};
const tutorSays=(o,none)=>{const h=tutorHalf(o);return h?`You stopped after ${h.k} of ${h.of} ideas ${agoWord(h.t)}`:S.tut[o]?`Last final check ${S.tut[o].p}%`:none};
function tutorHome(){const m=OBJS.filter(([o])=>S.tut[o]).length,half=OBJS.filter(([o])=>tutorHalf(o)).sort((a,b)=>S.tutAt[b[0]].t-S.tutAt[a[0]].t)[0],nx=half||OBJS.find(([o])=>tutorOld(o))||OBJS.find(([o])=>!S.tut[o]);
  view(`${pageHead("Tutor","Pick an objective. You get one idea at a time, say things back in your own words, and finish with a 3-question final check.",{back:["Learn","studyHome()"]})}
   ${EDITION.tutorTop()}
   ${Object.entries(DOMS).map(([d,v])=>`<h2>${esc(v[0])}</h2><div class="rows">${objsOf(d).map(([o,t])=>{const x=S.tut[o];return rowBtn({lead:`<i class="led ${x?ledOf(x.p/100):""}"></i>`,t:`${o} ${esc(t)}`,d:tutorHalf(o)?tutorSays(o):x?`Final check ${x.p}% ${agoWord(x.t)}${tutorOld(o)?", worth another pass":""}${goOver(x)}`:"",m:x||tutorHalf(o)?"":"new",go:`tutorStart('${o}')`,cls:"slim"})}).join("")}</div>`).join("")}
   <div class="actbar"><span class="hint">${m} of ${OBJS.length} finished</span>${nx?`<button class="btn" onclick="tutorStart('${nx[0]}')">${half?"Continue":S.tut[nx[0]]?"Refresh":"Start"} ${nx[0]}</button>`:""}</div>`,{tab:"learn",nav:["tutorHome"],scene:"study"})}
const agoWord=t=>{const d=Math.floor((Date.now()-t)/DAY);return d<1?"today":d===1?"yesterday":d<60?`${d} days ago`:`${Math.round(d/30)} months ago`};
function tutorCards(o){const L=lessonOf(o),c=[];if(L.sum)c.push({t:"card",c:{h:"The big idea",b:`<p>${L.sum}</p>`}});
  const K=L.k||[];for(let i=0;i<K.length;i+=2)c.push({t:"card",c:{h:"Key points",b:`<ul class="keys">${K.slice(i,i+2).map(k=>`<li>${k}</li>`).join("")}</ul>`}});
  (L.s||[]).forEach((s,k)=>c.push({t:"card",k,c:{h:noPic(s[0]),b:rich(s[1])}}));
  if(!c.length)c.push({t:"card",c:{h:esc(OBJ_T[o]),b:"<p>This objective has practice questions only.</p>"}});return c}
/* the step after the first k cards */
const afterCards=(T,k)=>{let at=0;T.steps.forEach((s,i)=>{if(k>0&&s.t==="card"){k--;at=i+1}});return at};
function tutorStart(o,again){const L=lessonOf(o),half=again?null:tutorHalf(o),pool=shuffle(poolFor({obj:o})),final=pool.splice(0,3),teach=tutorCards(o),rec=sample((L.chk||[]).filter(c=>plain(c[1]).length>25),Math.min(4,(L.chk||[]).length)),sc=sample(L.sc||[],2),steps=[];let q=0;
  teach.forEach((c,i)=>{steps.push(c);if(i%3===2){if(q<2&&pool.length){steps.push({t:"q",q:mk(pool.pop())});q++}else if(rec.length>1){const r=rec.pop();steps.push({t:"recall",h:r[0],b:r[1]})}}});
  if(!q&&pool.length)steps.push({t:"q",q:mk(pool.pop())});
  rec.forEach(r=>steps.push({t:"recall",h:r[0],b:r[1]}));sc.forEach(s=>steps.push({t:"sc",h:s[0],b:s[1]}));
  if((L.tr||[]).length)steps.push({t:"card",c:{h:"Don't mix these up",b:`<ul class="traps">${L.tr.map(t=>`<li>${t}</li>`).join("")}</ul>`}});
  final.forEach(x=>steps.push({t:"q",q:mk(x),final:true}));
  TU={o,steps,i:0,ok:0,n:0,rec:0,recN:0,left:[],from:again&&TU?TU.from:SCREEN[0]==="round"?["tutorHome"]:SCREEN,pool};
  if(half){const {k,ok,n,rec,recN,left,ideas}=half;Object.assign(TU,{skip:k,ok,n,rec,recN,left:left.slice()},ideas&&{ideas:{...ideas}})}
  emit("lesson:start",TU);if(half)TU.i=TU.back=afterCards(TU,half.k)-1;tutorShow()}
const tuNext=()=>{TU.i++;tutorKeep(TU);tutorShow()};
/* how far you got, from the second card on */
function tutorKeep(T){const cards=l=>l.filter(s=>s.t==="card").length,k=cards(T.steps.slice(0,T.i));if(k<2||!T.steps[T.i])return;
  S.tutAt[T.o]=Object.assign({k,of:cards(T.steps),ok:T.ok,n:T.n,rec:T.rec,recN:T.recN,left:T.left.slice(0,12),t:Date.now()},T.ideas&&{ideas:{...T.ideas}});save()}
function tutorShow(){const T=TU,s=T.steps[T.i];if(!s)return tutorEnd();const q=s.t==="q"?s.q:null,n=T.steps.length,nf=T.steps.filter((x,i)=>x.final&&i<=T.i).length;
  const head=`<div class="rh"><button class="ib" onclick="tutorLeave()" aria-label="Leave the lesson">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>${T.o} ${esc(OBJ_T[T.o])}</b><span>${T.i+1} of ${n}</span></div>${meter(T.i/n*100,"thin")}</div>${q&&!q.answered?"":EDITION.ask("t")}${q?bmBtnHtml(q):""}</div>`;
  const back=T.back===T.i?`<p class="tk">You stopped here ${agoWord((S.tutAt[T.o]||{t:Date.now()}).t)}. <button class="lk" onclick="tutorStart('${T.o}',true)">Start from the beginning</button></p>`:"";
  const go=(h,foot,keys)=>focusView(head+back+h+`<div class="actbar">${foot}</div>`,{scene:"study",nav:["tutorHome"],keys,stay:s.seen||s.stay||q&&(q.answered||q.sel.length)});
  if(EDITION.step(s,T,go))return;
  if(s.t==="card")return go(`<div class="tcard"><h1>${s.c.h}</h1><div class="lesson">${s.c.b}</div></div>`,`<span class="hint"></span><button class="btn" onclick="tuNext()">Got it</button>`,e=>{if(!typing(e)&&(e.key==="Enter"||e.key==="ArrowRight"))tuNext()});
  if(s.t==="recall"||s.t==="sc"){const rc=s.t==="recall";return go(`<div class="tcard"><p class="tk">${rc?"Say it in your own words before you look":"What would you do?"}</p><h1 class="${rc?"":"sc"}">${s.h}</h1>${s.seen?`<div class="lesson"><p>${s.b}</p></div>`:""}</div>`,
    s.seen?`<span class="hint">How did you do?</span><button class="btn ghost" onclick="tuRecall(false)">Not yet</button><button class="btn" onclick="tuRecall(true)">I had it</button>`:`<span class="hint">Out loud works best</span><button class="btn" onclick="tuLook()">Show me</button>`,
    e=>{if(typing(e))return;if(!s.seen&&(e.key==="Enter"||e.key===" ")){if(e.preventDefault)e.preventDefault();tuLook()}else if(s.seen&&(e.key==="Enter"||e.key==="2"))tuRecall(true);else if(s.seen&&e.key==="1")tuRecall(false)})}
  go(`<p class="tk">${s.final?`Final check, ${nf} of 3`:s.more?"One more on the same topic":"Quick check"}</p>${promptHtml(q)}${exhibitHtml(q)}<div class="opts">${q.opts.map((_,i)=>optHtml(q,i,"tutorPick")).join("")}</div>`,
   q.answered?`<div class="vd ${q.ok?"ok":"no"}" role="status"><b>${q.ok?"Correct":"Not quite"}</b><span>${q.ok?"":s.added?"You'll get another one like it":"It's in Review now"}</span></div><button class="btn" onclick="tuNext()">Continue</button>`:`<span class="hint">${q.multi?`${q.sel.length} of ${q.cs.length} chosen`:"Pick an answer"}</span>`,
   e=>{if(typing(e))return;const k=+e.key;if(!q.answered&&k>=1&&k<=q.opts.length)tutorPick(k-1);else if(q.answered&&e.key==="Enter")tuNext()})}
function tuLook(){TU.steps[TU.i].seen=true;sfx("flip");tutorShow()}
/* a term you couldn't explain comes back as a flashcard, and the Tutor page lists it next time */
function tuRecall(ok){const T=TU,s=T.steps[T.i];if(s.t==="recall"){T.recN++;if(ok)T.rec++;else T.left.push(plain(s.h));fcMark(chkKey(T.o,s.h),ok)}tuNext()}
/* tapping a chosen option takes it back; the last choice of a "choose two" grades it */
function tutorPick(i){const T=TU,s=T.steps[T.i],q=s.q;if(q.answered)return;
  if(q.multi){const j=q.sel.indexOf(i);if(j>=0){q.sel.splice(j,1);return tutorShow()}q.sel.push(i);if(q.sel.length<q.cs.length)return tutorShow()}else q.sel=[i];
  lessonGrade(q);T.n++;if(q.ok)T.ok++;else if((T.more||0)<2&&T.pool&&T.pool.length){T.more=(T.more||0)+1;s.added=true;T.steps.push({t:"q",q:mk(T.pool.pop()),more:true})}
  tutorShow()}
function tutorEnd(){const T=TU,p=pct0(T.ok,T.n),nx=OBJS[OBJS.findIndex(x=>x[0]===T.o)+1];if(!T.saved){T.saved=true;delete S.tutAt[T.o];S.tut[T.o]=Object.assign({p,t:Date.now(),r:T.left.slice(0,12)},T.ideas);award("scholar");addXp(15);logDay("s");markActive();emit("lesson",{o:T.o,p});save()}
  focusView(`<div class="ph"><h1>Lesson done</h1><div class="ph-r"><button class="ib" onclick="tutorLeave()" aria-label="Close">${ic("x")}</button></div></div><section class="res"><div class="res-n"><b class="big num">${T.ok}/${T.n}</b><span>questions right</span></div>${T.recN?`<p>You could explain ${T.rec} of ${T.recN} terms without looking.${T.rec<T.recN?" The others are in your flashcards now.":""}</p>`:""}${T.ideas&&T.ideas.n?`<p>You explained ${T.ideas.m} of ${plural(T.ideas.n,"idea")} in your own words.</p>`:""}${T.left.length?`<p>Go over: ${T.left.map(esc).join(", ")}.</p>`:""}<p>${p>=80?"That's settled. Practice it once more in a few days.":"Read the lesson once more, then practice it."}</p><p class="res-x">+15 XP</p></section>
   <div class="rows">${rowBtn({icon:"learn",t:"Read the full lesson",go:`studyObj('${T.o}')`,cls:"slim"})}${nx?rowBtn({icon:"tutor",t:`Next: ${nx[0]} ${esc(nx[1])}`,go:`tutorStart('${nx[0]}')`,cls:"slim"}):""}${rowBtn({icon:"coach",t:"Back to today's plan",go:"coachHome()",cls:"slim"})}</div>
   <div class="actbar"><button class="btn ghost" onclick="tutorStart('${T.o}')">Again</button><button class="btn" onclick="startRound('obj','${T.o}')">Practice ${T.o}</button></div>`,{scene:"home"})}
function tutorLeave(){const f=TU&&TU.from;TU=null;openScreen(f&&f[0]!=="round"?f:["tutorHome"])}
