/* =====================================================================
   NETWORK LAB — troubleshooting tickets with a clickable topology and a
   simulated terminal on the user's PC (moved from the Network+ game).
   Tickets live in EXAM.nlabs; each one is a set of fault flags.
   ===================================================================== */
/* ---------- NETWORK LAB: clickable topology + a terminal on the user's PC ---------- */
const NLN={pcIp:"192.168.10.25",gw:"192.168.10.1",dns:"192.168.10.5",mac:"3C-52-82-1A-77-0E",hosts:{"192.168.10.1":"00-1a-2b-3c-4d-01","192.168.10.5":"00-1a-2b-3c-4d-05","192.168.10.20":"00-1a-2b-3c-4d-14"},
  names:{"www.example.com":"198.51.100.80","fileserver":"192.168.10.20","fileserver.corp.local":"192.168.10.20","srv1":"192.168.10.5","srv1.corp.local":"192.168.10.5"}};
const NL_SCEN=EXAM.nlabs||[];
let NL=null;
function nlState(s){const st=Object.assign({ip:NLN.pcIp,gw:NLN.gw,dns:NLN.dns},s.st);if(st.apipa){st.ip="169.254.71.12";st.gw="";}
  if(st.rogue){st.ip="192.168.0.57";st.gw="192.168.0.1";st.dns="192.168.0.1";st.dhcpSrv="192.168.0.1"}
  st.gwOk=!st.apipa&&st.gw===NLN.gw;st.dnsOk=!st.apipa&&st.dns===NLN.dns;return st}
function nlHome(){stopTimer();keyHandler=null;window.scrollTo(0,0);
  app.innerHTML=`<div class="topline"><button class="back" onclick="labsHub()">← Labs</button></div><h1>🖧 Network Lab</h1>
  <p class="sub">Real troubleshooting: read the ticket, click devices to inspect them, type commands on the user's PC, then diagnose the fault and pick the fix. Fewer probes = more stars.</p>
  <div class="slist" style="margin-top:16px">${NL_SCEN.map((s,i)=>{const b=S.nlab[s.id];return `<button class="scen" onclick="nlStart(${i})"><div><div class="t">${s.title} <span class="tag">Obj ${s.obj}</span></div><div class="d">${s.tag}</div></div>
   <span class="badge ${b?"done":""}">${b?"★".repeat(b.stars)+"☆".repeat(3-b.stars):"new"}</span></button>`}).join("")}</div>`}
function nlStart(i){const s=NL_SCEN[i];NL={i,s,st:nlState(s),probes:0,log:[`Microsoft Windows [Version 10.0.22631]\nType <b>help</b> for the commands you can use. Click a device in the diagram to inspect it.`],stage:"fault",ft:0,xt:0,fo:shuffle(s.fault.map((o,k)=>k)),xo:shuffle(s.fix.map((o,k)=>k)),done:false,hist:[],hi:0};nlShow()}
function nlTopo(){const n=(id,x,y,ic,l,ip)=>`<g class="nln" onclick="nlDev('${id}')" tabindex="0"><rect x="${x-52}" y="${y-30}" width="104" height="60" rx="10"/><text x="${x}" y="${y-6}" class="nic">${ic}</text><text x="${x}" y="${y+11}" class="nll">${l}</text><text x="${x}" y="${y+24}" class="nlip">${ip}</text></g>`;
  return `<svg viewBox="0 0 680 220" class="nltopo" role="img" aria-label="Network diagram">
   <line x1="80" y1="60" x2="250" y2="60"/><line x1="250" y1="60" x2="430" y2="60"/><line x1="430" y1="60" x2="600" y2="60"/><line x1="250" y1="60" x2="250" y2="165"/>
   <text x="165" y="52" class="nlport">Gi0/5</text><text x="340" y="52" class="nlport">Gi0/1 · Gi0/0</text><text x="515" y="52" class="nlport">Gi0/1 → ISP</text>
   ${n("pc",80,60,"💻","User PC",NL.st.apipa?"DHCP":NL.st.ip)}${n("sw1",250,60,"🔀","SW1","VLAN 10")}${n("r1",430,60,"🛜","R1","192.168.10.1")}${n("isp",600,60,"☁️","ISP / Internet","203.0.113.1")}${n("srv",250,165,"🗄️","SRV1 DHCP/DNS","192.168.10.5")}</svg>`}
function nlShow(){window.scrollTo(0,0);const s=NL.s;
  app.innerHTML=`<div class="topline"><button class="back" onclick="nlHome()">← Network Lab</button><span class="tag">Obj ${s.obj}</span><span class="tag">${s.tag}</span><span class="counter" id="nlprobes">Probes: ${NL.probes}</span></div>
  <div class="ticket"><div class="h">TICKET · ${s.title.toUpperCase()}</div>${s.ticket}</div>${nlTopo()}
  <div class="nlterm" id="nlterm">${NL.log.map(x=>`<div class="e">${x}</div>`).join("")}</div>
  <div class="nlin"><span class="mono">C:\\&gt;</span><input id="nlcmd" class="ans" placeholder="type a command, e.g. ipconfig /all" autocomplete="off" spellcheck="false" onkeydown="nlKey(event)"><button class="btn" onclick="nlCmd()">Run</button></div>
  <div class="nlquick">${["ipconfig /all","ping 192.168.10.1","ping 8.8.8.8","ping www.example.com","nslookup www.example.com","tracert 8.8.8.8","arp -a","curl https://www.example.com"].map(c=>`<button class="toggle" onclick="nlCmd('${c}')">${c}</button>`).join("")}</div>
  <div id="nldiag">${nlDiag()}</div>`;
  keyHandler=null;nlScroll()}
function nlScroll(){const t=document.getElementById("nlterm");if(t&&t.scrollHeight!=null)t.scrollTop=t.scrollHeight}
function nlKey(e){const el=document.getElementById("nlcmd");if(e.key==="Enter"){nlCmd();return}
  if(e.key==="ArrowUp"&&NL.hist.length){NL.hi=Math.max(0,NL.hi-1);el.value=NL.hist[NL.hi]||"";e.preventDefault()}else if(e.key==="ArrowDown"&&NL.hist.length){NL.hi=Math.min(NL.hist.length,NL.hi+1);el.value=NL.hist[NL.hi]||""}}
function nlPush(cmd,out){NL.log.push(`<span class="pr">${cmd}</span>\n${tEsc(out)}`);NL.probes++;const t=document.getElementById("nlterm");
  if(t)t.innerHTML=NL.log.map(x=>`<div class="e">${x}</div>`).join("");const p=document.getElementById("nlprobes");if(p)p.textContent="Probes: "+NL.probes;nlScroll()}
function nlCmd(c){const el=document.getElementById("nlcmd");if(c==null){c=(el&&el.value||"").trim();if(el)el.value=""}if(!c)return;NL.hist.push(c);NL.hi=NL.hist.length;
  const out=nlRun(c);if(out==="__clear__"){NL.log=[];nlPush("C:\\> cls","");NL.probes--;return}nlPush("C:\\> "+tEsc(c),out);if(el&&el.focus)el.focus()}
function nlDev(id){nlPush(`🔎 ${({pc:"User PC",sw1:"SW1",r1:"R1",isp:"ISP",srv:"SRV1"})[id]}`,nlDevOut(id))}
function nlResolve(name,st){name=name.toLowerCase();if(/^\d+\.\d+\.\d+\.\d+$/.test(name))return {ip:name};if(!st.dnsOk)return {err:"dns"};
  const ip=st.noRecord&&/^fileserver/.test(name)?null:NLN.names[name];if(!ip)return {err:"nx"};if(st.noDefault&&!/^192\.168\./.test(ip))return {err:"servfail"};return {ip}}
function nlLocal(ip){return /^192\.168\.10\.\d+$/.test(ip)}
function nlExists(ip){return ip===NLN.pcIp||!!NLN.hosts[ip]}
function nlPing(ip,st,name,size,df){size=size||32;const tgt=name?`${name} [${ip}]`:ip,hdr=`Pinging ${tgt} with 32 bytes of data:`;const rep=(t,ttl)=>`Reply from ${ip}: bytes=32 time${t<1?"<1":"="+t}ms TTL=${ttl}`;
  const stats=(r,l)=>`\n\nPing statistics for ${ip}:\n    Packets: Sent = 4, Received = ${r}, Lost = ${l} (${l*25}% loss)`;
  if(st.apipa)return "PING: transmit failed. General failure.";
  if(st.rogue){if(ip==="192.168.0.1")return hdr+"\n"+[0,1,2,3].map(()=>`Reply from ${ip}: bytes=32 time=1ms TTL=64`).join("\n")+stats(4,0);
    return hdr+"\n"+Array(4).fill("Request timed out.").join("\n")+stats(0,4)}
  if(st.jumbo&&size>1472)return hdr.replace("32 bytes",size+" bytes")+"\n"+Array(4).fill("Request timed out.").join("\n")+stats(0,4);
  if(!st.jumbo&&df&&size>1472)return hdr.replace("32 bytes",size+" bytes")+"\n"+Array(4).fill("Packet needs to be fragmented but DF set.").join("\n")+stats(0,4);
  const local=nlLocal(ip),ttl=local?128:117,base=local?0:ip==="8.8.8.8"?14:ip==="203.0.113.1"?6:22;
  if(local&&!nlExists(ip))return hdr+"\n"+Array(4).fill(`Reply from ${st.ip}: Destination host unreachable.`).join("\n")+stats(4,0);
  if(!local){if(!st.gwOk)return hdr+"\n"+Array(4).fill(`Reply from ${st.ip}: Destination host unreachable.`).join("\n")+stats(4,0);
    if(st.noDefault&&ip!=="203.0.113.2")return hdr+"\n"+Array(4).fill(`Reply from ${NLN.gw}: Destination net unreachable.`).join("\n")+stats(4,0)}
  if(st.loop)return hdr+"\n"+[rep(base+214,ttl),"Request timed out.",rep(base+487,ttl),"Request timed out."].join("\n")+stats(2,2);
  if(st.dupip)return hdr+"\n"+[rep(base||1,ttl),"Request timed out.",rep(base||1,ttl),"Request timed out."].join("\n")+stats(2,2);
  if(st.duplex)return hdr+"\n"+[rep(base+3,ttl),rep(base+48,ttl),"Request timed out.",rep(base+97,ttl)].join("\n")+stats(3,1);
  return hdr+"\n"+[0,1,2,3].map(i=>rep(base+(i%2),ttl)).join("\n")+stats(4,0)}
function nlRun(raw){const st=NL.st;const c=raw.trim().replace(/\s+/g," ");const lc=c.toLowerCase();const [cmd,...args]=lc.split(" ");
  if(cmd==="help"||cmd==="?")return "Commands: ipconfig, ipconfig /all, ipconfig /renew, ipconfig /flushdns, ping <host> (options: -l size, -f don't fragment), tracert <host>, nslookup <name> [server], arp -a, curl <url>, date, w32tm /query /status, w32tm /resync, hostname, cls\nHosts to try: 192.168.10.1 (gateway), 192.168.10.5 (SRV1), 192.168.10.20 (file server), 8.8.8.8, www.example.com\nClick SW1, R1, SRV1, ISP or the PC in the diagram to inspect them.";
  if(cmd==="cls"||cmd==="clear")return "__clear__";
  if(st.errdis){if(cmd==="ipconfig")return "Ethernet adapter Ethernet:\n\n   Media State . . . . . . . . . . . : Media disconnected\n   Connection-specific DNS Suffix  . :";
    if(["ping","tracert","traceroute"].includes(cmd))return "PING: transmit failed. General failure.";if(cmd==="nslookup")return "DNS request timed out.\n    timeout was 2 seconds.\n*** Can't find server address.";
    if(["curl","wget","invoke-webrequest"].includes(cmd))return "curl: (6) Could not resolve host";if(cmd==="arp")return "No ARP Entries Found.";}
  if(cmd==="hostname")return "PC-3-07";
  if(cmd==="date"||cmd==="time")return st.clockSkew?"The current date is: Sun 03/01/2026\nThe current time is: 09:14:52.08":"The current date is: Mon 11/30/2026\nThe current time is: 14:20:11.37";
  if(cmd==="w32tm"){if(args[0]==="/resync")return st.clockSkew?"Sending resync command to local computer\nThe computer did not resync because no time data was available.":"Sending resync command to local computer\nThe command completed successfully.";
    return st.clockSkew?"Leap Indicator: 3(not synchronized)\nStratum: 0 (unspecified)\nSource: Local CMOS Clock\nLast Successful Sync Time: unspecified\nPoll Interval: 10 (1024s)":"Leap Indicator: 0(no warning)\nStratum: 3 (secondary reference - syncd by (S)NTP)\nSource: srv1.corp.local\nLast Successful Sync Time: 11/30/2026 1:02:44 PM"}
  if(cmd==="show"||cmd==="enable"||cmd==="conf"||cmd==="configure")return "That's a network device command. Click SW1, R1 or SRV1 in the diagram to view its status.";
  if(cmd==="ipconfig"&&args[0]==="/flushdns")return "Windows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.";
  if(cmd==="ipconfig"){const all=args[0]==="/all";const ip=st.apipa?`   Autoconfiguration IPv4 Address. . : ${st.ip}(Preferred)\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0`:`   IPv4 Address. . . . . . . . . . . : ${st.ip}(Preferred)\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0`;
    if(args[0]==="/renew")return st.apipa?"An error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out.":st.static?"The operation failed as no adapter is in the state permissible for this operation (DHCP is not enabled).":"Renewed: "+st.ip;
    if(args[0]==="/release")return st.static?"The operation failed: DHCP is not enabled on this adapter.":"Released. (Run ipconfig /renew to get an address again.)";
    return `Ethernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . : ${st.apipa?"":"corp.local"}\n`+(all?`   Description . . . . . . . . . . . : Intel(R) Ethernet Connection I219-LM\n   Physical Address. . . . . . . . . : ${NLN.mac}\n   DHCP Enabled. . . . . . . . . . . : ${st.static?"No":"Yes"}\n`:"")+ip+`\n   Default Gateway . . . . . . . . . : ${st.gw}`+(all?`\n   DHCP Server . . . . . . . . . . . : ${st.static||st.apipa?"":st.dhcpSrv||"192.168.10.5"}\n   DNS Servers . . . . . . . . . . . : ${st.apipa?"":st.dns}`:"")}
  if(cmd==="ping"){let size=32,df=false;const hs=[];for(let i=0;i<args.length;i++){if(args[i]==="-l"){size=Math.min(65500,+args[++i]||32)}else if(args[i]==="-f")df=true;else if(args[i]==="-n"||args[i]==="-w")i++;else if(args[i][0]!=="-")hs.push(args[i])}
    const host=hs[0];if(!host)return "Usage: ping [-f] [-l size] <host>";const r=nlResolve(host,st);if(st.apipa)return "PING: transmit failed. General failure.";
    if(r.err)return `Ping request could not find host ${host}. Please check the name and try again.`;return nlPing(r.ip,st,/[a-z]/.test(host)?host:null,size,df)}
  if(cmd==="tracert"||cmd==="traceroute"){if(!args[0])return "Usage: tracert <host>";const r=nlResolve(args[0],st);if(st.apipa)return "Unable to contact IP driver. General failure.";
    if(r.err)return `Unable to resolve target system name ${args[0]}.`;const ip=r.ip,h=`Tracing route to ${ip} over a maximum of 30 hops\n\n`;
    if(nlLocal(ip))return h+(nlExists(ip)?`  1    <1 ms    <1 ms    <1 ms  ${ip}`:`  1  ${st.ip}  reports: Destination host unreachable.`)+"\n\nTrace complete.";
    if(!st.gwOk)return h+`  1  ${st.ip}  reports: Destination host unreachable.\n\nTrace complete.`;
    if(st.noDefault)return h+`  1    <1 ms    <1 ms    <1 ms  ${NLN.gw}\n  2  ${NLN.gw}  reports: Destination net unreachable.\n\nTrace complete.`;
    return h+`  1    <1 ms    <1 ms    <1 ms  ${NLN.gw}\n  2     6 ms     5 ms     6 ms  203.0.113.1\n  3    11 ms    12 ms    11 ms  198.51.100.1\n  4    14 ms    14 ms    15 ms  ${ip}\n\nTrace complete.`}
  if(cmd==="nslookup"){if(!args[0])return "Usage: nslookup <name> [server]";const srv=args[1]||st.dns;
    if(st.apipa||!srv)return "DNS request timed out.\n    timeout was 2 seconds.\n*** Can't find server address.";
    if(srv!==NLN.dns&&srv!=="8.8.8.8")return `DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  ${srv}\n\n*** Request to UnKnown timed-out`;
    if(srv==="8.8.8.8"&&(!st.gwOk||st.noDefault))return `DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  8.8.8.8\n\n*** Request to UnKnown timed-out`;
    const sn=srv===NLN.dns?"srv1.corp.local":"dns.google",ip=st.noRecord&&/^fileserver/.test(args[0])?null:NLN.names[args[0]];
    if(!ip)return `Server:  ${sn}\nAddress:  ${srv}\n\n*** ${sn} can't find ${args[0]}: Non-existent domain`;
    if(st.noDefault&&srv===NLN.dns&&!/^192\.168\./.test(ip))return `Server:  ${sn}\nAddress:  ${srv}\n\n*** ${sn} can't find ${args[0]}: Server failed`;
    return `Server:  ${sn}\nAddress:  ${srv}\n\n${/^192\.168\./.test(ip)?"":"Non-authoritative answer:\n"}Name:    ${args[0]}\nAddress:  ${ip}`}
  if(cmd==="arp"){if(st.apipa)return `Interface: ${st.ip} --- 0xb\n  Internet Address      Physical Address      Type\n  169.254.255.255       ff-ff-ff-ff-ff-ff     static\n  224.0.0.22            01-00-5e-00-00-16     static`;
    if(st.rogue)return `Interface: ${st.ip} --- 0xb\n  Internet Address      Physical Address      Type\n  192.168.0.1           c0-56-27-aa-13-02     dynamic\n  192.168.0.255         ff-ff-ff-ff-ff-ff     static`;
    const rows=[];if(st.gwOk)rows.push([NLN.gw,NLN.hosts[NLN.gw]]);rows.push(["192.168.10.5",NLN.hosts["192.168.10.5"]]);rows.push(["192.168.10.255","ff-ff-ff-ff-ff-ff","static"]);
    return `Interface: ${st.ip} --- 0xb\n  Internet Address      Physical Address      Type\n`+rows.map(r=>`  ${r[0].padEnd(22)}${r[1].padEnd(22)}${r[2]||"dynamic"}`).join("\n")}
  if(cmd==="curl"||cmd==="wget"||cmd==="invoke-webrequest"){const url=args.find(a=>!a.startsWith("-"))||"";const m=url.match(/^(https?):\/\/([^/]+)/);if(!m)return "curl: try curl https://www.example.com";
    const r=nlResolve(m[2],st);if(st.apipa)return `curl: (6) Could not resolve host: ${m[2]}`;if(r.err==="dns"||r.err==="nx"||r.err==="servfail")return `curl: (6) Could not resolve host: ${m[2]}`;
    if(!nlLocal(r.ip)&&(!st.gwOk||st.noDefault))return `curl: (28) Failed to connect to ${m[2]} port ${m[1]==="https"?443:80} after 21037 ms: Couldn't connect to server`;
    if(m[1]==="https"&&st.jumbo)return `curl: (28) Operation timed out after 30001 milliseconds with 0 bytes received`;
    if(m[1]==="https"&&st.clockSkew)return `curl: (60) SSL certificate problem: certificate is not yet valid\nMore details here: https://curl.se/docs/sslcerts.html`;
    if(m[1]==="https"&&st.block443)return `curl: (28) Failed to connect to ${m[2]} port 443 after 21004 ms: Timed out`;
    return m[1]==="https"?"HTTP/1.1 200 OK\nContent-Type: text/html; charset=UTF-8\n(page loaded in 0.31 s)":`HTTP/1.1 301 Moved Permanently\nLocation: https://${m[2]}/`}
  return `'${c.split(" ")[0]}' is not recognized as an internal or external command,\noperable program or batch file. Type help to see the lab's commands.`}
function nlDevOut(id){const st=NL.st;
  if(id==="r1"&&st.noHelper)return `R1# show running-config | section interface\ninterface GigabitEthernet0/0.10\n encapsulation dot1Q 10\n ip address 192.168.10.1 255.255.255.0\ninterface GigabitEthernet0/0.20\n encapsulation dot1Q 20\n ip address 192.168.20.1 255.255.255.0\n! (no ip helper-address configured)\ninterface GigabitEthernet0/1\n ip address 203.0.113.2 255.255.255.252`;
  if(id==="pc"&&st.errdis)return "NIC: Realtek USB GbE (dock) · Link DOWN (no carrier)\nThe laptop's built-in adapter (MAC 3C-52-82-1A-77-0E) is no longer used since the dock was connected.";
  if(id==="pc")return `NIC: Intel I219-LM · Link up · ${st.duplex?"100 Mbps Full Duplex (manually set)":"1.0 Gbps Full Duplex (auto)"}\nIPv4: ${st.static?"static (manual)":"DHCP"}`+(st.jumbo?"\nAdvanced: Jumbo Packet = 9014 Bytes (changed 11/30 by user; default Disabled = 1514)":"")+(st.clockSkew?"\nSystem clock: Sun 03/01/2026 09:14 · Windows Time service: Local CMOS Clock (never synced)\nNote: motherboard replaced yesterday":"")+(st.dupip?"\nEvent 4199 (Tcpip): The system detected an address conflict for IP address 192.168.10.25 with the system having network hardware address 00-1B-A9-C4-10-FE.":"");
  if(id==="sw1"){const v=st.vlan||10,dp=st.duplex?"a-half  a-100 ":"a-full  a-1000";
    return `SW1# show interfaces status\nPort    Name       Status     Vlan   Duplex  Speed\nGi0/1   uplink-R1  connected  10     a-full  a-1000\nGi0/2   srv1       connected  10     a-full  a-1000\nGi0/5   desk-3-07  ${st.errdis?"err-disabled":"connected   ".slice(0,9)}  ${String(v).padEnd(6)} ${dp}\nGi0/6   desk-3-08  connected  10     a-full  a-1000${st.loop?"\nGi0/7   desk-3-12  connected  10     a-full  a-1000\nGi0/8   desk-3-13  connected  10     a-full  a-1000":""}${st.rogue?"\nGi0/9   desk-3-14  connected  10     a-full  a-1000":""}\n\nSW1# show interfaces gi0/5 | include duplex|CRC|collision|giants\n  ${st.duplex?"Half-duplex, 100Mb/s":"Full-duplex, 1000Mb/s"}, media type is 10/100/1000BaseTX\n  ${st.jumbo?"18422 input errors, 0 CRC, 0 frame, 18422 giants (MTU 1500)":"0 input errors, 0 CRC, 0 frame, 0 giants"}\n  ${st.duplex?"3912 late collision":"0 late collision"}, 0 deferred\n\nSW1# show vlan brief\nVLAN Name      Status   Ports\n10   USERS     active   Gi0/1, Gi0/2, ${v===10?"Gi0/5, ":""}Gi0/6\n99   PARKING   active   ${v===99?"Gi0/5":""}`+(st.loop?`\n\nSW1# show logging | include FLAP\n%SW_MATM-4-MACFLAP_NOTIF: Host 001a.2b3c.4d01 in vlan 10 is flapping between port Gi0/7 and port Gi0/8\n\nSW1# show spanning-tree vlan 10\nSpanning tree instance for VLAN 10 is DISABLED ('no spanning-tree vlan 10' entered 11/30 14:02)\n\nSW1# show interfaces gi0/7 | include broadcast\n  Received 9813302 broadcasts (in the last 5 minutes)`:"")+(st.errdis?`\n\nSW1# show port-security interface gi0/5\nPort Security              : Enabled\nPort Status                : Secure-shutdown\nViolation Mode             : Shutdown\nMaximum MAC Addresses      : 1\nSticky MAC Addresses       : 1 (3c52.821a.770e)\nLast Source Address:Vlan   : 00e0.4c68.0b21:10\nSecurity Violation Count   : 1\n\nSW1# show logging | include PSECURE\n%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address 00e0.4c68.0b21 on port GigabitEthernet0/5.`:"")+(st.noHelper?`\n\nSW1# show vlan brief | include 20\n20   SALES     active   Gi0/5`:"")+(st.rogue?`\n\nSW1# show ip dhcp snooping\nSwitch DHCP snooping is disabled\n\nSW1# show mac address-table interface gi0/9\n  10    c056.27aa.1302    DYNAMIC     Gi0/9   (OUI: consumer Wi-Fi router vendor)`:"")}
  if(id==="r1")return `R1# show ip interface brief\nInterface  IP-Address     Status  Protocol\nGi0/0      192.168.10.1   up      up\nGi0/1      203.0.113.2    up      up\n\nR1# show ip route | begin Gateway\n${st.noDefault?"Gateway of last resort is not set\n":"Gateway of last resort is 203.0.113.1 to network 0.0.0.0\nS*    0.0.0.0/0 [1/0] via 203.0.113.1\n"}C     192.168.10.0/24 is directly connected, Gi0/0\nC     203.0.113.0/30 is directly connected, Gi0/1\n\nR1# show access-lists\nExtended IP access list OUTBOUND\n${st.block443?"    10 deny tcp any any eq 443 (5121 matches)\n    20 permit ip 192.168.10.0 0.0.0.255 any (9811 matches)":"    10 permit ip 192.168.10.0 0.0.0.255 any (18234 matches)"}\n\nR1# show arp | include 192.168.10.25\n${st.dupip?"Internet  192.168.10.25   0   001b.a9c4.10fe  ARPA  Gi0/0\n(30 s earlier: 3c52.821a.770e; the entry keeps flipping)":st.apipa?"(no entry)":"Internet  192.168.10.25   2   3c52.821a.770e  ARPA  Gi0/0"}\n\nR1# ping 203.0.113.1\n!!!!!\nSuccess rate is 100 percent (5/5)\n\nR1# show clock\n14:20:11.402 CST Mon Nov 30 2026`;
  if(id==="srv"&&st.noHelper)return `SRV1 (192.168.10.5)\nDHCP Server: Running\n  Scope 192.168.10.0/24 (VLAN 10): 37 of 100 leases in use\n  Scope 192.168.20.0/24 (VLAN 20): 0 of 100 leases in use · no DHCPDISCOVER ever received for this scope\nDNS Server: Running · zone corp.local`;
  if(id==="srv")return `SRV1 (192.168.10.5)\nDHCP Server: Running · scope 192.168.10.100–192.168.10.199 on VLAN 10 · ${st.poolFull?"100 of 100 leases in use (lease duration 8 days)\n  Event 1020: Scope 192.168.10.0 is 100 percent full with only 0 IP addresses remaining":"37 of 100 leases in use"}\n  Options: 003 Router 192.168.10.1 · 006 DNS 192.168.10.5 · 015 corp.local${st.rogue?"\n  Log: OFFER 192.168.10.142 to 3C-52-82-1A-77-0E was declined (client accepted another server's offer)":""}\nDNS Server: Running · zone corp.local · forwarder 8.8.8.8${st.noRecord?"\n  Zone corp.local audit: A record 'fileserver' (192.168.10.20) deleted 11/29 23:41 during server migration":""}${st.noDefault?" (forwarder unreachable: queries for external names fail)":""}`;
  if(id==="isp")return `ISP circuit 203.0.113.0/30: UP · provider status page: no outages reported in your area.`;
  return ""}
function nlDiag(){if(NL.done)return "";const s=NL.s,f=NL.stage==="fault";const ord=f?NL.fo:NL.xo,list=f?s.fault:s.fix;
  return `<h2>${f?"🧠 What's the fault?":"🔧 What's the BEST fix?"}</h2><div class="opts">${ord.map((k,j)=>`<button class="opt" id="nl${j}" onclick="nlPick(${j})"><span class="k">${j+1}</span><span>${list[k][0]}</span></button>`).join("")}</div><div id="nlfb"></div>`}
function nlPick(j){const s=NL.s,f=NL.stage==="fault",ord=f?NL.fo:NL.xo,list=f?s.fault:s.fix,o=list[ord[j]];const b=document.getElementById("nl"+j);if(!o||(b&&b.disabled))return;if(b)b.disabled=true;
  if(f)NL.ft++;else NL.xt++;const first=(f?NL.ft:NL.xt)===1;const fb=document.getElementById("nlfb");
  if(!o[1]){if(b&&b.classList)b.classList.add("bad");sfx("bad");if(first)record(s.obj,false);if(fb)fb.innerHTML=`<div class="fb no"><b class="v">Not quite.</b>${o[2]} Keep investigating, then try again.</div>`;
    if(typeof gfxHit==="function")gfxHit("nl"+j,false,{});return}
  if(b&&b.classList)b.classList.add("ok");sfx("ok");if(first)(record(s.obj,true),addXp(20));if(typeof gfxHit==="function")gfxHit("nl"+j,true,{xp:first?20:0});
  if(f){NL.stage="fix";NL.faultOk=first;if(fb)fb.innerHTML=`<div class="fb"><b class="v">${first?"Correct! +20 XP":"That's it."}</b>${o[2]}</div><div class="row"><button class="btn" onclick="nlNext()">Pick the fix →</button></div>`;return}
  NL.fixOk=first;nlFinish(o)}
function nlNext(){const d=document.getElementById("nldiag");if(d)d.innerHTML=nlDiag()}
function nlFinish(o){NL.done=true;const s=NL.s,eff=NL.probes<=6;const stars=(NL.faultOk?1:0)+(NL.fixOk?1:0)+(eff&&NL.faultOk?1:0);let xp=(NL.faultOk?20:0)+(NL.fixOk?20:0);
  if(eff&&NL.faultOk){xp+=10;addXp(10)}const prev=S.nlab[s.id];if(!prev||stars>prev.stars||(stars===prev.stars&&NL.probes<prev.probes))S.nlab[s.id]={stars,probes:NL.probes};
  qev("case");if(stars===3)award("netlab");save();hud();if(stars===3){sfx("level");confetti(120)}
  const d=document.getElementById("nldiag");if(d)d.innerHTML=`<div class="fb"><b class="v">${NL.fixOk?"Correct!":"That's the fix."}</b>${o[2]}</div>
   <div class="card" style="text-align:center;margin-top:14px"><p class="sub">Ticket resolved · ${s.title}</p><div class="big">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div>
   <p>${NL.faultOk?"✔":"✘"} Fault on the first try · ${NL.fixOk?"✔":"✘"} Fix on the first try · ${eff?"✔":"✘"} ${NL.probes} probes (6 or fewer for the efficiency star)</p><p class="mono">+${xp} XP</p>
   <div class="row" style="justify-content:center"><button class="btn" onclick="nlHome()">More lab tickets</button><button class="btn ghost" onclick="nlStart(${NL.i})">Replay</button></div></div>`}
ACH.push(["netlab","Packet Detective","Solve a Network Lab ticket for 3 stars"],["coach","Coached Up","Finish 5 Coach rounds"],["fever","Fever Pitch","Trigger Fever mode in Rapid Fire"],["calibrated","Know What You Know","Answer 50 questions marked Sure with 90%+ accuracy"]);


/* ---------- engine glue ---------- */
{const _f=fresh;fresh=function(){return Object.assign(_f(),{nlab:{}})};if(!S.nlab)S.nlab={};}
if(NL_SCEN.length){ACH.push(["netlab","Packet Detective","Earn 3 stars on a Network Lab ticket"]);
  const _so=studyObj;studyObj=function(o){_so(o);const l=NL_SCEN.map((x,i)=>[x,i]).filter(([x])=>x.obj===o);if(l.length)app.innerHTML+=`<h2>🖧 Network Lab tickets for ${o}</h2><div class="row">${l.map(([x,i])=>`<button class="btn ghost" onclick="nlStart(${i})">🖧 ${esc(x.title)}${S.nlab[x.id]?" "+"★".repeat(S.nlab[x.id].stars):""}</button>`).join("")}</div>`}}
