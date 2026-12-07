/* =====================================================================
   GAME FX — the arcade layer from the Network+ game, for every exam:
   PERFECT/GREAT/CRITICAL hit pops with particle bursts and screen flashes,
   combo callouts (HEATING UP → LEGENDARY), STREAK LOST, a Boss Battle
   arena (boss HP = 80% of the questions, your HP = misses you can afford,
   damage numbers, enrage at half HP, taunts, DEFEATED explosion), round
   intros, results with stars + S/A/B/C/D rank stamp + score count-up,
   level-up banner with rings, and trophy toasts. Never fires in
   no-feedback modes (mock exam, answers-at-end Custom), so it can't
   reveal answers. Off with Animations/Arcade effects or reduced motion.
   ===================================================================== */
const GFX={streak:0,boss:null,log:[],lastRank:null};
const BOSSES=[["👹","BROADCAST STORM"],["🐉","THE ROUTING LOOP"],["👾","ROGUE ACCESS POINT"],["☠️","DNS POISONER"],["🦑","PACKET LOSS HYDRA"],["🤖","THE BOTNET"],["👻","PHANTOM ARP"],["🧟","ZOMBIE VLAN"]];
const GCALLS=[[3,"🔥","HEATING UP"],[5,"🔥","ON FIRE!"],[10,"⚡","UNSTOPPABLE!"],[15,"💥","RAMPAGE!"],[20,"👑","GODLIKE!"],[30,"🌌","LEGENDARY!"]];
function gfxOn(){const a=S.audio||{};return a.fx!==false&&a.arcade!==false&&!RM}
function gfxDom(){return gfxOn()&&!!document.body&&!!document.body.appendChild&&typeof document.createElement==="function"}
function gfxEl(cls,html,x,y,ms){if(!gfxOn())return null;GFX.log.push(cls);if(GFX.log.length>60)GFX.log.shift();if(!gfxDom())return null;
  const e=document.createElement("div");e.className="gfx "+cls;e.innerHTML=html||"";if(x!=null){e.style.left=x+"px";e.style.top=y+"px"}
  document.body.appendChild(e);setTimeout(()=>{if(e.remove)e.remove()},ms||1200);return e}
function gfxShake(lv){if(!gfxOn()||!(S.audio||{}).shake)return;GFX.log.push("shake"+lv);const w=document.querySelector&&document.querySelector(".wrap");if(!w||!w.classList)return;
  w.classList.remove("shk1","shk2");void w.offsetWidth;w.classList.add(lv>1?"shk2":"shk1");setTimeout(()=>w.classList.remove("shk1","shk2"),550)}
function gfxAt(id){const W=typeof innerWidth==="number"?innerWidth:800,H=typeof innerHeight==="number"?innerHeight:600;const b=document.getElementById(id);
  if(!b||!b.getBoundingClientRect)return [W/2,H*.4];const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function gfxCls(id,cls,ms){const e=document.getElementById(id);if(!e||!e.classList)return;e.classList.remove("hit","atk");void e.offsetWidth;e.classList.add(cls);if(ms)setTimeout(()=>e.classList.remove(cls),ms)}
/* one answer: pop text at the button, flash, particles, streak callouts */
function gfxHit(id,ok,o){o=o||{};if(!gfxOn()){if(ok)GFX.streak++;else GFX.streak=0;return}const [x,y]=gfxAt(id);
  if(ok){GFX.streak++;const s=GFX.streak;const lab=o.crit?"CRITICAL!":o.fast?"PERFECT!":o.el!=null&&o.el<15?"GREAT!":"NICE!";
    gfxEl("pop "+(o.crit?"crit":"good"),`${lab}${o.xp||s>1?`<small>${o.xp?`+${o.xp} XP`:""}${o.xp&&s>1?" · ":""}${s>1?`streak ${s}`:""}</small>`:""}`,x,y-30,1000);
    gfxEl("flash g","",null,null,450);if(gfxDom())gfxBurst(o.crit?36:16,x,y);
    const c=GCALLS.find(c=>c[0]===s)||(s>30&&s%10===0?[s,"🌌","LEGENDARY!"]:null);
    if(c){gfxEl("call",`<small>${s} IN A ROW</small>${c[1]} ${c[2]}`,null,null,1400);if(s>=5)setTimeout(()=>sfx("level"),120)}}
  else{const lost=GFX.streak;GFX.streak=0;gfxEl("pop miss",o.timeout?"TIME UP!":"MISS!",x,y-30,1000);gfxEl("flash r","",null,null,450);gfxShake(o.timeout||lost>=5?2:1);
    if(lost>=3)gfxEl("call lost",`<small>STREAK LOST</small>💔 ×${lost}`,null,null,1400)}
  gfxBadge()}
function gfxBadge(){const b=document.getElementById("gstreak");if(!b)return;const s=GFX.streak;b.innerHTML=s>=2?`🔥 ${s}`:"";b.style.display=s>=2?"":"none";
  if(b.classList){b.classList.toggle("hot",s>=5);b.classList.remove("bump");void b.offsetWidth;if(s>=2)b.classList.add("bump")}}
/* Boss Battle: defeat the boss by reaching the 80% pass mark (its HP = 80% of the questions); your HP = misses you can afford */
function gfxBossInit(){const n=R.qs.length,need=Math.ceil(n*.8),b=pick(BOSSES);GFX.boss={r:R,ico:b[0],name:b[1],max:need,hp:need,pmax:n-need+1,php:n-need+1,dead:false,down:false}}
function gfxArena(){const B=GFX.boss;return `<div class="arena" id="arena"><div class="bsprite${B.dead?" dead":""}" id="bspr">${B.ico}</div><div class="bars">
  <div class="bname"><span>${B.name}</span><span id="bhpt">${B.dead?"DEFEATED":`HP ${Math.round(B.hp/B.max*100)}%`}</span></div><div class="hpb"><i id="bhp" style="width:${B.hp/B.max*100}%"></i></div>
  <div class="bname me"><span>YOU</span><span id="phpt">${B.down?"DOWN · keep practicing":`HP ${B.php}/${B.pmax}`}</span></div><div class="hpb me"><i id="php" style="width:${B.php/B.pmax*100}%"></i></div></div></div>`}
function gfxBossBars(){const B=GFX.boss,set=(id,w,t)=>{const e=document.getElementById(id);if(e&&e.style)e.style.width=w+"%";const l=document.getElementById(id+"t");if(l)l.innerHTML=t};
  set("bhp",B.hp/B.max*100,B.dead?"DEFEATED":`HP ${Math.round(B.hp/B.max*100)}%`);set("php",B.php/B.pmax*100,B.down?"DOWN · keep practicing":`HP ${B.php}/${B.pmax}`)}
function gfxBossHit(ok,crit){const B=GFX.boss;if(!B||B.r!==R)return;const [x,y]=gfxAt("bspr");
  if(ok){if(B.dead){gfxEl("pop dmg","OVERKILL",x,y-10,900);return}B.hp=Math.max(0,B.hp-1);
    gfxEl("pop dmg"+(crit?" crit":""),`-${crit?150:100}${crit?"<small>CRIT</small>":""}`,x+rr(-18,18),y-12,900);gfxCls("bspr","hit",350);
    if(!B.hp){B.dead=true;gfxCls("bspr","dead");setTimeout(()=>{gfxEl("call boss",`<small>${B.name}</small>💥 DEFEATED!`,null,null,1600);sfx("level");if(gfxDom())gfxBurst(130)},300)}}
  else{if(!B.dead)gfxCls("bspr","atk",450);B.php=Math.max(0,B.php-1);if(!B.php&&!B.down&&!B.dead){B.down=true;setTimeout(()=>gfxEl("call lost",`<small>YOU'RE DOWN · 80% IS OUT OF REACH</small>☠️ FIGHT ON FOR XP`,null,null,1700),300)}}
  gfxBossBars()}
/* results: stars, letter rank stamp, score count-up */
function gfxRank(r){const qs=r.qs.filter(q=>q.answered);if(!qs.length)return null;const pts=qs.reduce((t,q)=>t+(q.pbq?(q.credit||0):q.ok?1:0),0),pct=Math.round(pts/qs.length*100);
  return {pct,rk:pct>=95?"S":pct>=85?"A":pct>=75?"B":pct>=60?"C":"D",st:pct>=90?3:pct>=75?2:pct>=60?1:0}}
function gfxResults(r){const k=gfxRank(r);GFX.lastRank=k;if(!k||!gfxOn())return;GFX.log.push("rank"+k.rk);
  const c=app.querySelector&&app.querySelector(".card");if(!c||!c.insertAdjacentHTML)return;
  c.insertAdjacentHTML("afterbegin",`<div class="rhead"><div class="rstars">${[0,1,2].map(i=>`<i class="${i<k.st?"on":""}" style="--d:${i}">★</i>`).join("")}</div><div class="rstamp rk-${k.rk}">${k.rk}</div><small>RANK</small></div>`);
  for(let i=0;i<k.st;i++)setTimeout(()=>sfx("ok"),200+i*280);setTimeout(()=>{sfx(k.rk==="S"?"level":"flip");if(k.rk==="S"&&gfxDom())gfxBurst(90)},1100);
  gfxCount(c.querySelector&&c.querySelector(".big"))}
function gfxCount(el){if(!el||typeof requestAnimationFrame==="undefined")return;const txt=el.textContent||"",m=txt.match(/\d[\d,]*/);if(!m||/^\d[\d,]*\.\d/.test(txt.slice(m.index)))return;
  const target=+m[0].replace(/,/g,"");if(!(target>0))return;const pre=txt.slice(0,m.index),post=txt.slice(m.index+m[0].length),comma=m[0].includes(","),t0=performance.now();
  const f=()=>{const p=Math.min(1,(performance.now()-t0)/900),v=Math.round(target*(1-Math.pow(1-p,3)));el.textContent=pre+(comma?v.toLocaleString():v)+post;if(p<1)requestAnimationFrame(f)};f()}
/* round UI: intro callout, streak badge, boss arena (added after each question renders) */
function gfxRoundUi(){
  if(R.i===0&&!R._gfx){R._gfx=1;GFX.streak=0;GFX.boss=null;if(R.kind==="boss")gfxBossInit();
    const t=GFX.boss?GFX.boss.name:(R.name||(R.kind==="practice"?"Practice":R.kind==="daily"?"Daily Challenge":R.kind==="review"?"Review":R.kind==="speed"?"Speed round":"Round 1"));
    gfxEl("call intro"+(GFX.boss?" boss":""),`<small>${GFX.boss?GFX.boss.ico+" ":""}${String(t).toUpperCase()}</small>${GFX.boss?"FIGHT!":R.nav?"BEGIN":"GO!"}`,null,null,1050)}
  if(R.nav||R.noFb)return;
  const tl=app.querySelector&&app.querySelector(".topline");if(!tl||!tl.insertAdjacentHTML)return;const s=GFX.streak;
  tl.insertAdjacentHTML("beforeend",`<span id="gstreak" class="gstreak${s>=5?" hot":""}" style="${s>=2?"":"display:none"}">${s>=2?"🔥 "+s:""}</span>`);
  if(GFX.boss&&GFX.boss.r===R)tl.insertAdjacentHTML("afterend",gfxArena())}


/* particle burst on a full-screen canvas */
const GB={cv:null,cx:null,parts:[],run:false};
function gfxCanvas(){if(GB.cx)return GB.cx;if(!document.body||!document.createElement)return null;let c=document.getElementById("fxcv");
  if(!c){c=document.createElement("canvas");c.id="fxcv";if(!document.body.appendChild)return null;document.body.appendChild(c)}if(!c.getContext)return null;GB.cv=c;GB.cx=c.getContext("2d");return GB.cx}
function gfxBurst(n,x,y){if(!gfxOn()||typeof requestAnimationFrame==="undefined")return;const cx=gfxCanvas();if(!cx)return;
  const W=GB.cv.width=innerWidth,H=GB.cv.height=innerHeight;x=x==null?W/2:x;y=y==null?H*.35:y;const cols=["#3ee6c4","#5aa9ff","#ffb547","#ff6b6b","#3ee68a","#c79bff"];
  for(let i=0;i<(n||80);i++){const a=Math.random()*Math.PI*2,s=4+Math.random()*7;GB.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-4,r:3+Math.random()*4,c:pick(cols),rot:Math.random()*6,vr:(Math.random()-.5)*.3,life:90+Math.random()*50})}
  if(!GB.run){GB.run=true;requestAnimationFrame(gfxLoop)}}
function gfxLoop(){const cx=GB.cx;cx.clearRect(0,0,GB.cv.width,GB.cv.height);GB.parts=GB.parts.filter(p=>p.life-->0);
  for(const p of GB.parts){p.vy+=.18;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;cx.save();cx.globalAlpha=Math.min(1,p.life/40);cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()}
  if(GB.parts.length)requestAnimationFrame(gfxLoop);else{GB.run=false;cx.clearRect(0,0,GB.cv.width,GB.cv.height)}}

/* boss phases: enrage at half HP and taunts on misses */
const GTAUNTS=["Is that all you've got?","Wrong again, rookie!","You'll never pass this domain!","I've seen better answers from a toaster.","Did you even read the question?","Methodology, rookie! Identify the problem first!","That objective is mine now."];
{const _b=gfxBossHit;gfxBossHit=function(ok,crit){_b(ok,crit);const B=GFX.boss;if(!B||B.r!==R)return;
  if(ok&&!B.rage&&!B.dead&&B.hp<=B.max/2){B.rage=true;gfxEl("call boss",`<small>${B.name}</small>😡 ENRAGED!`,null,null,1400);const a=document.getElementById("arena");if(a&&a.classList)a.classList.add("rage")}
  if(!ok&&!B.dead){B.taunt=pick(GTAUNTS);const t=document.getElementById("btaunt");if(t){t.textContent="💬 "+B.taunt;t.style.display=""}}}}
{const _a=gfxArena;gfxArena=function(){const B=GFX.boss;let h=_a();if(B.rage&&!B.dead)h=h.replace('class="arena"','class="arena rage"');
  return h.replace(/<\/div><\/div>$/,`<div class="btaunt" id="btaunt" style="${B.taunt&&!B.dead?"":"display:none"}">💬 ${B.taunt||""}</div></div></div>`)}}

/* ---------- engine wrappers ---------- */
{const _s=showQ;showQ=function(){_s();if(!R)return;const q=R.qs[R.i];if(q&&!q.t0)q.t0=Date.now();if(!R.nav)gfxRoundUi()}}
{const _g=grade;grade=function(q,picks){const was=q.answered,xp0=S.xp;_g(q,picks);if(was||!R||R.noFb||R.nav)return;
  const lim=R.qlimit||R.limit||0,el=q.t0?(Date.now()-q.t0)/1000:99,fast=lim?el<lim/2:el<7,ok=q.ok,crit=ok&&!!(q.exhibit||q.multi)&&fast,p=(picks||[])[0];
  gfxHit("o"+(ok||p==null||p<0?q.cs[0]:p),ok,{fast,el,crit,xp:Math.max(0,S.xp-xp0),timeout:!picks||!picks.length});
  if(R.kind==="boss")gfxBossHit(ok,crit);
  if(!ok&&R.lives!=null){const [x,y]=gfxAt("topinfo");gfxEl("pop miss","💔",x,y+12,1000)}}}
{const _e=endRound;endRound=function(t){const r=R;_e(t);if(r&&r===R&&r.kind!=="practice")gfxResults(r)}}
if(typeof casePick==="function"){const _c=casePick;casePick=function(k){const st=CS&&!CS.done?CS.c.steps[CS.i]:null,first=CS&&!CS.stepMiss,b=document.getElementById("co"+k);_c(k);
  if(!st||!st.o[k])return;const ok=!!st.o[k][1];gfxHit("co"+k,ok,{fast:ok&&first,xp:0})}}
{const _x=addXp;addXp=function(n){const b=level().l;_x(n);const a=level().l;if(a>b&&(!R||!R.noFb||!R.qs.some(q=>!q.answered)))gfxLevelUp(a)}}
function gfxLevelUp(l){if(!gfxOn())return;GFX.log.push("levelup");gfxBurst(140);gfxEl("flash y","",null,null,700);gfxShake(1);if(!document.body||!document.body.appendChild)return;
  const el=document.createElement("div");el.className="lvlbanner";el.innerHTML=`<div>LEVEL UP</div><b>Lv ${l}</b><span>${level().name}</span>`;document.body.appendChild(el);setTimeout(()=>{if(el.remove)el.remove()},2600)}
{const _sf=sfx;sfx=function(n,l){_sf(n,l);if(n==="tick"&&R&&!R.nav)gfxEl("vign","",null,null,550)}}
{const _t=toast;toast=function(h){const t=document.getElementById("toast");if(t&&t.classList)t.classList.remove("achv");_t(h)}}
{const _aw=award;award=function(id){const had=S.ach[id];_aw(id);if(had||!gfxOn())return;const t=document.getElementById("toast");if(t&&t.classList){t.innerHTML=`<span class="tro">🏆</span>`+t.innerHTML;t.classList.add("achv")}}}
function confetti(n,x,y){gfxBurst(n||90,x,y)}
