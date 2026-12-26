/* =====================================================================
   HANDS-ON LABS — the list of every lab in the exam, and the labs of EXAM.labs, where
   you set up a device or work at a PC's command line.
   Lab: {id, obj, also?, title, icon, device, brief, panels:[{name, fields:[...]}],
         tasks:[[text, st => bool]], hints:[...], solution:[[fieldId, value]], wrap}
   Field types: info {html} · calc {fn: st => html} · select {id,label,opts,init}
                toggle {id,label,init,on,off} · text {id,label,init,ph}
   Select options are strings or [value, label] pairs.
   A command-line lab has term:"win"|"linux", init:()=>state and solution:[commands, "@elevate"]
   instead of panels (engine/terminal.js runs the commands).
   ===================================================================== */
const LABS=EXAM.labs||[];
const labById=id=>LABS.find(L=>L.id===id);

/* ---------- every lab of the exam as one list ----------
   {id (for startLab), kind, title, obj, also, sub, stars (0 = not done), real} */
const LAB_SAVE={lab:"labs",cl:"clab",nl:"nlab",tbf:"tbf"};
let ALL_LABS=null;
function allLabs(){if(ALL_LABS)return ALL_LABS;const L=ALL_LABS=[];
  const add=(kind,x,id,o)=>L.push(Object.defineProperty(Object.assign({id,kind,title:x.title,obj:x.obj,also:x.also||[]},o),"stars",{get:()=>{const s=(S[LAB_SAVE[kind]]||{})[x.id];return s?s.stars||1:0}}));
  const faults=x=>`Break/Fix, ${x.faults.length} possible faults`;
  LABS.forEach(x=>add("lab",x,x.id,{sub:x.term?(x.term==="win"?"Command Prompt":"Linux terminal"):"Settings"}));
  CL_LABS.forEach(x=>add("cl",x,x.id,{sub:x.bf?faults(x):"Command line"}));
  TBF_LABS.forEach(x=>add("tbf",x,"tbf:"+x.id,{sub:faults(x)}));
  NL_SCEN.forEach((x,i)=>add("nl",x,"nl:"+i,{sub:plain(NW_LAB.name)}));
  return L}
const labsFor=o=>allLabs().filter(L=>L.obj===o||L.also.includes(o));
const labsForDom=d=>allLabs().filter(L=>[L.obj,...L.also].some(o=>domOf(o)===String(d)));
const labTodo=()=>allLabs().filter(L=>!L.stars);
const bareTitle=t=>String(t).replace(/^(Command Line|Linux Terminal|Terminal|PBQ): /,"");
/* opens any lab by its id in the list above */
function startLab(id){const s=String(id),i=s.indexOf(":"),k=i>0?s.slice(0,i):"",r=s.slice(i+1);
  if(k==="nl")return nlStart(+r);if(k==="tbf")return tbfStart(r);if(CL_LABS.some(x=>x.id===s))return clStart(s);
  const L=labById(s);if(!L)return labList();
  LB={L,st:labState(L),tab:0,used:0,hint:0,checked:!!L.term,off:null};LCTX=LB;labScreen()}

/* ---------- a lab's state and its requirements ---------- */
let LB=null,LCTX=null;   /* the open lab, and the lab the fields and the console write to (in an exam that's the question) */
function labFields(L){return (L.panels||[]).flatMap((p,i)=>p.fields.filter(f=>f.id).map(f=>Object.assign({panel:p.name,pi:i},f)))}
function labState(L){if(L.init)return Object.assign({log:[],hist:[],flags:{}},L.init());const st={};labFields(L).forEach(f=>{st[f.id]=f.init!==undefined?f.init:f.type==="toggle"?false:""});return st}
function labChecks(L,st){return L.tasks.map(([t,fn])=>{let ok=false;try{ok=!!fn(st)}catch(e){ok=false}return [t,ok]})}
const optV=o=>Array.isArray(o)?o[0]:o,optL=o=>Array.isArray(o)?o[1]:o;
const labShown=(f,v)=>f.type==="toggle"?(v?(f.on||"Enabled"):(f.off||"Disabled")):(optL((f.opts||[]).find(o=>optV(o)===v)||v)||v);

/* ---------- the settings screen of a device ---------- */
function labFieldHtml(f,st,k){const v=st[f.id];
  if(f.type==="info")return `<div class="lbinfo">${f.html}</div>`;
  if(f.type==="calc"){let h="";try{h=f.fn(st)}catch(e){}return `<div class="lbinfo lbcalc" id="lc_${k}" aria-live="polite">${h}</div>`}
  const lab=`<label class="lbl" for="lf_${f.id}">${f.label}</label>`;
  if(f.type==="select")return `<div class="lbf">${lab}<select id="lf_${f.id}" onchange="labSet('${f.id}',this.value)">${f.opts.map(o=>`<option value="${esc(optV(o))}" ${optV(o)===v?"selected":""}>${esc(optL(o)||"Choose")}</option>`).join("")}</select></div>`;
  if(f.type==="toggle")return `<div class="lbf">${lab}<button class="toggle ${v?"on":""}" role="switch" aria-checked="${!!v}" id="lf_${f.id}" onclick="labSet('${f.id}',${!v})">${v?(f.on||"Enabled"):(f.off||"Disabled")}</button></div>`;
  return `<div class="lbf">${lab}<input id="lf_${f.id}" class="ans sm" value="${esc(v)}" placeholder="${esc(f.ph||"")}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" oninput="labSet('${f.id}',this.value,true)"></div>`}
function labPanelHtml(c){const L=c.L;if(L.term)return termCon("t",L,c.st,"termElevate");const p=L.panels[c.tab]||L.panels[0];
  return `<div class="lbscreen"><div class="lbdev">${L.device}</div>${L.panels.length>1?`<div class="lbtabs" role="tablist">${L.panels.map((x,i)=>`<button class="lbtab" role="tab" aria-selected="${i===c.tab}" onclick="labTab(${i})">${esc(x.name)}${c.off&&c.off.includes(i)?'<i class="led r"></i>':""}</button>`).join("")}</div>`:""}
   <div class="lbform">${p.fields.map((f,k)=>labFieldHtml(f,c.st,k)).join("")}</div></div>`}
function labCalc(){const c=LCTX;if(!c||c.L.term)return;c.L.panels[c.tab].fields.forEach((f,k)=>{if(f.type==="calc")try{put("lc_"+k,f.fn(c.st))}catch(e){}})}
/* quiet: while typing, so the field keeps its cursor and only the calculated lines change */
function labSet(id,v,quiet){const c=LCTX;if(!c||(c.mock&&roundClosed()))return;c.st[id]=v;if(c.mock)taskTouched(c);
  if(quiet)return labCalc();labRender("lf_"+id)}
function labTab(i){if(!LCTX)return;LCTX.tab=i;labRender()}
function labRender(focusId){put("labdev",labPanelHtml(LCTX));const e=focusId&&document.getElementById(focusId);if(e&&e.focus)e.focus({preventScroll:true})}
/* the exam's counters and the paused copy, after a change in a hands-on question */
function taskTouched(q){q.touched=true;const t=document.getElementById("topinfo");if(t)t.innerHTML=navTop();tickExam();if(R&&R.kind==="mock")saveMock()}

/* ---------- a lab on its own ---------- */
function labScreen(){const c=LB;if(!c)return labList();const L=c.L,ch=labChecks(L,c.st),how=labHow(c);
  labFrame({id:"lab",title:esc(bareTitle(L.title)),obj:L.obj,tag:L.term?(L.term==="win"?"Command Prompt":"Linux terminal"):"settings",count:labCount(ch,how),leds:reqLeds(ch,how),job:L.brief,tasks:reqHtml(ch,how),
   dev:`<div id="labdev">${labPanelHtml(c)}</div>`,
   acts:`${L.term?"":`<button class="btn" onclick="labCheck()">Check my work</button>`}<button class="btn ghost" onclick="labHint()">${ic("bulb")}Hint</button><button class="btn ghost" onclick="labShowSol()">${ic("eye")}Solution</button><button class="btn ghost" onclick="startLab('${L.id}')">${ic("review")}Start over</button>`})}
const labHow=c=>c.done?"all":c.L.term?"live":c.checked?"all":"hide";
const labCount=(ch,how)=>how==="hide"?plural(ch.length,"requirement"):`${ch.filter(x=>x[1]).length} of ${ch.length} met`;
function labMarks(){const c=LB,ch=labChecks(c.L,c.st),how=labHow(c);put("labtasks",reqHtml(ch,how));put("labcount",labCount(ch,how));put("lableds",reqLeds(ch,how));return ch}
function labCheck(){const c=LB;if(!c)return;c.checked=true;const ch=labMarks(),ok=ch.filter(r=>r[1]).length;
  if(ok===ch.length)return labFinish();
  sfx("bad");put("labhint",`<section class="card miss" role="status"><h3>${ok} of ${ch.length} requirements met</h3><p>The ones marked in red aren't right yet. Read each one against the settings, then check again.</p></section>`)}
function labFinish(){const c=LB,L=c.L,stars=c.used>=2?1:c.used?2:3,prev=S.labs[L.id];let xp=0;c.done=true;
  if(!c.completed){c.completed=true;S.labs[L.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};if(!prev){xp=30;record(L.obj,true)}
    if(labsCleared()>=5)award("tech");markActive();emit("lab",{id:L.id});if(xp)addXp(xp);save();hud();sfx(stars===3?"level":"ok");if(stars===3)confetti(90)}
  labMarks();put("labhint","");
  const i=LABS.indexOf(L),n=LABS.slice(i+1).concat(LABS.slice(0,i)).find(x=>!S.labs[x.id]);
  put("labdone",labDone({stars,xp,say:starsSay(stars),wrap:L.wrap,again:`startLab('${L.id}')`,next:n?["Next lab",`startLab('${n.id}')`]:["All labs","labList()"]}));showPart("labdone")}
/* the last hint of a settings lab points at the tabs that aren't right yet */
function labHint(){const c=LB;if(!c||c.done)return;const L=c.L,H=L.hints,n=H.length+(L.term?0:1);c.used=Math.max(c.used,1);c.hint=Math.min(c.hint+1,n);let last="";
  if(c.hint>H.length){const F=labFields(L);c.off=[...new Set(L.solution.filter(([id,v])=>String(c.st[id])!==String(v)).map(([id])=>(F.find(f=>f.id===id)||{}).pi))].sort();labRender();
    last=c.off.length?`<li>${L.panels.length>1?`Look again at ${c.off.map(i=>`<b>${esc(L.panels[i].name)}</b>`).join(" and ")}. The tabs with a red light differ from the solution.`:"At least one setting on this screen still differs from the solution."}</li>`:"<li>Every setting matches the solution. Check your work.</li>"}
  put("labhint",`<section class="card hintc"><h3>Hint ${c.hint} of ${n}</h3><ol>${H.slice(0,c.hint).map(h=>`<li>${h}</li>`).join("")}${last}</ol></section>`);showPart("labhint")}
function labShowSol(){const c=LB;if(!c||c.done)return;c.used=2;
  if(c.L.term){c.play=c.play||{steps:c.L.solution.map(x=>x==="@elevate"?["",x,"Run as administrator"]:["",x]),i:0};put("labhint",playHtml(c.play,"labPlay"))}
  else put("labhint",`<section class="card play"><h3>One working solution</h3>${labSolTable(c.L)}<div class="row"><button class="btn sm" onclick="labApply()">Set it for me</button></div><p class="note">Better: set it yourself, then start over and do it from memory.</p></section>`);
  showPart("labhint")}
const labSolTable=L=>{const F=labFields(L);return `<dl class="solt">${L.solution.map(([id,v])=>{const f=F.find(x=>x.id===id)||{label:id,panel:""};return `<div><dt>${L.panels.length>1?`${esc(f.panel)}: `:""}${f.label}</dt><dd>${esc(labShown(f,v))}</dd></div>`}).join("")}</dl>`};
function labApply(){const c=LB;if(!c||c.done)return;c.used=2;if(c.L.term)return labPlay(true);c.L.solution.forEach(([id,v])=>c.st[id]=v);labRender();labCheck()}
/* runs the next command of the solution, or all that are left */
function labPlay(all){const c=LB,P=c&&c.play;if(!P||c.done)return;do{const x=P.steps[P.i++][1];if(x==="@elevate"){if(!c.st.admin)termElevate()}else termRun(x)}while(all&&P.i<P.steps.length&&!c.done);if(!c.done)put("labhint",playHtml(P,"labPlay"))}

/* ---------- command-line labs ---------- */
const TERM_KEYS={win:[["\\","\\"],["/","/"],['"','"'],["-","-"],[":",":"],["help","help",1]],linux:[["/","/"],["-","-"],["|"," | "],["~","~/"],["sudo","sudo "],["help","help",1]]};
const termCon=(p,L,st,elev)=>conHtml(p,{prompt:termPrompt(st),ph:"Type a command",keys:TERM_KEYS[st.shell==="linux"?"linux":"win"],
  log:(st.log||[]).length?conLog(st.log):`<div class="e sub">Type a command and press Enter. <b>help</b> lists the commands. ${L.term==="win"?"Add <b>/?</b> to a command to see how to use it.":"<b>man</b> and a command shows how to use it."} Tab finishes a word for you.</div>`,
  head:`<div class="con-h"><span>${L.device}</span>${L.term==="win"&&L.elev?`<button class="btn ghost sm" aria-pressed="${!!st.admin}" onclick="${elev}()">${ic("shield")}${st.admin?"Administrator":"Run as administrator"}</button>`:""}</div>`});
function termLog(st,line,out,prompt){if(/^(cls|clear)$/i.test(line.trim()))return;st.log=st.log||[];st.log.push(conLine(prompt,line,out));if(st.log.length>80)st.log=st.log.slice(-80)}
/* switches between a normal and an elevated window, which starts with an empty screen */
function termSwitch(st){st.admin=!st.admin;st.dp=null;
  st.cwd=st.admin?"C:\\Windows\\system32":st.home||"C:\\Users\\"+String(st.user).split("\\").pop();st.log=[`<span class="sub">${st.admin?"Administrator: Command Prompt":"Command Prompt, standard user"}</span>`]}
function termElevate(){const c=LCTX;if(!c||(c.mock&&roundClosed()))return;termSwitch(c.st);if(c.mock)taskTouched(c);labRender();conFocus("t")}
function termDraw(p,st){put(p+"term",conLog(st.log||[]));const e=document.getElementById(p+"prompt");if(e)e.textContent=termPrompt(st);conDownTo(p)}
function termRun(line){const c=LCTX;if(!c||!c.L.term||(c.mock&&roundClosed())||!String(line||"").trim())return "";
  const st=c.st,prompt=termPrompt(st),out=termExec(st,line);termLog(st,line,out,prompt);termDraw("t",st);
  if(c.mock){taskTouched(c);return out}
  jobFold("lab");const ch=labMarks();if(!c.done&&ch.every(r=>r[1]))labFinish();return out}
/* Tab: finishes the command, or the file or folder at the end of the line */
const LIN_WORDS=()=>[...new Set(`${LIN_HELP}, ${SEC_HELP}`.split(", ").map(x=>x.split(/[ |]/)[0]).filter(x=>/^[a-z][a-z0-9]+$/.test(x)&&x!=="and").concat("help"))];
function termTab(st,line){const lin=st.shell==="linux",part=/\S*$/.exec(line)[0],head=line.slice(0,line.length-part.length);let L;
  if(st.dp)L=["list disk","select disk ","clean","create partition primary","format fs=ntfs quick","assign letter=","exit"].filter(x=>x.startsWith(line.toLowerCase())).map(x=>x.slice(head.length));
  else if((!head.trim()||/^\s*sudo\s+$/.test(head)||/\|\s*$/.test(head))&&!/[\\/.~]/.test(part))L=(lin?LIN_WORDS():Object.keys(WIN_USAGE)).filter(x=>x.startsWith(part.toLowerCase())).map(x=>x+" ");
  else{const cut=Math.max(part.lastIndexOf("/"),lin?-1:part.lastIndexOf("\\"))+1,dir=part.slice(0,cut),base=part.slice(cut);
    if(lin){const at=lPath(st,dir||".");L=lF(st,at)&&lCan(st,at,4,/^\s*sudo\s/.test(line))?lKids(st,at).map(k=>[k.slice(at==="/"?1:at.length+1),lF(st,k).t==="d"]).filter(([n])=>n.startsWith(base)&&(base||n[0]!==".")).map(([n,d])=>dir+n+(d?"/":" ")):[]}
    else{const K=wChildren(st,wNorm(dir,st));L=K.dirs.concat(K.files).map(k=>k.split("\\").pop()).filter(n=>n.toLowerCase().startsWith(base.toLowerCase())).map(n=>dir+n)}}
  if(!L.length)return null;const one=shared(L),quote=L.length===1&&/\S\s+\S/.test(one)&&!st.dp;
  return {line:head+(quote?`"${one.trim()}"`:one.length>part.length?one:part),list:L.length>1&&one.length<=part.length?L.map(x=>x.trim()):null}}
CONS.t={hist:()=>LCTX.st.hist||[],run:c=>termRun(c),tab:l=>termTab(LCTX.st,l),say(t){LCTX.st.log=(LCTX.st.log||[]).concat(`<span class="sub">${esc(t)}</span>`);termDraw("t",LCTX.st)}};

/* ---------- labs inside a mock exam: graded per requirement, without feedback on the way ---------- */
function mkLabPbq(L){return {pbq:true,lab:true,mock:true,key:"pbq_lab_"+L.id,L,st:labState(L),tab:0,touched:false,d:domOf(L.obj),obj:L.obj,prompt:L.title,s:{title:bareTitle(L.title)},data:{rows:L.tasks.map(t=>({l:t[0]}))},ans:[]}}
/* what every hands-on question shows above its device */
const taskJob=(brief,tasks)=>`<div class="prompt sm">${brief}</div><details class="job" open><summary>Requirements<small>one point each, graded when you submit</small></summary>${reqHtml(tasks.map(t=>[t[0],false]),"hide")}</details>`;
const taskRows=(q,res)=>{let ok=0;q.rowRes=res.map(([t,good])=>{if(good)ok++;record(q.obj,good);return {l:t,good,mine:good?"Done":"Not met",ans:"See the solution"}});R.xp+=ok*4;return ok/res.length};
TASK.lab={
  tried:q=>!!q.touched,done:q=>!!q.touched,
  body(q){LCTX=q;return `${taskJob(q.L.brief,q.L.tasks)}<div id="labdev">${labPanelHtml(q)}</div>`},
  grade:q=>taskRows(q,labChecks(q.L,q.st)),
  sol:q=>`<h3>Solution</h3>${labSolHtml(q.L)}`,
  pack:q=>({t:"lab",lid:q.L.id,st:q.st,tab:q.tab,touched:q.touched}),
  unpack(o){const L=labById(o.lid);if(!L||!o.st||typeof o.st!=="object")return null;return Object.assign(mkLabPbq(L),{st:o.st,tab:+o.tab||0,touched:!!o.touched})},
  go:q=>`startLab('${q.L.id}')`,list:()=>LABS,make:mkLabPbq};
const cmdBlock=L=>`<pre class="cmds">${L.map(x=>x==="@elevate"?"(open Command Prompt with Run as administrator)":esc(x)).join("\n")}</pre>`;
const labSolHtml=L=>(L.term?cmdBlock(L.solution):labSolTable(L))+(L.wrap?`<div class="lesson">${L.wrap}</div>`:"");
ACH.push(["tech","Bench Pro","Finish 5 hands-on labs"]);
