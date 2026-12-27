/* =====================================================================
   HANDS-ON LABS PAGE — the Labs tab, the same in every exam. The ticket lab comes
   first, then every other lab as one kind of row, grouped by how you work in it, with
   filters for one domain and for what's left to do.
   labHub({items, doms, note}):
     items  {k, t, sub, go, obj?, ic?, n | m, real?}   k = a key of LH_KINDS, go = what a tap runs,
            n = stars earned (0 = new), or m = a text of its own ("best 12"), real = cleared with real-gear rules
     doms   [["1","Networking Concepts"], …]
     note   {kind: html shown under that section's intro}
   ===================================================================== */
const LH_KINDS=[
 ["fix","Break/Fix","fix","Something that used to work is broken. You get the symptom and a console, nothing else. Find the fault before you change anything, fix only that, then explain the root cause in your own words. Each run picks a random fault."],
 ["cli","Command line","labs","Type real commands until every requirement is met."],
 ["set","Settings and planning","set","Set up a device, a policy or a plan, then check it against the requirements."],
 ["sub","Subnetting","subnet","From one step at a time to a race against the clock."],
 ["pbq","Matching and method","pbq","Tasks like the exam's performance-based questions, and tickets worked through CompTIA's troubleshooting steps."]];
let LH={dom:"",show:"",y:0};
const lhDom=x=>x.obj?String(x.obj).split(".")[0]:"";
const lhObj=x=>{const [a,b]=String(x.obj||"99.99").split(".");return +a*100+ +b};
const lhRow=(x,icon)=>rowBtn({icon:x.ic||icon,t:x.t,d:(x.obj?x.obj+", ":"")+x.sub,go:`LH.y=window.scrollY||0;${x.go}`,m:x.m!=null?x.m:x.n?starsHtml(x.n)+(x.real?`<span title="Cleared with real-gear rules">${ic("gear")}</span>`:""):"new",cls:x.n===0?"fresh":""});
const lhOn=x=>(!LH.dom||lhDom(x)===LH.dom)&&(!LH.show||(x.n!=null&&(LH.show==="done")===!!x.n));
function lhBody(){const H=LH_KINDS.map(([k,h,icon,p])=>{const A=LH.items.filter(x=>x.k===k&&(!LH.dom||lhDom(x)===LH.dom)&&x.n!=null),L=LH.items.filter(x=>x.k===k&&lhOn(x)).sort((a,b)=>lhObj(a)-lhObj(b));
  return L.length?`<h2 class="h2r" id="lh_${k}">${h}${A.length?`<span class="h-n">${A.filter(x=>x.n).length} of ${A.length} done</span>`:""}</h2><p class="note">${p}</p>${(LH.note||{})[k]||""}<div class="rows two">${L.map(x=>lhRow(x,icon)).join("")}</div>`:""}).join("");
  return H||`<div class="empty"><p>${LH.show==="done"?"You haven't finished a lab here yet.":"You've finished every lab here."}</p><button class="btn ghost" onclick="LH.show='';lhPick('')">Show all labs</button></div>`}
const lhChips=()=>`<div class="chips slide">${[["","All domains"],...LH.doms.filter(([d])=>LH.items.some(x=>lhDom(x)===d))].map(([d,n])=>`<button class="chipt ${LH.dom===d?"on":""}" aria-pressed="${LH.dom===d}" onclick="lhPick('${d}')">${esc(n)}</button>`).join("")}</div>${seg("Show",[["","All"],["todo","To do"],["done","Done"]],LH.show,v=>`LH.show='${v}';lhPick(LH.dom)`)}`;
function lhPick(d){LH.dom=d;put("lhdoms",lhChips());put("lhbody",lhBody())}
/* the ticket lab: what it is, how far you are, and one button to start */
function lhHero(){if(!NL_SCEN.length)return "";const L=NW_LAB,a=nwAll(),h=nwHave(),t=NL_SCEN.filter(x=>S.nlab[x.id]).length;
  return `<section class="card lhero"><h2>${L.name}</h2><p>${L.intro}</p>${nwResumeHtml()}<div class="row"><button class="btn" onclick="nlRandom()">Give me a ticket</button><button class="btn ghost" onclick="nlHome()">All tickets</button></div>
  <div class="lhnum"><span class="num">${t} of ${NL_SCEN.length} tickets closed, ${h} of ${a} causes fixed</span>${meter(pct0(h,a),"thin")}</div></section>`}
function labHub(o,stay){const y=stay?window.scrollY||0:LH.y;LH=Object.assign({dom:LH.dom,show:LH.show,y:0},o);if(!LH.items.some(x=>lhDom(x)===LH.dom))LH.dom="";const A=LH.items.filter(x=>x.n!=null);
  view(`${pageHead("Hands-On Labs",`Practice on simulated equipment, the way you would on the job. Three stars mean you did it without help, two that you used a hint, one that you looked at the solution.${NL_SCEN.length?" Every mock exam has tasks like these.":""}`,{right:A.length?`<span class="ph-n num">${A.filter(x=>x.n).length} of ${A.length} done</span>`:""})}
  ${lhHero()}<div id="lhdoms">${lhChips()}</div><div id="lhbody">${lhBody()}</div>`,{tab:"labs",nav:["labList"],stay:stay||!!y});if(y)window.scrollTo(0,y)}

/* ---------- what's on the page ---------- */
/* Config Labs, by objective */
const LAB_ICONS={"1.3":"cloud","1.8":"subnet","2.1":"path","2.2":"net","2.3":"link","3.2":"progress","3.4":"list","3.5":"keys","4.1":"keys","4.3":"shield"};
function labItems(){/* every lab except the ticket lab */
  const I=[],stars=b=>b?b.stars:0,faults=x=>`${cap(tagText(x.tag).replace(/^Break\/Fix, /,""))}, ${plural(x.faults.length,"possible fault")}`;
  TBF_LABS.forEach(x=>I.push({k:"fix",t:esc(x.title),obj:x.obj,sub:faults(x),go:`tbfStart('${x.id}')`,n:stars(S.tbf[x.id]),real:S.tbfReal[x.id]}));
  CL_LABS.forEach(x=>I.push({k:x.bf?"fix":"cli",ic:x.bf?"":LAB_ICONS[x.obj],t:tagText(x.title),obj:x.obj,sub:x.bf?faults(x):tagText(x.tag),go:`clStart('${x.id}')`,n:stars(S.clab[x.id]),real:S.clabReal[x.id]}));
  LABS.forEach(L=>I.push({k:L.term?"cli":"set",t:esc(bareTitle(L.title)),obj:L.obj,sub:`${L.term?(L.term==="win"?"Windows command line":"Linux terminal")+", ":""}${plural(L.tasks.length,"requirement")}`,go:`startLab('${L.id}')`,n:stars(S.labs[L.id])}));
  if(EXAM.subnet)I.push(
    {k:"sub",ic:"bulb",t:"Subnet Walkthrough",obj:"1.7",sub:"One small decision at a time, with the reason for each. Start here if subnetting feels confusing.",go:"swHome()",m:`${S.sw.one+S.sw.plan} done`},
    {k:"sub",ic:"practice",t:"Subnetting Trainer",obj:"1.7",sub:"Endless problems on networks, broadcasts, host ranges, masks and prefixes, worked out step by step.",go:"startSubnet()",m:`best run ${S.snBest||0}`},
    {k:"sub",ic:"custom",t:"VLSM Subnet Planner",obj:"1.7",sub:"Carve a /24 into subnets for real departments and watch the block fill up.",go:"vlsmStart()",m:`best ${S.vlsmBest||0} of 4`},
    {k:"sub",ic:"bolt",t:"Subnet Sprint",obj:"1.7",sub:"90 seconds against the clock. Every miss shows the block-size method.",go:"sprintIntro()",m:`best ${S.spBest||0}`});
  const sims=EXAM.sims.filter(s=>S.simBest[s.id]!=null).length,cs=CASES.filter(c=>S.cases[c.id]).length;
  if(EXAM.sims.length)I.push({k:"pbq",t:"Sim Lab",sub:"Match, sort, place and put in order: ports, tools, attacks, steps and more.",go:"simList()",m:`${sims} of ${EXAM.sims.length}`});
  if(CASES.length)I.push({k:"pbq",ic:"cases",t:"Troubleshooting Cases",sub:"One ticket, several decisions, and a consequence for each.",go:"caseList()",m:`${cs} of ${CASES.length}`});
  return I}
function labNotes(){const w=S.bfWhy||{},N={};
  if(w.n)N.fix=`<p class="note">${plural(w.n,"explanation")} written, with ${Math.round(100*w.hit/Math.max(1,w.tot))}% of the key points. ${w.full} covered everything.</p>`;
  if(CL_LABS.length)N.cli=swToggle(S.clReal,"clToggleReal()","Real-gear mode",S.clReal?"No live checkmarks. You say when you're done, like on a real console.":"Hides the live checkmarks, so you decide when you're done, like on a real console.");
  return N}
function labList(stay){LCTX=null;labHub({items:labItems(),doms:Object.keys(DOMS).map(d=>[d,DOMS[d][0]]),note:labNotes()},stay===true)}
