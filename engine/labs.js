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
const labsForDom=d=>allLabs().filter(L=>[L.obj,...L.also].some(o=>domOf(o)===+d));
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
  if(f.type==="calc"){let h="";try{h=f.fn(st)}catch(e){}return `${f.label?`<p class="lbl">${f.label}</p>`:""}<div class="lbinfo lbcalc" id="lc_${k}" aria-live="polite">${h}</div>`}
  const lab=`<label class="lbl" for="lf_${f.id}">${f.label}</label>`;
  if(f.type==="select")return `<div class="lbf">${lab}<select id="lf_${f.id}" onchange="labSet('${f.id}',this.value)">${f.opts.map(o=>`<option value="${esc(optV(o))}" ${optV(o)===v?"selected":""}>${esc(optL(o)||"Choose")}</option>`).join("")}</select></div>`;
  if(f.type==="toggle")return `<div class="lbf">${lab}<button class="toggle ${v?"on":""}" role="switch" aria-checked="${!!v}" id="lf_${f.id}" onclick="labSet('${f.id}',${!v})">${v?(f.on||"Enabled"):(f.off||"Disabled")}</button></div>`;
  return `<div class="lbf">${lab}<input id="lf_${f.id}" class="ans sm" value="${esc(v)}" placeholder="${esc(f.ph||"")}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" oninput="labSet('${f.id}',this.value,true)"></div>`}
function labPanelHtml(c){const L=c.L;if(L.term)return termCon("t",L,c.st,"termElevate");const p=L.panels[c.tab]||L.panels[0];
  return `<div class="lbscreen"><div class="lbdev">${devTitle(L.device)}</div>${L.panels.length>1?`<div class="lbtabs" role="tablist">${L.panels.map((x,i)=>`<button class="lbtab" role="tab" aria-selected="${i===c.tab}" onclick="labTab(${i})">${esc(x.name)}${c.off&&c.off.includes(i)?'<i class="led r"></i>':""}</button>`).join("")}</div>`:""}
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
   acts:labActs({over:["Start over",`startLab('${L.id}')`],sol:"labShowSol()",hint:"labHint()",main:L.term?null:["Check my work","labCheck()"]})})}
const labHow=c=>c.done?"all":c.L.term?"live":c.checked?"all":"hide";
const labCount=(ch,how)=>how==="hide"?plural(ch.length,"requirement"):`${ch.filter(x=>x[1]).length} of ${ch.length} met`;
function labMarks(){const c=LB,ch=labChecks(c.L,c.st),how=labHow(c);put("labtasks",reqHtml(ch,how));put("labcount",labCount(ch,how));put("lableds",reqLeds(ch,how));return ch}
function labCheck(){const c=LB;if(!c)return;c.checked=true;const ch=labMarks(),ok=ch.filter(r=>r[1]).length;
  if(ok===ch.length)return labFinish();
  sfx("bad");put("labhint",`<section class="card miss" role="status"><h3>${ok} of ${ch.length} requirements met</h3><p>The ones marked in red aren't right yet. Read each one against the settings, then check again.</p></section>`)}
function labFinish(){const c=LB,L=c.L,stars=c.used>=2?1:c.used?2:3,prev=S.labs[L.id];let xp=0;c.done=true;
  if(!c.completed){c.completed=true;S.labs[L.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};if(!prev){xp=30;record(L.obj,true)}
    markActive();emit("lab",{id:L.id});if(xp)addXp(xp);save();hud();sfx(stars===3?"level":"ok");if(stars===3)confetti(90)}
  labMarks();put("labhint","");
  const i=LABS.indexOf(L),n=LABS.slice(i+1).concat(LABS.slice(0,i)).find(x=>!S.labs[x.id]);
  labEnd("lab",labDone({stars,xp,say:starsSay(stars),wrap:L.wrap}),["Do it again",`startLab('${L.id}')`],n&&["Next lab",`startLab('${n.id}')`])}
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
const TERM_KEYS={win:[["\\","\\"],["/","/"],["-","-"],["|"," | "],['"','"'],[":",":"],["help","help",1]],linux:[["/","/"],["-","-"],["|"," | "],["~","~/"],["sudo","sudo "],["help","help",1]]};
const termCon=(p,L,st,elev)=>st.sh&&st.sh.ed?nedHtml(p,L,st):conHtml(p,{prompt:termPrompt(st),ph:"Type a command",keys:TERM_KEYS[st.shell==="linux"?"linux":"win"],
  log:(st.log||[]).length?conLog(st.log):`<div class="e sub">Type a command and press Enter. <b>help</b> lists the commands. ${L.term==="win"?"Add <b>/?</b> to a command to see how to use it.":"<b>man</b> and a command shows how to use it."} Tab finishes a word for you.</div>`,
  head:`<div class="con-h"><span>${devTitle(L.device)}</span>${L.term==="win"&&L.elev?`<button class="btn ghost sm" aria-pressed="${!!st.admin}" onclick="${elev}()">${ic("shield")}${st.admin?"Administrator":"Run as administrator"}</button>`:""}</div>`});
/* the text editor: nano on Linux, Notepad and edit on Windows (E.win). The shell keeps the open file in st.sh.ed, and the text
   you type goes there at once. CONS[p] says which machine it is (st), draws the console again (draw) and looks at the tasks
   after a change (kept). A console may also have snap (called before the editor writes or closes), left (nothing was written after
   all) and out (prints what the editor said when it closed) */
const nedKeys=(p,E)=>E.ask?`<span>${E.win?`Do you want to save changes to ${esc(E.name)}?`:"Save modified buffer?"}</span>${(E.win?[["y","Save"],["n","Don't save"],["c","Cancel"]]:[["y","Yes"],["n","No"],["c","Cancel"]]).map(([k,t])=>`<button id="${p}ned${k}" onclick="nedSay('${p}','${k}')">${E.win?"":`<b>${k==="c"?"^C":k.toUpperCase()}</b> `}${t}</button>`).join("")}`
  :E.win?[["S","Save","nedSave"],["Q","Close","nedExit"]].map(([k,t,f])=>`<button onclick="${f}('${p}')"><b>Ctrl+${k}</b> ${t}</button>`).join("")
  :[["O","Write Out","nedSave"],["X","Exit","nedExit"],["K","Cut","nedCut"],["U","Paste","nedPaste"]].map(([k,t,f])=>`<button onclick="${f}('${p}')" title="Ctrl+${k}"><b>^${k}</b> ${t}</button>`).join("");
const nedMsg=E=>E.msg?`<span>${E.win?esc(E.msg):`[ ${esc(E.msg)} ]`}</span>`:"";
const nedHtml=(p,L,st)=>{const E=st.sh.ed;return `<div class="con ned" onkeydown="nedKey(event,'${p}')">${L.device?`<div class="con-h"><span>${devTitle(L.device)}</span></div>`:""}<div class="ned-t"><span>${E.win?E.app:"GNU nano 7.2"}</span><b>${esc(E.name)}</b><span id="${p}nedmod">${E.t===E.orig?"":"Modified"}</span></div>
   <textarea id="${p}ned" class="ans" aria-label="The text of ${esc(E.name)}" wrap="off" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"${E.view?" readonly":""} oninput="nedType('${p}',this.value)">\n${esc(E.t)}</textarea>
   <div class="ned-m" id="${p}nedmsg" role="status">${nedMsg(E)}</div><div class="con-k ned-k" id="${p}nedkeys" role="group" aria-label="Keys of the editor">${nedKeys(p,E)}</div></div>`};
const nedOf=p=>{const st=CONS[p]&&CONS[p].st();return st&&st.sh&&st.sh.ed?st:null},nedEl=p=>document.getElementById(p+"ned");
const nedFocus=p=>{const e=nedEl(p);if(e&&e.focus)e.focus({preventScroll:true})};
function nedShow(p){const E=nedOf(p).sh.ed;put(p+"nedmsg",nedMsg(E));put(p+"nedkeys",nedKeys(p,E));const m=document.getElementById(p+"nedmod");if(m)m.textContent=E.t===E.orig?"":"Modified"}
function nedType(p,t){const st=nedOf(p);if(!st)return;const E=st.sh.ed;E.t=t;E.msg="";E.ask=false;nedShow(p)}
/* puts a text into the box and the cursor to a place in it */
function nedPut(p,t,at){const e=nedEl(p);if(e){e.value=t;try{e.setSelectionRange(at,at)}catch(x){}}nedType(p,t);nedFocus(p)}
/* cuts the marked text, or the line with the cursor. Lines cut one after the other stay together, as in nano */
function nedCut(p){const st=nedOf(p),e=nedEl(p);if(!st||!e||st.sh.ed.view)return;const E=st.sh.ed,t=E.t;let a=e.selectionStart||0,b=e.selectionEnd||0;const line=a===b;if(line){a=t.lastIndexOf("\n",a-1)+1;b=t.indexOf("\n",a)+1||t.length}const run=line&&E.cutAt===a&&E.cutLen===t.length;E.cut=(run?E.cut:"")+t.slice(a,b);nedPut(p,t.slice(0,a)+t.slice(b),a);E.cutAt=a;E.cutLen=E.t.length}
function nedPaste(p){const st=nedOf(p),e=nedEl(p);if(!st||!e||!st.sh.ed.cut||st.sh.ed.view)return;const E=st.sh.ed,a=e.selectionStart||0,b=e.selectionEnd||a;E.cutAt=null;nedPut(p,E.t.slice(0,a)+E.cut+E.t.slice(b),a+E.cut.length)}
function nedSave(p){const st=nedOf(p),C=CONS[p];if(!st||C.shut&&C.shut())return false;const was=C.snap&&C.snap(),line=st.sh.ed.line,ok=shellOf(st).save(st);st.sh.ed.ask=false;nedShow(p);nedFocus(p);if(ok)C.kept(line,was);else if(C.left)C.left();return ok}
function nedExit(p){const st=nedOf(p);if(!st)return;const E=st.sh.ed;if(E.t===E.orig)return nedClose(p);E.ask=true;nedShow(p);const y=document.getElementById(p+"nedy");if(y&&y.focus)y.focus()}
function nedSay(p,k){const st=nedOf(p);if(!st)return;if(k==="y"){if(nedSave(p))nedClose(p)}else if(k==="n")nedClose(p);else{st.sh.ed.ask=false;st.sh.ed.msg="Cancelled";nedShow(p);nedFocus(p)}}
/* back to the prompt. crontab -e changes the table only now */
function nedClose(p){const st=nedOf(p);if(!st)return;const C=CONS[p],was=C.snap&&C.snap(),{line,cron}=st.sh.ed,out=shellOf(st).close(st);if(out&&C.out)C.out(out);else if(out)st.log=(st.log||[]).concat(esc(out));C.draw();conFocus(p);if(cron&&/installing/.test(out))C.kept(line,was);else if(C.left)C.left()}
function nedKey(e,p){const st=nedOf(p);if(!st)return;const k=String(e.key||"").toLowerCase(),el=nedEl(p),stop=()=>{if(e.preventDefault)e.preventDefault()};
  if(st.sh.ed.ask){const a={y:"y",n:"n",escape:"c"}[k]||(k==="c"&&e.ctrlKey?"c":null);if(a){stop();nedSay(p,a)}return}
  if(!e.ctrlKey||e.altKey||e.metaKey)return;const f=st.sh.ed.win?{s:nedSave,q:nedExit}[k]:{o:nedSave,s:nedSave,k:nedCut,u:nedPaste}[k]||(k==="x"&&(!el||el.selectionStart===el.selectionEnd)?nedExit:null);if(f){stop();f(p)}}

function termLog(st,line,out,prompt){if(/^(cls|clear)$/i.test(line.trim()))return;st.log=st.log||[];st.log.push(conLine(prompt,line,out));if(st.log.length>80)st.log=st.log.slice(-80)}
/* switches between a normal and an elevated window, which starts with an empty screen */
function termSwitch(st){st.admin=!st.admin;st.dp=null;st.sh={};
  st.cwd=st.admin?"C:\\Windows\\system32":st.home||"C:\\Users\\"+String(st.user).split("\\").pop();st.log=[`<span class="sub">${st.admin?"Administrator: Command Prompt":"Command Prompt, standard user"}</span>`]}
function termElevate(){const c=LCTX;if(!c||(c.mock&&roundClosed()))return;termSwitch(c.st);if(c.mock)taskTouched(c);labRender();conFocus("t")}
function termDraw(p,st){put(p+"term",conLog(st.log||[]));const e=document.getElementById(p+"prompt");if(e)e.textContent=termPrompt(st);conDownTo(p)}
function termRun(line){const c=LCTX;if(!c||!c.L.term||(c.mock&&roundClosed())||!String(line||"").trim()&&!(c.st.sh&&c.st.sh.ask))return "";
  const st=c.st;if(st.sh&&st.sh.ed){shellOf(st).close(st);labRender()}if(st.shell==="linux")LINUX.tick(st);const prompt=termPrompt(st),out=termExec(st,line);termLog(st,line,out,prompt);if(st.sh&&st.sh.ed){labRender();nedFocus("t")}else termDraw("t",st);
  jobFold("lab");termKept();return out}
function termKept(){const c=LCTX;if(c.mock)return taskTouched(c);const ch=labMarks();if(!c.done&&ch.every(r=>r[1]))labFinish()}
/* Tab: finishes the command, or the file or folder at the end of the line */
function termTab(st,line){const X=shellOf(st).tab(st,line),part=X.part,head=line.slice(0,line.length-part.length),L=X.L;
  if(!L.length)return null;const one=shared(L),quote=!X.raw&&L.length===1&&/\S\s+\S/.test(one);
  return {line:head+(quote?`"${one.trim()}"`:one.length>part.length||L.length===1?one:part),list:L.length>1&&one.length<=part.length?L.map(x=>x.trim()):null}}
CONS.t={st:()=>LCTX&&LCTX.st,draw:()=>labRender(),kept:()=>termKept(),shut:()=>!!LCTX.mock&&roundClosed(),hist:()=>LCTX.st.hist||[],run:c=>termRun(c),tab:l=>termTab(LCTX.st,l),say(t){LCTX.st.log=(LCTX.st.log||[]).concat(`<span class="sub">${esc(t)}</span>`);termDraw("t",LCTX.st)}};

/* ---------- labs inside a mock exam: graded per requirement, without feedback on the way ---------- */
function mkLabPbq(L){return {pbq:true,lab:true,mock:true,key:"pbq_lab_"+L.id,L,st:labState(L),tab:0,touched:false,d:domOf(L.obj),obj:L.obj,prompt:L.title,s:{title:bareTitle(L.title)},data:{rows:L.tasks.map(t=>({l:t[0]}))},ans:[]}}
/* what every hands-on question shows above its device */
const taskBoard=(brief,tasks,dev)=>`<div class="wb"><section class="wb-a"><div class="prompt sm">${brief}</div><details class="job" open><summary>Requirements<small>one point each, graded when you submit</small></summary>${reqHtml(tasks.map(t=>[t[0],false]),"hide")}</details></section><section class="wb-b">${dev}</section></div>`;
const taskRows=(q,res)=>{let ok=0;q.rowRes=res.map(([t,good])=>{if(good)ok++;record(q.obj,good);return {l:t,good,mine:good?"Done":"Not met",ans:"See the solution"}});R.xp+=ok*4;return ok/res.length};
TASK.lab={
  tried:q=>!!q.touched,done:q=>!!q.touched,
  body(q){LCTX=q;return taskBoard(q.L.brief,q.L.tasks,`<div id="labdev">${labPanelHtml(q)}</div>`)},
  grade:q=>taskRows(q,labChecks(q.L,q.st)),
  sol:q=>`<h3>Solution</h3>${labSolHtml(q.L)}`,
  pack:q=>({t:"lab",v:2,lid:q.L.id,st:q.st,tab:q.tab,touched:q.touched}),
  /* a field that is new since the exam was paused starts out as in a new lab. Before 2.0.0 a command-line lab ran on a simpler machine: unless it was solved, it starts over */
  unpack(o){const L=labById(o.lid);if(!L||!o.st||typeof o.st!=="object")return null;const q=mkLabPbq(L);Object.assign(q,{st:Object.assign(q.st,o.st),tab:+o.tab||0,touched:!!o.touched});return L.term&&o.v!==2&&!labChecks(L,q.st).every(r=>r[1])?mkLabPbq(L):q},
  go:q=>`startLab('${q.L.id}')`,list:()=>LABS,make:mkLabPbq};
const cmdBlock=L=>`<pre class="cmds">${L.map(x=>x==="@elevate"?"(open Command Prompt with Run as administrator)":esc(x)).join("\n")}</pre>`;
const labSolHtml=L=>(L.term?cmdBlock(L.solution):labSolTable(L))+(L.wrap?`<div class="lesson">${L.wrap}</div>`:"");
ACH.push(["tech","Bench Pro","Finish 5 hands-on labs"]);
on("totals",()=>{if(labsCleared()>=5)award("tech")});
