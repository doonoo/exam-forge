/* =====================================================================
   FX — offline music (Web Audio sequencer; engine/music.js supplies 16 tracks; scene-based auto
   mode, shuffle) and arcade effects (hit pops, streak callouts, screen
   shake, Boss HP bar with enrage, round intros, rank stamps, confetti,
   animated background). Everything is optional, respects
   prefers-reduced-motion, and degrades silently when an API is missing.
   ===================================================================== */
if(!S.audio)S.audio={on:false,vol:.5,mode:"auto",track:"",fx:true,arcade:true,shake:true,bg:true};
const _freshFx=fresh;fresh=function(){return Object.assign(_freshFx(),{audio:{on:false,vol:.5,mode:"auto",track:"",fx:true,arcade:true,shake:true,bg:true}})};
const RM=(()=>{try{return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}})();
const N2F=n=>440*Math.pow(2,(n-69)/12);
/* bpm, root (MIDI), scale, chord degrees, drum style, lead wave, mood */
const TRACKS=[
 {id:"lofi",n:"Lo-fi Study",mood:"chill",bpm:78,root:57,sc:[0,2,3,5,7,8,10],ch:[0,5,3,4],dr:"lofi",lead:"triangle",pad:"sine",swing:.12},
 {id:"focus",n:"Focus Ambient",mood:"chill",bpm:64,root:52,sc:[0,2,4,7,9],ch:[0,3,4,2],dr:"none",lead:"sine",pad:"triangle",swing:0},
 {id:"rain",n:"Piano Rain",mood:"chill",bpm:72,root:60,sc:[0,2,4,5,7,9,11],ch:[0,5,3,4],dr:"soft",lead:"triangle",pad:"sine",swing:.08},
 {id:"synth",n:"Synthwave Drive",mood:"hype",bpm:108,root:50,sc:[0,2,3,5,7,8,10],ch:[0,5,2,6],dr:"four",lead:"sawtooth",pad:"sawtooth",swing:0},
 {id:"chip",n:"Chiptune Quest",mood:"hype",bpm:140,root:60,sc:[0,2,4,5,7,9,11],ch:[0,3,4,0],dr:"chip",lead:"square",pad:"square",swing:0},
 {id:"techno",n:"Techno Pulse",mood:"hype",bpm:126,root:45,sc:[0,3,5,7,10],ch:[0,0,3,4],dr:"four",lead:"square",pad:"sawtooth",swing:0},
 {id:"dnb",n:"Drum & Bass Rush",mood:"hype",bpm:172,root:48,sc:[0,2,3,5,7,8,10],ch:[0,5,3,6],dr:"dnb",lead:"sawtooth",pad:"triangle",swing:0},
 {id:"boss",n:"Boss Battle Epic",mood:"hype",bpm:150,root:45,sc:[0,1,3,5,7,8,10],ch:[0,1,5,4],dr:"boss",lead:"sawtooth",pad:"sawtooth",swing:0}];
const DRUMS={none:["","",""],lofi:["x.....x...x.....","....x.......x...","..x...x...x...x."],soft:["x.......x.......","....x.......x...","x.x.x.x.x.x.x.x."],
 four:["x...x...x...x...","....x.......x...","..x...x...x...x."],chip:["x...x...x...x.x.","....x.......x...","xxxxxxxxxxxxxxxx"],
 dnb:["x.........x.....","....x.......x..x","x.x.x.x.x.x.x.x."],boss:["x.x.x...x.x.x.x.","....x.......x...","x.x.x.x.x.x.x.x."]};
const MU={ctx:null,master:null,timer:null,tr:null,step:0,next:0,bar:0,rnd:Math.random,scene:"home",noise:null};
function muCtx(){if(MU.ctx)return MU.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{MU.ctx=new AC();MU.master=MU.ctx.createGain();MU.master.gain.value=S.audio.vol*.5;MU.master.connect(MU.ctx.destination);
  const b=MU.ctx.createBuffer(1,MU.ctx.sampleRate*.5,MU.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MU.noise=b}catch(e){MU.ctx=null}return MU.ctx}
function tone(t,f,dur,type,vol,dest){const c=MU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(dest||MU.master);o.start(t);o.stop(t+dur+.05)}
function hit(t,kind){const c=MU.ctx;if(kind==="k"){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(MU.master);o.start(t);o.stop(t+.3);return}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=MU.noise;f.type=kind==="h"?"highpass":"bandpass";f.frequency.value=kind==="h"?7000:1800;g.gain.setValueAtTime(kind==="h"?.12:.35,t);g.gain.exponentialRampToValueAtTime(.001,t+(kind==="h"?.05:.15));s.connect(f);f.connect(g);g.connect(MU.master);s.start(t);s.stop(t+.2)}
function noteOf(T,deg,oct){const n=T.sc.length,o=Math.floor(deg/n);return T.root+12*(oct+o)+T.sc[((deg%n)+n)%n]}
function muStep(T,t){const st=MU.step%16,sx=st%2?T.swing*(60/T.bpm/4):0,tt=t+sx,deg=T.ch[MU.bar%T.ch.length],dr=DRUMS[T.dr];
  if(dr[0][st]==="x")hit(tt,"k");if(dr[1][st]==="x")hit(tt,"s");if(dr[2][st]==="x")hit(tt,"h");
  const spb=60/T.bpm;if(st===0){[0,2,4].forEach(k=>tone(tt,N2F(noteOf(T,deg+k,0)),spb*4,T.pad,T.mood==="chill"?.05:.035))}
  if(st%4===0||(T.mood==="hype"&&st%2===0))tone(tt,N2F(noteOf(T,deg,-1)),spb*(T.mood==="chill"?1:.45),T.mood==="chill"?"sine":"triangle",.16);
  const dens=T.mood==="chill"?.28:.55;if(MU.rnd()<dens){const k=[0,2,4,7][Math.floor(MU.rnd()*4)];tone(tt,N2F(noteOf(T,deg+k,1)),spb*(T.mood==="chill"?.9:.3),T.lead,T.lead==="sine"||T.lead==="triangle"?.07:.035)}}
function muTick(){const c=MU.ctx,T=MU.tr;if(!c||!T)return;const dur=60/T.bpm/4;while(MU.next<c.currentTime+.15){muStep(T,MU.next);MU.next+=dur;MU.step++;if(MU.step%16===0){MU.bar++;if(MU.bar%32===0&&S.audio.mode!=="track")muPlay(muChoose(),true)}}}
function muChoose(){const a=S.audio,sc=MU.scene;if(a.mode==="track")return TRACKS.find(t=>t.id===a.track)||TRACKS[0];const pool=a.mode==="chill"?TRACKS.filter(t=>t.mood==="chill"):a.mode==="hype"?TRACKS.filter(t=>t.mood==="hype"):a.mode==="all"?TRACKS
  :sc==="boss"?[TRACKS.find(t=>t.id==="epic"||t.id==="boss")||TRACKS[0]]:sc==="rapid"?TRACKS.filter(t=>["chip","dnb","techno","dubstep","punk","trance"].includes(t.id)):sc==="round"?TRACKS.filter(t=>["synth","chip","rain","rock","trap","techno"].includes(t.id)):TRACKS.filter(t=>t.mood==="chill");
  const others=pool.filter(t=>t!==MU.tr);return pick(others.length?others:pool)}
function muPlay(T,keep){if(!S.audio.on||!muCtx())return;if(MU.ctx.state==="suspended"&&MU.ctx.resume)MU.ctx.resume();if(MU.tr===T&&keep!==true&&MU.timer)return;MU.tr=T;MU.step=0;MU.bar=0;MU.next=MU.ctx.currentTime+.08;let h=0;for(const ch of T.id)h=h*31+ch.charCodeAt(0);MU.rnd=seeded(T.id+Date.now()%997);
  if(!MU.timer)MU.timer=setInterval(muTick,40);muNow()}
function muStop(){if(MU.timer){clearInterval(MU.timer);MU.timer=null}MU.tr=null;muNow()}
function muScene(sc){if(MU.scene===sc)return;MU.scene=sc;if(S.audio.on&&S.audio.mode==="auto"){const T=muChoose();if(!MU.tr||T.mood!==MU.tr.mood||sc==="boss"||MU.tr.id==="boss"||MU.tr.id==="epic")muPlay(T,true)}}
function muNow(){const el=document.getElementById("munow");if(el)el.textContent=MU.tr?"♪ "+MU.tr.n:"Music off"}
function muToggle(){S.audio.on=!S.audio.on;save();if(S.audio.on)muPlay(muChoose(),true);else muStop();fxPanel()}
function muNext(){if(!S.audio.on){S.audio.on=true;save()}muPlay(muChoose(),true);fxPanel()}
function muSet(k,v){S.audio[k]=v;if(k==="vol"&&MU.master)MU.master.gain.value=v*.5;if(k==="track"){S.audio.mode="track"}save();if((k==="mode"||k==="track")&&S.audio.on)muPlay(muChoose(),true);if(k!=="vol")fxPanel()}
function fxPanel(){const a=S.audio,m=document.getElementById("modal");if(!m)return;const tg=(k,l)=>`<div class="lbf"><span class="lbl">${l}</span><button class="chip ${a[k]?"on":""}" onclick="S.audio.${k}=!S.audio.${k};save();fxApplyBg();fxPanel()">${a[k]?"On":"Off"}</button></div>`;
  m.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card lbscreen" style="max-width:420px;width:100%"><h2 style="margin-top:0">🎵 Music &amp; effects</h2>
   <div class="row" style="margin-top:0"><button class="btn" onclick="muToggle()">${a.on?"⏸ Music off":"▶ Music on"}</button><button class="btn ghost" onclick="muNext()">⏭ Next track</button></div><p class="sub mono" id="munow" style="font-size:13px">${MU.tr?"♪ "+MU.tr.n:"Music off"}</p>
   <div class="lbf"><span class="lbl">Mode</span><select onchange="muSet('mode',this.value)">${[["auto","Auto (changes with what you're doing)"],["all","Shuffle all"],["chill","Shuffle chill"],["hype","Shuffle hype"],["track","One track"]].map(([k,l])=>`<option value="${k}" ${a.mode===k?"selected":""}>${l}</option>`).join("")}</select></div>
   <div class="lbf"><span class="lbl">Track</span><select onchange="muSet('track',this.value)">${TRACKS.map(t=>`<option value="${t.id}" ${a.mode==="track"&&a.track===t.id?"selected":""}>${t.mood==="chill"?"🌙":"🔥"} ${esc(t.n)}</option>`).join("")}</select></div>
   <div class="lbf"><span class="lbl">Volume</span><input type="range" min="0" max="1" step="0.05" value="${a.vol}" oninput="muSet('vol',+this.value)"></div>
   ${tg("arcade","Arcade effects (pops, combos, Boss HP)")}${tg("shake","Screen shake on misses")}${tg("bg","Animated background")}
   <div class="lbf"><span class="lbl">Sound effects</span><button class="chip ${S.snd?"on":""}" onclick="S.snd=!S.snd;save();fxPanel()">${S.snd?"On":"Off"}</button></div>
   ${RM?`<p class="sub" style="font-size:12px">Your device asks for reduced motion, so shake and the moving background stay off.</p>`:""}
   <div class="row"><button class="btn ghost" onclick="closeModal()">Close</button></div></div></div>`}

/* ---------------- arcade effects ---------------- */
let PTR={x:null,y:null};try{document.addEventListener&&document.addEventListener("pointerdown",e=>{PTR={x:e.clientX,y:e.clientY}},true)}catch(e){}
function fxLayer(){try{let l=document.getElementById("fxl");if(!l&&document.createElement&&document.body&&document.body.appendChild){l=document.createElement("div");l.id="fxl";document.body.appendChild(l)}return l&&typeof l.appendChild==="function"?l:null}catch(e){return null}}
function fxPop(txt,cls,x,y){if(!S.audio.arcade)return;const l=fxLayer();if(!l||!document.createElement)return;const d=document.createElement("div");d.className="fxpop "+(cls||"");d.textContent=txt;
  const W=window.innerWidth||400,H=window.innerHeight||800;d.style.left=(x!=null?x:W/2)+"px";d.style.top=(y!=null?y:H*.4)+"px";l.appendChild(d);setTimeout(()=>{if(d.remove)d.remove()},1100)}
function fxShake(){if(!S.audio.shake||RM)return;const w=document.querySelector(".wrap");if(!w||!w.classList)return;w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake");setTimeout(()=>w.classList.remove("shake"),420)}
function fxConfetti(){if(!S.audio.arcade||RM)return;const l=fxLayer();if(!l||!document.createElement)return;const cols=["#3ee6c4","#7cc4ff","#ffcc66","#ff6b8a","#a78bfa"];
  for(let i=0;i<60;i++){const d=document.createElement("i");d.className="cf";d.style.left=Math.random()*100+"vw";d.style.background=cols[i%cols.length];d.style.animationDelay=Math.random()*.6+"s";d.style.transform=`rotate(${Math.random()*360}deg)`;l.appendChild(d);setTimeout(()=>{if(d.remove)d.remove()},3200)}}
function fxBanner(txt,cls){if(!S.audio.arcade)return;const l=fxLayer();if(!l||!document.createElement)return;const d=document.createElement("div");d.className="fxban "+(cls||"");d.textContent=txt;l.appendChild(d);setTimeout(()=>{if(d.remove)d.remove()},1300)}
const CALLS={3:"COMBO x3",5:"ON FIRE! x5",10:"UNSTOPPABLE x10",15:"LEGENDARY x15",20:"GODLIKE x20",30:"NETWORK DEITY x30"};
const TAUNTS=["Is that all you've got?","My packets are faster than you!","You'll never pass this domain!","I've seen better answers from a toaster.","Come on, hit me with your best shot!"];
const BHP=()=>R&&R.kind==="boss"&&S.audio.arcade?R:null;
const _launchFx=launch;launch=function(o,qs){_launchFx(o,qs);if(!R)return;muScene(R.kind==="boss"?"boss":R.rapid?"rapid":"round");
  if(R.kind==="boss"){fxBanner("FIGHT!","boss")}else if(R.rapid||R.kind==="daily"||R.kind==="mock")fxBanner(R.kind==="mock"?"EXAM START":"GO!")};
const _showQFx=showQ;showQ=function(){_showQFx();const B=BHP();if(B&&B.bhp==null){B.bhp=100;B.bmax=100}if(B&&!B.nav&&app.innerHTML.indexOf('class="bosshp"')<0){const p=Math.max(0,Math.round(B.bhp/B.bmax*100));
  app.innerHTML=app.innerHTML.replace('<div class="prompt">',`<div class="bosshp ${p<=30?"enrage":""}"><span>👾 ${p<=30?"ENRAGED ":""}BOSS</span><div class="bar"><i style="width:${p}%"></i></div><span class="mono">${p}%</span></div><div class="prompt">`)}};
const _gradeFx=grade;grade=function(q,picks){_gradeFx(q,picks);if(!R)return;const fast=q.t0?Date.now()-q.t0:null;
  if(q.ok){const lbl=R.rapid&&fast!=null&&fast<R.limit*300?"PERFECT!":R.streak>=5?"GREAT!":"NICE!";fxPop(lbl,"ok",PTR.x,PTR.y);if(CALLS[R.streak])fxBanner(CALLS[R.streak],"combo")}
  else{fxPop(picks.length?"MISS":"TIME!","bad",PTR.x,PTR.y);fxShake()}
  const B=BHP();if(B){const dmg=Math.round(100/Math.max(1,B.qs.length)*(q.ok?1:0));const was=B.bhp;B.bhp=Math.max(0,B.bhp-dmg);if(!q.ok&&Math.random()<.6)fxPop(pick(TAUNTS),"taunt");if(was>30&&B.bhp<=30&&B.bhp>0)fxBanner("BOSS ENRAGED!","boss");if(B.bhp===0&&was>0)fxBanner("K.O.!","boss")}};
const _endRoundFx=endRound;endRound=function(){const r=R;_endRoundFx();if(!r||!R)return;muScene("home");const qs=r.qs.filter(q=>q.answered||r.nav);if(!qs.length)return;
  const ok=qs.reduce((t,q)=>t+(q.pbq?(q.credit||0):q.ok?1:0),0),p=Math.round(ok/qs.length*100),stars=p>=90?3:p>=75?2:p>=50?1:0,rank=p>=95?"S":p>=85?"A":p>=70?"B":p>=55?"C":"D";
  if(!r.rapid||r.kind!=="sprint"){app.innerHTML=app.innerHTML.replace('<div class="card" style="text-align:center">',`<div class="card" style="text-align:center"><div class="stamp r${rank}">${rank}</div><div class="stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div>`)}
  if(p>=80)fxConfetti()};
const _homeFx=home;home=function(){_homeFx();muScene("home");app.innerHTML=app.innerHTML.replace('<button class="btn ghost" onclick="themeScreen()">🎨 Themes</button>','<button class="btn ghost" onclick="themeScreen()">🎨 Themes</button><button class="btn ghost" onclick="fxPanel()">🎵 Music &amp; FX</button>')};
const _studyObjFx=studyObj;studyObj=function(o){_studyObjFx(o);muScene("study")};

/* ---------------- animated background ---------------- */
let BG=null;
function fxApplyBg(){const on=S.audio.bg&&!RM;let c=document.getElementById("fxbg");if(!on){if(c&&c.remove)c.remove();if(BG){clearInterval(BG);BG=null}return}
  if(c||!document.createElement||!document.body||!document.body.insertBefore)return;c=document.createElement("canvas");c.id="fxbg";document.body.insertBefore(c,document.body.firstChild);const g=c.getContext&&c.getContext("2d");if(!g)return;
  const pts=Array.from({length:38},()=>({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.0006,vy:(Math.random()-.5)*.0006}));
  BG=setInterval(()=>{if(document.hidden)return;const W=c.width=window.innerWidth,H=c.height=window.innerHeight;g.clearRect(0,0,W,H);const col=(getComputedStyle(document.documentElement).getPropertyValue("--accent")||"#3ee6c4").trim();g.strokeStyle=col;g.fillStyle=col;
   pts.forEach(p=>{p.x=(p.x+p.vx+1)%1;p.y=(p.y+p.vy+1)%1});for(let i=0;i<pts.length;i++){const a=pts[i];g.globalAlpha=.35;g.beginPath();g.arc(a.x*W,a.y*H,1.6,0,7);g.fill();for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);if(d<120){g.globalAlpha=(1-d/120)*.18;g.beginPath();g.moveTo(a.x*W,a.y*H);g.lineTo(b.x*W,b.y*H);g.stroke()}}}},50)}
try{fxApplyBg()}catch(e){}
/* music can only start after a tap: resume on the first gesture if it was left on */
try{document.addEventListener&&document.addEventListener("pointerdown",function once(){document.removeEventListener("pointerdown",once,true);if(S.audio.on&&!MU.timer)muPlay(muChoose(),true)},true)}catch(e){}
