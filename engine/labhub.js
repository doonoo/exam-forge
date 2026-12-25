/* =====================================================================
   HANDS-ON LABS PAGE — the same page in every exam and in the classic Network+ game.
   The ticket lab comes first, then every other lab as one kind of row, grouped by
   how you work in it, with a filter for one domain.
   labHub({items, doms, note}):
     items  {k, t, sub, go, obj?, ic?, n | m, real?}   k = a key of LH_KINDS, go = what a tap runs,
            n = stars earned (0 = new), or m = a text of its own ("best 12"), real = cleared with real-gear rules
     doms   [["1","Networking Concepts"], …]
     note   {kind: html shown under that section's intro}
   ===================================================================== */
const LH_KINDS=[
 ["fix","🔥 Break/Fix","Something that used to work is broken. You get the symptom and a console, nothing else: find the fault before you change anything, fix only that, then explain the root cause in your own words. Each run picks a random fault."],
 ["cli","⌨️ Command line","Type real commands until every requirement is met."],
 ["set","🎛️ Settings and planning","Set up a device, a policy or a plan, then check it against the requirements."],
 ["sub","🧮 Subnetting","From one step at a time to a race against the clock."],
 ["pbq","🧩 Matching and method","Tasks like the exam's performance-based questions, and tickets worked through CompTIA's 7 steps."]];
let LH={dom:"",y:0};
const lhDom=x=>x.obj?String(x.obj).split(".")[0]:"";
const lhObj=x=>{const [a,b]=String(x.obj||"99.99").split(".");return +a*100+ +b};
const lhRow=x=>`<button class="scen" onclick="LH.y=window.scrollY||0;${x.go}"><div><div class="t">${x.ic?x.ic+" ":""}${x.t}</div><div class="d">${x.obj?`<span class="tag">Obj ${x.obj}</span>`:""}${x.sub}</div></div><span class="badge ${x.n?"done":""}">${x.m!=null?x.m:x.n?nwStars(x.n)+(x.real?" ⚙":""):"new"}</span></button>`;
function lhBody(){return LH_KINDS.map(([k,h,p])=>{const L=LH.items.filter(x=>x.k===k&&(!LH.dom||lhDom(x)===LH.dom)).sort((a,b)=>lhObj(a)-lhObj(b)),S3=L.filter(x=>x.n!=null);
  return L.length?`<h2 id="lh_${k}">${h}${S3.length?` <span class="tag">${S3.filter(x=>x.n).length} of ${S3.length} done</span>`:""}</h2><p class="sub">${p}</p>${(LH.note||{})[k]||""}<div class="lhgrid">${L.map(lhRow).join("")}</div>`:""}).join("")}
const lhChips=()=>[["","All"],...LH.doms.filter(([d])=>LH.items.some(x=>lhDom(x)===d))].map(([d,n])=>`<button class="chipt ${LH.dom===d?"on":""}" aria-pressed="${LH.dom===d}" onclick="lhPick('${d}')" title="${n}">${d?`${d}.0<span class="lhdn"> ${n}</span>`:n}</button>`).join("");
function lhPick(d){LH.dom=d;nwPut("lhdoms",lhChips());nwPut("lhbody",lhBody())}
/* the ticket lab's card: what it is, how far you are, and one button to start */
function lhHero(){if(!NL_SCEN.length)return "";const L=NW_LAB,a=nwAll(),h=nwHave(),t=NL_SCEN.filter(x=>S.nlab[x.id]).length;
  return `${nwResumeHtml()}<div class="card lhero"><h2>${L.ic} ${L.name}</h2><p class="sub">${L.intro}</p><div class="bar"><i style="width:${Math.round(h/a*100)}%"></i></div>
  <p class="mono lhnum">${t} of ${NL_SCEN.length} tickets closed · ${h} of ${a} causes fixed</p><div class="row"><button class="btn" onclick="nlRandom()">🎲 Give me a ticket</button><button class="btn ghost" onclick="nlHome()">All tickets</button></div></div>`}
function labHub(o){stopTimer();keyHandler=null;const y=LH.y;LH=Object.assign({dom:LH.dom,y:0},o);if(!LH.items.some(x=>lhDom(x)===LH.dom))LH.dom="";const A=LH.items.filter(x=>x.n!=null);
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button>${A.length?`<span class="counter">${A.filter(x=>x.n).length} of ${A.length} labs done</span>`:""}</div><h1>🧪 Hands-On Labs</h1>
  <p class="sub">Practice on simulated equipment, the way you would on the job. Three stars mean you did it without help, two that you used a hint, one that you looked at the solution.${NL_SCEN.length?" Every mock exam includes one of these tasks.":""}</p>
  ${lhHero()}<div class="chips lhdoms" id="lhdoms" role="group" aria-label="Show the labs of one domain">${lhChips()}</div><div id="lhbody">${lhBody()}</div>`;window.scrollTo(0,y)}
