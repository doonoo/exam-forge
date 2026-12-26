/* =====================================================================
   SUBNET SPRINT — 90 seconds of subnetting and VLSM questions, answered with the
   block-size method. Needs the subnet code (engine/subnet.js).
   ===================================================================== */
const SP_SECS=90;
function spBlockLine(p){const idx=Math.ceil(p/8)-1,mo=(maskOf(p)>>>(24-8*idx))&255,names=["1st","2nd","3rd","4th"];
  return `/${p} puts the interesting octet in the ${names[idx]} (mask value ${mo}), so the block size is 256 − ${mo} = <b>${256-mo}</b>.`}
/* level 0: 4th-octet prefixes only; level 1 (after 5 correct): 3rd-octet prefixes too */
function spGen(lvl){
  const P4=[25,26,27,28,29,30],P3=[17,18,19,20,21,22,23];const pp=()=>lvl&&Math.random()<.4?pick(P3):pick(P4);
  const t=pick(["block","block","mask","net","net","bc","bc","hosts","vsize","vsize","vnext","vnext","vcarve"]);
  if(t==="block"){const p=pp();const idx=Math.ceil(p/8)-1,mo=(maskOf(p)>>>(24-8*idx))&255;
    return {t,cat:"Block size",prompt:`What is the <b>block size</b> (magic number) of a <b>/${p}</b>?`,ans:String(256-mo),ph:"number",ex:spBlockLine(p)}}
  if(t==="mask"){const p=pp();return {t,cat:"Mask",prompt:`Write <b>/${p}</b> as a dotted-decimal mask.`,ans:i2ip(maskOf(p)),ph:"255.255.255.0",
    ex:`/${p} = ${p} ones then ${32-p} zeros = <span class="mono">${i2ip(maskOf(p))}</span>. ${spBlockLine(p)}`}}
  if(t==="hosts"){const p=pp(),h=Math.pow(2,32-p)-2;return {t,cat:"Hosts",prompt:`How many <b>usable hosts</b> in a <b>/${p}</b>?`,ans:String(h),ph:"number",
    ex:`32 − ${p} = ${32-p} host bits. 2<sup>${32-p}</sup> − 2 = <b>${h.toLocaleString()}</b> (drop the network and broadcast addresses).`}}
  if(t==="net"||t==="bc"){const a=randIp(),p=pp(),ipI=ip2i(a),c=calc(ipI,p);
    return {t,cat:t==="net"?"Network ID":"Broadcast",prompt:`<b>${t==="net"?"Network address":"Broadcast address"}</b> of <b>${a.join(".")}/${p}</b>?`,ans:i2ip(t==="net"?c.net:c.bc),ph:"an IP address",pic:blocksHtml(ipI,p),
      ex:`${explainBlock(ipI,p)} Network <span class="mono">${i2ip(c.net)}</span>, broadcast <span class="mono">${i2ip(c.bc)}</span> (one less than the next block).`}}
  if(t==="vsize"){const n=pick([rr(3,6),rr(7,14),rr(15,30),rr(31,62),rr(63,126),rr(127,254),...(lvl?[rr(255,510),rr(511,1022)]:[])]);
    let b=4;while(b-2<n)b*=2;const p=32-Math.log2(b);
    return {t,cat:"VLSM sizing",prompt:`VLSM: a subnet needs <b>${n}</b> hosts. Smallest prefix that fits?`,ans:String(p),ph:"/26",
      ex:`${n} hosts + 2 (network and broadcast) = ${n+2}, rounded up to a power of 2 = <b>${b}</b> addresses. ${b} = 2<sup>${32-p}</sup>, so 32 − ${32-p} = <b>/${p}</b>.`}}
  const base=pick([[192,168,rr(0,255)],[10,rr(0,255),rr(0,255)],[172,rr(16,31),rr(0,255)]]),bi=ip2i([...base,0]);
  if(t==="vnext"){const p=pick([25,26,26,27,27,28,29,30]),blk=Math.pow(2,32-p),k=rr(0,256/blk-2),net=bi+k*blk;
    return {t,cat:"VLSM next block",prompt:`VLSM: the last subnet handed out is <b>${i2ip(net)}/${p}</b>. Where does the <b>next subnet</b> start?`,ans:i2ip(net+blk),ph:"network ID",
      ex:`A /${p} is a block of <b>${blk}</b>. It runs from ${i2ip(net)} to ${i2ip(net+blk-1)}, so the next one starts at ${k*blk} + ${blk} = <b>${i2ip(net+blk)}</b>.`}}
  /* vcarve: largest-first plan, ask for the 2nd or 3rd allocation as network/prefix */
  const first=pick([25,26]),ps=[first,...[26,27,28].filter(x=>x>first&&Math.random()<.8),30].slice(0,3);
  const hh=p=>Math.pow(2,32-p)-2,need=ps.map(p=>p===30?2:rr(hh(p+1)+1,hh(p)));let off=0;const nets=ps.map(p=>{const o=off;off+=Math.pow(2,32-p);return o});
  const i=ps.length-1,shown=ps.slice(0,i).map((p,j)=>`${need[j]} hosts in <span class="mono">${i2ip(bi+nets[j])}/${p}</span>`).join(", ");
  return {t,cat:"VLSM carve",prompt:`VLSM in <b>${i2ip(bi)}/24</b>, largest first. Already placed: ${shown}. Next: <b>${need[i]} hosts</b>. Answer as <span class="mono">network/prefix</span>.`,
    ans:`${i2ip(bi+nets[i])}/${ps[i]}`,ph:"192.168.1.128/26",
    ex:`${need[i]} + 2 = ${need[i]+2}, rounded up to ${Math.pow(2,32-ps[i])}, is <b>/${ps[i]}</b>. The previous block ends at ${i2ip(bi+nets[i]-1)}, so this one starts at <b>${i2ip(bi+nets[i])}</b>.`}
}
let SP=null,spId=null;
function spStop(){if(spId){clearInterval(spId);spId=null}}
on("stop",spStop);
const spScore=ok=>{markActive();record("1.7",ok);if(ok)addXp(5);else save()};
function sprintIntro(){const b=S.spBest||0;
  view(`${pageHead("Subnet Sprint",`${SP_SECS} seconds. Answer as many subnetting and VLSM questions as you can.`,{back:["Labs","labList()"]})}
   <div class="res"><div class="res-n"><b class="big num">${b}</b><span>${b?"your best":"no score yet"}</span></div></div>
   <h2>Every question falls to the block-size method</h2><div class="lesson"><ol><li>Find the octet the prefix stops in: /25 to /30 is the 4th, /17 to /24 the 3rd.</li><li>Block size = <b>256 − the mask value</b> in that octet.</li><li>Count up in blocks. The address sits in the block that starts at or just below it.</li><li>VLSM: hosts + 2, round up to a power of 2, place the <b>largest first</b>.</li></ol></div>
   <p class="note">A right answer moves on at once. A miss shows how it's worked out while the clock keeps running, so press Enter to go on. Prefixes in the 3rd octet join in after 5 right answers.</p>
   <div class="actbar"><button class="btn" onclick="sprintStart()">Start the clock</button></div>`,{tab:"labs",nav:["labList"],keys:e=>{if(e.key==="Enter")sprintStart()}})}
function sprintStart(){stopTimer();SP={end:Date.now()+SP_SECS*1000,n:0,ok:0,combo:0,maxCombo:0,miss:[],over:false};spNext();
  spId=setInterval(()=>{const bar=document.getElementById("tbar");if(!bar||!SP){spStop();return}const left=SP.end-Date.now();
    bar.style.width=Math.max(0,left/(SP_SECS*1000)*100)+"%";if(bar.classList)bar.classList.toggle("low",left<15000);const t=document.getElementById("sptleft");if(t)t.textContent=mmss(Math.max(0,Math.ceil(left/1000)));if(left<=0)sprintEnd()},100)}
function spNext(){if(!SP||SP.over)return;if(Date.now()>=SP.end)return sprintEnd();SP.q=spGen(SP.ok>=5?1:0);SP.wait=false;const left=Math.max(0,SP.end-Date.now()),r=rankOf(SP.combo);
  focusView(`<div class="rh"><button class="ib" onclick="sprintIntro()" aria-label="Stop the sprint">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>Subnet Sprint</b><span>${SP.q.cat}</span></div><div class="timer"><i id="tbar" style="width:${left/(SP_SECS*1000)*100}%"></i></div></div><b class="rh-s num" id="sptleft">${mmss(Math.ceil(left/1000))}</b></div>
   <div class="spn"><span><b class="num">${SP.ok}</b> right</span><span class="${SP.combo>=5?"hot":""}"><b class="num">${SP.combo}</b> in a row</span></div>
   <div class="prompt">${SP.q.prompt}</div>
   <div class="typed"><input class="ans" id="spin" placeholder="${SP.q.ph}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="${SP.q.t==="vcarve"?"text":"decimal"}" aria-label="Your answer"><button class="btn" id="spbtn" onclick="spCheck()">Enter</button><button class="btn ghost" id="spskip" onclick="spCheck(true)">Skip</button></div>
   <div id="spafter" aria-live="polite"></div>`,{live:true,nav:["labList"],scene:"rapid",keys:e=>{if(e.key==="Enter"){if(e.preventDefault)e.preventDefault();SP&&SP.wait?spNext():spCheck()}}});
  const e=document.getElementById("spin");if(e&&e.focus)e.focus({preventScroll:true})}
function spSame(raw,ans){const r=norm(raw),a=ans.replace(/^\//,"");if(r===a)return true;
  const ipn=s=>s.split(".").map(Number).join(".");
  if(a.includes("/")){const [x,y,extra]=r.split("/"),[ax,ay]=a.split("/");return extra===undefined&&!!y&&/^\d+$/.test(y)&&/^\d+(\.\d+){3}$/.test(x)&&ipn(x)===ax&&+y===+ay}
  return /^\d+(\.\d+){3}$/.test(r)&&ipn(r)===a}
const spShown=q=>(q.t==="vsize"?"/":"")+q.ans;
function spCheck(skip){if(!SP||SP.wait||SP.over)return;if(Date.now()>=SP.end)return sprintEnd();const e=document.getElementById("spin"),raw=e?e.value:"";if(!skip&&!raw.trim())return;
  const q=SP.q,ok=!skip&&spSame(raw,q.ans);SP.n++;spScore(ok);
  if(ok){SP.ok++;SP.combo++;SP.maxCombo=Math.max(SP.maxCombo,SP.combo);sfx("ok",Math.min(SP.combo-1,12));if(SP.combo%10===0)confetti(60);spNext();return}
  SP.combo=0;SP.wait=true;sfx("bad");SP.miss.push({q,raw:skip?"":raw});
  if(e)e.disabled=true;["spbtn","spskip"].forEach(id=>{const b=document.getElementById(id);if(b)b.hidden=true});
  put("spafter",`<div class="vd no" role="status"><b>${skip?"Skipped":"Not quite"}</b><span>It's <b class="mono">${spShown(q)}</b></span></div><p>${q.ex}</p>${q.pic||""}<div class="row"><button class="btn" onclick="spNext()">Next</button><span class="note">The clock is running. Enter goes on.</span></div>`)}
function sprintEnd(){if(!SP||SP.over)return;SP.over=true;stopTimer();
  const best=SP.ok>(S.spBest||0);if(best)S.spBest=SP.ok;if(SP.ok>=5)emit("lab",{id:"sprint"});save();hud();sfx(best?"level":"gameover");if(best&&SP.ok>0)confetti(120);
  focusView(`<div class="ph"><h1>Time!</h1><div class="ph-r"><button class="ib" onclick="labList()" aria-label="Back to Labs">${ic("x")}</button></div></div>
   <section class="res"><div class="res-n"><b class="big num">${SP.ok}</b><span>right in ${SP_SECS} seconds</span></div><p>${best&&SP.ok?"That's a new best.":`Your best is ${S.spBest||0}.`} ${SP.n?`${pct0(SP.ok,SP.n)}% of ${SP.n} answers, longest run ${SP.maxCombo}.`:""}</p><p class="res-x">+${SP.ok*5} XP</p></section>
   ${SP.miss.length?`<h2>What you missed</h2><div class="rvs">${SP.miss.map((m,i)=>`<details class="rv" ${i<3?"open":""}><summary><i class="led r"></i><span class="rv-q">${strip(m.q.prompt)}</span><span class="rv-o">${m.q.cat}</span></summary><div class="rv-b"><p>${m.raw?`You typed <b class="mono">${esc(m.raw)}</b>. `:"You skipped it. "}It's <b class="mono">${spShown(m.q)}</b>.</p><p>${m.q.ex}</p>${m.q.pic||""}</div></details>`).join("")}</div>`:SP.n?`<p class="lead">No misses. Clean run.</p>`:""}
   <div class="actbar"><button class="btn ghost" onclick="startSubnet()">Practice without the clock</button><button class="btn" onclick="sprintStart()">Sprint again</button></div>`,{nav:["labList"],scene:"home",keys:e=>{if(e.key==="Enter")sprintStart()}})}
