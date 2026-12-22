/* ----- Terminal Break/Fix tickets for CompTIA Security+ (SY0-801).
   Run by engine/realgear.js + engine/terminal.js + engine/secterm.js. All original content. ----- */
{
const d=(o,g,m)=>({t:"d",owner:o||"root",group:g||o||"root",mode:m||"755"});
const clone=o=>JSON.parse(JSON.stringify(o));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==="object"&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const LIN=(extra)=>merge({
  shell:"linux",distro:"ubuntu",host:"web01",user:"jsmith",cwd:"/home/jsmith",sudoer:true,
  groups:["sudo","adm"],users:["root","jsmith","deploy","www-data","syslog"],
  allGroups:["root","jsmith","adm","sudo","www-data","deploy"],
  files:{"/":d(),"/home":d(),"/home/jsmith":d("jsmith","jsmith","750"),"/home/deploy":d("deploy","deploy","750"),
    "/etc":d(),"/etc/shadow":{t:"f",owner:"root",group:"shadow",mode:"640",size:900,content:"root:*:19700:0:99999:7:::\njsmith:$y$j9T$abc:20420:0:99999:7:::\ndeploy:!$y$j9T$xyz:20420:0:99999:7:::"},
    "/etc/ssl":d(),"/etc/ssl/web":d("root","root","755"),
    "/var":d(),"/var/log":d("root","syslog","775"),"/tmp":d("root","root","777"),
    "/usr":d(),"/usr/local":d(),"/usr/local/bin":d()},
  pkgs:{inst:["bash","coreutils","openssh-server","nginx"],avail:{},updated:true},
  svc:{nginx:{enabled:true,active:true,web:"<h1>Shop</h1>"}},
  net:{ip:"10.10.5.40",dns:["10.10.0.10"]},
  env:{names:{},up:["10.10.5.40"],scan:{"10.10.5.40":[{port:22,svc:"ssh",ver:"OpenSSH 9.6p1 Ubuntu"},{port:443,svc:"https",ver:"nginx 1.24.0"}]}},
  mounts:{"/":{dev:"/dev/sda2",size:80e9,base:22e9}},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"jsmith",pid:2290,name:"-bash"}],
  listen:[{port:22,proc:"sshd",pid:812,user:"root"},{port:443,proc:"nginx",pid:1204,user:"www-data"}],
  cron:{},locked:{deploy:true},ufw:{active:true,rules:["198.51.100.7"]}
},clone(extra||{}));

EXAM.tbf=(EXAM.tbf||[]).concat([
{id:"tbf_sec_web",obj:"4.8",also:["2.4","4.4"],icon:"🔥",term:"linux",
 title:"Web Server Security Alert",tag:"Break/Fix · Linux containment",
 device:"TERMINAL · jsmith@web01 · Ubuntu Server (10.10.5.40)",
 decoy:"The TLS certificate on nginx expired last night",
 brief:"<i>\"The SOC raised a high-severity alert on <b>web01</b>: something changed overnight. Investigate sockets, scheduled jobs for <b>deploy</b>, running processes, and host firewall status. Remediate the single issue without disturbing SSH or nginx.\"</i>",
 base:()=>LIN({}),
 faults:[
  {cause:"A rogue service (sysupd) is listening on TCP port 4444",
   proof:["sudo ss -tlnp","nmap -sV 10.10.5.40"],
   proofMatch:[/^(ss|netstat)\b/i,/^nmap\b/i],
   proofKw:/\bss\b|\bnetstat\b|\bnmap\b/,
   t:"a rogue sysupd service (PID 7731) was listening on TCP port 4444 and enabled at boot",
   apply:s=>{
     s.files["/usr/local/bin/sysupd"]={t:"f",owner:"root",group:"root",mode:"755",size:184320,content:"(binary)"};
     s.env.scan["10.10.5.40"].push({port:4444,svc:"krb524?",ver:"x8-shell 0.3"});
     s.procs.push({user:"root",pid:7731,name:"/usr/local/bin/sysupd -l 4444"});
     s.listen.push({port:4444,proc:"sysupd",pid:7731,user:"root"});
     s.svc.sysupd={enabled:true,active:true};
   },
   fix:["sudo ss -tlnp","sudo kill 7731","sudo systemctl stop sysupd","sudo systemctl disable sysupd"],
   hint:"Run sudo ss -tlnp to reveal which process owns unexpected listening ports.",
   note:"An unexpected root-owned listener on 4444 is a strong backdoor indicator. Kill the process, stop the systemd unit, and disable it so it cannot respawn at boot.",
   kw:[["Unexpected listener on port 4444",/4444|rogue|backdoor|unexpected (port|listener)/],["The sysupd process or service (PID 7731)",/sysupd|7731/]]},
  {cause:"A rogue cron job and beacon process are running under deploy",
   proof:["sudo crontab -l -u deploy","ps aux"],
   proofMatch:[/^crontab\s+.*-l/i,/^ps\b/i,/^top\b/i],
   proofKw:/\bcrontab\b|\bps\b|\btop\b/,
   t:"deploy had a rogue crontab entry launching a beacon process (PID 6820)",
   apply:s=>{
     s.cron.deploy=["*/5 * * * * /home/deploy/.cache/beacon --c2 203.0.113.55 >/dev/null 2>&1"];
     s.procs.push({user:"deploy",pid:6820,cpu:4.2,name:"/home/deploy/.cache/beacon --c2 203.0.113.55"});
   },
   fix:["sudo crontab -l -u deploy","ps aux","sudo crontab -r -u deploy","sudo kill 6820"],
   hint:"Inspect scheduled tasks with sudo crontab -l -u deploy and check processes with ps aux.",
   note:"Killing a persistent process without removing its crontab entry lets it relaunch five minutes later. Always inspect and clear unauthorized cron persistence alongside terminating the process.",
   kw:[["Rogue crontab persistence for deploy",/cron|scheduled (job|task)/],["Beacon process (PID 6820) running",/beacon|6820/]]},
  {cause:"The host firewall (ufw) is disabled",
   proof:["sudo ufw status"],
   proofMatch:[/^ufw\s+status\b/i],
   proofKw:/\bufw\b/,
   t:"the host firewall (ufw) was turned off, leaving web01 unprotected",
   apply:s=>{s.ufw.active=false},
   fix:["sudo ufw status","sudo ufw enable"],
   hint:"Check the host firewall state with sudo ufw status.",
   note:"When ufw is inactive, any listening port is reachable regardless of configured deny rules. Enabling ufw restores host-based filtering immediately.",
   kw:[["The host firewall (ufw) was inactive or disabled",/(ufw|firewall).{0,25}(off|inactive|disabl|down)|(inactive|disabled).{0,25}(ufw|firewall)/],["Protection rules were not enforced",/unprotect|not (active|enabl|enforc)|expos/]]}
 ],
 tasks:[
  ["Port 4444 is closed and no rogue sysupd service is active or enabled",s=>!(s.listen||[]).some(l=>l.port===4444)&&!(s.procs||[]).some(p=>p.pid===7731)&&(!s.svc.sysupd||(!s.svc.sysupd.active&&!s.svc.sysupd.enabled))],
  ["No rogue deploy crontab or beacon process remains",s=>!(s.cron||{}).deploy&&!(s.procs||[]).some(p=>p.pid===6820)],
  ["Host firewall (ufw) is active and still blocks 198.51.100.7",s=>!!(s.ufw&&s.ufw.active&&s.ufw.rules.includes("198.51.100.7"))],
  ["SSH (22) and nginx (443) stay running",s=>!!(s.svc.nginx&&s.svc.nginx.active)&&(s.listen||[]).some(l=>l.port===22)&&(s.listen||[]).some(l=>l.port===443)]
 ],
 hints:["Start with read-only checks before changing anything: ss, ps, crontab -l, and ufw status.","Never kill sshd or nginx—focus only on the rogue item or disabled control."],
 wrap:"Containment on Linux hosts follows evidence first: confirm sockets, processes, persistence (cron/systemd), and firewall state before altering anything."
},

{id:"tbf_sec_ssh",obj:"4.8",also:["2.5","4.7"],icon:"🔐",term:"linux",
 title:"Overnight SSH Intrusion Response",tag:"Break/Fix · incident response",
 device:"TERMINAL · jsmith@web01 · Ubuntu Server",
 decoy:"A kernel update filled up /var/log",
 brief:"<i>\"An overnight brute-force attack came from <b>45.83.12.9</b> and briefly hit the <b>deploy</b> account. Finish containment: verify the attacker is blocked by <b>ufw</b>, <b>deploy</b> is locked, and no cryptominer is running.\"</i>",
 base:()=>LIN({
   ufw:{active:true,rules:["198.51.100.7","45.83.12.9"]},
   files:{"/var/log/auth.log":{t:"f",owner:"syslog",group:"adm",mode:"640",size:400,content:"Dec  6 02:11:04 web01 sshd[4410]: Failed password for deploy from 45.83.12.9 port 51122 ssh2\nDec  6 02:58:40 web01 sshd[5120]: Accepted password for deploy from 45.83.12.9 port 50931 ssh2"}}
 }),
 faults:[
  {cause:"Attacker IP 45.83.12.9 is not blocked in ufw",
   proof:["sudo ufw status"],
   proofMatch:[/^ufw\s+status\b/i],
   proofKw:/\bufw\b/,
   t:"attacker IP 45.83.12.9 was missing from ufw's deny rules",
   apply:s=>{s.ufw.rules=["198.51.100.7"]},
   fix:["sudo ufw status","sudo ufw deny from 45.83.12.9"],
   hint:"Check active deny rules with sudo ufw status.",
   note:"An active firewall only blocks sources listed in its rules. Adding sudo ufw deny from 45.83.12.9 cuts off further SSH probes from that attacker.",
   kw:[["Attacker IP 45.83.12.9 was not blocked",/45\.83\.12\.9|attacker.{0,15}ip/],["Missing from the ufw deny rules",/(not|n'?t|missing|absent).{0,20}(block|den|rule|ufw|firewall)|ufw.{0,15}(missing|allow|rule)/]]},
  {cause:"The compromised deploy account is still unlocked",
   proof:["passwd -S deploy","sudo cat /etc/shadow"],
   proofMatch:[/^passwd\s+-S\b/i,/^cat\s+\/etc\/shadow/i,/^grep\b.*shadow/i],
   proofKw:/\bpasswd\b|\bshadow\b/,
   t:"the compromised deploy account was still unlocked (status P instead of L)",
   apply:s=>{
     delete s.locked.deploy;
     s.files["/etc/shadow"].content=s.files["/etc/shadow"].content.replace("deploy:!","deploy:");
   },
   fix:["passwd -S deploy","sudo usermod -L deploy"],
   hint:"Check password lock status with passwd -S deploy (L = locked, P = usable password).",
   note:"If an attacker obtained valid credentials, leaving the account unlocked lets them return from another IP. Lock it with usermod -L deploy or passwd -l deploy before rotating keys.",
   kw:[["The deploy account was unlocked",/\bdeploy\b/],["Account password status was active/unlocked instead of locked",/unlock|not lock|\bP\b|active|usable|status/]]},
  {cause:"A cryptominer process (kworkerd, PID 6610) is running",
   proof:["ps aux","top"],
   proofMatch:[/^ps\b/i,/^top\b/i],
   proofKw:/\bps\b|\btop\b/,
   t:"the attacker left a cryptominer (kworkerd, PID 6610) running under deploy",
   apply:s=>{
     s.procs.push({user:"deploy",pid:6610,cpu:97.8,name:"/home/deploy/.cache/kworkerd --pool stratum+tcp://203.0.113.66:3333"});
   },
   fix:["ps aux","sudo kill 6610"],
   hint:"Check running processes and CPU usage with ps aux or top.",
   note:"Even after locking an account and blocking the IP, existing attacker processes keep running until terminated. Kill PID 6610 to stop the cryptominer immediately.",
   kw:[["Cryptominer kworkerd process (PID 6610)",/kworkerd|cryptominer|miner|6610/],["Still running under the deploy user",/running|deploy|cpu|stratum|process/]]}
 ],
 tasks:[
  ["ufw is active and denies 45.83.12.9 (while keeping 198.51.100.7)",s=>!!(s.ufw&&s.ufw.active&&s.ufw.rules.includes("45.83.12.9")&&s.ufw.rules.includes("198.51.100.7"))],
  ["The deploy account is locked",s=>!!(s.locked&&s.locked.deploy)],
  ["No cryptominer process (PID 6610) is running",s=>!(s.procs||[]).some(p=>p.pid===6610)],
  ["SSH (22) and nginx (443) stay up",s=>!!(s.svc.nginx&&s.svc.nginx.active)&&(s.listen||[]).some(l=>l.port===22)]
 ],
 hints:["Verify all three containment pillars: network block (ufw status), account lock (passwd -S deploy), and process list (ps aux).","Check /var/log/auth.log if you need to confirm the attacker IP and user."],
 wrap:"Incident containment requires blocking the source IP, locking compromised accounts, and killing active attacker processes while keeping critical services alive."
},

{id:"tbf_sec_hard",obj:"1.3",also:["4.1","4.3"],icon:"🛡️",term:"linux",
 title:"Production Integrity & Key Audit Failure",tag:"Break/Fix · integrity & hardening",
 device:"TERMINAL · jsmith@web01 · ~/Downloads",
 decoy:"The internal DNS server timed out on reverse lookups",
 brief:"<i>\"The nightly compliance scan flagged <b>web01</b>. Check download integrity in <b>~/Downloads</b> against <b>SHA256SUMS</b>, check private key permissions on <b>/etc/ssl/web/shop.key</b>, and verify <b>nginx</b> is enabled and running. Fix only what fails the audit.\"</i>",
 base:()=>LIN({
   cwd:"/home/jsmith/Downloads",
   files:{
     "/home/jsmith/Downloads":d("jsmith","jsmith","755"),
     "/home/jsmith/Downloads/agent-4.2.deb":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:5242880,sha256:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90",content:"(binary)"},
     "/home/jsmith/Downloads/SHA256SUMS":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:120,content:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90  agent-4.2.deb"},
     "/etc/ssl/web/shop.key":{t:"f",owner:"root",group:"root",mode:"600",size:1700,content:"-----BEGIN PRIVATE KEY-----\n(redacted)\n-----END PRIVATE KEY-----"}
   }
 }),
 faults:[
  {cause:"Downloaded plugin-1.7.tar.gz failed its SHA-256 integrity check",
   proof:["sha256sum -c SHA256SUMS","sha256sum plugin-1.7.tar.gz"],
   proofMatch:[/^sha256sum\b/i],
   proofKw:/\bsha256sum\b|\bsha256\b|\bhash\b/,
   t:"plugin-1.7.tar.gz in ~/Downloads did not match its expected SHA-256 hash in SHA256SUMS",
   apply:s=>{
     s.files["/home/jsmith/Downloads/plugin-1.7.tar.gz"]={t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:880640,sha256:"c4e1b7a92f0d3e85a6b19c27d40f8e3a1b5c9d72e06f4a8b3c1d5e97f2a0b6c4",content:"(binary)"};
     s.files["/home/jsmith/Downloads/SHA256SUMS"].content+="\n71ab0c3d9e5f2b8a4c6d1e7f03a9b5c2d8e4f1a6b0c7d3e9f5a2b8c4d1e6f0a7  plugin-1.7.tar.gz";
   },
   fix:["sha256sum -c SHA256SUMS","rm plugin-1.7.tar.gz"],
   hint:"Run sha256sum -c SHA256SUMS in ~/Downloads and delete only the file that says FAILED.",
   note:"A checksum mismatch means the file was altered or corrupted in transit. Delete the untrusted plugin while keeping the verified agent-4.2.deb package.",
   kw:[["plugin-1.7.tar.gz failed checksum or was tampered",/plugin|tar\.gz/],["SHA-256 mismatch or hash failure",/mismatch|fail|tamper|corrupt|wrong hash/]]},
  {cause:"TLS private key /etc/ssl/web/shop.key was world-readable (644)",
   proof:["ls -l /etc/ssl/web/shop.key","ls -l /etc/ssl/web"],
   proofMatch:[/^ls\b.*-l/i],
   proofKw:/\bls\s+-l|\bls\b/,
   t:"private key /etc/ssl/web/shop.key had overly permissive mode 644 instead of 600",
   apply:s=>{s.files["/etc/ssl/web/shop.key"].mode="644"},
   fix:["ls -l /etc/ssl/web/shop.key","sudo chmod 600 /etc/ssl/web/shop.key"],
   hint:"Check permissions on /etc/ssl/web/shop.key with ls -l.",
   note:"Private keys must only be readable by root (600 or 400). World-readable permissions (644) expose the TLS key to any local user on the server.",
   kw:[["Private key shop.key permissions too open",/shop\.key|private key/],["Mode 644 / world-readable instead of 600",/644|600|400|world[- ]?read|permission/]]},
  {cause:"nginx is stopped and disabled at boot",
   proof:["systemctl status nginx"],
   proofMatch:[/^systemctl\s+status\b/i],
   proofKw:/\bsystemctl\b/,
   t:"the nginx service was stopped and disabled at boot",
   apply:s=>{s.svc.nginx.active=false;s.svc.nginx.enabled=false},
   fix:["systemctl status nginx","sudo systemctl enable --now nginx"],
   hint:"Check the service state with systemctl status nginx.",
   note:"Enabling and starting nginx together (sudo systemctl enable --now nginx) restores HTTPS availability now and prevents an outage after the next reboot.",
   kw:[["The nginx service was stopped or inactive",/\bnginx\b/],["Disabled at boot / not running",/stop|dead|inactive|disabl|boot/]]}
 ],
 tasks:[
  ["All present downloads pass SHA-256 verification and agent-4.2.deb is kept",s=>!!s.files["/home/jsmith/Downloads/agent-4.2.deb"]&&!s.files["/home/jsmith/Downloads/plugin-1.7.tar.gz"]],
  ["/etc/ssl/web/shop.key is readable only by root (600 or 400)",s=>{const f=s.files["/etc/ssl/web/shop.key"];return !!f&&/^[46]00$/.test(f.mode)}],
  ["nginx is running and enabled at boot",s=>!!(s.svc.nginx&&s.svc.nginx.active&&s.svc.nginx.enabled)]
 ],
 hints:["Audit all three items with read-only commands: sha256sum -c SHA256SUMS, ls -l /etc/ssl/web/shop.key, and systemctl status nginx.","Do not remove agent-4.2.deb."],
 wrap:"Regular audits verify integrity (SHA-256), confidentiality (least-privilege key permissions), and availability (enabled critical services)—the CIA triad in action."
}
]);
}
