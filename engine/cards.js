/* =====================================================================
   FLASHCARDS — spaced repetition. A card you know comes back after 1, 3, 7,
   14, 30 and 60 days; one you don't comes back in the same session.
   Three ways to answer: flip it, choose from four, or type the answer.
   Saved per card: S.fc[key]={b: box 0-4, due, iv: days between the last two}
   ===================================================================== */
const FC_INT=[0,1,3,7,14],FC_MAX=20;
const hash6=s=>{let h=5381;for(const c of String(s))h=(Math.imul(h,33)^c.charCodeAt(0))>>>0;return h.toString(36)};
const chkKey=(o,t)=>`k${o}-${hash6(t)}`;
/* q asks for the answer to type or choose; a lists what counts as right; u: answers that look alike are still different */
let DECKS=null;
function decks(){if(DECKS)return DECKS;const alt=s=>String(s).split(/\s*\/\s*/).concat(s);
  const D={ports:{t:"Ports",cards:(EXAM.ports||[]).map(p=>({k:"p"+p[0],f:`Port ${p[0]} ${p[1]||""}`,b:`<b>${p[2]}</b><br>${p[3]}`,q:`Which port does <b>${p[2]}</b> use?`,a:alt(p[0]),c:p[0],o:EXAM.portObj}))},
   acr:{t:"Acronyms",cards:EXAM.acr.map(a=>({k:"a"+a[0],f:a[0],b:`<b>${esc(a[1])}</b>${a[3]?"<br>"+a[3]:""}`,q:`Which acronym is <b>${esc(a[1])}</b>?`,a:[a[0]],c:a[0],o:a[2]||EXAM.portObj}))},
   tools:{t:EXAM.toolsTitle||"Tools and commands",cards:(EXAM.tools||[]).map(t=>({k:"t"+t[0],f:t[0],b:`<b>${cap(t[1])}</b>${t[3]?"<br>"+t[3]:""}`,q:`What do you use to <b>${t[1]}</b>?`,a:alt(t[0]).concat(t[0].replace(/\.(msc|exe)$/,""),t[4]||[]),c:t[0],o:t[2]}))},
   osi:{t:"OSI layers",cards:((EXAM.osi||{}).items||[]).map(([n,L])=>{const nm=EXAM.osi.layers[L];return {k:"o"+n,f:cap(n),b:`<b>Layer ${L}, ${nm}</b><br>${cap(EXAM.osi.desc[L].replace(/^[^:]*:\s*/,""))}`,q:`Which OSI layer goes with <b>${n}</b>?`,a:[String(L),"layer "+L,nm],c:`Layer ${L}, ${nm}`,u:1,o:"1.1"}})},
   facts:{t:"Key facts",cards:(EXAM.facts||[]).map((x,i)=>({k:"f"+i,f:plain(x[0]),b:x[1]}))},
   chk:{t:"Exam checklist",cards:OBJS.flatMap(([o])=>(lessonOf(o).chk||[]).map(([t,d])=>({k:chkKey(o,t),f:plain(t),b:d,o})))}};
  for(const k in D)if(!D[k].cards.length)delete D[k];return DECKS=D}
const allCards=()=>Object.values(decks()).flatMap(d=>d.cards);
/* the cards of a deck, of one objective ("chk:1.4") or of everything */
const deckCards=id=>id==="due"?allCards():/^chk:/.test(id)?((decks().chk||{cards:[]}).cards.filter(c=>c.o===id.slice(4))):(decks()[id]||{cards:[]}).cards;
const deckName=id=>id==="due"?"Today's cards":/^chk:/.test(id)?`Checklist ${id.slice(4)}`:(decks()[id]||{t:"Cards"}).t;
const isNew=c=>!S.fc[c.k],cardDue=(c,now)=>S.fc[c.k]&&S.fc[c.k].due<=(now||Date.now());
function fcDueAll(){const now=Date.now();return allCards().filter(c=>cardDue(c,now)).length}
const newToday=()=>(today().n||0),newLeft=()=>Math.max(0,(S.fcNew==null?10:S.fcNew)-newToday());

let FC=null;
function fcHome(stay){const D=decks(),now=Date.now(),A=allCards(),due=A.filter(c=>cardDue(c,now)).length,fresh=Math.min(newLeft(),A.filter(isNew).length),days=Array.from({length:7},(_,i)=>A.filter(c=>S.fc[c.k]&&(i?S.fc[c.k].due>now+(i-1)*DAY&&S.fc[c.k].due<=now+i*DAY:cardDue(c,now))).length),mx=Math.max(1,...days),n=due+fresh;
  view(`${pageHead("Flashcards","A few minutes a day. Cards you know come back later and later.",{back:["Learn","studyHome()"]})}
   <div class="rows">${Object.entries(D).map(([k,d])=>{const x=d.cards.filter(c=>cardDue(c,now)).length,nw=d.cards.filter(isNew).length,kn=d.cards.filter(c=>S.fc[c.k]&&S.fc[c.k].b>=3).length;return `<button class="rw" onclick="deckSheet('${k}')"><span class="rw-i">${ic("cards")}</span><span class="rw-t"><b>${d.t}</b><small>${kn} known, ${d.cards.length-kn-nw} learning, ${nw} new</small><span class="dk"><i class="g" style="width:${kn/d.cards.length*100}%"></i><i class="a" style="width:${(d.cards.length-kn-nw)/d.cards.length*100}%"></i></span></span><span class="rw-m ${x?"a":""}">${x?x+" due":""}</span></button>`}).join("")}</div>
   <h2>How to answer</h2>${seg("How to answer",[["flip","Flip"],["pick","Choose"],["type","Type"]],S.fcm||"flip",v=>`S.fcm='${v}';save();fcHome(true)`)}<p class="note">${{flip:"Think of the answer, flip the card, rate yourself.",pick:"Pick the answer from four. Decks that don't fit this are flipped.",type:"Type the port, acronym or command. The hardest way, and it sticks best."}[S.fcm||"flip"]}</p>
   <h2>New cards a day</h2>${seg("New cards a day",[[0,"0"],[10,"10"],[20,"20"],[40,"40"]],S.fcNew==null?10:S.fcNew,v=>`S.fcNew=${v};save();fcHome(true)`)}
   <h2>Coming back</h2><div class="fore" role="img" aria-label="Cards due over the next seven days: ${days.join(", ")}">${days.map((x,i)=>`<div data-tip="${i?dayName(dayKey(now+i*DAY)):"Now"}: ${plural(x,"card")}"><b class="num">${x||""}</b><span><i style="height:${x?Math.max(6,x/mx*100):0}%"></i></span><small>${i?dayDate(dayKey(now+i*DAY)).toLocaleDateString("en-US",{weekday:"short"}):"Now"}</small></div>`).join("")}</div>
   <div class="actbar"><span class="hint">${n?[due?`${due} due`:"",fresh?`${fresh} new`:""].filter(Boolean).join(", "):"Nothing due right now"}</span><button class="btn" onclick="startFC('${n?"due":"any"}')">${n?`Study ${Math.min(FC_MAX,n)}`:"Study ahead"}</button></div>`,{tab:"learn",nav:["fcHome"],scene:"study",stay})}
function deckSheet(k){const d=decks()[k],now=Date.now(),x=d.cards.filter(c=>cardDue(c,now)).length,nw=d.cards.filter(isNew).length;
  sheet(d.t,`<div class="rows">${rowBtn({icon:"cards",t:"Study this deck",d:[x?`${x} due`:"",nw?`${nw} new`:""].filter(Boolean).join(", ")||"Nothing due, so it picks the oldest",go:`closeModal();startFC('${k}')`,cls:"hot"})}${rowBtn({icon:"swap",t:"Shuffle the whole deck",d:"20 random cards, due or not",go:`closeModal();startFC('${k}',true)`})}${rowBtn({icon:"list",t:"Look through all cards",d:`${d.cards.length} cards`,go:`closeModal();deckList('${k}')`})}</div>`)}
function deckList(k){const d=decks()[k];view(`${pageHead(d.t,`${d.cards.length} cards. The light shows how well you know each one.`,{back:["Flashcards","fcHome()"]})}<dl class="tbl">${d.cards.map(c=>{const s=S.fc[c.k];return `<div><dt><i class="led ${!s?"":s.b>=3?"g":s.b?"a":"r"}"></i>${esc(c.f)}</dt><dd><span>${c.b}</span></dd></div>`}).join("")}</dl>`,{tab:"learn",nav:["fcHome"],scene:"study"})}

/* ---------- a session ---------- */
function startFC(id,all){const now=Date.now(),A=deckCards(id==="any"?"due":id);if(!A.length)return fcHome();let L;
  if(all)L=shuffle(A);else{const due=shuffle(A.filter(c=>cardDue(c,now))),nw=A.filter(isNew),lim=id==="due"?newLeft():FC_MAX;L=due.concat((id==="due"?spreadNew(nw,lim):shuffle(nw).slice(0,lim)));if(!L.length)L=A.slice().sort((a,b)=>((S.fc[a.k]||{}).due||0)-((S.fc[b.k]||{}).due||0))}
  FC={id,cards:L.slice(0,FC_MAX),i:0,flip:false,n:0,again:0,first:{},from:SCREEN,mode:S.fcm||"flip"};showFC()}
/* new cards from every deck in turn, not 400 checklist items in a row */
function spreadNew(nw,lim){const by=Object.values(decks()).map(d=>shuffle(d.cards.filter(c=>nw.includes(c)))),out=[];while(out.length<lim&&by.some(x=>x.length))for(const x of by)if(x.length&&out.length<lim)out.push(x.pop());return out}
const fcMode=c=>FC.mode==="type"&&c.a?"type":FC.mode==="pick"&&(c.c||deckOf(c).cards.length>=8)?"pick":"flip";
const deckOf=c=>Object.values(decks()).find(d=>d.cards.includes(c))||{cards:[]};
/* four choices: the answer side of the same deck, same objective first */
function fcOpts(c){if(FC.optsFor===c)return FC.opts;const D=deckOf(c).cards,val=x=>c.c?x.c:x.b,seen=new Set([val(c)]),pool=shuffle(D.filter(x=>x.o===c.o)).concat(shuffle(D)),w=[];for(const x of pool){if(w.length>=3)break;const v=val(x);if(x===c||seen.has(v)||(c.a&&x.c&&!c.u&&related(x.c,c.c)))continue;seen.add(v);w.push(v)}
  FC.optsFor=c;FC.opts=shuffle([val(c)].concat(w));FC.right=val(c);return FC.opts}
function showFC(){const c=FC.cards[FC.i];if(!c)return fcEnd();const m=fcMode(c),n=FC.cards.length,st=S.fc[c.k],nx=FC.flip?RATE.map((r,i)=>ivWord(nextIv(st,i))):[];
  const ask=m==="flip"?`<div class="fc-f">${esc(c.f).replace(/([a-z])\/(?=[a-z])/gi,"$1/<wbr>")}</div>`:c.q?`<div class="prompt">${c.q}</div>`:`<div class="prompt">${esc(c.f)}</div>`;
  const back=`<div class="fc-b">${m==="flip"?"":`<p class="fc-t">${esc(c.f)}</p>`}${c.b}</div>`;
  focusView(`<div class="rh"><button class="ib" onclick="fcLeave()" aria-label="End the session">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>${esc(deckName(FC.id==="any"?"due":FC.id))}</b><span>${FC.i+1} of ${n}</span></div>${meter(FC.i/n*100,"thin")}</div></div>
   ${m==="flip"?`<button class="fc ${FC.flip?"flip":""}" onclick="flipFC()" aria-label="${FC.flip?"Show the front":"Show the answer"}">${FC.flip?`<div class="fc-s">${esc(c.f)}</div>${back}`:`${ask}<span class="fc-h">${st?"":"New card. "}Tap to flip</span>`}</button>`
    :`<div class="fc open">${ask}${m==="pick"&&!FC.flip?`<div class="opts">${fcOpts(c).map((o,i)=>`<button class="opt" onclick="pickFC(${i})"><span class="k">${LET[i]}</span><span class="ot">${c.c?esc(o):o}</span></button>`).join("")}</div>`:""}
      ${m==="type"&&!FC.flip?`<form class="fc-in" onsubmit="typeFC();return false"><input class="ans" id="fcin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"><button class="btn">Check</button></form>`:""}
      ${FC.flip?`<div class="vd ${FC.ok?"ok":"no"}" role="status"><b>${FC.ok?"Correct":FC.said?"Not quite":"No answer"}</b><span>${FC.ok?"":FC.said?`You said ${esc(plain(FC.said))}`:""}</span></div>${back}`:""}</div>`}
   <div class="actbar rate">${FC.flip?RATE.map((r,i)=>`<button class="btn ${i===(FC.ok===false?0:2)?"":"ghost"}" onclick="rateFC(${i})">${r}<small>${nx[i]}</small></button>`).join(""):m==="flip"?`<span class="hint">Say the answer first</span><button class="btn" onclick="flipFC()">Show answer</button>`:`<span class="hint">${m==="type"?"Not sure? Leave it empty":"Pick one"}</span>`}</div>`,{keys:fcKeys,nav:["fcHome"],scene:"study",stay:FC.flip});
  if(m==="type"&&!FC.flip){const e=document.getElementById("fcin");if(e&&e.focus)e.focus()}}
const RATE=["Again","Hard","Good","Easy"];
function fcKeys(e){if(!FC)return;const c=FC.cards[FC.i],m=c&&fcMode(c);if(typing(e))return;if(e.key===" "||(e.key==="Enter"&&!FC.flip)){if(e.preventDefault)e.preventDefault();if(m==="flip")flipFC();return}
  const n=+e.key;if(FC.flip){if(n>=1&&n<=4)rateFC(n-1);else if(e.key==="Enter")rateFC(FC.ok===false?0:2)}else if(m==="pick"&&n>=1&&n<=4)pickFC(n-1)}
function flipFC(){FC.flip=!FC.flip;FC.ok=null;sfx("flip");showFC()}
function pickFC(i){if(FC.flip)return;FC.said=FC.opts[i];FC.ok=FC.said===FC.right;FC.flip=true;sfx(FC.ok?"ok":"bad");showFC()}
const fcNorm=s=>String(s||"").toLowerCase().replace(/[\s\-_.()]+/g,"");
function typeFC(){const e=document.getElementById("fcin"),c=FC.cards[FC.i];if(FC.flip)return;FC.said=String(e&&e.value||"").trim();FC.ok=!!FC.said&&c.a.some(a=>fcNorm(a)===fcNorm(FC.said));FC.flip=true;sfx(FC.ok?"ok":"bad");showFC()}
/* 0 again, 1 hard, 2 good, 3 easy: days until the card comes back */
function nextIv(st,r){const b=st?st.b:0,iv=st&&st.iv||FC_INT[b];if(r===0)return 0;if(r===1)return Math.max(1,Math.round((iv||1)*.8));
  if(b>=4)return Math.min(120,Math.round(iv*(r===3?2.6:2.1)));return Math.max(1,Math.round(FC_INT[Math.min(4,b+(r===3?2:1))]*(r===3?1.2:1)))}
const ivWord=d=>!d?"this session":d===1?"1 day":d<45?`${d} days`:`${Math.round(d/30)} months`;
function rateFC(v){const r=v===true?2:v===false?0:+v,c=FC.cards[FC.i];if(!c)return;const st=S.fc[c.k],iv=nextIv(st,r),b=st?st.b:0;if(!st)logDay("n");
  S.fc[c.k]={b:r===0?0:r===1?Math.max(1,b):Math.min(4,b+(r===3?2:1)),due:Date.now()+iv*DAY,iv};
  if(FC.first[c.k]==null)FC.first[c.k]=r;if(r===0){FC.again++;if(FC.cards.filter(x=>x===c).length<4)FC.cards.push(c)}
  FC.n++;S.fcCount=(S.fcCount||0)+1;logDay("f");qev("fc",1);if(S.fcCount>=50)award("cards");FC.i++;FC.flip=false;FC.ok=null;FC.said="";markActive();save();showFC()}
/* the Tutor puts terms you couldn't explain into the deck */
function fcMark(k,ok){const st=S.fc[k];if(ok&&st)return;S.fc[k]=ok?{b:1,due:Date.now()+DAY,iv:1}:{b:0,due:Date.now(),iv:0};if(!st)logDay("n")}
/* a term you missed in a drill or a game is due in its deck at once. One slip doesn't send a card you know back to the start */
let CARD_KEYS=null;const hasCard=k=>(CARD_KEYS||(CARD_KEYS=new Set(allCards().map(c=>c.k)))).has(k);
function cardMiss(q){const k=q.card;if(!k||!hasCard(k))return;const st=S.fc[k];S.fc[k]={b:st?Math.min(1,st.b):0,due:Date.now(),iv:0}}
on("round:end",({r})=>{const n=new Set((r.qs||[]).filter(q=>q.gen&&q.answered&&!q.ok&&q.card&&hasCard(q.card)).map(q=>q.card)).size;
  if(n)r.lines=(r.lines||[]).concat(n===1?"The term you missed is now due in Flashcards.":`The ${n} terms you missed are now due in Flashcards.`)});
function fcEnd(){const F=FC,u=Object.values(F.first),kn=u.filter(r=>r>=2).length,due=fcDueAll(),left=due+Math.min(newLeft(),allCards().filter(isNew).length);
  focusView(`<div class="ph"><h1>Cards done</h1><div class="ph-r"><button class="ib" onclick="fcLeave()" aria-label="Close">${ic("x")}</button></div></div><section class="res"><div class="res-n"><b class="big num">${kn}/${u.length}</b><span>known on the first try</span></div>${leds(u.map(r=>r>=2?"g":r?"a":"r"),`${kn} of ${u.length} known`)}<p>${F.again?`${plural(F.again,"card")} needed another look and will come back soon.`:"Nothing to repeat."} ${left?`${left} more waiting today.`:"Nothing else is due today."}</p></section>
   <div class="actbar"><button class="btn ghost" onclick="fcHome()">Decks</button>${left?`<button class="btn" onclick="startFC('due')">Keep going</button>`:`<button class="btn" onclick="fcLeave()">Done</button>`}</div>`,{scene:"home"});keyHandler=null}
function fcLeave(){const f=FC&&FC.from;FC=null;openScreen(f&&f[0]!=="round"?f:["fcHome"])}
