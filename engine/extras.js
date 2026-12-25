/* =====================================================================
   EXTRAS ported from the classic Network+ game, for every exam:
   - labs everywhere: Config Labs and the exam's own tickets are suggested
     after a miss, on results, in Coach and in Practice setup
   - drills: OSI layers (EXAM.osi), IP classes (EXAM.ipclass), and harder
     generated subnetting mixed into Boss and Mock (EXAM.subnet)
   - full port reference (EXAM.portInfo) in drills and Reference
   - +XP float by the rank, the packet background, checklist expand/collapse
   - more achievements
   ===================================================================== */

/* ---------- labs everywhere ---------- */
function labExtras(){const out=[];
  if(typeof CL_LABS!=="undefined")CL_LABS.forEach(x=>out.push({id:x.id,title:x.title,obj:x.obj,icon:"⌨️",pseudo:"cl"}));
  if(typeof NL_SCEN!=="undefined")NL_SCEN.forEach((x,i)=>out.push({id:"nl:"+i,title:x.title,obj:x.obj,icon:NW_LAB.ic,pseudo:"nl"}));
  if(typeof TBF_LABS!=="undefined")TBF_LABS.forEach(x=>out.push({id:"tbf:"+x.id,title:x.title,obj:x.obj,icon:x.icon||"🔥",pseudo:"tbf"}));return out}
{const _lf=labsFor;labsFor=function(o){return _lf(o).concat(labExtras().filter(L=>L.obj===o))};
 const _ld=labsForDom;labsForDom=function(d){return _ld(d).concat(labExtras().filter(L=>String(domOf(L.obj))===String(d)))};
 const _sl=startLab;startLab=function(id){const s=String(id);const m=/^nl:(\d+)$/.exec(s);if(m&&typeof nlStart==="function")return nlStart(+m[1]);if(s.startsWith("tbf:")&&typeof tbfStart==="function")return tbfStart(s.slice(4));return _sl(id)}}

/* ---------- drills ---------- */
function genOsi(){const O=EXAM.osi,it=pick(O.items),L=it[1],ls=sample([1,2,3,4,5,6,7].filter(x=>x!==L),3),nm=x=>`Layer ${x} – ${O.layers[x]}`;
  return mk({key:"os"+it[0],obj:"1.1",prompt:`Which OSI layer is most closely associated with <b>${it[0]}</b>?`,c:nm(L),w:ls.map(nm),
    ex:`<b>${it[0][0].toUpperCase()+it[0].slice(1)} → Layer ${L}.</b> Layer ${L} is ${O.desc[L]}<br><br><b>🎯 Memory aid:</b> Please Do Not Throw Sausage Pizza Away (layers 1→7). Keyword shortcut: bits → 1, MAC/frames → 2, IP/packets → 3, ports/segments → 4, encryption/formatting → 6.`,
    why:ls.map(x=>`Layer ${x} is ${O.desc[x]}`),gen:true})}
const IPCLASS={A:"1–126, default mask /8 (255.0.0.0), large unicast networks",B:"128–191, default mask /16 (255.255.0.0), medium unicast networks",C:"192–223, default mask /24 (255.255.255.0), small unicast networks",D:"224–239, reserved for multicast",E:"240–255, experimental/reserved"};
function genIpClass(){let o;do{o=rr(1,254)}while(o===127);const cl=o<=126?"A":o<=191?"B":o<=223?"C":o<=239?"D":"E",ip=`${o}.${rr(0,255)}.${rr(0,255)}.${rr(1,254)}`,others=sample(["A","B","C","D","E"].filter(x=>x!==cl),3);
  return mk({key:"ic"+cl+(o%7),obj:"1.7",prompt:`Which address class does <b>${ip}</b> belong to?`,c:"Class "+cl,w:others.map(x=>"Class "+x),
    ex:`<b>First octet ${o} → Class ${cl}</b> (${IPCLASS[cl]}).<br><br>The class is decided by the first octet only: A 1–126, B 128–191, C 192–223, D 224–239 (multicast), E 240–255 (experimental). 127.x.x.x is reserved for loopback. Modern networks use CIDR, but the exam still expects you to know the classes and their default masks.`,
    why:others.map(x=>`Class ${x} covers first octets ${IPCLASS[x]}, so ${o} doesn't fall in it.`),gen:true})}
const dmask=p=>i2ip(maskOf(p)),hh=p=>Math.pow(2,32-p)-2;
function genSubHard(){
  if(Math.random()<.55){const p=rr(19,29),a=randIp(),ipI=ip2i(a),c=calc(ipI,p),size=c.hosts+2;let h2;do{h2=c.first+rr(0,c.hosts-1)}while(h2===ipI);
    const nxt=c.net+size+rr(1,Math.min(size-2,40)),s=`${a.join(".")}/${p}`;
    return mk({key:"sx"+s,obj:"1.7",prompt:`A technician must give a new printer an address in the same subnet as the file server <b>${s}</b>. Which address is a valid choice?`,c:i2ip(h2),w:[i2ip(c.net),i2ip(c.bc),i2ip(nxt>>>0)],
      ex:explainBlock(ipI,p)+`<br><br>So the subnet is <b>${i2ip(c.net)}–${i2ip(c.bc)}</b>, and any address from ${i2ip(c.first)} to ${i2ip(c.last)} (other than the server's own) is valid. <b>${i2ip(h2)}</b> is inside that range.`,
      why:[`That's the network ID of ${i2ip(c.net)}/${p}. It identifies the subnet and can't be assigned to a host.`,`That's the broadcast address of the subnet. It can't be assigned to a host.`,`That's in the next subnet (it starts at ${i2ip((c.net+size)>>>0)}), so the printer couldn't reach the server without a router.`],gen:true,hard:true})}
  let p,need,total,grow;for(let k=0;k<50;k++){p=rr(21,28);grow=Math.random()<.5;total=rr(hh(p+1)+1,hh(p));need=grow?Math.floor(total/1.25):total;if(grow)total=Math.ceil(need*1.25);if(need>=2&&total>hh(p+1)&&total<=hh(p))break}
  const lab=x=>`/${x} (${dmask(x)})`;
  return mk({key:"sz"+p+"-"+need+(grow?"g":""),obj:"1.7",prompt:grow?`A VLAN must support <b>${need}</b> hosts today and allow for 25% growth (${total} hosts total) in a single subnet. Which is the SMALLEST subnet that meets the requirement?`:`A VLAN needs <b>${total}</b> usable host addresses in a single subnet. Which is the SMALLEST subnet that meets the requirement?`,
    c:lab(p),w:[lab(p+1),lab(p-1),lab(p+2)],
    ex:`Required hosts: <b>${total}</b>. Usable hosts = 2<sup>host bits</sup> − 2. A /${p+1} gives ${hh(p+1)}, which is too few. A /${p} gives ${hh(p)}, which fits, so <b>/${p}</b> is the smallest subnet that works. A /${p-1} (${hh(p-1)}) also fits but wastes addresses, and the question asks for the SMALLEST.`,
    why:[`A /${p+1} only gives ${hh(p+1)} usable hosts, fewer than the ${total} required.`,`A /${p-1} gives ${hh(p-1)} usable hosts. It works, but it's twice the size of /${p}, so it isn't the smallest.`,`A /${p+2} only gives ${hh(p+2)} usable hosts, far fewer than ${total}.`],gen:true,hard:true})}
if(EXAM.subnet){const _es=examSet;examSet=function(n){const qs=_es(n);const k=Math.max(1,Math.round(n*.03));let done=0;
  for(let i=0;i<qs.length&&done<k;i++){const q=qs[i];if(!q.pbq&&String(q.d)==="1"&&q.obj!=="1.7"&&Math.random()<.5){qs[i]=genSubHard();done++}}return qs}}

/* ---------- full port reference ---------- */
function portFirst(s){const m=String(s||"").match(/^[\s\S]*?[.!?](?=\s|$)/);return m?m[0]:String(s||"")}
function portWhy(q){const P=EXAM.ports||[],I=EXAM.portInfo||{},rev=q.key.startsWith("pp");
  return q.w.map((w,k)=>{const o=P.find(x=>rev?(x[0]+(x[1]?" ("+x[1]+")":""))===w:x[2]===w);if(!o)return (q.why||[])[k]||"";const d=portFirst((I[o[0]]||{}).what||o[3]||"");
    return rev?`${w} is ${o[2]}, not this protocol. ${d}`:`${o[2]} uses ${o[1]?o[1]+" ":""}${o[0]}, not this port. ${d}`})}
function portRich(p){const i=(EXAM.portInfo||{})[p[0]];if(!i)return null;return `<b>${p[2]} uses ${p[1]?p[1]+" ":""}${p[0]}.</b> ${i.what}${i.sec?`<br><br><b>🔒 Security:</b> ${i.sec}`:""}${i.tip?`<br><b>🎯 Exam tip:</b> ${i.tip}`:""}`}
if(EXAM.portInfo){const _gp=genPort;genPort=function(){const q=_gp();const p=(EXAM.ports||[]).find(x=>q.key==="pp"+x[0]||q.key==="pn"+x[0]);const r=p&&portRich(p);if(r)q.ex=r;if(p)q.why=portWhy(q);return q};
  const _rl=refList;refList=function(){const L=_rl();if(L.some(x=>x.id==="_portref"))return L;L.splice(1,0,{id:"_portref",t:"Port reference (full)",html:EXAM.ports.map(p=>{const i=EXAM.portInfo[p[0]]||{};return `<div class="card portcard"><h3 class="mono" style="margin:0 0 4px">${p[0]} ${p[1]||""} · ${esc(p[2])}</h3><p>${i.what||p[3]}</p>${i.sec?`<p><b>🔒 Security:</b> ${i.sec}</p>`:""}${i.tip?`<p><b>🎯 Exam tip:</b> ${i.tip}</p>`:""}</div>`}).join("")});return L}}

/* ---------- +XP float by the rank ---------- */
function xpFloat(n){if(typeof gfxOn==="function"&&!gfxOn())return;if(!document.body||!document.body.appendChild||!document.createElement)return;const r=document.getElementById("rank");if(!r||!r.getBoundingClientRect)return;
  const b=r.getBoundingClientRect(),el=document.createElement("div");el.className="xpfloat";el.textContent=`+${n} XP`;el.style.left=(b.left+b.width/2)+"px";el.style.top=(b.bottom+4)+"px";document.body.appendChild(el);setTimeout(()=>el.remove&&el.remove(),1300)}
{const _ax=addXp;addXp=function(n){_ax(n);if(n>0&&!(R&&R.noFb&&R.qs&&R.qs.some(q=>!q.answered)))xpFloat(n)}}

/* ---------- packet background: drifting nodes, links and travelling packets ---------- */
fxApplyBg=function(){const on=S.audio.bg&&!RM;let c=document.getElementById("fxbg");if(!on){if(c&&c.remove)c.remove();if(BG){clearInterval(BG);BG=null}return}
  if(c||!document.createElement||!document.body||!document.body.insertBefore)return;c=document.createElement("canvas");c.id="fxbg";document.body.insertBefore(c,document.body.firstChild);const g=c.getContext&&c.getContext("2d");if(!g)return;
  let W=0,H=0;const N=[],PK=[];
  BG=setInterval(()=>{if(document.hidden)return;if(W!==window.innerWidth||H!==window.innerHeight){W=c.width=window.innerWidth;H=c.height=window.innerHeight}
    if(!N.length)for(let i=0;i<38;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5});
    const css=getComputedStyle(document.documentElement),acc=(css.getPropertyValue("--accent")||"#3ee6c4").trim()||"#3ee6c4",pk=(css.getPropertyValue("--amber")||"#ffb547").trim()||"#ffb547";g.clearRect(0,0,W,H);
    for(const n of N){n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1}
    g.lineWidth=1;g.strokeStyle=acc;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<150){g.globalAlpha=(1-d/150)*.16;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();if(Math.random()<.0018&&PK.length<10)PK.push({a,b,t:0})}}
    g.fillStyle=acc;g.globalAlpha=.4;for(const n of N){g.beginPath();g.arc(n.x,n.y,1.8,0,7);g.fill()}
    for(let i=PK.length-1;i>=0;i--){const p=PK[i];p.t+=.024;if(p.t>=1){PK.splice(i,1);continue}g.fillStyle=pk;g.globalAlpha=.85;g.beginPath();g.arc(p.a.x+(p.b.x-p.a.x)*p.t,p.a.y+(p.b.y-p.a.y)*p.t,2.4,0,7);g.fill()}g.globalAlpha=1},50)};
try{if(BG){clearInterval(BG);BG=null}const c0=document.getElementById("fxbg");if(c0&&c0.remove)c0.remove();fxApplyBg()}catch(e){}

/* ---------- checklist: expand all / collapse all ---------- */
function chkAll(open){const c=document.getElementById("chklist");if(c&&c.querySelectorAll)c.querySelectorAll("details").forEach(d=>d.open=open)}

/* ---------- more achievements ---------- */
ACH.push(["streak7","On Fire","Keep a 7-day Daily Challenge streak"],["streak30","Unbreakable","Keep a 30-day Daily Challenge streak"],["centurion","Centurion","Answer 1,000 questions"],["collector","Collector","Unlock 4 themes"],["lv5","Promoted","Reach level 5"]);
if((EXAM.cases||[]).length)ACH.push(["perfectcase","By the Book","Solve a case with every step right on the first try"],["closer","Ticket Closer","Solve every troubleshooting case"]);
ACH.push(["hardcore","Exam Brain","Score 10/10 on a Quick 10 of exam-style questions"],["lightning","Lightning Reflexes","Get 15+ right in a Blitz"],["pitcrew","Pit Crew","Get 22+ right in a Sprint"],["unstoppable","Unstoppable","Get 20 in a row in a Rapid Fire round"]);
let ACHX_BUSY=false;
function achCheck(){if(ACHX_BUSY)return;ACHX_BUSY=true;try{const ans=Object.values(S.obj||{}).reduce((t,o)=>t+(o.a||0),0);
  if(S.dchal&&S.dchal.streak>=7)award("streak7");if(S.dchal&&S.dchal.streak>=30)award("streak30");if(ans>=1000)award("centurion");
  if(typeof THEMES!=="undefined"&&typeof themeOk==="function"&&THEMES.filter(themeOk).length>=4)award("collector");if(typeof labsCleared==="function"&&labsCleared()>=5)award("tech");if(level().l>=5)award("lv5");
  const cs=EXAM.cases||[];if(cs.length){if(cs.some(c=>S.cases[c.id]&&S.cases[c.id].stars===3))award("perfectcase");if(cs.every(c=>S.cases[c.id]))award("closer")}}catch(e){}ACHX_BUSY=false}
{const _sv=save;save=function(){const ok=_sv.apply(this,arguments);achCheck();return ok}}
{const _er=finishRound;finishRound=function(t){const r=R;const exType=PF&&PF.type==="exam";_er(t);if(!r)return;
  if(r.kind==="quick"&&exType&&r.qs.length===10&&r.qs.every(q=>q.ok))award("hardcore");
  if(r.kind==="blitz"&&r.score>=15)award("lightning");if(r.kind==="sprint"&&r.score>=22)award("pitcrew");if(r.rapid&&r.best>=20)award("unstoppable")}}
