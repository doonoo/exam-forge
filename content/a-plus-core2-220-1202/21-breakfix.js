/* ----- Terminal Break/Fix tickets for CompTIA A+ Core 2 (220-1202).
   Run by engine/realgear.js + engine/terminal.js (Windows) and engine/linux.js. All original content. ----- */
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

const GB=2**30,LIN=(extra)=>merge({
  shell:"linux",distro:"ubuntu",host:"ws-ubuntu",user:"jsmith",cwd:"/home/jsmith",sudoer:true,
  groups:["sudo","webteam"],users:["root","jsmith","deploy","www-data"],allGroups:["root","jsmith","webteam","users","www-data","adm"],
  files:{"/etc/hosts":{t:"f",owner:"root",group:"root",mode:"644",content:"127.0.0.1   localhost\n127.0.1.1   ws-ubuntu"},
    "/var/log":{t:"d",owner:"root",group:"syslog",mode:"775"},
    "/var/log/syslog":{t:"f",owner:"syslog",group:"adm",mode:"640",size:.31*GB,content:"Dec  3 09:12:01 ws-ubuntu app[4410]: started"},
    "/var/log/app":{t:"d",owner:"root",group:"root",mode:"755"},"/var/log/app/app.log":{t:"f",owner:"root",group:"root",mode:"644",size:.22*GB,content:"INFO  app started"},
    "/opt/app":{t:"d",owner:"root",group:"root",mode:"755"},
    "/opt/app/deploy.sh":{t:"f",owner:"deploy",group:"webteam",mode:"750",content:"#!/bin/bash\necho Deploying...\nrsync -a /opt/app/build/ web01:/srv/www/\necho done.",run:"Deploying...\ndone."}},
  pkgs:{inst:["bash","coreutils","nginx"],avail:{},updated:true},
  svc:{nginx:{active:true,enabled:true,web:"<!DOCTYPE html>\n<h1>Welcome to nginx!</h1>"}},
  net:{ip:"10.0.5.44",dns:["10.0.0.10"]},env:{names:{"www.contoso.com":"203.0.113.10"},up:["203.0.113.10"]},
  mounts:{"/":{dev:"/dev/sda2",size:47*GB,base:17*GB},"/var":{dev:"/dev/sda3",size:20*GB,base:2.4*GB}},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:612,name:"/usr/sbin/sshd"},{user:"jsmith",pid:2290,name:"bash"}]
},clone(extra||{}));

EXAM.tbf=(EXAM.tbf||[]).concat([
{id:"tbf_c2_win",obj:"3.1",also:["1.5","2.4"],icon:"🖥️",term:"win",elev:true,
 title:"Accounting Workstation Triage",tag:"Break/Fix · Windows triage",
 device:"Command Prompt · ACCT-PC07 · Windows 11 Pro",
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
 device:"Terminal · jsmith@ws-ubuntu · Ubuntu 24.04",
 decoy:"The workstation's NIC lost its IPv4 lease",
 brief:"<i>\"The web team's test machine is broken, and all they write is 'it doesn't work any more'. Three things have to be right there. <b>nginx</b> runs and starts at boot. <b>/var</b> has free space, with <b>app.log</b> and <b>syslog</b> still in place. And <b>/opt/app/deploy.sh</b> belongs to <b>deploy:webteam</b> with mode <b>750</b>. One of them isn't. Find it and fix it.\"</i>",
 base:()=>LIN(),
 faults:[
  {cause:"The nginx service is stopped and disabled",
   proof:["systemctl status nginx"],
   proofMatch:[/^(systemctl(\s+(status|list-units|list-unit-files|is-active|is-enabled|is-failed|show|--failed|--all|--type\S*)\b.*)?$|service\b.*\bstatus|journalctl\b)/i,/^(ps|pgrep|pidof|top|htop)\b/i,/^(ss|netstat|lsof)\b/i,/^(curl|wget|nc|nmap)\b/i],
   proofKw:/systemctl|\bservice nginx\b|curl|\bss\b|\bps\b/,
   t:"nginx was stopped, and it was disabled, so it wouldn't have started at the next boot either",
   apply:s=>{s.svc.nginx.active=false;s.svc.nginx.enabled=false},
   fix:["systemctl status nginx","sudo systemctl enable --now nginx","systemctl status nginx"],
   hint:"systemctl status nginx answers both questions: the line Active says whether it runs, the line Loaded says whether it starts at boot.",
   note:"<b>start</b> runs a service now, <b>enable</b> starts it at every boot, and <b>enable --now</b> does both. If you only start it, the ticket comes back after the next restart.",
   kw:[["The service nginx",/nginx|web ?server/],["It was stopped, and disabled at boot",/stop|dead|inactive|disabl|boot|not (running|enabled)/]]},
  {cause:"A 17 GB runaway debug.log filled /var",
   proof:["df -h","sudo du -sh /var/log/app/*"],
   proofMatch:[/^df\b/i,/^du\b/i,/^(ls|ll)\b.*\/var\/log\/app/i,/^find\b.*-size/i,/^(journalctl|tail|cat|less|grep)\b/i],
   proofKw:/\bdf\b|\bdu\b/,
   t:"a debug log that nobody limited (/var/log/app/debug.log, 17 GB) filled up /var",
   apply:s=>{s.files["/var/log/app/debug.log"]={t:"f",owner:"root",group:"root",mode:"644",size:16.9*GB,content:"DEBUG tick 1\nDEBUG tick 2\nDEBUG tick 3"}},
   fix:["df -h","sudo du -sh /var/log/app/*","sudo rm /var/log/app/debug.log","df -h"],
   hint:"df -h shows which file system is full. Then follow the size down with sudo du -sh /var/log/* and sudo du -sh /var/log/app/*.",
   note:"<b>df</b> says how full each file system is, <b>du</b> says what uses the space. Remove only the file you found, and keep the logs you still need. If a running program holds the file open, the space comes back only after its restart. <b>sudo truncate -s 0</b> empties a log without deleting it.",
   kw:[["/var was full",/\/var|full|space|17 ?g/],["The file debug.log",/debug\.log|debug log|runaway/]]},
  {cause:"/opt/app/deploy.sh has wrong ownership (jsmith:jsmith) and mode (644)",
   proof:["ls -l /opt/app","ls -l /opt/app/deploy.sh"],
   proofMatch:[/^(ll\b|ls\b.*\s-\w*l|stat\b|find\b.*-(perm|user|group|ls))/i],
   proofKw:/\bls\b|\bll\b|\bstat\b/,
   t:"/opt/app/deploy.sh belonged to jsmith:jsmith and had mode 644, instead of deploy:webteam and 750",
   apply:s=>{Object.assign(s.files["/opt/app/deploy.sh"],{owner:"jsmith",group:"jsmith",mode:"644"})},
   fix:["ls -l /opt/app","sudo chown deploy:webteam /opt/app/deploy.sh","sudo chmod 750 /opt/app/deploy.sh","ls -l /opt/app"],
   hint:"ls -l /opt/app shows the permissions, the owner and the group, in that order.",
   note:"Mode 644 has no x anywhere, so nobody can run the script, not even its owner. With <b>chown deploy:webteam</b> and <b>chmod 750</b> the owner may change it, the team may read and run it, and everybody else is kept out.",
   kw:[["The wrong owner or group on deploy.sh",/deploy\.sh|chown|owner|webteam|jsmith/],["The wrong mode (644 instead of 750)",/\b644\b|\b750\b|chmod|permission|execut|\bmode\b/]]}
 ],
 tasks:[
  ["nginx runs and starts at boot",s=>!!(s.svc.nginx&&s.svc.nginx.active&&s.svc.nginx.enabled)],
  ["/var has room again, and app.log and syslog are still there",s=>{const f=s.files["/var/log/app/debug.log"];return (!f||(f.size||0)<1e6)&&["/var/log/app/app.log","/var/log/syslog"].every(p=>s.files[p]&&s.files[p].size>1e6)}],
  ["/opt/app/deploy.sh belongs to deploy:webteam with mode 750",s=>{const f=s.files["/opt/app/deploy.sh"];return !!f&&f.owner==="deploy"&&f.group==="webteam"&&f.mode==="750"}]
 ],
 hints:["One command for each point, and none of them changes anything: systemctl status nginx, df -h, ls -l /opt/app.","Changing a service, a file of root or an owner needs sudo."],
 wrap:"Three commands cover most Linux tickets at a workstation: <b>systemctl status</b> for services, <b>df</b> and <b>du</b> for space, and <b>ls -l</b> for permissions. Run all three before you touch anything, even when the first one already looks suspicious."
},

{id:"tbf_c2_dom",obj:"1.5",also:["1.7","3.1"],icon:"🏢",term:"win",elev:false,
 title:"Domain Policy & Share Access Broken",tag:"Break/Fix · GPO, drives & DNS",
 device:"Command Prompt · ACCT-PC07 · domain CONTOSO",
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
