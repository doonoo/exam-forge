/* =====================================================================
   OLD SAVES — the first Network+ game (the Claude version up to 42) keeps
   its progress in its own shape: questions are cq0.. and hq0.., days have no
   leading zeros, a mistake holds the whole question.
   OLD.read() turns such a save into one of this engine's. OLD.write() keeps
   the old fields filled and puts this engine's save beside them in one new
   field, `forge`. So a page that still runs the old game can go on with what
   you did here, and what it adds is read back: when both parts carry the same
   time stamp `forge` is complete, otherwise the old game wrote last and its
   numbers win.
   ===================================================================== */
const OLD=(()=>{
  const SPLIT=181,KNOWN=654;   /* cq0-cq180 were the first list, hq0-hq472 the second */
  const keyIn=k=>{const m=/^([ch])q(\d+)$/.exec(k||"");if(!m||(m[1]==="c"&&+m[2]>=SPLIT))return null;const q="q"+(m[1]==="c"?+m[2]:SPLIT+ +m[2]);return QBY[q]?q:null};
  const keyOut=k=>{const i=+k.slice(1);return i<SPLIT?"cq"+i:"hq"+(i-SPLIT)};
  const dayIn=s=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s||"");return m?`${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`:""};
  const dayOut=s=>String(s||"").replace(/-0/g,"-");
  /* a whole number from 0 to max, whatever was stored */
  const whole=(x,max)=>{const n=Math.round(+x);return Number.isFinite(n)&&n>0?Math.min(n,max==null?Number.MAX_SAFE_INTEGER:max):0};
  const tally=x=>{const a=whole(x&&x.a);return {c:Math.min(whole(x&&x.c),a),a}};
  /* rebuild an object: f(key, value) gives [new key, new value], or nothing to leave it out */
  const remap=(o,f)=>{const out={};for(const k of Object.keys(o||{})){const e=f(k,o[k]);if(e)out[e[0]]=e[1]}return out};
  const sum=o=>Object.values(o||{}).reduce((t,x)=>t+whole(x),0);
  const flipped=o=>Object.fromEntries(Object.entries(o).map(([a,b])=>[b,a]));

  /* trophies and themes that had another id. Anything not listed kept its id */
  const TROPHY={quests:"quest",treasure:"chest",week:"weekly",tutor:"scholar",scholar:"study",flawless:"perfect",cleanup:"review",coach:"coached",calibrated:"calib"},TROPHY_OUT=flipped(TROPHY);
  const THEME={default:"dark",light:"light",fiber:"neon",synth:"neon",amber:"sunset",redteam:"sunset",matrix:"terminal",ice:"ocean",gold:"royal"};
  const THEME_OUT={dark:"default",light:"light",forest:"default",ocean:"ice",sunset:"amber",terminal:"matrix",royal:"gold",neon:"fiber"};
  /* what to play: the old game had one list for modes and tracks */
  const TUNES={automix:"mix",autohype:"auto",auto:"auto",shufall:"all",shufhype:"hype",shufchill:"chill",shufrock:"rock",shufhiphop:"hiphop",shuffav:"fav"};
  const TUNES_OUT={mix:"automix",auto:"autohype",all:"shufall",hype:"shufhype",chill:"shufchill",rock:"shufrock",hiphop:"shufhiphop",fav:"shuffav"};
  const near=(x,list)=>list.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
  const caseStars=(right,n)=>{const wrong=n-right;return wrong<=0?3:wrong<=2?2:1};

  const is=d=>!!d&&typeof d==="object"&&!Array.isArray(d)&&!!d.dom&&typeof d.dom==="object"&&typeof d.xp==="number"&&d.v===undefined;

  /* r: what the old game saved. s: this engine's save that came with it, or a new one */
  function convert(r,own){
    const s=own||fresh(),at=whole(r.t),days=r.daily||{},week=r.week||{},stats=r.stats||{};
    /* answers */
    const oldXp=whole(r.xp);
    Object.assign(s,{xp:oldXp,t:at,epoch:whole(r.epoch),snBest:whole(r.snBest),spBest:whole(r.spBest),freezes:whole(r.freezes,2),coachN:whole((r.coach||{}).n),chests:whole(stats.chests),fcCount:Math.max(s.fcCount,whole(stats.card)),
      examDate:/^\d{4}-\d\d-\d\d$/.test(r.examDate)?r.examDate:"",sw:{one:whole((r.sw||{}).one),plan:whole((r.sw||{}).plan)},luck:sum(r.luck)});
    s.dom=remap(r.dom,(d,x)=>DOMS[d]&&whole(x&&x.a)&&[d,tally(x)]);
    s.obj=remap(r.obj,(o,x)=>OBJ_T[o]&&whole(x&&x.a)&&[o,tally(x)]);
    s.cf=Object.fromEntries(["sure","unsure","guess"].map(k=>{const x=tally((r.cf||{})[k]);return [k,{n:x.a,ok:x.c}]}));
    s.seen=remap(r.seen,k=>keyIn(k)&&[keyIn(k),1]);
    s.bm=remap(r.bm,(k,t)=>keyIn(k)&&[keyIn(k),whole(t)||1]);
    /* flashcards keep their box and date */
    for(const k of Object.keys(r.fc||{})){const m=/^f([pao])(.+)$/.exec(k),x=r.fc[k];if(!m||!x)continue;const c=m[1]+m[2],b=whole(x.b,4),due=whole(x.due),was=s.fc[c];if(!was||was.b!==b||was.due!==due)s.fc[c]={b,due,iv:FC_INT[b]}}
    /* Review holds written questions. A port, acronym or layer you missed becomes a flashcard that is due now */
    const pile=new Map(s.miss.map(m=>[m.key,m]));
    for(const m of r.miss||[]){const q=keyIn(m&&m.key);if(q){pile.set(q,{key:q,box:whole(m.box,GRAD-1),due:whole(m.due)});continue}
      const g=/^(?:(p|a|m)[pnma]|(o)s)(.+)$/.exec(m&&m.key||"");if(g){const c=(g[2]||(g[1]==="p"?"p":"a"))+g[3];s.fc[c]={b:0,due:at,iv:0}}}
    s.miss=[...pile.values()].slice(-80);
    /* lessons and labs */
    s.studied=remap(r.studied,o=>OBJ_T[o]&&[o,s.studied[o]||at||1]);
    for(const o of Object.keys(r.tutor||{})){const x=r.tutor[o]||{},f=/^(\d+)\/(\d+)$/.exec(x.f||"");if(!OBJ_T[o]||(s.tut[o]&&s.tut[o].t>=whole(x.t)))continue;
      s.tut[o]={p:Math.min(100,f&&+f[2]?pct0(+f[1],+f[2]):pct0(whole(x.m),whole(x.n))),t:whole(x.t),m:whole(x.m),n:whole(x.n),r:(Array.isArray(x.r)?x.r:[]).map(String).slice(0,12)}}
    s.simBest=Object.assign(s.simBest,remap(r.simBest,(id,p)=>id!=="vlsm"&&[id,whole(p,100)]));
    s.vlsmBest=Math.max(s.vlsmBest,Math.round(whole((r.simBest||{}).vlsm,100)/25));
    s.clab=Object.assign(s.clab,remap(r.clab,(id,x)=>whole(x&&x.stars)&&[id,{stars:whole(x.stars,3),cmds:whole(x.cmds)}]));
    s.nlab=Object.assign(s.nlab,remap(r.nlab,(id,x)=>whole(x&&x.stars)&&[id,Object.assign({},x,{stars:whole(x.stars,3),probes:whole(x.probes),f:remap(x.f,(k,n)=>[k,whole(n,3)])})]));
    for(const c of CASES){const right=(r.ts||{})[c.id];if(right==null)continue;const stars=caseStars(whole(right),c.steps.length),was=s.cases[c.id];if(!was||was.stars<stars)s.cases[c.id]={stars,t:was?was.t:at}}
    /* days, weeks and exams */
    s.daily={last:dayIn(days.last),streak:whole(days.streak),best:Math.max(whole(days.best),whole(days.streak))};
    const done=dayIn(days.done!=null?days.done:days.last),D=s.dchal;
    if(!own)s.dchal={last:done,streak:s.daily.streak,best:s.daily.best};
    else if(done>D.last)s.dchal={last:done,streak:D.last&&dayKey(new Date(done+"T12:00").getTime()-DAY)===D.last?D.streak+1:1,best:Math.max(D.best,1)};
    s.fzAt=s.daily.streak&&s.daily.streak%7===0?s.daily.streak:0;
    s.wgoal=whole(week.goal)||1500;s.week={k:dayIn(week.start),xp:whole(week.xp),hit:whole(week.xp)>=s.wgoal};
    for(const x of r.rh||[]){const d=dayIn(x&&x.d);if(d)s.rh[d]=whole(x.p,100)}
    const have=new Set(s.exams.map(e=>e.k+e.t));
    for(const e of r.ex||[])if(e&&/^(mock|boss)$/.test(e.k)&&!have.has(e.k+whole(e.t)))s.exams.push({k:e.k,p:whole(e.p,100),t:whole(e.t),d:{},s:0});
    s.exams.sort((a,b)=>a.t-b.t);s.exams=s.exams.slice(-59);
    /* a best score from before the old game kept a history */
    for(const [k,best] of [["mock",whole(r.mockBest,100)],["boss",whole(r.bossBest,100)]])if(best>Math.max(0,...s.exams.filter(e=>e.k===k).map(e=>e.p)))s.exams.unshift({k,p:best,t:Math.max(0,(s.exams[0]?s.exams[0].t:at)-DAY),d:{},s:0});
    const rapid=r.rapidBest||{},blitz=whole(rapid.blitz),alive=whole(rapid.survival);
    if(blitz>((s.best.blitz||{}).p||0))s.best.blitz={p:blitz,c:0,n:0,t:at};
    if(alive&&!s.best.survival)s.best.survival={p:0,c:alive,n:alive,t:at};
    for(const id of Object.keys(r.ach||{})){const k=TROPHY[id]||id;if(r.ach[id]&&!s.ach[k]&&ACH.some(a=>a[0]===k))s.ach[k]=1}
    s.unl=Object.assign({},r.unl,s.unl);
    if(own)return s;
    /* settings, only when there are none of this engine's yet */
    const a=r.audio||{},fs=+((r.ui||{}).fs)||1,look=THEME[r.theme]||"dark";
    s.conf=r.conf!==false;s.ui.fs=near(fs,[.9,1,1.12,1.25]);s.theme=look;s.snd=a.sfx!==false;
    if(!["dark","light"].includes(look))s.unl[look]=1;   /* the look you were using stays unlocked */
    if(r.unl&&r.unl.ice)s.unl.royal=1;if(r.unl&&r.unl.redteam)s.unl.neon=1;
    const one=TRACKS.some(t=>t.id===a.track);
    Object.assign(s.audio,{on:a.music!==false,vol:Math.min(1,Math.round((a.mv==null?.35:+a.mv||0)*18)/10),fxv:Math.min(1,Math.max(.05,+a.sv||.6)),mode:one?"track":TUNES[a.track]||"mix",track:one?a.track:"",rot:({16:.5,32:1,64:2,128:4})[a.bars]||1,fav:remap(a.fav,k=>a.fav[k]&&[k,1]),off:remap(a.off,k=>a.off[k]&&[k,1])});
    for(const k of ["fx","arcade","shake","bg","announce","intense"])if(typeof a[k]==="boolean")s.audio[k]=a[k];
    return s}

  function read(r){
    if(!is(r))throw new Error("That is not a valid backup.");
    let own=null;try{if(r.forge)own=checkedProgress(r.forge)}catch{}
    const same=own&&own.epoch===whole(r.epoch);   /* after a restore in the old game the rest of the old save counts for nothing */
    return same&&own.t===whole(r.t)?own:checkedProgress(convert(r,same?own:null))}

  /* s: the save. was: the old fields as they were last read, for the few that have no place in this engine */
  function write(s,was){
    const o=Object.assign({},was),stats=o.stats||{},ts=o.ts||{},tut=o.tutor||{},cards=remap(o.fc,(k,x)=>/^fo/.test(k)&&[k,x]);
    const luck=Object.assign({1:0,2:0,3:0,4:0,5:0},o.luck),most=Object.keys(DOMS).sort((a,b)=>((s.dom[b]||{}).a||0)-((s.dom[a]||{}).a||0))[0];luck[most]=Math.max(0,whole(luck[most])+s.luck-sum(luck));
    for(const k of Object.keys(s.fc)){if(/^[pao]/.test(k))cards["f"+k]={b:s.fc[k].b,due:s.fc[k].due}}
    const known=k=>+k.slice(1)<KNOWN,track=s.audio.mode==="track"?s.audio.track:TUNES_OUT[s.audio.mode]||"automix";
    Object.assign(o,{epoch:s.epoch||0,xp:s.xp,lastXp:s.xp,t:s.t,snBest:s.snBest,spBest:s.spBest,freezes:s.freezes,conf:s.conf,examDate:s.examDate,sw:s.sw,q:null,unl:s.unl,ui:{fs:s.ui.fs},clab:s.clab,nlab:s.nlab,luck,fc:cards,
      dom:Object.fromEntries(Object.keys(DOMS).map(d=>[d,s.dom[d]||{c:0,a:0}])),obj:s.obj,
      cf:Object.fromEntries(Object.entries(s.cf).map(([k,x])=>[k,{c:x.ok,a:x.n}])),
      seen:remap(s.seen,k=>known(k)&&[keyOut(k),1]),bm:remap(s.bm,(k,t)=>known(k)&&[keyOut(k),t]),
      miss:s.miss.filter(m=>known(m.key)).slice(-60).map(m=>({key:keyOut(m.key),d:domOf(QBY[m.key].obj),obj:QBY[m.key].obj,box:m.box,due:m.due})),
      studied:remap(s.studied,o=>[o,1]),
      simBest:Object.assign({},s.simBest,s.vlsmBest?{vlsm:s.vlsmBest*25}:null),
      ts:Object.fromEntries(CASES.filter(c=>s.cases[c.id]).map(c=>{const n=c.steps.length,st=s.cases[c.id].stars;return [c.id,ts[c.id]!=null&&caseStars(ts[c.id],n)===st?ts[c.id]:st===3?n:st===2?n-1:Math.max(0,n-3)]})),
      tutor:remap(s.tut,(k,x)=>{const n=x.n||Math.max(1,(lessonOf(k).s||[]).length);return [k,tut[k]&&tut[k].t===x.t?tut[k]:{m:x.n?x.m:x.p>=80?n:n-1,n,r:x.r||[],t:x.t,f:`${Math.round(x.p/100*3)}/3`}]}),
      daily:{last:dayOut(s.daily.last),streak:s.daily.streak,best:s.daily.best,done:dayOut(s.dchal.last)},
      week:{start:dayOut(s.week.k),xp:s.week.xp,goal:s.wgoal},
      coach:{last:(o.coach||{}).last||"",n:s.coachN},
      rh:Object.keys(s.rh).sort().slice(-120).map(d=>({d:dayOut(d),p:s.rh[d]})),
      ex:s.exams.map(e=>({t:e.t,k:e.k,p:e.p})),mockBest:Math.max(0,...s.exams.filter(e=>e.k==="mock").map(e=>e.p)),bossBest:Math.max(0,...s.exams.filter(e=>e.k==="boss").map(e=>e.p)),
      rapidBest:Object.assign({},o.rapidBest,s.best.blitz?{blitz:s.best.blitz.p}:null,s.best.survival?{survival:Math.max(whole((o.rapidBest||{}).survival),s.best.survival.c)}:null),
      ach:Object.assign({},o.ach,remap(s.ach,k=>[TROPHY_OUT[k]||k,1])),
      theme:THEME[o.theme]===s.theme?o.theme:THEME_OUT[s.theme]||"default",
      stats:Object.assign({},stats,{ans:Math.max(whole(stats.ans),answered(s)),chests:s.chests,card:Math.max(whole(stats.card),s.fcCount)}),
      audio:Object.assign({},o.audio,{v20:1,v26:1,music:s.audio.on,track,mv:Math.round(s.audio.vol/1.8*100)/100,sv:s.audio.fxv,sfx:s.snd,bars:({.5:16,1:32,2:64,4:128})[s.audio.rot]||32,fav:s.audio.fav,off:s.audio.off},Object.fromEntries(["fx","arcade","shake","bg","announce","intense"].map(k=>[k,s.audio[k]])))});
    o.forge=s;return o}

  /* a mock exam the old game paused. Written questions, drills, Config Labs and tickets carry over; the old matching tasks don't exist any more */
  function mock(d){
    if(!d||d.v!==1||d.savedAt||!Array.isArray(d.qs)||!d.qs.length||!(d.rem>0))return null;
    const qs=d.qs.map(x=>{const base={flag:!!(x&&x.flag),secs:0,sel:x&&x.sel||[],strike:x&&x.strike||[],first:null};
      if(!x)return null;if(x.t==="nl")return x;
      if(x.t==="cl")return {t:"cl",lid:x.id,st:x.st,touched:whole((x.st||{}).cmds)>0,flag:base.flag,secs:0};
      if(x.t==="bank"){const b=QBY[keyIn(x.key)];if(!b)return null;const right=[].concat(b.c),all=right.concat(b.w);
        if(x.opts.length!==all.length||!all.every(o=>x.opts.includes(o)))return Object.assign({t:"w",key:b.key},base,(q=>({opts:q.opts,cs:q.cs,sel:[],strike:[]}))(mk(b)));
        return Object.assign({t:"w",key:b.key,opts:x.opts,cs:x.opts.map((o,i)=>right.includes(o)?i:-1).filter(i=>i>=0)},base)}
      if(x.t==="gen"&&x.q&&x.opts){const right=[].concat(x.q.c),cs=x.opts.map((o,i)=>right.includes(o)?i:-1).filter(i=>i>=0);
        return {t:"g",secs:0,first:null,q:{key:x.key,obj:OBJ_T[x.q.obj]?x.q.obj:objsOf(x.q.d)[0][0],prompt:x.q.prompt,exhibit:x.q.exhibit||null,c:x.q.c,w:x.q.ds||[],ex:x.q.ex||"",why:x.q.why||[],opts:x.opts,cs,multi:cs.length>1,d:+x.q.d,gen:true,hard:!!x.q.hard,sel:base.sel,flag:base.flag,strike:base.strike}}}
      return null});
    const at=qs.slice(0,(d.i||0)+1).filter(Boolean).length-1;
    return {v:1,savedAt:whole(d.at)||Date.now(),i:Math.max(0,at),rem:d.rem,form:"full",total:EXAM.minutes*60,notes:String(d.notes||""),qs:qs.filter(Boolean)}}

  return {code:"NETPLUS1",is,read,write,mock}})();
