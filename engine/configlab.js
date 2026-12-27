/* =====================================================================
   CONFIG LAB: type real commands on simulated devices.
   A small device simulator: IOS-style switches/routers, plus vendor-neutral wireless controller,
   cloud and DNS consoles. Each lab = devices built by init(), tasks checked live against device state. */
const CL_LABS=EXAM.clabs||[];
const CL_PORTS={https:443,www:80,http:80,ssh:22,telnet:23,domain:53,ftp:21,smtp:25,ntp:123,snmp:161,rdp:3389,ldaps:636,ldap:389};
function clIp(s){const m=String(s||"").match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);if(!m)return null;const p=m.slice(1).map(Number);if(p.some(x=>x>255))return null;return ((p[0]<<24)>>>0)+(p[1]<<16)+(p[2]<<8)+p[3]}
function clMaskLen(m){const n=clIp(m);if(n==null)return -1;let c=0,seen0=false;for(let i=31;i>=0;i--){if(n&(1<<i)){if(seen0)return -1;c++}else seen0=true}return c}
function clIfName(raw){const s=String(raw||"").toLowerCase().replace(/\s+/g,"");let m;
  if((m=s.match(/^(g|gi|gig|giga|gigabit|gigabiteth|gigabitethernet)(\d+\/\d+)$/)))return "Gi"+m[2];
  if((m=s.match(/^(vl|vla|vlan)(\d+)$/)))return "Vlan"+m[2];
  if((m=s.match(/^(po|por|port|port-|port-c|port-ch|port-channel)(\d+)$/)))return "Po"+m[2];
  if((m=s.match(/^(lo|loop|loopback)(\d+)$/)))return "Lo"+m[2];return null}
function clIfRange(raw){const s=String(raw||"").toLowerCase().replace(/\s+/g,"");const out=[];
  for(const part of s.split(",")){let m=part.match(/^([a-z-]+)(\d+)\/(\d+)-(?:[a-z-]+\d+\/)?(\d+)$/);
    if(m){const base=clIfName(m[1]+m[2]+"/"+m[3]);if(!base)return null;const pre=base.replace(/\d+$/,"");for(let i=+m[3];i<=+m[4];i++)out.push(pre+i);continue}
    const one=clIfName(part);if(!one)return null;out.push(one)}return out.length?out:null}
function clVlist(s){const out=new Set();for(const p of String(s).split(",")){const m=p.match(/^(\d+)(?:-(\d+))?$/);if(!m)return null;for(let i=+m[1];i<=+(m[2]||m[1]);i++){if(i<1||i>4094)return null;out.add(i)}}return [...out].sort((a,b)=>a-b)}
function clIf(o){return Object.assign({mode:null,vlan:1,allowed:"all",native:1,shut:false,ip:null,mask:null,ipv6:[],desc:"",ps:{on:false,max:1,viol:"shutdown",sticky:false},portfast:false,bpduguard:false,cg:null,cgMode:null,helper:[],accIn:null,accOut:null,trust:false},o||{})}
function clIos(name,o){const d=Object.assign({kind:"ios",name,router:false,ifs:{},vlans:{1:"default"},routes:[],r6:[],ospf:null,acls:{},iprouting:false,ip6routing:false,ssh:false,rsa:false,domain:"",users:{},enableSecret:false,vty:{transport:"all",login:""},snoop:{on:false,vlans:[]},httpServer:true,saved:false},o||{});return d}
function clSw(name,ports,o){const d=clIos(name,o);for(const p of ports)d.ifs[p]=clIf({mode:"access"});return d}
function clWlc(o){return Object.assign({kind:"wlc",name:"WLC1",wlans:{},aps:{}},o||{})}
function clCloud(o){return Object.assign({kind:"cloud",name:"cloud",sgs:{},rts:{},subnets:{}},o||{})}
function clDns(o){return Object.assign({kind:"dns",name:"SRV1-DNS",zones:{}},o||{})}

/* ---------- IOS command patterns. Tokens: keywords (prefix-matched), N number, W word, IP, IF (an interface name, also with a space
   in it), REST (rest of line). These are the commands that the labs check. What people type besides, every show command and
   everything that needs a network is in ios.js, where the same pattern replaces the entry here. ---------- */
const CL_IOS=[
 ["exec","enable",d=>{CL.mode="priv"}],
 ["priv","disable",d=>{CL.mode="exec"}],
 ["priv","configure terminal",d=>{CL.mode="config";return "Enter configuration commands, one per line.  End with CNTL/Z."}],
 ["config","hostname W",(d,a,neg)=>{if(!neg&&!/^[a-z]([\w-]{0,61}\w)?$/i.test(a[0]))return "% Hostname contains one or more illegal characters.";d.name=neg?d.router?"Router":"Switch":a[0]}],
 ["config","vlan N",(d,a,neg)=>{const v=+a[0];if(v<1||v>4094)return "% Bad VLAN list";if(neg){if(v===1)return "% Default VLAN 1 may not be deleted.";delete d.vlans[v];return}if(!d.vlans[v])d.vlans[v]="VLAN"+String(v).padStart(4,"0");CL.mode="vlan";CL.ctx=v}],
 ["vlan","name W",(d,a,neg)=>{d.vlans[CL.ctx]=neg?"VLAN"+String(CL.ctx).padStart(4,"0"):a[0]}],
 ["config","interface range REST",(d,a)=>{const l=clIfRange(a[0]);if(!l||l.some(x=>!d.ifs[x]))return "% Invalid interface range";CL.mode="if";CL.ctx=l}],
 ["config","interface REST",(d,a,neg)=>{const n=clIfName(a[0]);if(!n)return "% Invalid interface type and number";
   if(!d.ifs[n]){if(/^(Vlan|Po|Lo)/.test(n))d.ifs[n]=clIf({name:n,mode:/^Po/.test(n)?"access":null,shut:false});else return "% Invalid interface "+n}CL.mode="if";CL.ctx=[n]}],
 ["config","ip routing",(d,a,neg)=>{d.iprouting=!neg}],
 ["config","ipv6 unicast-routing",(d,a,neg)=>{d.ip6routing=!neg}],
 ["config","ip route IP IP IP",(d,a,neg)=>clRoute(d,a,neg)],
 ["config","ip route IP IP IP N",(d,a,neg)=>clRoute(d,a,neg)],
 ["config","ipv6 route W W",(d,a,neg)=>{const k=a[0].toLowerCase(),nh=a[1].toLowerCase();d.r6=d.r6.filter(r=>r.net!==k);if(!neg)d.r6.push({net:k,nh})}],
 ["config","ip default-gateway IP",(d,a,neg)=>{d.dgw=neg?null:a[0]}],
 ["config","router ospf N",(d,a,neg)=>{if(neg){d.ospf=null;return}if(!d.ospf)d.ospf={pid:+a[0],nets:[],passive:[]};CL.mode="router"}],
 ["router","network IP IP area N",(d,a,neg)=>{const o=d.ospf,k=a[0]+" "+a[1];o.nets=o.nets.filter(n=>n.k!==k);if(!neg)o.nets.push({k,net:clIp(a[0]),wild:clIp(a[1]),area:+a[2]})}],
 ["router","passive-interface REST",(d,a,neg)=>{const n=clIfName(a[0]);if(!n||!d.ifs[n])return "% Invalid interface type and number";const o=d.ospf;o.passive=o.passive.filter(x=>x!==n);if(!neg)o.passive.push(n)}],
 ["router","router-id IP",(d,a,neg)=>{d.ospf.rid=neg?null:a[0]}],
 ["config","ip access-list extended W",(d,a,neg)=>clAclIn(d,"ext",a[0],neg)],
 ["config","ip access-list standard W",(d,a,neg)=>clAclIn(d,"std",a[0],neg)],
 ["config","access-list N REST",(d,a,neg)=>{const n=a[0],k=+n,std=k<100||k>=1300&&k<2000;if(neg){delete d.acls[n];return}if(!k||!std&&!(k<200||k>=2000&&k<2700))return "% IP access lists use 1-99 and 1300-1999 (standard) or 100-199 and 2000-2699 (extended)";
   const L=d.acls[n]||{type:std?"std":"ext",aces:[]},r=clAclLine(L,a[1]);if(L.aces.length||L.rem)d.acls[n]=L;return r}],
 ["acl","REST",(d,a,neg)=>clAclLine(d.acls[CL.ctx],a[0],neg)],
 ["config","ip domain-name W",(d,a,neg)=>{d.domain=neg?"":a[0]}],
 ["config","ip domain name W",(d,a,neg)=>{d.domain=neg?"":a[0]}],
 ["config","crypto key generate rsa REST",(d,a)=>{if(!d.domain)return "% Please define a domain-name first.";const m=a[0].match(/modulus\s+(\d+)/);d.rsa=m?+m[1]:1024;d.ssh=true;return `The name for the keys will be: ${d.name}.${d.domain}\n% The key modulus size is ${d.rsa} bits\n% Generating ${d.rsa} bit RSA keys, keys will be non-exportable...[OK]\n*SSH-2.0 has been enabled`}],
 ["config","crypto key generate rsa",(d)=>{if(!d.domain)return "% Please define a domain-name first.";d.rsa=1024;d.ssh=true;return "How many bits in the modulus [1024]: (using 1024. Add 'modulus 2048' for a stronger key)\n[OK]"}],
 ["config","username W secret W",(d,a,neg)=>clUser(d,a[0],"secret",neg)],
 ["config","username W privilege N secret W",(d,a,neg)=>clUser(d,a[0],"secret",neg)],
 ["config","username W password W",(d,a,neg)=>clUser(d,a[0],"password",neg)],
 ["config","username W privilege N password W",(d,a,neg)=>clUser(d,a[0],"password",neg)],
 ["config","enable secret W",(d,a,neg)=>{d.enableSecret=!neg}],
 ["config","enable password W",(d,a,neg)=>neg?"":"% 'enable password' is stored weakly. Use 'enable secret' instead."],
 ["config","service password-encryption",(d,a,neg)=>{d.pwEnc=!neg}],
 ["config","line vty N N",(d)=>{CL.mode="line";CL.ctx="vty"}],
 ["config","line vty N",(d)=>{CL.mode="line";CL.ctx="vty"}],
 ["config","line console N",(d)=>{CL.mode="line";CL.ctx="con"}],
 ["config","line aux N",(d)=>{CL.mode="line";CL.ctx="aux"}],
 ["line","transport input W",(d,a,neg)=>{if(CL.ctx!=="vty")return;const t=neg?"all":["ssh","telnet","all","none"].find(x=>x.startsWith(a[0].toLowerCase()));if(!t)return "% Invalid input: use ssh, telnet, all or none";d.vty.transport=t}],
 ["line","transport input ssh telnet",(d)=>{if(CL.ctx==="vty")d.vty.transport="all"}],
 ["line","transport input telnet ssh",(d)=>{if(CL.ctx==="vty")d.vty.transport="all"}],
 ["line","login local",(d,a,neg)=>{if(CL.ctx==="vty")d.vty.login=neg?"":"local"}],
 ["line","login",(d,a,neg)=>{if(CL.ctx==="vty")d.vty.login=neg?"":"line"}],
 ["config","ip http server",(d,a,neg)=>{d.httpServer=!neg}],
 ["config","ip http secure-server",(d,a,neg)=>{d.httpsServer=!neg}],
 ["config","ip dhcp snooping",(d,a,neg)=>{d.snoop.on=!neg}],
 ["config","ip dhcp snooping vlan W",(d,a,neg)=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";d.snoop.vlans=neg?d.snoop.vlans.filter(v=>!l.includes(v)):[...new Set(d.snoop.vlans.concat(l))]}],
 ["config","ntp server IP",(d,a,neg)=>{d.ntp=neg?null:a[0]}],
 ["config","spanning-tree mode W",(d,a,neg)=>{const m=["rapid-pvst","pvst","mst"].find(x=>x.startsWith(a[0].toLowerCase()));if(!neg&&!m)return "% Use spanning-tree mode pvst, rapid-pvst or mst";d.stpMode=neg?null:m}],
 ["if","description REST",(d,a,neg)=>clEachIf(d,i=>{i.desc=neg?"":a[0]})],
 ["if","shutdown",(d,a,neg)=>clEachIf(d,i=>{i.shut=!neg})],
 ["if","switchport mode access",(d)=>clEachIf(d,i=>{if(d.router)return "% Routed port: use 'switchport' only on switch ports";if(i.routed)return clNoSw(i);i.mode="access"})],
 ["if","switchport mode trunk",(d,a,neg)=>clEachIf(d,i=>{if(d.router)return "% Routed port";if(i.routed)return clNoSw(i);i.mode=neg?"access":"trunk"})],
 ["if","switchport access vlan N",(d,a,neg)=>clEachIf(d,i=>{const v=neg?1:+a[0];if(!d.vlans[v]){d.vlans[v]="VLAN"+String(v).padStart(4,"0");CL.note="% Access VLAN does not exist. Creating vlan "+v}i.vlan=v})],
 ["if","switchport trunk allowed vlan add W",(d,a)=>clEachIf(d,i=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";if(i.allowed==="all")return;i.allowed=[...new Set(i.allowed.concat(l))].sort((x,y)=>x-y)})],
 ["if","switchport trunk allowed vlan remove W",(d,a)=>clEachIf(d,i=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";const cur=i.allowed==="all"?clVlist("1-4094"):i.allowed;i.allowed=cur.filter(v=>!l.includes(v))})],
 ["if","switchport trunk allowed vlan all",(d)=>clEachIf(d,i=>{i.allowed="all"})],
 ["if","switchport trunk allowed vlan none",(d)=>clEachIf(d,i=>{i.allowed=[]})],
 ["if","switchport trunk allowed vlan except W",(d,a)=>clEachIf(d,i=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";i.allowed=clVlist("1-4094").filter(v=>!l.includes(v))})],
 ["if","switchport trunk allowed vlan W",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.allowed="all";return}const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";i.allowed=l})],
 ["if","switchport trunk native vlan N",(d,a,neg)=>clEachIf(d,i=>{i.native=neg?1:+a[0]})],
 ["if","switchport trunk encapsulation dot1q",(d)=>{}],
 ["if","switchport port-security",(d,a,neg)=>clEachIf(d,i=>{if(!neg&&i.mode!=="access")return "Command rejected: "+clLong(i.name)+" is not an access port (set 'switchport mode access' first).";i.ps.on=!neg})],
 ["if","switchport port-security maximum N",(d,a,neg)=>clEachIf(d,i=>{i.ps.max=neg?1:+a[0]})],
 ["if","switchport port-security violation W",(d,a,neg)=>clEachIf(d,i=>{const v=neg?"shutdown":a[0].toLowerCase();const m=["protect","restrict","shutdown"].find(x=>x.startsWith(v));if(!m)return "% Invalid input: protect, restrict or shutdown";i.ps.viol=m})],
 ["if","switchport port-security mac-address sticky",(d,a,neg)=>clEachIf(d,i=>{i.ps.sticky=!neg})],
 ["if","switchport",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.mode=null;i.routed=true}else{i.mode="access";i.routed=false}})],
 ["if","spanning-tree portfast",(d,a,neg)=>clEachIf(d,i=>{i.portfast=!neg})],
 ["if","spanning-tree bpduguard enable",(d,a,neg)=>clEachIf(d,i=>{i.bpduguard=!neg})],
 ["if","spanning-tree bpduguard disable",(d)=>clEachIf(d,i=>{i.bpduguard=false})],
 ["if","channel-group N mode W",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.cg=null;i.cgMode=null;return}const m=["active","passive","on","desirable","auto"].find(x=>x.startsWith(a[1].toLowerCase()));if(!m)return "% Invalid mode";i.cg=+a[0];i.cgMode=m;const po="Po"+a[0];if(!d.ifs[po]){d.ifs[po]=clIf({name:po,mode:i.mode||"access"});return "Creating a port-channel interface Port-channel "+a[0]}})],
 ["if","ip address IP IP",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.ip=null;i.mask=null;return}if(!d.router&&!/^(Vlan|Lo)/.test(i.name)&&!i.routed)return "% IP addresses go on SVIs (interface vlan N) or routed ports ('no switchport') on a switch.";const bad=clBadAddr(d,i,a[0],a[1]);if(bad)return bad;i.ip=a[0];i.mask=a[1]})],
 ["if","ipv6 address W",(d,a,neg)=>clEachIf(d,i=>{const v=a[0].toLowerCase();if(!/^[0-9a-f:]+\/\d{1,3}$/.test(v))return "% Invalid IPv6 prefix (example: 2001:db8:acad:10::1/64)";i.ipv6=i.ipv6.filter(x=>x!==v);if(!neg)i.ipv6.push(v)})],
 ["if","ip helper-address IP",(d,a,neg)=>clEachIf(d,i=>{i.helper=i.helper.filter(x=>x!==a[0]);if(!neg)i.helper.push(a[0])})],
 ["if","ip access-group W W",(d,a,neg)=>clEachIf(d,i=>{const dir=a[1].toLowerCase();if(dir!=="in"&&dir!=="out")return "% Use 'in' or 'out'";if(dir==="in")i.accIn=neg?null:a[0];else i.accOut=neg?null:a[0]})],
 ["if","ip dhcp snooping trust",(d,a,neg)=>clEachIf(d,i=>{i.trust=!neg})],
 ["config","logging host IP",(d,a,neg)=>{d.logHosts=(d.logHosts||[]).filter(x=>x!==a[0]);if(!neg)d.logHosts.push(a[0])}],
 ["config","logging IP",(d,a,neg)=>{d.logHosts=(d.logHosts||[]).filter(x=>x!==a[0]);if(!neg)d.logHosts.push(a[0])}],
 ["config","logging trap W",(d,a,neg)=>{if(neg){d.logTrap=null;return}const L=["emergencies","alerts","critical","errors","warnings","notifications","informational","debugging"];const v=a[0].toLowerCase();const n=/^\d$/.test(v)?+v:L.findIndex(x=>x.startsWith(v));if(n<0||n>7)return "% Level 0-7 or a name (emergencies … debugging)";d.logTrap=n}],
 ["config","snmp-server community W W",(d,a,neg)=>{d.snmpComm=d.snmpComm||{};if(neg)delete d.snmpComm[a[0]];else{d.snmpComm[a[0]]=a[1].toUpperCase();return "% Warning: SNMPv1/v2c communities are sent in clear text."}}],
 ["config","snmp-server community W",(d,a,neg)=>{d.snmpComm=d.snmpComm||{};if(neg)delete d.snmpComm[a[0]];else d.snmpComm[a[0]]="RO"}],
 ["config","snmp-server group W v3 W",(d,a,neg)=>{d.snmpGroups=d.snmpGroups||{};const lv=a[1].toLowerCase();if(!["noauth","auth","priv"].includes(lv))return "% Level: noauth, auth or priv";if(neg)delete d.snmpGroups[a[0]];else d.snmpGroups[a[0]]=lv}],
 ["config","snmp-server user W W v3 auth W W priv W W W",(d,a,neg)=>{d.snmpUsers=d.snmpUsers||{};if(neg){delete d.snmpUsers[a[0]];return}d.snmpUsers[a[0]]={group:a[1],auth:a[2].toLowerCase(),priv:a[4].toLowerCase()+a[5]}}],
 ["config","snmp-server user W W v3 auth W W",(d,a,neg)=>{d.snmpUsers=d.snmpUsers||{};if(neg){delete d.snmpUsers[a[0]];return}d.snmpUsers[a[0]]={group:a[1],auth:a[2].toLowerCase(),priv:null};return "% Note: no 'priv' means SNMP data isn't encrypted (authNoPriv)."}],
 ["config","ip flow-export destination IP N",(d,a,neg)=>{d.flowDst=neg?null:{ip:a[0],port:+a[1]}}],
 ["config","ip flow-export version N",(d,a)=>{d.flowVer=+a[0]}],
 ["if","ip flow ingress",(d,a,neg)=>clEachIf(d,i=>{i.flowIn=!neg})],
 ["if","ip flow egress",(d,a,neg)=>clEachIf(d,i=>{i.flowOut=!neg})],
 ["line","access-class W in",(d,a,neg)=>{if(CL.ctx==="vty")d.vty.acl=neg?null:a[0]}],
 ["config","aaa new-model",(d,a,neg)=>{d.aaa=!neg}],
 ["config","radius-server host IP key W",(d,a,neg)=>{d.radius=(d.radius||[]).filter(r=>r.ip!==a[0]);if(!neg)d.radius.push({ip:a[0],key:true})}],
 ["config","radius-server host IP",(d,a,neg)=>{d.radius=(d.radius||[]).filter(r=>r.ip!==a[0]);if(!neg){d.radius.push({ip:a[0],key:false});return "% Warning: no shared key set. Add 'key <secret>'."}}],
 ["config","aaa authentication login W REST",(d,a,neg)=>{if(!d.aaa)return "% AAA commands need 'aaa new-model' first.";d.authLogin=d.authLogin||{};if(neg)delete d.authLogin[a[0]];else d.authLogin[a[0]]=a[1].toLowerCase().replace(/\s+/g," ").trim()}],
 ["priv","show snmp user",d=>Object.entries(d.snmpUsers||{}).map(([u,x])=>`User name: ${u}\nGroup-name: ${x.group}\nAuthentication Protocol: ${x.auth.toUpperCase()}\nPrivacy Protocol: ${x.priv?x.priv.toUpperCase():"None"}`).join("\n\n")||"(no SNMPv3 users)"],
 ["priv","show aaa servers",d=>(d.radius||[]).map(r=>`RADIUS: id 1, priority 1, host ${r.ip}, auth-port 1812, acct-port 1813, key ${r.key?"configured":"NOT SET"}`).join("\n")||"(no AAA servers)"],
];
const clLong=n=>n.replace(/^Gi/,"GigabitEthernet");
const clNoSw=i=>`Command rejected: ${clLong(i.name)} not a switching port. (It's a routed port since 'no switchport'.)`;
function clUser(d,u,kind,neg){if(neg){delete d.users[u];return}d.users[u]=kind;return kind==="password"?"% Warning: 'password' stores a weak, reversible password. Prefer 'secret'.":""}
/* an interface address must be a host address, and no other interface may use the same network */
function clBadAddr(d,i,ip,mask){const n=clMaskLen(mask);if(n<0)return "% Bad mask "+mask;const m=clIp(mask),a=clIp(ip),net=(a&m)>>>0,top=(net|~m)>>>0;if(n<31&&(a===net||a===top))return `Bad mask /${n} for address ${ip}`;
  const k=Object.keys(d.ifs).find(x=>{const o=d.ifs[x];if(o===i||!o.ip||o.shut)return false;const w=(clIp(o.mask)&m)>>>0;return ((clIp(o.ip)&w)>>>0)===((a&w)>>>0)});return k?`% ${i2ip(net)} overlaps with ${clLong(k)}`:null}
function clAclIn(d,type,n,neg){if(neg){delete d.acls[n];return}const L=d.acls[n],k=+n;if(L&&L.type!==type)return `% A ${L.type==="std"?"standard":"extended"} access list with this name already exists.`;if(k&&(type==="std"?!(k<100||k>=1300&&k<2000):!(k>=100&&k<200||k>=2000&&k<2700)))return "% Invalid access list name.";
  d.acls[n]=L||{type,aces:[]};CL.mode="acl";CL.ctx=n}
function clEachIf(d,f){const msgs=[];for(const n of CL.ctx){const i=d.ifs[n];i.name=n;const r=f(i);if(r)msgs.push(r)}return [...new Set(msgs)].join("\n")}
function clRoute(d,a,neg){const net=clIp(a[0]),m=clMaskLen(a[1]);if(net==null||m<0||clIp(a[2])==null)return "% Invalid route: ip route NETWORK MASK NEXT-HOP";if(m<32&&(net&~(m?(0xFFFFFFFF<<(32-m))>>>0:0))>>>0)return "% Inconsistent address and mask";
  d.routes=d.routes.filter(r=>!(r.net===a[0]&&r.mask===a[1]));if(!neg)d.routes.push({net:a[0],mask:a[1],nh:a[2],ad:+a[3]||1})}
/* ---------- access lists. An entry is {act, proto, src, dst, seq, raw} and, where the line has them, port (eq), dp and sp (any port test on the
   destination or the source), icmp (the type) and est (established: only packets that belong to a running connection) ---------- */
const CL_PROTO=["ip","tcp","udp","icmp","ospf","eigrp","gre","esp","ahp","igmp","pim"],CL_ICMP=["echo","echo-reply","unreachable","host-unreachable","net-unreachable","port-unreachable","packet-too-big","time-exceeded","ttl-exceeded","traceroute","redirect"];
function clAddr(T,i,ext){/* [{net,wild}, next index], or [null, index of the word that's wrong] */const t=T[i];if(t==null)return [null,i];if(t==="any")return [{net:0,wild:0xFFFFFFFF},i+1];
  if(t==="host"){const n=clIp(T[i+1]);return n==null?[null,i+1]:[{net:n,wild:0},i+2]}
  const n=clIp(t),w=clIp(T[i+1]);if(n==null)return [null,i];if(w==null)return ext?[null,i+1]:[{net:n,wild:0},i+1];return [{net:n,wild:w},i+2]}
function clPortOf(T,i){/* eq 443, neq 80, gt 1023, lt 1024, range 20 21 */const op=["eq","neq","gt","lt","range"].find(o=>o===T[i]);if(!op)return [null,i];const num=x=>x==null?null:/^\d+$/.test(x)?+x<65536?+x:null:CL_PORTS[x]||null,a=num(T[i+1]);if(a==null)return [false,i+1];
  if(op!=="range")return [{op,a},i+2];const b=num(T[i+2]);return b==null?[false,i+2]:[{op,a:Math.min(a,b),b:Math.max(a,b)},i+3]}
const clPortFits=(s,n)=>n!=null&&(s.op==="eq"?n===s.a:s.op==="neq"?n!==s.a:s.op==="gt"?n>s.a:s.op==="lt"?n<s.a:n>=s.a&&n<=s.b);
/* reads one entry into the list. Returns what's wrong with it, or a note about it, or nothing */
function clAce(L,raw){const F={h:"host",ho:"host",hos:"host",esta:"established",establish:"established"};let T=raw.trim().toLowerCase().split(/\s+/).map(t=>F[t]||t),seq=null,off=0;if(/^\d+$/.test(T[0])){seq=+T[0];T=T.slice(1);off=1}
  const bad=(i,msg)=>{if(CL)CL.bad=i+off;return T[i]==null&&i?"% Incomplete command.":msg},ext=L.type==="ext";
  const act=["permit","deny"].find(w=>T[0]&&w.startsWith(T[0])&&(w==="permit"||T[0].length>2));if(!act)return bad(0,"% Invalid input: start with permit or deny");T[0]=act;
  const x={act,proto:"ip",src:null,dst:{net:0,wild:0xFFFFFFFF},port:null,seq};let i=1,note="";
  if(ext){if(!CL_PROTO.includes(T[1]))return bad(1,"% Invalid input: after permit or deny comes the protocol, for example ip, tcp, udp or icmp");x.proto=T[1];i=2}
  const ports=x.proto==="tcp"||x.proto==="udp",addr=k=>{const at=i,[a,j]=clAddr(T,i,ext);i=j;if(!a)return bad(j,`% Invalid ${k} (use any, host A.B.C.D, or A.B.C.D WILDCARD)`);x[k==="source"?"src":"dst"]=a;
    if(a.wild&&(a.net&a.wild)>>>0){const m=T[at+1];if(clMaskLen(m)>0&&!/^0/.test(m)&&!(CL&&CL.real))note=`(${m} is a subnet mask. An access list wants the wildcard mask, which is ${i2ip(~clIp(m)>>>0)} here. The entry is stored the way you typed it, so it matches the wrong addresses.)`;T[at]=i2ip((a.net&~a.wild)>>>0)}},port=k=>{const [s,j]=clPortOf(T,i);if(s===false)return bad(j,"% Invalid port");i=j;if(s)x[k]=s};
  let e=addr("source")||ports&&port("sp")||ext&&addr("destination")||ports&&port("dp");if(e)return e;if(x.dp&&x.dp.op==="eq"){x.port=x.dp.a;delete x.dp}
  if(x.proto==="tcp"&&T[i]==="established"){x.est=true;i++}if(x.proto==="icmp"&&CL_ICMP.includes(T[i]))x.icmp=T[i++];if(/^log(-input)?$/.test(T[i]||""))i++;
  if(i<T.length)return bad(i,"% Invalid input near '"+T.slice(i).join(" ")+"'");x.raw=T.join(" ");
  if(seq==null){if(L.aces.some(y=>y.raw===x.raw))return note;x.seq=L.aces.reduce((m,y,k)=>Math.max(m,y.seq!=null?y.seq:(k+1)*10),0)+10}else L.aces=L.aces.filter(y=>y.seq!==seq);
  L.aces.push(x);L.aces.sort((p,q)=>p.seq-q.seq);return note}
function clAclLine(L,t,neg){/* a line in an access list: an entry, a remark, or either of them with no in front */
  const rem=/^(?:\d+\s+)?rem\w*\s*(.*)$/i.exec(t);if(rem){L.rem=(L.rem||[]).filter(r=>r!==rem[1]);if(!neg&&rem[1])L.rem.push(rem[1]);if(!L.rem.length)delete L.rem;return}
  if(!neg)return clAce(L,t);if(/^\d+$/.test(t.trim())){L.aces=L.aces.filter(x=>x.seq!==+t);return}
  const M={type:L.type,aces:[]},e=clAce(M,t);if(!M.aces.length)return e;/* eq domain and eq 53 are the same entry */const k=x=>JSON.stringify([x.act,x.proto,x.src,x.dst,x.port,x.dp,x.sp,x.est,x.icmp]);L.aces=L.aces.filter(x=>k(x)!==k(M.aces[0]))}
/* does an entry fit a packet? p = {src, dst, proto, port, sport, back: it answers a connection from the other side} */
function clFits(x,p){const m=(v,a)=>((clIp(v)&~a.wild)>>>0)===((a.net&~a.wild)>>>0);
  return m(p.src,x.src)&&m(p.dst,x.dst)&&(x.proto==="ip"||x.proto===p.proto)&&(x.port==null||x.port===p.port)&&(!x.dp||clPortFits(x.dp,p.port))&&(!x.sp||clPortFits(x.sp,p.sport))&&(!x.est||!!p.back)&&(!x.icmp||x.icmp===(p.back?"echo-reply":"echo"))}
function clAclEval(L,f){/* f={src,dst,proto,port}: returns 'permit'|'deny' */if(!L)return "permit";const x=L.aces.find(x=>clFits(x,f));return x?x.act:"deny"}
function clOspfArea(d,i){if(!d.ospf||!i.ip)return null;const ip=clIp(i.ip);for(const n of d.ospf.nets)if(((ip&~n.wild)>>>0)===((n.net&~n.wild)>>>0))return n.area;return null}
/* ---------- generic matcher (prefix abbreviations, 'no' prefix, 'do' in config modes) ---------- */
const CL_TOK={},clTok=p=>CL_TOK[p]||(CL_TOK[p]=p.split(" "));
/* walks a pattern along the words typed: a = arguments, i = words used, k = pattern tokens used, then how good the match is */
function clFit(P,T){const a=[];let i=0,k=0,exact=0,kw=0,spec=0;
  for(;k<P.length&&i<T.length;k++){const p=P[k],t=T[i];
    if(p==="REST"){a.push(T.slice(i).join(" "));i=T.length;k++;break}
    if(p==="IF"){const n=clIfName(t),m=n||T[i+1]==null?null:clIfName(t+T[i+1]);if(!n&&!m)break;a.push(n||m);i+=n?1:2;spec+=2;continue}
    if(p==="N"||p==="IP"||p==="W"){if(p==="N"?!/^\d+$/.test(t):p==="IP"&&clIp(t)==null)break;a.push(t);spec+=p==="W"?1:2}
    else{const l=t.toLowerCase();if(!p.startsWith(l))break;kw++;if(p===l)exact++}i++}
  return {a,i,k,ok:i===T.length&&k===P.length,rank:exact*1e4+kw*100+spec}}
/* the commands of a mode. clDo: the show, write and copy commands that a device only takes there with do in front of them */
const clHere=(md,pat,mode)=>md.split("|").includes(mode)||mode==="exec"&&/^show /.test(pat),clDo=(md,pat)=>/^show /.test(pat)||md==="priv"&&/^(write|copy)/.test(pat);
/* the labs are lenient: outside "real gear" those work in configuration mode without do, with a reminder */
const clLax=mode=>!["exec","priv","top"].includes(mode)&&!(CL&&CL.real&&CL.devs[CL.dev].kind==="ios");
/* a device reads word by word, and the letters typed must fit only one keyword at that place. Gives the keywords if there are several */
function clSeveral(pats,T){let S=pats.map(([,pat])=>({P:clTok(pat),k:0,i:0}));const arg=/^(N|W|IP|IF|REST)$/;
  for(let i=0;i<T.length;i++){const t=T[i].toLowerCase(),words=new Set();for(const s of S)if(s.i===i&&s.k<s.P.length&&!arg.test(s.P[s.k])&&s.P[s.k].startsWith(t))words.add(s.P[s.k]);if(words.size>1&&!words.has(t))return [...words].sort();
    S=S.filter(s=>{if(s.i!==i)return s.i>i;const p=s.P[s.k];if(p==null)return false;if(p==="REST"){s.i=T.length;return true}if(!arg.test(p)){if(words.has(t)?p!==t:!p.startsWith(t))return false;s.k++;s.i++;return true}
      const f=clFit([p],T.slice(i));s.k++;s.i+=f.i;return f.k===1})}
  return null}
/* of all patterns that fit, the one with the most words spelled out wins, then the one with the most keywords, then the most specific one */
function clMatch(all,mode,input){let T=input.trim().split(/\s+/),neg=false;if(T[0].toLowerCase()==="no"&&T.length>1){neg=true;T=T.slice(1)}const own=all.filter(([md,pat])=>clHere(md,pat,mode));
  return clPick(own,T,neg)||(clLax(mode)?clPick(all.filter(([md,pat])=>clDo(md,pat)),T,neg):null)}
function clPick(pats,T,neg){let best=null,amb=false;const words=clSeveral(pats,T);if(words)return {amb:true,words};
  for(const [md,pat,fn] of pats){const f=clFit(clTok(pat),T);if(!f.ok||best&&f.rank<best.rank)continue;
    amb=!!best&&f.rank===best.rank&&pat!==best.pat&&!/REST/.test(pat+best.pat);if(!best||f.rank>best.rank)best={rank:f.rank,pat,fn,args:f.a}}
  return !best?null:amb?{amb:true}:{fn:best.fn,args:best.args,neg,pat:best.pat}}

/* ---------- WLC (vendor-neutral) ---------- */
const CL_WLC=[
 ["top","wlan N",(d,a,neg)=>{if(neg){delete d.wlans[a[0]];return}d.wlans[a[0]]=d.wlans[a[0]]||{ssid:"",sec:"open",psk:"",radius:"",vlan:1,band:"dual",iso:false,on:false,pmf:"optional",ft:false};CL.mode="wlan";CL.ctx=a[0]}],
 ["wlan","ssid W",(d,a)=>{d.wlans[CL.ctx].ssid=a[0]}],
 ["wlan","security W",(d,a)=>{const v=a[0].toLowerCase();const ok=["open","wpa2-personal","wpa2-enterprise","wpa3-personal","wpa3-enterprise","wpa3-transition","wep"];if(!ok.includes(v))return "% Options: "+ok.join(", ");if(v==="wep")return "% WEP is broken and not supported on this controller.";d.wlans[CL.ctx].sec=v}],
 ["wlan","passphrase W",(d,a)=>{const w=d.wlans[CL.ctx];w.psk=a[0];if(a[0].length<8)return "% Passphrase must be 8–63 characters.";if(a[0].length<12)return "Saved. Tip: 12+ characters is far harder to crack."}],
 ["wlan","radius-server IP",(d,a)=>{d.wlans[CL.ctx].radius=a[0]}],
 ["wlan","vlan N",(d,a)=>{d.wlans[CL.ctx].vlan=+a[0]}],
 ["wlan","band W",(d,a)=>{const v=a[0].toLowerCase().replace("ghz","");const m={"2.4":"2.4","5":"5","6":"6","dual":"dual","all":"all"}[v];if(!m)return "% Options: 2.4, 5, 6, dual, all";d.wlans[CL.ctx].band=m}],
 ["wlan","client-isolation enable",(d)=>{d.wlans[CL.ctx].iso=true}],["wlan","client-isolation disable",(d)=>{d.wlans[CL.ctx].iso=false}],
 ["wlan","client-isolation",(d,a,neg)=>{d.wlans[CL.ctx].iso=!neg}],
 ["wlan","pmf W",(d,a)=>{d.wlans[CL.ctx].pmf=a[0].toLowerCase()}],
 ["wlan","fast-transition enable",(d)=>{d.wlans[CL.ctx].ft=true}],
 ["wlan","enable",(d)=>{const w=d.wlans[CL.ctx];if(!w.ssid)return "% Set an SSID first.";if(/personal|transition/.test(w.sec)&&w.psk.length<8)return "% Set a passphrase (8+ characters) first.";if(/enterprise/.test(w.sec)&&!w.radius)return "% Enterprise security needs a radius-server first.";w.on=true}],
 ["wlan","shutdown",(d,a,neg)=>{d.wlans[CL.ctx].on=!!neg}],["wlan","disable",(d)=>{d.wlans[CL.ctx].on=false}],
 ["top","ap W",(d,a)=>{const n=Object.keys(d.aps).find(k=>k.toLowerCase()===a[0].toLowerCase());if(!n)return "% Unknown AP. Try: show ap";CL.mode="ap";CL.ctx=n}],
 ["ap","radio W channel N",(d,a)=>{const b=a[0].replace("ghz",""),c=+a[1],r=d.aps[CL.ctx];if(b==="2.4"){if(c<1||c>11)return "% 2.4 GHz channels in the US are 1–11";r.c24=c}else if(b==="5"){if(![36,40,44,48,52,56,60,64,100,104,108,112,116,120,124,128,132,136,140,144,149,153,157,161,165].includes(c))return "% Not a valid 5 GHz channel";r.c5=c}else return "% Radio is 2.4 or 5"}],
 ["ap","radio W width N",(d,a)=>{const b=a[0].replace("ghz",""),w=+a[1],r=d.aps[CL.ctx];if(![20,40,80,160].includes(w))return "% Width is 20, 40, 80 or 160";if(b==="2.4"&&w!==20)return "% Keep 2.4 GHz at 20 MHz: wider channels overlap.";if(b==="5")r.w5=w;else r.w24=w}],
 ["ap","radio W power N",(d,a)=>{const r=d.aps[CL.ctx],p=+a[1];if(p<1||p>8)return "% Power level 1 (max) to 8 (min)";if(a[0].startsWith("2"))r.p24=p;else r.p5=p}],
 ["top","show wlan",d=>"ID  SSID            Security          VLAN  Band   Isolation  Status\n"+Object.entries(d.wlans).map(([k,w])=>`${k.padEnd(4)}${(w.ssid||"-").padEnd(16)}${w.sec.padEnd(18)}${String(w.vlan).padEnd(6)}${w.band.padEnd(7)}${(w.iso?"on":"off").padEnd(11)}${w.on?"enabled":"disabled"}${/enterprise/.test(w.sec)?"  radius "+w.radius:""}`).join("\n")],
 ["top","show ap",d=>"AP      2.4 GHz ch  5 GHz ch  5 GHz width  Clients\n"+Object.entries(d.aps).map(([k,r])=>`${k.padEnd(8)}${String(r.c24).padEnd(12)}${String(r.c5).padEnd(10)}${String(r.w5+" MHz").padEnd(13)}${r.cl||0}`).join("\n")],
];
/* ---------- cloud console (vendor-neutral) ---------- */
const CL_CLOUD=[
 ["top","security-group W",(d,a)=>{if(!d.sgs[a[0]])return "% No such security group. Try: show security-groups";CL.mode="sg";CL.ctx=a[0]}],
 ["sg","inbound allow W W W",(d,a,neg)=>{const p=a[0].toLowerCase(),port=a[1].toLowerCase(),src=a[2];if(!["tcp","udp","icmp","all"].includes(p))return "% Protocol: tcp, udp, icmp or all";if(!/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(src)&&!/^sg-/.test(src))return "% Source must be a CIDR such as 198.51.100.7/32 or a security group";
   const g=d.sgs[CL.ctx];const k=`${p} ${port} ${src}`;g.in=g.in.filter(r=>r!==k);if(!neg)g.in.push(k)}],
 ["sg","inbound remove W W W",(d,a)=>{const g=d.sgs[CL.ctx];const k=`${a[0].toLowerCase()} ${a[1].toLowerCase()} ${a[2]}`;const n=g.in.length;g.in=g.in.filter(r=>r!==k);if(g.in.length===n)return "% No matching rule. Use: show security-groups"}],
 ["top","route-table W",(d,a)=>{if(!d.rts[a[0]])return "% No such route table. Try: show route-tables";CL.mode="rt";CL.ctx=a[0]}],
 ["rt","route W W",(d,a,neg)=>{const t=d.rts[CL.ctx];const cidr=a[0],tgt=a[1].toLowerCase();if(!["igw","nat-gw","vpn-gw","local"].includes(tgt))return "% Target: igw (internet gateway), nat-gw, vpn-gw or local";if(!/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(cidr))return "% Destination must be a CIDR such as 0.0.0.0/0";
   t.routes=t.routes.filter(r=>r.cidr!==cidr);if(!neg)t.routes.push({cidr,tgt})}],
 ["rt","route remove W",(d,a)=>{const t=d.rts[CL.ctx];t.routes=t.routes.filter(r=>r.cidr!==a[0])}],
 ["top","associate subnet W route-table W",(d,a)=>{if(!d.subnets[a[0]])return "% No such subnet";if(!d.rts[a[1]])return "% No such route table";d.subnets[a[0]].rt=a[1]}],
 ["top","show security-groups",d=>Object.entries(d.sgs).map(([n,g])=>`${n} (attached to: ${g.att})\n  INBOUND  proto port  source\n`+(g.in.map(r=>"  allow    "+r.split(" ").map((x,i)=>i===0?x.padEnd(6):i===1?x.padEnd(6):x).join("")).join("\n")||"  (none: all inbound traffic denied)")+"\n  OUTBOUND allow all 0.0.0.0/0").join("\n\n")],
 ["top","show route-tables",d=>Object.entries(d.rts).map(([n,t])=>`${n}\n  10.0.0.0/16  local\n`+t.routes.map(r=>`  ${r.cidr.padEnd(13)}${r.tgt}`).join("\n")).join("\n\n")],
 ["top","show subnets",d=>Object.entries(d.subnets).map(([n,s])=>`${n.padEnd(16)}${s.cidr.padEnd(15)}route-table: ${s.rt}  ${s.note||""}`).join("\n")],
];
/* ---------- DNS console (vendor-neutral) ---------- */
const CL_DNS=[
 ["top","zone W",(d,a)=>{if(!d.zones[a[0]])return "% No such zone. Try: show zones";CL.mode="zone";CL.ctx=a[0]}],
 ["zone","record W W REST",(d,a,neg)=>{const t=a[0].toUpperCase(),name=a[1].toLowerCase(),val=a[2].trim();const Z=d.zones[CL.ctx];if(!["A","AAAA","CNAME","MX","TXT","PTR","NS","SRV"].includes(t))return "% Type: A, AAAA, CNAME, MX, TXT, PTR, NS or SRV";
   if(t==="A"&&clIp(val)==null)return "% An A record needs an IPv4 address";if(t==="AAAA"&&!/^[0-9a-f:]+$/i.test(val))return "% An AAAA record needs an IPv6 address";if(t==="MX"&&!/^\d+\s+\S+$/.test(val))return "% MX needs a preference and a host, e.g. record mx @ 10 mail.corp.local";
   if(t==="CNAME"&&Z.recs.some(r=>r.name===name&&r.type!=="CNAME")&&!neg)return "% A CNAME can't share a name with other records";
   if(t!=="CNAME"&&!neg&&Z.recs.some(r=>r.name===name&&r.type==="CNAME"))return "% '"+name+"' is a CNAME (alias). Remove it first: no record cname "+name+" ...";
   const v=t==="TXT"?val.replace(/^"|"$/g,""):val.toLowerCase();Z.recs=Z.recs.filter(r=>!(r.type===t&&r.name===name&&(t!=="MX"&&t!=="TXT"||r.val===v)));if(!neg)Z.recs.push({type:t,name,val:v})}],
 ["top","show zones",d=>Object.keys(d.zones).join("\n")],
 ["top|zone","show zone W",(d,a)=>{const Z=d.zones[a[0]];if(!Z)return "% No such zone";return `$ORIGIN ${a[0]}.\nNAME            TYPE   VALUE\n`+Z.recs.map(r=>`${r.name.padEnd(16)}${r.type.padEnd(7)}${r.type==="TXT"?'"'+r.val+'"':r.val}`).join("\n")}],
];

/* ---------- lab runner ---------- */
let CL=null;   /* the open lab: L the lab, devs its devices, dev the one you're on, mode and ctx where you are on it */
function clPats(d){return d.kind==="ios"?CL_IOS:d.kind==="wlc"?CL_WLC:d.kind==="cloud"?CL_CLOUD:CL_DNS}
function clPrompt(){const d=CL.devs[CL.dev];if(d.kind!=="ios")return d.name+({top:">",wlan:"(wlan "+CL.ctx+")>",ap:"(ap "+CL.ctx+")>",sg:"(sg "+CL.ctx+")>",rt:"(rt "+CL.ctx+")>",zone:"(zone "+CL.ctx+")>"}[CL.mode]||">");
  return d.name+({exec:">",priv:"#",config:"(config)#",if:CL.ctx&&CL.ctx.length>1?"(config-if-range)#":/\./.test(CL.ctx)?"(config-subif)#":"(config-if)#",router:"(config-router)#",acl:"(config-"+(d.acls[CL.ctx]&&d.acls[CL.ctx].type==="std"?"std":"ext")+"-nacl)#",vlan:"(config-vlan)#",line:"(config-line)#",dhcp:"(dhcp-config)#",other:"(config-router)#"}[CL.mode])}
function clExec(raw){const d=CL.devs[CL.dev];let c=String(raw||"").trim();if(!c)return "";CL.note="";
  if(/^(\?|help)$/i.test(c))return clHelp(d);
  const lc=c.toLowerCase();
  if(d.kind==="ios"){if(/^end$/.test(lc)||lc==="\u001a"){if(CL.mode!=="exec")CL.mode="priv";return ""}
    if(/^(ex|exi|exit|qui|quit|logo|logou|logout)$/.test(lc)){CL.mode=CL.mode==="config"?"priv":CL.mode==="priv"||CL.mode==="exec"?"exec":"config";return ""}
    if(/^do\s+/.test(lc)&&!["exec","priv"].includes(CL.mode)){const save=CL.mode;CL.mode="priv";const r=clExec(c.replace(/^do\s+/i,""));CL.mode=save;return r}}
  else{if(/^(exit|end)$/.test(lc)){CL.mode="top";return ""}}
  /* modes that take any line: a show command or a global command still gets through */
  let m=null;if(d.kind==="ios"&&(CL.mode==="acl"&&!/^(no\s+)?(\d+(\s|$)|(p|pe|per|perm|permi|permit|den|deny|rem|rema|remar|remark)\b)/i.test(c)||CL.mode==="other")){const sv=CL.mode,sh=/^(sh|sho|show)\b/i.test(c),g=clMatch(clPats(d),sh?"priv":"config",c);if(sv==="acl"&&(!g||sh&&!clLax(sv))){CL.bad=0;return "% Invalid input: ACL entries start with permit or deny"}if(sh){if(!clLax(sv)){CL.bad=0;return "% Invalid input detected. Type ? to see what this mode accepts."}m=g}else if(g&&!g.amb)CL.mode="config"}
  const mode=CL.mode;m=m||clMatch(clPats(d),mode,c);
  if(!m&&d.kind!=="ios"&&CL.mode!=="top"){const g=clMatch(clPats(d),"top",c);if(g){CL.mode="top";m=g}}
  if(!m&&d.kind==="ios"&&!["exec","priv","config"].includes(CL.mode)){/* IOS falls back to global config for global commands typed in a sub-mode */const g=clMatch(clPats(d),"config",c);if(g&&!/^sh/i.test(c)){if(!g.amb)CL.mode="config";m=g}}
  if(!m){if(d.kind==="ios"&&CL.mode==="exec"&&/^conf/.test(lc))return "% Invalid input. You're in user EXEC mode: type 'enable' first.";if(d.kind==="ios"&&CL.mode==="priv"&&/^(int|vlan|ip |host|router|line|access|user|enable sec|crypto)/.test(lc))return "% Invalid input. Enter 'configure terminal' first.";
    return d.kind==="ios"&&rgDepth(d,lc.replace(/^no\s+/,"").split(/\s+/))>=lc.replace(/^no\s+/,"").split(/\s+/).length?`% Incomplete command. Type ${c} ? to see what comes next.`:"% Invalid input detected. Type ? to see what this mode accepts."}
  if(m.amb)return `% Ambiguous command: "${c}"`+(m.words&&(!CL.real||CL.tk)?`\n(More than one word fits there: ${m.words.join(", ")})`:"");const r=m.fn(d,m.args,m.neg);
  return [CL.note,r,d.kind==="ios"&&!CL.real&&!["exec","priv"].includes(mode)&&/^(show|write|copy) /.test(m.pat)?`(On a real device, put do in front of it here: do ${c})`:""].filter(Boolean).join("\n")}
function clHelp(d){const mode=CL.mode;const L=(d.kind==="ios"?CL_IOS:clPats(d)).filter(([md])=>md.split("|").includes(mode)||(md==="priv"&&mode!=="exec"&&d.kind==="ios")).map(([,p])=>p.replace(/\bN\b/g,"<number>").replace(/\bW\b/g,"<word>").replace(/\bIP\b/g,"A.B.C.D").replace(/\bIF\b/g,"<interface>").replace(/\bREST\b/g,"…"));
  return "Commands in this mode (keywords can be abbreviated, e.g. 'conf t', 'int gi0/3', 'sw mode acc'):\n  "+[...new Set(L)].slice(0,40).join("\n  ")+(d.kind==="ios"?"\n  exit, end, do <show command>, no <command>\nThis is a selection. Type a word and then ? to see everything that can follow it, for example: show ?":"\n  exit, no <command>")}
/* ---------- extensions: MORE CONFIG LABS (NAT/PAT, STP root, router-on-a-stick, FHRP) =================
   Extends the v33 IOS simulator: subinterfaces (Gi0/0.10) + encapsulation dot1Q, ip nat inside/outside + PAT,
   spanning-tree vlan priority/root, HSRP-style standby groups. New labs are pushed onto CL_LABS. */
{const _ifn=clIfName;clIfName=function(raw){const s=String(raw||"").toLowerCase().replace(/\s+/g,"");const m=s.match(/^(.*\d+\/\d+)\.(\d{1,4})$/);if(m){const b=_ifn(m[1]);return b&&/^Gi/.test(b)?b+"."+(+m[2]):null}return _ifn(raw)}}
function clStp(d,v){d.stp=d.stp||{};return d.stp[v]!=null?d.stp[v]:32768}
function clStpRoot(D,v){/* lowest priority, then lowest MAC wins */let best=null;for(const d of D){if(d.kind!=="ios"||!d.mac)continue;const p=clStp(d,v)+v;if(!best||p<best.p||(p===best.p&&d.mac<best.mac))best={p,mac:d.mac,name:d.name}}return best}
CL_IOS.push(
 ["if","encapsulation dot1q N",(d,a,neg)=>clEachIf(d,i=>{if(!i.sub)return "% 'encapsulation dot1Q' is set on a subinterface such as Gi0/0.10.";const v=+a[0];if(v<1||v>4094)return "% VLAN 1–4094";i.encap=neg?null:v})],
 ["if","ip nat inside",(d,a,neg)=>clEachIf(d,i=>{i.nat=neg?null:"inside"})],
 ["if","ip nat outside",(d,a,neg)=>clEachIf(d,i=>{i.nat=neg?null:"outside"})],
 ["config","ip nat inside source list W interface W overload",(d,a,neg)=>{if(neg){d.nat=null;return}const n=clIfName(a[1]);if(!n||!d.ifs[n])return "% Invalid interface";d.nat={list:a[0],ifn:n,overload:true}}],
 ["config","ip nat inside source list W interface W",(d,a,neg)=>{if(neg){d.nat=null;return}const n=clIfName(a[1]);if(!n||!d.ifs[n])return "% Invalid interface";d.nat={list:a[0],ifn:n,overload:false};return "% Note: without 'overload' (PAT) only one inside host at a time can use the interface address."}],
 ["config","spanning-tree vlan W priority N",(d,a,neg)=>{const vl=clVlist(a[0]);if(!vl)return "% Bad VLAN list";const p=+a[1];if(!neg&&(p%4096||p>61440))return "% Bridge priority must be 0–61440 in increments of 4096 (for example 4096, 24576, 28672)";d.stp=d.stp||{};vl.forEach(v=>{if(neg)delete d.stp[v];else d.stp[v]=p})}],
 ["config","spanning-tree vlan W root W",(d,a,neg)=>{const vl=clVlist(a[0]);if(!vl)return "% Bad VLAN list";const w=a[1].toLowerCase();if(!"primary".startsWith(w)&&!"secondary".startsWith(w))return "% Use 'root primary' or 'root secondary'";d.stp=d.stp||{};vl.forEach(v=>{if(neg)delete d.stp[v];else d.stp[v]="primary".startsWith(w)?24576:28672})}],
 ["if","standby N ip IP",(d,a,neg)=>clEachIf(d,i=>{i.hsrp=i.hsrp||{};const g=+a[0];if(neg){delete i.hsrp[g];return}if(a[1]===i.ip)return "% The virtual IP must not be the interface's own address.";i.hsrp[g]=Object.assign({pri:100,pre:false},i.hsrp[g]||{},{vip:a[1]})})],
 ["if","standby N priority N",(d,a,neg)=>clEachIf(d,i=>{i.hsrp=i.hsrp||{};const g=+a[0];i.hsrp[g]=Object.assign({pri:100,pre:false,vip:null},i.hsrp[g]||{});const p=+a[1];if(p>255)return "% Priority 0–255";i.hsrp[g].pri=neg?100:p})],
 ["if","standby N preempt",(d,a,neg)=>clEachIf(d,i=>{i.hsrp=i.hsrp||{};const g=+a[0];i.hsrp[g]=Object.assign({pri:100,pre:false,vip:null},i.hsrp[g]||{});i.hsrp[g].pre=!neg})],
);

const CL_KIND={ios:["net",d=>`Connected to ${d.name} console.`],wlc:["path",d=>`Wireless controller ${d.name}, a vendor-neutral command line.`],cloud:["cloud",()=>"Cloud network console, vendor-neutral."],dns:["list",()=>"DNS server console, vendor-neutral."]};
const tagText=t=>esc(t||"").replace(/ · /g,", ");
const clFirst=d=>d.kind==="ios"?(d.startMode||"exec"):"top";
/* a lab's devices, switched on and with their greeting */
function clOpen(L){const devs=L.init(),log={};devs.forEach((d,i)=>{if(d.ifs)for(const k in d.ifs)d.ifs[k].name=k;log[i]=[`${CL_KIND[d.kind][1](d)} Type ? for help.`]});
  return {L,devs,dev:0,mode:clFirst(devs[0]),ctx:null,at:{},log,hist:[],cmds:0,hint:-1,sol:false,done:false}}
function clStart(id){const L=CL_LABS.find(x=>x.id===id);if(!L)return labList();CL=clOpen(L);CL.real=!!(S.clReal||L.bf);CL.run0=clRunNow();clShow()}
function clChecks(){return CL.L.tasks.map(([t,f])=>{let ok=false;try{ok=!!f(CL.devs)}catch(e){ok=false}return [t,ok]})}
const clRunNow=()=>CL.devs.filter(d=>d.kind==="ios").map(d=>[d.name,iosRun(d)]);
const clChanged=()=>{const now=clRunNow();return diffHtml((CL.run0||[]).map(([n,a],i)=>[n,cfgDiff(a,now[i]?now[i][1]:a)]))};

/* ---------- the console ---------- */
/* the device tabs and the console of a lab (p "cl") or of an exam question (p "m") */
function clBox(p,C,go){const keep=CL;CL=C;try{return conHtml(p,{log:conLog(C.log[C.dev]||[]),prompt:clPrompt(),ph:"Type a command, ? for help",keys:clKeys(),
  head:C.devs.length>1?`<div class="lbtabs" role="tablist">${C.devs.map((d,i)=>`<button class="lbtab" role="tab" aria-selected="${i===C.dev}" onclick="${go}(${i})">${ic(CL_KIND[d.kind][0])}${esc(d.name)}</button>`).join("")}</div>`:`<div class="con-h"><span>${esc(C.devs[0].name)}</span></div>`})}finally{CL=keep}}
/* the keys under the console follow the mode you're in */
function clKeys(){const d=CL.devs[CL.dev],m=CL.mode;if(d.kind!=="ios")return m==="top"?[["show","show "]]:[["show","show "],["exit","exit",1]];
  return m==="exec"?[["enable","enable",1],["show","show "]]:m==="priv"?[["conf t","configure terminal",1],["show run","show running-config",1],["show","show "],["save","write memory",1]]:[["exit","exit",1],["end","end",1],["no","no "],["do show","do show "]]}
function clDraw(p,C){const keep=CL;CL=C;try{put(p+"term",conLog(C.log[C.dev]||[]));const e=document.getElementById(p+"prompt");if(e)e.textContent=clPrompt();put(p+"keys",conKeys(p,clKeys()))}finally{CL=keep}conDownTo(p)}
/* moves to another device and comes back to the mode you left it in */
function clGoTo(C,i){C.at[C.dev]=[C.mode,C.ctx];C.dev=i;[C.mode,C.ctx]=C.at[i]||[clFirst(C.devs[i]),null]}
function clSetDev(i,silent){CL.at={};CL.dev=i;CL.mode=clFirst(CL.devs[i]);CL.ctx=null;if(!silent)clPickDev(i)}
function clPickDev(i){if(i!==CL.dev)clGoTo(CL,i);put("clbox",clBox("cl",CL,"clPickDev"));conFocus("cl")}
/* runs one command on the device you're on and writes it to its log */
function clType(C,c){const keep=CL;CL=C;try{if(!/\?$/.test(c)){C.hist.push(c);C.cmds++}const p=clPrompt(),out=clExec(c);(C.log[C.dev]=C.log[C.dev]||[]).push(conLine(p,c,out));return out}finally{CL=keep}}
/* Tab finishes a keyword the way IOS does, after "do" and "no" too */
function clTab(C,line){const keep=CL;CL=C;const mode=C.mode;let l=line.replace(/^\s+/,""),head="";
  try{const d=C.devs[C.dev],ios=d.kind==="ios",sub=ios&&!["exec","priv"].includes(mode);
    if(sub&&/^do\s+/i.test(l)){head=/^do\s+/i.exec(l)[0];C.mode="priv"}else if(/^no\s+/i.test(l))head=/^no\s+/i.exec(l)[0];
    l=l.slice(head.length);const W=l.split(/\s+/),part=W.pop().toLowerCase(),opts=new Set();if(!part)return null;
    for(const [,pat] of rgPats(d)){const P=pat.split(" ");const f=clFit(P,W);if(f.i<W.length||P[f.k-1]==="REST")continue;const p=P[f.k];if(p&&!/^(N|W|IP|IF|REST)$/.test(p)&&p.startsWith(part))opts.add(p)}
    if(!W.length&&!head)(sub?["exit","end","do","no"]:["exit"]).forEach(x=>{if(x.startsWith(part))opts.add(x)});
    const L=[...opts].sort();if(!L.length)return null;const one=shared(L);
    return {line:head+W.concat(L.length===1?one+" ":one.length>part.length?one:part).join(" "),list:L.length>1&&one.length<=part.length?L:null}
  }finally{C.mode=mode;CL=keep}}
const clCon=(p,at,run)=>({hist:()=>at().hist,run,tab:l=>clTab(at(),l),ask:1,say(t){const C=at();(C.log[C.dev]=C.log[C.dev]||[]).push(`<span class="sub">${esc(t)}</span>`);clDraw(p,C)}});
CONS.cl=clCon("cl",()=>CL,c=>clCmd(c));

/* ---------- a lab on its own ----------
   Real-gear mode (always on for Break/Fix): nothing is checked until you hand it in. */
const clHow=()=>CL.done||CL.reveal?"all":CL.real?"hide":"live";
const clRules=L=>`<p class="note"><b>Real-gear rules.</b> No checkmarks while you work, and errors and <code>?</code> behave like on a real switch: try <code>show ?</code>. ${L.bf?"Run the show command that proves the fault before you change anything. When you close the ticket you explain the root cause in your own words.":"Prove your work with show commands, then hand it in."}</p>`;
function clShow(){const L=CL.L,ch=clChecks(),how=clHow(),bf=L.bf;
  labFrame({id:"cl",title:esc(L.title),obj:L.obj,tag:tagText(L.tag)+(CL.real&&!bf?", real gear":""),jobName:bf?"The ticket":"The job",count:labCount(ch,how),leds:reqLeds(ch,how),job:L.brief+(CL.real?clRules(L):""),tasks:reqHtml(ch,how),
   dev:`<div id="clbox">${clBox("cl",CL,"clPickDev")}</div>`,
   acts:labActs({over:[bf?"Another fault":"Start over",`clStart('${L.id}')`],sol:"clSolution()",hint:"clHint()",main:CL.real?[bf?"Close the ticket":"Hand it in","clVerify()"]:null})});
  conDownTo("cl")}
function clMarks(){const ch=clChecks(),how=clHow();put("cltasks",reqHtml(ch,how));put("clcount",labCount(ch,how));put("clleds",reqLeds(ch,how));return ch}
function clCmd(c){if(!CL||!String(c||"").trim())return "";const out=clType(CL,c);clDraw("cl",CL);jobFold("cl");const ch=clMarks();if(!CL.done&&!CL.real&&ch.every(x=>x[1]))clFinish();return out}
function clHint(){if(!CL||CL.done)return;const H=CL.L.hints;CL.hint=Math.min(H.length-1,CL.hint+1);put("clhint",hintCard(H,CL.hint));showPart("clhint")}
function clSolution(){if(!CL||CL.done)return;CL.sol=true;CL.play=CL.play||{steps:CL.L.solution.flatMap(([dev,cmds])=>cmds.map((c,k)=>[CL.devs[dev].name,c,"",dev,!k])),i:0};put("clhint",playHtml(CL.play,"clPlay"));showPart("clhint")}
/* the next command of the solution, or all that are left */
function clPlay(all){const P=CL&&CL.play;if(!P||CL.done)return;
  do{const [,c,,dev,first]=P.steps[P.i++];if(first){clSetDev(dev,true);put("clbox",clBox("cl",CL,"clPickDev"))}clCmd(c)}while(all&&P.i<P.steps.length&&!CL.done);
  if(!CL.done)put("clhint",playHtml(P,"clPlay")+(P.i>=P.steps.length&&CL.real?`<p class="note">Now press ${CL.L.bf?"Close the ticket":"Hand it in"}.</p>`:""))}
function clFinish(){if(CL.done||(CL.real&&!CL.verifying))return;const L=CL.L,f=L.bf?L.faults[L._f||0]:null,lk=f&&CL.real?rgLooked():null,ok=!lk||(!!CL.rc&&lk.proofed);
  if(!ok)CL.hint=Math.max(CL.hint,0);
  const clean=CL.real&&!CL.sol&&CL.hint<0&&!CL.reveal&&ok,stars=CL.sol?1:CL.hint>=0?2:3,prev=S.clab[L.id],diff=clChanged();let xp=prev?10:40;
  CL.done=true;if(!prev||stars>prev.stars)S.clab[L.id]={stars,cmds:CL.cmds};record(L.obj,true);
  if(clean){if(!S.clabReal[L.id])xp+=20;S.clabReal[L.id]=Date.now();if(Object.keys(S.clabReal).length>=5)award("baremetal");if(CL_BF.every(x=>S.clabReal[x.id]))award("breakfix")}
  if(stars===3&&Object.values(S.clab).filter(x=>x.stars===3).length>=5)award("cfgpro");
  markActive();emit("lab",{id:L.id});addXp(xp);save();hud();sfx(stars===3?"level":"ok");if(stars===3)confetti(110);
  clMarks();put("clhint","");
  const nx=CL_LABS.slice(CL_LABS.indexOf(L)+1).concat(CL_LABS).find(x=>!S.clab[x.id]&&!x.bf===!L.bf);
  labEnd("cl",lk?ticketReport({stars,clean,rc:CL.rc,picked:esc(CL.rcPicked||""),cause:esc(f.cause),look:{proofed:lk.proofed,any:lk.anyShow,proof:lk.proof},why:CL.why,model:cap(f.t)+".",self:["whySelf","clwhyself"],tries:CL.ver,xp,diff,about:L.wrap})
   :labDone({stars,xp,say:(clean?"Real-gear clear. ":CL.real?"Finished, but a real-gear clear needs no hints, no solution and no peek at the checks. ":"")+starsSay(stars),meta:plural(CL.cmds,"command"),diff,wrap:L.wrap}),[L.bf?"Another fault":"Do it again",`clStart('${L.id}')`],nx&&[L.bf?"Next ticket":"Next lab",`clStart('${nx.id}')`])}
const clHome=()=>labList();
if(CL_LABS.length)ACH.push(["cfgpro","Config Pro","Clear 5 Config Labs with 3 stars"]);

/* ---------- Config Labs inside a mock exam: a live console, graded when you submit ---------- */
function mkClPbq(L){const st=Object.assign(clOpen(L),{sol:true,done:true});
  return {pbq:true,lab:true,cl:true,mock:true,touched:false,key:"pbq_cl_"+L.id,s:{id:"cl_"+L.id,title:L.title},L,f:L._f,st,data:{rows:L.tasks.map(t=>({l:t[0]}))},d:domOf(L.obj),obj:L.obj,ans:[],prompt:L.title}}
const clQ=()=>{const q=R&&R.qs[R.i];return q&&q.cl&&!roundClosed()?q:null};
function mockClRun(c){const q=clQ();if(!q||!String(c||"").trim())return "";const out=clType(q.st,c);clDraw("m",q.st);taskTouched(q);return out}
function mockClDev(i){const q=clQ();if(!q)return;if(i!==q.st.dev)clGoTo(q.st,i);put("mbox",clBox("m",q.st,"mockClDev"));saveMock();conFocus("m")}
CONS.m=clCon("m",()=>R.qs[R.i].st,c=>mockClRun(c));
const clSolHtml=L=>L.solution.map(([dev,cmds],k,A)=>`${A.some(x=>x[0]!==A[0][0])?`<p class="note">On ${esc((L.devNames||[])[dev]||`device ${dev+1}`)}</p>`:""}${cmdBlock(cmds)}`).join("");
TASK.cl={
  tried:q=>!!q.touched,done:q=>!!q.touched,
  body:q=>taskBoard(q.L.brief,q.L.tasks,`<div id="mbox">${clBox("m",q.st,"mockClDev")}</div>`),
  grade(q){const keep=CL;CL=q.st;try{return taskRows(q,clChecks())}finally{CL=keep}},
  sol(q){q.L._f=q.f;q.L.devNames=q.st.devs.map(d=>d.name);return `<h3>One working solution</h3>${clSolHtml(q.L)}${q.L.wrap?`<div class="lesson">${q.L.wrap}</div>`:""}`},
  pack(q){const st=Object.assign({},q.st);delete st.L;return {t:"cl",lid:q.L.id,f:q.f,st,touched:!!q.touched}},
  unpack(o){const L=CL_LABS.find(x=>x.id===o.lid);if(!L||!o.st||!Array.isArray(o.st.devs))return null;const q=mkClPbq(L);q.st=Object.assign({at:{}},o.st,{L});q.f=o.f;q.touched=!!o.touched;return q},
  go:q=>`clStart('${q.L.id}')`,list:()=>CL_LABS,make:mkClPbq};
