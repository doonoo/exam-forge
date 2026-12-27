/* =====================================================================
   REFERENCE — sheets you can read, cover up and drill; the Objectives Map;
   and the Cram Sheet, a printable page built from your own weak spots.
   Sheet: {id, t, html, drill?}
   ===================================================================== */
function refList(){const L=(EXAM.refs||[]).slice(),row=(...c)=>`<tr>${c.join("")}</tr>`;
  if((EXAM.ports||[]).length){
    L.unshift({id:"_ports",t:"Port table",drill:"ports",html:`<table class="cheat"><tr><th>Port</th><th>Service</th><th>What for</th></tr>${EXAM.ports.map(p=>row(`<td class="mono"><b>${p[0]}</b><br><small>${p[1]||""}</small></td>`,`<td><b>${p[2]}</b></td>`,`<td class="sub">${p[3]||""}</td>`)).join("")}</table>`});
    if(EXAM.portInfo)L.splice(1,0,{id:"_portref",t:"Ports explained",drill:"ports",html:EXAM.ports.map(p=>{const i=EXAM.portInfo[p[0]]||{};return `<section class="pinfo"><h3><b class="mono">${p[0]}</b> ${esc(p[2])} <small>${p[1]||""}</small></h3><p>${i.what||p[3]}</p>${i.sec?`<p><b>Security.</b> ${i.sec}</p>`:""}${i.tip?`<p><b>Exam tip.</b> ${i.tip}</p>`:""}</section>`}).join("")})}
  if((EXAM.tools||[]).length)L.unshift({id:"_tools",t:EXAM.toolsTitle||"Tools and commands",drill:"tools",html:`<table class="cheat"><tr><th>Tool</th><th>Use it to</th></tr>${EXAM.tools.map(t=>row(`<td class="mono"><b>${esc(t[0])}</b></td>`,`<td>${cap(t[1])}${t[3]?`<div class="sub">${t[3]}</div>`:""}</td>`)).join("")}</table>`});
  L.push({id:"_acr",t:"Acronym glossary",drill:"acr",filter:true,html:`<table class="cheat" id="acrtab">${EXAM.acr.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(a=>`<tr data-k="${esc((a[0]+" "+a[1]).toLowerCase())}"><td class="mono"><b>${esc(a[0])}</b></td><td><b>${esc(a[1])}</b>${a[3]?`<div class="sub">${a[3]}</div>`:""}</td></tr>`).join("")}</table>`});
  if((EXAM.facts||[]).length)L.push({id:"_facts",t:"Key facts",html:`<table class="cheat">${EXAM.facts.map(f=>row(`<td><b>${f[0]}</b></td>`,`<td>${f[1]}</td>`)).join("")}</table>`});
  return L}
function refHome(){const L=refList(),r=(id,icon,d)=>{const x=L.find(y=>y.id===id);return x?rowBtn({icon,t:esc(x.t),d,go:`refShow('${id}')`}):""};
  view(`${pageHead("Reference","Sheets to read, cover up and drill.",{back:["Learn","studyHome()"]})}
   <label class="find">${ic("search")}<input class="ans" type="search" placeholder="Find a term, port or command" oninput="refSearch(this.value)" aria-label="Find a term, port or command"></label><div id="rfound"></div>
   <div id="rlist"><div class="rows two">${r("_ports","net",`${(EXAM.ports||[]).length} ports to know by heart`)}${r("_portref","shield","What each one does, and its secure version")}${r("_tools","fix",`${(EXAM.tools||[]).length} commands and what they're for`)}${r("_acr","list",`${EXAM.acr.length} terms`)}${r("_facts","bulb",`${(EXAM.facts||[]).length} one-liners`)}
    ${(EXAM.refs||[]).map(x=>rowBtn({icon:"note",t:esc(x.t),d:x.d?esc(x.d):refHint(x.html),go:`refShow('${x.id}')`})).join("")}</div>
   <h2>More</h2><div class="rows two">${rowBtn({icon:"path",t:"Objectives Map",d:"Every objective, what covers it and how you're doing",go:"objMap()"})}${rowBtn({icon:"cram",t:"Cram Sheet",d:EDITION.print?"One printable page of your weak spots":"Your weak spots on one page",go:"cramSheet()"})}${rowBtn({icon:"calc",t:"Calculator",d:EXAM.subnet?"Standard, subnetting and VLSM":"Standard and subnetting",go:"openCalc()"})}${rowBtn({icon:"cards",t:"Flashcards",d:"The same material on a schedule",go:"fcHome()"})}</div></div>`,{tab:"learn",nav:["refHome"],scene:"study"})}
/* the first headings of a sheet, as its description */
const refHint=h=>{const H=[...String(h).matchAll(/<(?:h3|th)[^>]*>(.*?)<\/(?:h3|th)>/g)].map(m=>plain(m[1])).filter((x,i,A)=>x.length>2&&A.indexOf(x)===i).slice(0,3);return esc(H.join(", "))};
function refSearch(v){v=String(v||"").trim();const b=document.getElementById("rlist");if(b)b.hidden=!!v;put("rfound",v?findHtml(v):"")}
let RC=false;
function refShow(id,find){const L=refList(),i=L.findIndex(x=>x.id===id),r=L[i];if(!r)return refHome();RC=false;const table=/<table/.test(r.html);
  view(`${pageHead(esc(r.t),"",{back:["Reference","refHome()"]})}
   ${r.filter?`<label class="find">${ic("search")}<input class="ans" type="search" value="${esc(find||"")}" placeholder="Filter" oninput="refFilter(this.value)" aria-label="Filter"></label>`:""}
   ${table?`<div class="row">${swToggle(false,"refCover()","Cover the answers","Tap a row to check yourself").replace('class="sw"','class="sw" id="rcov"')}</div>`:""}
   <div class="lesson sheetx" id="refbody" onclick="refPeek(event)">${rich(r.html)}</div>
   <div class="actbar"><span class="hint"></span><button class="btn ghost" onclick="refShow('${L[(i+1)%L.length].id}')">Next sheet</button>${r.drill?`<button class="btn" onclick="startRound('drill','${r.drill}')">Drill this</button>`:""}</div>`,{tab:"learn",nav:["refHome"],scene:"study"});
  if(find)refFilter(find)}
/* hide everything but the first column; a tap on a row shows it */
function refCover(){RC=!RC;const b=document.getElementById("refbody"),s=document.getElementById("rcov");if(b&&b.classList)b.classList.toggle("cover",RC);if(s&&s.setAttribute)s.setAttribute("aria-checked",RC);if(!RC&&b&&b.querySelectorAll)b.querySelectorAll("tr.peek").forEach(t=>t.classList.remove("peek"))}
function refPeek(e){if(!RC)return;const t=e.target&&e.target.closest&&e.target.closest("tr");if(t)t.classList.toggle("peek")}
function refFilter(v){v=String(v||"").toLowerCase();const t=document.getElementById("acrtab");if(!t||!t.querySelectorAll)return;t.querySelectorAll("tr").forEach(tr=>{tr.style.display=!v||(tr.dataset.k||"").includes(v)?"":"none"})}
/* a drill on one sheet */
const DRILL={ports:["Port drill",()=>genPort()],acr:["Acronym drill",()=>genAcr()],tools:["Tool drill",()=>genTool()]};
KIND.drill=k=>{const D=DRILL[k];if(!D)return;return launch({kind:"drill",name:D[0],go:`startRound('drill','${k}')`},distinct(15,D[1]))};

/* ---------- Objectives Map ---------- */
let MAPF="all";
function objMap(stay){const cnt=o=>poolFor({obj:o}).length,need={all:()=>true,weak:o=>{const p=objStat(o).p;return p!=null&&p<.8},open:o=>!objStat(o).a||!S.studied[o]};
  view(`${pageHead("Objectives Map","Every official objective, what the game has for it, and where you stand. Tap one for everything about it.",{back:["Reference","refHome()"]})}
   ${seg("Show",[["all","All"],["weak","Under 80%"],["open","Not covered yet"]],MAPF,v=>`MAPF='${v}';objMap(true)`)}
   ${Object.entries(DOMS).map(([d,v])=>{const L=objsOf(d).filter(([o])=>need[MAPF](o));return L.length?`<h2>${esc(v[0])}<span class="h-n">${v[1]}% of the exam</span></h2><div class="map">${L.map(([o,t])=>{const x=objStat(o),un=poolFor({obj:o,type:"unseen"}).length,n=cnt(o);return `<button class="mp" onclick="objSheet('${o}')"><i class="led ${ledOf(x.p)}"></i><span class="mp-t"><b><u>${o}</u> ${esc(t)}</b><small>${plural(n,"question")}, ${n-un} seen${labsFor(o).length?`, ${plural(labsFor(o).length,"lab")}`:""}${casesFor(o).length?`, ${plural(casesFor(o).length,"case")}`:""}${S.studied[o]?", studied":""}</small></span><span class="rw-m ${ledOf(x.p)}">${x.a?Math.round(x.p*100)+"%":"new"}</span></button>`}).join("")}</div>`:""}).join("")||""}
   ${panelKey()}`,{tab:"learn",nav:["objMap"],scene:"study",stay})}

/* ---------- Cram Sheet ---------- */
let CRAM={weak:true,num:true,miss:true,bm:true};
function cramSheet(stay){const weak=coachWeak(5),rp=readiness().pct,sc=seenCount(),dl=daysLeft(),missQs=missPick(15).map(m=>QBY[m.key]).filter(Boolean),bmQs=WRITTEN.filter(q=>S.bm[q.key]),nums=refList().filter(r=>/^(_ports|_facts)$/.test(r.id)||/subnet|ad$|syslog|raid|cables|wincmd|controls/.test(r.id)).slice(0,4);
  const qc=(q,x)=>`<div class="cq"><p>${q.prompt}</p>${q.exhibit?exhibitHtml(q):""}<p class="ca"><b>${[].concat(q.c).join(" and ")}</b></p><p class="sub">${q.ex}</p>${x||""}</div>`;
  const stats=[rp!=null?`readiness ${rp}%`:"",`${pct0(sc,WRITTEN.length)}% of the bank seen`,`${Object.keys(S.studied).length} of ${OBJS.length} objectives studied`,dl!=null&&dl>=0?(dl?`${plural(dl,"day")} to go`:"exam day"):""].filter(Boolean).join(", ");
  view(`${pageHead("Pre-Exam Cram Sheet",`${EXAM.code}: ${stats}.`,{back:["Learn","studyHome()"],right:EDITION.print?`<button class="btn ghost sm noprint" onclick="if(window.print)window.print()">${ic("print")}Print</button>`:""})}
   <div class="noprint">${chipSet([["weak","Weak spots"],["num","Numbers"],["miss","Missed"],["bm","Saved"]],k=>CRAM[k],k=>`CRAM.${k}=!CRAM.${k};cramSheet(true)`)}</div>
   ${CRAM.weak?`<h2>Priority objectives</h2>${weak.map((x,i)=>{const L=lessonOf(x.o);return `<details class="fold cr" ${i<2?"open":""}><summary><i class="led ${ledOf(x.p)}"></i>${x.o} ${esc(x.t)}<span class="rw-m">${x.a?Math.round(x.p*100)+"%":"not tried"}</span></summary><div class="lesson"><ul class="keys">${(L.k||[]).slice(0,5).map(k=>`<li>${k}</li>`).join("")}</ul>${(L.tr||[]).length?`<h3>Don't mix these up</h3><ul class="traps">${L.tr.map(t=>`<li>${t}</li>`).join("")}</ul>`:""}<div class="row noprint"><button class="btn ghost sm" onclick="startRound('obj','${x.o}')">Practice 10</button><button class="btn ghost sm" onclick="studyObj('${x.o}')">Read the lesson</button></div></div></details>`}).join("")}`:""}
   ${CRAM.num&&nums.length?`<h2>Numbers to know cold</h2>${nums.map(r=>`<details class="fold cr"><summary>${esc(r.t)}</summary><div class="lesson">${rich(r.html)}</div></details>`).join("")}`:""}
   ${CRAM.miss?`<h2>Tricky missed questions (${missQs.length})</h2>${missQs.length?`<div class="cqs">${missQs.map(q=>qc(q)).join("")}</div>`:`<p class="lead">Nothing in Review right now.</p>`}`:""}
   ${CRAM.bm?`<h2>Saved questions (${bmQs.length})</h2>${bmQs.length?`<div class="cqs">${bmQs.slice(0,30).map(q=>qc(q,`<button class="lk noprint" onclick="toggleBookmark('${q.key}');cramSheet(true)">${ic("x")}Remove</button>`)).join("")}</div>`:`<p class="lead">Save a question with the star and it shows up here.</p>`}`:""}
   <div class="actbar noprint"><span class="hint"></span>${bmQs.length?`<button class="btn ghost" onclick="startRound('quick',{dom:'all',obj:'',drills:false,type:'bookmarked',n:${Math.min(20,bmQs.length)}})">Saved questions</button>`:""}<button class="btn" onclick="startRound('coach')">Practice weak spots</button></div>`,{tab:"learn",nav:["cramSheet"],scene:"study",stay})}
/* print every section, also the closed ones */
try{if(window.addEventListener){let shut=[];window.addEventListener("beforeprint",()=>{shut=[...document.querySelectorAll("details.cr:not([open])")];shut.forEach(d=>d.open=true)});window.addEventListener("afterprint",()=>{shut.forEach(d=>d.open=false);shut=[]})}}catch(e){}
