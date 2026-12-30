/* =====================================================================
   EXAM FORGE ENGINE 2 · CORE
   Rules and data only, no screens: helpers, events, saved state, XP and
   achievements, the question bank and its generators, the review pile and
   the numbers every screen shows. Content comes from the global EXAM object.
   ===================================================================== */
"use strict";
const app=document.getElementById("app");

/* ---------- helpers ---------- */
const ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
const rr=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const sample=(a,n)=>shuffle(a).slice(0,n);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tEsc=esc;
const strip=s=>String(s).replace(/<[^>]+>/g,"");
/* plain text of a piece of content HTML, for previews, labels and search */
const plain=s=>strip(s).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g," ").replace(/&amp;/g,"&");
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const plural=(n,w,many)=>`${Number(n).toLocaleString()} ${n===1?w:many||w+"s"}`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pct0=(a,b)=>b?Math.round(a/b*100):0;
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
const DAY=864e5;
function dayKey(t){const d=new Date(t||Date.now());return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function weekKey(t){const d=new Date(t||Date.now());d.setDate(d.getDate()-(d.getDay()+6)%7);return dayKey(d.getTime())}
/* the same seed always gives the same numbers, so a daily round is the same for everyone */
function seeded(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%1e6)/1e6}}
function sShuffle(a,rnd){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- events: modules listen here instead of wrapping each other's functions ----------
   round:start R · answer {q,r,ok,first} · round:end {r,n,pct,pass} · xp n · level l · award id
   active day · lab {id} · screen {tab,scene} · saved */
const BUS={};
function on(ev,fn){(BUS[ev]=BUS[ev]||[]).push(fn)}
function emit(ev,data){for(const fn of BUS[ev]||[])fn(data)}

/* ---------- timers and keys ---------- */
let keyHandler=null,timerId=null,roundTimerId=null;
function stopQuestionTimer(){if(timerId!=null){clearInterval(timerId);timerId=null}}
function stopTimer(){stopQuestionTimer();if(roundTimerId!=null){clearInterval(roundTimerId);roundTimerId=null}emit("stop")}
const typing=e=>!!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""));

/* ---------- the exam ---------- */
const DOMS=EXAM.domains,OBJS=EXAM.objs,OBJ_T=Object.fromEntries(OBJS);
const domOf=o=>+String(o).split(".")[0];
const domName=d=>(DOMS[d]||[""])[0];
const objsOf=d=>OBJS.filter(([o])=>String(domOf(o))===String(d));
const WRITTEN=EXAM.qs.map((x,i)=>({key:"q"+i,obj:x[0],prompt:x[1],exhibit:x[2],c:x[3],w:x[4],ex:x[5],why:x[6]}));
const QBY=Object.fromEntries(WRITTEN.map(q=>[q.key,q]));
const scaled=p=>Math.max(100,Math.min(900,Math.round((100+8*p)/10)*10));
const passPct=()=>(EXAM.pass-100)/8;

/* ---------- the edition ----------
   The website and the Android app keep the save on the device. The Claude edition (engine/claude.js) replaces parts of
   this: where "All exams" goes, how the save is written and read, and what the backup and settings screens say about it. */
const EDITION={
  home:`href="../../index.html" title="All exams"`,
  light:"",                         /* a link light on the settings button */
  pack:s=>s,                        /* what is written to the device */
  read:raw=>checkedProgress(raw),   /* and back into a save of this engine */
  saveLead:()=>`Your ${EXAM.code} progress is saved on this device. Keep a copy before you clear browser data or change phones.`,
  saveRows:()=>"",
  saveLine:()=>"Everything stays on this device unless you copy it",
  /* a way to ask about what is on the screen: ask("q",question) after an answer, ask("o",objective) in a lesson, ask("t") in the Tutor */
  ask:()=>"",
  tutorTop:()=>"",                  /* under the heading of the Tutor page */
  print:true,                       /* the page may open the print dialog */
  look:true,                        /* tell the page where you pick an exam which theme you use */
  step:()=>false};                  /* draws a step of a Tutor lesson its own way and says so by returning true */

/* ---------- saved state ----------
   Only add fields: progress.js merges an old save into these defaults and checks it. */
const KEY=EXAM.key,MOCK_SAVE=KEY+":mock";
const copyOf=x=>JSON.parse(JSON.stringify(x));
const DEFAULTS={v:1,xp:0,dom:{},obj:{},miss:[],ach:{},fc:{},studied:{},simBest:{},labs:{},cases:{},exams:[],seen:{},bm:{},
  daily:{last:"",streak:0,best:0},snd:true,theme:"dark",t:0,
  /* practice habits */
  conf:true,cf:{sure:{n:0,ok:0},unsure:{n:0,ok:0},guess:{n:0,ok:0}},luck:0,rh:{},examDate:"",
  q:{d:"",list:[],claimed:false},freezes:0,fzAt:0,week:{k:"",xp:0,hit:false},wgoal:1500,unl:{},ui:{fs:1},
  dchal:{last:"",streak:0,best:0},coachN:0,tut:{},
  audio:{on:false,vol:.5,fxv:.6,mode:"auto",track:"",fx:true,arcade:true,shake:true,bg:true,fav:{},off:{},rot:2,announce:true,intense:true},
  /* labs */
  clab:{},nlab:{},tbf:{},clReal:false,clabReal:{},tbfReal:{},bfWhy:{n:0,hit:0,tot:0,full:0,self:{y:0,p:0,n:0},last:{}},
  snBest:0,vlsmBest:0,spBest:0,sw:{one:0,plan:0},
  /* 2.0: what you did each day, best scores, bosses beaten, daily results, saved custom games, lesson parts read, Tutor lessons you stopped in, one-tap answers */
  log:{},best:{},bosses:{},dlog:{},presets:[],read:{},tutAt:{},tap1:false,rush:"normal",
  /* flashcards: how you answer and new cards a day */
  fcm:"flip",fcNew:10,fcCount:0,chests:0,
  /* when the whole save was last replaced on purpose (a restore or a reset) */
  epoch:0};
function fresh(){return copyOf(DEFAULTS)}
/* progress.js loads the save once every module is ready */
let S=fresh();
/* save(true) is housekeeping, such as rolling today's quests. It isn't something you did, so it doesn't make this copy
   look newer than another one, and neither does a trophy that is found on the way */
let hushed=false;
function save(quiet){const was=hushed;hushed=was||quiet===true;emit("saving");const ok=persistProgress(hushed);hushed=was;return ok}
/* one line per day: a answers, c correct, x XP, r reviews cleared, f flashcards rated, n new cards, l labs and cases, s lessons, e exams */
const LOG_DAYS=200;
function logDay(k,n){const d=dayKey(),L=S.log[d]=S.log[d]||{};L[k]=(L[k]||0)+(n==null?1:n);const days=Object.keys(S.log);if(days.length>LOG_DAYS)days.sort().slice(0,days.length-LOG_DAYS).forEach(x=>delete S.log[x])}
const today=()=>S.log[dayKey()]||{};
function record(o,ok){const d=domOf(o);for(const [m,k] of [[S.dom,d],[S.obj,o]]){m[k]=m[k]||{c:0,a:0};m[k].a++;if(ok)m[k].c++}logDay("a");if(ok)logDay("c")}
/* the study streak: one active day at a time; a freeze covers one missed day */
function markActive(){const t=dayKey(),y=dayKey(Date.now()-DAY),y2=dayKey(Date.now()-2*DAY),D=S.daily;
  if(D.last===y2&&S.freezes>0&&D.streak>0){S.freezes--;D.last=y;toast("A streak freeze saved your streak","freeze")}
  if(D.last===t)return;
  D.streak=D.last===y?D.streak+1:1;D.best=Math.max(D.best,D.streak);D.last=t;
  if(D.streak>=7)award("week");
  if(D.streak<S.fzAt)S.fzAt=0;
  if(D.streak%7===0&&S.fzAt!==D.streak&&S.freezes<2){S.freezes++;S.fzAt=D.streak;toast("Seven days in a row: you earned a streak freeze","freeze")}
  emit("active",t)}
const streakNow=()=>S.daily.last===dayKey()||S.daily.last===dayKey(Date.now()-DAY)?S.daily.streak:0;
const dailyStreak=()=>S.dchal.last===dayKey()||S.dchal.last===dayKey(Date.now()-DAY)?S.dchal.streak:0;
function daysLeft(){const m=String(S.examDate||"").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(!m)return null;const now=new Date();now.setHours(0,0,0,0);return Math.round((new Date(+m[1],+m[2]-1,+m[3]).getTime()-now.getTime())/DAY)}

/* ---------- levels, XP, achievements ---------- */
const RANKS=EXAM.ranks||["Rookie","Apprentice","Technician","Specialist","Pro","Expert","Master","Legend"];
/* XP for the first level, how much more each next one takes, and how many levels a rank lasts */
const PACE=Object.assign({xp:100,grow:1.25,rank:3},EXAM.pace);
function level(){let l=1,need=PACE.xp,x=S.xp;while(x>=need){x-=need;l++;need=Math.round(need*PACE.grow)}return {l,x,need,name:RANKS[Math.min(RANKS.length-1,Math.floor((l-1)/PACE.rank))]}}
const weekXp=()=>S.week.k===weekKey()?S.week.xp:0;
function addXp(n){n=n||0;const k=weekKey();if(S.week.k!==k)S.week={k,xp:0,hit:false};S.week.xp+=n;
  if(!S.week.hit&&S.week.xp>=S.wgoal){S.week.hit=true;award("weekly")}
  const before=level().l;S.xp+=n;if(n)logDay("x",n);const after=level().l;
  save();hud();if(n>0)emit("xp",n);if(after>before)emit("level",after)}
/* [id, name, what it takes]; ids are saved, so never reuse or rename one. Modules push their own. */
const ACH=[["first","First Steps","Answer your first question"],["ten","On a Roll","10 correct answers in one round"],["boss","Boss Slayer","Beat the final boss"],["mock","Exam Ready","Pass a full mock exam"],
  ["perfect","Flawless","Perfect score on a round of 10 or more"],["sim","Hands-On","Score 100% on a PBQ sim"],["study","Scholar","Mark 10 objectives as studied"],["cards","Card Shark","Review 50 flashcards"],
  ["week","Week Warrior","Study 7 days in a row"],["review","Clean Slate","Graduate a question from Review"],["coached","Coached Up","Finish a coached round"],["fever","Fever Pitch","Reach Fever in Rapid Fire"],
  ["calib","Know What You Know","Tag 50 answers with your confidence"],["quest","Quest Master","Finish all 3 daily quests"],["chest","Treasure Hunter","Open 5 chests"],["daily3","Daily Habit","Finish the Daily Challenge 3 days in a row"],
  ["weekly","Goal Getter","Reach your weekly XP goal"],["survivor","Survivor","Answer 25 questions in one Survival run"],["scholar","Teacher's Pet","Finish a Tutor lesson"],
  ["streak7","On Fire","Keep a 7-day Daily Challenge streak"],["streak30","Unbreakable","Keep a 30-day Daily Challenge streak"],["centurion","Centurion","Answer 1,000 questions"],["collector","Collector","Unlock 4 themes"],["lv5","Promoted","Reach level 5"],
  ["hardcore","Exam Brain","Score 10 out of 10 on a Quick 10 of exam-style questions"],["lightning","Lightning Reflexes","Get 15 right in a Blitz"],["pitcrew","Pit Crew","Get 22 right in a Sprint"],["unstoppable","Unstoppable","Get 20 in a row in a Rapid Fire round"]];
/* [have, need] for achievements that can show how close you are */
const ACH_P={study:()=>[Object.keys(S.studied).length,10],cards:()=>[S.fcCount||0,50],week:()=>[S.daily.best,7],calib:()=>[S.cf.sure.n+S.cf.unsure.n+S.cf.guess.n,50],chest:()=>[S.chests||0,5],daily3:()=>[S.dchal.best,3],
  streak7:()=>[S.dchal.best,7],streak30:()=>[S.dchal.best,30],centurion:()=>[answered(),1000],collector:()=>[THEMES.filter(themeOk).length,4],lv5:()=>[level().l,5],weekly:()=>[weekXp(),S.wgoal]};
function award(id){if(S.ach[id])return;S.ach[id]=Date.now();const a=ACH.find(x=>x[0]===id);if(a)toast(`<b>${esc(a[1])}</b> ${esc(a[2])}`,"trophy");save();emit("award",id)}
const answered=(s=S)=>Object.values(s.dom||{}).reduce((t,d)=>t+(d.a||0),0);
/* achievements that follow from totals: checked after anything is saved */
let achBusy=false;
function achCheck(){if(achBusy)return;achBusy=true;
  try{if(S.dchal.streak>=7)award("streak7");if(S.dchal.streak>=30)award("streak30");if(answered()>=1000)award("centurion");if(THEMES.filter(themeOk).length>=4)award("collector");if(level().l>=5)award("lv5");emit("totals")}catch(e){}
  achBusy=false}

/* ---------- saved and seen questions ---------- */
const canBm=q=>!!(q&&!q.pbq&&!q.gen&&QBY[q.key]);
const isBm=k=>!!(S.bm&&S.bm[k]);
const markSeen=q=>{if(canBm(q))S.seen[q.key]=1};
const seenCount=()=>WRITTEN.filter(q=>S.seen[q.key]).length;
const bmCount=()=>WRITTEN.filter(q=>S.bm[q.key]).length;

/* ---------- questions ----------
   mk() turns a bank entry into a question in play: shuffled options, the right indexes in cs, and the
   player's sel (chosen so far), strike (ruled out) and, once graded, pick and ok. */
function mk(base){const cs=[].concat(base.c),all=shuffle(cs.concat(base.w));
  return Object.assign({},base,{opts:all,cs:all.map((o,i)=>cs.includes(o)?i:-1).filter(i=>i>=0),multi:cs.length>1,d:domOf(base.obj),answered:false,sel:[],strike:[]})}

/* ports, acronyms and tools become quick drills; each wrong option says what it really is. card: the flashcard that
   teaches the same fact, which is due again after a miss */
const portFirst=s=>{const m=String(s||"").match(/^[\s\S]*?[.!?](?=\s|$)/);return m?m[0]:String(s||"")};
function portRich(p){const i=(EXAM.portInfo||{})[p[0]];if(!i)return null;return `<b>${p[2]} uses ${p[1]?p[1]+" ":""}${p[0]}.</b> ${i.what}${i.sec?` <b>Security:</b> ${i.sec}`:""}${i.tip?` <b>Exam tip:</b> ${i.tip}`:""}`}
function genPort(){const p=pick(EXAM.ports),I=EXAM.portInfo||{},rev=Math.random()<.5,others=sample(EXAM.ports.filter(x=>x!==p&&x[2]!==p[2]&&x[0]!==p[0]),3);
  const num=x=>x[0]+(x[1]?" ("+x[1]+")":""),what=o=>portFirst((I[o[0]]||{}).what||o[3]),ex=portRich(p);
  return rev?mk({key:"pp"+p[0],card:"p"+p[0],obj:EXAM.portObj,prompt:`A technician needs to allow <b>${p[2]}</b> through a firewall. Which port does it use by default?`,c:num(p),w:others.map(num),ex:ex||`${p[2]} uses ${p[0]} ${p[1]}. ${p[3]}`,
      why:others.map(o=>EXAM.portInfo?`${num(o)} is ${o[2]}, not this protocol. ${what(o)}`:`${o[0]} is ${o[2]}.`),gen:true})
   :mk({key:"pn"+p[0],card:"p"+p[0],obj:EXAM.portObj,prompt:`A packet capture shows traffic to port <b>${p[0]}</b>${p[1]?" ("+p[1]+")":""}. Which protocol is this most likely?`,c:p[2],w:others.map(o=>o[2]),ex:ex||`Port ${p[0]} is ${p[2]}. ${p[3]}`,
      why:others.map(o=>EXAM.portInfo?`${o[2]} uses ${o[1]?o[1]+" ":""}${o[0]}, not this port. ${what(o)}`:`${o[2]} uses port ${o[0]}.`),gen:true})}
function genAcr(pool=EXAM.acr){const a=pick(pool),others=sample(EXAM.acr.filter(x=>x!==a),3);
  return mk({key:"ac"+a[0],card:"a"+a[0],obj:a[2]||EXAM.portObj,prompt:`On the exam, what does the acronym <b>${esc(a[0])}</b> stand for?`,c:a[1],w:others.map(o=>o[1]),ex:`${a[0]} = ${a[1]}.${a[3]?" "+a[3]:""}`,why:others.map(o=>`That's ${o[0]}.${o[3]?" "+portFirst(o[3]):""}`),gen:true})}
function genTool(pool=EXAM.tools){const T=EXAM.tools,t=pick(pool),rev=Math.random()<.5,others=sample(T.filter(x=>x!==t&&x[1]!==t[1]&&x[0]!==t[0]&&(isKit(t[0])||!kin(x[0],t[0]))),3),ex=`${t[0]}: ${t[1]}. ${t[3]||""}`;
  return rev?mk({key:"tl"+t[0],card:"t"+t[0],obj:t[2],prompt:`A technician needs to <b>${t[1]}</b>. Which tool or command should be used?`,c:t[0],w:others.map(o=>o[0]),ex,why:others.map(o=>`${o[0]} is used to ${o[1]}.`),gen:true})
   :mk({key:"tn"+t[0],card:"t"+t[0],obj:t[2],prompt:`What is <b>${esc(t[0])}</b> used for?`,c:cap(t[1]),w:others.map(o=>cap(o[1])),ex,why:others.map(o=>`That's ${o[0]}.${o[3]?" "+portFirst(o[3]):""}`),gen:true})}
/* OSI layers (EXAM.osi) and address classes (EXAM.ipclass) */
function genOsi(){const O=EXAM.osi,it=pick(O.items),L=it[1],ls=sample([1,2,3,4,5,6,7].filter(x=>x!==L),3),nm=x=>`Layer ${x} – ${O.layers[x]}`;
  return mk({key:"os"+it[0],card:"o"+it[0],obj:"1.1",prompt:`Which OSI layer is most closely associated with <b>${it[0]}</b>?`,c:nm(L),w:ls.map(nm),
    ex:`<b>${cap(it[0])} belongs to Layer ${L}.</b> Layer ${L} is ${O.desc[L]} <b>Memory aid:</b> Please Do Not Throw Sausage Pizza Away (layers 1 to 7). Keywords: bits are Layer 1, MAC addresses and frames Layer 2, IP and packets Layer 3, ports and segments Layer 4, encryption and formatting Layer 6.`,
    why:ls.map(x=>`Layer ${x} is ${O.desc[x]}`),gen:true})}
const IPCLASS={A:"1–126, default mask /8 (255.0.0.0), large unicast networks",B:"128–191, default mask /16 (255.255.0.0), medium unicast networks",C:"192–223, default mask /24 (255.255.255.0), small unicast networks",D:"224–239, reserved for multicast",E:"240–255, experimental/reserved"};
function genIpClass(){let o;do{o=rr(1,254)}while(o===127);const cl=o<=126?"A":o<=191?"B":o<=223?"C":o<=239?"D":"E",ip=`${o}.${rr(0,255)}.${rr(0,255)}.${rr(1,254)}`,others=sample(["A","B","C","D","E"].filter(x=>x!==cl),3);
  return mk({key:"ic"+cl+(o%7),obj:"1.7",prompt:`Which address class does <b>${ip}</b> belong to?`,c:"Class "+cl,w:others.map(x=>"Class "+x),
    ex:`<b>The first octet is ${o}, so it is Class ${cl}</b> (${IPCLASS[cl]}). Only the first octet decides the class: A 1–126, B 128–191, C 192–223, D 224–239 (multicast), E 240–255 (experimental). 127.x.x.x is reserved for loopback. Modern networks use CIDR, but the exam still expects you to know the classes and their default masks.`,
    why:others.map(x=>`Class ${x} covers first octets ${IPCLASS[x]}, so ${o} doesn't fall in it.`),gen:true})}
/* harder subnetting questions for the mock exam and the final boss (needs engine/subnet.js) */
const dmask=p=>i2ip(maskOf(p)),hostsIn=p=>Math.pow(2,32-p)-2;
function genSubHard(){
  if(Math.random()<.55){const p=rr(19,29),a=randIp(),ipI=ip2i(a),c=calc(ipI,p),size=c.hosts+2;let h2;do{h2=c.first+rr(0,c.hosts-1)}while(h2===ipI);
    const nxt=c.net+size+rr(1,Math.min(size-2,40)),s=`${a.join(".")}/${p}`;
    return mk({key:"sx"+s,obj:"1.7",prompt:`A technician must give a new printer an address in the same subnet as the file server <b>${s}</b>. Which address is a valid choice?`,c:i2ip(h2),w:[i2ip(c.net),i2ip(c.bc),i2ip(nxt>>>0)],
      ex:explainBlock(ipI,p)+` So the subnet is <b>${i2ip(c.net)}–${i2ip(c.bc)}</b>, and any address from ${i2ip(c.first)} to ${i2ip(c.last)} (other than the server's own) is valid. <b>${i2ip(h2)}</b> is inside that range.`,
      why:[`That's the network ID of ${i2ip(c.net)}/${p}. It identifies the subnet and can't be assigned to a host.`,`That's the broadcast address of the subnet. It can't be assigned to a host.`,`That's in the next subnet (it starts at ${i2ip((c.net+size)>>>0)}), so the printer couldn't reach the server without a router.`],gen:true,hard:true})}
  let p,need,total,grow;for(let k=0;k<50;k++){p=rr(21,28);grow=Math.random()<.5;total=rr(hostsIn(p+1)+1,hostsIn(p));need=grow?Math.floor(total/1.25):total;if(grow)total=Math.ceil(need*1.25);if(need>=2&&total>hostsIn(p+1)&&total<=hostsIn(p))break}
  const lab=x=>`/${x} (${dmask(x)})`;
  return mk({key:"sz"+p+"-"+need+(grow?"g":""),obj:"1.7",prompt:grow?`A VLAN must support <b>${need}</b> hosts today and allow for 25% growth (${total} hosts total) in a single subnet. Which is the SMALLEST subnet that meets the requirement?`:`A VLAN needs <b>${total}</b> usable host addresses in a single subnet. Which is the SMALLEST subnet that meets the requirement?`,
    c:lab(p),w:[lab(p+1),lab(p-1),lab(p+2)],
    ex:`Required hosts: <b>${total}</b>. Usable hosts = 2<sup>host bits</sup> − 2. A /${p+1} gives ${hostsIn(p+1)}, which is too few. A /${p} gives ${hostsIn(p)}, which fits, so <b>/${p}</b> is the smallest subnet that works. A /${p-1} (${hostsIn(p-1)}) also fits but wastes addresses, and the question asks for the SMALLEST.`,
    why:[`A /${p+1} only gives ${hostsIn(p+1)} usable hosts, fewer than the ${total} required.`,`A /${p-1} gives ${hostsIn(p-1)} usable hosts. It works, but it's twice the size of /${p}, so it isn't the smallest.`,`A /${p+2} only gives ${hostsIn(p+2)} usable hosts, far fewer than ${total}.`],gen:true,hard:true})}
/* the kinds of quick drills: [id, name, make(domains)]. make returns a generator, or nothing if the exam or the topics don't have it */
const inDoms=(domains,o)=>!domains||domains.includes(String(domOf(o)));
const DRILLS=[
 ["acr","Acronyms",D=>{const A=EXAM.acr.filter(a=>inDoms(D,a[2]||EXAM.portObj));return A.length&&(()=>genAcr(A))}],
 ["tools","Tools",D=>{const T=(EXAM.tools||[]).filter(t=>inDoms(D,t[2]));return T.length&&(()=>genTool(T))}],
 ["ports","Ports",D=>(EXAM.ports||[]).length&&inDoms(D,EXAM.portObj)&&genPort],
 ["osi","OSI layers",D=>EXAM.osi&&inDoms(D,"1.1")&&genOsi],
 ["subnet","Subnetting",D=>EXAM.subnet&&inDoms(D,"1.7")&&genSubnetMC],
 ["class","Address classes",D=>EXAM.subnet&&EXAM.ipclass&&inDoms(D,"1.7")&&genIpClass]];
/* generators for these domains, of these kinds (only). The kind is drawn first, wrong options can come from the whole bank */
const drillFamilies=(domains,only)=>DRILLS.filter(([k])=>!only||only.includes(k)).map(([,,make])=>make(domains)).filter(Boolean);
/* what a question asks about: a drill counts as asked whichever way round its term came. used: a set of these */
const tags=q=>q.card?[q.key,q.card]:[q.key],useQ=(used,q)=>tags(q).forEach(t=>used.add(t));
function genDrill(domains,used){const F=drillFamilies(domains);if(!F.length)return null;let q=pick(F)();for(let i=0;used&&i<40&&tags(q).some(t=>used.has(t));i++)q=pick(F)();return q}
/* f: {objs (any number, none = all), dom, obj, type: mixed|written|exam|unseen|bookmarked|drills, drillShare}; not: keys already used this session,
   skipped until the selection runs out */
function poolFor(f){return WRITTEN.filter(q=>(!f.dom||f.dom==="all"||domOf(q.obj)==f.dom)&&(!f.obj||q.obj===f.obj)&&(!(f.objs||[]).length||f.objs.includes(q.obj))&&(f.type!=="exam"||q.exhibit||Array.isArray(q.c))&&(f.type!=="unseen"||!S.seen[q.key])&&(f.type!=="bookmarked"||!!S.bm[q.key]))}
/* the domains quick drills may come from: null for all. Drills cover a domain, so with picked objectives only domains picked as a whole count */
const wholeDoms=L=>Object.keys(DOMS).filter(d=>objsOf(d).every(([o])=>L.includes(o)));
const drillDomsOf=f=>f.obj?[]:(f.objs||[]).length&&f.objs.length<OBJS.length?wholeDoms(f.objs).filter(d=>EXAM.drillDoms.includes(+d)):f.dom&&f.dom!=="all"?[String(f.dom)].filter(d=>EXAM.drillDoms.includes(+d)):null;
const drillsFit=f=>{const D=drillDomsOf(f);return !D||D.length>0};
function genQ(f={},not){
  const domains=drillDomsOf(f);
  if(f.type==="drills")return drillsFit(f)?genDrill(domains,not):null;
  if(f.drills!==false&&drillsFit(f)&&(!f.type||f.type==="mixed")&&Math.random()<(f.drillShare??.12)){const q=genDrill(domains,not);if(q)return q}
  let pool=poolFor(f);if(not){const rest=pool.filter(q=>!not.has(q.key));if(rest.length||f.type==="unseen")pool=rest}
  return pool.length?mk(pick(pool)):null}
/* an exam-shaped set: each domain gets its share of the questions, and nothing repeats */
function examSet(n){const out=[],used=new Set(),ds=Object.keys(DOMS),counts={};let tot=0;
  ds.forEach(d=>{counts[d]=Math.round(n*DOMS[d][1]/100);tot+=counts[d]});counts[ds[ds.length-1]]+=n-tot;
  ds.forEach(d=>{const pool=shuffle(WRITTEN.filter(q=>domOf(q.obj)==d));for(let i=0;i<counts[d];i++){const b=pool.find(q=>!used.has(q.key));if(b){used.add(b.key);out.push(mk(b))}else{const q=genDrill(null,used);useQ(used,q);out.push(q)}}});
  const qs=shuffle(out);
  if(EXAM.subnet){let k=Math.max(1,Math.round(n*.03));for(let i=0;i<qs.length&&k;i++)if(String(qs[i].d)==="1"&&qs[i].obj!=="1.7"&&Math.random()<.5){qs[i]=genSubHard();k--}}
  return qs}

/* ---------- what you know ---------- */
const objStat=o=>{const x=S.obj[o]||{c:0,a:0};return {a:x.a,c:x.c,p:x.a?x.c/x.a:null}};
const acc=o=>{const x=objStat(o);return x.a?Math.round(x.p*100)+"%":"new"};
/* the link light of an objective: off (not tried), red, amber, green */
const ledOf=p=>p==null?"":p>=.8?"g":p>=.6?"a":"r";
const LED_WORD={"":"not tried",g:"80% or better",a:"60 to 79%",r:"under 60%"};
/* weakest first; a small-sample correction keeps one lucky answer from counting as mastery */
function coachWeak(n){return OBJS.map(([o,t])=>{const x=objStat(o);return {o,t,s:(x.c+1)/(x.a+2),a:x.a,p:x.p}}).sort((a,b)=>a.s-b.s||a.a-b.a).slice(0,n||3)}
const weakest=()=>coachWeak(1)[0].o;
/* readiness: accuracy weighted by each domain's share of the exam, minus lucky guesses */
function readiness(){let w=0,s=0;const per={};
  Object.entries(DOMS).forEach(([d,v])=>{const x=S.dom[d],p=x&&x.a>=10?x.c/x.a:null;per[d]=p;if(p!=null){w+=v[1];s+=p*v[1]}});
  let pct=w?Math.round(s/w*100):null;
  if(pct!=null){const A=Object.values(S.dom).reduce((t,x)=>t+x.a,0);if(A)pct=Math.max(0,pct-Math.round(S.luck/A*100))}
  return {pct,per,cover:w}}
/* chance of passing, from the last boss fights and mock exams: mocks count double, recent ones more */
function passEst(){const ex=S.exams.slice(-8);if(ex.length<2)return null;let w=0,s=0;ex.forEach((e,i)=>{const wt=(e.k==="mock"?2:1)*(1+i/ex.length);w+=wt;s+=wt*e.p});
  const mean=s/w,sd=Math.max(4,10/Math.sqrt(ex.length)),need=passPct(),z=(mean-need)/sd;return {mean:Math.round(mean),need:Math.round(need),p:Math.round(100/(1+Math.exp(-1.702*z)))}}
const bestExam=k=>{const v=S.exams.filter(e=>e.k===k).map(e=>e.p);return v.length?Math.max(...v):null};

/* ---------- review pile: a missed question is due at once, then after 1 day and 3 days, then it graduates ---------- */
const GAP=[1,3],GRAD=3;
const isDue=(m,n)=>!(m.due>(n||Date.now()));
const missDueN=()=>S.miss.filter(m=>isDue(m)).length;
function missPick(n,pile=S.miss){const now=Date.now();return shuffle(pile.filter(m=>isDue(m,now))).concat(pile.filter(m=>!isDue(m,now)).sort((a,b)=>a.due-b.due)).slice(0,n)}
/* a missed drill has no place in Review: its flashcard is due instead */
function addMiss(q){if(q.pbq)return;if(q.gen)return cardMiss(q);const e=S.miss.find(m=>m.key===q.key);if(e){e.box=0;e.due=0;return}S.miss.push({key:q.key,box:0,due:0});if(S.miss.length>80)S.miss.shift()}
function missHit(k){const m=S.miss.find(x=>x.key===k);if(!m||!isDue(m))return false;m.box++;logDay("r");if(m.box>=GRAD){S.miss=S.miss.filter(x=>x!==m);return "grad"}m.due=Date.now()+GAP[m.box-1]*DAY;return "step"}
function fromMiss(m){const b=QBY[m.key];return b?mk(b):genDrill()}

/* ---------- smart session: due mistakes first, then weak and unseen questions ---------- */
function smartSet(n){const due=missPick(Math.round(n*.4),S.miss.filter(m=>isDue(m))).map(fromMiss),used=new Set(due.map(q=>q.key)),out=due.slice();
  const weak=coachWeak(6).map(x=>x.o),share=k=>Math.round((n-due.length)*k);
  const take=(pool,k)=>shuffle(pool.filter(q=>!used.has(q.key))).slice(0,k).forEach(q=>{used.add(q.key);out.push(mk(q))});
  take(WRITTEN.filter(q=>weak.includes(q.obj)),share(.5));
  take(WRITTEN.filter(q=>!S.seen[q.key]),share(.35));
  if(drillsFit({}))for(let i=0;i<Math.max(0,Math.min(2,n-out.length));i++){const q=genDrill(null,used);if(q){useQ(used,q);out.push(q)}}
  take(WRITTEN,n-out.length);return shuffle(out.slice(0,n))}
/* today's ten: the same for everyone on the same day */
function dailyQs(day){const rnd=seeded(EXAM.id+(day||dayKey()));return sShuffle(WRITTEN,rnd).slice(0,10).map(mk)}
