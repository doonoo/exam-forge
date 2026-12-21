/* =====================================================================
   SUBNET SPRINT — a timed 90-second drill of subnetting and VLSM questions
   answered with the block-size ("magic number") method. Shared verbatim by the
   website engine and the Claude edition (legacy/netplus-classic).
   Needs: i2ip, maskOf, calc, ip2i, randIp, explainBlock, norm (subnet code).
   ===================================================================== */
const SP_SECS=90;
const spR=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const spPick=a=>a[Math.floor(Math.random()*a.length)];
const spEsc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* engine (website/app) and Claude edition differ in a few helper names */
const SPX=(typeof addXp==="function")
  ?{back:"labList()",score:ok=>{markActive();record("1.7",ok);if(ok)addXp(5);else save()},good:()=>sfx("ok"),bad:()=>sfx("bad"),done:()=>{save();hud()}}
  :{back:"labsHub()",score:ok=>record(1,ok,ok?5:0,"1.7"),good:()=>sfx("correct"),bad:()=>sfx("wrong"),done:()=>{save();hud()}};
if(typeof fresh==="function"){const _fSp=fresh;fresh=function(){return Object.assign(_fSp(),{spBest:0})}}
if(S.spBest==null)S.spBest=0;
function spBlockLine(p){const idx=Math.ceil(p/8)-1,mo=(maskOf(p)>>>(24-8*idx))&255,names=["1st","2nd","3rd","4th"];
  return `/${p} puts the interesting octet in the ${names[idx]} (mask value ${mo}), so the block size is 256 − ${mo} = <b>${256-mo}</b>.`}
/* level 0: 4th-octet prefixes only; level 1 (after 5 correct): 3rd-octet prefixes too */
function spGen(lvl){
  const P4=[25,26,27,28,29,30],P3=[17,18,19,20,21,22,23];const pp=()=>lvl&&Math.random()<.4?spPick(P3):spPick(P4);
  const t=spPick(["block","block","mask","net","net","bc","bc","hosts","vsize","vsize","vnext","vnext","vcarve"]);
  if(t==="block"){const p=pp();const idx=Math.ceil(p/8)-1,mo=(maskOf(p)>>>(24-8*idx))&255;
    return {t,cat:"Block size",prompt:`What is the <b>block size</b> (magic number) of a <b>/${p}</b>?`,ans:String(256-mo),ph:"number",ex:spBlockLine(p)}}
  if(t==="mask"){const p=pp();return {t,cat:"Mask",prompt:`Write <b>/${p}</b> as a dotted-decimal mask.`,ans:i2ip(maskOf(p)),ph:"e.g. 255.255.255.0",
    ex:`/${p} = ${p} ones then ${32-p} zeros = <span class="mono">${i2ip(maskOf(p))}</span>. ${spBlockLine(p)}`}}
  if(t==="hosts"){const p=pp(),h=Math.pow(2,32-p)-2;return {t,cat:"Hosts",prompt:`How many <b>usable hosts</b> in a <b>/${p}</b>?`,ans:String(h),ph:"number",
    ex:`32 − ${p} = ${32-p} host bits. 2<sup>${32-p}</sup> − 2 = <b>${h.toLocaleString()}</b> (drop the network and broadcast addresses).`}}
  if(t==="net"||t==="bc"){const a=randIp(),p=pp(),ipI=ip2i(a),c=calc(ipI,p);
    return {t,cat:t==="net"?"Network ID":"Broadcast",prompt:`<b>${t==="net"?"Network address":"Broadcast address"}</b> of <b>${a.join(".")}/${p}</b>?`,ans:i2ip(t==="net"?c.net:c.bc),ph:"e.g. 10.0.0.0",
      ex:`${explainBlock(ipI,p)} Network <span class="mono">${i2ip(c.net)}</span>, broadcast <span class="mono">${i2ip(c.bc)}</span> (one less than the next block).`}}
  if(t==="vsize"){const n=spPick([spR(3,6),spR(7,14),spR(15,30),spR(31,62),spR(63,126),spR(127,254),...(lvl?[spR(255,510),spR(511,1022)]:[])]);
    let b=4;while(b-2<n)b*=2;const p=32-Math.log2(b);
    return {t,cat:"VLSM sizing",prompt:`VLSM: a subnet needs <b>${n}</b> hosts. Smallest prefix that fits?`,ans:String(p),ph:"e.g. /26",
      ex:`${n} hosts + 2 (network and broadcast) = ${n+2}, rounded up to a power of 2 = <b>${b}</b> addresses. ${b} = 2<sup>${32-p}</sup>, so 32 − ${32-p} = <b>/${p}</b>.`}}
  const base=spPick([[192,168,spR(0,255)],[10,spR(0,255),spR(0,255)],[172,spR(16,31),spR(0,255)]]),bi=ip2i([...base,0]);
  if(t==="vnext"){const p=spPick([25,26,26,27,27,28,29,30]),blk=Math.pow(2,32-p),k=spR(0,256/blk-2),net=bi+k*blk;
    return {t,cat:"VLSM next block",prompt:`VLSM: the last subnet handed out is <b>${i2ip(net)}/${p}</b>. Where does the <b>next subnet</b> start?`,ans:i2ip(net+blk),ph:"network ID",
      ex:`A /${p} is a block of <b>${blk}</b>. It runs ${i2ip(net)}–${i2ip(net+blk-1)}, so the next one starts at ${k*blk} + ${blk} = <b>${i2ip(net+blk)}</b>.`}}
  /* vcarve: largest-first plan, ask for the 2nd or 3rd allocation as network/prefix */
  const first=spPick([25,26]),ps=[first,...[26,27,28].filter(x=>x>first&&Math.random()<.8),30].slice(0,3);
  const hh=p=>Math.pow(2,32-p)-2,need=ps.map(p=>p===30?2:spR(hh(p+1)+1,hh(p)));let off=0;const nets=ps.map(p=>{const o=off;off+=Math.pow(2,32-p);return o});
  const i=ps.length-1,shown=ps.slice(0,i).map((p,j)=>`${need[j]} hosts → <span class="mono">${i2ip(bi+nets[j])}/${p}</span>`).join(", ");
  return {t,cat:"VLSM carve",prompt:`VLSM in <b>${i2ip(bi)}/24</b>, largest first. Already placed: ${shown}. Next: <b>${need[i]} hosts</b>. Answer as <span class="mono">network/prefix</span>.`,
    ans:`${i2ip(bi+nets[i])}/${ps[i]}`,ph:"e.g. 192.168.1.128/26",
    ex:`${need[i]} + 2 = ${need[i]+2} → round up to ${Math.pow(2,32-ps[i])} → <b>/${ps[i]}</b>. The previous block ends at ${i2ip(bi+nets[i]-1)}, so this one starts at <b>${i2ip(bi+nets[i])}</b>.`}
}
let SP=null,spId=null;
function spStop(){if(spId){clearInterval(spId);spId=null}}
if(typeof stopTimer==="function"){const _stSp=stopTimer;stopTimer=function(){spStop();_stSp()}}
function sprintIntro(){stopTimer();spStop();keyHandler=null;window.scrollTo(0,0);
  app.innerHTML=`<div class="topline"><button class="back" onclick="${SPX.back}">← Labs</button><span class="tag">Obj 1.7 · Subnetting &amp; VLSM</span><span class="counter">Best ${S.spBest||0}</span></div>
  <h1>⏱️ Subnet Sprint</h1>
  <div class="card lesson"><p style="margin:0 0 8px">${SP_SECS} seconds. Answer as many subnetting and VLSM questions as you can. Every one is solvable with the <b>magic number</b>:</p>
  <ol style="margin:0 0 8px;padding-left:20px"><li>Find the octet the prefix lands in (/25–/30 → 4th, /17–/24 → 3rd).</li><li>Block size = <b>256 − mask value</b> in that octet.</li><li>Count up in blocks; the address sits in the block below the next multiple.</li><li>VLSM: hosts + 2, round up to a power of 2, place <b>largest first</b>.</li></ol>
  <p class="sub" style="margin:0;font-size:13px">Right answers move on instantly. A miss shows the worked answer (the clock keeps running), so press Enter to continue. 3rd-octet prefixes join after 5 correct. Missed questions are listed at the end.</p></div>
  <div class="row"><button class="btn" onclick="sprintStart()">Start sprint →</button></div>`;
  keyHandler=e=>{if(e.key==="Enter")sprintStart()}}
function sprintStart(){stopTimer();spStop();SP={end:Date.now()+SP_SECS*1000,n:0,ok:0,combo:0,maxCombo:0,miss:[],over:false};spNext();
  spId=setInterval(()=>{const bar=document.getElementById("sptbar");if(!bar||!SP){spStop();return}const left=SP.end-Date.now();
    bar.style.width=Math.max(0,left/(SP_SECS*1000)*100)+"%";const tl=document.getElementById("sptleft");if(tl)tl.textContent=Math.max(0,Math.ceil(left/1000))+"s";if(left<=0)sprintEnd()},100)}
function spNext(){if(!SP||SP.over)return;if(Date.now()>=SP.end)return sprintEnd();SP.q=spGen(SP.ok>=5?1:0);SP.wait=false;const left=Math.max(0,SP.end-Date.now());
  app.innerHTML=`<div class="topline"><button class="back" onclick="spStop();sprintIntro()">✕ Quit</button><span class="tag">${SP.q.cat}</span><span class="counter">Score ${SP.ok} · Combo ${SP.combo}</span></div>
  <div class="timer"><i id="sptbar" style="width:${left/(SP_SECS*1000)*100}%"></i></div><div class="tleft" id="sptleft">${Math.ceil(left/1000)}s</div>
  <div class="card"><div class="prompt" style="margin-bottom:6px">${SP.q.prompt}</div>
  <div class="row"><input class="ans" id="spin" placeholder="${SP.q.ph}" autocomplete="off" spellcheck="false" inputmode="${SP.q.t==="vcarve"?"text":"decimal"}">
  <button class="btn" id="spbtn" onclick="spCheck()">Enter</button><button class="btn ghost" id="spskip" onclick="spCheck(true)">Skip</button></div><div id="spafter"></div></div>`;
  const inp=document.getElementById("spin");if(inp)inp.focus();
  keyHandler=e=>{if(e.key==="Enter"){if(SP&&SP.wait)spNext();else spCheck()}}}
function spSame(raw,ans){const r=norm(raw),a=ans.replace(/^\//,"");if(r===a)return true;
  const ipn=s=>s.split(".").map(Number).join(".");
  if(a.includes("/")){const [x,y,extra]=r.split("/"),[ax,ay]=a.split("/");return extra===undefined&&!!y&&/^\d+$/.test(y)&&/^\d+(\.\d+){3}$/.test(x)&&ipn(x)===ax&&+y===+ay}
  return /^\d+(\.\d+){3}$/.test(r)&&ipn(r)===a}
function spCheck(skip){if(!SP||SP.wait||SP.over)return;if(Date.now()>=SP.end)return sprintEnd();const inp=document.getElementById("spin"),raw=inp?inp.value:"";if(!skip&&!raw.trim())return;
  const q=SP.q,ok=!skip&&spSame(raw,q.ans);SP.n++;SPX.score(ok);
  if(ok){SP.ok++;SP.combo++;SP.maxCombo=Math.max(SP.maxCombo,SP.combo);SPX.good();if(SP.combo%10===0&&typeof confetti==="function")confetti(60);spNext();return}
  SP.combo=0;SP.wait=true;SPX.bad();SP.miss.push({q,raw:skip?"(skipped)":raw});
  if(inp)inp.disabled=true;["spbtn","spskip"].forEach(id=>{const b=document.getElementById(id);if(b)b.style.display="none"});
  const shown=(q.t==="vsize"?"/":"")+q.ans;
  document.getElementById("spafter").innerHTML=`<div class="fb no"><b class="v">${skip?"Skipped":"Not quite"}. Answer: <span class="mono">${shown}</span></b><p style="margin:6px 0 0">${q.ex}</p></div>
  <div class="row"><button class="btn" onclick="spNext()">Next →</button><span class="sub" style="margin:0;font-size:13px">or press Enter · clock is running</span></div>`}
function sprintEnd(){if(!SP||SP.over)return;spStop();SP.over=true;keyHandler=null;window.scrollTo(0,0);
  const best=SP.ok>(S.spBest||0);if(best)S.spBest=SP.ok;SPX.done();if(best&&SP.ok>0&&typeof confetti==="function")confetti(120);
  const acc=SP.n?Math.round(SP.ok/SP.n*100):0;
  app.innerHTML=`<div class="topline"><button class="back" onclick="${SPX.back}">← Labs</button><span class="tag">Subnet Sprint</span><span class="counter">Best ${S.spBest||0}</span></div>
  <h1>⏱️ Time!</h1>
  <div class="card"><p style="margin:0;font-size:18px"><b>${SP.ok}</b> correct in ${SP_SECS}s${best?" · <b>new best!</b>":""}</p>
  <p class="sub" style="margin:6px 0 0">${SP.n} answered · ${acc}% accuracy · longest combo ${SP.maxCombo}</p></div>
  ${SP.miss.length?`<h3 style="margin:18px 0 6px">Review your misses</h3>${SP.miss.map(m=>`<div class="fb no"><div style="margin-bottom:4px">${m.q.prompt}</div>
    <div class="mono" style="font-size:13px">You: ${spEsc(m.raw)} · Answer: ${(m.q.t==="vsize"?"/":"")+m.q.ans}</div><p style="margin:6px 0 0;font-size:14px">${m.q.ex}</p></div>`).join("")}`
   :`<div class="fb"><b class="v">No misses. Clean run!</b></div>`}
  <div class="row" style="margin-top:14px"><button class="btn" onclick="sprintStart()">Sprint again →</button><button class="btn ghost" onclick="${SPX.back}">Labs</button></div>`;
  keyHandler=e=>{if(e.key==="Enter")sprintStart()}}
