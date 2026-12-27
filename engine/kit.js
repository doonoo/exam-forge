/* =====================================================================
   KIT — the parts every screen is made of: icons, the header, the five tabs,
   screens and focus mode, sheets, messages, link lights and the patch panel,
   themes and text size.
   ===================================================================== */

/* ---------- icons: 24 × 24 line drawings in the current text color ---------- */
const ICONS={
 undo:'<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 home:'<path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10"/>',
 learn:'<path d="M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zm0 0V20"/>',
 practice:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/>',
 labs:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>',
 progress:'<path d="M4 4v16h16M8.5 16v-4M13 16V8M17.5 16v-6"/>',
 cards:'<rect x="3.5" y="7.5" width="12" height="13" rx="2"/><path d="M8 4.5h10.5a2 2 0 0 1 2 2V17"/>',
 tutor:'<path d="M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.5V16c3 2.5 8 2.5 11 0v-4.5M21.5 9.5V15"/>',
 list:'<path d="M8.5 6h12M8.5 12h12M8.5 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 bolt:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
 boss:'<path d="M12 3.5A7.5 7.5 0 0 0 4.5 11c0 2.6 1.2 4.4 3 5.5v3.5h9v-3.5c1.8-1.1 3-2.9 3-5.5A7.5 7.5 0 0 0 12 3.5zM10.5 20v-2.5M13.5 20v-2.5"/><circle cx="9" cy="11.5" r="1.3"/><circle cx="15" cy="11.5" r="1.3"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
 mock:'<path d="M6 3.5h8L18.5 8v12.5H6zM14 3.5V8h4.5M9 12.5h6M9 16h6"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 custom:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 coach:'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 review:'<path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3L3.5 8.3M3.5 3.5v4.8h4.8"/>',
 pbq:'<rect x="3" y="4.5" width="6" height="5" rx="1"/><rect x="3" y="14.5" width="6" height="5" rx="1"/><rect x="15" y="4.5" width="6" height="5" rx="1"/><rect x="15" y="14.5" width="6" height="5" rx="1"/><path d="m9 7 6 10M9 17l6-10"/>',
 cases:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5a3 3 0 0 1 6 0M8.5 11.5l1.5 1.5 3-3M8.5 17h7"/>',
 cram:'<path d="M6 3.5h12v17l-6-4-6 4zM9.5 8h5M9.5 11.5h5"/>',
 star:'<path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.9l5.8-.8z"/>',
 flag:'<path d="M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 left:'<path d="M14.5 5.5 8 12l6.5 6.5"/>',right:'<path d="M9.5 5.5 16 12l-6.5 6.5"/>',down:'<path d="M5.5 9.5 12 16l6.5-6.5"/>',up:'<path d="M5.5 14.5 12 8l6.5 6.5"/>',
 more:'<circle cx="5" cy="12" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="19" cy="12" r=".9"/>',
 note:'<path d="M5 4h14v11l-5 5H5zM19 15h-5v5M8.5 8.5h7M8.5 12h4"/>',
 calc:'<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
 music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
 gear:'<path d="m12 3 7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>',
 trophy:'<path d="M7.5 4.5h9v5a4.5 4.5 0 0 1-9 0zM7.5 6h-3v1.5a3 3 0 0 0 3 3M16.5 6h3v1.5a3 3 0 0 1-3 3M12 14v3.5M8.5 20h7M10 17.5h4"/>',
 flame:'<path d="M12 3.5c.5 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2.2-4.7.3 1.5 1 2.2 1.8 2.7-.2-3 0-6 1.5-8.5z"/>',
 freeze:'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
 gift:'<rect x="4.5" y="10.5" width="15" height="10" rx="1"/><path d="M3.5 7h17v3.5h-17zM12 7v13.5M12 7C10 3 6 4 7.5 7M12 7c2-4 6-3 4.5 0"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
 bulb:'<path d="M9.5 17.5h5M10.5 20.5h3M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3.5z"/>',
 play:'<path d="M7.5 5v14l11-7z"/>',keys:'<rect x="2.5" y="6.5" width="19" height="11.5" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14.3h9"/>',
 net:'<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 8v4l-5 4M12 12l5 4"/>',
 subnet:'<rect x="3" y="7.5" width="18" height="9" rx="1"/><path d="M12 7.5v9M16.5 7.5v9M18.8 7.5v9"/>',
 print:'<path d="M7 9V4h10v5M7 17H4.5V9h15v8H17M7 14h10v6H7z"/>',heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
 shield:'<path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',skip:'<path d="M5.5 6v12l8-6zM17.5 6v12"/>',
 link:'<path d="m9.5 14.5 5-5M8 11l-2.2 2.2a3.5 3.5 0 0 0 5 5L13 16M16 13l2.2-2.2a3.5 3.5 0 0 0-5-5L11 8"/>',
 share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6.5h14V13"/>',save:'<path d="M5 4.5h11.5l3 3v12H5zM8 4.5v5h7v-5M8 19.5v-6h8.5v6"/>',swap:'<path d="M4 8.5h13M13.5 5 17 8.5 13.5 12M20 15.5H7M10.5 12 7 15.5l3.5 3.5"/>',
 cut:'<path d="M4 12h16"/><path d="M8.5 7.5C9 6 10.3 5 12 5c2 0 3.5 1 3.8 2.5M8 16.5c.4 1.6 2 2.5 4 2.5s3.8-1 3.8-2.8"/>',fix:'<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3.5 17l3.5 3.5 5-5a4.5 4.5 0 0 0 5.6-6L14.5 12 12 9.5z"/>',set:'<path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>',
 path:'<circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="5.5" r="2"/><path d="M7.5 18.5h7a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6h7"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',cloud:'<path d="M7 18.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7 1.2 3.5 3.5 0 0 1-.2 6.8z"/>'};
const ic=(n,cls)=>`<svg class="i${cls?" "+cls:""}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.list}</svg>`;
const put=(id,html)=>{const e=document.getElementById(id);if(e)e.innerHTML=html;return e};
const bodyClass=(c,v)=>{if(document.body&&document.body.classList)document.body.classList.toggle(c,!!v)};
const calm=(()=>{try{return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}})();

/* ---------- messages: up to three at a time, above everything ---------- */
let TOASTS=[],toastId=0;
const TOAST_IC={trophy:"trophy",freeze:"freeze",quest:"check",level:"progress",warn:"flag",music:"music"};
function toast(h,kind){const t={id:++toastId,h,kind:kind||""};TOASTS.push(t);if(TOASTS.length>3)TOASTS.shift();toastDraw();setTimeout(()=>{TOASTS=TOASTS.filter(x=>x!==t);toastDraw()},kind==="trophy"?4200:3000)}
function toastDraw(){put("toast",TOASTS.map(t=>`<div class="ts ${t.kind}${t.id===toastId?" new":""}">${TOAST_IC[t.kind]?ic(TOAST_IC[t.kind]):""}<span>${t.h}</span></div>`).join(""))}

/* ---------- sheets: from the bottom on a phone, centered on a wide screen ---------- */
let sheetBack=null;
function sheet(title,body,foot,cls){try{sheetBack=document.activeElement}catch(e){}
  put("modal",`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet ${cls||""}" role="dialog" aria-modal="true" aria-label="${esc(strip(title))}">
    <div class="sheet-h"><h2>${title}</h2><button class="ib" onclick="closeModal()" aria-label="Close">${ic("x")}</button></div><div class="sheet-b">${body}</div>${foot?`<div class="sheet-f">${foot}</div>`:""}</div></div>`);
  bodyClass("held",true)}
/* a question before something that can't be undone */
function askFirst(title,text,yes,onYes,danger){sheet(title,`<p>${text}</p>`,`<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn${danger?" danger":""}" onclick="${onYes}">${yes}</button>`,"ask")}
function closeModal(){put("modal","");bodyClass("held",false);emit("closed");try{if(sheetBack&&sheetBack.focus&&sheetBack.isConnected)sheetBack.focus()}catch(e){}sheetBack=null}
const modalOpen=()=>{const m=document.getElementById("modal");return !!(m&&m.innerHTML)};

document.addEventListener("keydown",e=>{
  if(modalOpen()){if(e.key==="Escape"){emit("escape");closeModal();return}if(typeof calcKey==="function")calcKey(e);return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  /* Enter on a focused button already clicks it */
  if(e.key==="Enter"&&e.target&&/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName||""))return;
  if(keyHandler)keyHandler(e)});

/* ---------- screens ----------
   view() draws a normal screen; focus() draws one without the header and tabs, for rounds, labs and lessons.
   nav names the screen so the Back button of the phone or browser can return to it: ["studyObj","1.1"]. */
const TABS=[["home","Home","home()"],["learn","Learn","studyHome()"],["practice","Practice","playHub()"],["labs","Labs","labList()"],["progress","Progress","progressScreen()"]];
let TAB="home",SCREEN=["home"],navBack=false;
function drawTabs(){put("tabs",TABS.map(([k,n,go])=>`<button class="tab" ${k===TAB?'aria-current="page"':""} onclick="${go}">${ic(k)}<span>${n}</span></button>`).join(""))}
function screenAt(o){
  if(o.nav){const same=SCREEN.join()===o.nav.join();SCREEN=o.nav;
    if(!navBack)try{if(typeof history!=="undefined"&&history.pushState)history[same?"replaceState":"pushState"]({ef:o.nav},"")}catch(e){}}
  navBack=false}
let shown=0;                                             /* the panel lights up only on the first screen */
function view(html,o){o=o||{};if(!o.live)stopTimer();if(shown++)bodyClass("boot",false);keyHandler=o.keys||null;bodyClass("focus",false);
  if(o.tab&&o.tab!==TAB)TAB=o.tab;drawTabs();app.innerHTML=html;screenAt(o);
  if(!o.stay)window.scrollTo(0,0);emit("screen",{tab:TAB,scene:o.scene||"home"})}
function focusView(html,o){o=o||{};if(!o.live)stopTimer();shown++;bodyClass("boot",false);keyHandler=o.keys||null;bodyClass("focus",true);app.innerHTML=html;screenAt(o);
  if(!o.stay)window.scrollTo(0,0);if(o.scene)emit("screen",{tab:TAB,scene:o.scene})}
/* names the Back button can return to; every entry is a screen without unsaved work */
const SCREENS={home:()=>home(),studyHome:q=>studyHome(q),studyObj:(o,t)=>studyObj(o,t),tutorHome:()=>tutorHome(),fcHome:()=>fcHome(),refHome:t=>refHome(t),objMap:()=>objMap(),cramSheet:()=>cramSheet(),
  playHub:()=>playHub(),practiceSetup:()=>practiceSetup(),customSetup:()=>customSetup(),coachHome:()=>coachHome(),reviewHub:()=>reviewHub(),dailyHub:()=>dailyHub(),rapidHub:()=>rapidHub(),bossHub:()=>bossHub(),mockHub:()=>mockHub(),
  labList:()=>labList(),swHome:()=>EXAM.subnet?swHome():labList(),simList:()=>simList(),caseList:()=>caseList(),nlHome:()=>nlHome(),progressScreen:()=>progressScreen(),trophies:()=>trophies(),settingsScreen:()=>settingsScreen(),saveScreen:()=>saveScreen()};
function openScreen(nav){const [n,...a]=nav||["home"];(SCREENS[n]||SCREENS.home)(...a)}
try{if(window.addEventListener)window.addEventListener("popstate",e=>{
  if(modalOpen()){closeModal();try{history.pushState({ef:SCREEN},"")}catch(x){}return}
  if(typeof R!=="undefined"&&R&&!R.finished){if(R.kind==="mock")saveMock();stopTimer();R=null}
  navBack=true;openScreen(e.state&&e.state.ef);navBack=false})}catch(e){}

/* ---------- small parts ---------- */
const backBtn=(label,go)=>`<button class="backb" onclick="${go}">${ic("left")}<span>${label}</span></button>`;
const pageHead=(title,lead,o)=>{o=o||{};return `<div class="ph">${o.back?backBtn(o.back[0],o.back[1]):""}<h1>${title}</h1>${o.right?`<div class="ph-r">${o.right}</div>`:""}</div>${lead?`<p class="lead">${lead}</p>`:""}`};
/* a row you can tap: icon, title, one line about it, and where you stand */
const rowBtn=o=>`<button class="rw ${o.cls||""}" onclick="${o.go}" ${o.off?"disabled":""}>${o.icon?`<span class="rw-i">${ic(o.icon)}</span>`:o.lead||""}<span class="rw-t"><b>${o.t}</b>${o.d?`<small>${o.d}</small>`:""}</span>${o.m!=null&&o.m!==""?`<span class="rw-m ${o.mc||""}">${o.m}</span>`:""}</button>`;
const seg=(label,items,val,fn)=>`<div class="seg" role="group" aria-label="${label}">${items.map(([v,l])=>`<button aria-pressed="${String(v)===String(val)}" onclick="${fn(v)}">${l}</button>`).join("")}</div>`;
const chipSet=(items,on,go)=>`<div class="chips">${items.map(([v,l])=>`<button class="chipt ${on(v)?"on":""}" aria-pressed="${on(v)}" onclick="${go(v)}">${l}</button>`).join("")}</div>`;
const meter=(p,cls)=>`<div class="meter ${cls||""}"><i style="width:${clamp(p||0,0,100)}%"></i></div>`;
const starsHtml=(n,of)=>`<span class="stars" role="img" aria-label="${n} of ${of||3} stars">${Array.from({length:of||3},(_,i)=>`<i class="${i<n?"on":""}">★</i>`).join("")}</span>`;
const swToggle=(on,go,label,note)=>`<button class="sw" role="switch" aria-checked="${!!on}" onclick="${go}"><span class="sw-l">${label}${note?`<small>${note}</small>`:""}</span><span class="sw-k"></span></button>`;
/* percentage dial */
const dial=(p,label)=>`<div class="dial" style="--p:${p==null?0:p}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="v ${p==null?"":ledOf(p/100)}" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${p==null?0:p} 100"/></svg><b>${p==null?"–":p+"%"}</b>${label?`<span>${label}</span>`:""}</div>`;
/* link lights, one per question: g right, a right but unsure, r wrong, n now */
const qLight=q=>q.answered?(q.pbq?(q.credit===1?"g":q.credit?"a":"r"):q.ok?(q.conf&&q.conf!=="sure"?"a":"g"):"r"):"";
const leds=(L,label)=>`<span class="leds" role="img" aria-label="${label||""}">${L.map(x=>`<i class="led ${x}"></i>`).join("")}</span>`;

/* ---------- the patch panel: one port per objective, lit by how well you know it ---------- */
const JACK='<svg viewBox="0 0 28 20" aria-hidden="true"><path class="jk" d="M2 1.5h24v11.5h-5v5H7v-5H2z"/><path class="pn" d="M7.5 1.5v5M10.7 1.5v5M13.9 1.5v5M17.1 1.5v5M20.3 1.5v5"/></svg>';
const port=(o,go)=>{const x=objStat(o),l=ledOf(x.p);return `<button class="port ${l}" onclick="${go||`objSheet('${o}')`}" aria-label="${o} ${esc(plain(OBJ_T[o]))}: ${LED_WORD[l]}${x.a?", "+acc(o):""}" title="${o} ${esc(plain(OBJ_T[o]))}"><i class="led ${l}"></i>${JACK}<span>${o}</span></button>`};
function patchPanel(){return `<div class="pp">${Object.entries(DOMS).map(([d,v])=>{const s=S.dom[d]||{c:0,a:0};return `<div class="pp-row"><div class="pp-h"><span>${esc(v[0])}</span><span class="num">${s.a?Math.round(s.c/s.a*100)+"%":"not tried"}</span></div><div class="ports">${objsOf(d).map(([o])=>port(o)).join("")}</div></div>`}).join("")}</div>`}
const panelKey=()=>`<p class="key"><span><i class="led g"></i>80% or better</span><span><i class="led a"></i>60 to 79%</span><span><i class="led r"></i>under 60%</span><span><i class="led"></i>not tried</span></p>`;
/* everything the game has for one objective */
function objSheet(o){const x=objStat(o),n=poolFor({obj:o}).length,un=poolFor({obj:o,type:"unseen"}).length,ls=labsFor(o),cs=casesFor(o),sm=EXAM.sims.filter(s=>s.obj===o);
  const go=(icon,t,d,f)=>rowBtn({icon,t,d,go:`closeModal();${f}`});
  sheet(`${o} ${esc(OBJ_T[o])}`,`<div class="osum">${dial(x.a?Math.round(x.p*100):null)}<p>${x.a?`You got ${x.c} of ${x.a} right.`:"You haven't practiced this one yet."} ${plural(n,"question")} in the bank, ${un?un+" of them new to you":"all of them seen"}.${S.studied[o]?" You marked it as studied.":""}</p></div>
   <div class="rows">${go("practice","Practice 10 questions",un?"New questions first":"Mixed from the whole objective",`startRound('obj','${o}')`)}${go("learn","Read the lesson",S.read[o]&&S.read[o].length?"Continue where you stopped":"Summary, deep dive and official checklist",`studyObj('${o}')`)}${go("tutor","Learn it with the Tutor",tutorSays(o,"One idea at a time, with checks"),`tutorStart('${o}')`)}
   ${sm.map(s=>go("pbq",esc(s.title),"Matching task"+(S.simBest[s.id]!=null?`, best ${S.simBest[s.id]}%`:""),`startSim('${s.id}')`)).join("")}${ls.slice(0,6).map(L=>go("labs",esc(plain(L.title)),"Hands-on lab",`startLab('${L.id}')`)).join("")}${cs.slice(0,4).map(c=>go("cases",esc(c.title),"Troubleshooting case",`startCase('${c.id}')`)).join("")}</div>`)}

/* ---------- themes and text size ---------- */
const THEMES=[
 {id:"dark",n:"Midnight",v:{}},{id:"light",n:"Daylight",v:null},
 {id:"forest",n:"Forest",lvl:3,v:{bg:"#0b1510",panel:"#11211a",panel2:"#173026",line:"#244636",text:"#e6f2ea",muted:"#8fb09c",accent:"#5ee39a",accent2:"#7cc4ff"}},
 {id:"ocean",n:"Deep Ocean",lvl:5,v:{bg:"#06121f",panel:"#0b1d31",panel2:"#102842",line:"#1d3a5c",text:"#e3eef9",muted:"#86a2c0",accent:"#38bdf8",accent2:"#a78bfa"}},
 {id:"sunset",n:"Sunset",streak:7,v:{bg:"#1a0e14",panel:"#26141d",panel2:"#331a27",line:"#4a2638",text:"#f8e9ef",muted:"#c39aab",accent:"#ff8a5b",accent2:"#ffcc66"}},
 {id:"terminal",n:"Green Screen",labsN:5,v:{bg:"#030803",panel:"#081208",panel2:"#0c1a0c",line:"#1a3a1a",text:"#c8f7c8",muted:"#6fae6f",accent:"#39ff14",accent2:"#9dff7a"}},
 {id:"royal",n:"Royal",chest:1,v:{bg:"#100b1d",panel:"#191230",panel2:"#22193f",line:"#34285c",text:"#eee8fb",muted:"#a499c4",accent:"#c084fc",accent2:"#fbbf24"}},
 {id:"neon",n:"Neon Arcade",chest:1,v:{bg:"#07040f",panel:"#110a1f",panel2:"#180f2c",line:"#2c1d4f",text:"#f2ecff",muted:"#9d8fc7",accent:"#ff3ea5",accent2:"#22d3ee"}}];
const labsCleared=()=>["labs","clab","nlab","tbf"].reduce((t,k)=>t+Object.keys(S[k]||{}).length,0);
function themeOk(t){if(t.chest||S.unl[t.id])return !!S.unl[t.id];if(t.lvl)return level().l>=t.lvl;if(t.streak)return S.daily.best>=t.streak;if(t.labsN)return labsCleared()>=t.labsN;return true}
const themeNeed=t=>t.chest?"Found in a quest chest":t.lvl?`Reach level ${t.lvl}`:t.streak?`Study ${t.streak} days in a row`:t.labsN?`Finish ${t.labsN} labs`:"";
function applyTheme(){const de=document.documentElement,t=THEMES.find(x=>x.id===S.theme)||THEMES[0];if(!de)return;if(de.classList)de.classList.toggle("light",t.id==="light");
  if(de.style&&de.style.setProperty)["bg","panel","panel2","line","text","muted","accent","accent2"].forEach(k=>{if(t.v&&t.v[k])de.style.setProperty("--"+k,t.v[k]);else if(de.style.removeProperty)de.style.removeProperty("--"+k)});
  if(de.style&&de.style.setProperty)de.style.setProperty("--fs",S.ui.fs||1);
  /* the page where you pick an exam takes over the look of the game you played last */
  if(EDITION.look)try{const x=JSON.stringify({light:t.id==="light",v:t.v||{},fs:S.ui.fs||1});if(localStorage.getItem("exam-forge:look")!==x)localStorage.setItem("exam-forge:look",x)}catch{}}
function setTheme(id){const t=THEMES.find(x=>x.id===id);if(!t||!themeOk(t))return;S.theme=id;save();applyTheme();settingsScreen(true)}
function setFs(f){S.ui.fs=f;save();applyTheme();if(modalOpen())closeModal();else settingsScreen(true)}

/* ---------- header ---------- */
function drawHud(){put("top",`<a class="lhome" ${EDITION.home} aria-label="All exams">${JACK}</a><button class="lsub" onclick="home()"><b>${EXAM.title}</b><small>${EXAM.code}</small></button>
  <button class="lvl" onclick="trophies()" title="Your level and trophies"><span id="rank"></span><span class="xpbar"><i id="xpfill"></i></span></button><button id="sync" class="sync" onclick="saveScreen()" hidden></button>
  <span class="tools"><button class="ib" onclick="openCalc()" aria-label="Calculator" title="Calculator">${ic("calc")}</button><button class="ib" id="sndbtn" onclick="fxPanel()" aria-label="Music and sound" title="Music and sound">${ic("music")}</button><button class="ib" id="setbtn" onclick="settingsScreen()" aria-label="Settings" title="Settings">${ic("gear")}${EDITION.light}</button></span>`)}
function hud(){const L=level();put("rank",`<b>Level ${L.l}</b><span>${L.name}</span>`);const f=document.getElementById("xpfill");if(f&&f.style)f.style.width=Math.round(L.x/L.need*100)+"%";applyTheme()}
