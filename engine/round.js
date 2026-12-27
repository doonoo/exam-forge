/* =====================================================================
   ROUND — every mode that asks one question at a time runs on this: pick an
   answer, say how sure you are, read why each option is right or wrong, go
   on, and get a debrief at the end. Mock exams and other rounds that are
   graded at the end add engine/exam.js on top.

   R, the round being played:
     kind, name, qs, i          what is played and where you are
     score, streak, best, xp    right answers, the current and the longest run, XP earned
     endless + f | next()       keeps drawing questions (f is a genQ filter)
     rapid + limit, points      one tap per answer against a clock, scored in points
     qlimit                     seconds per question without points
     deadline                   when the whole round ends
     lives, over                Survival and boss fights can end a round early
     nav                        free navigation, graded at the end (engine/exam.js)
     from                       the screen to return to
   ===================================================================== */
let R=null;
const LET="ABCDEFGHIJ";
/* in a domain boss fight the confidence is your weapon, so it is always asked and never one tap */
const inFight=()=>!!(R&&R.kind==="fight");
const tagRound=()=>!!(R&&!R.nav&&!R.rapid&&(S.conf!==false||inFight()));
const oneTap=()=>!!(R&&(R.rapid||S.tap1&&!inFight()));
const confSet=()=>R&&R.fight&&R.fight.rage&&R.fight.ab==="fog"?CONF.filter(([k])=>k!=="unsure"):CONF;
const CONF=[["guess","Guess"],["unsure","Not sure"],["sure","Sure"]],CONF_N=Object.fromEntries(CONF);

function launch(o,qs){
  stopTimer();
  const round=Object.assign({qs,i:0,score:0,xp:0,streak:0,best:0,t0:Date.now(),notes:"",padOpen:false,from:SCREEN[0]==="round"&&R?R.from:SCREEN,used:new Set(qs.flatMap(tags))},o);
  R=round;
  emit("round:start",round);
  showQ();
  if(round.deadline&&!round.finished)roundTimerId=setInterval(()=>{if(R===round)tickExam()},500);
}
/* kinds are added by the modules that own them: KIND.boss=()=>launch(...) */
const KIND={
  practice(f){f=f||PF;const q=genQ(f);return q?launch({kind:"practice",name:"Practice",endless:true,f},[q]):noMatch()},
  quick(f){f=f||PF;const n=f.n||10,name=n===10?"Quick 10":plural(n,"question"),first=genQ(f);if(!first)return noMatch();
    const qs=f.type==="mixed"||!f.type?[]:shuffle(poolFor(f)).slice(0,n).map(mk);if(f.type!=="unseen"&&f.type!=="bookmarked"){const used=new Set(qs.map(q=>q.key));while(qs.length<n){const q=genQ(f,used);useQ(used,q);qs.push(q)}}
    return launch({kind:"quick",name,f},qs)},
  obj(o,n){const pool=poolFor({obj:o}),un=shuffle(pool.filter(q=>!S.seen[q.key])),old=shuffle(pool.filter(q=>S.seen[q.key]));return launch({kind:"obj",name:"Objective "+o,obj:o},un.concat(old).slice(0,n||10).map(mk))},
  smart(n){return launch({kind:"smart",name:"Today's session"},smartSet(n||15))},
  retry(){const qs=(R&&R.qs||[]).filter(q=>scoredItem(R,q)&&!q.ok&&!q.pbq);if(!qs.length)return;return launch({kind:"retry",name:"Second try",from:R.from},shuffle(qs).map(q=>mk(QBY[q.key]||{key:q.key,obj:q.obj,prompt:q.prompt,exhibit:q.exhibit,c:q.c,w:q.w,ex:q.ex,why:q.why,gen:q.gen,hard:q.hard})))}
};
function noMatch(){toast("No questions match. Change the topic or the source.");practiceSetup()}
function startRound(kind,arg,n){const f=KIND[kind];if(f)return f(arg,n)}
/* the same round again, with its own settings */
const again=r=>r.kind==="mock"?"mockHub()":r.kind==="obj"?`startRound('obj','${r.obj}')`:r.kind==="retry"?"startRound('retry')":r.kind==="custom"?"startRound('custom',CG)":r.kind==="practice"||r.kind==="quick"?`startRound('${r.kind}',R.f)`:r.go||`startRound('${r.kind}')`;

/* ---------- drawing a question ---------- */
function showQ(){
  if(roundClosed())return;
  if(R.nav)return showNavQ();
  const q=R.qs[R.i];if(!q.t0)q.t0=Date.now();
  if(R.left!=null&&!q.answered){R.deadline=Date.now()+R.left;R.left=null}
  drawQ();
  /* a game gives reading time on top of its limit; a limit you set yourself in a Custom Game is exact */
  const limit=R.rapid?R.limit*(R.rush?R.rush[0]:1)*(q.multi||q.exhibit?2:1)+Math.min(12,Math.floor(plain(q.prompt).split(/\s+/).length/5)):R.qlimit;
  if(limit&&!q.answered)startQuestionTimer(q,limit*1000);
  if(R.deadline)tickExam();
}
function drawQ(stay){const q=R.qs[R.i];
  focusView(`${roundHead(q)}${R.hudHtml?R.hudHtml():""}${scratchpadHtml()}
   <div class="qmeta"><span class="qobj">${q.obj} ${esc(OBJ_T[q.obj]||"")}</span>${q.answered||R.rapid?"":`<button class="ib ${R.ruling?"on":""}" id="cutbtn" onclick="ruleOut()" aria-pressed="${!!R.ruling}" aria-label="Rule out answers" title="Rule out answers">${ic("cut")}</button>`}${bmBtnHtml(q)}</div>
   ${promptHtml(q)}${exhibitHtml(q)}
   ${q.tf?tfHtml(q):`<div class="opts">${q.opts.map((_,i)=>optHtml(q,i,"tapOpt")).join("")}</div>`}
   ${q.answered?afterHtml(q):""}
   ${q.answered?nextBar(q):answerBar(q)}`,{live:true,stay,keys:roundKeys,nav:["round"]});
}
const promptHtml=(q,cls)=>`<div class="prompt ${cls||""}">${q.prompt}${q.multi?` <span class="choose">Choose ${q.cs.length===2?"two":q.cs.length}.</span>`:""}</div>`;
/* the longest line decides whether an exhibit can keep its columns on this screen (see .log.fit) */
const logFit=x=>{const c=Math.max(...plain(String(x).replace(/<br\s*\/?>|<\/(?:div|tr|p)>/gi,"\n")).split("\n").map(l=>l.length));return {c,fit:c<=66}};
const logHtml=(x,label)=>{const f=logFit(x);return `<div class="xw"><div class="log exhibit ${f.fit?"fit":""}" style="--c:${f.c}">${label?`<div class="xh">${label}</div>`:""}${x}</div></div>`};
const exhibitHtml=q=>q.exhibit?logHtml(q.exhibit,"Exhibit"):"";
/* an option: a button until the question is graded, then the option with its reason */
function optHtml(q,i,fn){const o=q.opts[i],right=q.cs.includes(i),k=q.w.indexOf(o);
  if(!q.answered&&fn){const sel=q.sel.includes(i),cut=(q.strike||[]).includes(i);
    return `<button class="opt${sel?" sel":""}${cut?" struck":""}" id="o${i}" aria-pressed="${sel}" onclick="${fn}(${i})" oncontextmenu="toggleStrike(${i},event);return false"><span class="k">${LET[i]}</span><span class="ot">${o}</span></button>`}
  const mine=(q.pick||q.sel||[]).includes(i),first=right&&i===q.cs[0];
  return `<div class="opt done ${right?"ok":mine?"bad":"dim"}" id="o${i}"><span class="k" aria-hidden="true">${right?ic("check"):mine?ic("x"):LET[i]}</span><span class="ot"><span class="oa">${o}${mine?` <em class="yp">Your pick</em>`:""}<span class="vh"> ${right?"Right answer.":"Wrong answer."}</span></span><span class="wt">${right?(first?q.ex:"Also right. The explanation above covers both."):(q.why||[])[k]||""}</span></span></div>`}
function roundHead(q){const n=R.qs.length,long=R.endless||n>40;
  const L=long?R.qs.slice(-24).map(qLight):R.qs.map((x,i)=>qLight(x)+(i===R.i&&!x.answered?" now":""));
  return `<div class="rh"><button class="ib" onclick="askQuit()" aria-label="Leave this round">${ic("x")}</button>
   <div class="rh-m"><div class="rh-t"><b>${esc(R.name)}</b><span id="rcount">${R.endless?plural(R.qs.filter(x=>x.answered).length,"answer"):`${R.i+1} of ${n}`}</span></div>${leds(L,R.endless?"Your last answers":`Question ${R.i+1} of ${n}`)}</div>
   ${R.rapid?`<b class="rh-s num" id="rscore">${(R.points||0).toLocaleString()}</b>`:""}${R.lives!=null&&R.maxLives!==0?`<span class="lives" role="img" aria-label="${plural(Math.max(0,R.lives),"life","lives")} left">${Array.from({length:R.maxLives||3},(_,i)=>`<i class="${i<R.lives?"on":""}">${ic("heart")}</i>`).join("")}</span>`:""}
   ${R.deadline?`<b class="rh-s num" id="clock"></b>`:""}
   ${R.rapid?"":`<button class="ib wide ${R.padOpen?"on":""}" id="padbtn" onclick="toggleScratchpad()" aria-label="Notes" title="Notes">${ic("note")}</button><button class="ib wide" onclick="openCalc()" aria-label="Calculator" title="Calculator">${ic("calc")}</button>`}
   <button class="ib" onclick="roundMenu()" aria-label="Tools and settings">${ic("more")}</button></div>${R.limit||R.qlimit||R.span?`<div class="timer"><i id="tbar"></i></div>`:""}`}
/* before the answer: how sure are you? */
function answerBar(q){const ready=q.sel.length===q.cs.length,dis=ready?"":"disabled";
  if(oneTap()&&!q.multi)return q.tf?"":`<div class="actbar"><span class="hint">${R.rapid?"Tap an answer to lock it in":"One tap answers"}</span>${skipBtn()}</div>`;
  const hint=ready?(tagRound()?"How sure are you?":""):q.multi?`${q.sel.length} of ${q.cs.length} chosen`:"Pick an answer";
  return `<div class="actbar"><span class="hint" id="abhint">${hint}</span>${skipBtn()}${tagRound()?`<span class="cbs" role="group" aria-label="How sure are you?">${confSet().map(([k,l])=>`<button class="btn ${k==="sure"?"":"ghost"} cb" id="sb_${k}" onclick="submitAns('${k}')" ${dis}>${l}</button>`).join("")}</span>`:`<button class="btn cb" id="sb_go" onclick="submitAns()" ${dis}>Check</button>`}</div>`}
const canSkip=()=>!!(R&&!R.nav&&!R.rapid&&!R.fight&&(R.endless||R.qs.slice(R.i+1).some(x=>!x.answered)));
const skipBtn=()=>canSkip()?`<button class="ib" onclick="skipQ()" aria-label="Skip for now" title="Skip for now">${ic("skip")}</button>`:"";
/* after the answer */
function verdict(q){if(q.ok)return ["ok","Correct",[q.note||(R.rapid?`${R.points.toLocaleString()} points`:`+${q.gen?5:10} XP`),R.streak>1?`${R.streak} in a row`:""].filter(Boolean).join(", ")];
  const a=q.tf?"":`The answer is ${q.cs.map(i=>LET[i]).join(" and ")}`;return ["no",q.pick&&q.pick.length?"Not quite":"Time's up",[a,q.note].filter(Boolean).join(". ")]}
function nextBar(q){const [c,h,t]=verdict(q),last=!R.endless&&R.i>=R.qs.length-1,end=R.over||(R.lives!=null&&R.lives<=0);
  return `<div class="actbar"><div class="vd ${c}" role="status"><b>${h}</b><span>${t}</span></div>${R.endless&&!end?`<button class="btn ghost" onclick="endRound()">End</button>`:""}<button class="btn" id="nextbtn" onclick="nextQ()">${end?R.endLabel||"See results":last?"See results":"Next"}</button></div>`}
function afterHtml(q){const L=EXAM.lessons[q.obj],lab=q.ok?null:labsFor(q.obj)[0];
  return `<div id="after">${tagRound()&&q.confGraded&&!inFight()?`<div class="cfrow"><span>How sure were you?</span>${seg("How sure were you?",CONF,q.conf,k=>`setConf('${k}')`)}</div>${confNote(q)?`<p class="cfnote" id="confnote">${confNote(q)}</p>`:""}`:""}
   <div class="qlinks">${L?`<button class="lk" onclick="lessonPeek('${q.obj}')">${ic("learn")}Notes for ${q.obj}</button>`:""}${lab?`<button class="lk" onclick="leaveFor('startLab(\\'${lab.id}\\')','Hands-on practice')">${ic("labs")}Hands-on practice: ${esc(plain(lab.title))}</button>`:""}${EDITION.ask("q",q)}</div></div>`}
function lessonPeek(o){const L=EXAM.lessons[o]||{};sheet(`${o} ${esc(OBJ_T[o])}`,`<div class="lesson"><p>${L.sum||""}</p>${(L.k||[]).length?`<ul>${L.k.map(k=>`<li>${k}</li>`).join("")}</ul>`:""}${(L.tr||[]).length?`<h3>Common traps</h3><ul>${L.tr.map(k=>`<li>${k}</li>`).join("")}</ul>`:""}</div>`,`<button class="btn" onclick="closeModal()">Back to the question</button>`)}
function roundKeys(e){if(typing(e)||!R||R.finished)return;const q=R.qs[R.i],k=e.key;
  if(q.answered){if(k==="Enter"||k==="ArrowRight")nextQ();else if(/^[sug]$/i.test(k)&&q.confGraded)setConf({s:"sure",u:"unsure",g:"guess"}[k.toLowerCase()]);return}
  const i=+k>=1?+k-1:/^[a-f]$/i.test(k)&&k.length===1?LET.indexOf(k.toUpperCase()):-1;
  if(i>=0&&i<q.opts.length)return tapOpt(i);
  if(k==="Enter")submitAns(tagRound()?"sure":null);else if(tagRound()&&/^[sug]$/i.test(k))submitAns({s:"sure",u:"unsure",g:"guess"}[k.toLowerCase()]);else if(k==="ArrowRight"&&canSkip())skipQ()}

/* ---------- time ---------- */
function startQuestionTimer(q,ms){stopQuestionTimer();if(!q.until){q.t0=Date.now();q.until=q.t0+ms;q.ms=ms}
  let ticked=0;
  timerId=setInterval(()=>{
    if(roundClosed()||R.qs[R.i]!==q||q.answered)return;
    const left=q.until-Date.now(),bar=document.getElementById("tbar");
    if(bar){bar.style.width=Math.max(0,left/q.ms*100)+"%";if(bar.classList)bar.classList.toggle("low",left<5000)}
    const s=Math.ceil(left/1000);if(s<=3&&s>0&&s!==ticked){ticked=s;sfx("tick")}
    if(left<=0)grade(q,[]);
  },100)}
function roundClosed(){
  if(!R||R.finished)return true;
  if(R.deadline==null||Date.now()<R.deadline)return false;
  R.timedOut=true;endRound();return true}
function tickExam(){
  if(roundClosed())return;
  const c=document.getElementById("clock"),ms=R.deadline!=null?R.deadline-Date.now():R.left;if(!c)return;
  if(ms==null){c.textContent="No limit";return}
  const s=Math.max(0,Math.ceil(ms/1000)),low=R.span?10:300;c.textContent=mmss(s);if(c.classList)c.classList.toggle("low",s<=low);
  if(R.span){const b=document.getElementById("tbar");if(b){b.style.width=clamp(ms/R.span/10,0,100)+"%";if(b.classList)b.classList.toggle("low",s<=low)}}}
function canAnswer(){
  if(roundClosed()||R.nav)return false;
  const q=R.qs[R.i];
  if(q.answered)return false;
  if(q.until&&Date.now()>=q.until){grade(q,[]);return false}
  return true}

/* ---------- answering ---------- */
/* tapping selects; tapping your choice again locks it in as Sure */
function tapOpt(i){if(R&&R.ruling)return toggleStrike(i);if(!canAnswer())return;const q=R.qs[R.i];
  if(q.multi){unstrike(q,i);const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else{if(q.sel.length>=q.cs.length)q.sel.shift();q.sel.push(i)}
    if(oneTap()&&q.sel.length===q.cs.length&&R.rapid)return submitAns();return drawQ(true)}
  if(oneTap())return answer(i);
  if(q.sel[0]===i)return submitAns(tagRound()?"sure":null);
  unstrike(q,i);q.sel=[i];sfx("click");drawQ(true)}
function submitAns(conf){if(!canAnswer())return;const q=R.qs[R.i];if(q.sel.length!==q.cs.length||(conf&&!confSet().some(([k])=>k===conf)))return;if(conf)q.conf=conf;grade(q,q.sel.slice())}
/* answer at once: one-tap modes; "Choose two" still needs submitMulti() */
function answer(i){if(!canAnswer())return;const q=R.qs[R.i];unstrike(q,i);
  if(q.multi){const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1);else if(q.sel.length<q.cs.length)q.sel.push(i);return drawQ(true)}
  grade(q,[i])}
function submitMulti(){submitAns()}
function skipQ(){if(!canSkip()||!canAnswer())return;const q=R.qs[R.i];q.sel=[];q.until=null;stopQuestionTimer();
  if(R.endless){const n=genQ(R.f,R.used);if(!n)return;useQ(R.used,n);R.qs[R.i]=n}else R.qs.push(R.qs.splice(R.i,1)[0]);
  showQ()}
function toggleStrike(i,ev){if(ev){if(ev.stopPropagation)ev.stopPropagation();if(ev.preventDefault)ev.preventDefault()}
  if(roundClosed())return;const q=R.qs[R.i];if(!q||q.pbq||(!R.nav&&q.answered))return;
  q.strike=q.strike||[];const j=q.strike.indexOf(i);if(j>=0)q.strike.splice(j,1);else{q.strike.push(i);const s=q.sel.indexOf(i);if(s>=0)q.sel.splice(s,1)}
  if(R.kind==="mock")saveMock();redrawQ()}
function unstrike(q,i){const j=(q.strike||[]).indexOf(i);if(j>=0)q.strike.splice(j,1)}
function ruleOut(){if(roundClosed())return;R.ruling=!R.ruling;redrawQ();if(R.ruling)toast("Tap the answers you want to cross out")}
const redrawQ=()=>R.nav?showNavQ(true):drawQ(true);

function grade(q,picks){if(q.answered)return;stopQuestionTimer();const r=R,conf=tagRound()?(q.conf||"sure"):null;
  if(r.stopClock&&r.deadline!=null){r.left=Math.max(0,r.deadline-Date.now());r.deadline=null}
  q.answered=true;q.pick=picks.slice().sort((a,b)=>a-b);q.ok=q.pick.join()===q.cs.join();q.secs=q.t0?Math.round((Date.now()-q.t0)/100)/10:0;r.ruling=false;
  record(q.obj,q.ok);markSeen(q);markActive();
  if(q.ok){r.score++;r.streak++;r.best=Math.max(r.best,r.streak);
    if(r.rapid){const left=Math.max(0,(q.until||0)-Date.now()),pts=Math.round((100+left/100)*(r.rush?r.rush[1]:1))*Math.min(4,1+Math.floor(r.streak/3));r.points+=pts*(r.fever?2:1)}else r.xp+=q.gen?5:10;
    if(missHit(q.key)==="grad")award("review");
    award("first");if(r.streak>=10)award("ten");
    if(r.rapid&&r.streak>=10&&!r.fever){r.fever=true;award("fever");emit("fever",true)}
  }else{r.streak=0;if(r.fever){r.fever=false;emit("fever",false)}addMiss(q);if(r.lives!=null&&!r.fight)r.lives--}
  if(conf){/* what the review pile looked like before confidence changed it, so a later change can undo it */
    const m=S.miss.find(x=>x.key===q.key);q._miss=m?Object.assign({},m):null;q.conf=q.confGraded=conf;
    const c=S.cf[conf];c.n++;if(q.ok)c.ok++;if(S.cf.sure.n+S.cf.unsure.n+S.cf.guess.n>=50)award("calib");
    if(q.ok&&conf!=="sure"&&!q.gen){addMiss(q);if(conf==="guess")S.luck++}}
  sfx(q.ok?"ok":q.pick.length?"bad":"timeout");
  emit("answer",{q,r,ok:q.ok});
  if(R!==r||r.finished)return;
  save();drawQ(true);showVerdict(q)}
/* bring the right answer into view, between what stands at the top and the buttons, and announce it */
function showVerdict(q){const box=k=>{const e=document.getElementById(k)||document.querySelector&&document.querySelector(k);return e&&e.getBoundingClientRect?e.getBoundingClientRect():null},b=box("o"+(q.ok?q.pick[0]:q.cs[0]));
  if(b&&window.scrollBy){const h=k=>(box(k)||{}).height||0,top=h(".rh")+h("arena")+10,free=(window.innerHeight||700)-h(".actbar")-top;if(b.top<top||b.top+Math.min(b.height,free*.6)>top+free)window.scrollBy({top:b.top-top-Math.max(0,(free-b.height)/2),behavior:calm?"auto":"smooth"})}
  const n=document.getElementById("nextbtn");if(n&&n.focus)try{n.focus({preventScroll:true})}catch(x){}}
/* confidence can be changed after the answer: the numbers and the review pile follow */
function confNote(q){if(!q.ok||q.gen)return "";
  if(q.conf!=="sure")return `${q.conf==="guess"?"Right, but a guess":"Right, but you weren't sure"}: it goes to Review so it sticks.`;
  return q._changed?(q._miss?"Counted as sure.":"Counted as sure, and taken out of Review."):""}
function setConf(k){if(!CONF_N[k])return;const q=R&&R.qs[R.i];if(!q||R.finished)return;
  if(!q.answered){q.conf=k;return}
  const prev=q.confGraded;if(!prev||prev===k)return;const A=S.cf[prev],B=S.cf[k];
  A.n=Math.max(0,A.n-1);if(q.ok)A.ok=Math.max(0,A.ok-1);B.n++;if(q.ok)B.ok++;
  if(q.ok&&!q.gen){
    if(prev!=="guess"&&k==="guess")S.luck++;else if(prev==="guess"&&k!=="guess")S.luck=Math.max(0,(S.luck||0)-1);
    if(k!=="sure")addMiss(q);
    else{const i=S.miss.findIndex(m=>m.key===q.key);
      if(q._miss){if(i>=0)S.miss[i]=Object.assign({},q._miss);else S.miss.push(Object.assign({},q._miss))}else if(i>=0)S.miss.splice(i,1)}}
  q.conf=q.confGraded=k;q._changed=true;emit("conf",{q,r:R,prev});save();drawQ(true)}

function nextQ(){if(roundClosed())return;
  if(R.over||(R.lives!=null&&R.lives<=0))return endRound();
  if(R.endless){const q=R.next?R.next():genQ(R.f,R.used);if(!q){if(!R.next)toast("You've been through every matching question");return endRound()}useQ(R.used,q);R.qs.push(q);R.i++;return showQ()}
  if(R.i<R.qs.length-1){R.i++;showQ()}else endRound()}

/* ---------- tools ---------- */
function bmBtnHtml(q,id){if(!canBm(q))return "";const on=isBm(q.key);return `<button type="button" class="ib bm ${on?"on":""}" id="${id||"bmbtn"}" onclick="toggleBookmark('${q.key}','${id||"bmbtn"}')" aria-pressed="${on}" aria-label="Save this question" title="Save this question">${ic("star")}</button>`}
function toggleBookmark(key,btnId){if(!QBY[key])return;if(S.bm[key])delete S.bm[key];else S.bm[key]=Date.now();save();const on=isBm(key),b=document.getElementById(btnId||"bmbtn");
  if(b){if(b.classList)b.classList.toggle("on",on);if(b.setAttribute)b.setAttribute("aria-pressed",on)}toast(on?"Saved. Find it under Practice, Saved questions.":"Removed from your saved questions")}
function scratchpadHtml(){return R&&R.padOpen?`<div id="scratchpad" class="pad"><div class="pad-h"><b>Notes</b><button class="lk" onclick="clearScratchpad()">Clear</button><button class="ib" onclick="toggleScratchpad()" aria-label="Close notes">${ic("x")}</button></div><textarea id="padtxt" class="ans" rows="4" placeholder="Work out a subnet, note what you ruled out…" oninput="setScratchpad(this.value)">${esc(R.notes||"")}</textarea></div>`:""}
function toggleScratchpad(){if(!R)return;R.padOpen=!R.padOpen;redrawQ();if(R.padOpen){const t=document.getElementById("padtxt");if(t&&t.focus)t.focus()}}
function setScratchpad(v){if(!R)return;R.notes=String(v==null?"":v);if(R.kind==="mock")saveMock()}
function clearScratchpad(){if(!R)return;R.notes="";const t=document.getElementById("padtxt");if(t)t.value="";if(R.kind==="mock")saveMock()}
/* a game against the clock has no notes, no calculator and nothing to cross out */
function roundMenu(){if(!R)return;const q=R.qs[R.i],fs=S.ui.fs||1,plainRound=!R.nav&&!R.rapid&&!inFight();
  sheet("Tools",`<div class="rows">${R.rapid?"":`${rowBtn({icon:"note",t:R.padOpen?"Hide notes":"Notes",d:"A scratchpad for this round",go:"closeModal();toggleScratchpad()"})}${rowBtn({icon:"calc",t:"Calculator",d:EXAM.subnet?"Standard and subnetting":"Standard",go:"closeModal();openCalc()"})}`}${rowBtn({icon:"music",t:"Music and sound",d:MU.tr?"Now playing: "+esc(MU.tr.n):"Music is off",go:"closeModal();fxPanel()"})}</div>
   ${plainRound?`<div class="sws">${swToggle(S.conf!==false,"S.conf=S.conf===false;save();roundMenu();redrawQ()","Ask how sure I am","Guesses come back in Review")}${swToggle(S.tap1,"S.tap1=!S.tap1;save();roundMenu();redrawQ()","Answer with one tap","Off: tap an answer, then confirm")}</div>`:""}
   <p class="lbl2">Text size</p>${seg("Text size",[[.9,"Small"],[1,"Normal"],[1.12,"Large"],[1.25,"Largest"]],fs,f=>`S.ui.fs=${f};save();applyTheme();roundMenu()`)}`,
   `<button class="btn ghost" onclick="closeModal();askQuit()">${R.kind==="mock"?"Save and exit":"Leave this round"}</button>`)}
/* leaving: finished answers always count */
function askQuit(){if(!R||R.finished||R.kind==="mock")return quitRound();const n=R.qs.filter(q=>q.answered).length;
  if(!n||R.nav)return quitRound();
  sheet("Leave this round?",`<p>Your ${plural(n,"answer")} already count toward your stats.</p>`,`<button class="btn ghost" onclick="closeModal();quitRound()">Leave</button><button class="btn" onclick="closeModal();endRound()">See results so far</button>`,"ask")}
function leaveFor(go,what){if(R&&!R.finished){sheet(esc(what||"Leave this round?"),`<p>This opens a different screen and ends the round. The answers you gave already count.</p>`,`<button class="btn ghost" onclick="closeModal()">Stay here</button><button class="btn" onclick="closeModal();stopTimer();R=null;${go}">Open it</button>`,"ask")}else new Function(go)()}
function quitRound(){const from=R&&R.from;if(R&&R.kind==="mock"&&!R.finished)saveMock();stopTimer();R=null;if(from&&from[0]!=="round")openScreen(from);else home()}

/* ---------- the end of a round ---------- */
/* every result, reward and record goes through here once */
function endRound(){if(!R||R.finished)return;R.finished=true;if(R.kind==="mock")clearMock();stopTimer();keyHandler=null;closeModal();if(R.nav)navGradeAll();finishRound()}
function scoredItem(r,q){return r.nav||r.timedOut||q.answered}
const credit=q=>q.pbq?(q.credit||0):q.ok?1:0;
function roundScore(r){const qs=r.qs.filter(q=>scoredItem(r,q)),pts=qs.reduce((t,q)=>t+credit(q),0);return {n:qs.length,pts,pct:qs.length?Math.round(100*pts/qs.length):0}}
const bossTarget=n=>Math.ceil(n*.8);
const LAST={};   /* extra lines modules add to the debrief: LAST[kind](res) returns HTML for the top card */
function finishRound(){const r=R,{n,pct}=roundScore(r),full=r.nav||r.endless||r.qs.every(q=>scoredItem(r,q));
  r.gain=r.xp+(r.rapid?Math.round((r.points||0)/200):0);let pass=null;
  if(r.kind==="mock"||(r.kind==="boss"&&full)){pass=r.kind==="boss"?r.score>=bossTarget(n):scaled(pct)>=EXAM.pass;
    const doms={};Object.keys(DOMS).forEach(d=>{const q=r.qs.filter(x=>x.d==d);if(q.length)doms[d]=Math.round(100*q.reduce((t,x)=>t+credit(x),0)/q.length)});
    S.exams.push({k:r.kind,p:pct,t:Date.now(),d:doms,s:Math.round((Date.now()-r.t0)/1000)});S.exams=S.exams.slice(-60);logDay("e");if(pass)award(r.kind)}
  if(!r.nav&&n>=10&&r.score===n)award("perfect");
  addXp(r.gain);r.res={n,pct,pass,full};
  emit("round:end",{r,n,pct,pass,full});
  const rp=readiness().pct;if(rp!=null)S.rh[dayKey()]=rp;
  save();showResults()}
const missedOf=r=>r.qs.filter(q=>scoredItem(r,q)&&!q.ok);
function verdictLine(r){const {n,pct}=r.res,m=missedOf(r).length;if(!n)return "Nothing answered this time.";
  if(pct===100)return n>=10?"Every one right. That's exam-ready work.":"Every one right.";
  if(pct>=80)return `At or above the 80% you want before the exam. ${m===1?"One":m} to look at again.`;
  if(pct>=60)return `Close. ${m===1?"One question needs":m+" questions need"} another look.`;
  return `This topic isn't settled yet. Read why each answer was wrong, then try the same questions again.`}
/* one clear thing to do next */
function nextAfter(r){const m=missedOf(r).filter(q=>!q.pbq).length,due=missDueN();
  if(m&&r.kind!=="retry")return [m===1?"Retry the one you missed":`Retry the ${m} you missed`,"startRound('retry')"];
  if(r.kind==="retry"&&m)return ["Try those again","startRound('retry')"];
  if(due>=5&&r.kind!=="review")return [`Review ${due} due`,"startRound('review')"];
  if(r.kind==="obj"){const i=OBJS.findIndex(x=>x[0]===r.obj),nx=OBJS[i+1];if(nx)return [`Go on to ${nx[0]}`,`studyObj('${nx[0]}')`]}
  return null}
function showResults(){const r=R,{n,pct}=r.res,miss=missedOf(r),shaky=r.qs.filter(q=>q.answered&&q.ok&&q.conf&&q.conf!=="sure"),nx=r.next1||nextAfter(r);
  const objs=[...new Set(r.qs.filter(q=>scoredItem(r,q)).map(q=>q.obj))].sort((a,b)=>OBJS.findIndex(x=>x[0]===a)-OBJS.findIndex(x=>x[0]===b));
  const labs=[...new Set(miss.filter(q=>!q.lab).flatMap(q=>labsFor(q.obj)))].slice(0,4);
  const top=LAST[r.kind]?LAST[r.kind](r):r.rapid?LAST.rapid(r):`<div class="res-n"><b class="big num">${r.score}/${n}</b><span>${pct}% correct</span></div>`;
  focusView(`<div class="ph"><h1>${esc(r.name)}</h1><div class="ph-r"><button class="ib" onclick="leaveResults()" aria-label="Close results">${ic("x")}</button></div></div>
   ${r.timedOut?'<p class="lead">Time ran out, so the round was handed in as it was.</p>':""}
   <section class="res">${top}${n&&n<=60?leds(r.qs.filter(q=>scoredItem(r,q)).map(q=>qLight(q)||"r"),`${r.score} of ${n} right`):""}
    ${r.quiet?"":`<p>${verdictLine(r)}</p>`}${(r.lines||[]).map(x=>`<p>${x}</p>`).join("")}<p class="res-x">+${r.gain} XP${r.best>=3?`, longest run ${r.best}`:""}</p></section>
   ${r.report?r.report():""}
   ${n?`<div class="h2r"><h2>${miss.length?"What you missed":"Your answers"}</h2><div id="rvseg">${reviewSeg(r)}</div></div><div class="rvs" id="missedList">${reviewList(r)}</div>`:""}
   ${shaky.length?`<h2>Right, but not sure</h2><p class="lead">These come back in Review.</p><div class="rvs">${shaky.map(q=>reviewRow(q)).join("")}</div>`:""}
   ${labs.length?`<h2>Practice it hands-on</h2><div class="rows">${labs.map(L=>rowBtn({icon:"labs",t:esc(plain(L.title)),d:`Objective ${L.obj}`,go:`startLab('${L.id}')`})).join("")}</div>`:""}
   ${objs.length>1||r.kind==="obj"?`<h2>By objective</h2><div class="rows">${objs.map(o=>{const Q=r.qs.filter(q=>q.obj===o&&scoredItem(r,q)),c=Q.reduce((t,q)=>t+credit(q),0);return rowBtn({lead:`<i class="led ${ledOf(c/Q.length)}"></i>`,t:`${o} ${esc(OBJ_T[o])}`,d:`${Math.round(c*10)/10} of ${Q.length} this round, ${acc(o)} overall`,go:`objSheet('${o}')`,cls:"slim"})}).join("")}</div>`:""}
   <div class="actbar"><button class="btn ghost" onclick="${r.kind==="followUp"?"caseList()":again(r)}">${r.kind==="followUp"?"All cases":"Play again"}</button>${nx?`<button class="btn" onclick="${nx[1]}">${nx[0]}</button>`:`<button class="btn" onclick="leaveResults()">Done</button>`}</div>`,{scene:"home"});
  keyHandler=null;emit("results",r)}
function leaveResults(){const f=R&&R.from;R=null;if(f&&f[0]!=="round")openScreen(f);else home()}
/* the list under the results: what you missed first, or everything */
const RV_F={miss:["Missed",q=>!q.ok],all:["All",()=>true],flag:["Flagged",q=>q.flag],chg:["Changed",q=>typeof mockChanged==="function"&&mockChanged(q)]};
const rvSet=(r,k)=>r.qs.filter(q=>scoredItem(r,q)&&RV_F[k][1](q));
const rvNow=r=>r.rvf||(missedOf(r).length?"miss":"all");
const reviewSeg=r=>seg("Show",Object.keys(RV_F).filter(k=>k==="all"||rvSet(r,k).length).map(k=>[k,`${RV_F[k][0]} ${rvSet(r,k).length}`]),rvNow(r),k=>`reviewShow('${k}')`);
function reviewList(r){const k=rvNow(r),L=rvSet(r,k),limit=r.show||20;return L.slice(0,limit).map((q,i)=>reviewRow(q,i===0&&k==="miss"&&L.length<=6)).join("")+(L.length>limit?`<button class="btn ghost" onclick="moreMisses(${limit+40})">Show ${L.length-limit} more</button>`:"")}
function reviewShow(k){if(!R||!R.finished)return;R.rvf=k;put("rvseg",reviewSeg(R));put("missedList",reviewList(R))}
function moreMisses(limit){if(!R||!R.finished)return;R.show=limit;put("missedList",reviewList(R))}
/* one question with its options and reasons, folded up */
function reviewRow(q,open){if(q.pbq)return pbqReview(q,open);const none=!(q.pick&&q.pick.length);
  return `<details class="rv" ${open?"open":""}><summary><i class="led ${q.answered?qLight(q):q.pick||R&&R.finished?"r":""}"></i><span class="rv-q">${esc(plain(q.prompt))}</span><span class="rv-o">${q.obj}</span></summary>
   <div class="rv-b">${promptHtml(q,"sm")}${exhibitHtml(q)}${none&&R&&R.finished?`<p class="cfnote">${R.nav?"You didn't answer this one.":"Time ran out on this one."}</p>`:""}<div class="opts">${q.opts.map((_,i)=>optHtml(q,i)).join("")}</div>
    <div class="qlinks">${canBm(q)?`<button class="lk" onclick="toggleBookmark('${q.key}')">${ic("star")}${isBm(q.key)?"Saved":"Save this question"}</button>`:""}<button class="lk" onclick="lessonPeek('${q.obj}')">${ic("learn")}Notes for ${q.obj}</button>${EDITION.ask("q",q)}</div></div></details>`}
