/* =====================================================================
   WORKBENCH — what every hands-on lab shares: the frame with the job on one
   side and the device on the other, the console with quick keys, history and
   Tab, requirements with link lights, the solution one command at a time, and
   the last steps of a Break/Fix ticket: explain it, name the cause, read the report.
   ===================================================================== */

/* ---------- the frame ----------
   o: {id, title, obj, tag, count, leds, job, tasks, dev, acts, menu, back}. The parts that change
   while you work have fixed ids: <id>count, <id>leds, <id>tasks, <id>hint, <id>done */
function labFrame(o){const p=o.id;
  focusView(`<div class="rh"><button class="ib" onclick="${o.back||"labList()"}" aria-label="Back to Labs">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>${o.title}</b><span id="${p}count">${o.count||""}</span></div><span id="${p}leds">${o.leds||""}</span></div>${o.menu?`<button class="ib" onclick="${o.menu}" aria-label="Tools and settings">${ic("more")}</button>`:""}</div>
   <div id="${p}done" aria-live="polite"></div>
   <div class="wb"><section class="wb-a"><details class="job" id="${p}job" open><summary>${o.jobName||"The job"}<small>${o.obj}${o.tag?`, ${o.tag}`:""}</small></summary><div class="lesson">${o.job}</div></details><div id="${p}tasks">${o.tasks}</div></section>
    <section class="wb-b">${o.dev}<div id="${p}hint" aria-live="polite"></div></section></div>
   <div class="actbar acts" id="${p}acts">${o.acts}</div>`,{nav:o.nav||["labList"],scene:"study",stay:o.stay})}
/* the bar under a lab: start over and the solution on the left, help and the main step on the right.
   o: {over: [label, go], sol, hint, main: [label, go]} */
const icoBtn=(i,t,go)=>`<button class="btn ghost ico" onclick="${go}" title="${t}">${ic(i)}<span>${t}</span></button>`;
const labActs=o=>`${icoBtn("review",o.over[0],o.over[1])}${icoBtn("eye","Solution",o.sol)}<span class="sp"></span><button class="btn ghost" onclick="${o.hint}">${ic("bulb")}Hint</button>${o.main?`<button class="btn" onclick="${o.main[1]}">${o.main[0]}</button>`:""}`;
/* the end of a lab: the report goes on top and the bar offers what comes next. again, next: [label, go] */
function labEnd(p,html,again,next){put(p+"done",html);put(p+"acts",`${icoBtn("list","All labs","labList()")}<span class="sp"></span><button class="btn ${next?"ghost":""}" onclick="${again[1]}">${again[0]}</button>${next?`<button class="btn" onclick="${next[1]}">${next[0]}</button>`:""}`);showPart(p+"done")}
/* "Command Prompt · FRONT-DESK · Windows 11 Pro": the device, then what to know about it */
const devTitle=t=>{const [a,...r]=String(t).split(" · ");return `<b>${a}</b>${r.length?` <small>${r.join(", ")}</small>`:""}`};
/* on a phone the job folds away once you start typing, so the console has the screen */
function jobFold(p){const d=document.getElementById(p+"job");if(d&&d.open&&(window.innerWidth||900)<700)d.open=false}
/* bring a part into view when it isn't already */
const showPart=id=>{const e=document.getElementById(id);if(!e||!e.getBoundingClientRect||!e.scrollIntoView)return;const r=e.getBoundingClientRect(),h=window.innerHeight||800;if(r.top<60||r.top>h*.6)e.scrollIntoView({behavior:calm?"auto":"smooth",block:"start"})};

/* requirements. how: "hide" nothing is checked yet · "live" checked while you work · "all" also marks what's missing */
const reqHtml=(ch,how)=>`<ul class="req">${ch.map(([t,ok])=>{const s=how==="hide"?"":ok?"ok":how==="all"?"no":"";return `<li class="cltask ${s}">${s?ic(s==="ok"?"check":"x"):'<i class="led"></i>'}<span>${t}</span></li>`}).join("")}</ul>`;
const reqLeds=(ch,how)=>leds(ch.map(([,ok])=>how==="hide"?"":ok?"g":how==="all"?"r":""),how==="hide"?`${ch.length} requirements`:`${ch.filter(x=>x[1]).length} of ${ch.length} requirements met`);

/* ---------- the console ----------
   p is the id prefix. CONS[p]: {hist() earlier commands, run(cmd), tab(text) → {line, list?}, say(text) prints a line,
   ask: ? at any point shows what can come next} */
const CONS={};
function conHtml(p,o){return `<div class="con">${o.head||""}<div class="nlterm" id="${p}term" role="log" aria-label="Output" tabindex="0">${o.log}</div>
   <div class="nlin clin"><label class="mono" id="${p}prompt" for="${p}cmd">${esc(o.prompt)}</label><span class="cg"><input id="${p}cmd" class="ans" placeholder="${o.ph||""}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" onkeydown="conDown(event,'${p}')"><button class="btn sm" onclick="conRun('${p}')">Run</button></span></div>
   <div class="con-k" id="${p}keys" onmousedown="event.preventDefault()" role="group" aria-label="Quick keys">${conKeys(p,o.keys)}</div></div>`}
/* quick keys: [label, text to insert] or [label, command, 1] to run it at once */
const conKeys=(p,K)=>`${CONS[p]&&CONS[p].ask?`<button class="cmd" onclick="conAsk('${p}')" title="What can come next?">?</button>`:""}<button onclick="conTab('${p}')" title="Finish the word">Tab</button><button onclick="conHist('${p}',-1)" aria-label="Previous command">${ic("up")}</button><button onclick="conHist('${p}',1)" aria-label="Next command">${ic("down")}</button>${K.map(([l,t,run])=>`<button class="${run?"cmd":""}" onclick="${run?"conRun":"conPut"}('${p}',${esc(JSON.stringify(t))})">${esc(l)}</button>`).join("")}`;
const conEl=p=>document.getElementById(p+"cmd");
const conDownTo=p=>{const t=document.getElementById(p+"term");if(t&&t.scrollHeight!=null)t.scrollTop=t.scrollHeight};
function conFocus(p){conDownTo(p);const e=conEl(p);if(e&&e.focus&&!e.disabled)e.focus({preventScroll:true})}
/* a question such as "press ENTER when ready" takes an empty line too */
const conAsked=C=>{const s=C.st&&C.st();return !!(s&&s.sh&&s.sh.ask)};
function conRun(p,cmd){const C=CONS[p],e=conEl(p);let c=cmd;if(c==null){c=e&&e.value||"";if(e)e.value=""}if(!String(c).trim()&&!conAsked(C))return "";C.hi=null;const out=C.run(String(c));conFocus(p);return out}
function conPut(p,t){const e=conEl(p);if(!e)return;const v=String(e.value||""),a=e.selectionStart==null?v.length:e.selectionStart,b=e.selectionEnd==null?a:e.selectionEnd;e.value=v.slice(0,a)+t+v.slice(b);if(e.focus)e.focus();try{e.setSelectionRange(a+t.length,a+t.length)}catch(x){}}
function conHist(p,d){const C=CONS[p],H=C.hist(),e=conEl(p);if(!e||!H.length)return;C.hi=clamp((C.hi==null?H.length:C.hi)+d,0,H.length);e.value=H[C.hi]||"";try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}
function conTab(p){const C=CONS[p],e=conEl(p);if(!e||!C.tab)return;const r=C.tab(String(e.value||""));if(!r)return;if(r.line!=null)e.value=r.line;if(r.list&&r.list.length)C.say(r.list.join("   "));conFocus(p)}
function conDown(e,p){const el=conEl(p);if(e.key==="Enter"){if(e.preventDefault)e.preventDefault();conRun(p)}
  else if(e.key==="?"&&CONS[p].ask){if(e.preventDefault)e.preventDefault();conAsk(p)}
  else if(e.key==="ArrowUp"||e.key==="ArrowDown"){if(e.preventDefault)e.preventDefault();conHist(p,e.key==="ArrowUp"?-1:1)}
  else if(e.key==="Tab"&&!e.shiftKey&&el&&String(el.value||"").trim()){if(e.preventDefault)e.preventDefault();conTab(p)}}
/* ? answers at once and leaves your line as it was, like the help on a switch */
function conAsk(p){const e=conEl(p),v=e?String(e.value||""):"";CONS[p].run(v+"?");if(e)e.value=v;conFocus(p)}
const conLine=(prompt,cmd,out)=>`<span class="pr">${esc(prompt)} ${esc(cmd)}</span>${out?"\n"+esc(out):""}`;
/* What a command printed, ready for the page: t is escaped text.
   A table keeps its columns and scrolls sideways on a narrow screen; the lab's own notes in (parentheses) below it stay where they are.
   Other text wraps: a line that's too long goes on under its own value, not under its label, and rows of dots get shorter on a phone. */
const conTable=t=>t.split("\n").filter(l=>/\S(?: {2,}\S+.*){2,}/.test(l)).length>1;
const conCols=t=>{const L=t.split("\n"),N=[];while(L.length&&/^\(.*\)$/.test(L[L.length-1]))N.unshift(L.pop());return `<div class="tbl">${L.join("\n")}</div>${N.map(n=>`<div>${n}</div>`).join("")}`};
const conHang=l=>{const n=s=>s.replace(/&[a-z#0-9]+;/g,"x").length,m=/^ *\S.*?(?: {2,}|\. : )(?=\S)/.exec(l),c=m&&n(m[0])<31?n(m[0]):/^ */.exec(l)[0].length+2;return `<span class="hang" style="--h:${c}ch">${l||" "}</span>`};
const conRows=(t,wrap)=>!wrap&&conTable(t)?conCols(t):((window.innerWidth||800)<600?t.replace(/(?: ?\.){5,} ?:/g," . . :"):t).split("\n").map(conHang).join("");
const conLog=L=>L.map(x=>{const m=/^(<span class="pr">[^]*?<\/span>)\n([^]*)$/.exec(x);return `<div class="e">${m?m[1]+conRows(m[2]):x}</div>`}).join("");
/* the longest text all of these start with */
const shared=L=>{let s=L[0]||"";for(const x of L)while(!x.startsWith(s))s=s.slice(0,-1);return s};

/* ---------- the solution, one command at a time ----------
   P: {steps: [[where, command, words to show instead]], i} */
function playHtml(P,next){return `<section class="card play"><h3>One working solution</h3><p class="note">Run it one command at a time and watch what changes. Other correct answers count too.</p>
   <ol>${P.steps.map(([w,c,say],k)=>`<li class="${k<P.i?"done":k===P.i?"now":""}">${w&&(!k||P.steps[k-1][0]!==w)?`<small>On ${esc(w)}</small>`:""}${say?`<span>${say}</span>`:`<code>${esc(c)}</code>`}</li>`).join("")}</ol>
   ${P.i<P.steps.length?`<div class="row"><button class="btn sm" onclick="${next}()">Run the next one</button><button class="btn ghost sm" onclick="${next}(true)">Run the rest</button></div>`:`<p class="note">That was all of it. Do it again from memory for three stars.</p>`}</section>`}
const hintCard=(H,n)=>`<section class="card hintc"><h3>Hint ${n+1} of ${H.length}</h3><ol>${H.slice(0,n+1).map(h=>`<li>${h}</li>`).join("")}</ol></section>`;

/* ---------- Break/Fix: explain it, name the cause, read the report ---------- */
const closeSteps=k=>`<ol class="cls" aria-label="Closing the ticket">${["It works","Explain it","Name the cause"].map((t,i)=>`<li class="${i<k?"done":i===k?"now":""}">${t}</li>`).join("")}</ol>`;
/* o: {id, draft, msg, keep, submit} */
const whyForm=o=>`<section class="card close">${closeSteps(1)}<h3>It works. What was wrong?</h3><p>Say what was broken, where, and which command showed you. Picking from a list only proves you recognize the answer, so this comes first. It's scored on its own and can't cost you the clear.</p>
   <textarea id="${o.id}" class="ans" rows="4" placeholder="The … on … was …, and '…' showed it" aria-label="The root cause in your own words" oninput="${o.keep}=this.value">${esc(o.draft)}</textarea>${o.msg?`<p class="warnline">${o.msg}</p>`:""}
   <div class="row"><button class="btn" onclick="${o.submit}()">Submit explanation</button><button class="btn ghost" onclick="${o.submit}(true)">Skip, for no points</button></div></section>`;
const causeForm=(opts,go,explained)=>`<section class="card close">${closeSteps(2)}<h3>What was the root cause?</h3><p>${explained?"Explanation saved. Now pick what was actually broken.":"A fix you can't explain is a guess. Pick what was actually broken."}</p><div class="opts">${opts.map((c,i)=>`<button class="opt" onclick="${go}(${i})"><span class="k">${LET[i]}</span><span class="ot">${c}</span></button>`).join("")}</div></section>`;
/* what changed in a running configuration: one line per setting, with the block it belongs to */
function cfgLines(run){let at="";const out=[];for(const l of String(run).split("\n")){if(!l.trim()||/^\s*(!|end$|Building|Current)/.test(l))continue;if(/^\s/.test(l))out.push([at,l.trim()]);else{at=l.trim();out.push(["",at])}}return out}
function cfgDiff(a,b){const k=x=>x[0]+"|"+x[1],A=cfgLines(a),B=cfgLines(b),SA=new Set(A.map(k)),SB=new Set(B.map(k));return A.filter(x=>!SB.has(k(x))).map(x=>["−",...x]).concat(B.filter(x=>!SA.has(k(x))).map(x=>["+",...x]))}
/* the change list: the settings of one block stand together under the name of the block */
const diffHtml=D=>D.some(d=>d[1].length)?`<h2>What you changed</h2><div class="diff mono">${D.filter(d=>d[1].length).map(([n,L])=>{const G=new Map();for(const x of L)G.set(x[1]||x[2],(G.get(x[1]||x[2])||[]).concat([x]));let k=0,rest=0;
  return `<b>${esc(n)}</b>${[...G].map(([at,X])=>{const Y=X.slice(0,Math.max(0,24-k));k+=X.length;rest+=X.length-Y.length;return `${Y.length&&Y[0][1]?`<div>${esc(at)}</div>`:""}${Y.map(([s,a,l])=>`<div class="${s==="+"?"add":"del"}${a?" under":""}">${s} ${esc(l)}</div>`).join("")}`}).join("")}${rest?`<div>and ${plural(rest,"more line")}</div>`:""}`}).join("")}</div>`:"";
/* o: {stars, clean, rc, picked, cause, look: {proofed, any, proof}, why, points, model, self, tries, xp, diff, about}; every text is ready HTML */
function ticketReport(o){const li=(ok,h)=>`<li class="${ok?"ok":"no"}">${ic(ok?"check":"x")}<span>${h}</span></li>`,w=o.why,low=s=>s.charAt(0).toLowerCase()+s.slice(1);
  return `<section class="res rep"><div class="res-n">${starsHtml(o.stars)}</div><div class="h2r"><h1>${o.clean?"Real-gear clear":"Closed, but not clean"}</h1><b class="num">${o.xp?`+${o.xp} XP`:""}</b></div>
   <p>${o.clean?"No help, the right cause, and proof before you touched anything.":"A clean clear needs no help, the right root cause, and a command that shows the fault before you change anything."} ${o.tries===1?"Closed on the first try.":`Closed after ${o.tries} tries.`}</p>
   <ul class="req">${li(o.rc,o.rc?`<b>Root cause:</b> right, ${low(o.cause)}.`:`<b>Root cause:</b> you picked "${o.picked||"nothing"}". It was: ${o.cause}.`)}
    ${li(o.look.proofed,o.look.proofed?"<b>You looked before you touched.</b> You ran a command that shows this fault before you changed anything.":o.look.any?`<b>Looked, but not at the fault.</b> None of your commands before the first change shows this problem. <code>${o.look.proof}</code> would have.`:`<b>Shotgun fix.</b> You changed something before you ran a single command that looks. It worked this time; in production that's how one outage becomes two. Start with <code>${o.look.proof}</code>.`)}</ul>
   ${w?`<h2>Your explanation</h2><p>${w.skip?"You skipped it, so it scored 0 points.":`<b>${w.hit} of ${w.tot} key points.</b>`}</p>${w.skip?"":`<blockquote>${esc(w.text)}</blockquote>`}<ul class="req">${w.res.map(([l,ok])=>li(ok,l)).join("")}</ul>
    <p><b>Model answer.</b> ${o.model} <code>${o.look.proof}</code> shows it before you change anything.</p>
    <p class="note">A keyword check can't read meaning. Compare the two and be honest:</p><div class="row" id="${o.self[1]}">${[["y","Nailed it"],["p","Partly"],["n","Missed it"]].map(([k,l])=>`<button class="btn ghost sm" onclick="${o.self[0]}('${k}')">${l}</button>`).join("")}</div>`:""}
   ${o.diff||""}<h2>The fault this time</h2><div class="lesson">${o.about}</div></section>`}
const selfSaid=k=>`<p class="note">Saved: ${{y:"nailed it",p:"partly",n:"missed it"}[k]}. ${k==="y"?"":"Read the model answer once more and say it out loud. That's what makes it stick."}</p>`;
/* the end of any other lab. o: {stars, say, xp, meta, wrap, diff} */
const labDone=o=>`<section class="res rep"><div class="res-n">${starsHtml(o.stars)}</div><div class="h2r"><h1>Lab complete</h1><b class="num">${o.xp?`+${o.xp} XP`:""}</b></div><p>${o.say}${o.meta?` <span class="num">${o.meta}</span>`:""}</p>${o.diff||""}${o.wrap?`<h2>What to take away</h2><div class="lesson">${rich(o.wrap)}</div>`:""}</section>`;
const starsSay=n=>n===3?"No hints, no solution.":n===2?"You used a hint. Do it once more without one for three stars.":"You looked at the solution. Do it again from memory for three stars.";
