/* =====================================================================
   REAL GEAR — a harder way to play Config Lab, closer to a real console.
   Loaded right after configlab.js. Two parts:
   1. Real-gear mode (S.clReal): no live checkmarks, IOS-style errors with a ^ marker,
      IOS-style context help ("?", "show ?", "int gi0/1 ?"), and you close the ticket
      yourself with a Verify button that only tells you how many requirements are met.
   2. Break/Fix tickets: Config Lab entries with a `faults` array. Each run starts from a
      working config with ONE random fault applied; the ticket only describes the symptom.
      Break/Fix tickets always use real-gear rules.
   Entry format (content file): {id, obj, title, tag, brief, bf:true, base:()=>[devices],
     faults:[{t:"what was wrong", apply(D){...}, fix:[[devIdx,[cmds]]], hint:"last hint", note:"why"}],
     tasks:[[text, D=>bool]], hints:[generic hints], wrap}
   ===================================================================== */
{const _f=fresh;fresh=function(){return Object.assign(_f(),{clReal:false,clabReal:{}})};if(S.clReal==null)S.clReal=false;if(!S.clabReal)S.clabReal={};}

/* ---------- Break/Fix: turn `faults` entries into normal Config Labs ---------- */
for(const L of CL_LABS){if(!L.faults)continue;L.bf=true;const H=L.hints.slice(),W=L.wrap;
  L.init=()=>{const i=L.force!=null?L.force:Math.floor(Math.random()*L.faults.length);L._f=i;const D=L.base();L.faults[i].apply(D);return D};
  const cur=()=>L.faults[L._f||0];
  Object.defineProperty(L,"solution",{get:()=>cur().fix,configurable:true});
  Object.defineProperty(L,"hints",{get:()=>H.concat([cur().hint]),configurable:true});
  Object.defineProperty(L,"wrap",{get:()=>`<p><b>The fault this time:</b> ${cur().t}. ${cur().note}</p>${W}<p class="sub">Replay the ticket for a different fault (there are ${L.faults.length}).</p>`,configurable:true})}
const CL_BF=CL_LABS.filter(L=>L.bf);

/* ---------- simulator realism used by Break/Fix (safe for every lab) ---------- */
/* ACL entries get sequence numbers like IOS (10, 20, 30...), so "no 20" and "15 permit ..." work */
{const _a=clAce;clAce=function(L,raw){const r=_a(L,raw);if(!r){const mx=L.aces.reduce((m,x)=>x.seq!=null?Math.max(m,x.seq):m,0);const x=L.aces.find(a=>a.seq==null);if(x)x.seq=mx+10;L.aces.sort((p,q)=>p.seq-q.seq)}return r}}
{const e=CL_IOS.find(x=>x[0]==="priv"&&x[1]==="show access-lists");e[2]=d=>Object.entries(d.acls).map(([n,L])=>`${L.type==="std"?"Standard":"Extended"} IP access list ${n}\n`+L.aces.map((x,j)=>`    ${x.seq!=null?x.seq:(j+1)*10} ${x.raw}`).join("\n")).join("\n")||"(no access lists)"}
/* a Layer 3 switch with routing off has no routing table, only a default gateway (real IOS behavior) */
{const e=CL_IOS.find(x=>x[0]==="priv"&&x[1]==="show ip route");const f0=e[2];e[2]=d=>(!d.router&&!d.iprouting)?`Default gateway is ${d.dgw||"not set"}\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty`:f0(d)}
{const _x=clExec;clExec=function(raw){const d=CL&&CL.devs[CL.dev];const c=String(raw||"").trim();
  /* "no 20" inside an ACL removes entry 20 */
  if(d&&d.kind==="ios"&&CL.mode==="acl"){const m=c.match(/^no\s+(\d+)$/i);if(m){const L=d.acls[CL.ctx];L.aces=L.aces.filter(x=>String(x.seq)!==m[1]);return ""}}
  if(!(CL&&CL.real)||!d||d.kind!=="ios")return _x(raw);
  if(/\?$/.test(c))return rgHelp(d,c.slice(0,-1));
  const p=clPrompt(),out=_x(raw);
  if(/^% Invalid input/.test(out))return rgInvalid(d,p,c);return out}}

/* Break/Fix trace: every command the student typed, with the mode it was typed in (for "did you look before you touched?") */
{const _y=clExec;clExec=function(raw){if(!CL||!CL.L||!CL.L.bf||CL._dx)return _y(raw);const mode=CL.mode,dev=CL.dev;CL._dx=1;let out;try{out=_y(raw)}finally{CL._dx=0}
  (CL.trace=CL.trace||[]).push({c:String(raw||"").trim(),mode,dev,bad:/% (Invalid|Incomplete|Ambiguous|Unrecognized)/.test(out||"")});return out}}
function rgIsCmd(c,list){const t=c.replace(/^do\s+/i,"").toLowerCase().split(/\s+/);return list.some(p=>{const P=p.split(" ");return t.length>=P.length&&P.every((k,i)=>k.startsWith(t[i]))})}
function rgLooked(){const f=CL.L.faults[CL.L._f||0],proofs=(f.proof||[]).concat(["show running-config"]),T=(CL.trace||[]).filter(x=>!x.bad);
  const first=T.findIndex(x=>!/^(exec|priv)$/.test(x.mode)&&!/^(do\s|end$|exit$)/i.test(x.c)),pre=first<0?T:T.slice(0,first);
  return {anyShow:pre.some(x=>/^(do\s+)?sh/i.test(x.c)),proofed:pre.some(x=>rgIsCmd(x.c,proofs)),proof:(f.proof||["show running-config"])[0]}}
/* Root cause step: the ticket's own faults are the distractors, plus one decoy */
function rcShow(){const L=CL.L,f=L.faults[L._f||0];if(!CL.rcOpts){CL.rcOpts=shuffle(L.faults.map(x=>x.cause).concat(L.decoy?[L.decoy]:[]));CL.rcAns=CL.rcOpts.indexOf(f.cause)}sfx("ok");
  const e=document.getElementById("clhint");if(e)e.innerHTML=`<div class="fb"><b class="v">✔ Fixed. Before you close it: what was the root cause?</b><div>A fix you can't explain is a guess. Pick what was actually broken.</div><div style="display:grid;gap:8px;margin-top:10px">${CL.rcOpts.map((o,i)=>`<button class="btn ghost" style="text-align:left" onclick="rcPick(${i})">${o}</button>`).join("")}</div></div>`;return "rc"}
function rcPick(i){if(!CL||CL.done||CL.rc!=null||!CL.rcOpts)return;CL.rc=i===CL.rcAns;CL.rcPicked=CL.rcOpts[i];const e=document.getElementById("clhint");if(e)e.innerHTML="";CL.verifying=true;try{clFinish()}finally{CL.verifying=false}return CL.rc}

/* ---------- IOS-style errors and context help (real-gear mode) ---------- */
function rgPats(d){const mode=CL.mode;return clPats(d).filter(([md,pat])=>md.split("|").includes(mode)||/^show /.test(pat)||(md==="priv"&&mode!=="exec"&&/^(write|copy)/.test(pat)))}
function rgTokOk(p,t){if(p==="N")return /^\d+$/.test(t);if(p==="IP")return clIp(t)!=null;if(p==="W"||p==="REST")return true;return p.startsWith(t.toLowerCase())}
/* how many leading tokens some pattern accepts */
function rgDepth(d,toks){let best=0;for(const [,pat] of rgPats(d)){const P=pat.split(" ");let k=0;for(;k<toks.length&&k<P.length;k++){if(P[k]==="REST"){k=toks.length;break}if(!rgTokOk(P[k],toks[k]))break}best=Math.max(best,k)}return best}
function rgInvalid(d,prompt,c){let toks=c.split(/\s+/),skip=0;if(toks[0]&&toks[0].toLowerCase()==="no"){toks=toks.slice(1);skip=1}
  if(CL.mode==="acl")return "% Invalid input detected at '^' marker.";
  const k=rgDepth(d,toks);if(k>=toks.length)return "% Incomplete command.";
  const all=c.split(/\s+/);let pos=0,idx=k+skip;for(let i=0,at=0;i<all.length;i++){at=c.indexOf(all[i],at);if(i===idx){pos=at;break}at+=all[i].length}
  return " ".repeat(prompt.length+1+pos)+"^\n% Invalid input detected at '^' marker."}
function rgHelp(d,pre){const words=pre.trim()?pre.trim().split(/\s+/):[];const trail=/\s$/.test(pre)||!pre.trim();if(words[0]&&words[0].toLowerCase()==="no")words.shift();
  const lab=p=>({N:"<number>",W:"WORD",IP:"A.B.C.D",REST:"LINE"}[p]||p);const out=new Set();let cr=false;
  for(const [,pat] of rgPats(d)){const P=pat.split(" ");const fixed=trail?words:words.slice(0,-1);let ok=true;
    for(let k=0;k<fixed.length;k++){const p=P[k];if(p==null||!rgTokOk(p,fixed[k])){ok=false;break}if(p==="REST"){ok="rest";break}}
    if(!ok)continue;if(ok==="rest"){cr=true;continue}
    if(trail){const nx=P[fixed.length];if(nx==null)cr=true;else out.add(lab(nx))}
    else{const p=P[fixed.length],part=words[words.length-1];if(p&&!/^(N|W|IP|REST)$/.test(p)&&p.startsWith(part.toLowerCase()))out.add(p)}}
  if(trail&&!words.length&&CL.mode!=="exec"){out.add("exit");if(CL.mode!=="priv")["end","no","do"].forEach(x=>out.add(x))}
  const list=[...out].sort();if(!list.length&&!cr)return "% Unrecognized command";
  return trail?list.concat(cr?["<cr>"]:[]).map(x=>"  "+x).join("\n"):list.join("  ")}

/* ---------- screens ---------- */
clShow=function(){window.scrollTo(0,0);const L=CL.L;if(CL.real==null)CL.real=!!(S.clReal||L.bf);const real=CL.real,ch=clChecks();
  app.innerHTML=`<div class="topline"><button class="back" onclick="clHome()">← Config Lab</button><span class="tag">Obj ${L.obj}</span><span class="tag">${L.tag}</span>${real?`<span class="tag" style="color:var(--amber)">⚙ REAL GEAR</span>`:`<span class="counter" id="clcount">${ch.filter(x=>x[1]).length}/${ch.length} done</span>`}</div>
  <div class="ticket"><div class="h">${L.bf?"TICKET":"TASK"} · ${L.title.toUpperCase()}</div>${L.brief}</div>
  ${real?`<p class="sub" style="font-size:12px">Real-gear rules: no checkmarks while you work, IOS-style errors, and <code>?</code> works like on a real switch (try <code>show ?</code> or <code>interface gi0/1 ?</code>). Prove your fix with show commands, then press <b>${L.bf?"Close ticket":"Submit"}</b>.${L.bf?" Look before you touch: run the show command that proves the fault <i>before</i> you change config, and be ready to name the root cause when you close.":""}</p>`:""}
  ${CL.devs.length>1?`<div class="row" style="margin:0 0 6px">${CL.devs.map((d,i)=>`<button class="cldev ${i===CL.dev?"on":""}" onclick="clSetDev(${i})">${d.kind==="ios"?"🖥️":d.kind==="wlc"?"📶":d.kind==="cloud"?"☁️":"🗂️"} ${d.name}</button>`).join("")}</div>`:""}
  <div class="nlterm" id="clterm">${(CL.log[CL.dev]||[]).map(x=>`<div class="e">${x}</div>`).join("")}</div>
  <div class="nlin clin"><span class="mono" id="clprompt">${tEsc(clPrompt())}</span><input id="clcmd" class="ans" placeholder="${real?"":"type a command, ? for help"}" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="clKey(event)"><button class="btn" onclick="clCmd()">Run</button></div>
  <div class="card" id="cltasks">${clTasksHtml(ch)}</div>
  <div class="row">${real?`<button class="btn" onclick="clVerify()">✔ ${L.bf?"Close ticket":"Submit"}</button>`:""}<button class="btn ghost" onclick="clHint()">💡 Hint</button><button class="btn ghost" onclick="clSolution()">📜 Show solution</button><button class="btn ghost" onclick="clStart('${L.id}')">↺ ${L.bf?"New fault":"Reset lab"}</button></div>
  <div id="clhint"></div><div id="cldone"></div>`;keyHandler=null;clScroll()};
clTasksHtml=function(ch){const hide=CL&&CL.real&&!CL.reveal&&!CL.done;
  if(hide)return `<h3 style="margin-top:0">📋 ${CL.L.bf?"Definition of done":"Requirements"}</h3>${ch.map(([t])=>`<div class="cltask">○ ${t}</div>`).join("")}<p class="sub" style="font-size:12px;margin-bottom:0">Not checked until you ${CL.L.bf?"close the ticket":"submit"}.</p>`;
  return `<h3 style="margin-top:0">✅ Tasks</h3>${ch.map(([t,ok])=>`<div class="cltask ${ok?"ok":""}">${ok?"✔":"○"} ${t}</div>`).join("")}`};
function clVerify(){if(!CL||CL.done)return;CL.ver=(CL.ver||0)+1;const ch=clChecks(),n=ch.filter(x=>x[1]).length;
  if(n===ch.length&&CL.L.bf&&CL.rc==null)return rcShow();
  if(n===ch.length){CL.verifying=true;try{clFinish()}finally{CL.verifying=false}return true}
  sfx("bad");const e=document.getElementById("clhint");if(e)e.innerHTML=`<div class="fb"><b class="v">Not fixed yet (try ${CL.ver})</b><div>${n} of ${ch.length} requirements met. On real gear nobody tells you which one. Go back to your show commands, find what's still wrong, and try again.</div>${CL.ver>=2&&!CL.reveal?`<div class="row"><button class="btn ghost" onclick="clReveal()">👀 Show which ones fail (counts as a hint)</button></div>`:""}</div>`;return false}
function clReveal(){if(!CL)return;CL.reveal=true;CL.hint=Math.max(CL.hint,0);const tk=document.getElementById("cltasks");if(tk)tk.innerHTML=clTasksHtml(clChecks());const e=document.getElementById("clhint");if(e)e.innerHTML=""}
{const _fin=clFinish;clFinish=function(){if(CL.real&&!CL.verifying)return;const L=CL.L;let bfMsg="",bfOk=true;
  if(L.bf&&CL.real){const f=L.faults[L._f||0],lk=rgLooked();bfOk=!!CL.rc&&lk.proofed;if(!bfOk)CL.hint=Math.max(CL.hint,0);
    bfMsg=`<div class="fb"><div>${CL.rc?`✔ <b>Root cause:</b> right, ${f.cause.charAt(0).toLowerCase()+f.cause.slice(1)}.`:`✘ <b>Root cause:</b> you picked "${CL.rcPicked||"nothing"}". It was: ${f.cause}.`}</div>
    <div>${lk.proofed?`✔ <b>You looked before you touched:</b> you ran a command that shows this fault before changing anything.`:lk.anyShow?`✘ <b>Looked, but not at the fault:</b> none of your show commands before the first change shows this problem. <code>${lk.proof}</code> would have.`:`✘ <b>Shotgun fix:</b> you changed the config before running a single show command. It worked this time; on a production network that's how one outage becomes two. Start with <code>${lk.proof}</code>.`}</div>
    ${bfOk?"":`<div class="sub" style="font-size:12px">A real-gear clear needs the right root cause <i>and</i> evidence before the change, so this counts like a hint.</div>`}</div>`}
  const clean=CL.real&&!CL.sol&&CL.hint<0&&!CL.reveal&&bfOk;_fin();if(!CL.real)return;
  let extra="";if(clean){const first=!S.clabReal[L.id];S.clabReal[L.id]=Date.now();if(first){addXp(20);extra=" · +20 XP real-gear bonus"}
    if(Object.keys(S.clabReal).length>=5)award("baremetal");if(CL_BF.length&&CL_BF.every(x=>S.clabReal[x.id]))award("breakfix");save();hud()}
  const e=document.getElementById("cldone");if(e)e.innerHTML=`${bfMsg}<p class="mono" style="text-align:center;margin:10px 0 0">⚙ ${clean?"Real-gear clear":L.bf?"Closed, but not clean (a clean clear needs no help, the right root cause, and a show command that proves it before you change anything)":"Closed with help (real-gear clears need no hints, no solution and no reveal)"} · ${CL.ver} ${CL.ver===1?"try":"tries"}${extra}</p>`+e.innerHTML}}
function clToggleReal(){S.clReal=!S.clReal;save();clHome()}
clHome=function(){stopTimer();keyHandler=null;window.scrollTo(0,0);const groups=[["Routing & switching",["2.1","2.2"]],["Security",["4.1","4.2","4.3"]],["Wireless",["2.3"]],["Services & cloud",["1.3","1.8","3.4"]],["Management & monitoring",["3.2","3.5"]]];
  const card=x=>{const b=S.clab[x.id],rg=S.clabReal[x.id];return `<button class="scen" onclick="clStart('${x.id}')"><div><div class="t">${x.title} <span class="tag">Obj ${x.obj}</span></div><div class="d">${x.tag}${x.bf?` · ${x.faults.length} possible faults`:""}</div></div><span class="badge ${b?"done":""}">${b?"★".repeat(b.stars)+"☆".repeat(3-b.stars):"new"}${rg?" ⚙":""}</span></button>`};
  const reg=CL_LABS.filter(x=>!x.bf),nReal=Object.keys(S.clabReal).length;
  app.innerHTML=`<div class="topline"><button class="back" onclick="labsHub()">← Labs</button>${nReal?`<span class="counter">⚙ ${nReal} real-gear clears</span>`:""}</div><h1>⌨️ Config Lab</h1>
  <p class="sub">Type real commands to build or fix a configuration. Switches and routers use Cisco IOS-style commands (abbreviations like <code>conf t</code> and <code>int gi0/3</code> work). The wireless, cloud and DNS consoles use simple vendor-neutral commands. Type <code>?</code> any time.</p>
  <div class="card"><div class="row" style="margin:0;align-items:center;justify-content:space-between"><div><b>⚙ Real-gear mode: ${S.clReal?"ON":"OFF"}</b><div class="sub" style="font-size:13px">No live checkmarks, IOS-style errors and <code>?</code> help, and you submit when you think you're done. Closer to a real console. Clearing a lab this way with no hints earns ⚙.</div></div><button class="btn ${S.clReal?"":"ghost"}" onclick="clToggleReal()">${S.clReal?"Turn off":"Turn on"}</button></div></div>
  ${CL_BF.length?`<h2>🔥 Break/Fix tickets</h2><p class="sub">Something that used to work is broken. You get the symptom, a console and nothing else: find the fault with show commands, fix it without breaking anything else, then name the root cause to close the ticket. Changing config before you've looked doesn't count as a clean clear. Each run picks a random fault. Always played with real-gear rules.</p><div class="slist">${CL_BF.map(card).join("")}</div>`:""}
  ${groups.map(([g,objs])=>{const l=reg.filter(x=>objs.includes(x.obj));return l.length?`<h2>${g}</h2><div class="slist">${l.map(card).join("")}</div>`:""}).join("")}
  ${(()=>{const known=groups.flatMap(g=>g[1]);const l=reg.filter(x=>!known.includes(x.obj));return l.length?`<h2>More labs</h2><div class="slist">${l.map(card).join("")}</div>`:""})()}`};
if(CL_LABS.length){ACH.push(["baremetal","Bare Metal","Clear 5 Config Labs in real-gear mode with no hints"]);if(CL_BF.length)ACH.push(["breakfix","Break/Fix Tech","Clear every Break/Fix ticket in real-gear mode with no hints"])}
