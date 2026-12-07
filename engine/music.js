/* =====================================================================
   MUSIC PACK — the 16 hand-written Web Audio tracks from the Network+ game
   (lo-fi, chiptune, synthwave, ambient, dubstep, techno, epic, drum & bass,
   trance, piano, rock, punk, blues, boom bap, trap, G-funk). Replaces the
   engine's 8 generated tracks for every exam. Each track has
   play(step, time, stepDuration) and is scheduled by the fx.js sequencer.
   ===================================================================== */
const NP_TRACKS=(()=>{
  const AUD={get ctx(){return MU.ctx},get mus(){return MU.master},dist:null,_n:null,_nc:null,
    get noise(){const c=MU.ctx;if(!c)return null;if(this._nc!==c){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this._n=b;this._nc=c}return this._n}};
  const mf=m=>440*Math.pow(2,(m-69)/12);
function tone(m,t,dur,o){o=o||{};const c=AUD.ctx;const os=c.createOscillator();const g=c.createGain();
  os.type=o.type||"sine";os.frequency.setValueAtTime(o.f||mf(m),t);if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+dur);if(o.detune)os.detune.value=o.detune;
  const v=o.vol||.1,a=o.a||.005,r=o.r||Math.min(.3,dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(o.sus!=null?v*o.sus:v*.6,t+a,dur*.3);g.gain.setTargetAtTime(0,t+dur,r/3);
  let node=os;if(o.lp){const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=o.lp;f.Q.value=o.q||.7;os.connect(f);node=f}
  node.connect(g);g.connect(o.dest||AUD.mus);os.start(t);os.stop(t+dur+r+.05)}
function kick(t,v){const c=AUD.ctx;const os=c.createOscillator();const g=c.createGain();os.frequency.setValueAtTime(130,t);os.frequency.exponentialRampToValueAtTime(42,t+.14);
  g.gain.setValueAtTime(v||.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);os.connect(g);g.connect(AUD.mus);os.start(t);os.stop(t+.35)}
function noiseHit(t,dur,o){o=o||{};const c=AUD.ctx;const s=c.createBufferSource();s.buffer=AUD.noise;const f=c.createBiquadFilter();f.type=o.ft||"highpass";f.frequency.value=o.f||7000;
  const g=c.createGain();g.gain.setValueAtTime(o.vol||.05,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(o.dest||AUD.mus);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function supersaw(ms,t,dur,o){o=o||{};ms.forEach(m=>[-14,-5,5,14].forEach(d=>tone(m,t,dur,{type:"sawtooth",vol:(o.vol||.006),a:o.a||.01,sus:o.sus!=null?o.sus:.8,r:o.r||.2,lp:o.lp||3200,detune:d})))}
function snare(t,v){noiseHit(t,.16,{ft:"bandpass",f:1900,vol:(v||.09)});tone(0,t,.08,{type:"triangle",f:190,slide:120,vol:(v||.09)*.9,a:.001,sus:.2,r:.05})}
function riser(t,dur,v){const c=AUD.ctx;const s=c.createBufferSource();s.buffer=AUD.noise;const f=c.createBiquadFilter();f.type="bandpass";f.Q.value=3;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(7000,t+dur);
  const g=c.createGain();g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v||.06,t+dur);s.connect(f);f.connect(g);g.connect(AUD.mus);s.start(t);s.stop(t+dur+.02)}
function hkick(t,v){kick(t,v||.42);tone(0,t,.05,{type:"square",f:2000,slide:200,vol:.02,a:.001,r:.02})}
function wobble(m,t,dur,rate,o){o=o||{};const c=AUD.ctx;const g=c.createGain();const f=c.createBiquadFilter();f.type="lowpass";f.Q.value=o.q||5;
  const lo=o.lo||160,hi=o.hi||2600,per=1/rate;f.frequency.setValueAtTime(lo,t);
  for(let x=t,k=0;x<t+dur;x+=per/2,k++)f.frequency.linearRampToValueAtTime(k%2?lo:hi,Math.min(x+per/2,t+dur));
  [["sawtooth",0],["square",-12],["sawtooth",7]].forEach(([ty,dt],i)=>{const os=c.createOscillator();os.type=ty;os.frequency.setValueAtTime(mf(m+(i===1?-12:0)),t);os.detune.value=dt;os.connect(f);os.start(t);os.stop(t+dur+.05)});
  const v=o.vol||.07;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setValueAtTime(v,t+dur-.03);g.gain.linearRampToValueAtTime(0,t+dur);f.connect(g);g.connect(AUD.mus)}
function ohat(t,v){noiseHit(t,.22,{f:8000,vol:v||.03})}
function clap(t,v){[0,.012,.024].forEach(d=>noiseHit(t+d,.11,{ft:"bandpass",f:1300,vol:(v||.07)}))}
function tom(m,t,v){tone(0,t,.4,{type:"sine",f:mf(m),slide:mf(m)*.6,vol:v||.2,a:.002,sus:.3,r:.2})}
function distBus(){const c=AUD.ctx;if(!c.createWaveShaper)return AUD.mus;if(AUD.dist&&AUD.dist.ctx===c)return AUD.dist.inp;
  const inp=c.createGain();inp.gain.value=9;const ws=c.createWaveShaper();const n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(x*3)}
  ws.curve=cv;ws.oversample="2x";const cab=c.createBiquadFilter();cab.type="lowpass";cab.frequency.value=3600;cab.Q.value=.9;const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=90;
  const out=c.createGain();out.gain.value=.11;inp.connect(ws);ws.connect(hp);hp.connect(cab);cab.connect(out);out.connect(AUD.mus);AUD.dist={ctx:c,inp};return inp}
function gtr(ms,t,dur,o){o=o||{};const d=distBus();ms.forEach(m=>[-8,8].forEach(dt=>tone(m,t,dur,{type:"sawtooth",vol:o.vol||.02,a:.003,sus:o.sus!=null?o.sus:.8,r:o.r||.06,lp:o.lp||2600,detune:dt,dest:d})))}
const p5=r=>[r,r+7,r+12];
function crash(t,v){noiseHit(t,1.3,{f:5200,vol:v||.045})}
function hat(t,v){noiseHit(t,.03,{vol:v||.016})}
  return {"lofi":{name:"Lo-fi Study",bpm:76,chords:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,ch=this.chords[bar];const sw=st%2?sp*.18:0;t+=sw;
   if(st===0)ch.forEach((m,i)=>tone(m,t+i*.012,sp*15,{type:"triangle",vol:.028,a:.08,sus:.5,r:.6,lp:1400}));
   if(st===0||st===10)tone(ch[0]-24,t,sp*5,{type:"sine",vol:.16,a:.01,sus:.7});
   if([0,3,6,8,11,14].includes(st)&&Math.random()<.8)tone(ch[(st*7+bar)%4]+12,t,sp*3,{type:"sine",vol:.045,a:.004,sus:.2,r:.4});
   if(st===0||st===7||st===10)kick(t,.22);if(st===4||st===12)noiseHit(t,.12,{ft:"bandpass",f:1800,vol:.05});
   if(st%2===0)noiseHit(t,.035,{vol:st%4?.012:.02})},genre:"lofi"},
"chip":{name:"Chiptune Quest",bpm:132,chords:[[57,60,64],[53,57,60],[60,64,67],[55,59,62]],mel:[0,2,4,2,1,2,4,5],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,ch=this.chords[bar];
   tone(ch[st%3]+12,t,sp*.9,{type:"square",vol:.022,a:.002,sus:.6,r:.03});
   if(st%2===0)tone(ch[0]-12,t,sp*1.6,{type:"triangle",vol:.11,a:.002,sus:.8,r:.04});
   if(st%4===0){const pent=[57,60,62,64,67,69,72,74];const n=pent[(this.mel[(st/4+bar*2)%8]+bar)%8];tone(n+12,t,sp*3.5,{type:"square",vol:.03,a:.004,sus:.7,r:.05,detune:6})}
   if(st===0||st===8||st===10)kick(t,.25);if(st===4||st===12)noiseHit(t,.09,{ft:"bandpass",f:2500,vol:.06});
   if(st%2===1)noiseHit(t,.03,{vol:.018})},genre:"game"},
"synth":{name:"Synthwave Drive",bpm:104,chords:[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,ch=this.chords[bar];
   if(st===0)ch.forEach((m,i)=>{tone(m,t,sp*16,{type:"sawtooth",vol:.016,a:.25,sus:.8,r:.5,lp:1100,detune:i*4});tone(m+12,t,sp*16,{type:"sawtooth",vol:.008,a:.3,sus:.8,r:.5,lp:900,detune:-7})});
   if(st%2===0)tone(ch[0]-12+(st%8===6?12:0),t,sp*1.4,{type:"sawtooth",vol:.06,a:.003,sus:.5,r:.05,lp:500,q:4});
   if(st%3===0)tone(ch[(st/3)%3]+24,t,sp*1.2,{type:"sine",vol:.025,a:.003,sus:.3,r:.2});
   if(st%4===0)kick(t,.3);if(st===4||st===12)noiseHit(t,.18,{ft:"bandpass",f:1500,vol:.07});noiseHit(t,.025,{vol:st%2?.01:.016})},genre:"electronic"},
"ambient":{name:"Focus Ambient",bpm:60,chords:[[48,55,62,64],[45,52,59,60],[41,48,55,57],[43,50,55,59]],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,ch=this.chords[bar];
   if(st===0)ch.forEach((m,i)=>tone(m,t+i*.05,sp*17,{type:"triangle",vol:.03,a:1.2,sus:.9,r:1.5,lp:1200}));
   if(st===0)tone(ch[0]-12,t,sp*16,{type:"sine",vol:.07,a:.8,sus:.9,r:1.2});
   if((st===6||st===11)&&Math.random()<.6){const p=[72,74,76,79,81,84];tone(pick(p),t,sp*6,{type:"sine",vol:.03,a:.01,sus:.15,r:1})}},genre:"ambient"},
"dubstep":{name:"Dubstep Drop",bpm:140,hype:1,roots:[41,41,44,39],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,root=this.roots[Math.floor(bar/2)%4];
   if(bar<2){ // build-up
    if(st%4===0)supersaw([root+24,root+27,root+31],t,sp*3.5,{vol:.005,lp:1500+bar*1500+st*80});
    const roll=bar===0?(st%4===0):(st<8?st%2===0:true);if(roll)snare(t,.035+.004*st+bar*.03);
    if(bar===1&&st===0)riser(t,sp*16,.07);if(st%4===0&&bar===0)hkick(t,.3);return}
   // drop: half-time drums + wobble bass
   if(st===0||(st===10&&bar%2))hkick(t,.5);if(st===8)snare(t,.14);if(st===14&&bar===7)snare(t,.1);
   if(st%2===0)noiseHit(t,.03,{vol:.016});if(st===6||st===14)ohat(t,.02);
   const rates=[2,4,8,3],pat=[[0,8],[0,6,12],[0,4,8,12],[0,8,12]][bar%4];const idx=pat.indexOf(st);
   if(idx>=0){const next=pat[idx+1]!=null?pat[idx+1]:16;const r=rates[(bar+idx)%4]*(140/60)/2;wobble(root-12+(idx===2?3:0),t,sp*(next-st)*.97,r,{vol:.05,hi:2400+(bar%2)*800})}
   if(st===0&&bar%2===0)tone(root+24,t,sp*8,{type:"square",vol:.012,a:.01,sus:.6,r:.2,lp:2000})},genre:"electronic"},
"techno":{name:"Techno Pulse",bpm:128,hype:1,acid:[0,0,12,0,3,0,15,0,0,7,0,12,3,0,10,5],acc:[1,0,1,0,0,1,1,0,1,0,0,1,0,1,1,0],play:function (s,t,sp){const bar=Math.floor(s/16)%16,st=s%16,root=bar%8<4?36:39;
   if(st%4===0)hkick(t,.46);if(st%4===2)ohat(t,.026);noiseHit(t,.025,{vol:st%2?.01:.015});if(st===4||st===12)clap(t,.06);
   const cut=500+1800*(.5+.5*Math.sin(s/64));const n=this.acid[st];if(bar>=2&&(st%2===0||this.acc[st]))
    tone(root+n,t,sp*.9,{type:"sawtooth",vol:this.acc[st]?.045:.032,a:.002,sus:.5,r:.04,lp:cut*(this.acc[st]?1.6:1),q:7,slide:this.acc[st+1]&&this.acc[st]?mf(root+this.acid[(st+1)%16]):null});
   if(bar>=4&&(st===3||st===11)&&bar%2===0)[0,3,7,10].forEach(i=>tone(root+24+i,t,sp*.8,{type:"square",vol:.012,a:.002,sus:.3,r:.08,lp:2400}));
   if(bar%8===7&&st>=8)noiseHit(t,.05,{ft:"bandpass",f:1500+st*300,vol:.03})},genre:"electronic"},
"epic":{name:"Boss Battle Epic",bpm:150,hype:1,prog:[[45,48,52],[41,45,48],[43,47,50],[40,44,47]],mel:[76,76,79,81,79,76,74,76,72,74,76,79,77,76,74,72],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,ch=this.prog[bar%4];
   if(st%2===0)tone(ch[0]-12,t,sp*1.8,{type:"sawtooth",vol:.05,a:.003,sus:.7,r:.04,lp:700,q:2});
   if(st===0||st===6||st===12)ch.forEach(m=>tone(m+12,t,sp*(st===12?4:5),{type:"sawtooth",vol:.016,a:.012,sus:.6,r:.12,lp:1800}));
   if(st===0)ch.forEach((m,i)=>tone(m+24,t,sp*16,{type:"triangle",vol:.012,a:.4,sus:.9,r:.6,detune:i*3}));
   if(bar>=2&&st%2===0){const n=this.mel[((bar%2)*8+st/2)%16]+(bar%4===3?-2:0);tone(n,t,sp*1.9,{type:"square",vol:.026,a:.004,sus:.7,r:.06,lp:3500,detune:4})}
   if(st===0||st===8)tom(40,t,.24);if(st===14&&bar%2)[0,1].forEach(k=>tom(45-k*3,t+k*sp*.5,.15));
   if(st===4||st===12)snare(t,.08);if(st%2===1)noiseHit(t,.03,{vol:.012});if(st===0&&bar===0)noiseHit(t,1.2,{ft:"bandpass",f:5000,vol:.035})},genre:"game"},
"dnb":{name:"Drum & Bass Rush",bpm:174,hype:1,roots:[38,38,41,36],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,root=this.roots[Math.floor(bar/2)%4];
   if(st===0||st===10)hkick(t,.42);if(st===4||st===12)snare(t,.11);if(st===7&&bar%2)snare(t,.04);if(st===15&&bar%4===3)snare(t,.06);
   noiseHit(t,.022,{vol:st%2?.009:.016});if(st===2||st===10)ohat(t,.015);
   if(st===0||st===6||st===10){const d=st===0?6:st===6?4:6;[-9,9].forEach(dt=>tone(root,t,sp*d*.95,{type:"sawtooth",vol:.05,a:.005,sus:.85,r:.05,lp:380+(bar%2)*200,q:3,detune:dt}));tone(root-12,t,sp*d*.95,{type:"sine",vol:.12,a:.005,sus:.9,r:.05})}
   if(st===0&&bar%2===0)[0,3,7,12].forEach((i,k)=>tone(root+24+i,t+k*.01,sp*30,{type:"triangle",vol:.011,a:.6,sus:.85,r:.8,lp:2200}));
   if(bar>=4&&st%3===0)tone(root+36+[0,7,3,10,5][(st/3)%5],t,sp*1.5,{type:"sine",vol:.022,a:.003,sus:.3,r:.15})},genre:"electronic"},
"trance":{name:"Trance Run",bpm:138,hype:1,prog:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],lead:[81,79,76,79,81,84,83,79],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,ch=this.prog[bar%4];
   if(st%4===0)hkick(t,.44);if(st%4===2){ohat(t,.024);ch.forEach(m=>tone(m+12,t,sp*1.6,{type:"sawtooth",vol:.014,a:.002,sus:.2,r:.08,lp:2800}))}
   if(st===4||st===12)clap(t,.05);noiseHit(t,.02,{vol:.009});
   if(st%2===0)tone(ch[0]-24,t,sp*.9,{type:"sawtooth",vol:.05,a:.003,sus:.6,r:.03,lp:600});
   if(st===0)supersaw(ch,t,sp*16,{vol:.0045,a:.05,sus:.9,r:.4,lp:2600});
   if(bar>=4&&st%2===0){const n=this.lead[(st/2+(bar%2)*4)%8]-(bar%4>=2?2:0);tone(n,t,sp*1.8,{type:"sawtooth",vol:.018,a:.004,sus:.6,r:.1,lp:4000,detune:7});tone(n,t,sp*1.8,{type:"square",vol:.01,a:.004,sus:.6,r:.1,lp:3000,detune:-7})}
   if(bar===3&&st===0)riser(t,sp*16,.05)},genre:"electronic"},
"rain":{name:"Piano Rain",bpm:70,prog:[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,62]],mel:[76,74,72,74,76,79,76,74],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,ch=this.prog[bar];
   if(st%2===0)noiseHit(t,sp*2.2,{ft:"lowpass",f:1800+Math.random()*900,vol:.02});if(Math.random()<.18)noiseHit(t+Math.random()*sp,.02,{ft:"highpass",f:5000,vol:.03});
   if(st===0)ch.forEach((m,i)=>{tone(m,t+i*.03,sp*14,{type:"triangle",vol:.058,a:.004,sus:.25,r:1.2,lp:2200});tone(m+12,t+i*.03,sp*6,{type:"sine",vol:.024,a:.002,sus:.1,r:.8})});
   if(st===8)tone(ch[0]-12,t,sp*8,{type:"sine",vol:.12,a:.01,sus:.5,r:.8});
   if((st===4||st===10||st===14)&&Math.random()<.75){const n=this.mel[(st+bar*3)%8]-(bar===2?2:0);tone(n,t,sp*4,{type:"triangle",vol:.068,a:.003,sus:.15,r:.9,lp:3000});tone(n+12,t,sp*2,{type:"sine",vol:.016,a:.002,sus:.1,r:.5})}},genre:"ambient"},
"rock":{name:"Arena Rock",bpm:138,hype:1,genre:"rock",roots:[40,48,43,50],lick:[76,74,71,69,71,74,76,79],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,r=this.roots[bar%4],chorus=bar>=4;
   if(!chorus){if(st%2===0)gtr([r,r+7],t,sp*1.5,{vol:.018,lp:1300,sus:.3,r:.03});if(st===14&&bar%2)gtr(p5(r),t,sp*2,{vol:.02})}
   else{if(st===0||st===6||st===8||st===14)gtr(p5(r),t,sp*(st===0||st===8?6:2),{vol:.022});
    if(st%4===0){const n=this.lick[(st/4+(bar%2)*4)%8];tone(n,t,sp*3.6,{type:"square",vol:.006,a:.005,sus:.8,r:.12,lp:2400,detune:5,dest:distBus()})}}
   if(st%2===0)tone(r-12,t,sp*1.8,{type:"sawtooth",vol:.05,a:.004,sus:.7,r:.04,lp:420});
   if(st===0||st===8||(st===10&&!chorus))kick(t,.4);if(st===4||st===12)snare(t,.12);if(st===15&&bar===7)snare(t,.09);
   if(st===0&&bar%4===0)crash(t,.05);else if(st%2===0)hat(t,chorus?.02:.015)}},
"punk":{name:"Punk Sprint",bpm:180,hype:1,genre:"rock",roots:[50,45,47,43],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,r=this.roots[bar%4];
   if(st%2===0)gtr(p5(r),t,sp*1.7,{vol:.019,sus:.75});
   if(st%2===0)tone(r-12,t,sp*1.6,{type:"sawtooth",vol:.05,a:.003,sus:.8,r:.03,lp:450});
   const fill=bar===7&&st>=8;if(fill){snare(t,.06+(st-8)*.008)}else{if(st%4===0)kick(t,.38);if(st%4===2)snare(t,.11)}
   if(st===0&&(bar===0||bar===4))crash(t,.055);else if(st%2===0)noiseHit(t,.06,{f:6500,vol:.018})}},
"blues":{name:"Blues Shuffle",bpm:96,genre:"rock",form:[45,45,45,45,50,50,45,45,52,50,45,52],play:function (s,t,sp){const bar=Math.floor(s/16)%12,st=s%16,r=this.form[bar];if(st%4===2)t+=sp*.67; // swung 8ths: the offbeat lands on the last triplet
   if(st%2===0){const six=(st%4===2);tone(r,t,sp*1.7,{type:"sawtooth",vol:.016,a:.004,sus:.55,r:.05,lp:1300});tone(r+(six?9:7),t,sp*1.7,{type:"sawtooth",vol:.014,a:.004,sus:.55,r:.05,lp:1300})}
   if(st%4===0)tone(r-12+[0,4,7,9][(st/4)%4],t,sp*3.4,{type:"triangle",vol:.11,a:.004,sus:.7,r:.05});
   if(st===0||st===8)kick(t,.26);if(st===4||st===12)snare(t,.07);if(st%2===0)noiseHit(t,.18,{f:8500,vol:.012});
   if(bar===11&&st===8)[0,3,5,6].forEach((d,k)=>tone(r+12+d,t+k*sp,sp*1.2,{type:"square",vol:.01,a:.003,sus:.5,r:.08,lp:2000}))}},
"boombap":{name:"Boom Bap",bpm:90,genre:"hiphop",ch:[[53,57,60,64],[53,59,62,64],[52,55,59,62],[55,58,61,64]],bass:[38,43,36,45],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,ch=this.ch[bar];if(st%2)t+=sp*.2; // lazy swing
   if(st===0||st===10)ch.forEach((m,i)=>{tone(m,t+i*.008,sp*(st===0?9:5),{type:"sine",vol:.026,a:.006,sus:.35,r:.5});tone(m+12,t+i*.008,sp*3,{type:"triangle",vol:.006,a:.004,sus:.2,r:.3})});
   if(st===0||st===7||st===10){tone(this.bass[bar],t,sp*(st===7?2.5:4),{type:"sine",vol:.13,a:.006,sus:.8,r:.08});tone(this.bass[bar]+12,t,sp*1.5,{type:"triangle",vol:.02,a:.004,sus:.3,r:.05})}
   if(st===0||st===7||st===10||(st===15&&bar%2))kick(t,st===15?.18:.36);if(st===4||st===12){snare(t,.11);noiseHit(t,.05,{ft:"bandpass",f:900,vol:.03})}if(st===14&&bar===3)snare(t,.04);
   if(st%2===0)hat(t,st%4?.012:.02);if(Math.random()<.22)noiseHit(t+Math.random()*sp,.012,{f:3000,vol:.012})}},
"trap":{name:"Trap Banger",bpm:140,hype:1,genre:"hiphop",roots:[36,32,34,31],bell:[72,75,79,77,75,72,70,72],play:function (s,t,sp){const bar=Math.floor(s/16)%8,st=s%16,r=this.roots[Math.floor(bar/2)%4],nr=this.roots[(Math.floor(bar/2)+1)%4];
   if(st===0||st===11||(st===6&&bar%2)){const glide=st===11&&bar%2===1;tone(r,t,sp*(st===0?6:4),{type:"sine",vol:.13,a:.004,sus:.95,r:.12,slide:glide?mf(nr):null});tone(r+12,t,sp*1.2,{type:"triangle",vol:.025,a:.002,sus:.2,r:.05})}
   if(st===0||st===11||(st===6&&bar%2))kick(t,.42);if(st===8){clap(t,.08);snare(t,.05)}
   const roll=st>=12&&bar%2===1;if(roll){const k=st>=14?3:2;for(let i=0;i<k;i++)noiseHit(t+i*sp/k,.02,{vol:.014})}else if(st%2===0)noiseHit(t,.025,{vol:.016});else if(bar%4===3&&st%4===3)noiseHit(t,.02,{vol:.01});
   if(st===4&&bar%2===0)ohat(t,.018);
   if(bar>=2&&st%4===0){const n=this.bell[(st/4+(bar%2)*4)%8];tone(n,t,sp*2.5,{type:"sine",vol:.026,a:.002,sus:.1,r:.6});tone(n+12,t,sp*1.2,{type:"triangle",vol:.006,a:.002,sus:.05,r:.3})}
   if(st===0&&bar%4===0)[0,3,7].forEach(i=>tone(r+36+i,t,sp*16,{type:"triangle",vol:.008,a:.8,sus:.8,r:.8,lp:1600}))}},
"gfunk":{name:"West Coast Cruise",bpm:94,genre:"hiphop",ch:[[51,55,58,62],[51,55,57,60]],bass:[[36,0],[36,3],[48,6],[43,10],[46,14]],lead:[72,70,67,70,72,75,74,70],play:function (s,t,sp){const bar=Math.floor(s/16)%4,st=s%16,two=Math.floor(bar/2),ch=this.ch[two],rt=two?41:36;if(st%2)t+=sp*.16;
   if(st===0||st===6||st===10)ch.forEach(m=>tone(m,t,sp*(st===0?5:3),{type:"sawtooth",vol:.008,a:.02,sus:.5,r:.2,lp:1400}));
   const b=this.bass.find(x=>x[1]===st);if(b){const n=rt+(b[0]-36);tone(n,t,sp*1.8,{type:"sawtooth",vol:.045,a:.004,sus:.5,r:.06,lp:520,q:3});tone(n,t,sp*1.8,{type:"sine",vol:.1,a:.004,sus:.7,r:.06})}
   if(st===0||st===6||st===10)kick(t,.34);if(st===4||st===12){clap(t,.06);snare(t,.05)}hat(t,st%4===2?.016:.008);
   if(st%4===0&&(bar%2===1||st<8)){const i=(st/4+bar*4)%8,n=this.lead[i],nx=this.lead[(i+1)%8];tone(n,t,sp*3.8,{type:"sine",vol:.03,a:.03,sus:.9,r:.15,slide:st%8===4?mf(nx):null})}}}};
})();
{const L=Object.entries(NP_TRACKS).map(([id,T])=>Object.assign(T,{id,n:T.name,mood:T.hype?"hype":"chill"}));
  ["chip","synth"].forEach(id=>{const t=L.find(x=>x.id===id);if(t)t.mood="hype"});
  TRACKS.length=0;L.forEach(t=>TRACKS.push(t));}
{const _ms=muStep;muStep=function(T,t){if(T.play){try{T.play(MU.step,t,60/(T.bpm*(typeof muTempo==="function"?muTempo():1))/4)}catch(e){}return}return _ms(T,t)}}
