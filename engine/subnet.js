/* =====================================================================
   SUBNETTING — typed-answer IPv4 trainer and a VLSM planner (moved from the
   Network+ game). Turned on per exam with EXAM.subnet=true.
   ===================================================================== */

const i2ip=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");
const maskOf=p=>p===0?0:(0xFFFFFFFF<<(32-p))>>>0;
function randIp(){const r=Math.random();
  if(r<.4)return [10,rr(0,255),rr(0,255),rr(1,254)];
  if(r<.7)return [172,rr(16,31),rr(0,255),rr(1,254)];
  return [192,168,rr(0,255),rr(1,254)]}
const ip2i=a=>(a[0]*16777216+a[1]*65536+a[2]*256+a[3])>>>0;
function calc(ipI,p){const m=maskOf(p);const net=(ipI&m)>>>0;const bc=(net|(~m>>>0))>>>0;
  return {m,net,bc,first:net+1,last:bc-1,hosts:Math.pow(2,32-p)-2}}
function explainBlock(ipI,p){
  const c=calc(ipI,p);const idx=Math.ceil(p/8)-1;const sh=24-8*idx;
  const mo=(c.m>>>sh)&255;const block=256-mo;const io=(ipI>>>sh)&255;const lo=Math.floor(io/block)*block;
  const names=["1st","2nd","3rd","4th"];
  return `/${p} = mask <span class="mono">${i2ip(c.m)}</span>. The interesting octet is the ${names[idx]} (mask value ${mo}), so the block size is 256 − ${mo} = <b>${block}</b>. `+
   `${io} falls in the ${lo}–${lo+block-1} block of that octet. Usable hosts = 2<sup>${32-p}</sup> − 2 = ${c.hosts.toLocaleString()}.`;
}
const SN_P=[18,19,20,21,22,23,25,25,26,26,27,27,27,28,28,28,29,29,30];
function genSubnet(){
  const t=pick(["net","net","bc","bc","first","last","hosts","mask","cidr","need"]);
  if(t==="mask"){const p=rr(8,30);return {t,p,prompt:`Write <b>/${p}</b> as a dotted-decimal subnet mask.`,ans:i2ip(maskOf(p)),ph:"e.g. 255.255.255.0"}}
  if(t==="cidr"){const p=rr(8,30);return {t,p,prompt:`What CIDR prefix equals <b>${i2ip(maskOf(p))}</b>?`,ans:String(p),ph:"e.g. /24"}}
  if(t==="hosts"){const p=rr(16,30);return {t,p,prompt:`How many <b>usable hosts</b> are in a <b>/${p}</b> subnet?`,ans:String(Math.pow(2,32-p)-2),ph:"number"}}
  if(t==="need"){const n=pick([rr(3,14),rr(15,60),rr(61,250),rr(251,1000),rr(1001,4000)]);let p=30;while(Math.pow(2,32-p)-2<n)p--;
    return {t,p,n,prompt:`A VLAN needs <b>${n}</b> hosts. What's the <b>longest prefix</b> (smallest subnet) that fits?`,ans:String(p),ph:"e.g. /26"}}
  const a=randIp(),p=pick(SN_P),ipI=ip2i(a),c=calc(ipI,p);
  const lab={net:"network address",bc:"broadcast address",first:"first usable host",last:"last usable host"}[t];
  const ans={net:c.net,bc:c.bc,first:c.first,last:c.last}[t];
  return {t,p,ipI,c,prompt:`What is the <b>${lab}</b> for <b>${a.join(".")}/${p}</b>?`,ans:i2ip(ans),ph:"e.g. 10.0.0.0"};
}
let sn=null;
function startSubnet(){sn={streak:0,n:0,ok:0,cheat:false};nextSubnet()}
function nextSubnet(){
  stopTimer();window.scrollTo(0,0);sn.q=genSubnet();sn.done=false;
  app.innerHTML=`<div class="topline"><button class="back" onclick="labsHub()">← Labs</button>
    <span class="tag">Networking Concepts · IPv4</span><span class="counter">Streak ${sn.streak} · ${sn.ok}/${sn.n}</span></div>
    <div class="card"><div class="prompt" style="margin-bottom:6px">${sn.q.prompt}</div>
    <div class="row"><input class="ans" id="snin" placeholder="${sn.q.ph}" autocomplete="off" spellcheck="false" inputmode="decimal">
    <button class="btn" id="snbtn" onclick="checkSubnet()">Check</button></div>
    <div id="snafter"></div></div>
    <div class="row"><button class="toggle" onclick="toggleCheat()">${sn.cheat?"Hide":"Show"} cheat sheet</button></div>
    <div id="cheat">${sn.cheat?cheatHtml():""}</div>`;
  const inp=document.getElementById("snin");inp.focus();
  keyHandler=e=>{if(e.key==="Enter"){if(sn.done)nextSubnet();else checkSubnet()}};
}
function cheatHtml(){
  const rows=[25,26,27,28,29,30].map(p=>`<tr><td>/${p}</td><td>${i2ip(maskOf(p))}</td><td>${256-((maskOf(p))&255)}</td><td>${Math.pow(2,32-p)-2}</td></tr>`).join("");
  return `<div class="card" style="margin-top:10px"><table class="cheat"><tr><th>CIDR</th><th>Mask</th><th>Block</th><th>Hosts</th></tr>${rows}</table>
  <p class="sub" style="margin-top:10px;font-size:13px">Same pattern one octet up: /17–/24 use 128, 192, 224, 240, 248, 252, 254, 255 in the 3rd octet. Hosts = 2<sup>host bits</sup> − 2.</p></div>`;
}
function toggleCheat(){sn.cheat=!sn.cheat;document.getElementById("cheat").innerHTML=sn.cheat?cheatHtml():"";
  document.querySelector(".toggle").textContent=(sn.cheat?"Hide":"Show")+" cheat sheet"}
function norm(s){return s.trim().replace(/\s+/g,"").replace(/^\//,"").replace(/,/g,"")}
function checkSubnet(){
  if(sn.done)return;const raw=document.getElementById("snin").value;if(!raw.trim())return;
  const q=sn.q;let ok=norm(raw)===q.ans;
  if(!ok&&/^\d+(\.\d+){3}$/.test(norm(raw))&&/^\d+(\.\d+){3}$/.test(q.ans)){ok=norm(raw).split(".").map(Number).join(".")===q.ans}
  sn.done=true;sn.n++;if(ok){qev("subnet");sn.ok++;sn.streak++;if(sn.streak>S.snBest)S.snBest=sn.streak;if(sn.streak>=10)award("sniper")}else sn.streak=0;
  (record("1.7",ok),addXp(ok?15:0));sfx(ok?"ok":"bad",ok?Math.min(sn.streak-1,12):0);if(ok&&sn.streak>0&&sn.streak%10===0)confetti(90);
  document.getElementById("snin").disabled=true;document.getElementById("snbtn").style.display="none";
  let ex="";
  if(q.c){
    const hl=k=>q.t===k?' class="hl"':"";
    ex=`<p style="margin:6px 0 0">${explainBlock(q.ipI,q.p)}</p>
    <table class="sn"><tr${hl("net")}><td>Network</td><td>${i2ip(q.c.net)}</td></tr><tr${hl("first")}><td>First usable</td><td>${i2ip(q.c.first)}</td></tr>
    <tr${hl("last")}><td>Last usable</td><td>${i2ip(q.c.last)}</td></tr><tr${hl("bc")}><td>Broadcast</td><td>${i2ip(q.c.bc)}</td></tr>
    <tr><td>Mask</td><td>${i2ip(q.c.m)}</td></tr><tr><td>Usable hosts</td><td>${q.c.hosts.toLocaleString()}</td></tr></table>`;
  }else if(q.t==="mask"||q.t==="cidr"){
    ex=`<p style="margin:6px 0 0">/${q.p} means ${q.p} ones followed by ${32-q.p} zeros: <span class="mono">${i2ip(maskOf(q.p))}</span>.</p>`;
  }else if(q.t==="hosts"){
    ex=`<p style="margin:6px 0 0">32 − ${q.p} = ${32-q.p} host bits. 2<sup>${32-q.p}</sup> − 2 = <b>${(Math.pow(2,32-q.p)-2).toLocaleString()}</b> (subtract the network and broadcast addresses).</p>`;
  }else if(q.t==="need"){
    const h=Math.pow(2,32-q.p)-2,h2=Math.pow(2,32-(q.p+1))-2;
    ex=`<p style="margin:6px 0 0">/${q.p} gives ${h.toLocaleString()} usable hosts, which covers ${q.n}. /${q.p+1} only gives ${h2.toLocaleString()}, which is too few.</p>`;
  }
  document.getElementById("snafter").innerHTML=`<div class="fb ${ok?"":"no"}"><b class="v">${ok?"Correct! +15 XP":`Not quite. Answer: <span class="mono">${q.t==="cidr"||q.t==="need"?"/"+q.ans:q.ans}</span>`}</b>${ex}</div>
   <div class="row"><button class="btn" onclick="nextSubnet()">Next problem →</button><span class="sub" style="margin:0;font-size:13px">or press Enter</span></div>`;
}


/* ---------- VLSM planner: carve a block into subnets, largest first ---------- */
let VL=null;
function vlsmBuild(){const base=pick([[192,168,rr(0,255)],[10,rr(0,255),rr(0,255)],[172,rr(16,31),rr(0,255)]]);
  const first=pick([25,26]);const rest=sample([26,27,28,29].filter(p=>p!==first),2).concat([30]);const ps=[first,...rest].sort((a,b)=>a-b);
  const hh=p=>Math.pow(2,32-p)-2;const names=shuffle(["Engineering","Sales","Warehouse","Guest Wi-Fi","Accounting","Security cameras","Voice phones"]);
  let off=0;const rows=ps.map((p,i)=>{const net=off;off+=Math.pow(2,32-p);const hosts=p===30?2:rr(hh(p+1)+1,hh(p));return {l:p===30?"Router-to-router WAN link":names[i],hosts,p,net}});return {base,rows}}
function vlsmStart(){stopTimer();keyHandler=null;window.scrollTo(0,0);VL={d:vlsmBuild(),done:false,res:null};vlsmShow()}
function vlsmShow(){const {base,rows}=VL.d,b=base.join(".")+".0",bi=ip2i([...base,0]);
  app.innerHTML=`<div class="topline"><button class="back" onclick="labList()">← Labs</button><span class="tag">Obj 1.7</span><span class="counter">Best ${S.vlsmBest||0}/4</span></div><h1>🧮 VLSM Subnet Planner</h1>
  <div class="card lesson"><p style="margin:0">You've been given <b class="mono">${b}/24</b>. Allocate the subnets <b>largest first</b>, starting at the beginning of the block with no gaps. For each one, choose the <b>smallest prefix that fits</b> and type its <b>network ID</b>.</p></div>
  <div class="simtab">${rows.map((r,i)=>{const res=VL.res&&VL.res[i];return `<div class="simrow"><div class="sl"><b>${r.l}</b><br><span class="sub" style="font-size:13px">${r.hosts} hosts needed</span></div><div class="sc" style="display:flex;gap:6px;flex-wrap:wrap">
    <select id="vp${i}" ${VL.done?"disabled":""}><option value="">Prefix…</option>${[24,25,26,27,28,29,30].map(p=>`<option ${res&&res.pp==="/"+p?"selected":""}>/${p}</option>`).join("")}</select>
    <input class="ans" id="vn${i}" placeholder="network ID" autocomplete="off" spellcheck="false" inputmode="decimal" style="flex:1;min-width:130px" value="${res?esc(res.nn):""}" ${VL.done?"disabled":""}>
    ${res?`<div style="width:100%;font-size:13px">${res.ok?"✅":"❌"} ${res.ok?"":"Answer: /"+r.p+" · "+i2ip(bi+r.net)+" · "}${Math.pow(2,32-r.p)-2} usable hosts, ${i2ip(bi+r.net)}–${i2ip(bi+r.net+Math.pow(2,32-r.p)-1)}</div>`:""}</div></div>`}).join("")}</div>
  ${VL.done?`<div class="fb ${VL.score===rows.length?"":"no"}"><b class="v">${VL.score}/${rows.length} subnets correct</b>Sort by size, give each the smallest prefix whose usable hosts (2<sup>host bits</sup> − 2) cover the need, and start each subnet right after the previous one's broadcast address.</div>
   <div class="row"><button class="btn" onclick="vlsmStart()">New plan →</button><button class="btn ghost" onclick="labList()">Labs</button></div>`
  :`<div class="row"><button class="btn" onclick="vlsmCheck()">Check plan</button></div>`}`}
function vlsmCheck(){const {base,rows}=VL.d,bi=ip2i([...base,0]);let sc=0;
  VL.res=rows.map((r,i)=>{const pp=(document.getElementById("vp"+i)||{}).value||"",nn=((document.getElementById("vn"+i)||{}).value||"").trim();const ok=pp==="/"+r.p&&norm(nn).split(".").map(Number).join(".")===i2ip(bi+r.net);if(ok)sc++;return {pp,nn,ok}});
  VL.done=true;VL.score=sc;record("1.7",sc===rows.length);if(sc)addXp(sc*5);if(sc>(S.vlsmBest||0))S.vlsmBest=sc;if(sc===rows.length){sfx("level");confetti()}else sfx("bad");markActive();save();hud();vlsmShow()}

/* ---------- engine glue ---------- */
{const _f=fresh;fresh=function(){return Object.assign(_f(),{snBest:0,vlsmBest:0})};if(S.snBest==null)S.snBest=0;}
if(EXAM.subnet){ACH.push(["sniper","Subnet Sniper","10 subnetting answers in a row"]);EXAM.refs=(EXAM.refs||[]);}

/* ---------- generated subnetting drills (multiple choice) mixed into practice drills ---------- */
function genSubnetMC(){const a=randIp(),p=pick([22,23,24,25,26,27,28,29,30]),ipI=ip2i(a),c=calc(ipI,p),t=pick(["net","bc","first","last","hosts","mask"]);
  const blk=Math.pow(2,32-p),lab={net:"network address",bc:"broadcast address",first:"first usable host",last:"last usable host",hosts:"number of usable hosts",mask:"subnet mask"}[t];
  let C,W;if(t==="hosts"){C=String(blk-2);W=[String(blk),String(blk/2-2),String(blk*2-2)]}
  else if(t==="mask"){C=i2ip(maskOf(p));W=[i2ip(maskOf(p-1)),i2ip(maskOf(p+1>32?30:p+1)),i2ip(maskOf(p===24?16:24))]}
  else{const v={net:c.net,bc:c.bc,first:c.first,last:c.last}[t];C=i2ip(v);const alt=[c.net,c.bc,c.first,c.last,c.net+blk,c.net-blk,c.bc+1,c.first-1].map(x=>i2ip(x>>>0)).filter(x=>x!==C);W=[...new Set(alt)].slice(0,3)}
  W=[...new Set(W)].filter(x=>x!==C).slice(0,3);while(W.length<3)W.push(i2ip((ipI+W.length*7+3)>>>0));
  return mk({key:"sn"+t+a.join(".")+"/"+p,obj:"1.7",prompt:`What is the <b>${lab}</b> for <b>${a.join(".")}/${p}</b>?`,c:C,w:W,ex:explainBlock(ipI,p)+` Network ${i2ip(c.net)}, first host ${i2ip(c.first)}, last host ${i2ip(c.last)}, broadcast ${i2ip(c.bc)}.`,why:W.map(()=>"Work out the block size from the mask, find the block the address falls in, then count from its network address."),gen:true})}
if(EXAM.subnet){const _gd=genDrill;genDrill=function(){return Math.random()<.3?genSubnetMC():_gd()}}
