/* =====================================================================
   CONFIG LAB — type real commands on simulated devices (moved from the Network+ game).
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

/* ---------- IOS command patterns. Tokens: keywords (prefix-matched), N number, W word, IP, REST (rest of line) ---------- */
const CL_IOS=[
 ["exec","enable",d=>{CL.mode="priv"}],
 ["priv","disable",d=>{CL.mode="exec"}],
 ["priv","configure terminal",d=>{CL.mode="config";return "Enter configuration commands, one per line.  End with CNTL/Z."}],
 ["priv","copy running-config startup-config",d=>{d.saved=true;return "Destination filename [startup-config]? \nBuilding configuration...\n[OK]"}],
 ["priv","write memory",d=>{d.saved=true;return "Building configuration...\n[OK]"}],
 ["priv","write",d=>{d.saved=true;return "Building configuration...\n[OK]"}],
 ["config","hostname W",(d,a)=>{d.name=a[0]}],
 ["config","vlan N",(d,a,neg)=>{const v=+a[0];if(v<1||v>4094)return "% Bad VLAN list";if(neg){delete d.vlans[v];return}if(!d.vlans[v])d.vlans[v]="VLAN"+String(v).padStart(4,"0");CL.mode="vlan";CL.ctx=v}],
 ["vlan","name W",(d,a)=>{d.vlans[CL.ctx]=a[0]}],
 ["config","interface range REST",(d,a)=>{const l=clIfRange(a[0]);if(!l||l.some(x=>!d.ifs[x]))return "% Invalid interface range";CL.mode="if";CL.ctx=l}],
 ["config","interface REST",(d,a,neg)=>{const n=clIfName(a[0]);if(!n)return "% Invalid interface type and number";
   if(!d.ifs[n]){if(/^(Vlan|Po|Lo)/.test(n))d.ifs[n]=clIf({name:n,mode:/^Po/.test(n)?"access":null,shut:false});else return "% Invalid interface "+n}CL.mode="if";CL.ctx=[n]}],
 ["config","ip routing",(d,a,neg)=>{d.iprouting=!neg}],
 ["config","ipv6 unicast-routing",(d,a,neg)=>{d.ip6routing=!neg}],
 ["config","ip route IP IP IP",(d,a,neg)=>clRoute(d,a,neg)],
 ["config","ip route IP IP IP N",(d,a,neg)=>clRoute(d,a,neg)],
 ["config","ipv6 route W W",(d,a,neg)=>{const k=a[0].toLowerCase(),nh=a[1].toLowerCase();d.r6=d.r6.filter(r=>r.net!==k);if(!neg)d.r6.push({net:k,nh})}],
 ["config","ip default-gateway IP",(d,a)=>{d.dgw=a[0]}],
 ["config","router ospf N",(d,a,neg)=>{if(neg){d.ospf=null;return}if(!d.ospf)d.ospf={pid:+a[0],nets:[],passive:[]};CL.mode="router"}],
 ["router","network IP IP area N",(d,a,neg)=>{const o=d.ospf,k=a[0]+" "+a[1];o.nets=o.nets.filter(n=>n.k!==k);if(!neg)o.nets.push({k,net:clIp(a[0]),wild:clIp(a[1]),area:+a[2]})}],
 ["router","passive-interface REST",(d,a,neg)=>{const n=clIfName(a[0]);if(!n||!d.ifs[n])return "% Invalid interface";const o=d.ospf;o.passive=o.passive.filter(x=>x!==n);if(!neg)o.passive.push(n)}],
 ["router","router-id IP",(d,a)=>{d.ospf.rid=a[0]}],
 ["config","ip access-list extended W",(d,a,neg)=>{if(neg){delete d.acls[a[0]];return}d.acls[a[0]]=d.acls[a[0]]||{type:"ext",aces:[]};CL.mode="acl";CL.ctx=a[0]}],
 ["config","ip access-list standard W",(d,a,neg)=>{if(neg){delete d.acls[a[0]];return}d.acls[a[0]]=d.acls[a[0]]||{type:"std",aces:[]};CL.mode="acl";CL.ctx=a[0]}],
 ["config","access-list N REST",(d,a,neg)=>{const n=a[0];if(neg){delete d.acls[n];return}const std=+n<100||(+n>=1300&&+n<2000);d.acls[n]=d.acls[n]||{type:std?"std":"ext",aces:[]};return clAce(d.acls[n],a[1])}],
 ["acl","REST",(d,a,neg)=>{const L=d.acls[CL.ctx];if(/^remark/.test(a[0]))return;if(neg){const k=a[0].replace(/^\d+\s+/,"");L.aces=L.aces.filter(x=>x.raw!==k&&String(x.seq)!==a[0].trim());return}return clAce(L,a[0])}],
 ["config","ip domain-name W",(d,a)=>{d.domain=a[0]}],
 ["config","ip domain name W",(d,a)=>{d.domain=a[0]}],
 ["config","crypto key generate rsa REST",(d,a)=>{if(!d.domain)return "% Please define a domain-name first.";const m=a[0].match(/modulus\s+(\d+)/);d.rsa=m?+m[1]:1024;d.ssh=true;return `The name for the keys will be: ${d.name}.${d.domain}\n% The key modulus size is ${d.rsa} bits\n% Generating ${d.rsa} bit RSA keys, keys will be non-exportable...[OK]\n*SSH-2.0 has been enabled`}],
 ["config","crypto key generate rsa",(d)=>{if(!d.domain)return "% Please define a domain-name first.";d.rsa=1024;d.ssh=true;return "How many bits in the modulus [1024]: (using 1024 — add 'modulus 2048' for a stronger key)\n[OK]"}],
 ["config","username W secret W",(d,a)=>{d.users[a[0]]="secret"}],
 ["config","username W privilege N secret W",(d,a)=>{d.users[a[0]]="secret"}],
 ["config","username W password W",(d,a)=>{d.users[a[0]]="password";return "% Warning: 'password' stores a weak, reversible password. Prefer 'secret'."}],
 ["config","enable secret W",(d,a,neg)=>{d.enableSecret=!neg}],
 ["config","enable password W",(d)=>{return "% 'enable password' is stored weakly. Use 'enable secret' instead."}],
 ["config","service password-encryption",(d,a,neg)=>{d.pwEnc=!neg}],
 ["config","line vty N N",(d)=>{CL.mode="line";CL.ctx="vty"}],
 ["config","line console N",(d)=>{CL.mode="line";CL.ctx="con"}],
 ["line","transport input W",(d,a)=>{if(CL.ctx!=="vty")return;const t=a[0].toLowerCase();if(!["ssh","telnet","all","none"].includes(t))return "% Invalid input: use ssh, telnet, all or none";d.vty.transport=t}],
 ["line","transport input ssh telnet",(d)=>{if(CL.ctx==="vty")d.vty.transport="all"}],
 ["line","login local",(d,a,neg)=>{if(CL.ctx==="vty")d.vty.login=neg?"":"local"}],
 ["line","login",(d,a,neg)=>{if(CL.ctx==="vty")d.vty.login=neg?"":"line"}],
 ["line","password W",(d)=>{}],
 ["line","exec-timeout N N",(d)=>{}],
 ["config","ip http server",(d,a,neg)=>{d.httpServer=!neg}],
 ["config","ip http secure-server",(d,a,neg)=>{d.httpsServer=!neg}],
 ["config","ip dhcp snooping",(d,a,neg)=>{d.snoop.on=!neg}],
 ["config","ip dhcp snooping vlan W",(d,a,neg)=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";d.snoop.vlans=neg?d.snoop.vlans.filter(v=>!l.includes(v)):[...new Set(d.snoop.vlans.concat(l))]}],
 ["config","ntp server IP",(d,a,neg)=>{d.ntp=neg?null:a[0]}],
 ["config","spanning-tree mode W",(d,a)=>{d.stpMode=a[0]}],
 ["if","description REST",(d,a,neg)=>clEachIf(d,i=>{i.desc=neg?"":a[0]})],
 ["if","shutdown",(d,a,neg)=>clEachIf(d,i=>{i.shut=!neg})],
 ["if","switchport mode access",(d,a)=>clEachIf(d,i=>{if(d.router)return "% Routed port: use 'switchport' only on switch ports";i.mode="access"})],
 ["if","switchport mode trunk",(d,a)=>clEachIf(d,i=>{if(d.router)return "% Routed port";i.mode="trunk"})],
 ["if","switchport access vlan N",(d,a,neg)=>clEachIf(d,i=>{const v=neg?1:+a[0];if(!d.vlans[v]){d.vlans[v]="VLAN"+String(v).padStart(4,"0");CL.note="% Access VLAN does not exist. Creating vlan "+v}i.vlan=v})],
 ["if","switchport trunk allowed vlan add W",(d,a)=>clEachIf(d,i=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";if(i.allowed==="all")return;i.allowed=[...new Set(i.allowed.concat(l))].sort((x,y)=>x-y)})],
 ["if","switchport trunk allowed vlan remove W",(d,a)=>clEachIf(d,i=>{const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";const cur=i.allowed==="all"?clVlist("1-4094"):i.allowed;i.allowed=cur.filter(v=>!l.includes(v))})],
 ["if","switchport trunk allowed vlan all",(d)=>clEachIf(d,i=>{i.allowed="all"})],
 ["if","switchport trunk allowed vlan W",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.allowed="all";return}const l=clVlist(a[0]);if(!l)return "% Bad VLAN list";i.allowed=l})],
 ["if","switchport trunk native vlan N",(d,a,neg)=>clEachIf(d,i=>{i.native=neg?1:+a[0]})],
 ["if","switchport trunk encapsulation dot1q",(d)=>{}],
 ["if","switchport port-security",(d,a,neg)=>clEachIf(d,i=>{if(!neg&&i.mode!=="access")return "Command rejected: "+i.name+" is not an access port (set 'switchport mode access' first).";i.ps.on=!neg})],
 ["if","switchport port-security maximum N",(d,a,neg)=>clEachIf(d,i=>{i.ps.max=neg?1:+a[0]})],
 ["if","switchport port-security violation W",(d,a)=>clEachIf(d,i=>{const v=a[0].toLowerCase();const m=["protect","restrict","shutdown"].find(x=>x.startsWith(v));if(!m)return "% Invalid input: protect, restrict or shutdown";i.ps.viol=m})],
 ["if","switchport port-security mac-address sticky",(d,a,neg)=>clEachIf(d,i=>{i.ps.sticky=!neg})],
 ["if","switchport",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.mode=null;i.routed=true}else{i.mode="access";i.routed=false}})],
 ["if","spanning-tree portfast",(d,a,neg)=>clEachIf(d,i=>{i.portfast=!neg})],
 ["if","spanning-tree bpduguard enable",(d,a,neg)=>clEachIf(d,i=>{i.bpduguard=!neg})],
 ["if","spanning-tree bpduguard disable",(d)=>clEachIf(d,i=>{i.bpduguard=false})],
 ["if","channel-group N mode W",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.cg=null;i.cgMode=null;return}const m=["active","passive","on","desirable","auto"].find(x=>x.startsWith(a[1].toLowerCase()));if(!m)return "% Invalid mode";i.cg=+a[0];i.cgMode=m;const po="Po"+a[0];if(!d.ifs[po])d.ifs[po]=clIf({name:po,mode:i.mode||"access"});return "Creating a port-channel interface Port-channel "+a[0]})],
 ["if","ip address IP IP",(d,a,neg)=>clEachIf(d,i=>{if(neg){i.ip=null;i.mask=null;return}if(!d.router&&!/^(Vlan|Lo)/.test(i.name)&&!i.routed)return "% IP addresses go on SVIs (interface vlan N) or routed ports ('no switchport') on a switch.";if(clMaskLen(a[1])<0)return "% Bad mask "+a[1];i.ip=a[0];i.mask=a[1]})],
 ["if","ipv6 address W",(d,a,neg)=>clEachIf(d,i=>{const v=a[0].toLowerCase();if(!/^[0-9a-f:]+\/\d{1,3}$/.test(v))return "% Invalid IPv6 prefix (example: 2001:db8:acad:10::1/64)";i.ipv6=i.ipv6.filter(x=>x!==v);if(!neg)i.ipv6.push(v)})],
 ["if","ipv6 enable",(d)=>{}],
 ["if","ip helper-address IP",(d,a,neg)=>clEachIf(d,i=>{i.helper=i.helper.filter(x=>x!==a[0]);if(!neg)i.helper.push(a[0])})],
 ["if","ip access-group W W",(d,a,neg)=>clEachIf(d,i=>{const dir=a[1].toLowerCase();if(dir!=="in"&&dir!=="out")return "% Use 'in' or 'out'";if(dir==="in")i.accIn=neg?null:a[0];else i.accOut=neg?null:a[0]})],
 ["if","ip dhcp snooping trust",(d,a,neg)=>clEachIf(d,i=>{i.trust=!neg})],
 ["if","speed W",(d)=>{}],["if","duplex W",(d)=>{}],
 ["config","logging host IP",(d,a,neg)=>{d.logHosts=(d.logHosts||[]).filter(x=>x!==a[0]);if(!neg)d.logHosts.push(a[0])}],
 ["config","logging IP",(d,a,neg)=>{d.logHosts=(d.logHosts||[]).filter(x=>x!==a[0]);if(!neg)d.logHosts.push(a[0])}],
 ["config","logging trap W",(d,a)=>{const L=["emergencies","alerts","critical","errors","warnings","notifications","informational","debugging"];const v=a[0].toLowerCase();const n=/^\d$/.test(v)?+v:L.findIndex(x=>x.startsWith(v));if(n<0||n>7)return "% Level 0-7 or a name (emergencies … debugging)";d.logTrap=n}],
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
 ["priv","show logging",d=>`Syslog logging: enabled\n    Trap logging: level ${["emergencies","alerts","critical","errors","warnings","notifications","informational","debugging"][d.logTrap==null?6:d.logTrap]}\n${(d.logHosts||[]).map(x=>"    Logging to "+x+" (udp port 514)").join("\n")||"    (no remote syslog hosts)"}`],
 ["priv","show snmp user",d=>Object.entries(d.snmpUsers||{}).map(([u,x])=>`User name: ${u}\nGroup-name: ${x.group}\nAuthentication Protocol: ${x.auth.toUpperCase()}\nPrivacy Protocol: ${x.priv?x.priv.toUpperCase():"None"}`).join("\n\n")||"(no SNMPv3 users)"],
 ["priv","show aaa servers",d=>(d.radius||[]).map(r=>`RADIUS: id 1, priority 1, host ${r.ip}, auth-port 1812, acct-port 1813, key ${r.key?"configured":"NOT SET"}`).join("\n")||"(no AAA servers)"],
 ["priv","show running-config",d=>clShowRun(d)],
 ["priv","show ip interface brief",d=>clShowIpBrief(d)],
 ["priv","show ipv6 interface brief",d=>Object.values(d.ifs).filter(i=>i.ipv6.length).map(i=>`${i.name.padEnd(11)}[${i.shut?"administratively down/down":"up/up"}]\n    ${i.ipv6.join("\n    ")}`).join("\n")||"(no IPv6 addresses configured)"],
 ["priv","show vlan brief",d=>clShowVlan(d)],
 ["priv","show interfaces trunk",d=>{const t=Object.values(d.ifs).filter(i=>i.mode==="trunk");if(!t.length)return "(no trunking ports)";return "Port        Mode   Encapsulation  Status     Native vlan\n"+t.map(i=>`${i.name.padEnd(12)}on     802.1q         trunking   ${i.native}`).join("\n")+"\n\nPort        Vlans allowed on trunk\n"+t.map(i=>`${i.name.padEnd(12)}${i.allowed==="all"?"1-4094":i.allowed.join(",")}`).join("\n")}],
 ["priv","show ip route",d=>clShowRoute(d)],
 ["priv","show ipv6 route",d=>(d.r6.length?d.r6.map(r=>`S   ${r.net} [1/0]\n     via ${r.nh}`).join("\n"):"")+"\n"+Object.values(d.ifs).flatMap(i=>i.ipv6.map(v=>`C   ${v.replace(/::?[0-9a-f]*\/(\d+)$/,"::/$1")}  [0/0]\n     via ${i.name}, directly connected`)).join("\n")],
 ["priv","show port-security",d=>{const p=Object.values(d.ifs).filter(i=>i.ps.on);return "Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action\n"+(p.map(i=>`${i.name.padEnd(13)}${String(i.ps.max).padEnd(15)}${(i.ps.sticky?"1":"0").padEnd(13)}0                  ${i.ps.viol[0].toUpperCase()+i.ps.viol.slice(1)}`).join("\n")||"(none)")}],
 ["priv","show access-lists",d=>Object.entries(d.acls).map(([n,L])=>`${L.type==="std"?"Standard":"Extended"} IP access list ${n}\n`+L.aces.map((x,j)=>`    ${(j+1)*10} ${x.raw}`).join("\n")).join("\n")||"(no access lists)"],
 ["priv","show etherchannel summary",d=>{const g={};Object.values(d.ifs).filter(i=>i.cg).forEach(i=>(g[i.cg]=g[i.cg]||[]).push(i));if(!Object.keys(g).length)return "(no port-channels)";return "Flags: P - bundled, s - suspended\nGroup  Port-channel  Protocol    Ports\n"+Object.entries(g).map(([n,l])=>`${n.padEnd(7)}Po${n}(SU)       ${l[0].cgMode==="on"?"-   ":l[0].cgMode==="active"||l[0].cgMode==="passive"?"LACP":"PAgP"}        ${l.map(i=>i.name+"(P)").join(" ")}`).join("\n")}],
 ["priv","show ip dhcp snooping",d=>`Switch DHCP snooping is ${d.snoop.on?"enabled":"disabled"}\nDHCP snooping is configured on following VLANs:\n${d.snoop.vlans.join(",")||"none"}\nInterface      Trusted\n`+Object.values(d.ifs).filter(i=>i.trust).map(i=>`${i.name.padEnd(15)}yes`).join("\n")],
 ["priv","show ip ospf interface brief",d=>{if(!d.ospf)return "%OSPF: Router process not running";return "Interface    PID   Area   IP Address/Mask    State\n"+Object.values(d.ifs).filter(i=>i.ip&&clOspfArea(d,i)!=null).map(i=>`${i.name.padEnd(13)}${String(d.ospf.pid).padEnd(6)}${String(clOspfArea(d,i)).padEnd(7)}${(i.ip+"/"+clMaskLen(i.mask)).padEnd(19)}${d.ospf.passive.includes(i.name)?"PASSIVE":i.shut?"DOWN":"DR"}`).join("\n")}],
 ["priv","show ssh",d=>d.ssh?`SSH Enabled - version 2.0 (RSA ${d.rsa} bits)\nvty transport input: ${d.vty.transport}, login: ${d.vty.login||"none"}`:"%SSH has not been enabled"],
];
function clEachIf(d,f){const msgs=[];for(const n of CL.ctx){const i=d.ifs[n];i.name=n;const r=f(i);if(r)msgs.push(r)}return [...new Set(msgs)].join("\n")}
function clRoute(d,a,neg){const net=clIp(a[0]),m=clMaskLen(a[1]);if(net==null||m<0||clIp(a[2])==null)return "% Invalid route: ip route NETWORK MASK NEXT-HOP";if(m<32&&(net&~(m?(0xFFFFFFFF<<(32-m))>>>0:0))>>>0)return "% Inconsistent address and mask";
  d.routes=d.routes.filter(r=>!(r.net===a[0]&&r.mask===a[1]));if(!neg)d.routes.push({net:a[0],mask:a[1],nh:a[2],ad:+a[3]||1})}
function clAddr(tok,i){/* returns [{net,wild}|any, nextIndex] */const t=tok[i];if(!t)return [null,i];if(t==="any")return [{net:0,wild:0xFFFFFFFF},i+1];
  if(t==="host"){const n=clIp(tok[i+1]);return n==null?[null,i]:[{net:n,wild:0},i+2]}const n=clIp(t);if(n==null)return [null,i];const w=clIp(tok[i+1]);if(w!=null&&/^0\./.test(tok[i+1]))return [{net:n,wild:w},i+2];return [{net:n,wild:0},i+1]}
function clAce(L,raw){let s=raw.trim().toLowerCase().replace(/\s+/g," ");let seq=null;const sm=s.match(/^(\d+) (.*)$/);if(sm){seq=+sm[1];s=sm[2]}const tok=s.split(" ");const act=tok[0];
  if(act!=="permit"&&act!=="deny")return "% Invalid input: start with permit or deny";let i=1,proto="ip";
  if(L.type==="ext"){proto=tok[1];if(!["ip","tcp","udp","icmp"].includes(proto))return "% Use ip, tcp, udp or icmp";i=2}
  const [src,j]=clAddr(tok,i);if(!src)return "% Invalid source (use any, host A.B.C.D, or A.B.C.D WILDCARD)";i=j;let dst={net:0,wild:0xFFFFFFFF},port=null;
  if(L.type==="ext"){const [d2,k]=clAddr(tok,i);if(!d2)return "% Invalid destination";dst=d2;i=k;if(tok[i]==="eq"){const p=tok[i+1];port=CL_PORTS[p]||+p;if(!port)return "% Invalid port";i+=2}}
  if(tok.slice(i).filter(x=>x!=="log").length)return "% Invalid input near '"+tok.slice(i).join(" ")+"'";
  const ace={act,proto,src,dst,port,raw:s,seq};if(seq!=null){L.aces=L.aces.filter(x=>x.seq!==seq);L.aces.push(ace);L.aces.sort((x,y)=>(x.seq||1e9)-(y.seq||1e9))}else L.aces.push(ace)}
function clAclEval(L,f){/* f={src,dst,proto,port}: returns 'permit'|'deny' */if(!L)return "permit";
  for(const x of L.aces){const ms=a=>((clIp(a.v)&~x[a.k].wild)>>>0)===((x[a.k].net&~x[a.k].wild)>>>0);
    if(!ms({v:f.src,k:"src"})||!ms({v:f.dst,k:"dst"}))continue;if(x.proto!=="ip"&&x.proto!==f.proto)continue;if(x.port!=null&&x.port!==f.port)continue;return x.act}return "deny"}
function clOspfArea(d,i){if(!d.ospf||!i.ip)return null;const ip=clIp(i.ip);for(const n of d.ospf.nets)if(((ip&~n.wild)>>>0)===((n.net&~n.wild)>>>0))return n.area;return null}
function clShowRun(d){const L=[`hostname ${d.name}`];if(d.enableSecret)L.push("enable secret 9 $9$hidden");Object.entries(d.users).forEach(([u,t])=>L.push(`username ${u} ${t==="secret"?"secret 9 $9$hidden":"password 0 ******"}`));
  if(d.domain)L.push("ip domain name "+d.domain);if(d.iprouting)L.push("ip routing");if(d.ip6routing)L.push("ipv6 unicast-routing");if(d.snoop.on)L.push("ip dhcp snooping");if(d.snoop.vlans.length)L.push("ip dhcp snooping vlan "+d.snoop.vlans.join(","));
  Object.entries(d.vlans).filter(([v])=>v!=="1").forEach(([v,n])=>L.push(`vlan ${v}\n name ${n}`));
  for(const i of Object.values(d.ifs)){const n=Object.keys(d.ifs).find(k=>d.ifs[k]===i);const s=[`interface ${n}`];if(i.desc)s.push(" description "+i.desc);
    if(i.mode==="access"&&!/^(Vlan|Lo)/.test(n)){s.push(" switchport mode access");if(i.vlan!==1)s.push(" switchport access vlan "+i.vlan)}
    if(i.mode==="trunk"){s.push(" switchport mode trunk");if(i.native!==1)s.push(" switchport trunk native vlan "+i.native);if(i.allowed!=="all")s.push(" switchport trunk allowed vlan "+i.allowed.join(","))}
    if(i.routed)s.push(" no switchport");if(i.ps.on){s.push(" switchport port-security");if(i.ps.max!==1)s.push(" switchport port-security maximum "+i.ps.max);if(i.ps.viol!=="shutdown")s.push(" switchport port-security violation "+i.ps.viol);if(i.ps.sticky)s.push(" switchport port-security mac-address sticky")}
    if(i.ip)s.push(` ip address ${i.ip} ${i.mask}`);i.ipv6.forEach(v=>s.push(" ipv6 address "+v));i.helper.forEach(h=>s.push(" ip helper-address "+h));if(i.accIn)s.push(` ip access-group ${i.accIn} in`);if(i.accOut)s.push(` ip access-group ${i.accOut} out`);
    if(i.flowIn)s.push(" ip flow ingress");if(i.cg)s.push(` channel-group ${i.cg} mode ${i.cgMode}`);if(i.trust)s.push(" ip dhcp snooping trust");if(i.portfast)s.push(" spanning-tree portfast");if(i.bpduguard)s.push(" spanning-tree bpduguard enable");if(i.shut)s.push(" shutdown");L.push(s.join("\n"))}
  if(d.ospf){L.push(`router ospf ${d.ospf.pid}`+d.ospf.passive.map(p=>"\n passive-interface "+p).join("")+d.ospf.nets.map(n=>`\n network ${n.k} area ${n.area}`).join(""))}
  d.routes.forEach(r=>L.push(`ip route ${r.net} ${r.mask} ${r.nh}${r.ad>1?" "+r.ad:""}`));d.r6.forEach(r=>L.push(`ipv6 route ${r.net} ${r.nh}`));
  Object.entries(d.acls).forEach(([n,A])=>L.push(/^\d+$/.test(n)?A.aces.map(x=>`access-list ${n} ${x.raw}`).join("\n"):`ip access-list ${A.type==="std"?"standard":"extended"} ${n}\n`+A.aces.map(x=>" "+x.raw).join("\n")));
  if(d.aaa)L.push("aaa new-model");Object.entries(d.authLogin||{}).forEach(([k,v])=>L.push(`aaa authentication login ${k} ${v}`));(d.radius||[]).forEach(r=>L.push(`radius-server host ${r.ip}${r.key?" key 7 ******":""}`));
  (d.logHosts||[]).forEach(x=>L.push("logging host "+x));if(d.logTrap!=null)L.push("logging trap "+d.logTrap);Object.entries(d.snmpComm||{}).forEach(([c,m])=>L.push(`snmp-server community ${c} ${m}`));Object.entries(d.snmpGroups||{}).forEach(([g,l])=>L.push(`snmp-server group ${g} v3 ${l}`));
  if(d.flowDst)L.push(`ip flow-export destination ${d.flowDst.ip} ${d.flowDst.port}`);if(d.ntp)L.push("ntp server "+d.ntp);
  if(!d.httpServer)L.push("no ip http server");L.push(`line vty 0 15\n${d.vty.acl?" access-class "+d.vty.acl+" in\n":""}${d.vty.login==="local"?" login local\n":""} transport input ${d.vty.transport}`);return "Building configuration...\n\n"+L.join("\n!\n")+"\n!\nend"}
function clShowIpBrief(d){return "Interface   IP-Address       OK? Method Status                 Protocol\n"+Object.entries(d.ifs).map(([n,i])=>`${n.padEnd(12)}${(i.ip||"unassigned").padEnd(17)}YES ${i.ip?"manual":"unset "} ${(i.shut?"administratively down":"up").padEnd(23)}${i.shut?"down":"up"}`).join("\n")}
function clShowVlan(d){return "VLAN Name                 Status    Ports\n"+Object.entries(d.vlans).map(([v,n])=>`${String(v).padEnd(5)}${String(n).padEnd(21)}active    ${Object.entries(d.ifs).filter(([k,i])=>i.mode==="access"&&!/^(Vlan|Po|Lo)/.test(k)&&!i.cg&&String(i.vlan)===String(v)).map(([k])=>k).join(", ")}`).join("\n")}
function clShowRoute(d){const L=["Codes: C - connected, S - static, O - OSPF, * - candidate default",""];const def=d.routes.find(r=>r.net==="0.0.0.0"&&r.mask==="0.0.0.0");L.push(def?`Gateway of last resort is ${def.nh} to network 0.0.0.0`:"Gateway of last resort is not set");L.push("");
  d.routes.forEach(r=>L.push(`${r.net==="0.0.0.0"?"S*":"S "}    ${r.net}/${clMaskLen(r.mask)} [${r.ad}/0] via ${r.nh}`));
  Object.entries(d.ifs).filter(([n,i])=>i.ip&&!i.shut).forEach(([n,i])=>{const m=clMaskLen(i.mask),net=(clIp(i.ip)&(m?(0xFFFFFFFF<<(32-m))>>>0:0))>>>0;L.push(`C     ${[net>>>24,net>>16&255,net>>8&255,net&255].join(".")}/${m} is directly connected, ${n}`)});
  return L.join("\n")}

/* ---------- generic matcher (prefix abbreviations, 'no' prefix, 'do' in config modes) ---------- */
function clMatch(pats,mode,input){let toks=input.trim().split(/\s+/);let neg=false;if(toks[0]==="no"){neg=true;toks=toks.slice(1)}
  const cands=[];for(const [md,pat,fn] of pats){const modes=md.split("|");const isShow=/^show /.test(pat);if(!modes.includes(mode)&&!isShow&&!(md==="priv"&&mode!=="exec"&&/^(write|copy)/.test(pat)))continue;
    const P=pat.split(" ");const args=[];let ok=true,exact=0,ti=0;
    for(let pi=0;pi<P.length;pi++){const p=P[pi];if(p==="REST"){const rest=toks.slice(ti).join(" ");if(!rest){ok=false;break}args.push(rest);ti=toks.length;break}
      const t=toks[ti];if(t==null){ok=false;break}
      if(p==="N"){if(!/^\d+$/.test(t)){ok=false;break}args.push(t)}else if(p==="IP"){if(clIp(t)==null){ok=false;break}args.push(t)}else if(p==="W"){args.push(t)}
      else{const tl=t.toLowerCase();if(!p.startsWith(tl)){ok=false;break}if(tl===p)exact++}ti++}
    if(ok&&ti===toks.length)cands.push({fn,args,exact,len:P.length,pat})}
  if(!cands.length)return null;cands.sort((a,b)=>b.exact-a.exact||a.len-b.len);
  const best=cands[0];const tie=cands.filter(c=>c.exact===best.exact&&c.len===best.len&&c.pat!==best.pat&&!/REST/.test(c.pat+best.pat));
  if(tie.length)return {amb:true};return {fn:best.fn,args:best.args,neg}}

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
let CL=null;
function clPats(d){return d.kind==="ios"?CL_IOS:d.kind==="wlc"?CL_WLC:d.kind==="cloud"?CL_CLOUD:CL_DNS}
function clPrompt(){const d=CL.devs[CL.dev];if(d.kind!=="ios")return d.name+({top:">",wlan:"(wlan "+CL.ctx+")>",ap:"(ap "+CL.ctx+")>",sg:"(sg "+CL.ctx+")>",rt:"(rt "+CL.ctx+")>",zone:"(zone "+CL.ctx+")>"}[CL.mode]||">");
  return d.name+({exec:">",priv:"#",config:"(config)#",if:CL.ctx&&CL.ctx.length>1?"(config-if-range)#":"(config-if)#",router:"(config-router)#",acl:"(config-"+(d.acls[CL.ctx]&&d.acls[CL.ctx].type==="std"?"std":"ext")+"-nacl)#",vlan:"(config-vlan)#",line:"(config-line)#"}[CL.mode])}
function clExec(raw){const d=CL.devs[CL.dev];let c=String(raw||"").trim();if(!c)return "";CL.note="";
  if(/^(\?|help)$/i.test(c))return clHelp(d);
  const lc=c.toLowerCase();
  if(d.kind==="ios"){if(/^end$/.test(lc)||lc==="\u001a"){if(CL.mode!=="exec")CL.mode="priv";return ""}
    if(/^exit$/.test(lc)){CL.mode={if:"config",router:"config",acl:"config",vlan:"config",line:"config",config:"priv",priv:"exec",exec:"exec"}[CL.mode];return ""}
    if(/^do\s+/.test(lc)&&!["exec","priv"].includes(CL.mode)){const save=CL.mode;CL.mode="priv";const r=clExec(c.replace(/^do\s+/i,""));CL.mode=save;return r}}
  else{if(/^(exit|end)$/.test(lc)){CL.mode="top";return ""}}
  if(d.kind==="ios"&&CL.mode==="acl"&&!/^(no\s+)?(\d+\s+)?(permit|deny|remark)\b/i.test(c)){const sv=CL.mode;CL.mode=/^(sh|show)\b/i.test(c)?"priv":"config";const g=clMatch(CL_IOS,CL.mode,c);if(!g){CL.mode=sv;return "% Invalid input: ACL entries start with permit or deny"}if(CL.mode==="priv")CL.mode=sv}
  const mode=CL.mode;let m=clMatch(clPats(d),mode,c);
  if(!m&&d.kind!=="ios"&&CL.mode!=="top"){const g=clMatch(clPats(d),"top",c);if(g){CL.mode="top";m=g}}
  if(!m&&d.kind==="ios"&&!["exec","priv","config"].includes(CL.mode)){/* IOS falls back to global config for global commands typed in a sub-mode */const g=clMatch(CL_IOS,"config",c);if(g&&!/show/.test(c)){CL.mode="config";m=g}}
  if(!m){if(d.kind==="ios"&&CL.mode==="exec"&&/^conf/.test(lc))return "% Invalid input. You're in user EXEC mode: type 'enable' first.";if(d.kind==="ios"&&CL.mode==="priv"&&/^(int|vlan|ip |host|router|line|access|user|enable sec|crypto)/.test(lc))return "% Invalid input. Enter 'configure terminal' first.";
    return "% Invalid input detected. Type ? to see what this mode accepts."}
  if(m.amb)return `% Ambiguous command: "${c}"`;const r=m.fn(d,m.args,m.neg);return [CL.note,r].filter(Boolean).join("\n")}
function clHelp(d){const mode=CL.mode;const L=clPats(d).filter(([md])=>md.split("|").includes(mode)||(md==="priv"&&mode!=="exec"&&d.kind==="ios")).map(([,p])=>p.replace(/\bN\b/g,"<number>").replace(/\bW\b/g,"<word>").replace(/\bIP\b/g,"A.B.C.D").replace(/\bREST\b/g,"…"));
  return "Commands in this mode (keywords can be abbreviated, e.g. 'conf t', 'int gi0/3', 'sw mode acc'):\n  "+[...new Set(L)].slice(0,40).join("\n  ")+(d.kind==="ios"?"\n  exit · end · do <show command> · no <command>":"\n  exit · no <command>")}
function clStart(id){const L=CL_LABS.find(x=>x.id===id);const devs=L.init();devs.forEach(d=>{if(d.ifs)for(const k in d.ifs)d.ifs[k].name=k});CL={L,devs,dev:0,mode:null,ctx:null,log:{},hist:[],hi:0,cmds:0,hint:-1,sol:false,done:false};
  CL.devs.forEach((d,i)=>{CL.log[i]=[`${d.kind==="ios"?"Connected to "+d.name+" console. Type ? for help.":d.kind==="wlc"?"Wireless controller "+d.name+" (vendor-neutral CLI). Type ? for help.":d.kind==="cloud"?"Cloud network console (vendor-neutral). Type ? for help.":"DNS server console (vendor-neutral). Type ? for help."}`]});clSetDev(0,true);clShow()}
function clSetDev(i,silent){CL.dev=i;const d=CL.devs[i];CL.mode=d.kind==="ios"?(d.startMode||"exec"):"top";CL.ctx=null;if(!silent)clShow()}
function clChecks(){return CL.L.tasks.map(([t,f])=>{let ok=false;try{ok=!!f(CL.devs)}catch(e){ok=false}return [t,ok]})}
function clShow(){window.scrollTo(0,0);const L=CL.L,ch=clChecks();
  app.innerHTML=`<div class="topline"><button class="back" onclick="clHome()">← Config Lab</button><span class="tag">Obj ${L.obj}</span><span class="tag">${L.tag}</span><span class="counter" id="clcount">${ch.filter(x=>x[1]).length}/${ch.length} done</span></div>
  <div class="ticket"><div class="h">TASK · ${L.title.toUpperCase()}</div>${L.brief}</div>
  ${CL.devs.length>1?`<div class="row" style="margin:0 0 6px">${CL.devs.map((d,i)=>`<button class="cldev ${i===CL.dev?"on":""}" onclick="clSetDev(${i})">${d.kind==="ios"?"🖥️":d.kind==="wlc"?"📶":d.kind==="cloud"?"☁️":"🗂️"} ${d.name}</button>`).join("")}</div>`:""}
  <div class="nlterm" id="clterm">${(CL.log[CL.dev]||[]).map(x=>`<div class="e">${x}</div>`).join("")}</div>
  <div class="nlin clin"><span class="mono" id="clprompt">${tEsc(clPrompt())}</span><input id="clcmd" class="ans" placeholder="type a command, ? for help" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="clKey(event)"><button class="btn" onclick="clCmd()">Run</button></div>
  <div class="card" id="cltasks">${clTasksHtml(ch)}</div>
  <div class="row"><button class="btn ghost" onclick="clHint()">💡 Hint</button><button class="btn ghost" onclick="clSolution()">📜 Show solution</button><button class="btn ghost" onclick="clStart('${L.id}')">↺ Reset lab</button></div>
  <div id="clhint"></div><div id="cldone"></div>`;keyHandler=null;clScroll()}
function clTasksHtml(ch){return `<h3 style="margin-top:0">✅ Tasks</h3>${ch.map(([t,ok])=>`<div class="cltask ${ok?"ok":""}">${ok?"✔":"○"} ${t}</div>`).join("")}`}
function clScroll(){const t=document.getElementById("clterm");if(t&&t.scrollHeight!=null)t.scrollTop=t.scrollHeight}
function clKey(e){const el=document.getElementById("clcmd");if(e.key==="Enter"){clCmd();return}
  if(e.key==="ArrowUp"&&CL.hist.length){CL.hi=Math.max(0,CL.hi-1);el.value=CL.hist[CL.hi]||"";e.preventDefault()}else if(e.key==="ArrowDown"&&CL.hist.length){CL.hi=Math.min(CL.hist.length,CL.hi+1);el.value=CL.hist[CL.hi]||""}}
function clCmd(c){const el=document.getElementById("clcmd");if(c==null){c=(el&&el.value||"");if(el)el.value=""}if(!String(c).trim())return;CL.hist.push(c);CL.hi=CL.hist.length;
  const p=clPrompt();const out=clExec(c);CL.cmds++;(CL.log[CL.dev]=CL.log[CL.dev]||[]).push(`<span class="pr">${tEsc(p)} ${tEsc(c)}</span>${out?"\n"+tEsc(out):""}`);
  const t=document.getElementById("clterm");if(t)t.innerHTML=CL.log[CL.dev].map(x=>`<div class="e">${x}</div>`).join("");const pr=document.getElementById("clprompt");if(pr)pr.textContent=clPrompt();
  const ch=clChecks();const tk=document.getElementById("cltasks");if(tk)tk.innerHTML=clTasksHtml(ch);const cc=document.getElementById("clcount");if(cc)cc.textContent=`${ch.filter(x=>x[1]).length}/${ch.length} done`;
  clScroll();if(el&&el.focus)el.focus();if(!CL.done&&ch.every(x=>x[1]))clFinish();return out}
function clHint(){const H=CL.L.hints;CL.hint=Math.min(H.length-1,CL.hint+1);const e=document.getElementById("clhint");if(e)e.innerHTML=`<div class="fb"><b class="v">Hint ${CL.hint+1}/${H.length}</b>${H.slice(0,CL.hint+1).map(h=>`<div>• ${h}</div>`).join("")}</div>`}
function clSolution(){CL.sol=true;const e=document.getElementById("clhint");if(e)e.innerHTML=`<div class="fb"><b class="v">One working solution</b>${CL.L.solution.map(([dev,cmds])=>`<div class="sub" style="margin:6px 0 2px">On ${CL.devs[dev].name}:</div><pre class="mono" style="white-space:pre-wrap;margin:0">${cmds.map(tEsc).join("\n")}</pre>`).join("")}<p class="sub" style="font-size:12px">Type it yourself; reading isn't the same as doing. Other correct answers count too.</p></div>`}
function clFinish(){CL.done=true;const L=CL.L,stars=CL.sol?1:CL.hint>=0?2:3,prev=S.clab[L.id],first=!prev;const xp=first?40:10;markActive();addXp(xp);record(L.obj,true);
  if(!prev||stars>prev.stars)S.clab[L.id]={stars,cmds:CL.cmds};qev("case");if(stars===3&&Object.values(S.clab).filter(x=>x.stars===3).length>=5)award("cfgpro");save();hud();if(stars===3){sfx("level");confetti(120)}else sfx("ok");
  const e=document.getElementById("cldone");if(e)e.innerHTML=`<div class="card" style="text-align:center;margin-top:14px"><p class="sub">Lab complete · ${L.title}</p><div class="big">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div>
   <p>${stars===3?"Lab complete with no hints and no solution. Mix in practice questions on this objective to lock it in.":stars===2?"Done with a hint. Replay it without one for 3 stars.":"Done with the solution shown. Replay it from memory for 3 stars."}</p><p class="mono">+${xp} XP · ${CL.cmds} commands</p>
   <div class="lesson" style="text-align:left">${L.wrap}</div>
   <div class="row" style="justify-content:center"><button class="btn" onclick="clHome()">More config labs</button><button class="btn ghost" onclick="clStart('${L.id}')">Replay</button></div></div>`}
function clHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);const groups=[["Routing & switching",["2.1","2.2"]],["Security",["4.1","4.2","4.3"]],["Wireless",["2.3"]],["Services & cloud",["1.3","1.8","3.4"]],["Management & monitoring",["3.2","3.5"]]];
  app.innerHTML=`<div class="topline"><button class="back" onclick="labsHub()">← Labs</button></div><h1>⌨️ Config Lab</h1>
  <p class="sub">Type real commands to build or fix a configuration. The task list ticks off live as each requirement is met. Switches and routers use Cisco IOS-style commands (abbreviations like <code>conf t</code> and <code>int gi0/3</code> work). The wireless, cloud and DNS consoles use simple vendor-neutral commands. Type <code>?</code> any time.</p>
  ${groups.map(([g,objs])=>{const l=CL_LABS.filter(x=>objs.includes(x.obj));return `<h2>${g}</h2><div class="slist">${l.map(x=>{const b=S.clab[x.id];return `<button class="scen" onclick="clStart('${x.id}')"><div><div class="t">${x.title} <span class="tag">Obj ${x.obj}</span></div><div class="d">${x.tag}</div></div><span class="badge ${b?"done":""}">${b?"★".repeat(b.stars)+"☆".repeat(3-b.stars):"new"}</span></button>`}).join("")}</div>`}).join("")}`}


/* ---------- extensions: MORE CONFIG LABS (NAT/PAT, STP root, router-on-a-stick, FHRP) =================
   Extends the v33 IOS simulator: subinterfaces (Gi0/0.10) + encapsulation dot1Q, ip nat inside/outside + PAT,
   spanning-tree vlan priority/root, HSRP-style standby groups. New labs are pushed onto CL_LABS. */
{const _ifn=clIfName;clIfName=function(raw){const s=String(raw||"").toLowerCase().replace(/\s+/g,"");const m=s.match(/^(.*\d+\/\d+)\.(\d{1,4})$/);if(m){const b=_ifn(m[1]);return b&&/^Gi/.test(b)?b+"."+(+m[2]):null}return _ifn(raw)}}
{const ent=CL_IOS.find(e=>e[0]==="config"&&e[1]==="interface REST");const f0=ent[2];
  ent[2]=(d,a,neg)=>{const n=clIfName(a[0]);if(n&&/\./.test(n)){const par=n.split(".")[0];if(!d.ifs[par])return "% Invalid interface "+par;if(!d.router)return "% Subinterfaces need a router (or a routed port).";
    if(neg){delete d.ifs[n];return}if(!d.ifs[n])d.ifs[n]=clIf({shut:false,sub:true});CL.mode="if";CL.ctx=[n];return}return f0(d,a,neg)}}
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
 ["priv","show ip nat translations",d=>{const n=d.nat,acl=n&&d.acls[n.list],out=n&&d.ifs[n.ifn];const ins=Object.entries(d.ifs).find(([k,i])=>i.nat==="inside");
   if(!n||!acl||!out||out.nat!=="outside"||!ins||!out.ip)return "(no translations: check the NAT rule, the ACL and ip nat inside/outside on both interfaces)";
   const hosts=["192.168.10.21","192.168.10.35","192.168.10.48"].filter(h=>clAclEval(acl,{src:h,dst:"8.8.8.8",proto:"ip",port:null})==="permit");if(!hosts.length)return "(no translations: the ACL doesn't permit the LAN)";
   const use=n.overload?hosts:hosts.slice(0,1);return "Pro Inside global          Inside local          Outside global\n"+use.map((h,k)=>`tcp ${(out.ip+":"+(1024+k*7)).padEnd(22)}${(h+":"+(51200+k*311)).padEnd(22)}142.250.72.14:443`).join("\n")+(n.overload?"":"\n% Other inside hosts are waiting: no overload configured.")}],
 ["priv","show spanning-tree vlan N",(d,a)=>{const v=+a[0];const D=CL.devs;const me=clStp(d,v)+v,mac=d.mac||"001a.2b3c.4d00",r=clStpRoot(D,v)||{p:me,mac,name:d.name};return `VLAN${String(v).padStart(4,"0")}\n  Root ID    Priority    ${r.p}\n             Address     ${r.mac}\n${r.name===d.name?"             This bridge is the root\n":"             (root is "+r.name+")\n"}  Bridge ID  Priority    ${me}  (priority ${clStp(d,v)} sys-id-ext ${v})\n             Address     ${mac}`}],
 ["priv","show standby brief",d=>{const L=["Interface   Grp  Pri P State    Active          Standby         Virtual IP"];const D=CL.devs;
   for(const [n,i] of Object.entries(d.ifs))for(const [g,h] of Object.entries(i.hsrp||{})){const peers=D.flatMap(x=>Object.values(x.ifs).filter(j=>j.hsrp&&j.hsrp[g]&&j.hsrp[g].vip===h.vip).map(j=>({x,j,pri:j.hsrp[g].pri,ip:j.ip})));
     peers.sort((p,q)=>q.pri-p.pri||clIp(q.ip)-clIp(p.ip));const act=peers[0],sb=peers[1];const st=act&&act.j===i?"Active":"Standby";
     L.push(`${n.padEnd(12)}${String(g).padEnd(5)}${String(h.pri).padEnd(4)}${h.pre?"P":" "} ${st.padEnd(9)}${(st==="Active"?"local":act?act.ip:"unknown").padEnd(16)}${(st==="Standby"?"local":sb?sb.ip:"unknown").padEnd(16)}${h.vip||"unknown"}`)}
   return L.length>1?L.join("\n"):"(no standby groups configured)"}]
);
{const _run=clShowRun;clShowRun=function(d){let s=_run(d);for(const [n,i] of Object.entries(d.ifs)){const x=[];if(i.encap)x.push(" encapsulation dot1Q "+i.encap);if(i.nat)x.push(" ip nat "+i.nat);for(const [g,h] of Object.entries(i.hsrp||{})){if(h.vip)x.push(` standby ${g} ip ${h.vip}`);if(h.pri!==100)x.push(` standby ${g} priority ${h.pri}`);if(h.pre)x.push(` standby ${g} preempt`)}
    if(!x.length)continue;const re=new RegExp("^interface "+n.replace(/[./]/g,"\\$&")+"$","m");if(re.test(s))s=s.replace(re,m=>m+"\n"+x.join("\n"));else s+=`\ninterface ${n}\n`+x.join("\n")}
  const g=[];if(d.nat)g.push(`ip nat inside source list ${d.nat.list} interface ${d.nat.ifn}${d.nat.overload?" overload":""}`);for(const [v,p] of Object.entries(d.stp||{}))g.push(`spanning-tree vlan ${v} priority ${p}`);if(!g.length)return s;return /\nend\s*$/.test(s)?s.replace(/\nend\s*$/,"\n"+g.join("\n")+"\n!\nend"):s+"\n"+g.join("\n")}}

/* ---------- engine glue: state, achievement, labs hub, study pages ---------- */
{const _f=fresh;fresh=function(){return Object.assign(_f(),{clab:{}})};if(!S.clab)S.clab={};}
if(CL_LABS.length){ACH.push(["cfgpro","Config Pro","Clear 5 Config Labs with 3 stars"]);
  const _so=studyObj;studyObj=function(o){_so(o);const l=CL_LABS.filter(x=>x.obj===o);if(l.length)app.innerHTML+=`<h2>⌨️ Config Labs for ${o}</h2><div class="row">${l.map(x=>`<button class="btn ghost" onclick="clStart('${x.id}')">⌨️ ${esc(x.title)}${S.clab[x.id]?" "+"★".repeat(S.clab[x.id].stars):""}</button>`).join("")}</div>`}}

/* ---------- Config Labs as mock-exam PBQs: a live terminal inside the exam, graded on submit ---------- */
function mkClPbq(L){const devs=L.init();devs.forEach(d=>{if(d.ifs)for(const k in d.ifs)d.ifs[k].name=k});
  const st={L,devs,dev:0,mode:devs[0].kind==="ios"?(devs[0].startMode||"exec"):"top",ctx:null,log:{},hist:[],hi:0,cmds:0,hint:-1,sol:true,done:true};
  devs.forEach((d,i)=>{st.log[i]=[`${d.kind==="ios"?"Connected to "+d.name+" console.":d.kind==="wlc"?"Wireless controller "+d.name+".":d.kind==="cloud"?"Cloud network console.":"DNS server console."} Type ? for help.`]});
  return {pbq:true,lab:true,cl:true,mock:true,touched:false,key:"pbq_cl_"+L.id,s:{id:"cl_"+L.id,title:"Config Lab: "+L.title},L,st,data:{rows:L.tasks.map(t=>({l:t[0]}))},d:domOf(L.obj),obj:L.obj,ans:[],prompt:L.title}}
function mockClRun(c){if(roundClosed())return "";const q=R&&R.qs[R.i];if(!q||!q.cl)return "";const el=document.getElementById("mcmd");if(c==null){c=el&&el.value||"";if(el)el.value=""}if(!String(c).trim())return "";
  const keep=CL;CL=q.st;let out="";try{const p=clPrompt();out=clExec(c);q.st.cmds++;q.touched=true;q.st.hist.push(c);q.st.hi=q.st.hist.length;(q.st.log[q.st.dev]=q.st.log[q.st.dev]||[]).push(`<span class="pr">${tEsc(p)} ${tEsc(c)}</span>${out?"\n"+tEsc(out):""}`);
    const t=document.getElementById("mterm");if(t){t.innerHTML=q.st.log[q.st.dev].map(x=>`<div class="e">${x}</div>`).join("");if(t.scrollHeight!=null)t.scrollTop=t.scrollHeight}
    const pr=document.getElementById("mprompt");if(pr)pr.textContent=clPrompt()}finally{CL=keep}
  const ti=document.getElementById("topinfo");if(ti){ti.innerHTML=navTop();tickExam()}if(typeof saveMock==="function")saveMock();if(el&&el.focus)el.focus();return out}
function mockClKey(e){const q=R&&R.qs[R.i];if(!q||!q.cl)return;if(e.key==="Enter"){mockClRun();return}const el=document.getElementById("mcmd"),s=q.st;
  if(e.key==="ArrowUp"&&s.hist.length){s.hi=Math.max(0,s.hi-1);el.value=s.hist[s.hi]||"";e.preventDefault&&e.preventDefault()}else if(e.key==="ArrowDown"&&s.hist.length){s.hi=Math.min(s.hist.length,s.hi+1);el.value=s.hist[s.hi]||""}}
function mockClDev(i){if(roundClosed())return;const q=R&&R.qs[R.i];if(!q||!q.cl)return;const d=q.st.devs[i];q.st.dev=i;q.st.mode=d.kind==="ios"?(d.startMode||"exec"):"top";q.st.ctx=null;if(typeof saveMock==="function")saveMock();showNavQ()}
function mockClPrompt(q){const keep=CL;CL=q.st;try{return clPrompt()}finally{CL=keep}}
{const _b=labPbqBody;labPbqBody=function(q){if(!q.cl)return _b(q);const s=q.st;
  return `<div class="prompt"><b>Configuration task.</b> ${q.L.brief}</div>
  <div class="card" style="padding:10px 14px"><b>Requirements</b> <span class="sub" style="font-size:12px">(graded when you submit, one point per requirement)</span>${q.L.tasks.map(t=>`<div class="cltask">○ ${t[0]}</div>`).join("")}</div>
  ${s.devs.length>1?`<div class="row" style="margin:0 0 6px">${s.devs.map((d,i)=>`<button class="cldev ${i===s.dev?"on":""}" onclick="mockClDev(${i})">${d.name}</button>`).join("")}</div>`:""}
  <div class="nlterm" id="mterm" style="height:230px">${(s.log[s.dev]||[]).map(x=>`<div class="e">${x}</div>`).join("")}</div>
  <div class="nlin clin"><span class="mono" id="mprompt">${tEsc(mockClPrompt(q))}</span><input id="mcmd" class="ans" placeholder="type a command, ? for help" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="mockClKey(event)"><button class="btn" onclick="mockClRun()">Run</button></div>`}}
{const _g=labPbqGrade;labPbqGrade=function(q){if(!q.cl)return _g(q);const keep=CL;CL=q.st;let res;try{res=clChecks()}finally{CL=keep}
  let ok=0;q.rowRes=res.map(([t,good])=>{if(good)ok++;record(q.obj,good);return {l:t,good,mine:good?"done":"not met",ans:"see the solution below"}});
  q.credit=ok/res.length;q.ok=q.credit===1;q.answered=true;q.pick=[];R.xp+=ok*5;return q.credit}}
{const _s=labSolHtml;labSolHtml=function(L){if(!CL_LABS.includes(L))return _s(L);return `<div class="sub" style="margin-top:6px">One working solution:</div>${L.solution.map(([dev,cmds])=>`<pre class="mono" style="white-space:pre-wrap;margin:4px 0">${cmds.map(tEsc).join("\n")}</pre>`).join("")}`}}
{const _st=startLab;startLab=function(id){if(!labById(id)&&CL_LABS.some(x=>x.id===id))return clStart(id);return _st(id)}}
{const _sr=startRound;startRound=function(kind,arg){const r=_sr(kind,arg);
  if(kind==="mock"&&R&&CL_LABS.length&&!(EXAM.labs||[]).length){const pb=R.qs.filter(q=>q.pbq&&!q.lab);const cand=shuffle(pb.filter(p=>CL_LABS.some(L=>domOf(L.obj)===p.d)));
    if(cand.length){const p=cand[0];R.qs[R.qs.indexOf(p)]=mkClPbq(pick(CL_LABS.filter(L=>domOf(L.obj)===p.d)));if(typeof showQ==="function")showQ()}}return r}}
