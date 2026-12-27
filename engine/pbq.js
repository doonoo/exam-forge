/* =====================================================================
   HANDS-ON TASKS (performance-based questions)
   1. Task boards: match rows, sort into groups, put steps in order, place
      devices on a diagram. Driven by EXAM.sims.
   2. Sim Lab: practice them one at a time, with the reason for every row.
   3. TASK: how boards, labs and tickets behave inside a mock exam.

   Sim: {id, title, desc, obj, inst, pairs:[[row, answer, why]], n?, kind?, more?, note?, build?}
     kind "match" (default) · "bins" few answers, many rows
          "order" is written as steps:[[step, why, label?]] in the right order; the rows are the positions
          "place" rows are slots of a diagram: map:{w,h,links:[[x1,y1,x2,y2]],boxes:[[x,y,w,h,radius]],nodes:[[x,y,html]],slots:{row:[x,y]}}
     more: wrong answers that belong to no row. build() makes a fresh set and may leave pairs as examples for the study table.
   A set in play is {inst, rows:[{l,a,w}], choices, kind, map, exhibit?, xname?, mono?}; ans[i] holds what the player put in row i.
   ===================================================================== */
EXAM.sims.forEach(s=>{if(s.steps){s.kind="order";s.n=s.steps.length;s.pairs=s.steps.map(([t,w,l],i)=>[l||"Step "+(i+1),t,w])}});
function simKind(s,choices){if(s.kind)return s.kind;return choices.length<=4&&s.pairs.length>choices.length&&choices.every(c=>c.length<=22)?"bins":"match"}
function simBuild(s){
  const d=s.build?s.build():null,why=Object.fromEntries((s.pairs||[]).map(p=>[p[0]+"|"+p[1],p[2]]));
  if(d){d.rows.forEach(r=>{if(!r.w)r.w=why[r.l+"|"+r.a]});d.kind=d.kind||s.kind||"match";return d}
  const all=[...new Set(s.pairs.map(p=>p[1]).concat(s.more||[]))],kind=simKind(s,all),whole=kind==="order"||kind==="place";
  const rows=(whole?s.pairs:sample(s.pairs,Math.min(s.n||5,s.pairs.length))).map(([l,a,w])=>({l,a,w}));
  return {inst:s.inst,rows,choices:kind==="bins"?all:kind==="match"?simChoices(all,rows):shuffle(all),kind,map:s.map}}
/* a match board offers the right answers plus a few others. Short ones (port numbers) can all stay, long ones would fill a phone screen */
function simChoices(all,rows){const need=[...new Set(rows.map(r=>r.a))],rest=all.filter(a=>!need.includes(a)),long=Math.max(...all.map(a=>a.length))>10;
  return shuffle(need.concat(sample(rest,long?Math.max(3,8-need.length):20)))}

/* seven fresh IPv4 addresses to sort: three private, APIPA, loopback, and two public ones, of which one looks private */
function simIpKinds(inst){const o=()=>rr(1,254),x=()=>rr(0,255),near=pick([[172,pick([15,32,33,rr(34,99)]),"The private block runs from 172.16 to 172.31, so this one is outside."],[192,pick([167,169,186]),"Look at the second number: only 192.168 is private."],[pick([9,11]),x(),"Only addresses that start with 10 belong to 10.0.0.0/8."]]);
  const all=[[`10.${x()}.${x()}.${o()}`,"Private","Everything that starts with 10 is private."],[`172.${rr(16,31)}.${x()}.${o()}`,"Private","The private block runs from 172.16 to 172.31."],[`192.168.${x()}.${o()}`,"Private","192.168.0.0/16 is private, the usual range of home routers."],
   [`169.254.${rr(1,254)}.${o()}`,"APIPA","The host gave itself this address because no DHCP server answered."],[pick(["127.0.0.1",`127.${x()}.${x()}.${o()}`]),"Loopback","Everything that starts with 127 means \"this computer\"."],
   [`${near[0]}.${near[1]}.${x()}.${o()}`,"Public",near[2]],[`${rr(20,99)}.${x()}.${x()}.${o()}`,"Public","It is in none of the reserved blocks, so it can be used on the internet."]];
  return {inst,kind:"bins",rows:shuffle(all).map(([l,a,w])=>({l:`<code>${l}</code>`,a,w})),choices:["Public","Private","APIPA","Loopback"]}}
/* an access list with its policy, new for every set, and six connections to follow through it (Network+ and Security+) */
function fwIn(ip,[net,p]){if(net==="any")return true;const m=maskOf(p);return ((ip2i(ip.split(".").map(Number))&m)>>>0)===((ip2i(net.split(".").map(Number))&m)>>>0)}
function fwSet(){const a=rr(2,9),s=rr(10,30),q=rr(90,99),svc=pick([["SSH",22],["RDP",3389]]);
  const R=[{act:"DENY",proto:"ip",src:[`10.0.${a}.${q}`,32],dst:["any",0],t:`DENY ip host 10.0.${a}.${q} → any`},
   {act:"PERMIT",proto:"tcp",src:[`10.0.${a}.0`,24],dst:[`10.0.${s}.0`,24],port:svc[1],t:`PERMIT tcp 10.0.${a}.0/24 → 10.0.${s}.0/24 eq ${svc[1]}`},
   {act:"DENY",proto:"tcp",src:["10.0.0.0",16],dst:[`10.0.${s}.0`,24],port:svc[1],t:`DENY tcp 10.0.0.0/16 → 10.0.${s}.0/24 eq ${svc[1]}`},
   {act:"PERMIT",proto:"ip",src:["10.0.0.0",16],dst:[`10.0.${s}.0`,24],t:`PERMIT ip 10.0.0.0/16 → 10.0.${s}.0/24`},
   {act:"DENY",proto:"ip",src:["any",0],dst:["any",0],t:"DENY ip any → any"}];
  return {a,s,q,svc,R}}
function fwMatch(R,f){for(let i=0;i<R.length;i++){const r=R[i];if(r.proto==="tcp"&&f.proto!=="tcp")continue;if(r.port&&r.port!==f.port)continue;
  if(fwIn(f.src,r.src)&&fwIn(f.dst,r.dst))return i}return -1}
function fwLabel(R,i){return i<0?"Denied by the implicit deny":`${R[i].act==="PERMIT"?"Permitted":"Denied"} by rule ${i+1}`}
function fwFlowSet(inst){const F=fwSet(),R=F.R,o=rr(31,60),srv=`10.0.${F.s}.${rr(10,200)}`,P=F.svc[1];
  const flows=[{src:`10.0.${F.a}.${F.q}`,dst:srv,proto:"tcp",port:P},{src:`10.0.${F.a}.${F.q}`,dst:srv,proto:"tcp",port:443},{src:`10.0.${F.a}.${rr(10,80)}`,dst:srv,proto:"tcp",port:P},
    {src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"tcp",port:P},{src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"tcp",port:443},{src:`10.0.${F.a}.${rr(10,80)}`,dst:srv,proto:"tcp",port:443},
    {src:"203.0.113.50",dst:srv,proto:"tcp",port:443},{src:`10.0.${o}.${rr(10,200)}`,dst:"8.8.8.8",proto:"udp",port:53},{src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"udp",port:161}];
  const why=f=>{const i=fwMatch(R,f),r=R[i],skip=[];for(let k=0;k<i;k++){const x=R[k];skip.push(!fwIn(f.src,x.src)?`rule ${k+1} is for another source`:!fwIn(f.dst,x.dst)?`rule ${k+1} is for another destination`:x.proto==="tcp"&&f.proto!=="tcp"?`rule ${k+1} is only for TCP`:`rule ${k+1} is only for port ${x.port}`)}
    return `${skip.length?cap(skip.join(", "))+". ":""}Rule ${i+1} fits, and it says ${r.act.toLowerCase()}.`};
  return {inst,kind:"match",xname:"Access list",exhibit:R.map((r,i)=>`${i+1}  ${r.t}`).join("\n"),
    rows:sample(flows,6).map(f=>({l:`<code>${f.src} → ${f.dst} ${f.proto.toUpperCase()} ${f.port}</code>`,a:fwLabel(R,fwMatch(R,f)),w:why(f)})),choices:R.map((r,i)=>fwLabel(R,i))}}
const boardAsk=d=>`<div class="prompt sm">${d.inst}</div>${d.exhibit?logHtml(d.exhibit,d.xname||"Exhibit"):""}`;
/* ---------- the board: x is {data, ans, act, done}; set and open are the names of the functions a tap calls ---------- */
function boardHtml(x,set,open){const d=x.data,k=d.kind||"match";
  if(!x.done&&k==="order")return orderHtml(x,set);
  const rows=`<div class="bd ${k}">${d.rows.map((r,i)=>rowHtml(x,i,set,open)).join("")}</div>`;return k==="place"&&d.map?`<div class="plc">${placeHtml(x,open)}${rows}</div>`:rows}
const oneEach=d=>new Set(d.rows.map(r=>r.a)).size===d.rows.length;
function rowHtml(x,i,set,open){const d=x.data,r=d.rows[i],v=x.ans[i]||"",on=x.act===i&&!x.done,no=d.kind==="place"?`<b class="bd-n">${i+1}</b>`:"";
  const say=t=>d.mono?`<code>${esc(t)}</code>`:esc(t);
  if(x.done){const g=v===r.a;return `<div class="bd-r done ${g?"ok":"bad"}"><div class="bd-l">${ic(g?"check":"x")}${no}<span>${r.l}</span></div><div class="bd-a"><b>${say(r.a)}</b>${g?"":v?`<s>${say(v)}</s>`:"<em>left empty</em>"}</div>${r.w?`<p class="bd-w">${r.w}</p>`:""}</div>`}
  if(d.kind==="bins")return `<div class="bd-r"><div class="bd-l"><span>${r.l}</span></div><div class="seg${d.choices.length===4&&Math.max(...d.choices.map(c=>c.length))>10?" four":""}" role="group" aria-label="${esc(plain(r.l))}">${d.choices.map((c,k)=>`<button aria-pressed="${c===v}" onclick="${set}(${i},${k},1)">${esc(c)}</button>`).join("")}</div></div>`;
  return `<div class="bd-r ${on?"on":""}"><button class="bd-h" id="bd${i}" aria-expanded="${on}" onclick="${open}(${i})"><span class="bd-l">${no}<span>${r.l}</span></span><span class="bd-v ${v?"":"none"}">${v?esc(v):"Choose"}</span></button>
   ${on?`<div class="bd-c">${d.choices.map((c,k)=>{const used=x.ans.indexOf(c),once=oneEach(d);return `<button class="${c===v?"on":""}${used>=0&&used!==i&&once?" used":""}" onclick="${set}(${i},${k},1)">${esc(c)}</button>`}).join("")}${v?`<button class="clr" onclick="${set}(${i},'')">Clear</button>`:""}</div>`:""}</div>`}
/* order: tap the steps in the order they happen; tap one again to take it out */
function orderHtml(x,set){const d=x.data;return `<div class="bd order">${d.choices.map((c,k)=>{const at=x.ans.indexOf(c);return `<button class="od ${at>=0?"on":""}" aria-pressed="${at>=0}" onclick="${set}(null,${k},1)"><span class="od-n">${at>=0?at+1:""}</span>${d.mono?`<code>${esc(c)}</code>`:`<span>${esc(c)}</span>`}</button>`}).join("")}</div>`}
function placeHtml(x,open){const m=x.data.map,X=v=>(v/m.w*100).toFixed(2)+"%",Y=v=>(v/m.h*100).toFixed(2)+"%";
  return `<div class="pm" style="aspect-ratio:${m.w}/${m.h};--ar:${(m.w/m.h).toFixed(3)}"><svg viewBox="0 0 ${m.w} ${m.h}" aria-hidden="true">${(m.boxes||[]).map(([x,y,w,h,r])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||0}"/>`).join("")}${m.links.map(([a,b,c,d])=>`<path d="M${a} ${b}L${c} ${d}"/>`).join("")}</svg>
   ${(m.nodes||[]).map(([a,b,t])=>`<span class="pm-n" style="left:${X(a)};top:${Y(b)}">${t}</span>`).join("")}
   ${x.data.rows.map((r,i)=>{const p=m.slots[r.l]||[0,0],v=x.ans[i];return `<button class="pm-s ${x.done?(v===r.a?"ok":"bad"):x.act===i?"on":v?"put":""}" style="left:${X(p[0])};top:${Y(p[1])}" onclick="${open}(${i})" ${x.done?"disabled":""} aria-label="${esc(plain(r.l))}: ${esc(v||"empty")}"><b>${i+1}</b>${v?esc(v):""}</button>`}).join("")}</div>`}
/* put a choice in a row. With byIndex, v is the position in the list of choices */
function boardSet(x,i,v,byIndex){const d=x.data;if(byIndex)v=d.choices[v];
  if(i==null){const at=x.ans.indexOf(v);if(at>=0)x.ans.splice(at,1);else if(x.ans.length<d.rows.length)x.ans.push(v);return}
  x.ans[i]=v||undefined;
  if(v&&d.kind!=="bins"){const n=d.rows.length;let k=-1;for(let j=1;j<=n;j++)if(!x.ans[(i+j)%n]){k=(i+j)%n;break}x.act=k}}
const boardFilled=x=>x.data.rows.filter((r,i)=>x.ans[i]).length;

/* ---------- Sim Lab ---------- */
let SM=null;
const SIM_KIND={match:["pbq","Match"],bins:["list","Sort"],order:["path","Put in order"],place:["net","Place on a diagram"]};
const simKindOf=s=>s.build?s.kind||"match":simKind(s,[...new Set(s.pairs.map(p=>p[1]))]);
let SL={dom:"",y:0};
const slRow=s=>{const b=S.simBest[s.id],k=SIM_KIND[simKindOf(s)]||SIM_KIND.match;return rowBtn({icon:k[0],t:esc(s.title),d:esc(s.desc),go:`SL.y=window.scrollY||0;startSim('${s.id}')`,m:b!=null?b+"%":"new",mc:b===100?"g":b!=null?ledOf(b/100):""})};
const slOf=d=>EXAM.sims.filter(s=>String(domOf(s.obj))===d),slDone=L=>L.filter(s=>S.simBest[s.id]===100).length;
const slChips=()=>`<div class="chips slide">${[["","All domains"],...Object.entries(DOMS).filter(([d])=>slOf(d).length).map(([d,v])=>[d,esc(v[0])])].map(([d,n])=>`<button class="chipt ${SL.dom===d?"on":""}" aria-pressed="${SL.dom===d}" onclick="slPick('${d}')">${n}</button>`).join("")}</div>`;
const slBody=()=>Object.entries(DOMS).filter(([d])=>!SL.dom||SL.dom===d).map(([d,v])=>{const L=slOf(d);return L.length?`<h2 class="h2r">${esc(v[0])}<span class="h-n">${slDone(L)} of ${L.length} at 100%</span></h2><div class="rows two">${L.map(slRow).join("")}</div>`:""}).join("");
function slPick(d){SL.dom=d;put("slchips",slChips());put("slbody",slBody())}
function simList(){const y=SL.y,n=slDone(EXAM.sims);SL.y=0;
  view(`${pageHead("Sim Lab","The performance-based part of the exam, one task at a time: match, sort, put in order, place on a diagram. Every row tells you why.",{back:["Practice","playHub()"],right:`<span class="ph-n num">${n} of ${EXAM.sims.length} at 100%</span>`})}
   <div class="rows">${rowBtn({icon:"clock",t:"Timed set of 6 tasks",d:"Boards, labs and tickets together, graded at the end like the real thing",go:"startRound('tasks')",cls:"hot"})}</div>
   <div id="slchips">${slChips()}</div><div id="slbody">${slBody()}</div>
   <p class="note">Most tasks draw new rows every time, so 100% once isn't the end.</p>`,{tab:"practice",nav:["simList"],stay:!!y});if(y)window.scrollTo(0,y)}
function startSim(id){const s=EXAM.sims.find(x=>x.id===id);if(!s)return simList();const data=simBuild(s);SM={s,data,ans:[],act:data.kind==="bins"?-1:0,done:false,tries:0};simDraw()}
function simDraw(stay){const x=SM,s=x.s,n=x.data.rows.length,f=boardFilled(x),ok=x.data.rows.filter((r,i)=>x.ans[i]===r.a).length;
  focusView(`<div class="rh"><button class="ib" onclick="simList()" aria-label="Back to Sim Lab">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>${esc(s.title)}</b><span>${x.done?`${ok} of ${n} right`:`${f} of ${n} set`}</span></div>${leds(x.data.rows.map((r,i)=>x.done?(x.ans[i]===r.a?"g":"r"):x.ans[i]?"n":""),"Rows")}</div><button class="ib" onclick="simTable('${s.id}')" aria-label="Study the full table" title="Study the full table">${ic("list")}</button></div>
   <div class="qmeta"><span class="qobj">${s.obj} ${esc(OBJ_T[s.obj]||"")}</span></div>
   ${boardAsk(x.data)}${boardHtml(x,"simSet","simOpen")}
   ${x.done&&s.note?`<div class="lesson note-b">${s.note}</div>`:""}
   ${x.done?`<div class="actbar"><div class="vd ${ok===n?"ok":"no"}" role="status"><b>${x.pct}%</b><span>${x.tries>1?ok===n?"All right now":"":`+${ok*5} XP`}</span></div>${ok<n?`<button class="btn ghost" onclick="simFix()">Fix ${plural(n-ok,"row")}</button>`:""}<button class="btn" onclick="startSim('${s.id}')">New set</button></div>`
     :`<div class="actbar"><span class="hint">${x.data.kind==="order"?"Tap them in the right order":f<n?`${plural(n-f,"row")} left`:"Ready to check"}</span><button class="btn" onclick="submitSim()" ${f<n?"disabled":""}>Check answers</button></div>`}`,{stay,nav:["simList"],scene:"exam"})}
function simSet(i,v,byIndex){if(!SM||SM.done)return;boardSet(SM,i,v,byIndex);sfx("click");simDraw(true);rowSee()}
function simOpen(i){if(!SM||SM.done)return;SM.act=SM.act===i?-1:i;simDraw(true);rowSee()}
/* the next row opens by itself: bring all of it into view, above the buttons */
function rowSee(){const $=c=>document.querySelector&&document.querySelector(c),e=$(".bd-r.on"),b=$(".actbar");if(!e||!b||!e.getBoundingClientRect||!window.scrollBy)return;const r=e.getBoundingClientRect(),low=b.getBoundingClientRect().top+12,top=66,d=r.bottom>low?Math.min(r.bottom-low+4,r.top-top):Math.min(0,r.top-top);
  if(Math.abs(d)>2)window.scrollBy({top:d,behavior:calm?"auto":"smooth"})}
/* the first check of a set counts; after that you can repair it as often as you like */
function submitSim(){const x=SM;if(!x||x.done&&x.tries)return;const n=x.data.rows.length;let ok=0;x.data.rows.forEach((r,i)=>{const g=x.ans[i]===r.a;if(g)ok++;if(!x.tries)record(x.s.obj,g)});
  x.pct=Math.round(ok/n*100);x.done=true;x.tries++;
  if(x.tries===1){S.simBest[x.s.id]=Math.max(S.simBest[x.s.id]||0,x.pct);if(x.pct===100)award("sim");emit("sim",{id:x.s.id,pct:x.pct});markActive();addXp(ok*5);save()}
  sfx(x.pct===100?"perfect":x.pct>=60?"ok":"bad");simDraw()}
function simFix(){const x=SM;if(!x||!x.done)return;x.data.rows.forEach((r,i)=>{if(x.ans[i]!==r.a)x.ans[i]=undefined});if(x.data.kind==="order")x.ans=x.ans.filter(Boolean);x.done=false;x.act=x.data.kind==="bins"?-1:x.data.rows.findIndex((r,i)=>!x.ans[i]);simDraw()}
/* every pair of a task with its reason, for studying */
function simTable(id){const s=EXAM.sims.find(x=>x.id===id);if(!s)return;const rows=(s.pairs||[]);
  sheet(esc(s.title),`${s.note?`<div class="lesson">${s.note}</div>`:""}<dl class="tbl">${rows.map(([l,a,w])=>`<div><dt>${l}</dt><dd><b>${esc(a)}</b>${w?`<span>${w}</span>`:""}</dd></div>`).join("")}</dl>`,`<button class="btn" onclick="closeModal()">Back to the task</button>`,"wide")}

/* ---------- tasks inside a mock exam ----------
   Each kind of task tells the exam engine:
     tried(q) worked on at all · done(q) counts as answered · body(q) its screen
     grade(q) fills q.rowRes and returns the credit from 0 to 1 · pack(q), unpack(o) for a paused exam
     sol(q) the solution as HTML · go(q) where to practice it · list(), make(x) what an exam can draw from */
const TASK={};
const taskKey=q=>q.tk?"nl":q.cl?"cl":q.lab?"lab":"sim";
const taskOf=q=>TASK[taskKey(q)];
function mkPbq(s){const data=simBuild(s);return {pbq:true,key:"pbq_"+s.id,s,data,act:data.kind==="bins"?-1:0,d:domOf(s.obj),obj:s.obj,ans:[],prompt:s.title}}
TASK.sim={
  tried:q=>q.ans.some(Boolean),done:q=>q.data.rows.every((r,i)=>q.ans[i]),
  body:q=>`${boardAsk(q.data)}${boardHtml(q,"pbqSet","pbqOpen")}<p class="note">You get credit for every correct row.</p>`,
  grade(q){let ok=0;q.rowRes=q.data.rows.map((r,i)=>{const g=q.ans[i]===r.a;if(g)ok++;record(q.obj,g);return {l:r.l,good:g,mine:q.ans[i]||"Left empty",ans:r.a,w:r.w}});R.xp+=ok*4;return ok/q.data.rows.length},
  pack:q=>({t:"sim",sid:q.s.id,data:q.data,ans:q.ans||[]}),
  unpack(o){const s=EXAM.sims.find(x=>x.id===o.sid);if(!s||!o.data||!Array.isArray(o.data.rows)||!Array.isArray(o.data.choices))return null;
    return {pbq:true,key:"pbq_"+s.id,s,data:o.data,act:o.data.kind==="bins"?-1:0,d:domOf(s.obj),obj:s.obj,ans:Array.isArray(o.ans)?o.ans.map(x=>x||undefined):[],prompt:s.title}},
  go:q=>`startSim('${q.s.id}')`,list:()=>EXAM.sims,make:mkPbq};
function pbqSet(i,v,byIndex){if(roundClosed())return;const q=R.qs[R.i];if(!q||!q.pbq||q.lab)return;boardSet(q,i,v,byIndex);if(R.kind==="mock")saveMock();showNavQ(true);rowSee()}
function pbqOpen(i){if(roundClosed())return;const q=R.qs[R.i];if(!q||!q.pbq||q.lab)return;q.act=q.act===i?-1:i;showNavQ(true);rowSee()}
/* n tasks: one of each hands-on kind this exam has, the rest boards. The replaced board's domain is kept, so an exam keeps its weights */
function taskSet(n,share){const out=sample(EXAM.sims,n).map(mkPbq);
  for(const k of ["lab","cl","nl"]){const K=TASK[k],L=K&&K.list?K.list():[];if(!L.length)continue;
    for(let c=0;c<(share||1);c++){const left=shuffle(out.filter(q=>taskKey(q)==="sim")),used=new Set(out.map(q=>q.key));if(!left.length)break;
      /* one from the domain of the task it replaces if there is one left, never the same one twice */
      const p=left.find(q=>L.some(x=>domOf(x.obj)===q.d))||left[0];
      for(const x of shuffle(L.filter(x=>domOf(x.obj)===p.d)).concat(shuffle(L))){const made=K.make(x);if(!used.has(made.key)){out[out.indexOf(p)]=made;break}}}}
  return out}
/* how a task is shown in the results */
function pbqReview(q,open){const K=taskOf(q),c=Math.round((q.credit||0)*100);
  return `<details class="rv" ${open?"open":""}><summary><i class="led ${q.credit===1?"g":q.credit?"a":"r"}"></i><span class="rv-q">${esc(plain(q.s.title))}</span><span class="rv-o">${c}%</span></summary><div class="rv-b">
   <div class="bd">${(q.rowRes||[]).map(r=>`<div class="bd-r done ${r.good?"ok":"bad"}"><div class="bd-l">${ic(r.good?"check":"x")}<span>${r.l}</span></div><div class="bd-a">${r.good?`<b>${esc(r.mine)}</b>`:`<b>${esc(r.ans)}</b><s>${esc(r.mine)}</s>`}</div>${r.w?`<p class="bd-w">${r.w}</p>`:""}</div>`).join("")}</div>
   ${K.sol?K.sol(q):""}<div class="qlinks"><button class="lk" onclick="${K.go(q)}">${ic(q.lab?"labs":"pbq")}${q.lab?"Practice this lab":"Practice this task"}</button></div></div></details>`}
