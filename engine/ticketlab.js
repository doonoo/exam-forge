/* =====================================================================
   TICKET LAB — one set of screens for every simulated world.
   A world is described by a kit (NW_KITS): how to build it, what is on its map,
   what each device can show and do, and how to check that the work is done.
   Tickets are in NL_SCEN. Each has one symptom and a pool of possible causes;
   opening it picks one cause at random, preferring causes not fixed before.
   ===================================================================== */
const NL_SCEN=typeof EXAM!=="undefined"?EXAM.nlabs||[]:NL_DATA;   /* the Claude version has no EXAM object: its build puts the tickets in NL_DATA */
let NL=null;                                             /* the open ticket */
const NW_KITS={},nwKit=t=>NW_KITS[t.kit||"net"];
const NW_LAB=Object.assign({name:"Network Lab",ic:"🖧",
  intro:"Every ticket is a small working network with one thing wrong. Question the user, look at the devices, repair the fault and prove that it's gone.",
  look:"Pick a device on the map. PCs have a Windows command line, servers run Linux, switches and routers take Cisco-style commands. You can also open settings and test cables.",
  fix:"Change what's wrong on the device itself. The whole network reacts, so a wrong change can break something else. Undo takes it back.",
  prove:"Ask the user to try again. The lab also checks everybody else, the security settings and whether you saved.",
  clean:"no hints, nothing else broken, configuration saved",
  levels:["Start here","More devices, more suspects","Hard"]},(typeof EXAM!=="undefined"&&EXAM.ticketLab)||{});
const NW_KEY=((typeof EXAM!=="undefined"&&EXAM.key)||"netplus-gm")+":ticket",NW_V=1;   /* the open ticket is kept beside the save, not in it */
const NW_KEEP=["v","tid","fid","W","sel","tab","con","chat","hint","found","changed","n","tries","stage","wrong","co","cab","slip","dirty","auto"];
if(NL_SCEN.length)ACH.push(["rootcause","Root Cause Analyst",`Fix 25 different faults in the ${NW_LAB.name}`],["closedqueue","Empty Queue",`Solve every ${NW_LAB.name} ticket`]);
const nwEl=id=>document.getElementById(id);
const nwPut=(id,html)=>{const e=nwEl(id);if(e)e.innerHTML=html};
const nwOne=a=>a[Math.floor(Math.random()*a.length)];
const nwStars=n=>"★".repeat(n)+"☆".repeat(3-n);
const nwTk=id=>NL_SCEN.find(t=>t.id===id);
const nwGot=t=>{const f=(S.nlab[t.id]||{}).f||{};return t.pool.filter(x=>f[x.id]).length};
const nwAll=()=>NL_SCEN.reduce((a,t)=>a+t.pool.length,0),nwHave=()=>NL_SCEN.reduce((a,t)=>a+nwGot(t),0);
const nwN=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
function nwKeep(){try{if(!NL||NL.mock)return;if(NL.stage==="done"){localStorage.removeItem(NW_KEY);return}const o={};for(const k of NW_KEEP)o[k]=NL[k];localStorage.setItem(NW_KEY,JSON.stringify(o))}catch(e){}}
function nwOpen(){try{const o=JSON.parse(localStorage.getItem(NW_KEY)),t=o&&o.v===NW_V&&nwTk(o.tid);return t&&o.W&&typeof o.W==="object"&&t.pool.some(f=>f.id===o.fid)?o:null}catch(e){return null}}
function nwForget(){/* resetting progress also throws away the open ticket */NL=null;try{localStorage.removeItem(NW_KEY)}catch(e){}}

/* ----- the list of tickets ----- */
function nwRow(t){const b=S.nlab[t.id],n=nwGot(t);return `<button class="scen" onclick="nlStart(${NL_SCEN.indexOf(t)})"><div><div class="t">${t.title}</div><div class="d"><span class="tag">Obj ${t.obj}</span>${t.tag} · <span class="nwnb">${n} of ${t.pool.length} fixed</span></div></div><span class="badge ${b?"done":""}">${b?nwStars(b.stars):"new"}</span></button>`}
function nwResumeHtml(){const o=nwOpen(),t=o&&nwTk(o.tid);return t?`<button class="continue" onclick="nlResume()"><span class="cl">Resume</span><span class="cw">${t.title}</span><span class="cy">${nwN(o.n,"step")} so far. Everything is as you left it.</span></button>`:""}
function nlHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);const L=NW_LAB;
  app.innerHTML=`<div class="topline"><button class="back" onclick="labsHub()">← Labs</button><span class="counter">${nwHave()} of ${nwAll()} causes fixed</span></div><h1>${L.ic} ${L.name}</h1>
  <p class="sub">${L.intro} Each symptom has several possible causes, and you get a different one each time, so there's no answer to memorize.</p>
  ${nwResumeHtml()}<div class="row nwtop"><button class="btn" onclick="nlRandom()">🎲 Give me a ticket</button></div>
  <details class="plist"><summary>How a ticket works</summary><div class="lesson"><ol><li><b>Ask.</b> Did anything change, and who else has it? That narrows it down before you touch anything.</li><li><b>Look.</b> ${L.look}</li><li><b>Fix.</b> ${L.fix}</li><li><b>Prove it.</b> ${L.prove}</li><li><b>Name the root cause.</b> Then you get the full comparison: how each possible cause would have looked, and what stops it from coming back.</li></ol><p>Stars: one for a proven fix, one for naming the root cause on the first try, one for clean work (${L.clean}).</p></div></details>
  ${L.levels.map((h,k)=>{const T=NL_SCEN.filter(t=>t.lvl===k+1);return T.length?`<h2>${h}</h2><div class="lhgrid">${T.map(nwRow).join("")}</div>`:""}).join("")}`}

/* ----- opening a ticket ----- */
const NW_LAST={};
function nwNext(t){/* a cause you haven't fixed yet, and never the same one twice in a row */const f=(S.nlab[t.id]||{}).f||{},ids=t.pool.map(x=>x.id),left=ids.filter(x=>!f[x]);let p=left.length?left:ids;if(p.length>1)p=p.filter(x=>x!==NW_LAST[t.id]);return NW_LAST[t.id]=nwOne(p)}
function nwBind(t,fid,p){/* what follows from the ticket and doesn't need saving */const K=nwKit(t);return {t,K,i:NL_SCEN.indexOf(t),f:t.pool.find(x=>x.id===fid),H:p.H,W0:nlCopyOf(p.W),undo:[],msg:null,tip:"",sec:null,sure:false,rev:null,res:null}}
const nlCopyOf=o=>JSON.parse(JSON.stringify(o));
function nwNew(t,fid){const K=nwKit(t),p=K.make(t,fid);return Object.assign({v:NW_V,tid:t.id,fid,W:p.W,sel:K.first(t),tab:null,con:{},chat:{},hint:0,found:0,changed:0,n:0,tries:0,stage:"work",wrong:[],co:null,cab:{},slip:0},nwBind(t,fid,p))}
function nlStart(i,fid){const t=NL_SCEN[i];if(!t)return nlHome();NL=nwNew(t,fid||nwNext(t));nwKeep();nwShow()}
function nlResume(){const o=nwOpen();if(!o)return nlHome();const t=nwTk(o.tid);let p;try{p=nwKit(t).make(t,o.fid)}catch(e){return nlHome()}NL=Object.assign(o,nwBind(t,o.fid,p));if(NL.stage==="review")NL.stage="work";nwShow()}
function nlRandom(){const n=nwHave(),cap=n<3?1:n<10?2:3,left=NL_SCEN.filter(t=>nwGot(t)<t.pool.length);let T=left.filter(t=>t.lvl<=cap);if(!T.length)T=left.length?left:NL_SCEN;nlStart(NL_SCEN.indexOf(nwOne(T)))}
function nwOver(){if(!NL.sure){NL.sure=true;nwPut("nwacts",nwActsHtml());return}const {hint,mock}=NL;NL=nwNew(NL.t,NL.fid);NL.hint=hint;if(mock)nwMockBind(mock);nwKeep();nwDraw();nwTouched()}

/* ----- the ticket screen ----- */
const nwClock=()=>`${NL.K.clock(NL.W)} · ${nwN(NL.n,"step")}`;
function nwShow(){stopTimer();keyHandler=null;window.scrollTo(0,0);const t=NL.t;
  app.innerHTML=`<div class="topline"><button class="back" onclick="nlHome()">← Tickets</button><span class="tag">Obj ${t.obj}</span><span class="counter" id="nwclock">${nwClock()}</span></div><div id="nwstrip">${nwStripHtml()}</div>${NL.stage==="done"?nwDoneHtml():nwHtml()}`;nwDown()}
/* people and map come first, then the device you work on. Next to each other when the window is wide enough */
const nwSeen=()=>`<div class="ticket" id="nwtk">${nwTkHtml()}</div><div id="nwmapbox">${nwMapHtml()}</div>`;
function nwHtml(){const K=NL.K;return `<div class="nwlay"><div class="nwleft">${nwSeen()}<details class="plist nwnotes"><summary>📒 ${K.notes}</summary>${K.docs(NL.H,NL.t)}</details></div>
  <div class="nwright"><div id="nwcard" aria-live="polite">${nwCardHtml()}</div><div class="card nwpan" id="nwpan">${nwPanHtml()}</div><div class="row nwacts" id="nwacts">${nwActsHtml()}</div></div></div>`}
function nwDraw(){/* redraw every part without leaving the screen */if(NL.stage==="done"&&!NL.mock)return nwShow();nwLight();nwPut("nwtk",nwTkHtml());nwPut("nwcard",nwCardHtml());nwPut("nwpan",nwPanHtml());nwDown()}
function nwLight(){/* the parts that follow the world, without touching what the user is typing in */const c=nwEl("nwclock");if(c)c.textContent=nwClock();nwPut("nwstrip",nwStripHtml());nwPut("nwmapbox",nwMapHtml());nwPut("nwacts",nwActsHtml())}
const nwGo=id=>{const e=nwEl(id);if(!e||!e.getBoundingClientRect||!e.scrollIntoView)return;const r=e.getBoundingClientRect(),h=window.innerHeight||800;if(r&&(r.top<0||r.top>h*.55))nwTop(id)};
const nwTop=id=>{const e=nwEl(id);if(e&&e.scrollIntoView)e.scrollIntoView({behavior:nwCalm()?"auto":"smooth",block:"start"})};
const nwCalm=()=>!!((document.body&&document.body.classList&&document.body.classList.contains("nofx"))||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches));
const nwDown=()=>{const t=nwEl("nwterm");if(t&&t.scrollHeight!=null)t.scrollTop=t.scrollHeight};
const NW_STEPS=[["Identify the problem","identify the problem"],["Establish a theory","form a theory"],["Test the theory","test it"],["Make a plan","plan the fix"],["Implement it","carry it out"],["Verify everything","verify everything"],["Document it","document the cause"]];
function nwAt(){/* the steps of the troubleshooting method this ticket is in, 0-based [from, to] */return NL.stage==="done"?[7,7]:NL.stage==="cause"?[6,6]:NL.stage==="review"?[5,5]:NL.changed?[3,4]:NL.n||Object.keys(NL.chat).length?[1,2]:[0,0]}
function nwStripHtml(){const [a,b]=nwAt();return `<div class="steps nwsteps" aria-hidden="true">${NW_STEPS.map((x,k)=>`<i class="${k<a?"on":k<=b?"cur":""}"></i>`).join("")}</div><p class="sub nwstep">${a>6?"All 7 steps done":`Step ${a+1}${b>a?" and "+(b+1):""} of 7: ${NW_STEPS.slice(a,b+1).map(x=>x[1]).join(" and ")}`}</p>`}

const nwWord=(k,d)=>(NL.K.words||{})[k]||d;                 /* a kit can phrase these its own way */
/* ----- talking to people ----- */
const nwAsks=()=>Object.assign({chg:"What changed?",see:"What do you see now?",oth:"Who else has it?"},NL.K.asks||{});
function nwTkHtml(){const t=NL.t,c=NL.chat,A=nwAsks(),by=NL.K.by(NL.W,t);
  return `<div class="h">TICKET · ${t.title.toUpperCase()}</div>${t.ticket}<div class="nwby">${by[0]}${by[1]?", "+by[1]:""}</div>
  ${["chg","see","oth"].filter(k=>c[k]).map(k=>`<div class="nwa"><span class="nwaq">${A[k]}</span>${c[k].map(x=>`<div>${x[0]?`<b>${tEsc(x[0])}:</b> `:""}${tEsc(x[1])}</div>`).join("")}</div>`).join("")}
  ${NL.stage==="done"?"":`<div class="chips nwask">${["chg","see","oth"].map(k=>`<button class="qt ${c[k]?"on":""}" onclick="nwAsk('${k}')">${A[k]}</button>`).join("")}</div>`}`}
function nwAsk(k){const K=NL.K,by=K.by(NL.W,NL.t)[0];NL.chat[k]=k==="chg"?[[by,NL.f.chg]]:k==="see"?K.goals(NL.W,NL.t).map(g=>[g.lab||g.who,g.say]):K.others(NL.W,NL.t,NL.f);nwKeep();nwPut("nwtk",nwTkHtml());nwPut("nwstrip",nwStripHtml());nwTouched()}

/* ----- the map ----- */
const NW_IC={};                                         /* 20 x 20 line symbols, filled in by the kits */
const nwIc=k=>`<svg class="nwic" viewBox="0 0 20 20" aria-hidden="true">${NW_IC[k]||NW_IC.box||""}</svg>`;
function nwGrid(cols,at,links,o){/* geometry for a map laid out on a grid: at = {id:[column,row]}, links = [[a,b,class]] */
  o=o||{};const h=o.h||50,gap=o.gap||24,rows=1+Math.max(...Object.values(at).map(p=>p[1])),cx=c=>(c+.5)*100/cols,cy=r=>r*(h+gap)+h/2,P={},L=[];
  for(const id in at)P[id]={x:cx(at[id][0]),y:cy(at[id][1]),h,w:o.w||100/cols-2.4};
  links.forEach(([a,b,cls],i)=>{const A=P[a],B=P[b];if(!A||!B)return;let pts;if(A.x===B.x||A.y===B.y)pts=[[A.x,A.y],[B.x,B.y]];else{const m=(at[a][1]<at[b][1]?A.y:B.y)+h/2+gap/2;pts=[[A.x,A.y],[A.x,m],[B.x,m],[B.x,B.y]]}L.push({i,a,b,pts,cls:cls||""})});
  return {H:rows*(h+gap)-gap,P,L,J:[]}}
function nwMapHtml(){const W=NL.W,K=NL.K,G=K.geo(W),f=n=>+n.toFixed(2);
  const line=x=>`<polyline id="nwl${x.i}" class="${x.cls||""}" points="${x.pts.map(p=>f(p[0])+","+f(p[1])).join(" ")}"/>`;
  const node=id=>{const q=G.P[id],c=K.face(W,id),on=NL.sel===id,at=q.bar?`left:${f(q.x0)}%;width:${f(q.x1-q.x0)}%;top:${q.y}px`:`left:${f(q.x)}%;top:${q.y}px;width:${f(q.w||21.6)}%`;
    return `<button class="${q.bar?"nwsw":"nwn"} ${on?"on":""} ${c.st||""}" id="nwd${id}" style="${at}" onclick="nwSel('${id}')" aria-pressed="${on}">${q.bar?`${nwIc(c.ic)}<b>${tEsc(c.a)}</b><span>${tEsc(c.b)}</span>`:`<b>${nwIc(c.ic)}<em${c.m?` class="nwlg"`:""}>${tEsc(c.a)}</em>${c.m?`<em class="nwsm" aria-hidden="true">${tEsc(c.m)}</em>`:""}</b><span>${tEsc(c.b)}</span>`}</button>`};
  const jack=j=>j.lab?`<span class="nwpl" style="left:${f(j.x)}%;top:${j.y}px">${j.n}</span>`:`<span class="nwj ${j.s}" style="left:${f(j.x)}%;top:${j.y}px" title="${j.t}"><i></i>${j.n}</span>`;
  return `<div class="nwmap" id="nwmap" style="height:${G.H}px" role="group" aria-label="${K.mapName||"Map"}. Pick a device to work on it."><svg viewBox="0 0 100 ${G.H}" preserveAspectRatio="none" aria-hidden="true">${G.L.map(line).join("")}</svg>${Object.keys(G.P).map(node).join("")}${G.J.map(jack).join("")}</div>${K.legend?`<p class="nwleg">${K.legend}</p>`:""}`}
function nwCool(){const b=nwEl("nwmap");if(!b||!b.querySelectorAll)return;b.querySelectorAll(".hot,.hurt").forEach(e=>e.classList.remove("hot","hurt"));b.querySelectorAll(".nwpk").forEach(e=>e.remove())}
function nwTravel(X){/* follow a trace on the map: the path lights up, and the place where it ends turns red if it died there */
  const b=nwEl("nwmap");if(!b||!b.querySelectorAll||!document.createElement)return;nwCool();const G=NL.K.geo(NL.W),P=[],add=q=>{const z=P[P.length-1];if(!z||z[0]!==q[0]||z[1]!==q[1])P.push(q)};
  for(const leg of X)for(const h of leg.path||[]){const g=G.L.find(z=>z.i===h.l),e=nwEl("nwl"+h.l);if(!g)continue;if(e)e.classList.add("hot");(g.a===h.id?g.pts:g.pts.slice().reverse()).forEach(add)}
  const last=X[X.length-1],bad=last&&!last.ok?last.steps.filter(s=>s.bad)[0]:null,hurt=bad&&nwEl("nwd"+bad.at);if(!P.length){if(hurt)hurt.classList.add("hurt");return}
  const dot=document.createElement("i");if(nwCalm()||!dot.animate){if(hurt)hurt.classList.add("hurt");return}
  dot.className="nwpk"+(bad?" no":"");b.appendChild(dot);const end=P[P.length-1];dot.style.left=end[0]+"%";dot.style.top=end[1]+"px";
  const an=dot.animate(P.map(p=>({left:p[0]+"%",top:p[1]+"px"})),{duration:Math.min(5000,Math.max(900,P.length*210)),easing:"linear"});an.onfinish=()=>{if(hurt&&hurt.isConnected)hurt.classList.add("hurt");dot.remove()}}

/* ----- the working panel: look at a device, or change something on it ----- */
const nwCon=id=>NL.con[id]=NL.con[id]||{s:{mode:"priv"},log:[],h:[]};
function nwSel(id){if(!NL||NL.stage==="done")return;NL.sel=id;NL.tab=null;NL.sec=null;NL.tip="";nwKeep();nwCool();nwPut("nwmapbox",nwMapHtml());nwPut("nwpan",nwPanHtml());nwDown();nwGo("nwpan")}
function nwTab(k){NL.tab=k;NL.sec=null;nwKeep();nwPut("nwpan",nwPanHtml());nwDown()}
function nwSec(k){NL.sec=NL.sec===k?null:k;nwPut("nwpan",nwPanHtml());nwDown()}
function nwPanHtml(){const {K,W,sel}=NL,c=K.face(W,sel),T=K.tabs(W,sel);let tab=NL.tab;if(!T.some(x=>x[0]===tab))tab=NL.tab=T[0][0];
  return `<div class="nwph">${nwIc(c.ic)}<div><b>${tEsc(c.a)}</b><span>${c.d}</span></div><button class="toggle nwup" onclick="nwTop('nwmapbox')" aria-label="Back to the map">Map ↑</button></div>
  ${T.length>1?`<div class="nwtabs" role="tablist">${T.map(([k,l])=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?"on":""}" onclick="nwTab('${k}')">${l}</button>`).join("")}</div>`:""}
  <div class="nwpane">${tab==="con"?nwConHtml():K.pane(W,sel,tab)}</div>`}
const nwFit=o=>(window.innerWidth||800)<600?String(o).replace(/(?: ?\.){5,} ?:/g," . . :"):String(o);   /* ipconfig's rows of dots push the values off a phone screen */
/* a line that is too long for the screen wraps under its own text, not under its label */
const nwHang=l=>{const m=/^ *\S.*?(?: {2,}|\. : )(?=\S)/.exec(l),c=m&&m[0].length<31?m[0].length:/^ */.exec(l)[0].length+2;return `<span class="nwh" style="--h:${c}ch">${tEsc(l)||" "}</span>`};
const nwTable=o=>String(o).split("\n").filter(l=>/\S(?: {2,}\S+.*){2,}/.test(l)).length>1;
const nwLogHtml=x=>`<div class="e ${nwTable(x.o)?"tbl":""}">${x.c!=null?`<span class="pr nwh" style="--h:2ch">${tEsc(x.p?x.p+" ":"")}${tEsc(x.c)}</span>`:""}${x.o===""?"":nwFit(x.o).split("\n").map(nwHang).join("")}</div>`;
function nwConHtml(){const {K,W,sel}=NL,c=nwCon(sel),C=K.con(W,sel);
  return `<div class="nwview" id="nwview">${C.view||""}</div><div class="nlterm nwterm ${K.wide?"wide":""}" id="nwterm" tabindex="0" role="log" aria-label="Output">${c.log.map(nwLogHtml).join("")||`<div class="e dim">${C.hello}</div>`}</div>
  ${C.typed?`<div class="nwin"><label class="mono" id="nwpr" for="nwcmd">${tEsc(K.prompt(W,sel,c.s))}</label><div class="nwinr"><textarea id="nwcmd" class="ans" rows="1" placeholder="${C.ph||"type a command"}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" onkeydown="nwKey(event)" oninput="nwGrow(this)"></textarea><button class="btn" onclick="nwRun()">Run</button></div></div>`:""}
  <div class="nwchips" role="group" aria-label="${C.typed?"Common commands":"What you can check"}">${C.chips.map(x=>{const [cmd,lab]=[].concat(x);return `<button class="${C.typed?"cmd":""}" onclick="nwRun(${tEsc(JSON.stringify(cmd))})">${tEsc(lab||cmd)}</button>`}).join("")}</div>
  ${C.book?`<details class="plist nwbook"><summary>Configuration snippets</summary><div>${C.book.map(([n,s],k)=>`<button onclick="nwSnip(${k})"><b>${n}</b><span class="mono">${tEsc(s)}</span></button>`).join("")}</div></details>`:""}
  <p class="sub nwtip" id="nwtip">${NL.tip}</p>`}
const nwGrow=e=>{const n=String(e.value).split("\n").length;e.rows=Math.min(7,Math.max(1,n))};
function nwSnip(k){const C=NL.K.con(NL.W,NL.sel),e=nwEl("nwcmd");if(!e)return;const c=nwCon(NL.sel),cfg=/config/.test(NL.K.prompt(NL.W,NL.sel,c.s));e.value=(cfg?"":"configure terminal\n")+C.book[k][1]+"\nend";nwGrow(e);if(e.focus)e.focus();nwPut("nwtip","Replace the capital letters with real values, then press Run.")}
const NW_BLANK=/\b(?:gi\d+\/[XY]|A\.B\.C\.D|W\.W\.W\.W|M\.M\.M\.M|NAME|PORT)\b|(?:^|[ ,.])N(?=[ ,]|$)|gi0\/0\.N/m;
function nwAct(label,fn){/* run something that may change the world: count the step, keep an undo point, notice changes */
  const K=NL.K,before=JSON.stringify(NL.W),sig=K.sig(NL.W),out=fn(NL.W);K.settle(NL.W);NL.n++;
  if(K.sig(NL.W)!==sig){NL.undo.push([before,label]);if(NL.undo.length>15)NL.undo.shift();NL.changed++;NL.stage="work";NL.rev=null;if(NL.msg&&NL.msg.k!=="hint")NL.msg=null}
  return out}
function nwLine(id,l){/* one line on a console, or one check on a bench */
  const K=NL.K,c=nwCon(id);if(/^(cls|clear)$/i.test(l)){c.log=[];return}const p=K.prompt(NL.W,id,c.s),lab=K.label?K.label(NL.W,id,l):l;let o;
  try{o=nwAct(lab,W=>K.exec(W,id,c.s,l))}catch(e){o="% The lab couldn't run that: "+e.message}
  c.log.push({p,c:lab,o:o==null?"":String(o)});if(c.log.length>40)c.log.shift();c.h=c.h.filter(x=>x!==l);c.h.push(l);if(c.h.length>30)c.h.shift();delete c.hi;
  if(!NL.found&&K.saw(NL.W,id,l,String(o),NL))NL.found=NL.changed?2:1;if(K.reveal)K.reveal(NL,id,String(o));NL.tip=K.tip?K.tip(id,l,NL):""}
function nwRun(cmd){if(!NL||NL.stage==="done"||nwShut())return;const id=NL.sel,e=nwEl("nwcmd"),raw=cmd!=null?String(cmd):String(e&&e.value||""),L=raw.split("\n").map(x=>x.trim()).filter(Boolean);if(!L.length)return;
  if(cmd==null&&NW_BLANK.test(raw)){NL.tip="Replace the capital letters (gi0/X, N, A.B.C.D, NAME) with real values first.";nwPut("nwtip",NL.tip);return}
  const card=NL.msg||NL.stage!=="work";for(const l of L.slice(0,40))nwLine(id,l);if(e&&cmd==null){e.value="";e.rows=1}nwAfter(card);if(e&&cmd==null&&e.focus)e.focus()}
function nwAfter(card){/* refresh after a command without rebuilding the input */const c=nwCon(NL.sel),K=NL.K;nwKeep();nwLight();nwPut("nwterm",c.log.map(nwLogHtml).join(""));if(K.con(NL.W,NL.sel).view)nwPut("nwview",K.con(NL.W,NL.sel).view);const p=nwEl("nwpr");if(p)p.textContent=K.prompt(NL.W,NL.sel,c.s);nwPut("nwtip",NL.tip);if(card)nwPut("nwcard",nwCardHtml());nwDown();nwTouched()}
function nwKey(e){const el=nwEl("nwcmd"),c=nwCon(NL.sel);if(!el)return;const one=!String(el.value).includes("\n");
  if(e.key==="Enter"&&!e.shiftKey){e.preventDefault&&e.preventDefault();nwRun();return}
  if(e.key==="?"&&NL.K.help){const h=NL.K.help(NL.W,NL.sel,c.s,String(el.value));if(h!=null){e.preventDefault&&e.preventDefault();c.log.push({p:NL.K.prompt(NL.W,NL.sel,c.s),c:el.value+"?",o:h});nwPut("nwterm",c.log.map(nwLogHtml).join(""));nwDown()}return}
  if(one&&e.key==="ArrowUp"&&c.h.length){c.hi=Math.max(0,(c.hi==null?c.h.length:c.hi)-1);el.value=c.h[c.hi]||"";e.preventDefault&&e.preventDefault()}
  else if(one&&e.key==="ArrowDown"&&c.h.length){c.hi=Math.min(c.h.length,(c.hi==null?c.h.length:c.hi)+1);el.value=c.h[c.hi]||"";e.preventDefault&&e.preventDefault()}}
function nwChange(label,fn){/* a change made with a button or a form instead of a command. The result shows in the panel */
  if(!NL||NL.stage==="done"||nwShut())return;let o;try{o=nwAct(label,fn)}catch(e){o="% "+e.message}o=String(o==null?"":o);const bad=/^%/.test(o);NL.res={t:label,o:o.replace(/^% ?/,""),bad};if(NL.K.reveal)NL.K.reveal(NL,NL.sel,o);nwKeep();nwDraw();nwTouched();if(bad)sfx("bad")}
const nwResHtml=()=>NL.res?`<div class="nwres ${NL.res.bad?"bad":""}" role="status"><b>${tEsc(NL.res.t)}</b>${tEsc(NL.res.o)}</div>`:"";
function nwUndo(){if(!NL||!NL.undo.length)return;const [w,l]=NL.undo.pop();NL.W=JSON.parse(w);NL.changed=Math.max(0,NL.changed-1);NL.n++;NL.stage="work";NL.rev=null;NL.msg=null;NL.res={t:"Undone",o:l};for(const id in NL.con)NL.con[id].s={mode:"priv"};toast("↩ Undone: "+tEsc(String(l).slice(0,60)));nwKeep();nwDraw();nwTouched()}

/* ----- hints: where to look, what to run, the trace, the fix ----- */
const NW_HINT=4;
function nwHint(){if(!NL||NL.stage==="done"||NL.mock)return;NL.hint=Math.min(NW_HINT,NL.hint+1);nwHintShow()}
function nwHintShow(){NL.msg={k:"hint"};if(NL.stage!=="work")NL.stage="work";nwKeep();nwPut("nwcard",nwCardHtml());nwPut("nwacts",nwActsHtml());nwPut("nwstrip",nwStripHtml());nwGo("nwcard");if(NL.hint===3)nwTravel(nwTrace())}
function nwTrace(){/* what happens right now when the user tries again: the first goal that fails, step by step */const K=NL.K,g=K.goals(NL.W,NL.t).find(x=>!x.ok);return g?K.trace(NL.W,g.g):[]}
const nwTraceHtml=X=>`<div class="nwx">${X.map(l=>`<div class="nwxl ${l.ok?"ok":"no"}"><b>${l.ok?"✔":"✘"} ${tEsc(l.t)}</b><ol>${l.steps.map(s=>`<li class="${s.bad?"bad":s.back?"back":""}"><span>${tEsc(NL.K.nick(NL.W,s.at))}</span><span>${tEsc(s.txt)}</span></li>`).join("")}</ol></div>`).join("")}</div>`;
function nwHintHtml(){const h=NL.hint,K=NL.K,T=NL.f.tell,where=K.tellAt(T,NL.W),X=h>=3?nwTrace():[];
  return `<div class="card nwhint"><b>💡 Hint ${h} of ${NW_HINT}</b><ol><li>The proof is on <b>${where[0]}</b>.${T[0]!==NL.sel?` <button class="toggle" onclick="nwSel('${T[0]}')">Open it</button>`:""}</li>
  ${h>1?`<li>${where[1]}</li>`:""}${h>2?`<li>${K.traceName}${X.length?":"+nwTraceHtml(X):": everything the user tries works now."}</li>`:""}
  ${h>3?`<li><b>The fix.</b> ${NL.f.fix}${NL.changed&&!NL.auto?" You have changed other things too: undo them, or start over, if the fix alone doesn't do it.":""}</li>`:""}</ol>
  <div class="row">${h<NW_HINT?`<button class="btn ghost" onclick="nwHint()">${["","What should I run there?",K.traceName,"Show me the fix"][h]}</button>`:`<button class="btn ghost" onclick="nwAuto()">Do it for me</button>`}<button class="btn ghost" onclick="NL.msg=null;nwPut('nwcard','');nwPut('nwacts',nwActsHtml())">Close</button></div></div>`}
function nwAuto(){/* carry out the documented fix */if(!NL||NL.stage==="done")return;const K=NL.K,out=[];for(const s of NL.f.sol){const l=K.stepName(s,NL.W);out.push(l);nwAct(l,W=>K.step(W,s))}NL.auto=true;NL.res=null;NL.msg={k:"note",h:`<div class="fb"><b class="v">Done. Now prove it.</b>${out.map(x=>`<div class="mono nwdid">${tEsc(x)}</div>`).join("")}</div>`};nwKeep();nwDraw();nwGo("nwcard")}

/* ----- proving it: the user first, then everybody else ----- */
function nwCardHtml(){if(NL.stage==="done")return nwDoneHtml();if(NL.stage==="cause")return nwCauseHtml();if(NL.stage==="review")return nwRevHtml();const m=NL.msg;return !m?"":m.k==="hint"?nwHintHtml():m.h}
function nwActsHtml(){if(NL.stage==="done")return "";if(NL.stage==="cause")return "";const u=NL.undo.length;
  return `${NL.mock?"":`<button class="btn" onclick="nwVerify()">✔ ${NL.K.ask||"Ask them to try again"}</button><button class="btn ghost" onclick="${NL.hint&&!(NL.msg&&NL.msg.k==="hint")?"nwHintShow()":"nwHint()"}" ${NL.hint>=NW_HINT&&NL.msg&&NL.msg.k==="hint"?"disabled":""}>💡 Hint${NL.hint?` (${NL.hint}/${NW_HINT})`:""}</button>`}<button class="btn ghost" onclick="nwUndo()" ${u?"":"disabled"}>↩ Undo</button><button class="btn ghost ${NL.sure?"sure":""}" onclick="nwOver()">${NL.sure?"Tap again to start over":"↺ Start over"}</button>`}
function nwVerify(){if(!NL||NL.stage==="done"||NL.mock)return;const K=NL.K,W=NL.W;nwCool();K.wait(W);NL.n++;NL.sure=false;const G=K.goals(W,NL.t);
  if(G.some(g=>!g.ok)){NL.tries++;NL.stage="work";sfx("bad");NL.msg={k:"test",h:`<div class="fb no"><b class="v">${NL.changed?nwWord("no","Not fixed yet."):nwWord("same","Nothing has changed yet, so nothing works better.")}</b>${G.map(g=>`<div>${g.ok?"✔":"✘"} <b>${tEsc(g.lab||g.who)}:</b> ${tEsc(g.say)}</div>`).join("")}</div>`}}
  else{NL.rev=Object.assign(K.review(W,NL.H,NL.t),{goals:G.map(g=>({who:g.who,lab:g.lab,say:g.say}))});NL.msg=null;if(nwClean()){NL.stage="cause";sfx("ok")}else{NL.stage="review";NL.slip++}}
  nwKeep();nwLight();nwPut("nwtk",nwTkHtml());nwPut("nwcard",nwCardHtml());nwGo("nwcard")}
const nwClean=()=>{const r=NL.rev;return !!r&&!r.rest.some(x=>!x.ok)&&!r.flags.length};
function nwRevHtml(){const r=NL.rev,bad=r.rest.filter(x=>!x.ok);
  return `<div class="card nwrev"><b>${nwWord("yes",`It works for ${tEsc(r.goals[0].who)}.`)} Before you close the ticket:</b>
  <ul>${r.goals.map(g=>`<li class="ok"><b>${tEsc(g.lab||g.who)}:</b> ${tEsc(g.say)}</li>`).join("")}${bad.length?bad.map(x=>`<li class="no">${tEsc(x.label)}. ${tEsc(x.say||"")}</li>`).join(""):r.rest.length?`<li class="ok">${tEsc(NL.K.restOk(r.rest))}</li>`:""}${r.flags.map(x=>`<li class="no">${tEsc(x)}</li>`).join("")}</ul>
  <p class="sub">Put these right and ask again. Closing it like this costs you the star for clean work.</p>
  <div class="row"><button class="btn ghost" onclick="NL.stage='cause';NL.dirty=true;nwKeep();nwLight();nwPut('nwcard',nwCardHtml());nwGo('nwcard')">Close it anyway</button></div></div>`}
function nwCauseHtml(){const t=NL.t;if(!NL.co)NL.co=shuffle(t.pool.map(x=>x.id));const w=NL.wrong,last=w.length?t.pool.find(x=>x.id===w[w.length-1]):null;
  return `<div class="card nwcause"><h3>✔ ${NL.dirty?nwWord("some","It works for the user."):nwWord("all","It works, for everybody.")} What was the root cause?</h3><p class="sub">A fix you can't explain comes back. Pick what was really wrong.</p>
  <div class="opts">${NL.co.map((id,k)=>{const f=t.pool.find(x=>x.id===id),x=w.includes(id);return `<button class="opt ${x?"bad":""}" ${x?"disabled":""} onclick="nwCause('${id}')"><span class="k">${k+1}</span><span>${f.cause}</span></button>`}).join("")}</div>
  ${last?`<div class="fb no"><b class="v">Not that one.</b>${nwUnlike(last)}</div>`:""}</div>`}
function nwUnlike(f){/* what that cause would have shown, and what this world showed instead */const K=NL.K,a=K.tellAt(f.tell,NL.W0),got=K.tellLine(NL.W0,f.tell);return `With that cause, ${a[2]} would have shown ${f.tell[3]}.${got?` Here it showed:<pre class="mono nwq">${tEsc(got)}</pre>`:" Here there was nothing like that."}`}
function nwCause(id){if(!NL||NL.stage!=="cause"||NL.mock)return;if(id!==NL.fid){if(!NL.wrong.includes(id))NL.wrong.push(id);sfx("bad");nwKeep();nwPut("nwcard",nwCardHtml());return}nwFinish()}

/* ----- closing the ticket ----- */
/* the Claude version counts answers and XP a little differently from the website */
const nwScore=(obj,ok)=>typeof addXp==="function"?record(obj,ok):record(+obj[0],ok,0,obj),nwXp=n=>{if(typeof addXp==="function")addXp(n);else{S.xp+=n;save();hud()}};
function nwFinish(){const t=NL.t,f=NL.f,first=!NL.wrong.length,helped=NL.hint>=NW_HINT,clean=!NL.hint&&!NL.dirty;
  const old=S.nlab[t.id],oldF=old&&old.f||{},again=!!oldF[f.id],stars=Math.max(1,(helped?0:1)+(first?1:0)+(clean?1:0)),bonus=f.bonus&&f.bonus.ok(NL.W),X=[];const xp=(n,m,l)=>X.push([again?m:n,l]);
  if(!helped)xp(30,10,"fixed and proven");if(first)xp(20,10,"root cause on the first try");if(clean)xp(15,5,"clean work");if(NL.found===1)xp(10,5,"proof before the first change");if(bonus)xp(10,5,f.bonus.txt);
  NL.end={stars,first,clean,helped,again,bonus,X,sum:X.reduce((a,x)=>a+x[0],0)};NL.stage="done";
  nwScore(t.obj,NL.hint<3);nwScore(t.obj,first);
  const F=Object.assign({},oldF);F[f.id]=Math.max(F[f.id]||0,stars);S.nlab[t.id]={stars:Math.max(old?old.stars:0,stars),probes:old&&old.probes!=null?Math.min(old.probes,NL.n):NL.n,f:F};
  markActive();qev("case");qev("lab");if(NL.end.sum)nwXp(NL.end.sum);if(stars===3)award("netlab");if(nwHave()>=25)award("rootcause");if(NL_SCEN.every(x=>nwGot(x)))award("closedqueue");save();hud();
  sfx(stars===3?"level":"ok");if(stars===3&&typeof confetti==="function")confetti(120);nwKeep();nwShow()}
function nwDoneHtml(){const t=NL.t,f=NL.f,E=NL.end,K=NL.K,W0=NL.W0,got=(S.nlab[t.id]||{}).f||{},left=t.pool.length-nwGot(t),yes=(ok,a,b)=>`<li class="${ok?"ok":"no"}">${ok?a:b}</li>`,q=x=>{const l=K.tellLine(W0,x.tell);return l?`<pre class="mono nwq">${tEsc(l)}</pre>`:""};
  return `<div class="card nwdone"><div class="nwend"><div><p class="sub">Ticket closed</p><h1>${t.title}</h1></div><div><div class="big" role="img" aria-label="${nwN(E.stars,"star")} out of 3">${nwStars(E.stars)}</div><p class="mono">${E.sum?`+${E.sum} XP`:"No XP this time"}</p></div></div>
  <ul>${yes(!E.helped,"Fixed and proven","Fixed, with the solution shown")}${yes(E.first,"Root cause on the first try","Root cause after "+nwN(NL.wrong.length,"wrong pick"))}${yes(E.clean,"Clean work: no hints, nothing left behind",NL.hint?`Clean work: ${nwN(NL.hint,"hint")} used`:"Clean work: closed with something still wrong")}${yes(NL.found===1,"You saw the proof before you changed anything",NL.found===2?"You saw the proof only after you had changed something":"You never ran the check that proves it")}${E.bonus?`<li class="ok">Bonus: ${f.bonus.txt}</li>`:f.bonus?`<li class="tip">Bonus you could have had: ${f.bonus.txt}</li>`:""}</ul></div>
  <h2>What was wrong</h2><div class="card lesson"><p><b>${f.cause}.</b></p><p>${f.why}</p><p><b>The fix.</b> ${f.fix}</p><p><b>So it doesn't come back.</b> ${f.stop}</p></div>
  <h2>How to tell the causes apart</h2><p class="sub">Same symptom, ${t.pool.length} possible causes. For each one there's a place where it shows.</p>
  <div class="nwcmp">${t.pool.slice().sort((a,b)=>(b===f)-(a===f)).map(x=>{const a=K.tellAt(x.tell,W0);return `<div class="${x===f?"me":""}"><b>${x===f?"This time: ":""}${x.cause}${got[x.id]?` <span class="tag">fixed</span>`:""}</b><p>${a[2][0].toUpperCase()+a[2].slice(1)} shows ${x.tell[3]}.</p>${x===f?q(x):""}</div>`}).join("")}</div>
  <h2>For the exam</h2><div class="card lesson"><p>${t.tip}</p></div>
  <details class="plist"><summary>${K.traceName}: where it stopped</summary>${nwTraceHtml(nwTraceOf(W0))}</details>
  <details class="plist"><summary>The ticket and the map again</summary>${nwSeen()}</details>
  <div class="row"><button class="btn" onclick="nlStart(${NL.i})">${left?`Another cause (${left} left)`:"Play it again"}</button><button class="btn ghost" onclick="nlRandom()">🎲 Next ticket</button><button class="btn ghost" onclick="nlHome()">All tickets</button></div>
  <div class="row"><button class="btn ghost" onclick="startRound('obj','${t.obj}')">🎯 Questions on ${t.obj}</button><button class="btn ghost" onclick="studyObj('${t.obj}')">📖 Study ${t.obj}</button></div>`}
function nwTraceOf(W){const K=NL.K,g=K.goals(W,NL.t).find(x=>!x.ok);return g?K.trace(W,g.g):[]}
/* a ticket inside a mock exam: these are replaced further down */
let nwTouched=()=>{},nwShut=()=>false;
/* ---------- a ticket inside the mock exam: no hints and no "try again", graded when the exam is submitted ---------- */
const NW_ROWS=["The problem in the ticket is solved","Nothing else is broken, and the change is saved","The root cause is named"];
function mkTkPbq(t,fid,saved){fid=fid||nwOne(t.pool).id;const n=saved?Object.assign(saved,nwBind(t,fid,nwKit(t).make(t,fid))):nwNew(t,fid),q={pbq:true,lab:true,tk:true,mock:true,touched:false,key:"pbq_nl_"+t.id,s:{id:"nl_"+t.id,title:NW_LAB.name+": "+t.title},L:{id:"nl_"+t.id,T:t,fid},T:t,fid,nl:n,rc:"",co:shuffle(t.pool.map(x=>x.id)),data:{rows:NW_ROWS.map(l=>({l}))},d:typeof domOf==="function"?domOf(t.obj):+t.obj[0],obj:t.obj,ans:typeof EXAM!=="undefined"?[]:{p:[],n:[]},prompt:t.title};n.mock=q;return q}
function nwMockBind(q){NL.mock=q;q.nl=NL}
function nwMockBody(q){NL=q.nl;NL.mock=q;setTimeout(nwDown,0);
  return `<div class="prompt nwmp"><b>Troubleshooting task.</b> Work on the ticket below: find the fault, repair it without breaking anything else, and name the root cause.</div>${nwHtml()}
  <label class="nwf nwrc"><span><b>Root cause</b></span><select class="ans" id="nwrc" onchange="nwMockRc(this.value)"><option value="">Choose…</option>${q.co.map(id=>`<option value="${id}" ${q.rc===id?"selected":""}>${q.T.pool.find(f=>f.id===id).cause}</option>`).join("")}</select></label>
  <p class="sub nwmn">Graded when you submit: ${NW_ROWS.map(x=>x.toLowerCase()).join("; ")}. Ask “${nwAsks().see}” to check your repair.</p>`}
function nwMockRc(v){const q=NL&&NL.mock;if(!q||nwShut())return;q.rc=v;nwTouched()}
function nwMockGrade(q){const N=q.nl,K=N.K,W=N.W,tried=q.touched;let r=[false,false,false];
  if(tried)try{K.wait(W);const ok=K.goals(W,q.T).every(g=>g.ok),v=K.review(W,N.H,q.T);r=[ok,ok&&!v.rest.some(x=>!x.ok)&&!v.flags.length,q.rc===q.fid]}catch(e){}
  q.rowRes=NW_ROWS.map((l,k)=>{if(tried)nwScore(q.obj,r[k]);return {l,good:r[k],mine:!tried?"Not attempted":r[k]?"done":k===2?(q.rc?q.T.pool.find(f=>f.id===q.rc).cause:"not named"):"not met",ans:k===2?q.T.pool.find(f=>f.id===q.fid).cause:"see the solution below"}});
  q.credit=r.filter(Boolean).length/3;q.ok=q.credit===1;q.answered=tried||typeof EXAM==="undefined";/* the Claude version counts whatever is left unanswered as a miss */q.pick=[];if(R)R.xp+=r.filter(Boolean).length*5;return q.credit}
const nwMockSol=(t,fid)=>{const f=t.pool.find(x=>x.id===fid);return `<div class="sub" style="margin-top:6px"><b>What was wrong:</b> ${f.cause}. ${f.why}<br><b>The fix:</b> ${f.fix}</div>`};
function nwMockPack(q){const o={};for(const k of NW_KEEP)o[k]=q.nl[k];return {t:"nl",id:q.T.id,fid:q.fid,nl:o,rc:q.rc,co:q.co,touched:!!q.touched,flag:!!q.flag}}
function nwMockUnpack(x){const t=nwTk(x.id);if(!t||!x.nl||!t.pool.some(f=>f.id===x.fid))return null;const q=mkTkPbq(t,x.fid,x.nl);q.rc=x.rc||"";if(Array.isArray(x.co)&&x.co.length===q.co.length&&x.co.every(id=>q.co.includes(id)))q.co=x.co;q.touched=!!x.touched;q.flag=!!x.flag;return q}
function nwMockSwap(qs){/* one of the simulations becomes a ticket from the same domain, so the exam keeps its domain weights */
  const T=NL_SCEN.filter(t=>t.lvl<3);if(!T.length)return qs;const of=t=>typeof domOf==="function"?domOf(t.obj):+t.obj[0],fits=s=>T.some(t=>of(t)===s.d),sims=shuffle(qs.filter(q=>q.pbq&&!q.lab&&!q.cl));
  const p=sims.find(fits)||(typeof EXAM==="undefined"&&qs.find(q=>q.cl&&fits(q)))||sims[0];if(!p)return qs;const same=T.filter(t=>of(t)===p.d);qs[qs.indexOf(p)]=mkTkPbq(nwOne(same.length?same:T));return qs}
nwShut=()=>!!(NL&&NL.mock&&(NL.mock.rowRes||(typeof roundClosed==="function"&&roundClosed())));   /* graded, or out of time */
nwTouched=()=>{const q=NL&&NL.mock;if(!q)return;q.touched=q.touched||NL.n>0||!!q.rc;const el=nwEl("topinfo");if(el){el.innerHTML=navTop();tickExam()}if(typeof saveMock==="function")saveMock();else if(typeof mockSave==="function")mockSave()};
/* hook into the exam. The website has separate functions for lab questions, the Claude version has one set for all */
{const done=qDone;qDone=function(q){return q&&q.tk?!!q.touched:done(q)}}
if(typeof labPbqBody==="function"){const b=labPbqBody,g=labPbqGrade,s=labSolHtml,o=startLab;labPbqBody=q=>q.tk?nwMockBody(q):b(q);labPbqGrade=q=>q.tk?nwMockGrade(q):g(q);labSolHtml=L=>L&&L.T?nwMockSol(L.T,L.fid):s(L);startLab=function(id){const t=/^nl_/.test(id)&&nwTk(String(id).slice(3));return t?nlStart(NL_SCEN.indexOf(t)):o(id)};
  const r=startRound;startRound=function(kind,arg){const x=r(kind,arg);if(kind==="mock"&&R&&R.kind==="mock"&&NL_SCEN.length){nwMockSwap(R.qs);showNavQ()}return x}}
else{const b=pbqBody,g=pbqGrade,m=mockPrep;pbqBody=q=>q.tk?nwMockBody(q):b(q);pbqGrade=q=>q.tk?nwMockGrade(q):g(q);mockPrep=qs=>nwMockSwap(m(qs))}
/* ---------- engine glue: the website only ---------- */
if(typeof EXAM!=="undefined"){const f=fresh;fresh=function(){return Object.assign(f(),{nlab:{}})};if(!S.nlab)S.nlab={};
  if(NL_SCEN.length){ACH.push(["netlab",NW_LAB.badge||"Packet Detective",`Close ${/^[AEIOU]/.test(NW_LAB.name)?"an":"a"} ${NW_LAB.name} ticket with 3 stars`]);
    const so=studyObj;studyObj=function(o){so(o);const l=NL_SCEN.map((t,i)=>[t,i]).filter(([t])=>t.obj===o);if(l.length)app.innerHTML+=`<h2>${NW_LAB.ic} ${NW_LAB.name} tickets for ${o}</h2><div class="row">${l.map(([t,i])=>`<button class="btn ghost" onclick="nlStart(${i})">${esc(t.title)}${S.nlab[t.id]?" "+nwStars(S.nlab[t.id].stars):""}</button>`).join("")}</div>`}}}
