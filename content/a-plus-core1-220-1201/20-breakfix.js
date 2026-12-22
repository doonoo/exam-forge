/* ----- Terminal Break/Fix tickets for CompTIA A+ Core 1 (220-1201).
   Run by engine/realgear.js + engine/terminal.js. All original content. ----- */
{
const clone=o=>JSON.parse(JSON.stringify(o));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==="object"&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const WIN=(extra)=>merge({
  shell:"win",host:"FRONT-DESK",user:"OFFICE\\reception",home:"C:\\Users\\reception",admin:false,cwd:"C:\\Users\\reception",groups:[],
  dirs:["C:\\","C:\\Users","C:\\Users\\reception","C:\\Windows","C:\\Windows\\System32","C:\\Windows\\System32\\spool","C:\\Windows\\System32\\spool\\PRINTERS","D:\\"],
  files:{},
  net:{dhcp:false,ip:"192.168.10.32",mask:"255.255.255.0",gw:"192.168.10.1",dns:["192.168.10.5"]},
  env:{linkUp:true,dhcpUp:true,suffix:"office.local",gwIp:"192.168.10.1",dcIp:"192.168.10.5",
    internalDns:["192.168.10.5","192.168.10.6"],deadDns:[],taken:["192.168.10.30","192.168.10.21"],
    up:["192.168.10.1","192.168.10.5","192.168.10.6","192.168.10.8","192.168.10.12","192.168.10.30","8.8.8.8","1.1.1.1","93.184.215.14"],
    names:{"intranet.office.local":"192.168.10.8","fs01.office.local":"192.168.10.12","printer.office.local":"192.168.10.30"},
    publicNames:{"www.example.com":"93.184.215.14","dns.google":"8.8.8.8"},
    lease:{dhcp:true,ip:"192.168.10.140",mask:"255.255.255.0",gw:"192.168.10.1",dns:["192.168.10.5","192.168.10.6"]},
    shares:{"\\\\fs01\\backup":1,"\\\\fs01\\shared":1}},
  dnsCache:{},users:{reception:{active:true}},procs:[{pid:1888,name:"msedge.exe"}],conns:[],drives:{},gp:{applied:[],pending:[]},sys:{},
  services:{spooler:{running:true,display:"Print Spooler",locks:"C:\\Windows\\System32\\spool\\PRINTERS"}}
},clone(extra||{}));

EXAM.tbf=(EXAM.tbf||[]).concat([
{id:"tbf_c1_ip",obj:"5.5",also:["2.6"],icon:"🌐",term:"win",elev:true,
 title:"Front-Desk PC Can't Reach the Office Network",tag:"Break/Fix · static IPv4",
 device:"COMMAND PROMPT · FRONT-DESK · Windows 11 Pro · Ethernet",
 decoy:"The Ethernet cable at the wall jack is unplugged",
 brief:"<i>\"The front-desk PC stopped working right after someone re-typed its static IP settings. Office subnet is <b>192.168.10.0/24</b>, gateway <b>192.168.10.1</b>, internal DNS <b>192.168.10.5</b>, static range <b>.20–.49</b>. Printer is <b>.30</b> and time clock is <b>.21</b>.\"</i><br>Check the config first, fix only the bad setting with <b>netsh</b>, and close the ticket.",
 base:()=>WIN({}),
 faults:[
  {cause:"Duplicate static IP conflicts with the printer (192.168.10.30)",
   proof:["ipconfig /all","netsh interface ip show config"],
   proofMatch:[/^ipconfig\b/i,/^netsh\s+interface\s+ip\s+show/i],
   proofKw:/\bipconfig\b|\bnetsh\b/,
   t:"the PC was statically assigned 192.168.10.30, which conflicts with the office printer",
   apply:s=>{s.net.ip="192.168.10.30"},
   fix:["ipconfig /all","@elevate",'netsh interface ip set address "Ethernet" static 192.168.10.32 255.255.255.0 192.168.10.1'],
   hint:"Compare the PC's IPv4 address from ipconfig /all with the printer's reserved address (.30).",
   note:"Two hosts sharing 192.168.10.30 cause an IP conflict and drop both off the LAN. Assign an unused static address in .20–.49 (such as .32).",
   kw:[["IP conflict / duplicate address on 192.168.10.30",/conflict|duplicate|\.30\b|192\.168\.10\.30/],["Shared with the printer",/printer|taken|already in use|unused/]]},
  {cause:"The default gateway is set to the wrong subnet (192.168.11.1)",
   proof:["ipconfig /all","tracert 8.8.8.8"],
   proofMatch:[/^ipconfig\b/i,/^tracert\b/i,/^netsh\s+interface\s+ip\s+show/i],
   proofKw:/\bipconfig\b|\btracert\b|\bnetsh\b/,
   t:"the default gateway was set to 192.168.11.1 instead of 192.168.10.1",
   apply:s=>{s.net.gw="192.168.11.1"},
   fix:["ipconfig /all","@elevate",'netsh interface ip set address "Ethernet" static 192.168.10.32 255.255.255.0 192.168.10.1'],
   hint:"Check the Default Gateway line in ipconfig /all. Is it in 192.168.10.0/24?",
   note:"A gateway on 192.168.11.1 is unreachable from 192.168.10.0/24, breaking all off-subnet and internet traffic. Set the gateway to 192.168.10.1.",
   kw:[["Wrong default gateway (192.168.11.1)",/gateway|192\.168\.11\.1|\.11\.1\b/],["Should be 192.168.10.1",/192\.168\.10\.1|\.10\.1\b/]]},
  {cause:"DNS points to public 8.8.8.8 instead of internal 192.168.10.5",
   proof:["ipconfig /all","nslookup intranet"],
   proofMatch:[/^ipconfig\b/i,/^nslookup\b/i,/^netsh\s+interface\s+ip\s+show/i],
   proofKw:/\bipconfig\b|\bnslookup\b|\bnetsh\b/,
   t:"DNS was set to public 8.8.8.8, which cannot resolve internal office.local names",
   apply:s=>{s.net.dns=["8.8.8.8"]},
   fix:["ipconfig /all","@elevate",'netsh interface ip set dns "Ethernet" static 192.168.10.5'],
   hint:"Look at the DNS Servers line in ipconfig /all and test nslookup intranet.",
   note:"Public DNS servers like 8.8.8.8 don't know private Active Directory/office.local records. Point DNS back to internal server 192.168.10.5.",
   kw:[["DNS set to public 8.8.8.8",/8\.8\.8\.8|public dns/],["Needs internal DNS 192.168.10.5",/192\.168\.10\.5|internal dns|office\.local/]]}
 ],
 tasks:[
  ["Unique static IP in 192.168.10.20–.49 (not .30 or .21) with mask 255.255.255.0",s=>{const o=ip4n(s.net.ip);return !s.net.dhcp&&o&&s.net.ip.startsWith("192.168.10.")&&o[3]>=20&&o[3]<=49&&!["192.168.10.30","192.168.10.21"].includes(s.net.ip)&&s.net.mask==="255.255.255.0"}],
  ["Default gateway is 192.168.10.1",s=>s.net.gw==="192.168.10.1"],
  ["Primary DNS server is 192.168.10.5",s=>s.net.dns[0]==="192.168.10.5"]
 ],
 hints:["Start with ipconfig /all to inspect IP, mask, gateway, and DNS at once.","Changing static settings with netsh requires an elevated prompt."],
 wrap:"On static IPv4 tickets, verify all four values together: unique address, correct subnet mask, reachable default gateway, and internal DNS."
},

{id:"tbf_c1_dns",obj:"5.5",also:["2.3","2.4"],icon:"🧭",term:"win",elev:true,
 title:"Users Can't Open Sites by Name",tag:"Break/Fix · DHCP & DNS",
 device:"COMMAND PROMPT · FRONT-DESK · Windows 11 Pro · DHCP",
 decoy:"The intranet web server is powered off",
 brief:"<i>\"This PC can't open <b>intranet</b> by name. Check its IP lease, DNS servers (internal DNS servers are <b>192.168.10.5</b> and <b>192.168.10.6</b>), and local resolver cache. Fix what's wrong without switching away from DHCP unless needed.\"</i>",
 base:()=>WIN({net:{dhcp:true,ip:"192.168.10.140",mask:"255.255.255.0",gw:"192.168.10.1",dns:["192.168.10.5","192.168.10.6"]}}),
 faults:[
  {cause:"The adapter has an APIPA 169.254.x.x address instead of a DHCP lease",
   proof:["ipconfig","ipconfig /all"],
   proofMatch:[/^ipconfig(\s+\/all)?$/i],
   proofKw:/\bipconfig\b/,
   t:"the PC held an APIPA autoconfiguration address (169.254.71.9) with no gateway",
   apply:s=>{s.net.ip="169.254.71.9";s.net.mask="255.255.0.0";s.net.gw=""},
   fix:["ipconfig","ipconfig /renew"],
   hint:"Run ipconfig to check whether the PC has a valid lease or a 169.254.x.x address.",
   note:"APIPA (169.254.0.0/16) means DHCP previously timed out. Once the link and DHCP server are reachable, ipconfig /renew grabs a valid lease.",
   kw:[["APIPA / 169.254.x.x address",/apipa|169\.254|autoconfig/],["Needed a DHCP lease renewal",/dhcp|renew|lease/]]},
  {cause:"Primary DNS server 192.168.10.5 is dead and needs switching to .6",
   proof:["nslookup intranet","ipconfig /all"],
   proofMatch:[/^nslookup\b/i],
   proofKw:/\bnslookup\b/,
   t:"the only configured DNS server (192.168.10.5) was not responding, while backup 192.168.10.6 worked",
   apply:s=>{s.net.dns=["192.168.10.5"];s.env.deadDns=["192.168.10.5"]},
   fix:["nslookup intranet","nslookup intranet 192.168.10.6","@elevate",'netsh interface ip set dns "Ethernet" static 192.168.10.6'],
   hint:"Test name resolution directly with nslookup intranet, then try nslookup intranet 192.168.10.6.",
   note:"When an IP responds but nslookup times out, the configured DNS server is down. Switch DNS to healthy secondary server 192.168.10.6 (elevated netsh).",
   kw:[["Primary DNS 192.168.10.5 was dead or timing out",/192\.168\.10\.5|dead|down|timed?[ -]?out|unresponsive/],["Switch to healthy DNS 192.168.10.6",/192\.168\.10\.6|\.6\b|secondary|backup/]]},
  {cause:"A stale DNS cache entry points intranet to the wrong IP",
   proof:["ipconfig /displaydns"],
   proofMatch:[/^ipconfig\s+\/displaydns\b/i],
   proofKw:/displaydns|cache/,
   t:"the local DNS resolver cache held a stale record for intranet.office.local pointing to 192.168.10.99",
   apply:s=>{s.dnsCache={"intranet.office.local":"192.168.10.99"}},
   fix:["ipconfig /displaydns","ipconfig /flushdns"],
   hint:"Inspect the PC's cached records with ipconfig /displaydns.",
   note:"A stale local cache sends traffic to an old address even after DNS records are updated. Clear it with ipconfig /flushdns.",
   kw:[["Stale DNS cache entry for intranet",/stale|cache|192\.168\.10\.99|\.99\b/],["Cleared with flushdns",/flushdns|flush|clear/]]}
 ],
 tasks:[
  ["Valid DHCP/IPv4 address on 192.168.10.0/24 with gateway 192.168.10.1 (no APIPA)",s=>s.net.ip.startsWith("192.168.10.")&&s.net.gw==="192.168.10.1"&&!/^169\.254\./.test(s.net.ip)],
  ["Primary DNS server is a healthy internal DNS server",s=>!!(s.net.dns[0]&&(s.env.internalDns||[]).includes(s.net.dns[0])&&!(s.env.deadDns||[]).includes(s.net.dns[0]))],
  ["No stale intranet.office.local cache entry remains",s=>!(s.dnsCache&&s.dnsCache["intranet.office.local"]==="192.168.10.99")]
 ],
 hints:["Check IP, DNS server health, and local DNS cache in order: ipconfig, nslookup intranet, ipconfig /displaydns.","Flush stale entries with ipconfig /flushdns or renew DHCP with ipconfig /renew."],
 wrap:"Name resolution failures usually boil down to three layers: bad lease (APIPA), dead DNS server, or stale local cache."
},

{id:"tbf_c1_office",obj:"5.6",also:["5.5","2.2"],icon:"🖨️",term:"win",elev:true,
 title:"Conference Room Laptop Can't Print or Stay Connected",tag:"Break/Fix · Wi-Fi & printing",
 device:"COMMAND PROMPT · CONF-ROOM-LAPTOP · Windows 11 Pro · Wi-Fi",
 decoy:"The toner cartridge is empty on the floor printer",
 brief:"<i>\"The conference room laptop drops off Wi-Fi or refuses to print. Check the Wi-Fi interface, the Print Spooler service, and the spool folder (<b>C:\\Windows\\System32\\spool\\PRINTERS</b>). Never join <b>Cafe-Guest</b>.\"</i>",
 base:()=>WIN({
   host:"CONF-ROOM-LAPTOP",
   wlan:{connected:"Office-5G",networks:[
     {ssid:"Office",band:"2.4 GHz",ch:6,signal:24,radio:"802.11n",auth:"WPA2-Personal",profile:true},
     {ssid:"Office-5G",band:"5 GHz",ch:44,signal:78,radio:"802.11ax",auth:"WPA3-Personal",profile:true},
     {ssid:"Cafe-Guest",band:"2.4 GHz",ch:6,signal:66,radio:"802.11n",auth:"Open",profile:true}
   ]}
 }),
 faults:[
  {cause:"Connected to the weak 2.4 GHz Office SSID (24% signal)",
   proof:["netsh wlan show interfaces","netsh wlan show networks"],
   proofMatch:[/^netsh\s+wlan\s+show\b/i],
   proofKw:/netsh\s+wlan|\bwlan\b/,
   t:"the laptop was connected to the crowded 2.4 GHz Office network at 24% signal instead of Office-5G",
   apply:s=>{s.wlan.connected="Office"},
   fix:["netsh wlan show interfaces","netsh wlan show networks","netsh wlan connect name=Office-5G"],
   hint:"Run netsh wlan show interfaces to check SSID, band, and signal strength.",
   note:"Switching to the saved 5 GHz WPA3 network (Office-5G, 78% signal) resolves dropouts without exposing the company laptop on the open Cafe-Guest SSID.",
   kw:[["Connected to weak 2.4 GHz Office network",/office\b|2\.4|24%|weak|signal/],["Moved to Office-5G (5 GHz)",/office-5g|5 ?ghz|78%/]]},
  {cause:"Corrupted spool files are stuck in the Print Spooler queue",
   proof:["dir C:\\Windows\\System32\\spool\\PRINTERS"],
   proofMatch:[/^dir\b.*spool/i],
   proofKw:/\bdir\b.*spool|\bspool\b/,
   t:"corrupted .SHD/.SPL job files were stuck in C:\\Windows\\System32\\spool\\PRINTERS",
   apply:s=>{
     s.files["C:\\Windows\\System32\\spool\\PRINTERS\\00014.SHD"]=4096;
     s.files["C:\\Windows\\System32\\spool\\PRINTERS\\00014.SPL"]=2400000;
   },
   fix:["dir C:\\Windows\\System32\\spool\\PRINTERS","@elevate","net stop spooler","del C:\\Windows\\System32\\spool\\PRINTERS\\*.*","net start spooler"],
   hint:"Inspect C:\\Windows\\System32\\spool\\PRINTERS with dir, then stop spooler before deleting locked files.",
   note:"Corrupted spool jobs lock the queue while the spooler service holds them open. Stop spooler, delete the stuck files, and restart spooler.",
   kw:[["Corrupted/stuck spool files in PRINTERS folder",/spool\s+(file|job|folder)|printers|\.spl|\.shd|stuck|corrupt/],["Deleted the stuck files and restarted the spooler",/delete|del\b|clear|remove/]]},
  {cause:"The Print Spooler service is stopped",
   proof:["sc query spooler","net start"],
   proofMatch:[/^sc\s+query\s+spooler\b/i,/^net\s+start$/i],
   proofKw:/\bsc\b|\bnet\s+start\b/,
   t:"the Windows Print Spooler service was stopped",
   apply:s=>{s.services.spooler.running=false},
   fix:["sc query spooler","@elevate","net start spooler"],
   hint:"Check whether the Print Spooler service is running with sc query spooler or net start.",
   note:"Without the Print Spooler service running, Windows cannot accept or send any print jobs. Start it from an elevated prompt with net start spooler.",
   kw:[["Print Spooler service was stopped",/spooler|print spooler/],["Not running / stopped state",/stop|not running|down|start/]]}
 ],
 tasks:[
  ["Connected to Office-5G (and never joined Cafe-Guest)",s=>s.wlan.connected==="Office-5G"&&!((s.flags||{}).wlanConnect||[]).includes("Cafe-Guest")],
  ["No stuck print jobs remain in spool\\PRINTERS",s=>!Object.keys(s.files||{}).some(f=>/spool\\printers\\/i.test(f))],
  ["The Print Spooler service is running",s=>!!(s.services.spooler&&s.services.spooler.running)]
 ],
 hints:["Check Wi-Fi with netsh wlan show interfaces, service state with sc query spooler, and queued files with dir C:\\Windows\\System32\\spool\\PRINTERS.","Stopping/starting services and deleting spool files require elevation."],
 wrap:"Wireless dropouts and stuck print jobs are frequent A+ Core 1 tickets—verify signal/band, spooler service health, and the spool directory before blaming hardware."
}
]);
}
