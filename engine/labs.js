/* =====================================================================
   HANDS-ON LABS — settings-console simulations driven by EXAM.labs.
   Lab: {id, obj, also?, title, icon, device, brief, panels:[{name, fields:[...]}],
         tasks:[[text, st => bool]], hints:[...], solution:[[fieldId, value]], wrap}
   Field types: info {html} · calc {fn: st => html} · select {id,label,opts,init}
                toggle {id,label,init,on,off} · text {id,label,init,ph}
   Select options are strings or [value, label] pairs.
   ===================================================================== */
const LABS=EXAM.labs||[];
let LB=null,LCTX=null;
const labById=id=>LABS.find(L=>L.id===id);
function labsFor(o){return LABS.filter(L=>L.obj===o||(L.also||[]).includes(o))}
function labsForDom(d){return LABS.filter(L=>String(domOf(L.obj))===String(d)||(L.also||[]).some(o=>String(domOf(o))===String(d)))}
function labFields(L){return (L.panels||[]).flatMap(p=>p.fields.filter(f=>f.id).map(f=>Object.assign({panel:p.name},f)))}
function labState(L){if(L.init)return Object.assign({log:[],hist:[],flags:{}},L.init());const st={};labFields(L).forEach(f=>{st[f.id]=f.init!==undefined?f.init:f.type==="toggle"?false:""});return st}
function labChecks(L,st){return L.tasks.map(([t,fn])=>{let ok=false;try{ok=!!fn(st)}catch(e){ok=false}return [t,ok]})}
const optV=o=>Array.isArray(o)?o[0]:o,optL=o=>Array.isArray(o)?o[1]:o;
function labFieldHtml(f,st,k){const v=st[f.id];
  if(f.type==="info")return `<div class="lbinfo">${f.html}</div>`;
  if(f.type==="calc"){let h="";try{h=f.fn(st)}catch(e){}return `<div class="lbinfo lbcalc" id="lc_${k}">${h}</div>`}
  const lab=`<label class="lbl" for="lf_${f.id}">${f.label}</label>`;
  if(f.type==="select")return `<div class="lbf">${lab}<select id="lf_${f.id}" onchange="labSet('${f.id}',this.value)">${f.opts.map(o=>`<option value="${esc(optV(o))}" ${optV(o)===v?"selected":""}>${esc(optL(o)||"— choose —")}</option>`).join("")}</select></div>`;
  if(f.type==="toggle")return `<div class="lbf">${lab}<button class="toggle ${v?"on":""}" id="lf_${f.id}" onclick="labSet('${f.id}',${!v})">${v?(f.on||"Enabled"):(f.off||"Disabled")}</button></div>`;
  return `<div class="lbf">${lab}<input id="lf_${f.id}" class="ans sm" value="${esc(v)}" placeholder="${esc(f.ph||"")}" autocomplete="off" autocapitalize="off" spellcheck="false" oninput="labSet('${f.id}',this.value,true)"></div>`}
function labPanelHtml(c){const L=c.L;if(L.term)return termHtml(c);const p=L.panels[c.tab]||L.panels[0];
  return `<div class="lbtabs">${L.panels.map((x,i)=>`<button class="lbtab ${i===c.tab?"on":""}" onclick="labTab(${i})">${esc(x.name)}</button>`).join("")}</div>
  <div class="lbscreen"><div class="lbdev">${L.device}</div>${p.fields.map((f,k)=>labFieldHtml(f,c.st,k)).join("")}</div>`}
function labCalc(){const c=LCTX;if(!c||c.L.term)return;const p=c.L.panels[c.tab];p.fields.forEach((f,k)=>{if(f.type!=="calc")return;const el=document.getElementById("lc_"+k);if(el){try{el.innerHTML=f.fn(c.st)}catch(e){}}})}
function labSet(id,v,quiet){const c=LCTX;if(!c||(c.mock&&roundClosed()))return;c.st[id]=v;if(c.mock){c.touched=true;const t=document.getElementById("topinfo");if(t){t.innerHTML=navTop();tickExam()}if(typeof saveMock==="function")saveMock()}
  if(quiet)return labCalc();labRender()}
function labTab(i){if(!LCTX)return;LCTX.tab=i;labRender()}
function labRender(){if(LCTX&&LCTX.mock)showNavQ();else labScreen()}
function labStars(n){return "★".repeat(n)+"☆".repeat(3-n)}
function labSolHtml(L){if(L.term)return `<div class="card lesson" style="margin-top:8px"><b>🔑 Solution</b><pre class="mono" style="white-space:pre-wrap;margin:8px 0">${L.solution.map(x=>x==="@elevate"?"(open an elevated prompt: Run as administrator)":esc(x)).join("\n")}</pre>${L.wrap?`<p class="sub">${L.wrap}</p>`:""}</div>`;const F=labFields(L);return `<div class="card lesson" style="margin-top:8px"><b>🔑 Solution</b><ul>${L.solution.map(([id,v])=>{const f=F.find(x=>x.id===id)||{label:id,panel:""};const shown=f.type==="toggle"?(v?(f.on||"Enabled"):(f.off||"Disabled")):(optL((f.opts||[]).find(o=>optV(o)===v)||v)||v);return `<li>${esc(f.panel)} › ${f.label}: <b class="mono">${esc(shown)}</b></li>`}).join("")}</ul>${L.wrap?`<p class="sub">${L.wrap}</p>`:""}</div>`}

/* ---------- lab hub + standalone runner ---------- */
/* lab types that other modules add (Config Lab, Network Lab, subnetting, VLSM) */
function labToolList(){const T=[];const n=k=>typeof window[k]!=="undefined";
  if(typeof CL_LABS!=="undefined"&&CL_LABS.length)T.push({ic:"⌨️ CONFIG LAB",t:"Config Lab",d:`${CL_LABS.length} labs where you type real switch, router, wireless, cloud and DNS commands.`,go:"clHome()",m:`${CL_LABS.filter(l=>S.clab[l.id]).length}/${CL_LABS.length} cleared`});
  if(typeof NL_SCEN!=="undefined"&&NL_SCEN.length)T.push({ic:"🖧 NETWORK LAB",t:"Network Lab",d:`${NL_SCEN.length} tickets: click devices, run commands, find the fault and pick the fix.`,go:"nlHome()",m:`${NL_SCEN.filter(s=>S.nlab[s.id]).length}/${NL_SCEN.length} solved`});
  if(EXAM.subnet){T.push({ic:"🧮 SUBNETTING",t:"Subnetting Trainer",d:"Typed-answer IPv4 problems: network, broadcast, host ranges, masks and prefixes, with worked explanations.",go:"startSubnet()",m:`Best streak ${S.snBest||0}`});
    T.push({ic:"🗺️ VLSM",t:"VLSM Subnet Planner",d:"Carve a /24 into subnets for real departments: pick each prefix and type each network ID.",go:"vlsmStart()",m:`Best ${S.vlsmBest||0}/4`});
    T.push({ic:"⏱️ SPRINT",t:"Subnet Sprint",d:"90 seconds against the clock: block sizes, masks, network and broadcast IDs, and VLSM sizing and placement, with the magic-number method shown on every miss.",go:"sprintIntro()",m:`Best ${S.spBest||0}`})}return T}
function labTools(){const T=labToolList();return T.length?`<div class="modes">${T.map(x=>`<button class="mode" onclick="${x.go}"><span class="ic">${x.ic}</span><h3>${x.t}</h3><p>${x.d}<br><span class="mono">${x.m}</span></p></button>`).join("")}</div>`:""}
function labList(){stopTimer();keyHandler=null;LCTX=null;window.scrollTo(0,0);const done=LABS.filter(L=>S.labs[L.id]).length;
  const tbfList=typeof TBF_LABS!=="undefined"?TBF_LABS:[];
  const tbfHtml=tbfList.length?`<h2>🔥 Break/Fix tickets</h2><p class="sub">Something that used to work is broken. You get only the symptom and a terminal: diagnose the fault before changing anything, fix only that, then explain the root cause in your own words and name it to close the ticket. Each run picks a random fault.</p>${S.bfWhy&&S.bfWhy.n?`<p class="mono" style="font-size:13px">📝 ${S.bfWhy.n} explanation${S.bfWhy.n===1?"":"s"} written · ${Math.round(100*S.bfWhy.hit/Math.max(1,S.bfWhy.tot))}% of key points · ${S.bfWhy.full} complete · self-check ✅${S.bfWhy.self.y} 🟡${S.bfWhy.self.p} ❌${S.bfWhy.self.n}</p>`:""}<div class="slist">${tbfList.map(x=>{const b=(S.tbf||{})[x.id],rg=(S.tbfReal||{})[x.id];return `<button class="scen" onclick="tbfStart('${x.id}')"><div><div class="t">${x.icon||"🔥"} ${esc(x.title)} <span class="tag">Obj ${x.obj}</span></div><div class="d">${esc(x.tag)} · ${x.faults.length} possible faults</div></div><span class="badge ${b?"done":""}">${b?labStars(b.stars):"new"}${rg?" ⚙":""}</span></button>`}).join("")}</div>`:"";
  app.innerHTML=`<div class="topline"><button class="back" onclick="home()">← Home</button>${LABS.length?`<span class="counter">${done}/${LABS.length} finished</span>`:""}</div><h1>🛠️ Hands-On Labs</h1>
  <p class="sub">Hands-on practice like you would do on the job. Each lab is checked against its requirements. ★★★ = solved without hints, ★★ = used a hint, ★ = looked at the solution. ${LABS.length?" One lab also appears as a PBQ in every mock exam.":""}</p>
  ${tbfHtml}${labTools()}${Object.keys(DOMS).map(d=>{const ls=LABS.filter(L=>String(domOf(L.obj))===d);return ls.length?`<h2>${d}.0 ${DOMS[d][0]}</h2><div class="modes">${ls.map(L=>`<button class="mode" onclick="startLab('${L.id}')"><span class="ic">${L.icon||"🛠️"} OBJ ${L.obj}</span><h3>${esc(L.title)}</h3><p>${S.labs[L.id]?`<span style="color:var(--amber)">${labStars(S.labs[L.id].stars)}</span> · `:""}${L.tasks.length} requirements</p></button>`).join("")}</div>`:""}).join("")}`}
function startLab(id){const L=labById(id);if(!L)return labList();stopTimer();LB={L,st:labState(L),tab:0,used:0,hint:0,checked:false,msg:""};LCTX=LB;window.scrollTo(0,0);labScreen()}
function labScreen(){const c=LB;if(!c)return labList();const L=c.L,res=c.checked?labChecks(L,c.st):null;
  app.innerHTML=`<div class="topline"><button class="back" onclick="labList()">← Labs</button><span class="tag">Obj ${L.obj}</span>${S.labs[L.id]?`<span class="tag" style="color:var(--amber)">${labStars(S.labs[L.id].stars)}</span>`:""}</div>
  <h1>${L.icon||"🛠️"} ${esc(L.title)}</h1><div class="prompt" style="font-size:17px">${L.brief}</div>
  <div class="card" style="padding:10px 14px"><b>Requirements</b>${L.tasks.map((t,i)=>`<div class="cltask">${res?(res[i][1]?`<span style="color:var(--green)">✔</span>`:`<span style="color:var(--red)">✘</span>`):"○"} ${t[0]}</div>`).join("")}</div>
  ${labPanelHtml(c)}
  <div class="row"><button class="btn" onclick="labCheck()">✔ Check my work</button><button class="btn ghost" onclick="labHint()" ${c.hint>=L.hints.length?"disabled":""}>💡 Hint (${c.hint}/${L.hints.length})</button><button class="btn ghost" onclick="labShowSol()">🔑 Solution</button><button class="btn ghost" onclick="startLab('${L.id}')">↺ Reset</button></div>
  <div id="labafter">${c.msg}</div>`;
  keyHandler=null}
function labCheck(){const c=LB;if(!c)return;c.checked=true;const L=c.L,res=labChecks(L,c.st),ok=res.filter(r=>r[1]).length;
  if(ok===res.length){const stars=c.used>=2?1:c.used?2:3,prev=S.labs[L.id];S.labs[L.id]={stars:Math.max(prev?prev.stars:0,stars),t:Date.now()};
    if(!prev){addXp(30);record(L.obj,true)}
    if(!c.completed){c.completed=true;qev("lab",1)}
    if(Object.keys(S.labs).length>=5)award("tech");markActive();save();hud();
    c.msg=`<div class="fb"><b class="v">✔ Lab complete ${labStars(stars)}</b>${prev?"":"+30 XP. "}${L.wrap||""}</div><div class="row"><button class="btn" onclick="labNext()">Next lab →</button><button class="btn ghost" onclick="labList()">All labs</button></div>`}
  else c.msg=`<div class="fb no"><b class="v">${ok}/${res.length} requirements met</b>Check the ✘ items above, then try again.</div>`;
  labScreen()}
function labHint(){const c=LB;if(!c)return;c.used=Math.max(c.used,1);c.hint=Math.min(c.hint+1,c.L.hints.length);c.msg=`<div class="card lesson"><b>💡 Hints</b><ul>${c.L.hints.slice(0,c.hint).map(h=>`<li>${h}</li>`).join("")}</ul></div>`;labScreen()}
function labShowSol(){const c=LB;if(!c)return;c.used=2;c.msg=`${labSolHtml(c.L)}<div class="row"><button class="btn ghost" onclick="labApply()">Apply the solution</button></div>`;labScreen()}
function labApply(){const c=LB;if(!c)return;c.used=2;if(c.L.term)labRunSolution(c.L,c.st);else c.L.solution.forEach(([id,v])=>c.st[id]=v);c.msg="";labCheck()}
function labNext(){const i=LABS.findIndex(L=>L.id===(LB&&LB.L.id));const n=LABS[(i+1)%LABS.length];startLab(n.id)}

/* ---------- labs as mock-exam PBQs ---------- */
function mkLabPbq(L){return {pbq:true,lab:true,mock:true,key:"pbq_lab_"+L.id,L,st:labState(L),tab:0,touched:false,d:domOf(L.obj),obj:L.obj,prompt:L.title,s:{title:L.title},data:{rows:L.tasks.map(t=>({l:t[0]}))},ans:[]}}
function labPbqBody(q){LCTX=q;return `<div class="prompt"><b>Hands-on task.</b> ${q.L.brief}</div>
  <div class="card" style="padding:10px 14px"><b>Requirements</b> <span class="sub" style="font-size:12px">(graded when you submit; one point per requirement)</span>${q.L.tasks.map(t=>`<div class="cltask">○ ${t[0]}</div>`).join("")}</div>${labPanelHtml(q)}`}
function labPbqGrade(q){const res=labChecks(q.L,q.st);let ok=0;q.rowRes=res.map(([t,g])=>{if(g)ok++;record(q.obj,g);return {l:t,good:g,mine:g?"done":"not met",ans:"see the solution"}});
  q.credit=ok/res.length;q.ok=q.credit===1;q.answered=true;q.pick=[];R.xp+=ok*4;return q.credit}
const _qDoneLab=qDone;qDone=function(q){return q&&q.lab?!!q.touched:_qDoneLab(q)};

/* ---------- labs wherever you study ---------- */
ACH.push(["tech","Bench Pro","Finish 5 hands-on labs"]);
const _gradeLab=grade;grade=function(q,picks){_gradeLab(q,picks);if(!q.ok&&R&&!R.nav){const L=labsFor(q.obj)[0],a=document.getElementById("after");
  if(L&&a)a.innerHTML+=`<div class="labtip">🛠️ Hands-on practice for ${q.obj}: <a href="#" onclick="startLab('${L.id}');return false">${esc(L.title)}</a></div>`}};
const _practiceSetupLab=practiceSetup;practiceSetup=function(){_practiceSetupLab();const ls=PF.obj?labsFor(PF.obj):PF.dom&&PF.dom!=="all"?labsForDom(PF.dom):LABS;
  if(ls.length)app.innerHTML+=`<h2>🛠️ Labs for this selection</h2><div class="row">${ls.map(L=>`<button class="btn ghost" onclick="startLab('${L.id}')">${L.icon||"🛠️"} ${esc(L.title)}${S.labs[L.id]?" "+labStars(S.labs[L.id].stars):""}</button>`).join("")}</div>`};
const _endRoundLab=finishRound;finishRound=function(){_endRoundLab();if(!R)return;const objs=[...new Set(R.qs.filter(q=>scoredItem(R,q)&&!q.ok&&!q.lab).map(q=>q.obj))];
  const ls=[...new Set(objs.flatMap(o=>labsFor(o)))].slice(0,4);
  if(ls.length)app.innerHTML+=`<h2>🛠️ Labs for what you missed</h2><div class="row">${ls.map(L=>`<button class="btn ghost" onclick="startLab('${L.id}')">${L.icon||"🛠️"} ${esc(L.title)}</button>`).join("")}</div>`};

/* ---------- command-line labs (uses engine/terminal.js) ---------- */
function termHtml(c){const L=c.L,st=c.st;return `<div class="lbscreen"><div class="lbdev">${L.device}</div>
  ${L.term==="win"&&L.elev?`<div class="row" style="margin:0 0 8px"><button class="btn ghost" onclick="termElevate()">${st.admin?"🛡️ Elevated (Administrator) · open a normal prompt":"🛡️ Open an elevated prompt (Run as administrator)"}</button></div>`:""}
  <div class="nlterm" id="tterm">${(st.log||[]).map(x=>`<div class="e">${x}</div>`).join("")||`<div class="e sub">Type a command and press Enter. Type ${L.term==="win"?"help, or a command followed by /?":"help or man &lt;command&gt;"} for help.</div>`}</div>
  <div class="nlin clin"><span class="mono" id="tprompt">${esc(termPrompt(st))}</span><input id="tcmd" class="ans" placeholder="type a command" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="termKey(event)"></div></div>`}
function termLog(st,line,out,prompt){if(/^(cls|clear)$/i.test(line.trim()))return;st.log=st.log||[];st.log.push(`<span class="pr">${esc(prompt)} ${esc(line)}</span>${out?"\n"+esc(out):""}`);if(st.log.length>80)st.log=st.log.slice(-80)}
function termElevate(){const c=LCTX;if(!c||(c.mock&&roundClosed()))return;const st=c.st;st.admin=!st.admin;if(st.admin){st.cwd="C:\\Windows\\system32";st.log=[`<span class="sub">— Administrator: Command Prompt (elevated) —</span>`]}else{st.cwd=st.home||"C:\\Users\\"+String(st.user).split("\\").pop();st.log=[`<span class="sub">— Command Prompt (standard user) —</span>`]}
  if(c.mock){c.touched=true;if(typeof saveMock==="function")saveMock()}labRender();termFocus()}
function termFocus(){const t=document.getElementById("tterm");if(t&&t.scrollHeight!=null)t.scrollTop=t.scrollHeight;const i=document.getElementById("tcmd");if(i&&i.focus)i.focus()}
function termRun(line){const c=LCTX;if(!c||!c.L.term||(c.mock&&roundClosed()))return "";const el=document.getElementById("tcmd");if(line==null){line=el&&el.value||"";if(el)el.value=""}if(!String(line).trim())return "";
  const st=c.st,prompt=termPrompt(st),out=termExec(st,line);termLog(st,line,out,prompt);st.hi=(st.hist||[]).length;
  if(c.mock){c.touched=true;const t=document.getElementById("tterm");if(t)t.innerHTML=st.log.map(x=>`<div class="e">${x}</div>`).join("");const pr=document.getElementById("tprompt");if(pr)pr.textContent=termPrompt(st);const ti=document.getElementById("topinfo");if(ti){ti.innerHTML=navTop();tickExam()}if(typeof saveMock==="function")saveMock();termFocus();return out}
  c.checked=true;if(labChecks(c.L,st).every(r=>r[1])&&!c.done){c.done=true;labCheck()}else labScreen();termFocus();return out}
function termKey(e){const c=LCTX;if(!c)return;const st=c.st,el=document.getElementById("tcmd");if(e.key==="Enter"){termRun();return}
  if(e.key==="ArrowUp"&&(st.hist||[]).length){st.hi=Math.max(0,(st.hi==null?st.hist.length:st.hi)-1);el.value=st.hist[st.hi]||"";e.preventDefault&&e.preventDefault()}
  else if(e.key==="ArrowDown"&&(st.hist||[]).length){st.hi=Math.min(st.hist.length,(st.hi==null?st.hist.length:st.hi)+1);el.value=st.hist[st.hi]||""}}
function labRunSolution(L,st){L.solution.forEach(x=>{if(x==="@elevate"){st.admin=true;st.cwd="C:\\Windows\\system32";return}const p=termPrompt(st);termLog(st,x,termExec(st,x),p)})}
