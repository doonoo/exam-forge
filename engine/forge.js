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
let keyHandler=null;document.addEventListener("keydown",e=>{if(keyHandler)keyHandler(e)});
let timerId=null;function stopTimer(){if(timerId){clearInterval(timerId);timerId=null}}
function closeModal(){const m=document.getElementById("modal");if(m)m.innerHTML=""}
function toast(h){const t=document.getElementById("toast");if(!t)return;t.innerHTML=h;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
const DOMS=EXAM.domains,OBJS=EXAM.objs,OBJ_T=Object.fromEntries(OBJS);
const domOf=o=>+String(o).split(".")[0];

/* ---------- state ---------- */
const KEY=EXAM.key;
function fresh(){return {v:1,xp:0,dom:{},obj:{},miss:[],ach:{},fc:{},studied:{},simBest:{},labs:{},cases:{},exams:[],daily:{last:"",streak:0,best:0},snd:true,theme:"dark",t:0}}
let S=fresh();try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(fresh(),JSON.parse(raw))}catch(e){}
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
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
function mk(base){const cs=[].concat(base.c),all=shuffle(cs.concat(base.w));const ix=all.map(o=>cs.includes(o)?1:0);
  return Object.assign({},base,{opts:all,cs:all.map((o,i)=>ix[i]?i:-1).filter(i=>i>=0),multi:cs.length>1,d:domOf(base.obj),answered:false,sel:[]})}
function genPort(){const p=pick(EXAM.ports);const rev=Math.random()<.5;const others=sample(EXAM.ports.filter(x=>x!==p&&x[2]!==p[2]&&x[0]!==p[0]),3);
  return rev?mk({key:"pp"+p[0],obj:EXAM.portObj,prompt:`A technician needs to allow <b>${p[2]}</b> through a firewall. Which port does it use by default?`,c:p[0]+(p[1]?" ("+p[1]+")":""),w:others.map(o=>o[0]+(o[1]?" ("+o[1]+")":"")),ex:`${p[2]} uses ${p[0]} ${p[1]}. ${p[3]}`,why:others.map(o=>`${o[0]} is ${o[2]}.`),gen:true})
   :mk({key:"pn"+p[0],obj:EXAM.portObj,prompt:`A packet capture shows traffic to port <b>${p[0]}</b>${p[1]?" ("+p[1]+")":""}. Which protocol is this most likely?`,c:p[2],w:others.map(o=>o[2]),ex:`Port ${p[0]} is ${p[2]}. ${p[3]}`,why:others.map(o=>`${o[2]} uses port ${o[0]}.`),gen:true})}
function genAcr(){const a=pick(EXAM.acr);const others=sample(EXAM.acr.filter(x=>x!==a),3);
  return mk({key:"ac"+a[0],obj:a[2]||EXAM.portObj,prompt:`On the exam, what does the acronym <b>${esc(a[0])}</b> stand for?`,c:a[1],w:others.map(o=>o[1]),ex:`${a[0]} = ${a[1]}.${a[3]?" "+a[3]:""}`,why:others.map(o=>`That's ${o[0]}.`),gen:true})}
function poolFor(f){return WRITTEN.filter(q=>(!f.dom||f.dom==="all"||domOf(q.obj)==f.dom)&&(!f.obj||q.obj===f.obj)&&(f.type!=="exam"||q.exhibit||Array.isArray(q.c)))}
function genTool(){const T=EXAM.tools,t=pick(T);const rev=Math.random()<.5;const others=sample(T.filter(x=>x!==t&&x[1]!==t[1]&&x[0]!==t[0]),3);
  return rev?mk({key:"tl"+t[0],obj:t[2],prompt:`A technician needs to <b>${t[1]}</b>. Which tool or command should be used?`,c:t[0],w:others.map(o=>o[0]),ex:`${t[0]}: ${t[1]}. ${t[3]||""}`,why:others.map(o=>`${o[0]} is used to ${o[1]}.`),gen:true})
   :mk({key:"tn"+t[0],obj:t[2],prompt:`What is <b>${esc(t[0])}</b> used for?`,c:t[1][0].toUpperCase()+t[1].slice(1),w:others.map(o=>o[1][0].toUpperCase()+o[1].slice(1)),ex:`${t[0]}: ${t[1]}. ${t[3]||""}`,why:others.map(o=>`That's ${o[0]}.`),gen:true})}
function genDrill(){const r=Math.random(),P=(EXAM.ports||[]).length,T=(EXAM.tools||[]).length;if(P&&(r<.6||!EXAM.acr.length))return genPort();if(T&&(r<.6||!EXAM.acr.length))return genTool();return genAcr()}
function genQ(f){f=f||{};const pool=poolFor(f);const drillOk=!f.obj&&(!f.dom||f.dom==="all"||EXAM.drillDoms.includes(+f.dom));if(f.type==="drills"&&drillOk)return genDrill();
  const drills=f.drills!==false&&drillOk&&(!f.type||f.type==="mixed");
  if(drills&&Math.random()<(f.drillShare||.12))return genDrill();return mk(pick(pool.length?pool:WRITTEN))}
function examSet(n){/* domain-weighted, no repeats */const out=[],used=new Set();const ds=Object.keys(DOMS);const counts={};let tot=0;
  ds.forEach(d=>{counts[d]=Math.round(n*DOMS[d][1]/100);tot+=counts[d]});counts[ds[ds.length-1]]+=n-tot;
  ds.forEach(d=>{const pool=shuffle(WRITTEN.filter(q=>domOf(q.obj)==d));for(let i=0;i<counts[d];i++){const b=pool.find(q=>!used.has(q.key));if(b){used.add(b.key);out.push(mk(b))}else out.push(genDrill())}});return shuffle(out)}

/* ---------- round engine ---------- */
let R=null;
function launch(o,qs){stopTimer();R=Object.assign({qs,i:0,score:0,xp:0,streak:0,best:0,t0:Date.now()},o);showQ()}
function startRound(kind,arg){
  if(kind==="practice")return launch({kind,name:"Practice",endless:true,f:arg||PF},[genQ(arg||PF)]);
  if(kind==="quick")return launch({kind,name:"Quick 10"},Array.from({length:10},()=>genQ(PF)));
  if(kind==="obj")return launch({kind,name:"Objective "+arg,obj:arg},shuffle(poolFor({obj:arg})).slice(0,10).map(mk));
  if(kind==="boss")return launch({kind,name:"Boss Battle",pass:true},examSet(30));
  if(kind==="rapid")return launch({kind,name:"Rapid Fire",rapid:true,limit:25,points:0},Array.from({length:20},()=>genQ({drillShare:.35})));
  if(kind==="review"){const d=missPick(10);if(!d.length)return home();return launch({kind,name:"Review Mistakes"},d.map(fromMiss))}
  if(kind==="mock"){const qs=examSet(EXAM.questions-3);const pb=sample(EXAM.sims,3).map(mkPbq);if(typeof mkLabPbq==="function"&&(EXAM.labs||[]).length){const i=ri(pb.length),same=EXAM.labs.filter(L=>domOf(L.obj)===pb[i].d);pb[i]=mkLabPbq(pick(same.length?same:EXAM.labs))}return launch({kind,name:"Mock Exam",nav:true,deadline:Date.now()+EXAM.minutes*6e4},pb.concat(qs))}}
function showQ(){window.scrollTo(0,0);const q=R.qs[R.i];if(R.nav)return showNavQ();const n=R.endless?"∞":R.qs.length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="quitRound()">← Quit</button><span class="tag">${esc(R.name)}</span><span class="tag">Obj ${q.obj}</span>
   <span class="counter">Q ${R.i+1}/${n} · ${R.rapid?R.points+" pts":R.score+" correct"}${R.streak>=3&&typeof GFX==="undefined"?" · 🔥"+R.streak:""}</span></div>
   ${R.rapid?`<div class="timer"><i id="tbar"></i></div>`:""}
   <div class="prompt">${q.prompt}${q.multi?` <span class="choose">(Choose ${q.cs.length===2?"two":q.cs.length}.)</span>`:""}</div>
   ${q.exhibit?`<div class="log exhibit"><div class="xh">EXHIBIT</div>${q.exhibit}</div>`:""}
   <div class="opts">${q.opts.map((o,i)=>`<button class="opt" id="o${i}" onclick="answer(${i})"><span class="k">${i+1}</span><span>${o}</span></button>`).join("")}</div>
   ${q.multi?`<div class="row"><button class="btn" id="msub" onclick="submitMulti()" disabled>Submit</button><span class="sub" id="mcount">0/${q.cs.length} selected</span></div>`:""}
   <div id="after"></div>`;
  keyHandler=e=>{const k=+e.key;if(!q.answered&&k>=1&&k<=q.opts.length)answer(k-1);else if(q.answered&&e.key==="Enter")nextQ()};
  if(R.rapid){const lim=R.limit*1000*(q.multi||q.exhibit?1.6:1),st=Date.now();q.t0=st;stopTimer();timerId=setInterval(()=>{const left=lim-(Date.now()-st);const b=document.getElementById("tbar");if(b)b.style.width=Math.max(0,left/lim*100)+"%";if(left<=0){stopTimer();if(!q.answered)grade(q,[])}},100)}}
function answer(i){const q=R.qs[R.i];if(q.answered)return;if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else if(q.sel.length<q.cs.length)q.sel.push(i);
    const b=document.getElementById("o"+i);if(b&&b.classList)b.classList.toggle("sel",q.sel.includes(i));const s=document.getElementById("msub");if(s)s.disabled=q.sel.length!==q.cs.length;const c=document.getElementById("mcount");if(c)c.textContent=`${q.sel.length}/${q.cs.length} selected`;return}
  grade(q,[i])}
function submitMulti(){const q=R.qs[R.i];if(q.sel.length===q.cs.length)grade(q,q.sel.slice())}
function whyHtml(q){const wr=q.opts.map((o,i)=>[o,i]).filter(([o,i])=>!q.cs.includes(i));const pk=q.pick||q.sel||[];
  return wr.length&&q.why?`<div class="why"><b>Why the other answers are wrong</b>${wr.map(([o,i])=>{const k=q.w.indexOf(o),mine=pk.includes(i);return `<div class="wy${mine?" mine":""}"><span class="x">✘</span> ${mine?`<span class="yp">Your pick:</span> `:""}<b>${o}</b><br><span class="sub">${q.why[k]||""}</span></div>`}).join("")}</div>`:""}
function grade(q,picks){stopTimer();q.answered=true;q.pick=picks.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();record(q.obj,q.ok);markActive();
  if(q.ok){R.score++;R.streak++;R.best=Math.max(R.best,R.streak);const x=R.rapid?0:q.gen?5:10;R.xp+=x;if(R.rapid){const left=Math.max(0,R.limit*1000-(Date.now()-q.t0));R.points+=Math.round(100+left/100)*Math.min(4,1+Math.floor(R.streak/3))}
    if(missHit(q.key)==="grad")award("review");sfx("ok");award("first");if(R.streak>=10)award("ten")}else{R.streak=0;addMiss(q);sfx("bad")}
  q.opts.forEach((_,i)=>{const b=document.getElementById("o"+i);if(!b)return;b.disabled=true;if(b.classList){if(q.cs.includes(i))b.classList.add("ok");else if(q.pick.includes(i))b.classList.add("bad");else b.classList.add("dim")}});
  const s=document.getElementById("msub");if(s)s.style.display="none";const a=document.getElementById("after");
  if(a)a.innerHTML=`<div class="fb ${q.ok?"":"no"}"><b class="v">${q.ok?"✔ Correct":q.pick.length?"✘ Not quite":"⏱ Time's up"}</b>${q.ex}</div>${whyHtml(q)}
   <div class="row"><button class="btn" onclick="nextQ()">${R.endless||R.i<R.qs.length-1?"Next →":"See results"}</button>${R.endless?`<button class="btn ghost" onclick="endRound()">End session</button>`:""}</div>`;save()}
function nextQ(){if(R.endless){R.qs.push(genQ(R.f));R.i++;return showQ()}if(R.i<R.qs.length-1){R.i++;showQ()}else endRound()}
function quitRound(){stopTimer();R=null;home()}
function endRound(){stopTimer();if(R.nav)navGradeAll();const qs=R.qs.filter(q=>q.answered);const n=R.nav?R.qs.length:qs.length;
  const pts=(R.nav?R.qs:qs).reduce((t,q)=>t+(q.pbq?(q.credit||0):q.ok?1:0),0),pct=n?Math.round(pts/n*100):0;
  let head="",extra="";
  if(R.kind==="mock"||R.kind==="boss"){const sc=scaled(pct),pass=sc>=EXAM.pass;S.exams.push({k:R.kind,p:pct,t:Date.now()});S.exams=S.exams.slice(-60);if(pass)award(R.kind==="mock"?"mock":"boss");
    head=`<div class="big">${pct}%</div><p><b>Estimated scaled score: ${sc}</b> / 900 · pass line ${EXAM.pass} · ${pass?"✅ PASS":"❌ Not yet"}</p><p class="sub" style="font-size:12px">A rough linear estimate (100 + 8 × percent). CompTIA's real scoring isn't published.</p>`}
  else if(R.rapid)head=`<div class="big">${R.points.toLocaleString()} pts</div><p>${R.score}/${n} correct · best streak ${R.best}</p>`;
  else head=`<div class="big">${R.score}/${n}</div><p>${pct}% correct${R.best>=3?" · best streak "+R.best:""}</p>`;
  if(!R.nav&&n>=10&&R.score===n)award("perfect");addXp(R.xp+(R.rapid?Math.round(R.points/200):0));
  const dt=Object.keys(DOMS).map(d=>{const dq=R.qs.filter(q=>q.d==d&&(q.answered||R.nav));if(!dq.length)return "";const c=dq.reduce((t,q)=>t+(q.pbq?(q.credit||0):q.ok?1:0),0);return `<tr><td>${d}.0 ${DOMS[d][0]}</td><td class="mono">${Math.round(c*10)/10}/${dq.length}</td><td class="mono">${Math.round(c/dq.length*100)}%</td></tr>`}).join("");
  const missed=R.qs.filter(q=>(q.answered||R.nav)&&!q.ok);
  const ml=missed.slice(0,40).map(q=>q.pbq?`<div class="miss"><div class="q"><span class="tag">Obj ${q.obj}</span><span class="tag hardtag">PBQ</span> ${esc(q.s.title)}: ${Math.round((q.credit||0)*100)}% credit</div><table class="cheat">${(q.rowRes||[]).map(r=>`<tr><td>${r.l}</td><td style="color:${r.good?"var(--green)":"var(--red)"}">${r.good?"✔":"✘"} ${esc(r.mine)}</td><td>${r.good?"":"✔ "+esc(r.ans)}</td></tr>`).join("")}</table>${q.lab?labSolHtml(q.L):""}<div class="row"><button class="btn ghost" onclick="${q.lab?`startLab('${q.L.id}')`:`startSim('${q.s.id}')`}">${q.lab?"Practice this lab →":"Practice this sim →"}</button></div></div>`
    :`<div class="miss"><div class="q"><span class="tag">Obj ${q.obj}</span>${q.prompt}</div>${q.exhibit?`<div class="log exhibit" style="margin:6px 0">${q.exhibit}</div>`:""}<div class="a">✔ ${[].concat(q.c).join(" + ")}</div>${q.pick&&q.pick.length?`<div class="sub">You chose: ${q.pick.map(i=>q.opts[i]).join(" + ")}</div>`:`<div class="sub">${R.nav?"Not answered":"Time ran out"}</div>`}<div class="sub" style="margin-top:4px">${q.ex}</div></div>`).join("");
  const again=R.kind==="obj"?`startRound('obj','${R.obj}')`:`startRound('${R.kind}')`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button><span class="tag">${esc(R.name)} · results</span></div>
   <div class="card" style="text-align:center">${head}<p class="mono">+${R.xp+(R.rapid?Math.round(R.points/200):0)} XP</p>
   <div class="row" style="justify-content:center"><button class="btn" onclick="${again}">Play again</button>${S.miss.length?`<button class="btn ghost" onclick="startRound('review')">Review mistakes (${missDueN()} due)</button>`:""}<button class="btn ghost" onclick="home()">Home</button></div></div>
   ${dt?`<h2>By domain</h2><div class="card"><table class="cheat">${dt}</table></div>`:""}
   ${ml?`<h2>Review what you missed</h2>${ml}`:""}`;keyHandler=null;save()}
const scaled=p=>Math.max(100,Math.min(900,Math.round((100+8*p)/10)*10));

/* ---------- mock exam: navigation, flags, PBQs ---------- */
function mkPbq(s){const data=simBuild(s);return {pbq:true,key:"pbq_"+s.id,s,data,d:domOf(s.obj),obj:s.obj,ans:[],prompt:s.title}}
function qDone(q){return q.pbq?q.data.rows.every((r,i)=>q.ans[i]):q.sel.length===q.cs.length}
function navTop(){const a=R.qs.filter(qDone).length,f=R.qs.filter(q=>q.flag).length;return `<span id="clock"></span> · Q ${R.i+1}/${R.qs.length} · ${a} answered${f?" · 🚩 "+f:""}`}
function tickExam(){const c=document.getElementById("clock");const left=R.deadline-Date.now();if(c)c.textContent=left>0?`${Math.floor(left/6e4)}:${String(Math.floor(left%6e4/1000)).padStart(2,"0")} left`:"time's up";if(left<=0&&!R.graded){stopTimer();endRound();const a=document.querySelector&&document.querySelector(".big");if(app.innerHTML.indexOf("time's up")<0)app.innerHTML=`<p class="sub">⏱ time's up: your exam was submitted automatically.</p>`+app.innerHTML}}
function showNavQ(){window.scrollTo(0,0);const q=R.qs[R.i],n=R.qs.length;
  const body=q.lab?labPbqBody(q):q.pbq?`<div class="prompt">${q.data.inst}</div><div class="simtab">${q.data.rows.map((r,i)=>`<div class="simrow"><div class="sl">${r.l}</div><div class="sc"><select id="pq${i}" onchange="pbqSet(${i},this.value)"><option value="">Choose…</option>${q.data.choices.map(c=>`<option ${q.ans[i]===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div></div>`).join("")}</div><p class="sub" style="font-size:12px">Performance-based question: partial credit for each correct row. You can change it until you submit.</p>`
   :`<div class="prompt">${q.prompt}${q.multi?` <span class="choose">(Choose ${q.cs.length===2?"two":q.cs.length}.)</span>`:""}</div>${q.exhibit?`<div class="log exhibit"><div class="xh">EXHIBIT</div>${q.exhibit}</div>`:""}<div class="opts">${q.opts.map((o,i)=>`<button class="opt ${q.sel.includes(i)?"sel":""}" id="o${i}" onclick="navPick(${i})"><span class="k">${i+1}</span><span>${o}</span></button>`).join("")}</div>`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="quitRound()">← Quit</button><span class="tag">MOCK EXAM</span>${q.pbq?`<span class="tag hardtag">PBQ · ${esc(q.s.title)}</span>`:""}<span class="counter" id="topinfo">${navTop()}</span></div>
   <div class="timer"><i style="width:${(R.i+1)/n*100}%;background:var(--red)"></i></div>${body}
   <div class="row navbar"><button class="btn ghost" onclick="navGo(${R.i-1})" ${R.i?"":"disabled"}>← Previous</button><button class="btn ghost ${q.flag?"flagon":""}" onclick="navFlag()">${q.flag?"🚩 Flagged":"🏳️ Flag for review"}</button>
   ${R.i<n-1?`<button class="btn" onclick="navGo(${R.i+1})">Next →</button>`:""}<button class="btn ${R.i<n-1?"ghost":""}" onclick="navReview()" style="margin-left:auto">Review &amp; submit</button></div>
   <details class="navgrid-wrap"><summary>Question navigator</summary>${navGrid()}</details>`;
  tickExam();if(!timerId)timerId=setInterval(tickExam,1000);
  keyHandler=e=>{if(e.target&&/INPUT|SELECT/.test(e.target.tagName||""))return;const k=+e.key;if(!q.pbq&&k>=1&&k<=q.opts.length)navPick(k-1);else if(e.key==="ArrowRight"&&R.i<n-1)navGo(R.i+1);else if(e.key==="ArrowLeft"&&R.i)navGo(R.i-1)}}
function navGrid(){return `<div class="navgrid">${R.qs.map((q,i)=>`<button class="ng ${qDone(q)?"done":""} ${q.flag?"fl":""} ${i===R.i?"cur":""}" onclick="navGo(${i})">${i+1}${q.flag?"🚩":""}</button>`).join("")}</div>`}
function navPick(i){const q=R.qs[R.i];if(q.pbq)return;if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else{if(q.sel.length>=q.cs.length)q.sel.shift();q.sel.push(i)}}else q.sel=[i];
  q.opts.forEach((_,k)=>{const b=document.getElementById("o"+k);if(b&&b.classList)b.classList.toggle("sel",q.sel.includes(k))});const t=document.getElementById("topinfo");if(t){t.innerHTML=navTop();tickExam()}}
function pbqSet(i,v){const q=R.qs[R.i];if(!q||!q.pbq)return;q.ans[i]=v;const t=document.getElementById("topinfo");if(t){t.innerHTML=navTop();tickExam()}}
function navFlag(){const q=R.qs[R.i];q.flag=!q.flag;showNavQ()}
function navGo(i){if(i<0||i>=R.qs.length)return;R.i=i;showNavQ()}
function navReview(){window.scrollTo(0,0);const un=R.qs.map((q,i)=>i).filter(i=>!qDone(R.qs[i])),fl=R.qs.map((q,i)=>i).filter(i=>R.qs[i].flag);
  const jump=a=>a.length?a.map(i=>`<button class="ng" onclick="navGo(${i})">${i+1}</button>`).join(""):`<span class="sub">None</span>`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="navGo(${R.i})">← Back to question ${R.i+1}</button><span class="tag">MOCK EXAM · REVIEW</span><span class="counter"><span id="clock"></span></span></div>
   <h1>Review your answers</h1><div class="card"><p><b>${R.qs.length-un.length}</b> of ${R.qs.length} answered · <b>${un.length}</b> unanswered · <b>${fl.length}</b> flagged</p>
   <h3>Unanswered</h3><div class="navgrid">${jump(un)}</div><h3>Flagged</h3><div class="navgrid">${jump(fl)}</div>
   <div class="row"><button class="btn" onclick="navSubmitAsk(${un.length})">Submit exam</button></div><p class="sub" style="font-size:12px">There's no penalty for guessing, so never leave a question blank.</p></div>`;tickExam()}
function navSubmitAsk(un){document.getElementById("modal").innerHTML=`<div class="modal"><div class="card"><h3 style="margin-top:0">Submit the exam?</h3><p class="sub">${un?`<b>${un}</b> unanswered question${un>1?"s":""} will be scored as wrong. `:""}You can't change answers after submitting.</p><div class="row"><button class="btn" onclick="closeModal();endRound()">Submit</button><button class="btn ghost" onclick="closeModal()">Keep reviewing</button></div></div></div>`}
function navGradeAll(){if(R.graded)return;R.graded=true;R.qs.forEach(q=>{if(q.lab){labPbqGrade(q);return}if(q.pbq){let ok=0;q.rowRes=q.data.rows.map((r,i)=>{const g=q.ans[i]===r.a;if(g)ok++;record(q.obj,g);return {l:r.l,good:g,mine:q.ans[i]||"—",ans:r.a}});q.credit=ok/q.data.rows.length;q.ok=q.credit===1;q.answered=true;R.xp+=ok*4;return}
  if(!qDone(q))return;q.answered=true;q.pick=q.sel.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();record(q.obj,q.ok);if(q.ok){R.score++;R.xp+=12;if(missHit(q.key)==="grad")award("review")}else addMiss(q)});markActive()}

/* ---------- review mistakes: spaced repetition (due → 1 day → 3 days → graduate) ---------- */
const GAP=[1,3],GRAD=3;
const isDue=(m,n)=>!(m.due>(n||Date.now()));function missDueN(){return S.miss.filter(m=>isDue(m)).length}
function missPick(n){const now=Date.now();return shuffle(S.miss.filter(m=>isDue(m,now))).concat(S.miss.filter(m=>!isDue(m,now)).sort((a,b)=>a.due-b.due)).slice(0,n)}
function addMiss(q){if(q.pbq||q.gen)return;const e=S.miss.find(m=>m.key===q.key);if(e){e.box=0;e.due=0;return}S.miss.push({key:q.key,box:0,due:0});if(S.miss.length>80)S.miss.shift()}
function missHit(k){const m=S.miss.find(x=>x.key===k);if(!m||!isDue(m))return false;m.box++;if(m.box>=GRAD){S.miss=S.miss.filter(x=>x!==m);return "grad"}m.due=Date.now()+GAP[m.box-1]*DAY;return "step"}
function fromMiss(m){const b=WRITTEN.find(q=>q.key===m.key);return b?mk(b):genDrill()}

/* ---------- practice setup ---------- */
let PF={dom:"all",obj:"",drills:true,type:"mixed"};
function pfChips(items,on,set){return `<div class="chips">${items.map(([v,l])=>`<button class="chipt ${on(v)?"on":""}" onclick="${set(v)};practiceSetup()">${l}</button>`).join("")}</div>`}
function practiceSetup(){stopTimer();keyHandler=null;window.scrollTo(0,0);if(!PF.type)PF.type="mixed";
  const drillOk=!PF.obj&&(PF.dom==="all"||EXAM.drillDoms.includes(+PF.dom));const n=poolFor(PF).length;
  const T=[["mixed","Mixed (everything)"],["written","Written questions"],["exam","Exam-style only (exhibits & Choose two)"]].concat(drillOk?[["drills","Drills: ports, acronyms, tools"]]:[]);if(PF.type==="drills"&&!drillOk)PF.type="mixed";
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>🎯 Practice Questions</h1><p class="sub">No timer, no score pressure, no end. Questions keep coming with full explanations until you press <b>End session</b>. You get a summary when you stop.</p>
   <div class="card"><h3 style="margin-top:0">Domain</h3>${pfChips([["all","All domains"]].concat(Object.entries(DOMS).map(([d,v])=>[d,d+".0 "+v[0]])),v=>PF.dom==v&&!PF.obj,v=>`PF.dom='${v}';PF.obj=''`)}
   <h3>Or one objective</h3><select id="objsel" class="pfsel" onchange="PF.obj=this.value;practiceSetup()"><option value="">Any objective</option>${OBJS.map(([o,t])=>`<option value="${o}" ${PF.obj===o?"selected":""}>${o} ${esc(t.slice(0,70))}</option>`).join("")}</select>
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
function submitSim(){const d=SM.data;let ok=0;const res=d.rows.map((r,i)=>{const el=document.getElementById("p"+i);const v=el?el.value:"";const g=v===r.a;if(g)ok++;record(SM.s.obj,g);return {r,v,g}});
  const pct=Math.round(ok/d.rows.length*100);S.simBest[SM.s.id]=Math.max(S.simBest[SM.s.id]||0,pct);if(pct===100)award("sim");if(!SM.done){addXp(ok*5);SM.done=true}markActive();save();
  const a=document.getElementById("simafter");if(a)a.innerHTML=`<div class="card" style="margin-top:14px"><div class="big">${pct}%</div><table class="cheat">${res.map(x=>`<tr><td>${x.r.l}</td><td style="color:${x.g?"var(--green)":"var(--red)"}">${x.g?"✔":"✘"} ${esc(x.v||"—")}</td><td>${x.g?"":"✔ "+esc(x.r.a)}</td></tr>`).join("")}</table>${SM.s.note?`<div class="lesson" style="margin-top:10px">${SM.s.note}</div>`:""}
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
  ${Object.entries(DOMS).map(([d,v])=>{const os=OBJS.filter(([o])=>domOf(o)==d&&hit(o));if(!os.length)return "";return `<h2>${d}.0 ${v[0]} <span class="tag">${v[1]}%</span></h2><div class="slist">${os.map(([o,t])=>`<button class="scen" onclick="studyObj('${o}')"><div><div class="t">${o} ${esc(t)}</div><div class="d">${esc((L[o]&&L[o].sum)||"").slice(0,120)}…</div></div><span class="badge ${S.studied[o]?"done":""}">${S.studied[o]?"✔":acc(o)}</span></button>`).join("")}</div>`}).join("")}`;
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
  const objs=OBJS.map(([o,t])=>{const x=S.obj[o];return {o,t,p:x&&x.a?x.c/x.a:null,a:x?x.a:0}});
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>📈 Progress</h1>
  <div class="card"><p>Readiness: <b>${r.pct==null?"answer 10+ questions in a domain to start":r.pct+"%"}</b> (domain-weighted accuracy; aim for 80%+ before booking)</p>
  ${Object.entries(DOMS).map(([d,v])=>{const x=S.dom[d]||{c:0,a:0};const p=x.a?Math.round(x.c/x.a*100):0;return `<div class="dom"><span>${d}.0 ${v[0]}</span><span class="meta">${x.c}/${x.a} · ${x.a?p+"%":"—"}</span><div class="bar"><i style="width:${p}%"></i></div></div>`}).join("")}</div>
  <h2>Exam scores</h2><div class="card">${ex.length?`<table class="cheat">${ex.map(e=>`<tr><td>${e.k==="mock"?"Mock exam":"Boss Battle"}</td><td class="mono">${e.p}%</td><td class="mono">≈${scaled(e.p)}</td><td class="sub">${dayKey(e.t)}</td></tr>`).join("")}</table>`:`<p class="sub">No Boss Battles or mock exams yet.</p>`}</div>
  <h2>Objectives</h2><div class="card"><table class="cheat">${objs.map(x=>`<tr><td><a href="#" onclick="studyObj('${x.o}');return false">${x.o}</a> ${esc(x.t.slice(0,60))}</td><td class="mono" style="color:${x.p==null?"var(--muted)":x.p>=.8?"var(--green)":x.p>=.6?"var(--amber)":"var(--red)"}">${x.p==null?"—":Math.round(x.p*100)+"%"}</td><td class="mono sub">${x.a}</td></tr>`).join("")}</table></div>`}
function weakest(){return OBJS.map(([o])=>{const x=S.obj[o]||{c:0,a:0};return {o,s:(x.c+1)/(x.a+2)}}).sort((a,b)=>a.s-b.s)[0].o}
function nextStep(){if(missDueN()>=5)return {l:"Review Mistakes",w:`${missDueN()} questions due`,a:"startRound('review')"};const un=OBJS.find(([o])=>!S.studied[o]);
  if(un&&Object.keys(S.studied).length<OBJS.length/2)return {l:"Study "+un[0],w:un[1],a:`studyObj('${un[0]}')`};const w=weakest();return {l:"Drill "+w,w:"Your weakest objective: "+OBJ_T[w],a:`startRound('obj','${w}')`}}

/* ---------- save & backup ---------- */
function backupCode(){return EXAM.codePrefix+":"+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function parseBackup(t){t=String(t||"").trim();const m=t.match(new RegExp("^"+EXAM.codePrefix+":(.+)$"));let o;if(m)o=JSON.parse(decodeURIComponent(escape(atob(m[1]))));else o=JSON.parse(t);if(!o||typeof o.xp!=="number")throw new Error("not a valid backup");return o}
function saveScreen(){stopTimer();keyHandler=null;window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>💾 Save &amp; Backup</h1>
  <div class="card"><p>Progress is saved in this browser on this device (nothing is sent anywhere). Clearing browser data erases it, so keep a backup.</p>
  <div class="row"><button class="btn" onclick="downloadBackup()">⬇ Download backup file</button><button class="btn ghost" onclick="copyCode()">Copy backup code</button></div><p id="bkmsg" class="sub"></p>
  <h3>Restore</h3><textarea id="rcode" class="ans" style="width:100%;min-height:80px" placeholder="Paste a backup code or the contents of a backup file"></textarea>
  <div class="row"><button class="btn ghost" onclick="restoreAsk()">Restore</button></div>
  <h3>Display &amp; sound</h3><div class="row"><button class="toggle ${S.snd?"on":""}" onclick="S.snd=!S.snd;save();saveScreen()">🔊 Sound effects ${S.snd?"on":"off"}</button><button class="toggle" onclick="S.theme=S.theme==='light'?'dark':'light';save();hud();saveScreen()">${S.theme==="light"?"🌙 Dark theme":"☀️ Light theme"}</button></div></div>`}
async function downloadBackup(){const msg=document.getElementById("bkmsg");const name=`${EXAM.id}-backup-${dayKey()}.json`,data=JSON.stringify(S,null,1);
  try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads").catch(()=>null):null;if(dl){await dl.save({filename:name,data});if(msg)msg.textContent="✔ Backup file saved.";return}
    const CP=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()&&window.Capacitor.Plugins;
    if(CP&&CP.Filesystem){const w=await CP.Filesystem.writeFile({path:name,data,directory:"DOCUMENTS",encoding:"utf8",recursive:true}).catch(()=>CP.Filesystem.writeFile({path:name,data,directory:"CACHE",encoding:"utf8"}));if(msg)msg.textContent="✔ Backup saved as "+name;if(CP.Share&&w&&w.uri)CP.Share.share({title:"Exam Forge backup",files:[w.uri]}).catch(()=>{});return}
    const url=URL.createObjectURL(new Blob([data],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);if(msg)msg.textContent="✔ Downloaded "+name}
  catch(e){if(msg)msg.textContent="Couldn't save a file here. Use 'Copy backup code' instead."}}
function copyCode(){const c=backupCode(),msg=document.getElementById("bkmsg");const done=()=>{if(msg)msg.textContent="✔ Backup code copied. Paste it somewhere safe."};
  try{navigator.clipboard.writeText(c).then(done,()=>fallbackCopy(c,done))}catch(e){fallbackCopy(c,done)}}
function fallbackCopy(c,done){const t=document.getElementById("rcode");if(t){t.value=c;if(t.select)t.select();try{document.execCommand("copy")}catch(e){}}done()}
function restoreAsk(){const t=document.getElementById("rcode");let o;try{o=parseBackup(t&&t.value)}catch(e){const m=document.getElementById("bkmsg");if(m)m.textContent="✘ That isn't a valid backup.";return}
  document.getElementById("modal").innerHTML=`<div class="modal"><div class="card"><h3 style="margin-top:0">Replace your progress?</h3><p class="sub">This backup has ${o.xp.toLocaleString()} XP. Your current progress on this device will be replaced.</p><div class="row"><button class="btn" onclick="doRestore()">Restore</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div></div></div>`;R={_restore:o}}
function doRestore(){S=Object.assign(fresh(),R._restore);R=null;save();closeModal();hud();home();toast("✔ Progress restored")}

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
   ${(EXAM.labs||[]).length?`<button class="mode" onclick="labList()"><span class="ic">🛠️ LABS</span><h3>Hands-On Labs</h3><p>${EXAM.labs.length} ${EXAM.labsBlurb||"labs where you configure firmware, routers, phones, printers, VMs and RAID like on the job."}</p></button>`:""}
   ${(EXAM.cases||[]).length?`<button class="mode m3" onclick="caseList()"><span class="ic">🕵️ CASES</span><h3>Troubleshooting Cases</h3><p>${EXAM.cases.length} tickets you work one decision at a time, with feedback on every choice.</p></button>`:""}
   <button class="mode m2" onclick="simList()"><span class="ic">🧪 PBQ</span><h3>Sim Lab</h3><p>${EXAM.sims.length} performance-based matching tasks.</p></button>
   <button class="mode m3" onclick="startRound('review')" ${S.miss.length?"":"disabled"}><span class="ic">🩹 REVIEW</span><h3>Review Mistakes</h3><p>${S.miss.length?`${missDueN()} due · ${S.miss.length} in the pile`:"Nothing yet."} Missed questions come back after 1 day, then 3 days.</p></button></div>
  <h2>⏱️ Test yourself</h2><div class="modes">
   <button class="mode m2" onclick="startRound('rapid')"><span class="ic">⚡ RAPID</span><h3>Rapid Fire</h3><p>20 questions on a clock. Speed and streaks score points.</p></button>
   <button class="mode" onclick="startRound('boss')"><span class="ic">👹 BOSS</span><h3>Boss Battle</h3><p>30 exam-weighted questions with feedback. Hit the pass line to win.</p></button>
   <button class="mode m3" onclick="startRound('mock')"><span class="ic">📝 MOCK</span><h3>Full Mock Exam</h3><p>${EXAM.questions} questions, ${EXAM.minutes} minutes, 3 PBQs, flag and review, graded at the end.</p></button></div>
  <h2>🏆 Achievements</h2><div class="card"><div class="row" style="margin-top:0">${ACH.map(a=>`<span class="tag" title="${esc(a[2])}" style="opacity:${S.ach[a[0]]?1:.4}">${S.ach[a[0]]?"🏆":"🔒"} ${a[1]}</span>`).join("")}</div></div>
  <div class="row"><button class="btn ghost" onclick="saveScreen()">💾 Save &amp; backup</button><button class="btn ghost" onclick="progressScreen()">📈 Progress</button></div>`}
