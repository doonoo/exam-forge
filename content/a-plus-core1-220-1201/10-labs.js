/* ----- Hands-on labs (original). Each task is checked against the lab's settings state. ----- */
{
const T=s=>String(s==null?"":s).trim(), lc=s=>T(s).toLowerCase();
const ip4=s=>{const m=T(s).match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);if(!m)return null;const o=m.slice(1).map(Number);return o.every(n=>n<=255)?o:null};
const inNet=(s,pfx)=>{const o=ip4(s);return o&&o.slice(0,3).join(".")===pfx?o[3]:null};
const sock=s=>(T(s).match(/\((AM\d|LGA \d+)/)||[])[1]||"";
const pre=x=>`<pre style="margin:0;white-space:pre-wrap">${x}</pre>`;

EXAM.labs=[
/* ---------- 3.5 UEFI setup ---------- */
{id:"uefi",obj:"3.5",icon:"🧬",title:"UEFI Setup: Windows 11 + Hyper-V",
 device:"FIRMWARE SETUP UTILITY · B760 desktop board · BIOS 1.08",
 brief:"A new shop-floor PC will run Windows 11 and a Hyper-V test VM. It came configured for an old OS. Prepare the firmware: Windows 11 needs UEFI boot, Secure Boot and a TPM; Hyper-V needs CPU virtualization. Users must not be able to boot from flash drives or change these settings.",
 panels:[
  {name:"Main",fields:[{type:"info",html:"<table><tr><td>CPU</td><td>Intel Core i5 (14th gen)</td></tr><tr><td>Memory</td><td>16 GB DDR5</td></tr><tr><td>Storage</td><td>1 TB NVMe SSD (GPT, Windows Boot Manager)</td></tr><tr><td>System time</td><td>synced</td></tr></table>"}]},
  {name:"Advanced",fields:[
   {id:"vtx",type:"toggle",label:"Intel Virtualization Technology (VT-x)",init:false},
   {id:"sata",type:"select",label:"SATA / NVMe controller mode",opts:["AHCI","RAID (Intel RST)"],init:"AHCI"},
   {id:"fan",type:"select",label:"CPU fan profile",opts:["Silent","Standard","Performance"],init:"Silent"}]},
  {name:"Security",fields:[
   {id:"tpm",type:"toggle",label:"Intel PTT (firmware TPM 2.0)",init:false},
   {id:"secboot",type:"select",label:"Secure Boot",opts:["Disabled","Enabled"],init:"Disabled"},
   {id:"adminpw",type:"text",label:"Administrator (supervisor) password",ph:"not set",init:""}]},
  {name:"Boot",fields:[
   {id:"bootmode",type:"select",label:"Boot mode",opts:["Legacy (CSM)","UEFI"],init:"Legacy (CSM)"},
   {id:"boot1",type:"select",label:"Boot option #1",opts:["USB drive","Network (PXE)","Windows Boot Manager (NVMe SSD)"],init:"USB drive"},
   {id:"usbboot",type:"toggle",label:"Allow booting from USB devices",init:true},
   {type:"info",html:"Secure Boot only works when the boot mode is UEFI (CSM off)."}]}],
 tasks:[
  ["Boot in UEFI mode (CSM off)",s=>s.bootmode==="UEFI"],
  ["Secure Boot is enabled",s=>s.bootmode==="UEFI"&&s.secboot==="Enabled"],
  ["The TPM (Intel PTT) is on",s=>s.tpm===true],
  ["CPU virtualization is on for Hyper-V",s=>s.vtx===true],
  ["The SSD boots first and USB booting is blocked",s=>/NVMe/.test(s.boot1)&&s.usbboot===false],
  ["A supervisor password of 8+ characters is set",s=>T(s.adminpw).length>=8],
  ["The storage controller mode is left as AHCI so Windows still boots",s=>s.sata==="AHCI"]],
 hints:["Windows 11 needs three firmware features: UEFI boot, Secure Boot and TPM 2.0.","Secure Boot can't be turned on until the boot mode is UEFI.","Changing AHCI to RAID on an installed system usually stops Windows from booting. Leave it alone."],
 solution:[["bootmode","UEFI"],["secboot","Enabled"],["tpm",true],["vtx",true],["boot1","Windows Boot Manager (NVMe SSD)"],["usbboot",false],["adminpw","Fw!Shop2026"]],
 wrap:"Windows 11 requires UEFI with Secure Boot capability and TPM 2.0; Hyper-V and other hypervisors need VT-x/AMD-V. A supervisor password stops users from undoing this, and removing USB from the boot order blocks booting other operating systems from flash drives."},

/* ---------- 3.5 PC build (also 3.3, 3.4, 3.6) ---------- */
{id:"build",obj:"3.5",also:["3.3","3.4","3.6"],icon:"🧩",title:"Build a Video-Editing Workstation",
 device:"PARTS PICKER · customer build ticket #4471",
 brief:"A customer already owns a graphics card rated at 285 W that needs one 16-pin 12V-2x6 power connector. Pick compatible parts for a full-size ATX tower: a modern 8+ core CPU, 64 GB of RAM, fast NVMe storage, and a power supply with healthy headroom. Plan on about 75 W for everything besides the CPU and GPU.",
 panels:[
  {name:"CPU & board",fields:[
   {id:"cpu",type:"select",label:"Processor",opts:["","AMD Ryzen 9 9900X (AM5, 12 cores, 120 W)","Intel Core Ultra 7 265K (LGA 1851, 20 cores, 125 W)","AMD Ryzen 5 5600 (AM4, 6 cores, 65 W)"],init:""},
   {id:"board",type:"select",label:"Motherboard",opts:["","ASRock B650 Pro (AM5, ATX, DDR5 DIMM, 2× M.2 NVMe)","MSI Z890 Tomahawk (LGA 1851, ATX, DDR5 DIMM, 3× M.2 NVMe)","Gigabyte B550I (AM4, Mini-ITX, DDR4 DIMM, 1× M.2 NVMe)","ASUS B760M (LGA 1700, Micro-ATX, DDR4 DIMM, 2× M.2 NVMe)"],init:""}]},
  {name:"Memory & storage",fields:[
   {id:"ram",type:"select",label:"Memory",opts:["","64 GB (2×32 GB) DDR5-6000 DIMM","64 GB (2×32 GB) DDR4-3200 DIMM","64 GB (2×32 GB) DDR5-5600 SODIMM"],init:""},
   {id:"disk",type:"select",label:"System drive",opts:["","2 TB M.2 NVMe PCIe 4.0 SSD","2 TB 2.5-inch SATA SSD","4 TB 5,400 rpm hard drive"],init:""}]},
  {name:"Power & case",fields:[
   {id:"psu",type:"select",label:"Power supply",opts:["","550 W 80 PLUS Bronze (2× 8-pin PCIe)","750 W 80 PLUS Bronze (2× 8-pin PCIe only)","850 W 80 PLUS Gold ATX 3.1 (1× 12V-2x6)"],init:""},
   {id:"case",type:"select",label:"Case",opts:["","Mid-tower ATX case (fits ATX, Micro-ATX, Mini-ITX)","Mini-ITX small form factor case"],init:""},
   {type:"calc",fn:s=>{const c=(s.cpu.match(/(\d+) W\)/)||[])[1];return c?`Estimated load: ${+c} W CPU + 285 W GPU + 75 W other = ${+c+360} W\nWith 30% headroom: about ${Math.round((+c+360)*1.3)} W`:"Pick a CPU to see the estimated power load."}}]}],
 tasks:[
  ["An 8+ core CPU whose socket matches the motherboard",s=>sock(s.cpu)&&sock(s.cpu)===sock(s.board)&&+(s.cpu.match(/(\d+) cores/)||[0,0])[1]>=8],
  ["Memory matches the board's DDR generation and module type (DIMM)",s=>{const g=(s.board.match(/DDR\d/)||[])[0];return g&&s.ram.includes(g+"-")&&/ DIMM/.test(s.ram)}],
  ["A full-size ATX board in a case that fits it",s=>/, ATX,/.test(s.board)&&/^Mid-tower/.test(s.case)],
  ["NVMe storage on a board with an M.2 NVMe slot",s=>/NVMe/.test(s.disk)&&/M\.2 NVMe/.test(s.board)],
  ["The PSU covers the load with headroom and has the 12V-2x6 connector",s=>/^850 W/.test(s.psu)]],
 hints:["Sockets must match exactly: AM5 with AM5, LGA 1851 with LGA 1851.","SODIMMs are laptop and mini-PC memory. Desktop boards take DIMMs of their own DDR generation.","The load is about 480 W, so aim for roughly 630 W or more, and check the GPU connector."],
 solution:[["cpu","AMD Ryzen 9 9900X (AM5, 12 cores, 120 W)"],["board","ASRock B650 Pro (AM5, ATX, DDR5 DIMM, 2× M.2 NVMe)"],["ram","64 GB (2×32 GB) DDR5-6000 DIMM"],["disk","2 TB M.2 NVMe PCIe 4.0 SSD"],["psu","850 W 80 PLUS Gold ATX 3.1 (1× 12V-2x6)"],["case","Mid-tower ATX case (fits ATX, Micro-ATX, Mini-ITX)"]],
 wrap:"The Intel path (Core Ultra 7 265K + Z890) works too. Compatibility checks: CPU socket = board socket; RAM = board's DDR generation and form factor; board form factor fits the case; NVMe needs an M.2 slot that supports NVMe; PSU wattage ≈ load + 20–30% with the GPU's power connectors."},

/* ---------- 2.6 SOHO router ---------- */
{id:"soho",obj:"2.6",icon:"📶",title:"Secure a SOHO Router",
 device:"SOHO ROUTER · admin console · http://192.168.1.1",
 brief:"A small dental office just plugged in a new wireless router with factory settings. Secure it: change the defaults, patch it, use strong Wi-Fi security, turn off risky convenience features, give patients an isolated guest network, and keep the shared printer on a fixed address.",
 panels:[
  {name:"System",fields:[
   {id:"adminpw",type:"text",label:"Router admin password",init:"admin"},
   {id:"fw",type:"select",label:"Firmware",opts:["1.0.2 (installed)","1.4.7 (latest, install now)"],init:"1.0.2 (installed)"},
   {id:"remote",type:"select",label:"Remote management from the internet (WAN)",opts:["On","Off"],init:"On"}]},
  {name:"Wireless",fields:[
   {id:"ssid",type:"text",label:"Network name (SSID)",init:"Router-3F2A"},
   {id:"sec",type:"select",label:"Security",opts:["Open","WEP","WPA2-Personal (TKIP)","WPA2/WPA3-Personal (AES/SAE)","WPA3-Personal (SAE)"],init:"WPA2-Personal (TKIP)"},
   {id:"psk",type:"text",label:"Wi-Fi passphrase",init:"password1"},
   {id:"wps",type:"toggle",label:"WPS (push-button / PIN setup)",init:true},
   {id:"guest",type:"toggle",label:"Guest network",init:false},
   {id:"guestiso",type:"toggle",label:"Guest client isolation (no access to the office LAN)",init:false}]},
  {name:"LAN / DHCP",fields:[
   {type:"info",html:"LAN 192.168.1.0/24 · router 192.168.1.1 · DHCP pool 192.168.1.100–199<table><tr><th>Device</th><th>MAC</th><th>Current IP</th></tr><tr><td>Front-desk printer</td><td>3C:52:82:1A:4B:7C</td><td>192.168.1.112</td></tr><tr><td>Reception PC</td><td>A4:83:E7:09:11:22</td><td>192.168.1.104</td></tr></table>"},
   {id:"resmac",type:"select",label:"DHCP reservation: device",opts:["","3C:52:82:1A:4B:7C (printer)","A4:83:E7:09:11:22 (reception PC)"],init:""},
   {id:"resip",type:"text",label:"DHCP reservation: IP address",ph:"192.168.1.x",init:""}]},
  {name:"Security",fields:[
   {id:"upnp",type:"toggle",label:"UPnP (apps open ports automatically)",init:true},
   {id:"spi",type:"toggle",label:"SPI firewall",init:true}]}],
 tasks:[
  ["The admin password is changed to 12+ characters",s=>T(s.adminpw)!=="admin"&&T(s.adminpw).length>=12],
  ["The latest firmware is installed",s=>/^1\.4\.7/.test(s.fw)],
  ["Remote management from the internet is off",s=>s.remote==="Off"],
  ["The SSID is no longer the factory default",s=>T(s.ssid)!==""&&lc(s.ssid)!=="router-3f2a"],
  ["WPA3 (or WPA2/WPA3) with a 12+ character passphrase",s=>/WPA3/.test(s.sec)&&T(s.psk).length>=12&&T(s.psk)!=="password1"],
  ["WPS and UPnP are both off",s=>s.wps===false&&s.upnp===false],
  ["An isolated guest network is on",s=>s.guest===true&&s.guestiso===true],
  ["The printer has a DHCP reservation on 192.168.1.2–254",s=>{const x=inNet(s.resip,"192.168.1");return /printer/.test(s.resmac)&&x!==null&&x>=2&&x<=254}],
  ["The firewall stays on",s=>s.spi===true]],
 hints:["Default credentials and default SSIDs are published online for every router model.","WEP and TKIP are broken. Use WPA3, or WPA2/WPA3 transition mode for older devices.","WPS PINs can be brute-forced, and UPnP lets malware open ports without asking."],
 solution:[["adminpw","Dental!Office-2026"],["fw","1.4.7 (latest, install now)"],["remote","Off"],["ssid","SmileDental-Staff"],["sec","WPA2/WPA3-Personal (AES/SAE)"],["psk","Bright-Teeth-Rocky-42"],["wps",false],["guest",true],["guestiso",true],["resmac","3C:52:82:1A:4B:7C (printer)"],["resip","192.168.1.50"],["upnp",false]],
 wrap:"SOHO hardening checklist: change default credentials, update firmware, disable remote (WAN) admin, rename the SSID, use WPA3 or WPA2/WPA3 with a long passphrase, disable WPS and UPnP, isolate guests, keep the firewall on, and give printers a reservation or a static address."},

/* ---------- 1.3 company phone ---------- */
{id:"phone",obj:"1.3",icon:"📱",title:"Set Up a Company Phone",
 device:"COMPANY PHONE · Settings",
 brief:"Configure a new hire's phone. User: Jordan Rivera, domain account <b>jrivera</b>, email <b>j.rivera@contoso.com</b>, mail server <b>mail.contoso.com</b> (Exchange). Join the corporate Wi-Fi (CORP-SECURE). The MDM policy requires a 6-digit or longer screen lock. Jordan travels abroad next week with no international plan, uses a JBR work headset, and wants the maps app to see location only while it's open.",
 panels:[
  {name:"Network",fields:[
   {id:"wifi",type:"select",label:"Wi-Fi network",opts:["Not connected","CoffeeShop-Free (open)","CORP-GUEST (WPA2-Personal)","CORP-SECURE (WPA2-Enterprise)"],init:"Not connected"},
   {id:"wifiuser",type:"text",label:"Wi-Fi username (enterprise networks)",ph:"domain username",init:""},
   {id:"roam",type:"toggle",label:"Data roaming",init:true},
   {id:"wificall",type:"toggle",label:"Wi-Fi calling",init:false}]},
  {name:"Accounts",fields:[
   {id:"acct",type:"select",label:"Account type",opts:["","IMAP","POP3","Exchange / Microsoft 365"],init:""},
   {id:"email",type:"text",label:"Email address",init:""},
   {id:"server",type:"text",label:"Server",ph:"mail.example.com",init:""},
   {id:"ssl",type:"toggle",label:"Use SSL/TLS",init:false}]},
  {name:"Security",fields:[
   {id:"lock",type:"select",label:"Screen lock",opts:["None","Swipe","4-digit PIN","6-digit PIN or longer passcode"],init:"None"},
   {id:"mdm",type:"toggle",label:"Enroll in company MDM (work profile)",init:false}]},
  {name:"Bluetooth",fields:[
   {id:"bt",type:"toggle",label:"Bluetooth",init:false},
   {id:"pair",type:"select",label:"Pair with device",opts:["","Car-Audio-77","JBR-Headset-2","Unknown device 4F:1A"],init:""}]},
  {name:"Privacy",fields:[
   {id:"maploc",type:"select",label:"Maps app: location access",opts:["Never","Ask next time","While using the app","Always"],init:"Never"}]}],
 tasks:[
  ["Joined CORP-SECURE with Jordan's domain account",s=>/CORP-SECURE/.test(s.wifi)&&lc(s.wifiuser).replace(/^contoso\\/,"")==="jrivera"],
  ["Exchange account for j.rivera@contoso.com on mail.contoso.com with SSL/TLS",s=>/Exchange/.test(s.acct)&&lc(s.email)==="j.rivera@contoso.com"&&lc(s.server)==="mail.contoso.com"&&s.ssl===true],
  ["A screen lock that meets policy, and the phone is enrolled in MDM",s=>/^6-digit/.test(s.lock)&&s.mdm===true],
  ["Paired with the work headset",s=>s.bt===true&&/JBR/.test(s.pair)],
  ["Data roaming is off for the trip",s=>s.roam===false],
  ["Maps can use location only while the app is open",s=>s.maploc==="While using the app"]],
 hints:["WPA2-Enterprise logs in each user with their own credentials (802.1X).","Exchange accounts sync mail, calendar and contacts; always use SSL/TLS.","Turn Bluetooth on before you pair, and pick the device the ticket names."],
 solution:[["wifi","CORP-SECURE (WPA2-Enterprise)"],["wifiuser","jrivera"],["acct","Exchange / Microsoft 365"],["email","j.rivera@contoso.com"],["server","mail.contoso.com"],["ssl",true],["lock","6-digit PIN or longer passcode"],["mdm",true],["bt",true],["pair","JBR-Headset-2"],["roam",false],["maploc","While using the app"]],
 wrap:"Corporate phone setup: enterprise Wi-Fi with individual credentials, an Exchange/Microsoft 365 account over TLS for mail, calendar and contacts, an MDM-compliant passcode plus enrollment, Bluetooth pairing, data roaming off without an international plan, and least-privilege app permissions."},

/* ---------- 3.7 multifunction printer ---------- */
{id:"mfp",obj:"3.7",icon:"🖨️",title:"Deploy an Office Multifunction Printer",
 device:"MULTIFUNCTION PRINTER · embedded web server",
 brief:"Deploy a new MFP for a design studio. Network: 192.168.20.0/24, router 192.168.20.1, DHCP pool .100–.199. Designers need consistent graphics output. Save paper by default. HR prints confidential documents. Scans must go to the file share <b>\\\\fs01\\scans</b> using the <b>svc-scan</b> account. Lock down the printer's settings and keep a record of who prints what.",
 panels:[
  {name:"Network",fields:[
   {type:"info",html:"Office network 192.168.20.0/24 · router 192.168.20.1 · DHCP pool 192.168.20.100–199"},
   {id:"ipmode",type:"select",label:"IPv4 configuration",opts:["DHCP","Static"],init:"DHCP"},
   {id:"ip",type:"text",label:"IP address",ph:"192.168.20.x",init:""},
   {id:"mask",type:"text",label:"Subnet mask",init:"255.255.255.0"},
   {id:"gw",type:"text",label:"Default gateway",init:""}]},
  {name:"Printing",fields:[
   {id:"driver",type:"select",label:"Driver to deploy on the design PCs",opts:["Generic text-only","PCL 6","PostScript 3"],init:"PCL 6"},
   {id:"duplex",type:"select",label:"Default duplex",opts:["Off (one-sided)","On (two-sided, long edge)"],init:"Off (one-sided)"}]},
  {name:"Security",fields:[
   {id:"held",type:"select",label:"Job release",opts:["Print immediately","Hold jobs until the user enters a PIN at the printer"],init:"Print immediately"},
   {id:"adminpw",type:"text",label:"Admin password",ph:"not set",init:""},
   {id:"audit",type:"toggle",label:"Job accounting / audit log",init:false}]},
  {name:"Scan",fields:[
   {id:"scan",type:"select",label:"Scan destination",opts:["Email only","SMB network folder","FTP server (unencrypted)"],init:"Email only"},
   {id:"path",type:"text",label:"Network folder path",ph:"\\\\server\\share",init:""},
   {id:"suser",type:"text",label:"Folder account",init:""}]}],
 tasks:[
  ["A static IP outside the DHCP pool, /24 mask, gateway 192.168.20.1",s=>{const x=inNet(s.ip,"192.168.20");return s.ipmode==="Static"&&x!==null&&x>=2&&x<=254&&x!==1&&!(x>=100&&x<=199)&&T(s.mask)==="255.255.255.0"&&T(s.gw)==="192.168.20.1"}],
  ["The PostScript driver for the design team",s=>/PostScript/.test(s.driver)],
  ["Two-sided printing by default",s=>/^On/.test(s.duplex)],
  ["Confidential jobs are held until PIN release",s=>/^Hold/.test(s.held)],
  ["An admin password (8+ characters) and the audit log are on",s=>T(s.adminpw).length>=8&&s.audit===true],
  ["Scans go to \\\\fs01\\scans over SMB with svc-scan",s=>/^SMB/.test(s.scan)&&lc(s.path).replace(/\//g,"\\").replace(/\\+$/,"")==="\\\\fs01\\scans"&&lc(s.suser).replace(/^.*\\/,"")==="svc-scan"]],
 hints:["Printers need an address that never changes. Static addresses must be outside the DHCP pool.","PostScript is device-independent and best for design work; PCL is great for general office printing.","Secured (held) printing keeps pages out of the tray until the owner is standing at the printer."],
 solution:[["ipmode","Static"],["ip","192.168.20.25"],["mask","255.255.255.0"],["gw","192.168.20.1"],["driver","PostScript 3"],["duplex","On (two-sided, long edge)"],["held","Hold jobs until the user enters a PIN at the printer"],["adminpw","Mfp-Admin-2026"],["audit",true],["scan","SMB network folder"],["path","\\\\fs01\\scans"],["suser","svc-scan"]],
 wrap:"Printer deployment: a fixed address (static outside the pool, or a reservation), the right driver language, sensible defaults like duplex, secured/PIN release for confidential jobs, an admin password with audit logging, and scan-to-SMB with a dedicated service account."},

/* ---------- 4.1 sandbox VM ---------- */
{id:"vm",obj:"4.1",icon:"🧪",title:"Build a Malware Sandbox VM",
 device:"HYPERVISOR · New virtual machine · host: 16 GB RAM, 8 cores, VT-x on",
 brief:"A security analyst needs a Windows 11 VM to open suspicious email attachments safely. It must meet Windows 11's requirements, leave the host enough memory, keep malware away from every real network and from the host, and be easy to roll back to a clean state after each test.",
 panels:[
  {name:"Hardware",fields:[
   {id:"ram",type:"select",label:"Memory",opts:["2 GB","4 GB","8 GB","16 GB"],init:"2 GB"},
   {id:"vcpu",type:"select",label:"Virtual CPUs",opts:["1","2","4","8"],init:"1"},
   {id:"disk",type:"select",label:"Virtual disk",opts:["32 GB","64 GB","128 GB"],init:"32 GB"}]},
  {name:"Firmware",fields:[
   {id:"fw",type:"select",label:"Firmware",opts:["BIOS (legacy)","UEFI"],init:"BIOS (legacy)"},
   {id:"sb",type:"toggle",label:"Secure Boot",init:false},
   {id:"vtpm",type:"toggle",label:"Virtual TPM 2.0",init:false}]},
  {name:"Network",fields:[
   {id:"net",type:"select",label:"Network adapter",opts:["NAT","Bridged","Host-only","Internal network (VMs only)","Not connected"],init:"NAT"}]},
  {name:"Integration",fields:[
   {id:"share",type:"toggle",label:"Shared folder (host Downloads)",init:true},
   {id:"clip",type:"select",label:"Shared clipboard",opts:["Bidirectional","Disabled"],init:"Bidirectional"}]},
  {name:"Snapshots",fields:[
   {id:"snap",type:"toggle",label:"Take a \"Clean install\" snapshot after setup",init:false}]}],
 tasks:[
  ["Windows 11 minimums: 4 GB+ RAM, 2+ vCPUs, 64 GB+ disk",s=>parseInt(s.ram)>=4&&+s.vcpu>=2&&parseInt(s.disk)>=64],
  ["The host keeps memory for itself (not all 16 GB)",s=>s.ram!=="16 GB"],
  ["UEFI with Secure Boot and a virtual TPM",s=>s.fw==="UEFI"&&s.sb===true&&s.vtpm===true],
  ["The VM can't reach the LAN, the internet or the host",s=>/^Internal|^Not connected/.test(s.net)],
  ["No shared folder or shared clipboard with the host",s=>s.share===false&&s.clip==="Disabled"],
  ["A clean snapshot to roll back to after each test",s=>s.snap===true]],
 hints:["Windows 11 needs 4 GB RAM, 2 cores, 64 GB storage, UEFI Secure Boot and TPM 2.0.","NAT and bridged both reach real networks; host-only reaches the host.","Shared folders and clipboards are paths for malware to reach the host."],
 solution:[["ram","8 GB"],["vcpu","2"],["disk","64 GB"],["fw","UEFI"],["sb",true],["vtpm",true],["net","Internal network (VMs only)"],["share",false],["clip","Disabled"],["snap",true]],
 wrap:"Sandbox VMs: meet the guest OS requirements without starving the host, isolate the network (internal or disconnected), remove host integration features, and revert to a clean snapshot after every test."},

/* ---------- 3.4 RAID array ---------- */
{id:"raid",obj:"3.4",also:["5.2"],icon:"💽",title:"Configure a RAID Array",
 device:"RAID CONTROLLER SETUP · 6 bays · 4 TB SAS drive in each",
 brief:"Build the file server's array. It must keep running if <b>any two</b> drives fail at the same time, provide at least <b>12 TB</b> usable, and keep one drive as a <b>dedicated hot spare</b> so a rebuild starts automatically. Use all six drives.",
 panels:[
  {name:"Create array",fields:[
   {id:"level",type:"select",label:"RAID level",opts:["","RAID 0","RAID 1","RAID 5","RAID 6","RAID 10"],init:""},
   {id:"b1",type:"toggle",label:"Bay 1 (4 TB) in array",on:"Member",off:"Not used",init:false},
   {id:"b2",type:"toggle",label:"Bay 2 (4 TB) in array",on:"Member",off:"Not used",init:false},
   {id:"b3",type:"toggle",label:"Bay 3 (4 TB) in array",on:"Member",off:"Not used",init:false},
   {id:"b4",type:"toggle",label:"Bay 4 (4 TB) in array",on:"Member",off:"Not used",init:false},
   {id:"b5",type:"toggle",label:"Bay 5 (4 TB) in array",on:"Member",off:"Not used",init:false},
   {id:"b6",type:"toggle",label:"Bay 6 (4 TB) in array",on:"Member",off:"Not used",init:false},
   {type:"calc",fn:s=>{const n=[1,2,3,4,5,6].filter(i=>s["b"+i]).length,c=raidCap(s.level,n);return `Members: ${n}\nUsable capacity: ${c===null?"invalid for this RAID level":c+" TB"}\nSurvives: ${({"RAID 0":"no failures","RAID 1":"1 failure","RAID 5":"1 failure","RAID 6":"any 2 failures","RAID 10":"1 per mirror pair"})[s.level]||"—"}`}}]},
  {name:"Hot spare",fields:[
   {id:"spare",type:"select",label:"Dedicated hot spare",opts:["None","Bay 1","Bay 2","Bay 3","Bay 4","Bay 5","Bay 6"],init:"None"}]}],
 tasks:[
  ["The array survives any two simultaneous drive failures",s=>s.level==="RAID 6"],
  ["At least 12 TB usable",s=>(raidCap(s.level,[1,2,3,4,5,6].filter(i=>s["b"+i]).length)||0)>=12],
  ["A dedicated hot spare that isn't also an array member",s=>s.spare!=="None"&&!s["b"+s.spare.slice(-1)]],
  ["All six drives are used (array members plus the spare)",s=>{const n=[1,2,3,4,5,6].filter(i=>s["b"+i]).length;return s.spare!=="None"&&!s["b"+s.spare.slice(-1)]&&n===5}]],
 hints:["Only one RAID level survives any two failures.","RAID 6 usable capacity = (members − 2) × drive size.","Five members plus one spare uses all six bays."],
 solution:[["level","RAID 6"],["b1",true],["b2",true],["b3",true],["b4",true],["b5",true],["spare","Bay 6"]],
 wrap:"RAID 6 with five 4 TB drives gives (5 − 2) × 4 = 12 TB and survives two failures; the hot spare starts rebuilding automatically when a member fails. RAID 10 with four drives would give 8 TB and can lose two drives only if they're in different mirror pairs. RAID is not a backup."},

/* ---------- 5.5 TCP/IP fix (also 2.6) ---------- */
{id:"ipfix",obj:"5.5",also:["2.6"],icon:"🌐",title:"Fix a PC's IPv4 Settings",
 device:"WINDOWS · Internet Protocol Version 4 (TCP/IPv4) Properties",
 brief:"Ticket: \"The accounting PC can't reach the internet or the file server, and sometimes Payroll's PC drops off the network too.\" The network team says this VLAN is <b>10.20.30.0/24</b> with <b>no DHCP</b>. Gateway <b>10.20.30.1</b>. Internal DNS <b>10.20.30.10</b> and <b>10.20.30.11</b>. Static range <b>.20–.49</b>; addresses .20–.27 are already in use (Payroll's PC is .25). Fix this PC's settings.",
 panels:[
  {name:"General",fields:[
   {id:"mode",type:"select",label:"Address assignment",opts:["Obtain an IP address automatically","Use the following IP address"],init:"Use the following IP address"},
   {id:"ip",type:"text",label:"IP address",init:"10.20.30.25"},
   {id:"mask",type:"text",label:"Subnet mask",init:"255.255.0.0"},
   {id:"gw",type:"text",label:"Default gateway",init:"10.20.31.1"},
   {id:"dns1",type:"text",label:"Preferred DNS server",init:"8.8.8.8"},
   {id:"dns2",type:"text",label:"Alternate DNS server",init:""}]},
  {name:"Test",fields:[
   {type:"info",html:"Live results with the settings you've entered:"},
   {type:"calc",fn:s=>ipTest(s)}]}],
 tasks:[
  ["A static address (this VLAN has no DHCP)",s=>/^Use/.test(s.mode)],
  ["A free address in the static range (.28–.49)",s=>{const x=inNet(s.ip,"10.20.30");return /^Use/.test(s.mode)&&x!==null&&x>=28&&x<=49}],
  ["The subnet mask for a /24",s=>T(s.mask)==="255.255.255.0"],
  ["A default gateway on this subnet",s=>T(s.gw)==="10.20.30.1"],
  ["Both internal DNS servers, so company names resolve",s=>[T(s.dns1),T(s.dns2)].sort().join()==="10.20.30.10,10.20.30.11"]],
 hints:["\"Obtain automatically\" would give an APIPA address here, because there's no DHCP server.","Payroll drops off because this PC uses the same address as Payroll (.25).","Public DNS servers like 8.8.8.8 can't resolve internal names such as fs01.corp.local."],
 solution:[["mode","Use the following IP address"],["ip","10.20.30.28"],["mask","255.255.255.0"],["gw","10.20.30.1"],["dns1","10.20.30.10"],["dns2","10.20.30.11"]],
 wrap:"Static IPv4 needs a unique address in the right range, the correct mask, a gateway on the same subnet, and DNS servers that know internal names. Duplicate addresses knock both devices off intermittently; a gateway outside the subnet breaks everything off-subnet; public DNS breaks internal name lookups."}
];

function raidCap(level,n){if(!level||!n)return null;if(level==="RAID 0")return n>=2?n*4:null;if(level==="RAID 1")return n===2?4:null;if(level==="RAID 5")return n>=3?(n-1)*4:null;if(level==="RAID 6")return n>=4?(n-2)*4:null;if(level==="RAID 10")return n>=4&&n%2===0?n/2*4:null;return null}
function ipTest(s){const auto=/^Obtain/.test(s.mode),ip=auto?"169.254.71.9":T(s.ip),o=ip4(ip),mask=T(s.mask),x=inNet(ip,"10.20.30");
  const L=[`C:\\> ipconfig\n   IPv4 Address . . : ${ip}${auto?" (APIPA: no DHCP server answered)":""}\n   Subnet Mask . . : ${auto?"255.255.0.0":mask}\n   Default Gateway : ${auto?"":T(s.gw)}`];
  const local=!auto&&x!==null&&mask==="255.255.255.0",conflict=!auto&&x!==null&&x>=20&&x<=27,gwOk=local&&T(s.gw)==="10.20.30.1";
  if(conflict)L.push(`Windows: An IP address conflict was detected (10.20.30.${x} is already in use).`);
  L.push(`C:\\> ping 10.20.30.1\n   ${!o||auto?"Destination host unreachable.":conflict?"Request timed out. (address conflict)":local?"Reply from 10.20.30.1: time<1ms":"Destination host unreachable (wrong subnet or mask)."}`);
  L.push(`C:\\> ping 1.1.1.1\n   ${gwOk&&!conflict?"Reply from 1.1.1.1: time=12ms":"Request timed out / no route (check the gateway)."}`);
  const dns=[T(s.dns1),T(s.dns2)],intDns=dns.some(d=>d==="10.20.30.10"||d==="10.20.30.11");
  L.push(`C:\\> nslookup fs01.corp.local\n   ${!gwOk&&!local?"DNS request timed out.":conflict?"DNS request timed out.":intDns?"Name: fs01.corp.local  Address: 10.20.30.40":"*** "+(dns[0]||"(no server)")+" can't find fs01.corp.local: Non-existent domain"}`);
  return esc(L.join("\n\n"))}
}
