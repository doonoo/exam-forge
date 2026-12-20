/* =====================================================================
   MUSIC PLAYER + SOUND EFFECTS from the Network+ game, for every exam.
   Player: Auto (by screen), Auto: Mix (energy-matched pools across all
   genres), shuffle all/chill/hype/rock/hip-hop/favorites, one track;
   no-repeat queue, ⏮ Previous, ❤️ favorites, playlist on/off per track,
   switch interval (time-based), "Now playing" toast, and a tempo boost
   during Rapid Fire Fever and when a boss is enraged.
   SFX: chimes that rise with your combo, wrong buzz, time-up, ticks,
   flips, level up, achievement, perfect, game over and button clicks.
   ===================================================================== */
{const D={fav:{},off:{},rot:2,announce:true,intense:true};for(const k in D)if(S.audio[k]===undefined)S.audio[k]=JSON.parse(JSON.stringify(D[k]));
  const _f=fresh;fresh=function(){const s=_f();Object.assign(s.audio,JSON.parse(JSON.stringify(D)));return s}}
const GENRE_NAMES={rock:"🎸 Rock",hiphop:"🎤 Hip-hop",electronic:"🎛️ Electronic",game:"🎮 Game",lofi:"☕ Lo-fi",ambient:"🌙 Ambient"};
const SCENE_MIX={home:["lofi","boombap","gfunk","rain","blues","synth"],study:["ambient","rain","lofi","blues","boombap"],round:["synth","chip","techno","rock","trap","trance","gfunk"],
  rapid:["dnb","dubstep","punk","techno","trance","chip"],boss:["epic","rock","dubstep","punk","trap"]};
MU.q={};MU.hist=[];MU.t0=0;
function muTempo(){if(S.audio.intense===false||typeof R==="undefined"||!R)return 1;if(R.fever)return 1.08;if(typeof GFX!=="undefined"&&GFX.boss&&GFX.boss.r===R&&!GFX.boss.dead&&GFX.boss.hp<=GFX.boss.max*.35)return 1.06;return 1}
function muPool(mode){const a=S.audio,sc=MU.scene,T=TRACKS,by=ids=>ids.map(id=>T.find(t=>t.id===id)).filter(Boolean);
  if(mode==="mix")return by(SCENE_MIX[sc]||SCENE_MIX.home);if(mode==="all")return T.slice();if(mode==="chill")return T.filter(t=>t.mood==="chill");if(mode==="hype")return T.filter(t=>t.mood==="hype");
  if(mode==="rock"||mode==="hiphop")return T.filter(t=>t.genre===mode);if(mode==="fav"){const f=T.filter(t=>a.fav[t.id]);return f.length?f:T.slice()}
  return sc==="boss"?by(["epic"]):sc==="rapid"?by(["chip","dnb","techno","dubstep","punk","trance"]):sc==="round"?by(["synth","chip","rain","rock","trap","techno"]):T.filter(t=>t.mood==="chill")}
function muQueueNext(key,pool){const ids=pool.map(t=>t.id);let q=MU.q[key];if(!q||q.some(id=>!ids.includes(id))||q.length===0){q=shuffle(ids.slice());if(MU.tr&&q.length>1&&q[0]===MU.tr.id)q.push(q.shift())}
  let id=q.shift();if(MU.tr&&id===MU.tr.id&&q.length){q.push(id);id=q.shift()}MU.q[key]=q;return TRACKS.find(t=>t.id===id)}
muChoose=function(){const a=S.audio;if(a.mode==="track")return TRACKS.find(t=>t.id===a.track)||TRACKS[0];let pool=muPool(a.mode);const on=pool.filter(t=>!a.off[t.id]);if(on.length)pool=on;
  return muQueueNext(a.mode+":"+(a.mode==="auto"||a.mode==="mix"?MU.scene:""),pool)};
muTick=function(){const c=MU.ctx,T=MU.tr;if(!c||!T)return;const dur=60/(T.bpm*muTempo())/4;while(MU.next<c.currentTime+.15){muStep(T,MU.next);MU.next+=dur;MU.step++;
  if(MU.step%16===0){MU.bar++;if(S.audio.mode!=="track"&&c.currentTime-MU.t0>=(S.audio.rot||2)*60){muPlay(muChoose(),true);return}}}};
{const _p=muPlay;muPlay=function(T,keep){const prev=MU.tr;_p(T,keep);if(!MU.ctx||MU.tr!==T)return;MU.t0=MU.ctx.currentTime;
  if(prev&&prev!==T&&!MU._back){MU.hist.push(prev.id);if(MU.hist.length>30)MU.hist.shift()}MU._back=false;
  if(prev!==T&&S.audio.announce!==false&&S.audio.on)toast(`🎵 Now playing: <b>${esc(T.n)}</b>`);muNow()}}
muScene=function(sc){if(MU.scene===sc)return;MU.scene=sc;const a=S.audio;if(!a.on)return;
  if(a.mode==="auto"){const T=muChoose();if(!MU.tr||T.mood!==MU.tr.mood||sc==="boss"||MU.tr.id==="epic")muPlay(T,true)}
  else if(a.mode==="mix"){const pool=muPool("mix");if(!MU.tr||!pool.includes(MU.tr))muPlay(muChoose(),true)}};
function muPrev(){const id=MU.hist.pop();const T=TRACKS.find(t=>t.id===id);if(!T)return;if(!S.audio.on){S.audio.on=true;save()}MU._back=true;muPlay(T,true);fxPanel()}
function muFav(id){S.audio.fav[id]=!S.audio.fav[id];if(!S.audio.fav[id])delete S.audio.fav[id];save();fxPanel()}
function muOff(id,on){if(on)delete S.audio.off[id];else S.audio.off[id]=1;save()}
fxPanel=function(){const a=S.audio,m=document.getElementById("modal");if(!m)return;const tg=(k,l)=>`<div class="lbf"><span class="lbl">${l}</span><button class="chip ${a[k]!==false&&a[k]?"on":""}" onclick="S.audio.${k}=!S.audio.${k};save();fxApplyBg();fxPanel()">${a[k]!==false&&a[k]?"On":"Off"}</button></div>`;
  const groups={};TRACKS.forEach(t=>(groups[t.genre||"other"]=groups[t.genre||"other"]||[]).push(t));const cur=MU.tr;
  m.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card lbscreen sndcard" style="max-width:460px;width:100%"><div class="sndhead"><h2 style="margin:0">🎵 Music &amp; effects</h2><button class="btn ghost" onclick="closeModal()">Done</button></div>
   <div class="row" style="margin-top:0"><button class="btn" onclick="muToggle()">${a.on?"⏸ Music off":"▶ Music on"}</button><button class="btn ghost" onclick="muPrev()" ${MU.hist.length?"":"disabled"}>⏮ Previous</button><button class="btn ghost" onclick="muNext()">⏭ Next track</button></div>
   <p class="sub mono" style="font-size:13px"><span id="munow">${cur?"♪ "+esc(cur.n):"Music off"}</span>${cur?` <button class="toggle" onclick="muFav('${cur.id}')">${a.fav[cur.id]?"♥ Favorited":"♡ Favorite this track"}</button>`:""}</p>
   <div class="lbf"><span class="lbl">Mode</span><select onchange="muSet('mode',this.value)">${[["auto","Auto (changes with what you're doing)"],["mix","🎲 Auto: Mix (every genre, matched to the screen)"],["all","Shuffle everything"],["chill","Shuffle chill"],["hype","Shuffle hype"],["rock","🎸 Shuffle rock"],["hiphop","🎤 Shuffle hip-hop"],["fav","❤️ Shuffle favorites"],["track","One track"]].map(([k,l])=>`<option value="${k}" ${a.mode===k?"selected":""}>${l}</option>`).join("")}</select></div>
   <div class="lbf"><span class="lbl">Track</span><select onchange="muSet('track',this.value)">${Object.entries(groups).map(([g,ts])=>`<optgroup label="${GENRE_NAMES[g]||g}">${ts.map(t=>`<option value="${t.id}" ${a.mode==="track"&&a.track===t.id?"selected":""}>${t.mood==="chill"?"😌":"🔥"} ${esc(t.n)}</option>`).join("")}</optgroup>`).join("")}</select></div>
   <div class="lbf"><span class="lbl">Switch tracks every</span><select onchange="S.audio.rot=+this.value;save()">${[[.5,"30 seconds"],[1,"1 minute"],[2,"2 minutes"],[4,"4 minutes"]].map(([v,l])=>`<option value="${v}" ${a.rot==v?"selected":""}>${l}</option>`).join("")}</select></div>
   <div class="lbf"><span class="lbl">Volume</span><input type="range" min="0" max="1" step="0.05" value="${a.vol}" oninput="muSet('vol',+this.value)"></div>
   ${tg("intense","Speed up in Fever and enraged boss fights")}${tg("announce","Show “Now playing” when the track changes")}
   <details style="margin:8px 0"><summary><b>Playlist</b> <span class="sub" style="font-size:12px">untick tracks to skip them in shuffle and auto modes; ♥ marks favorites</span></summary><div class="plgrid">${TRACKS.map(t=>`<label class="plrow"><input type="checkbox" ${a.off[t.id]?"":"checked"} onchange="muOff('${t.id}',this.checked)"> ${t.mood==="chill"?"😌":"🔥"} ${esc(t.n)} <button class="toggle" onclick="event.preventDefault();muFav('${t.id}')">${a.fav[t.id]?"♥":"♡"}</button></label>`).join("")}</div></details>
   ${tg("arcade","Arcade effects (pops, combos, Boss HP)")}${tg("shake","Screen shake on misses")}${tg("bg","Animated background")}
   <div class="lbf"><span class="lbl">Sound effects</span><button class="chip ${S.snd?"on":""}" onclick="S.snd=!S.snd;save();fxPanel()">${S.snd?"On":"Off"}</button></div>
   ${RM?`<p class="sub" style="font-size:12px">Your device asks for reduced motion, so shake and the moving background stay off.</p>`:""}
   <div class="row"><button class="btn ghost" onclick="closeModal()">Close</button></div></div></div>`};

/* ---------------- sound effects ---------------- */
let SFXC=null,SFX_TO=false;
function sfxTone(c,m,t,dur,o){const os=c.createOscillator(),g=c.createGain(),v=(o.vol||.1)*(S.audio.vol!=null?.4+S.audio.vol:1);os.type=o.type||"sine";os.frequency.setValueAtTime(o.f||440*Math.pow(2,(m-69)/12),t);if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.005));g.gain.setTargetAtTime(v*(o.sus!=null?o.sus:.6),t+(o.a||.005),dur*.3);g.gain.setTargetAtTime(0,t+dur,(o.r||Math.min(.3,dur))/3);
  let node=os;if(o.lp){const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=o.lp;os.connect(f);node=f}node.connect(g);g.connect(c.destination);os.start(t);os.stop(t+dur+.4)}
function sfxNoise(c,t,dur,f,vol){const b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*dur)),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=b;bp.type="bandpass";bp.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(bp);bp.connect(g);g.connect(c.destination);s.start(t);s.stop(t+dur+.05)}
sfx=function(k,lvl){if(!S.snd)return;try{if(!SFXC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;SFXC=new C()}const c=SFXC;if(c.state==="suspended"&&c.resume)c.resume();
  const t=c.currentTime+.01;lvl=Math.min(lvl!=null?lvl:(typeof R!=="undefined"&&R&&R.streak?Math.max(0,R.streak-1):0),12);const seq=(ns,gap,o)=>ns.forEach((m,i)=>sfxTone(c,m,t+i*gap,o.dur||.12,o));
  switch(k){case "click":sfxTone(c,84,t,.03,{type:"square",vol:.02,a:.001,sus:.3,r:.02});break;
   case "ok":case "correct":seq([72+lvl,76+lvl,79+lvl],.07,{type:"triangle",vol:.12,dur:.14,sus:.5});break;
   case "bad":case "wrong":if(k==="bad"&&SFX_TO){SFX_TO=false;return sfx("timeout")}sfxTone(c,0,t,.28,{type:"sawtooth",f:220,slide:95,vol:.08,lp:900,sus:.8});sfxTone(c,0,t,.28,{type:"square",f:110,slide:60,vol:.04,lp:600});break;
   case "timeout":seq([69,65,60],.11,{type:"square",vol:.06,dur:.1,lp:1500});break;
   case "tick":sfxTone(c,96,t,.03,{type:"sine",vol:.06,a:.001,sus:.2,r:.02});break;
   case "flip":sfxNoise(c,t,.12,3000,.05);break;
   case "level":case "levelup":seq([60,64,67,72,76,79,84],.06,{type:"triangle",vol:.11,dur:.16});[72,76,79].forEach(m=>sfxTone(c,m,t+.45,.6,{type:"square",vol:.03,a:.01,sus:.6,r:.4}));break;
   case "achieve":seq([67,72,76],.09,{type:"square",vol:.05,dur:.12,lp:3000});[79,84].forEach((m,i)=>sfxTone(c,m,t+.3+i*.02,.5,{type:"triangle",vol:.1,sus:.6,r:.4}));break;
   case "perfect":seq([72,76,79,84,79,84,88],.07,{type:"triangle",vol:.1,dur:.14});break;
   case "gameover":seq([67,63,60,55],.18,{type:"square",vol:.05,dur:.2,lp:1200});break;
   default:sfxTone(c,76,t,.08,{type:"sine",vol:.05})}}catch(e){}};
try{document.addEventListener&&document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest(".btn,.mode,.scen,.chipt,.back,.toggle,.daily");if(b&&!b.disabled)sfx("click")},true)}catch(e){}
{const _aw=award;award=function(id){const had=S.ach[id];_aw(id);if(!had&&S.ach[id])sfx("achieve")}}
{const _er=finishRound;finishRound=function(t){const r=R;_er(t);if(!r)return;if(r.lives!=null&&r.lives<=0)setTimeout(()=>sfx("gameover"),300);
  else if(r.qs&&r.qs.length>=10&&r.qs.every(q=>q.ok||(q.pbq&&q.credit===1)))setTimeout(()=>sfx("perfect"),250)}}
{const _g=grade;grade=function(q,picks){SFX_TO=!(picks&&picks.length);try{return _g(q,picks)}finally{SFX_TO=false}}}
