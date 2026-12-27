// Local, standalone regression checks for Exam Forge. No package install needed.
// Run against a trusted checkout, after npm run build:exams.
// Usage: node tests/regression.test.cjs [path-to-checkout]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const scripts = f => [...read(f).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
const exams = ['network-plus-n10-009', 'a-plus-core1-220-1201', 'a-plus-core2-220-1202', 'security-plus-sy0-801'];
function environment() {
  const fields = {}, local = new Map(), ticks = new Map();
  let nextId = 0, now = Date.UTC(2026, 11, 19, 18);
  const element = () => ({
    value:'', innerHTML:'', textContent:'', style:{}, dataset:{}, disabled:false, scrollHeight:0,
    focus(){}, select(){}, setSelectionRange(){}, click(){}, remove(){},
    classList:{add(){}, remove(){}, toggle(){}, contains(){return false;}}
  });
  const document = {
    getElementById: id => fields[id] ||= element(), createElement: element,
    documentElement: element(), body: {appendChild(){}, removeChild(){}},
    addEventListener(){}, querySelector: () => null, querySelectorAll: () => []
  };
  class Clock extends Date {
    constructor(...args){super(...(args.length ? args : [now]));}
    static now(){return now;}
  }
  const ctx = vm.createContext({
    document, console, navigator:{onLine:true}, Date: Clock, btoa, atob, Blob, URL: {createObjectURL(){},revokeObjectURL(){}},
    localStorage:{getItem:k=>local.get(k) ?? null, setItem:(k,v)=>local.set(k,v), removeItem:k=>local.delete(k)},
    addEventListener(){},scrollTo(){}, setTimeout(){return 1;},clearTimeout(){},
    setInterval(fn){ticks.set(++nextId,fn);return nextId;}, clearInterval(id){ticks.delete(id);},
    advance(ms){now+=ms;for (const fn of [...ticks.values()]) fn();}
  });
  ctx.window=ctx;
  const run = src=>vm.runInContext(src,ctx,{timeout:5000});
  run('let seed=20261219; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)');
  return {run,local,fields,ctx};
}
function game(i,initial) {
  const g=environment();
  if(initial)for(const [key,value] of initial)g.local.set(key,value);
  g.run(scripts('exams/'+exams[i]+'/index.html'));
  return g;
}

// Minimal UI surfaces for logic tests. The production scripts run in memory.
// They use this synthetic save store, clock and seeded question generator.
// No networking, browser, real user data, or writes to the checkout.
const results=[];
function check(id, description, probe){
  try {
    const [ok,detail] = probe();
    results.push({id,description,status:ok?'PASS':'FAIL',detail});
  } catch(err) {
    results.push({id,description,status:'ERROR',detail:err.message});
  }
}
function buildSave(i, xp) {
  const g=game(i);
  // Exercise the game's actual file download and collect the text in memory.
  const saved=g.run(`(async () => {
    record('1.1',true);addXp(${xp});saveScreen();
    let file;
    const old=URL.createObjectURL;
    URL.createObjectURL=blob=>{file=blob;return 'blob:local'};
    try { await downloadBackup();return await file.text(); }
    finally {URL.createObjectURL=old}
  })()`);
  return saved;
}
async function main(){
  const netFile=await buildSave(0,400);
  function restore(i,text) {
    const g=game(i);
    g.ctx.inputText=text;
    return g.run(`(()=>{
      addXp(120);saveScreen();
      document.getElementById('rcode').value=inputText;
      let error='';
      try{
        restoreAsk();
        if(document.getElementById('modal').innerHTML.includes('doRestore()'))doRestore();
      } catch(e){error=String(e)}
      const saved=JSON.parse(localStorage.getItem(EXAM.key));
      return {xp:saved.xp,validList:Array.isArray(saved.miss),error};
    })()`);
  }
  check('01a','A matching Network+ backup should restore',()=>{
    const x=restore(0,netFile);
    return [x.xp===400 && x.validList && !x.error,x];
  });
  check('01b','A Network+ JSON file must not replace A+ Core 1 progress',()=>{
    const x=restore(1,netFile);
    return [x.xp===120 && !x.error,x];
  });
  check('01c','Malformed progress must leave the previous save intact',()=>{
    const x=restore(0,JSON.stringify({xp:5,miss:null}));
    return [x.xp===120 && x.validList && !x.error,x];
  });
  check('01d','A storage write error must be visible to the learner',()=>{
    const {run}=game(0);
    const detail=run(`(()=>{
      const initial=localStorage.getItem(KEY);
      localStorage.setItem=()=>{throw new Error("Storage unavailable")};
      document.getElementById('toast').innerHTML='';
      addXp(15);
      return {inMemory:S.xp,unchanged:initial===localStorage.getItem(KEY),notice:document.getElementById('toast').innerHTML,status:document.getElementById('sync').textContent};
    })()`);
    return [!detail.unchanged || !!(detail.notice||detail.status),detail];
  });

  check('01e','Restore, reload, and undo preserve the right save on all four exams',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);
      g.run(`addXp(120);saveScreen();
        document.getElementById('rcode').value=JSON.stringify({...backupFile(),progress:{...S,xp:500}});
        restoreAsk();doRestore()`);
      const saved=game(i,g.local);
      const after=saved.run('S.xp');
      saved.run('saveScreen();restoreAsk(true);doRestore()');
      return [after,game(i,saved.local).run('S.xp')];
    });
    return [detail.every(([after,undo])=>after===500 && undo===120),detail];
  });
  check('01f','A legacy file must be confirmed, and a failed write must preserve the old save',()=>{
    const g=game(0);
    const detail=g.run(`(()=>{
      addXp(120);saveScreen();
      document.getElementById('rcode').value=JSON.stringify({...S,xp:500});
      restoreAsk();doRestore();
      const before=S.xp;
      document.getElementById('legacyConfirm').checked=true;
      const put=localStorage.setItem;
      localStorage.setItem=(k,v)=>{if(k===KEY)throw new Error('no space');put(k,v)};
      doRestore();
      const failed=S.xp,stored=JSON.parse(localStorage.getItem(KEY)).xp;
      localStorage.setItem=put;
      restoreAsk();document.getElementById('legacyConfirm').checked=true;doRestore();
      return {before,failed,stored,confirmed:S.xp};
    })()`);
    return [detail.before===120 && detail.failed===120 && detail.stored===120 && detail.confirmed===500,detail];
  });
  check('01g','Reject malformed nested progress before a restore can be confirmed',()=>{
    const detail=game(0).run(`(()=>{
      const invalid=[{dom:{1:{c:20,a:2}}},{audio:null},{exams:[null]},{miss:[{}]},
        {clab:{x:{stars:9}}},{cf:{sure:null}},{q:{list:[null]}},{xp:-4}];
      return invalid.filter(part=>{
        try{parseBackup(JSON.stringify({...S,...part}));return true}catch{return false}
      });
    })()`);
    return [detail.length===0,detail];
  });

  check('02a','An expired mock must close the submit dialog and log one result',()=>{
    const detail=game(0).run(`(()=>{
      startRound('mock');
      const q=R.qs.find(x=>!x.pbq&&!x.multi);
      navGo(R.qs.indexOf(q));navPick(q.cs[0]);navReview();navSubmitAsk(R.qs.length-1);
      advance(91*60000);
      const xp=S.xp, count=S.exams.length;
      const open=document.getElementById('modal').innerHTML.includes('endRound()');
      if(open){closeModal();endRound()}
      return {open,logs:[count,S.exams.length],xp:[xp,S.xp]};
    })()`);
    return [!detail.open && detail.logs.every(n=>n===1) && detail.xp[0]===detail.xp[1],detail];
  });
  check('02b','The review screen must not edit the hidden question on a number key',()=>{
    const detail=game(0).run(`(()=>{
      startRound('mock');
      const q=R.qs.find(x=>!x.pbq&&!x.multi);
      navGo(R.qs.indexOf(q));navPick(0);navReview();
      if(keyHandler)keyHandler({key:'2',target:{tagName:'BODY'}});
      return {before:1,after:q.sel[0]+1};
    })()`);
    return [detail.before===detail.after,detail];
  });
  check('03a','Rank and displayed mock percentage should use the same denominator',()=>{
    const detail=game(0).run(`(()=>{
      startRound('mock');
      for(const [i,q] of R.qs.entries()){
        if(!q.pbq)continue;
        navGo(i);
        if(q.tk){q.T.pool.find(f=>f.id===q.fid).sol.forEach(s=>nwChange('fix',W=>NL.K.step(W,s)));nwMockRc(q.fid)}
        else if(q.cl)for(const [dev,cmds] of q.L.solution){
          if(q.st.devs.length>1)mockClDev(dev);
          cmds.forEach(c=>mockClRun(c));
        }
        else q.data.rows.forEach((r,j)=>pbqSet(j,r.a));
      }
      const attempted=R.qs.filter(qDone).length;
      navReview();endRound();
      return {attempted,pct:S.exams.at(-1).p,rank:GFX.lastRank};
    })()`);
    return [detail.attempted===3 && detail.pct===3 && (!detail.rank || detail.rank.pct===detail.pct),detail];
  });
  check('03b','Untouched lab questions must give no partial credit or XP',()=>{
    const detail=exams.map((_,i)=>game(i).run(`(()=>{
      startRound('mock');
      const qs=[...LABS.map(mkLabPbq),...CL_LABS.map(mkClPbq)];
      const credited=[];
      for(const q of qs) {
        R.qs=[q];R.i=0;R.xp=0;R.graded=false;
        navGradeAll();
        if(q.credit>0 || R.xp>0)credited.push([q.L.id,Math.round(100*q.credit),R.xp]);
      }
      return [EXAM.code,credited.length,qs.length,credited[0]||null];
    })()`));
    return [detail.every(x=>x[1]===0),detail];
  });
  check('03c','Review should give a way to see every missed item',()=>{
    const detail=game(1).run(`(()=>{
      startRound('mock');navReview();endRound();
      const missed=R.qs.filter(q=>!q.ok).length;
      moreMisses(80);moreMisses(120);
      const rendered=(document.getElementById("missedList").innerHTML.match(/class="rv[ "]/g)||[]).length;
      return {missed,rendered};
    })()`);
    return [detail.rendered===detail.missed,detail];
  });

  check('04','Boss HP and the final pass decision should agree in each game',()=>{
    const detail=exams.flatMap((_,i)=>[22,23,24,25].map(target=>game(i).run(`(()=>{
      const targetScore=${target};
      startRound('boss');
      for(let j=0;j<30;j++){
        const q=R.qs[R.i];
        const picks=j<targetScore?q.cs:q.opts.map((_,k)=>k).filter(k=>!q.cs.includes(k)).slice(0,q.cs.length);
        picks.forEach(answer);if(q.multi)submitMulti();nextQ();
      }
      if(R.score!==targetScore)throw Error('Unexpected score in fixture');
      return {exam:EXAM.code,correct:R.score,defeated:R.fight.dead,pass:!!S.ach.boss};
    })()`)));
    return [detail.every(r=>r.defeated===r.pass && r.pass===(r.correct>=24)),detail];
  });

  check('05a','Saving before a repair must not certify that the repair was saved',()=>{
    const detail=game(0).run(`(()=>{
      const wins=[];
      for(const L of CL_BF)for(let f=0;f<L.faults.length;f++){
        L.force=f;clStart(L.id);
        for(const [dev,cmds] of L.solution){
          if(CL.devs.length>1)clSetDev(dev);
          for(const cmd of cmds){
            if(/^(write|copy)/i.test(cmd.trim()))continue;
            clCmd(cmd);
            if(cmd.trim()==='enable')clCmd('write memory');
          }
        }
        if(clVerify()==='why'){whySubmit(true);rcPick(CL.rcAns)}
        if(CL.done)wins.push(L.id+'-'+f);
        delete L.force;
      }
      return {faults:CL_BF.reduce((n,l)=>n+l.faults.length,0),prematureClosures:wins.length};
    })()`);
    return [detail.faults===18 && !detail.prematureClosures,detail];
  });
  check('05b','A ticket must still pass every check when the root cause is chosen',()=>{
    const detail=game(0).run(`(()=>{
      const L=CL_LABS.find(l=>l.id==='bf_acct');L.force=0;clStart(L.id);
      L.solution[0][1].forEach(c=>clCmd(c));clVerify();whySubmit(true);
      ['conf t','int gi0/5','shutdown','end'].forEach(c=>clCmd(c));
      const checks=clChecks().map(row=>row[1]);
      const stillOpen=document.getElementById('clhint').innerHTML.includes('rcPick(');
      if(stillOpen)rcPick(CL.rcAns);
      return {checks,stillOpen,closed:CL.done,clean:!!S.clabReal[L.id]};
    })()`);
    return [detail.checks.every(Boolean) || (!detail.closed && !detail.clean),detail];
  });
  check('05c','Context help is not evidence. A diagnostic before a change is evidence',()=>{
    const detail=game(0).run(`(()=>{
      const L=CL_LABS.find(l=>l.id==='bf_acct');L.force=0;
      clStart(L.id);clCmd('enable');
      const reply=clCmd('show vlan brief ?'),help=rgLooked().proofed;
      clStart(L.id);
      ['enable','conf t','int gi0/5','do show vlan brief'].forEach(c=>clCmd(c));
      return {reply,help,diagnostic:rgLooked().proofed};
    })()`);
    return [!detail.help && detail.diagnostic,detail];
  });

  check('05d','Every supplied repair with its final save should still close cleanly',()=>{
    const detail=game(0).run(`(()=>{
      const closed=[];
      for(const L of CL_BF)for(let f=0;f<L.faults.length;f++){
        L.force=f;clStart(L.id);
        for(const [dev,cmds] of L.solution){
          if(CL.devs.length>1)clSetDev(dev);
          cmds.forEach(c=>clCmd(c));
        }
        if(clVerify()==='why'){
          const fault=L.faults[f];
          document.getElementById('clwhy').value=fault.t+'. '+fault.proof[0]+' shows this.';
          whySubmit();rcPick(CL.rcAns);
        }
        if(CL.done && document.getElementById('cldone').innerHTML.includes('Real-gear clear'))closed.push(L.id+'-'+f);
        delete L.force;
      }
      return {faults:CL_BF.reduce((n,l)=>n+l.faults.length,0),closed:closed.length};
    })()`);
    return [detail.closed===detail.faults && detail.faults>0,detail];
  });

  check('06a','Each selectable drill domain must constrain generated questions',()=>{
    const detail=exams.map((_,i)=>game(i).run(`EXAM.drillDoms.map(d=>{
      let outside=0;
      for(let j=0;j<100;j++){const q=genQ({dom:String(d),type:'drills'});if(q.d!==d)outside++}
      return [EXAM.code,d,outside];
    })`)).flat();
    return [detail.every(x=>!x[2]),detail];
  });
  check('06b','Drills should reach tools in games that have both tools and ports',()=>{
    const detail=[0,3].map(i=>game(i).run(`(()=>{
      let calls=0;const original=genTool;
      genTool=function(){calls++;return original()};
      for(let k=0;k<2000;k++)genDrill();
      return [EXAM.code,EXAM.tools.length,calls];
    })()`));
    return [detail.every(x=>x[2]>0),detail];
  });
  check('06c','Custom mistakes must respect the selected domains',()=>{
    const detail=game(0).run(`(()=>{
      const items=[1,2].map(d=>WRITTEN.find(q=>domOf(q.obj)===d));
      items.forEach(addMiss);
      return customQs({type:'mistakes',doms:['1'],n:5}).map(q=>q.obj);
    })()`);
    return [detail.length===1 && detail[0].startsWith('1.'),detail];
  });

  check('06d','Written-only practice should stay in the selected domain',()=>{
    const detail=exams.map((_,i)=>game(i).run(`(()=>{
      let outside=0;
      for(const dom of Object.keys(DOMS))for(let j=0;j<20;j++)if(String(genQ({dom,type:'written'}).d)!==dom)outside++;
      return [EXAM.code,outside];
    })()`));
    return [detail.every(x=>!x[1]),detail];
  });

  check('07a','Custom Game with both timers off should never force a submission',()=>{
    const detail=game(0).run(`(()=>{
      startRound('custom',{doms:['1'],type:'written',n:5,qt:0,lim:0,end:true});
      const seconds=R.deadline?(R.deadline-Date.now())/1000:null;
      advance(451000);return {seconds,autoSubmitted:!!R.graded};
    })()`);
    return [!detail.autoSubmitted,detail];
  });
  check('07b','Custom Game in immediate feedback mode must expire on time',()=>{
    const detail=game(0).run(`(()=>{
      startRound('custom',{doms:['1'],type:'written',n:5,qt:0,lim:15,end:false});
      const q=R.qs[0];advance(16*60000);
      const stillOpen=app.innerHTML.includes('onclick="answer(');
      if(stillOpen){q.cs.forEach(answer);if(q.multi)submitMulti()}
      return {stillOpen,lateCredit:!!q.ok};
    })()`);
    return [!detail.stillOpen && !detail.lateCredit,detail];
  });
  check('07c','Subnet Sprint should reject a response after the deadline before the next tick',()=>{
    const detail=game(0).run(`(()=>{
      sprintStart();document.getElementById('spin').value=SP.q.ans;
      SP.end=Date.now()-1;spCheck();sprintEnd();return {correct:SP.ok,best:S.spBest};
    })()`);
    return [!detail.correct && !detail.best,detail];
  });

  check('08a','Check answers twice on one sim should count one attempt',()=>{
    const detail=game(0).run(`(()=>{
      const s=EXAM.sims[0];startSim(s.id);
      SM.data.rows.forEach((r,j)=>document.getElementById('p'+j).value=r.a);
      submitSim();const first=S.obj[s.obj].a;
      submitSim();return {first,second:S.obj[s.obj].a,readiness:readiness().pct};
    })()`);
    return [detail.first===detail.second,detail];
  });
  check('08b','A zero score today must not satisfy a sim quest through an older best',()=>{
    const detail=game(0).run(`(()=>{
      const s=EXAM.sims[0]; S.simBest[s.id]=100;
      S.q={d:dayKey(),list:[{id:'sim',g:1,n:0,t:'Score 80%+ on a PBQ sim'}],claimed:false};
      startSim(s.id);submitSim();return {credit:S.q.list[0].n,xp:S.xp};
    })()`);
    return [!detail.credit,detail];
  });
  check('08c','A replayed hands-on lab can fulfill a new daily completion quest',()=>{
    const detail=game(1).run(`(()=>{
      const l=LABS[0];S.labs[l.id]={stars:3,t:Date.now()-86400000};
      S.q={d:dayKey(),list:[{id:'lab',g:1,n:0,t:'Finish a hands-on lab'}],claimed:false};
      startLab(l.id);l.solution.forEach(([id,v])=>labSet(id,v,true));labCheck();
      return {completed:S.labs[l.id].t===Date.now(),credit:S.q.list[0].n};
    })()`);
    return [detail.completed && !!detail.credit,detail];
  });

  check('08d','A fully answered 20-question Custom Game should satisfy its quest in delayed mode',()=>{
    const detail=game(0).run(`(()=>{
      S.q={d:dayKey(),list:[{id:'custom',g:20,n:0,t:'Answer 20 in a Custom Game'}],claimed:false};
      startRound('custom',{doms:Object.keys(DOMS),type:'written',n:20,qt:0,lim:0,end:true});
      R.qs.forEach((q,i)=>{navGo(i);q.cs.forEach(j=>navPick(j))});
      const completed=R.qs.filter(qDone).length;navReview();endRound();
      return {completed,credited:S.q.list[0].n};
    })()`);
    return [detail.completed===20 && detail.credited===20,detail];
  });

  check('09a','The picker should show saved Network+ progress',()=>{
    const g=game(0);
    g.run('record("1.1",true);addXp(400)');
    g.run(read('exams.js'));g.run(scripts('index.html'));
    const card=g.fields.exams.innerHTML.split('</a>').find(s=>s.includes('N10-009'));
    const detail=g.run('[KEY,window.EXAMS.find(x=>x.code==="N10-009").saveKey]');
    return [card.includes('400 XP'),detail];
  });
  check('09b','Each picker count should match its built question bank',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);g.run(read('exams.js'));
      return g.run(`[EXAM.code,Number(window.EXAMS.find(x=>x.code===EXAM.code).blurb.match(/(\\d+) original practice questions/)?.[1]),WRITTEN.length]`);
    });
    return [detail.every(x=>x[1]===x[2]),detail];
  });
  check('10','Each Tutor lesson should have the advertised three final questions',()=>{
    const detail=exams.map((_,i)=>game(i).run(`(()=>{
      const dist={};
      for(const [o] of OBJS){
        tutorStart(o);
        const n=TU.steps.filter(s=>s.final).length;dist[n]=(dist[n]||0)+1;
      }
      return [EXAM.code,dist];
    })()`));
    return [detail.every(x=>Object.keys(x[1]).join()==='3'),detail];
  });

  // Trigger the actual activation listener in an isolated Cache Storage test double.
  let pending;
  const handlers={},deleted=[];
  const sw=vm.createContext({
    self:{addEventListener:(k,f)=>{handlers[k]=f},clients:{claim:async()=>{}}},
    caches:{keys:async()=>['exam-forge-v0.1.0','other-study-game-v1','exam-forge-v'+JSON.parse(read('package.json')).version],delete:async k=>{deleted.push(k);return true}}
  });
  vm.runInContext(read('sw.js'),sw);
  handlers.activate({waitUntil:p=>{pending=p}});
  await pending;
  check('11','A site update should preserve other applications’ offline caches',()=>[
    deleted.length===1 && deleted[0]==='exam-forge-v0.1.0',{deleted}
  ]);

  // After an update the start page and the list of exams have to be the same version, so both come from the network first.
  const served={};
  for(const online of [true,false]){
    const put=[],old={ok:true,from:'cache'};
    Object.assign(sw,{URL,location:{origin:'https://example.org'},Response:{error:()=>({from:'error'})},fetch:async()=>{if(!online)throw Error('offline');return {ok:true,from:'network',clone(){return this}}}});
    sw.caches.open=async()=>({match:async r=>/unknown/.test(r.url||r)?undefined:old,put:async r=>{put.push(r.url)}});
    for(const [name,mode] of [['index.html','navigate'],['exams.js','no-cors'],['assets/icons/icon-192.png','no-cors'],['unknown.png','no-cors']]){
      let answer;handlers.fetch({request:{url:'https://example.org/exam-forge/'+name,method:'GET',mode},respondWith:p=>{answer=p},waitUntil(){}});
      (served[name]=served[name]||[]).push((await answer).from);
    }
  }
  check('11a','The start page and its list of exams come from the network first, everything else from the offline copy',()=>[
    JSON.stringify(served)===JSON.stringify({'index.html':['network','cache'],'exams.js':['network','cache'],'assets/icons/icon-192.png':['cache','cache'],'unknown.png':['network','error']}),served
  ]);

  check('12a','Every On Call step keeps its evidence and explains each choice on a retry',()=>{
    const detail=exams.map((_,i)=>game(i).run(`(()=>{
      let decisions=0;
      for(const c of ON_CALL){
        startCase(c.id);
        for(const [step,s] of c.steps.entries()){
          if(!s.evidence||!app.innerHTML.includes(esc(s.evidence)))throw Error(c.id+' missing initial evidence');
          for(const [k,o] of s.o.entries()){
            if(o[1])continue;
            casePick(k);
            if(CS.i!==step||!app.innerHTML.includes(esc(s.evidence))||!app.innerHTML.includes(o[2]))
              throw Error(c.id+' lost feedback or evidence');
          }
          const good=s.o.findIndex(o=>o[1]);
          casePick(good);
          if(!app.innerHTML.includes(s.o[good][2]))throw Error(c.id+' missing explanation');
          decisions++;
        }
        if(!CS.done||!app.innerHTML.includes('caseFollowUp()'))throw Error(c.id+' did not close');
      }
      return [EXAM.code,ON_CALL.length,decisions];
    })()`));
    return [detail.every(([,n,d])=>n>=6&&d>=24),detail];
  });
  check('12b','Follow-ups use distinct practice questions and preserve case stars on a miss',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);
      const count=g.run(`(()=>{
        const keys=new Set();
        caseList();
        if(!app.innerHTML.includes('On Call')||!app.innerHTML.includes(esc(ON_CALL[0].title)))throw Error('Missing On Call section');
        startCase(ON_CALL[0].id);
        for(const c of ON_CALL){
          if(CS.c!==c)throw Error('Next case order changed');
          for(const s of c.steps)casePick(s.o.findIndex(o=>o[1]));
          if(S.cases[c.id].stars!==3)throw Error(c.id+' case stars');
          caseFollowUp();
          const q=R.qs[0];
          if(R.kind!=='followUp'||q.obj!==c.obj||!q.exhibit||q.key!=='q'+c.followUp||keys.has(q.key)||
            !poolFor({obj:c.obj}).some(x=>x.key===q.key))throw Error(c.id+' invalid question link');
          keys.add(q.key);
          const correct=keys.size%2===0;
          answer(correct?q.cs[0]:q.opts.findIndex((_,j)=>!q.cs.includes(j)));
          const fb=app.innerHTML;
          if(q.ok!==correct||!fb.includes(q.ex)||!q.why.every(w=>fb.includes(w)))throw Error(c.id+' feedback');
          nextQ();
          if(!R.finished||!app.innerHTML.includes('caseNext()')||S.cases[c.id].stars!==3)throw Error(c.id+' results');
          if(!correct&&!S.miss.some(m=>m.key===q.key))throw Error(c.id+' missing review item');
          caseNext();
        }
        if(CS.c!==OTHER_CASES[0])throw Error('Existing cases disconnected');
        return keys.size;
      })()`);
      const restored=game(i,g.local);
      return restored.run('[EXAM.code,ON_CALL.length,ON_CALL.filter(c=>S.cases[c.id]?.stars===3).length,S.miss.length]').concat(count);
    });
    return [detail.every(([,n,saved,misses,questions])=>n===saved&&n===questions&&misses===Math.ceil(n/2)),detail];
  });
  check('09c','The picker has one port for each objective, lit like the panel inside the game, and takes over its look',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);
      const inside=g.run(`(()=>{
        OBJS.forEach(([o],k)=>{for(let n=0;n<10;n++)if(k%4)record(o,n<[0,9,7,3][k%4])});S.theme='ocean';S.unl.ocean=1;S.ui.fs=1.12;save();applyTheme();
        return [EXAM.code,JSON.stringify(Object.fromEntries(Object.keys(DOMS).map(d=>[d,objsOf(d).length]))),OBJS.map(([o])=>ledOf(objStat(o).p)).join()];
      })()`);
      g.run(read('exams.js'));const css={};g.ctx.document.documentElement.style.setProperty=(k,v)=>{css[k]=v};g.run(scripts('index.html'));
      const card=g.fields.exams.innerHTML.split('</a>').find(s=>s.includes(inside[0]));
      const lights=[...card.matchAll(/class="jk (\w?)"/g)].map(m=>m[1]).join();
      const ports=g.run(`JSON.stringify(window.EXAMS.find(x=>x.code===EXAM.code).ports)`);
      return [inside[0],ports===inside[1],lights===inside[2],css['--bg']==='#06121f'&&css['--fs']===1.12];
    });
    return [detail.every(x=>x.slice(1).every(Boolean)),detail];
  });
  check('09d','A picker that gets the list of an older version asks again until the ports are there',()=>{
    const g=environment(),scriptsAsked=[];
    g.ctx.navigator.serviceWorker={register:()=>new Promise(()=>{}),addEventListener(){}};g.ctx.location={protocol:'https:'};
    g.ctx.document.body.append=s=>scriptsAsked.push(s);g.ctx.setTimeout=(f,ms,...a)=>{f(...a);return 1};
    g.run(read('exams.js'));g.run('window.NEWLIST=window.EXAMS;window.EXAMS=window.EXAMS.map(x=>Object.assign({},x,{ports:undefined}))');g.run(scripts('index.html'));
    const ports=()=>(g.fields.exams.innerHTML.match(/class="jk /g)||[]).length,before=ports();
    scriptsAsked[0].onload();g.run('window.EXAMS=window.NEWLIST');scriptsAsked[1].onload();
    const all=g.run('window.EXAMS.reduce((t,x)=>t+Object.values(x.ports).reduce((a,b)=>a+b,0),0)');
    return [before===0&&ports()===all&&scriptsAsked.length===2&&scriptsAsked.every(s=>s.src==='exams.js'),{before,after:ports(),all,asked:scriptsAsked.length}];
  });
  check('12c','The picker shows the actual number of troubleshooting cases in each game',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);g.run(read('exams.js'));
      return g.run(`[EXAM.code,Number(window.EXAMS.find(x=>x.code===EXAM.code).blurb.match(/(\\d+) (?:security|troubleshooting) cases/)?.[1]),CASES.length]`);
    });
    return [detail.every(([,label,count])=>label===count),detail];
  });

  check('13a','Collector unlocks at 4 themes and Network+ unlocks Green Screen and Bench Pro via labs',()=>{
    const detail=game(0).run(`(()=>{
      S.xp=10000;S.daily.best=7;
      for(let i=0;i<5;i++)S.clab['c'+i]={stars:3,cmds:5};
      save();
      const unlocked=THEMES.filter(themeOk).length;
      return {unlocked,green:themeOk(THEMES.find(t=>t.id==='terminal')),collector:!!S.ach.collector,tech:!!S.ach.tech};
    })()`);
    return [detail.unlocked>=4 && detail.green && detail.collector && detail.tech,detail];
  });
  check('13b','A root cause can only be named once the fix is proven, and an open ticket survives a reload but not a reset',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);
      const a=g.run(`(()=>{
        nlStart(0);
        nwCause(NL.fid);
        const waits=NL.stage==='work'&&!NL.end;
        nwAuto();
        return {waits,fid:NL.fid,world:JSON.stringify(NL.W)};
      })()`);
      const again=game(i,g.local);
      again.ctx.expected=a;
      const b=again.run(`(()=>{
        labList();
        const offered=app.innerHTML.includes('nlResume()');
        nlResume();
        const kept=NL.fid===expected.fid&&JSON.stringify(NL.W)===expected.world;
        nwVerify();nwCause(NL.fid);nwCause(NL.t.pool.find(f=>f.id!==NL.fid).id);
        const closed=NL.stage==='done'&&!NL.wrong.length&&!nwOpen();
        nlStart(1);resetProgress();
        return {offered,kept,closed,reset:!nwOpen()&&!Object.keys(S.nlab).length};
      })()`);
      return {waits:a.waits,...b};
    });
    return [detail.every(d=>Object.values(d).every(Boolean)),detail];
  });
  check('13c','Config Lab preserves allowed vlan all on add and handles spanning-tree without MAC',()=>{
    const detail=game(0).run(`(()=>{
      clStart('vlan20');
      ['en','conf t','int gi0/24','switchport mode trunk','switchport trunk allowed vlan add 30'].forEach(c=>clCmd(c));
      const allowed=CL.devs[0].ifs['Gi0/24'].allowed;
      clCmd('end');
      const stp=clCmd('show spanning-tree vlan 10');
      return {allowed,stpOk:stp.includes('Root ID')&&!stp.includes('undefined')};
    })()`);
    return [detail.allowed==='all' && detail.stpOk,detail];
  });
  check('13d','Windows and Linux terminal edge cases work safely',()=>{
    const detail=game(2).run(`(()=>{
      const wt={shell:'win',cwd:'C:\\\\',user:'PC\\\\tech',host:'PC1',admin:true,dirs:['C:\\\\','C:\\\\tmp'],files:{'C:\\\\tmp\\\\a.spl':10,'C:\\\\tmp\\\\b.txt':5},net:{ip:'10.0.0.2',mask:'255.255.255.0',gw:'10.0.0.1',dns:['10.0.0.1']},env:{linkUp:true,up:[],names:{},publicNames:{}}};
      termExec(wt,'cd ..');
      const stayRoot=wt.cwd==='C:\\\\';
      const delNoDrives=termExec(wt,'net use Z: /delete');
      termExec(wt,'cd tmp');
      const asks=/Are you sure \\(Y\\/N\\)\\?/.test(termExec(wt,'del *.*'));
      termExec(wt,'n');
      const kept=Object.keys(wt.files).length===2;
      termExec(wt,'del *.*');termExec(wt,'y');
      const emptied=Object.keys(wt.files).length===0;
      const lt={shell:'linux',cwd:'/home/tech',user:'tech',host:'host',groups:[],sudoer:true,net:{ip:'10.0.0.2',dns:[]},env:{names:{},up:[]},files:{'/':{t:'d',owner:'root',group:'root',mode:'755'},'/home':{t:'d',owner:'root',group:'root',mode:'755'},'/home/tech':{t:'d',owner:'tech',group:'tech',mode:'755'},'/var':{t:'d',owner:'root',group:'root',mode:'755'},'/var/a.log':{t:'f',owner:'tech',group:'tech',mode:'644',size:2048,content:'err one\\nok two\\nerr three'}}};
      const found=termExec(lt,'find / -name a.log 2>/dev/null');
      const duFile=termExec(lt,'du -sh /var/a.log'),duRoot=termExec(lt,'sudo du -sh /');
      const gc=termExec(lt,'grep -c err /var/a.log');
      const gv=termExec(lt,'grep -v err /var/a.log');
      const gm=termExec(lt,'grep onlyone');
      const gd=termExec(lt,'grep err /var');
      const cm=termExec(lt,'chmod 755');
      const co=termExec(lt,'chown root');
      return {stayRoot,delNoDrives:delNoDrives.includes('could not be found'),asks,kept,emptied,found:found==='/var/a.log',duFile:/^4\\.0K\\s+\\/var\\/a\\.log$/.test(duFile),duRoot:/^\\d+G\\s+\\/$/.test(duRoot),gc:gc==='2',gv:gv==='ok two',gm:gm.startsWith('Usage:'),gd:gd.includes('Is a directory'),cm:cm.includes('missing operand'),co:co.includes('missing operand')};
    })()`);
    return [Object.values(detail).every(Boolean),detail];
  });
  check('13e','Tutor multi-select deselects cleanly and streak freeze milestone resets after break',()=>{
    const detail=game(0).run(`(()=>{
      const q=WRITTEN.find(x=>Array.isArray(x.c)&&x.c.length===2);
      TU={o:q.obj,steps:[{t:'q',q:mk(q)}],i:0,ok:0,n:0};
      const wrong=TU.steps[0].q.opts.findIndex((_,i)=>!TU.steps[0].q.cs.includes(i));
      const [c0,c1]=TU.steps[0].q.cs;
      tutorPick(wrong);tutorPick(wrong);
      const deselected=TU.steps[0].q.sel.length===0 && !TU.steps[0].q.answered;
      tutorPick(c1);tutorPick(c0);
      const gradedOk=TU.steps[0].q.answered && TU.steps[0].q.ok;
      S.daily={last:dayKey(Date.now()-3*DAY),streak:7,best:7};S.freezes=0;S.fzAt=7;
      markActive();
      const resetFz=S.daily.streak===1 && S.fzAt===0;
      S.daily={last:dayKey(Date.now()-DAY),streak:6,best:7};
      markActive();
      return {deselected,gradedOk,resetFz,earnedAgain:S.freezes===1&&S.fzAt===7};
    })()`);
    return [Object.values(detail).every(Boolean),detail];
  });
  check('13f','resetProgress() recovers an unreadable save and nextStep() skips empty review quest',()=>{
    const detail=game(0,[['netplus-n10-009-v2','{bad json']]).run(`(()=>{
      const blocked=save()===false;
      resetProgress();
      const recovered=save()===true && JSON.parse(localStorage.getItem(KEY)).xp===0;
      S.miss=[];
      S.q={d:dayKey(),list:[{id:'review',g:5,n:0,t:'Clear 5 questions from Review'}],claimed:false};
      const nx=nextStep();
      return {blocked,recovered,skippedReview:nx.a!=="startRound('review')"};
    })()`);
    return [detail.blocked && detail.recovered && detail.skippedReview,detail];
  });
  check('13g','Subnet Sprint keeps spBest default across fresh() and stopTimer() stops its interval',()=>{
    const detail=game(0).run(`(()=>{
      S=fresh();
      const hasDefault=S.spBest===0;
      sprintStart();
      const running=spId!=null;
      stopTimer();
      const stopped=spId===null;
      sprintStart();sprintEnd();
      return {hasDefault,running,stopped,noUndefined:!app.innerHTML.includes('Best undefined')};
    })()`);
    return [Object.values(detail).every(Boolean),detail];
  });
  check('13h','muNext() advances track mode without popping open the music modal',()=>{
    const detail=game(0).run(`(()=>{
      document.getElementById('modal').innerHTML='';
      S.audio.on=false;S.audio.mode='track';S.audio.track=TRACKS[0].id;
      const keep=muPlay;muPlay=()=>{};
      try{muNext()}finally{muPlay=keep}
      return {track:S.audio.track,expected:TRACKS[1].id,modalClosed:document.getElementById('modal').innerHTML===''};
    })()`);
    return [detail.track===detail.expected && detail.modalClosed,detail];
  });
  check('13i','Untouched Sim PBQ in a mock exam records no phantom misses in S.obj or S.dom',()=>{
    const detail=game(0).run(`(()=>{
      startRound('mock');
      const sim=R.qs.find(q=>q.pbq&&!q.lab);
      R.qs=[sim];R.i=0;R.graded=false;
      navGradeAll();
      return {credit:sim.credit,answered:sim.answered,obj:S.obj[sim.obj]||null,dom:S.dom[domOf(sim.obj)]||null};
    })()`);
    return [detail.credit===0 && !detail.answered && !detail.obj && !detail.dom,detail];
  });

  check('14a','Seen tracking, Unseen/Saved filters, and saved questions persist and validate cleanly',()=>{
    const g=game(1);
    const out=g.run(`(()=>{
      startRound('obj',OBJS[0][0]);
      const q=R.qs[0];
      answer(q.cs[0]);if(q.multi)submitMulti();
      const seenOk=!!S.seen[q.key] && seenCount()===1;
      toggleBookmark(q.key,'bmbtn');
      const bmOk=isBm(q.key) && bmCount()===1;
      const unseenHasQ=poolFor({type:'unseen'}).some(x=>x.key===q.key);
      const bmPool=poolFor({type:'bookmarked'});
      const customBm=customQs({doms:Object.keys(DOMS),type:'bookmarked',n:10});
      const customUn=customQs({doms:Object.keys(DOMS),type:'unseen',n:10});
      practiceSetup();
      const uiHasFilters=app.innerHTML.includes('Unseen only') && app.innerHTML.includes('Saved (1)') && app.innerHTML.includes('Bank coverage');
      let badRejected=false;
      try{checkedProgress({...S,bm:{q0:-5}})}catch{badRejected=true}
      let badSeenRejected=false;
      try{checkedProgress({...S,seen:{q0:'yes'}})}catch{badSeenRejected=true}
      return {key:q.key,seenOk,bmOk,unseenHasQ,bmPoolLen:bmPool.length,customBmLen:customBm.length,customUnHasQ:customUn.some(x=>x.key===q.key),uiHasFilters,badRejected,badSeenRejected};
    })()`);
    const reloaded=game(1,g.local).run(`[seenCount(),bmCount(),isBm('${out.key}')]`);
    return [out.seenOk && out.bmOk && !out.unseenHasQ && out.bmPoolLen===1 && out.customBmLen===1 && !out.customUnHasQ && out.uiHasFilters && out.badRejected && out.badSeenRejected && reloaded[0]===1 && reloaded[1]===1 && reloaded[2]===true,{out,reloaded}];
  });

  check('14b','Mock exam auto-saves, resumes all PBQ types with notes/flags/strikes, and clears on submit/discard',()=>{
    const detail=exams.map((_,i)=>{
      const g=game(i);
      const saved=g.run(`(()=>{
        startRound('mock');
        const wi=R.qs.findIndex(q=>!q.pbq&&!q.gen);
        const si=R.qs.findIndex(q=>q.pbq&&!q.lab);
        const li=R.qs.findIndex(q=>q.pbq&&q.lab&&!q.tk);
        const ti=R.qs.findIndex(q=>q.tk);
        navGo(wi);navPick(R.qs[wi].cs[0]);navFlag();toggleStrike((R.qs[wi].cs[0]+1)%R.qs[wi].opts.length);
        setScratchpad('check subnet /26');
        navGo(si);pbqSet(0,R.qs[si].data.rows[0].a);
        if(li>=0){navGo(li);if(R.qs[li].cl){mockClRun('en')}else if(R.qs[li].L.term){termRun('help')}else{const f=R.qs[li].L.solution[0];labSet(f[0],f[1])}}
        navGo(ti);nwAsk('see');nwMockRc(R.qs[ti].co[1]);
        navGo(wi);
        const expectedRem=Math.max(0,R.deadline-Date.now());
        quitRound();
        home();
        return {wi,si,li,ti,expectedKey:R?null:JSON.parse(localStorage.getItem(MOCK_SAVE)).qs[wi].key,hasResume:app.innerHTML.includes('resumeMock()'),expectedRem};
      })()`);
      const g2=game(i,g.local);
      const res=g2.run(`(()=>{
        const sum=savedMockSummary();
        resumeMock();
        const wq=R.qs[${saved.wi}];
        const sq=R.qs[${saved.si}];
        const lq=${saved.li}>=0?R.qs[${saved.li}]:null;
        const tq=R.qs[${saved.ti}];
        const okResume=tq.tk && tq.touched && tq.rc===tq.co[1] && !!tq.nl.chat.see && R.i===${saved.wi} && wq.key==='${saved.expectedKey}' && wq.flag && wq.sel.includes(wq.cs[0]) && wq.strike.length===1 && R.notes==='check subnet /26' && sq.ans[0]===sq.data.rows[0].a && (!lq || lq.touched);
        endRound();
        const clearedAfterEnd=!hasSavedMock();
        startRound('mock');const during=hasSavedMock();discardMock();
        return {sumOk:sum&&sum.total===EXAM.questions,okResume,clearedAfterEnd,during,clearedAfterDiscard:!hasSavedMock()};
      })()`);
      return {exam:i,hasResume:saved.hasResume,...res};
    });
    return [detail.every(d=>d.hasResume&&d.sumOk&&d.okResume&&d.clearedAfterEnd&&d.during&&d.clearedAfterDiscard),detail];
  });

  check('14c','Option strikethrough un-strikes on selection and scratchpad pauses shortcuts',()=>{
    const g=game(0);
    let captured;
    g.ctx.document.addEventListener=(ev,fn)=>{if(ev==='keydown')captured=fn};
    const detail=g.run(`(()=>{
      startRound('quick');
      const q=R.qs[0];
      const pickIdx=q.cs[0];
      toggleStrike(pickIdx);
      const struck=q.strike.includes(pickIdx);
      toggleScratchpad();
      const padOpen=R.padOpen;
      setScratchpad('note 1');
      if(keyHandler)keyHandler({key:'1',target:{tagName:'TEXTAREA'}});
      const paused=!q.answered;
      clearScratchpad();
      const cleared=R.notes==='';
      answer(pickIdx);
      const unstruck=!q.strike.includes(pickIdx);
      return {struck,padOpen,paused,cleared,unstruck};
    })()`);
    return [Object.values(detail).every(Boolean),detail];
  });

  check('14d','Exam picker shows readiness/streak/countdown/mock and all-in-one backup validates, restores, rolls back, and undoes',()=>{
    const g=game(0);
    const wMatch=exams.map((_,i)=>{
      const gx=game(i);gx.run(read('exams.js'));
      return gx.run(`(()=>{const ex=window.EXAMS.find(x=>x.saveKey===KEY);const d=Object.fromEntries(Object.entries(DOMS).map(([k,v])=>[k,v[1]]));return ex && JSON.stringify(ex.weights)===JSON.stringify(d)})()`);
    });
    g.run(`record('1.1',true);for(let k=0;k<10;k++)record('1.1',k<8);S.daily={last:dayKey(),streak:5,best:5};S.examDate=dayKey(Date.now()+12*DAY);addXp(450);startRound('mock');quitRound()`);
    const g1=game(1);g1.run('record("1.1",true);addXp(220)');
    const c1Backup=g1.run('JSON.stringify(backupFile())');
    g1.local.forEach((v,k)=>g.local.set(k,v));
    g.ctx.c1Backup=c1Backup;
    g.run(read('exams.js'));g.run(scripts('index.html'));
    const card=g.fields.exams.innerHTML.split('</a>').find(s=>s.includes('N10-009'));
    const cardOk=['450 XP','82% ready','5-day streak','Exam in 12 days','Mock exam paused','>Continue<'].every(x=>card.includes(x));
    const ops=g.run(`(()=>{
      const all=window._efPicker.buildAllBackup();
      const parsedAll=window._efPicker.parseAllBackup(JSON.stringify(all));
      const parsedC1=window._efPicker.parseAllBackup(c1Backup);
      const one=JSON.stringify({format:'exam-forge',version:1,examId:'network-plus-n10-009',progress:{...all.exams['network-plus-n10-009'],xp:999}});
      const parsedOne=window._efPicker.parseAllBackup(one);
      let badOk=false;
      try{window._efPicker.parseAllBackup(JSON.stringify({format:'exam-forge-all',version:1,exams:{'unknown-exam':{v:1}}}))}catch{badOk=true}
      let badDomOk=false;
      try{window._efPicker.parseAllBackup(JSON.stringify({format:'exam-forge-all',version:1,exams:{'network-plus-n10-009':{...all.exams['network-plus-n10-009'],dom:{1:{c:9,a:2}}}}}))}catch{badDomOk=true}
      // test rollback on storage write error
      window._efPicker.openRestoreModal(parsedOne);
      const put=localStorage.setItem;
      localStorage.setItem=(k,v)=>{if(k==='netplus-n10-009-v2')throw new Error('quota');put(k,v)};
      const rolled=!window._efPicker.confirmAllRestore();
      localStorage.setItem=put;
      const still450=JSON.parse(localStorage.getItem('netplus-n10-009-v2')).xp===450;
      // real restore + undo
      window._efPicker.openRestoreModal(parsedOne);
      const restored=window._efPicker.confirmAllRestore();
      const xp999=JSON.parse(localStorage.getItem('netplus-n10-009-v2')).xp===999;
      const undone=window._efPicker.undoAllRestore()===1;
      const back450=JSON.parse(localStorage.getItem('netplus-n10-009-v2')).xp===450;
      return {nExams:Object.keys(parsedAll).length,c1Ok:!!parsedC1['a-plus-core1-220-1201'],oneOk:parsedOne['network-plus-n10-009'].xp===999,badOk,badDomOk,rolled,still450,restored,xp999,undone,back450};
    })()`);
    return [wMatch.every(Boolean) && cardOk && ops.nExams===2 && ops.c1Ok && ops.oneOk && ops.badOk && ops.badDomOk && ops.rolled && ops.still450 && ops.restored && ops.xp999 && ops.undone && ops.back450,{wMatch,card,ops}];
  });

  check('14e','Personalized Pre-Exam Cram Sheet renders weak objectives, missed items, and saved questions',()=>{
    const detail=exams.map((_,i)=>game(i).run(`(()=>{
      addMiss(WRITTEN[0]);toggleBookmark(WRITTEN[1].key);
      cramSheet();
      const h=app.innerHTML;
      return [EXAM.code,h.includes('Pre-Exam Cram Sheet'),h.includes('Priority objectives'),h.includes('Tricky missed questions (1)'),h.includes('Saved questions (1)'),h.includes('window.print')];
    })()`));
    return [detail.every(x=>x.slice(1).every(Boolean)),detail];
  });

  check('14f','All 9 Terminal Break/Fix tickets (33 faults) diagnose, explain, verify, and reject shotgun fixes',()=>{
    const detail=[1,2,3].map(i=>game(i).run(`(()=>{
      if(TBF_LABS.length!==3)throw Error(EXAM.code+' expected 3 TBF tickets');
      let faults=0;
      for(const B of TBF_LABS){
        if(B.faults.length<3)throw Error(B.id+' expected at least 3 faults');
        const baseOk=labChecks(B,B.base()).every(r=>r[1]);
        if(!baseOk)throw Error(B.id+' base fails tasks: '+labChecks(B,B.base()).filter(r=>!r[1]).map(r=>r[0]).join('; '));
        for(let f=0;f<B.faults.length;f++){
          faults++;
          const fl=B.faults[f];
          B.force=f;tbfStart(B.id);
          if(labChecks(B,TBF.st).every(r=>r[1]))throw Error(B.id+' fault '+f+' starts solved');
          for(const cmd of fl.fix){
            if(cmd==='@elevate'){if(!TBF.st.admin)tbfElevate();continue}
            const out=tbfExec(cmd);
            if(/(not recognized|command not found|Usage:|missing operand|syntax of the command is incorrect|Permission denied|Access is denied)/i.test(out))
              throw Error(B.id+' fault '+f+' cmd error on '+cmd+': '+out);
          }
          if(!labChecks(B,TBF.st).every(r=>r[1]))throw Error(B.id+' fault '+f+' fix failed: '+labChecks(B,TBF.st).filter(r=>!r[1]).map(r=>r[0]).join('; '));
          const model=fl.t+'. '+fl.cause+'. '+fl.note.replace(/<[^>]+>/g,'')+' Found with '+fl.proof[0]+'.';
          const sc=whyScore(model,fl);
          if(sc.hit!==sc.tot)throw Error(B.id+' fault '+f+' model misses rubric: '+sc.res.filter(x=>!x[1]).map(x=>x[0]).join(' | '));
          B.faults.forEach((g,j)=>{if(j!==f){const o=whyScore(g.t+'. '+g.cause+'.',fl);if(o.res.slice(0,-1).every(x=>x[1]))throw Error(B.id+' fault '+j+' overlaps fault '+f)}});
          if(whyScore('it was broken so i fixed it',fl).hit!==0)throw Error(B.id+' fault '+f+' vague text scored >0');
          if(tbfVerify()!=='why')throw Error(B.id+' fault '+f+' did not prompt why');
          document.getElementById('tbfwhy').value=model;
          if(tbfWhySubmit()!=='rc')throw Error(B.id+' fault '+f+' did not advance to rc');
          if(tbfRcPick(TBF.rcAns)!==true)throw Error(B.id+' fault '+f+' rc failed');
          if(!TBF.done||!S.tbfReal[B.id]||!document.getElementById('tbfdone').innerHTML.includes('You looked before you touched'))
            throw Error(B.id+' fault '+f+' not clean close: '+JSON.stringify(tbfLooked()));
          delete B.force;
        }
      }
      // shotgun fix check on first ticket fault 0
      const T0=TBF_LABS[0];delete S.tbfReal[T0.id];T0.force=0;tbfStart(T0.id);
      for(const cmd of T0.faults[0].fix.filter(c=>!/^(ipconfig\\s+\\/all|sudo\\s+ss|netstat|tasklist)/i.test(c))){if(cmd==='@elevate'){if(!TBF.st.admin)tbfElevate()}else tbfExec(cmd)}
      if(labChecks(T0,TBF.st).every(r=>r[1])){
        tbfVerify();tbfWhySubmit(true);tbfRcPick(TBF.rcAns);
      }
      const shotgunBlocked=!S.tbfReal[T0.id];
      delete T0.force;
      return {code:EXAM.code,faults,breakfix:!!S.ach.breakfix,explainer:!!S.ach.explainer,shotgunBlocked};
    })()`));
    return [detail.every((x,i)=>x.faults===[12,11,10][i] && x.breakfix && x.explainer && x.shotgunBlocked),detail];
  });

  check('14g','Global Escape closes modals and Cases/Tutor support full keyboard navigation',()=>{
    const g2=environment();
    let globalKey=null;
    g2.ctx.document.addEventListener=(ev,fn)=>{if(ev==='keydown'){globalKey=fn;g2.ctx.globalKey=fn;}};
    g2.run(scripts('exams/'+exams[0]+'/index.html'));
    g2.run(`pendingRestore={state:S};document.getElementById('modal').innerHTML='<div class="modal">x</div>'`);
    globalKey({key:'Escape',target:{tagName:'BODY'}});
    const escClosed=g2.run(`document.getElementById('modal').innerHTML==='' && pendingRestore===null`);
    // Cases keyboard nav
    const caseRes=g2.run(`(()=>{
      startCase(CASES[0].id);
      const st=CS.c.steps[0];
      const goodPos=CS.order[0].findIndex(k=>st.o[k][1]);
      globalKey({key:String(goodPos+1),target:{tagName:'BODY'}});
      const moved=CS.i===1;
      for(let s=1;s<CS.c.steps.length;s++){const gp=CS.order[s].findIndex(k=>CS.c.steps[s].o[k][1]);globalKey({key:String(gp+1),target:{tagName:'BODY'}})}
      const done=CS.done;const prevId=CS.c.id;
      globalKey({key:'Enter',target:{tagName:'BODY'}});
      const enterAdvanced=(R&&R.kind==='followUp')||(CS.c.id!==prevId);
      return {moved,done,enterAdvanced};
    })()`);
    // Tutor keyboard nav
    const tutRes=g2.run(`(()=>{
      tutorStart(OBJS[0][0]);
      const cardStep=TU.steps[0].t==='card';
      globalKey({key:'Enter',target:{tagName:'BODY'}});
      const cardAdv=TU.i===1;
      const qi=TU.steps.findIndex(s=>s.t==='q'&&!s.q.multi);
      TU.i=qi;tutorShow();
      const q=TU.steps[qi].q;
      globalKey({key:String(q.cs[0]+1),target:{tagName:'BODY'}});
      const qPicked=q.answered && q.ok;
      globalKey({key:'Enter',target:{tagName:'BODY'}});
      const qAdv=TU.i===qi+1;
      return {cardStep,cardAdv,qPicked,qAdv};
    })()`);
    return [escClosed && caseRes.moved && caseRes.done && caseRes.enterAdvanced && tutRes.cardStep && tutRes.cardAdv && tutRes.qPicked && tutRes.qAdv,{escClosed,caseRes,tutRes}];
  });
  check('15a','Text areas use theme colors on every exam page',()=>{
    const out=exams.map(e=>{
      const page=read('exams/'+e+'/index.html'),rule=(page.match(/textarea\.ans\{[^}]*\}/)||[''])[0];
      const areas=page.match(/<textarea[^>]*>/g)||[];
      return {e,themed:/background:var\(--panel2\)/.test(rule)&&/color:var\(--text\)/.test(rule),areas:areas.length,allClassed:areas.every(a=>/class="ans"/.test(a))};
    });
    return [out.every(x=>x.themed&&x.areas>=4&&x.allClassed),out];
  });
  check('15b','Daylight defines the full palette and keeps terminals dark on every exam page',()=>{
    const vars=['bg','panel','panel2','line','text','muted','accent','accent2','amber','red','green'];
    const lum=h=>{const f=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};
    const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
    const out=exams.map(e=>{
      const page=read('exams/'+e+'/index.html'),rule=(page.match(/html\.light\{[^}]*\}/)||[''])[0],v={};
      vars.forEach(k=>{const m=rule.match(new RegExp('--'+k+':(#[0-9a-f]{6})'));if(m)v[k]=m[1]});
      const complete=vars.every(k=>v[k]);
      const readable=complete&&['text','muted','accent','accent2','amber','red','green'].every(k=>['bg','panel','panel2'].every(b=>ratio(v[k],v[b])>=4.5));
      return {e,complete,light:complete&&lum(v.bg)>.8,readable,terminalsDark:/html\.light :is\(\.log,\.fwacl,\.nlterm\)\{[^}]*--text:#e7ecf5/.test(page)};
    });
    return [out.every(x=>x.complete&&x.light&&x.readable&&x.terminalsDark),out];
  });

  check('15c','Study Guide previews contain no escaped HTML tags',()=>{
    const out=exams.map((e,i)=>{const g=game(i);g.run('studyHome()');return !/&lt;\/?[a-z]+&gt;/i.test(g.run("app.innerHTML"))});
    return [out.every(Boolean),out];
  });

  check('16a','Standard calculator parser, calcPress flow, history, HEX/BIN readout, and scratchpad export',()=>{
    const g2=environment();
    g2.run(scripts('exams/'+exams[0]+'/index.html'));
    const r=g2.run(`(()=>{
      const prec=calcEval('2+3*4').value===14;
      const paren=calcEval('(2+3)*4').value===20;
      const impl=calcEval('2(3+4)').value===14;
      const pow1=calcEval('2^8-2').value===254;
      const pow2=calcEval('2^3^2').value===512;
      const unary=calcEval('-5+3').value===-2;
      const sq=calcEval('sqrt(144)').value===12;
      const pct=calcEval('200*15%').value===30;
      const fp=calcEval('0.1+0.2').value===0.3;
      const div0=!calcEval('5/0').ok;
      const bad=!calcEval('2+*3').ok;
      calcPress('C');calcPress('2');calcPress('5');calcPress('5');
      const meta=calcNumMeta(255);
      calcPress('+');calcPress('1');calcPress('=');
      const dispOk=CALC.disp==='256' && CALC.hist.length===1 && CALC.hist[0].r==='256';
      startRound('quick');
      calcToNotes('255+1 = 256');
      const padOk=R.notes.includes('255+1 = 256');
      return {prec,paren,impl,pow1,pow2,unary,sq,pct,fp,div0,bad,meta,dispOk,padOk};
    })()`);
    const ok=r.prec && r.paren && r.impl && r.pow1 && r.pow2 && r.unary && r.sq && r.pct && r.fp && r.div0 && r.bad && r.meta==='HEX 0xFF · BIN 11111111' && r.dispOk && r.padOk;
    return [ok,r];
  });

  check('16b','Subnetting calculator handles CIDR, dotted masks, edge prefixes, invalid inputs, VLSM host sizing, and same-subnet check',()=>{
    const g2=environment();
    g2.run(scripts('exams/'+exams[0]+'/index.html'));
    const r=g2.run(`(()=>{
      const c26=subnetCalcInfo('192.168.10.45/26');
      const c26Ok=c26.ok && c26.net==='192.168.10.0' && c26.bc==='192.168.10.63' && c26.first==='192.168.10.1' && c26.last==='192.168.10.62' && c26.usable===62 && c26.wildcard==='0.0.0.63' && c26.nextNet==='192.168.10.64' && c26.cls==='Class C' && /Private/i.test(c26.scope);
      const mp=maskToPrefix('255.255.252.0');
      const p30=subnetCalcInfo('10.0.0.5/30');
      const p31=subnetCalcInfo('10.0.0.5/31');
      const p32=subnetCalcInfo('10.0.0.5/32');
      const p0=subnetCalcInfo('10.0.0.5/0');
      const badIp=!subnetCalcInfo('999.1.1.1/24').ok;
      const badMask=maskToPrefix('255.0.255.0')===null;
      const h50=hostsToSubnet(50);
      const h1000=hostsToSubnet(1000);
      const sameT=sameSubnetCheck('192.168.10.45','192.168.10.60',26);
      const sameF=sameSubnetCheck('192.168.10.45','192.168.10.70',26);
      return {c26Ok,mp,u30:p30.usable,u31:p31.usable,u32:p32.usable,p0Ok:p0.ok&&p0.net==='0.0.0.0'&&p0.bc==='255.255.255.255',badIp,badMask,h50:h50.ok&&h50.p===26&&h50.usable===62,h1000:h1000.ok&&h1000.p===22&&h1000.usable===1022,sameT:sameT.ok&&sameT.same===true,sameF:sameF.ok&&sameF.same===false};
    })()`);
    const ok=r.c26Ok && r.mp===22 && r.u30===2 && r.u31===2 && r.u32===1 && r.p0Ok && r.badIp && r.badMask && r.h50 && r.h1000 && r.sameT && r.sameF;
    return [ok,r];
  });

  check('16c','Calculator modal opens on all 4 exams, switches tabs, isolates keyboard from active round, and closes on Escape',()=>{
    const detail=exams.map(dir=>{
      const g2=environment();
      let globalKey=null;
      g2.ctx.document.addEventListener=(ev,fn)=>{if(ev==='keydown'){globalKey=fn;g2.ctx.globalKey=fn;}};
      g2.run(scripts('exams/'+dir+'/index.html'));
      g2.run(`startRound('quick');openCalc();`);
      const opened=g2.run(`CALC.open===true && document.getElementById('modal').innerHTML.includes('calcbox')`);
      g2.run(`calcPress('C')`);
      globalKey({key:'1',target:{tagName:'BODY'}});
      const isolated=g2.run(`!R.qs[R.i].answered && CALC.expr==='1' && CALC.disp==='1'`);
      g2.run(`calcSetTab('subnet')`);
      const subnetTab=g2.run(`CALC.tab==='subnet' && document.getElementById('modal').innerHTML.includes('sc_ip')`);
      globalKey({key:'Escape',target:{tagName:'BODY'}});
      const closed=g2.run(`CALC.open===false && document.getElementById('modal').innerHTML===''`);
      return {code:g2.run('EXAM.code'),opened,isolated,subnetTab,closed};
    });
    return [detail.every(x=>x.opened && x.isolated && x.subnetTab && x.closed),detail];
  });

  check('17a','Confidence tags can be changed after answering (click or S/U/G) and cleanly reconcile calibration, luck, and Review pile',()=>{
    const g2=environment();
    let globalKey=null;
    g2.ctx.document.addEventListener=(ev,fn)=>{if(ev==='keydown'){globalKey=fn;g2.ctx.globalKey=fn;}};
    g2.run(scripts('exams/'+exams[0]+'/index.html'));
    const r=g2.run(`(()=>{
      const pickRight=q=>{if(q.multi){q.cs.forEach(i=>answer(i));submitMulti()}else answer(q.cs[0])};
      const pickWrong=q=>{const ws=q.opts.map((_,i)=>i).filter(i=>!q.cs.includes(i));if(q.multi){ws.slice(0,q.cs.length).forEach(i=>answer(i));submitMulti()}else answer(ws[0])};
      startRound('quick',{dom:'all',obj:'',drills:false,type:'written'});
      const q=R.qs[0];
      pickRight(q);
      const afterDefault=S.cf.sure.n===1 && S.cf.sure.ok===1 && S.cf.guess.n===0 && S.luck===0 && !S.miss.some(m=>m.key===q.key);
      globalKey({key:'g',target:{tagName:'BODY'}});
      const afterGuess=q.conf==='guess' && S.cf.sure.n===0 && S.cf.sure.ok===0 && S.cf.guess.n===1 && S.cf.guess.ok===1 && S.luck===1 && S.miss.some(m=>m.key===q.key);
      setConf('guess');
      const idem=S.cf.guess.n===1 && S.cf.guess.ok===1 && S.luck===1;
      setConf('unsure');
      const afterUnsure=q.conf==='unsure' && S.cf.guess.n===0 && S.cf.unsure.n===1 && S.cf.unsure.ok===1 && S.luck===0 && S.miss.some(m=>m.key===q.key);
      setConf('sure');
      const backSure=q.conf==='sure' && S.cf.unsure.n===0 && S.cf.sure.n===1 && S.cf.sure.ok===1 && S.luck===0 && !S.miss.some(m=>m.key===q.key);
      // Pre-seeded review question should restore stepped box/due on switch back to sure
      nextQ();
      const q2=R.qs[R.i];
      S.miss.push({key:q2.key,box:0,due:0});
      pickRight(q2);
      const mStepped=S.miss.find(m=>m.key===q2.key);
      const steppedOk=!!mStepped && mStepped.box===1 && mStepped.due>0;
      setConf('guess');
      const mGuess=S.miss.find(m=>m.key===q2.key);
      const guessReset=!!mGuess && mGuess.box===0 && mGuess.due===0 && S.luck===1;
      setConf('sure');
      const mRestored=S.miss.find(m=>m.key===q2.key);
      const restoredOk=!!mRestored && mRestored.box===1 && mRestored.due>0 && S.luck===0;
      // Wrong answer changed from sure to guess must not add luck
      nextQ();
      const q3=R.qs[R.i];
      const sureBefore=S.cf.sure.n;
      const guessBefore=S.cf.guess.n;
      const guessOkBefore=S.cf.guess.ok;
      pickWrong(q3);
      setConf('guess');
      const wrongOk=S.cf.sure.n===sureBefore && S.cf.guess.n===guessBefore+1 && S.cf.guess.ok===guessOkBefore && S.luck===0 && S.miss.some(m=>m.key===q3.key);
      return {afterDefault,afterGuess,idem,afterUnsure,backSure,steppedOk,guessReset,restoredOk,wrongOk};
    })()`);
    const ok=Object.values(r).every(Boolean);
    return [ok,r];
  });

  // 2.0.0: a chosen device in a diagram got the class "set", which also was the class of a settings row, so on a wide screen its name stood beside its box
  check('18a','A state such as .slot.set never shares its name with a part that has a style of its own',()=>{
    // bad, good: only a color. big: only a size. hurt: only a short flash. card, nlterm: one element that is both on purpose
    const onPurpose=['bad','good','big','hurt','card','nlterm'],css=['forge','ticketlab','claude'].map(f=>read('engine/'+f+'.css')).join('\n').replace(/\/\*[^]*?\*\//g,'');
    const alone=new Set(),state={};
    for(const [,head] of css.matchAll(/([^{}]+)\{/g))for(const s of head.split(',').map(x=>x.trim())){if(s[0]==='@')continue;
      const m=/^\.([\w-]+)$/.exec(s);if(m)alone.add(m[1]);
      for(const c of s.matchAll(/\.([\w-]+)((?:\.[\w-]+)+)/g))c[2].split('.').slice(1).forEach(w=>(state[w]=state[w]||new Set()).add(c[1]))}
    const both=Object.keys(state).filter(w=>alone.has(w)&&!onPurpose.includes(w)).map(w=>[...state[w]].map(a=>'.'+a+'.'+w).join(' '));
    return [Object.keys(state).length>60&&alone.size>200&&!both.length,{states:Object.keys(state).length,parts:alone.size,both}];
  });

  for(const q of results)console.log(q.status.padEnd(5),q.id.padEnd(3),q.description,'\n         '+JSON.stringify(q.detail));
  const fail=results.filter(x=>x.status==='FAIL').length,errors=results.filter(x=>x.status==='ERROR').length;
  console.log(`\n${results.length} checks, ${results.length-fail-errors} passed, ${fail} failed, ${errors} harness errors`);
  process.exitCode=errors?2:fail?1:0;
}
main().catch(e=>{console.error(e);process.exitCode=2});
