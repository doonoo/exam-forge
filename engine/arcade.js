/* =====================================================================
   RAPID FIRE — seven short games against a clock.
   Classic, Blitz, Survival and Sprint use the normal question screen with a
   timer per question. Time Attack and Fact or Fake run on one clock that
   stops while you read an answer. Link-Up is a matching board.
   Every game keeps your best score in S.best.
   ===================================================================== */
const GAMES=[
 {id:"rapid",n:"Classic",icon:"bolt",s:25,d:s=>`20 questions and quick drills, ${s} seconds each plus reading time.`},
 {id:"attack",n:"Time Attack",icon:"clock",d:"One minute. A right answer adds 6 seconds, a wrong one takes 4."},
 {id:"fact",n:"Fact or Fake",icon:"swap",d:"One minute of true-or-false statements about ports, terms and tools."},
 {id:"link",n:"Link-Up",icon:"link",d:"Pair each term with its meaning. Clear as many boards as you can in 90 seconds."},
 {id:"survival",n:"Survival",icon:"heart",d:"Exam questions, three lives, and the timer gets shorter. Ten in a row repairs a life."},
 {id:"blitz",n:"Blitz",icon:"play",s:15,d:s=>`20 exam questions, only ${s} seconds each plus reading time.`},
 {id:"sprint",n:"Sprint",icon:"skip",s:10,d:s=>`A warm-up: 25 quick drills, ${s} seconds each.`}];
/* how hard the clock pushes in Classic, Survival, Blitz and Sprint: [time, points, name]. Points follow it, so one best score stays fair */
const RUSH={calm:[1.6,.7,"Relaxed"],normal:[1,1,"Normal"],hard:[.65,1.4,"Hard"]};
const rushNow=()=>RUSH[S.rush]||RUSH.normal;

/* ---------- question games ---------- */
const arcRound=(o,qs)=>launch(Object.assign({rapid:true,points:0,quiet:true,rush:o.limit?rushNow():RUSH.normal},o),qs);
/* short enough to read against a clock */
const quickOk=q=>!q.exhibit&&!Array.isArray(q.c)&&plain(q.prompt).length<190;
let QUICK=null;const quickPool=()=>QUICK||(QUICK=WRITTEN.filter(quickOk));
function distinct(n,draw){const out=[],seen=new Set();for(let t=0;out.length<n&&t<n*12;t++){const q=draw();if(!q||(t<n*8&&seen.has(q.key))||(t<n*6&&seen.has(q.card)))continue;useQ(seen,q);out.push(q)}return out}
KIND.rapid=()=>arcRound({kind:"rapid",name:"Classic",limit:25},distinct(20,()=>genQ({drillShare:.35})));
/* Blitz and Survival ask what the exam asks: no plain recall, and now and then a hard subnetting question */
KIND.blitz=()=>arcRound({kind:"blitz",name:"Blitz",limit:15},distinct(20,()=>EXAM.subnet&&Math.random()<.04?genSubHard():genQ({drills:false})));
KIND.survival=()=>arcRound({kind:"survival",name:"Survival",limit:20,lives:3,maxLives:3,endless:true,f:{drills:false}},[genQ({drills:false})]);
KIND.sprint=()=>arcRound({kind:"sprint",name:"Sprint",limit:10},distinct(25,()=>genDrill()));
KIND.attack=()=>{const draw=()=>{const left=quickPool().filter(q=>!R||!R.used||!R.used.has(q.key));return Math.random()<.4||!left.length?genDrill(null,R&&R.used):mk(pick(left))};
  return arcRound({kind:"attack",name:"Time Attack",endless:true,next:draw,stopClock:true,span:60,plus:6,minus:4,cap:90,deadline:Date.now()+6e4},[draw()])};
KIND.fact=()=>arcRound({kind:"fact",name:"Fact or Fake",endless:true,next:()=>factQ(R&&R.used),stopClock:true,span:60,plus:3,minus:4,cap:75,deadline:Date.now()+6e4},[factQ()]);
/* the round clock: paused while an answer is on screen, right answers move on by themselves */
on("answer",({q,r,ok})=>{
  if(r.kind==="survival"){const n=r.qs.filter(x=>x.answered).length;r.limit=Math.max(8,20-Math.floor(n/3));if(ok&&r.streak%10===0&&r.lives<3){r.lives++;q.note="One life repaired";fxEl("call","<b>One life repaired</b>",null,null,1200)}}
  if(!r.stopClock)return;
  r.left=Math.min(r.cap*1000,Math.max(0,(r.left||0)+(ok?r.plus:-r.minus)*1000));q.note=ok?`+${r.plus} seconds`:`${r.minus} seconds lost`;
  if(!r.left){r.over=true;r.endLabel="See results"}
  else if(ok)setTimeout(()=>{if(R===r&&!r.finished&&r.qs[r.i]===q&&!modalOpen())nextQ()},650);
  if(q.src&&!ok)addMiss({key:q.src})});

/* ---------- Fact or Fake: statements built from the exam's own lists ----------
   A fake borrows the meaning of something else. Related items (SMTP and SMTPS, dig and nslookup) are never
   swapped, because the statement could be true. */
const KIN=[["netstat","netstat / ss","nmap","resmon.exe","vulnerability scanner"],["tracert","tracert / traceroute","pathping"],["dig","nslookup","dig / nslookup"],["tcpdump","Wireshark","Protocol analyzer","Network tap","NetFlow analyzer","SIEM","Wi-Fi analyzer"],["Wi-Fi analyzer","Spectrum analyzer"],["Visual fault locator","OTDR","Optical power meter"],["arp -a","show arp","show mac address-table"],["diskmgmt.msc","diskpart","Disk Utility","dfrgui.exe","cleanmgr.exe"],["chkdsk","fsck","Disk Utility","sfc /scannow"],
  ["resmon.exe","perfmon.msc","top","msinfo32.exe"],["lusrmgr.msc","net user","whoami"],["gpedit.msc","gpupdate /force","gpresult /r","gpupdate / gpresult"],["eventvwr.msc","Event Viewer","SIEM","grep"],["EDR","SOAR","SIEM","sandbox"],["static code analysis","secrets scanner","vulnerability scanner","CSPM"],["openssl","gpg","sha256sum"],["chmod","chown","chmod / chown"],["certmgr.msc","Keychain"],["md","robocopy"],["winver","msinfo32.exe"],["Spotlight","grep"],["show interface","show power inline","show vlan"],["show mac address-table","show lldp neighbors"],["ipconfig /all","netstat"]];
/* a toolkit such as Kali Linux contains many of the others, so it never stands beside one of them as a wrong answer */
const isKit=n=>/^Kali/.test(n);
const kin=(a,b)=>isKit(a)||isKit(b)||KIN.some(g=>g.includes(a)&&g.includes(b));
const related=(a,b)=>{const x=a.toLowerCase(),y=b.toLowerCase(),w=s=>s.split(/[ /(]/)[0];return x.includes(y)||y.includes(x)||(w(x)!=="http"&&w(y)!=="https"&&(w(x).startsWith(w(y))||w(y).startsWith(w(x))))};
/* SMB also ran on the NetBIOS ports, so those two never stand in for each other */
const portKin=(a,b)=>related(a[2],b[2])||[a,b].every(x=>/SMB|NetBIOS/.test(x[2]));
function tf(key,obj,text,fact,ex,o){return Object.assign({key,obj,prompt:text,exhibit:null,c:fact?"Fact":"Fake",w:[fact?"Fake":"Fact"],opts:["Fake","Fact"],cs:[fact?1:0],multi:false,d:domOf(obj),answered:false,sel:[],strike:[],ex,why:[""],gen:true,tf:true},o)}
const FACT=[
 ()=>{const P=EXAM.ports||[];if(!P.length)return;const p=pick(P),fact=Math.random()<.5,o=fact?p:pick(P.filter(x=>x[0]!==p[0]&&!portKin(x,p)));return tf((fact?"fp":"xp")+p[0]+"-"+o[0],EXAM.portObj,`<b>${p[2]}</b> uses port <b>${o[0]}</b> by default.`,fact,`${p[2]} uses ${p[1]?p[1]+" ":""}${p[0]}.${fact?` ${p[3]}`:` ${o[0]} is ${o[2]}.`}`,{card:"p"+p[0]})},
 ()=>{const a=pick(EXAM.acr),fact=Math.random()<.5,pool=EXAM.acr.filter(x=>x[0]!==a[0]&&!related(x[1],a[1])&&!related(x[0],a[0])),near=pool.filter(x=>x[0][0]===a[0][0]),o=fact?a:pick(near.length?near:pool);
   return tf((fact?"fa":"xa")+a[0]+"-"+o[0],a[2]||EXAM.portObj,`<b>${esc(a[0])}</b> stands for <b>${esc(o[1])}</b>.`,fact,`${esc(a[0])} is ${esc(a[1])}.${a[3]?" "+a[3]:""}${fact?"":` ${esc(cap(o[1]))} is ${esc(o[0])}.`}`,{card:"a"+a[0]})},
 ()=>{const T=EXAM.tools||[];if(T.length<6)return;const t=pick(T),fact=Math.random()<.5,pool=T.filter(x=>x[0]!==t[0]&&!kin(x[0],t[0])),near=pool.filter(x=>x[2]===t[2]),o=fact?t:pick(near.length>3?near:pool);if(!o)return;
   return tf((fact?"ft":"xt")+t[0]+"-"+o[0],t[2],`You'd use <b>${esc(t[0])}</b> to <b>${o[1]}</b>.`,fact,`${esc(t[0])}: ${t[1]}.${t[3]?" "+t[3]:""}${fact?"":` To ${o[1]}, use ${esc(o[0])}.`}`,{card:"t"+t[0]})},
 ()=>{const O=EXAM.osi;if(!O)return;const it=pick(O.items),fact=Math.random()<.5,L=fact?it[1]:pick([1,2,3,4,5,6,7].filter(x=>x!==it[1]&&Math.abs(x-it[1])<=2));return tf((fact?"fo":"xo")+it[0]+L,"1.1",`<b>${cap(it[0])}</b> belong${/s$/.test(it[0])||/ and /.test(it[0])?"":"s"} to <b>Layer ${L}, ${O.layers[L]}</b>.`,fact,`That's Layer ${it[1]}, ${O.layers[it[1]]}: ${O.desc[it[1]]}`,{card:"o"+it[0]})},
 ()=>{const q=pick(shortPool());if(!q)return;const fact=Math.random()<.5,k=ri(q.w.length),a=fact?q.c:q.w[k];return tf((fact?"fq":"xq")+q.key,q.obj,`${q.prompt}<span class="tf-a">Answer: <b>${a}</b></span>`,fact,fact?q.ex:`${(q.why||[])[k]||""} The answer is <b>${q.c}</b>.`,{src:q.key})}];
let SHORT=null;const shortPool=()=>SHORT||(SHORT=WRITTEN.filter(q=>quickOk(q)&&plain(q.prompt).length<135&&plain(q.c).length<48&&q.w.every(w=>plain(w).length<60)&&!/\bNOT\b|EXCEPT|LEAST/.test(q.prompt)));
function factQ(not){for(let t=0;t<40;t++){const q=pick(FACT)();if(q&&!(not&&not.has(q.key)&&t<30))return q}return FACT[1]()}
/* two big buttons instead of a list of options */
function tfHtml(q){if(!q.answered)return `<div class="tf">${[[0,"Fake","x"],[1,"Fact","check"]].map(([i,l,k])=>`<button class="tf-b t${i}" id="o${i}" onclick="tapOpt(${i})">${ic(k)}<span>${l}</span></button>`).join("")}</div>`;
  const i=q.cs[0];return `<div class="opt done ${q.ok?"ok":"bad"}" id="o${i}"><span class="k" aria-hidden="true">${ic(q.ok?"check":"x")}</span><span class="ot"><span class="oa">${i?"It's a fact.":"It's fake."}</span><span class="wt">${q.ex}</span></span></div>`}

/* ---------- Link-Up ---------- */
let LK=null;
const LINKS=[
 {t:"Ports",obj:()=>EXAM.portObj,L:()=>(EXAM.ports||[]).map(p=>({k:"p"+p[0],a:`${p[0]}`,b:p[2],obj:EXAM.portObj,ex:`${p[2]} uses ${p[1]?p[1]+" ":""}${p[0]}. ${p[3]||""}`}))},
 {t:"Acronyms",L:()=>EXAM.acr.map(a=>({k:"a"+a[0],a:a[0],b:a[1],obj:a[2]||EXAM.portObj,ex:`${esc(a[0])} is ${esc(a[1])}.${a[3]?" "+a[3]:""}`}))},
 {t:"Tools and commands",L:()=>(EXAM.tools||[]).filter(t=>!isKit(t[0])).map(t=>({k:"t"+t[0],a:t[0],b:cap(t[1]),obj:t[2],ex:`${esc(t[0])}: ${t[1]}.${t[3]?" "+t[3]:""}`,kin:t[0]}))}];
/* five pairs of one kind, terms you haven't had in this game first. Related terms never share a board: both could fit */
function linkBoard(){const K=LK,F=LINKS.map(f=>({t:f.t,A:f.L()})).filter(f=>f.A.length>=8),left=f=>f.A.filter(x=>!K.used.has(x.k)).length,rich=F.filter(f=>left(f)>=5);if(!rich.length)K.used.clear();
  const go=rich.filter(f=>f.t!==K.t||Math.random()<.4),f=pick(go.length?go:rich.length?rich:F),out=[];
  for(const x of shuffle(f.A.filter(x=>!K.used.has(x.k))).concat(shuffle(f.A.filter(x=>K.used.has(x.k))))){if(out.length>=5)break;if(out.some(y=>y.a===x.a||y.b===x.b||related(y.b,x.b)||(x.kin&&kin(x.kin,y.kin))))continue;out.push(x)}
  out.forEach(x=>K.used.add(x.k));K.t=f.t;K.L=out;K.Rt=shuffle(out);K.a=K.b=K.bad=null;K.hit=new Set();K.tries={}}
KIND.link=()=>{stopTimer();R=null;LK={n:0,pts:0,run:0,best:0,used:new Set(),qs:[],until:Date.now()+9e4,span:90,from:SCREEN,t0:Date.now()};linkBoard();linkDraw();emit("round:start",{kind:"link",name:"Link-Up",rapid:true});roundTimerId=setInterval(linkTick,250)};
function linkDraw(){const K=LK;focusView(`<div class="rh"><button class="ib" onclick="linkEnd()" aria-label="End the game">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>Link-Up</b><span>board ${K.n+1}</span></div>${leds(K.L.map(x=>K.hit.has(x.k)?(K.tries[x.k]?"a":"g"):""),"Pairs on this board")}</div><b class="rh-s num" id="rscore">${K.pts.toLocaleString()}</b><b class="rh-s num" id="clock"></b></div><div class="timer"><i id="tbar"></i></div>
   <p class="lead"><b>${K.t}.</b> Tap a term, then its meaning.</p><div class="lk2"><div>${K.L.map((x,i)=>linkBtn(x,"a",i)).join("")}</div><div>${K.Rt.map((x,i)=>linkBtn(x,"b",i)).join("")}</div></div>`,{live:true,keys:linkKeys,nav:["round"],stay:K.n>0||K.hit.size>0||K.a!=null});linkTick()}
const linkBtn=(x,s,i)=>{const hit=LK.hit.has(x.k),on=LK[s]===x.k,bad=LK.bad&&LK.bad.includes(s+x.k);return `<button class="lkb ${s} ${hit?"hit":""}${on?" on":""}${bad?" bad":""}" id="lk${s}${i}" onclick="linkTap('${s}',${i})" ${hit?"disabled":""}><i class="led ${hit?(LK.tries[x.k]?"a":"g"):""}"></i><span>${esc(x[s])}</span></button>`};
function linkKeys(e){const k=+e.key;if(k>=1&&k<=5)linkTap("a",k-1);else{const i="abcde".indexOf(e.key.toLowerCase());if(i>=0)linkTap("b",i)}}
function linkTap(s,i){const K=LK;if(!K||K.over)return;const x=(s==="a"?K.L:K.Rt)[i];if(!x||K.hit.has(x.k))return;K.bad=null;K[s]=K[s]===x.k?null:x.k;sfx("click");
  if(K.a!=null&&K.b!=null){const ok=K.a===K.b,A=K.L.find(y=>y.k===K.a),B=K.Rt.find(y=>y.k===K.b);
    if(ok){K.hit.add(A.k);const first=!K.tries[A.k];K.run=first?K.run+1:0;K.best=Math.max(K.best,K.run);K.pts+=first?100+Math.min(100,(K.run-1)*10):40;if(first)linkLog(A,null);sfx("ok",K.run-1)}
    else{if(!K.tries[A.k])linkLog(A,B);K.tries[A.k]=1;K.run=0;K.until-=4000;K.bad=["a"+A.k,"b"+B.k];sfx("bad");fxShake()}
    K.a=K.b=null;
    if(K.hit.size===K.L.length){K.pts+=150;K.n++;sfx("flip");linkBoard()}}
  linkDraw()}
/* the first try of every pair counts toward your stats */
function linkLog(x,got){const ok=!got;record(x.obj,ok);qev("ans",1);if(ok)qev("ok",1);if(got)cardMiss({card:x.k});LK.qs.push({key:"lk"+x.k,card:x.k,obj:x.obj,prompt:`What goes with <b>${esc(x.a)}</b>?`,exhibit:null,c:esc(x.b),w:got?[esc(got.b)]:[],opts:got?[esc(x.b),esc(got.b)]:[esc(x.b)],cs:[0],pick:[got?1:0],sel:[got?1:0],ok,answered:true,ex:x.ex,why:got?[`That belongs to ${esc(got.a)}.`]:[],gen:true,d:domOf(x.obj),strike:[]})}
function linkTick(){const K=LK;if(!K||K.over)return;const left=K.until-Date.now(),c=document.getElementById("clock"),b=document.getElementById("tbar");if(c)c.textContent=mmss(Math.max(0,Math.ceil(left/1000)));if(b){b.style.width=clamp(left/K.span/10,0,100)+"%";if(b.classList)b.classList.toggle("low",left<10000)}
  if(left<=0)linkEnd()}
function linkEnd(){const K=LK;if(!K||K.over)return;K.over=true;stopTimer();if(!K.qs.length){LK=null;return rapidHub()}markActive();award("first");
  R={kind:"link",name:"Link-Up",rapid:true,quiet:true,points:K.pts,qs:K.qs,i:0,score:K.qs.filter(q=>q.ok).length,xp:0,streak:0,best:K.best,t0:K.t0,from:K.from,used:new Set(),lines:[`You cleared ${plural(K.n,"board")}.`]};endRound()}

/* ---------- scores ---------- */
on("round:end",({r,n})=>{if(!r.rapid||!n)return;const b=S.best[r.kind],p=r.points||0;r.prev=b?b.p:0;r.newBest=p>r.prev;if(r.newBest)S.best[r.kind]={p,c:r.score,n,t:Date.now()};
  if(r.kind==="blitz"&&r.score>=15)award("lightning");if(r.kind==="sprint"&&r.score>=22)award("pitcrew");if(r.best>=20)award("unstoppable");if(r.kind==="survival"&&n>=25)award("survivor")});
LAST.rapid=r=>{const {n,pct}=r.res;return `<div class="arcres"><div class="res-n"><b class="big num">${(r.points||0).toLocaleString()}</b><span>points${r.newBest?`<em class="nb">${r.prev?"New best":"First score"}</em>`:""}</span></div>${n?rankHtml(rankOf(pct)):""}</div><p>${r.score} of ${n} right, ${pct}%.${!r.newBest&&r.prev?` Your best is ${r.prev.toLocaleString()}.`:r.prev?` That beats ${r.prev.toLocaleString()}.`:""}</p>`};
function rapidHub(stay){view(`${pageHead("Rapid Fire","Short games against the clock. Every answer counts toward your stats. A question you miss goes to Review, a term you miss is due in Flashcards.",{back:["Practice","playHub()"]})}
   <div class="rows">${GAMES.map((g,i)=>{const b=S.best[g.id];return rowBtn({icon:g.icon,t:g.n,d:g.s?g.d(Math.round(g.s*rushNow()[0])):g.d,go:`startRound('${g.id}')`,m:b?b.p?b.p.toLocaleString():`${b.c} right`:"",mc:b?"g":"",cls:i?"":"hot"})}).join("")}</div>
   <p class="note">The number is your best score. Ten right in a row starts Fever: double points until you miss.</p>
   <h2>Time per question</h2>${seg("Time per question",Object.entries(RUSH).map(([k,r])=>[k,r[2]]),RUSH[S.rush]?S.rush:"normal",v=>`S.rush='${v}';save();rapidHub(true)`)}
   <p class="note">${{calm:"More time to think, for 30% fewer points.",normal:"The usual pace.",hard:"A third less time, for 40% more points."}[RUSH[S.rush]?S.rush:"normal"]} It applies to Classic, Survival, Blitz and Sprint.</p>`,{tab:"practice",nav:["rapidHub"],stay})}
