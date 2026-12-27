/* =====================================================================
   PROGRESS — saving and backups, the progress page, trophies and settings.
   Loaded last: every module has its saved fields in DEFAULTS by now, and the
   last line reads the save. The save and old backup codes stay compatible;
   downloaded files carry an exam ID.
   ===================================================================== */
const PREVIOUS_SAVE=KEY+":before-restore";
let saveWarning="",unreadableSave=false,pendingRestore=null;
/* the header shows a warning only when something isn't saved */
function storageNotice(message){
  const changed=saveWarning!==message;
  saveWarning=message;
  const badge=document.getElementById("sync"),label=document.getElementById("storageStatus");
  if(badge){
    badge.textContent=message?"Not saved":"";
    badge.hidden=!message;
    badge.title=message||"Saved on this device";
  }
  if(label)label.textContent=message;
  if(changed&&message)toast(esc(message),"warn");
}
function persistProgress(quiet){
  if(unreadableSave)return false;
  let ok=true;
  if(!quiet)S.t=Date.now();
  try{
    localStorage.setItem(KEY,JSON.stringify(EDITION.pack(S)));
    if(saveWarning)storageNotice("");
  }catch{
    storageNotice("Progress is only in memory. Download a backup before leaving.");
    ok=false;
  }
  emit("saved",{quiet:!!quiet,ok});
  return ok;
}
function checkedProgress(data){
  const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  const count=x=>Number.isSafeInteger(x)&&x>=0;
  const percent=x=>count(x)&&x<=100;
  const text=x=>typeof x==="string";
  function requireValid(ok){if(!ok)throw new Error("Incomplete or invalid progress data.")}
  // Merge defaults into older saves. Check nested settings before the UI reads them.
  function merge(defaults,value){
    if(Array.isArray(defaults)){requireValid(Array.isArray(value));return value}
    if(!object(defaults)){
      requireValid(typeof defaults===typeof value);
      if(typeof value==="number")requireValid(Number.isFinite(value)&&value>=0);
      return value;
    }
    requireValid(object(value));
    const result={...defaults};
    for(const [k,v] of Object.entries(value)){
      requireValid(!["__proto__","constructor","prototype"].includes(k));
      result[k]=Object.hasOwn(defaults,k)?merge(defaults[k],v):v;
    }
    return result;
  }
  requireValid(object(data)&&data.v===1&&count(data.xp)&&object(data.daily)&&
    object(data.dom)&&object(data.obj)&&Array.isArray(data.miss)&&Array.isArray(data.exams));
  const state=merge(fresh(),data);
  const values=(group,valid)=>requireValid(Object.values(group).every(valid));
  for(const group of [state.dom,state.obj])values(group,v=>object(v)&&count(v.a)&&count(v.c)&&v.c<=v.a);
  for(const group of [state.labs,state.cases,state.clab,state.nlab,state.tbf])values(group,v=>object(v)&&count(v.stars)&&v.stars<=3);
  for(const group of [state.daily,state.dchal])requireValid(count(group.streak)&&count(group.best));
  for(const group of [state.simBest,state.rh])values(group,percent);
  for(const group of [state.ach,state.studied,state.clabReal,state.tbfReal,state.seen,state.bm])values(group,count);
  values(state.fc,v=>object(v)&&count(v.b)&&v.b<=4&&count(v.due));
  values(state.tut,v=>object(v)&&percent(v.p)&&count(v.t));
  values(state.bfWhy.last,v=>object(v)&&percent(v.pct)&&count(v.t));
  values(state.cf,v=>object(v)&&count(v.n)&&count(v.ok)&&v.ok<=v.n);
  values(state.exams,v=>object(v)&&["mock","boss"].includes(v.k)&&percent(v.p)&&count(v.t));
  values(state.miss,v=>object(v)&&text(v.key)&&count(v.box)&&v.box<GRAD&&count(v.due));
  values(state.q.list,v=>object(v)&&text(v.id)&&text(v.t)&&count(v.n)&&count(v.g)&&v.g>0);
  requireValid(count(state.freezes)&&state.freezes<=2&&state.wgoal>0&&state.ui.fs>0&&state.ui.fs<=3);
  for(const k of ["fcCount","chests","spBest"])if(k in state)requireValid(count(state[k]));
  /* fields that are new in 2.0: a damaged entry is dropped, never a reason to refuse the save */
  const tidy=(group,valid)=>{for(const k of Object.keys(group))if(!valid(group[k]))delete group[k]};
  tidy(state.log,v=>object(v)&&Object.values(v).every(count));
  tidy(state.best,v=>object(v)&&count(v.p)&&count(v.t));
  tidy(state.bosses,v=>object(v)&&count(v.w)&&count(v.t));
  tidy(state.dlog,v=>text(v)&&/^[01]{1,40}$/.test(v));
  tidy(state.read,v=>Array.isArray(v)&&v.every(text));
  tidy(state.tutAt,v=>object(v)&&["k","of","ok","n","rec","recN","t"].every(x=>count(v[x]))&&Array.isArray(v.left)&&v.left.every(text)&&(!v.ideas||count(v.ideas.m)&&count(v.ideas.n)));
  for(const v of Object.values(state.tut))if("r" in v&&!(Array.isArray(v.r)&&v.r.every(text)))delete v.r;
  state.presets=state.presets.filter(v=>object(v)&&text(v.n)&&object(v.c)&&Array.isArray(v.c.doms));
  if(!["flip","pick","type"].includes(state.fcm))state.fcm="flip";
  return state;
}
/* Network+ also reads what the first game saved (engine/oldsave.js) */
const OLDER=typeof OLD==="undefined"?null:OLD;
function backupFile(){return {format:"exam-forge",version:1,examId:EXAM.id,progress:S}}
function backupCode(){return EXAM.codePrefix+":"+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function readBackup(input){
  const raw=String(input||"").trim();
  /* a code that went through a mail or a chat can have line breaks in it */
  const code=raw.match(/^([A-Za-z0-9_-]+):([A-Za-z0-9+/=\s]+)$/);
  if(code&&code[1]!==EXAM.codePrefix&&!(OLDER&&code[1]===OLDER.code))throw new Error("This code belongs to a different exam.");
  const data=JSON.parse(code?decodeURIComponent(escape(atob(code[2].replace(/\s+/g,"")))):raw);
  const wrapped=data&&typeof data==="object"&&("format" in data||"examId" in data||"progress" in data);
  if(wrapped){
    if(data.format!=="exam-forge"||data.version!==1)throw new Error("Unsupported backup format or version.");
    if(data.examId!==EXAM.id)throw new Error("This file belongs to a different exam.");
  }
  const progress=wrapped?data.progress:data;
  if(OLDER&&OLDER.is(progress))return {state:OLDER.read(progress),legacy:false};
  return {state:checkedProgress(progress),legacy:!wrapped&&!code};
}
function parseBackup(input){return readBackup(input).state}
/* the save that the last restore replaced */
function previousSave(){try{const x=localStorage.getItem(PREVIOUS_SAVE);return x?EDITION.read(JSON.parse(x)):null}catch{return null}}
function restoreMessage(message){
  const label=document.getElementById("bkmsg");
  if(label)label.textContent=message;
}
function restoreAsk(undo=false){
  pendingRestore=null;
  try{
    pendingRestore=undo?{state:EDITION.read(JSON.parse(localStorage.getItem(PREVIOUS_SAVE))),legacy:false}:
      readBackup(document.getElementById("rcode").value);
  }catch(error){
    restoreMessage(error instanceof SyntaxError?"That is not a valid backup.":error.message);
    return;
  }
  const {state,legacy}=pendingRestore,exam=esc(EXAM.title+" ("+EXAM.code+")");
  sheet("Replace your progress?",(legacy?
    `<p>This older file doesn't say which exam it is for. Check its file name before you go on.</p><label class="ckl"><input id="legacyConfirm" type="checkbox"> This backup is for ${exam}</label>`:
    `<p>${undo?"This is the save you had before this one.":"This backup is for "+exam+"."}</p>`)+
    `<table class="cheat"><tr><th></th><th>Now</th><th>After</th></tr><tr><td>XP</td><td class="num">${S.xp.toLocaleString()}</td><td class="num">${state.xp.toLocaleString()}</td></tr><tr><td>Questions answered</td><td class="num">${answered().toLocaleString()}</td><td class="num">${answered(state).toLocaleString()}</td></tr></table>
    <p class="note">What you have now is kept on this device, so you can go back once.</p>`,
    `<button class="btn ghost" onclick="pendingRestore=null;closeModal()">Cancel</button><button class="btn" onclick="doRestore()">Restore</button>`,"ask");
}
function doRestore(){
  if(!pendingRestore)return;
  if(pendingRestore.legacy&&!document.getElementById("legacyConfirm")?.checked){
    toast("Tick the box to confirm which exam this file is for.","warn");return;
  }
  const next=pendingRestore.state;
  let previous,wrote=false;
  next.epoch=next.t=Date.now();
  try{
    previous=unreadableSave?localStorage.getItem(KEY):JSON.stringify(EDITION.pack(S));
    const serialized=JSON.stringify(EDITION.pack(next));
    localStorage.setItem(PREVIOUS_SAVE,previous);
    if(localStorage.getItem(PREVIOUS_SAVE)!==previous)throw new Error("Snapshot failed");
    localStorage.setItem(KEY,serialized);
    wrote=true;
    if(localStorage.getItem(KEY)!==serialized)throw new Error("Write verification failed");
  }catch{
    if(wrote)try{localStorage.setItem(KEY,previous)}catch{}
    pendingRestore=null;closeModal();
    restoreMessage("Restore failed. Your current session is unchanged. Check available storage and download a backup.");
    return;
  }
  S=next;R=null;unreadableSave=false;pendingRestore=null;
  clearMock();emit("saved",{quiet:false,ok:true});
  closeModal();storageNotice("");hud();home();
  if(!saveWarning)toast("Progress restored");
}
function loadProgress(){
  let raw;
  try{
    raw=localStorage.getItem(KEY);
    if(raw){const x=JSON.parse(raw);S=EDITION.read(x);emit("loaded",x)}
  }catch{
    unreadableSave=!!raw;
    storageNotice(unreadableSave?"Could not read the old save. Automatic saving is paused to preserve it. Restore a valid backup.":
      "Device storage unavailable. Download a backup before leaving.");
  }
}

/* ---------- backup screen ---------- */
function saveScreen(){const was=previousSave();view(`${pageHead("Backup and restore",EDITION.saveLead(),{back:["Settings","settingsScreen()"]})}
   <p id="storageStatus" role="status" class="warnline">${esc(saveWarning)}</p>${EDITION.saveRows()}
   <div class="rows">${rowBtn({icon:"save",t:"Download a backup",d:"One file with everything: stats, streaks, labs and trophies",go:"downloadBackup()",cls:"hot"})}${rowBtn({icon:"note",t:"Copy a backup code",d:"Paste it in a note or a message to yourself",go:"copyCode()"})}</div><p id="bkmsg" class="note" role="status"></p>
   <h2>Restore</h2><p class="lead">Choose a backup file, or paste a code or the text of a file.</p>
   <textarea id="rcode" class="ans" rows="4" placeholder="Paste a backup code here" aria-label="Backup code or file contents"></textarea>
   <div class="row"><label class="btn ghost filebtn">Choose a file<input type="file" accept=".json,.txt,application/json,text/plain" onchange="restoreFile(this)"></label><button class="btn" onclick="restoreAsk()">Restore</button></div>
   ${was&&(was.xp||answered(was))?`<div class="rows">${rowBtn({icon:"undo",t:"Go back to the save before",d:`${was.xp.toLocaleString()} XP and ${plural(answered(was),"answer")}${was.t?`, last used ${shortDate(was.t)}`:""}`,go:"restoreAsk(true)"})}</div>`:""}`,{tab:"progress",nav:["saveScreen"],scene:"home"})}
function restoreFile(el){const f=el&&el.files&&el.files[0];if(!f)return;f.text().then(t=>{const b=document.getElementById("rcode");if(b)b.value=t;restoreAsk()}).catch(()=>restoreMessage("That file can't be read. Open it and paste its contents instead."))}
async function downloadBackup(){const name=`${EXAM.id}-backup-${dayKey()}.json`,data=JSON.stringify(backupFile(),null,1);
  try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads").catch(()=>null):null;if(dl){await dl.save({filename:name,data});restoreMessage("Backup file saved.");return}
    const CP=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()&&window.Capacitor.Plugins;
    if(CP&&CP.Filesystem){const w=await CP.Filesystem.writeFile({path:name,data,directory:"DOCUMENTS",encoding:"utf8",recursive:true}).catch(()=>CP.Filesystem.writeFile({path:name,data,directory:"CACHE",encoding:"utf8"}));restoreMessage("Backup saved as "+name);if(CP.Share&&w&&w.uri)CP.Share.share({title:"Exam Forge backup",files:[w.uri]}).catch(()=>{});return}
    const url=URL.createObjectURL(new Blob([data],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);restoreMessage("Downloaded "+name)}
  catch(e){restoreMessage("A file can't be saved here. Copy a backup code instead.")}}
function copyCode(){const c=backupCode(),done=()=>restoreMessage("Backup code copied. Paste it somewhere safe.");
  try{navigator.clipboard.writeText(c).then(done,()=>fallbackCopy(c,done))}catch(e){fallbackCopy(c,done)}}
function fallbackCopy(c,done){const t=document.getElementById("rcode");if(t){t.value=c;if(t.select)t.select();try{if(document.execCommand("copy"))return done()}catch{}}restoreMessage("Select the code in the text box and copy it.")}

/* ---------- charts: hover, focus or tap a mark to read its value ---------- */
let TIP=null;
function tipShow(t){if(!TIP){TIP=document.createElement("div");TIP.id="tip";document.body.appendChild(TIP)}TIP.textContent=t.getAttribute("data-tip");TIP.hidden=false;
  const r=t.getBoundingClientRect(),w=TIP.offsetWidth,h=TIP.offsetHeight;TIP.style.left=clamp(r.left+r.width/2-w/2,8,Math.max(8,window.innerWidth-w-8))+"px";TIP.style.top=(r.top-h-8<8?r.bottom+8:r.top-h-8)+"px"}
function tipHide(){if(TIP)TIP.hidden=true}
try{["pointerover","focusin","click"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target&&e.target.closest&&e.target.closest("[data-tip]");if(t)tipShow(t);else tipHide()}));document.addEventListener("scroll",tipHide,true)}catch(e){}
const shortDate=t=>new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"});
/* exam scores against the pass line */
function examChart(L){if(!L.length)return `<p class="note">No exams yet.</p>`;const pass=passPct(),best=Math.max(...L.map(e=>e.p)),nm=e=>e.k==="mock"?"Mock exam":"Final boss";
  return `<figure class="xch"><div class="xch-p" role="img" aria-label="${L.map(e=>`${nm(e)} ${shortDate(e.t)}: ${scaled(e.p)}`).join(", ")}"><span class="xch-l" style="bottom:${pass}%"><b>Pass ${EXAM.pass}</b></span>${L.map((e,i)=>`<span class="xch-c" data-tip="${nm(e)}, ${shortDate(e.t)}: ${scaled(e.p)} (${e.p}%), ${e.p>=pass?"passed":"below the pass line"}"><i class="${e.p>=pass?"ok":""} ${e.k}" style="height:${Math.max(2,e.p)}%"></i>${i===L.length-1||e.p===best&&L.findIndex(x=>x.p===best)===i?`<b class="num" style="bottom:${Math.max(2,e.p)}%">${scaled(e.p)}</b>`:""}</span>`).join("")}</div>
   <figcaption class="key"><span><i class="sw1 ok"></i>passed</span><span><i class="sw1"></i>below the line</span></figcaption></figure>`}
/* one value over time, 0 to 100, with one line to aim for; P: [{t: time, v}] */
function lineChart(P,ref,refLabel,what){const a=P[0].t,z=P[P.length-1].t,x=t=>z===a?100:(t-a)/(z-a)*100,pts=P.map(p=>`${x(p.t).toFixed(2)},${100-p.v}`).join(" ");
  return `<figure class="lch"><div class="lch-p" role="img" aria-label="${what}, from ${P[0].v}% on ${shortDate(a)} to ${P[P.length-1].v}% on ${shortDate(z)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="gr" d="M0 0H100M0 50H100M0 100H100"/>${P.length>1?`<polygon class="ar" points="0,100 ${pts} 100,100"/><polyline class="ln" points="${pts}"/>`:""}</svg><span class="xch-l" style="bottom:${ref}%"><b>${refLabel}</b></span>
   ${P.map((p,i)=>`<i class="pt ${i===P.length-1?"last":""}" style="left:${x(p.t).toFixed(2)}%;bottom:${p.v}%" data-tip="${shortDate(p.t)}: ${p.v}%"></i>`).join("")}</div><figcaption class="lch-x"><span>${P.length>1?shortDate(a):""}</span><span>${shortDate(z)}</span></figcaption></figure>`}
/* every day of the last weeks; darker means more work */
const dayTime=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d,12).getTime()};
function dayWork(k){const L=S.log[k];if(!L)return S.rh[k]!=null?{n:5,t:"studied"}:{n:0,t:"nothing"};
  const w=[[L.a,"answer"],[L.f,"card"],[L.l,"lab"],[L.s,"lesson"]].filter(x=>x[0]).map(x=>plural(x[0],x[1]));return {n:(L.a||0)+(L.f||0)/2+(L.l||0)*12+(L.s||0)*8,t:w.join(", ")||(L.x?`${L.x} XP`:"nothing")}}
function activity(W){W=W||18;const mon=dayTime(weekKey())-(W-1)*7*DAY,now=dayTime(dayKey()),cells=[],months=[];let last=-1,on=0;
  for(let w=0;w<W;w++){const t0=mon+w*7*DAY,m=new Date(t0).getMonth();if(m!==last&&w<W-1){months.push(`<span style="grid-column:${w+1}">${new Date(t0).toLocaleDateString("en-US",{month:"short"})}</span>`);last=m}
    for(let d=0;d<7;d++){const t=t0+d*DAY;if(t>now+DAY/2){cells.push("<i class='off'></i>");continue}const k=dayKey(t),x=dayWork(k);if(x.n)on++;cells.push(`<i class="l${!x.n?0:x.n<10?1:x.n<30?2:x.n<60?3:4}" data-tip="${shortDate(t)}: ${x.t}"></i>`)}}
  return {on,html:`<figure class="act"><div class="act-m" style="grid-template-columns:repeat(${W},1fr)" aria-hidden="true">${months.join("")}</div><div class="act-g" role="img" aria-label="Active on ${on} of the last ${W*7} days">${cells.join("")}</div><figcaption class="key"><span>Less</span><span class="act-k"><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i></span><span>More</span></figcaption></figure>`}}
/* do you know what you know: how often each confidence tag was right, and what to expect of it */
const CALIB={sure:["Sure",90,100],unsure:["Unsure",55,80],guess:["Guessing",25,45]};
function calibration(){const c=S.cf,n=c.sure.n+c.unsure.n+c.guess.n;if(!n)return `<p class="note">Tag your answers Sure, Unsure or Guess during practice. After a few rounds this shows whether your confidence can be trusted, which decides where to spend your time on exam day.</p>`;
  const sp=c.sure.n?pct0(c.sure.ok,c.sure.n):null,gp=c.guess.n?pct0(c.guess.ok,c.guess.n):null;
  const say=n<20?"A few more tagged answers and this gets reliable.":sp!=null&&c.sure.n>=10&&sp<85?`When you say Sure, you're wrong ${100-sp}% of the time. Read those questions once more before you lock them in.`:gp!=null&&c.guess.n>=10&&gp>55?"Your guesses are better than you think. Trust your first pick more.":"Your confidence matches your results. When you're unsure on the exam, flag it and move on.";
  return `<div class="calib">${Object.entries(CALIB).map(([k,[l,a,b]])=>{const x=c[k],p=x.n?pct0(x.ok,x.n):null;return `<div class="cb-r"><span>${l}<small>${plural(x.n,"answer")}</small></span><div class="cb-t" data-tip="${l}: ${p==null?"no answers yet":`${x.ok} of ${x.n} right (${p}%)`}. Expect ${a} to ${b}%."><i class="rg" style="left:${a}%;width:${b-a}%"></i>${p==null?"":`<i class="mk" style="left:${p}%"></i>`}</div><b class="num">${p==null?"–":p+"%"}</b></div>`}).join("")}</div>
   <p class="key"><span><i class="sw1 mkk"></i>right answers</span><span><i class="sw1 rgk"></i>where it should be</span></p><p>${say}${S.luck?` You guessed ${plural(S.luck,"answer")} right by luck; those don't count toward readiness.`:""}</p>`}

/* ---------- progress ---------- */
function levelCard(){const L=level(),nx=RANKS.findIndex(r=>r===L.name)+1,at=nx*PACE.rank+1;return `<section class="lvc"><div class="lv-n num" aria-hidden="true">${L.l}</div><div><b>Level ${L.l}, ${esc(L.name)}</b>${meter(L.x/L.need*100)}<small>${(L.need-L.x).toLocaleString()} XP to level ${L.l+1}${nx<RANKS.length?`. ${esc(RANKS[nx])} at level ${at}`:""}. ${S.xp.toLocaleString()} XP in all.</small></div></section>`}
function progressScreen(){const r=readiness(),pe=passEst(),ex=S.exams.slice(-12),rh=Object.keys(S.rh).sort().slice(-40),A=activity(),got=ACH.filter(a=>S.ach[a[0]]),sc=seenCount(),wk=Object.keys(S.log).filter(k=>dayTime(k)>=dayTime(dayKey())-29*DAY),a30=wk.reduce((t,k)=>t+(S.log[k].a||0),0),c30=wk.reduce((t,k)=>t+(S.log[k].c||0),0);
  const done30=wk.length?`${plural(a30,"answer")} in the last 30 days${a30?`, ${pct0(c30,a30)}% right`:""}.`:"Everything you do from today shows up here.";
  view(`${pageHead("Progress","",{right:`<button class="ib" onclick="settingsScreen()" aria-label="Settings" title="Settings">${ic("gear")}</button>`})}
   ${levelCard()}
   <h2>Are you ready?</h2><section class="ready"><div class="rdy">${dial(r.pct)}<div><b>Readiness</b><p>${r.pct==null?"Answer 10 questions in a domain to start this number.":`Your accuracy, weighted the way the exam weights its domains${r.cover<100?`. It covers ${r.cover}% of the exam so far`:""}. Aim for 80% before you book.`}</p></div></div>
    <div class="rdy"><div class="est">${pe?`<b class="big num">${pe.p}%</b>`:`<b class="big num">–</b>`}</div><div><b>Pass estimate</b><p>${pe?`From your last ${Math.min(8,S.exams.length)} mock exams and final boss fights: ${pe.mean}% on average, and the pass line is near ${pe.need}%. ${pe.p>=80?"Looks ready: think about booking it.":pe.p>=50?"Close. Keep working on your weak objectives.":"Not there yet. Follow the Coach every day."}`:"Take two mock exams or final boss fights to see your chance of passing."}</p><small>A rough estimate, not an official prediction.</small></div></div></section>
   <h2>By domain</h2><div class="dbars">${Object.entries(DOMS).map(([d,v])=>{const x=S.dom[d]||{c:0,a:0},p=x.a?Math.round(x.c/x.a*100):null;return `<div class="db"><span class="db-n">${esc(v[0])}<small>${v[1]}% of the exam, ${plural(x.a,"answer")}</small></span><span class="db-v num">${p==null?"–":p+"%"}</span><div class="db-b" data-tip="${esc(v[0])}: ${x.c} of ${x.a} right"><i class="${ledOf(x.a?x.c/x.a:null)}" style="width:${p||0}%"></i><u style="left:80%"></u></div></div>`}).join("")}</div>
   <h2>By objective</h2>${patchPanel()}${panelKey()}
   <h2>Your days</h2><p class="lead">${done30} Longest streak: ${plural(S.daily.best,"day")}.</p>${A.html}
   ${rh.length?`<h2>Readiness over time</h2>${lineChart(rh.map(k=>({t:dayTime(k),v:S.rh[k]})),80,"Aim for 80%","Readiness")}`:""}
   <h2>Exam scores</h2>${examChart(ex)}${ex.length?`<details class="fold"><summary>All scores in a table</summary><table class="cheat"><tr><th>Date</th><th>Exam</th><th>Score</th></tr>${S.exams.slice().reverse().map(e=>`<tr><td>${shortDate(e.t)}</td><td>${e.k==="mock"?"Mock exam":"Final boss"}</td><td class="num">${scaled(e.p)} (${e.p}%)</td></tr>`).join("")}</table></details>`:`<div class="row"><button class="btn ghost" onclick="mockHub()">Take a mock exam</button></div>`}
   <h2>Confidence calibration</h2>${calibration()}
   <h2>Question bank</h2><p class="lead">You have seen ${sc.toLocaleString()} of ${WRITTEN.length.toLocaleString()} questions.</p>${meter(sc/WRITTEN.length*100)}<div class="rows two">${rowBtn({icon:"review",t:"In Review",d:missDueN()?`${missDueN()} due now`:"None due now",m:S.miss.length,go:"reviewHub()"})}${rowBtn({icon:"star",t:"Saved questions",d:"Practice the ones you starred",m:bmCount(),go:`startRound('quick',{dom:'all',obj:'',drills:false,type:'bookmarked',n:20})`,off:!bmCount()})}</div>
   <div class="h2r"><h2>Trophies</h2><button class="lk" onclick="trophies()">See all ${ACH.length}</button></div>${got.length?`<div class="tros">${got.sort((a,b)=>S.ach[b[0]]-S.ach[a[0]]).slice(0,4).map(tro).join("")}</div>`:`<p class="lead">Answer your first question to earn the first one.</p>`}`,{tab:"progress",nav:["progressScreen"],scene:"home"})}
/* ---------- trophies ---------- */
const tro=a=>{const t=S.ach[a[0]],p=!t&&ACH_P[a[0]]?ACH_P[a[0]]():null;return `<div class="tro ${t?"got":""}">${ic(t?"trophy":"lock")}<div><b>${esc(a[1])}</b><small>${esc(a[2])}</small>${p?`${meter(p[0]/p[1]*100,"thin")}<small class="num">${Math.min(p[0],p[1]).toLocaleString()} of ${p[1].toLocaleString()}</small>`:t>1e12?`<small>${shortDate(t)}</small>`:""}</div></div>`};
function trophies(){achCheck();const got=ACH.filter(a=>S.ach[a[0]]).sort((a,b)=>S.ach[b[0]]-S.ach[a[0]]),near=a=>{const p=ACH_P[a[0]]&&ACH_P[a[0]]();return p?p[0]/p[1]:-1},left=ACH.filter(a=>!S.ach[a[0]]).sort((a,b)=>near(b)-near(a));
  view(`${pageHead("Trophies",`${got.length} of ${ACH.length} earned.`,{back:["Progress","progressScreen()"]})}${meter(got.length/ACH.length*100)}
   ${got.length?`<h2>Earned</h2><div class="tros">${got.map(tro).join("")}</div>`:""}${left.length?`<h2>Still to get</h2><div class="tros">${left.map(tro).join("")}</div>`:""}`,{tab:"progress",nav:["trophies"],scene:"home"})}

/* ---------- settings ---------- */
const setRow=(t,d,ctl)=>`<div class="set"><span><b>${t}</b>${d?`<small>${d}</small>`:""}</span>${ctl}</div>`;
const flip=(k,on)=>`S.${k}=${on?"false":"true"};save();settingsScreen(true)`;
function setGoal(v){S.wgoal=+v;save();settingsScreen(true)}
function themeCards(){return `<div class="thm">${THEMES.map(t=>{const ok=themeOk(t),on=S.theme===t.id,v=t.id==="light"?{bg:"#f3f6fb",panel:"#ffffff",line:"#d3dbe9",text:"#18202f",accent:"#077460",accent2:"#2563c4"}:t.v&&t.v.bg?t.v:{bg:"#0a0f1d",panel:"#111a2e",line:"#25334f",text:"#e7ecf5",accent:"#3ee6c4",accent2:"#5aa9ff"};
  return `<button class="th ${on?"on":""}" ${ok?`onclick="setTheme('${t.id}')"`:"disabled"} aria-pressed="${on}"><span class="th-p" style="background:${v.bg};border-color:${v.line}" aria-hidden="true"><i style="background:${v.panel}"></i><i style="background:${v.accent}"></i><i style="background:${v.accent2}"></i>${ok?"":`<em style="color:${v.text}">${ic("lock")}</em>`}</span><b>${t.n}</b><small>${on?"In use":ok?"Tap to use":themeNeed(t)}</small></button>`}).join("")}</div>`}
function settingsScreen(stay){const dl=daysLeft();
  view(`${pageHead("Settings","",{back:["Progress","progressScreen()"]})}
   <h2>Studying</h2>${setRow("Exam date",dl==null?"Not set":dl>=0?`${plural(dl,"day")} to go`:"This date has passed",`<button class="btn ghost sm" onclick="setExamAsk('settingsScreen(true)')">${S.examDate?"Change":"Set"}</button>`)}
   <p class="lbl2">Weekly goal</p>${seg("Weekly goal",[[750,"750 XP"],[1500,"1,500"],[2500,"2,500"],[4000,"4,000"]],S.wgoal,v=>`setGoal(${v})`)}
   <p class="lbl2">New flashcards a day</p>${seg("New flashcards a day",[[5,"5"],[10,"10"],[20,"20"],[40,"40"]],S.fcNew,v=>`S.fcNew=${v};save();settingsScreen(true)`)}
   <div class="sws">${swToggle(S.conf!==false,flip("conf",S.conf!==false),"Ask how sure I am","Sure, Unsure or Guess with every practice answer")}${swToggle(S.tap1,flip("tap1",S.tap1),"One-tap answers","Tapping an option answers right away")}</div>
   <h2>Look</h2>${themeCards()}<p class="lbl2">Text size</p>${seg("Text size",[[.9,"Small"],[1,"Normal"],[1.12,"Large"],[1.25,"Largest"]],S.ui.fs,v=>`setFs(${v})`)}
   <h2>Sound and effects</h2><div class="rows">${rowBtn({icon:"music",t:"Music player",d:S.audio.on&&MU.tr?`Playing ${esc(MU.tr.n)}`:"16 tracks, off until you start one",go:"fxPanel()"})}</div><div class="sws">${soundSwitches()}</div>
   <h2>Your data</h2><div class="rows">${rowBtn({icon:"save",t:"Backup and restore",d:EDITION.saveLine(),go:"saveScreen()"})}${rowBtn({icon:"trophy",t:"Trophies",d:`${ACH.filter(a=>S.ach[a[0]]).length} of ${ACH.length} earned`,go:"trophies()"})}</div>
   <div class="row"><button class="btn danger ghost" onclick="confirmReset()">Reset all progress</button></div>`,{tab:"progress",nav:["settingsScreen"],scene:"home",stay})}
const themeScreen=()=>settingsScreen();
function resetProgress(){unreadableSave=false;pendingRestore=null;S=fresh();S.epoch=Date.now();R=null;clearMock();if(typeof nwForget==="function")nwForget();save();closeModal();hud();home()}
on("escape",()=>{pendingRestore=null});
on("saving",achCheck);
loadProgress();
try{fxApplyBg()}catch{}
