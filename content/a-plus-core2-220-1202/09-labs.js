/* ----- Hands-on labs (original). Each task is checked against the lab's settings state. ----- */
{
const T=s=>String(s==null?"":s).trim(), lc=s=>T(s).toLowerCase();
const RANK={"None":0,"Read":1,"Modify":2,"Full":3},NAME=["None","Read","Modify","Full"];
const shareLvl=v=>({"Full Control":3,"Change":2,"Read":1})[v]||0;
const ntfsLvl=v=>({"Full Control":3,"Modify":2,"Read & execute":1})[v]||0;
function eff(s,who){const groups={finance:["nFinance","nUsers"],manager:["nManagers","nUsers"],other:["nUsers"]}[who];
  let n=Math.max(...groups.map(g=>ntfsLvl(s[g])));if(s.inherit)n=Math.max(n,1);return NAME[Math.min(n,shareLvl(s.share))]}
const STEPS=["","Investigate and verify the malware symptoms","Quarantine the infected system","Disable System Restore","Update the anti-malware software","Scan and remove the malware (Safe Mode or preinstallation environment)","Schedule scans and run updates","Enable System Restore and create a restore point","Educate the end user","Create a restore point to save the current state","Pay the ransom to unlock files","Delete the user's profile"];
const permBits=s=>[["or","ow","ox"],["gr","gw","gx"],["tr","tw","tx"]].map(t=>(s[t[0]]?4:0)+(s[t[1]]?2:0)+(s[t[2]]?1:0));
const permStr=s=>[["or","ow","ox"],["gr","gw","gx"],["tr","tw","tx"]].map(t=>(s[t[0]]?"r":"-")+(s[t[1]]?"w":"-")+(s[t[2]]?"x":"-")).join("");
const bit=(id,label,init)=>({id,type:"toggle",label,init,on:"Allowed",off:"Not allowed"});

EXAM.labs=[
/* ---------- 2.7 / 2.2 Windows hardening ---------- */
{id:"winsec",obj:"2.7",also:["2.2"],icon:"🛡️",title:"Lock Down a Shared Office PC",
 device:"WINDOWS 11 PRO · Settings, Local Security Policy and Computer Management",
 brief:"A front-office PC was set up carelessly. Harden it: the Guest account and the default Administrator name are both still in use. Maria uses the PC daily and should not be an admin. A contractor, <b>tlee</b>, must lose access when the contract ends on <b>December 31, 2026</b>. Passwords need at least 12 characters, accounts should lock after 5 bad attempts, and the screen should lock after 10 idle minutes. Keep UAC on, stop USB media from auto-running, and protect the data if the PC is stolen.",
 panels:[
  {name:"Accounts",fields:[
   {id:"guest",type:"toggle",label:"Guest account",init:true,on:"Enabled",off:"Disabled"},
   {id:"adminName",type:"text",label:"Built-in Administrator account name",init:"Administrator"},
   {id:"adminState",type:"select",label:"Built-in Administrator account status",opts:["Enabled","Disabled"],init:"Enabled"},
   {id:"maria",type:"select",label:"Account type for Maria",opts:["Administrator","Standard user"],init:"Administrator"},
   {id:"tleeExp",type:"text",label:"Account expiration for tlee (YYYY-MM-DD, or Never)",init:"Never"}]},
  {name:"Policies",fields:[
   {id:"minLen",type:"select",label:"Minimum password length",opts:["6","8","12","14"],init:"6"},
   {id:"lockout",type:"select",label:"Account lockout threshold",opts:["0 (never lock)","5 invalid attempts","50 invalid attempts"],init:"0 (never lock)"},
   {id:"idle",type:"select",label:"Lock the screen after inactivity",opts:["Never","10 minutes","2 hours"],init:"Never"}]},
  {name:"Security",fields:[
   {id:"uac",type:"select",label:"User Account Control",opts:["Never notify","Notify only when apps try to make changes (default)","Always notify"],init:"Never notify"},
   {id:"autoplay",type:"toggle",label:"AutoPlay for all media and devices",init:true,on:"On",off:"Off"},
   {id:"bitlocker",type:"toggle",label:"BitLocker on drive C:",init:false,on:"On",off:"Off"},
   {id:"rtp",type:"toggle",label:"Microsoft Defender real-time protection",init:false,on:"On",off:"Off"}]}],
 tasks:[
  ["The Guest account is disabled",s=>s.guest===false],
  ["The built-in Administrator is renamed or disabled",s=>s.adminState==="Disabled"||(T(s.adminName)!==""&&lc(s.adminName)!=="administrator")],
  ["Maria uses a standard account",s=>s.maria==="Standard user"],
  ["tlee's account expires on 2026-12-31",s=>/^2026-12-31$/.test(T(s.tleeExp))],
  ["12+ character passwords and lockout after 5 bad attempts",s=>+s.minLen>=12&&/^5 /.test(s.lockout)],
  ["The screen locks after 10 idle minutes",s=>s.idle==="10 minutes"],
  ["UAC is on",s=>s.uac!=="Never notify"],
  ["AutoPlay off, BitLocker on, real-time protection on",s=>s.autoplay===false&&s.bitlocker===true&&s.rtp===true]],
 hints:["The Guest account and the well-known Administrator name are easy targets.","Account expiration dates end contractor access automatically.","BitLocker protects data at rest if the PC is stolen; AutoPlay off stops USB media from running programs."],
 solution:[["guest",false],["adminName","FO-Admin"],["adminState","Disabled"],["maria","Standard user"],["tleeExp","2026-12-31"],["minLen","12"],["lockout","5 invalid attempts"],["idle","10 minutes"],["uac","Notify only when apps try to make changes (default)"],["autoplay",false],["bitlocker",true],["rtp",true]],
 wrap:"Workstation hardening: disable Guest, rename or disable the default admin, use standard accounts for daily work, set expiration dates for temporary accounts, enforce length and lockout, use screen locks, keep UAC on, disable AutoRun/AutoPlay, encrypt data at rest and keep antivirus protection on."},

/* ---------- 2.2 share + NTFS permissions ---------- */
{id:"ntfs",obj:"2.2",icon:"🗂️",title:"Set Share and NTFS Permissions",
 device:"FILE SERVER FS01 · D:\\Finance · shared as \\\\fs01\\Finance",
 brief:"Set permissions on the Finance folder so that, over the network: members of <b>Finance</b> can create, edit and delete files but can't change permissions; <b>Managers</b> can only read; <b>every other domain user</b> has no access. Everyone is a member of Domain Users. Remember: over the network, the more restrictive of share and NTFS permissions wins.",
 panels:[
  {name:"Share permissions",fields:[
   {id:"share",type:"select",label:"Share permission for Authenticated Users",opts:["Full Control","Change","Read","(removed)"],init:"Read"}]},
  {name:"NTFS permissions",fields:[
   {id:"inherit",type:"toggle",label:"Inherit permissions from D:\\ (gives Domain Users Read)",init:true,on:"Inheriting",off:"Not inheriting"},
   {id:"nUsers",type:"select",label:"Domain Users",opts:["Full Control","Modify","Read & execute","(removed)"],init:"Read & execute"},
   {id:"nFinance",type:"select",label:"Finance",opts:["Full Control","Modify","Read & execute","(removed)"],init:"Read & execute"},
   {id:"nManagers",type:"select",label:"Managers",opts:["Full Control","Modify","Read & execute","(removed)"],init:"(removed)"}]},
  {name:"Effective access",fields:[
   {type:"info",html:"Effective access over the network with your current settings:"},
   {type:"calc",fn:s=>`Finance member : ${eff(s,"finance")}\nManager        : ${eff(s,"manager")}\nOther user     : ${eff(s,"other")}`}]}],
 tasks:[
  ["Finance members get Modify (not Full Control) over the network",s=>eff(s,"finance")==="Modify"],
  ["Managers get Read over the network",s=>eff(s,"manager")==="Read"],
  ["Other domain users get no access",s=>eff(s,"other")==="None"]],
 hints:["Share Read caps everyone at Read over the network, so the share must allow at least Change.","Inheritance from D:\\ quietly gives Domain Users Read. Turn it off.","After disabling inheritance, remove Domain Users and grant Finance Modify and Managers Read & execute."],
 solution:[["share","Change"],["inherit",false],["nUsers","(removed)"],["nFinance","Modify"],["nManagers","Read & execute"]],
 wrap:"Over the network, effective access is the more restrictive of the share and NTFS permissions; NTFS group permissions add up. A common design is a permissive share (Change or Full Control) with precise NTFS permissions. Watch inherited permissions: they can grant access you didn't intend."},

/* ---------- 2.6 malware removal order ---------- */
{id:"malware",obj:"2.6",also:["2.4"],icon:"🦠",title:"Clean Up a Malware Infection",
 device:"HOME PC · Windows 11 Home · pop-ups, a fake antivirus alert and a slow browser",
 brief:"A customer's Windows 11 Home PC shows constant pop-ups and a fake 'virus detected' window. Put CompTIA's SOHO malware removal steps in the correct order (assume reimaging won't be needed), and choose how to scan so the malware can't defend itself.",
 panels:[
  {name:"Steps 1–4",fields:[
   {id:"s1",type:"select",label:"Step 1",opts:STEPS,init:""},
   {id:"s2",type:"select",label:"Step 2",opts:STEPS,init:""},
   {id:"s3",type:"select",label:"Step 3",opts:STEPS,init:""},
   {id:"s4",type:"select",label:"Step 4",opts:STEPS,init:""}]},
  {name:"Steps 5–8",fields:[
   {id:"s5",type:"select",label:"Step 5",opts:STEPS,init:""},
   {id:"s6",type:"select",label:"Step 6",opts:STEPS,init:""},
   {id:"s7",type:"select",label:"Step 7",opts:STEPS,init:""},
   {id:"s8",type:"select",label:"Step 8",opts:STEPS,init:""}]},
  {name:"Scan method",fields:[
   {id:"mode",type:"select",label:"Where to run the scan",opts:["Normal Windows session while browsing","Safe Mode or a preinstallation environment"],init:"Normal Windows session while browsing"}]}],
 tasks:[
  ["Steps 1–2: verify the symptoms, then quarantine",s=>s.s1===STEPS[1]&&s.s2===STEPS[2]],
  ["Step 3: disable System Restore (Windows Home)",s=>s.s3===STEPS[3]],
  ["Steps 4–5: update the anti-malware software, then scan and remove",s=>s.s4===STEPS[4]&&s.s5===STEPS[5]],
  ["Steps 6–8: schedule scans and updates, re-enable System Restore, educate the user",s=>s.s6===STEPS[6]&&s.s7===STEPS[7]&&s.s8===STEPS[8]],
  ["Scan where the malware isn't running",s=>/^Safe Mode/.test(s.mode)]],
 hints:["Confirm it's really malware before doing anything else, then cut it off from the network.","Restore points can hold the infection, so turn System Restore off before cleaning.","A restore point is created only after the system is clean. Teaching the user comes last."],
 solution:[["s1",STEPS[1]],["s2",STEPS[2]],["s3",STEPS[3]],["s4",STEPS[4]],["s5",STEPS[5]],["s6",STEPS[6]],["s7",STEPS[7]],["s8",STEPS[8]],["mode","Safe Mode or a preinstallation environment"]],
 wrap:"CompTIA's order: investigate and verify → quarantine → disable System Restore (Home) → remediate (update anti-malware, scan and remove in Safe Mode or a preinstallation environment, reimage if needed) → schedule scans and run updates → enable System Restore and create a restore point → educate the end user."},

/* ---------- 1.7 Windows client networking ---------- */
{id:"winnet",obj:"1.7",icon:"🌐",title:"Configure a Traveling Laptop's Networking",
 device:"WINDOWS 11 · Network & internet settings, File Explorer and Defender Firewall",
 brief:"Set up a sales rep's laptop. At the hotel tonight it will be on untrusted Wi-Fi. It sometimes tethers to a phone with a small data cap. At the office, web traffic must go through <b>proxy.contoso.com</b> on port <b>8080</b>, except local addresses. It needs the company VPN (<b>vpn.contoso.com</b>), the <b>S:</b> drive mapped to <b>\\\\fs01\\shared</b> at every sign-in, and the PayrollClient app may only accept connections on the domain network.",
 panels:[
  {name:"Wi-Fi & cellular",fields:[
   {id:"hotel",type:"select",label:"Network profile for 'Hotel-Guest' Wi-Fi",opts:["Private network","Public network"],init:"Private network"},
   {id:"metered",type:"toggle",label:"'Phone hotspot' metered connection",init:false,on:"Metered",off:"Not metered"}]},
  {name:"Proxy & VPN",fields:[
   {id:"proxy",type:"toggle",label:"Use a proxy server",init:false,on:"On",off:"Off"},
   {id:"paddr",type:"text",label:"Proxy address",ph:"server name",init:""},
   {id:"pport",type:"text",label:"Proxy port",init:""},
   {id:"bypass",type:"toggle",label:"Don't use the proxy for local addresses",init:false,on:"On",off:"Off"},
   {id:"vpn",type:"text",label:"VPN connection server address",ph:"vpn.example.com",init:""}]},
  {name:"Mapped drive",fields:[
   {id:"letter",type:"select",label:"Drive letter",opts:["","P:","S:","Z:"],init:""},
   {id:"path",type:"text",label:"Folder",ph:"\\\\server\\share",init:""},
   {id:"reconnect",type:"toggle",label:"Reconnect at sign-in",init:false,on:"Yes",off:"No"}]},
  {name:"Firewall",fields:[
   {id:"fwProf",type:"select",label:"Inbound rule 'PayrollClient' applies to",opts:["All profiles","Domain only","Public only"],init:"All profiles"}]}],
 tasks:[
  ["Hotel Wi-Fi uses the Public profile",s=>s.hotel==="Public network"],
  ["The phone hotspot is a metered connection",s=>s.metered===true],
  ["Proxy proxy.contoso.com:8080 with local addresses bypassed",s=>s.proxy===true&&lc(s.paddr)==="proxy.contoso.com"&&T(s.pport)==="8080"&&s.bypass===true],
  ["VPN connection to vpn.contoso.com",s=>lc(s.vpn)==="vpn.contoso.com"],
  ["S: maps to \\\\fs01\\shared and reconnects at sign-in",s=>s.letter==="S:"&&lc(s.path).replace(/\//g,"\\").replace(/\\+$/,"")==="\\\\fs01\\shared"&&s.reconnect===true],
  ["PayrollClient's inbound rule is limited to the domain network",s=>s.fwProf==="Domain only"]],
 hints:["Public turns off discovery and sharing on untrusted networks.","Metered connections cut background downloads like updates and syncing.","Firewall rules can be scoped to the Domain, Private or Public profile."],
 solution:[["hotel","Public network"],["metered",true],["proxy",true],["paddr","proxy.contoso.com"],["pport","8080"],["bypass",true],["vpn","vpn.contoso.com"],["letter","S:"],["path","\\\\fs01\\shared"],["reconnect",true],["fwProf","Domain only"]],
 wrap:"Client networking: Public profile on untrusted networks, metered connections for capped data, proxy settings with local bypass, a VPN for internal resources, persistent mapped drives with UNC paths, and firewall rules scoped to the right network profile."},

/* ---------- 2.8 mobile device policy ---------- */
{id:"mdm",obj:"2.8",also:["3.3"],icon:"📲",title:"Build a Mobile Security Policy",
 device:"MDM CONSOLE · Policy: 'All company and BYOD phones'",
 brief:"Write the MDM policy for company and personal (BYOD) phones. Phones must use a real passcode or biometric and be encrypted, lock quickly when idle, wipe after 10 wrong passcodes, install OS updates within a week, block sideloaded apps and rooted/jailbroken devices, be locatable and remotely wipeable, and keep personal data on BYOD phones untouched by IT.",
 panels:[
  {name:"Device lock",fields:[
   {id:"lock",type:"select",label:"Screen lock requirement",opts:["None","Swipe","4-digit PIN","6-digit PIN, pattern or biometric"],init:"Swipe"},
   {id:"enc",type:"toggle",label:"Require device encryption",init:false,on:"Required",off:"Not required"},
   {id:"auto",type:"select",label:"Auto-lock after",opts:["Never","2 minutes","1 hour"],init:"Never"},
   {id:"wipe",type:"select",label:"After failed passcode attempts",opts:["Do nothing","Wipe after 10 failed attempts"],init:"Do nothing"}]},
  {name:"Apps & updates",fields:[
   {id:"os",type:"select",label:"OS updates",opts:["User decides","Install within 7 days of release"],init:"User decides"},
   {id:"side",type:"toggle",label:"Allow apps from unknown sources",init:true,on:"Allowed",off:"Blocked"},
   {id:"root",type:"select",label:"Rooted or jailbroken devices",opts:["Allow","Block and alert IT"],init:"Allow"}]},
  {name:"Lost devices & BYOD",fields:[
   {id:"locate",type:"toggle",label:"Device locator and remote wipe",init:false,on:"On",off:"Off"},
   {id:"byod",type:"select",label:"Personal (BYOD) phones",opts:["Full device management with full wipe","Work profile with selective wipe"],init:"Full device management with full wipe"}]}],
 tasks:[
  ["A real passcode or biometric, and encryption required",s=>/^6-digit/.test(s.lock)&&s.enc===true],
  ["Auto-lock after 2 minutes and wipe after 10 failed attempts",s=>s.auto==="2 minutes"&&/^Wipe/.test(s.wipe)],
  ["OS updates installed within 7 days",s=>/^Install/.test(s.os)],
  ["Sideloading and rooted/jailbroken devices blocked",s=>s.side===false&&/^Block/.test(s.root)],
  ["Locator and remote wipe on",s=>s.locate===true],
  ["BYOD phones use a work profile with selective wipe",s=>/^Work profile/.test(s.byod)]],
 hints:["Swipe isn't a lock, and encryption depends on a real passcode.","Rooted or jailbroken devices bypass the OS's security model.","BYOD: manage only the company's apps and data, so a wipe removes just those."],
 solution:[["lock","6-digit PIN, pattern or biometric"],["enc",true],["auto","2 minutes"],["wipe","Wipe after 10 failed attempts"],["os","Install within 7 days of release"],["side",false],["root","Block and alert IT"],["locate",true],["byod","Work profile with selective wipe"]],
 wrap:"Mobile security: real screen locks and encryption, short auto-lock, failed-attempt limits, prompt patching, no sideloading or rooted devices, locator and remote wipe, and BYOD work profiles so IT can selectively wipe company data without touching personal content."},

/* ---------- 2.11 browser ---------- */
{id:"browser",obj:"2.11",also:["3.4"],icon:"🧭",title:"Harden a Web Browser",
 device:"BROWSER SETTINGS · company laptop",
 brief:"A user's browser has been redirecting searches since a 'PDF Helper Pro' extension appeared. Clean it up and harden it: patch it, remove anything untrusted, use the company password manager instead of saving passwords in the browser, block pop-ups, encrypt DNS lookups with the company resolver, and stop syncing company browsing data to the user's personal account.",
 panels:[
  {name:"About",fields:[
   {id:"ver",type:"select",label:"Browser version",opts:["Version 118 (two years old), updates off","Latest version, automatic updates on"],init:"Version 118 (two years old), updates off"}]},
  {name:"Extensions",fields:[
   {id:"pdf",type:"toggle",label:"PDF Helper Pro (unknown publisher, installed yesterday)",init:true,on:"Enabled",off:"Removed"},
   {id:"pm",type:"toggle",label:"Contoso Password Manager (verified, company-approved)",init:false,on:"Enabled",off:"Disabled"},
   {id:"ads",type:"toggle",label:"uBlock-style ad blocker (verified publisher)",init:false,on:"Enabled",off:"Disabled"}]},
  {name:"Privacy & security",fields:[
   {id:"popups",type:"toggle",label:"Block pop-ups",init:false,on:"Blocked",off:"Allowed"},
   {id:"dns",type:"select",label:"Secure DNS",opts:["Off","On: company resolver (DNS over HTTPS)"],init:"Off"},
   {id:"savepw",type:"select",label:"Offer to save passwords in the browser",opts:["On","Off"],init:"On"},
   {id:"sync",type:"toggle",label:"Sync browsing data to personal account",init:true,on:"On",off:"Off"}]}],
 tasks:[
  ["The browser is current with automatic updates",s=>/^Latest/.test(s.ver)],
  ["The untrusted PDF Helper Pro extension is removed",s=>s.pdf===false],
  ["The company password manager is on and browser password saving is off",s=>s.pm===true&&s.savepw==="Off"],
  ["Pop-ups are blocked",s=>s.popups===true],
  ["Secure DNS uses the company resolver",s=>/^On/.test(s.dns)],
  ["Personal-account sync is off",s=>s.sync===false]],
 hints:["Unknown extensions that appear right before redirects started are the usual culprit.","Browser patching closes exploited holes; keep auto-update on.","Syncing to a personal account copies company passwords and history off company control."],
 solution:[["ver","Latest version, automatic updates on"],["pdf",false],["pm",true],["savepw","Off"],["popups",true],["dns","On: company resolver (DNS over HTTPS)"],["sync",false]],
 wrap:"Browser security: patch it, allow only trusted extensions, use an approved password manager, block pop-ups, use secure DNS, and control sign-in/sync. After a hijack, also check proxy settings and the hosts file and scan for malware."},

/* ---------- 4.3 backups ---------- */
{id:"backup",obj:"4.3",icon:"💾",title:"Plan a Backup Schedule",
 device:"BACKUP CONSOLE · Accounting office file server",
 brief:"Design backups for a small accounting office. Nightly backups must finish quickly and capture each day's changes; a full backup is fine once a week on Sunday. Follow the 3-2-1 rule (the NAS counts as the second onsite copy), keep daily, weekly and monthly restore points, and prove the backups actually work.",
 panels:[
  {name:"Schedule",fields:[
   {id:"full",type:"select",label:"Full backup",opts:["Daily","Weekly on Sunday","Monthly"],init:"Monthly"},
   {id:"nightly",type:"select",label:"Monday–Saturday nights",opts:["No backup","Incremental","Differential"],init:"No backup"},
   {type:"calc",fn:s=>{const n=s.nightly;if(n==="No backup")return "Restore on Friday: only the last full backup, so the week's work is lost.";return n==="Incremental"?"Restore on Friday: Sunday's full + Monday, Tuesday, Wednesday and Thursday incrementals (in order). Nightly jobs are the smallest and fastest.":"Restore on Friday: Sunday's full + Thursday's differential. Nightly jobs grow larger each day."}}]},
  {name:"Copies",fields:[
   {id:"nas",type:"toggle",label:"Copy to the office NAS",init:true,on:"On",off:"Off"},
   {id:"offsite",type:"select",label:"Offsite copy",opts:["None","USB drive kept in the same office","Encrypted cloud storage"],init:"USB drive kept in the same office"}]},
  {name:"Retention & testing",fields:[
   {id:"ret",type:"select",label:"Retention",opts:["Keep the last 7 days only","Grandfather-father-son (daily, weekly, monthly)"],init:"Keep the last 7 days only"},
   {id:"test",type:"select",label:"Restore testing",opts:["Never (jobs report success)","Monthly test restore"],init:"Never (jobs report success)"}]}],
 tasks:[
  ["A weekly full backup on Sunday",s=>s.full==="Weekly on Sunday"],
  ["The fastest nightly backups that still capture each day's changes",s=>s.nightly==="Incremental"],
  ["3-2-1: an onsite NAS copy plus a real offsite copy",s=>s.nas===true&&/^Encrypted cloud/.test(s.offsite)],
  ["Daily, weekly and monthly restore points",s=>/^Grandfather/.test(s.ret)],
  ["Backups are proven with regular test restores",s=>/^Monthly/.test(s.test)]],
 hints:["Incrementals copy only changes since the last backup of any kind, so nightly jobs stay small.","A USB drive in the same office isn't offsite.","Grandfather-father-son keeps daily, weekly and monthly sets."],
 solution:[["full","Weekly on Sunday"],["nightly","Incremental"],["nas",true],["offsite","Encrypted cloud storage"],["ret","Grandfather-father-son (daily, weekly, monthly)"],["test","Monthly test restore"]],
 wrap:"Incremental = fastest backups, longest restore chain; differential = bigger nightly jobs, simpler restore. 3-2-1 means three copies, two media types, one offsite. GFS gives daily/weekly/monthly recovery points. A backup isn't proven until you restore from it."},

/* ---------- 1.9 Linux ---------- */
{id:"linux",obj:"1.9",icon:"🐧",title:"Fix Linux Permissions and Name Resolution",
 device:"UBUNTU DESKTOP · Terminal (as user jsmith, a sudoer)",
 brief:"The deployment script <b>/opt/app/deploy.sh</b> must be owned by user <b>deploy</b> and group <b>webteam</b>. The owner can read, write and run it; the group can read and run it; everyone else gets nothing. Also make <b>intranet.corp</b> resolve to <b>10.0.5.20</b> on this PC before DNS is updated, and do the admin work the safe way.",
 panels:[
  {name:"Ownership",fields:[
   {id:"owner",type:"select",label:"Owner (chown)",opts:["root","jsmith","deploy"],init:"jsmith"},
   {id:"group",type:"select",label:"Group (chown :group)",opts:["root","users","webteam"],init:"users"}]},
  {name:"Permissions",fields:[
   bit("or","Owner: read",true),bit("ow","Owner: write",true),bit("ox","Owner: execute",false),
   bit("gr","Group: read",true),bit("gw","Group: write",false),bit("gx","Group: execute",false),
   bit("tr","Others: read",true),bit("tw","Others: write",false),bit("tx","Others: execute",false),
   {type:"calc",fn:s=>`$ ls -l /opt/app/deploy.sh\n-${permStr(s)} 1 ${s.owner} ${s.group} 2048 Dec 3 09:14 deploy.sh\n\nNumeric mode: ${permBits(s).join("")}  (chmod ${permBits(s).join("")} deploy.sh)`}]},
  {name:"/etc/hosts",fields:[
   {type:"info",html:"Current file:<pre style='margin:6px 0'>127.0.0.1   localhost\n127.0.1.1   ubuntu-ws</pre>"},
   {id:"hosts",type:"text",label:"Line to add",ph:"IP-address  hostname",init:""}]},
  {name:"Admin method",fields:[
   {id:"how",type:"select",label:"How to make these changes",opts:["Log in as root and stay logged in","Use sudo for each command","chmod 777 everything so no admin rights are needed"],init:"Log in as root and stay logged in"}]}],
 tasks:[
  ["Owned by deploy, group webteam",s=>s.owner==="deploy"&&s.group==="webteam"],
  ["Permissions are 750 (rwxr-x---)",s=>permBits(s).join("")==="750"],
  ["intranet.corp resolves to 10.0.5.20 through /etc/hosts",s=>/^10\.0\.5\.20\s+intranet\.corp(\s|$)/i.test(T(s.hosts))],
  ["Admin work done with sudo",s=>/^Use sudo/.test(s.how)]],
 hints:["r=4, w=2, x=1: owner rwx = 7, group r-x = 5, others none = 0.","/etc/hosts lines are: IP address, whitespace, hostname.","sudo runs single commands as root and logs them; staying logged in as root is risky, and 777 is never the answer."],
 solution:[["owner","deploy"],["group","webteam"],["ox",true],["gx",true],["tr",false],["hosts","10.0.5.20   intranet.corp"],["how","Use sudo for each command"]],
 wrap:"Commands: sudo chown deploy:webteam /opt/app/deploy.sh; sudo chmod 750 /opt/app/deploy.sh; then add '10.0.5.20 intranet.corp' to /etc/hosts with sudo nano /etc/hosts. Use sudo for single admin commands rather than working as root."}
];
}
