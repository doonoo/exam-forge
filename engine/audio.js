/* =====================================================================
   SOUND — the music player and the sound effects. Everything is made with
   Web Audio while it plays, so there are no files to load and it works
   offline. The 16 tracks themselves are in engine/music.js.
   Auto picks music that fits the screen: calm to read, faster to play.
   ===================================================================== */
const TRACKS=[];   /* {id, n, bpm, mood: chill|hype, genre, play(step, time, stepLength)} */
const MU={ctx:null,master:null,timer:null,tr:null,step:0,next:0,bar:0,scene:"home",q:{},hist:[],t0:0,back:false};
const GENRE_NAMES={rock:"Rock",hiphop:"Hip-hop",electronic:"Electronic",game:"Game",lofi:"Lo-fi",ambient:"Ambient"};
const SCENE_MIX={home:["lofi","boombap","gfunk","rain","blues","synth"],study:["ambient","rain","lofi","blues","boombap"],exam:["ambient","rain","lofi"],round:["synth","chip","techno","rock","trap","trance","gfunk"],
  rapid:["dnb","dubstep","punk","techno","trance","chip"],boss:["epic","rock","dubstep","punk","trap"]};
const MU_MODES=[["auto","Auto","Fits what you're doing"],["mix","Auto mix","Every genre, matched to the screen"],["all","Shuffle all",""],["chill","Shuffle calm",""],["hype","Shuffle fast",""],["rock","Shuffle rock",""],["hiphop","Shuffle hip-hop",""],["fav","Shuffle favorites",""],["track","One track",""]];

/* ---------- playing ---------- */
function muCtx(){if(MU.ctx)return MU.ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{MU.ctx=new C();MU.master=MU.ctx.createGain();MU.master.gain.value=S.audio.vol*.5;MU.master.connect(MU.ctx.destination)}catch(e){MU.ctx=null}return MU.ctx}
/* a little faster in Fever and when a boss is nearly down */
function muTempo(){if(S.audio.intense===false||!R)return 1;if(R.fever)return 1.08;if(R.fight&&!R.fight.dead&&R.fight.hp<=R.fight.max*.35)return 1.06;return 1}
function muStep(T,t){try{T.play(MU.step,t,60/(T.bpm*muTempo())/4)}catch(e){}}
function muTick(){const c=MU.ctx,T=MU.tr;if(!c||!T)return;const dur=60/(T.bpm*muTempo())/4;
  while(MU.next<c.currentTime+.15){muStep(T,MU.next);MU.next+=dur;MU.step++;
    if(MU.step%16===0){MU.bar++;if(S.audio.mode!=="track"&&c.currentTime-MU.t0>=(S.audio.rot||2)*60){muPlay(muChoose(),true);return}}}}
function muPool(mode){const a=S.audio,sc=MU.scene,T=TRACKS,by=ids=>ids.map(id=>T.find(t=>t.id===id)).filter(Boolean);
  if(mode==="mix")return by(SCENE_MIX[sc]||SCENE_MIX.home);if(mode==="all")return T.slice();if(mode==="chill"||mode==="hype")return T.filter(t=>t.mood===mode);
  if(mode==="rock"||mode==="hiphop")return T.filter(t=>t.genre===mode);if(mode==="fav"){const f=T.filter(t=>a.fav[t.id]);return f.length?f:T.slice()}
  return sc==="boss"?by(["epic"]):sc==="rapid"?by(["chip","dnb","techno","dubstep","punk","trance"]):sc==="round"?by(["synth","chip","rain","rock","trap","techno"]):sc==="exam"?by(["ambient","rain","lofi"]):T.filter(t=>t.mood==="chill")}
/* every track of a pool once before any comes back */
function muQueueNext(key,pool){const ids=pool.map(t=>t.id);let q=MU.q[key];if(!q||!q.length||q.some(id=>!ids.includes(id))){q=shuffle(ids);if(MU.tr&&q.length>1&&q[0]===MU.tr.id)q.push(q.shift())}
  let id=q.shift();if(MU.tr&&id===MU.tr.id&&q.length){q.push(id);id=q.shift()}MU.q[key]=q;return TRACKS.find(t=>t.id===id)}
function muChoose(){const a=S.audio;if(a.mode==="track")return TRACKS.find(t=>t.id===a.track)||TRACKS[0];
  let pool=muPool(a.mode);const on=pool.filter(t=>!a.off[t.id]);if(on.length)pool=on;return muQueueNext(a.mode+":"+(a.mode==="auto"||a.mode==="mix"?MU.scene:""),pool)}
function muPlay(T,again){if(!T||!S.audio.on||!muCtx())return;if(MU.ctx.state==="suspended"&&MU.ctx.resume)MU.ctx.resume();if(MU.tr===T&&!again&&MU.timer)return;
  const prev=MU.tr;MU.tr=T;MU.step=0;MU.bar=0;MU.next=MU.ctx.currentTime+.08;MU.t0=MU.ctx.currentTime;if(!MU.timer)MU.timer=setInterval(muTick,40);
  if(prev&&prev!==T&&!MU.back){MU.hist.push(prev.id);if(MU.hist.length>30)MU.hist.shift()}MU.back=false;
  if(prev!==T&&S.audio.announce!==false)toast(`Now playing: <b>${esc(T.n)}</b>`,"music")}
function muStop(){if(MU.timer){clearInterval(MU.timer);MU.timer=null}MU.tr=null}
function muScene(sc){if(MU.scene===sc)return;MU.scene=sc;const a=S.audio;if(!a.on)return;
  if(a.mode==="auto"){const T=muChoose();if(!MU.tr||T.mood!==MU.tr.mood||sc==="boss"||MU.tr.id==="epic")muPlay(T,true)}
  else if(a.mode==="mix"){const pool=muPool("mix");if(!MU.tr||!pool.includes(MU.tr))muPlay(muChoose(),true)}}

/* ---------- the player ---------- */
const fxOpen=()=>{const m=document.getElementById("modal");return !!(m&&m.innerHTML&&m.innerHTML.includes("munow"))};
const fxRedraw=()=>{if(fxOpen())fxPanel()};
function muToggle(){S.audio.on=!S.audio.on;save();if(S.audio.on)muPlay(muChoose(),true);else muStop();fxRedraw()}
function muNext(){if(!S.audio.on){S.audio.on=true;save()}if(S.audio.mode==="track"&&TRACKS.length){const i=TRACKS.findIndex(t=>t.id===S.audio.track);S.audio.track=TRACKS[(i+1)%TRACKS.length].id;save()}muPlay(muChoose(),true);fxRedraw()}
function muPrev(){const id=MU.hist.pop(),T=TRACKS.find(t=>t.id===id);if(!T)return;S.audio.on=true;if(S.audio.mode==="track")S.audio.track=id;save();MU.back=true;muPlay(T,true);fxRedraw()}
function muSet(k,v){S.audio[k]=v;if(k==="vol"&&MU.master)MU.master.gain.value=v*.5;if(k==="track")S.audio.mode="track";save();if((k==="mode"||k==="track")&&S.audio.on)muPlay(muChoose(),true);if(k!=="vol")fxRedraw()}
/* letting go of the slider plays a sound at the new volume; all the way down is off */
function fxVolume(v){S.snd=v>0;if(v>0)S.audio.fxv=v;save();sfx("ok",0);fxRedraw()}
const fxGain=()=>(S.audio.fxv==null?.6:S.audio.fxv)*1.5;
function muPickTrack(id){S.audio.on=true;muSet("track",id)}
function muFav(id){if(S.audio.fav[id])delete S.audio.fav[id];else S.audio.fav[id]=1;save();fxRedraw()}
function muOff(id,on){if(on)delete S.audio.off[id];else S.audio.off[id]=1;save();fxRedraw()}
const audioSet=k=>`S.audio.${k}=S.audio.${k}===false;save();fxApplyBg();if(fxOpen())fxPanel();else settingsScreen(true)`;
function fxPanel(){const a=S.audio,c=MU.tr,rows=TRACKS.map(t=>`<div class="trk ${c===t?"now":""}"><button class="trk-p" onclick="muPickTrack('${t.id}')"><b>${esc(t.n)}</b><small>${GENRE_NAMES[t.genre]||(t.mood==="chill"?"Calm":"Fast")}, ${t.bpm} BPM</small></button>
    <button class="ib ${a.fav[t.id]?"on":""}" onclick="muFav('${t.id}')" aria-pressed="${!!a.fav[t.id]}" aria-label="Favorite ${esc(t.n)}">${ic("heart")}</button><button class="ib ${a.off[t.id]?"":"on"}" onclick="muOff('${t.id}',${!!a.off[t.id]})" aria-pressed="${!a.off[t.id]}" aria-label="Play ${esc(t.n)} in shuffle">${ic(a.off[t.id]?"x":"check")}</button></div>`).join("");
  sheet("Music and sound",`<div class="nowp ${c?"on":""}"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span id="munow"><b>${c?esc(c.n):"Music is off"}</b><small>${c?`${GENRE_NAMES[c.genre]||""} ${c.bpm} BPM`:"16 tracks, made in your browser, no download"}</small></span></div>
   <div class="row mid"><button class="btn ghost" onclick="muPrev()" ${MU.hist.length?"":"disabled"}>Previous</button><button class="btn" onclick="muToggle()">${a.on?"Stop":"Play"}</button><button class="btn ghost" onclick="muNext()">Next</button></div>
   <label class="vol"><span>Music</span><input type="range" min="0" max="1" step="0.05" value="${a.vol}" aria-label="Music volume" oninput="muSet('vol',+this.value)"></label>
   <label class="vol"><span>Effects</span><input type="range" min="0" max="1" step="0.05" value="${S.snd?a.fxv:0}" aria-label="Effects volume" onchange="fxVolume(+this.value)"></label>
   <p class="lbl2">What to play</p>${chipSet(MU_MODES.map(([k,l])=>[k,l]),k=>a.mode===k,k=>`muSet('mode','${k}')`)}
   ${a.mode==="track"?"":`<p class="lbl2">Change track every</p>${seg("Change track every",[[.5,"30 s"],[1,"1 min"],[2,"2 min"],[4,"4 min"]],a.rot,v=>`muSet('rot',${v})`)}`}
   <details class="fold"><summary>Playlist</summary><p class="note">Tap a track to play only that one. The heart marks favorites, the check keeps it in the shuffle.</p><div class="trks">${rows}</div></details>
   <p class="lbl2">Sound and effects</p><div class="sws">${soundSwitches()}</div>`,null,"wide")}
const soundSwitches=()=>swToggle(S.snd,"S.snd=!S.snd;save();if(fxOpen())fxPanel();else settingsScreen(true)","Sound effects","Right, wrong, countdown and level-up")+swToggle(S.audio.intense!==false,audioSet("intense"),"Faster music under pressure","In Fever and when a boss is nearly beaten")+swToggle(S.audio.announce!==false,audioSet("announce"),"Show the track name when it changes")
  +swToggle(S.audio.arcade!==false&&S.audio.fx!==false,`S.audio.fx=true;${audioSet("arcade")}`,"Arcade effects","Hit pops, combos and rank stamps")+swToggle(S.audio.shake!==false,audioSet("shake"),"Shake on a miss")+swToggle(S.audio.bg!==false,audioSet("bg"),"Moving background")
  +(calm?`<p class="note">Your device asks for less motion, so shake, bursts and the moving background stay off.</p>`:"");

/* ---------- sound effects ---------- */
let SFXC=null;
function sfxTone(c,m,t,dur,o){const os=c.createOscillator(),g=c.createGain(),v=(o.vol||.1)*fxGain();os.type=o.type||"sine";os.frequency.setValueAtTime(o.f||440*Math.pow(2,(m-69)/12),t);if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.005));g.gain.setTargetAtTime(v*(o.sus!=null?o.sus:.6),t+(o.a||.005),dur*.3);g.gain.setTargetAtTime(0,t+dur,(o.r||Math.min(.3,dur))/3);
  let node=os;if(o.lp){const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=o.lp;os.connect(f);node=f}node.connect(g);g.connect(c.destination);os.start(t);os.stop(t+dur+.4)}
function sfxNoise(c,t,dur,f,vol){const b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*dur)),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=b;bp.type="bandpass";bp.frequency.value=f;g.gain.setValueAtTime(vol*fxGain(),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(bp);bp.connect(g);g.connect(c.destination);s.start(t);s.stop(t+dur+.05)}
/* right answers climb the scale with your run */
function sfx(k,lvl){if(!S.snd)return;try{if(!SFXC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;SFXC=new C()}const c=SFXC;if(c.state==="suspended"&&c.resume)c.resume();
  const t=c.currentTime+.01;lvl=Math.min(lvl!=null?lvl:(R&&R.streak?Math.max(0,R.streak-1):0),12);const seq=(ns,gap,o)=>ns.forEach((m,i)=>sfxTone(c,m,t+i*gap,o.dur||.12,o));
  switch(k){case "click":sfxTone(c,84,t,.03,{type:"square",vol:.02,a:.001,sus:.3,r:.02});break;
   case "ok":seq([72+lvl,76+lvl,79+lvl],.07,{type:"triangle",vol:.12,dur:.14,sus:.5});break;
   case "bad":sfxTone(c,0,t,.28,{type:"sawtooth",f:220,slide:95,vol:.08,lp:900,sus:.8});sfxTone(c,0,t,.28,{type:"square",f:110,slide:60,vol:.04,lp:600});break;
   case "timeout":seq([69,65,60],.11,{type:"square",vol:.06,dur:.1,lp:1500});break;
   case "tick":sfxTone(c,96,t,.03,{type:"sine",vol:.06,a:.001,sus:.2,r:.02});break;
   case "flip":sfxNoise(c,t,.12,3000,.05);break;
   case "hit":sfxNoise(c,t,.16,420,.22);sfxTone(c,0,t,.16,{type:"square",f:150,slide:55,vol:.07,lp:900});break;
   case "hurt":sfxNoise(c,t,.22,900,.12);sfxTone(c,0,t,.3,{type:"sawtooth",f:180,slide:60,vol:.08,lp:700});break;
   case "level":seq([60,64,67,72,76,79,84],.06,{type:"triangle",vol:.11,dur:.16});[72,76,79].forEach(m=>sfxTone(c,m,t+.45,.6,{type:"square",vol:.03,a:.01,sus:.6,r:.4}));break;
   case "achieve":seq([67,72,76],.09,{type:"square",vol:.05,dur:.12,lp:3000});[79,84].forEach((m,i)=>sfxTone(c,m,t+.3+i*.02,.5,{type:"triangle",vol:.1,sus:.6,r:.4}));break;
   case "perfect":seq([72,76,79,84,79,84,88],.07,{type:"triangle",vol:.1,dur:.14});break;
   case "gameover":seq([67,63,60,55],.18,{type:"square",vol:.05,dur:.2,lp:1200});break;
   default:sfxTone(c,76,t,.08,{type:"sine",vol:.05})}}catch(e){}}
try{document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest(".btn,.rw,.scen,.chipt,.backb,.tab,.seg button,.port,.sw");if(b&&!b.disabled)sfx("click")},true);
  /* browsers allow music only after a tap: start on the first one if it was left on */
  document.addEventListener("pointerdown",function first(){document.removeEventListener("pointerdown",first,true);if(S.audio.on&&!MU.timer)muPlay(muChoose(),true)},true)}catch(e){}
on("award",()=>sfx("achieve"));on("level",()=>sfx("level"));
on("round:start",r=>muScene(r.fight||r.kind==="boss"?"boss":r.rapid?"rapid":r.nav?"exam":"round"));
on("round:end",({r,n,pct})=>{if(r.lives!=null&&r.lives<=0)sfx("gameover");else if(n>=10&&pct===100)sfx("perfect")});
on("screen",({scene})=>muScene(scene));
