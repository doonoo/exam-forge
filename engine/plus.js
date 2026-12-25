/* =====================================================================
   PLUS — learning, practice and engagement features ported from the
   Network+ game: confidence tags, Coach, richer Progress (pass estimate,
   charts, calibration, heatmap), exam countdown, Custom Game, Daily
   Challenge, Rapid Fire variants (Blitz/Survival/Sprint + Fever),
   reference pages, Objectives Map, step-by-step Tutor, daily quests with
   chests, streak freezes, weekly XP goal, themes and text size.
   ===================================================================== */
const PLUS_DEF={conf:true,cf:{sure:{n:0,ok:0},unsure:{n:0,ok:0},guess:{n:0,ok:0}},luck:0,rh:{},examDate:"",
  q:{d:"",list:[],claimed:false},freezes:0,fzAt:0,week:{k:"",xp:0,hit:false},wgoal:1500,unl:{},ui:{fs:1},dchal:{last:"",streak:0,best:0},coachN:0,tut:{}};
for(const k in PLUS_DEF)if(S[k]===undefined)S[k]=JSON.parse(JSON.stringify(PLUS_DEF[k]));
const _freshPlus=fresh;fresh=function(){return Object.assign(_freshPlus(),JSON.parse(JSON.stringify(PLUS_DEF)))};
ACH.push(["coached","Coached Up","Finish a Coach round"],["fever","Fever Pitch","Reach Fever in Rapid Fire"],["calib","Know What You Know","Tag 50 answers with your confidence"],
  ["quest","Quest Master","Complete all 3 daily quests"],["chest","Treasure Hunter","Open 5 chests"],["daily3","Daily Habit","Finish the Daily Challenge 3 days in a row"],["weekly","Goal Getter","Hit your weekly XP goal"],["survivor","Survivor","Answer 25 in Survival"],["scholar","Teacher's Pet","Finish a Tutor lesson"]);
const pct0=(a,b)=>b?Math.round(a/b*100):0;
function seeded(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%1e6)/1e6}}
function sShuffle(a,rnd){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function weekKey(t){const d=new Date(t||Date.now());const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return dayKey(d.getTime())}

/* ---------------- confidence tags ---------------- */
const tagRound=()=>R&&!R.nav&&!R.rapid&&S.conf!==false;
function confNoteText(q,changed){
  if(!q)return "";
  if(q.ok&&!q.gen&&q.conf==="guess")return "🎲 Right, but a guess: added to Review so it sticks.";
  if(q.ok&&!q.gen&&q.conf==="unsure")return "🤔 Right, but you weren't sure: added to Review so it sticks.";
  if(changed){
    if(q.ok&&!q.gen&&q.conf==="sure")return q._missAfterGrade?"😎 Updated to Sure.":"😎 Updated to Sure (removed from Review).";
    return `${{sure:"😎 Sure",unsure:"🤔 Unsure",guess:"🎲 Guessing"}[q.conf]} — confidence updated.`;
  }
  return "";
}
function renderConfUi(q,changed){
  ["sure","unsure","guess"].forEach(x=>{const b=document.getElementById("cf_"+x);if(b&&b.classList)b.classList.toggle("on",x===q.conf)});
  if(q.answered){
    const lbl=document.getElementById("conflbl");if(lbl)lbl.textContent="How sure were you?";
    const note=document.getElementById("confnote");
    if(note){const msg=confNoteText(q,changed);note.textContent=msg;if(note.style)note.style.display=msg?"":"none"}
  }
}
function setConf(k){
  if(!["sure","unsure","guess"].includes(k))return;
  const q=R&&R.qs[R.i];if(!q||R.finished)return;
  if(!q.answered){q.conf=k;renderConfUi(q,false);return}
  if(!q.confGraded||q.confGraded===k)return;
  const prev=q.confGraded;
  S.cf[prev].n=Math.max(0,S.cf[prev].n-1);
  if(q.ok)S.cf[prev].ok=Math.max(0,S.cf[prev].ok-1);
  S.cf[k].n++;
  if(q.ok)S.cf[k].ok++;
  if(q.ok&&!q.gen){
    if(prev!=="guess"&&k==="guess")S.luck++;
    else if(prev==="guess"&&k!=="guess")S.luck=Math.max(0,(S.luck||0)-1);
    if(k!=="sure")addMiss(q);
    else{
      const idx=S.miss.findIndex(m=>m.key===q.key);
      if(q._missAfterGrade){
        if(idx>=0)S.miss[idx]=Object.assign({},q._missAfterGrade);
        else S.miss.push(Object.assign({},q._missAfterGrade));
      }else if(idx>=0)S.miss.splice(idx,1);
    }
  }
  q.conf=k;q.confGraded=k;
  renderConfUi(q,true);
  save();
}
const _showQPlus=showQ;showQ=function(){
  if(R&&R.lives!=null)R.name="Survival "+"❤️".repeat(Math.max(0,R.lives));
  if(roundClosed())return;
  _showQPlus();if(!R||R.nav||R.finished)return;const q=R.qs[R.i];
  if(tagRound()){q.conf=q.conf||"sure";app.innerHTML=app.innerHTML.replace('<div id="after"></div>',`<div class="row conf" id="confrow"><span class="sub" id="conflbl" style="font-size:13px">How sure are you?</span>${[["sure","😎 Sure","S"],["unsure","🤔 Unsure","U"],["guess","🎲 Guessing","G"]].map(([k,l,h])=>`<button class="chip ${q.conf===k?"on":""}" id="cf_${k}" onclick="setConf('${k}')" title="Key ${h}">${l}</button>`).join("")}</div><div id="after"></div>`)}
  if(R.qlimit&&!R.rapid){
    app.innerHTML=app.innerHTML.replace('<div class="prompt">',`<div class="timer"><i id="tbar"></i></div><div class="prompt">`);
    startQuestionTimer(q,R.qlimit*1000);
  }
  const kh=keyHandler;keyHandler=e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))return;if(tagRound()&&!R.finished&&/^[sug]$/i.test(e.key)){setConf({s:"sure",u:"unsure",g:"guess"}[e.key.toLowerCase()]);return}if(kh)kh(e)}};
const _gradePlus=grade;grade=function(q,picks){const before=R?R.points||0:0,conf=tagRound()?(q.conf||"sure"):null;_gradePlus(q,picks);if(!R)return;
  if(conf){
    const _em=S.miss.find(m=>m.key===q.key);q._missAfterGrade=_em?Object.assign({},_em):null;
    q.conf=conf;q.confGraded=conf;
    const c=S.cf[conf];c.n++;if(q.ok)c.ok++;const tagged=S.cf.sure.n+S.cf.unsure.n+S.cf.guess.n;if(tagged>=50)award("calib");
    if(q.ok&&conf!=="sure"&&!q.gen){addMiss(q);if(conf==="guess")S.luck++}
    const lbl=document.getElementById("conflbl");if(lbl)lbl.textContent="How sure were you?";
    const msg=confNoteText(q,false);
    const a=document.getElementById("after");
    if(a)a.innerHTML=`<div id="confnote" class="sub" style="margin-bottom:6px${msg?"":";display:none"}">${esc(msg)}</div>`+a.innerHTML;
    const note=document.getElementById("confnote");
    if(note){note.textContent=msg;if(note.style)note.style.display=msg?"":"none"}
  }
  if(R.rapid){if(q.ok&&R.fever)R.points+=R.points-before;if(R.streak>=10&&!R.fever&&q.ok){R.fever=true;award("fever");toast("🔥 FEVER! Double points until you miss");qev("fever",1)}if(!q.ok)R.fever=false}
  if(R.lives!=null&&!q.ok){R.lives--;if(R.lives<=0){const a=document.getElementById("after");if(a)a.innerHTML=a.innerHTML.replace(/<button class="btn" onclick="nextQ\(\)">[^<]*<\/button>/,`<button class="btn" onclick="endRound()">Game over: see results</button>`)}}
  qev("ans",1);if(q.ok)qev("ok",1);qev("streak",R.streak,true);if(R.kind==="review"&&q.ok)qev("review",1);save()};
const _nextQPlus=nextQ;nextQ=function(){if(R&&R.lives!=null&&R.lives<=0)return endRound();_nextQPlus()};
const _readinessPlus=readiness;readiness=function(){const r=_readinessPlus();if(r.pct!=null){const A=Object.values(S.dom).reduce((t,x)=>t+x.a,0);if(A)r.pct=Math.max(0,r.pct-Math.round(S.luck/A*100))}return r};

/* ---------------- new round kinds ---------------- */
function dailyQs(){const rnd=seeded(EXAM.id+dayKey());return sShuffle(WRITTEN,rnd).slice(0,10).map(mk)}
function coachWeak(n){return OBJS.map(([o,t])=>{const x=S.obj[o]||{c:0,a:0};return {o,t,s:(x.c+1)/(x.a+2),a:x.a,p:x.a?x.c/x.a:null}}).sort((a,b)=>a.s-b.s||a.a-b.a).slice(0,n||3)}
let CG={doms:Object.keys(DOMS),type:"mixed",n:20,qt:0,lim:0,end:false};
function customQs(c){
  const doms=c.doms.map(String);
  const pool=WRITTEN.filter(q=>doms.includes(String(domOf(q.obj))));
  if(c.type==="mistakes"){
    const keys=new Set(pool.map(q=>q.key));
    return missPick(c.n,S.miss.filter(m=>keys.has(m.key))).map(fromMiss);
  }
  if(c.type==="unseen"){
    return shuffle(pool.filter(q=>!(S.seen&&S.seen[q.key]))).slice(0,c.n).map(mk);
  }
  if(c.type==="bookmarked"){
    return shuffle(pool.filter(q=>!!(S.bm&&S.bm[q.key]))).slice(0,c.n).map(mk);
  }
  const written=shuffle(pool),out=[];
  const draws=c.type==="mixed"?drillFamilies(doms):[];
  while(out.length<c.n&&(written.length||draws.length)){
    if(draws.length&&(!written.length||Math.random()<.25))out.push(pick(draws)());
    else out.push(mk(written.pop()));
  }
  return out;
}
const _startRoundPlus=startRound;startRound=function(kind,arg){
  if(kind==="daily")return launch({kind,name:"Daily Challenge"},dailyQs());
  if(kind==="coach"){const w=coachWeak(3);let qs=[];w.forEach(x=>qs=qs.concat(shuffle(poolFor({obj:x.o})).slice(0,4).map(mk)));while(qs.length<12){const g=genQ({});qs.push(g)}return launch({kind,name:"Coach"},shuffle(qs).slice(0,12))}
  if(kind==="blitz")return launch({kind,name:"Blitz",rapid:true,limit:15,points:0},Array.from({length:20},()=>genQ({drillShare:.35})));
  if(kind==="survival")return launch({kind,name:"Survival",rapid:true,limit:20,points:0,lives:3,endless:true,f:{drillShare:.35}},[genQ({drillShare:.35})]);
  if(kind==="sprint")return launch({kind,name:"Sprint",rapid:true,limit:10,points:0},Array.from({length:25},()=>genDrill()));
  if(kind==="custom"){const c=arg||CG,qs=customQs(c);if(!qs.length){toast("No questions match those settings.");return customSetup()}const o={kind,name:"Custom Game",custom:Object.assign({},c)};
    if(c.end)o.nav=true;
    else if(c.qt)o.qlimit=c.qt;
    if(c.lim)o.deadline=Date.now()+c.lim*6e4;
    return launch(o,qs)}
  return _startRoundPlus(kind,arg)};
const _endRoundPlus=finishRound;finishRound=function(){const r=R;if(!r)return;const answered=r.qs.filter(q=>r.nav?qDone(q):q.answered).length;const firstDaily=r.kind==="daily"&&S.dchal.last!==dayKey();
  _endRoundPlus();if(!R)return;
  if(r.kind==="daily"&&firstDaily){const y=dayKey(Date.now()-DAY);S.dchal.streak=S.dchal.last===y?S.dchal.streak+1:1;S.dchal.best=Math.max(S.dchal.best,S.dchal.streak);S.dchal.last=dayKey();addXp(50);qev("daily",1);if(S.dchal.streak>=3)award("daily3");
    app.innerHTML=app.innerHTML.replace('<p class="mono">',`<p>📅 Daily streak: <b>${S.dchal.streak}</b> day${S.dchal.streak===1?"":"s"} · +50 bonus XP</p><p class="mono">`)}
  if(r.kind==="coach"){S.coachN++;award("coached");qev("coach",1)}
  if(r.kind==="boss"&&r.score>=bossTarget(r.qs.length))qev("boss80",1);if(r.rapid)qev("rapid",r.points,true);if(r.kind==="survival"&&answered>=25)award("survivor");if(r.kind==="custom")qev("custom",answered,true);
  if(r.kind==="custom"&&r.custom){CG=Object.assign({},r.custom);app.innerHTML=app.innerHTML.replace(`startRound('custom')`,`startRound('custom',CG)`)}
  const rp=readiness().pct;if(rp!=null)S.rh[dayKey()]=rp;save()};

/* ---------------- hubs: Rapid Fire, Custom ---------------- */
function rapidHub(){stopTimer();keyHandler=null;window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>⚡ Rapid Fire</h1><p class="sub">Answer fast: time left and streaks add points. Hit 10 in a row for <b>Fever</b> (double points until you miss).</p>
  <div class="modes">
   <button class="mode m2" onclick="startRound('rapid')"><span class="ic">⚡ CLASSIC</span><h3>Classic</h3><p>20 questions, 25 seconds each.</p></button>
   <button class="mode" onclick="startRound('blitz')"><span class="ic">💨 BLITZ</span><h3>Blitz</h3><p>20 questions, only 15 seconds each.</p></button>
   <button class="mode m3" onclick="startRound('survival')"><span class="ic">❤️ SURVIVAL</span><h3>Survival</h3><p>Endless questions. Three misses and you're out.</p></button>
   <button class="mode" onclick="startRound('sprint')"><span class="ic">🏎️ SPRINT</span><h3>Sprint (warm-up)</h3><p>25 quick drills: ${(EXAM.ports||[]).length?"ports, ":""}${(EXAM.tools||[]).length?"tools, ":""}acronyms. 10 seconds each.</p></button></div>`}
const PRESETS=[["Exam simulation",{doms:Object.keys(DOMS),type:"written",n:EXAM.questions,qt:0,lim:EXAM.minutes,end:true}],["Quick 10 with a timer",{doms:Object.keys(DOMS),type:"mixed",n:10,qt:45,lim:0,end:false}],["Mistakes only",{doms:Object.keys(DOMS),type:"mistakes",n:20,qt:0,lim:0,end:false}],["Unseen 20",{doms:Object.keys(DOMS),type:"unseen",n:20,qt:0,lim:0,end:false}],["Drill warm-up",{doms:Object.keys(DOMS),type:"mixed",n:30,qt:20,lim:0,end:false}]];
function customSetup(){stopTimer();keyHandler=null;window.scrollTo(0,0);const sel=(id,opts,v)=>`<select id="${id}" onchange="cgSet('${id}',this.value)">${opts.map(([k,l])=>`<option value="${k}" ${String(v)===String(k)?"selected":""}>${l}</option>`).join("")}</select>`;
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>⚙️ Custom Game</h1><p class="sub">Build exactly the session you want.</p>
  <h2>Presets</h2><div class="row">${PRESETS.map((p,i)=>`<button class="btn ghost" onclick="cgPreset(${i})">${p[0]}</button>`).join("")}</div>
  <h2>Domains</h2><div class="row">${Object.entries(DOMS).map(([d,v])=>`<button class="chip ${CG.doms.includes(d)?"on":""}" onclick="cgDom('${d}')">${d}.0 ${esc(v[0])}</button>`).join("")}</div>
  <div class="card lbscreen" style="border-radius:10px">
   <div class="lbf"><span class="lbl">Question source</span>${sel("type",[["mixed","Mixed (written + drills)"],["written","Written questions only"],["unseen","Unseen questions only"],["bookmarked","Bookmarked questions only"],["mistakes","My mistakes pile only"]],CG.type)}</div>
   <div class="lbf"><span class="lbl">Number of questions</span>${sel("n",[5,10,20,30,60,90].map(x=>[x,x]),CG.n)}</div>
   <div class="lbf"><span class="lbl">Timer per question</span>${CG.end?"Off during review mode":sel("qt",[[0,"Off"],[20,"20 seconds"],[45,"45 seconds"],[90,"90 seconds"]],CG.qt)}</div>
   <div class="lbf"><span class="lbl">Overall time limit</span>${sel("lim",[[0,"Off"],[15,"15 minutes"],[30,"30 minutes"],[60,"60 minutes"],[90,"90 minutes"]],CG.lim)}</div>
   <div class="lbf"><span class="lbl">Show answers</span>${sel("end",[["0","After each question"],["1","At the end, like the real exam"]],CG.end?"1":"0")}</div></div>
  <div class="row"><button class="btn" onclick="startRound('custom',CG)">▶ Start</button></div>`}
function cgSet(k,v){CG[k]=k==="type"?v:k==="end"?v==="1":+v;customSetup()}
function cgDom(d){CG.doms=CG.doms.includes(d)?CG.doms.filter(x=>x!==d):CG.doms.concat(d);if(!CG.doms.length)CG.doms=[d];customSetup()}
function cgPreset(i){CG=JSON.parse(JSON.stringify(PRESETS[i][1]));customSetup()}

/* ---------------- Coach ---------------- */
function heatmap(){return `<div class="heat">${OBJS.map(([o,t])=>{const x=S.obj[o];const p=x&&x.a?x.c/x.a:null;const col=p==null?"var(--panel2)":p>=.8?"var(--green)":p>=.6?"var(--amber)":"var(--red)";return `<button class="hc${p==null?"":" on"}" style="background:${col}" title="${esc(o+" "+t)}${p==null?"":" · "+Math.round(p*100)+"%"}" onclick="studyObj('${o}')">${o}</button>`}).join("")}</div><p class="sub" style="font-size:12px">Green 80%+ · amber 60–79% · red under 60% · grey not tried. Tap one to study it.</p>`}
function coachHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);const w=coachWeak(3);
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>🧭 Coach</h1><p class="sub">Your three weakest objectives right now (accuracy with a small-sample correction). Study, practice, then take a 12-question round built from them.</p>
  ${w.map(x=>{const ls=typeof labsFor==="function"?labsFor(x.o):[],cs=typeof casesFor==="function"?casesFor(x.o):[];return `<div class="card"><b>${x.o}</b> ${esc(x.t)}<div class="sub" style="font-size:13px">${x.a?`${Math.round(x.p*100)}% of ${x.a} answered`:"Not tried yet"}</div>
   <div class="row"><button class="btn ghost" onclick="studyObj('${x.o}')">📖 Study</button><button class="btn ghost" onclick="tutorStart('${x.o}')">🧑‍🏫 Tutor</button><button class="btn ghost" onclick="startRound('obj','${x.o}')">🎯 Drill</button>${ls[0]?`<button class="btn ghost" onclick="startLab('${ls[0].id}')">🛠️ Lab</button>`:""}${cs[0]?`<button class="btn ghost" onclick="startCase('${cs[0].id}')">🕵️ Case</button>`:""}</div></div>`}).join("")}
  <div class="row"><button class="btn" onclick="startRound('coach')">▶ Coached round (12 questions)</button><button class="btn ghost" onclick="cramSheet()">⚡ Open Cram Sheet</button></div><h2>All objectives</h2>${heatmap()}`}

/* ---------------- Progress additions ---------------- */
function passEst(){const ex=S.exams.slice(-8);if(ex.length<2)return null;let w=0,s=0;ex.forEach((e,i)=>{const wt=(e.k==="mock"?2:1)*(1+i/ex.length);w+=wt;s+=wt*e.p});const mean=s/w,sd=Math.max(4,10/Math.sqrt(ex.length)),need=(EXAM.pass-100)/8;
  const z=(mean-need)/sd,phi=x=>1/(1+Math.exp(-1.702*x));return {mean:Math.round(mean),need:Math.round(need),p:Math.round(phi(z)*100)}}
function barChart(vals,max,line,lab){if(!vals.length)return `<p class="sub">Nothing yet.</p>`;const W=300,H=110,bw=Math.min(28,W/vals.length-4);
  return `<svg viewBox="0 0 ${W} ${H+16}" style="width:100%;max-width:520px">${line!=null?`<line x1="0" x2="${W}" y1="${H-line/max*H}" y2="${H-line/max*H}" stroke="var(--amber)" stroke-dasharray="4 3"/>`:""}${vals.map((v,i)=>{const h=Math.max(2,v/max*H),x=i*(W/vals.length)+2;return `<rect x="${x}" y="${H-h}" width="${bw}" height="${h}" rx="3" fill="${line!=null&&v>=line?"var(--green)":"var(--accent2)"}"/><text x="${x+bw/2}" y="${H+12}" font-size="9" fill="var(--muted)" text-anchor="middle">${lab?lab[i]:v}</text>`}).join("")}</svg>`}
function daysLeft(){if(!S.examDate)return null;const m=String(S.examDate).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(!m)return null;const t=new Date(+m[1],+m[2]-1,+m[3]).getTime();const now=new Date();now.setHours(0,0,0,0);return Math.round((t-now.getTime())/DAY)}
function setExamDate(v){S.examDate=v||"";save();progressScreen()}
function setGoal(v){S.wgoal=+v;save();progressScreen()}
const _progressPlus=progressScreen;progressScreen=function(){_progressPlus();const pe=passEst(),ex=S.exams.slice(-12),dl=daysLeft(),rh=Object.keys(S.rh).sort().slice(-14);
  const cal=["sure","unsure","guess"].map(k=>{const c=S.cf[k];return `<tr><td>${{sure:"😎 Sure",unsure:"🤔 Unsure",guess:"🎲 Guessing"}[k]}</td><td class="mono">${c.n}</td><td class="mono">${c.n?pct0(c.ok,c.n)+"%":"—"}</td></tr>`}).join("");
  app.innerHTML=app.innerHTML.replace("<h2>Exam scores</h2>",`<h2>Pass estimate</h2><div class="card">${pe?`<div class="big">${pe.p}%</div><p>Rough chance of passing, from your last ${Math.min(8,S.exams.length)} Boss Battles and mock exams (mocks count double, recent ones more). Your recent average is <b>${pe.mean}%</b>; the pass line is about <b>${pe.need}%</b>.</p><p><b>${pe.p>=80?"✅ Looks ready: consider booking the exam.":pe.p>=50?"🟡 Close: keep drilling your weak objectives.":"🔴 Not yet: use Coach and Review daily."}</b></p>`:`<p class="sub">Take at least two Boss Battles or mock exams to see an estimate.</p>`}<p class="sub" style="font-size:12px">A rough statistical guess, not an official prediction.</p></div>
   <h2>📅 Exam day</h2><div class="card"><div class="lbf"><span class="lbl">My exam date</span><input class="ans sm" type="date" value="${esc(S.examDate)}" onchange="setExamDate(this.value)"></div>${dl!=null?`<p><b>${dl>0?dl+" day"+(dl===1?"":"s")+" to go":dl===0?"Exam day: good luck!":"Exam date has passed"}</b></p>`:""}
    <div class="lbf"><span class="lbl">Weekly XP goal</span><select onchange="setGoal(this.value)">${[750,1500,2500,4000].map(g=>`<option value="${g}" ${S.wgoal===g?"selected":""}>${g} XP</option>`).join("")}</select></div>
    <div class="lbf"><span class="lbl">Confidence tags on questions</span><button class="chip ${S.conf!==false?"on":""}" onclick="S.conf=S.conf===false;save();progressScreen()">${S.conf!==false?"On":"Off"}</button></div></div>
   <h2>Exam score history</h2><div class="card">${barChart(ex.map(e=>e.p),100,Math.round((EXAM.pass-100)/8))}<p class="sub" style="font-size:12px">Dashed line = approximate pass line.</p></div>
   <h2>Readiness by day</h2><div class="card">${barChart(rh.map(k=>S.rh[k]),100,80,rh.map(k=>k.slice(5)))}</div>
   <h2>Confidence calibration</h2><div class="card"><table class="cheat"><tr><th>Tag</th><th>Answers</th><th>Correct</th></tr>${cal}</table><p class="sub" style="font-size:12px">Good calibration: Sure ≈ 90%+, Guessing ≈ 25–40%. Lucky guesses (${S.luck}) are subtracted from readiness.</p></div>
   <h2>Objective heatmap</h2><div class="card">${heatmap()}</div>
   <h2>Exam scores</h2>`)};

/* ---------------- reference pages + Objectives Map ---------------- */
function refList(){const R2=(EXAM.refs||[]).slice();if((EXAM.ports||[]).length)R2.unshift({id:"_ports",t:"Port table",html:`<table class="cheat"><tr><th>Port</th><th>Proto</th><th>Service</th><th>Notes</th></tr>${EXAM.ports.map(p=>`<tr><td class="mono">${p[0]}</td><td>${p[1]||""}</td><td><b>${p[2]}</b></td><td class="sub">${p[3]||""}</td></tr>`).join("")}</table>`});
  if((EXAM.tools||[]).length)R2.unshift({id:"_tools",t:EXAM.toolsTitle||"Tools & commands",html:`<table class="cheat">${EXAM.tools.map(t=>`<tr><td class="mono"><b>${esc(t[0])}</b></td><td>${t[1][0].toUpperCase()+t[1].slice(1)}<div class="sub">${t[3]||""}</div></td><td class="mono sub">${t[2]}</td></tr>`).join("")}</table>`});
  R2.push({id:"_acr",t:"Acronym glossary",html:`<input class="ans sm" placeholder="Filter…" oninput="refFilter(this.value)"><table class="cheat" id="acrtab">${EXAM.acr.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(a=>`<tr data-k="${esc((a[0]+" "+a[1]).toLowerCase())}"><td class="mono"><b>${esc(a[0])}</b></td><td>${esc(a[1])}<div class="sub">${a[3]||""}</div></td></tr>`).join("")}</table>`});
  if((EXAM.facts||[]).length)R2.push({id:"_facts",t:"Key facts",html:`<table class="cheat">${EXAM.facts.map(f=>`<tr><td><b>${f[0]}</b></td><td>${f[1]}</td></tr>`).join("")}</table>`});return R2}
function refHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>📋 Reference</h1><p class="sub">Cheat sheets to review before practice or right before the exam.</p>
  <div class="modes"><button class="mode m2" onclick="cramSheet()"><span class="ic">⚡ CRAM</span><h3>Pre-Exam Cram Sheet</h3><p>Weakest objectives, traps, missed &amp; bookmarked questions.</p></button><button class="mode" onclick="openCalc('subnet')"><span class="ic">🧮 TOOLS</span><h3>Calculators</h3><p>Standard calculator + IPv4 subnetting, VLSM sizing &amp; same-subnet checker.</p></button>${refList().map(r=>`<button class="mode" onclick="refShow('${r.id}')"><span class="ic">📋 SHEET</span><h3>${esc(r.t)}</h3></button>`).join("")}<button class="mode m3" onclick="objMap()"><span class="ic">🗺️ MAP</span><h3>Objectives Map</h3></button></div>`}
function refShow(id){const r=refList().find(x=>x.id===id);if(!r)return refHome();window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="refHome()">← Reference</button></div><h1>📋 ${esc(r.t)}</h1><div class="card lesson">${r.html}</div>`}
function refFilter(v){v=String(v||"").toLowerCase();const t=document.getElementById("acrtab");if(!t||!t.querySelectorAll)return;t.querySelectorAll("tr").forEach(tr=>{tr.style.display=!v||(tr.dataset.k||"").includes(v)?"":"none"})}
function objMap(){stopTimer();keyHandler=null;window.scrollTo(0,0);const cnt=o=>WRITTEN.filter(q=>q.obj===o).length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="refHome()">← Reference</button></div><h1>🗺️ Objectives Map</h1><p class="sub">Every official objective with the game content that covers it. Tap an objective to study it.</p>
  ${Object.entries(DOMS).map(([d,v])=>`<h2>${d}.0 ${esc(v[0])} <span class="tag">${v[1]}%</span></h2><div class="card"><table class="cheat"><tr><th>Objective</th><th>Q</th><th>Labs</th><th>Cases</th><th>You</th></tr>${OBJS.filter(([o])=>String(domOf(o))===d).map(([o,t])=>{const x=S.obj[o];const p=x&&x.a?Math.round(x.c/x.a*100)+"%":"—";return `<tr><td><a href="#" onclick="studyObj('${o}');return false"><b>${o}</b></a> ${esc(t)}${S.studied[o]?" ✔":""}</td><td class="mono">${cnt(o)}</td><td class="mono">${typeof labsFor==="function"?labsFor(o).length:0}</td><td class="mono">${typeof casesFor==="function"?casesFor(o).length:0}</td><td class="mono">${p}</td></tr>`}).join("")}</table></div>`).join("")}`}

function cramSheet(){
  stopTimer();keyHandler=null;window.scrollTo(0,0);
  const weak=coachWeak(5),rp=readiness().pct,sc=seenCount(),dl=daysLeft();
  const missQs=missPick(15).map(m=>WRITTEN.find(q=>q.key===m.key)).filter(Boolean);
  const bmQs=WRITTEN.filter(q=>S.bm&&S.bm[q.key]);
  const bmc=bmQs.length;
  const qCard=(q,extra)=>`<div class="cramitem"><div class="q"><span class="tag">Obj ${q.obj}</span>${extra||""} ${q.prompt}</div><div class="a" style="color:var(--green);margin-top:4px">✔ ${[].concat(q.c).map(x=>esc(strip(x))).join(" + ")}</div><div class="sub" style="margin-top:4px;font-size:13px">${q.ex}</div></div>`;
  app.innerHTML=`<div class="topline noprint"><button class="back" onclick="home()">← Home</button><button class="btn ghost" onclick="if(window.print)window.print()">🖨️ Print / Save PDF</button><button class="btn" onclick="startRound('coach')">🎯 Practice weak areas</button>${bmc?`<button class="btn ghost" onclick="PF={dom:'all',obj:'',drills:false,type:'bookmarked'};startRound('quick')">★ Practice bookmarks (${bmc})</button>`:""}</div>
  <h1>⚡ Pre-Exam Cram Sheet · ${EXAM.code}</h1>
  <div class="card"><div class="row" style="margin:0;gap:16px;font-size:14px"><span>🎯 Readiness: <b>${rp==null?"—":rp+"%"}</b></span><span>📊 Bank coverage: <b>${sc}/${WRITTEN.length}</b> (${Math.round(100*sc/Math.max(1,WRITTEN.length))}%)</span><span>📚 Studied: <b>${Object.keys(S.studied).length}/${OBJS.length}</b></span><span>🩹 Review due: <b>${missDueN()}</b></span><span>★ Bookmarks: <b>${bmc}</b></span>${dl!=null?`<span>📅 <b>${dl>0?dl+"d left":dl===0?"Exam day":"Date passed"}</b></span>`:""}</div></div>
  <h2>Priority objectives (your 5 weakest)</h2>
  ${weak.map(x=>{const L=EXAM.lessons[x.o]||{};return `<div class="card lesson" style="margin-bottom:10px"><div class="row" style="margin:0 0 6px;justify-content:space-between;align-items:center"><div><b>${x.o}</b> ${esc(x.t)} <span class="tag">${x.a?Math.round(x.p*100)+"% ("+x.a+")":"Not tried"}</span></div><div class="row noprint" style="margin:0"><button class="bmbtn sm" onclick="studyObj('${x.o}')">Study</button><button class="bmbtn sm" onclick="startRound('obj','${x.o}')">Drill</button></div></div>
    ${L.sum?`<p style="margin:4px 0 8px">${L.sum}</p>`:""}
    ${(L.k||[]).length?`<ul>${L.k.slice(0,4).map(k=>`<li>${k}</li>`).join("")}</ul>`:""}
    ${(L.tr||[]).length?`<div class="card tipbox" style="margin-top:8px;padding:8px 12px"><b>⚠ Common traps</b><ul>${L.tr.map(t=>`<li>${t}</li>`).join("")}</ul></div>`:""}</div>`}).join("")}
  <h2>Tricky missed questions (${missQs.length})</h2>
  <div class="card">${missQs.length?missQs.map(q=>qCard(q)).join(""):`<p class="sub" style="margin:0">No missed questions in your review pile right now.</p>`}</div>
  <h2>Bookmarked questions (${bmc})</h2>
  <div class="card">${bmc?bmQs.map(q=>qCard(q,`<button type="button" class="bmbtn sm on noprint" onclick="toggleBookmark('${q.key}');cramSheet()">★ Remove</button>`)).join(""):`<p class="sub" style="margin:0">No bookmarked questions yet. Click <b>☆ Save</b> on any question to collect it here.</p>`}</div>`;
}

/* ---------------- step-by-step Tutor (offline) ---------------- */
let TU=null;
function tutorCards(o){const L=EXAM.lessons[o]||{},c=[];if(L.sum)c.push({h:"The big idea",b:`<p>${L.sum}</p>`});(L.k||[]).forEach((k,i)=>{if(i%2===0)c.push({h:"Key point",b:`<ul><li>${k}</li>${L.k[i+1]?`<li>${L.k[i+1]}</li>`:""}</ul>`})});(L.s||[]).forEach(s=>c.push({h:s[0],b:s[1]}));(L.sc||[]).forEach(s=>c.push({h:"Scenario",b:`<p><b>${s[0]}</b></p><details><summary>Show answer</summary><p>${s[1]}</p></details>`}));if((L.tr||[]).length)c.push({h:"Common traps",b:`<ul>${L.tr.map(t=>`<li>${t}</li>`).join("")}</ul>`});return c}
function tutorStart(o){
  const cards=tutorCards(o),pool=shuffle(poolFor({obj:o}));
  const final=pool.splice(0,3),steps=[];
  let quick=0;
  cards.forEach((c,i)=>{
    steps.push({t:"card",c});
    if(i%3===2&&quick<2&&pool.length){
      steps.push({t:"q",q:mk(pool.pop())});quick++;
    }
  });
  final.forEach(q=>steps.push({t:"q",q:mk(q),final:true}));
  TU={o,steps,i:0,ok:0,n:0};tutorShow();
}
function tutorShow(){const T=TU,s=T.steps[T.i];window.scrollTo(0,0);keyHandler=null;
  if(!s){const p=pct0(T.ok,T.n);S.tut[T.o]={p,t:Date.now()};award("scholar");addXp(15);markActive();save();app.innerHTML=`<div class="topline"><button class="back" onclick="studyObj('${T.o}')">← ${T.o}</button></div><div class="card" style="text-align:center"><div class="big">${T.ok}/${T.n}</div><p>Lesson ${T.o} complete${T.n?` · ${p}% on the checks`:""}. +15 XP</p><div class="row" style="justify-content:center"><button class="btn" onclick="startRound('obj','${T.o}')">Practice ${T.o}</button><button class="btn ghost" onclick="coachHome()">Coach</button></div></div>`;return}
  const q=s.t==="q"?s.q:null;
  const head=`<div class="topline"><button class="back" onclick="studyObj('${T.o}')">← ${T.o}</button><span class="tag">🧑‍🏫 Tutor</span>${q?bmBtnHtml(q):""}<span class="counter">Step ${T.i+1}/${T.steps.length}</span></div><div class="bar"><i style="width:${Math.round(T.i/T.steps.length*100)}%"></i></div>`;
  if(s.t==="card"){app.innerHTML=`${head}<h1>${esc(s.c.h)}</h1><div class="card lesson">${s.c.b}</div><div class="row"><button class="btn" onclick="TU.i++;tutorShow()">Got it →</button></div>`;
    keyHandler=e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))return;if(e.key==="Enter"){TU.i++;tutorShow()}};return}
  app.innerHTML=`${head}<h1>${s.final?"Final check":"Quick check"}</h1><div class="prompt">${q.prompt}${q.multi?` <span class="choose">(Choose ${q.cs.length===2?"two":q.cs.length}.)</span>`:""}</div>${q.exhibit?`<div class="log exhibit"><div class="xh">EXHIBIT</div>${q.exhibit}</div>`:""}<div class="opts">${q.opts.map((o,i)=>`<button class="opt" id="o${i}" onclick="tutorPick(${i})"><span class="k">${i+1}</span><span>${o}</span></button>`).join("")}</div><div id="after"></div>`;
  keyHandler=e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))return;const k=+e.key;if(!q.answered&&k>=1&&k<=q.opts.length)tutorPick(k-1);else if(q.answered&&e.key==="Enter"){TU.i++;tutorShow()}}}
function tutorPick(i){const q=TU.steps[TU.i].q;if(q.answered)return;if(q.multi){const b=document.getElementById("o"+i),j=q.sel.indexOf(i);if(j>=0){q.sel.splice(j,1);if(b&&b.classList)b.classList.remove("sel");return}q.sel.push(i);if(b&&b.classList)b.classList.add("sel");if(q.sel.length<q.cs.length)return}else q.sel=[i];
  q.answered=true;q.ok=q.sel.slice().sort((a,b)=>a-b).join()===q.cs.join();TU.n++;if(q.ok)TU.ok++;else addMiss(q);record(q.obj,q.ok);markSeen(q);
  q.opts.forEach((_,k)=>{const b=document.getElementById("o"+k);if(b&&b.classList){b.disabled=true;b.classList.add(q.cs.includes(k)?"ok":q.sel.includes(k)?"bad":"dim")}});
  const a=document.getElementById("after");if(a)a.innerHTML=`<div class="fb ${q.ok?"":"no"}"><b class="v">${q.ok?"✔ Correct":"✘ Not quite"}</b>${q.ex}</div>${whyHtml(q)}<div class="row"><button class="btn" onclick="TU.i++;tutorShow()">Continue →</button></div>`;save()}
const _studyObjTutor=studyObj;studyObj=function(o){_studyObjTutor(o);app.innerHTML=app.innerHTML.replace(/(<h1[^>]*>[\s\S]*?<\/h1>)/,`$1<div class="row"><button class="btn" onclick="tutorStart('${o}')">🧑‍🏫 Learn it step by step${S.tut[o]?" ✔":""}</button></div>`)};

/* ---------------- daily quests, chests, freezes, weekly goal ---------------- */
const QUESTS=[["ans",20,"Answer 20 questions",0],["ok",15,"Get 15 answers right",0],["streak",5,"Get 5 right in a row",1],["review",5,"Clear 5 questions from Review",1],["boss80",1,"Score 80%+ in a Boss Battle",1],["rapid",3000,"Score 3,000+ points in Rapid Fire",1],["daily",1,"Finish today's Daily Challenge",0],["lab",1,"Finish a hands-on lab",2],["case",1,"Solve a troubleshooting case",2],["fc",20,"Rate 20 flashcards",2],["sim",1,"Score 80%+ on a PBQ sim",2],["study",2,"Mark 2 objectives studied",2],["coach",1,"Finish a Coach round",2],["custom",20,"Answer 20 in a Custom Game",1]].filter(q=>(q[0]!=="lab"||(EXAM.labs||[]).length||(EXAM.nlabs||[]).length)&&(q[0]!=="case"||(EXAM.cases||[]).length));
function questsToday(){const d=dayKey();if(S.q.d!==d){const rnd=seeded(EXAM.id+"q"+d);const pickT=t=>sShuffle(QUESTS.filter(q=>q[3]===t),rnd)[0];S.q={d,list:[pickT(0),pickT(1),pickT(2)].filter(Boolean).map(q=>({id:q[0],g:q[1],t:q[2],n:0})),claimed:false};save()}let fx=false;(S.q.list||[]).forEach(q=>{if(!isFinite(q.n)){q.n=0;fx=true}});if(fx)save();return S.q}
function qev(ev,n,isMax){n=n==null?1:Number(n);if(!isFinite(n))n=0;const Q=questsToday();let ch=false;Q.list.forEach(q=>{if(q.id!==ev||q.n>=q.g)return;q.n=isMax?Math.max(q.n,n):q.n+n;if(q.n>=q.g){q.n=q.g;ch=true;toast(`✅ Quest complete: ${q.t}`)}});if(ch&&Q.list.every(q=>q.n>=q.g)){award("quest");toast("🎁 All quests done: open your chest on the home screen!")}}
function openChest(){const Q=questsToday();if(Q.claimed||!Q.list.every(q=>q.n>=q.g))return;Q.claimed=true;S.chests=(S.chests||0)+1;if(S.chests>=5)award("chest");const xp=75+ri(126);let extra="";
  const locked=THEMES.filter(t=>t.chest&&!S.unl[t.id]);if(locked.length&&Math.random()<.35){const t=pick(locked);S.unl[t.id]=1;extra=`<p>🎨 New theme unlocked: <b>${t.n}</b></p>`}else if(S.freezes<2&&Math.random()<.4){S.freezes++;extra=`<p>🧊 You got a streak freeze (${S.freezes}/2).</p>`}
  addXp(xp);document.getElementById("modal").innerHTML=`<div class="modal"><div class="card" style="text-align:center"><div class="big">🎁</div><p><b>+${xp} XP</b></p>${extra}<button class="btn" onclick="closeModal();home()">Nice!</button></div></div>`;save()}
const _markActivePlus=markActive;markActive=function(){const t=dayKey(),y=dayKey(Date.now()-DAY),y2=dayKey(Date.now()-2*DAY);
  if(S.daily.last===y2&&S.freezes>0&&S.daily.streak>0){S.freezes--;S.daily.last=y;toast("🧊 A streak freeze saved your streak")}
  const had=S.daily.last===t;_markActivePlus();if(S.daily.streak<S.fzAt)S.fzAt=0;if(!had&&S.daily.streak>0&&S.daily.streak%7===0&&S.fzAt!==S.daily.streak&&S.freezes<2){S.freezes++;S.fzAt=S.daily.streak;toast("🧊 7-day streak: you earned a streak freeze")}};
const _addXpPlus=addXp;addXp=function(n){const k=weekKey();if(S.week.k!==k)S.week={k,xp:0,hit:false};S.week.xp+=n;if(!S.week.hit&&S.week.xp>=S.wgoal){S.week.hit=true;award("weekly");setTimeout(()=>toast(`🏆 Weekly goal reached: ${S.wgoal} XP`),600)}_addXpPlus(n)};
if(typeof caseFinish==="function"){const _caseFinishPlus=caseFinish;caseFinish=function(){_caseFinishPlus();qev("case",1)}}
const _rateFCPlus=rateFC;rateFC=function(ok){qev("fc",1);_rateFCPlus(ok)};
const _toggleStudiedPlus=toggleStudied;toggleStudied=function(o){const was=!!S.studied[o];_toggleStudiedPlus(o);if(!was&&S.studied[o])qev("study",1)};

/* ---------------- themes and text size ---------------- */
const THEMES=[
 {id:"dark",n:"Midnight",v:{}},
 {id:"light",n:"Daylight",v:null},
 {id:"forest",n:"Forest",lvl:3,v:{bg:"#0b1510",panel:"#11211a",panel2:"#173026",line:"#244636",text:"#e6f2ea",muted:"#8fb09c",accent:"#5ee39a",accent2:"#7cc4ff"}},
 {id:"ocean",n:"Deep Ocean",lvl:5,v:{bg:"#06121f",panel:"#0b1d31",panel2:"#102842",line:"#1d3a5c",text:"#e3eef9",muted:"#86a2c0",accent:"#38bdf8",accent2:"#a78bfa"}},
 {id:"sunset",n:"Sunset",streak:7,v:{bg:"#1a0e14",panel:"#26141d",panel2:"#331a27",line:"#4a2638",text:"#f8e9ef",muted:"#c39aab",accent:"#ff8a5b",accent2:"#ffcc66"}},
 {id:"terminal",n:"Green Screen",labsN:5,v:{bg:"#030803",panel:"#081208",panel2:"#0c1a0c",line:"#1a3a1a",text:"#c8f7c8",muted:"#6fae6f",accent:"#39ff14",accent2:"#9dff7a"}},
 {id:"royal",n:"Royal",chest:1,v:{bg:"#100b1d",panel:"#191230",panel2:"#22193f",line:"#34285c",text:"#eee8fb",muted:"#a499c4",accent:"#c084fc",accent2:"#fbbf24"}},
 {id:"neon",n:"Neon Arcade",chest:1,v:{bg:"#07040f",panel:"#110a1f",panel2:"#180f2c",line:"#2c1d4f",text:"#f2ecff",muted:"#9d8fc7",accent:"#ff3ea5",accent2:"#22d3ee"}}];
function labsCleared(){return Object.keys(S.labs||{}).length+Object.keys(S.clab||{}).length+Object.keys(S.nlab||{}).length+Object.keys(S.tbf||{}).length}
function themeOk(t){if(t.chest)return !!S.unl[t.id];if(t.lvl)return level().l>=t.lvl;if(t.streak)return S.daily.best>=t.streak;if(t.labsN)return labsCleared()>=t.labsN;return true}
function themeNeed(t){return t.chest?"Find it in a quest chest":t.lvl?`Reach level ${t.lvl}`:t.streak?`Reach a ${t.streak}-day streak`:t.labsN?`Finish ${t.labsN} labs`:""}
const VARS=["bg","panel","panel2","line","text","muted","accent","accent2"];
function applyTheme(){const de=document.documentElement;if(!de)return;const t=THEMES.find(x=>x.id===S.theme)||THEMES[0];if(de.classList)de.classList.toggle("light",t.id==="light");if(de.style&&de.style.setProperty)VARS.forEach(k=>{if(t.v&&t.v[k])de.style.setProperty("--"+k,t.v[k]);else if(de.style.removeProperty)de.style.removeProperty("--"+k)});
  const w=document.querySelector(".wrap");if(w&&w.style)w.style.zoom=S.ui.fs&&S.ui.fs!==1?S.ui.fs:""}
function themeScreen(){stopTimer();keyHandler=null;window.scrollTo(0,0);app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button></div><h1>🎨 Themes &amp; text size</h1>
  <div class="modes">${THEMES.map(t=>{const ok=themeOk(t),on=S.theme===t.id,v=t.v&&t.v.bg?t.v:t.id==="light"?{bg:"#f3f6fb",accent:"#077460",panel:"#fff"}:{bg:"#0a0f1d",accent:"#3ee6c4",panel:"#111a2e"};return `<button class="mode" ${ok?`onclick="setTheme('${t.id}')"`:"disabled"} style="background:${v.bg};border-color:${on?v.accent:"var(--line)"}"><span class="ic" style="color:${v.accent};background:${v.panel}">${ok?"🎨":"🔒"} THEME</span><h3 style="color:${t.id==="light"?"#111":"#fff"}">${ok?"":"🔒 "}${t.n}${on?" ✔":""}</h3><p style="color:${t.id==="light"?"#444":"#bbb"}">${ok?"Tap to use":themeNeed(t)}</p></button>`}).join("")}</div>
  <h2>Text size</h2><div class="row">${[[.9,"Small"],[1,"Normal"],[1.12,"Large"],[1.25,"Extra large"]].map(([f,l])=>`<button class="chip ${S.ui.fs===f?"on":""}" onclick="S.ui.fs=${f};save();applyTheme();themeScreen()">${l}</button>`).join("")}</div>`}
function setTheme(id){const t=THEMES.find(x=>x.id===id);if(!t||!themeOk(t))return;S.theme=id;save();applyTheme();themeScreen()}
const _hudPlus=hud;hud=function(){_hudPlus();applyTheme()};

/* ---------------- home additions ---------------- */
const _homePlus=home;home=function(){_homePlus();const Q=questsToday(),dl=daysLeft(),done=Q.list.every(q=>q.n>=q.g),wk=S.week.k===weekKey()?S.week.xp:0,dch=S.dchal.last===dayKey();
  const panel=`<div class="card"><div class="row" style="margin-top:0;justify-content:space-between"><b>🗓️ Today's quests</b><span class="sub" style="font-size:13px">🧊 ${S.freezes} freeze${S.freezes===1?"":"s"}${dl!=null?` · 📅 ${dl>0?dl+" days to exam":dl===0?"exam day!":"exam passed"}`:""}</span></div>
   ${Q.list.map(q=>`<div class="dom"><span>${q.n>=q.g?"✅":"⬜"} ${esc(q.t)}</span><span class="meta">${Math.min(q.n,q.g).toLocaleString()}/${q.g.toLocaleString()}</span><div class="bar"><i style="width:${Math.round(Math.min(q.n,q.g)/q.g*100)}%"></i></div></div>`).join("")}
   ${done&&!Q.claimed?`<div class="row"><button class="btn" onclick="openChest()">🎁 Open your chest</button></div>`:Q.claimed?`<p class="sub" style="font-size:13px">Chest opened. New quests tomorrow.</p>`:""}
   <div class="dom"><span>🏆 Weekly goal</span><span class="meta">${wk.toLocaleString()}/${S.wgoal.toLocaleString()} XP</span><div class="bar"><i style="width:${Math.min(100,Math.round(wk/S.wgoal*100))}%"></i></div></div></div>`;
  app.innerHTML=app.innerHTML.replace('<h2>📚 Learn</h2>',panel+'<h2>📚 Learn</h2>')
   .replace(/(<h2>📚 Learn<\/h2><div class="modes">)/,`$1<button class="mode m2" onclick="coachHome()"><span class="ic">🧭 COACH</span><h3>Coach</h3><p>Finds your 3 weakest objectives and builds a round from them.</p></button><button class="mode m3" onclick="refHome()"><span class="ic">📋 REFERENCE</span><h3>Reference &amp; Objectives Map</h3><p>Cheat sheets, glossary and every objective with its content.</p></button>`)
   .replace(`onclick="startRound('rapid')"><span class="ic">⚡ RAPID</span><h3>Rapid Fire</h3><p>20 questions on a clock. Speed and streaks score points.</p>`,`onclick="rapidHub()"><span class="ic">⚡ RAPID</span><h3>Rapid Fire</h3><p>Classic, Blitz, Survival and Sprint. Ten in a row starts Fever.</p>`)
   .replace(/(<h2>⏱️ Test yourself<\/h2><div class="modes">)/,`$1<button class="mode m3" onclick="startRound('daily')"><span class="ic">📅 DAILY</span><h3>Daily Challenge${dch?" ✔":""}</h3><p>10 questions, the same for everyone today. Streak: ${S.dchal.last===dayKey()||S.dchal.last===dayKey(Date.now()-DAY)?S.dchal.streak:0}.</p></button><button class="mode" onclick="customSetup()"><span class="ic">⚙️ CUSTOM</span><h3>Custom Game</h3><p>Pick domains, source, length, timers and when to see answers.</p></button>`)
   .replace('<button class="btn ghost" onclick="progressScreen()">📈 Progress</button>','<button class="btn ghost" onclick="progressScreen()">📈 Progress</button><button class="btn ghost" onclick="themeScreen()">🎨 Themes</button>')};
