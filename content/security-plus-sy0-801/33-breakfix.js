/* ----- Terminal Break/Fix tickets for CompTIA Security+ (SY0-801).
   Run by engine/realgear.js + engine/linux.js. All original content.
   One fault is picked at random. proofMatch lists every command that shows it, so any sensible look counts. ----- */
{
const d=(o,g,m)=>({t:"d",owner:o||"root",group:g||o||"root",mode:m||"755"});
const clone=o=>JSON.parse(JSON.stringify(o));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==="object"&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const OLD="198.51.100.7",ATT="45.83.12.9",ADMIN="10.10.1.5",deny=f=>({a:"deny",f}),SSH={a:"allow",p:"22/tcp"},HTTPS={a:"allow",p:"443/tcp"};
const LIN=extra=>merge({
  shell:"linux",distro:"ubuntu",host:"web01",user:"jsmith",cwd:"/home/jsmith",now:"2026-12-06T08:20:00",sudoer:true,
  groups:["sudo","adm"],users:["root","jsmith","deploy","www-data","syslog"],
  allGroups:["root","jsmith","adm","sudo","www-data","deploy"],
  files:{},
  pkgs:{inst:["bash","coreutils","openssh-server","nginx"],avail:{},updated:true},
  svc:{nginx:{enabled:true,active:true,web:"<h1>Shop</h1>"}},
  net:{ip:"10.10.5.40",dns:["10.10.0.10"]},
  env:{names:{},up:["10.10.5.40"],scan:{"10.10.5.40":[{port:22,svc:"ssh",ver:"OpenSSH 9.6p1 Ubuntu"},{port:443,svc:"https",ver:"nginx 1.24.0"}]}},
  mounts:{"/":{dev:"/dev/sda2",size:75*2**30,base:21*2**30}},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"jsmith",pid:2290,name:"-bash"}],
  listen:[{port:22,proc:"sshd",pid:812,user:"root"},{port:443,proc:"nginx",pid:1204,user:"www-data"}],
  cron:{},locked:{deploy:true},ufw:{active:true,rules:[deny(OLD),SSH,HTTPS]}
},clone(extra||{}));
/* a program that somebody left in deploy's home folder */
const drop=(s,name,args,pid,cpu)=>{s.files["/home/deploy/.cache"]=d("deploy","deploy","700");s.files["/home/deploy/.cache/"+name]={t:"f",owner:"deploy",group:"deploy",mode:"755",size:3145728,m:"2026-12-06T02:59:31",content:"(binary)"};s.procs.push({user:"deploy",pid,cpu,name:`/home/deploy/.cache/${name} ${args}`})};
const runs=(s,re)=>(s.procs||[]).some(p=>re.test(p.name)),open=(s,port)=>(s.listen||[]).some(l=>l.port===port);
const PS=/^(ps|pgrep|pidof|top|htop)\b/i,NET=/^(ss|netstat|lsof)\b/i,RULES=/^(ufw\s+status|iptables\b.*-L)/i,SVC=/^(systemctl(\s+(status|list-units|list-unit-files|is-active|is-enabled|is-failed|show|--failed|--all|--type\S*)\b.*)?$|service\b.*\bstatus|journalctl\b)/i,LONG=/^(ll\b|ls\b.*\s-\w*l|stat\b|find\b.*-perm)/i;

EXAM.tbf=(EXAM.tbf||[]).concat([
{id:"tbf_sec_web",obj:"4.8",also:["2.4","4.4"],icon:"🔥",term:"linux",
 title:"Web Server Security Alert",tag:"Break/Fix · Linux containment",
 device:"Terminal · jsmith@web01 · Ubuntu Server (10.10.5.40)",
 decoy:"The TLS certificate on nginx expired last night",
 brief:"<i>\"The SOC has an alert for <b>web01</b>: something on it changed last night, and nobody knows what. Look at the open ports, the running programs, the scheduled jobs of <b>deploy</b> and the host firewall. Find the one thing that's wrong and repair only that. SSH and the shop have to stay up.\"</i>",
 base:()=>LIN(),
 faults:[
  {cause:"A rogue service (sysupd) is listening on TCP port 4444",
   proof:["sudo ss -tlnp","nmap -sV 10.10.5.40"],
   proofMatch:[NET,/^nmap\b/i,PS,SVC],
   proofKw:/\bss\b|netstat|nmap|lsof|systemctl|\bps\b/,
   t:"a rogue service called sysupd (PID 7731) listened on TCP port 4444, ran as root and was set to start at every boot",
   apply:s=>{
     s.files["/usr/local/bin/sysupd"]={t:"f",owner:"root",group:"root",mode:"755",size:184320,m:"2026-12-06T02:29:40",content:"(binary)"};
     s.env.scan["10.10.5.40"].push({port:4444,svc:"krb524?",ver:"(unknown banner: x8-shell 0.3)"});
     s.procs.push({user:"root",pid:7731,name:"/usr/local/bin/sysupd -l 4444"});
     s.listen.push({port:4444,proc:"sysupd",pid:7731,user:"root"});
     s.svc.sysupd={enabled:true,active:true,d:"System Update Helper",x:"/usr/local/bin/sysupd -l 4444",at:"/etc/systemd/system",since:"2026-12-06T02:31:07"};
   },
   fix:["sudo ss -tlnp","sudo systemctl disable --now sysupd"],
   hint:"sudo ss -tlnp names the program behind every listening port. This server should only offer 22 and 443.",
   note:"A program that listens on a port nobody ordered, runs as root and calls itself an update helper is a back door until proven otherwise. <b>systemctl disable --now</b> stops it and takes it out of the boot sequence in one step. If you only kill the process, the service is still enabled and comes back with the next restart.",
   kw:[["An unexpected listener on port 4444",/4444|rogue|back ?door|unexpected (port|listener|service)|unknown (port|listener|service)/],["It belongs to the service sysupd (PID 7731)",/sysupd|7731/]]},
  {cause:"A rogue cron job and beacon process are running under deploy",
   proof:["sudo crontab -l -u deploy","ps aux"],
   proofMatch:[/^crontab\b.*\s-l/i,PS,NET,/^(cat|less|grep|tail|ls)\b.*(cron|syslog)/i,/^journalctl\b/i],
   proofKw:/crontab|\bps\b|\btop\b|\bss\b|syslog|journalctl/,
   t:"the crontab of deploy started a beacon (PID 6820) every five minutes, which called out to 203.0.113.55",
   apply:s=>{s.cron.deploy=["*/5 * * * * /home/deploy/.cache/beacon --c2 203.0.113.55 >/dev/null 2>&1"];drop(s,"beacon","--c2 203.0.113.55",6820,4.2)},
   fix:["sudo crontab -l -u deploy","ps aux","sudo crontab -r -u deploy","sudo kill 6820"],
   hint:"Two places belong together here: sudo crontab -l -u deploy shows what is scheduled, ps aux shows what runs now.",
   note:"A beacon is a small program that calls its operator at regular intervals and asks for orders (command and control, C2). Remove the crontab first and then stop the process. The other way round, cron starts it again within five minutes. The file in ~deploy/.cache is evidence: hash it and copy it before anyone deletes it.",
   kw:[["Persistence through the crontab of deploy",/cron|scheduled (job|task)/],["The beacon process (PID 6820)",/beacon|6820|c2\b|203\.0\.113\.55/]]},
  {cause:"The host firewall (ufw) is disabled",
   proof:["sudo ufw status"],
   proofMatch:[RULES],
   proofKw:/\bufw\b|iptables/,
   t:"the host firewall (ufw) was switched off, so none of its rules protected web01",
   apply:s=>{s.ufw.active=false},
   fix:["sudo ufw status","sudo ufw show added","sudo ufw enable"],
   hint:"sudo ufw status tells you in one line whether the host firewall works at all.",
   note:"The rules were all still there, but with ufw inactive nobody reads them. Before you switch a firewall on over SSH, make sure it allows SSH: <b>sudo ufw show added</b> lists the rules while it's off. Otherwise you lock yourself out of a server you can't walk up to.",
   kw:[["The host firewall (ufw) was off",/(ufw|firewall).{0,30}(\boff\b|inactive|disabl|down|not (on|active|running|enabl))|(inactive|disabled|switched off|turned off).{0,25}(ufw|firewall)/],["So its rules didn't protect the server",/protect|not (active|enabl|enforc)|expos|\brules?\b/]]}
 ],
 tasks:[
  ["Port 4444 is closed, and no service called sysupd runs or starts at boot",s=>!open(s,4444)&&!runs(s,/sysupd/)&&(!s.svc.sysupd||(!s.svc.sysupd.active&&!s.svc.sysupd.enabled))],
  ["deploy has no crontab, and no beacon runs",s=>!LINUX.jobs(s,"deploy").length&&!runs(s,/beacon/)],
  ["The host firewall is on, refuses 198.51.100.7 and lets the admins in",s=>LINUX.blocks(s,OLD)&&!LINUX.blocks(s,ADMIN)],
  ["SSH (22) and the shop (443) still answer",s=>!!(s.svc.nginx&&s.svc.nginx.active)&&open(s,22)&&open(s,443)]
 ],
 hints:["Look first and change nothing: sudo ss -tlnp, ps aux, sudo crontab -l -u deploy and sudo ufw status cover all four places.","Leave sshd and nginx alone. They belong on this server."],
 wrap:"On a Linux server, four questions find most intrusions: what listens, what runs, what is scheduled, and what does the firewall let through? Write down what you see before you change it. Your notes are part of the evidence."
},

{id:"tbf_sec_ssh",obj:"4.8",also:["2.5","4.7"],icon:"🔐",term:"linux",
 title:"Overnight SSH Intrusion Response",tag:"Break/Fix · incident response",
 device:"Terminal · jsmith@web01 · Ubuntu Server",
 decoy:"A kernel update filled up /var/log",
 brief:"<i>\"Somebody at <b>45.83.12.9</b> guessed the password of <b>deploy</b> last night. The night shift says it's contained, but one step was missed. Check that <b>ufw</b> really keeps the attacker out, that <b>deploy</b> is locked, and that nothing of theirs still runs. The admins connect from <b>10.10.1.5</b> and have to keep their access.\"</i>",
 base:()=>LIN({
   ufw:{active:true,rules:[deny(ATT),deny(OLD),SSH,HTTPS]},
   files:{"/var/log/auth.log":{t:"f",owner:"syslog",group:"adm",mode:"640",content:"Dec  6 02:11:04 web01 sshd[4410]: Failed password for deploy from 45.83.12.9 port 51122 ssh2\nDec  6 02:12:11 web01 sshd[4413]: Failed password for deploy from 45.83.12.9 port 51124 ssh2\nDec  6 02:13:18 web01 sshd[4416]: Failed password for invalid user admin from 198.51.100.7 port 40100 ssh2\nDec  6 02:58:40 web01 sshd[4620]: Accepted password for deploy from 45.83.12.9 port 50931 ssh2\nDec  6 03:04:12 web01 sshd[4620]: pam_unix(sshd:session): session closed for user deploy"}}
 }),
 faults:[
  {cause:"No firewall rule blocks the attacker 45.83.12.9",
   proof:["sudo ufw status"],
   proofMatch:[RULES],
   proofKw:/\bufw\b|iptables/,
   t:"the attacker 45.83.12.9 was missing from the deny rules of ufw",
   apply:s=>{s.ufw.rules=[deny(OLD),SSH,HTTPS]},
   fix:["sudo ufw status numbered","sudo ufw insert 1 deny from 45.83.12.9"],
   hint:"sudo ufw status numbered lists the rules in the order in which ufw reads them. Which address do you miss?",
   note:"A firewall blocks only what its rules name. The position matters too: ufw stops at the first rule that fits, and \"allow 22/tcp\" fits everybody. That's why the new rule goes to the top with <b>insert 1</b>. A plain <b>ufw deny from 45.83.12.9</b> adds it at the end, where it would never get a say about SSH.",
   kw:[["The attacker 45.83.12.9 wasn't blocked",/45\.83\.12\.9|attacker/],["Its deny rule was missing",/(\bno\b|\bnot\b|n't|missing|absent|without|lack|forgot).{0,30}(block|den|rule|ufw|firewall|list)|(block|den|rule|ufw|firewall).{0,30}(missing|absent|forgot)/]]},
  {cause:"The compromised deploy account is still unlocked",
   proof:["sudo passwd -S deploy","sudo cat /etc/shadow"],
   proofMatch:[/^passwd\b.*(-S|--status)/,/^(cat|grep|less|tail|awk|head)\b.*\/etc\/shadow/i,/^getent\s+shadow/i],
   proofKw:/passwd|shadow/,
   t:"the account deploy was still unlocked, so its stolen password kept working (status P instead of L)",
   apply:s=>{delete s.locked.deploy},
   fix:["sudo passwd -S deploy","sudo usermod -L deploy","sudo passwd -S deploy"],
   hint:"sudo passwd -S deploy shows the state of the account: L is locked, P means the password works.",
   note:"Blocking one address doesn't help if the attacker has a valid password, because they can come back from any other address. <b>usermod -L</b> puts a ! in front of the password hash in /etc/shadow, so no password fits any more. SSH keys still work after that, so look at ~deploy/.ssh/authorized_keys as well.",
   kw:[["It's about the account deploy",/\bdeploy\b/],["It was still unlocked",/unlock|(not|n't|never) (been )?lock|\bstatus p\b|still (active|works|usable|valid)|password (still|kept)/]]},
  {cause:"A cryptominer process (kworkerd, PID 6610) is running",
   proof:["ps aux","top"],
   proofMatch:[PS,NET],
   proofKw:/\bps\b|\btop\b|pgrep|\bss\b/,
   t:"a cryptominer of the attacker (kworkerd, PID 6610) still ran under deploy and used one processor core completely",
   apply:s=>drop(s,"kworkerd","--pool stratum+tcp://203.0.113.66:3333",6610,97.8),
   fix:["ps aux","sudo kill 6610"],
   hint:"ps aux or top: which program uses far more processor time than all the others?",
   note:"A lock and a firewall rule only stop new sign-ins. What already runs keeps running until somebody ends it. The name is a disguise too: real kernel threads such as <b>[kworker/0:1]</b> stand in brackets, belong to root and have no path.",
   kw:[["The miner kworkerd (PID 6610)",/kworkerd|miner|mining|6610/],["It still ran",/run|\bran\b|cpu|processor|core|alive|process/]]},
  {cause:"The deny rule for 45.83.12.9 stands below the rule that allows SSH",
   proof:["sudo ufw status numbered"],
   proofMatch:[RULES],
   proofKw:/\bufw\b|iptables/,
   t:"the deny rule for 45.83.12.9 stood below the rule that allows port 22 for everybody, so ufw let the attacker in before it got to the deny",
   apply:s=>{s.ufw.rules=[deny(OLD),SSH,HTTPS,deny(ATT)]},
   fix:["sudo ufw status numbered","sudo ufw delete 4","sudo ufw insert 1 deny from 45.83.12.9","sudo ufw status numbered"],
   hint:"The rule is there. Look at its number: ufw reads from 1 downwards and stops at the first rule that fits.",
   note:"This is the most common mistake with any rule list, on a firewall just as on a router: the first match decides. \"allow 22/tcp\" fits the attacker as well, so ufw never reaches the deny below it. Delete the rule and insert it at position 1. Specific rules go above general ones.",
   kw:[["The deny rule stood too low in the list",/below|after|under|behind|order|too low|at the (end|bottom)|first match|position|\blast\b/],["The rule that allows SSH came first",/allow|port 22|\bssh\b/]]}
 ],
 tasks:[
  ["The firewall is on and really keeps out 45.83.12.9 and 198.51.100.7, and the admins can still get in",s=>LINUX.blocks(s,ATT)&&LINUX.blocks(s,OLD)&&!LINUX.blocks(s,ADMIN)],
  ["The account deploy is locked",s=>!!(s.locked&&s.locked.deploy)],
  ["No miner runs",s=>!runs(s,/kworkerd/)],
  ["SSH (22) and the shop (443) still answer",s=>!!(s.svc.nginx&&s.svc.nginx.active)&&open(s,22)&&open(s,443)]
 ],
 hints:["Check the three steps of the containment one after the other: sudo ufw status numbered, sudo passwd -S deploy, ps aux.","grep Accepted /var/log/auth.log shows when the attacker got in, and as whom."],
 wrap:"Containment has three sides: the way in (firewall), the identity (account, password, keys) and what is already inside (processes, scheduled jobs). An incident is only contained when all three are closed, so check the work of others as carefully as your own."
},

{id:"tbf_sec_hard",obj:"1.3",also:["4.1","4.3"],icon:"🛡️",term:"linux",
 title:"Production Integrity & Key Audit Failure",tag:"Break/Fix · integrity & hardening",
 device:"Terminal · jsmith@web01 · ~/Downloads",
 decoy:"The internal DNS server timed out on reverse lookups",
 brief:"<i>\"The nightly compliance scan reports a problem on <b>web01</b>, but its report got cut off. Go through the three points it checks: the downloads in <b>~/Downloads</b> match <b>SHA256SUMS</b>, only root can read the private key <b>/etc/ssl/web/shop.key</b>, and <b>nginx</b> runs and starts at boot. Repair only what fails.\"</i>",
 base:()=>LIN({
   cwd:"/home/jsmith/Downloads",
   files:{
     "/home/jsmith/Downloads":d("jsmith","jsmith","755"),
     "/home/jsmith/Downloads/agent-4.2.deb":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:5242880,sha256:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90",content:"(binary)"},
     "/home/jsmith/Downloads/SHA256SUMS":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",content:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90  agent-4.2.deb"},
     "/etc/ssl/web":d("root","root","755"),
     "/etc/ssl/web/shop.key":{t:"f",owner:"root",group:"root",mode:"600",size:1704,content:"-----BEGIN PRIVATE KEY-----\n(redacted)\n-----END PRIVATE KEY-----",key:true}
   }
 }),
 faults:[
  {cause:"Downloaded plugin-1.7.tar.gz failed its SHA-256 integrity check",
   proof:["sha256sum -c SHA256SUMS","sha256sum plugin-1.7.tar.gz"],
   proofMatch:[/^sha256sum\b/i,/^openssl\s+(dgst|sha256)/i],
   proofKw:/sha-?256(sum)?|\bhash|checksum/,
   t:"plugin-1.7.tar.gz in ~/Downloads didn't match the SHA-256 value that SHA256SUMS lists for it",
   apply:s=>{
     s.files["/home/jsmith/Downloads/plugin-1.7.tar.gz"]={t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:880640,sha256:"c4e1b7a92f0d3e85a6b19c27d40f8e3a1b5c9d72e06f4a8b3c1d5e97f2a0b6c4",content:"(binary)"};
     s.files["/home/jsmith/Downloads/SHA256SUMS"].content+="\n71ab0c3d9e5f2b8a4c6d1e7f03a9b5c2d8e4f1a6b0c7d3e9f5a2b8c4d1e6f0a7  plugin-1.7.tar.gz";
   },
   fix:["sha256sum -c SHA256SUMS","rm plugin-1.7.tar.gz"],
   hint:"sha256sum -c SHA256SUMS checks every file on the list. Delete only the one that says FAILED.",
   note:"A mismatch means the file is not what the vendor published. It may have been damaged on the way or changed on purpose, and the hash can't tell you which. Never install it to find out. Delete it, download it again from the vendor, and check again.",
   kw:[["The file plugin-1.7.tar.gz",/plugin|tar\.gz/],["Its SHA-256 value didn't match",/mismatch|match|fail|tamper|corrupt|wrong hash|differ|altered|changed/]]},
  {cause:"TLS private key /etc/ssl/web/shop.key was world-readable (644)",
   proof:["ls -l /etc/ssl/web/shop.key","ls -l /etc/ssl/web"],
   proofMatch:[LONG],
   proofKw:/\bls\b|\bstat\b|\bll\b/,
   t:"every user on the server could read the private key /etc/ssl/web/shop.key, because its mode was 644 instead of 600",
   apply:s=>{s.files["/etc/ssl/web/shop.key"].mode="644"},
   fix:["ls -l /etc/ssl/web/shop.key","sudo chmod 600 /etc/ssl/web/shop.key","ls -l /etc/ssl/web/shop.key"],
   hint:"ls -l /etc/ssl/web/shop.key shows the mode. Who may read a private key?",
   note:"In <b>644</b> the last 4 lets everybody read. With the private key anyone can pretend to be your site. nginx reads the key as root when it starts, so <b>600</b> is enough. A key that was open to everybody counts as leaked, so on the job you would also ask for a new certificate with a new key and have the old one revoked.",
   kw:[["The private key shop.key",/shop\.key|private key/],["Its permissions were too open (644 instead of 600)",/\b644\b|\b600\b|\b400\b|world|every(body|one| user)|permission|\bmode\b|readable/]]},
  {cause:"nginx is stopped and disabled at boot",
   proof:["systemctl status nginx"],
   proofMatch:[SVC,PS,NET,/^(nmap|curl|wget|nc)\b/i],
   proofKw:/systemctl|\bservice nginx\b|\bps\b|\bss\b|curl/,
   t:"nginx was stopped, and it was disabled, so it wouldn't have come back at the next boot either",
   apply:s=>{s.svc.nginx.active=false;s.svc.nginx.enabled=false},
   fix:["systemctl status nginx","sudo systemctl enable --now nginx","systemctl status nginx"],
   hint:"systemctl status nginx answers both questions: the line Active says whether it runs, the line Loaded says whether it starts at boot.",
   note:"<b>start</b> and <b>enable</b> are two different things. start runs a service now, enable starts it at every boot. <b>systemctl enable --now</b> does both. If you only start it, the shop goes down again with the next reboot, probably in the middle of the night.",
   kw:[["The service nginx",/nginx|web ?server/],["It was stopped, and disabled at boot",/stop|dead|inactive|disabl|boot|not (running|enabled)/]]}
 ],
 tasks:[
  ["Every download that's left passes its SHA-256 check, and agent-4.2.deb is still there",s=>!!s.files["/home/jsmith/Downloads/agent-4.2.deb"]&&!s.files["/home/jsmith/Downloads/plugin-1.7.tar.gz"]],
  ["Only root can read /etc/ssl/web/shop.key (mode 600 or 400)",s=>{const f=s.files["/etc/ssl/web/shop.key"];return !!f&&f.owner==="root"&&/^[46]00$/.test(f.mode)}],
  ["nginx runs and starts at boot",s=>!!(s.svc.nginx&&s.svc.nginx.active&&s.svc.nginx.enabled)]
 ],
 hints:["One command for each point, and none of them changes anything: sha256sum -c SHA256SUMS, ls -l /etc/ssl/web/shop.key, systemctl status nginx.","agent-4.2.deb is fine. Keep it."],
 wrap:"The three points of this audit are the CIA triad on one server: hashes protect <b>integrity</b>, tight permissions on the key protect <b>confidentiality</b>, and a service that starts at boot protects <b>availability</b>."
}
]);
}
