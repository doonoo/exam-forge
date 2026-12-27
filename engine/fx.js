/* =====================================================================
   EFFECTS — what a right or wrong answer looks like: hit pops, combo calls,
   bursts, shake, the level-up banner, rank stamps and the background.
   Listens to the round's events and never runs while an exam is being taken,
   so it can't give an answer away. Off with "Arcade effects" or when the
   device asks for less motion.
   ===================================================================== */
const GFX={log:[],lastRank:null,get streak(){return R?R.streak:0}};
const fxOn=()=>S.audio.arcade!==false&&S.audio.fx!==false&&!calm;
const fxDom=()=>fxOn()&&!!document.body&&!!document.body.appendChild&&typeof document.createElement==="function";
function fxEl(cls,html,x,y,ms){if(!fxOn())return null;GFX.log.push(cls);if(GFX.log.length>60)GFX.log.shift();if(!fxDom())return null;
  const e=document.createElement("div");e.className="gfx "+cls;e.setAttribute&&e.setAttribute("aria-hidden","true");e.innerHTML=html||"";if(x!=null){e.style.left=x+"px";e.style.top=y+"px"}
  document.body.appendChild(e);setTimeout(()=>{if(e.remove)e.remove()},ms||1200);return e}
function fxAt(id){const W=window.innerWidth||800,H=window.innerHeight||600,b=document.getElementById(id);if(!b||!b.getBoundingClientRect)return [W/2,H*.4];const r=b.getBoundingClientRect();return [r.left+r.width/2,clamp(r.top+r.height/2,60,H-60)]}
function fxShake(hard){if(!fxOn()||S.audio.shake===false)return;GFX.log.push("shake");const w=document.getElementById("app");if(!w||!w.classList)return;w.classList.remove("shk","shk2");void w.offsetWidth;const c=hard?"shk2":"shk";w.classList.add(c);setTimeout(()=>w.classList.remove(c),520)}
function fxPulse(id,cls,ms){const e=document.getElementById(id);if(!e||!e.classList)return;e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls);setTimeout(()=>e.classList.remove(cls),ms||450)}

/* ---------- answers ---------- */
const COMBO=[[3,"Heating up"],[5,"On fire"],[10,"Unstoppable"],[15,"Rampage"],[20,"Legendary"],[30,"Beyond legendary"]];
const comboOf=s=>(COMBO.find(c=>c[0]===s)||(s>30&&s%10===0?[s,"Beyond legendary"]:null));
on("answer",({q,r,ok})=>{if(r.nav||!fxOn())return;
  const lost=r._run||0;r._run=r.streak;const [x,y]=fxAt("o"+(ok||!q.pick.length?q.cs[0]:q.pick[0])),half=(r.rapid?r.limit:r.qlimit||14)/2,fast=q.secs<half,big=ok&&fast&&!!(q.exhibit||q.multi);
  if(ok){fxEl("pop "+(big?"crit":"good"),big?"Critical":fast?"Perfect":"Nice",x,y-26,900);if(r.rapid||r.fight||big||r.streak>=5)fxBurst(big?34:14,x,y);
    const c=comboOf(r.streak);if(c&&!r.fight)fxEl("call",`<b>${c[1]}</b><small>${r.streak} in a row</small>`,null,null,1300)}
  else{fxEl("pop miss",q.pick.length?"Miss":"Time's up",x,y-26,900);if(r.rapid||r.fight)fxShake(!q.pick.length||lost>=5);
    if(lost>=3&&!r.fight)fxEl("call lost",`<b>Run ended</b><small>${lost} in a row</small>`,null,null,1200);if(r.lives!=null&&!r.fight)fxPulse("app","hurt",400)}});
on("fever",v=>{bodyClass("fever",v);if(v)fxEl("call fev","<b>Fever</b><small>Double points until you miss</small>",null,null,1400)});
on("round:start",r=>{r._run=0;bodyClass("fever",false);if(r.rapid||r.fight||r.kind==="boss")fxEl("call intro"+(r.fight?" boss":""),r.fight?`<small>${esc(r.fight.name)}</small><b>Fight</b>`:`<small>${esc(r.name)}</small><b>Go</b>`,null,null,950)});
on("stop",()=>bodyClass("fever",false));

/* ---------- results: a rank for every round, stamped on the arcade ones ---------- */
const rankOf=pct=>({pct,rk:pct>=95?"S":pct>=85?"A":pct>=75?"B":pct>=60?"C":"D"});
const rankHtml=k=>`<span class="rank rk-${k.rk}" role="img" aria-label="Rank ${k.rk}">${k.rk}</span>`;
on("round:end",({r,n,pct})=>{if(r.kind==="practice"||!n)return;GFX.lastRank=rankOf(pct);if((r.rapid||r.kind==="boss")&&pct>=95&&n>=10)setTimeout(()=>fxBurst(90),300)});
on("results",()=>{const b=app.querySelector&&app.querySelector(".res .big");if(b)fxCount(b)});
function fxCount(el){if(!fxDom()||typeof requestAnimationFrame==="undefined")return;const txt=el.textContent||"",m=txt.match(/^\d[\d,]*/);if(!m)return;const to=+m[0].replace(/,/g,"");if(!(to>1))return;
  const post=txt.slice(m[0].length),t0=performance.now(),f=()=>{const p=Math.min(1,(performance.now()-t0)/700);el.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString("en-US")+post;if(p<1)requestAnimationFrame(f)};f()}
on("level",l=>{if(R&&R.nav&&!R.finished)return;const t=THEMES.find(x=>x.lvl===l);if(fxOn()){GFX.log.push("levelup");fxBurst(120);fxEl("lvup",`<small>Level up</small><b>${l}</b><span>${esc(level().name)}</span>${t?`<small>New theme: ${t.n}</small>`:""}`,null,null,2400)}else toast(`<b>Level ${l}</b> ${esc(level().name)}`,"level")});

/* ---------- a burst of cable colors ---------- */
const GB={cv:null,cx:null,parts:[],run:false},GB_COL=["#3ee6c4","#5aa9ff","#ffb547","#ff6b6b","#3ee68a","#c79bff"];
function fxCanvas(){if(GB.cx)return GB.cx;if(!document.body||!document.createElement||!document.body.appendChild)return null;const c=document.createElement("canvas");c.id="fxcv";if(!c.getContext)return null;document.body.appendChild(c);GB.cv=c;GB.cx=c.getContext("2d");return GB.cx}
function fxBurst(n,x,y){if(!fxDom()||typeof requestAnimationFrame==="undefined")return;const cx=fxCanvas();if(!cx)return;const W=GB.cv.width=window.innerWidth,H=GB.cv.height=window.innerHeight;x=x==null?W/2:x;y=y==null?H*.35:y;
  for(let i=0;i<(n||80);i++){const a=Math.random()*Math.PI*2,s=4+Math.random()*7;GB.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-4,r:3+Math.random()*4,c:pick(GB_COL),rot:Math.random()*6,vr:(Math.random()-.5)*.3,life:80+Math.random()*50})}
  if(!GB.run){GB.run=true;requestAnimationFrame(fxFrame)}}
function fxFrame(){const cx=GB.cx;cx.clearRect(0,0,GB.cv.width,GB.cv.height);GB.parts=GB.parts.filter(p=>p.life-->0);
  for(const p of GB.parts){p.vy+=.18;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;cx.save();cx.globalAlpha=Math.min(1,p.life/40);cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()}
  if(GB.parts.length)requestAnimationFrame(fxFrame);else{GB.run=false;cx.clearRect(0,0,GB.cv.width,GB.cv.height)}}
const confetti=(n,x,y)=>fxBurst(n||90,x,y);

/* ---------- background: a small network with packets on its way ---------- */
let BG=null;
function fxApplyBg(){try{const want=S.audio.bg!==false&&!calm;let c=document.getElementById("fxbg");
  if(!want){if(c&&c.remove)c.remove();if(BG){clearInterval(BG);BG=null}return}
  if(BG||!document.createElement||!document.body||!document.body.insertBefore)return;c=document.createElement("canvas");c.id="fxbg";const g=c.getContext&&c.getContext("2d");if(!g)return;document.body.insertBefore(c,document.body.firstChild);
  let W=0,H=0;const N=[],P=[];
  BG=setInterval(()=>{if(document.hidden||document.body.classList.contains("focus"))return;if(W!==window.innerWidth||H!==window.innerHeight){W=c.width=window.innerWidth;H=c.height=window.innerHeight}
    if(!N.length)for(let i=0;i<30;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4});
    const css=getComputedStyle(document.documentElement),acc=css.getPropertyValue("--accent").trim()||"#3ee6c4",pk=css.getPropertyValue("--amber").trim()||"#ffb547";g.clearRect(0,0,W,H);
    for(const n of N){n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1}
    g.lineWidth=1;g.strokeStyle=acc;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<150){g.globalAlpha=(1-d/150)*.13;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();if(Math.random()<.0015&&P.length<8)P.push({a,b,t:0})}}
    g.fillStyle=acc;g.globalAlpha=.3;for(const n of N){g.beginPath();g.arc(n.x,n.y,1.6,0,7);g.fill()}
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=.022;if(p.t>=1){P.splice(i,1);continue}g.fillStyle=pk;g.globalAlpha=.75;g.beginPath();g.arc(p.a.x+(p.b.x-p.a.x)*p.t,p.a.y+(p.b.y-p.a.y)*p.t,2.2,0,7);g.fill()}g.globalAlpha=1},60)}catch(e){}}
