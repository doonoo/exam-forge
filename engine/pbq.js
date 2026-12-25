/* =====================================================================
   HANDS-ON TASKS (performance-based questions)
   1. Task boards: match rows, sort into groups, put steps in order, place
      devices on a diagram. Driven by EXAM.sims.
   2. Sim Lab: practice them one at a time, with the reason for every row.
   3. TASK: how boards, labs and tickets behave inside a mock exam.

   Sim: {id, title, desc, obj, inst, pairs:[[row, answer, why?]], n?, kind?, note?, build?}
     kind "match" (default) · "bins" few answers, many rows · "order" rows are positions 1, 2, 3…
          "place" rows are slots of a diagram: map:{w,h,links:[[x1,y1,x2,y2]],nodes:[[x,y,label]],slots:{row:[x,y]}}
   A set in play is {inst, rows:[{l,a,w}], choices, kind, map}; ans[i] holds what the player put in row i.
   ===================================================================== */
function simKind(s,choices){if(s.kind)return s.kind;return choices.length<=4&&s.pairs.length>choices.length&&choices.every(c=>c.length<=22)?"bins":"match"}
function simBuild(s){
  const d=s.build?s.build():null,why=Object.fromEntries((s.pairs||[]).map(p=>[p[0]+"|"+p[1],p[2]]));
  if(d){d.rows.forEach(r=>{if(!r.w)r.w=why[r.l+"|"+r.a]});d.kind=d.kind||s.kind||"match";return d}
  const all=[...new Set(s.pairs.map(p=>p[1]))],kind=simKind(s,all),whole=kind==="order"||kind==="place";
  const rows=(whole?s.pairs:sample(s.pairs,Math.min(s.n||5,s.pairs.length))).map(([l,a,w])=>({l,a,w}));
  return {inst:s.inst,rows,choices:kind==="bins"?all:shuffle(all),kind,map:s.map}}

/* ---------- the board: x is {data, ans, act, done}; set and open are the names of the functions a tap calls ---------- */
function boardHtml(x,set,open){const d=x.data,k=d.kind||"match";
  if(!x.done&&k==="order")return orderHtml(x,set);
  return `${k==="place"&&d.map?placeHtml(x,open):""}<div class="bd ${k}">${d.rows.map((r,i)=>rowHtml(x,i,set,open)).join("")}</div>`}
function rowHtml(x,i,set,open){const d=x.data,r=d.rows[i],v=x.ans[i]||"",on=x.act===i&&!x.done;
  if(x.done){const g=v===r.a;return `<div class="bd-r done ${g?"ok":"bad"}"><div class="bd-l">${ic(g?"check":"x")}<span>${r.l}</span></div><div class="bd-a">${g?`<b>${esc(v)}</b>`:`<b>${esc(r.a)}</b>${v?`<s>${esc(v)}</s>`:"<em>left empty</em>"}`}</div>${r.w?`<p class="bd-w">${r.w}</p>`:""}</div>`}
  if(d.kind==="bins")return `<div class="bd-r"><div class="bd-l"><span>${r.l}</span></div><div class="seg" role="group" aria-label="${esc(plain(r.l))}">${d.choices.map((c,k)=>`<button aria-pressed="${c===v}" onclick="${set}(${i},${k},1)">${esc(c)}</button>`).join("")}</div></div>`;
  return `<div class="bd-r ${on?"on":""}"><button class="bd-h" id="bd${i}" aria-expanded="${on}" onclick="${open}(${i})"><span class="bd-l"><span>${r.l}</span></span><span class="bd-v ${v?"":"none"}">${v?esc(v):"Choose"}</span></button>
   ${on?`<div class="bd-c">${d.choices.map((c,k)=>{const used=x.ans.indexOf(c);return `<button class="${c===v?"on":""}${used>=0&&used!==i&&d.rows.length>=d.choices.length?" used":""}" onclick="${set}(${i},${k},1)">${esc(c)}</button>`}).join("")}${v?`<button class="clr" onclick="${set}(${i},'')">Clear</button>`:""}</div>`:""}</div>`}
/* order: tap the steps in the order they happen; tap one again to take it out */
function orderHtml(x,set){const d=x.data;return `<div class="bd order">${d.choices.map((c,k)=>{const at=x.ans.indexOf(c);return `<button class="od ${at>=0?"on":""}" aria-pressed="${at>=0}" onclick="${set}(null,${k},1)"><span class="od-n">${at>=0?at+1:""}</span><span>${esc(c)}</span></button>`}).join("")}</div>`}
function placeHtml(x,open){const m=x.data.map,X=v=>(v/m.w*100).toFixed(2)+"%",Y=v=>(v/m.h*100).toFixed(2)+"%";
  return `<div class="pm" style="aspect-ratio:${m.w}/${m.h}"><svg viewBox="0 0 ${m.w} ${m.h}" aria-hidden="true">${m.links.map(([a,b,c,d])=>`<path d="M${a} ${b}L${c} ${d}"/>`).join("")}</svg>
   ${(m.nodes||[]).map(([a,b,t])=>`<span class="pm-n" style="left:${X(a)};top:${Y(b)}">${esc(t)}</span>`).join("")}
   ${x.data.rows.map((r,i)=>{const p=m.slots[r.l]||[0,0],v=x.ans[i];return `<button class="pm-s ${x.done?(v===r.a?"ok":"bad"):x.act===i?"on":v?"set":""}" style="left:${X(p[0])};top:${Y(p[1])}" onclick="${open}(${i})" ${x.done?"disabled":""} aria-label="${esc(plain(r.l))}: ${esc(v||"empty")}"><b>${i+1}</b>${v?esc(v):""}</button>`}).join("")}</div>`}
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
function simList(){const done=EXAM.sims.filter(s=>S.simBest[s.id]===100).length;
  view(`${pageHead("Sim Lab","The performance-based part of the exam, one task at a time: match, sort, put in order. Every row tells you why.",{back:["Practice","playHub()"]})}
   <div class="rows">${rowBtn({icon:"clock",t:"Timed set of 6 tasks",d:"Boards, labs and tickets together, graded at the end like the real thing",go:"startRound('tasks')",cls:"hot"})}</div>
   ${Object.entries(DOMS).map(([d,v])=>{const L=EXAM.sims.filter(s=>String(domOf(s.obj))===d);return L.length?`<h2>${esc(v[0])}</h2><div class="rows">${L.map(s=>{const b=S.simBest[s.id],k=SIM_KIND[simKindOf(s)]||SIM_KIND.match;return rowBtn({icon:k[0],t:esc(s.title),d:esc(s.desc),go:`startSim('${s.id}')`,m:b!=null?b+"%":"new",mc:b===100?"g":b!=null?ledOf(b/100):""})}).join("")}</div>`:""}).join("")}
   <p class="note">${done} of ${EXAM.sims.length} tasks at 100%. A new set draws different rows.</p>`,{tab:"practice",nav:["simList"]})}
function startSim(id){const s=EXAM.sims.find(x=>x.id===id);if(!s)return simList();const data=simBuild(s);SM={s,data,ans:[],act:data.kind==="bins"?-1:0,done:false,tries:0};simDraw()}
function simDraw(stay){const x=SM,s=x.s,n=x.data.rows.length,f=boardFilled(x),ok=x.data.rows.filter((r,i)=>x.ans[i]===r.a).length;
  focusView(`<div class="rh"><button class="ib" onclick="simList()" aria-label="Back to Sim Lab">${ic("x")}</button><div class="rh-m"><div class="rh-t"><b>${esc(s.title)}</b><span>${x.done?`${ok} of ${n} right`:`${f} of ${n} set`}</span></div>${leds(x.data.rows.map((r,i)=>x.done?(x.ans[i]===r.a?"g":"r"):x.ans[i]?"n":""),"Rows")}</div><button class="ib" onclick="simTable('${s.id}')" aria-label="Study the full table" title="Study the full table">${ic("list")}</button></div>
   <div class="qmeta"><span class="qobj">${s.obj} ${esc(OBJ_T[s.obj]||"")}</span></div>
   <div class="prompt sm">${x.data.inst}</div>${boardHtml(x,"simSet","simOpen")}
   ${x.done&&s.note?`<div class="lesson note-b">${s.note}</div>`:""}
   ${x.done?`<div class="actbar"><div class="vd ${ok===n?"ok":"no"}" role="status"><b>${x.pct}%</b><span>${ok===n?(x.tries>1?"All right now":`+${ok*5} XP`):`${plural(n-ok,"row")} to fix`}</span></div>${ok<n?`<button class="btn ghost" onclick="simFix()">Fix the wrong rows</button>`:""}<button class="btn" onclick="startSim('${s.id}')">New set</button></div>`
     :`<div class="actbar"><span class="hint">${x.data.kind==="order"?"Tap the steps in the order they happen":f<n?`${plural(n-f,"row")} left`:"Ready to check"}</span><button class="btn" onclick="submitSim()" ${f<n?"disabled":""}>Check answers</button></div>`}`,{stay,nav:["simList"],scene:"exam"})}
function simSet(i,v,byIndex){if(!SM||SM.done)return;boardSet(SM,i,v,byIndex);sfx("click");simDraw(true)}
function simOpen(i){if(!SM||SM.done)return;SM.act=SM.act===i?-1:i;simDraw(true)}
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
  body:q=>`<div class="prompt sm">${q.data.inst}</div>${boardHtml(q,"pbqSet","pbqOpen")}<p class="note">You get credit for every correct row.</p>`,
  grade(q){let ok=0;q.rowRes=q.data.rows.map((r,i)=>{const g=q.ans[i]===r.a;if(g)ok++;record(q.obj,g);return {l:q.data.kind==="order"?`Step ${i+1}`:r.l,good:g,mine:q.ans[i]||"Left empty",ans:r.a,w:r.w}});R.xp+=ok*4;return ok/q.data.rows.length},
  pack:q=>({t:"sim",sid:q.s.id,data:q.data,ans:q.ans||[]}),
  unpack(o){const s=EXAM.sims.find(x=>x.id===o.sid);if(!s||!o.data||!Array.isArray(o.data.rows)||!Array.isArray(o.data.choices))return null;
    return {pbq:true,key:"pbq_"+s.id,s,data:o.data,act:o.data.kind==="bins"?-1:0,d:domOf(s.obj),obj:s.obj,ans:Array.isArray(o.ans)?o.ans.map(x=>x||undefined):[],prompt:s.title}},
  go:q=>`startSim('${q.s.id}')`,list:()=>EXAM.sims,make:mkPbq};
function pbqSet(i,v,byIndex){if(roundClosed())return;const q=R.qs[R.i];if(!q||!q.pbq||q.lab)return;boardSet(q,i,v,byIndex);if(R.kind==="mock")saveMock();showNavQ(true)}
function pbqOpen(i){if(roundClosed())return;const q=R.qs[R.i];if(!q||!q.pbq||q.lab)return;q.act=q.act===i?-1:i;showNavQ(true)}
/* n tasks: one of each hands-on kind this exam has, the rest boards. The replaced board's domain is kept, so an exam keeps its weights */
function taskSet(n,share){const out=sample(EXAM.sims,n).map(mkPbq);
  for(const k of ["lab","cl","nl"]){const K=TASK[k],L=K&&K.list?K.list():[];if(!L.length)continue;
    for(let c=0;c<(share||1);c++){const left=shuffle(out.filter(q=>taskKey(q)==="sim")),used=new Set(out.map(q=>q.key));if(!left.length)break;
      const p=left.find(q=>L.some(x=>domOf(x.obj)===q.d))||left[0],same=L.filter(x=>domOf(x.obj)===p.d),from=same.length?same:L;
      let made=K.make(pick(from));for(let t=0;t<6&&used.has(made.key);t++)made=K.make(pick(from));out[out.indexOf(p)]=made}}
  return out}
/* how a task is shown in the results */
function pbqReview(q,open){const K=taskOf(q),c=Math.round((q.credit||0)*100);
  return `<details class="rv" ${open?"open":""}><summary><i class="led ${q.credit===1?"g":q.credit?"a":"r"}"></i><span class="rv-q">${esc(plain(q.s.title))}</span><span class="rv-o">${c}%</span></summary><div class="rv-b">
   <div class="bd">${(q.rowRes||[]).map(r=>`<div class="bd-r done ${r.good?"ok":"bad"}"><div class="bd-l">${ic(r.good?"check":"x")}<span>${r.l}</span></div><div class="bd-a">${r.good?`<b>${esc(r.mine)}</b>`:`<b>${esc(r.ans)}</b><s>${esc(r.mine)}</s>`}</div>${r.w?`<p class="bd-w">${r.w}</p>`:""}</div>`).join("")}</div>
   ${K.sol?K.sol(q):""}<div class="qlinks"><button class="lk" onclick="${K.go(q)}">${ic(q.lab?"labs":"pbq")}${q.lab?"Practice this lab":"Practice this task"}</button></div></div></details>`}
