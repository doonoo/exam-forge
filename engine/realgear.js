/* =====================================================================
   REAL GEAR AND BREAK/FIX — a harder way to work in the labs, closer to the job.
   1. Real-gear mode (S.clReal): no live checkmarks, IOS-style errors with a ^ marker and
      context help ("?", "show ?", "int gi0/1 ?"). You hand the work in yourself, and it only
      tells you how many requirements are met.
   2. Break/Fix tickets: each run starts from a working setup with ONE random fault. The ticket
      only describes the symptom. They always use real-gear rules, and closing one takes three
      steps: it works, explain the root cause in your own words, pick the root cause.
   On devices (Config Lab): {id, obj, title, tag, brief, base:()=>[devices],
     faults:[{t:"what was wrong", cause, apply(D){...}, fix:[[devIdx,[cmds]]], hint:"last hint", note:"why",
              proof:["show ..."], kw}], tasks:[[text, D=>bool]], hints:[...], wrap, decoy?}
   At a PC's command line (EXAM.tbf): the same with term, device, base:()=>state and fix:[commands].
   ===================================================================== */
/* ---------- Break/Fix: turn `faults` entries into normal Config Labs ---------- */
const faultNote=(f,W,n)=>`<p>${cap(f.t)}. ${f.note}</p>${W||""}<p class="note">There are ${n} possible faults on this ticket.</p>`;
for(const L of CL_LABS){if(!L.faults)continue;L.bf=true;const H=L.hints.slice(),W=L.wrap;
  L.init=()=>{const i=L.force!=null?L.force:Math.floor(Math.random()*L.faults.length);L._f=i;const D=L.base();L.faults[i].apply(D);return D};
  const cur=()=>L.faults[L._f||0];
  Object.defineProperty(L,"solution",{get:()=>cur().fix,configurable:true});
  Object.defineProperty(L,"hints",{get:()=>H.concat([cur().hint]),configurable:true});
  Object.defineProperty(L,"wrap",{get:()=>faultNote(cur(),W,L.faults.length),configurable:true})}
const CL_BF=CL_LABS.filter(L=>L.bf);
CL_BF.forEach(L=>{const W=(EXAM.bfWhy||{})[L.id];if(W)L.faults.forEach((f,i)=>{if(!f.kw&&W[i])f.kw=W[i]})});

/* ---------- simulator realism used by Break/Fix (safe for every lab) ---------- */
/* ACL entries get sequence numbers like IOS (10, 20, 30...), so "no 20" and "15 permit ..." work */
{const _a=clAce;clAce=function(L,raw){const r=_a(L,raw);if(!r){const mx=L.aces.reduce((m,x)=>x.seq!=null?Math.max(m,x.seq):m,0);const x=L.aces.find(a=>a.seq==null);if(x)x.seq=mx+10;L.aces.sort((p,q)=>p.seq-q.seq)}return r}}
{const e=CL_IOS.find(x=>x[0]==="priv"&&x[1]==="show access-lists");e[2]=d=>Object.entries(d.acls).map(([n,L])=>`${L.type==="std"?"Standard":"Extended"} IP access list ${n}\n`+L.aces.map((x,j)=>`    ${x.seq!=null?x.seq:(j+1)*10} ${x.raw}`).join("\n")).join("\n")||"(no access lists)"}
/* a Layer 3 switch with routing off has no routing table, only a default gateway (real IOS behavior) */
{const e=CL_IOS.find(x=>x[0]==="priv"&&x[1]==="show ip route");const f0=e[2];e[2]=d=>(!d.router&&!d.iprouting)?`Default gateway is ${d.dgw||"not set"}\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty`:f0(d)}
/* a command that ends in ? asks for help on every device; on real gear a lone ? gives the short IOS list */
const clAsk=(d,pre)=>{const m=/^\s*do\s+/i.exec(pre);if(!m||d.kind!=="ios"||["exec","priv"].includes(CL.mode))return rgHelp(d,pre);const keep=CL.mode;CL.mode="priv";try{return rgHelp(d,pre.slice(m[0].length))}finally{CL.mode=keep}};
{const _x=clExec;clExec=function(raw){const d=CL&&CL.devs[CL.dev];const c=String(raw||"").trim();
  /* "no 20" inside an ACL removes entry 20 */
  if(d&&d.kind==="ios"&&CL.mode==="acl"){const m=c.match(/^no\s+(\d+)$/i);if(m){const L=d.acls[CL.ctx];L.aces=L.aces.filter(x=>String(x.seq)!==m[1]);return ""}}
  const real=CL&&CL.real&&d&&d.kind==="ios";
  if(d&&/\?$/.test(c)&&(real||c.length>1))return clAsk(d,c.slice(0,-1));
  if(!real)return _x(raw);
  const p=clPrompt(),out=_x(raw);
  if(/^% Invalid input/.test(out))return rgInvalid(d,p,c);return out}}

// Device objects contain running configuration. CLI mode/history live on CL.
// Check actual changes once per command, including abbreviated and nested "do" forms.
function runningConfig(device){
  const {saved,...running}=device;
  return JSON.stringify(running);
}
{const execute=clExec;
  clExec=function(raw){
    const device=CL&&CL.devs[CL.dev];
    if(!device||device.kind!=="ios"||CL._dx)return execute(raw);
    const before=runningConfig(device),c=String(raw||"").trim();
    CL._dx=true;
    let out;
    try{out=execute(raw)}finally{CL._dx=false}
    const changed=before!==runningConfig(device);
    if(changed){
      device.saved=false;
      if(CL.pending)bfReopen("cl");
    }
    if(CL.L&&CL.L.bf){
      const diagnostic=/^(?:do\s+)?s(?:h(?:o(?:w)?)?)?\s/i.test(c)&&
        !c.includes("?")&&!!out&&!/% (Invalid|Incomplete|Ambiguous|Unrecognized)/i.test(out);
      (CL.trace=CL.trace||[]).push({c,changed,diagnostic});
    }
    return out;
  };
}
function rgIsCmd(c,list){const t=c.replace(/^do\s+/i,"").toLowerCase().split(/\s+/);return list.some(p=>{const P=p.split(" ");return t.length>=P.length&&P.every((k,i)=>k.startsWith(t[i]))})}
function rgLooked(){
  const f=CL.L.faults[CL.L._f||0],proofs=(f.proof||[]).concat("show running-config");
  let anyShow=false,proofed=false;
  for(const step of CL.trace||[]){
    if(step.changed)break;
    if(!step.diagnostic)continue;
    anyShow=true;
    if(rgIsCmd(step.c,proofs))proofed=true;
  }
  return {anyShow,proofed,proof:proofs[0]};
}
/* the rubric for an explanation */
function whyNorm(t){return String(t||"").toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/gigabit ?ethernet\s*/g,"gi").replace(/\bg(?:i|ig)?\s*(\d+\/\d+)/g,"gi$1").replace(/\s+/g," ")}
function whyProofRe(f){const cmds=(f.proof||[]).concat(["show running-config"]);
  return new RegExp(cmds.map(c=>{const T=c.toLowerCase().split(/\s+/).slice(1);return "\\bsh\\w*"+T.map((t,i)=>{const s="\\s+"+t.replace(/[^a-z0-9]/g,"").slice(0,2)+"[\\w-]*";return (i===T.length-1&&t==="brief"&&T.length>1)?"(?:"+s+")?":s}).join("")}).join("|")+"|running[- ]?config|\\bsh\\w* run")}
function whyPoints(f){const pk=f.proofKw||whyProofRe(f);return (f.kw||[[f.cause,new RegExp(f.cause.toLowerCase().split(/\s+/).filter(w=>w.length>4).slice(0,2).join("|")||"$^")]]).concat([["How you proved it ("+(f.proof&&f.proof[0]||(f.proofKw?"diagnostic command":"show running-config"))+")",pk]])}
function whyScore(text,f){const t=whyNorm(text),P=whyPoints(f);const res=P.map(([l,re])=>[l,!!t.trim()&&re.test(t)]);const hit=res.filter(x=>x[1]).length;return {res,hit,tot:P.length,pct:Math.round(100*hit/P.length)}}
/* ---------- closing a Break/Fix ticket ----------
   One flow for tickets on devices ("cl") and at a PC's command line ("tbf"). The explanation comes before the
   list of causes and is scored on its own: a keyword rubric (EXAM.bfWhy + "which command proved it"), then the
   model answer and a self-check, because a keyword match can't read meaning. */
const BF={
  cl:{T:()=>CL,B:()=>CL.L,f:()=>CL.L.faults[CL.L._f||0],works:()=>clChecks().every(r=>r[1]),finish(){CL.verifying=true;try{clFinish()}finally{CL.verifying=false}},submit:"whySubmit",pick:"rcPick"},
  tbf:{T:()=>TBF,B:()=>TBF.B,f:()=>TBF.B.faults[TBF.fIdx],works:()=>labChecks(TBF.B,TBF.st).every(r=>r[1]),finish:()=>tbfFinish(),submit:"tbfWhySubmit",pick:"tbfRcPick"}};
const notYet=(n,of,tries,go)=>`<section class="card miss" role="status"><h3>Not fixed yet</h3><p>${n} of ${of} requirements met on try ${tries}. Nobody tells you which one on the job. Go back to the commands that show things, find what's still wrong, and try again.</p>${go?`<div class="row"><button class="btn ghost sm" onclick="${go}()">Show which ones fail (counts as a hint)</button></div>`:""}</section>`;
function bfReopen(k){const T=BF[k].T();if(!T)return;T.pending=null;T.rcOpts=null;T.rcAns=null;put(k+"hint",`<section class="card miss" role="status"><h3>You changed something</h3><p>${k==="cl"?"Check that the repair still works, save it again, then close the ticket.":"Check that the repair still works, then close the ticket."}</p></section>`)}
function bfClose(k){const T=BF[k].T();if(!T.why)return bfWhy(k);if(T.rc==null)return bfCause(k);BF[k].finish();return true}
function bfWhy(k,msg){const T=BF[k].T();T.pending="why";sfx(msg?"bad":"ok");put(k+"hint",whyForm({id:k+"why",draft:T.whyDraft||"",msg,keep:(k==="cl"?"CL":"TBF")+".whyDraft",submit:BF[k].submit}));showPart(k+"hint");return "why"}
function bfSubmit(k,skip){const K=BF[k],T=K.T();if(!T||T.done||T.why||T.pending!=="why")return;if(!K.works())return bfReopen(k);
  const e=document.getElementById(k+"why"),text=skip?"":String(e&&e.value!=null&&e.value!==""?e.value:T.whyDraft||"").trim();
  if(!skip&&text.split(/\s+/).filter(Boolean).length<4)return bfWhy(k,"Write at least a short sentence of four words, or skip it.");
  const sc=whyScore(text,K.f()),W=S.bfWhy;T.why=Object.assign({text,skip:!!skip},sc);
  W.n++;W.hit+=sc.hit;W.tot+=sc.tot;if(sc.hit===sc.tot){W.full++;if(W.full>=5)award("explainer")}W.last[K.B().id]={pct:sc.pct,t:Date.now()};save();return bfCause(k)}
function bfCause(k){const K=BF[k],T=K.T(),B=K.B();T.pending="rc";if(!T.rcOpts){T.rcOpts=shuffle(B.faults.map(x=>x.cause).concat(B.decoy?[B.decoy]:[]));T.rcAns=T.rcOpts.indexOf(K.f().cause)}
  sfx("ok");put(k+"hint",causeForm(T.rcOpts.map(esc),K.pick,!!T.why&&!T.why.skip));showPart(k+"hint");return "rc"}
function bfPick(k,i){const K=BF[k],T=K.T();if(!T||T.done||T.rc!=null||T.pending!=="rc"||!T.rcOpts)return;if(!K.works())return bfReopen(k);
  T.pending=null;T.rc=i===T.rcAns;T.rcPicked=T.rcOpts[i];put(k+"hint","");K.finish();return T.rc}
function bfSelf(k,v){const K=BF[k],T=K.T(),W=S.bfWhy;if(!T||!T.why||T.why.self)return;T.why.self=v;W.self[v]=(W.self[v]||0)+1;if(W.last[K.B().id])W.last[K.B().id].self=v;save();put(k+"whyself",selfSaid(v));return v}
const whySubmit=skip=>bfSubmit("cl",skip),rcPick=i=>bfPick("cl",i),whySelf=v=>bfSelf("cl",v);
const tbfWhySubmit=skip=>bfSubmit("tbf",skip),tbfRcPick=i=>bfPick("tbf",i),tbfWhySelf=v=>bfSelf("tbf",v);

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

/* ---------- handing in a Config Lab in real-gear mode ---------- */
function clVerify(){if(!CL||CL.done)return;CL.ver=(CL.ver||0)+1;const ch=clChecks(),n=ch.filter(x=>x[1]).length;
  if(n===ch.length){if(CL.L.bf)return bfClose("cl");BF.cl.finish();return true}
  sfx("bad");put("clhint",notYet(n,ch.length,CL.ver,CL.ver>=2&&!CL.reveal?"clReveal":""));showPart("clhint");return false}
function clReveal(){if(!CL||CL.done)return;CL.reveal=true;CL.hint=Math.max(CL.hint,0);clMarks();put("clhint","");showPart("cltasks")}
function clToggleReal(){S.clReal=!S.clReal;save();if(LH.items)labList(true)}

/* ---------- Break/Fix at a PC's command line (A+ Core 1, A+ Core 2, Security+) ---------- */
const TBF_LABS=EXAM.tbf||[];
let TBF=null;
function tbfSnapshot(st,cmd){
  const {log,hist,hi,flags,cwd,admin,dp,sh,...rest}=st||{};
  if(!/ipconfig\s+\/flushdns\b|clear-dnsclientcache/i.test(String(cmd||"")))delete rest.dnsCache;
  /* what sfc said last time is no change to the PC */
  if(rest.sys){rest.sys=Object.assign({},rest.sys);delete rest.sys.sfcSaid}
  return JSON.stringify(rest);
}
function tbfStart(id){const B=TBF_LABS.find(x=>x.id===id);if(!B)return labList();
  const i=B.force!=null?B.force:Math.floor(Math.random()*B.faults.length),st=Object.assign({log:[],hist:[],flags:{}},B.base());B._f=i;B.faults[i].apply(st);LCTX=null;
  TBF={B,st,fIdx:i,ver:0,hint:-1,sol:false,reveal:false,done:false,trace:[],pending:null,why:null,whyDraft:"",rc:null,rcOpts:null,rcAns:null,rcPicked:null};tbfScreen()}
const tbfHow=()=>TBF.done||TBF.reveal?"all":"hide";
function tbfScreen(){if(!TBF)return labList();const {B,st}=TBF,ch=labChecks(B,st),how=tbfHow();
  labFrame({id:"tbf",title:esc(B.title),obj:B.obj,tag:tagText(B.tag),jobName:"The ticket",count:labCount(ch,how),leds:reqLeds(ch,how),
   job:`${B.brief}<p class="note"><b>Real-gear rules.</b> No checkmarks while you work. Run a command that shows the fault before you change anything, and fix only what's broken. When you close the ticket you explain the root cause in your own words.</p>`,tasks:reqHtml(ch,how),
   dev:`<div id="tbfdev">${termCon("b",B,st,"tbfElevate")}</div>`,
   acts:labActs({over:["Another fault",`tbfStart('${B.id}')`],sol:"tbfShowSol()",hint:"tbfHint()",main:["Close the ticket","tbfVerify()"]})});
  conDownTo("b")}
function tbfElevate(){if(!TBF||TBF.done)return;termSwitch(TBF.st);tbfDraw();conFocus("b")}
function tbfExec(line){
  const c=String(line||"").trim();if(!TBF||TBF.done||!c&&!(TBF.st.sh&&TBF.st.sh.ask))return "";
  const st=TBF.st,lin=st.shell==="linux";if(st.sh&&st.sh.ed){shellOf(st).close(st);tbfDraw()}if(lin)LINUX.tick(st);
  /* the answer to "Are you sure (Y/N)?" belongs to the command that asked */
  const asked=st.sh&&st.sh.ask&&st.sh.ask.line,prompt=termPrompt(st),before=tbfSnapshot(st,asked||c),out=termExec(st,c);termLog(st,c,out,prompt);
  const changed=before!==tbfSnapshot(st,asked||c),sh=st.sh||{},f=TBF.B.faults[TBF.fIdx];
  if(changed&&TBF.pending)bfReopen("tbf");
  /* a file open in an editor has been read, just as with cat or type */
  const ed=sh.ed;if(ed){TBF.trace.push({c:ed.cron?"crontab -l -u "+ed.cron:(lin?"cat ":"type ")+ed.p,changed:false,diagnostic:true,saw:!!f.saw&&f.saw.test(ed.t)});tbfDraw();nedFocus("b");jobFold("tbf");return out}
  const diagnostic=!changed&&!!out&&!sh.ask&&!(lin?/^\s*(help|clear|man|whatis|apropos|type|which|history)\b/i:/^\s*(help|cls|doskey|echo|get-help|get-command)\b|\/\?/i).test(c)&&(lin?!(sh.x>125)&&!/(command not found|Usage:|missing operand|Permission denied|No such file|FAILED open or read)/i.test(out):!sh.no);
  TBF.trace.push({c:asked||c,changed,diagnostic,saw:!!out&&!!f.saw&&f.saw.test(out)});termDraw("b",st);jobFold("tbf");return out;
}
const tbfDraw=()=>put("tbfdev",termCon("b",TBF.B,TBF.st,"tbfElevate"));
/* what the editor wrote counts as a change, like a command */
function tbfKept(line,was){const changed=was!==tbfSnapshot(TBF.st);TBF.trace.push({c:line,changed,diagnostic:false});if(changed&&TBF.pending)bfReopen("tbf")}
CONS.b={st:()=>TBF&&TBF.st,draw:tbfDraw,kept:tbfKept,snap:()=>tbfSnapshot(TBF.st),shut:()=>TBF.done,hist:()=>TBF.st.hist||[],run:c=>tbfExec(c),tab:l=>termTab(TBF.st,l),say(t){TBF.st.log=(TBF.st.log||[]).concat(`<span class="sub">${esc(t)}</span>`);termDraw("b",TBF.st)}};
function tbfMatchesProof(cmd,f){
  /* each command of the line on its own, without sudo */
  const parts=x=>shellOf(TBF.st).parts(x),C=parts(cmd);
  if(f.proofMatch&&f.proofMatch.length)return C.some(c=>f.proofMatch.some(re=>re.test(c)));
  return (f.proof||[]).flatMap(parts).some(p=>{
    const P=p.toLowerCase().split(/\s+/);
    return C.some(c=>{const T=c.toLowerCase().split(/\s+/);return T.length>=P.length&&P.every((k,i)=>T[i]===k)});
  });
}
function tbfLooked(){
  const f=TBF.B.faults[TBF.fIdx];let anyDiag=false,proofed=false;
  for(const step of TBF.trace||[]){
    if(step.changed)break;
    if(!step.diagnostic&&!step.saw)continue;
    anyDiag=true;
    /* f.saw: the evidence was on the screen, whichever command showed it */
    if(step.saw||tbfMatchesProof(step.c,f))proofed=true;
  }
  return {anyDiag,proofed,proof:(f.proof&&f.proof[0])||""};
}
function tbfMarks(){const ch=labChecks(TBF.B,TBF.st),how=tbfHow();put("tbftasks",reqHtml(ch,how));put("tbfcount",labCount(ch,how));put("tbfleds",reqLeds(ch,how));return ch}
function tbfVerify(){if(!TBF||TBF.done)return false;TBF.ver++;const ch=labChecks(TBF.B,TBF.st),n=ch.filter(x=>x[1]).length;
  if(n===ch.length)return bfClose("tbf");
  sfx("bad");put("tbfhint",notYet(n,ch.length,TBF.ver,TBF.ver>=2&&!TBF.reveal?"tbfReveal":""));showPart("tbfhint");return false}
function tbfReveal(){if(!TBF||TBF.done)return;TBF.reveal=true;TBF.hint=Math.max(TBF.hint,0);tbfMarks();put("tbfhint","");showPart("tbftasks")}
function tbfHint(){if(!TBF||TBF.done)return;const f=TBF.B.faults[TBF.fIdx],H=(TBF.B.hints||[]).concat(f.hint?[f.hint]:[]);TBF.hint=Math.min(H.length-1,TBF.hint+1);put("tbfhint",hintCard(H,TBF.hint));showPart("tbfhint")}
function tbfShowSol(){if(!TBF||TBF.done)return;TBF.sol=true;const f=TBF.B.faults[TBF.fIdx];TBF.play=TBF.play||{steps:f.fix.map(x=>x==="@elevate"?["",x,"Run as administrator"]:["",x]),i:0};put("tbfhint",playHtml(TBF.play,"tbfPlay"));showPart("tbfhint")}
function tbfPlay(all){const P=TBF&&TBF.play;if(!P||TBF.done)return;do{const x=P.steps[P.i++][1];if(x==="@elevate"){if(!TBF.st.admin)tbfElevate()}else tbfExec(x)}while(all&&P.i<P.steps.length);
  put("tbfhint",playHtml(P,"tbfPlay")+(P.i>=P.steps.length?'<p class="note">Now press Close the ticket.</p>':""))}
function tbfFinish(){
  const {B,fIdx}=TBF,f=B.faults[fIdx],lk=tbfLooked(),ok=!!TBF.rc&&lk.proofed,clean=!TBF.sol&&TBF.hint<0&&!TBF.reveal&&ok,stars=TBF.sol?1:(TBF.hint>=0||TBF.reveal||!ok)?2:3,prev=S.tbf[B.id],did=TBF.trace.filter(s=>s.changed).map(s=>s.c);let xp=prev?0:30;
  TBF.done=true;S.tbf[B.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};if(!prev)record(B.obj,true);
  if(clean){if(!S.tbfReal[B.id])xp+=20;S.tbfReal[B.id]=Date.now();if(TBF_LABS.every(x=>S.tbfReal[x.id]))award("breakfix")}
  markActive();emit("lab",{id:"tbf:"+B.id});if(xp)addXp(xp);save();hud();sfx(stars===3?"level":"ok");if(stars===3)confetti(110);
  tbfMarks();put("tbfhint","");
  const nx=TBF_LABS.slice(TBF_LABS.indexOf(B)+1).concat(TBF_LABS).find(x=>x!==B&&!S.tbfReal[x.id]);
  labEnd("tbf",ticketReport({stars,clean,rc:TBF.rc,picked:esc(TBF.rcPicked||""),cause:esc(f.cause),look:{proofed:lk.proofed,any:lk.anyDiag,proof:esc(lk.proof)},why:TBF.why,model:cap(esc(f.t))+".",self:["tbfWhySelf","tbfwhyself"],tries:TBF.ver,xp,
    diff:did.length?`<h2>What you changed</h2><div class="diff mono">${did.map(c=>`<div class="add">${esc(c)}</div>`).join("")}</div>`:"",about:faultNote(f,B.wrap?`<div>${B.wrap}</div>`:"",B.faults.length)}),["Another fault",`tbfStart('${B.id}')`],nx&&["Next ticket",`tbfStart('${nx.id}')`])}

if(CL_LABS.length)ACH.push(["baremetal","Bare Metal","Clear 5 Config Labs in real-gear mode with no hints"]);
if(CL_BF.length||TBF_LABS.length)ACH.push(["breakfix","Break/Fix Tech","Clear every Break/Fix ticket in real-gear mode with no hints"],["explainer","Explain It","Write 5 Break/Fix explanations that hit every key point"]);
