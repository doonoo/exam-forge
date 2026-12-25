/* =====================================================================
   BENCH KITS — small simulated worlds for ticketlab.js, described as data in EXAM.kits:
   a PC on the workbench, a printer, a Windows desktop, a security desk ...
   kit: {first, cols, at:{node:[column,row]}, links:[[a,b,s=>class]], state:opt=>s, nodes, goals, flow, health, guards, docs}
   node: {ic, n:name, m:short name for the map on a phone (8 letters), b:second line|s=>, d:what it is, st:s=>class, view:s=>html,
          look:[[key, label, s=>text, {tip, min}]]                     what you can check: never changes anything
          work:[[key, label, (s,W,value)=>text, {opts, min, part}]]    what you can do: "%..." = refused, nothing changed
          con:{ph, hello, run:(s,line,W)=>text|null}}                  a node with a command line: look keys are commands
   ticket pool entry: {id, cause, set:(s,W)=>break it, chg, oth, tell:[node, look, pattern, what you'd see, line], see, sol:[[node, work, value]], fix, why, stop}
   Every check reads the same state that decides whether the thing works, so evidence and behavior can't disagree.
   ===================================================================== */
const nbPart=(W,good,name)=>{if(good&&!W.waste.includes(name))W.waste.push(name)};         /* a new part was fitted: was the old one fine? */
const nbPad=(a,n)=>String(a).padEnd(n);
const nbTime=(m,sec)=>{const h=Math.floor(m/60)%24;return `${String(h).padStart(2,"0")}:${String(Math.floor(m%60)).padStart(2,"0")}${sec==null?"":":"+String(sec).padStart(2,"0")}`};
const nbWhere=(K,id)=>{const n=K.nodes[id].n;return n};
/* tells the story behind a goal: go(node,text) = this step works, no(node,text,say) = it stops here, ok(say) = it works to the end */
const nbWalk=()=>{const X=[];return {X,go:(at,t)=>{X.push([at,t])},no:(at,t,say,scr)=>{X.push([at,t,1]);return {X,ok:false,say,scr}},ok:say=>({X,ok:true,say})}};
/* a little picture of a screen, for nodes that show one */
const nbScreen=(kind,html)=>`<div class="nbscr ${kind||""}"><div>${html}</div></div>`;
function nbKit(id,K){
  const node=n=>K.nodes[n],val=(x,W)=>typeof x==="function"?x(W.s,W):x||"",looks=n=>node(n).look||[],works=n=>node(n).work||[],norm=x=>String(x).trim().replace(/\s+/g," ").toLowerCase();
  const look=(n,k)=>looks(n).find(x=>x[0]===k)||(node(n).con?looks(n).find(x=>norm(x[0])===norm(k)||(x[3]&&x[3].re&&x[3].re.test(String(k).trim()))):null);
  const run=(W,n,k)=>{const x=look(n,k);if(!x)return null;const o=x[2](W.s,W,k);W.now+=(x[3]&&x[3].min)||2;return String(o)};
  const hit=(re,o)=>typeof re==="function"?!!re(o):re.test(o);
  const quote=(n,l)=>node(n).con?`<code>${tEsc(l)}</code> (${node(n).n})`:`“${l}” (${node(n).n})`;
  const label=(n,k)=>{const x=look(n,k);return x?x[1]||x[0]:k};
  const flow=(W,g)=>{/* the story of one goal, as legs with steps; the path on the map follows the order of the steps */const L=K.links||[],legs=[].concat(K.flow[g](W.s,W));return (legs[0]&&legs[0].steps?legs:[{t:K.goals[g][0],steps:legs}]).map(l=>{const S=l.steps.filter(Boolean).map(x=>Array.isArray(x)?{at:x[0],txt:x[1],bad:x[2]===true||x[2]===1,back:x[2]===2}:x),cut=S.findIndex(x=>x.bad),steps=cut<0?S:S.slice(0,cut+1),path=[];
    steps.forEach((x,k)=>{const p=k&&steps[k-1].at;if(!p||p===x.at)return;const i=L.findIndex(z=>(z[0]===p&&z[1]===x.at)||(z[1]===p&&z[0]===x.at));if(i>=0)path.push({id:p,l:i})});return {t:l.t,steps,path,ok:cut<0}})};
  const step=(W,[n,k,v])=>{const x=works(n).find(z=>z[0]===k);if(!x)return "% That can't be done here.";const o=String(x[2](W.s,W,v));if(!/^%/.test(o)){W.now+=(x[3]&&x[3].min)||5;if(!W.did.includes(n+":"+k))W.did.push(n+":"+k)}return o};
  return {wide:!!K.wide,notes:K.notes||"Notes: how it's supposed to be",mapName:K.map,traceName:K.trace,legend:K.legend||"",asks:K.asks,ask:K.ask,words:K.words,
   make(t,fid){const f=t.pool.find(x=>x.id===fid),mk=()=>{const W={k:id,now:t.at||550,s:K.state(t.opt||{}),waste:[],did:[]};if(t.pre)t.pre(W.s,W);return W},H=mk(),W=mk();f.set(W.s,W);return {W,H}},
   first:t=>t.first||K.first,clock:W=>`${K.day||"Mon"} ${nbTime(W.now)}`,by:(W,t)=>t.by,docs:(H,t)=>`<table class="nwdoc">${K.docs.concat(t.docs||[]).map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>`,
   face(W,n){const x=node(n);return {ic:x.ic,a:x.n,m:x.m,b:val(x.b,W),d:x.d,st:val(x.st,W)}},
   geo:W=>nwGrid(K.cols||4,K.at,(K.links||[]).map(([a,b,f])=>[a,b,f?f(W.s)||"":""])),
   tabs(W,n){const T=[];if(looks(n).length||node(n).con)T.push(["con",node(n).tab||"Check"]);if(works(n).length)T.push(["work",node(n).tabw||"Repair"]);return T},
   pane:(W,n)=>nwResHtml()+works(n).map(([k,l,fn,o])=>`<div class="nwli nwdo${o&&o.opts?" pick":""}"><span>${l}${o&&o.part?` <i class="nwpart">new part</i>`:""}</span><div>${o&&o.opts?`<select class="ans" id="nb_${k}" aria-label="${tEsc(l)}">${(typeof o.opts==="function"?o.opts(W.s):o.opts).map(z=>{const [a,b]=[].concat(z);return `<option value="${tEsc(a)}">${tEsc(b==null?a:b)}</option>`}).join("")}</select>`:""}<button class="btn ghost" onclick="nbDo('${k}')">${o&&o.btn||"Do it"}</button></div></div>`).join(""),
   con(W,n){const x=node(n),c=x.con;return {typed:!!c,ph:c&&c.ph,view:x.view?x.view(W.s,W):"",hello:c&&c.hello||(looks(n).length?"Pick what you want to check.":""),chips:looks(n).filter(z=>!(z[3]&&z[3].hide)).map(z=>[z[0],z[1]||z[0]])}},
   prompt:(W,n)=>{const c=node(n).con;return c?c.pr||">":""},
   exec(W,n,sess,line){const o=run(W,n,line);if(o!=null)return o;const c=node(n).con;if(!c)return "% There's nothing like that to check here.";const r=c.run?c.run(W.s,line,W):null;if(r!=null){W.now+=1;return String(r)}
     return /^(help|\?)$/i.test(line.trim())?"Commands you can use here:\n  "+looks(n).map(z=>z[0]).join("\n  ")+(c.help?"\n"+c.help:""):c.bad?c.bad(line):`'${line.trim().split(/\s+/)[0]}' is not recognized here. Type help for the list.`},
   settle(){},label:(W,n,l)=>label(n,l),sig:W=>JSON.stringify([W.s,W.waste]),
   tip(n,l){const x=look(n,l);return x&&x[3]&&x[3].tip||""},
   saw(W,n,l,o,N){const T=N.f.tell,x=look(n,l);return (n===T[0]&&!!x&&x[0]===T[1]&&hit(T[2],o))||(N.f.see||[]).some(re=>re.test(o))},
   goals:(W,t)=>t.goal.map(g=>{const [ok,say]=K.goals[g][1](W.s,W);return {who:t.by[0],lab:t.goal.length>1?K.goals[g][0]:"",ok:!!ok,say,g}}),
   others:(W,t,f)=>(f.oth||t.oth||K.oth||[["Nobody","Only this one, as far as we know."]]),
   wait(W){W.now+=5;if(K.wait)K.wait(W.s,W)},
   review(W,H,t){const h={};K.health(H.s,H).forEach(([l,ok])=>h[l]=ok);const rest=K.health(W.s,W).filter(([l])=>h[l]!==false).map(([label,ok,say])=>({label,ok:!!ok,say:ok?"":say}));
     return {rest,flags:W.waste.map(p=>`You replaced ${p}, and there was nothing wrong with it.`).concat(K.guards?K.guards(W.s,H.s,W,t):[])}},
   restOk:R=>K.restOk||`Everything else checks out too: ${R.map(x=>x.label.toLowerCase()).join(", ")}.`,
   trace:(W,g)=>flow(W,g),nick:(W,n)=>node(n)?node(n).n:n,
   tellAt:T=>[node(T[0]).n,node(T[0]).con?`Run <code>${tEsc(T[1])}</code> there and read it line by line.${(look(T[0],T[1])[3]||{}).tip?" "+look(T[0],T[1])[3].tip:""}`:`Use “${label(T[0],T[1])}” there.${(look(T[0],T[1])[3]||{}).tip?" "+look(T[0],T[1])[3].tip:""}`,quote(T[0],label(T[0],T[1]))],
   tellLine(W,T){let o;try{o=run(nlCopyOf(W),T[0],T[1])}catch(e){return ""}const m=T[4]&&T[4].exec(o);return m?m[0].trim():""},
   step,stepName:([n,k,v])=>{const x=works(n).find(z=>z[0]===k),o=x&&x[3]&&x[3].opts,list=Array.isArray(o)?o:[],pickd=list.map(z=>[].concat(z)).find(z=>String(z[0])===String(v));return `${node(n).n}: ${x?x[1]:k}${v!=null?" → "+(pickd?pickd[1]||pickd[0]:v):""}`}}}
function nbDo(k){if(!NL)return;const n=NL.sel,e=nwEl("nb_"+k),v=e?String(e.value):undefined;nwChange(NL.K.stepName([n,k,v]),W=>NL.K.step(W,[n,k,v]))}
for(const k in EXAM.kits||{})NW_KITS[k]=nbKit(k,EXAM.kits[k]);
for(const k in EXAM.kitIcons||{})NW_IC[k]=EXAM.kitIcons[k];
