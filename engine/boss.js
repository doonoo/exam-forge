/* =====================================================================
   BOSS GAUNTLET — one boss per exam domain, then the final boss.
   Domain boss: confidence is the weapon. Sure hits hardest and costs most
   when it's wrong, so you win by knowing what you know. At half health each
   boss uses its own trick.
   Final boss: 30 exam-weighted questions. Its health is the 24 right answers
   that make 80%, so beating it means being ready.
   EXAM.bosses = {"1": {n, line, ab, seed, say:[...]}, …, final: {...}}
   ===================================================================== */
const BOSS_HP=24,BOSS_MAX_Q=20;
const HIT={sure:[3,2],unsure:[2,1],guess:[1,0]};   /* damage when right, hearts lost when wrong */
const BOSS_AB={rush:["Overclock","From half health on, you get 25 seconds per question."],shield:["Firewall","From half health on, its shield stops every hit that isn't Sure."],regen:["Self-repair","From half health on, it regains 1 health with every question."],
  jam:["Jammer","From half health on, your tools stop working."],fog:["Noise","From half health on, you can only answer Sure or Guess."]};
const BOSS_FALLBACK={n:"The Outage",line:"Everything is down and nobody changed anything.",ab:"rush",seed:"outage",say:["Did you read the whole question?","Nobody changed anything. Sure."]};
const bossOf=k=>Object.assign({},BOSS_FALLBACK,(EXAM.bosses||{})[k]);

/* ---------- the creatures: symmetric pixel art grown from a seed ----------
   In a template . is empty, o may be body, # is always body, e is an eye. Only the left half is drawn. */
const SPRITES=[
 ["......","..o...","..oo..",".o####",".#####","o##e##","o#####",".#####",".o####","..#oo#",".oo..o",".o...."],
 ["o.....","oo....",".o.oo#",".oo###","..####",".##e##","o#####","o#o###","o.o###","..#.#o",".oo.o.","......"],
 ["......","....oo","..o###",".o####",".#####","o#e###","o#####",".#####","..#o#o","..o.o.",".o..o.","......"],
 ["..o...",".oo..o",".o..##","o.o###","o#####","##ee##","######","o#####",".o#o##","..o.o#","..o..o",".oo..."]];
function spriteCells(seed){const rnd=seeded("boss"+seed);for(let k=0;k<6;k++)rnd();const T=SPRITES[Math.floor(rnd()*SPRITES.length)],H=T.length,W=T[0].length*2,g=Array.from({length:H},()=>Array(W).fill(0));
  T.forEach((row,y)=>[...row].forEach((c,x)=>{const on=c==="#"||c==="e"||(c==="o"&&rnd()<.58);if(!on)return;const v=c==="e"?3:rnd()<.2?2:1;g[y][x]=v;g[y][W-1-x]=v}));
  return g}
/* k colors it: a domain number, or "final" */
function bossSvg(seed,cls,k){const g=spriteCells(seed),H=g.length,W=g[0].length,at=(x,y)=>g[y]&&g[y][x]||0;let out="",body="",hi="",eye="";const r=(x,y)=>`M${x} ${y}h1v1h-1z`;
  for(let y=-1;y<=H;y++)for(let x=-1;x<=W;x++){const v=at(x,y);if(!v){if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))out+=r(x,y);continue}if(v===3)eye+=r(x,y);else if(v===2)hi+=r(x,y);else body+=r(x,y)}
  return `<svg class="boss ${cls||""}" ${k?`style="--boss:var(--b${k==="final"?0:(k-1)%5+1})"`:""} viewBox="-1 -1 ${W+2} ${H+2}" shape-rendering="crispEdges" aria-hidden="true"><path class="b-o" d="${out}"/><path class="b-b" d="${body}"/><path class="b-h" d="${hi}"/><path class="b-e" d="${eye}"/></svg>`}

/* ---------- the fight ---------- */
function newFight(k,max,hearts){const B=bossOf(k);return {k,name:B.n,seed:B.seed||B.n,ab:k==="final"?"":B.ab,says:B.say||[],say:B.line||"",max,hp:max,pmax:hearts,php:hearts,tools:k==="final"?null:{cut:1,heal:1,swap:1},rage:false,dead:false,down:false,taunt:""}}
/* weak and new questions of the domain come first */
function fightQs(d){const w=q=>Math.random()+(S.seen[q.key]?0:.45)+((objStat(q.obj).p??.5)<.7?.35:0);return WRITTEN.filter(q=>String(domOf(q.obj))===String(d)).map(q=>[w(q),q]).sort((a,b)=>b[0]-a[0]).slice(0,BOSS_MAX_Q+4).map(x=>x[1])}
KIND.fight=d=>{const pool=fightQs(d),F=newFight(d,BOSS_HP,5);return launch({kind:"fight",name:"Boss fight",dom:d,fight:F,endless:true,hudHtml:fightHud,next:()=>R.qs.length>=BOSS_MAX_Q?null:mk(pool[R.qs.length]),pool,go:`startRound('fight','${d}')`,rank:false},[mk(pool[0])])};
KIND.boss=()=>{const qs=examSet(30),need=bossTarget(30);return launch({kind:"boss",name:"Final boss",fight:newFight("final",need,30-need+1),hudHtml:fightHud,go:"startRound('boss')"},qs)};
const TOOLS=[["cut","cut","Rule out two"],["heal","heart","Repair"],["swap","swap","New question"]];
function fightHud(){const F=R.fight,q=R.qs[R.i],p=F.hp/F.max*100;
  return `<div class="arena ${F.rage&&!F.dead?"rage":""} ${F.dead?"won":""} ${q.answered?"pin":""}" id="arena"><div class="bspr" id="bspr">${bossSvg(F.seed,F.dead?"dead":"",F.k)}</div><div class="a-i"><div class="a-n"><b>${esc(F.name)}</b><span class="num" id="bhpt">${F.dead?"Beaten":`${F.hp} of ${F.max}`}</span></div>
    <div class="hp" role="img" aria-label="Boss health ${F.hp} of ${F.max}" style="--n:${F.max}"><i id="bhp" style="width:${p}%"></i></div><p class="say" id="bsay">${F.rage&&F.ab&&!F.dead?`<b>${BOSS_AB[F.ab][0]}.</b> ${BOSS_AB[F.ab][1].replace("From half health on, ","").replace(/^./,c=>c.toUpperCase())}`:esc(F.say)}</p></div>
   <div class="a-y"><span class="lives" role="img" aria-label="${F.php} of ${F.pmax} hearts left">${Array.from({length:F.pmax},(_,i)=>`<i class="${i<F.php?"on":""}">${ic("heart")}</i>`).join("")}</span>
    ${F.tools?`<span class="tls">${TOOLS.map(([k,i,l])=>`<button class="ib" onclick="useTool('${k}')" ${!F.tools[k]||q.answered||(F.rage&&F.ab==="jam")||(k==="heal"&&F.php>=F.pmax)?"disabled":""} aria-label="${l}" title="${l}">${ic(i)}</button>`).join("")}</span>`:""}</div></div>`}
function useTool(k){const F=R&&R.fight;if(!F||!F.tools||!F.tools[k]||(F.rage&&F.ab==="jam")||!canAnswer())return;const q=R.qs[R.i];
  if(k==="cut"){const w=shuffle(q.opts.map((_,i)=>i).filter(i=>!q.cs.includes(i)&&!q.strike.includes(i))).slice(0,2);if(!w.length)return;w.forEach(i=>{q.strike.push(i);const j=q.sel.indexOf(i);if(j>=0)q.sel.splice(j,1)})}
  else if(k==="heal"){if(F.php>=F.pmax)return;F.php++}
  else{const n=R.pool&&R.pool[BOSS_MAX_Q];if(!n)return;R.qs[R.i]=mk(n);stopQuestionTimer()}
  F.tools[k]=0;sfx("flip");showQ()}
/* what each answer does. The final boss takes one hit per right answer, so its health is the pass mark */
on("answer",({q,r,ok})=>{const F=r.fight;if(!F||F.dead&&r.kind==="fight")return;const final=r.kind==="boss",conf=q.conf||"sure";let pop=null;
  if(ok){if(F.dead){q.note="It's already beaten. Finish the round.";return}
    let d=final?1:HIT[conf][0]+(conf==="sure"&&(q.exhibit||q.multi)?1:0),stop=!final&&F.rage&&F.ab==="shield"&&conf!=="sure";if(stop)d=0;
    F.hp=Math.max(0,F.hp-d);q.note=stop?"Its shield stopped that one":`${d} damage`;if(d)pop=["pop dmg"+(d>3?" crit":""),"-"+d];sfx("hit");F.hit="hit";
    if(!F.hp){F.dead=true;F.say="…";if(!final)r.over=true;r.endLabel="Finish";fxEl("call boss",`<small>${esc(F.name)}</small><b>Beaten</b>`,null,null,1600);fxBurst(120);setTimeout(()=>sfx("level"),250)}
    else if(!F.rage&&F.hp<=F.max/2){F.rage=true;fxEl("call boss",`<small>${esc(F.name)}</small><b>${F.ab?BOSS_AB[F.ab][0]:"Enraged"}</b>`,null,null,1400);if(F.ab==="rush")r.qlimit=25}}
  else{const l=final?1:q.pick.length?HIT[conf][1]:1;F.php=Math.max(0,F.php-l);F.taunt=F.say=pick(F.says.length?F.says:BOSS_FALLBACK.say);F.hit="atk";if(l)sfx("hurt");
    if(!final&&q.pick.length&&conf==="guess"&&F.hp<F.max){F.hp++;q.note="It recovered 1 health"}else q.note=l?`${plural(l,"heart")} lost`:"";
    if(!F.php&&!F.down){F.down=true;if(!final){r.over=true;r.endLabel="See results"}else if(!F.dead)fxEl("call lost","<b>80% is out of reach</b><small>Play on for the practice</small>",null,null,1700)}}
  if(!final&&!F.dead&&F.rage&&F.ab==="regen"&&F.hp<F.max)F.hp++;
  const h=F.hit;setTimeout(()=>{/* once the arena stands where it stays */if(pop){const [x,y]=fxAt("bspr");fxEl(...pop,x+rr(-10,14),y,900)}fxPulse("bspr",h,450)},30)});

/* ---------- how it ended ---------- */
ACH.push(["gauntlet","Gauntlet Runner","Beat the boss of every domain"],["untouched","Untouchable","Beat a boss without losing a heart"]);
on("round:end",({r})=>{const F=r.fight;if(!F)return;const won=F.dead;
  if(r.kind==="fight"){r.won=won;if(won){const b=S.bosses[r.dom]||{w:0,h:0,t:0};r.first=!b.w;S.bosses[r.dom]={w:b.w+1,h:Math.max(b.h,F.php),t:Date.now()};addXp(r.first?50:15);if(Object.keys(DOMS).every(d=>S.bosses[d]))award("gauntlet")}}
  if(won&&F.php===F.pmax)award("untouched")});
const fightTip=r=>{const Q=r.qs.filter(q=>q.answered),sw=Q.filter(q=>q.conf==="sure"&&!q.ok).length,gr=Q.filter(q=>q.conf!=="sure"&&q.ok).length;
  return sw>=2?`${plural(sw,"answer")} you were sure of ${sw===1?"was":"were"} wrong, and ${sw===1?"it":"they"} cost you the most. Those are the ones to look at.`:gr>=4?`You were right ${gr} times without being sure. You know more than you think: say Sure more often.`:""};
LAST.fight=r=>{const F=r.fight,{n}=r.res;return `<div class="fightres">${bossSvg(F.seed,F.dead?"dead big":"big",F.k)}<div><b class="ttl">${F.dead?`You beat ${esc(F.name)}`:F.down?`${esc(F.name)} wins this one`:`${esc(F.name)} got away`}</b><p>${F.dead?`${plural(F.php,"heart")} left${r.first?", and +50 XP for the first win":", +15 XP"}.`:`It had ${F.hp} of ${F.max} health left.`} ${r.score} of ${n} right.</p>${fightTip(r)?`<p>${fightTip(r)}</p>`:""}</div></div>`};
LAST.boss=r=>{const F=r.fight,{n,pct,full}=r.res,k=rankOf(pct);return `<div class="fightres">${bossSvg(F.seed,F.dead?"dead big":"big",F.k)}<div><b class="ttl">${F.dead?`You beat ${esc(F.name)}`:`${esc(F.name)} still stands`}</b><p>${r.score} of ${n} right, ${pct}%. ${full?F.dead?"That's above the 80% you want before the real exam.":`You need ${bossTarget(n)}.`:"You left early, so this doesn't count as an attempt."}</p></div>${rankHtml(k)}</div>`};

/* ---------- the gauntlet page ---------- */
function bossHub(){const D=Object.entries(DOMS),won=D.filter(([d])=>S.bosses[d]).length,bb=bestExam("boss"),fin=bossOf("final");
  view(`${pageHead("Boss Gauntlet",`Beat the boss of each domain, then the final boss. ${won?`${won} of ${D.length} beaten.`:""}`,{back:["Practice","playHub()"]})}
   <div class="bosses">${D.map(([d,v])=>{const B=bossOf(d),w=S.bosses[d],s=S.dom[d];return `<button class="bcard ${w?"won":""}" onclick="bossIntro('${d}')">${bossSvg(B.seed,w?"tame":"",d)}<span class="bc-t"><b>${esc(B.n)}</b><small>${esc(v[0])}</small><small class="bc-s">${w?`Beaten ${w.w===1?"once":w.w+" times"}, best with ${plural(w.h,"heart")} left`:s&&s.a>=10?`You're at ${Math.round(s.c/s.a*100)}% here`:"Not fought yet"}</small></span></button>`}).join("")}</div>
   <button class="bcard final ${bb!=null&&bb>=80?"won":""}" onclick="bossIntro('final')">${bossSvg(fin.seed,"","final")}<span class="bc-t"><b>${esc(fin.n)}</b><small>Final boss: 30 questions from the whole exam, 24 right to win</small><small class="bc-s">${bb!=null?`Best so far ${bb}%`:won<D.length?"Best after the others":"You're ready for this one"}</small></span></button>
   <h2>How a fight works</h2><table class="ftab"><tr><th></th><th>Right</th><th>Wrong</th></tr><tr><td>Sure</td><td>3 damage</td><td>2 hearts</td></tr><tr><td>Not sure</td><td>2 damage</td><td>1 heart</td></tr><tr><td>Guess</td><td>1 damage</td><td>boss heals 1</td></tr></table>
   <p class="note">A sure answer to an exhibit or a "choose two" does 1 extra. You have ${BOSS_MAX_Q} questions and three tools: rule out two answers, repair a heart, swap the question. The final boss plays it straight: one hit per right answer.</p>`,{tab:"practice",nav:["bossHub"]})}
function bossIntro(k){const B=bossOf(k),final=k==="final",ab=BOSS_AB[B.ab];
  sheet(esc(B.n),`<div class="bintro">${bossSvg(B.seed,"big",k)}<p class="say">${esc(B.line)}</p></div><dl class="facts"><div><dt>Questions</dt><dd>${final?"30, weighted like the exam":`up to ${BOSS_MAX_Q} from ${esc(domName(k))}`}</dd></div><div><dt>To win</dt><dd>${final?"24 right answers":`${BOSS_HP} damage before you run out of hearts`}</dd></div>${!final&&ab?`<div><dt>${ab[0]}</dt><dd>${ab[1]}</dd></div>`:""}</dl>`,`<button class="btn ghost" onclick="closeModal()">Not now</button><button class="btn" onclick="closeModal();startRound(${final?"'boss'":`'fight','${k}'`})">Fight</button>`)}
