/* =====================================================================
   EXAM FORGE ENGINE v1 — a reusable, data-driven exam study game.
   Content comes from the global EXAM object (see the exam's data block).
   Screens render into #app; handlers are global functions.
   ===================================================================== */
"use strict";
const app=document.getElementById("app");
/* ---------- helpers ---------- */
const ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const sample=(a,n)=>shuffle(a).slice(0,n);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const strip=s=>String(s).replace(/<[^>]+>/g,"");
const DAY=864e5;function dayKey(t){const d=new Date(t||Date.now());return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
let keyHandler=null;document.addEventListener("keydown",e=>{const m=document.getElementById("modal");if(m&&m.innerHTML){if(e.key==="Escape"){if(typeof pendingRestore!=="undefined")pendingRestore=null;closeModal();return}if(typeof calcKey==="function")calcKey(e);return}if(keyHandler)keyHandler(e)});
let timerId=null,roundTimerId=null;
function stopQuestionTimer(){if(timerId!=null){clearInterval(timerId);timerId=null}}
function stopTimer(){
  stopQuestionTimer();
  if(roundTimerId!=null){clearInterval(roundTimerId);roundTimerId=null}
}
function closeModal(){const m=document.getElementById("modal");if(m)m.innerHTML=""}
function toast(h){const t=document.getElementById("toast");if(!t)return;t.innerHTML=h;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
const DOMS=EXAM.domains,OBJS=EXAM.objs,OBJ_T=Object.fromEntries(OBJS);
const domOf=o=>+String(o).split(".")[0];

/* ---------- state ---------- */
const KEY=EXAM.key;
const MOCK_SAVE=KEY+":mock";
function fresh(){return {v:1,xp:0,dom:{},obj:{},miss:[],ach:{},fc:{},studied:{},simBest:{},labs:{},cases:{},exams:[],seen:{},bm:{},daily:{last:"",streak:0,best:0},snd:true,theme:"dark",t:0}}
// Load after feature modules have extended fresh() with all defaults.
let S=fresh();
function save(){return persistProgress()}
function record(o,ok){const d=domOf(o);for(const [m,k] of [[S.dom,d],[S.obj,o]]){m[k]=m[k]||{c:0,a:0};m[k].a++;if(ok)m[k].c++}}
function markActive(){const t=dayKey(),y=dayKey(Date.now()-DAY);if(S.daily.last===t)return;S.daily.streak=S.daily.last===y?S.daily.streak+1:1;S.daily.best=Math.max(S.daily.best,S.daily.streak);S.daily.last=t;if(S.daily.streak>=7)award("week")}
const RANKS=EXAM.ranks||["Rookie","Apprentice","Technician","Specialist","Pro","Expert","Master","Legend"];
function level(){let l=1,need=100,x=S.xp;while(x>=need){x-=need;l++;need=Math.round(need*1.25)}return {l,x,need,name:RANKS[Math.min(RANKS.length-1,Math.floor((l-1)/3))]}}
function addXp(n){const before=level().l;S.xp+=n;const after=level().l;if(after>before){toast(`⬆️ Level ${after}: ${level().name}`);sfx("level")}save();hud()}
function hud(){const L=level();const r=document.getElementById("rank");if(r)r.innerHTML=`<b>Lv ${L.l}</b> · ${L.name} · ${S.xp.toLocaleString()} XP`;const f=document.getElementById("xpfill");if(f)f.style.width=Math.round(L.x/L.need*100)+"%";
  if(typeof document.documentElement!=="undefined"&&document.documentElement&&document.documentElement.classList)document.documentElement.classList.toggle("light",S.theme==="light")}
const ACH=[["first","First Steps","Answer your first question"],["ten","On a Roll","10 correct answers in one round"],["boss","Boss Slayer","Pass a Boss Battle"],["mock","Exam Ready","Pass a full mock exam"],["perfect","Flawless","Perfect score on a round of 10+"],["sim","Hands-On","Score 100% on a PBQ sim"],["study","Scholar","Mark 10 objectives as studied"],["cards","Card Shark","Review 50 flashcards"],["week","Week Warrior","7-day study streak"],["review","Clean Slate","Graduate a question from Review Mistakes"]];
function award(id){if(S.ach[id])return;S.ach[id]=Date.now();const a=ACH.find(x=>x[0]===id);if(a)toast(`🏆 ${a[1]}: ${a[2]}`);save()}

/* ---------- sound (tiny Web Audio beeps, no files) ---------- */
let AC=null;function sfx(k){if(!S.snd)return;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C()}const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  const f={ok:[660,880],bad:[220,160],level:[523,1046],tick:[880,880],flip:[440,550]}[k]||[440,440];o.frequency.setValueAtTime(f[0],t);o.frequency.linearRampToValueAtTime(f[1],t+.12);g.gain.setValueAtTime(.06,t);g.gain.linearRampToValueAtTime(0,t+.18);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.2)}catch(e){}}

/* ---------- question bank ---------- */
const WRITTEN=EXAM.qs.map((x,i)=>({key:"q"+i,obj:x[0],prompt:x[1],exhibit:x[2],c:x[3],w:x[4],ex:x[5],why:x[6]}));
const canBm=q=>!!(q&&!q.pbq&&!q.gen&&/^q\d+$/.test(q.key||""));
const isBm=k=>!!(S.bm&&S.bm[k]);
const markSeen=q=>{if(canBm(q)){S.seen=S.seen||{};S.seen[q.key]=1}};
const seenCount=()=>WRITTEN.filter(q=>S.seen&&S.seen[q.key]).length;
const bmCount=()=>WRITTEN.filter(q=>S.bm&&S.bm[q.key]).length;
const bmLabel=on=>on?`★<span class="hl"> Saved</span>`:`☆<span class="hl"> Save</span>`;
function toggleBookmark(key,btnId){if(!/^q\d+$/.test(key||""))return;S.bm=S.bm||{};if(S.bm[key])delete S.bm[key];else S.bm[key]=Date.now();save();const on=isBm(key);const b=document.getElementById(btnId||"bmbtn");if(b){b.innerHTML=bmLabel(on);if(b.classList)b.classList.toggle("on",on)}}
function mk(base){const cs=[].concat(base.c),all=shuffle(cs.concat(base.w));const ix=all.map(o=>cs.includes(o)?1:0);
  return Object.assign({},base,{opts:all,cs:all.map((o,i)=>ix[i]?i:-1).filter(i=>i>=0),multi:cs.length>1,d:domOf(base.obj),answered:false,sel:[],strike:[]})}
function genPort(){const p=pick(EXAM.ports);const rev=Math.random()<.5;const others=sample(EXAM.ports.filter(x=>x!==p&&x[2]!==p[2]&&x[0]!==p[0]),3);
  return rev?mk({key:"pp"+p[0],obj:EXAM.portObj,prompt:`A technician needs to allow <b>${p[2]}</b> through a firewall. Which port does it use by default?`,c:p[0]+(p[1]?" ("+p[1]+")":""),w:others.map(o=>o[0]+(o[1]?" ("+o[1]+")":"")),ex:`${p[2]} uses ${p[0]} ${p[1]}. ${p[3]}`,why:others.map(o=>`${o[0]} is ${o[2]}.`),gen:true})
   :mk({key:"pn"+p[0],obj:EXAM.portObj,prompt:`A packet capture shows traffic to port <b>${p[0]}</b>${p[1]?" ("+p[1]+")":""}. Which protocol is this most likely?`,c:p[2],w:others.map(o=>o[2]),ex:`Port ${p[0]} is ${p[2]}. ${p[3]}`,why:others.map(o=>`${o[2]} uses port ${o[0]}.`),gen:true})}
function genAcr(pool=EXAM.acr){const a=pick(pool);const others=sample(EXAM.acr.filter(x=>x!==a),3);
  return mk({key:"ac"+a[0],obj:a[2]||EXAM.portObj,prompt:`On the exam, what does the acronym <b>${esc(a[0])}</b> stand for?`,c:a[1],w:others.map(o=>o[1]),ex:`${a[0]} = ${a[1]}.${a[3]?" "+a[3]:""}`,why:others.map(o=>`That's ${o[0]}.`),gen:true})}
function poolFor(f){return WRITTEN.filter(q=>(!f.dom||f.dom==="all"||domOf(q.obj)==f.dom)&&(!f.obj||q.obj===f.obj)&&(f.type!=="exam"||q.exhibit||Array.isArray(q.c))&&(f.type!=="unseen"||!(S.seen&&S.seen[q.key]))&&(f.type!=="bookmarked"||!!(S.bm&&S.bm[q.key])))}
function genTool(pool=EXAM.tools){const T=EXAM.tools,t=pick(pool);const rev=Math.random()<.5;const others=sample(T.filter(x=>x!==t&&x[1]!==t[1]&&x[0]!==t[0]),3);
  return rev?mk({key:"tl"+t[0],obj:t[2],prompt:`A technician needs to <b>${t[1]}</b>. Which tool or command should be used?`,c:t[0],w:others.map(o=>o[0]),ex:`${t[0]}: ${t[1]}. ${t[3]||""}`,why:others.map(o=>`${o[0]} is used to ${o[1]}.`),gen:true})
   :mk({key:"tn"+t[0],obj:t[2],prompt:`What is <b>${esc(t[0])}</b> used for?`,c:t[1][0].toUpperCase()+t[1].slice(1),w:others.map(o=>o[1][0].toUpperCase()+o[1].slice(1)),ex:`${t[0]}: ${t[1]}. ${t[3]||""}`,why:others.map(o=>`That's ${o[0]}.`),gen:true})}
// Select the subject before drawing an item. Distractors can still use the full bank.
function drillFamilies(domains){
  const allowed=o=>!domains||domains.includes(String(domOf(o)));
  const choices=[];
  const acr=EXAM.acr.filter(a=>allowed(a[2]||EXAM.portObj));
  const tools=(EXAM.tools||[]).filter(t=>allowed(t[2]));
  if(acr.length)choices.push(()=>genAcr(acr));
  if(tools.length)choices.push(()=>genTool(tools));
  if(EXAM.ports?.length&&allowed(EXAM.portObj))choices.push(()=>genPort());
  if(EXAM.osi&&allowed("1.1"))choices.push(genOsi);
  if(EXAM.subnet&&allowed("1.7")){
    choices.push(genSubnetMC);
    if(EXAM.ipclass)choices.push(genIpClass);
  }
  return choices;
}
function genDrill(domains){
  const draw=pick(drillFamilies(domains));
  return draw?draw():null;
}
function genQ(f={}){
  const domains=f.dom&&f.dom!=="all"?[String(f.dom)]:null;
  const drillOk=!f.obj&&(!domains||EXAM.drillDoms.includes(+f.dom));
  if(f.type==="drills")return drillOk?genDrill(domains):null;
  const pool=poolFor(f);
  if(f.drills!==false&&drillOk&&(!f.type||f.type==="mixed")&&Math.random()<(f.drillShare??.12)){
    const q=genDrill(domains);if(q)return q;
  }
  return pool.length?mk(pick(pool)):null;
}
function examSet(n){/* domain-weighted, no repeats */const out=[],used=new Set();const ds=Object.keys(DOMS);const counts={};let tot=0;
  ds.forEach(d=>{counts[d]=Math.round(n*DOMS[d][1]/100);tot+=counts[d]});counts[ds[ds.length-1]]+=n-tot;
  ds.forEach(d=>{const pool=shuffle(WRITTEN.filter(q=>domOf(q.obj)==d));for(let i=0;i<counts[d];i++){const b=pool.find(q=>!used.has(q.key));if(b){used.add(b.key);out.push(mk(b))}else out.push(genDrill())}});return shuffle(out)}

/* ---------- mock exam auto-save & resume ---------- */
function serializeMockQ(q){
  if(q.tk)return nwMockPack(q);
  if(q.pbq&&q.lab&&q.cl){const {L:_omit,...stCopy}=q.st||{};return {t:"cl",lid:q.L.id,st:stCopy,touched:!!q.touched,flag:!!q.flag}}
  if(q.pbq&&q.lab)return {t:"lab",lid:q.L.id,st:q.st,tab:q.tab||0,touched:!!q.touched,flag:!!q.flag};
  if(q.pbq)return {t:"sim",sid:q.s.id,data:q.data,ans:q.ans||[],flag:!!q.flag};
  if(q.gen)return {t:"g",q:{key:q.key,obj:q.obj,prompt:q.prompt,exhibit:q.exhibit,c:q.c,w:q.w,ex:q.ex,why:q.why,opts:q.opts,cs:q.cs,multi:q.multi,d:q.d,gen:true,hard:!!q.hard,sel:q.sel||[],flag:!!q.flag,strike:q.strike||[]}};
  return {t:"w",key:q.key,opts:q.opts,cs:q.cs,sel:q.sel||[],flag:!!q.flag,strike:q.strike||[]};
}
function restoreMockQ(item){
  if(!item||typeof item!=="object")return null;
  if(item.t==="nl")return typeof nwMockUnpack==="function"?nwMockUnpack(item):null;
  if(item.t==="cl"&&typeof CL_LABS!=="undefined"&&typeof mkClPbq==="function"){
    const L=CL_LABS.find(x=>x.id===item.lid);if(!L)return null;
    const q=mkClPbq(L);q.st=Object.assign({},item.st,{L});q.touched=!!item.touched;q.flag=!!item.flag;return q;
  }
  if(item.t==="lab"&&typeof labById==="function"&&typeof mkLabPbq==="function"){
    const L=labById(item.lid);if(!L)return null;
    const q=mkLabPbq(L);q.st=item.st;q.tab=item.tab||0;q.touched=!!item.touched;q.flag=!!item.flag;return q;
  }
  if(item.t==="sim"){
    const s=EXAM.sims.find(x=>x.id===item.sid);if(!s||!item.data||!Array.isArray(item.data.rows))return null;
    return {pbq:true,key:"pbq_"+s.id,s,data:item.data,d:domOf(s.obj),obj:s.obj,ans:Array.isArray(item.ans)?item.ans:[],flag:!!item.flag,prompt:s.title};
  }
  if(item.t==="g"&&item.q&&Array.isArray(item.q.opts)&&Array.isArray(item.q.cs)){
    return Object.assign({},item.q,{answered:false,sel:Array.isArray(item.q.sel)?item.q.sel:[],strike:Array.isArray(item.q.strike)?item.q.strike:[],flag:!!item.q.flag});
  }
  if(item.t==="w"){
    const base=WRITTEN.find(x=>x.key===item.key);if(!base||!Array.isArray(item.opts)||!Array.isArray(item.cs))return null;
    return Object.assign({},base,{opts:item.opts,cs:item.cs,multi:item.cs.length>1,d:domOf(base.obj),answered:false,sel:Array.isArray(item.sel)?item.sel:[],strike:Array.isArray(item.strike)?item.strike:[],flag:!!item.flag});
  }
  return null;
}
function saveMock(){
  if(!R||R.kind!=="mock"||R.finished||R.graded)return;
  const rem=R.deadline!=null?Math.max(0,R.deadline-Date.now()):null;
  if(rem===0)return;
  try{localStorage.setItem(MOCK_SAVE,JSON.stringify({v:1,savedAt:Date.now(),i:R.i,rem,notes:R.notes||"",qs:R.qs.map(serializeMockQ)}))}catch{}
}
function clearMock(){try{localStorage.removeItem(MOCK_SAVE)}catch{}}
function loadMock(){
  try{
    const raw=localStorage.getItem(MOCK_SAVE);if(!raw)return null;
    const d=JSON.parse(raw);
    if(!d||d.v!==1||!Array.isArray(d.qs)||!d.qs.length)return null;
    if(d.rem!=null&&(!Number.isFinite(d.rem)||d.rem<=0))return null;
    return d;
  }catch{return null}
}
function hasSavedMock(){return !!loadMock()}
function savedMockSummary(){
  const d=loadMock();if(!d)return null;
  const answered=d.qs.filter(item=>{
    if(item.t==="lab"||item.t==="cl"||item.t==="nl")return !!item.touched;
    if(item.t==="sim")return item.data&&Array.isArray(item.data.rows)&&item.data.rows.every((_,k)=>item.ans&&item.ans[k]);
    const cs=item.t==="w"?item.cs:(item.q&&item.q.cs)||[];
    const sel=item.t==="w"?item.sel:(item.q&&item.q.sel)||[];
    return Array.isArray(sel)&&Array.isArray(cs)&&cs.length>0&&sel.length===cs.length;
  }).length;
  return {answered,total:d.qs.length,rem:d.rem};
}
function resumeMock(){
  const d=loadMock();if(!d){toast("No saved mock exam found.");return home()}
  const qs=d.qs.map(restoreMockQ).filter(Boolean);
  if(!qs.length){clearMock();toast("Could not restore saved mock exam.");return home()}
  return launch({kind:"mock",name:"Mock Exam",nav:true,i:Math.max(0,Math.min(d.i||0,qs.length-1)),deadline:d.rem!=null?Date.now()+d.rem:null,notes:d.notes||""},qs);
}
function discardMock(){clearMock();home();toast("Saved mock exam discarded.")}

/* ---------- strikethrough & scratchpad ---------- */
function toggleStrike(i,ev){
  if(ev){ev.stopPropagation&&ev.stopPropagation();ev.preventDefault&&ev.preventDefault()}
  if(!R||R.finished||roundClosed())return;
  const q=R.qs[R.i];if(!q||q.pbq||(!R.nav&&q.answered))return;
  q.strike=q.strike||[];
  const j=q.strike.indexOf(i);if(j>=0)q.strike.splice(j,1);else q.strike.push(i);
  const on=q.strike.includes(i);
  const b=document.getElementById("o"+i);if(b&&b.classList)b.classList.toggle("struck",on);
  const sb=document.getElementById("st"+i);if(sb&&sb.classList)sb.classList.toggle("on",on);
  if(R.kind==="mock")saveMock();
}
function bmBtnHtml(q){return canBm(q)?`<button type="button" class="bmbtn ${isBm(q.key)?"on":""}" id="bmbtn" onclick="toggleBookmark('${q.key}','bmbtn')" title="Bookmark question" aria-label="Save this question">${bmLabel(isBm(q.key))}</button>`:""}
function scratchpadBtn(){return `<button type="button" class="bmbtn ${R&&R.padOpen?"on":""}" id="padbtn" onclick="toggleScratchpad()" title="Toggle scratchpad" aria-label="Notes">📝<span class="hl"> Notes</span></button>`}
function scratchpadHtml(){return `<div id="scratchpad" class="card scratchpad" style="${R&&R.padOpen?"":"display:none"}"><div class="row" style="margin:0;justify-content:space-between"><b>📝 Scratchpad</b><button type="button" class="bmbtn sm" onclick="clearScratchpad()">Clear</button></div><div class="sub" style="font-size:12px">Subnetting math, CIDR blocks, port notes, or elimination notes…</div><textarea id="padtxt" class="ans" rows="4" placeholder="Type notes here (shortcuts pause while typing)…" oninput="setScratchpad(this.value)">${esc(R&&R.notes||"")}</textarea></div>`}
function toggleScratchpad(){if(!R)return;R.padOpen=!R.padOpen;const el=document.getElementById("scratchpad");if(el)el.style.display=R.padOpen?"":"none";const b=document.getElementById("padbtn");if(b&&b.classList)b.classList.toggle("on",R.padOpen);if(R.padOpen){const t=document.getElementById("padtxt");if(t&&t.focus)t.focus()}}
function setScratchpad(v){if(!R)return;R.notes=String(v==null?"":v);if(R.kind==="mock")saveMock()}
function clearScratchpad(){if(!R)return;R.notes="";const t=document.getElementById("padtxt");if(t)t.value="";if(R.kind==="mock")saveMock()}
function optRowHtml(q,i,o,cls,fn){
  const struck=(q.strike||[]).includes(i);
  return `<div class="optwrap"><button class="opt ${cls}${struck?" struck":""}" id="o${i}" onclick="${fn}(${i})" oncontextmenu="toggleStrike(${i},event);return false"><span class="k">${i+1}</span><span>${o}</span></button><button type="button" class="stbtn ${struck?"on":""}" id="st${i}" onclick="toggleStrike(${i},event)" title="Cross out option (or right-click)" aria-label="Cross out option ${i+1}">✕</button></div>`;
}

/* ---------- round engine ---------- */
let R=null;
function launch(o,qs){
  stopTimer();
  const round=R=Object.assign({qs,i:0,score:0,xp:0,streak:0,best:0,t0:Date.now(),notes:"",padOpen:false},o);
  showQ();
  if(round.deadline&&!round.finished)roundTimerId=setInterval(()=>{if(R===round)tickExam()},500);
}
function startRound(kind,arg){
  if(kind==="practice"||kind==="quick"){
    const f=arg||PF,first=genQ(f);
    if(!first){practiceSetup();return toast("No questions match. Try another domain or type.")}
    if(kind==="practice")return launch({kind,name:"Practice",endless:true,f},[first]);
    if(f.type==="unseen"||f.type==="bookmarked")return launch({kind,name:"Quick 10"},shuffle(poolFor(f)).slice(0,10).map(mk));
    return launch({kind,name:"Quick 10"},[first,...Array.from({length:9},()=>genQ(f))]);
  }
  if(kind==="obj")return launch({kind,name:"Objective "+arg,obj:arg},shuffle(poolFor({obj:arg})).slice(0,10).map(mk));
  if(kind==="boss")return launch({kind,name:"Boss Battle",pass:true},examSet(30));
  if(kind==="rapid")return launch({kind,name:"Rapid Fire",rapid:true,limit:25,points:0},Array.from({length:20},()=>genQ({drillShare:.35})));
  if(kind==="review"){const d=missPick(10);if(!d.length){toast("No mistakes in your pile yet.");return home()}return launch({kind,name:"Review Mistakes"},d.map(fromMiss))}
  if(kind==="mock"){clearMock();const qs=examSet(EXAM.questions-3);const pb=sample(EXAM.sims,3).map(mkPbq);if(typeof mkLabPbq==="function"&&(EXAM.labs||[]).length){const i=ri(pb.length),same=EXAM.labs.filter(L=>domOf(L.obj)===pb[i].d);pb[i]=mkLabPbq(pick(same.length?same:EXAM.labs))}return launch({kind,name:"Mock Exam",nav:true,deadline:Date.now()+EXAM.minutes*6e4},pb.concat(qs))}}
function showQ(){window.scrollTo(0,0);const q=R.qs[R.i];if(R.nav)return showNavQ();const n=R.endless?"∞":R.qs.length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="quitRound()">← Quit</button><span class="tag">${esc(R.name)}</span><span class="tag">Obj ${q.obj}</span>${bmBtnHtml(q)}${scratchpadBtn()}${typeof calcBtnHtml==="function"?calcBtnHtml():""}
   ${R.deadline?'<span id="clock"></span>':""}<span class="counter">Q ${R.i+1}/${n} · ${R.rapid?R.points+" pts":R.score+" correct"}${R.streak>=3&&typeof GFX==="undefined"?" · 🔥"+R.streak:""}</span></div>
   ${R.rapid?`<div class="timer"><i id="tbar"></i></div>`:""}${scratchpadHtml()}
   <div class="prompt">${q.prompt}${q.multi?` <span class="choose">(Choose ${q.cs.length===2?"two":q.cs.length}.)</span>`:""}</div>
   ${q.exhibit?`<div class="log exhibit"><div class="xh">EXHIBIT</div>${q.exhibit}</div>`:""}
   <div class="opts">${q.opts.map((o,i)=>optRowHtml(q,i,o,"","answer")).join("")}</div>
   ${q.multi?`<div class="row"><button class="btn" id="msub" onclick="submitMulti()" disabled>Submit</button><span class="sub" id="mcount">0/${q.cs.length} selected</span></div>`:""}
   <div id="after"></div>`;
  keyHandler=e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))return;const k=+e.key;if(!q.answered&&k>=1&&k<=q.opts.length)answer(k-1);else if(q.answered&&e.key==="Enter")nextQ()};
  if(R.rapid)startQuestionTimer(q,R.limit*1000*(q.multi||q.exhibit?1.6:1));
  if(R.deadline)tickExam();
}
function startQuestionTimer(q,ms){
  stopQuestionTimer();
  q.t0=Date.now();q.until=q.t0+ms;
  timerId=setInterval(()=>{
    if(roundClosed()||R.qs[R.i]!==q||q.answered)return;
    const left=q.until-Date.now(),bar=document.getElementById("tbar");
    if(bar)bar.style.width=Math.max(0,left/ms*100)+"%";
    if(left<=0)grade(q,[]);
  },100);
}
function canAnswer(){
  if(roundClosed()||R.nav)return false;
  const q=R.qs[R.i];
  if(q.answered)return false;
  if(q.until&&Date.now()>=q.until){grade(q,[]);return false}
  return true;
}
function unstrike(q,i){if(!q.strike)return;const sj=q.strike.indexOf(i);if(sj>=0){q.strike.splice(sj,1);const b=document.getElementById("o"+i);if(b&&b.classList)b.classList.remove("struck");const sb=document.getElementById("st"+i);if(sb&&sb.classList)sb.classList.remove("on")}}
function answer(i){if(!canAnswer())return;const q=R.qs[R.i];unstrike(q,i);if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else if(q.sel.length<q.cs.length)q.sel.push(i);
    const b=document.getElementById("o"+i);if(b&&b.classList)b.classList.toggle("sel",q.sel.includes(i));const s=document.getElementById("msub");if(s)s.disabled=q.sel.length!==q.cs.length;const c=document.getElementById("mcount");if(c)c.textContent=`${q.sel.length}/${q.cs.length} selected`;return}
  grade(q,[i])}
function submitMulti(){if(!canAnswer())return;const q=R.qs[R.i];if(q.sel.length===q.cs.length)grade(q,q.sel.slice())}
function whyHtml(q){const wr=q.opts.map((o,i)=>[o,i]).filter(([o,i])=>!q.cs.includes(i));const pk=q.pick||q.sel||[];
  return wr.length&&q.why?`<div class="why"><b>Why the other answers are wrong</b>${wr.map(([o,i])=>{const k=q.w.indexOf(o),mine=pk.includes(i);return `<div class="wy${mine?" mine":""}"><span class="x">✘</span> ${mine?`<span class="yp">Your pick:</span> `:""}<b>${o}</b><br><span class="sub">${q.why[k]||""}</span></div>`}).join("")}</div>`:""}
function grade(q,picks){stopQuestionTimer();q.answered=true;q.pick=picks.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();record(q.obj,q.ok);markSeen(q);markActive();
  if(q.ok){R.score++;R.streak++;R.best=Math.max(R.best,R.streak);const x=R.rapid?0:q.gen?5:10;R.xp+=x;if(R.rapid){const left=Math.max(0,R.limit*1000-(Date.now()-q.t0));R.points+=Math.round(100+left/100)*Math.min(4,1+Math.floor(R.streak/3))}
    if(missHit(q.key)==="grad")award("review");sfx("ok");award("first");if(R.streak>=10)award("ten")}else{R.streak=0;addMiss(q);sfx("bad")}
  q.opts.forEach((_,i)=>{const b=document.getElementById("o"+i);if(b){b.disabled=true;if(b.classList){if(q.cs.includes(i))b.classList.add("ok");else if(q.pick.includes(i))b.classList.add("bad");else b.classList.add("dim")}}const sb=document.getElementById("st"+i);if(sb)sb.disabled=true});
  const s=document.getElementById("msub");if(s)s.style.display="none";const a=document.getElementById("after");
  if(a)a.innerHTML=`<div class="fb ${q.ok?"":"no"}"><b class="v">${q.ok?"✔ Correct":q.pick.length?"✘ Not quite":"⏱ Time's up"}</b>${q.ex}</div>${whyHtml(q)}
   <div class="row"><button class="btn" onclick="nextQ()">${R.endless||R.i<R.qs.length-1?"Next →":"See results"}</button>${R.endless?`<button class="btn ghost" onclick="endRound()">End session</button>`:""}</div>`;save()}
function nextQ(){if(roundClosed())return;if(R.endless){const nq=genQ(R.f);if(!nq){toast("You've gone through every matching question!");return endRound()}R.qs.push(nq);R.i++;return showQ()}if(R.i<R.qs.length-1){R.i++;showQ()}else endRound()}
function quitRound(){if(R&&R.kind==="mock"&&!R.finished)saveMock();stopTimer();R=null;home()}
// Guard every result, reward, audio and achievement hook at the single entry point.
function endRound(){
  if(!R||R.finished)return;
  R.finished=true;
  if(R.kind==="mock")clearMock();
  stopTimer();keyHandler=null;closeModal();
  if(R.nav)navGradeAll();
  finishRound();
}
function scoredItem(r,q){return r.nav||r.timedOut||q.answered}
function roundScore(r){
  const qs=r.qs.filter(q=>scoredItem(r,q));
  const pts=qs.reduce((t,q)=>t+(q.pbq?(q.credit||0):q.ok?1:0),0);
  return {n:qs.length,pts,pct:qs.length?Math.round(100*pts/qs.length):0};
}
const bossTarget=n=>Math.ceil(n*.8);
function finishRound(){
  const {n,pct}=roundScore(R);
  let head="";
  if(R.kind==="mock"||R.kind==="boss"){
    const boss=R.kind==="boss",sc=scaled(pct);
    const pass=boss?R.score>=bossTarget(n):sc>=EXAM.pass;
    S.exams.push({k:R.kind,p:pct,t:Date.now()});S.exams=S.exams.slice(-60);
    if(pass)award(R.kind);
    head=`<div class="big">${pct}%</div>`+(boss
      ?`<p><b>${pass?"Boss defeated!":"Keep practicing"}</b> · ${R.score}/${n} correct · ${bossTarget(n)} needed to win</p>`
      :`<p><b>Estimated scaled score: ${sc}</b> / 900 · pass line ${EXAM.pass} · ${pass?"✅ PASS":"❌ Not yet"}</p><p class="sub" style="font-size:12px">A rough linear estimate (100 + 8 × percent). CompTIA's real scoring isn't published.</p>`);
  }
  else if(R.rapid)head=`<div class="big">${R.points.toLocaleString()} pts</div><p>${R.score}/${n} correct · best streak ${R.best}</p>`;
  else head=`<div class="big">${R.score}/${n}</div><p>${pct}% correct${R.best>=3?" · best streak "+R.best:""}</p>`;
  if(!R.nav&&n>=10&&R.score===n)award("perfect");addXp(R.xp+(R.rapid?Math.round(R.points/200):0));
  const dt=Object.keys(DOMS).map(d=>{const dq=R.qs.filter(q=>q.d==d&&scoredItem(R,q));if(!dq.length)return "";const c=dq.reduce((t,q)=>t+(q.pbq?(q.credit||0):q.ok?1:0),0);return `<tr><td>${d}.0 ${DOMS[d][0]}</td><td class="mono">${Math.round(c*10)/10}/${dq.length}</td><td class="mono">${Math.round(c/dq.length*100)}%</td></tr>`}).join("");
  const missed=R.qs.filter(q=>scoredItem(R,q)&&!q.ok);
  const ml=missed.length?missedHtml(missed,40):"";
  const again=R.kind==="obj"?`startRound('obj','${R.obj}')`:`startRound('${R.kind}')`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button><span class="tag">${esc(R.name)} · results</span></div>
   ${R.timedOut?'<p class="sub">⏱ Time is up. Your round was submitted automatically.</p>':""}
   <div class="card" style="text-align:center">${head}<p class="mono">+${R.xp+(R.rapid?Math.round(R.points/200):0)} XP</p>
   <div class="row" style="justify-content:center">${R.kind==="followUp"?'<button class="btn" onclick="caseNext()">Next case →</button><button class="btn ghost" onclick="caseList()">All cases</button>':`<button class="btn" onclick="${again}">Play again</button>`}${S.miss.length?`<button class="btn ghost" onclick="startRound('review')">Review mistakes (${missDueN()} due)</button>`:""}<button class="btn ghost" onclick="home()">Home</button></div></div>
   ${dt?`<h2>By domain</h2><div class="card"><table class="cheat">${dt}</table></div>`:""}
   ${ml?`<h2>Review what you missed (${missed.length})</h2><div id="missedList">${ml}</div>`:""}`;keyHandler=null;save()}
function moreMisses(limit){
  if(!R||!R.finished)return;
  const missed=R.qs.filter(q=>scoredItem(R,q)&&!q.ok);
  document.getElementById("missedList").innerHTML=missedHtml(missed,limit);
}
function missedHtml(missed,limit){
  const html=missed.slice(0,limit).map(q=>q.pbq?`<div class="miss"><div class="q"><span class="tag">Obj ${q.obj}</span><span class="tag hardtag">PBQ</span> ${esc(q.s.title)}: ${Math.round((q.credit||0)*100)}% credit</div><table class="cheat">${(q.rowRes||[]).map(r=>`<tr><td>${r.l}</td><td style="color:${r.good?"var(--green)":"var(--red)"}">${r.good?"✔":"✘"} ${esc(r.mine)}</td><td>${r.good?"":"✔ "+esc(r.ans)}</td></tr>`).join("")}</table>${q.lab?labSolHtml(q.L):""}<div class="row"><button class="btn ghost" onclick="${q.lab?`startLab('${q.L.id}')`:`startSim('${q.s.id}')`}">${q.lab?"Practice this lab →":"Practice this sim →"}</button></div></div>`
    :`<div class="miss"><div class="q"><span class="tag">Obj ${q.obj}</span>${canBm(q)?`<button type="button" class="bmbtn sm ${isBm(q.key)?"on":""}" id="bm_${q.key}" onclick="toggleBookmark('${q.key}','bm_${q.key}')">${bmLabel(isBm(q.key))}</button>`:""} ${q.prompt}</div>${q.exhibit?`<div class="log exhibit" style="margin:6px 0">${q.exhibit}</div>`:""}<div class="a">✔ ${[].concat(q.c).join(" + ")}</div>${q.pick&&q.pick.length?`<div class="sub">You chose: ${q.pick.map(i=>q.opts[i]).join(" + ")}</div>`:`<div class="sub">${R.nav?"Not answered":"Time ran out"}</div>`}<div class="sub" style="margin-top:4px">${q.ex}</div></div>`).join("");
  return html+(missed.length>limit?`<button class="btn ghost" onclick="moreMisses(${limit+40})">Show more (${missed.length-limit} left)</button>`:"");
}
const scaled=p=>Math.max(100,Math.min(900,Math.round((100+8*p)/10)*10));

/* ---------- mock exam: navigation, flags, PBQs ---------- */
function mkPbq(s){const data=simBuild(s);return {pbq:true,key:"pbq_"+s.id,s,data,d:domOf(s.obj),obj:s.obj,ans:[],prompt:s.title}}
function qDone(q){return q.pbq?q.data.rows.every((r,i)=>q.ans[i]):q.sel.length===q.cs.length}
function navTop(){const a=R.qs.filter(qDone).length,f=R.qs.filter(q=>q.flag).length;return `<span id="clock"></span> · Q ${R.i+1}/${R.qs.length} · ${a} answered${f?" · 🚩 "+f:""}`}
function roundClosed(){
  if(!R||R.finished)return true;
  if(R.deadline==null||Date.now()<R.deadline)return false;
  R.timedOut=true;
  endRound();
  return true;
}
function tickExam(){
  if(roundClosed())return;
  const c=document.getElementById("clock");
  if(!c)return;
  if(R.deadline==null){c.textContent="Untimed";return}
  const seconds=Math.max(0,Math.ceil((R.deadline-Date.now())/1000));
  c.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")} left`;
}
function showNavQ(){if(roundClosed())return;window.scrollTo(0,0);const q=R.qs[R.i],n=R.qs.length;
  const body=q.lab?labPbqBody(q):q.pbq?`<div class="prompt">${q.data.inst}</div><div class="simtab">${q.data.rows.map((r,i)=>`<div class="simrow"><div class="sl">${r.l}</div><div class="sc"><select id="pq${i}" onchange="pbqSet(${i},this.value)"><option value="">Choose…</option>${q.data.choices.map(c=>`<option ${q.ans[i]===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div></div>`).join("")}</div><p class="sub" style="font-size:12px">Performance-based question: partial credit for each correct row. You can change it until you submit.</p>`
   :`<div class="prompt">${q.prompt}${q.multi?` <span class="choose">(Choose ${q.cs.length===2?"two":q.cs.length}.)</span>`:""}</div>${q.exhibit?`<div class="log exhibit"><div class="xh">EXHIBIT</div>${q.exhibit}</div>`:""}<div class="opts">${q.opts.map((o,i)=>optRowHtml(q,i,o,q.sel.includes(i)?"sel":"","navPick")).join("")}</div>`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="quitRound()">${R.kind==="mock"?"← Save &amp; exit":"← Quit"}</button><span class="tag">${esc(R.name.toUpperCase())}</span>${q.pbq?`<span class="tag hardtag">PBQ · ${esc(q.s.title)}</span>`:""}${bmBtnHtml(q)}${scratchpadBtn()}${typeof calcBtnHtml==="function"?calcBtnHtml():""}<span class="counter" id="topinfo">${navTop()}</span></div>
   <div class="timer"><i style="width:${(R.i+1)/n*100}%;background:var(--red)"></i></div>${scratchpadHtml()}${body}
   <div class="row navbar"><button class="btn ghost" onclick="navGo(${R.i-1})" ${R.i?"":"disabled"}>← Previous</button><button class="btn ghost ${q.flag?"flagon":""}" onclick="navFlag()">${q.flag?"🚩 Flagged":"🏳️ Flag for review"}</button>
   ${R.i<n-1?`<button class="btn" onclick="navGo(${R.i+1})">Next →</button>`:""}<button class="btn ${R.i<n-1?"ghost":""}" onclick="navReview()" style="margin-left:auto">Review &amp; submit</button></div>
   <details class="navgrid-wrap"><summary>Question navigator</summary>${navGrid()}</details>`;
  tickExam();if(R.finished)return;if(R.kind==="mock")saveMock();
  keyHandler=e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))return;const k=+e.key;if(!q.pbq&&k>=1&&k<=q.opts.length)navPick(k-1);else if(e.key==="ArrowRight"&&R.i<n-1)navGo(R.i+1);else if(e.key==="ArrowLeft"&&R.i)navGo(R.i-1)}}
function navGrid(){return `<div class="navgrid">${R.qs.map((q,i)=>`<button class="ng ${qDone(q)?"done":""} ${q.flag?"fl":""} ${i===R.i?"cur":""}" onclick="navGo(${i})">${i+1}${q.flag?"🚩":""}</button>`).join("")}</div>`}
function navPick(i){if(roundClosed())return;const q=R.qs[R.i];if(q.pbq)return;unstrike(q,i);if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else{if(q.sel.length>=q.cs.length)q.sel.shift();q.sel.push(i)}}else q.sel=[i];
  q.opts.forEach((_,k)=>{const b=document.getElementById("o"+k);if(b&&b.classList)b.classList.toggle("sel",q.sel.includes(k))});const t=document.getElementById("topinfo");if(t){t.innerHTML=navTop();tickExam()}if(R.kind==="mock")saveMock()}
function pbqSet(i,v){if(roundClosed())return;const q=R.qs[R.i];if(!q||!q.pbq)return;q.ans[i]=v;const t=document.getElementById("topinfo");if(t){t.innerHTML=navTop();tickExam()}if(R.kind==="mock")saveMock()}
function navFlag(){if(roundClosed())return;const q=R.qs[R.i];q.flag=!q.flag;if(R.kind==="mock")saveMock();showNavQ()}
function navGo(i){if(roundClosed())return;if(i<0||i>=R.qs.length)return;R.i=i;if(R.kind==="mock")saveMock();showNavQ()}
function navReview(){if(roundClosed())return;keyHandler=null;window.scrollTo(0,0);const un=R.qs.map((q,i)=>i).filter(i=>!qDone(R.qs[i])),fl=R.qs.map((q,i)=>i).filter(i=>R.qs[i].flag);
  const jump=a=>a.length?a.map(i=>`<button class="ng" onclick="navGo(${i})">${i+1}</button>`).join(""):`<span class="sub">None</span>`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="navGo(${R.i})">← Back to question ${R.i+1}</button><span class="tag">${esc(R.name.toUpperCase())} · REVIEW</span><span class="counter"><span id="clock"></span></span></div>
   <h1>Review your answers</h1><div class="card"><p><b>${R.qs.length-un.length}</b> of ${R.qs.length} answered · <b>${un.length}</b> unanswered · <b>${fl.length}</b> flagged</p>
   <h3>Unanswered</h3><div class="navgrid">${jump(un)}</div><h3>Flagged</h3><div class="navgrid">${jump(fl)}</div>
   <div class="row"><button class="btn" onclick="navSubmitAsk(${un.length})">Submit exam</button></div><p class="sub" style="font-size:12px">There's no penalty for guessing, so never leave a question blank.</p></div>`;tickExam()}
function navSubmitAsk(un){if(roundClosed())return;keyHandler=null;document.getElementById("modal").innerHTML=`<div class="modal"><div class="card"><h3 style="margin-top:0">Submit the ${R.kind==="mock"?"exam":"game"}?</h3><p class="sub">${un?`<b>${un}</b> unanswered question${un>1?"s":""} will be scored as wrong. `:""}You can't change answers after submitting.</p><div class="row"><button class="btn" onclick="closeModal();endRound()">Submit</button><button class="btn ghost" onclick="closeModal()">Keep reviewing</button></div></div></div>`}
function navGradeAll(){if(R.graded)return;R.graded=true;R.qs.forEach(q=>{if(q.lab){
    if(!q.touched){
      q.credit=0;q.ok=false;q.answered=false;
      q.rowRes=q.data.rows.map(r=>({l:r.l,good:false,mine:"Not attempted",ans:"See solution"}));
    }else labPbqGrade(q);
    return;
  }if(q.pbq){const any=q.ans.some(Boolean);let ok=0;q.rowRes=q.data.rows.map((r,i)=>{const g=q.ans[i]===r.a;if(g)ok++;if(any)record(q.obj,g);return {l:r.l,good:g,mine:q.ans[i]||"—",ans:r.a}});q.credit=ok/q.data.rows.length;q.ok=q.credit===1;q.answered=any;R.xp+=ok*4;return}
  if(!qDone(q))return;q.answered=true;q.pick=q.sel.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();record(q.obj,q.ok);markSeen(q);if(q.ok){R.score++;R.xp+=12;if(missHit(q.key)==="grad")award("review")}else addMiss(q)});markActive()}

/* ---------- review mistakes: spaced repetition (due → 1 day → 3 days → graduate) ---------- */
const GAP=[1,3],GRAD=3;
const isDue=(m,n)=>!(m.due>(n||Date.now()));function missDueN(){return S.miss.filter(m=>isDue(m)).length}
function missPick(n,pile=S.miss){const now=Date.now();return shuffle(pile.filter(m=>isDue(m,now))).concat(pile.filter(m=>!isDue(m,now)).sort((a,b)=>a.due-b.due)).slice(0,n)}
function addMiss(q){if(q.pbq||q.gen)return;const e=S.miss.find(m=>m.key===q.key);if(e){e.box=0;e.due=0;return}S.miss.push({key:q.key,box:0,due:0});if(S.miss.length>80)S.miss.shift()}
function missHit(k){const m=S.miss.find(x=>x.key===k);if(!m||!isDue(m))return false;m.box++;if(m.box>=GRAD){S.miss=S.miss.filter(x=>x!==m);return "grad"}m.due=Date.now()+GAP[m.box-1]*DAY;return "step"}
function fromMiss(m){const b=WRITTEN.find(q=>q.key===m.key);return b?mk(b):genDrill()}

/* ---------- practice setup ---------- */
let PF={dom:"all",obj:"",drills:true,type:"mixed"};
function pfChips(items,on,set){return `<div class="chips">${items.map(([v,l])=>`<button class="chipt ${on(v)?"on":""}" onclick="${set(v)};practiceSetup()">${l}</button>`).join("")}</div>`}
function practiceSetup(){stopTimer();keyHandler=null;window.scrollTo(0,0);if(!PF.type)PF.type="mixed";
  const drillOk=!PF.obj&&(PF.dom==="all"||EXAM.drillDoms.includes(+PF.dom));const n=poolFor(PF).length;
  const unseenN=poolFor(Object.assign({},PF,{type:"unseen"})).length,bmN=poolFor(Object.assign({},PF,{type:"bookmarked"})).length;
  const T=[["mixed","Mixed (everything)"],["written","Written questions"],["exam","Exam-style only (exhibits & Choose two)"],["unseen","Unseen only ("+unseenN+")"],["bookmarked","Bookmarked ("+bmN+")"]].concat(drillOk?[["drills","Drills: ports, acronyms, tools"]]:[]);if(PF.type==="drills"&&!drillOk)PF.type="mixed";
  const sc=seenCount(),covPct=Math.round(100*sc/Math.max(1,WRITTEN.length));
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>🎯 Practice Questions</h1><p class="sub">No timer, no score pressure, no end. Questions keep coming with full explanations until you press <b>End session</b>. You get a summary when you stop.</p>
   <div class="card"><div class="mono" style="font-size:13px;margin-bottom:10px">Bank coverage: <b>${sc}/${WRITTEN.length}</b> seen (${covPct}%) · ★ <b>${bmCount()}</b> bookmarked</div>
   <h3 style="margin-top:0">Domain</h3>${pfChips([["all","All domains"]].concat(Object.entries(DOMS).map(([d,v])=>[d,d+".0 "+v[0]])),v=>PF.dom==v&&!PF.obj,v=>`PF.dom='${v}';PF.obj=''`)}
   <h3>Or one objective</h3><select id="objsel" class="pfsel" onchange="PF.obj=this.value;if(PF.obj)PF.dom='all';practiceSetup()"><option value="">Any objective</option>${OBJS.map(([o,t])=>`<option value="${o}" ${PF.obj===o?"selected":""}>${o} ${esc(t.slice(0,70))}</option>`).join("")}</select>
   <h3>Question type</h3>${pfChips(T,v=>PF.type===v,v=>`PF.type='${v}'`)}
   <p class="sub" style="font-size:13px;margin:10px 0 0">${PF.type==="drills"?"Quick-recall drills generated from the exam's lists.":n+" question"+(n===1?"":"s")+" in this selection."+(PF.type==="mixed"&&drillOk?" Mixed also slips in a few drills.":"")}</p>
   <div class="row"><button class="btn" onclick="${n||PF.type==="drills"?"startRound('practice',Object.assign({},PF))":"toast('No questions match. Try another domain or type.')"}">▶ Endless practice</button><button class="btn ghost" onclick="${n||PF.type==="drills"?"startRound('quick')":"toast('No questions match. Try another domain or type.')"}">Quick 10 questions</button></div>
   <p class="sub" style="font-size:12px;margin-top:8px">Endless keeps going until you press End session. Quick 10 gives you a score at the end.</p></div>`}

/* ---------- PBQ sims ---------- */
function simBuild(s){if(s.build)return s.build();const rows=sample(s.pairs,Math.min(s.n||5,s.pairs.length)).map(([l,a])=>({l,a}));return {inst:s.inst,rows,choices:shuffle([...new Set(s.pairs.map(p=>p[1]))])}}
let SM=null;
function simList(){stopTimer();keyHandler=null;window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>🧪 Sim Lab</h1><p class="sub">Performance-based questions (PBQs): match every row, then check. These also appear in the mock exam.</p>
  <div class="slist">${EXAM.sims.map(s=>{const b=S.simBest[s.id];return `<button class="scen" onclick="startSim('${s.id}')"><div><div class="t">${esc(s.title)} <span class="tag">Obj ${s.obj}</span></div><div class="d">${esc(s.desc)}</div></div><span class="badge ${b===100?"done":""}">${b!=null?b+"%":"new"}</span></button>`}).join("")}</div>`}
function startSim(id){stopTimer();const s=EXAM.sims.find(x=>x.id===id);SM={s,data:simBuild(s),done:false};window.scrollTo(0,0);
  app.innerHTML=`<div class="topline"><button class="back" onclick="simList()">← Sim Lab</button><span class="tag">Obj ${s.obj}</span></div><h1>${esc(s.title)}</h1><div class="prompt" style="font-size:18px">${SM.data.inst}</div>
   <div class="simtab">${SM.data.rows.map((r,i)=>`<div class="simrow"><div class="sl">${r.l}</div><div class="sc"><select id="p${i}"><option value="">Choose…</option>${SM.data.choices.map(c=>`<option>${esc(c)}</option>`).join("")}</select></div></div>`).join("")}</div>
   <div class="row"><button class="btn" onclick="submitSim()">Check answers</button></div><div id="simafter"></div>`;keyHandler=null}
function submitSim(){const d=SM.data;let ok=0;const res=d.rows.map((r,i)=>{const el=document.getElementById("p"+i);const v=el?el.value:"";const g=v===r.a;if(g)ok++;if(!SM.done)record(SM.s.obj,g);return {r,v,g}});
  const pct=Math.round(ok/d.rows.length*100),recheck=SM.done;
  if(!recheck){
    SM.done=true;
    S.simBest[SM.s.id]=Math.max(S.simBest[SM.s.id]||0,pct);
    if(pct===100)award("sim");
    if(pct>=80)qev("sim",1);
    markActive();addXp(ok*5);save();
  }
  const a=document.getElementById("simafter");if(a)a.innerHTML=`<div class="card" style="margin-top:14px"><div class="big">${pct}%</div>${recheck?'<p class="sub">Practice recheck. Start a new set for another scored attempt.</p>':""}<table class="cheat">${res.map(x=>`<tr><td>${x.r.l}</td><td style="color:${x.g?"var(--green)":"var(--red)"}">${x.g?"✔":"✘"} ${esc(x.v||"—")}</td><td>${x.g?"":"✔ "+esc(x.r.a)}</td></tr>`).join("")}</table>${SM.s.note?`<div class="lesson" style="margin-top:10px">${SM.s.note}</div>`:""}
   <div class="row"><button class="btn" onclick="startSim('${SM.s.id}')">New set</button><button class="btn ghost" onclick="simList()">All sims</button></div></div>`}

/* ---------- flashcards (Leitner boxes) ---------- */
const FC_INT=[0,1,3,7,14];
function decks(){const D={ports:{t:"Ports & protocols",cards:(EXAM.ports||[]).map(p=>({k:"p"+p[0],f:`Port ${p[0]} ${p[1]||""}`,b:`<b>${p[2]}</b><br>${p[3]}`}))},
  acr:{t:"Acronyms",cards:EXAM.acr.map(a=>({k:"a"+a[0],f:a[0],b:`<b>${a[1]}</b>${a[3]?"<br>"+a[3]:""}`}))},
  tools:{t:EXAM.toolsTitle||"Tools & commands",cards:(EXAM.tools||[]).map(t=>({k:"t"+t[0],f:t[0],b:`<b>${t[1][0].toUpperCase()+t[1].slice(1)}</b>${t[3]?"<br>"+t[3]:""}`}))},
  facts:{t:"Key facts",cards:(EXAM.facts||[]).map((x,i)=>({k:"f"+i,f:x[0],b:x[1]}))}};for(const k in D)if(!D[k].cards.length)delete D[k];return D}
let FC=null;
function fcHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);const D=decks(),now=Date.now();
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>🃏 Flashcards</h1><p class="sub">Spaced repetition: cards you know come back less often (1, 3, 7, 14 days).</p>
  <div class="modes">${Object.entries(D).filter(([k,d])=>d.cards.length).map(([k,d])=>{const due=d.cards.filter(c=>!S.fc[c.k]||S.fc[c.k].due<=now).length;return `<button class="mode" onclick="startFC('${k}')"><span class="ic">${d.cards.length} CARDS</span><h3>${d.t}</h3><p>${due} due now</p></button>`}).join("")}</div>`}
function startFC(id,all){const D=decks()[id],now=Date.now();let cards=D.cards.filter(c=>all||!S.fc[c.k]||S.fc[c.k].due<=now);if(!cards.length)cards=D.cards;FC={id,cards:shuffle(cards).slice(0,20),i:0,flip:false,n:0};showFC()}
function showFC(){const c=FC.cards[FC.i];if(!c){app.innerHTML=`<div class="card" style="text-align:center"><div class="big">✔</div><p>Session done: ${FC.n} cards reviewed.</p><div class="row" style="justify-content:center"><button class="btn" onclick="fcHome()">Decks</button><button class="btn ghost" onclick="home()">Home</button></div></div>`;keyHandler=null;return}
  app.innerHTML=`<div class="topline"><button class="back" onclick="fcHome()">← Decks</button><span class="counter">${FC.i+1}/${FC.cards.length}</span></div>
  <div class="card fc" onclick="flipFC()" style="min-height:180px;cursor:pointer;text-align:center;display:flex;flex-direction:column;justify-content:center"><div class="prompt" style="margin:0">${FC.flip?c.b:esc(c.f)}</div>${FC.flip?"":`<p class="sub">Tap (or Space) to flip</p>`}</div>
  ${FC.flip?`<div class="row" style="justify-content:center"><button class="btn ghost" onclick="rateFC(false)">✘ Again</button><button class="btn" onclick="rateFC(true)">✔ Knew it</button></div>`:""}`;
  keyHandler=e=>{if(e.key===" "){e.preventDefault&&e.preventDefault();flipFC()}else if(FC.flip&&(e.key==="1"||e.key==="2"))rateFC(e.key==="2")}}
function flipFC(){FC.flip=!FC.flip;sfx("flip");showFC()}
function rateFC(ok){const c=FC.cards[FC.i];const st=S.fc[c.k]||{b:0};st.b=ok?Math.min(4,st.b+1):0;st.due=Date.now()+FC_INT[st.b]*DAY;S.fc[c.k]=st;FC.n++;S.fcCount=(S.fcCount||0)+1;if(S.fcCount>=50)award("cards");FC.i++;FC.flip=false;markActive();save();showFC()}

/* ---------- study guide ---------- */
function studyHome(q){stopTimer();keyHandler=null;window.scrollTo(0,0);q=(q||"").toLowerCase();const L=EXAM.lessons;
  const hit=o=>!q||(o+" "+OBJ_T[o]+" "+JSON.stringify(L[o]||"")).toLowerCase().includes(q);
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button><span class="counter">${Object.keys(S.studied).length}/${OBJS.length} studied</span></div><h1>📖 Study Guide</h1>
  <p class="sub">Original notes for every official ${EXAM.code} objective, with the official checklist, scenarios and common traps.</p>
  <input class="ans" placeholder="Search the guide…" value="${esc(q)}" oninput="studyHome(this.value)" style="width:100%;margin:6px 0 10px">
  ${Object.entries(DOMS).map(([d,v])=>{const os=OBJS.filter(([o])=>domOf(o)==d&&hit(o));if(!os.length)return "";return `<h2>${d}.0 ${v[0]} <span class="tag">${v[1]}%</span></h2><div class="slist">${os.map(([o,t])=>`<button class="scen" onclick="studyObj('${o}')"><div><div class="t">${o} ${esc(t)}</div><div class="d">${esc(strip((L[o]&&L[o].sum)||"").slice(0,120))}…</div></div><span class="badge ${S.studied[o]?"done":""}">${S.studied[o]?"✔":acc(o)}</span></button>`).join("")}</div>`}).join("")}`;
  const el=document.querySelector&&document.querySelector("input.ans");if(el&&q&&el.focus){el.focus();if(el.setSelectionRange)el.setSelectionRange(q.length,q.length)}}
const acc=o=>{const s=S.obj[o];return s&&s.a?Math.round(s.c/s.a*100)+"%":"new"};
function studyObj(o){stopTimer();keyHandler=null;window.scrollTo(0,0);const L=EXAM.lessons[o]||{},i=OBJS.findIndex(x=>x[0]===o),prev=OBJS[i-1],next=OBJS[i+1];const sims=EXAM.sims.filter(s=>s.obj===o);
  app.innerHTML=`<div class="topline"><button class="back" onclick="studyHome()">← Study Guide</button><span class="tag">Domain ${domOf(o)}.0</span><span class="counter">${poolFor({obj:o}).length} questions · ${acc(o)}</span></div>
  <h1>${o} ${esc(OBJ_T[o])}</h1><div class="card lesson"><p>${L.sum||""}</p>${(L.k||[]).length?`<ul>${L.k.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}</div>
  ${(L.s||[]).length?`<h2>Deep dive</h2>${L.s.map(([h,b])=>`<div class="card lesson" style="margin-bottom:10px"><h3 style="margin-top:0">${h}</h3>${b}</div>`).join("")}`:""}
  ${(L.sc||[]).length?`<h2>Real-world scenarios</h2>${L.sc.map(([q,a],k)=>`<details class="card lesson" style="margin-bottom:8px"><summary><b>${q}</b></summary><p>${a}</p></details>`).join("")}`:""}
  ${(L.tr||[]).length?`<h2>Common traps</h2><div class="card lesson"><ul>${L.tr.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:""}
  ${(L.chk||[]).length?`<h2>Official objective checklist</h2><div class="card lesson" id="chklist"><p class="sub" style="font-size:13px">Every item CompTIA lists for ${o}, explained.</p><div class="row" style="margin:0 0 8px"><button class="toggle" onclick="chkAll(true)">Expand all</button><button class="toggle" onclick="chkAll(false)">Collapse all</button></div>${L.chk.map(([t,d])=>`<details><summary><b>${t}</b></summary><p>${d}</p></details>`).join("")}</div>`:""}
  <div class="row"><button class="btn" onclick="startRound('obj','${o}')">🎯 Practice ${o}</button>${sims.map(s=>`<button class="btn ghost" onclick="startSim('${s.id}')">🧪 ${esc(s.title)}</button>`).join("")}${(typeof labsFor==="function"?labsFor(o).filter(L=>!L.pseudo):[]).map(L=>`<button class="btn ghost" onclick="startLab('${L.id}')">🛠️ ${esc(L.title)}</button>`).join("")}<button class="btn ghost" onclick="toggleStudied('${o}')">${S.studied[o]?"✔ Studied":"Mark as studied"}</button></div>
  <div class="row" style="justify-content:space-between;margin-top:22px">${prev?`<button class="btn ghost" onclick="studyObj('${prev[0]}')">← ${prev[0]}</button>`:"<span></span>"}${next?`<button class="btn ghost" onclick="studyObj('${next[0]}')">${next[0]} →</button>`:""}</div>`;
  keyHandler=e=>{if(e.key==="ArrowRight"&&next)studyObj(next[0]);else if(e.key==="ArrowLeft"&&prev)studyObj(prev[0])}}
function toggleStudied(o){if(S.studied[o])delete S.studied[o];else{S.studied[o]=Date.now();addXp(5);markActive()}if(Object.keys(S.studied).length>=10)award("study");save();studyObj(o)}

/* ---------- readiness & progress ---------- */
function readiness(){let w=0,s=0;const per={};Object.entries(DOMS).forEach(([d,v])=>{const x=S.dom[d];const p=x&&x.a>=10?x.c/x.a:null;per[d]=p;if(p!=null){w+=v[1];s+=p*v[1]}});return {pct:w?Math.round(s/w*100):null,per,cover:w}}
function progressScreen(){stopTimer();keyHandler=null;window.scrollTo(0,0);const r=readiness();const ex=S.exams.slice(-12);
  const sc=seenCount(),covPct=Math.round(100*sc/Math.max(1,WRITTEN.length)),bmc=bmCount();
  const objs=OBJS.map(([o,t])=>{const x=S.obj[o];return {o,t,p:x&&x.a?x.c/x.a:null,a:x?x.a:0}});
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>📈 Progress</h1>
  <div class="card"><p>Readiness: <b>${r.pct==null?"answer 10+ questions in a domain to start":r.pct+"%"}</b> (domain-weighted accuracy; aim for 80%+ before booking)</p>
  <div class="dom"><span>Question bank coverage</span><span class="meta">${sc}/${WRITTEN.length} seen · ${covPct}%${bmc?` · ★ ${bmc} saved`:""}</span><div class="bar"><i style="width:${covPct}%;background:var(--accent2)"></i></div></div>
  ${bmc?`<div class="row" style="margin:6px 0 12px"><button class="btn ghost" onclick="PF={dom:'all',obj:'',drills:false,type:'bookmarked'};startRound('quick')">★ Practice bookmarked (${bmc})</button></div>`:""}
  ${Object.entries(DOMS).map(([d,v])=>{const x=S.dom[d]||{c:0,a:0};const p=x.a?Math.round(x.c/x.a*100):0;return `<div class="dom"><span>${d}.0 ${v[0]}</span><span class="meta">${x.c}/${x.a} · ${x.a?p+"%":"—"}</span><div class="bar"><i style="width:${p}%"></i></div></div>`}).join("")}</div>
  <h2>Exam scores</h2><div class="card">${ex.length?`<table class="cheat">${ex.map(e=>`<tr><td>${e.k==="mock"?"Mock exam":"Boss Battle"}</td><td class="mono">${e.p}%</td><td class="mono">≈${scaled(e.p)}</td><td class="sub">${dayKey(e.t)}</td></tr>`).join("")}</table>`:`<p class="sub">No Boss Battles or mock exams yet.</p>`}</div>
  <h2>Objectives</h2><div class="card"><table class="cheat">${objs.map(x=>`<tr><td><a href="#" onclick="studyObj('${x.o}');return false">${x.o}</a> ${esc(x.t.slice(0,60))}</td><td class="mono" style="color:${x.p==null?"var(--muted)":x.p>=.8?"var(--green)":x.p>=.6?"var(--amber)":"var(--red)"}">${x.p==null?"—":Math.round(x.p*100)+"%"}</td><td class="mono sub">${x.a}</td></tr>`).join("")}</table></div>`}
function weakest(){return OBJS.map(([o])=>{const x=S.obj[o]||{c:0,a:0};return {o,s:(x.c+1)/(x.a+2)}}).sort((a,b)=>a.s-b.s)[0].o}
function nextStep(){if(missDueN()>=5)return {l:"Review Mistakes",w:`${missDueN()} questions due`,a:"startRound('review')"};const un=OBJS.find(([o])=>!S.studied[o]);
  if(un&&Object.keys(S.studied).length<OBJS.length/2)return {l:"Study "+un[0],w:un[1],a:`studyObj('${un[0]}')`};const w=weakest();return {l:"Drill "+w,w:"Your weakest objective: "+OBJ_T[w],a:`startRound('obj','${w}')`}}

/* ---------- save & backup ---------- */
function saveScreen(){stopTimer();keyHandler=null;window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>💾 Save &amp; Backup</h1>
  <div class="card"><p>${esc(EXAM.code)} progress stays on this device. Keep a backup before clearing browser data.</p>
  <p id="storageStatus" role="status" class="sub">${esc(saveWarning)}</p>
  <div class="row"><button class="btn" onclick="downloadBackup()">⬇ Download backup file</button><button class="btn ghost" onclick="copyCode()">Copy backup code</button></div><p id="bkmsg" class="sub"></p>
  <h3>Restore</h3><textarea id="rcode" class="ans" style="width:100%;min-height:80px" placeholder="Paste a backup code or the contents of a backup file"></textarea>
  <div class="row"><button class="btn ghost" onclick="restoreAsk()">Restore</button>${hasPreviousSave()?'<button class="btn ghost" onclick="restoreAsk(true)">Undo last restore</button>':""}</div>
  <h3>Display &amp; sound</h3><div class="row"><button class="toggle ${S.snd?"on":""}" onclick="S.snd=!S.snd;save();saveScreen()">🔊 Sound effects ${S.snd?"on":"off"}</button><button class="toggle" onclick="S.theme=S.theme==='light'?'dark':'light';save();hud();saveScreen()">${S.theme==="light"?"🌙 Dark theme":"☀️ Light theme"}</button></div></div>`}
async function downloadBackup(){const msg=document.getElementById("bkmsg");const name=`${EXAM.id}-backup-${dayKey()}.json`,data=JSON.stringify(backupFile(),null,1);
  try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads").catch(()=>null):null;if(dl){await dl.save({filename:name,data});if(msg)msg.textContent="✔ Backup file saved.";return}
    const CP=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()&&window.Capacitor.Plugins;
    if(CP&&CP.Filesystem){const w=await CP.Filesystem.writeFile({path:name,data,directory:"DOCUMENTS",encoding:"utf8",recursive:true}).catch(()=>CP.Filesystem.writeFile({path:name,data,directory:"CACHE",encoding:"utf8"}));if(msg)msg.textContent="✔ Backup saved as "+name;if(CP.Share&&w&&w.uri)CP.Share.share({title:"Exam Forge backup",files:[w.uri]}).catch(()=>{});return}
    const url=URL.createObjectURL(new Blob([data],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);if(msg)msg.textContent="✔ Downloaded "+name}
  catch(e){if(msg)msg.textContent="Couldn't save a file here. Use 'Copy backup code' instead."}}
function copyCode(){const c=backupCode(),msg=document.getElementById("bkmsg");const done=()=>{if(msg)msg.textContent="✔ Backup code copied. Paste it somewhere safe."};
  try{navigator.clipboard.writeText(c).then(done,()=>fallbackCopy(c,done))}catch(e){fallbackCopy(c,done)}}
function fallbackCopy(c,done){const t=document.getElementById("rcode");if(t){t.value=c;if(t.select)t.select();try{if(document.execCommand("copy"))return done()}catch{}}restoreMessage("Select and copy the backup code in the text box.")}
/* ---------- home ---------- */
function home(){stopTimer();keyHandler=null;R=null;window.scrollTo(0,0);const r=readiness(),nx=nextStep(),st=S.daily.last===dayKey()||S.daily.last===dayKey(Date.now()-DAY)?S.daily.streak:0;
  app.innerHTML=`<h1>${EXAM.title} <span class="tag">${EXAM.code}</span></h1><p class="sub">${EXAM.tagline}</p>
  <div class="card mission"><div class="row" style="margin-top:0;justify-content:space-between"><div><b>▶ Continue:</b> ${esc(nx.l)}<div class="sub" style="font-size:13px">${esc(nx.w)}</div></div><button class="btn" onclick="${nx.a}">Go</button></div>
   <div class="row" style="font-size:14px"><span>🔥 Streak <b>${st}</b> day${st===1?"":"s"}</span><span>📚 Studied <b>${Object.keys(S.studied).length}/${OBJS.length}</b></span><span>🩹 Review <b>${missDueN()}</b> due</span><span>🎯 Readiness <b>${r.pct==null?"—":r.pct+"%"}</b> <a href="#" onclick="progressScreen();return false">details</a></span></div></div>
  <h2>📚 Learn</h2><div class="modes">
   <button class="mode" onclick="studyHome()"><span class="ic">📖 STUDY</span><h3>Study Guide</h3><p>All ${OBJS.length} objectives: notes, deep dives, scenarios, traps and the official checklist.</p></button>
   <button class="mode m3" onclick="fcHome()"><span class="ic">🃏 CARDS</span><h3>Flashcards</h3><p>${Object.values(decks()).map(d=>d.t).join(", ")} with spaced repetition.</p></button></div>
  <h2>🎯 Practice</h2><div class="modes">
   <button class="mode" onclick="practiceSetup()"><span class="ic">🎯 PRACTICE</span><h3>Practice Questions</h3><p>${WRITTEN.length} original questions, untimed, with every answer explained. Filter by domain or objective.</p></button>
   ${(EXAM.labs||[]).length?`<button class="mode" onclick="labList()"><span class="ic">🛠️ LABS</span><h3>Hands-On Labs</h3><p>${EXAM.labsBlurb||""}</p></button>`:""}
   ${(EXAM.cases||[]).length?`<button class="mode m3" onclick="caseList()"><span class="ic">🕵️ CASES</span><h3>Troubleshooting Cases</h3><p>${EXAM.cases.length} tickets you work one decision at a time, with feedback on every choice.</p></button>`:""}
   <button class="mode m2" onclick="simList()"><span class="ic">🧪 PBQ</span><h3>Sim Lab</h3><p>${EXAM.sims.length} performance-based matching tasks.</p></button>
   <button class="mode m3" onclick="startRound('review')" ${S.miss.length?"":"disabled"}><span class="ic">🩹 REVIEW</span><h3>Review Mistakes</h3><p>${S.miss.length?`${missDueN()} due · ${S.miss.length} in the pile`:"Nothing yet."} Missed questions come back after 1 day, then 3 days.</p></button></div>
  <h2>⏱️ Test yourself</h2><div class="modes">
   <button class="mode m2" onclick="startRound('rapid')"><span class="ic">⚡ RAPID</span><h3>Rapid Fire</h3><p>20 questions on a clock. Speed and streaks score points.</p></button>
   <button class="mode" onclick="startRound('boss')"><span class="ic">👹 BOSS</span><h3>Boss Battle</h3><p>30 exam-weighted questions with feedback. Hit the pass line to win.</p></button>
   <button class="mode m3" onclick="startRound('mock')"><span class="ic">📝 MOCK</span><h3>Full Mock Exam</h3><p>${EXAM.questions} questions, ${EXAM.minutes} minutes, 3 PBQs, flag and review, graded at the end.</p></button></div>
  <h2>🏆 Achievements</h2><div class="card"><div class="row" style="margin-top:0">${ACH.map(a=>`<span class="tag" title="${esc(a[2])}" style="opacity:${S.ach[a[0]]?1:.4}">${S.ach[a[0]]?"🏆":"🔒"} ${a[1]}</span>`).join("")}</div></div>
  <div class="row"><button class="btn ghost" onclick="saveScreen()">💾 Save &amp; backup</button><button class="btn ghost" onclick="progressScreen()">📈 Progress</button></div>`}
