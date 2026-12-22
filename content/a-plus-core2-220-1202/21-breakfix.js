/* ----- Terminal Break/Fix tickets for CompTIA A+ Core 2 (220-1202).
   Run by engine/realgear.js + engine/terminal.js. All original content. ----- */
{
const clone=o=>JSON.parse(JSON.stringify(o));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==="object"&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const WIN=(extra)=>merge({
  shell:"win",host:"ACCT-PC07",user:"CONTOSO\\jdoe",home:"C:\\Users\\jdoe",admin:false,cwd:"C:\\Users\\jdoe",groups:["CONTOSO\\Accounting"],
  dirs:["C:\\","C:\\Users","C:\\Users\\jdoe","C:\\Users\\jdoe\\Documents","C:\\Windows","C:\\Windows\\system32","D:\\"],
  files:{"C:\\Users\\jdoe\\Documents\\notes.txt":1200},
  net:{dhcp:true,ip:"10.0.20.57",mask:"255.255.255.0",gw:"10.0.20.1",dns:["10.0.0.10"]},
  env:{linkUp:true,dhcpUp:true,suffix:"contoso.local",gwIp:"10.0.20.1",dcIp:"10.0.0.10",internalDns:["10.0.0.10"],
    up:["10.0.20.1","10.0.0.10","10.0.0.20","10.0.0.21","10.0.0.31","203.0.113.10","23.45.67.89","8.8.8.8","1.1.1.1"],
    names:{"fs01.contoso.local":"10.0.0.20","fs02.contoso.local":"10.0.0.21","dc01.contoso.local":"10.0.0.10","intranet.contoso.local":"10.0.0.31"},
    publicNames:{"www.contoso.com":"203.0.113.10","www.microsoft.com":"23.45.67.89"},
    lease:{dhcp:true,ip:"10.0.20.57",mask:"255.255.255.0",gw:"10.0.20.1",dns:["10.0.0.10"]},
    shares:{"\\\\fs01\\shared":1,"\\\\fs01\\HR":1,"\\\\fs02\\archive":1}},
  dnsCache:{},users:{Administrator:{active:false},Guest:{active:false},jdoe:{active:true}},
  procs:[{pid:912,name:"svchost.exe",system:true},{pid:1888,name:"chrome.exe"},{pid:2204,name:"OUTLOOK.EXE"}],
  conns:[{proto:"TCP",local:"0.0.0.0:135",remote:"0.0.0.0:0",state:"LISTENING",pid:912},{proto:"TCP",local:"10.0.20.57:51210",remote:"142.250.72.14:443",state:"ESTABLISHED",pid:1888}],
  drives:{"S:":"\\\\fs01\\shared"},persist:{"S:":true},gp:{applied:["Default Domain Policy","Contoso-ScreenLock"],pending:[]},
  sys:{corrupt:false,storeCorrupt:false}
},clone(extra||{}));

const LIN=(extra)=>merge({
  shell:"linux",distro:"ubuntu",host:"ws-ubuntu",user:"jsmith",cwd:"/home/jsmith",sudoer:true,
  groups:["sudo","webteam"],users:["root","jsmith","deploy","www-data"],allGroups:["root","jsmith","webteam","users","www-data","adm"],
  files:{"/":{t:"d",owner:"root",group:"root",mode:"755"},"/home":{t:"d",owner:"root",group:"root",mode:"755"},"/home/jsmith":{t:"d",owner:"jsmith",group:"jsmith",mode:"750"},
    "/etc":{t:"d",owner:"root",group:"root",mode:"755"},"/etc/hosts":{t:"f",owner:"root",group:"root",mode:"644",size:80,content:"127.0.0.1   localhost\n127.0.1.1   ws-ubuntu"},
    "/var":{t:"d",owner:"root",group:"root",mode:"755"},"/var/log":{t:"d",owner:"root",group:"syslog",mode:"775"},
    "/var/log/syslog":{t:"f",owner:"syslog",group:"adm",mode:"640",size:0.31e9,content:"Dec  3 09:12:01 ws-ubuntu app[4410]: started"},
    "/var/log/app":{t:"d",owner:"root",group:"root",mode:"755"},"/var/log/app/app.log":{t:"f",owner:"root",group:"root",mode:"644",size:0.22e9,content:"INFO started"},
    "/opt":{t:"d",owner:"root",group:"root",mode:"755"},"/opt/app":{t:"d",owner:"root",group:"root",mode:"755"},
    "/opt/app/deploy.sh":{t:"f",owner:"deploy",group:"webteam",mode:"750",size:2048,content:"#!/bin/bash\necho Deploying...",run:"Deploying... done."}},
  pkgs:{inst:["bash","coreutils","nginx"],avail:{},updated:true},
  svc:{nginx:{active:true,enabled:true,web:"<!DOCTYPE html><h1>Welcome to nginx!</h1>"}},
  net:{ip:"10.0.5.44",dns:["10.0.0.10"]},env:{names:{"www.contoso.com":"203.0.113.10"},up:["203.0.113.10"]},
  mounts:{"/":{dev:"/dev/sda2",size:50e9,base:18e9},"/var":{dev:"/dev/sda3",size:20e9,base:1.6e9}},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:612,name:"/usr/sbin/sshd"},{user:"jsmith",pid:2290,name:"bash"}]
},clone(extra||{}));

EXAM.tbf=(EXAM.tbf||[]).concat([
{id:"tbf_c2_win",obj:"3.1",also:["1.5","2.4"],icon:"🖥️",term:"win",elev:true,
 title:"Accounting Workstation Triage",tag:"Break/Fix · Windows triage",
 device:"COMMAND PROMPT · ACCT-PC07 · Windows 11 Pro",
 decoy:"The monitor cable needs reseating",
 brief:"<i>\"The accounting workstation triggered a helpdesk health alert. Check active network connections, the <b>Guest</b> account status, and Windows system file integrity. Fix only the broken item without killing normal apps.\"</i>",
 base:()=>WIN({}),
 faults:[
  {cause:"Suspicious process updsvc32.exe (PID 4321) is connected to port 4444",
   proof:["netstat -ano","tasklist"],
   proofMatch:[/^netstat\b/i,/^tasklist\b/i],
   proofKw:/\bnetstat\b|\btasklist\b/,
   t:"updsvc32.exe (PID 4321) maintained a suspicious outbound connection to 198.51.100.66:4444",
   apply:s=>{
     s.procs.push({pid:4321,name:"updsvc32.exe"});
     s.conns.push({proto:"TCP",local:"10.0.20.57:51544",remote:"198.51.100.66:4444",state:"ESTABLISHED",pid:4321});
   },
   fix:["netstat -ano",'tasklist /fi "PID eq 4321"',"taskkill /PID 4321 /F"],
   hint:"Run netstat -ano to map connections to PIDs, then identify the PID with tasklist.",
   note:"Always correlate a suspicious TCP connection with its PID before killing anything. Follow up with full malware scanning and remediation.",
   kw:[["Suspicious updsvc32.exe process (PID 4321)",/updsvc32|4321/],["Outbound connection on port 4444",/4444|198\.51\.100\.66|connection|malware/]]},
  {cause:"The built-in Guest account is enabled",
   proof:["net user Guest"],
   proofMatch:[/^net\s+user\s+guest\b/i,/^net\s+user$/i],
   proofKw:/net\s+user|\bguest\b/,
   t:"the built-in Guest account was left active",
   apply:s=>{s.users.Guest.active=true},
   fix:["net user Guest","@elevate","net user Guest /active:no"],
   hint:"Check Guest account status with net user Guest.",
   note:"Leaving the Guest account enabled grants unauthenticated local access and violates basic Windows hardening. Disable it from an elevated prompt.",
   kw:[["The Guest account was enabled/active",/\bguest\b/],["Account should be disabled",/active|enabl|disabl|active:no/]]},
  {cause:"Corrupt Windows system files and component store",
   proof:["sfc /scannow","chkdsk C:"],
   proofMatch:[/^sfc\b/i,/^chkdsk\b/i],
   proofKw:/\bsfc\b|\bdism\b|\bchkdsk\b/,
   t:"protected Windows system files and the DISM component store were corrupted",
   apply:s=>{s.sys.corrupt=true;s.sys.storeCorrupt=true},
   fix:["@elevate","sfc /scannow","DISM /Online /Cleanup-Image /RestoreHealth","sfc /scannow"],
   hint:"Elevate first, run sfc /scannow to detect corruption, then repair the store with DISM before re-running sfc.",
   note:"When sfc reports it cannot repair files, the component store itself is damaged. Run DISM /Online /Cleanup-Image /RestoreHealth first, then run sfc /scannow again.",
   kw:[["Corrupt system files (sfc)",/system file|corrupt|\bsfc\b/],["Component store needed DISM repair",/component store|\bdism\b|restorehealth/]]}
 ],
 tasks:[
  ["No suspicious updsvc32.exe process (PID 4321) is running",s=>!(s.procs||[]).some(p=>p.pid===4321)],
  ["The Guest account is disabled",s=>s.users.Guest&&s.users.Guest.active===false],
  ["System files are intact (no corruption)",s=>!(s.sys&&s.sys.corrupt)]
 ],
 hints:["Check netstat -ano, net user Guest, and (elevated) sfc /scannow.","Remember: DISM /Online /Cleanup-Image /RestoreHealth repairs the store that sfc relies on."],
 wrap:"Windows triage pairs networking (netstat/tasklist), account hygiene (net user), and integrity repair (DISM + sfc)."
},

{id:"tbf_c2_lin",obj:"1.9",also:["3.1"],icon:"🐧",term:"linux",
 title:"Ubuntu Web Workstation Down",tag:"Break/Fix · Linux admin",
 device:"TERMINAL · jsmith@ws-ubuntu · Ubuntu 24.04",
 decoy:"The workstation's NIC lost its IPv4 lease",
 brief:"<i>\"The local dev workstation stopped serving pages or fails deploy checks. Inspect <b>nginx</b>, disk usage on <b>/var</b>, and ownership/mode of <b>/opt/app/deploy.sh</b> (must be <b>deploy:webteam</b> and <b>750</b>). Keep <b>app.log</b> and <b>syslog</b> intact.\"</i>",
 base:()=>LIN({}),
 faults:[
  {cause:"The nginx service is stopped and disabled",
   proof:["systemctl status nginx"],
   proofMatch:[/^systemctl\s+status\b/i],
   proofKw:/\bsystemctl\b/,
   t:"nginx was stopped and disabled at boot",
   apply:s=>{s.svc.nginx.active=false;s.svc.nginx.enabled=false},
   fix:["systemctl status nginx","sudo systemctl enable --now nginx"],
   hint:"Run systemctl status nginx to check whether it is active and enabled.",
   note:"Use sudo systemctl enable --now nginx to start the daemon immediately and ensure it restarts on reboot.",
   kw:[["The nginx service was stopped",/\bnginx\b/],["Disabled at boot / inactive",/stop|dead|inactive|disabl|boot/]]},
  {cause:"A 16.9 GB runaway debug.log filled /var",
   proof:["df -h","sudo du -sh /var/log/app/*"],
   proofMatch:[/^df\b/i,/^du\b/i],
   proofKw:/\bdf\b|\bdu\b/,
   t:"a runaway debug log (/var/log/app/debug.log, 16.9 GB) filled up /var",
   apply:s=>{s.files["/var/log/app/debug.log"]={t:"f",owner:"root",group:"root",mode:"644",size:16.9e9,content:"DEBUG ..."}},
   fix:["df -h","sudo du -sh /var/log/app/*","sudo rm /var/log/app/debug.log"],
   hint:"Check free space with df -h, then drill into /var/log/app with sudo du -sh /var/log/app/*.",
   note:"df shows which filesystem is full; du finds which directory or file is eating the space. Remove only the runaway debug.log and preserve app.log and syslog.",
   kw:[["/var disk was full",/\/var|full|space|16\.9/],["Runaway debug.log file",/debug\.log|debug log|runaway/]]},
  {cause:"/opt/app/deploy.sh has wrong ownership (jsmith:jsmith) and mode (644)",
   proof:["ls -l /opt/app","ls -l /opt/app/deploy.sh"],
   proofMatch:[/^ls\b.*-l/i],
   proofKw:/\bls\s+-l|\bls\b/,
   t:"/opt/app/deploy.sh was owned by jsmith:jsmith with mode 644 instead of deploy:webteam and mode 750",
   apply:s=>{Object.assign(s.files["/opt/app/deploy.sh"],{owner:"jsmith",group:"jsmith",mode:"644"})},
   fix:["ls -l /opt/app","sudo chown deploy:webteam /opt/app/deploy.sh","sudo chmod 750 /opt/app/deploy.sh"],
   hint:"Inspect ownership and permissions with ls -l /opt/app.",
   note:"Without execute permission and webteam group ownership, team members cannot run deploy.sh. Fix with chown deploy:webteam and chmod 750.",
   kw:[["Wrong ownership on deploy.sh (jsmith instead of deploy:webteam)",/deploy\.sh|chown|owner|webteam|jsmith/],["Wrong permissions (644 instead of 750)",/644|750|chmod|permission|execut/]]}
 ],
 tasks:[
  ["nginx is running and enabled at boot",s=>!!(s.svc.nginx&&s.svc.nginx.active&&s.svc.nginx.enabled)],
  ["No runaway debug.log remains, while app.log and syslog are kept",s=>!s.files["/var/log/app/debug.log"]&&!!s.files["/var/log/app/app.log"]&&!!s.files["/var/log/syslog"]],
  ["/opt/app/deploy.sh is owned by deploy:webteam with mode 750",s=>{const f=s.files["/opt/app/deploy.sh"];return !!f&&f.owner==="deploy"&&f.group==="webteam"&&f.mode==="750"}]
 ],
 hints:["Diagnose with systemctl status nginx, df -h, and ls -l /opt/app before making changes.","Use sudo for root-owned files, ownership changes, and systemctl actions."],
 wrap:"Day-to-day Linux support relies on systemctl for services, df/du for storage pressure, and ls -l/chown/chmod for permissions."
},

{id:"tbf_c2_dom",obj:"1.5",also:["1.7","3.1"],icon:"🏢",term:"win",elev:false,
 title:"Domain Policy & Share Access Broken",tag:"Break/Fix · GPO, drives & DNS",
 device:"COMMAND PROMPT · ACCT-PC07 · domain CONTOSO",
 decoy:"The user account password expired in Active Directory",
 brief:"<i>\"Accounting user <b>jdoe</b> reports something isn't right after last night's domain changes: check applied GPOs (<b>Contoso-ScreenLock</b> should be applied), mapped drives (<b>S:</b> should point to <b>\\\\fs01\\shared</b> persistently; retired <b>P:</b> must be gone), and the local DNS cache for <b>intranet</b>.\"</i>",
 base:()=>WIN({}),
 faults:[
  {cause:"Group Policy Contoso-ScreenLock has not been applied yet",
   proof:["gpresult /r"],
   proofMatch:[/^gpresult\b/i],
   proofKw:/\bgpresult\b/,
   t:"the newly linked Contoso-ScreenLock GPO was still pending and not yet applied",
   apply:s=>{s.gp={applied:["Default Domain Policy"],pending:["Contoso-ScreenLock"],logonOnly:true}},
   fix:["gpresult /r","gpupdate /force"],
   hint:"Run gpresult /r to view which GPOs are currently applied.",
   note:"Group Policy refreshes on a background interval. Use gpupdate /force to pull and apply newly linked GPOs right away.",
   kw:[["Contoso-ScreenLock GPO was pending / not applied",/screenlock|gpo|group policy|policy/],["Needed gpupdate to apply",/pending|not applied|gpupdate|refresh|force/]]},
  {cause:"Stale P: drive mapping remains and S: is missing",
   proof:["net use"],
   proofMatch:[/^net\s+use$/i],
   proofKw:/net\s+use/,
   t:"retired share P: (\\\\oldfs\\shared) was still mapped and persistent drive S: (\\\\fs01\\shared) was missing",
   apply:s=>{s.drives={"P:":"\\\\oldfs\\shared"};s.persist={}},
   fix:["net use","net use P: /delete","net use S: \\\\fs01\\shared /persistent:yes"],
   hint:"List current mappings with net use.",
   note:"Delete stale mappings (net use P: /delete) and map the replacement persistently (net use S: \\\\fs01\\shared /persistent:yes) so it reconnects at sign-in.",
   kw:[["Stale P: drive or old share mapping",/\bP:|\boldfs\b|stale|retired/],["Missing persistent S: mapping to \\\\fs01\\shared",/\bS:|fs01|persistent/]]},
  {cause:"Stale DNS cache maps intranet to retired IP 10.0.0.30",
   proof:["ipconfig /displaydns"],
   proofMatch:[/^ipconfig\s+\/displaydns\b/i],
   proofKw:/displaydns|cache/,
   t:"the local DNS resolver cache still pointed intranet.contoso.local to old IP 10.0.0.30 instead of 10.0.0.31",
   apply:s=>{s.dnsCache={"intranet.contoso.local":"10.0.0.30"}},
   fix:["ipconfig /displaydns","ipconfig /flushdns"],
   hint:"Run ipconfig /displaydns to inspect cached DNS records.",
   note:"After a server IP migration, stale entries in the Windows DNS cache keep directing traffic to the old address until flushed with ipconfig /flushdns.",
   kw:[["Stale DNS cache entry for intranet",/stale|cache|10\.0\.0\.30|\.30\b/],["Cleared with flushdns",/flushdns|flush|clear/]]}
 ],
 tasks:[
  ["Contoso-ScreenLock GPO is applied",s=>!!(s.gp&&s.gp.applied.includes("Contoso-ScreenLock"))],
  ["P: is removed and S: is persistently mapped to \\\\fs01\\shared",s=>!s.drives["P:"]&&/^\\\\fs01\\shared$/i.test(s.drives["S:"]||"")&&!!(s.persist&&s.persist["S:"])],
  ["No stale intranet.contoso.local cache entry remains",s=>!(s.dnsCache&&s.dnsCache["intranet.contoso.local"]==="10.0.0.30")]
 ],
 hints:["Inspect each domain resource before changing it: gpresult /r, net use, and ipconfig /displaydns.","Add /persistent:yes when re-mapping S:."],
 wrap:"Domain workstation tickets often trace back to unrefreshed GPOs, legacy drive mappings, or cached DNS answers after server migrations."
}
]);
}
