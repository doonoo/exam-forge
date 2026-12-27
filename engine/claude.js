/* =====================================================================
   CLAUDE — what only the edition on claude.ai has (scripts/build-exam.py
   --claude): your progress is saved to your Claude account, Claude reads the
   answers you type in the Tutor, and you can ask about a question or a
   lesson. Without any of these the game works like it does on the website.
   Loaded before progress.js, which reads the save.
   ===================================================================== */
const SITE="https://doonoo.github.io/exam-forge/";
DEFAULTS.ai=true;                    /* Claude reads typed answers in the Tutor */
DEFAULTS.met=0;                      /* when you saw what moved in this version */

/* ---------- the save on this device ----------
   It stays readable for version 42 and older (oldsave.js). CLASSIC holds the old game's fields as they were last read,
   for the few that this engine has no place for. */
let CLASSIC=null,WELCOME=false;
const keepClassic=raw=>{if(OLD.is(raw)){const {forge,...rest}=raw;CLASSIC=rest;if(!forge&&raw.xp>0)WELCOME=true}else CLASSIC=null};
const samePast=s=>CLASSIC&&(CLASSIC.epoch||0)===(s.epoch||0)?CLASSIC:null;
on("loaded",keepClassic);
const PREV_KEY=KEY+":before-restore";
const stash=s=>{try{localStorage.setItem(PREV_KEY,JSON.stringify(s))}catch(e){}};
try{
  /* the old game kept the save it replaced under another name, and a paused mock exam in another shape */
  const prev=localStorage.getItem(KEY+":prev");if(prev&&!localStorage.getItem(PREV_KEY))localStorage.setItem(PREV_KEY,prev);
  const m=JSON.parse(localStorage.getItem(MOCK_SAVE)||"null");
  if(m&&!m.savedAt){const x=OLD.mock(m);if(x)localStorage.setItem(MOCK_SAVE,JSON.stringify(x));else localStorage.removeItem(MOCK_SAVE)}
}catch(e){}

/* ---------- the save in your account: one private document per person ---------- */
const CLOUD={ref:null,state:"local",busy:false,again:false,timer:null,hid:0,done:false};
const CLOUD_SAY={
  local:["","Saved on this device only","Clearing browser data erases it, so keep a copy."],
  loading:["","Looking for your save","Checking your Claude account for newer progress."],
  saving:["a","Saving to your account","This takes a few seconds."],
  cloud:["g","Saved to your Claude account","Open the game on any device where you're signed in and it's there."],
  error:["r","The last save to your account failed","Your progress is still on this device. Tap to try again."]};
function cloudState(s){CLOUD.state=s;const [led,t]=CLOUD_SAY[s],b=document.getElementById("setbtn"),y=document.getElementById("sync");
  if(b){b.title="Settings. "+t;const l=document.getElementById("cloudled");if(l)l.className="led "+led}
  if(y&&!saveWarning){y.hidden=s!=="error";y.textContent=s==="error"?"Not synced":"";y.title=t}
  put("cloudrow",cloudRow())}
const cloudRow=()=>{const [led,t,d]=CLOUD_SAY[CLOUD.state];return rowBtn({lead:`<i class="led ${led}"></i>`,t,d:CLOUD.state==="cloud"?d+" Tap to save again now.":d,go:"cloudPush()",off:!CLOUD.ref})};
/* Which save is further along? A reset or a restore wins, then XP, which only goes up, then the later one. */
const ahead=(a,b)=>{for(const k of ["epoch","xp","t"]){const d=((a||{})[k]||0)-((b||{})[k]||0);if(d)return d>0}return false};
/* A document holds 256 KB. Should a save ever come near that, only what this version needs goes up. */
function cloudBody(){const f=EDITION.pack(S);let s=JSON.stringify(f);if(s.length>2e5)s=JSON.stringify({epoch:f.epoch,xp:f.xp,t:f.t,dom:f.dom,forge:f.forge});return {s,t:S.t||Date.now(),v:1}}
function cloudQueue(){if(!CLOUD.ref)return;clearTimeout(CLOUD.timer);cloudState("saving");CLOUD.timer=setTimeout(cloudPush,2000)}
/* one write at a time; what changed meanwhile goes up right after */
async function cloudPush(retry){
  if(!CLOUD.ref)return;if(CLOUD.busy){CLOUD.again=true;return}
  CLOUD.busy=true;clearTimeout(CLOUD.timer);cloudState("saving");
  try{await CLOUD.ref.set(cloudBody());cloudState("cloud")}
  catch(e){const c=e&&e.code;
    if((c==="unavailable"||!c)&&retry!==true){CLOUD.busy=false;setTimeout(()=>cloudPush(true),1200+Math.random()*1500);return}
    if(["invalid_argument","revoked","not_granted","capability_disabled"].includes(c))CLOUD.ref=null;
    cloudState("error")}
  CLOUD.busy=false;if(CLOUD.again){CLOUD.again=false;cloudPush()}}
/* compare the account's save with this one and keep the one that is further along. A save that can't be read throws here,
   before anything could overwrite it. */
async function cloudCheck(ref){
  const snap=await ref.get(),d=snap.exists?snap.data():null,raw=d&&d.s?JSON.parse(d.s):null;
  if(raw&&!raw.t)raw.t=d.t||0;
  const there=raw?EDITION.read(raw):null;CLOUD.ref=ref;
  if(there&&ahead(there,S)){
    if(S.xp>0&&S.xp!==there.xp)stash(EDITION.pack(S));
    WELCOME=false;keepClassic(raw);S=there;
    try{localStorage.setItem(KEY,JSON.stringify(EDITION.pack(S)))}catch(e){}
    hud();if(SCREEN[0]==="home"&&!(R&&!R.finished)&&!modalOpen())home();
    cloudState("cloud");toast("Your progress is here, from your account")}
  else if(ahead(S,there)){
    if(there&&there.xp>0&&(there.epoch||0)===(S.epoch||0)&&there.t>S.t)stash(raw);
    await cloudPush()}
  else cloudState("cloud")}
async function cloudStart(){
  if(window.claude&&typeof window.claude.use==="function"){
    AI.up=aiStart();cloudState("loading");
    const slow=setTimeout(()=>{if(CLOUD.state==="loading")cloudState("local")},10000);
    try{const [db,user]=await Promise.all([window.claude.use("db"),window.claude.use("user")]),id=db&&user?await user.id():null;
      if(id)await cloudCheck(db.doc("data/users/"+id+"/progress"));else cloudState("local")}
    catch(e){cloudState(CLOUD.ref?"error":"local")}
    clearTimeout(slow)}
  CLOUD.done=true;welcomeSoon()}
on("saved",({quiet,ok})=>{if(!quiet&&ok)cloudQueue()});
/* leaving the page: save now instead of in two seconds. Back after five minutes: another device may be further along. */
try{document.addEventListener("visibilitychange",()=>{if(!CLOUD.ref)return;
  if(document.hidden){CLOUD.hid=Date.now();if(CLOUD.state==="saving")cloudPush()}
  else if(CLOUD.hid&&Date.now()-CLOUD.hid>3e5&&!CLOUD.busy){CLOUD.hid=0;cloudCheck(CLOUD.ref).catch(()=>{})}})}catch(e){}

/* ---------- once, for people who know the old screens ---------- */
function welcomeSoon(){if(WELCOME&&CLOUD.done&&SCREEN[0]==="home"&&!modalOpen()&&!(R&&!R.finished))welcome()}
on("screen",()=>{if(WELCOME)setTimeout(welcomeSoon,0)});
function welcome(){WELCOME=false;if(S.met)return;S.met=Date.now();save(true);const n=S.miss.length,st=S.daily.streak;
  sheet("Your progress came along",`<p>Level ${level().l}, ${S.xp.toLocaleString()} XP${st>1?` and a ${st}-day streak`:""}. Your ${plural(answered(),"answer")}${n?`, the ${plural(n,"question")} in Review`:""}, your labs and your trophies are all here.</p>
   <h3>Where things are now</h3><ul><li><b>Learn</b> has the Study Guide, the Tutor, flashcards and the reference sheets.</li><li><b>Practice</b> has questions by topic, Review, seven quick games, boss fights and the mock exam.</li><li><b>Labs</b> has the console labs, tickets, tasks, cases and subnetting.</li><li><b>Progress</b> has your scores and trophies. Themes, sound and backups are behind the gear.</li></ul>
   <p>Not sure where to start? The Coach on the home page plans today's session for you.</p>`,`<button class="btn" onclick="closeModal()">Got it</button>`)}

/* ---------- a new version of the page ----------
   claude.ai reloads an open page when a new version is published. snapshot() hands over what you were doing and the new page
   goes on there: the Tutor lesson with what you typed, the question round, or the screen. Your answers are saved anyway, and a
   mock exam and an open ticket keep themselves. Rounds against a clock or a boss are not carried over. */
const HOT=window.claude&&window.claude.hot,HOT_KINDS=["practice","quick","obj","smart","retry","review","coach","daily","custom"];
function hotState(){if(TU&&TU.steps[TU.i])return {tu:TU};
  if(R&&!R.finished&&HOT_KINDS.includes(R.kind)&&!R.nav&&!R.qlimit&&R.deadline==null)return {r:Object.assign({},R,{used:[...R.used]})};
  return {at:SCREEN[0]==="round"?R&&R.from||["home"]:SCREEN}}
function hotBack(d){if(!d||SCREEN[0]!=="home"||R||TU||modalOpen())return;
  try{
    if(d.tu&&OBJ_T[d.tu.o]&&d.tu.steps[d.tu.i]){TU=d.tu;const y=TU.steps[TU.i].ty;if(y&&y.busy){if(y.busy==="answer")tyBack(y);y.busy=""}tutorShow()}
    else if(d.r&&d.r.qs[d.r.i]){R=Object.assign({},d.r,{used:new Set(d.r.used)},d.r.kind==="daily"?{report:dailyReport}:null);showQ()}
    else if(d.at&&d.at[0]!=="home")openScreen(d.at)}
  catch(e){R=null;TU=null;home()}}
function hotStart(){if(!HOT)return;
  /* first find out whether Claude can be asked: screens draw their buttons by that */
  const go=d=>Promise.race([AI.up,new Promise(r=>setTimeout(r,1500))]).then(()=>hotBack(d));
  try{if(HOT.snapshot)HOT.snapshot(()=>{try{return copyOf(hotState())}catch(e){return {}}});if(HOT.ready)HOT.ready(go);else go(HOT.data)}catch(e){}}

Object.assign(EDITION,{
  print:false,look:false,
  home:`href="${SITE}" target="_blank" rel="noopener" title="All exams, on the website"`,
  light:'<i class="led" id="cloudled"></i>',
  pack:s=>OLD.write(s,samePast(s)),
  read:raw=>OLD.is(raw)?OLD.read(raw):checkedProgress(raw),
  saveLead:()=>"Your progress is saved to your Claude account when you're signed in. A copy of your own never hurts.",
  saveRows:()=>`<div class="rows" id="cloudrow">${cloudRow()}</div>`,
  saveLine:()=>CLOUD_SAY[CLOUD.state][1]});

/* ---------- asking Claude ----------
   One request at a time for each use (slot). It resolves to {v: the answer}, {err: what to tell the reader} or {stop:1}
   when it was stopped or replaced. The first request makes claude.ai ask for permission. */
const AI={s:null,ctl:{},up:null};      /* up: settles when it is known whether Claude can be asked */
const AI_GONE=["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"];
const AI_SAY={rate_limited:"Claude is busy right now. Try again in a minute.",session_expired:"Your sign-in has expired. Reload the page, then try again.",refused:"Claude can't answer that one. Try it in other words."};
const aiOn=()=>!!AI.s;
async function aiStart(){try{AI.s=await window.claude.use("sample")}catch(e){AI.s=null}
  if(AI.s&&SCREEN[0]==="tutorHome"&&!TU&&!modalOpen())tutorHome()}
function aiStop(slot){const c=AI.ctl[slot];AI.ctl[slot]=null;if(c&&c.abort)try{c.abort()}catch(e){}}
async function aiAsk(slot,input,o){
  if(!AI.s)return {err:"Claude isn't available here.",gone:true};
  aiStop(slot);const ctl=AI.ctl[slot]=typeof AbortController==="undefined"?{}:new AbortController(),mine=()=>AI.ctl[slot]===ctl;
  const opts={modelTier:"default",cache:false};if(ctl.signal)opts.signal=ctl.signal;
  if(o&&o.on)opts.onText=x=>{if(mine())o.on(String(x.text||""))};
  try{const v=o&&o.json?await AI.s.json(input,opts):String((await AI.s(input,opts)).text||"");return mine()?{v}:{stop:1}}
  catch(e){const c=e&&e.code;if(c==="cancelled"||!mine())return {stop:1};
    if(AI_GONE.includes(c)){AI.s=null;return {err:"Claude isn't allowed on this page, so check yourself from here on.",gone:true}}
    return {err:AI_SAY[c]||"That didn't reach Claude. Try again."}}
  finally{if(mine())AI.ctl[slot]=null}}
/* Claude's words are text, never markup: escape first, then allow bold, code and lists */
function aiHtml(t){const out=[];let list="";const end=()=>{if(list)out.push(`</${list}>`);list=""};
  for(const line of esc(String(t||"")).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`([^`\n]+)`/g,"<code>$1</code>").split("\n")){const m=/^\s*(?:[-•*]|(\d+)[.)])\s+(.*)/.exec(line);
    if(m){const k=m[1]?"ol":"ul";if(list!==k){end();list=k;out.push(+m[1]>1?`<ol start="${m[1]}">`:`<${k}>`)}out.push(`<li>${m[2]}</li>`)}else{end();if(line.trim())out.push(`<p>${line.replace(/^#+\s*/,"")}</p>`)}}
  end();return out.join("")}
/* a lesson or a question as plain text, with line breaks where the page has them */
const asText=h=>plain(String(h||"").replace(/<\/(p|li|tr|h\d|div|dt|dd|summary)>|<br\s*\/?>/gi,"\n").replace(/<\/t[dh]>/gi,"  ")).split("\n").map(l=>l.replace(/\s+/g," ").trim()).filter(Boolean).join("\n");
const AI_ROLE=`You are the tutor inside a study game for the CompTIA ${EXAM.title} exam (${EXAM.code}). Be friendly and direct, and say "you" to the learner. Use everyday words and short sentences, and explain a technical term when you first use it. Examples from hands-on IT work help: cabling, servers, help desk tickets. Stay accurate and consistent with the notes you are given. If you aren't sure of a port, a standard or a number, leave it out. Write plain text: **bold** for key terms, "- " for list lines, backticks for commands and addresses. No headings, no tables, no HTML.`;
const aboutObj=o=>`Objective ${o}: ${plain(OBJ_T[o])}`;
const lessonText=o=>{const L=lessonOf(o);return [asText(L.sum),(L.k||[]).map(k=>"- "+asText(k)).join("\n"),(L.s||[]).map(([h,b])=>plain(noPic(h)).toUpperCase()+"\n"+asText(b)).join("\n\n"),"COMMON TRAPS\n"+(L.tr||[]).map(t=>"- "+asText(t)).join("\n")].join("\n\n").slice(0,9000)};

/* ---------- the Tutor: you explain, Claude checks ----------
   After each idea comes a question that Claude wrote while you were reading. Terms and situations from the lesson can be
   typed too. s.log is what you see, s.turns the same exchange as Claude sees it. */
const typedOn=()=>aiOn()&&S.ai!==false;
EDITION.tutorTop=()=>aiOn()?`<div class="sws">${swToggle(S.ai!==false,"S.ai=S.ai===false;save();tutorHome()","Claude reads my answers","You explain each idea in your own words. Claude says what's right, what's missing, and explains it another way when you're stuck. The first time, it asks for your permission.")}</div>`:"";
on("lesson:start",T=>{if(!typedOn())return;const out=[],seen={recall:0,sc:0},most={recall:2,sc:1};
  for(const s of T.steps){if(most[s.t]&&++seen[s.t]>most[s.t])continue;out.push(s);
    if(s.t==="card"&&s.k!=null&&!/exam tips|reference table/i.test(plain(s.c.h)))out.push({t:"ask",k:s.k,h:plain(s.c.h),b:s.c.b})}
  T.steps=out;T.ideas=T.ideas||{m:0,n:0};aiWrite(T)});
/* questions for the ideas that are still to come */
async function aiWrite(T){const from=afterCards(T,T.skip||0),A=T.steps.filter((s,i)=>s.t==="ask"&&i>=from);if(!A.length)return;
  const r=await aiAsk("write",`${AI_ROLE}

${aboutObj(T.o)}

${A.map((s,i)=>`NOTE ${i+1}: ${s.h}\n${asText(s.b).slice(0,2600)}`).join("\n\n")}

TASK: Write one question for each note, to be answered in one to three typed sentences. Ask for understanding, not for wording: why something is so, what happens if, what to do in a short realistic situation, how two things differ, or what is wrong with a statement. Use a different kind each time. The note alone must be enough to answer it. Don't give the answer away, and keep each question under 45 words.
Reply with only a JSON array of ${A.length} objects in the order of the notes: {"q": the question, "a": a model answer in one or two sentences}`,{json:true});
  const L=r.v&&(Array.isArray(r.v)?r.v:r.v.questions);
  if(!Array.isArray(L)||L.length!==A.length)return;
  A.forEach((s,i)=>{const x=L[i]||{};if(!s.ty&&typeof x.q==="string"&&x.q.length>8&&x.q.length<600&&typeof x.a==="string")Object.assign(s,{q:x.q,a:x.a})})}

const HOW=`HOW TO REPLY. Start with one word on a line of its own:
RIGHT if the core idea is correct. The wording can differ from the model answer, spelling doesn't matter, and short is fine.
PARTLY if it goes the right way but an important piece is missing or mixed up.
WRONG if the idea is mistaken or the answer says nothing.
ANSWER if they ask you something or say they don't know.
HINT if they ask for a hint.
Then, on the next lines:
RIGHT: one or two sentences on what they got right, plus one useful detail they didn't mention.
PARTLY: say what is right, then explain only the missing piece.
WRONG: name the misunderstanding kindly, then explain the idea in a new way, with an example.
ANSWER: answer them clearly.
HINT: one or two sentences that nudge them. Never give the answer.
After PARTLY, WRONG and ANSWER, end with one new question on a line that starts with "Q: ", aimed at what they missed. Don't give its answer away.
Stay under 120 words.`;
/* what a typed step asks, and what Claude needs to judge the answer */
function tyOpen(s,T){if(s.ty)return s;const L=lessonOf(T.o),ask=s.t==="ask";
  const q=ask?s.q||`Explain “${s.h}” in your own words. What are the main points?`:s.t==="recall"?`What is ${plain(s.h)}? Say what it does or why it matters.`:plain(s.h);
  s.ty={q,head:ask?esc(q):s.h,log:[],turns:[],tries:0,busy:"",done:false,ok:false,draft:"",
    setup:`${AI_ROLE}

${aboutObj(T.o)}. The learner has just read the notes below and now answers a question about them in their own words.

NOTES
${ask?asText(s.b).slice(0,4000):`${plain(s.h)}\n${asText(s.b)}\n\nKEY POINTS OF THE LESSON\n${(L.k||[]).map(k=>"- "+asText(k)).join("\n")}`}

QUESTION: ${q}
MODEL ANSWER: ${ask?s.a||"the main points of the notes":asText(s.b)}

${HOW}`};
  s.stay=false;return s}
const VERDICT={RIGHT:["ok","Right"],PARTLY:["partly","Partly right"],WRONG:["no","Not yet"],ANSWER:["",""],HINT:["","Hint"]};
/* split Claude's reply: the word on the first line, the text, and the next question */
function tyRead(t,whole){const m=/^\W*(RIGHT|PARTLY|WRONG|ANSWER|HINT)\b[*:.\s]*?(?:\n|$)/.exec(String(t).trimStart()),first=String(t).trimStart();
  if(!m&&!whole&&!/\n/.test(first))return {v:"",body:"",q:""};
  const v=m?m[1]:"ANSWER",rest=m?first.slice(m[0].length):first,k=rest.search(/^\W{0,3}Q:/m);
  return {v,body:(k<0?rest:rest.slice(0,k)).trim(),q:k<0?"":rest.slice(k).replace(/^\W{0,3}Q:\W{0,3}?\s*/,"").trim()}}
const tyMsg=x=>x.me!=null?`<div class="tm me">${esc(x.me)}</div>`:x.err?`<div class="tm er" role="status"><p>${esc(x.err)}</p>${aiOn()?`<button class="lk" onclick="tyRetry()">Try again</button>`:""}</div>`:
  `<div class="tm cl ${VERDICT[x.v][0]}">${VERDICT[x.v][1]?`<b class="tv">${VERDICT[x.v][1]}</b>`:""}${aiHtml(x.body)}</div>${x.q?`<div class="tm cl nq">${aiHtml(x.q)}</div>`:""}`;
EDITION.step=(s,T,go)=>{const ask=s.t==="ask";if(!ask&&!(s.t==="recall"||s.t==="sc"))return false;
  if(!typedOn()&&!s.ty&&!ask)return false;            /* the ordinary step: say it, then look */
  const y=tyOpen(s,T).ty,typed=typedOn()&&!y.shown,wait=y.busy;
  const foot=y.done?`<span class="hint">${y.ok?y.xp?`+${y.xp} XP`:"":"It's on your list to go over"}</span><button class="btn" onclick="tyNext(${y.ok})">Continue</button>`
   :y.shown?`<span class="hint">How did you do?</span><button class="btn ghost" onclick="tyNext(false)">Not yet</button><button class="btn" onclick="tyNext(true)">I had it</button>`
   :wait?`<span class="hint" role="status">Claude is ${wait==="hint"?"thinking of a hint":wait==="again"?"finding another way to put it":"reading your answer"}</span><button class="btn ghost" onclick="tyStop()">Stop</button>`
   :typed?`<span class="hint"></span><button class="btn ghost" onclick="tyLook()">Show me</button><button class="btn" onclick="tySend()">Check my answer</button>`
   :`<span class="hint">Out loud works best</span><button class="btn" onclick="tyLook()">Show me</button>`;
  go(`<div class="tcard ty"><p class="tk">${s.t==="sc"?"What would you do?":s.t==="recall"?"Explain this term":"In your own words"}</p><h1 class="${s.t==="recall"?"":"sc"}">${y.head}</h1>
    <div class="talk" id="talk" aria-live="polite">${y.log.map(tyMsg).join("")}${wait?`<div class="tm cl wait" id="tylive"><p>Thinking…</p></div>`:""}</div>
    ${y.shown||y.done&&!y.ok?`<div class="lesson">${ask?y.shown&&s.a?`<p>${esc(s.a)}</p>`:s.b:`<p>${s.b}</p>`}</div>`:""}
    ${typed&&!y.done&&!wait?`<textarea class="ans" id="tyin" rows="3" aria-label="Your answer" placeholder="Type your answer, or ask Claude something" oninput="tyDraft(this.value)">${esc(y.draft)}</textarea><div class="qlinks"><button class="lk" onclick="tyHelp('hint')">${ic("bulb")}Give me a hint</button><button class="lk" onclick="tyHelp('again')">${ic("swap")}Explain it another way</button></div>`:""}</div>`,foot,
   e=>{if(e.target&&e.target.id==="tyin"){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){if(e.preventDefault)e.preventDefault();tySend()}return}
     if(typing(e)||y.busy)return;if(y.done){if(e.key==="Enter")tyNext(y.ok)}else if(y.shown){if(e.key==="Enter"||e.key==="2")tyNext(true);else if(e.key==="1")tyNext(false)}else if(!typed&&(e.key==="Enter"||e.key===" ")){if(e.preventDefault)e.preventDefault();tyLook()}});
  return true};
const tyStep=()=>{const s=TU&&TU.steps[TU.i];return s&&s.ty?s:null};
function tyDraft(v){const s=tyStep();if(s)s.ty.draft=v}
function tyDraw(s,focus){if(tyStep()!==s)return;s.stay=true;tutorShow();const w=document.getElementById(focus||"talk"),l=w&&(w.id==="talk"?w.lastElementChild:w);
  if(l&&l.scrollIntoView)try{l.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"})}catch(e){}}
async function tyAsk(s,text,kind){const y=s.ty,T=TU;
  const turns=y.turns.concat({role:"user",content:y.turns.length?text:y.setup+"\n\n"+text});y.last=[text,kind];y.busy=kind;tyDraw(s);
  const r=await aiAsk("talk",turns,{on:t=>{const x=tyRead(t);if(x.body)put("tylive",(VERDICT[x.v][1]?`<b class="tv">${VERDICT[x.v][1]}</b>`:"")+aiHtml(x.body))}});
  y.busy="";if(TU!==T)return;                          /* the lesson was closed meanwhile */
  if(r.stop){if(kind==="answer")tyBack(y);return tyDraw(s,"tyin")}
  if(r.err){if(kind==="answer")y.tries--;y.log.push({err:r.err});return tyDraw(s)}      /* not a try: Claude never saw it */
  y.turns=turns.concat({role:"assistant",content:r.v});const x=tyRead(r.v,true);y.log.push(x);
  if(kind==="answer"){
    if(x.v==="RIGHT"){Object.assign(y,{done:true,ok:true,xp:y.tries<2?15:8});x.q="";addXp(y.xp);markActive();save();hud();sfx("ok")}
    else if(x.v==="PARTLY"||x.v==="WRONG"){sfx("bad");if(y.tries>=3){y.done=true;x.q=""}}
    else y.tries=Math.max(0,y.tries-1)}
  tyDraw(s)}
/* before a new answer: errors go, and so does an answer that never got through */
function tyClean(y){y.log=y.log.filter(x=>!x.err);if(y.log.length&&y.log[y.log.length-1].me!=null)y.log.pop()}
/* an answer that wasn't read goes back into the box */
function tyBack(y){const k=y.log.map(x=>x.me!=null).lastIndexOf(true);if(k<0)return;y.draft=y.log[k].me;y.log.length=k;y.tries=Math.max(0,y.tries-1)}
function tySend(){const s=tyStep();if(!s||s.ty.busy||s.ty.done||s.ty.shown)return;const el=document.getElementById("tyin"),a=String(el&&el.value||"").trim().slice(0,1500);
  if(!a){if(el&&el.focus)el.focus();return}
  if(!aiOn())return tyLook();
  tyClean(s.ty);s.ty.log.push({me:a});s.ty.draft="";s.ty.tries++;tyAsk(s,`MY ANSWER${s.ty.tries>1?` (try ${s.ty.tries} of 3)`:""}: ${a}`,"answer")}
function tyHelp(kind){const s=tyStep();if(!s||s.ty.busy||s.ty.done)return;s.ty.log=s.ty.log.filter(x=>!x.err);
  tyAsk(s,kind==="hint"?"Give me a hint for the question. Start with HINT.":"I don't get it yet. Explain the idea in a different way, with a new example or comparison, then ask me about it again. Start with ANSWER.",kind)}
function tyRetry(){const s=tyStep();if(!s||s.ty.busy||!s.ty.last)return;s.ty.log=s.ty.log.filter(x=>!x.err);if(s.ty.last[1]==="answer")s.ty.tries++;tyAsk(s,...s.ty.last)}
function tyStop(){aiStop("talk")}
function tyLook(){const s=tyStep();if(!s)return;aiStop("talk");Object.assign(s.ty,{shown:true,busy:""});sfx("flip");tyDraw(s)}
/* on to the next step. An idea you couldn't explain goes on the list, a term becomes a flashcard */
function tyNext(ok){const T=TU,s=tyStep();if(!s)return;aiStop("talk");
  if(s.t!=="ask")return tuRecall(ok);
  if(T.ideas){T.ideas.n++;if(ok)T.ideas.m++}if(!ok)T.left.push(s.h);tuNext()}

/* ---------- ask about what is on the screen ---------- */
let CHAT=null;const ASKED=new WeakMap(),ASKS=[];
const askId=x=>{if(!ASKED.has(x)){ASKED.set(x,ASKS.length);ASKS.push(x)}return ASKED.get(x)};
ICONS.ask='<path d="M4 5h16v11.5h-8.5L7 20.5v-4H4z"/><path d="M9.9 9.2a2.2 2.2 0 1 1 3 2c-.6.3-.9.7-.9 1.3M12 14.3h.01"/>';
EDITION.ask=(kind,x)=>{if(!aiOn())return "";
  if(kind==="q")return `<button class="lk" onclick="askClaude('q',${askId(x)})">${ic("ask")}Ask Claude</button>`;
  if(kind==="t"){const s=TU&&TU.steps[TU.i];if(!s||s.t!=="card"&&s.t!=="q")return ""}
  return `<button class="ib" onclick="askClaude('${kind}'${x?`,'${x}'`:""})" aria-label="Ask Claude about this" title="Ask Claude about this">${ic("ask")}</button>`};
function askTopic(kind,x){
  if(kind==="t"){const s=TU&&TU.steps[TU.i];if(!s)return null;if(s.t==="q")return askTopic("q",askId(s.q));
    return {key:"t"+TU.o+TU.i,what:plain(s.c.h),text:`${aboutObj(TU.o)}\n\nLESSON CARD: ${plain(s.c.h)}\n${asText(s.c.b)}`,tips:["Explain it another way","Give me a real example","Why does this matter on the job?"]}}
  if(kind==="o")return {key:"o"+x,what:`${x} ${plain(OBJ_T[x])}`,text:`${aboutObj(x)}\n\n${lessonText(x)}`,tips:["What matters most here?","Explain the hardest part simply","Ask me a question about it"]};
  const q=ASKS[x];if(!q)return null;const pick=q.pick||[],mine=pick.filter(i=>!q.cs.includes(i)).map(i=>q.opts[i]);
  return {key:"q"+x,what:"this question",text:`${aboutObj(q.obj)}

QUESTION: ${asText(q.prompt)}${q.exhibit?`\nEXHIBIT:\n${asText(q.exhibit)}`:""}
OPTIONS:\n${q.opts.map((o,i)=>`${LET[i]}. ${asText(o)}`).join("\n")}
RIGHT ANSWER: ${q.cs.map(i=>`${LET[i]}. ${asText(q.opts[i])}`).join(" and ")}
EXPLANATION: ${asText(q.ex)}
${q.w.map((w,i)=>(q.why||[])[i]?`Why not "${asText(w)}": ${asText(q.why[i])}`:"").filter(Boolean).join("\n")}
THE LEARNER PICKED: ${pick.length?pick.map(i=>LET[i]).join(" and "):"nothing"}${q.ok?", which is right":""}`,
   tips:[mine.length?"Why is my answer wrong?":"Why not the other answers?","Explain it more simply","Help me remember this","Ask me a similar question"]}}
function askClaude(kind,x){const c=askTopic(kind,x);if(!c||!aiOn())return;if(!CHAT||CHAT.key!==c.key){aiStop("chat");CHAT=Object.assign(c,{log:[],turns:[],busy:false,draft:""})}
  sheet("Ask Claude",`<div class="talk" id="chlog" aria-live="polite"></div>`,`<div class="chin" id="chfoot"></div>`,"chat wide");askDraw()}
function askDraw(){const C=CHAT;if(!C||!document.getElementById("chlog"))return;
  put("chlog",(C.log.length?"":`<p class="lead">About ${esc(C.what)}. Pick one of these or type your own question.</p>`)+C.log.map(x=>x.me!=null?`<div class="tm me">${esc(x.me)}</div>`:x.err?`<div class="tm er" role="status"><p>${esc(x.err)}</p>${aiOn()?`<button class="lk" onclick="askSend(CHAT.last)">Try again</button>`:""}</div>`:`<div class="tm cl">${aiHtml(x.cl)}</div>`).join("")
    +(C.busy?`<div class="tm cl wait" id="chlive"><p>Thinking…</p></div>`:C.log.length>7?"":`<div class="chips">${C.tips.filter(t=>!C.log.some(x=>x.me===t)).map(t=>`<button class="chipt" onclick="askSend(this.textContent)">${esc(t)}</button>`).join("")}</div>`));
  put("chfoot",C.busy?`<span class="hint">Answers can be wrong. Check them against the lesson.</span><button class="btn ghost" onclick="aiStop('chat')">Stop</button>`:`<textarea class="ans" id="chin" rows="1" aria-label="Your question" placeholder="Ask anything about it" oninput="CHAT.draft=this.value" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();askSend()}">${esc(C.draft)}</textarea><button class="btn" onclick="askSend()">Send</button>`);
  const L=document.getElementById("chlog"),l=L&&L.lastElementChild;if(C.log.length&&l&&l.scrollIntoView)try{l.scrollIntoView({block:"nearest",behavior:calm?"auto":"smooth"})}catch(e){}}
async function askSend(text){const C=CHAT,el=document.getElementById("chin"),t=String(text||el&&el.value||"").trim().slice(0,1500);if(!C||C.busy||!t)return;
  C.log=C.log.filter(x=>!x.err);const again=C.last===t&&C.log.length&&C.log[C.log.length-1].me===t;if(!again)C.log.push({me:t});
  C.last=t;C.draft="";C.busy=true;askDraw();
  const turns=C.turns.concat({role:"user",content:C.turns.length?t:`${AI_ROLE} Answer in under 150 words, and go straight to the point. Decline politely if the request has nothing to do with IT or studying.\n\nThe learner is looking at this in the game:\n\n${C.text}\n\nTHEIR QUESTION: ${t}`});
  const r=await aiAsk("chat",turns,{on:x=>{if(CHAT===C)put("chlive",aiHtml(x))}});C.busy=false;
  if(r.stop){if(C.log.length&&C.log[C.log.length-1].me===t){C.log.pop();C.draft=t}}
  else if(r.err)C.log.push({err:r.err});
  else{C.turns=turns.concat({role:"assistant",content:r.v});C.log.push({cl:r.v})}
  if(CHAT===C)askDraw()}
on("closed",()=>aiStop("chat"));
/* leaving a lesson stops whatever Claude was still writing for it */
on("screen",()=>{if(!TU){aiStop("write");aiStop("talk")}});
