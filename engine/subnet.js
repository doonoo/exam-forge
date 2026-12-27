/* =====================================================================
   SUBNETTING — the typed-answer IPv4 trainer, the VLSM planner, and the pictures that
   explain an answer. Turned on per exam with EXAM.subnet=true.
   ===================================================================== */

/* ---------- the math ---------- */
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
const NTH=["1st","2nd","3rd","4th"];
function norm(s){return s.trim().replace(/\s+/g,"").replace(/^\//,"").replace(/,/g,"")}
/* what the block-size method needs for one address: the octet the prefix stops in, its mask value, the block and where it starts */
function octOf(ipI,p){const c=calc(ipI,p),o=Math.ceil(p/8)-1,sh=24-8*o,mo=(c.m>>>sh)&255,bl=256-mo,v=(ipI>>>sh)&255,lo=Math.floor(v/bl)*bl;return {c,o,nth:NTH[o],mo,bl,v,lo,hi:lo+bl-1}}

/* ---------- the pictures ---------- */
/* the address as 32 bits: network bits filled, host bits open */
function bitsHtml(ipI,p){const at=Math.ceil(p/8)-1;return `<div class="bits" role="img" aria-label="${p} network bits, then ${32-p} host bits">${[0,1,2,3].map(o=>`<div class="bo ${o===at?"on":""}"><span>${Array.from({length:8},(_,b)=>{const k=o*8+b;return `<i class="${k<p?"n":"h"}">${(ipI>>>(31-k))&1}</i>`}).join("")}</span><b>${(ipI>>>(24-8*o))&255}</b></div>`).join("")}</div>`}
/* the interesting octet cut into blocks, with the block the address falls in. open: don't show yet which one that is */
function blocksHtml(ipI,p,open){const {nth,bl,v,lo,hi}=octOf(ipI,p),n=256/bl,k=lo/bl,from=n<=8?0:open?0:clamp(k-3,0,n-7),to=n<=8?n:from+7,B=[];
  for(let j=from;j<to;j++)B.push(`<span class="${!open&&j===k?"on":""}"><b>${j*bl}</b>${!open&&j===k&&v!==lo?`<small>${v}</small>`:""}</span>`);
  return `<div class="steps8" role="img" aria-label="The ${nth} octet in steps of ${bl}${open?"":`: ${v} falls in the block from ${lo} to ${hi}`}">${from?'<i>…</i>':""}${B.join("")}${to<n?'<i>…</i>':""}</div><p class="note">The ${nth} octet in steps of ${bl}. ${open?`Which block holds ${v}?`:`${v} falls in the block that starts at ${lo} and ends at ${hi}.`}</p>`}
/* a /24 filled with subnets. rows: [{at, size, bad, l}] */
const barHtml=(rows,label)=>`<div class="swbar" role="img" aria-label="${label||"The block"}">${rows.map(r=>`<div class="c${r.i%4} ${r.bad?"bad":""}" style="left:${r.at/2.56}%;width:${r.size/2.56}%">${r.size>=32?r.l:""}</div>`).join("")}</div><div class="swbar-n"><span>.0</span><span>.64</span><span>.128</span><span>.192</span><span>.255</span></div>`;

/* ---------- the trainer ---------- */
const SN_P=[18,19,20,21,22,23,25,25,26,26,27,27,27,28,28,28,29,29,30],SN_E=[25,26,26,27,27,28,28,29,30];
const SN_T={all:["Everything",["net","net","bc","bc","first","last","hosts","mask","cidr","need"]],id:["Network and broadcast",["net","bc"]],range:["First and last host",["first","last"]],mask:["Masks and prefixes",["mask","cidr"]],size:["How many hosts",["hosts","need"]]};
let SNF={t:"all",easy:false};
function genSubnet(kind,easy){
  const t=pick(SN_T[kind||"all"][1]),lo=easy?24:8;
  if(t==="mask"){const p=rr(lo,30);return {t,p,prompt:`Write <b>/${p}</b> as a dotted-decimal subnet mask.`,ans:i2ip(maskOf(p)),ph:"255.255.255.0"}}
  if(t==="cidr"){const p=rr(lo,30);return {t,p,prompt:`What CIDR prefix equals <b>${i2ip(maskOf(p))}</b>?`,ans:String(p),ph:"/24"}}
  if(t==="hosts"){const p=rr(easy?24:16,30);return {t,p,prompt:`How many <b>usable hosts</b> are in a <b>/${p}</b> subnet?`,ans:String(Math.pow(2,32-p)-2),ph:"a number"}}
  if(t==="need"){const n=pick([rr(3,14),rr(15,60),rr(61,250)].concat(easy?[]:[rr(251,1000),rr(1001,4000)]));let p=30;while(Math.pow(2,32-p)-2<n)p--;
    return {t,p,n,prompt:`A VLAN needs <b>${n}</b> hosts. What's the <b>longest prefix</b> (smallest subnet) that fits?`,ans:String(p),ph:"/26"}}
  const a=randIp(),p=pick(easy?SN_E:SN_P),ipI=ip2i(a),c=calc(ipI,p);
  const lab={net:"network address",bc:"broadcast address",first:"first usable host",last:"last usable host"}[t];
  return {t,p,ipI,c,a:a.join("."),prompt:`What is the <b>${lab}</b> for <b>${a.join(".")}/${p}</b>?`,ans:i2ip({net:c.net,bc:c.bc,first:c.first,last:c.last}[t]),ph:"an IP address"}}
/* how to work a problem out, one line at a time */
function snSteps(q){const p=q.p,h=32-p,all=Math.pow(2,h),nf=n=>n.toLocaleString();
  if(q.c){const {o,nth,mo,bl,v,lo,hi}=octOf(q.ipI,p),c=q.c;
    return [`/${p} covers ${o?`the first ${o===1?"octet":o+" octets"} and `:""}${p-8*o} bits of the ${nth}. That's the octet you work in.`,`The mask value there is ${mo}, so the block size is 256 − ${mo} = <b>${bl}</b>.`,`Count up in steps of ${bl}. ${v} falls in the block that starts at <b>${lo}</b>, so the network address is ${i2ip(c.net)}.`].concat(
     q.t==="net"?[]:q.t==="first"?[`The first usable host is one above the network address: <b>${i2ip(c.first)}</b>.`]:[`The next subnet starts at ${i2ip((c.bc+1)>>>0)}, and the broadcast is one address before it: <b>${i2ip(c.bc)}</b>.`].concat(q.t==="last"?[`The last usable host is one below the broadcast: <b>${i2ip(c.last)}</b>.`]:[]))}
  if(q.t==="mask"||q.t==="cidr"){const f=Math.floor(p/8),r=p%8,vals=[128,64,32,16,8,4,2,1].slice(0,r);
    return q.t==="mask"?[`Every full 8 bits give 255. /${p} has ${f} full ${f===1?"octet":"octets"}${r?` and ${r} bits left over`:""}.`,r?`Add the left-over bits from the left: ${vals.join(" + ")} = <b>${vals.reduce((a,b)=>a+b,0)}</b>.`:`Nothing is left over, so the rest is 0.`,`The mask is <b>${i2ip(maskOf(p))}</b>.`]
     :[`Every 255 is 8 bits. There ${f===1?"is":"are"} ${f}, so that's ${f*8} bits.`,r?`${vals.reduce((a,b)=>a+b,0)} = ${vals.join(" + ")}, which is ${r} more ${r===1?"bit":"bits"}.`:`The rest is 0, which adds nothing.`,`${f*8} + ${r} = <b>/${p}</b>.`]}
  if(q.t==="hosts")return [`Host bits = 32 − ${p} = <b>${h}</b>.`,`2<sup>${h}</sup> = ${nf(all)} addresses.`,`Take away the network address and the broadcast: <b>${nf(all-2)}</b>.`];
  return [`${q.n} hosts and 2 for the network address and the broadcast make ${q.n+2}.`,`Round up to a power of 2: <b>${nf(all)}</b>, which is 2<sup>${h}</sup>.`,`32 − ${h} = <b>/${p}</b>. One size smaller, /${p+1}, holds only ${nf(all/2-2)} hosts.`]}
const snPic=q=>q.c?bitsHtml(q.ipI,q.p)+blocksHtml(q.ipI,q.p):"";
let sn=null;
function startSubnet(){sn={streak:0,n:0,ok:0,cheat:false};nextSubnet()}
function nextSubnet(){sn.q=genSubnet(SNF.t,SNF.easy);sn.done=false;sn.help=0;sn.ok1=null;snShow()}
function snShow(){const q=sn.q;
  focusView(`<div class="rh"><button class="ib" onclick="labList()" aria-label="Back to Labs">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>Subnetting Trainer</b><span>${sn.n?`${sn.ok} of ${sn.n} right`:""}</span></div><small class="nwstep">${SN_T[SNF.t][0]}${SNF.easy?", 4th octet only":""}${sn.streak>1?`, <b class="good">${sn.streak} in a row</b>`:""}</small></div><button class="ib" onclick="snSet()" aria-label="Choose what to practice" title="Choose what to practice">${ic("custom")}</button></div>
   <div class="prompt">${q.prompt}</div>
   <div class="typed"><input class="ans" id="snin" placeholder="${q.ph}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="decimal" aria-label="Your answer"><button class="btn" id="snbtn" onclick="checkSubnet()">Check</button></div>
   <div id="snafter" aria-live="polite">${snHelpHtml()}</div>
   <div class="row" id="snrow"><button class="btn ghost sm" id="snhelp" onclick="snHelp()">${ic("bulb")}${sn.help?"Next step":"Show me how"}</button><button class="btn ghost sm" onclick="toggleCheat()">${ic("list")}<span id="snch">${sn.cheat?"Hide":"Show"} the table</span></button></div>
   <div id="cheat">${sn.cheat?cheatHtml():""}</div>`,{nav:["labList"],scene:"study",keys:e=>{if(e.key==="Enter"){if(e.preventDefault)e.preventDefault();sn.done?nextSubnet():checkSubnet()}}});
  const e=document.getElementById("snin");if(e&&e.focus)e.focus({preventScroll:true})}
/* the method, one step at a time. The last step is the answer, so it stays hidden until you've answered */
function snHelp(){if(!sn||sn.done)return;sn.help=Math.min(sn.help+1,Math.max(1,snSteps(sn.q).length-1));put("snafter",snHelpHtml());put("snhelp",ic("bulb")+"Next step");const e=document.getElementById("snin");if(e&&e.focus)e.focus({preventScroll:true})}
const snHelpHtml=()=>{if(!sn.help)return "";const S1=snSteps(sn.q),last=sn.help>=S1.length-1;return `<section class="card hintc"><ol>${S1.slice(0,sn.help).map(x=>`<li>${x}</li>`).join("")}</ol>${sn.q.c&&sn.help>=2?blocksHtml(sn.q.ipI,sn.q.p,true):""}${last?'<p class="note">The last step is yours. With help an answer is worth 5 XP and doesn\'t add to your run.</p>':""}</section>`};
function snSet(){sheet("What do you want to practice?",`${chipSet(Object.entries(SN_T).map(([k,v])=>[k,v[0]]),k=>SNF.t===k,k=>`SNF.t='${k}';snSet()`)}${swToggle(SNF.easy,"SNF.easy=!SNF.easy;snSet()","Only the 4th octet","Prefixes /24 to /30. A good place to start.")}`,`<button class="btn" onclick="closeModal();nextSubnet()">Start</button>`)}
function cheatHtml(){return `<table class="cheat"><tr><th>Prefix</th><th>Mask ends in</th><th>Block</th><th>Usable hosts</th></tr>${[24,25,26,27,28,29,30].map(p=>`<tr><td>/${p}</td><td>.${maskOf(p)&255}</td><td>${256-(maskOf(p)&255)}</td><td>${Math.pow(2,32-p)-2}</td></tr>`).join("")}</table><p class="note">The same pattern repeats one octet to the left for /17 to /23: 128, 192, 224, 240, 248, 252 and 254 in the 3rd octet.</p>`}
function toggleCheat(){sn.cheat=!sn.cheat;put("cheat",sn.cheat?cheatHtml():"");put("snch",(sn.cheat?"Hide":"Show")+" the table")}
function checkSubnet(){
  if(!sn||sn.done)return;const raw=document.getElementById("snin").value;if(!raw.trim())return;
  const q=sn.q,r=norm(raw),v4=/^\d+(\.\d+){3}$/,ok=r===q.ans||(v4.test(r)&&v4.test(q.ans)&&r.split(".").map(Number).join(".")===q.ans),xp=ok?(sn.help?5:15):0;
  sn.done=true;sn.n++;if(ok){sn.ok++;if(!sn.help)sn.streak++;if(sn.streak>S.snBest)S.snBest=sn.streak;if(sn.streak>=10)award("sniper")}else sn.streak=0;
  record("1.7",ok);markActive();if(xp)addXp(xp);save();sfx(ok?"ok":"bad",ok?Math.min(sn.streak-1,12):0);if(ok&&sn.streak>0&&sn.streak%10===0)confetti(90);
  const e=document.getElementById("snin");e.disabled=true;put("snrow","");const b=document.getElementById("snbtn");if(b)b.hidden=true;
  const near=!ok&&q.c&&{[i2ip(q.c.net)]:"the network address",[i2ip(q.c.bc)]:"the broadcast",[i2ip(q.c.first)]:"the first usable host",[i2ip(q.c.last)]:"the last usable host",[i2ip((q.c.bc+1)>>>0)]:"where the next subnet starts"}[r];
  put("snafter",`<div class="vd ${ok?"ok":"no"}" role="status"><b>${ok?"Correct":"Not quite"}</b><span>${ok?`+${xp} XP`:`It's <b class="mono">${q.t==="cidr"||q.t==="need"?"/":""}${q.ans}</b>${near?`. You gave ${near}.`:""}`}</span></div>
   <section class="wk1"><ol>${snSteps(q).map(x=>`<li>${x}</li>`).join("")}</ol>${snPic(q)}${q.c?snTable(q):""}</section>
   <div class="actbar"><span class="hint">Press Enter for the next one</span><button class="btn" onclick="nextSubnet()">Next problem</button></div>`)}
const snTable=q=>`<dl class="facts">${[["net","Network",q.c.net],["first","First host",q.c.first],["last","Last host",q.c.last],["bc","Broadcast",q.c.bc],["","Mask",q.c.m]].map(([k,l,v])=>`<div class="${k&&q.t===k?"on":""}"><dt>${l}</dt><dd class="mono">${i2ip(v)}</dd></div>`).join("")}<div><dt>Usable hosts</dt><dd class="mono">${q.c.hosts.toLocaleString()}</dd></div></dl>`;

/* ---------- VLSM planner: carve a block into subnets, largest first ---------- */
let VL=null;
function vlsmBuild(){const base=pick([[192,168,rr(0,255)],[10,rr(0,255),rr(0,255)],[172,rr(16,31),rr(0,255)]]);
  const first=pick([25,26]);const rest=sample([26,27,28,29].filter(p=>p!==first),2).concat([30]);const ps=[first,...rest].sort((a,b)=>a-b);
  const hh=p=>Math.pow(2,32-p)-2;const names=shuffle(["Engineering","Sales","Warehouse","Guest Wi-Fi","Accounting","Security cameras","Voice phones"]);
  let off=0;const rows=ps.map((p,i)=>{const net=off;off+=Math.pow(2,32-p);const hosts=p===30?2:rr(hh(p+1)+1,hh(p));return {l:p===30?"Router-to-router WAN link":names[i],hosts,p,net}});return {base,rows}}
function vlsmStart(){VL={d:vlsmBuild(),in:[],done:false,res:null,tries:0,score:0};vlsmShow()}
const vlBase=()=>ip2i([...VL.d.base,0]),vlHosts=p=>Math.pow(2,32-p)-2;
/* what a row says right now: the two fields, the prefix and the offset in the block, null for what's missing */
const vlFrom=(vp,vn)=>{const p=/^\/\d+$/.test(vp)?+vp.slice(1):null,a=norm(vn).split("."),at=a.length===4&&a.every(x=>/^\d+$/.test(x)&&+x<=255)?ip2i(a.map(Number))-vlBase():null;return {vp,vn,p,at:at!=null&&at>=0&&at<256?at:null}};
const vlNow=i=>VL.in[i]||vlFrom("","");
function vlRead(i){const g=k=>{const e=document.getElementById(k+i);return String(e&&e.value||"").trim()};return VL.in[i]=vlFrom(g("vp"),g("vn"))}
/* the block fills up while you plan. Red: it overlaps another subnet, or can't start there */
function vlBar(rows){const L=rows.map((r,i)=>r.p!=null&&r.at!=null?{i,at:r.at,size:Math.min(256-r.at,Math.pow(2,32-r.p)),bad:r.at%Math.pow(2,32-r.p)!==0,l:"/"+r.p}:null).filter(Boolean);
  L.forEach(a=>L.forEach(b=>{if(a!==b&&a.at<b.at+b.size&&b.at<a.at+a.size)a.bad=true}));return barHtml(L,"The block with the subnets you placed")}
function vlLive(){put("vlbar",vlBar(VL.d.rows.map((r,i)=>vlRead(i))))}
function vlSay(r,x,i){/* what's wrong with a row, without giving the answer away */const bi=vlBase(),out=[];
  if(x.p==null)out.push("Choose a prefix.");else if(vlHosts(x.p)<r.hosts)out.push(`/${x.p} holds only ${vlHosts(x.p)} hosts.`);else if(x.p<r.p)out.push(`/${x.p} fits, but a smaller subnet would do.`);
  if(x.at==null)out.push(`Type a network ID inside ${i2ip(bi)}/24.`);else if(x.at!==r.net)out.push(i?`It should start right after the subnet before it ends.`:"The biggest subnet starts at the beginning of the block.");
  return out.join(" ")}
function vlsmShow(){const {rows}=VL.d,bi=vlBase(),R1=VL.res;
  focusView(`<div class="rh"><button class="ib" onclick="labList()" aria-label="Back to Labs">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>VLSM Subnet Planner</b><span>Best ${S.vlsmBest||0} of 4</span></div></div></div>
   <div class="prompt sm">You have <b class="mono">${i2ip(bi)}/24</b>. Give each group the <b>smallest prefix that fits</b>, largest group first, starting at the beginning of the block and leaving no gaps.</div>
   <div id="vlbar">${VL.show?vlBar(rows.map(r=>({p:r.p,at:r.net}))):vlBar(rows.map((r,i)=>vlNow(i)))}</div>
   <div class="vls">${rows.map((r,i)=>{const x=R1&&R1[i],v=vlNow(i),shut=VL.done||(x&&x.ok);return `<div class="vl ${x?x.ok?"ok":"no":""}"><div class="vl-t"><i class="c${i%4}"></i><b>${r.l}</b><span>${plural(r.hosts,"host")}</span></div>
     <select id="vp${i}" onchange="vlLive()" aria-label="Prefix for ${r.l}" ${shut?"disabled":""}><option value="">Prefix</option>${[24,25,26,27,28,29,30].map(p=>`<option ${v.vp==="/"+p?"selected":""}>/${p}</option>`).join("")}</select>
     <input class="ans" id="vn${i}" oninput="vlLive()" placeholder="Network ID" aria-label="Network ID for ${r.l}" autocomplete="off" spellcheck="false" inputmode="decimal" value="${esc(v.vn)}" ${shut?"disabled":""}>
     ${x?`<p>${x.ok||VL.show?`${ic(x.ok?"check":"x")}<span>${x.ok?"":`<b class="mono">${i2ip(bi+r.net)}/${r.p}</b>. `}${vlHosts(r.p)} usable hosts, ${i2ip(bi+r.net)} to ${i2ip(bi+r.net+Math.pow(2,32-r.p)-1)}</span>`:`${ic("x")}<span>${vlSay(r,x,i)}</span>`}</p>`:""}</div>`}).join("")}</div>
   ${R1?`<div class="vd ${VL.now===rows.length?"ok":"no"}" role="status"><b>${VL.now} of ${rows.length} right</b><span>${VL.tries>1?"":VL.score?`+${VL.score*5} XP`:""}</span></div>${VL.now<rows.length&&!VL.show?"":`<p class="note">The method: add 2 to the hosts, round up to a power of 2, and start each subnet right after the one before it.</p>`}`:""}
   <div class="actbar">${!VL.done?`<span class="hint"><button class="lk" onclick="swStart('plan')">Show me step by step</button></span><button class="btn" onclick="vlsmCheck()">Check the plan</button>`
    :VL.now<rows.length&&!VL.show?`<button class="btn ghost" onclick="VL.show=true;vlsmShow()">Show the plan</button><button class="btn" onclick="vlsmFix()">Fix the wrong rows</button>`:`<button class="btn ghost" onclick="labList()">All labs</button><button class="btn" onclick="vlsmStart()">New plan</button>`}</div>`,{nav:["labList"],scene:"study",stay:VL.tries>0})}
/* the first check of a plan counts; after that you can repair it as often as you like */
function vlsmCheck(){const {rows}=VL.d;if(VL.done)return;VL.res=rows.map((r,i)=>{const x=vlRead(i);return Object.assign({},x,{ok:x.p===r.p&&x.at===r.net})});VL.now=VL.res.filter(x=>x.ok).length;VL.done=true;VL.tries++;const full=VL.now===rows.length;
  if(VL.tries===1){VL.score=VL.now;record("1.7",full);if(VL.now)addXp(VL.now*5);if(VL.now>(S.vlsmBest||0))S.vlsmBest=VL.now;markActive();if(full){emit("lab",{id:"vlsm"});confetti(110)}save();hud()}
  sfx(full?"level":"bad");vlsmShow()}
function vlsmFix(){VL.done=false;vlsmShow()}
if(EXAM.subnet)ACH.push(["sniper","Subnet Sniper","10 subnetting answers in a row"]);

/* ---------- generated subnetting drills (multiple choice) mixed into practice drills ---------- */
function genSubnetMC(){const a=randIp(),p=pick([22,23,24,25,26,27,28,29,30]),ipI=ip2i(a),c=calc(ipI,p),t=pick(["net","bc","first","last","hosts","mask"]),q={t,p,ipI,c},blk=Math.pow(2,32-p);
  const lab={net:"network address",bc:"broadcast address",first:"first usable host",last:"last usable host",hosts:"number of usable hosts",mask:"subnet mask"}[t];let C,W;
  if(t==="hosts"){C=String(blk-2);W=[[blk,"That's every address in the block. The network address and the broadcast can't be given to a host."],[blk/2-2,`That's what a /${p+1} holds, half the size.`],[blk*2-2,`That's what a /${p-1} holds, twice the size.`],[blk-1,"Two addresses are reserved, not one: the network address and the broadcast."]]}
  else if(t==="mask"){C=i2ip(c.m);W=[p-1,p+1,p-2,p+2,p-3].filter(x=>x>=16&&x<=30).map(x=>[i2ip(maskOf(x)),`That's a /${x}. /${p} has ${Math.abs(p-x)} ${p>x?"more":"fewer"} network ${Math.abs(p-x)===1?"bit":"bits"}.`])}
  else{C=i2ip(c[t]);W=[[c.net,"That's the network address: the first address of the block, which names the subnet."],[c.bc,"That's the broadcast: the last address of the block."],[c.first,"That's the first usable host, one above the network address."],[c.last,"That's the last usable host, one below the broadcast."],[c.bc+1,"That's where the next subnet starts."],[c.net-1,"That's the broadcast of the subnet before this one."],[c.net-blk,"That's the subnet before this one."]].map(([x,w])=>[i2ip(x>>>0),w])}
  const seen=new Set([C]);W=W.map(([x,w])=>[String(x),w]).filter(([x])=>x!=="0"&&!seen.has(x)&&seen.add(x)).slice(0,3);
  return mk({key:"sn"+t+a.join(".")+"/"+p,obj:"1.7",prompt:`What is the <b>${lab}</b> for <b>${a.join(".")}/${p}</b>?`,c:C,w:W.map(x=>x[0]),ex:t==="hosts"?`Host bits = 32 − ${p} = ${32-p}. 2<sup>${32-p}</sup> = ${blk} addresses, minus the network address and the broadcast: <b>${blk-2}</b>.`:t==="mask"?`/${p} is ${p} ones and ${32-p} zeros: <b>${i2ip(c.m)}</b>.`:snSteps(q).join(" ")+bitsHtml(ipI,p)+blocksHtml(ipI,p),why:W.map(x=>x[1]),gen:true})}
