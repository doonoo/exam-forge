/* =====================================================================
   NETWORK SIMULATOR — the world behind the Network Lab tickets: switching (VLANs, trunks, spanning tree,
   port security, PoE), routing (static, OSPF, ACLs, NAT), DHCP, DNS, time, firewalls and Wi-Fi, with
   Cisco-style, Windows and Linux consoles. Everything a console prints is worked out from the same
   state that decides whether a packet arrives. Only the Network+ pages load this file.
   Order: engine, IOS, hosts, topologies, repairs, packet trace, ticket builder, help, kit for ticketlab.js.
   ===================================================================== */
/* ================= v42: NETWORK LAB, a simulated network you troubleshoot and repair =================
   A world W is plain JSON: {devs:{ID:device}, links:[{a:"PC1:eth0",b:"SW1:Gi0/5",cable:"ok"}], inet:{ip:{...}}, now}.
   Switches and routers are Config Lab devices (clIos), so their consoles run the same command parser. Nothing is canned:
   every ping, show command and browser result is worked out from W, so any repair that would work on real gear works here.
   Order of the code: engine · consoles · building blocks · faults · tickets · screens · mock PBQ. */
const NL_T0=Date.UTC(2026,10,30,14,20,11);               /* the lab's clock starts Monday 30 Nov 2026, 2:20 PM */

/* ---------- small helpers ---------- */
const nlNet=(ip,m)=>(clIp(ip)&clIp(m))>>>0;
const nlSame=(a,b,m)=>clIp(a)!=null&&clIp(b)!=null&&nlNet(a,m)===nlNet(b,m);
const nlIsIp=s=>clIp(s)!=null;
const nlMacC=m=>m.match(/.{4}/g).join(".");              /* 3c52.821a.770e  Cisco   */
const nlMacW=m=>m.match(/../g).join("-").toUpperCase();  /* 3C-52-82-1A-77-0E  Windows */
const nlMacL=m=>m.match(/../g).join(":");                /* 3c:52:82:1a:77:0e  Linux */
const nlMacN=s=>{const h=String(s||"").toLowerCase().replace(/[^0-9a-f]/g,"");return h.length===12?h:null};
const nlLong=n=>n.replace(/^Gi/,"GigabitEthernet");
const nlDev=(W,id)=>W.devs[id];
const nlName=(W,id)=>W.devs[id].name;
const nlClone=o=>JSON.parse(JSON.stringify(o));
const nlIsHost=d=>d.kind==="host";
const nlIsSw=d=>d.kind==="dumb"||d.kind==="ap"||(d.kind==="ios"&&!d.router);
const nlRouts=d=>d.kind==="ios"&&(d.router||d.iprouting);
let NL_Q=false;                                          /* quiet: work something out without moving counters or ARP caches */
function nlQuiet(f){const k=NL_Q;NL_Q=true;try{return f()}finally{NL_Q=k}}
function nlRnd(W,n){W.rs=(Math.imul(W.rs||7,1103515245)+12345)&0x7fffffff;return n?(W.rs>>>8)%n:0}

/* ---------- layer 1: is this port up, and at what speed? ---------- */
function nlLink(W,id,ifn){const k=id+":"+ifn.split(".")[0];for(const l of W.links){if(l.a===k||l.b===k){const o=l.a===k?l.b:l.a,j=o.indexOf(":");return {l,id:o.slice(0,j),ifn:o.slice(j+1),side:l.a===k?"a":"b"}}}return null}
function nlAdmin(W,id,ifn){/* null = the port itself is on; otherwise why it isn't */
  const d=W.devs[id];if(d.off)return "off";
  if(d.kind==="ios"){const i=d.ifs[ifn.split(".")[0]];return !i?"none":i.shut?"shut":i.err?"err":null}
  if(d.kind==="host")return d.nic.up===false?"disabled":null;
  if(d.kind==="ap"&&ifn!=="eth0"){const s=d.ssids[ifn];return s&&s.on?null:"off"}
  return null}
function nlPortCfg(W,id,ifn){const d=W.devs[id],i=d.kind==="ios"?d.ifs[ifn.split(".")[0]]:d.nic||{};return {sp:i.speed&&i.speed!=="auto"?+i.speed:"auto",dx:i.duplex||"auto"}}
function nlNego(A,B,max){/* speed and duplex on each side: a side with both set by hand doesn't negotiate, so the other side falls back to half duplex */
  const man=c=>c.sp!=="auto"&&c.dx!=="auto"&&c.sp<1000,ma=man(A),mb=man(B);
  if(A.sp!=="auto"&&B.sp!=="auto"&&A.sp!==B.sp)return null;
  const want=A.sp!=="auto"?A.sp:B.sp!=="auto"?B.sp:Math.min(1000,max);if(want>max)return null;
  const full=c=>c.dx==="half"?"half":"full";
  if(ma&&mb)return {sp:want,a:A.dx,b:B.dx};
  if(ma)return {sp:want,a:A.dx,b:"half"};if(mb)return {sp:want,a:"half",b:B.dx};
  const dx=full(A)==="half"||full(B)==="half"?"half":"full";return {sp:want,a:dx,b:dx}}
function nlOptic(l){/* fibre links: matching optics, TX to RX, enough light. Returns null when fine, or what's wrong */
  const o=l.optic;if(!o)return null;if(o.a!==o.b)return "mismatch";if(o.swap)return "txrx";if(o.rx<-20)return "weak";return null}   /* weak = below what the receiver can use, so no link */
function nlPhy(W,id,ifn){/* {up,why,sp,dx,peerDx} for any interface, including subinterfaces and SVIs */
  const d=W.devs[id];
  if(/^Vlan/.test(ifn)){const i=d.ifs[ifn],v=+ifn.slice(4);if(!i||i.shut)return {up:false,why:"shut"};if(!d.vlans[v])return {up:false,why:"novlan"};
    return {up:Object.keys(d.ifs).some(p=>/^Gi/.test(p)&&nlCarries(d.ifs[p],v)&&nlPhy(W,id,p).up),why:"noport"}}
  if(/^Lo/.test(ifn))return {up:!d.ifs[ifn].shut,why:"shut"};
  if(d.kind==="ios"&&!d.ifs[ifn])return {up:false,why:"none"};
  const own=nlAdmin(W,id,ifn);if(own)return {up:false,why:own};
  if(/\./.test(ifn)&&d.ifs[ifn].shut)return {up:false,why:"shut"};
  const e=nlLink(W,id,ifn);if(!e)return {up:false,why:"empty"};
  if(e.l.out)return {up:false,why:"unplugged"};if(e.l.cable==="cut")return {up:false,why:"nolink"};
  const op=nlOptic(e.l);if(op)return {up:false,why:"nolink"};
  if(nlAdmin(W,e.id,e.ifn))return {up:false,why:"nolink"};
  if(e.l.air)return {up:true,sp:300,dx:"half",peerDx:"half"};
  const n=nlNego(nlPortCfg(W,id,ifn),nlPortCfg(W,e.id,e.ifn),e.l.cable==="pair"?100:e.l.max||1000);if(!n)return {up:false,why:"nolink"};
  return {up:true,sp:n.sp,dx:n.a,peerDx:n.b}}
const nlUp=(W,id,ifn)=>nlPhy(W,id,ifn).up;
function nlLinkQ(W,l){/* what this link does to traffic that crosses it */const q={},[id,ifn]=l.a.split(/:(.*)/);const p=nlPhy(W,id,ifn);if(!p.up)return q;
  if(p.dx!==p.peerDx)q.mis=1;if(l.cable==="bad")q.crc=1;if(l.cable==="loose")q.flap=1;if(l.busy)q.cong=1;q.sp=p.sp;return q}

/* ---------- layer 2: VLANs, trunks, spanning tree ---------- */
function nlCarries(i,v){return !!i&&!i.routed&&(i.mode==="trunk"?i.allowed==="all"||i.allowed.includes(v):i.mode==="access"?i.vlan===v:false)}
const nlPorts=d=>d.kind==="ios"?Object.keys(d.ifs).filter(n=>/^Gi/.test(n)&&!d.ifs[n].routed):d.kind==="ap"?["eth0"].concat(Object.keys(d.ssids)):d.ports;
function nlIn(W,id,ifn,tag){/* frame arrives at a switch port: {v} = VLAN it lands in, {no} = why it's dropped */
  const d=W.devs[id];if(d.kind==="dumb")return {v:tag||0};
  if(d.kind==="ap")return ifn==="eth0"?{v:tag||0}:{v:d.ssids[ifn].vlan||0};
  const i=d.ifs[ifn],n=d.name;let v;
  if(i.mode==="trunk"){v=tag==null?i.native:tag;if(!nlCarries(i,v))return {no:`VLAN ${v} isn't in the allowed list on ${n}'s trunk ${ifn}`}}
  else{if(tag!=null&&tag!==i.vlan)return {no:`${n} ${ifn} is an access port in VLAN ${i.vlan}, so it drops frames tagged for VLAN ${tag}`};v=i.vlan}
  if(!d.vlans[v])return {no:`VLAN ${v} doesn't exist on ${n}`};
  if(W.ring&&nlStp(W,v).blk[id+":"+ifn])return {no:`spanning tree is blocking ${n} ${ifn}`};
  return {v}}
function nlOut(W,id,ifn,v){/* can VLAN v leave this port, and with which tag? */
  const d=W.devs[id];if(!nlUp(W,id,ifn))return null;if(d.kind==="dumb")return {tag:v||null};
  if(d.kind==="ap")return ifn==="eth0"?{tag:v||null}:(d.ssids[ifn].vlan||0)===v?{tag:null}:null;
  const i=d.ifs[ifn];if(!d.vlans[v]||!nlCarries(i,v))return null;if(W.ring&&nlStp(W,v).blk[id+":"+ifn])return null;
  return {tag:i.mode==="trunk"&&i.native!==v?v:null}}
function nlStation(W,id,ifn,tag){/* which layer 3 interface on a router or host hears this frame */
  const d=W.devs[id];if(d.kind==="host")return tag==null?"eth0":null;if(d.kind==="isp")return tag==null?"wan":null;
  if(tag==null)return d.ifs[ifn].ip?ifn:null;
  return Object.keys(d.ifs).find(n=>n.startsWith(ifn+".")&&d.ifs[n].encap===tag&&!d.ifs[n].shut)||null}
function nlHear(W,id,ifn){/* everyone who hears a broadcast sent from this layer 3 interface: [{id,ifn,path}] */
  const d=W.devs[id],out=[],seen={},q=[];out.sw=[];
  const enter=(sid,inIf,v,path)=>{const s=W.devs[sid],k=sid+"/"+v;if(seen[k])return;seen[k]=1;out.sw.push({id:sid,v,in:inIf});
    const svi="Vlan"+v;if(s.kind==="ios"&&s.ifs[svi]&&!(sid===id&&svi===ifn)&&nlUp(W,sid,svi))out.push({id:sid,ifn:svi,path});
    for(const o of nlPorts(s)){if(o===inIf)continue;const t=nlOut(W,sid,o,v);if(t)q.push({id:sid,ifn:o,tag:t.tag,path})}};
  if(/^Vlan/.test(ifn))enter(id,null,+ifn.slice(4),[]);
  else q.push({id,ifn:ifn.split(".")[0],tag:d.kind==="ios"&&d.ifs[ifn].encap||null,path:[]});
  while(q.length){const f=q.shift();if(!nlUp(W,f.id,f.ifn))continue;const e=nlLink(W,f.id,f.ifn),p=W.devs[e.id],path=f.path.concat([{id:f.id,out:f.ifn,to:e.id,in:e.ifn,tag:f.tag,l:W.links.indexOf(e.l)}]);
    if(nlIsSw(p)&&!(p.kind==="ios"&&p.ifs[e.ifn].routed)){const r=nlIn(W,e.id,e.ifn,f.tag);if(r.v!=null)enter(e.id,e.ifn,r.v,path)}
    else{const s=nlStation(W,e.id,e.ifn,f.tag);if(s)out.push({id:e.id,ifn:s,path})}}
  return out}
function nlStp(W,v){/* spanning tree for one VLAN: {root,rootOf,cost,role,blk,storm}. Unmanaged switches count as a shared cable */
  const sw=Object.keys(W.devs).filter(k=>W.devs[k].kind==="ios"&&!W.devs[k].router&&W.devs[k].vlans[v]);
  const runs=(k,p)=>!(W.devs[k].nostp||[]).includes(v)&&!W.devs[k].ifs[p].bpdufilter;
  const seg={},segs=[];const find=x=>{while(seg[x]!==x)x=seg[x];return x};
  Object.keys(W.devs).filter(k=>W.devs[k].kind==="dumb").forEach(k=>seg[k]=k);
  const live=W.links.map((l,n)=>({l,n})).filter(({l})=>{const [id,p]=l.a.split(/:(.*)/);return nlUp(W,id,p)});
  live.forEach(({l,n})=>{seg["#"+n]="#"+n;for(const e of [l.a,l.b]){const id=e.split(":")[0];if(W.devs[id].kind==="dumb")seg[find("#"+n)]=find(id)}});
  const ports=[];live.forEach(({l,n})=>{for(const e of [l.a,l.b]){const [id,p]=e.split(/:(.*)/);if(sw.includes(id)&&nlCarries(W.devs[id].ifs[p],v))ports.push({k:id+":"+p,id,p,s:find("#"+n)})}});
  const bid=k=>[clStp(W.devs[k],v)+v,W.devs[k].mac],lt=(a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:a[1]>b[1]?1:0);
  const run=sw.filter(k=>!(W.devs[k].nostp||[]).includes(v)).sort((a,b)=>lt(bid(a),bid(b))),cost={},rp={},rootOf={},pn=p=>+p.split("/")[1];
  for(const top of run){if(cost[top]!=null)continue;cost[top]=0;rootOf[top]=top;   /* the lowest bridge ID wins. Switches it can't reach in this VLAN elect a root of their own */
    for(let r=0;r<sw.length;r++)for(const a of ports)if(rootOf[a.id]===top&&runs(a.id,a.p))for(const b of ports)if(b.s===a.s&&b.id!==a.id&&runs(b.id,b.p)){const c=cost[a.id]+4;
      if(cost[b.id]==null||c<cost[b.id]||(c===cost[b.id]&&rp[b.id]&&(lt(bid(a.id),bid(rp[b.id].from))||pn(b.p)-pn(rp[b.id].p))<0)){cost[b.id]=c;rp[b.id]={p:b.p,from:a.id};rootOf[b.id]=top}}}
  const role={},blk={};
  for(const a of ports){if(!runs(a.id,a.p)){role[a.k]="Desg";continue}
    const best=ports.filter(b=>b.s===a.s&&runs(b.id,b.p)).sort((x,y)=>(cost[x.id]-cost[y.id])||lt(bid(x.id),bid(y.id))||pn(x.p)-pn(y.p))[0];
    if(best.k===a.k)role[a.k]="Desg";else if(rp[a.id]&&rp[a.id].p===a.p)role[a.k]="Root";else{role[a.k]=best.id===a.id?"Back":"Altn";blk[a.k]=1}}
  const u={},uf=x=>{if(u[x]==null)u[x]=x;while(u[x]!==x)x=u[x];return x};let storm=false;
  for(const a of ports)if(!blk[a.k]){const x=uf(a.id),y=uf(a.s);if(x===y)storm=true;else u[x]=y}
  return {root:run[0]||null,rootOf,cost,role,blk,storm,ports:ports.map(p=>p.k)}}
function nlStorm(W,id,ifn){/* is the broadcast domain behind this interface looping? */if(!W.ring)return false;const d=W.devs[id];let v=null;
  if(/^Vlan/.test(ifn))v=+ifn.slice(4);else{const e=nlLink(W,id,ifn);if(!e)return false;const p=W.devs[e.id];if(p.kind==="ios"&&!p.router){const r=nlIn(W,e.id,e.ifn,d.kind==="ios"&&d.ifs[ifn].encap||null);v=r.v}else if(p.kind==="dumb")v=10}
  return v!=null&&nlStp(W,v).storm}

/* ---------- layer 3: addresses and routes ---------- */
function nlApipa(h){const m=h.mac;return "169.254."+(1+parseInt(m.slice(8,10),16)%254)+"."+(1+parseInt(m.slice(10,12),16)%254)}
function nlAddr(h){/* the IPv4 settings a host is really using */const n=h.nic;
  if(!n.dhcp)return n.ip?{ip:n.ip,mask:n.mask,gw:n.gw||"",dns:(n.dns||[]).filter(Boolean),man:true}:null;
  if(h.lease)return Object.assign({},h.lease,{dns:(n.dns||[]).filter(Boolean).length?n.dns.filter(Boolean):h.lease.dns});
  return {ip:nlApipa(h),mask:"255.255.0.0",gw:"",dns:[],auto:true}}
function nlL3(W,id){const d=W.devs[id];
  if(d.kind==="host"){const a=nlAddr(d);return a?[{ifn:"eth0",ip:a.ip,mask:a.mask,up:nlUp(W,id,"eth0")}]:[]}
  if(d.kind==="isp")return [{ifn:"wan",ip:d.ip,mask:d.mask,up:nlUp(W,id,"wan")}];
  if(d.kind!=="ios")return [];
  return Object.keys(d.ifs).filter(n=>d.ifs[n].ip).map(n=>({ifn:n,ip:d.ifs[n].ip,mask:d.ifs[n].mask,up:nlUp(W,id,n)}))}
const nlIfIp=(W,id,ifn)=>{const x=nlL3(W,id).find(y=>y.ifn===ifn);return x?x.ip:null};
function nlOwns(W,id,ip){return nlL3(W,id).some(x=>x.ip===ip&&x.up)||(W.devs[id].kind==="isp"&&!W.devs[id].outage&&!!W.inet[ip])}
function nlArp(W,id,ifn,ip){/* stations on this segment that answer for ip (two answers = duplicate address) */return nlHear(W,id,ifn).filter(s=>nlL3(W,s.id).some(x=>x.ifn===s.ifn&&x.up&&x.ip===ip))}
function nlMacOf(W,id,ifn){/* each port has its own MAC: the device's base address plus the port number */const d=W.devs[id];if(d.kind!=="ios")return d.mac;const m=/\d+\/(\d+)/.exec(ifn||"");
  return d.mac.slice(0,10)+(parseInt(d.mac.slice(10),16)+(m?+m[1]:64)).toString(16).padStart(2,"0").slice(-2)}

/* OSPF: neighbours form only when subnet, mask, area and timers agree and the interface isn't passive */
function nlOspfIfs(W,id){const d=W.devs[id];if(!d.ospf)return [];return nlL3(W,id).map(x=>({ifn:x.ifn,ip:x.ip,mask:x.mask,up:x.up,area:clOspfArea(d,d.ifs[x.ifn]),passive:d.ospf.passive.includes(x.ifn),hello:d.ifs[x.ifn].hello||10})).filter(x=>x.area!=null)}
function nlOspfNbrs(W,id){const out=[];for(const i of nlOspfIfs(W,id)){if(!i.up||i.passive)continue;
    for(const s of nlHear(W,id,i.ifn)){const o=nlOspfIfs(W,s.id).find(x=>x.ifn===s.ifn);if(!o||o.passive)continue;
      if(o.area!==i.area||o.mask!==i.mask||!nlSame(o.ip,i.ip,i.mask)||o.hello!==i.hello)continue;out.push({id:s.id,ifn:i.ifn,ip:o.ip})}}return out}
function nlRid(W,id){const d=W.devs[id];return d.ospf&&d.ospf.rid||nlL3(W,id).map(x=>x.ip).sort((a,b)=>clIp(b)-clIp(a))[0]}
function nlOspfRoutes(W,id){const d=W.devs[id];if(!d.ospf)return [];const R=[],best={},seen={[id]:0},q=[{id,c:0,via:null}];
  while(q.length){q.sort((a,b)=>a.c-b.c);const n=q.shift();if(seen[n.id]<n.c)continue;const nd=W.devs[n.id];
    if(n.via){for(const i of nlOspfIfs(W,n.id))if(i.up){const k=nlNet(i.ip,i.mask)+"/"+clMaskLen(i.mask),c=n.c+1;if(!best[k]||c<best[k].m)best[k]={net:nlNet(i.ip,i.mask),len:clMaskLen(i.mask),m:c,nh:n.via.ip,ifn:n.via.ifn,t:"O"}}
      if(nd.ospf.defo&&nd.routes.some(r=>r.net==="0.0.0.0"&&r.mask==="0.0.0.0")&&!best.def)best.def={net:0,len:0,m:1,nh:n.via.ip,ifn:n.via.ifn,t:"O*E2"}}
    for(const b of nlOspfNbrs(W,n.id)){const c=n.c+1;if(seen[b.id]==null||c<seen[b.id]){seen[b.id]=c;q.push({id:b.id,c,via:n.via||{ip:b.ip,ifn:b.ifn}})}}}
  for(const k in best)R.push(best[k]);return R}
function nlTable(W,id){/* the routing table: connected, static (only if the next hop is on a connected subnet that's up), then OSPF */
  const d=W.devs[id],C=nlL3(W,id).filter(x=>x.up).map(x=>({net:nlNet(x.ip,x.mask),len:clMaskLen(x.mask),t:"C",ad:0,m:0,nh:null,ifn:x.ifn}));
  if(!nlRouts(d)){if(d.dgw&&C.some(c=>nlInNet(d.dgw,c)))C.push({net:0,len:0,t:"G",ad:1,m:0,nh:d.dgw,ifn:C.find(c=>nlInNet(d.dgw,c)).ifn});return C}
  const T=C.slice(),add=r=>{const j=T.findIndex(x=>x.net===r.net&&x.len===r.len);if(j<0)T.push(r);else if(r.ad<T[j].ad)T[j]=r};
  for(const r of d.routes){const c=C.find(x=>nlInNet(r.nh,x));if(c)add({net:clIp(r.net),len:clMaskLen(r.mask),t:"S",ad:r.ad||1,m:0,nh:r.nh,ifn:c.ifn})}
  for(const r of nlOspfRoutes(W,id))add(Object.assign({ad:110},r));return T}
const nlInNet=(ip,c)=>c.len===0||((clIp(ip)&((0xFFFFFFFF<<(32-c.len))>>>0))>>>0)===c.net;
function nlRoute(W,id,dst){/* {ifn,nh,src,r} or null */const d=W.devs[id];
  if(d.kind==="host"){const a=nlAddr(d);if(!a||!nlUp(W,id,"eth0"))return null;if(nlSame(dst,a.ip,a.mask))return {ifn:"eth0",nh:null,src:a.ip};if(a.gw&&nlSame(a.gw,a.ip,a.mask))return {ifn:"eth0",nh:a.gw,src:a.ip};return null}
  if(d.kind==="isp")return nlSame(dst,d.ip,d.mask)?{ifn:"wan",nh:null,src:d.ip}:null;
  const r=nlTable(W,id).filter(x=>nlInNet(dst,x)).sort((a,b)=>b.len-a.len||a.ad-b.ad)[0];return r?{ifn:r.ifn,nh:r.nh,src:nlIfIp(W,id,r.ifn),r}:null}

/* ---------- moving a packet ---------- */
function nlAcl(W,id,ifn,dir,p){/* null = allowed, otherwise the list that dropped it */const d=W.devs[id];if(d.kind!=="ios")return null;const i=d.ifs[ifn],n=i&&(dir==="in"?i.accIn:i.accOut),L=n&&d.acls[n];
  if(!L||!L.aces.length)return null;const m=(v,a)=>((clIp(v)&~a.wild)>>>0)===((a.net&~a.wild)>>>0);
  const x=L.aces.find(x=>m(p.src,x.src)&&m(p.dst,x.dst)&&(x.proto==="ip"||x.proto===p.proto)&&(x.port==null||x.port===p.port));if(x&&!NL_Q)x.hits=(x.hits||0)+1;
  return x&&x.act==="permit"?null:{n,dir,line:x?x.raw:null}}
const nlWhat=p=>p.proto==="icmp"?"ping":`${p.proto.toUpperCase()} ${p.port}`;
function nlFwd(W,id,p,T){/* carry one packet one way. T collects the story: steps, router hops, links crossed, quality */
  let cur=id,inIf=null;const say=(at,txt,bad)=>T.steps.push({at,txt,bad:!!bad,back:!!p.back});
  for(let g=0;g<18;g++){const d=W.devs[cur],nm=d.name;
    if(inIf&&p.back&&T.nat&&T.nat.id===cur&&p.dst===T.nat.pub){say(cur,`${nm} finds the connection in its NAT table and changes the destination back to ${T.nat.priv}.`);p.dst=T.nat.priv}
    if(nlOwns(W,cur,p.dst))return {ok:true,at:cur,ifn:inIf};
    if(cur!==id&&!nlRouts(d)){say(cur,d.kind==="isp"?(d.outage?`The provider's network is down past ${d.ip}, so the packet goes nowhere.`:`Nothing on the internet answers for ${p.dst}.`):`${nm} isn't ${p.dst} and doesn't route, so it drops the packet.`,true);return {ok:false,code:"void",at:cur}}
    if(cur!==id&&--p.ttl<=0)return {ok:false,code:"ttl",at:cur,ip:nlIfIp(W,cur,inIf)};
    const r=nlRoute(W,cur,p.dst);
    if(!r&&d.kind==="isp"){say(cur,`The reply is addressed to ${p.dst}. That's a private address, and the internet has no route to it, so the reply is lost.`,true);return {ok:false,code:"nonat",at:cur}}
    if(!r){const a=d.kind==="host"?nlAddr(d):null;
      say(cur,d.kind==="host"?(!nlUp(W,cur,"eth0")?`${nm} has no network link, so nothing leaves it.`:a.auto?`${nm} only has the self-assigned address ${a.ip}. It has no gateway, so it can't send anything off its own cable.`:!a.gw?`${p.dst} is on another network and ${nm} has no default gateway.`:`${nm}'s gateway ${a.gw} isn't inside its own subnet (${a.ip} ${a.mask}), so it can't use it.`):`${nm} has no route to ${p.dst} and no default route, so it drops the packet and says so.`,true);
      return {ok:false,code:d.kind==="host"?"nogw":"noroute",at:cur,ip:inIf?nlIfIp(W,cur,inIf):null}}
    if(!p.src)p.src=r.src;const oi=d.kind==="ios"?d.ifs[r.ifn]:null;
    if(d.kind==="ios"&&cur!==id){const x=nlAcl(W,cur,r.ifn,"out",p);if(x){say(cur,`${nm}'s access list ${x.n} (outbound on ${r.ifn}) drops ${nlWhat(p)}: ${x.line?`it matches “${x.line}”`:"no line permits it, so the implicit deny at the end applies"}.`,true);return {ok:false,code:"acl",at:cur,ip:nlIfIp(W,cur,inIf)}}
      say(cur,`${nm} looks up ${p.dst}: ${r.r.t==="C"?`it's on the directly connected network, out ${r.ifn}`:`best match ${i2ip(r.r.net)}/${r.r.len} (${r.r.t[0]==="S"?"static":"OSPF"}), next hop ${r.nh} out ${r.ifn}`}.`)}
    else if(d.kind==="host")say(cur,r.nh?`${nm} (${p.src}) sees that ${p.dst} is on another network, so it hands the packet to its gateway ${r.nh}.`:`${nm} (${p.src}) sees that ${p.dst} is on its own network and delivers it directly.`);
    if(oi&&inIf&&oi.nat==="outside"&&d.ifs[inIf].nat==="inside"&&!p.back){const n=d.nat;
      if(n&&d.acls[n.list]&&n.ifn===r.ifn&&clAclEval(d.acls[n.list],{src:p.src,dst:p.dst,proto:"ip",port:null})==="permit"){T.nat={id:cur,priv:p.src,pub:oi.ip};say(cur,`${nm} translates the source ${p.src} to its public address ${oi.ip} (PAT).`);p.src=oi.ip}}
    const nh=r.nh||p.dst,A=nlArp(W,cur,r.ifn,nh);
    if(!A.length){const y=nlWhyL2(W,cur,r.ifn,nh);T.steps.push({at:y.at||cur,txt:`${nm} asks “who has ${nh}?” and nobody answers. ${y.txt}`,bad:true,back:!!p.back});T.path.push(...y.path);return {ok:false,code:"arp",at:cur,nh,own:cur===id,ip:inIf?nlIfIp(W,cur,inIf):null}}
    if(!NL_Q)nlSeen(W,cur,nh);const s=A[W.flip&&A.length>1?1:0];if(A.length>1)T.q.dupip=nh;
    if(nlStorm(W,cur,r.ifn))T.q.storm=1;
    let giant=null;for(const h of s.path){T.path.push(h);const q=nlLinkQ(W,W.links[h.l]);for(const k of ["mis","crc","flap","cong"])if(q[k])T.q[k]=1;T.q.sp=Math.min(T.q.sp||1e9,q.sp||1e9);T.ms+=W.links[h.l].ms||0;
      const sw=W.devs[h.to];if(nlIsSw(sw)&&p.size+28>(sw.mtu||1500)&&!giant)giant=h}
    if(giant){const sw=W.devs[giant.to];say(giant.to,`${sw.name} only accepts frames with up to ${sw.mtu||1500} bytes of data. This one carries ${p.size+28}, so it's counted as a giant and dropped.`,true);return {ok:false,code:"giant",at:giant.to}}
    for(const h of s.path){const sw=W.devs[h.to];if(sw.kind==="ios"&&nlIsSw(sw)&&h.to!==s.id){const v=nlIn(W,h.to,h.in,h.tag).v;T.steps.push({at:h.to,txt:`${sw.name} switches the frame in VLAN ${v} (in on ${h.in}).`,back:!!p.back,l2:true})}}
    cur=s.id;inIf=s.ifn;
    if(W.devs[cur].kind==="ios"){const ii=nlIfIp(W,cur,inIf);if(nlRouts(W.devs[cur]))T.hops.push(ii);const x=nlAcl(W,cur,inIf,"in",p);
      if(x){say(cur,`${W.devs[cur].name}'s access list ${x.n} (inbound on ${inIf}) drops ${nlWhat(p)}: ${x.line?`it matches “${x.line}”`:"no line permits it, so the implicit deny at the end applies"}.`,true);return {ok:false,code:"acl",at:cur,ip:ii}}}
    else if(W.devs[cur].kind==="isp")T.hops.push(W.devs[cur].ip)}
  return {ok:false,code:"ttl",at:cur,ip:inIf&&nlIfIp(W,cur,inIf)}}
function nlWhyL2(W,id,ifn,ip){/* nobody answered ARP: follow the cable towards whoever should own ip and say where the frame dies */
  const own=Object.keys(W.devs).filter(k=>k!==id&&(k==="ISP"?W.devs[k].ip===ip:nlL3(W,k).some(x=>x.ip===ip))),t=own[0],nm=nlName(W,id);
  if(!t)return {txt:`No device on this network uses ${ip}.`,at:id,path:[]};
  const seen={[id]:1},q=[{id,path:[]}];let P=null;
  while(q.length&&!P){const n=q.shift();if(n.id===t){P=n.path;break}if(n.id!==id&&!nlIsSw(W.devs[n.id]))continue;
    W.links.forEach((l,k)=>{for(const [a,b] of [[l.a,l.b],[l.b,l.a]]){const [x,xi]=a.split(/:(.*)/),[y,yi]=b.split(/:(.*)/);if(x!==n.id||seen[y]||(n.id===id&&!/^Vlan/.test(ifn)&&xi!==ifn.split(".")[0]))continue;seen[y]=1;q.push({id:y,path:n.path.concat([{id:x,out:xi,to:y,in:yi,l:k}])})}})}
  if(!P)return {txt:`${nlName(W,t)} has ${ip}, but it isn't on this network segment.`,at:id,path:[]};
  const d=W.devs[id];let tag=d.kind==="ios"&&d.ifs[ifn]&&d.ifs[ifn].encap||null,v=/^Vlan/.test(ifn)?+ifn.slice(4):null;const path=[];
  for(const h of P){const a=W.devs[h.id],b=W.devs[h.to],f=nlPhy(W,h.id,h.out);
    if(h.id!==id||v!=null){if(v!=null){if(a.kind==="ios"&&!nlCarries(a.ifs[h.out],v))return {txt:a.ifs[h.out].mode==="trunk"?`VLAN ${v} isn't allowed on ${a.name}'s trunk ${h.out}.`:`The frame is in VLAN ${v}, but ${a.name} ${h.out} (towards ${b.name}) is in VLAN ${a.ifs[h.out].vlan}.`,at:h.id,path};
        const o=f.up?nlOut(W,h.id,h.out,v):null;if(f.up&&!o)return {txt:a.kind==="ap"?`${a.name} doesn't send VLAN ${v} that way.`:`${a.name} doesn't pass VLAN ${v} out of ${h.out}.`,at:h.id,path};tag=o?o.tag:tag}}
    if(!f.up)return {txt:`The link between ${a.name} ${h.out==="eth0"||h.out==="wan"?"":h.out+" "}and ${b.name} is down.`,at:h.id,path};
    path.push(Object.assign({tag},h));
    if(nlIsSw(b)){const r=nlIn(W,h.to,h.in,tag);if(r.v==null)return {txt:r.no[0].toUpperCase()+r.no.slice(1)+".",at:h.to,path};v=r.v}
    else if(!nlStation(W,h.to,h.in,tag))return {txt:tag?`The frame arrives tagged for VLAN ${tag}, and ${b.name} has no working subinterface for VLAN ${tag}.`:`${b.name} has no address on ${h.in}.`,at:h.to,path}}
  return {txt:`${nlName(W,t)} never sees the request.`,at:id,path}}
function nlRt(W,id,dst,o){/* there and back. {ok,code,at,phase,T,...}: code is why it failed, phase is "go" or "back" */
  o=o||{};const T={steps:[],hops:[],path:[],q:{},ms:0,nat:null},p={src:null,dst,proto:o.proto||"icmp",port:o.port==null?null:o.port,size:o.size||32,ttl:o.ttl||64};
  const d=W.devs[id];if(o.src)p.src=o.src;if(nlOwns(W,id,dst)){const c=o.port!=null&&nlListen(W,id,dst,{src:dst,proto:p.proto,port:p.port});return c?{ok:false,code:c,at:id,T,phase:"go",dst}:{ok:true,at:id,T,self:true,dst}}
  if(d.kind==="host"&&nlUp(W,id,"eth0")){const mtu=d.nic.mtu||1500;if(p.size+28>mtu){if(o.df)return {ok:false,code:"df",at:id,T,phase:"go",dst};p.size=mtu-28}}
  const f=nlFwd(W,id,p,T);if(!f.ok)return Object.assign(f,{phase:"go",T,dst});
  T.turn=T.steps.length;T.goHops=T.hops.slice();const at=f.at,sv=W.devs[at];
  if(o.port!=null){const c=nlListen(W,at,dst,p);if(c)return {ok:false,code:c,at,phase:"go",T,dst}}
  const b=nlFwd(W,at,{src:dst,dst:p.src,proto:p.proto,port:o.port==null?null:52011,size:p.size,ttl:64,back:true},T);
  if(!b.ok)return Object.assign(b,{phase:"back",T,dst,reached:at});
  if(b.at!==id){T.steps.push({at:b.at,txt:`The reply reaches ${nlName(W,b.at)} instead of ${nlName(W,id)}: both use ${p.src}.`,bad:true,back:true});T.q.dupip=p.src}
  if(at==="ISP")T.ms+=W.inet[dst]?W.inet[dst].ms:0;
  const twin=nlL3(W,id).find(x=>nlArp(W,id,x.ifn,x.ip).length);if(twin&&d.kind==="host")T.q.dupip=twin.ip;
  return {ok:true,at,T,dst}}
function nlListen(W,id,ip,p){/* null = something answers on this port; otherwise "refused" (nothing listening) or "filtered" (a firewall drops it) */
  const d=W.devs[id];if(d.kind==="isp"){const h=W.inet[ip];return h&&h.ports.includes(p.port)?null:"refused"}
  if(d.kind==="ios")return p.proto==="tcp"&&(p.port===22&&d.ssh||p.port===23&&d.vty.transport!=="ssh"&&d.vty.transport!=="none")?null:"refused";
  if(d.kind!=="host")return "refused";const k=Object.keys(d.svc||{}).find(n=>d.svc[n].p.includes(p.proto+p.port));
  if(!k||!d.svc[k].on)return "refused";const fw=d.ufw!==false&&d.fw&&d.fw[p.proto+p.port];if(fw==="off")return "filtered";
  if(fw==="local"){const a=nlAddr(d);if(!nlSame(p.src,a.ip,a.mask))return "filtered"}return null}
function nlLossy(T){const q=T.q;return q.storm||q.dupip||q.flap?2:q.mis||q.crc?1:0}
function nlPattern(W,T,n){/* which of n pings come back, and how slowly */const l=nlLossy(T),q=T.q,out=[],o=nlRnd(W,4);
  for(let k=0;k<n;k++){const j=(k+o)%4,ok=l===2?j%2===0:l===1?j!==2:true;let ms=T.ms+(q.storm?180+nlRnd(W,320):q.cong?140+nlRnd(W,240):q.mis?3+nlRnd(W,90):q.crc?1+nlRnd(W,24):nlRnd(W,2));out.push(ok?ms:null)}return out}

/* ---------- services on top: DHCP, DNS, web, file shares, time ---------- */
function nlSpan(s){return clIp(s.to)-clIp(s.from)+1}
function nlLeaseFrom(W,sid,scope,mac){/* the address this scope would give: the client's old one, or the lowest free one. null = pool empty */
  scope.leases=scope.leases||{};if(scope.res&&scope.res[mac])return scope.res[mac];const old=scope.leases[mac];if(old&&clIp(old)>=clIp(scope.from)&&clIp(old)<=clIp(scope.to))return old;
  const free=nlSpan(scope)-(scope.used||0),taken=new Set(Object.values(scope.leases).concat(Object.values(scope.res||{}),scope.skip||[]));
  for(let k=0;k<free;k++){const ip=i2ip((clIp(scope.from)+(scope.used||0)+k)>>>0);if(!taken.has(ip))return ip}return null}
function nlOffer(W,sid,gia,mac){/* a DHCP server hears a request that came through gateway address gia (null = same network) */
  const s=W.devs[sid];if(!s.dhcp||!s.svc||!s.svc["isc-dhcp-server"]||!s.svc["isc-dhcp-server"].on)return {why:"service"};
  const at=gia||nlAddr(s).ip,sc=s.dhcp.find(x=>nlSame(at,x.net,x.mask));if(!sc)return {why:"noscope"};if(!sc.on)return {why:"scopeoff",sc};
  const ip=nlLeaseFrom(W,sid,sc,mac);if(!ip)return {why:"full",sc};return {ip,sc}}
function nlSnoops(W,path){/* DHCP snooping: a switch drops server replies that arrive on an untrusted port. path runs client -> server */
  for(let k=path.length-1;k>=0;k--){const h=path[k],d=W.devs[h.id];if(d.kind!=="ios"||d.router||!d.snoop.on)continue;const v=nlFrameVlan(W,path,k);if(d.snoop.vlans.includes(v)&&!d.ifs[h.out].trust)return {id:h.id,ifn:h.out,v}}return null}
function nlFrameVlan(W,path,k){/* VLAN of the frame while it's inside the switch that sends hop k */const h=path[k-1];return h?nlIn(W,path[k].id,h.in,h.tag).v:null}
function nlDhcp(W,id){/* run DORA for one host. {ok,lease,srv,via} or {why,at,...} */
  const h=W.devs[id];if(!nlUp(W,id,"eth0"))return {why:"media"};let miss={why:"silence"};const got=[];
  for(const s of nlHear(W,id,"eth0")){const d=W.devs[s.id];
    if(d.kind==="host"&&d.dhcp){const o=nlOffer(W,s.id,null,h.mac);if(o.ip){const b=nlSnoops(W,s.path);if(b){miss={why:"snoop",at:b.id,ifn:b.ifn,v:b.v};continue}got.push({o,sid:s.id,sip:nlAddr(d).ip,rank:d.rogue?0:1})}else miss=Object.assign({at:s.id},o)}
    else if(d.kind==="ios"){const i=d.ifs[s.ifn];for(const hp of i.helper){const x=nlAcl(W,s.id,s.ifn,"in",{src:"0.0.0.0",dst:"255.255.255.255",proto:"udp",port:67});if(x){miss={why:"acl",at:s.id,ifn:s.ifn,acl:x.n};continue}
        const r=nlRt(W,s.id,hp,{proto:"udp",port:67,src:i.ip});if(!r.ok){miss={why:"relay",at:s.id,ifn:s.ifn,hp,r};continue}const o=nlOffer(W,r.at,i.ip,h.mac);
        if(o.ip){const b=nlSnoops(W,s.path);if(b){miss={why:"snoop",at:b.id,ifn:b.ifn,v:b.v};continue}got.push({o,sid:r.at,sip:hp,rank:2,via:s.id})}else miss=Object.assign({at:r.at,via:s.id},o)}
      if(!i.helper.length&&miss.why==="silence")miss={why:"nohelper",at:s.id,ifn:s.ifn}}}
  got.sort((a,b)=>a.rank-b.rank);const g=got[0];if(!g)return miss;const sc=g.o.sc;sc.leases[h.mac]=g.o.ip;
  return {ok:true,sid:g.sid,via:g.via,lease:{ip:g.o.ip,mask:sc.mask,gw:sc.gw,dns:[].concat(sc.dns),srv:g.sip,suffix:sc.suffix==null?"corp.local":sc.suffix,hours:sc.hours,at:W.now}}}
function nlRenew(W,id){const h=W.devs[id];if(!h.nic.dhcp)return {why:"static"};const r=nlDhcp(W,id);if(r.ok)h.lease=r.lease;else if(r.why!=="media")h.lease=h.lease&&nlStillGood(W,id)?h.lease:null;return r}
function nlStillGood(W,id){/* a client keeps its lease while the server is silent, as long as its gateway still answers */const a=W.devs[id].lease;return !!a&&!!a.gw&&nlArp(W,id,"eth0",a.gw).length>0}
function nlFqdn(n){n=String(n).toLowerCase().replace(/\.$/,"");return /\./.test(n)?n:n+".corp.local"}
function nlAsk(W,id,srv,name,depth){/* ask one DNS server one question */
  const r=nlRt(W,id,srv,{proto:"udp",port:53});if(!r.ok)return {err:r.code==="refused"?"noresp":"timeout",r,srv};const s=W.devs[r.at],n=nlFqdn(name);
  if(s.kind==="isp"){const ip=Object.keys(W.inet).find(k=>W.inet[k].name===n);return ip?{ip,srv,auth:false}:{err:"nx",srv}}
  if(!s.zone)return {err:"noresp",srv};
  if(/\.corp\.local$/.test(n)){const v=s.zone[n.replace(/\.corp\.local$/,"")];return v?{ip:v,srv,auth:true}:{err:"nx",srv}}
  if((depth||0)>2)return {err:"servfail",srv};for(const f of s.fwd||[]){const x=nlAsk(W,r.at,f,n,(depth||0)+1);if(x.ip||x.err==="nx")return Object.assign(x,{srv,auth:false})}
  return {err:"servfail",srv}}
function nlResolve(W,id,name){/* hosts file, then each DNS server in turn */if(nlIsIp(name))return {ip:name,lit:true};const h=W.devs[id],n=nlFqdn(name);
  const hf=(h.hosts||{})[name.toLowerCase()]||(h.hosts||{})[n];if(hf)return {ip:hf,via:"hosts"};const a=h.kind==="host"?nlAddr(h):null;if(!a||!nlUp(W,id,"eth0"))return {err:"offline"};if(!a.dns.length)return {err:"nodns"};
  let last=null;for(const s of a.dns){last=nlAsk(W,id,s==="127.0.0.1"?a.ip:s,name);if(last.ip||last.err==="nx")return last}return last}
function nlTcp(W,id,host,port){const n=nlResolve(W,id,host);if(!n.ip)return {ok:false,code:"name",n};const r=nlRt(W,id,n.ip,{proto:"tcp",port});return Object.assign(r,{ip:n.ip,n})}
function nlBig(W,id,r){/* full-size TCP segments: both ends agree on the smaller MTU, and every switch on the way must carry it */
  const a=W.devs[id],b=W.devs[r.at];const m=Math.min(a.nic&&a.nic.mtu||1500,b.nic&&b.nic.mtu||1500);if(m<=1500)return {ok:true};const x=nlRt(W,id,r.dst,{size:m-28,df:true});return x.ok?{ok:true}:x}
const nlDay=ms=>Math.floor(ms/864e5);
const nlTime=(W,id)=>W.now+((W.devs[id]&&W.devs[id].clock)||0);
function nlSynced(W,id){const d=W.devs[id];return !!(d.time&&d.time.on)}
function nlSyncTime(W,id,depth){/* ask the configured time source. {ok} or {why} */const d=W.devs[id];if(!d.time||!d.time.on)return {why:"service"};if((depth||0)>2)return {why:"loop"};const r=nlRt(W,id,d.time.src,{proto:"udp",port:123});if(!r.ok)return {why:"noreach",r};
  const s=W.devs[r.at];d.clock=s.kind==="isp"?0:s.clock||0;return {ok:true}}
const NL_ERR={offline:["ERR_INTERNET_DISCONNECTED","You're not connected to a network."],name:["ERR_NAME_NOT_RESOLVED","The server's IP address could not be found."],timeout:["ERR_CONNECTION_TIMED_OUT","The site took too long to respond."],refused:["ERR_CONNECTION_REFUSED","The server refused to connect."],unreach:["ERR_ADDRESS_UNREACHABLE","The address can't be reached."],date:["NET::ERR_CERT_DATE_INVALID","The certificate's dates don't match this computer's clock."],stall:["ERR_TIMED_OUT","The page starts to load, then hangs."]};
function nlWeb(W,id,url){/* what a browser shows. {ok,slow,e:[code,text],r} */
  const m=/^(https?):\/\/([^/:]+)/i.exec(/^https?:/i.test(url)?url:"https://"+url);if(!m)return {ok:false,e:["ERR_INVALID_URL","That isn't a web address."]};const tls=m[1].toLowerCase()==="https",host=m[2].toLowerCase();
  const h=W.devs[id];if(!nlUp(W,id,"eth0"))return {ok:false,k:"offline",e:NL_ERR.offline,host};
  const r=nlTcp(W,id,host,tls?443:80);if(!r.ok){const k=r.code==="name"?"name":r.code==="refused"?"refused":r.code==="arp"&&r.own?"unreach":"timeout";return {ok:false,k,e:NL_ERR[k],r,host}}
  if(tls){const c=nlCert(W,r),t=nlTime(W,id);if(c&&(t<c[0]||t>c[1]))return {ok:false,k:"date",e:NL_ERR.date,r,host,cert:c,early:t<c[0]}}
  else if(r.at==="ISP"&&W.inet[r.ip]&&W.inet[r.ip].ports.includes(443)){const x=nlWeb(W,id,"https://"+host);return x.ok?x:Object.assign(x,{redir:true})}
  if(!nlBig(W,id,r).ok)return {ok:false,k:"stall",e:NL_ERR.stall,r,host};
  const l=nlLossy(r.T);return {ok:true,slow:l>0||!!r.T.q.cong,loss:l,r,host}}
function nlCert(W,r){if(r.at==="ISP")return W.inet[r.ip].cert||null;return W.devs[r.at].cert||null}
function nlShare(W,id,host){/* open \\host in Explorer. {ok,e,r} */
  const r=nlTcp(W,id,host,445);if(!r.ok)return {ok:false,k:r.code,r,e:["0x80070035","The network path was not found."]};
  if(Math.abs(nlTime(W,id)-nlTime(W,r.at))>3e5)return {ok:false,k:"skew",r,e:["1398","There is a time and/or date difference between the client and server."]};
  const l=nlLossy(r.T);return {ok:true,r,slow:l>0,loss:l}}
function nlCopy(W,id,host){/* copy a big file: MB/s, 0 = it stalls */
  const s=nlShare(W,id,host);if(!s.ok)return Object.assign(s,{rate:0});if(!nlBig(W,id,s.r).ok)return {ok:true,stall:true,rate:0,r:s.r};
  const q=s.r.T.q,wire=q.sp>=1000?112:q.sp>=300?22:q.sp>=100?11.3:q.sp>=10?1.1:112;return {ok:true,r:s.r,rate:q.storm?.1:q.dupip||q.flap?.6:q.mis?.7:q.crc?2.4:q.cong?.9:wire,q}}

/* ---------- things that react on their own after every change ---------- */
function nlLog(W,id,msg,ago){/* ago = minutes before now, for things that happened earlier */const d=W.devs[id];(d.log=d.log||[]).push([W.now-(ago||0)*6e4,msg]);d.log.sort((a,b)=>a[0]-b[0]);if(d.log.length>14)d.log.shift()}
function nlBehind(W,id,ifn){/* MAC addresses that show up on a switch port straight from the cable */const e=nlLink(W,id,ifn);if(!e||e.l.out||e.l.cable==="cut")return [];const d=W.devs[e.id];
  if(d.kind==="dumb")return d.ports.filter(p=>p!==e.ifn).map(p=>nlLink(W,e.id,p)).filter(x=>x&&!x.l.out&&W.devs[x.id].kind==="host").map(x=>W.devs[x.id].mac);
  if(d.kind==="host")return d.off||d.nic.up===false?[]:[d.mac].concat(e.l.extra||[]);return []}
function nlSettle(W){/* port security, BPDU guard, PoE: what the gear does by itself once a change lands */
  for(const id in W.devs){const d=W.devs[id];if(d.kind!=="ios"||d.router)continue;
    let draw=d.poeUsed||0;
    for(const n of Object.keys(d.ifs)){const i=d.ifs[n];if(!/^Gi/.test(n))continue;const e=nlLink(W,id,n);
      if(i.shut){i.err=null;if(!i.ps.sticky)i.ps.macs=[]}
      if(e&&W.devs[e.id].watts){const x=W.devs[e.id],need=x.watts;let why=null;if(x.inj){x.off=!!(e.l.out||e.l.cable==="cut");i.poeWhy="inj";i.poeW=0}else{if(i.shut||i.err||e.l.out||e.l.cable==="cut")why="nolink";else if(i.poe==="never")why="off";else if(x.at&&!d.poeAt)why="class";else if(draw+need>d.poeBudget)why="budget";
        x.off=!!why;i.poeWhy=why;i.poeW=why?0:need;if(!why)draw+=need}}
      if(i.shut||i.err)continue;
      if(i.bpduguard&&!i.bpdufilter&&e&&!e.l.out&&e.l.cable!=="cut"&&nlHeardBpdu(W,id,n)){i.err="bpduguard";nlLog(W,id,`%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port ${n} with BPDU Guard enabled. Disabling port.`);nlLog(W,id,`%PM-4-ERR_DISABLE: bpduguard error detected on ${n}, putting ${n} in err-disable state`);continue}
      if(i.ps.on&&i.mode==="access"){i.ps.macs=i.ps.macs||[];for(const m of nlBehind(W,id,n)){if(i.ps.macs.includes(m))continue;if(i.ps.macs.length<i.ps.max){i.ps.macs.push(m);continue}
          i.ps.last=m;i.ps.count=(i.ps.count||0)+1;if(i.ps.viol==="shutdown"){i.err="psecure-violation";nlLog(W,id,`%PM-4-ERR_DISABLE: psecure-violation error detected on ${n}, putting ${n} in err-disable state`);nlLog(W,id,`%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address ${nlMacC(m)} on port ${nlLong(n)}.`);break}}}}
    d.poeDraw=draw}
  W.links.forEach(l=>{l.busy=null});                      /* a program hogging the line loads every link it crosses */
  for(const id in W.devs){const h=W.devs[id];if(h.job&&h.job.on&&nlUp(W,id,"eth0")){const r=nlQuiet(()=>nlRt(W,id,"198.51.100.80",{proto:"tcp",port:443}));if(r.ok)for(const x of r.T.path){if(x.id==="ISP")break;W.links[x.l].busy=x.id+":"+x.out}}}
  for(const id in W.devs){const h=W.devs[id];if(h.kind!=="host")continue;/* a link that comes back makes the PC ask for its address again */
    if(!nlUp(W,id,"eth0"))h.down=true;else if(h.down){h.down=false;if(h.nic.dhcp)nlQuiet(()=>nlRenew(W,id))}}
  return W}
function nlWait(W,min){/* time passes: PCs without an address ask again, and clocks that can sync do */W.now+=min*6e4;nlSettle(W);
  nlQuiet(()=>{for(const id in W.devs){const h=W.devs[id];if(h.kind==="host"&&h.nic.dhcp&&!h.lease&&nlUp(W,id,"eth0"))nlRenew(W,id)}
    const T=Object.keys(W.devs).filter(id=>W.devs[id].time&&W.devs[id].time.on);T.sort((a,b)=>(W.devs[b].svc.chrony?1:0)-(W.devs[a].svc.chrony?1:0));for(const id of T)nlSyncTime(W,id)});return W}
function nlHeardBpdu(W,id,ifn){/* another switch, or a loop back to ourselves through an unmanaged one */const e=nlLink(W,id,ifn),d=W.devs[e.id];if(e.l.mid&&e.l.mid.bpdu)return true;if(d.kind==="ios"&&!d.router)return !d.ifs[e.ifn].shut;if(d.kind!=="dumb")return !!d.bpdu;
  return d.ports.some(p=>{if(p===e.ifn)return false;const x=nlLink(W,e.id,p);if(!x||x.l.out||x.l.cable==="cut")return false;const y=W.devs[x.id];return y.kind==="ios"&&!y.router&&!y.ifs[x.ifn].shut&&!y.ifs[x.ifn].err&&!(y.nostp||[]).includes(10)&&!y.ifs[x.ifn].bpdufilter})}
/* ---------- console on switches and routers: the Config Lab parser plus everything that needs a live network ---------- */
const NL_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],NL_WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const nl2=n=>String(n).padStart(2,"0");
function nlStamp(ms){const t=new Date(ms);return {y:t.getUTCFullYear(),mo:t.getUTCMonth(),d:t.getUTCDate(),wd:t.getUTCDay(),h:t.getUTCHours(),mi:t.getUTCMinutes(),s:t.getUTCSeconds()}}
function nlLogT(ms){const t=nlStamp(ms);return `${NL_MON[t.mo]} ${t.d} ${nl2(t.h)}:${nl2(t.mi)}:${nl2(t.s)}`}
function nlStat(W,id,ifn){/* the words IOS uses for a port's state */const p=nlPhy(W,id,ifn),d=W.devs[id],i=d.ifs[ifn];
  if(p.up){const dead=i.mode==="access"&&!d.vlans[i.vlan];return {st:"up",pr:"up",tag:dead?"inactive":"connected",p}}
  if(p.why==="shut")return {st:"administratively down",pr:"down",tag:"disabled",p};if(p.why==="err")return {st:"down",pr:"down",tag:"err-disabled",p};
  return {st:/^Vlan/.test(ifn)&&p.why==="noport"?"up":"down",pr:"down",tag:"notconnect",p}}
function nlCount(W,id,ifn){/* interface error counters, driven by what's wrong with the cable, the duplex or the frame size */
  const i=W.devs[id].ifs[ifn],e=nlLink(W,id,ifn),p=nlPhy(W,id,ifn),s=Math.max(0,Math.floor((W.now-Math.max(i.clr||0,NL_T0-36e5))/1000)),c={runts:0,giants:0,input:0,crc:0,late:0,coll:0,resets:1,drops:0};if(!e)return c;
  const q=nlLinkQ(W,e.l);if(q.mis){if(p.dx==="half"){c.late=Math.ceil(s*.21);c.coll=Math.ceil(s*.9)}else{c.crc=Math.ceil(s*.19);c.runts=Math.ceil(s*.08);c.input=c.crc+c.runts}}
  if(q.crc){c.crc=Math.ceil(s*.62);c.input=c.crc+Math.ceil(s*.03)}if(q.flap||e.l.cable==="loose")c.resets=1+Math.ceil(s/240);
  const far=W.devs[e.id].nic;if(p.up&&!W.devs[id].router&&far&&(far.mtu||1500)>(W.devs[id].mtu||1500)){c.giants=Math.ceil(s*.34);c.input+=c.giants}if(q.cong)c.drops=Math.ceil(s*.8);return c}
function nlLoad(W,id,ifn){const e=nlLink(W,id,ifn);if(!e||!nlUp(W,id,ifn))return [0,0];if(nlStorm2(W,id,ifn))return [968,971];if(e.l.busy)return e.l.busy===id+":"+ifn?[942,31]:[31,942];const h=parseInt(W.devs[id].mac.slice(8),16)%7;return [.12+h/50,.05+h/70]}
function nlStorm2(W,id,ifn){const d=W.devs[id];if(!W.ring||!nlUp(W,id,ifn))return false;if(d.router)return nlStorm(W,id,ifn);const i=d.ifs[ifn];return Object.keys(d.vlans).some(v=>nlCarries(i,+v)&&nlStp(W,+v).storm)}
function nlShowIf(W,id,ifn){const d=W.devs[id],i=d.ifs[ifn],s=nlStat(W,id,ifn),c=nlCount(W,id,ifn),L=nlLoad(W,id,ifn),e=nlLink(W,id,ifn),sw=!d.router,vl=/^Vlan/.test(ifn);
  const fib=e&&e.l.optic,sp=s.p.up?s.p.sp:1000,r=c.crc||c.late?(c.crc>400?201:233):255;
  return [`${nlLong(ifn)} is ${s.st}, line protocol is ${s.pr}${sw&&!vl?` (${s.tag})`:""}`,`  Hardware is ${vl?"Ethernet SVI":"Gigabit Ethernet"}, address is ${nlMacC(nlMacOf(W,id,ifn))}`]
   .concat(i.desc?["  Description: "+i.desc]:[],i.ip?[`  Internet address is ${i.ip}/${clMaskLen(i.mask)}`]:[],[`  MTU ${i.mtu||(sw&&d.mtu)||1500} bytes, BW ${sp*1000} Kbit/sec, DLY 10 usec,`,`     reliability ${r}/255, txload ${Math.max(1,Math.round(L[0]/sp*255))}/255, rxload ${Math.max(1,Math.round(L[1]/sp*255))}/255`],i.encap?[`  Encapsulation 802.1Q Virtual LAN, Vlan ID ${i.encap}.`]:[],
    vl?[]:[`  ${s.p.up?`${s.p.dx==="half"?"Half":"Full"}-duplex, ${s.p.sp}Mb/s`:`${i.duplex&&i.duplex!=="auto"?i.duplex[0].toUpperCase()+i.duplex.slice(1):"Auto"}-duplex, ${i.speed&&i.speed!=="auto"?i.speed+"Mb/s":"Auto-speed"}`}, media type is ${fib?({SX:"1000BaseSX SFP",LX:"1000BaseLX SFP"})[e.side==="a"?fib.a:fib.b]:"10/100/1000BaseTX"}`],
    [`  5 minute input rate ${Math.round(L[1]*1e6)} bits/sec, ${Math.round(L[1]*180)+4} packets/sec`,`  5 minute output rate ${Math.round(L[0]*1e6)} bits/sec, ${Math.round(L[0]*180)+6} packets/sec`],
    vl?[]:[`     ${c.runts} runts, ${c.giants} giants, 0 throttles`,`     ${c.input} input errors, ${c.crc} CRC, 0 frame, 0 overrun, 0 ignored`,`     ${c.drops} output drops, ${c.coll} collisions, ${c.resets} interface resets`,`     0 babbles, ${c.late} late collision, 0 deferred`]).join("\n")}
function nlIfArg(d,raw){const n=clIfName(raw);return n&&d.ifs[n]?n:null}
const nlBadIf="% Invalid interface type and number";
function nlMacTable(W,id){/* [{v,mac,port,t}] learned from where each device's frames enter this switch */
  const R=[],add=(v,mac,port,t)=>{if(!R.some(r=>r.v===v&&r.mac===mac))R.push({v,mac,port,t})},d=W.devs[id];
  for(const k in W.devs){if(k===id||W.devs[k].off)continue;const x=W.devs[k];if(x.kind==="dumb"||x.kind==="ap")continue;
    const L=x.kind==="ios"?Object.keys(x.ifs).filter(n=>x.ifs[n].ip):[x.kind==="isp"?"wan":"eth0"];
    for(const n of L){if(!nlUp(W,k,n))continue;for(const s of nlHear(W,k,n).sw)if(s.id===id&&s.in){const i=d.ifs[s.in];add(s.v,nlMacOf(W,k,n),s.in,i&&i.ps.on?"STATIC":"DYNAMIC")}}}
  if(W.ring)for(const r of R){const st=nlStp(W,r.v);if(st.storm){const lp=nlLoopPorts(W,id,r.v);if(lp.length>1&&!d.ifs[r.port].ps.on)r.port=lp[nlRnd(W,lp.length)]}}
  return R.sort((a,b)=>a.v-b.v||(a.port<b.port?-1:1))}
function nlLoopPorts(W,id,v){return Object.keys(W.devs[id].ifs).filter(n=>{const e=nlLink(W,id,n);return e&&nlUp(W,id,n)&&nlCarries(W.devs[id].ifs[n],v)&&W.devs[e.id].kind==="dumb"})}
function nlMacShow(W,id,f){const R=nlMacTable(W,id).filter(f||(()=>true));return "          Mac Address Table\n-------------------------------------------\n\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n"+R.map(r=>`${String(r.v).padStart(4)}    ${nlMacC(r.mac)}    ${r.t.padEnd(12)}${r.port}`).join("\n")+(R.length?"\n":"")+`Total Mac Addresses for this criterion: ${R.length}`}
function nlArpShow(W,id){const L=["Protocol  Address          Age (min)  Hardware Addr   Type   Interface"];for(const x of nlL3(W,id)){if(!x.up)continue;L.push(`Internet  ${x.ip.padEnd(17)}        -  ${nlMacC(nlMacOf(W,id,x.ifn))}  ARPA   ${nlLong(x.ifn)}`);const got={};
    for(const s of nlHear(W,id,x.ifn)){const ip=nlIfIp(W,s.id,s.ifn);if(ip&&nlSame(ip,x.ip,x.mask))(got[ip]=got[ip]||[]).push(nlMacOf(W,s.id,s.ifn))}
    for(const ip of Object.keys(got).sort((a,b)=>clIp(a)-clIp(b))){const m=got[ip];L.push(`Internet  ${ip.padEnd(17)}${String(m.length>1?0:1+nlRnd(W,9)).padStart(9)}  ${nlMacC(m[m.length>1?nlRnd(W,m.length):0])}  ARPA   ${nlLong(x.ifn)}`)}}return L.join("\n")}
function nlCdp(W,id,det){const d=W.devs[id],R=[];for(const n of Object.keys(d.ifs)){if(!/^Gi\d+\/\d+$/.test(n)||!nlUp(W,id,n))continue;const e=nlLink(W,id,n),p=W.devs[e.id];if(p.kind!=="ios"&&p.kind!=="ap")continue;R.push({n,p,port:p.kind==="ap"?"Gi0":e.ifn,cap:p.kind==="ap"?"T B":p.router?"R":"S I",plat:p.kind==="ap"?"AP-9120":p.router?"ISR4321":"C9200L",ip:p.kind==="ap"?p.ip:(nlL3(W,e.id)[0]||{}).ip})}
  if(det)return R.map(r=>`-------------------------\nDevice ID: ${r.p.name}\n  IP address: ${r.ip||"none"}\nPlatform: ${r.plat},  Capabilities: ${r.cap}\nInterface: ${nlLong(r.n)},  Port ID (outgoing port): ${nlLong(r.port)}`).join("\n")||"(no CDP neighbors)";
  return "Device ID        Local Intrfce   Holdtme   Capability   Platform    Port ID\n"+(R.map(r=>`${r.p.name.padEnd(17)}${("Gig "+r.n.slice(2)).padEnd(16)}${String(121+parseInt(r.n.split("/")[1],10)).padEnd(10)}${r.cap.padEnd(13)}${r.plat.padEnd(12)}${r.port.replace("Gi","Gig ")}`).join("\n")||"(no neighbors heard)")+`\n\nTotal cdp entries displayed : ${R.length}`}
function nlShowPs(W,id,n){const d=W.devs[id],i=d.ifs[n],p=i.ps,on=p.on,st=!on?"Secure-down":i.err==="psecure-violation"?"Secure-shutdown":nlUp(W,id,n)?"Secure-up":"Secure-down",m=(p.macs||[]);
  return `Port Security              : ${on?"Enabled":"Disabled"}\nPort Status                : ${st}\nViolation Mode             : ${p.viol[0].toUpperCase()+p.viol.slice(1)}\nMaximum MAC Addresses      : ${p.max}\nTotal MAC Addresses        : ${m.length}\nSticky MAC Addresses       : ${p.sticky?m.length:0}\nLast Source Address:Vlan   : ${p.last?nlMacC(p.last)+":"+i.vlan:m.length?nlMacC(m[m.length-1])+":"+i.vlan:"0000.0000.0000:0"}\nSecurity Violation Count   : ${p.count||0}`}
function nlShowTrunk(W,id){const d=W.devs[id],t=Object.keys(d.ifs).filter(n=>d.ifs[n].mode==="trunk"&&nlUp(W,id,n));if(!t.length)return "(no trunks are up)";const pad=(n,x)=>n.padEnd(12)+x,rng=a=>{const o=[];for(let k=0;k<a.length;k++){let j=k;while(a[j+1]===a[j]+1)j++;o.push(j>k?a[k]+"-"+a[j]:""+a[k]);k=j}return o.join(",")||"none"};
  const act=n=>Object.keys(d.vlans).map(Number).filter(v=>nlCarries(d.ifs[n],v)),fwd=n=>act(n).filter(v=>!(W.ring&&nlStp(W,v).blk[id+":"+n]));
  return "Port        Mode         Encapsulation  Status        Native vlan\n"+t.map(n=>pad(n,`on           802.1q         trunking      ${d.ifs[n].native}`)).join("\n")+"\n\nPort        Vlans allowed on trunk\n"+t.map(n=>pad(n,d.ifs[n].allowed==="all"?"1-4094":rng(d.ifs[n].allowed))).join("\n")
   +"\n\nPort        Vlans allowed and active in management domain\n"+t.map(n=>pad(n,rng(act(n)))).join("\n")+"\n\nPort        Vlans in spanning tree forwarding state and not pruned\n"+t.map(n=>pad(n,rng(fwd(n)))).join("\n")}
function nlShowVlan(W,id){const d=W.devs[id];return "VLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------\n"+Object.keys(d.vlans).map(v=>{const P=Object.keys(d.ifs).filter(n=>/^Gi/.test(n)&&d.ifs[n].mode==="access"&&d.ifs[n].vlan===+v),R=[];for(let k=0;k<P.length;k+=4)R.push(P.slice(k,k+4).join(", "));
    return `${v.padEnd(5)}${String(d.vlans[v]).padEnd(33)}active    ${R.join("\n"+" ".repeat(48))}`}).join("\n")}
function nlShowStatus(W,id){const d=W.devs[id];return "Port      Name               Status       Vlan       Duplex  Speed Type\n"+Object.keys(d.ifs).filter(n=>/^Gi\d+\/\d+$/.test(n)).map(n=>{const i=d.ifs[n],s=nlStat(W,id,n),e=nlLink(W,id,n),o=e&&e.l.optic,auto=!i.duplex||i.duplex==="auto",as=!i.speed||i.speed==="auto";
    return `${n.padEnd(10)}${(i.desc||"").slice(0,18).padEnd(19)}${s.tag.padEnd(13)}${(d.router||i.routed?"routed":i.mode==="trunk"&&s.p.up?"trunk":String(i.vlan)).padEnd(11)}${(s.p.up?(auto?"a-":"")+s.p.dx:i.duplex||"auto").padStart(6)}${(s.p.up?(as?"a-":"")+s.p.sp:i.speed||"auto").padStart(7)} ${o?"1000Base"+(e.side==="a"?o.a:o.b):"10/100/1000BaseTX"}`}).join("\n")}
function nlShowRoute(W,id){const d=W.devs[id];if(!nlRouts(d))return d.dgw?`Default gateway is ${d.dgw}\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty`:"Default gateway is not set";
  const T=nlTable(W,id).slice().sort((a,b)=>a.net-b.net||a.len-b.len),def=T.find(r=>r.len===0),L=["Codes: L - local, C - connected, S - static, O - OSPF, E2 - OSPF external type 2","       * - candidate default","",def?`Gateway of last resort is ${def.nh} to network 0.0.0.0`:"Gateway of last resort is not set",""];
  for(const r of T){const c=r.t==="C";L.push(`${(r.t==="S"&&r.len===0?"S*":r.t).padEnd(6)}${i2ip(r.net)}/${r.len} ${c?`is directly connected, ${nlLong(r.ifn)}`:`[${r.ad}/${r.m}] via ${r.nh}${r.t[0]==="O"?`, 00:41:07, ${nlLong(r.ifn)}`:""}`}`);if(c)L.push(`L     ${nlIfIp(W,id,r.ifn)}/32 is directly connected, ${nlLong(r.ifn)}`)}return L.join("\n")}
function nlShowStp(W,id,v){const d=W.devs[id];if(!d.vlans[v]||(d.nostp||[]).includes(v))return `Spanning tree instance(s) for vlan ${v} does not exist.`;const t=nlStp(W,v),top=t.rootOf[id],R=W.devs[top],me=clStp(d,v)+v;
  const P=t.ports.filter(k=>k.split(":")[0]===id).map(k=>{const n=k.split(/:(.*)/)[1];return `${n.padEnd(20)}${(t.role[k]||"Desg").padEnd(5)}${t.blk[k]?"BLK":"FWD"} 4         128.${n.split("/")[1].padEnd(5)}P2p${d.ifs[n].portfast?" Edge":""}${d.ifs[n].bpdufilter?" (BPDU filter)":""}`});
  return `VLAN${String(v).padStart(4,"0")}\n  Spanning tree enabled protocol rstp\n  Root ID    Priority    ${clStp(R,v)+v}\n             Address     ${nlMacC(R.mac)}\n             ${top===id?"This bridge is the root":`Cost        ${t.cost[id]}`}\n\n  Bridge ID  Priority    ${me}  (priority ${me-v} sys-id-ext ${v})\n             Address     ${nlMacC(d.mac)}\n\nInterface           Role Sts Cost      Prio.Nbr Type\n------------------- ---- --- --------- -------- ----------------\n${P.join("\n")}`}
function nlShowPoe(W,id){const d=W.devs[id];if(d.router||!d.poeBudget)return "% This device doesn't supply PoE.";const P=Object.keys(d.ifs).filter(n=>/^Gi/.test(n)).map(n=>{const i=d.ifs[n],e=nlLink(W,id,n),x=e&&W.devs[e.id];const on=x&&x.watts&&i.poeW;
    return `${n.padEnd(10)}${(i.poe||"auto").padEnd(7)}${(i.poe==="never"?"off":on?"on":x&&x.watts&&(i.poeWhy==="budget"||i.poeWhy==="class")?"power-deny":"off").padEnd(11)}${(on?i.poeW.toFixed(1):"0.0").padEnd(8)}${(x&&x.watts&&i.poe!=="never"&&i.poeWhy!=="nolink"?x.model||x.name:"n/a").padEnd(20)}${(x&&x.watts&&i.poe!=="never"&&i.poeWhy!=="nolink"?x.at?"4":"3":"n/a").padEnd(6)}${d.poeAt?"30.0":"15.4"}`});
  return `Module   Available     Used     Remaining\n          (Watts)     (Watts)    (Watts)\n------   ---------   --------   ---------\n1           ${d.poeBudget.toFixed(1)}      ${(d.poeDraw||0).toFixed(1)}       ${(d.poeBudget-(d.poeDraw||0)).toFixed(1)}\nInterface Admin  Oper       Power   Device              Class Max\n                            (Watts)\n--------- ------ ---------- ------- ------------------- ----- ----\n${P.join("\n")}`}
function nlShowNbr(W,id){const d=W.devs[id];if(!d.ospf)return "";const N=nlOspfNbrs(W,id);return N.length?"Neighbor ID     Pri   State           Dead Time   Address         Interface\n"+N.map(n=>`${String(nlRid(W,n.id)).padEnd(16)}  1   FULL/${clIp(n.ip)>clIp(nlIfIp(W,id,n.ifn))?"DR ":"BDR"}        00:00:3${nlRnd(W,9)}    ${n.ip.padEnd(16)}${nlLong(n.ifn)}`).join("\n"):"(no neighbors)"}
function nlShowOspfIf(W,id){const d=W.devs[id];if(!d.ospf)return "%OSPF: Router process not running";const N=nlOspfNbrs(W,id);return "Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C\n"+nlOspfIfs(W,id).map(i=>{const c=N.filter(n=>n.ifn===i.ifn).length;return `${i.ifn.padEnd(13)}${String(d.ospf.pid).padEnd(6)}${String(i.area).padEnd(16)}${(i.ip+"/"+clMaskLen(i.mask)).padEnd(19)}1     ${(!i.up?"DOWN":i.passive?"PASS":"DR").padEnd(6)}${c}/${c}`}).join("\n")}
function nlShowProto(W,id){const d=W.devs[id];if(!d.ospf)return "*** IP Routing is NSF aware ***\n\n(no routing protocol is running)";const o=d.ospf;return `Routing Protocol is "ospf ${o.pid}"\n  Router ID ${nlRid(W,id)}\n${o.defo?"  It is an autonomous system boundary router\n  Default information originate\n":""}  Routing for Networks:\n${o.nets.map(n=>`    ${n.k} area ${n.area}`).join("\n")||"    (none)"}\n  Passive Interface(s):\n${o.passive.map(p=>"    "+nlLong(p)).join("\n")||"    (none)"}\n  Distance: (default is 110)`}
function nlNatState(W,id){const d=W.devs[id],n=d.nat,inn=Object.keys(d.ifs).filter(k=>d.ifs[k].nat==="inside"),out=Object.keys(d.ifs).filter(k=>d.ifs[k].nat==="outside");const R=[];
  if(n&&out.includes(n.ifn))nlQuiet(()=>{for(const k in W.devs){const h=W.devs[k];if(h.kind!=="host"||!(h.zone||h.os==="win"))continue;const [dst,o]=h.zone?[(h.fwd||[])[0]||"8.8.8.8",{proto:"udp",port:53}]:["198.51.100.80",{proto:"tcp",port:443}],r=nlRt(W,k,dst,o);if(r.T.nat&&r.T.nat.id===id)R.push({priv:r.T.nat.priv,pub:r.T.nat.pub,far:dst+":"+o.port,proto:o.proto})}});return {n,inn,out,R}}
function nlShowNat(W,id){const s=nlNatState(W,id);return s.R.length?"Pro  Inside global         Inside local          Outside local         Outside global\n"+s.R.map((r,k)=>`${r.proto}  ${(r.pub+":"+(1024+k*7)).padEnd(22)}${(r.priv+":"+(51200+k*311)).padEnd(22)}${r.far.padEnd(22)}${r.far}`).join("\n"):"(no translations)"}
function nlShowNatStats(W,id){const s=nlNatState(W,id);return `Total active translations: ${s.R.length} (0 static, ${s.R.length} dynamic; ${s.R.length} extended)\nOutside interfaces:\n  ${s.out.map(nlLong).join(", ")||"(none)"}\nInside interfaces:\n  ${s.inn.map(nlLong).join(", ")||"(none)"}\nHits: ${s.R.length?48213:0}  Misses: ${s.R.length?122:0}\nDynamic mappings:\n-- Inside Source\n${s.n?`[Id: 1] access-list ${s.n.list} interface ${nlLong(s.n.ifn)} refcount ${s.R.length}`:"(none)"}`}
function nlShowAcl(d){return Object.keys(d.acls).map(n=>`${d.acls[n].type==="std"?"Standard":"Extended"} IP access list ${n}\n`+d.acls[n].aces.map(x=>`    ${x.seq} ${x.raw}${x.hits?` (${x.hits} match${x.hits>1?"es":""})`:""}`).join("\n")).join("\n")||"(no access lists)"}
function nlShowIpIf(W,id,n){const d=W.devs[id],i=d.ifs[n],s=nlStat(W,id,n);return `${nlLong(n)} is ${s.st}, line protocol is ${s.pr}\n`+(i.ip?`  Internet address is ${i.ip}/${clMaskLen(i.mask)}\n  Broadcast address is 255.255.255.255\n  MTU is ${i.mtu||1500} bytes\n  Helper address is ${i.helper.length?i.helper.join(", "):"not set"}\n  Outgoing access list is ${i.accOut||"not set"}\n  Inbound  access list is ${i.accIn||"not set"}\n  Proxy ARP is ${i.noproxy?"disabled":"enabled"}`:"  Internet protocol processing disabled")}
function nlShowSnoop(W,id){const d=W.devs[id];return `Switch DHCP snooping is ${d.snoop.on?"enabled":"disabled"}\nDHCP snooping is configured on following VLANs:\n${d.snoop.vlans.join(",")||"none"}\n\nInterface                  Trusted    Rate limit (pps)\n-----------------------    -------    ----------------\n${Object.keys(d.ifs).filter(n=>d.ifs[n].trust).map(n=>nlLong(n).padEnd(27)+"yes        unlimited").join("\n")}`}
function nlShowOptic(W,id){const d=W.devs[id],L=["                                 Optical   Optical","           Temperature  Voltage  Tx Power  Rx Power","Port       (Celsius)    (Volts)  (dBm)     (dBm)","---------  -----------  -------  --------  --------"];let any=0;
  for(const n of Object.keys(d.ifs)){const e=nlLink(W,id,n);if(!e||!e.l.optic)continue;const bad=nlAdmin(W,e.id,e.ifn)?"txrx":nlOptic(e.l);any=e.side==="a"?e.l.optic.a:e.l.optic.b;L.push(`${n.padEnd(11)}${"33.4".padEnd(13)}${"3.28".padEnd(9)}${"-5.1".padEnd(10)}${e.l.out||bad==="txrx"||e.l.cable==="cut"?"-40.0  (no light)":bad==="weak"?e.l.optic.rx.toFixed(1)+"  (low alarm)":bad==="mismatch"?"-33.6  (low alarm)":"-6.4"}`)}return any?L.join("\n")+`\n(a 1000Base${any} receiver needs ${any==="SX"?"-17":"-19"} dBm or stronger)`:"% No optical transceivers on this device."}
function nlRunIf(d,n){const i=d.ifs[n],s=["interface "+nlLong(n)],on=(c,t)=>{if(c)s.push(" "+t)};on(i.desc,"description "+i.desc);on(i.encap,"encapsulation dot1Q "+i.encap);
  if(!d.router&&/^Gi/.test(n)){if(i.routed)s.push(" no switchport");else if(i.mode==="trunk"){on(i.native!==1,"switchport trunk native vlan "+i.native);on(i.allowed!=="all","switchport trunk allowed vlan "+(i.allowed.length?i.allowed:["none"]).toString());s.push(" switchport mode trunk")}else{on(i.vlan!==1,"switchport access vlan "+i.vlan);s.push(" switchport mode access")}}
  if(i.ps.on){on(i.ps.max!==1,"switchport port-security maximum "+i.ps.max);on(i.ps.viol!=="shutdown","switchport port-security violation "+i.ps.viol);if(i.ps.sticky){s.push(" switchport port-security mac-address sticky");(i.ps.macs||[]).forEach(m=>s.push(" switchport port-security mac-address sticky "+nlMacC(m)))}s.push(" switchport port-security")}
  if(i.ip)s.push(` ip address ${i.ip} ${i.mask}`);else if(d.router&&!i.encap)s.push(" no ip address");i.helper.forEach(h=>s.push(" ip helper-address "+h));on(i.noproxy,"no ip proxy-arp");on(i.accIn,`ip access-group ${i.accIn} in`);on(i.accOut,`ip access-group ${i.accOut} out`);on(i.nat,"ip nat "+i.nat);on(i.hello,"ip ospf hello-interval "+i.hello);on(i.mtu,"mtu "+i.mtu);
  on(i.trust,"ip dhcp snooping trust");on(i.speed&&i.speed!=="auto","speed "+i.speed);on(i.duplex&&i.duplex!=="auto","duplex "+i.duplex);on(i.poe==="never","power inline never");on(i.portfast,"spanning-tree portfast");on(i.bpdufilter,"spanning-tree bpdufilter enable");on(i.bpduguard,"spanning-tree bpduguard enable");on(i.shut,"shutdown");return s.join("\n")}
function nlRun(d){const L=["hostname "+d.name];if(d.domain)L.push("ip domain name "+d.domain);if(d.iprouting&&!d.router)L.push("ip routing");if(d.mtu)L.push("system mtu "+d.mtu);if(d.snoop.vlans.length)L.push("ip dhcp snooping vlan "+d.snoop.vlans.join(","));if(d.snoop.on)L.push("ip dhcp snooping");
  if(!d.router)L.push(["spanning-tree mode rapid-pvst"].concat((d.nostp||[]).map(v=>"no spanning-tree vlan "+v),Object.keys(d.stp||{}).map(v=>`spanning-tree vlan ${v} priority ${d.stp[v]}`)).join("\n"));
  Object.keys(d.vlans).filter(v=>v!=="1"&&!d.router).forEach(v=>L.push(`vlan ${v}\n name ${d.vlans[v]}`));Object.keys(d.ifs).forEach(n=>L.push(nlRunIf(d,n)));
  if(d.ospf)L.push(`router ospf ${d.ospf.pid}`+(d.ospf.rid?"\n router-id "+d.ospf.rid:"")+d.ospf.passive.map(p=>"\n passive-interface "+nlLong(p)).join("")+d.ospf.nets.map(n=>`\n network ${n.k} area ${n.area}`).join("")+(d.ospf.defo?"\n default-information originate":""));
  if(d.dgw)L.push("ip default-gateway "+d.dgw);if(d.nat)L.push(`ip nat inside source list ${d.nat.list} interface ${nlLong(d.nat.ifn)}${d.nat.overload?" overload":""}`);if(d.routes.length)L.push(d.routes.map(r=>`ip route ${r.net} ${r.mask} ${r.nh}${r.ad>1?" "+r.ad:""}`).join("\n"));
  Object.keys(d.acls).forEach(n=>L.push(`ip access-list ${d.acls[n].type==="std"?"standard":"extended"} ${n}\n`+d.acls[n].aces.map(x=>` ${x.seq} ${x.raw}`).join("\n")));if(d.ntp)L.push("ntp server "+d.ntp);L.push(`line vty 0 15\n${d.vty.login==="local"?" login local\n":""} transport input ${d.vty.transport}`);return "Building configuration...\n\nCurrent configuration:\n!\n"+L.join("\n!\n")+"\n!\nend"}
function nlIosPing(W,id,a){const dst=nlIsIp(a[0])?a[0]:({"dns.google":"8.8.8.8"})[a[0].toLowerCase()]||(nlFqdn(a[0]),null);if(!dst)return `Translating "${a[0]}"\n% Unrecognized host or address, or protocol not running.`;
  let src=null;if(a[1]){const n=clIfName(a[1]);src=nlIsIp(a[1])?a[1]:n&&nlIfIp(W,id,n);if(!src||!nlOwns(W,id,src))return "% Invalid source. Must use a working IP address or interface of this router."}
  const r=nlRt(W,id,dst,{src}),P=r.ok?nlPattern(W,r.T,5):null,un=!r.ok&&r.ip&&(r.code==="noroute"||r.code==="acl"),s=r.ok?P.map(x=>x==null?".":"!").join(""):un?"U.U.U":".....",n=(s.match(/!/g)||[]).length;
  const ms=r.ok?P.filter(x=>x!=null).map(x=>Math.max(1,x)):[];return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${dst}, timeout is 2 seconds:\n${src?`Packet sent with a source address of ${src}\n`:""}${s}\nSuccess rate is ${n*20} percent (${n}/5)${n?`, round-trip min/avg/max = ${Math.min(...ms)}/${Math.round(ms.reduce((x,y)=>x+y,0)/ms.length)}/${Math.max(...ms)} ms`:""}`}
function nlTrace(W,id,dst){/* [{ip|null, flag}] one entry per hop */const out=[],d=W.devs[id];for(let t=1;t<=12;t++){const T={steps:[],hops:[],path:[],q:{},ms:0,nat:null},p={src:null,dst,proto:"icmp",port:null,size:32,ttl:t};if(d.kind==="ios")p.ttl=t;const f=nlFwd(W,id,p,T);
    const back=(at,src)=>nlFwd(W,at,{src,dst:p.src,proto:"icmp",port:null,size:32,ttl:64,back:true},T).ok;
    if(f.ok){if(f.at==="ISP"&&W.inet[dst]&&dst!==W.devs.ISP.ip){const ok=back("ISP",dst);out.push({ip:ok?W.devs.ISP.ip:null,ms:T.ms});for(const h of W.inet[dst].via||[])out.push({ip:ok?h:null,ms:T.ms+(W.inet[dst].ms>>1)});out.push({ip:ok?dst:null,end:ok,ms:T.ms+W.inet[dst].ms});if(!ok)for(let k=0;k<2;k++)out.push({ip:null});return out}
      const ok=back(f.at,dst);out.push({ip:ok?dst:null,end:ok,ms:T.ms});if(!ok){for(let k=0;k<3;k++)out.push({ip:null})}return out}
    if(f.code==="ttl"&&f.ip){out.push({ip:back(f.at,f.ip)?f.ip:null,ms:T.ms});continue}
    if((f.code==="noroute"||f.code==="acl")&&f.ip){out.push({ip:f.ip,flag:f.code});return out}
    if(f.code==="void"&&f.at==="ISP"){out.push({ip:W.devs.ISP.ip,ms:T.ms});}
    out.push({ip:null,flag:f.code,own:f.at===id});if(f.at===id)return out;out.push({ip:null},{ip:null});return out}return out}
function nlIosTrace(W,id,a){if(!nlIsIp(a[0]))return `Translating "${a[0]}"\n% Unrecognized host or address.`;const H=nlTrace(W,id,a[0]);return `Type escape sequence to abort.\nTracing the route to ${a[0]}\nVRF info: (vrf in name/id, vrf out name/id)\n`+H.map((h,k)=>`  ${k+1} ${h.ip?`${h.ip} ${h.flag==="noroute"?"!H  !H  !H":h.flag==="acl"?"!A  !A  !A":`${(h.ms||0)+1} msec ${(h.ms||0)+1} msec ${(h.ms||0)+2} msec`}`:" *  *  *"}`).join("\n")}
/* patterns that only make sense with a network attached. Same pattern text as a Config Lab entry = replaces it */
const nlW=()=>CL.net,nlI=()=>CL.nid;
const NL_IOS=[
 ["priv","show running-config",d=>nlRun(d)],["priv","show startup-config",d=>d.start||"startup-config is not present"],["priv","show running-config interface REST",(d,a)=>{const n=nlIfArg(d,a[0]);return n?"Building configuration...\n\n"+nlRunIf(d,n)+"\nend":nlBadIf}],
 ["priv","show ip interface brief",d=>"Interface              IP-Address      OK? Method Status                Protocol\n"+Object.keys(d.ifs).filter(n=>d.router||!/^Vlan1$/.test(n)).map(n=>{const i=d.ifs[n],s=nlStat(nlW(),nlI(),n);return `${(/^Gi/.test(n)?nlLong(n):n).padEnd(23)}${(i.ip||"unassigned").padEnd(16)}YES ${i.ip?"manual":"unset "} ${s.st.padEnd(22)}${s.pr}`}).join("\n")],
 ["priv","show ip interface REST",(d,a)=>{const n=nlIfArg(d,a[0]);return n?nlShowIpIf(nlW(),nlI(),n):nlBadIf}],
 ["priv","show interfaces",d=>Object.keys(d.ifs).filter(n=>nlLink(nlW(),nlI(),n)).map(n=>nlShowIf(nlW(),nlI(),n)).join("\n")],
 ["priv","show interfaces REST",(d,a)=>{const m=/^(.*?)\s+(switchport|status|transceiver|trunk|description)$/i.exec(a[0]),n=nlIfArg(d,m?m[1]:a[0]);if(!n)return nlBadIf;const W=nlW(),id=nlI(),i=d.ifs[n];if(!m)return nlShowIf(W,id,n);const k=m[2].toLowerCase();
   if(k==="status")return nlPick(nlShowStatus(W,id),n,1);if(k==="transceiver")return nlPick(nlShowOptic(W,id),n,4);if(k==="description")return `${n}  ${i.desc||""}`;if(k==="trunk")return nlShowTrunk(W,id);if(d.router)return "% Not a switch port";
   return `Name: ${n}\nSwitchport: Enabled\nAdministrative Mode: ${i.mode==="trunk"?"trunk":"static access"}\nOperational Mode: ${nlUp(W,id,n)?i.mode==="trunk"?"trunk":"static access":"down"}\nAccess Mode VLAN: ${i.vlan} (${d.vlans[i.vlan]||"Inactive"})\nTrunking Native Mode VLAN: ${i.native} (${d.vlans[i.native]||"Inactive"})\nTrunking VLANs Enabled: ${i.allowed==="all"?"ALL":i.allowed.join(",")}`}],
 ["priv","show interfaces status",()=>nlShowStatus(nlW(),nlI())],["priv","show interfaces status err-disabled",d=>"Port      Name               Status       Reason\n"+Object.keys(d.ifs).filter(n=>d.ifs[n].err&&!d.ifs[n].shut).map(n=>`${n.padEnd(10)}${(d.ifs[n].desc||"").slice(0,18).padEnd(19)}err-disabled ${d.ifs[n].err}`).join("\n")],["priv","show interfaces trunk",()=>nlShowTrunk(nlW(),nlI())],["priv","show interfaces transceiver",()=>nlShowOptic(nlW(),nlI())],
 ["priv","show interfaces description",d=>"Interface  Status         Protocol Description\n"+Object.keys(d.ifs).filter(n=>/^Gi/.test(n)).map(n=>{const s=nlStat(nlW(),nlI(),n);return `${n.padEnd(11)}${(s.st==="administratively down"?"admin down":s.st).padEnd(15)}${s.pr.padEnd(9)}${d.ifs[n].desc||""}`}).join("\n")],
 ["priv","show interfaces counters errors",d=>"Port        Align-Err     FCS-Err    Rcv-Err  UnderSize  Late-Col   Giants\n"+Object.keys(d.ifs).filter(n=>/^Gi\d+\/\d+$/.test(n)&&nlLink(nlW(),nlI(),n)).map(n=>{const c=nlCount(nlW(),nlI(),n);return n.padEnd(12)+[0,c.crc,c.input,c.runts,c.late,c.giants].map((x,k)=>String(x).padStart([9,12,11,11,10,9][k])).join("")}).join("\n")],
 ["priv","show mac address-table",()=>nlMacShow(nlW(),nlI())],["priv","show mac-address-table",()=>nlMacShow(nlW(),nlI())],["priv","show mac address-table REST",(d,a)=>nlMacFind(d,a[0])],["priv","show mac-address-table REST",(d,a)=>nlMacFind(d,a[0])],
 ["priv","show ip arp",()=>nlArpShow(nlW(),nlI())],["priv","show arp",()=>nlArpShow(nlW(),nlI())],["priv","show cdp neighbors",()=>nlCdp(nlW(),nlI())],["priv","show cdp neighbors detail",()=>nlCdp(nlW(),nlI(),1)],["priv","show lldp neighbors",()=>nlCdp(nlW(),nlI()).replace("cdp entries","entries")],["priv","show lldp neighbors detail",()=>nlCdp(nlW(),nlI(),1).replace("CDP","LLDP")],
 ["priv","show vlan",()=>nlShowVlan(nlW(),nlI())],["priv","show vlan brief",()=>nlShowVlan(nlW(),nlI())],["priv","show vlan id N",(d,a)=>d.vlans[a[0]]?nlPick(nlShowVlan(nlW(),nlI()),a[0],2):`VLAN id ${a[0]} not found in current VLAN database`],
 ["priv","show ip route",()=>nlShowRoute(nlW(),nlI())],["priv","show ip route IP",(d,a)=>{const r=nlRoute(nlW(),nlI(),a[0]);return r&&r.r?`Routing entry for ${i2ip(r.r.net)}/${r.r.len}\n  Known via "${r.r.t==="C"?"connected":r.r.t[0]==="S"?"static":"ospf 1"}", distance ${r.r.ad}, metric ${r.r.m}\n  * ${r.nh||"directly connected"}, via ${nlLong(r.ifn)}`:"% Network not in table"}],
 ["priv","show access-lists",d=>nlShowAcl(d)],["priv","show ip access-lists",d=>nlShowAcl(d)],["priv","show port-security interface REST",(d,a)=>{const n=nlIfArg(d,a[0]);return n?nlShowPs(nlW(),nlI(),n):nlBadIf}],
 ["priv","show port-security",d=>"Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action\n                (Count)       (Count)          (Count)\n---------------------------------------------------------------------------\n"+(Object.keys(d.ifs).filter(n=>d.ifs[n].ps.on).map(n=>{const p=d.ifs[n].ps;return `${n.padStart(11)}${String(p.max).padStart(15)}${String((p.macs||[]).length).padStart(13)}${String(p.count||0).padStart(19)}  ${p.viol[0].toUpperCase()+p.viol.slice(1)}`}).join("\n")||"(none)")],
 ["priv","show port-security address",d=>"Vlan    Mac Address       Type            Ports\n----    -----------       ----            -----\n"+Object.keys(d.ifs).filter(n=>d.ifs[n].ps.on).flatMap(n=>(d.ifs[n].ps.macs||[]).map(m=>`${String(d.ifs[n].vlan).padStart(4)}    ${nlMacC(m)}    ${(d.ifs[n].ps.sticky?"SecureSticky":"SecureDynamic").padEnd(16)}${n}`)).join("\n")],
 ["priv","show ip dhcp snooping",()=>nlShowSnoop(nlW(),nlI())],["priv","show ip dhcp snooping binding",()=>{const W=nlW(),id=nlI(),d=W.devs[id];return "MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface\n------------------  ---------------  ----------  -------------  ----  ---------\n"+(d.snoop.on?nlMacTable(W,id).filter(r=>d.snoop.vlans.includes(r.v)).map(r=>{const k=Object.keys(W.devs).find(x=>W.devs[x].mac===r.mac&&W.devs[x].lease);return k?`${nlMacL(r.mac).toUpperCase().padEnd(20)}${W.devs[k].lease.ip.padEnd(17)}${"85213".padEnd(12)}dhcp-snooping   ${r.v}    ${r.port}`:null}).filter(Boolean).join("\n"):"")}],
 ["priv","show spanning-tree",d=>Object.keys(d.vlans).filter(v=>v!=="1"&&d.vlans[v]!=="PARKING").map(v=>nlShowStp(nlW(),nlI(),+v)).join("\n\n")],["priv","show spanning-tree vlan N",(d,a)=>nlShowStp(nlW(),nlI(),+a[0])],
 ["priv","show power inline",()=>nlShowPoe(nlW(),nlI())],["priv","show power inline REST",(d,a)=>{const n=nlIfArg(d,a[0]);return n?nlPick(nlShowPoe(nlW(),nlI()),n,7,4):nlBadIf}],
 ["priv","show ip ospf neighbor",()=>nlShowNbr(nlW(),nlI())],["priv","show ip ospf interface brief",()=>nlShowOspfIf(nlW(),nlI())],["priv","show ip ospf interface REST",(d,a)=>{const n=nlIfArg(d,a[0]),o=n&&nlOspfIfs(nlW(),nlI()).find(x=>x.ifn===n);return !n?nlBadIf:!o?`%OSPF: OSPF not enabled on ${nlLong(n)}`:`${nlLong(n)} is up, line protocol is ${o.up?"up":"down"}\n  Internet Address ${o.ip}/${clMaskLen(o.mask)}, Area ${o.area}\n  Process ID ${d.ospf.pid}, Router ID ${nlRid(nlW(),nlI())}, Network Type BROADCAST, Cost: 1\n  Timer intervals configured, Hello ${o.hello}, Dead ${o.hello*4}, Wait ${o.hello*4}, Retransmit 5\n${o.passive?"    No Hellos (Passive interface)":"    Hello due in 00:00:0"+(1+nlRnd(nlW(),8))}\n  Neighbor Count is ${nlOspfNbrs(nlW(),nlI()).filter(x=>x.ifn===n).length}`}],
 ["priv","show ip protocols",()=>nlShowProto(nlW(),nlI())],["priv","show ip nat translations",()=>nlShowNat(nlW(),nlI())],["priv","show ip nat statistics",()=>nlShowNatStats(nlW(),nlI())],
 ["priv","show clock",()=>{const t=nlStamp(nlTime(nlW(),nlI()));return `${nl2(t.h)}:${nl2(t.mi)}:${nl2(t.s)}.372 EST ${NL_WD[t.wd]} ${NL_MON[t.mo]} ${t.d} ${t.y}`}],
 ["priv","show logging",d=>`Syslog logging: enabled\n    Console logging: level debugging\n    Buffer logging:  level debugging, ${(d.log||[]).length} messages logged\n\nLog Buffer (16384 bytes):\n`+((d.log||[]).map(([t,m])=>nlLogT(t)+": "+m).join("\n")||"(empty)")],
 ["priv","show processes cpu",d=>{const W=nlW(),st=!d.router&&W.ring&&Object.keys(d.vlans).some(v=>nlStp(W,+v).storm);return `CPU utilization for five seconds: ${st?"97%/81%":"6%/1%"}; one minute: ${st?"96%":"6%"}; five minutes: ${st?"95%":"5%"}`}],
 ["priv","show version",d=>`Cisco IOS XE Software, Version 17.09.04a\n${d.name} uptime is ${d.uptime||"41 weeks, 3 days, 2 hours"}\nSystem returned to ROM by ${d.reload||"power-on"}\ncisco ${d.router?"ISR4321/K9":"C9200L-24P-4G"}`],
 ["exec|priv","ping W",(d,a)=>nlIosPing(nlW(),nlI(),a)],["exec|priv","ping W source REST",(d,a)=>nlIosPing(nlW(),nlI(),a)],["exec|priv","traceroute W",(d,a)=>nlIosTrace(nlW(),nlI(),a)],
 ["priv","clear mac address-table dynamic",()=>{}],["priv","clear arp-cache",()=>{}],["priv","clear ip arp",()=>{}],["priv","clear ip nat translation W",()=>{}],["priv","clear logging",d=>{d.log=[]}],["priv","clear counters",d=>{for(const n in d.ifs)d.ifs[n].clr=nlW().now;return 'Clear "show interface" counters on all interfaces [confirm]'}],["priv","clear counters REST",(d,a)=>{const n=nlIfArg(d,a[0]);if(!n)return nlBadIf;d.ifs[n].clr=nlW().now}],
 ["priv","clear port-security sticky interface REST",(d,a)=>{const n=nlIfArg(d,a[0]);if(!n)return nlBadIf;d.ifs[n].ps.macs=[]}],["priv","clear port-security sticky",d=>{for(const n in d.ifs)d.ifs[n].ps.macs=[]}],["priv","clear port-security all",d=>{for(const n in d.ifs)d.ifs[n].ps.macs=[]}],["priv","reload",()=>"% Reloading isn't simulated here. Fix the running configuration instead."],
 ["if","speed W",(d,a,neg)=>clEachIf(d,i=>{const v=neg?"auto":a[0].toLowerCase();if(!["auto","10","100","1000"].includes(v))return "% Use speed 10, 100, 1000 or auto";i.speed=v})],
 ["if","duplex W",(d,a,neg)=>clEachIf(d,i=>{const v=neg?"auto":["auto","full","half"].find(x=>x.startsWith(a[0].toLowerCase()));if(!v)return "% Use duplex auto, full or half";i.duplex=v})],
 ["config","system mtu N",(d,a,neg)=>nlMtu(d,a[0],neg)],["config","system mtu jumbo N",(d,a,neg)=>nlMtu(d,a[0],neg)],["config","system mtu",(d,a,neg)=>neg?nlMtu(d,0,1):"% Incomplete command."],["if","mtu N",(d,a,neg)=>d.router?clEachIf(d,i=>{i.mtu=neg?null:+a[0]}):"% On this switch the MTU is global: use 'system mtu 9198'."],
 ["if","power inline W",(d,a,neg)=>clEachIf(d,i=>{const v=neg?"auto":["auto","never","static"].find(x=>x.startsWith(a[0].toLowerCase()));if(!v)return "% Use power inline auto or never";i.poe=v==="static"?"auto":v})],
 ["if","spanning-tree bpdufilter enable",(d,a,neg)=>clEachIf(d,i=>{i.bpdufilter=!neg})],["if","spanning-tree bpdufilter disable",d=>clEachIf(d,i=>{i.bpdufilter=false})],["if","spanning-tree bpdufilter",(d,a,neg)=>neg?clEachIf(d,i=>{i.bpdufilter=false}):"% Incomplete command."],["if","spanning-tree bpduguard",(d,a,neg)=>neg?clEachIf(d,i=>{i.bpduguard=false}):"% Incomplete command."],
 ["config","spanning-tree vlan W",(d,a,neg)=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";d.nostp=(d.nostp||[]).filter(v=>!l.includes(v));if(neg)d.nostp=d.nostp.concat(l.filter(v=>v<4095)).slice(0,50)}],
 ["if","switchport port-security mac-address sticky W",(d,a,neg)=>clEachIf(d,i=>{const m=nlMacN(a[0]);if(!m)return "% Invalid MAC address";i.ps.macs=(i.ps.macs||[]).filter(x=>x!==m);if(!neg){if(i.ps.macs.length>=i.ps.max)return "Total secure mac-addresses on interface "+nlLong(i.name)+" has reached maximum limit.";i.ps.macs.push(m)}})],
 ["if","ip proxy-arp",(d,a,neg)=>clEachIf(d,i=>{i.noproxy=neg})],["if","ip ospf hello-interval N",(d,a,neg)=>clEachIf(d,i=>{i.hello=neg||+a[0]===10?null:+a[0]})],["router","default-information originate",(d,a,neg)=>{d.ospf.defo=!neg}],
 ["config","ip access-list resequence W N N",(d,a)=>{const L=d.acls[a[0]];if(!L)return "% Access list not found";L.aces.forEach((x,k)=>{x.seq=+a[1]+k*+a[2]})}],
 ["config","default interface REST",(d,a)=>{const n=nlIfArg(d,a[0]);if(!n)return nlBadIf;const o=d.ifs[n];d.ifs[n]=clIf({name:n,mode:d.router?null:"access"});return `Interface ${nlLong(n)} set to default configuration`}],
 ["priv","write memory",d=>nlSave(d)],["priv","write",d=>nlSave(d)],["priv","copy running-config startup-config",d=>"Destination filename [startup-config]? \n"+nlSave(d)],["config","access-list N",(d,a,neg)=>{if(!neg)return "% Incomplete command.";delete d.acls[a[0]]}],
 ["config","ip route IP IP",(d,a,neg)=>{if(!neg)return "% Incomplete command.";d.routes=d.routes.filter(r=>!(r.net===a[0]&&r.mask===a[1]))}],["if","ip helper-address",(d,a,neg)=>neg?clEachIf(d,i=>{i.helper=[]}):"% Incomplete command."],["if","ip ospf hello-interval",(d,a,neg)=>neg?clEachIf(d,i=>{i.hello=null}):"% Incomplete command."],
 ["if","speed",(d,a,neg)=>neg?clEachIf(d,i=>{i.speed="auto"}):"% Incomplete command."],["if","duplex",(d,a,neg)=>neg?clEachIf(d,i=>{i.duplex="auto"}):"% Incomplete command."],["if","power inline",(d,a,neg)=>neg?clEachIf(d,i=>{i.poe="auto"}):"% Incomplete command."],["if","switchport access vlan",(d,a,neg)=>neg?clEachIf(d,i=>{i.vlan=1}):"% Incomplete command."],
 ["config","errdisable recovery cause W",()=>{}],["config","errdisable recovery interval N",()=>{}]
];
function nlSave(d){d.saved=true;d.start=nlRun(d);return "Building configuration...\n[OK]"}
function nlMtu(d,n,neg){if(neg){d.mtu=null;return}n=+n;if(n<1500||n>9198)return "% MTU must be 1500-9198";d.mtu=n===1500?null:n}
function nlPick(text,key,head,skip){const L=text.split("\n");return L.slice(skip||0,head).concat(L.slice(head).filter((l,k,a)=>l.startsWith(key+" ")||(/^\s{20,}\S/.test(l)&&(()=>{let j=k;while(j>=0&&/^\s{20,}\S/.test(a[j]))j--;return j>=0&&a[j].startsWith(key+" ")})()))).join("\n")}
function nlMacFind(d,raw){const t=raw.trim().toLowerCase().split(/\s+/),W=nlW(),id=nlI();if("dynamic".startsWith(t[0])&&t.length===1)return nlMacShow(W,id,r=>r.t==="DYNAMIC");const k=t[0],v=t.slice(1).join("");
  if(v&&"address".startsWith(k)){const m=nlMacN(v);return m?nlMacShow(W,id,r=>r.mac===m):"% Invalid MAC address"}if(v&&"interface".startsWith(k)){const n=nlIfArg(d,v);return n?nlMacShow(W,id,r=>r.port===n):nlBadIf}if(v&&"vlan".startsWith(k))return nlMacShow(W,id,r=>r.v===+v);return "% Try: show mac address-table [address M | interface X | vlan N | dynamic]"}
let NL_PAT=null;
function nlPats(){if(!NL_PAT){const own=new Set(NL_IOS.map(x=>x[1]));NL_PAT=NL_IOS.concat(CL_IOS.filter(x=>!own.has(x[1])))}return NL_PAT}
const _clPats42=clPats;clPats=function(d){return d.kind==="ios"&&CL&&CL.net?nlPats():_clPats42(d)};
Object.assign(CL_PORTS,{bootps:67,bootpc:68,tftp:69,syslog:514,pop3:110,imap:143,smtps:587});
function nlPipe(out,f){const m=/^\s*(i|in|inc|incl|inclu|includ|include|e|ex|exc|excl|exclu|exclud|exclude|b|be|beg|begi|begin|s|se|sec|sect|secti|sectio|section)\s+(.+)$/i.exec(f);if(!m)return "% Invalid filter. Use | include, exclude, begin or section followed by text.";let re;try{re=new RegExp(m[2].trim(),"i")}catch(e){return "% Bad regular expression"}
  const L=out.split("\n"),k=m[1][0].toLowerCase();if(k==="i")return L.filter(l=>re.test(l)).join("\n");if(k==="e")return L.filter(l=>!re.test(l)).join("\n");if(k==="b"){const j=L.findIndex(l=>re.test(l));return j<0?"":L.slice(j).join("\n")}
  const o=[];let on=false;for(const l of L){if(/^\S/.test(l))on=l!=="!"&&re.test(l);if(on)o.push(l)}return o.join("\n")}
function nlHelpAt(d,typed){/* IOS-style ? help: what can come next */const mode=CL.mode,partial=!/\s$/.test(typed)&&typed.length>0,T=typed.trim().split(/\s+/).filter(Boolean),last=partial?T.pop().toLowerCase():"";const no=T[0]==="no";if(no)T.shift();const next={};
  for(const [md,pat] of clPats(d)){const isShow=/^show /.test(pat);if(!md.split("|").includes(mode)&&!(isShow&&(mode==="priv"||mode==="exec")))continue;const P=pat.split(" ");let ok=P.length>T.length;for(let k=0;ok&&k<T.length;k++){const p=P[k],t=T[k].toLowerCase();ok=p==="N"?/^\d+$/.test(t):p==="IP"?nlIsIp(t):p==="W"?true:p==="REST"?false:p.startsWith(t)}if(!ok)continue;
    const p=P[T.length];if(/^[A-Z]+$/.test(p)){if(!last)next[({N:"<number>",W:"WORD",IP:"A.B.C.D",REST:"LINE"})[p]]=1}else if(p.startsWith(last))next[p]=1}
  const K=Object.keys(next).sort();if(!K.length)return typed.trim()?"% Nothing matches that. Check the spelling, or press ? on its own.":"";return "  "+K.join("\n  ")}
function nlCaret(d,mode,c){/* point at the word IOS choked on */const T=c.trim().split(/\s+/);let no=T[0]&&T[0].toLowerCase()==="no"?1:0,best=0,more=false;
  for(const [md,pat] of clPats(d)){if(!md.split("|").includes(mode)&&!/^show /.test(pat))continue;const P=pat.split(" ");let k=0;for(;k<P.length&&k+no<T.length;k++){const p=P[k],t=T[k+no].toLowerCase();if(p==="REST"){k=T.length-no;break}if(!(p==="N"?/^\d+$/.test(t):p==="IP"?nlIsIp(t):p==="W"?true:p.startsWith(t)))break}if(k>best)best=k,more=false;if(k===T.length-no&&k<P.length)more=true}
  if(best>=T.length-no&&more)return "% Incomplete command. Add ? to see what comes next.";let pos=0,s=c.replace(/^\s+/,"");for(let k=0;k<Math.min(best+no,T.length-1);k++)pos=s.indexOf(T[k],pos)+T[k].length+1;return " ".repeat(Math.max(0,pos))+"^\n% Invalid input detected at '^' marker."}
function nlSeq(d){for(const n in d.acls){let m=0;for(const x of d.acls[n].aces){if(x.seq==null)x.seq=m+10;m=Math.max(m,x.seq)}d.acls[n].aces.sort((a,b)=>a.seq-b.seq)}}
function nlIos(W,id,sess,raw){/* run one line on a switch or router console */
  const d=W.devs[id],keep=CL;for(const n in d.ifs)d.ifs[n].name=n;CL={devs:[d],dev:0,mode:sess.mode||"priv",ctx:sess.ctx||null,log:{},hist:[],hi:0,note:"",net:W,nid:id};
  try{let c=String(raw),out;const q=/^(.*)\?\s*$/.exec(c);
    if(q&&q[1].trim())out=nlHelpAt(d,q[1]);
    else{let f=null;const cut=c.indexOf("|");if(cut>0&&/^\s*(do\s+)?sh/i.test(c)){f=c.slice(cut+1);c=c.slice(0,cut)}
      const m0=CL.mode;out=clExec(c)||"";if(/^% Invalid input detected\. Type/.test(out))out=/^\s*do\s/i.test(c)?nlCaret(d,"priv",c.replace(/^\s*do\s+/i,"")):nlCaret(d,m0,c);if(f!=null&&!/^\s*\^|^%/.test(out))out=nlPipe(out,f)}
    nlSeq(d);sess.mode=CL.mode;sess.ctx=CL.ctx;return out}finally{CL=keep}}
function nlIosPrompt(W,id,sess){const keep=CL;CL={devs:[W.devs[id]],dev:0,mode:sess.mode||"priv",ctx:sess.ctx||null};try{return clPrompt()}finally{CL=keep}}
/* ---------- consoles on PCs (Windows) and servers (Linux). Same rule: read the answer off the network, never can it ---------- */
function nlDots(k,v){/* Windows lines its dot leaders up on even columns */let s=k;for(let p=k.length;p<34;p++)s+=p%2===0&&!(p===k.length&&/Suffix$/.test(k))?".":" ";return `   ${s}: ${v}`}
function nlSeen(W,id,ip){const h=W.devs[id];if(h.kind!=="host")return;h.seen=(h.seen||[]).filter(x=>x!==ip);h.seen.push(ip);if(h.seen.length>9)h.seen.shift()}
function nlLongDate(ms){const t=nlStamp(ms),D=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],M=["January","February","March","April","May","June","July","August","September","October","November","December"];return `${D[t.wd]}, ${M[t.mo]} ${t.d}, ${t.y} ${t.h%12||12}:${nl2(t.mi)}:${nl2(t.s)} ${t.h<12?"AM":"PM"}`}
const NL_NIC={pc:"Intel(R) Ethernet Connection I219-LM",dock:"Realtek USB GbE Family Controller",wifi:"Intel(R) Wi-Fi 6 AX201 160MHz"};
function nlIpconfig(W,id,all){const h=W.devs[id],a=nlAddr(h),up=nlPhy(W,id,"eth0"),ad=h.wifi?"Wireless LAN adapter Wi-Fi":"Ethernet adapter Ethernet",L=["Windows IP Configuration",""];
  if(all)L.push(nlDots("Host Name",h.name),nlDots("Primary Dns Suffix",h.guest?"":"corp.local"),"");if(h.nic.up===false)return L.concat(["(no active network adapters)"]).join("\n");L.push(ad+":","");
  const phys=all?[nlDots("Description",h.wifi?NL_NIC.wifi:h.dock?NL_NIC.dock:NL_NIC.pc),nlDots("Physical Address",nlMacW(h.mac)),nlDots("DHCP Enabled",h.nic.dhcp?"Yes":"No")]:[];
  if(!up.up)return L.concat([nlDots("Media State","Media disconnected"),nlDots("Connection-specific DNS Suffix","")],phys).join("\n");
  L.push(nlDots("Connection-specific DNS Suffix",a.auto?"":h.lease&&h.nic.dhcp?h.lease.suffix:""));L.push(...phys);
  const dup=!a.auto&&nlArp(W,id,"eth0",a.ip).length>0;L.push(nlDots(a.auto?"Autoconfiguration IPv4 Address":"IPv4 Address",a.ip+(all?dup&&h.dupSeen?"(Duplicate)":"(Preferred)":"")),nlDots("Subnet Mask",a.mask));
  if(all&&h.nic.dhcp&&h.lease)L.push(nlDots("Lease Obtained",nlLongDate(h.lease.at+h.clock)),nlDots("Lease Expires",nlLongDate(h.lease.at+h.clock+h.lease.hours*36e5)));L.push(nlDots("Default Gateway",a.gw||""));
  if(all){if(h.nic.dhcp&&h.lease)L.push(nlDots("DHCP Server",h.lease.srv));L.push(nlDots("DNS Servers",a.dns.join("\n"+" ".repeat(38))))}return L.join("\n")}
function nlTtl(W,r){const d=W.devs[r.at];const base=d.kind==="isp"?W.inet[r.dst]?W.inet[r.dst].ttl:254:d.kind==="ios"?255:d.os==="win"?128:64;return base-(d.kind==="isp"?0:Math.max(0,r.T.hops.length-(r.T.goHops||[]).length))}
function nlSay(r,own){/* how Windows words a failed ping */if(r.code==="nogw")return "PING: transmit failed. General failure.";if(r.code==="df")return "Packet needs to be fragmented but DF set.";if(r.phase==="back")return "Request timed out.";
  if(r.code==="arp"&&r.own)return `Reply from ${own}: Destination host unreachable.`;if((r.code==="noroute"||r.code==="arp")&&r.ip)return `Reply from ${r.ip}: Destination host unreachable.`;if(r.code==="acl"&&r.ip)return `Reply from ${r.ip}: Destination net unreachable.`;return "Request timed out."}
function nlPingWin(W,id,host,o){const n=nlResolve(W,id,host);if(!n.ip){if(n.err==="offline"&&nlIsIp(host))return "PING: transmit failed. General failure.";return `Ping request could not find host ${host}. Please check the name and try again.`}
  const cnt=o.n||4,size=o.size||32,r=nlRt(W,id,n.ip,{size,df:o.df}),a=nlAddr(W.devs[id])||{ip:"0.0.0.0"},L=["",`Pinging ${n.lit?n.ip:`${/\./.test(host)?host:host+".corp.local"} [${n.ip}]`} with ${size} bytes of data:`];let got=0;const ms=[];
  if(!nlUp(W,id,"eth0"))return L.concat(Array(cnt).fill("PING: transmit failed. General failure.")).join("\n");
  if(r.ok){const ttl=nlTtl(W,r);for(const x of nlPattern(W,r.T,cnt)){if(x==null)L.push("Request timed out.");else{got++;ms.push(x);L.push(`Reply from ${n.ip}: bytes=${size} time${x<1?"<1ms":"="+x+"ms"} TTL=${ttl}`)}}}
  else{const s=nlSay(r,a.ip);if(/^Reply/.test(s))got=cnt;for(let k=0;k<cnt;k++)L.push(s);if(/^PING/.test(s))return L.join("\n")}
  L.push("",`Ping statistics for ${n.ip}:`,`    Packets: Sent = ${cnt}, Received = ${got}, Lost = ${cnt-got} (${Math.round((cnt-got)/cnt*100)}% loss)${ms.length?",":""}`);
  if(ms.length)L.push("Approximate round trip times in milli-seconds:",`    Minimum = ${Math.min(...ms)}ms, Maximum = ${Math.max(...ms)}ms, Average = ${Math.round(ms.reduce((x,y)=>x+y,0)/ms.length)}ms`);return L.join("\n")}
function nlTracert(W,id,host){const n=nlResolve(W,id,host);if(!n.ip)return `Unable to resolve target system name ${host}.`;const a=nlAddr(W.devs[id])||{ip:"0.0.0.0"},H=nlTrace(W,id,n.ip),L=["",`Tracing route to ${n.lit?n.ip:`${host} [${n.ip}]`}`,"over a maximum of 30 hops:",""];
  const t=ms=>(ms<1?"<1":""+ms).padStart(5)+" ms";
  H.forEach((h,k)=>{const no=String(k+1).padStart(3);if(h.ip&&h.flag)L.push(`${no}  ${h.ip}  reports: Destination ${h.flag==="acl"?"net":"host"} unreachable.`);else if(h.ip)L.push(`${no} ${t(h.ms||0)} ${t((h.ms||0)+(h.ms?nlRnd(W,2):0))} ${t(h.ms||0)}  ${h.ip}`);
    else if(h.own&&h.flag==="nogw")L.push(`${no}  Transmit error: General failure.`);else if(h.own&&h.flag==="arp")L.push(`${no}  ${a.ip}  reports: Destination host unreachable.`);else L.push(`${no}     *        *        *     Request timed out.`)});return L.concat(["","Trace complete."]).join("\n")}
function nlNslookup(W,id,name,srv){const h=W.devs[id],a=nlAddr(h),s=srv?(nlIsIp(srv)?srv:(nlResolve(W,id,srv).ip||srv)):a&&a.dns[0];
  if(!s||!nlUp(W,id,"eth0"))return `*** Default servers are not available\nServer:  UnKnown\nAddress:  127.0.0.1\n\n*** UnKnown can't find ${name}: No response from server`;
  const rev=nlIsIp(name),q=nlAsk(W,id,s==="127.0.0.1"?a.ip:s,rev?"srv1":name),to="DNS request timed out.\n    timeout was 2 seconds.";
  if(q.err==="timeout")return `${to}\nServer:  UnKnown\nAddress:  ${s}\n\n${to}\n*** Request to UnKnown timed-out`;
  const sn=s==="8.8.8.8"?"dns.google":(()=>{const k=Object.keys(W.devs).find(k=>W.devs[k].zone&&nlL3(W,k).some(x=>x.ip===s));return k?W.devs[k].name.toLowerCase()+".corp.local":"UnKnown"})();
  if(q.err==="noresp")return `Server:  UnKnown\nAddress:  ${s}\n\n*** UnKnown can't find ${name}: No response from server`;const hd=`Server:  ${sn}\nAddress:  ${s}\n\n`;
  if(rev){const z=Object.keys(W.devs).map(k=>W.devs[k].zone).find(Boolean)||{},k=Object.keys(z).find(k=>z[k]===name),p=(W.inet[name]||{}).name;return hd+(p||k?`Name:    ${p||k+".corp.local"}\nAddress:  ${name}`:`*** ${sn} can't find ${name}: Non-existent domain`)}
  if(q.err)return hd+`*** ${sn} can't find ${name}: ${q.err==="nx"?"Non-existent domain":"Server failed"}`;return hd+`${q.auth?"":"Non-authoritative answer:\n"}Name:    ${nlFqdn(name)}\nAddress:  ${q.ip}`}
function nlArpList(W,id){/* [{ip,mac}] what's in this host's ARP cache right now */const h=W.devs[id],a=nlAddr(h);if(!a||!nlUp(W,id,"eth0"))return [];const want=[a.gw].concat(a.dns,h.seen||[]).filter((x,k,l)=>x&&l.indexOf(x)===k&&nlSame(x,a.ip,a.mask)&&x!==a.ip);
  return want.map(ip=>{const A=nlArp(W,id,"eth0",ip);if(!A.length)return null;const s=A[A.length>1?nlRnd(W,A.length):0];return {ip,mac:nlMacOf(W,s.id,s.ifn)}}).filter(Boolean)}
function nlBrowser(W,id,url){const r=nlWeb(W,id,url),host=r.host||url;if(r.ok)return `[browser] ${/^http/i.test(url)?url:"https://"+url}\n${r.loss?"The page loads in pieces: some images are missing and it takes about 20 seconds.":r.slow?"The page loads, but slowly.":"The page loads normally."}`;
  return `[browser] ${/^http/i.test(url)?url:"https://"+url}\n${r.k==="date"?(r.early?"Your clock is behind":"Your clock is ahead")+"\nA private connection can't be established because this computer's date and time are wrong.":"This site can't be reached\n"+(r.k==="name"?`${host}'s ${r.e[1].replace(/^The server's/,"server")}`:r.e[1])}\n${r.e[0]}`}
function nlCurl(W,id,url){const m=/^(https?):\/\/([^/:]+)/i.exec(/^https?:/i.test(url)?url:"http://"+url);if(!m)return "curl: (3) URL using bad/illegal format or missing URL";const tls=m[1].toLowerCase()==="https",host=m[2],r=nlWeb(W,id,m[1]+"://"+host),p=tls?443:80;
  if(!tls){const t=nlTcp(W,id,host,80);if(t.ok&&t.at==="ISP"&&W.inet[t.ip].ports.includes(443))return `HTTP/1.1 301 Moved Permanently\nLocation: https://${host}/`}
  if(r.ok)return `HTTP/1.1 200 OK\nContent-Type: text/html; charset=UTF-8\n(${r.loss?"18.4":"0.31"} s)`;
  return r.k==="name"||r.k==="offline"?`curl: (6) Could not resolve host: ${host}`:r.k==="refused"?`curl: (7) Failed to connect to ${host} port ${p} after 2041 ms: Couldn't connect to server`:r.k==="date"?`curl: (60) SSL certificate problem: certificate ${r.early?"is not yet valid":"has expired"}`:r.k==="stall"?"curl: (28) Operation timed out after 30001 milliseconds with 0 bytes received":`curl: (28) Failed to connect to ${host} port ${p} after 21037 ms: Couldn't connect to server`}
function nlTnc(W,id,host,port){const r=nlTcp(W,id,host,port),a=nlAddr(W.devs[id])||{ip:""};if(r.code==="name")return `WARNING: Name resolution of ${host} failed\n\nComputerName     : ${host}\nTcpTestSucceeded : False`;const p=r.ok?null:nlRt(W,id,r.ip).ok;
  return `${r.ok?"":`WARNING: TCP connect to (${r.ip} : ${port}) failed\n\n`}ComputerName     : ${host}\nRemoteAddress    : ${r.ip}\nRemotePort       : ${port}\nInterfaceAlias   : Ethernet\nSourceAddress    : ${a.ip}\n${r.ok?"":`PingSucceeded    : ${p?"True":"False"}\n`}TcpTestSucceeded : ${r.ok?"True":"False"}`}
const nlUnc=s=>{const m=/^\\\\([^\\]+)(\\.*)?$/.exec(String(s||"").replace(/\//g,"\\"));return m?m[1]:null};
const NL_LINUX={ifconfig:"ipconfig",dig:"nslookup",traceroute:"tracert",ip:"ipconfig /all",ss:"netstat -an",systemctl:"net start",ethtool:"Get-NetAdapter",tcpdump:"a packet analyzer, or run it on SRV1"};
function nlWin(W,id,raw){const h=W.devs[id],c=raw.trim().replace(/\s+/g," "),A=c.split(" "),cmd=A[0].toLowerCase().replace(/\.exe$/,""),a=A.slice(1),lo=a.map(x=>x.toLowerCase()),up=nlUp(W,id,"eth0");
  if(cmd==="help"||cmd==="?")return NL_HELP.win;
  if(cmd==="hostname")return h.name;if(cmd==="whoami")return (h.guest?"visitor":"corp")+"\\"+(h.user||"user").toLowerCase();if(cmd==="ver")return "Microsoft Windows [Version 10.0.26100.2314]";
  if(cmd==="ipconfig"){const o=lo[0]||"";if(o==="/release"){if(!h.nic.dhcp)return "The operation failed as no adapter is in the state permissible for\nthis operation.";h.lease=null;return "Windows IP Configuration\n\nEthernet adapter Ethernet:\n\n"+nlDots("Default Gateway","")}
    if(o==="/renew"){const r=nlRenew(W,id);if(r.ok)return nlIpconfig(W,id);if(r.why==="static")return "The operation failed as no adapter is in the state permissible for\nthis operation. (This adapter has a static IP, so there's no lease to renew.)";if(r.why==="media")return "No operation can be performed on Ethernet while it has its media disconnected.";return "An error occurred while renewing interface Ethernet : unable to contact your\nDHCP server. Request has timed out."}
    if(o==="/flushdns")return "Windows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.";if(o==="/displaydns"){const k=Object.keys(h.hosts||{});return "Windows IP Configuration\n\n"+(k.map(n=>`    ${n}\n    ----------------------------------------\n    Record Name . . . . . : ${n}\n    Record Type . . . . . : 1\n    Section . . . . . . . : Answer\n    A (Host) Record . . . : ${h.hosts[n]}   (from the hosts file)`).join("\n\n")||"(the resolver cache is empty)")}
    if(o&&o!=="/all")return "Error: unrecognized or incomplete command line.\nUse: ipconfig [/all | /release | /renew | /flushdns | /displaydns]";return nlIpconfig(W,id,o==="/all")}
  if(cmd==="ping"){const o={};let host=null;for(let k=0;k<a.length;k++){const x=lo[k];if(x==="-l"||x==="/l")o.size=Math.min(65500,Math.max(0,+a[++k]||32));else if(x==="-n"||x==="/n")o.n=Math.max(1,Math.min(10,+a[++k]||4));else if(x==="-f"||x==="/f")o.df=true;else if(x==="-t"||x==="/t")o.n=10;else if(x==="-w"||x==="-i"||x==="-s")k++;else if(x[0]!=="-"&&x[0]!=="/")host=a[k]}return host?nlPingWin(W,id,host,o):"Usage: ping [-t] [-n count] [-l size] [-f] target"}
  if(cmd==="tracert"||cmd==="pathping"){const x=a.filter((y,k)=>y[0]!=="-"&&!/^-[hw]$/.test(a[k-1]||""))[0];return x?nlTracert(W,id,x):"Usage: tracert [-d] target_name"}
  if(cmd==="nslookup"){const x=a.filter(y=>y[0]!=="-");return x[0]?nlNslookup(W,id,x[0],x[1]):"Interactive mode isn't simulated. Use: nslookup NAME [SERVER]"}
  if(cmd==="arp"){if(lo[0]==="-d"){h.seen=[];return ""}if(!up)return "No ARP Entries Found.";const ad=nlAddr(h),R=nlArpList(W,id),bc=i2ip(((clIp(ad.ip)|~clIp(ad.mask))>>>0));return `Interface: ${ad.ip} --- 0xb\n  Internet Address      Physical Address      Type\n`+R.map(r=>`  ${r.ip.padEnd(22)}${nlMacW(r.mac).toLowerCase().padEnd(22)}dynamic`).concat([`  ${bc.padEnd(22)}ff-ff-ff-ff-ff-ff     static`,"  224.0.0.22            01-00-5e-00-00-16     static"]).join("\n")}
  if(cmd==="route"||(cmd==="netstat"&&lo[0]==="-r")){const ad=nlAddr(h);if(cmd==="route"&&lo[0]!=="print")return "Use: route print";const R=[];const row=(n,m,g,i,k)=>R.push(n.padStart(17)+m.padStart(17)+g.padStart(17)+i.padStart(17)+String(k).padStart(8));if(up&&ad){if(ad.gw)row("0.0.0.0","0.0.0.0",ad.gw,ad.ip,25);row(i2ip(nlNet(ad.ip,ad.mask)),ad.mask,"On-link",ad.ip,281);row(ad.ip,"255.255.255.255","On-link",ad.ip,281)}row("127.0.0.0","255.0.0.0","On-link","127.0.0.1",331);
    return "IPv4 Route Table\n"+"=".repeat(76)+"\nActive Routes:\nNetwork Destination        Netmask          Gateway        Interface  Metric\n"+R.join("\n")+"\n"+"=".repeat(76)}
  if(cmd==="netstat"){const ad=nlAddr(h),R=["  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING","  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING"];if(h.job&&h.job.on&&up)R.push(`  TCP    ${(ad.ip+":52044").padEnd(23)}198.51.100.80:443      ESTABLISHED   ${h.job.exe} (sending ${h.job.mb} Mb/s)`);const s=up&&!h.guest&&nlShare(W,id,"fileserver");if(s&&s.ok)R.push(`  TCP    ${(ad.ip+":52011").padEnd(23)}${(s.r.ip+":445").padEnd(23)}ESTABLISHED`);else if(s&&s.r&&s.r.ip&&s.r.code!=="refused")R.push(`  TCP    ${(ad.ip+":52011").padEnd(23)}${(s.r.ip+":445").padEnd(23)}SYN_SENT`);return "Active Connections\n\n  Proto  Local Address          Foreign Address        State\n"+R.join("\n")}
  if(cmd==="curl"||cmd==="wget"){const u=a.filter(x=>x[0]!=="-")[0];return u?nlCurl(W,id,u):"curl: try 'curl https://www.example.com'"}
  if(cmd==="start"||cmd==="browse"||cmd==="chrome"||cmd==="msedge"){const u=a.filter(x=>x[0]!=="-")[0];if(nlUnc(u))return nlWin(W,id,"net view "+u);return u?nlBrowser(W,id,u):"Use: browse https://www.example.com"}
  if(cmd==="test-netconnection"||cmd==="tnc"||cmd==="telnet"){let p=null,x=null;for(let k=0;k<a.length;k++){if(/^-p(ort)?$/i.test(a[k]))p=+a[++k];else if(a[k][0]!=="-"){if(x==null)x=a[k];else if(/^\d+$/.test(a[k]))p=+a[k]}}return x&&p?nlTnc(W,id,x,p):"Use: tnc HOST -Port 443"}
  if((cmd==="net"&&(lo[0]==="use"||lo[0]==="view"))||cmd==="dir"||cmd==="explorer"){const u=a.map(nlUnc).find(Boolean);if(!u)return cmd==="net"&&lo[0]==="use"&&!a[1]?"New connections will be remembered.\n\nThere are no entries in the list.":"Use: net view \\\\fileserver";const s=nlShare(W,id,u);
    if(!s.ok)return s.k==="skew"?`System error 1398 has occurred.\n\n${s.e[1]}`:`System error 53 has occurred.\n\nThe network path was not found.\n(Explorer shows error ${s.e[0]}.)`;return `Shared resources at \\\\${u}\n\nShare name  Type  Used as  Comment\n-------------------------------------------------\nPublic      Disk           Team files\nProjects    Disk           Project folders\nThe command completed successfully.${s.loss?"\n(The list took a long time to appear.)":""}`}
  if(cmd==="copy"||cmd==="robocopy"||cmd==="xcopy"){const u=a.map(nlUnc).find(Boolean)||"fileserver",r=nlCopy(W,id,u);if(!r.ok)return `The network path was not found.\n        0 file(s) copied.`;if(r.stall)return `training.iso   0% of 4.2 GB   0 bytes/s   (stalled)\nThe specified network name is no longer available.\n        0 file(s) copied.`;
    const s=4300/r.rate;return `training.iso   100% of 4.2 GB   ${r.rate} MB/s   ${s<90?Math.round(s)+" seconds":s<5400?Math.round(s/60)+" minutes":(s/3600).toFixed(1)+" hours"}\n        1 file(s) copied.`}
  if(cmd==="get-winevent"||cmd==="get-eventlog"||cmd==="eventvwr"||cmd==="wevtutil")return nlEvents(W,id);
  if(cmd==="getmac")return "Physical Address    Transport Name\n=================== ==========================\n"+nlMacW(h.mac)+(up?"   \\Device\\Tcpip_{4D36E972}":"   Media disconnected");
  if(cmd==="get-netadapter"){const p=nlPhy(W,id,"eth0");return `Name      InterfaceDescription                    Status         MacAddress         LinkSpeed\n----      --------------------                    ------         ----------         ---------\n${h.wifi?"Wi-Fi    ":"Ethernet "} ${(h.wifi?NL_NIC.wifi:h.dock?NL_NIC.dock:NL_NIC.pc).slice(0,38).padEnd(40)}${(h.nic.up===false?"Disabled":p.up?"Up":"Disconnected").padEnd(15)}${nlMacW(h.mac)}  ${p.up?p.sp>=1000?"1 Gbps":p.sp+" Mbps":"0 bps"}`}
  if(cmd==="netsh"){if(/wlan/.test(lo.join(" "))){if(!h.wifi)return "There is no wireless interface on the system.";const e=nlLink(W,id,"eth0"),s=e.l.air||{};return `    Name                   : Wi-Fi\n    Description            : ${NL_NIC.wifi}\n    State                  : ${up?"connected":"disconnected"}\n${up?`    SSID                   : ${e.ifn}\n    BSSID                  : 70:6d:15:aa:0c:1f\n    Band                   : 5 GHz\n    Channel                : 44\n    Authentication         : WPA3-Personal\n    Signal                 : ${s.sig||82}%`:""}`}return nlIpconfig(W,id,true)}
  if(cmd==="date"||cmd==="time"){const t=nlStamp(nlTime(W,id));return `The current date is: ${NL_WD[t.wd]} ${nl2(t.mo+1)}/${nl2(t.d)}/${t.y}\nThe current time is: ${nl2(t.h)}:${nl2(t.mi)}:${nl2(t.s)}.37`}
  if(cmd==="w32tm"){if(lo[0]==="/resync"){const r=nlSyncTime(W,id);return r.ok?"Sending resync command to local computer\nThe command completed successfully.":r.why==="service"?"The following error occurred: The service has not been started. (0x80070426)":"Sending resync command to local computer\nThe computer did not resync because no time data was available."}
    if(!h.time||!h.time.on)return "The following error occurred: The service has not been started. (0x80070426)";const s=nlSrcName(W,h),ok=nlRt(W,id,h.time.src,{proto:"udp",port:123}).ok;return ok?`Leap Indicator: 0(no warning)\nStratum: 4 (secondary reference - syncd by (S)NTP)\nSource: ${s}\nPoll Interval: 10 (1024s)`:`Leap Indicator: 3(not synchronized)\nStratum: 0 (unspecified)\nSource: Local CMOS Clock\nPoll Interval: 10 (1024s)\n(configured source ${s} doesn't answer)`}
  if(cmd==="net"&&(lo[0]==="start"||lo[0]==="stop")){if(lo[1]==="w32time"){if(lo[0]==="start"){if(h.time.on)return "The requested service has already been started.";h.time.on=true;return "The Windows Time service is starting.\nThe Windows Time service was started successfully."}h.time.on=false;return "The Windows Time service was stopped successfully."}return lo[1]?"The service name is invalid.":`These Windows services are started:\n\n   DHCP Client\n   DNS Client\n   Workstation${h.time&&h.time.on?"\n   Windows Time":""}\n\nThe command completed successfully.`}
  if(cmd==="type"||cmd==="notepad"){if(/hosts$/i.test(c))return "# C:\\Windows\\System32\\drivers\\etc\\hosts\n127.0.0.1       localhost"+Object.keys(h.hosts||{}).map(n=>"\n"+h.hosts[n].padEnd(16)+n).join("");return "The system cannot find the file specified."}
  if(cmd==="show"||cmd==="enable"||cmd==="conf"||cmd==="configure"||cmd==="interface")return `'${A[0]}' is not recognized as an internal or external command,\noperable program or batch file.\n(That's a switch or router command. Pick SW1 or R1 on the map to get its console.)`;
  return `'${A[0]}' is not recognized as an internal or external command,\noperable program or batch file.${NL_LINUX[cmd]?`\n(That's the Linux name. On Windows use ${NL_LINUX[cmd]}.)`:"\n(Type help to see what this lab understands.)"}`}
function nlSrcName(W,h){const s=h.time.src,k=Object.keys(W.devs).find(k=>nlL3(W,k).some(x=>x.ip===s)&&W.devs[k].svc);return k?W.devs[k].name.toLowerCase()+".corp.local":(W.inet[s]||{}).name||s}
const NL_HELP={win:"Windows commands in this lab:\n  ipconfig [/all /release /renew /flushdns]    getmac      arp -a\n  ping [-n N] [-l SIZE] [-f] HOST              tracert HOST\n  nslookup NAME [SERVER]                       route print\n  browse URL        curl URL                   netstat -an\n  tnc HOST -Port N  (is this TCP port open?)   Get-NetAdapter\n  net view \\\\fileserver    copy \\\\fileserver\\public\\training.iso .\n  date    w32tm /query /status    w32tm /resync    net start w32time\n  type C:\\Windows\\System32\\drivers\\etc\\hosts   Get-WinEvent (event log)\nAddress, gateway, DNS and adapter settings are under Settings.",
 nix:"Linux commands in this lab:\n  ip a | ip r | ip neigh        ethtool eth0        ss -tulpn\n  ping HOST    traceroute HOST    dig NAME [@SERVER]    nslookup NAME\n  curl URL     nc -zv HOST PORT   nmap HOST             tcpdump port 67\n  systemctl status|start|stop|restart NAME     journalctl -u NAME\n  ufw status | ufw allow PORT/tcp  (this server's firewall)\n  cat /etc/dhcp/dhcpd.conf | /etc/bind/db.corp.local | /etc/resolv.conf\n  dhcpd-pools  (pool usage)       timedatectl    chronyc sources|makestep\nServices here: named, isc-dhcp-server, chrony (SRV1) · smbd, nginx (FS1)\nScopes, DNS records and services can also be changed under Settings."};
const NL_UNIT={named:"BIND Domain Name Server","isc-dhcp-server":"ISC DHCP IPv4 server",chrony:"chrony, an NTP client/server",smbd:"Samba SMB Daemon",nginx:"A high performance web server and a reverse proxy server"};
const nlUnit=s=>{const n=String(s||"").replace(/\.service$/,"").toLowerCase();return ({bind9:"named",bind:"named",dns:"named",dhcpd:"isc-dhcp-server",dhcp:"isc-dhcp-server",chronyd:"chrony",ntp:"chrony",ntpd:"chrony",smb:"smbd",samba:"smbd",https:"nginx"})[n]||n};
function nlSrvLog(W,id,u){/* what the service would have written in the last minute */const s=W.devs[id],sv=s.svc[u],t=nlLogT(W.now),nm=s.name.toLowerCase();if(!sv.on)return `${sv.off?nlLogT(sv.off):t} ${nm} systemd[1]: Stopped ${NL_UNIT[u]}.`;
  if(u==="isc-dhcp-server"){const L=[];for(const k in W.devs){const h=W.devs[k];if(h.kind!=="host"||!h.nic.dhcp||h.rogue)continue;const w=nlClone(W),r=nlDhcp(w,k),mac=nlMacL(h.mac);const via=r.via?nlIfIp(W,r.via,nlHear(W,k,"eth0").find(x=>x.id===r.via).ifn):"eth0";
      if(r.ok&&r.sid===id)L.push(`DHCPDISCOVER from ${mac} (${h.name}) via ${via}`,`DHCPOFFER on ${r.lease.ip} to ${mac} (${h.name}) via ${via}`,`DHCPREQUEST for ${r.lease.ip} from ${mac} via ${via}`,`DHCPACK on ${r.lease.ip} to ${mac} (${h.name}) via ${via}`);
      else if(r.why==="full")L.push(`DHCPDISCOVER from ${mac} (${h.name}) via ${via}: network ${r.sc.net}/${clMaskLen(r.sc.mask)}: no free leases`);else if(r.why==="noscope"||r.why==="scopeoff")L.push(`DHCPDISCOVER from ${mac} via ${via}: network unknown: no subnet declared for it`);
      else if(r.why==="snoop"){const g=nlDhcp((()=>{const x=nlClone(W);for(const q in x.devs)if(x.devs[q].snoop)x.devs[q].snoop.on=false;return x})(),k);if(g.ok&&g.sid===id){const v=g.via?nlIfIp(W,g.via,nlHear(W,k,"eth0").find(x=>x.id===g.via).ifn):"eth0";L.push(`DHCPDISCOVER from ${mac} (${h.name}) via ${v}`,`DHCPOFFER on ${g.lease.ip} to ${mac} via ${v}`,`DHCPDISCOVER from ${mac} (${h.name}) via ${v}`,`DHCPOFFER on ${g.lease.ip} to ${mac} via ${v}   (offered again: no request ever comes back)`)}}}
    return L.length?L.map(x=>`${t} ${nm} dhcpd[812]: ${x}`).join("\n"):`-- No entries in the last hour --\n(no DHCP request has reached this server)`}
  if(u==="named"){const bad=(s.fwd||[]).filter(f=>!nlAsk(W,id,f,"www.example.com").ip);return bad.length?bad.map(f=>`${t} ${nm} named[655]: timed out resolving 'www.example.com/A/IN': ${f}#53`).join("\n"):`${t} ${nm} named[655]: all zones loaded, running`}
  return `${t} ${nm} systemd[1]: Started ${NL_UNIT[u]}.`}
function nlDhcpConf(s){return "# /etc/dhcp/dhcpd.conf\n"+s.dhcp.map(x=>{const t=`subnet ${x.net} netmask ${x.mask} {\n  range ${x.from} ${x.to};\n  option routers ${x.gw};\n  option domain-name-servers ${[].concat(x.dns).join(", ")};\n  default-lease-time ${x.hours*3600};\n}`;return x.on?t:"# --- disabled ---\n"+t.split("\n").map(l=>"# "+l).join("\n")}).join("\n")}
function nlPools(W,id){const s=W.devs[id];return "Ranges:\nscope       first ip          last ip              max    cur  percent\n"+s.dhcp.map(x=>{const cur=Math.min(nlSpan(x),(x.used||0)+Object.keys(x.leases||{}).length),mx=nlSpan(x);return `${x.name.padEnd(12)}${x.from.padEnd(18)}${x.to.padEnd(18)}${String(mx).padStart(6)}${String(cur).padStart(7)}${(x.on?Math.round(cur/mx*100)+"%":"off").padStart(9)}`}).join("\n")}
function nlNix(W,id,raw){const h=W.devs[id],c=raw.trim().replace(/^sudo\s+/i,"").replace(/\s+/g," "),A=c.split(" "),cmd=A[0].toLowerCase(),a=A.slice(1),lo=a.map(x=>x.toLowerCase()),ad=nlAddr(h),p=nlPhy(W,id,"eth0"),up=p.up,mtu=h.nic.mtu||1500;
  if(cmd==="help"||cmd==="?")return NL_HELP.nix;if(cmd==="hostname")return h.name.toLowerCase()+".corp.local";if(cmd==="whoami")return "admin";if(cmd==="uname")return "Linux "+h.name.toLowerCase()+" 6.8.0-49-generic x86_64 GNU/Linux";
  const link=`2: eth0: <${up?"BROADCAST,MULTICAST,UP,LOWER_UP":h.nic.up===false?"BROADCAST,MULTICAST":"NO-CARRIER,BROADCAST,MULTICAST,UP"}> mtu ${mtu} state ${up?"UP":"DOWN"}\n    link/ether ${nlMacL(h.mac)} brd ff:ff:ff:ff:ff:ff`;
  if(cmd==="ip"){const o=lo.filter(x=>x[0]!=="-");if(o[0]&&"link".startsWith(o[0])&&o[1]==="set"){const m=o.indexOf("mtu");if(m>0){const v=+o[m+1];if(!(v>=68&&v<=9216))return "Error: mtu out of range.";h.nic.mtu=v;return ""}if(o.includes("up")){h.nic.up=true;return ""}if(o.includes("down")){h.nic.up=false;return ""}return "Use: ip link set eth0 mtu 1500 | up | down"}
    if(o[0]&&"route".startsWith(o[0])){if(/^(add|replace|change|del|delete)$/.test(o[1]||"")){if(o[2]!=="default")return "Only the default route can be changed here: ip route replace default via A.B.C.D";if(/^del/.test(o[1])){h.nic.gw="";return ""}const g=a[a.length-1]==="eth0"?a[a.length-3]:a[a.length-1];if(!nlIsIp(g))return "Error: inet address is expected rather than \""+g+"\".";if(!nlSame(g,ad.ip,ad.mask))return "Error: Nexthop has invalid gateway.";if(o[1]==="add"&&h.nic.gw)return "RTNETLINK answers: File exists";h.nic.gw=g;return ""}
      return up?`${ad.gw?`default via ${ad.gw} dev eth0 proto static\n`:""}${i2ip(nlNet(ad.ip,ad.mask))}/${clMaskLen(ad.mask)} dev eth0 proto kernel scope link src ${ad.ip}`:"(no routes: eth0 is down)"}
    if(o[0]&&"neighbour".startsWith(o[0]))return nlArpList(W,id).map(r=>`${r.ip} dev eth0 lladdr ${nlMacL(r.mac)} REACHABLE`).join("\n")||"(neighbour table is empty)";if(o[0]&&"link".startsWith(o[0]))return link;
    if(!o[0]||"address".startsWith(o[0]))return "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN\n    inet 127.0.0.1/8 scope host lo\n"+link+`\n    inet ${ad.ip}/${clMaskLen(ad.mask)} brd ${i2ip((clIp(ad.ip)|~clIp(ad.mask))>>>0)} scope global eth0`;return `Object "${a[0]}" is unknown, try "ip help".`}
  if(cmd==="ifconfig")return `eth0: flags=${up?"4163<UP,BROADCAST,RUNNING,MULTICAST>":"4099<UP,BROADCAST,MULTICAST>"}  mtu ${mtu}\n        inet ${ad.ip}  netmask ${ad.mask}  broadcast ${i2ip((clIp(ad.ip)|~clIp(ad.mask))>>>0)}\n        ether ${nlMacL(h.mac)}  txqueuelen 1000  (Ethernet)`;
  if(cmd==="route")return `Kernel IP routing table\nDestination     Gateway         Genmask         Flags Iface\n${ad.gw?`0.0.0.0         ${ad.gw.padEnd(16)}0.0.0.0         UG    eth0\n`:""}${i2ip(nlNet(ad.ip,ad.mask)).padEnd(16)}0.0.0.0         ${ad.mask.padEnd(16)}U     eth0`;
  if(cmd==="arp")return "Address                  HWtype  HWaddress           Flags  Iface\n"+nlArpList(W,id).map(r=>`${r.ip.padEnd(25)}ether   ${nlMacL(r.mac)}   C      eth0`).join("\n");
  if(cmd==="ping"){let size=56,n=4,df=false,host=null;for(let k=0;k<a.length;k++){const x=a[k];if(x==="-c")n=Math.max(1,Math.min(10,+a[++k]||4));else if(x==="-s")size=Math.max(0,+a[++k]||56);else if(x==="-M"){df=a[++k]==="do"}else if(x==="-i"||x==="-W"||x==="-I")k++;else if(x[0]!=="-")host=x}if(!host)return "ping: usage error: Destination address required";
    const nr=nlResolve(W,id,host);if(!nr.ip)return `ping: ${host}: ${nr.err==="nx"?"Name or service not known":"Temporary failure in name resolution"}`;const r=nlRt(W,id,nr.ip,{size,df}),L=[`PING ${host} (${nr.ip}) ${size}(${size+28}) bytes of data.`];if(!r.ok&&(r.code==="nogw"||!up))return "ping: connect: Network is unreachable";let got=0,un=0;const T=[];
    if(r.ok)nlPattern(W,r.T,n).forEach((x,k)=>{if(x!=null){got++;const v=Math.max(.3,x+.2);T.push(v);L.push(`${size+8} bytes from ${nr.ip}: icmp_seq=${k+1} ttl=${nlTtl(W,r)} time=${v.toFixed(1)} ms`)}});
    else for(let k=0;k<n;k++){const w=r.phase==="back"?null:r.code==="df"?`ping: local error: message too long, mtu=${mtu}`:r.code==="arp"?`From ${r.own?ad.ip:r.ip} icmp_seq=${k+1} Destination Host Unreachable`:r.code==="noroute"&&r.ip?`From ${r.ip} icmp_seq=${k+1} Destination Host Unreachable`:r.code==="acl"&&r.ip?`From ${r.ip} icmp_seq=${k+1} Packet filtered`:null;if(w){un++;L.push(w)}}
    L.push("",`--- ${host} ping statistics ---`,`${n} packets transmitted, ${got} received, ${un?"+"+un+" errors, ":""}${Math.round((n-got)/n*100)}% packet loss, time ${n*1001}ms`);if(T.length)L.push(`rtt min/avg/max = ${Math.min(...T).toFixed(1)}/${(T.reduce((x,y)=>x+y,0)/T.length).toFixed(1)}/${Math.max(...T).toFixed(1)} ms`);return L.join("\n")}
  if(cmd==="traceroute"||cmd==="tracepath"||cmd==="mtr"){const x=a.filter(y=>y[0]!=="-")[0];if(!x)return "Usage: traceroute host";const nr=nlResolve(W,id,x);if(!nr.ip)return `${x}: Name or service not known`;return `traceroute to ${x} (${nr.ip}), 30 hops max, 60 byte packets\n`+nlTrace(W,id,nr.ip).map((q,k)=>`${String(k+1).padStart(2)}  ${q.ip?`${q.ip}  ${q.flag==="noroute"?"!H  !H  !H":q.flag==="acl"?"!X  !X  !X":`${((q.ms||0)+.4).toFixed(1)} ms  ${((q.ms||0)+.5).toFixed(1)} ms  ${((q.ms||0)+.4).toFixed(1)} ms`}`:"* * *"}`).join("\n")}
  if(cmd==="dig"||cmd==="host"){let s=null,n=null,sh=false;for(const x of a){if(x[0]==="@")s=x.slice(1);else if(x==="+short")sh=true;else if(!/^(a|any|mx|-x|\+.*)$/i.test(x))n=x}if(!n)return "Use: dig NAME [@SERVER]";const srv=s?(nlIsIp(s)?s:nlResolve(W,id,s).ip||s):ad.dns[0]||"127.0.0.1",q=nlAsk(W,id,srv==="127.0.0.1"?ad.ip:srv,n);
    if(q.err==="timeout")return `;; communications error to ${srv}#53: timed out\n;; communications error to ${srv}#53: timed out\n;; no servers could be reached`;if(q.err==="noresp")return `;; communications error to ${srv}#53: connection refused\n;; no servers could be reached`;if(sh)return q.ip||"";
    return `; <<>> DiG 9.18.28 <<>> ${a.join(" ")}\n;; ->>HEADER<<- opcode: QUERY, status: ${q.ip?"NOERROR":q.err==="nx"?"NXDOMAIN":"SERVFAIL"}, id: ${10000+nlRnd(W,50000)}\n;; flags: qr ${q.auth?"aa ":""}rd ra; QUERY: 1, ANSWER: ${q.ip?1:0}\n\n;; QUESTION SECTION:\n;${nlFqdn(n)}.   IN  A\n${q.ip?`\n;; ANSWER SECTION:\n${nlFqdn(n)}.   300  IN  A  ${q.ip}\n`:""}\n;; SERVER: ${srv}#53(${srv}) (UDP)`}
  if(cmd==="nslookup"){const x=a.filter(y=>y[0]!=="-");return x[0]?nlNslookup(W,id,x[0],x[1]):"Use: nslookup NAME [SERVER]"}if(cmd==="curl"||cmd==="wget"){const u=a.filter(x=>x[0]!=="-")[0];return u?nlCurl(W,id,u):"curl: try 'curl https://www.example.com'"}
  if(cmd==="nc"||cmd==="telnet"||cmd==="ncat"){const x=a.filter(y=>y[0]!=="-");if(!x[1])return "Use: nc -zv HOST PORT";const r=nlTcp(W,id,x[0],+x[1]);return r.code==="name"?`nc: getaddrinfo for host "${x[0]}" port ${x[1]}: Name or service not known`:r.ok?`Connection to ${x[0]} (${r.ip}) ${x[1]} port [tcp] succeeded!`:`nc: connect to ${x[0]} (${r.ip}) port ${x[1]} (tcp) failed: ${r.code==="refused"?"Connection refused":r.code==="arp"||r.code==="noroute"?"No route to host":"Connection timed out"}`}
  if(cmd==="nmap"){const x=a.filter(y=>y[0]!=="-")[0];if(!x)return "Use: nmap HOST";const nr=nlResolve(W,id,x);if(!nr.ip)return `Failed to resolve "${x}".`;const r=nlRt(W,id,nr.ip);if(!r.ok)return `Starting Nmap 7.94\nNote: Host seems down.\nNmap done: 1 IP address (0 hosts up) scanned`;const P=[[22,"ssh"],[23,"telnet"],[53,"domain"],[80,"http"],[443,"https"],[445,"microsoft-ds"],[9100,"jetdirect"]].map(([q,s])=>{const t=nlRt(W,id,nr.ip,{proto:"tcp",port:q});return t.ok?`${(q+"/tcp").padEnd(9)} open      ${s}`:t.code==="refused"?null:`${(q+"/tcp").padEnd(9)} filtered  ${s}`}).filter(Boolean);return `Starting Nmap 7.94\nNmap scan report for ${x} (${nr.ip})\nHost is up.\nPORT      STATE     SERVICE\n${P.join("\n")||"All scanned ports are closed"}\nNmap done: 1 IP address (1 host up) scanned`}
  if(cmd==="ss"||cmd==="netstat"){const R=[];for(const n in h.svc)if(h.svc[n].on)for(const q of h.svc[n].p)R.push(`${q.slice(0,3)}   ${q[0]==="u"?"UNCONN":"LISTEN"}  0.0.0.0:${q.slice(3).padEnd(8)}users:(("${n==="isc-dhcp-server"?"dhcpd":n==="chrony"?"chronyd":n}"))`);R.push(`tcp   LISTEN  0.0.0.0:22      users:(("sshd"))`);return "Netid State   Local Address:Port Process\n"+R.join("\n")}
  if(cmd==="ethtool")return `Settings for eth0:\n        Speed: ${up?p.sp+"Mb/s":"Unknown!"}\n        Duplex: ${up?p.dx==="half"?"Half":"Full":"Unknown!"}\n        Auto-negotiation: ${h.nic.speed&&h.nic.speed!=="auto"?"off":"on"}\n        Link detected: ${up?"yes":"no"}`;
  if(cmd==="systemctl"||cmd==="service"){let v=lo[0],u=lo[1];if(cmd==="service"){u=lo[0];v=lo[1]}u=nlUnit(u);if(v==="list-units"||!v)return Object.keys(h.svc).map(n=>`${(n+".service").padEnd(28)}loaded ${h.svc[n].on?"active   running":"inactive dead   "} ${NL_UNIT[n]}`).join("\n");const s=h.svc[u];if(!s)return `Unit ${u||"?"}.service could not be found.`;
    if(v==="start"||v==="restart"||v==="reload"||v==="enable"){s.on=true;if(u==="chrony"){h.time.on=true;nlSyncTime(W,id)}return ""}if(v==="stop"){s.on=false;s.off=W.now;if(u==="chrony")h.time.on=false;return ""}if(v==="is-active")return s.on?"active":"inactive";
    return `${s.on?"●":"○"} ${u}.service - ${NL_UNIT[u]}\n     Loaded: loaded (/usr/lib/systemd/system/${u}.service; enabled)\n     Active: ${s.on?"active (running)":"inactive (dead)"}${s.off&&!s.on?" since "+nlLogT(s.off):""}\n${nlSrvLog(W,id,u).split("\n").slice(-3).join("\n")}`}
  if(cmd==="journalctl"){const k=a.findIndex(x=>/^-(u|fu)$/.test(x));const u=nlUnit(k>=0?a[k+1]:a[0]);return h.svc[u]?nlSrvLog(W,id,u):"Use: journalctl -u "+Object.keys(h.svc)[0]}
  if(cmd==="dhcpd-pools"||cmd==="dhcp-lease-list")return h.dhcp?nlPools(W,id)+(cmd==="dhcp-lease-list"?"\n\nMAC                IP              hostname\n"+h.dhcp.flatMap(s=>Object.keys(s.leases||{}).map(m=>`${nlMacL(m)}  ${s.leases[m].padEnd(16)}${(Object.values(W.devs).find(x=>x.mac===m)||{}).name||"-"}`)).join("\n"):""):cmd+": command not found";
  if(cmd==="cat"||cmd==="less"||cmd==="more"||cmd==="nano"||cmd==="vi"||cmd==="vim"){const f=a[0]||"",ed=/^(nano|vi|vim)$/.test(cmd)?"\n(Read-only here. Use Settings to change it.)":"";if(/dhcpd\.conf$/.test(f)&&h.dhcp)return nlDhcpConf(h)+ed;if(/dhcpd\.leases$/.test(f)&&h.dhcp)return nlNix(W,id,"dhcp-lease-list");if(/(db\.corp|\.zone$|corp\.local)/.test(f)&&h.zone)return "$ORIGIN corp.local.\n$TTL 300\n@            IN SOA srv1 admin 2026113001 3600 600 604800 300\n@            IN NS  srv1\n"+Object.keys(h.zone).map(n=>`${n.padEnd(13)}IN A   ${h.zone[n]}`).join("\n")+ed;if(/named\.conf/.test(f)&&h.zone)return `options {\n  recursion yes;\n  forwarders { ${(h.fwd||[]).map(x=>x+";").join(" ")} };\n};\nzone "corp.local" { type primary; file "/etc/bind/db.corp.local"; };`+ed;if(/resolv\.conf$/.test(f))return "search corp.local\n"+ad.dns.map(x=>"nameserver "+x).join("\n");if(/hosts$/.test(f))return "127.0.0.1 localhost\n"+ad.ip+" "+h.name.toLowerCase();if(/chrony\.conf$/.test(f)&&h.time)return `server ${(W.inet[h.time.src]||{}).name||h.time.src} iburst\nallow 192.168.0.0/16`;return `cat: ${f||"?"}: No such file or directory`}
  if(cmd==="tcpdump")return nlDump(W,id,lo);if(cmd==="ufw"||cmd==="iptables"||cmd==="firewall-cmd"||cmd==="nft")return cmd==="ufw"?nlUfw(h,a,lo):"This server manages its firewall with ufw. Try: ufw status";
  if(cmd==="date"){const t=nlStamp(nlTime(W,id));return `${NL_WD[t.wd]} ${NL_MON[t.mo]} ${t.d} ${nl2(t.h)}:${nl2(t.mi)}:${nl2(t.s)} EST ${t.y}`}
  if(cmd==="timedatectl"){const t=nlStamp(nlTime(W,id)),ok=h.time&&h.time.on&&nlRt(W,id,h.time.src,{proto:"udp",port:123}).ok;return `               Local time: ${NL_WD[t.wd]} ${t.y}-${nl2(t.mo+1)}-${nl2(t.d)} ${nl2(t.h)}:${nl2(t.mi)}:${nl2(t.s)} EST\nSystem clock synchronized: ${ok&&!h.clock?"yes":"no"}\n              NTP service: ${h.time&&h.time.on?"active":"inactive"}`}
  if(cmd==="chronyc"){if(!h.time)return "506 Cannot talk to daemon";const n=nlSrcName(W,h),r=nlRt(W,id,h.time.src,{proto:"udp",port:123});if(!h.time.on)return "506 Cannot talk to daemon";if(lo[0]==="makestep"){const s=nlSyncTime(W,id);return s.ok?"200 OK":"500 Failure (no time source answers)"}return "MS Name/IP address         Stratum Poll Reach LastRx Last sample\n===============================================================\n"+(r.ok?"^* ":"^? ")+n.padEnd(25)+(r.ok?"      2   6   377    21   +112us":"      0   8     0     -     +0ns")}
  if(cmd==="ipconfig"||cmd==="tracert")return `${cmd}: command not found\n(That's the Windows name. On Linux use ${cmd==="ipconfig"?"ip a":"traceroute"}.)`;if(cmd==="show"||cmd==="configure"||cmd==="conf")return `${A[0]}: command not found\n(That's a switch or router command. Pick SW1 or R1 on the map.)`;return `${A[0]}: command not found\n(Type help to see what this lab understands.)`}
function nlDump(W,id,t){/* a few seconds of capture: which packets from the user's PC really reach this server */const h=W.devs[id],me=nlAddr(h).ip,s=t.join(" "),L=[],ts=k=>{const x=nlStamp(W.now);return `${nl2(x.h)}:${nl2(x.mi)}:${nl2((x.s+k)%60)}.${100+nlRnd(W,800)}`};const hd="tcpdump: listening on eth0, link-type EN10MB (Ethernet)\n",end=n=>`${n?"\n":""}^C\n${n} packets captured`;
  const m=/port (\d+|bootps|domain|ntp)/.exec(s),port=m?({bootps:67,domain:53,ntp:123})[m[1]]||+m[1]:/icmp/.test(s)?0:null;if(port==null)return "Pick a filter, for example: tcpdump port 67 | tcpdump port 53 | tcpdump icmp";
  if(port===67||port===68){for(const k in W.devs){const d=W.devs[k];if(d.kind!=="host"||!d.nic.dhcp||d.rogue)continue;const w=nlClone(W);for(const q in w.devs)if(w.devs[q].snoop)w.devs[q].snoop.on=false;const r=nlDhcp(w,k),seen=(r.ok&&r.sid===id)||(r.at===id&&["full","noscope","scopeoff","service"].includes(r.why));if(!seen)continue;const v=r.via?nlIfIp(W,r.via,nlHear(W,k,"eth0").find(x=>x.id===r.via).ifn):null;
      L.push(`${ts(L.length)} IP ${v?v+".67 > "+me+".67":"0.0.0.0.68 > 255.255.255.255.67"}: BOOTP/DHCP, Request from ${nlMacL(d.mac)}, length 300`);if(r.ok)L.push(`${ts(L.length)} IP ${me}.67 > ${v?v+".67":r.lease.ip+".68"}: BOOTP/DHCP, Reply, length 300`)}return hd+L.join("\n")+end(L.length)}
  for(const k in W.devs){const d=W.devs[k];if(d.kind!=="host"||k===id||d.rogue)continue;const o=port?{proto:port===53||port===123?"udp":"tcp",port}:{},r=nlRt(W,k,me,o),a=nlAddr(d);if(!(r.ok||r.at===id||r.reached===id))continue;L.push(`${ts(L.length)} IP ${a.ip}${port?".52011":""} > ${me}${port?"."+port:""}: ${port?port===53?"48213+ A? www.example.com.":"Flags [S], length 0":"ICMP echo request, length 64"}`);if(r.ok||r.phase==="back")L.push(`${ts(L.length)} IP ${me}${port?"."+port:""} > ${a.ip}${port?".52011":""}: ${port?port===53?"48213 1/0/1 A 198.51.100.80":"Flags [S.], length 0":"ICMP echo reply, length 64"}`)}
  return hd+L.join("\n")+end(L.length)}
function nlUfw(h,a,lo){/* the server's own firewall */const A=nlAddr(h),net=i2ip(nlNet(A.ip,A.mask))+"/"+clMaskLen(A.mask),ports=Object.keys(h.svc).flatMap(n=>h.svc[n].p);if(lo[0]==="disable"){h.ufw=false;return "Firewall stopped and disabled on system startup"}if(lo[0]==="enable"){h.ufw=true;return "Firewall is active and enabled on system startup"}
  if(!lo[0]||lo[0]==="status")return h.ufw===false?"Status: inactive":"Status: active\n\nTo                         Action      From\n--                         ------      ----\n"+["tcp22"].concat(ports).map(p=>{const f=(h.fw||{})[p];return `${(p.slice(3)+"/"+p.slice(0,3)).padEnd(27)}${(f==="off"?"DENY":"ALLOW").padEnd(12)}${f==="local"?net:"Anywhere"}`}).join("\n");
  const m=/(\d+)(?:\/(tcp|udp))?$/.exec(lo[lo.length-1]==="tcp"||lo[lo.length-1]==="udp"?lo.slice(0,-2).join(" "):lo.join(" ")),k=m&&ports.find(p=>p.slice(3)===m[1]);if(!k)return "ERROR: Could not find a profile matching that. Use: ufw allow 445/tcp";h.fw=h.fw||{};
  if(lo[0]==="allow"){const f=lo.indexOf("from"),src=f>0?a[f+1]:"any";if(src!=="any"&&src===net)h.fw[k]="local";else delete h.fw[k];return "Rule added"}if(lo[0]==="deny"||lo[0]==="reject"){h.fw[k]="off";return "Rule added"}return "Use: ufw status | allow PORT/tcp | deny PORT/tcp"}
const nlWrap=(s,n,ind)=>{const o=[""];for(const w of s.split(" ")){if((o[o.length-1]+w).length>n)o.push("");o[o.length-1]+=(o[o.length-1]?" ":"")+w}return o.join("\n"+" ".repeat(ind))};
function nlEvents(W,id){/* Event Viewer > System: warnings and errors that today's state would have written */
  const h=W.devs[id],a=nlAddr(h),p=nlPhy(W,id,"eth0"),e=nlLink(W,id,"eth0"),nic=h.wifi?NL_NIC.wifi:h.dock?NL_NIC.dock:NL_NIC.pc,R=[],add=(m,lv,src,n,t)=>R.push([m,lv,src,n,t]);
  if(h.nic.up!==false&&!p.up)add(21,"Warning",h.wifi?"Netwtw10":"e1dexpress",27,nic+": Network link is disconnected.");
  if(e&&e.l.cable==="loose"&&p.up)for(const k of [19,12,4]){add(k,"Warning","e1dexpress",27,nic+": Network link is disconnected.");add(k-.2,"Information","e1dexpress",32,nic+": Network link has been established at 1Gbps full duplex.")}
  if(p.up&&a&&!a.auto){const t=nlArp(W,id,"eth0",a.ip)[0];if(t)add(3,"Error","Tcpip",4199,`The system detected an address conflict for IP address ${a.ip} with the system having network hardware address ${nlMacW(nlMacOf(W,t.id,t.ifn))}. Network operations on this system may be disrupted as a result.`)}
  if(p.up&&h.nic.dhcp&&!h.lease)add(6,"Error","Dhcp-Client",1001,`Your computer was not assigned an address from the network (by the DHCP Server) for the network card with network address 0x${h.mac.toUpperCase()}. Your computer will continue to try and obtain an address on its own.`);
  if(p.up&&a&&!a.auto){const q=nlQuiet(()=>nlResolve(W,id,"www.example.com"));if(q.err==="timeout"||q.err==="noresp")add(2,"Warning","DNS Client Events",1014,"Name resolution for the name www.example.com timed out after none of the configured DNS servers responded.")}
  if(h.time&&h.time.on&&p.up&&!nlQuiet(()=>nlRt(W,id,h.time.src,{proto:"udp",port:123})).ok)add(9,"Warning","Time-Service",36,"The time service has not synchronized the system time because none of the time service providers provided a usable time stamp.");
  if(!R.length)return "Event log: System (warnings and errors, last hour)\n\n(nothing to report)";const t=m=>{const x=nlStamp(nlTime(W,id)-m*6e4);return `${x.h%12||12}:${nl2(x.mi)} ${x.h<12?"AM":"PM"}`};
  return "Event log: System (warnings and errors, last hour)\n\n"+R.sort((x,y)=>y[0]-x[0]).map(r=>`${t(r[0]).padEnd(9)}${r[1].padEnd(12)}${r[2]}, event ${r[3]}\n         ${nlWrap(r[4],66,9)}`).join("\n")}
function nlApCon(W,id,raw){/* the access point's short command list */const d=W.devs[id],c=raw.trim().toLowerCase().replace(/\s+/g," "),S=Object.keys(d.ssids);if(d.off)return "(no response: the access point has no power)";
  const cl=()=>Object.keys(W.devs).filter(k=>W.devs[k].wifi).map(k=>({k,e:nlLink(W,k,"eth0")})).filter(x=>x.e&&x.e.id===id&&nlUp(W,x.k,"eth0"));
  if(/^sh(ow?)? wl(an?)?( su\w*)?$/.test(c))return `Number of WLANs: ${S.length}\n\nID  SSID        Status  Security          VLAN\n--  ----------  ------  ----------------  ----\n`+S.map((s,k)=>`${String(k+1).padEnd(4)}${s.padEnd(12)}${(d.ssids[s].on?"UP":"DOWN").padEnd(8)}${d.ssids[s].sec.padEnd(18)}${d.ssids[s].vlan||"untagged"}`).join("\n");
  if(/^sh(ow?)? (wireless )?cli/.test(c)){const C=cl();return `Number of clients: ${C.length}\n\nMAC address     SSID        VLAN      Signal\n--------------  ----------  --------  -------\n`+C.map(({k,e})=>`${nlMacC(W.devs[k].mac)}  ${e.ifn.padEnd(12)}${String(d.ssids[e.ifn].vlan||"untagged").padEnd(10)}-${100-Math.round(((e.l.air||{}).sig||80)/2)} dBm`).join("\n")}
  if(/^sh(ow?)? (ip|int)/.test(c)){const p=nlPhy(W,id,"eth0");return `Gi0: ${p.up?`up, ${p.sp} Mb/s, ${p.dx} duplex`:"down"}\nManagement address ${d.ip}/24, untagged`}
  return "Commands on this access point:\n  show wlan summary      SSIDs, security and the VLAN each one uses\n  show client summary    who is connected\n  show interface         the wired uplink\nSSID settings are under Settings."}
function nlRunOn(W,id,sess,raw){/* one line on any console */const d=W.devs[id];if(d.kind==="ap")return nlApCon(W,id,raw);if(d.kind==="ios")return nlIos(W,id,sess,raw);if(d.kind==="host"&&d.os)return d.os==="linux"?nlNix(W,id,raw):nlWin(W,id,raw);return "This device has no console. Use its settings instead."}
function nlPrompt(W,id,sess){const d=W.devs[id];return d.kind==="ios"?nlIosPrompt(W,id,sess):d.kind==="ap"?d.name+"#":d.os==="linux"?`admin@${d.name.toLowerCase()}:~$`:"C:\\>"}
/* ---------- the three practice networks, all healthy. Tickets start here and then break something ---------- */
const NL_MAC={PC1:"3c52821a770e",PC2:"3c52821a7b41",PC3:"3c52821a7c93",GL1:"a4c3f0e21b77",SRV1:"001a2b3c4d05",FS1:"001a2b3c4d14",PRN1:"b4b52fd13a66",CAM1:"accc8e41d2f0",R1:"001a2b3c4f00",R2:"001a2b3c5e00",SW1:"0c1a22b49e00",SW2:"0c1a22b4a100",AP1:"706d15aa0c10",RTR:"c05627aa1302",ISP:"88f0310c7a01"};
const nlDate=(y,m,d)=>Date.UTC(y,m-1,d);
const nlInet=()=>({"8.8.8.8":{name:"dns.google",ports:[53,443],ms:8,ttl:117,via:["198.51.100.1"]},"198.51.100.80":{name:"www.example.com",ports:[80,443],ms:9,ttl:52,via:["198.51.100.1"],cert:[nlDate(2026,9,14),nlDate(2026,12,13)]},
  "198.51.100.81":{name:"plain.example.net",ports:[80],ms:9,ttl:52,via:["198.51.100.1"]},"198.51.100.123":{name:"time.example.net",ports:[123],ms:7,ttl:52,via:["198.51.100.1"]}});
const nlNicOf=o=>Object.assign({up:true,dhcp:true,ip:null,mask:null,gw:"",dns:[],speed:"auto",duplex:"auto",mtu:1500},o||{});
const nlPc=(id,name,user,o)=>Object.assign({kind:"host",os:"win",role:"pc",name,user,mac:NL_MAC[id],nic:nlNicOf(),lease:null,clock:0,time:{on:true,src:"192.168.10.5"},hosts:{},svc:{},seen:[]},o||{});
const nlSrv=(id,name,ip,o)=>Object.assign({kind:"host",os:"linux",role:"server",name,mac:NL_MAC[id],nic:nlNicOf({dhcp:false,ip,mask:"255.255.255.0",gw:"192.168.10.1",dns:["192.168.10.5"]}),lease:null,clock:0,time:{on:true,src:"192.168.10.5"},hosts:{},svc:{},seen:[]},o||{});
const nlScope=(name,net,gw,o)=>{const p=net.replace(/\.0$/,".");return Object.assign({name,net,mask:"255.255.255.0",from:p+"100",to:p+"199",gw,dns:["192.168.10.5"],hours:24,on:true,used:31,leases:{}},o||{})};
function nlDns1(){return nlSrv("SRV1","SRV1","192.168.10.5",{time:{on:true,src:"198.51.100.123"},svc:{named:{on:true,p:["udp53","tcp53"]},"isc-dhcp-server":{on:true,p:["udp67"]},chrony:{on:true,p:["udp123"]}},
  dhcp:[nlScope("STAFF","192.168.10.0","192.168.10.1")],zone:{srv1:"192.168.10.5",fileserver:"192.168.10.20",intranet:"192.168.10.20",printer1:"192.168.10.40"},fwd:["8.8.8.8"]})}
function nlFiles(){return nlSrv("FS1","FS1","192.168.10.20",{svc:{smbd:{on:true,p:["tcp445"]},nginx:{on:true,p:["tcp80","tcp443"]}},fw:{},cert:[nlDate(2026,2,2),nlDate(2027,2,2)]})}
const nlPrinter=()=>({kind:"host",role:"printer",name:"PRN1",mac:NL_MAC.PRN1,nic:nlNicOf({dhcp:false,ip:"192.168.10.40",mask:"255.255.255.0",gw:"192.168.10.1"}),lease:null,clock:0,hosts:{},svc:{print:{on:true,p:["tcp9100"]}},seen:[]});
const nlIsp=()=>({kind:"isp",name:"ISP",ip:"203.0.113.1",mask:"255.255.255.252",mac:NL_MAC.ISP});
function nlSwitch(id,n,vlans,o){const P=[];for(let k=1;k<=n;k++)P.push("Gi0/"+k);const d=clSw(id,P,Object.assign({mac:NL_MAC[id],vlans:Object.assign({1:"default"},vlans,{999:"PARKING"}),ssh:true,domain:"corp.local",vty:{transport:"ssh",login:"local"},log:[],dgw:"192.168.10.1"},o||{}));
  for(const p of P)Object.assign(d.ifs[p],{vlan:999,shut:true,desc:"unused"});return d}
/* desk port: one VLAN, PortFast, BPDU guard, and port security that remembers a single MAC address */
const nlDesk=(d,p,vlan,desc,mac)=>Object.assign(d.ifs[p],{vlan,desc,shut:false,portfast:true,bpduguard:true,ps:{on:true,max:1,viol:"shutdown",sticky:true,macs:mac?[mac]:[]}});
const nlGear=(d,p,vlan,desc)=>Object.assign(d.ifs[p],{vlan,desc,shut:false,portfast:true,bpduguard:true});
const nlTrunk=(d,p,desc,allowed,native)=>Object.assign(d.ifs[p],{mode:"trunk",vlan:1,desc,shut:false,allowed,native:native||1});
function nlAces(type,lines){const L={type,aces:[]};lines.forEach((l,k)=>clAce(L,`${(k+1)*10} ${l}`));return L}
function nlEdge(lans){const d=clRouter("R1",[["Gi0/0","192.168.10.1","255.255.255.0"],["Gi0/1","203.0.113.2","255.255.255.252"]],{mac:NL_MAC.R1,ssh:true,domain:"corp.local",vty:{transport:"ssh",login:"local"},log:[],routes:[{net:"0.0.0.0",mask:"0.0.0.0",nh:"203.0.113.1",ad:1}],acls:{"1":nlAces("std",["permit 192.168.0.0 0.0.255.255"])},nat:{list:"1",ifn:"Gi0/1",overload:true}});
  Object.assign(d.ifs["Gi0/0"],{desc:"Office LAN",nat:"inside",noproxy:true});Object.assign(d.ifs["Gi0/1"],{desc:"Internet (ISP circuit 7741)",nat:"outside",noproxy:true});return d}
const nlWire=(a,b,o)=>Object.assign({a,b,cable:"ok"},o||{});
function nlReady(W,order){/* power everything on: leases, port security, saved configs */W.now=NL_T0;W.rs=W.rs||7;W.inet=nlInet();nlSettle(W);for(const id of order){const r=nlRenew(W,id);if(r.ok)W.devs[id].lease.at=NL_T0-19089e3}
  for(const id in W.devs){const d=W.devs[id];if(d.kind==="ios"){nlSeq(d);d.saved=true;d.start=nlRun(d)}}return W}
/* 1: one office, one VLAN */
function nlOffice(o){o=o||{};const u=o.user||"Marcus",s=nlSwitch("SW1",12,{10:"STAFF"});s.ifs.Vlan10=clIf({ip:"192.168.10.2",mask:"255.255.255.0"});
  Object.assign(s.ifs["Gi0/1"],{vlan:10,desc:"R1 Gi0/0",shut:false});nlGear(s,"Gi0/2",10,"SRV1");nlGear(s,"Gi0/3",10,"FS1");nlGear(s,"Gi0/4",10,"PRN1");nlDesk(s,"Gi0/5",10,"Desk "+(o.desk||"3-07"));nlDesk(s,"Gi0/6",10,"Desk "+(o.desk2||"3-08"));
  const W={topo:"office",devs:{ISP:nlIsp(),R1:nlEdge(),SW1:s,SRV1:nlDns1(),FS1:nlFiles(),PRN1:nlPrinter(),PC1:nlPc("PC1","PC-"+(o.desk||"3-07"),u),PC2:nlPc("PC2","PC-"+(o.desk2||"3-08"),o.user2||"Nadia")},
   links:[nlWire("R1:Gi0/1","ISP:wan",{ms:5}),nlWire("R1:Gi0/0","SW1:Gi0/1"),nlWire("SRV1:eth0","SW1:Gi0/2"),nlWire("FS1:eth0","SW1:Gi0/3"),nlWire("PRN1:eth0","SW1:Gi0/4"),nlWire("PC1:eth0","SW1:Gi0/5"),nlWire("PC2:eth0","SW1:Gi0/6")]};
  if(o.mini){/* an unmanaged desk switch with a spare cable next to it */W.devs.MINI={kind:"dumb",name:"Desk switch",ports:["p1","p2","p3"]};W.devs.PC3=nlPc("PC3","PC-3-12",o.user3||"Tomas");nlGear(s,"Gi0/8",10,"Desk 3-12 (desk switch)");Object.assign(s.ifs["Gi0/8"],{bpduguard:true});nlGear(s,"Gi0/9",10,"Desk 3-13");
    W.links.push(nlWire("MINI:p1","SW1:Gi0/8"),nlWire("MINI:p2","SW1:Gi0/9",{out:true}),nlWire("PC3:eth0","MINI:p3"));W.ring=true}
  return nlReady(W,["PC2","PC1"].concat(o.mini?["PC3"]:[]))}
/* 2: staff, sales and guest VLANs over two switches, one router with a subinterface per VLAN, and an access point */
const NL_GUEST=["permit udp any any eq bootps","permit udp any host 192.168.10.5 eq domain","deny ip any 192.168.0.0 0.0.255.255","permit ip any any"];
function nlFloors(o){o=o||{};const vl={10:"STAFF",20:"SALES",30:"GUEST"},s1=nlSwitch("SW1",12,vl),s2=nlSwitch("SW2",12,vl),r=nlEdge(),srv=nlDns1();s1.ifs.Vlan10=clIf({ip:"192.168.10.2",mask:"255.255.255.0"});s2.ifs.Vlan10=clIf({ip:"192.168.10.3",mask:"255.255.255.0"});
  const L=r.ifs["Gi0/0"];Object.assign(L,{ip:null,mask:null,nat:null,desc:"Trunk to SW1"});const out=r.ifs["Gi0/1"];delete r.ifs["Gi0/1"];for(const [v,n] of [[10,"Staff"],[20,"Sales"],[30,"Guest Wi-Fi"]])r.ifs["Gi0/0."+v]=clIf({ip:`192.168.${v}.1`,mask:"255.255.255.0",encap:v,sub:true,nat:"inside",noproxy:true,desc:n+" gateway",helper:v===10?[]:["192.168.10.5"]});r.ifs["Gi0/1"]=out;
  r.acls["GUEST-IN"]=nlAces("ext",NL_GUEST);r.ifs["Gi0/0.30"].accIn="GUEST-IN";srv.dhcp.push(nlScope("SALES","192.168.20.0","192.168.20.1",{used:12}),nlScope("GUEST","192.168.30.0","192.168.30.1",{used:20,to:"192.168.30.149",hours:8,suffix:""}));
  nlTrunk(s1,"Gi0/1","R1 Gi0/0",[10,20,30]);nlGear(s1,"Gi0/2",10,"SRV1");nlGear(s1,"Gi0/3",10,"FS1");nlDesk(s1,"Gi0/6",10,"Desk 1-02");nlTrunk(s1,"Gi0/12","SW2 Gi0/12",[10,20,30]);nlTrunk(s2,"Gi0/12","SW1 Gi0/12",[10,20,30]);nlDesk(s2,"Gi0/5",20,"Sales desk 2-04");nlDesk(s2,"Gi0/6",20,"Sales desk 2-05");nlTrunk(s2,"Gi0/10","AP1",[10,30],10);
  const W={topo:"floors",devs:{ISP:nlIsp(),R1:r,SW1:s1,SW2:s2,SRV1:srv,FS1:nlFiles(),AP1:{kind:"ap",name:"AP1",mac:NL_MAC.AP1,ip:"192.168.10.30",ssids:{Guest:{vlan:30,on:true,sec:"WPA3-Personal"},Staff:{vlan:0,on:true,sec:"WPA3-Enterprise"}}},
    PC1:nlPc("PC1","PC-2-04",o.user||"Olivia"),PC2:nlPc("PC2","PC-1-02",o.user2||"Nadia"),PC3:nlPc("PC3","PC-2-05",o.user3||"Raj"),GL1:nlPc("GL1","VISITOR-LT",o.guest||"Visitor",{wifi:true,guest:true,time:{on:true,src:"198.51.100.123"}})},
   links:[nlWire("R1:Gi0/1","ISP:wan",{ms:5}),nlWire("R1:Gi0/0","SW1:Gi0/1"),nlWire("SW1:Gi0/12","SW2:Gi0/12",o.fiber?{optic:{a:"LX",b:"LX",rx:-6.4}}:{}),nlWire("SRV1:eth0","SW1:Gi0/2"),nlWire("FS1:eth0","SW1:Gi0/3"),nlWire("PC2:eth0","SW1:Gi0/6"),nlWire("PC1:eth0","SW2:Gi0/5"),nlWire("PC3:eth0","SW2:Gi0/6"),nlWire("AP1:eth0","SW2:Gi0/10"),nlWire("GL1:eth0","AP1:Guest",{air:{sig:82}})]};
  if(o.snoop){Object.assign(s2.snoop,{on:true,vlans:[20,30]});s2.ifs["Gi0/12"].trust=true}
  if(o.poe){Object.assign(s2,{poeBudget:o.poe.budget||370,poeUsed:o.poe.used||0,poeAt:o.poe.at!==false});Object.assign(W.devs.AP1,{watts:25.5,at:true,model:"AP-9120"})}
  return nlReady(W,["PC2","PC3","PC1","GL1"])}
/* 3: headquarters and a branch joined by a private WAN link running OSPF */
function nlSites(o){o=o||{};const s1=nlSwitch("SW1",12,{10:"STAFF"}),s2=nlSwitch("SW2",12,{50:"BRANCH"},{dgw:"192.168.50.1"}),r1=nlEdge(),srv=nlDns1();s1.ifs.Vlan10=clIf({ip:"192.168.10.2",mask:"255.255.255.0"});s2.ifs.Vlan50=clIf({ip:"192.168.50.2",mask:"255.255.255.0"});
  r1.ifs["Gi0/2"]=clIf({ip:"10.0.12.1",mask:"255.255.255.252",desc:"WAN to branch R2",nat:"inside",noproxy:true});const net=(n,w)=>({k:n+" "+w,net:clIp(n),wild:clIp(w),area:0});
  r1.ospf={pid:1,rid:"1.1.1.1",nets:[net("192.168.10.0","0.0.0.255"),net("10.0.12.0","0.0.0.3")],passive:["Gi0/0"],defo:true};
  const r2=clRouter("R2",[["Gi0/0","192.168.50.1","255.255.255.0"],["Gi0/2","10.0.12.2","255.255.255.252"]],{mac:NL_MAC.R2,ssh:true,domain:"corp.local",vty:{transport:"ssh",login:"local"},log:[],ospf:{pid:1,rid:"2.2.2.2",nets:[net("192.168.50.0","0.0.0.255"),net("10.0.12.0","0.0.0.3")],passive:["Gi0/0"]}});
  Object.assign(r2.ifs["Gi0/0"],{desc:"Branch LAN",helper:["192.168.10.5"],noproxy:true});Object.assign(r2.ifs["Gi0/2"],{desc:"WAN to HQ R1",noproxy:true});srv.dhcp.push(nlScope("BRANCH","192.168.50.0","192.168.50.1",{used:9}));
  Object.assign(s1.ifs["Gi0/1"],{vlan:10,desc:"R1 Gi0/0",shut:false});nlGear(s1,"Gi0/2",10,"SRV1");nlGear(s1,"Gi0/3",10,"FS1");nlDesk(s1,"Gi0/6",10,"Desk 1-02");Object.assign(s2.ifs["Gi0/1"],{vlan:50,desc:"R2 Gi0/0",shut:false});nlDesk(s2,"Gi0/5",50,"Branch desk 1");nlDesk(s2,"Gi0/6",50,"Branch desk 2");
  const W={topo:"sites",devs:{ISP:nlIsp(),R1:r1,SW1:s1,SRV1:srv,FS1:nlFiles(),PC2:nlPc("PC2","PC-1-02",o.user2||"Nadia"),R2:r2,SW2:s2,PC1:nlPc("PC1","BR-PC-1",o.user||"Grace"),PC3:nlPc("PC3","BR-PC-2",o.user3||"Hugo")},
   links:[nlWire("R1:Gi0/1","ISP:wan",{ms:5}),nlWire("R1:Gi0/0","SW1:Gi0/1"),nlWire("SRV1:eth0","SW1:Gi0/2"),nlWire("FS1:eth0","SW1:Gi0/3"),nlWire("PC2:eth0","SW1:Gi0/6"),nlWire("R1:Gi0/2","R2:Gi0/2",{ms:12}),nlWire("R2:Gi0/0","SW2:Gi0/1"),nlWire("PC1:eth0","SW2:Gi0/5"),nlWire("PC3:eth0","SW2:Gi0/6")]};
  return nlReady(W,["PC2","PC3","PC1"])}
const NL_TOPO={office:nlOffice,floors:nlFloors,sites:nlSites};
/* ---------- everything a technician can do besides typing: settings, cables, a call to the provider ---------- */
const nlCab=(W,k)=>W.links.find(l=>l.a===k||l.b===k);
const nlEnds=l=>[l.a,l.b].map(x=>x.split(/:(.*)/).slice(0,2));
const NL_ACT={/* each returns what the technician sees */
 nic(W,id,o){const h=W.devs[id],n=h.nic,was=n.dhcp;for(const k of ["ip","mask"])if(o[k]!=null&&o[k]!==""&&!nlIsIp(o[k]))return "% "+o[k]+" isn't a valid address";if(o.mask&&clMaskLen(o.mask)<0)return "% "+o.mask+" isn't a valid subnet mask";if(o.dhcp===false&&!((o.ip||n.ip)&&(o.mask||n.mask)))return "% A static address needs an IP address and a subnet mask";
  Object.assign(n,nlClone(o));if(n.dhcp){n.ip=n.mask=null;n.gw="";if(o.dhcp&&(!was||!h.lease))nlQuiet(()=>nlRenew(W,id))}else h.lease=null;return "Settings applied."},
 plug(W,k,on){const l=nlCab(W,k);l.out=!on;return on?"Cable plugged in.":"Cable unplugged."},
 cable(W,k,what,v){const l=nlCab(W,k);if(what==="replace"){l.cable="ok";if(l.optic)l.optic.rx=-6.4;return l.optic?"New fibre patch leads fitted.":"New cable fitted."}if(what==="clean"){l.optic.rx=-6.4;return "Connectors inspected and cleaned."}if(what==="swap"){l.optic.swap=!l.optic.swap;return "TX and RX strands swapped at one end."}if(what==="optic"){const [side,t]=v;l.optic[side]=t;return `Optic replaced with a 1000Base${t}.`}},
 mid(W,k){const l=nlCab(W,k);l.mid=null;return "The desk switch is out. The PC is plugged straight into the wall."},
 scope(W,id,name,o){const s=W.devs[id].dhcp.find(x=>x.name===name);for(const k of ["from","to","gw"])if(o[k]!=null&&!nlIsIp(o[k]))return "% "+o[k]+" isn't a valid address";for(const k of ["from","to"])if(o[k]!=null&&!nlSame(o[k],s.net,s.mask))return `% ${o[k]} is outside ${s.net}/${clMaskLen(s.mask)}`;const n=Object.assign({},s,o);if(clIp(n.to)<clIp(n.from))return "% The range ends before it starts";
  Object.assign(s,nlClone(o));return "Scope saved. PCs pick up changes the next time they renew."},
 purge(W,id,name){const s=W.devs[id].dhcp.find(x=>x.name===name),n=Math.floor((s.used||0)*.6);s.used=(s.used||0)-n;return `Removed ${n} leases of devices that left days ago.`},
 rec(W,id,name,ip){const z=W.devs[id].zone;name=String(name).toLowerCase().replace(/\.corp\.local$/,"");if(!/^[a-z0-9-]+$/.test(name))return "% Use letters, digits and hyphens for the name";if(ip==null){delete z[name];return `Record ${name} deleted.`}if(!nlIsIp(ip))return "% "+ip+" isn't a valid address";z[name]=ip;return `A record ${name}.corp.local → ${ip} saved.`},
 fwd(W,id,list){list=list.filter(Boolean);if(list.some(x=>!nlIsIp(x)))return "% That isn't a valid address";W.devs[id].fwd=list;return "Forwarder saved."},
 svc(W,id,u,on){nlNix(W,id,`systemctl ${on?"start":"stop"} ${u}`);return `${u} ${on?"started":"stopped"}.`},
 time(W,id,o){const h=W.devs[id];if(o.src&&!nlIsIp(o.src))return "% Use the server's IP address";Object.assign(h.time,o);if(h.svc.chrony&&o.on!=null)h.svc.chrony.on=o.on;return "Time settings saved."},
 sync(W,id){const r=nlSyncTime(W,id);return r.ok?"The clock is synchronized.":r.why==="service"?"% The time service isn't running.":"% No time source answers."},
 hosts(W,id,name){delete W.devs[id].hosts[name];return `Line for ${name} removed from the hosts file.`},
 fw(W,id,p,v){const h=W.devs[id];h.fw=h.fw||{};if(v)h.fw[p]=v;else delete h.fw[p];return "Firewall rule saved."},
 job(W,id,on){if(!W.devs[id].job)return "% Nothing like that is running.";W.devs[id].job.on=on;return on?"Program started.":`${W.devs[id].job.exe} stopped.`},
 ssid(W,id,s,o){const x=W.devs[id].ssids[s];if(o.vlan!=null&&!(o.vlan>=0&&o.vlan<4095))return "% Use a VLAN from 1 to 4094, or 0 for untagged";Object.assign(x,o);nlQuiet(()=>{for(const k in W.devs){const e=W.devs[k].wifi&&nlLink(W,k,"eth0");if(e&&e.id===id&&e.ifn===s&&nlUp(W,k,"eth0")){W.devs[k].lease=null;nlRenew(W,k)}}});return `SSID ${s} saved. Connected devices rejoin.`},
 inj(W,id,on){W.devs[id].inj=on;return on?"PoE injector fitted between the switch and the device. It supplies 30 W (802.3at).":"PoE injector removed."},
 isp(W){const d=W.devs.ISP;if(d.outage){d.outage=false;return "Provider: \"You're right, we have a failed router behind your circuit. We're moving you to the standby path now.\" Ten minutes later the circuit is back."}const e=nlLink(W,"ISP","wan"),up=nlUp(W,"ISP","wan");
  return `Provider: "We checked your circuit from here. No outage in your area. ${up?`Your router is connected${nlArp(W,"ISP","wan","203.0.113.2").length?" and answers on 203.0.113.2":", but nothing answers on 203.0.113.2, the address we gave you"}`:"We see no signal from your side at all"}. The fault is on your side of the handoff."`}
};
function nlDo(W,step){/* run one step: [device, line, line…] on a console, or [@action, args…]. Returns the output */
  if(step[0][0]==="@"){const out=NL_ACT[step[0].slice(1)](W,...step.slice(1));nlSettle(W);return out}
  const s={mode:"priv"};return step.slice(1).map(l=>{const o=nlRunOn(W,step[0],s,l);nlSettle(W);return o}).filter(Boolean).join("\n")}
function nlCabTest(W,k){/* what a cable tester or a light meter shows on one link */
  const l=nlCab(W,k),[[a,ai],[b,bi]]=nlEnds(l),nm=(id,p)=>nlName(W,id)+(/^Gi/.test(p)?" "+p:""),L=[`${nm(a,ai)} ↔ ${nm(b,bi)}`];if(l.air)return L.concat([`Wi-Fi link, signal ${l.air.sig}%`]).join("\n");
  if(l.out)return L.concat(["The cable is unplugged at one end."]).join("\n");if(l.mid)L.push("There is a small desk switch spliced into this cable.");
  if(l.optic){const o=l.optic;return L.concat([`Optics fitted: ${nlName(W,a)} 1000Base${o.a}, ${nlName(W,b)} 1000Base${o.b}`,`Strands: ${o.swap?"TX goes to TX and RX goes to RX":"TX goes to RX at both ends (correct)"}`,`Light level at the receiver: ${o.swap?"none":o.rx.toFixed(1)+" dBm"}`,o.a!==o.b?"FAIL: the two optics use different wavelengths":o.swap?"FAIL: no light reaches either receiver":o.rx<-20?"FAIL: too much loss. Dirty connector, tight bend or bad splice":"PASS"]).join("\n")}
  const n=23,at=9+(k.length%5),row=(p,t)=>`  pair ${p}  ${t}`,ok=`OK, ${n} m`;const T={ok:[ok,ok,ok,ok,"PASS"],cut:Array(4).fill(`OPEN at ${at} m`).concat("FAIL: broken cable"),pair:[ok,ok,`OPEN at ${at} m`,ok,"FAIL: one broken pair. Gigabit needs all four pairs, 100 Mb/s needs two"],bad:[ok,"crosstalk (NEXT) over the limit",ok,"crosstalk (NEXT) over the limit","FAIL: links up, but corrupts frames"],loose:[ok,`OK, then OPEN when the plug is moved`,ok,ok,"FAIL: the plug doesn't hold in the jack"]}[l.cable];
  return L.concat(["1-2","3-6","4-5","7-8"].map((p,i)=>row(p,T[i])),[T[4]]).join("\n")}

/* ---------- checking the work: the user's own test, then everybody else, then the locks ---------- */
const nlCan={/* each check: {ok, say} where say is what the person at that device reports */
 web(W,id,u){const r=nlWeb(W,id,u||"https://www.example.com"),h=r.host;return {ok:r.ok&&!r.slow,r,say:r.ok?(r.loss?`${h} loads in pieces. Some images never arrive.`:r.slow?`${h} opens, but it takes forever.`:`${h} opens right away.`):`${h} doesn't open. The browser says ${r.e[0]}.`}},
 share(W,id,h){const r=nlShare(W,id,h||"fileserver");return {ok:r.ok&&!r.slow,r,say:r.ok?(r.slow?`\\\\${h||"fileserver"} opens after a long wait and keeps dropping.`:`\\\\${h||"fileserver"} opens.`):`\\\\${h||"fileserver"} doesn't open: error ${r.e[0]}, “${r.e[1]}”`}},
 copy(W,id){const r=nlCopy(W,id,"fileserver");return {ok:r.ok&&r.rate>=90,r,say:!r.ok?`I can't even open \\\\fileserver.`:r.stall?"The big copy starts and then hangs at 0%.":r.rate>=90?`The 4 GB copy finished in ${Math.round(4300/r.rate)} seconds.`:`The 4 GB copy runs at ${r.rate} MB/s. That's about ${4300/r.rate<5400?Math.round(4300/r.rate/60)+" minutes":(4300/r.rate/3600).toFixed(1)+" hours"}.`}},
 addr(W,id,net){const h=W.devs[id],a=nlAddr(h),up=nlUp(W,id,"eth0"),ok=up&&!!a&&!a.auto&&nlSame(a.ip,net,"255.255.255.0");return {ok,say:!up?"It says there's no network cable.":a.auto?`It gave itself ${a.ip}.`:ok?`It has ${a.ip}.`:`It has ${a.ip}, and that isn't one of our addresses for this desk.`}},
 noshare(W,id,ip){const r=nlTcp(W,id,ip,445);return {ok:!r.ok,r,say:r.ok?`From guest Wi-Fi I can still open \\\\${ip}.`:`From guest Wi-Fi \\\\${ip} is out of reach now.`}},
 print(W,id){const r=nlTcp(W,id,"192.168.10.40",9100);return {ok:r.ok&&!nlLossy(r.T),r,say:r.ok?"The printer answers.":"The printer doesn't answer at 192.168.10.40."}}};
const nlTry=(W,g)=>nlQuiet(()=>nlCan[g[0]](W,g[1],g[2]));
function nlChecks(W){/* every service this network should give, person by person. Compared with the healthy network at the end */
  const out=[],add=(k,label,ok,say)=>out.push({k,label,ok,say});const inn=W.topo==="office";
  nlQuiet(()=>{for(const id of Object.keys(W.devs)){const h=W.devs[id];if(h.kind!=="host"||h.os!=="win")continue;const who=h.guest?"Guest Wi-Fi":`${h.user} (${h.name})`;
    const run=(w,tag)=>{const T=(kind,arg,txt)=>{const r=nlCan[kind](w,id,arg);add(`${id}:${kind}:${arg||""}${tag}`,`${who}${tag}: ${txt}`,r.ok,r.say)};
      T("web","https://www.example.com","websites");if(h.guest){T("noshare","192.168.10.20","kept out of the file server")}else{T("share","fileserver","file server");T("web","https://intranet.corp.local","intranet");if(inn&&!tag)T("print",null,"printer")}};
    run(W,"");if(h.nic.dhcp&&nlUp(W,id,"eth0")){const w=nlClone(W);w.devs[id].lease=null;nlRenew(w,id);run(w," after a restart")}}});return out}
const NL_PROBE=[["tcp",23,"Telnet"],["tcp",25,"SMTP"],["tcp",445,"SMB"],["tcp",3389,"RDP"],["udp",69,"TFTP"],["tcp",22,"SSH"],["icmp",null,"ping"]];
function nlGuards(W,H){/* security the healthy network had and this one lost: [{on,txt}] */const out=[],add=(on,txt)=>out.push({on,txt});
  for(const id in H.devs){const h=H.devs[id],w=W.devs[id];if(!w)continue;
    if(h.kind==="host"&&h.svc&&w.ufw===false&&h.ufw!==false)add(id,`${w.name}'s firewall is switched off`);
    if(h.kind==="ap")for(const s in h.ssids)if(h.ssids[s].vlan!==w.ssids[s].vlan&&w.ssids[s].on)add(id,`the ${s} SSID isn't in VLAN ${h.ssids[s].vlan||"untagged"} any more`);
    if(h.kind!=="ios")continue;const lost={ps:[],bg:[]};
    for(const n in h.ifs){const a=h.ifs[n],b=w.ifs[n];if(!b)continue;if(a.ps&&a.ps.on&&!b.ps.on&&!b.shut)lost.ps.push(n);if(a.bpduguard&&(!b.bpduguard||b.bpdufilter)&&!b.shut)lost.bg.push(n);
      for(const dir of ["accIn","accOut"]){if(!a[dir])continue;const L=b[dir]&&w.acls[b[dir]],src=a.ip?i2ip(nlNet(a.ip,a.mask)+77):"192.168.10.77",bad=[];
        for(const dst of ["198.51.100.80","192.168.10.20"])for(const [proto,port,nm] of NL_PROBE){if(nlSame(src,dst,"255.255.255.0"))continue;const p={src,dst,proto,port};if(clAclEval(h.acls[a[dir]],p)!=="permit"&&(!L||!L.aces.length||clAclEval(L,p)==="permit"))bad.push(nm)}
        if(bad.length)add(id,`access list ${a[dir]} on ${n} now lets through ${[...new Set(bad)].slice(0,4).join(", ")}`)}}
    if(lost.ps.length)add(id,`port security is off on ${lost.ps.join(", ")}`);if(lost.bg.length)add(id,`BPDU guard is off on ${lost.bg.join(", ")}`);
    if(h.snoop&&h.snoop.on&&(!w.snoop.on||h.snoop.vlans.some(v=>!w.snoop.vlans.includes(v))))add(id,"DHCP snooping is off");
    if(h.vty&&h.vty.transport==="ssh"&&w.vty.transport!=="ssh")add(id,"the remote console no longer insists on SSH")}
  return out}
function nlUnsaved(W){/* switches and routers whose running config differs from what they'd boot with. Learned sticky MACs count only if the port was touched */
  const strip=t=>String(t||"").split("\n").filter(l=>!/mac-address sticky [0-9a-f]{4}\./.test(l)).join("\n");return Object.keys(W.devs).filter(id=>W.devs[id].kind==="ios"&&strip(nlRun(W.devs[id]))!==strip(W.devs[id].start))}
function nlDrift(W,H){/* leftovers: settings that differ from the documented network. [{on,add:[],del:[]}] */const out=[];
  const lines=d=>{let ctx="";return nlRun(d).split("\n").filter(l=>l&&l!=="!"&&!/^(Building|Current|end$)/.test(l)&&!/mac-address sticky [0-9a-f]{4}\./.test(l)).map(l=>{if(l[0]!==" "){ctx=l;return l}return ctx+" ›"+l})};
  for(const id in H.devs){const h=H.devs[id],w=W.devs[id];if(!w)continue;let a,b;if(h.kind==="ios"){a=lines(h);b=lines(w)}else if(h.kind==="host"){const f=x=>[x.nic.dhcp?"address from DHCP":`static ${x.nic.ip} ${x.nic.mask} gateway ${x.nic.gw||"none"}`,`DNS ${(x.nic.dns||[]).filter(Boolean).join(", ")||"automatic"}`,`speed ${x.nic.speed} duplex ${x.nic.duplex}`,"MTU "+x.nic.mtu].concat((x.dhcp||[]).map(s=>`scope ${s.name} ${s.from}-${s.to} router ${s.gw} DNS ${[].concat(s.dns).join(",")}${s.on?"":" (off)"}`),Object.keys(x.zone||{}).map(n=>`A ${n} ${x.zone[n]}`),(x.fwd||[]).map(q=>"forwarder "+q));a=f(h);b=f(w)}else continue;
    const add=b.filter(x=>!a.includes(x)),del=a.filter(x=>!b.includes(x));if(add.length||del.length)out.push({on:id,add,del})}return out}
/* ---------- follow the packet: the story of one test, step by step, worked out from the network as it is right now ---------- */
const nlSvcName={"tcp443":"HTTPS (TCP 443)","tcp80":"HTTP (TCP 80)","tcp445":"file sharing (SMB, TCP 445)","tcp9100":"printing (TCP 9100)","udp53":"DNS (UDP 53)","udp67":"DHCP (UDP 67)"};
function nlFlaws(W,path,slow){/* what each link and switch on the way does to the traffic */
  const out=[],seen={};for(const h of path){if(seen[h.l])continue;seen[h.l]=1;const l=W.links[h.l],q=nlLinkQ(W,l),[[a,ai],[b,bi]]=nlEnds(l),nm=(id,p)=>nlName(W,id)+(/^Gi/.test(p)?" "+p:""),who=`${nm(a,ai)} and ${nm(b,bi)}`,s=t=>out.push({at:h.to,txt:t,bad:true});
    if(q.mis)s(`Between ${who}, one end sends in full duplex and the other in half duplex. They talk over each other, and frames are lost as late collisions.`);
    if(q.crc)s(`The cable between ${who} damages frames. The receiver throws them away (CRC errors), and TCP has to send them again.`);
    if(q.flap)s(`The link between ${who} keeps dropping and coming back.`);
    if(q.cong)s(`The link between ${who} is full: something else is using almost all of it.`);
    if(slow&&q.sp&&q.sp<1000&&!q.mis&&!l.air)s(`The link between ${who} only runs at ${q.sp} Mb/s.`)}
  return out}
function nlXray(W0,g){/* [{t, steps:[{at,txt,bad,back,l2}], path:[hops], ok}]: one leg for each conversation the test needs */
  const W=nlClone(W0);return nlQuiet(()=>{const [kind,id,arg]=g,h=W.devs[id],nm=h.name,L=[],leg=(t,steps,path,ok)=>{L.push({t,steps,path:path||[],ok:!!ok});return !!ok};
  const own=r=>r&&r.at?nlName(W,r.at==="ISP"&&W.inet[r.dst]?"ISP":r.at):"",who=r=>r.at==="ISP"?((W.inet[r.dst]||{}).name||r.dst):own(r);
  const end=(r,svc,say)=>{const s=r.T.steps.slice();if(r.code==="refused")s.push({at:r.at,txt:`${who(r)} gets the request, but nothing is listening for ${svc}, so it ${/UDP/.test(svc)?"sends back a refusal":"refuses the connection"}.`,bad:true});
    else if(r.code==="filtered")s.push({at:r.at,txt:`The packet reaches ${who(r)}, and its own firewall drops ${svc}.`,bad:true});else if(r.ok&&say)s.push({at:id,txt:say,done:true});return s};
  /* 1: is there a link at all? */
  if(!nlUp(W,id,"eth0")){const e=nlLink(W,id,"eth0");return [{t:"The cable",ok:false,path:e?[{id,out:"eth0",to:e.id,in:e.ifn,l:W.links.indexOf(e.l)}]:[],steps:[{at:id,txt:`${nm} has no link, so nothing can leave it.${e?` The other end of its cable is ${nlName(W,e.id)}${/^Gi/.test(e.ifn)?" "+e.ifn:""}.`:""}`,bad:true}]}]}
  /* 2: an address */
  const dhcp=()=>{const r=nlDhcp(W,id),e=nlLink(W,id,"eth0"),sw=W.devs[e.id],v=nlIsSw(sw)?nlIn(W,e.id,e.ifn,null).v:null,H=nlHear(W,id,"eth0").filter(x=>x.id!==id),s=[{at:id,txt:`${nm} broadcasts a DHCP Discover: “Is there a DHCP server here?”`}],path=[];
    const heard=[...new Set(H.map(x=>nlName(W,x.id)+(/^Gi/.test(x.ifn)?" ("+x.ifn+")":"")))];
    if(v!=null)s.push({at:e.id,txt:`${sw.name} puts it in VLAN ${v}. ${heard.length?`In that VLAN it reaches ${heard.join(", ")}.`:"Nobody else is in that VLAN."}`});
    const to=x=>{const y=H.find(z=>z.id===x);if(y)path.push(...y.path)},rel=x=>s.push({at:x,txt:`${nlName(W,x)} is the DHCP relay for this network. It sends the request on to its helper address.`});
    if(r.ok){to(r.via||r.sid);if(r.via)rel(r.via);s.push({at:r.sid,txt:`${nlName(W,r.sid)} offers ${r.lease.ip}, gateway ${r.lease.gw}, DNS ${r.lease.dns.join(", ")}.`,bad:!!W.devs[r.sid].rogue})}
    else{if(r.via){to(r.via);rel(r.via)}else if(r.at&&r.why!=="snoop")to(r.at);const n=r.at?nlName(W,r.at):"";
      if(r.why==="relay"){to(r.at);s.push({at:r.at,txt:`${n} relays the request to its helper address ${r.hp}.`});s.push(...end(r.r,"DHCP (UDP 67)"));path.push(...r.r.T.path)}
      else s.push({at:r.at||e.id,bad:true,txt:r.why==="nohelper"?`${n} hears the broadcast on ${r.ifn}. It has no helper address there, and routers don't forward broadcasts, so the request ends here.`:r.why==="acl"?`${n}'s access list ${r.acl} on ${r.ifn} drops DHCP before the relay sees it.`:r.why==="service"?`${n} gets the request, but its DHCP service isn't running.`:r.why==="noscope"?`${n} has no scope for this network, so it doesn't answer.`:r.why==="scopeoff"?`${n} has a scope for this network, but it's switched off.`:r.why==="full"?`${n}'s scope ${r.sc.name} has no free address left, so it can't offer anything.`:r.why==="snoop"?`The server answers, and ${n} throws the answer away: DHCP snooping doesn't trust port ${r.ifn}.`:"Nobody who hears it runs a DHCP server or relays the request. No offer comes back."})}
    const ok=r.ok&&!W.devs[r.sid].rogue;leg("Getting an address (DHCP)",s,path,ok);if(r.ok)L[L.length-1].got=r.lease.ip;return ok};
  const a0=nlAddr(h);if(h.nic.dhcp&&(kind==="addr"||!a0||a0.auto)){const ok=dhcp();if(kind==="addr"){const old=a0&&!a0.auto&&!nlTry(W0,g).ok?a0.ip:null,got=ok?(L[0].got||""):"";if(got&&!nlSame(got,arg,"255.255.255.0")){L[0].ok=false;L[0].steps.push({at:id,txt:`${nm} takes ${got}. This desk belongs in ${arg}, so the request landed in the wrong network.`,bad:true})}else if(old&&ok)L[0].steps.push({at:id,txt:`${nm} still uses ${old} from its old lease.`,bad:true});return L}if(!ok)return L}
  if(kind==="addr"){leg("The address",[{at:id,txt:`${nm} doesn't ask for an address. ${a0.ip} ${a0.mask} was typed in by hand.`,bad:true}],[],false);return L}
  /* 3: the name */
  const url=/^(https?):\/\/([^/:]+)/i.exec(kind==="web"?(arg||"https://www.example.com"):""),host=url?url[2]:kind==="print"?"192.168.10.40":arg||"fileserver",tls=!url||url[1]==="https";
  const name=()=>{if(nlIsIp(host))return host;const n=nlFqdn(host),hf=(h.hosts||{})[host]||(h.hosts||{})[n];if(hf){leg("Name to address (DNS)",[{at:id,txt:`${nm} finds ${n} in its own hosts file: ${hf}. It doesn't ask DNS at all.`}],[],true);return hf}
    const a=nlAddr(h);if(!a||!a.dns.length){leg("Name to address (DNS)",[{at:id,txt:`${nm} has no DNS server, so it can't look up ${n}.`,bad:true}],[],false);return null}
    for(const srv of a.dns){const r=nlRt(W,id,srv,{proto:"udp",port:53}),q=nlAsk(W,id,srv,host),s=[{at:id,txt:`${nm} asks its DNS server ${srv}: “What's the address of ${n}?”`}],path=r.T.path.slice();
      if(!r.ok){leg("Name to address (DNS)",s.concat(end(r,"DNS (UDP 53)")),path,false);continue}
      const sn=who(r);if(q.ip){const f=r.T.steps.slice(0,r.T.turn);s.push(...f,{at:r.at,txt:`${sn} answers: ${n} is ${q.ip}.`});leg("Name to address (DNS)",s,path,true);return q.ip}
      s.push(...r.T.steps.slice(0,r.T.turn));if(q.err==="nx"){s.push({at:r.at,txt:`${sn} answers: there's no such name (NXDOMAIN).`,bad:true});leg("Name to address (DNS)",s,path,false);return null}
      for(const f of W.devs[r.at].fwd||[]){const r2=nlRt(W,r.at,f,{proto:"udp",port:53});s.push({at:r.at,txt:`${sn} doesn't know internet names itself, so it asks its forwarder ${f}.`},...end(r2,"DNS (UDP 53)"));path.push(...r2.T.path)}
      s.push({at:r.at,txt:`${sn} gets no usable answer and replies “server failed” (SERVFAIL).`,bad:true});leg("Name to address (DNS)",s,path,false);return null}
    return null};
  const ip=name();if(!ip)return L;
  /* 4: the connection */
  const port=kind==="web"?(tls?443:80):kind==="print"?9100:445,svc=nlSvcName["tcp"+port],r=Object.assign(nlRt(W,id,ip,{proto:"tcp",port}),{ip}),T={web:"The web connection",share:"The file server connection",copy:"The file server connection",print:"The printer connection",noshare:"A guest tries the file server"}[kind];
  if(kind==="noshare"){const s=end(r,svc).map(x=>Object.assign({},x,{bad:false}));if(r.ok)s.push({at:r.at,txt:`${who(r)} accepts the connection. A guest should never get this far.`,bad:true});else s[s.length-1].done=true;leg(T,s,r.T.path,!r.ok);return L}
  const s=end(r,svc,"The answer comes back.");if(!r.ok){leg(T,s,r.T.path,false);return L}
  const bad=nlFlaws(W,r.T.path,kind==="copy");if(r.T.q.storm)bad.unshift({at:"SW1",txt:"Broadcasts circle through a loop and eat the bandwidth, so only some packets get through.",bad:true});if(r.T.q.dupip)bad.unshift({at:id,txt:`Two devices use ${r.T.q.dupip}. Replies go to whichever answered ARP last, so some of them get lost.`,bad:true});
  let extra=null;if(kind==="web"&&tls){const c=nlCert(W,r),t=nlTime(W,id);if(c&&(t<c[0]||t>c[1]))extra={at:id,txt:`${nm} checks the certificate. ${t<c[0]?"It isn't valid yet":"It has expired"} according to this PC's clock (${nlLongDate(t)}).`,bad:true}}
  if((kind==="share"||kind==="copy")&&Math.abs(nlTime(W,id)-nlTime(W,r.at))>3e5)extra={at:id,txt:`The two clocks are more than 5 minutes apart, so ${who(r)} rejects the sign-in.`,bad:true};
  if(!extra&&(kind==="web"||kind==="copy")){const b=nlBig(W,id,r);if(!b.ok)extra=Object.assign({},b.T.steps.filter(x=>x.bad).pop()||{at:b.at,txt:"A full-size frame doesn't fit."},{bad:true,txt:"Small packets pass. "+((b.T.steps.filter(x=>x.bad).pop()||{}).txt||"")})}
  if(extra||bad.length)s[s.length-1].done=false;leg(T,s.concat(bad,extra?[extra]:[]),r.T.path,!extra&&!bad.length);return L})}
const nlTk=id=>NL_SCEN.find(t=>t.id===id);
function nlMake(tid,fid){/* build a broken network. {W: broken, H: healthy reference} */
  const t=nwTk(tid),f=t.pool.find(x=>x.id===fid),H=NL_TOPO[t.topo](Object.assign({},t.opt));if(t.pre)t.pre(H);nlSettle(H);const boot=X=>{for(const id in X.devs){const d=X.devs[id];if(d.kind==="ios"){nlSeq(d);d.start=nlRun(d);for(const n in d.acls)d.acls[n].aces.forEach(a=>{a.hits=0})}}};boot(H);
  const W=nlClone(H);nlQuiet(()=>{f.do(W);nlSettle(W);for(const id of f.re||[]){const h=W.devs[id];h.lease=null;if(nlUp(W,id,"eth0"))nlRenew(W,id);else h.down=true}nlSettle(W)});boot(W);for(const id in W.devs)if(W.devs[id].seen)W.devs[id].seen=[];return {W,H}}
const nlTellOut=(W,x)=>x[1]==="@cable"?nlCabTest(W,x[0]+":eth0"):nlRunOn(W,x[0],{mode:"priv"},x[1]);
const nlHit=(re,o)=>typeof re==="function"?!!re(o):re.test(o);
/* ---------- reading help: how to read each command's output, quick commands, and a book of configuration snippets ---------- */
const NL_TIPS=[
 [/^ipconfig \/?all/,"Read four lines: <b>IPv4 Address</b> (169.254 = no DHCP answer), <b>Default Gateway</b> (must be in the same subnet), <b>DHCP Enabled / DHCP Server</b> (who gave the address) and <b>DNS Servers</b>."],
 [/^ipconfig \/?renew/,"Asks the DHCP server for a fresh lease. <i>Unable to contact your DHCP server</i> means nobody answered in this PC's VLAN."],
 [/^ipconfig/,"The short version. Add <code>/all</code> to see who gave the address and which DNS servers are used."],
 [/^ping .*-f/,"<code>-f</code> forbids splitting the packet and <code>-l</code> sets its size. <i>Needs to be fragmented</i> comes from this PC or a router. <i>Timed out</i> at big sizes only means something on the way silently drops big frames."],
 [/^ping/,"<b>Destination host unreachable</b> from your own address: nobody answered ARP. From a router: it knows no way on. <b>Request timed out</b>: sent, but nothing came back. Some replies missing: errors, a duplex mismatch, a loop or two devices with one address."],
 [/^(tracert|traceroute)/,"Each line is one router on the way. The last line that answers is the last place that works, so look at that router and the link after it. Stars alone don't prove a fault: some routers simply don't reply."],
 [/^nslookup/,"First the server you asked, then its answer. <b>Non-existent domain</b>: the server is sure there's no such name. <b>Server failed</b>: it couldn't find out. <b>Timed out</b>: it never heard you. nslookup skips the hosts file."],
 [/^dig/,"Look at <b>status</b>: NOERROR with an ANSWER is good, NXDOMAIN means the name doesn't exist, SERVFAIL means the server couldn't get an answer from its forwarder."],
 [/^arp/,"IP address to MAC address, for devices on this network only. No line for the gateway means it never answered. To find a device, take its MAC to the switch: <code>show mac address-table address …</code>"],
 [/^route print/,"The 0.0.0.0 line is the default gateway. <i>On-link</i> means the PC delivers directly, without a router."],
 [/^(tnc|test-netconnection|nc)/,"Tests one TCP port. Ping works and the port doesn't: the network is fine, and the service or a filter is the problem. Refused quickly = nothing listens. Timed out = something drops it."],
 [/^(browse|curl)/,"<b>NAME_NOT_RESOLVED</b>: DNS. <b>TIMED_OUT</b>: packets are lost or filtered. <b>REFUSED</b>: the server is there, the port is closed. <b>CERT_DATE</b>: a clock is wrong."],
 [/^net view/,"Error 53 means the name or the server on TCP 445 couldn't be reached. Try <code>nslookup</code>, <code>ping</code> and <code>tnc fileserver -Port 445</code> to see which."],
 [/^get-netadapter/,"<b>Disabled</b> = switched off in software. <b>Disconnected</b> = on, but no signal from the cable. LinkSpeed shows what was negotiated."],
 [/^(get-winevent|eventvwr)/,"What Windows wrote down by itself in the last hour: address conflicts, lost links, DHCP and DNS failures."],
 [/^w32tm/,"Source shows where the time comes from. <i>Local CMOS Clock</i> or stratum 0 means the PC isn't synchronizing with anybody."],
 [/^sh\S* int\S* status err/,"Only ports that a protection shut down, with the reason. Remove the reason first, then <code>shutdown</code> / <code>no shutdown</code>."],
 [/^sh\S* int\S* status/,"<b>connected</b>: link is up. <b>notconnect</b>: on, but no signal. <b>disabled</b>: someone typed shutdown. <b>err-disabled</b>: a protection shut it. <b>a-</b> before duplex or speed means negotiated, without it someone typed it in."],
 [/^sh\S* int\S* tr\S*$/,"Three lists per trunk: allowed, allowed <b>and</b> existing on this switch, and really forwarding. A VLAN must be in the last one, at both ends."],
 [/^sh\S* int\S* (trans|\S+ trans)/,"Rx Power is the light that arrives. Around -5 to -15 dBm is comfortable, below about -19 is too weak for LX, and -40 means darkness."],
 [/^sh\S* int\S* (count|cou)/,"One line per port. FCS errors = damaged frames. Late collisions = duplex mismatch. Giants = frames bigger than the port's MTU."],
 [/^sh\S* int\S* des/,"Port, state and the note someone left on it."],
 [/^sh\S* int\S*/,"Top line: state. Then duplex and speed, <b>txload/rxload</b> (out of 255) and the counters. CRC = damaged frames, late collision = duplex mismatch, giants = too big for the MTU."],
 [/^sh\S* vl\S*/,"Which access ports belong to which VLAN. Trunks aren't listed here, and neither are ports whose VLAN doesn't exist."],
 [/^sh\S* mac/,"Which device is behind which port. Several addresses on one port: a trunk, a small switch or an access point. The same address jumping between ports: a loop."],
 [/^sh\S* port-s\S* int/,"<b>Secure-up</b> is healthy. <b>Secure-shutdown</b> means a violation. <i>Last Source Address</i> is the device that caused it."],
 [/^sh\S* (ip )?arp/,"The router's view of who is on each network. The age column of an entry that keeps changing its MAC stays near 0."],
 [/^sh\S* ip int\S* b/,"<b>administratively down</b>: shutdown. <b>down/down</b>: no signal. <b>up/down</b>: signal, but the two ends don't agree. up/up: layers 1 and 2 are fine; check the address too."],
 [/^sh\S* ip int/,"Look for the <b>Helper address</b> (DHCP relay) and the <b>access lists</b> applied in each direction."],
 [/^sh\S* ip ro/,"C = connected, S = static, O = learned by OSPF. The <b>Gateway of last resort</b> is the default route. If a network isn't listed and there's no default, packets for it are dropped."],
 [/^sh\S* (ip )?acc/,"Top to bottom, first match wins, and everything else is denied at the end. The counters show which line really catches the traffic: test, then look again."],
 [/^sh\S* ip nat st/,"NAT needs an outside interface, an inside interface and a mapping. If one says (none), nothing is translated."],
 [/^sh\S* ip nat tr/,"One line per connection: private address (inside local) and public address (inside global). Empty while people browse means NAT isn't working."],
 [/^sh\S* ip ospf nei/,"<b>FULL</b> means the two routers exchange routes. No line means no neighbor: compare area, timers and mask, and check for a passive interface."],
 [/^sh\S* ip ospf int/,"Which interfaces run OSPF, in which area, with which mask and timers. PASS means passive: no neighbors there."],
 [/^sh\S* ip pro/,"What this router announces (Routing for Networks) and where it stays silent (Passive Interfaces)."],
 [/^sh\S* ip dh\S* sn/,"With snooping on, server replies are only accepted on ports marked <i>yes</i> under Trusted. That has to be the port towards the real server."],
 [/^sh\S* spa/,"One port per switch leads to the root (Root FWD). <b>Altn</b> or <b>Back BLK</b> is a blocked spare path, and that's healthy: it's the loop that didn't happen."],
 [/^sh\S* pow/,"First the budget: available, used, remaining. Then per port: <b>on</b>, <b>off</b> (nobody detected) or <b>power-deny</b> (refused). Max is what one port can give: 15.4 W for 802.3af, 30 W for 802.3at."],
 [/^sh\S* log/,"Messages in time order. The word in capitals after the second dash names the event, for example BLOCK_BPDUGUARD or DUPLEX_MISMATCH."],
 [/^sh\S* (cdp|lldp)/,"The network gear on the other end of each cable, with its port. Good for checking a diagram against reality."],
 [/^sh\S* proc/,"A switch near 100% usually isn't busy with work. It's drowning in broadcasts."],
 [/^sh\S* run/,"The configuration in use right now. Add <code>| include TEXT</code>, <code>| section TEXT</code> or <code>interface gi0/5</code> to see only a part."],
 [/^sh\S* wlan/,"Each SSID with its security and VLAN. <i>untagged</i> means its traffic lands in the switch port's native VLAN."],
 [/^ip r/,"The default line is the gateway. Without it, or with a wrong one, the server can't answer clients on other networks."],
 [/^ip a/,"Address with prefix length: /24 is 255.255.255.0. state UP and LOWER_UP mean the link is there."],
 [/^systemctl/,"<b>active (running)</b> or <b>inactive (dead)</b>. The lines below are the newest log entries."],
 [/^journalctl/,"The service's own log. For DHCP: DISCOVER, OFFER, REQUEST, ACK is one healthy lease. Where the sequence stops, the problem starts."],
 [/^dhcpd-pools/,"cur of max shows how full each range is. 100% means new devices get nothing."],
 [/^cat .*dhcpd/,"One block per subnet: the range, <code>option routers</code> (gateway) and <code>option domain-name-servers</code> (DNS) that clients receive."],
 [/^ufw/,"Which ports the server itself accepts, and from where. Anything not listed is dropped."],
 [/^chronyc/,"<b>^*</b> marks the source in use. <b>^?</b> means no answer; Reach 0 confirms it."],
 [/^tcpdump/,"What really arrives at this server's network card. A request without a reply: look here. No request at all: look on the way."],
 [/^ss/,"Which services listen on which ports. If the port isn't listed, connections are refused."]
];
const nlTip=c=>{const x=String(c).trim().toLowerCase().replace(/^do /,"").replace(/^sudo /,"").replace(/\s+/g," "),t=NL_TIPS.find(([re])=>re.test(x));return t?t[1]:""};
const NL_QUICK={
 pc:["ipconfig /all","ping 192.168.10.1","ping 8.8.8.8","nslookup www.example.com","browse https://www.example.com","net view \\\\fileserver","tracert 8.8.8.8","arp -a","tnc fileserver -Port 445","Get-WinEvent","Get-NetAdapter","ipconfig /renew","help"],
 sw:["show interfaces status","show vlan brief","show interfaces trunk","show mac address-table","show logging","show interfaces counters errors","show port-security","show spanning-tree","show power inline","show running-config"],
 rt:["show ip interface brief","show ip route","show access-lists","show ip nat statistics","show logging","show arp","ping 8.8.8.8","traceroute 8.8.8.8","show ip protocols","show running-config"],
 SRV1:["ip address","ip route","systemctl status named","journalctl -u named","journalctl -u isc-dhcp-server","dhcpd-pools","cat /etc/dhcp/dhcpd.conf","cat /etc/bind/db.corp.local","dig www.example.com","chronyc sources","tcpdump port 67","help"],
 FS1:["ip address","ip route","systemctl status smbd","ss -tulpn","ufw status","ping 192.168.10.1","timedatectl","help"],
 ap:["show wlan summary","show client summary","show interface"]
};
const NL_BOOK={
 sw:[["Turn a port on","interface gi0/X\nno shutdown"],["Put a port in a VLAN","interface gi0/X\nswitchport mode access\nswitchport access vlan N"],["Create a VLAN","vlan N\nname NAME"],["Make a port a trunk","interface gi0/X\nswitchport mode trunk\nswitchport trunk allowed vlan N,N"],["Add a VLAN to a trunk","interface gi0/X\nswitchport trunk allowed vlan add N"],["Clear a learned MAC and recover the port","do clear port-security sticky interface gi0/X\ninterface gi0/X\nshutdown\nno shutdown"],["Recover an err-disabled port","interface gi0/X\nshutdown\nno shutdown"],["Speed and duplex back to automatic","interface gi0/X\nspeed auto\nduplex auto"],["Guard a desk port against switches","interface gi0/X\nno spanning-tree bpdufilter\nspanning-tree portfast\nspanning-tree bpduguard enable"],["DHCP snooping with a trusted uplink","interface gi0/X\nip dhcp snooping trust\nexit\nip dhcp snooping vlan N\nip dhcp snooping"],["Give PoE to a port","interface gi0/X\npower inline auto"],["Accept jumbo frames","system mtu 9198"]],
 rt:[["Turn an interface on","interface gi0/X\nno shutdown"],["Set an address","interface gi0/X\nip address A.B.C.D M.M.M.M"],["Default route","ip route 0.0.0.0 0.0.0.0 A.B.C.D"],["DHCP relay","interface gi0/0.N\nip helper-address A.B.C.D"],["VLAN tag of a subinterface","interface gi0/0.N\nencapsulation dot1q N"],["NAT inside and outside","interface gi0/X\nip nat inside\ninterface gi0/Y\nip nat outside"],["Which addresses NAT translates","no access-list 1\naccess-list 1 permit A.B.C.D W.W.W.W"],["Insert a line in an access list","ip access-list extended NAME\n5 permit tcp any any eq PORT"],["Remove a line from an access list","ip access-list extended NAME\nno N"],["Apply an access list","interface gi0/X\nip access-group NAME in"],["OSPF: advertise a network","router ospf 1\nnetwork A.B.C.D W.W.W.W area N"],["OSPF: let an interface find neighbors","router ospf 1\nno passive-interface gi0/X"]]
};
function nlDocs(H,t){/* the network documentation: how it should be, taken from the healthy network */
  const R=[],o=t.opt||{},s=H.devs.SRV1,V={"192.168.10.0":["10 STAFF","R1 "+(H.topo==="floors"?"Gi0/0.10":"Gi0/0")],"192.168.20.0":["20 SALES","R1 Gi0/0.20"],"192.168.30.0":["30 GUEST","R1 Gi0/0.30"],"192.168.50.0":["50 BRANCH","R2 Gi0/0"]};
  for(const x of s.dhcp)R.push([`VLAN ${V[x.net][0]}`,`${x.net}/24 · gateway ${x.gw} (${V[x.net][1]}) · DHCP ${x.from} to .${x.to.split(".")[3]}`]);
  R.push(["SRV1",`192.168.10.5 · DHCP for every VLAN, DNS (asks 8.8.8.8), time (asks 198.51.100.123)`],["FS1","192.168.10.20 · \\\\fileserver and https://intranet.corp.local"]);if(H.devs.PRN1)R.push(["PRN1","192.168.10.40, static"]);if(H.devs.AP1)R.push(["AP1","192.168.10.30 · Guest SSID → VLAN 30, Staff SSID → untagged (VLAN 10)"]);
  R.push(["Internet","R1 Gi0/1 203.0.113.2/30 · provider 203.0.113.1 · NAT for 192.168.0.0/16"]);if(H.devs.R2)R.push(["WAN","R1 Gi0/2 10.0.12.1/30 ↔ R2 Gi0/2 10.0.12.2/30 · OSPF 1, area 0, default timers · internet goes through R1"]);
  if(H.devs.R1.acls["LAN-OUT"])R.push(["Rule","R1 lets out DNS, web (80 and 443), ping and time from the office. Everything else stays in."]);if(H.devs.R1.acls["GUEST-IN"])R.push(["Rule","Guests get DHCP, DNS and the internet. No access to 192.168.x.x."]);
  R.push(["Desks","One PC per port, port security on, unused ports shut in VLAN 999"]);if(o.snoop)R.push(["Security","SW2 runs DHCP snooping for VLANs 20 and 30; the uplink is trusted"]);if(o.fiber)R.push(["Uplink","SW1 Gi0/12 ↔ SW2 Gi0/12, trunk, single-mode fiber with 1000BaseLX optics"]);else if(H.topo==="floors")R.push(["Uplink","SW1 Gi0/12 ↔ SW2 Gi0/12, trunk for VLANs 10, 20 and 30"]);
  if(o.poe)R.push(["Power","SW2 supplies up to 370 W of PoE in total. The new AP-9120 needs 25.5 W (802.3at)."]);if(H.devs.SW1.mtu)R.push(["Jumbo","PC1 and FS1 use MTU 9000. SW1 is set up for 9198."]);
  const P=id=>Object.keys(H.devs[id].ifs).filter(n=>/^Gi/.test(n)&&!H.devs[id].ifs[n].shut).map(n=>`${n} ${H.devs[id].ifs[n].desc}`).join(" · ");R.push(["SW1 ports",P("SW1")]);if(H.devs.SW2)R.push(["SW2 ports",P("SW2")]);
  return `<dl class="nwdoc">${R.map(([a,b])=>`<dt>${a}</dt><dd>${tEsc(b)}</dd>`).join("")}</dl>`}
/* ---------- the Network Lab's kit: what the shared ticket screens need to know about networks ---------- */
Object.assign(NW_IC,{/* the usual network diagram symbols */
 router:'<circle cx="10" cy="10" r="7.6"/><path d="M10 9V5.2M8.4 6.6 10 5l1.6 1.6M10 11v3.8M8.4 13.4 10 15l1.6-1.6M4.8 10h3M6.3 8.5 7.8 10l-1.5 1.5M15.2 10h-3M13.7 8.5 12.2 10l1.5 1.5"/>',
 sw:'<rect x="1.8" y="5" width="16.4" height="10" rx="1.6"/><path d="M5 8.4h7M10.4 6.9 12 8.4l-1.6 1.5M15 11.8H8M9.6 10.3 8 11.8l1.6 1.5"/>',
 cloud:'<path d="M5.6 15.2a3.6 3.6 0 0 1-.3-7.2 4.8 4.8 0 0 1 9.2-.6 3.9 3.9 0 0 1 .2 7.8z"/>',
 srv:'<rect x="4" y="2.4" width="12" height="6.6" rx="1.2"/><rect x="4" y="11" width="12" height="6.6" rx="1.2"/><path d="M6.6 5.7h.1M6.6 14.3h.1M9.5 5.7h4M9.5 14.3h4"/>',
 pc:'<rect x="2" y="3.4" width="16" height="10" rx="1.4"/><path d="M10 13.4v3.2M6.6 16.6h6.8"/>',
 lap:'<rect x="4" y="4.4" width="12" height="8.4" rx="1.2"/><path d="M1.8 15.6h16.4"/>',
 prn:'<path d="M5.6 7V2.8h8.8V7M5.6 14.4H3.4A1.4 1.4 0 0 1 2 13V8.4A1.4 1.4 0 0 1 3.4 7h13.2A1.4 1.4 0 0 1 18 8.4V13a1.4 1.4 0 0 1-1.4 1.4h-2.2"/><path d="M5.6 11.4h8.8v5.8H5.6z"/>',
 ap:'<path d="M3.2 9.4a9.4 9.4 0 0 1 13.6 0M5.8 12a5.8 5.8 0 0 1 8.4 0"/><circle cx="10" cy="14.8" r="1.1"/>',
 box:'<rect x="2.6" y="8.6" width="14.8" height="6.6" rx="1.4"/><path d="M5.6 11.9h.1M8.4 11.9h.1M6 8.6 4.4 3.8M14 8.6l1.6-4.8"/>'});
const NL_LAY={/* rows from top to bottom (n = devices, b = switch). Devices: [column, row]. Switches: [row, first column, last column] */
 office:{rows:"nbn",n:{ISP:[0,0],R1:[1,0],SRV1:[2,0],FS1:[3,0],PC1:[0,2],PC2:[1,2],PRN1:[2,2],MINI:[3,2],PC3:[3,3]},b:{SW1:[1,0,3]}},
 floors:{rows:"nbbnn",n:{ISP:[0,0],R1:[1,0],SRV1:[2,0],FS1:[3,0],PC2:[0,2],RTR:[0,3],PC1:[1,3],PC3:[2,3],AP1:[3,3],GL1:[3,4]},b:{SW1:[1,0,3],SW2:[2,1,3]},up:3},
 sites:{rows:"nbnbn",n:{ISP:[0,0],R1:[1,0],SRV1:[2,0],FS1:[3,0],R2:[0,2],PC2:[3,2],PC1:[1,4],PC3:[2,4]},b:{SW1:[1,1,3],SW2:[3,0,3]}}};
function nlFace(W,id){/* {ic, a: name, b: second line, d: what it is} */const d=W.devs[id];
  if(d.kind==="isp")return {ic:"cloud",a:"Internet",b:"provider",d:"The provider's side of circuit 7741, 203.0.113.1"};if(d.kind==="ios"&&d.router)return {ic:"router",a:d.name,b:id==="R2"?"branch router":"router",d:id==="R2"?"Router at the branch. Cisco-style console":"Router and gateway. Cisco-style console"};
  if(d.kind==="ios"){const ip=(Object.values(d.ifs).find(i=>i.ip)||{}).ip||"";return {ic:"sw",a:d.name,b:W.topo==="office"?"switch":W.topo==="sites"?(id==="SW1"?"headquarters switch":"branch switch"):id==="SW1"?"downstairs switch":"upstairs switch",d:`Managed switch${ip?", "+ip:""}. Cisco-style console`}}
  if(d.kind==="ap")return {ic:"ap",a:d.name,b:"access point",d:"Access point, 192.168.10.30. Guest and Staff Wi-Fi"};if(d.kind==="dumb")return {ic:"box",a:"Desk switch",m:"Mini SW",b:"unmanaged",d:"Small unmanaged switch under desk 3-12. Nothing to configure"};
  if(d.role==="homerouter")return {ic:"box",a:d.name,b:"not in the notes",d:"Somebody's own router. It isn't in the network notes"};if(d.role==="printer")return {ic:"prn",a:d.name,b:"printer",d:"Network printer. Address set on its own screen"};
  if(d.os==="linux")return {ic:"srv",a:d.name,b:id==="SRV1"?"DHCP, DNS":"file server",d:id==="SRV1"?"Linux server, 192.168.10.5. DHCP, DNS and time":"Linux server, 192.168.10.20. File shares and intranet"};
  return {ic:d.wifi?"lap":"pc",a:d.user==="Visitor"?"Visitor":d.user,b:d.guest?"guest Wi-Fi":d.name,d:d.guest?"A visitor's Windows laptop on the guest Wi-Fi":`${d.user}'s Windows PC, ${d.name}`}}
const NL_LEDS={up:"link up","up storm":"link up, blinking without a pause",err:"shut down by a protection",blk:"blocked by spanning tree",off:"no link"};
function nlLed(W,id,p){const f=nlPhy(W,id,p);if(!f.up)return f.why==="err"?"err":"off";const d=W.devs[id];if(W.ring){for(const v in d.vlans)if(nlCarries(d.ifs[p],+v)&&nlStp(W,+v).blk[id+":"+p])return "blk";if(nlStorm2(W,id,p))return "up storm"}return "up"}
function nlGeo(W){/* where everything goes: x in percent of the width, y in pixels. Every cable ends in its own port of a switch */
  const L=NL_LAY[W.topo],rows=(L.rows+(W.devs.MINI?"n":"")).split(""),Y=[];let y=0;for(const r of rows){const h=r==="b"?54:50;Y.push(y+h/2);y+=h+26}
  const cx=c=>12.5+25*c,P={},out=[],J=[];for(const id in L.n)if(W.devs[id]&&!W.devs[id].hidden)P[id]={x:cx(L.n[id][0]),y:Y[L.n[id][1]],h:50};
  for(const id in L.b){const [r,a,b]=L.b[id];P[id]={bar:true,y:Y[r],h:54,x0:25*a+.6,x1:25*b+24.4}}
  return nlQuiet(()=>{W.links.forEach((l,i)=>{const [[a,ai],[b,bi]]=nlEnds(l),A=P[a],B=P[b];if(!A||!B)return;let pts;
    if(A.bar&&B.bar){const x=cx(L.up);pts=[[x,A.y],[x,B.y]]}
    else if(A.bar||B.bar){const s=A.bar?A:B,n=A.bar?B:A,k=[a,b].sort().join(),tw=W.links.filter(z=>nlEnds(z).map(q=>q[0]).sort().join()===k),x=n.x+(tw.length>1?(tw.indexOf(l)?5:-5):0),jx=Math.min(Math.max(x,s.x0+4.4),s.x1-4.4),m=n.y>s.y?s.y+s.h/2+15:s.y-s.h/2-15;
      pts=jx===x?[[x,n.y],[x,s.y]]:[[x,n.y],[x,m],[jx,m],[jx,s.y]];if(A.bar)pts.reverse()}
    else if(a==="R1"&&b==="R2"){const x=A.x-7,m=A.y+A.h/2+13;pts=[[x,A.y],[x,m],[B.x,m],[B.x,B.y]]}
    else pts=[[A.x,A.y],[B.x,B.y]];
    [[a,ai,A,0],[b,bi,B,1]].forEach(([id,p,D,e])=>{const q=e?pts[pts.length-1]:pts[0],o=e?pts[pts.length-2]:pts[1],dy=Math.sign(o[1]-q[1]);if(D.bar){const s=nlLed(W,id,p);J.push({x:q[0],y:D.y+dy*(D.h/2-9),n:p.split("/")[1],s,t:`${id} ${p}: ${NL_LEDS[s]}`})}else if(W.devs[id].kind==="ios"&&dy)J.push({x:q[0],y:D.y+dy*(D.h/2+8),n:p,lab:true})});
    out.push({i,l,a,b,pts,cls:(l.air?"air":"")+(nlUp(W,a,ai)?"":" off")})});return {H:y-26,P,L:out,J}})}

/* ----- settings: the same things a console can do, as forms ----- */
const nlF=(l,html)=>`<label class="nwf"><span>${l}</span>${html}</label>`;
const nlInp=(k,v,ph)=>`<input class="ans" id="nf_${k}" value="${tEsc(v==null?"":v)}" placeholder="${ph||""}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text">`;
const nlPickOne=(k,v,opts)=>`<select class="ans" id="nf_${k}">${opts.map(o=>{const [a,b]=[].concat(o);return `<option value="${a}" ${String(a)===String(v)?"selected":""}>${b==null?a:b}</option>`}).join("")}</select>`;
const nlV=k=>{const e=nwEl("nf_"+k);return e?String(e.value).trim():""};
const nlBtn=(t,js,g)=>`<button class="btn ${g===false?"":"ghost"}" onclick="${js}">${t}</button>`;
function nlSecs(L){/* accordions: [[key, title, summary, html]] */return nwResHtml()+L.filter(Boolean).map(([k,t,s,h])=>`<div class="nwsec ${NL.sec===k?"open":""}"><button onclick="nwSec('${k}')" aria-expanded="${NL.sec===k}"><b>${t}</b><span>${tEsc(s)}</span></button>${NL.sec===k?`<div>${h}</div>`:""}</div>`).join("")}
const nlLongT=ms=>nlLongDate(ms).replace(/, \d{4}/,m=>m);
function nlSetHtml(W,id){const h=W.devs[id];
  if(h.kind==="ap")return nlSecs(Object.entries(h.ssids).map(([s,x])=>["ssid"+s,`SSID ${s}`,`${x.on?"on":"off"}, ${x.sec}, ${x.vlan?"VLAN "+x.vlan:"untagged"}`,`${nlF("VLAN (0 = untagged)",nlInp("vlan",x.vlan))}${nlF("Broadcasting",nlPickOne("on",x.on?1:0,[[1,"On"],[0,"Off"]]))}<div class="row">${nlBtn("Save",`nwChange('AP1: SSID ${s}',W=>nlDo(W,['@ssid','${id}','${s}',{vlan:+nlV('vlan'),on:nlV('on')==='1'}]))`,false)}</div>`]));
  const n=h.nic,a=nlAddr(h),D=(n.dns||[]).filter(Boolean),t=nlTime(W,id),win=h.os==="win",act=(l,s)=>`nwChange('${tEsc(h.name)}: ${l}',W=>nlDo(W,${s}))`;
  const addr=["addr","IP address",n.dhcp?`automatic (DHCP)${a&&!a.auto?": "+a.ip:a?": "+a.ip+", no server answered":""}`:`typed in: ${n.ip||"nothing"}`,`${h.role==="pc"?nlF("How it gets its address",nlPickOne("dhcp",n.dhcp?1:0,[[1,"Automatically (DHCP)"],[0,"Typed in by hand"]]).replace("<select",`<select onchange="nwEl('nf_static').hidden=this.value==='1'"`)):""}
    <div id="nf_static" ${n.dhcp?"hidden":""}>${nlF("IP address",nlInp("ip",n.dhcp?"":n.ip,a?a.ip:""))}${nlF("Subnet mask",nlInp("mask",n.dhcp?"":n.mask,"255.255.255.0"))}${nlF("Default gateway",nlInp("gw",n.dhcp?"":n.gw,a?a.gw:""))}</div>${nlF(h.role==="pc"?"DNS server (empty = from DHCP)":"DNS server",nlInp("dns",D[0]||"",a&&a.dns[0]||""))}<div class="row">${nlBtn("Save",act("address settings",`['@nic','${id}',nlAddrForm()]`),false)}</div>`];
  const ad=["nic","Network adapter",`${n.up===false?"disabled":"enabled"}, speed ${n.speed}, duplex ${n.duplex}, MTU ${n.mtu}`,`${nlF("Adapter",nlPickOne("up",n.up===false?0:1,[[1,"Enabled"],[0,"Disabled"]]))}${nlF("Speed",nlPickOne("speed",n.speed,[["auto","Auto negotiation"],["1000","1000 Mb/s"],["100","100 Mb/s"],["10","10 Mb/s"]]))}${nlF("Duplex",nlPickOne("duplex",n.duplex,[["auto","Auto negotiation"],["full","Full"],["half","Half"]]))}${nlF("Largest packet (MTU)",nlPickOne("mtu",n.mtu,[[1500,"1500, standard"],[9000,"9000, jumbo frames"]].concat([1500,9000].includes(+n.mtu)?[]:[[n.mtu]])))}<div class="row">${nlBtn("Save",act("adapter settings",`['@nic','${id}',{up:nlV('up')==='1',speed:nlV('speed'),duplex:nlV('duplex'),mtu:+nlV('mtu')}]`),false)}</div>`];
  const clock=h.time&&["time","Date and time",nlLongDate(t),`${nlF("Set the time automatically",nlPickOne("ton",h.time.on?1:0,[[1,"On"],[0,"Off"]]))}${nlF("Time server",nlInp("tsrc",h.time.src))}<div class="row">${nlBtn("Save",act("time settings",`['@time','${id}',{on:nlV('ton')==='1',src:nlV('tsrc')}]`),false)}${nlBtn("Synchronize now",act("synchronize the clock",`['@sync','${id}']`))}</div>`];
  if(h.role==="printer"||h.role==="homerouter")return nlSecs([h.role==="printer"&&addr]);
  if(win){const H=Object.entries(h.hosts||{});return nlSecs([addr,ad,clock,["hosts","Hosts file",H.length?nwN(H.length,"extra line"):"nothing added",H.length?H.map(([k,v])=>`<div class="nwli"><span class="mono">${v} ${k}</span>${nlBtn("Remove",act("remove "+k+" from the hosts file",`['@hosts','${id}','${k}']`))}</div>`).join(""):`<p class="sub">No entries. Names are looked up in DNS.</p>`],
    ["job","Running programs",h.job?`${h.job.exe} ${h.job.on?"is running":"stopped"}`:"nothing unusual",h.job?`<div class="nwli"><span class="mono">${h.job.exe}, ${h.job.on?h.job.mb+" Mb/s upload":"stopped"}</span>${nlBtn(h.job.on?"Stop it":"Start it",act((h.job.on?"stop ":"start ")+h.job.exe,`['@job','${id}',${!h.job.on}]`))}</div>`:`<p class="sub">Nothing here uses the network heavily.</p>`]])}
  const svc=["svc","Services",Object.entries(h.svc).map(([k,v])=>k+(v.on?"":" stopped")).join(", "),Object.entries(h.svc).map(([k,v])=>`<div class="nwli"><span class="mono">${k}: ${v.on?"running":"stopped"}</span>${nlBtn(v.on?"Stop":"Start",act((v.on?"stop ":"start ")+k,`['@svc','${id}','${k}',${!v.on}]`))}</div>`).join("")];
  if(id==="FS1"){const P=[["tcp445","SMB, TCP 445"],["tcp80","HTTP, TCP 80"],["tcp443","HTTPS, TCP 443"]],nm={"":"open to everybody",local:"own subnet only",off:"blocked"};return nlSecs([addr,ad,svc,["fw","Firewall",h.ufw===false?"switched off":P.map(([k,l])=>l.split(",")[0]+" "+nm[(h.fw||{})[k]||""]).join(", "),P.map(([k,l])=>nlF(l,`<select class="ans" onchange="nwChange('FS1: firewall ${k.slice(3)}',W=>nlDo(W,['@fw','FS1','${k}',this.value]))">${Object.entries(nm).map(([v,t])=>`<option value="${v}" ${((h.fw||{})[k]||"")===v?"selected":""}>${t}</option>`).join("")}</select>`)).join("")],clock])}
  return nlSecs([addr,ad,svc].concat(h.dhcp.map(s=>["sc"+s.name,`DHCP scope ${s.name}`,`${s.on===false?"off, ":""}${s.from} to .${s.to.split(".")[3]}, gateway ${s.gw}, DNS ${[].concat(s.dns).join(" ")}`,`<p class="sub">Network ${s.net}/24. ${Math.min(nlSpan(s),(s.used||0)+Object.keys(s.leases||{}).length)} of ${nlSpan(s)} addresses in use.</p>${nlF("First address",nlInp("from",s.from))}${nlF("Last address",nlInp("to",s.to))}${nlF("Gateway given to clients",nlInp("sgw",s.gw))}${nlF("DNS given to clients",nlInp("sdns",[].concat(s.dns).join(" ")))}${nlF("Lease time in hours",nlInp("hrs",s.hours))}${nlF("Scope",nlPickOne("son",s.on===false?0:1,[[1,"On"],[0,"Off"]]))}
    <div class="row">${nlBtn("Save",act("DHCP scope "+s.name,`['@scope','${id}','${s.name}',{from:nlV('from'),to:nlV('to'),gw:nlV('sgw'),dns:nlV('sdns').split(/[ ,]+/).filter(Boolean),hours:+nlV('hrs')||${s.hours},on:nlV('son')==='1'}]`),false)}${nlBtn("Delete old leases",act("delete old leases in "+s.name,`['@purge','${id}','${s.name}']`))}</div>`]),
    [["zone","DNS records",Object.keys(h.zone).join(", "),`${Object.entries(h.zone).map(([k,v])=>`<div class="nwli"><span class="mono">${k}.corp.local → ${v}</span>${nlBtn("Delete",act("delete the DNS record "+k,`['@rec','${id}','${k}',null]`))}</div>`).join("")}${nlF("Name",nlInp("rn","","fileserver"))}${nlF("Address",nlInp("rip","","192.168.10.x"))}<div class="row">${nlBtn("Save record",act("DNS record",`['@rec','${id}',nlV('rn'),nlV('rip')]`),false)}</div>`],
     ["fwd","DNS forwarder",(h.fwd||[]).join(", ")||"none",`${nlF("Ask this server for internet names",nlInp("fwd",(h.fwd||[])[0]||""))}<div class="row">${nlBtn("Save",act("DNS forwarder",`['@fwd','${id}',[nlV('fwd')]]`),false)}</div>`],clock]))}
function nlAddrForm(){const dhcp=nwEl("nf_dhcp")?nlV("dhcp")==="1":false,o={dhcp,dns:nlV("dns")?[nlV("dns")]:[]};if(!dhcp)Object.assign(o,{ip:nlV("ip"),mask:nlV("mask")||"255.255.255.0",gw:nlV("gw")});return o}
function nlCabHtml(W,id){/* the cables of one device, each with its test and its repairs */
  const L=W.links.filter(l=>nlEnds(l).some(e=>e[0]===id)&&!nlEnds(l).some(e=>W.devs[e[0]].hidden)),ap=W.devs[id].watts?`<div class="nwli"><span>Power for ${W.devs[id].model||id}: ${W.devs[id].inj?"injector fitted":"from the switch"}</span>${nlBtn(W.devs[id].inj?"Take the injector out":"Fit a PoE injector",`nwChange('${id}: PoE injector',W=>nlDo(W,['@inj','${id}',${!W.devs[id].inj}]))`)}</div>`:"";
  return nwResHtml()+L.map(l=>{const E=nlEnds(l),me=E[0][0]===id?0:1,k=me?l.b:l.a,o=E[1-me],p=E[me][1],up=nlUp(W,id,p),T=NL.cab[k],nm=nlFace(W,o[0]).a,at=/^Gi/.test(p)?p:"",go=(t,s)=>nlBtn(t,`nwChange('${tEsc((at||id)+" ↔ "+nm)}',W=>nlDo(W,${s}))`);
    return `<div class="nwcab"><div class="nwli"><span><i class="nwled ${l.out||!up?"off":"up"}"></i><b>${at?at+" ↔ ":""}${tEsc(nm)}${/^Gi/.test(o[1])?" "+o[1]:""}</b> ${l.air?"Wi-Fi":l.optic?"fiber":"copper"}, ${l.out?"unplugged":up?"link up":"no link"}</span>${l.air?"":nlBtn(l.optic?"Light meter":"Test cable",`nlCabRun('${k}')`)}</div>
    ${T?`<pre class="mono nwq">${tEsc(T)}</pre>`:""}${T||l.out?`<div class="row">${go(l.out?"Plug it in":"Unplug it",`['@plug','${k}',${!!l.out}]`)}${l.mid?go("Take the desk switch out",`['@mid','${k}']`):""}${l.optic?go("Clean the connectors",`['@cable','${k}','clean']`)+go("Swap TX and RX",`['@cable','${k}','swap']`)+[["a",E[0][0]],["b",E[1][0]]].map(([s,d])=>go(`${d}: fit a 1000Base${l.optic[s]==="LX"?"SX":"LX"} optic`,`['@cable','${k}','optic',['${s}','${l.optic[s]==="LX"?"SX":"LX"}']]`)).join(""):go("Fit a new cable",`['@cable','${k}','replace']`)}</div>`:""}</div>`}).join("")+ap}
function nlCabRun(k){if(nwShut())return;const id=NL.sel;NL.n++;const o=nlCabTest(NL.W,k);NL.cab[k]=o;NL.res=null;const T=NL.f.tell;if(!NL.found&&T[1]==="@cable"&&nlCab(NL.W,T[0]+":eth0")===nlCab(NL.W,k)&&nlHit(T[2],o))NL.found=NL.changed?2:1;if(!NL.found&&(NL.f.see||[]).some(re=>re.test(o)))NL.found=NL.changed?2:1;nwKeep();nwLight();nwPut("nwpan",nwPanHtml());nwTouched()}
const nlIspHtml=()=>`${nwResHtml()}<p class="sub">Your side ends at the cable into R1. Beyond it, all you can do is call.</p><div class="row">${nlBtn("📞 Call the provider","nwChange('Call to the provider',W=>nlDo(W,['@isp']))",false)}</div>`;

/* ----- the kit ----- */
const NL_VOL=new Set(["now","rs","flip","hits","log","seen","lease","leases","down","busy","off","poeW","poeWhy","poeDraw","count","last","start","saved","hidden","name","macs"]);
const nlKind=(W,id)=>{const d=W.devs[id];return d.kind==="ap"?"ap":d.kind==="ios"?(d.router?"rt":"sw"):d.os==="linux"?id:"pc"};
const nlTyped=(W,id)=>{const d=W.devs[id];return d.kind==="ios"||d.kind==="ap"||(d.kind==="host"&&!!d.os)};
const nlOwn=(W,id)=>{const d=W.devs[id];return !d.user?d.name:d.user==="Visitor"?"The visitor":d.user};
NW_KITS.net={wide:true,notes:"Network notes: how it's supposed to be",mapName:"Network map",traceName:"Follow the packet",
 legend:`<span class="nwj up"><i></i></span>link <span class="nwj err"><i></i></span>blocked or shut by a protection <span class="nwj off"><i></i></span>no link`,
 make:(t,fid)=>nlMake(t.id,fid),first:t=>t.who||t.goal[0][1],clock:W=>{const t=nlStamp(W.now);return `${NL_WD[t.wd]} ${nl2(t.h)}:${nl2(t.mi)}`},
 by(W,t){const id=t.who||t.goal[0][1],h=W.devs[id];return [nlOwn(W,id),h.guest?"on the guest Wi-Fi":h.name]},
 face:nlFace,geo:nlGeo,docs:(H,t)=>nlDocs(H,t),
 tabs(W,id){const d=W.devs[id],T=[];if(d.kind==="isp")return [["isp","Provider"]];if(nlTyped(W,id))T.push(["con",d.kind==="ios"||d.kind==="ap"?"Console":d.os==="linux"?"Terminal":"Command line"]);if(d.kind==="host"&&d.role!=="homerouter"||d.kind==="ap")T.push(["set","Settings"]);T.push(["cab","Cables"]);return T},
 pane:(W,id,tab)=>tab==="isp"?nlIspHtml():tab==="set"?nlSetHtml(W,id):nlCabHtml(W,id),
 con(W,id){const k=nlKind(W,id),d=W.devs[id];return {typed:true,book:NL_BOOK[k],chips:NL_QUICK[k]||[],ph:k==="pc"?"ipconfig /all":k==="sw"||k==="rt"?"show running-config":k==="ap"?"show wlan summary":"ip address",hello:k==="sw"||k==="rt"?`You're on ${d.name}'s console. Type a command, or ? for help. Short forms work: sh int status.`:k==="pc"?`You're at ${nlOwn(W,id)}'s PC. Type a command, or help for the list.`:k==="ap"?`You're on ${d.name}'s console. Type help for the list.`:`You're signed in to ${d.name}. Type a command, or help for the list.`}},
 prompt:(W,id,s)=>nlTyped(W,id)?nlPrompt(W,id,s):"",exec:(W,id,s,l)=>nlRunOn(W,id,s,l),settle:nlSettle,
 help(W,id,s,v){const d=W.devs[id];if(d.kind!=="ios"||/^(ping|traceroute)\b/.test(v))return null;return nlRunOn(W,id,s,v+"?")},
 tip:(id,l)=>nlTip(l),sig:W=>JSON.stringify(W,(k,v)=>NL_VOL.has(k)?undefined:v),
 saw(W,id,l,o,N){const f=N.f,T=f.tell;if((f.see||[]).some(re=>re.test(o)))return true;if(id!==T[0])return false;if(typeof T[2]!=="function")return T[2].test(o);
  const norm=x=>String(x).split("\n").map(y=>y.trim()).filter(Boolean),A=norm(o),B=norm(nlQuiet(()=>nlTellOut(nlClone(W),T)));
  if(!B.length){/* the proof is that a filter finds nothing */const key=x=>x.toLowerCase().split("|").slice(1).join("|").replace(/^\s*inc?\w*\s+/,"").trim();return !A.length&&key(l)!==""&&key(l)===key(T[1])}
  return A.length>1&&T[2](o)&&B.filter(x=>A.includes(x)).length>=B.length*.6},
 reveal(N,id,o){const r=N.W.devs.RTR;if(!r||!r.hidden)return;const seen=id==="SW2"&&(/Gi0\/7\s.*\sconnected\s/.test(o)||/c056\.27aa\.1302/i.test(o))||/c0[-:]?56[-.:]?27[-.:]?aa[-.:]?13[-.:]?02/i.test(o)&&/Gi0\/7/.test(o);if(seen){r.hidden=false;toast("📍 Something is plugged into SW2 Gi0/7 that isn't in the notes. It's on the map now.")}},
 goals:(W,t)=>t.goal.map(g=>{const r=nlTry(W,g);return {who:nlOwn(W,g[1]),ok:r.ok,say:r.say,g}}),
 others(W,t){const me=t.who||t.goal[0][1],C=nlChecks(W).filter(c=>!/ after a restart: /.test(c.label)),out=[];for(const id in W.devs){const d=W.devs[id];if(id===me||!d.user)continue;const bad=C.filter(c=>c.k.startsWith(id+":")&&!c.ok);out.push([nlOwn(W,id)+(d.guest?" (guest Wi-Fi)":` (${d.name})`),bad.length?bad.map(c=>c.say).join(" "):"Everything works for me."])}return out},
 wait:W=>nlWait(W,5),
 review(W,H,t){const m={};nlChecks(H).forEach(c=>m[c.k]=c.ok);const rest=nlChecks(W).filter(c=>m[c.k]!==false).map(c=>({label:c.label,ok:c.ok,say:c.say})),flags=nlGuards(W,H).map(g=>`Security: ${g.txt}.`);const un=nlUnsaved(W);if(un.length)flags.push(`${un.join(" and ")}: the change isn't saved. After a power cut the fault would be back.`);return {rest,flags}},
 restOk:R=>`Everybody else is fine too: ${R.length} checks passed, also after a restart of every PC.`,
 trace:(W,g)=>nlXray(W,g),nick:(W,id)=>W.devs[id]?nlFace(W,id).a:id,
 tellAt(T,W){const d=W.devs[T[0]],n=d.guest?"the visitor's laptop":d.user?d.user+"'s PC":nlFace(W,T[0]).a;return T[1]==="@cable"?[n,`Open its <b>Cables</b> tab and test the cable. Read every line of the result.`,`the cable test at ${n}`]:[n,`Run <code>${tEsc(T[1])}</code> there and go through it line by line. ${nlTip(T[1])}`,`<code>${tEsc(T[1])}</code> on ${n}`]},
 tellLine(W,T){let o;try{o=nlQuiet(()=>nlTellOut(nlClone(W),T))}catch(e){return ""}const m=T[4]&&T[4].exec(o);return m?m[0].trim():""},
 step:(W,s)=>nlDo(W,s),
 stepName(s,W){if(s[0][0]!=="@")return `${s[0]}: ${s.slice(1).filter(x=>!/^(configure terminal|end|exit)$/.test(x)).join(" / ")}`;const k=s[0].slice(1),nm=x=>W.devs[x]?nlFace(W,x).a:String(x).replace(/:eth0$/,"").replace(/^(\w+):/,(m,d)=>(W.devs[d]?nlFace(W,d).a:d)+" ");
  return `${nm(s[1])}: ${({nic:"network settings corrected",plug:s[2]?"cable plugged in":"cable unplugged",cable:{replace:"new cable",clean:"connectors cleaned",swap:"fiber strands swapped",optic:"optic replaced"}[s[2]],mid:"desk switch taken out",scope:`DHCP scope ${s[2]} corrected`,purge:`old leases in ${s[2]} deleted`,rec:s[3]==null?`DNS record ${s[2]} deleted`:`DNS record ${s[2]} → ${s[3]}`,fwd:`forwarder set to ${s[2]}`,svc:`${s[2]} ${s[3]?"started":"stopped"}`,time:"time settings corrected",sync:"clock synchronized",hosts:`${s[2]} removed from the hosts file`,fw:"firewall rule corrected",job:s[2]?"program started":"program stopped",ssid:`SSID ${s[2]} corrected`,inj:s[2]?"PoE injector fitted":"PoE injector removed",isp:"provider called"})[k]||k}`}};
