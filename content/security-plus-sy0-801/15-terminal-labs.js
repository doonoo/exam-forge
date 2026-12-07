/* ----- Command-line labs (original scenarios; run by engine/terminal.js + engine/secterm.js). Appended to EXAM.labs. ----- */
{
const clone=o=>JSON.parse(JSON.stringify(o));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==="object"&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const d=(o,g,m)=>({t:"d",owner:o||"root",group:g||o||"root",mode:m||"755"});
const BASE=()=>({shell:"linux",distro:"ubuntu",host:"web01",user:"jsmith",cwd:"/home/jsmith",sudoer:true,groups:["sudo","adm"],users:["root","jsmith","deploy","www-data","syslog"],allGroups:["root","jsmith","adm","sudo","www-data","deploy"],
 files:{"/":d(),"/home":d(),"/home/jsmith":d("jsmith","jsmith","750"),"/home/deploy":d("deploy","deploy","750"),"/etc":d(),"/var":d(),"/var/log":d("root","syslog","775"),"/tmp":d("root","root","777"),"/usr":d(),"/usr/local":d(),"/usr/local/bin":d()},
 pkgs:{inst:["bash","coreutils","openssh-server","nginx"],avail:{},updated:true},svc:{},net:{ip:"10.10.5.40",dns:["10.10.0.10"]},env:{names:{},up:[]},mounts:{"/":{dev:"/dev/sda2",size:80e9,base:22e9}},
 procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"jsmith",pid:2290,name:"-bash"}],listen:[],cron:{}});
const L=o=>()=>merge(BASE(),clone(o));
const ran=(st,re)=>(st.hist||[]).some(h=>re.test(h));

/* auth.log for the brute-force hunt */
const ATT="45.83.12.9",AUTH=[];
const users=["root","admin","root","deploy","ubuntu","root","test","deploy","oracle","root"];
for(let i=0;i<42;i++){const s=String(4+i).padStart(2,"0");AUTH.push(`Dec  6 02:${String(11+Math.floor(i/6)).padStart(2,"0")}:${s.slice(-2)} web01 sshd[${4410+i}]: Failed password for ${users[i%users.length]} from ${ATT} port ${51122+i} ssh2`)}
for(let i=0;i<5;i++)AUTH.splice(8*i+3,0,`Dec  6 02:${String(12+i).padStart(2,"0")}:30 web01 sshd[${5000+i}]: Failed password for admin from 198.51.100.7 port ${40100+i} ssh2`);
AUTH.unshift("Dec  6 01:58:12 web01 sshd[3990]: Accepted publickey for jsmith from 10.10.1.5 port 52211 ssh2");
AUTH.push(`Dec  6 02:58:40 web01 sshd[5120]: Accepted password for deploy from ${ATT} port 50931 ssh2`,"Dec  6 02:59:02 web01 sudo:   deploy : TTY=pts/1 ; PWD=/home/deploy ; USER=deploy ; COMMAND=/usr/bin/crontab -e","Dec  6 03:01:15 web01 sshd[5188]: Accepted publickey for jsmith from 10.10.1.5 port 52290 ssh2");

EXAM.labs.push(
/* ---------- 4.8 / 2.5 brute force hunt ---------- */
{id:"t-auth",obj:"4.8",also:["2.5","4.7"],icon:"🐧",term:"linux",title:"Terminal: Hunt a Brute-Force Attack in auth.log",
 device:"TERMINAL · jsmith@web01 · Ubuntu Server",
 brief:"The SIEM flagged hundreds of SSH failures on <b>web01</b> overnight. Use <b>/var/log/auth.log</b> to find which IP hammered the server and whether it got in. Then respond: turn on the host firewall and block the attacker, lock the compromised account, check that account's scheduled jobs and remove them, and stop the process it left running.",
 init:L({files:{"/var/log/auth.log":{t:"f",owner:"syslog",group:"adm",mode:"640",size:9000,content:AUTH.join("\n")},"/home/deploy/.cache":d("deploy","deploy","700")},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"jsmith",pid:2290,name:"-bash"},{user:"deploy",pid:6610,cpu:97.8,name:"/home/deploy/.cache/kworkerd --pool stratum+tcp://203.0.113.66:3333"}],
  cron:{deploy:["*/5 * * * * /home/deploy/.cache/kworkerd --pool stratum+tcp://203.0.113.66:3333 >/dev/null 2>&1"]}}),
 tasks:[
  ["Searched auth.log for failed logins",s=>(s.flags.grep||[]).some(p=>/fail/.test(p))||(s.flags.pipes||[]).some(p=>/fail/i.test(p))],
  ["Found the successful login (grep for Accepted)",s=>(s.flags.grep||[]).some(p=>/accepted/.test(p))||(s.flags.pipes||[]).some(p=>/accepted/i.test(p))],
  ["Host firewall on and 45.83.12.9 blocked",s=>!!(s.ufw&&s.ufw.active&&s.ufw.rules.includes(ATT))],
  ["The deploy account is locked",s=>!!(s.locked&&s.locked.deploy)],
  ["Reviewed and removed deploy's crontab",s=>(s.flags.cronList||[]).includes("deploy")&&!(s.cron||{}).deploy],
  ["The rogue process (PID 6610) is stopped",s=>!(s.procs||[]).some(p=>p.pid===6610)]],
 hints:["grep 'Failed password' /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -rn ranks source IPs by failures.","grep Accepted /var/log/auth.log shows which logins succeeded and from where.","Response commands need sudo: ufw enable, ufw deny from IP, usermod -L USER, crontab -l -u USER, crontab -r -u USER, kill PID (find it with ps aux)."],
 solution:["grep 'Failed password' /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -rn","grep Accepted /var/log/auth.log","sudo ufw enable","sudo ufw deny from 45.83.12.9","sudo usermod -L deploy","sudo crontab -l -u deploy","sudo crontab -r -u deploy","ps aux","sudo kill 6610"],
 wrap:"Log parsing found 42 failures from 45.83.12.9 followed by a successful password login to deploy, a sudo crontab edit and a cryptominer. Response: block the source, lock the account, remove persistence (cron) and kill the process — then reset credentials, switch SSH to keys only, and preserve the log for the incident report."},

/* ---------- 1.3 / 4.3 hash verification ---------- */
{id:"t-hash",obj:"1.3",also:["2.3","4.8"],icon:"🧮",term:"linux",title:"Terminal: Verify Downloads with SHA-256",
 device:"TERMINAL · jsmith@web01 · ~/Downloads",
 brief:"You downloaded the monitoring agent <b>agent-4.2.deb</b> and a plugin <b>plugin-1.7.tar.gz</b> from a mirror. The vendor publishes their SHA-256 values in <b>SHA256SUMS</b> (copied from the vendor's signed release page). Compute the hashes, check them against the published list, delete any file that fails, and keep the one that passes.",
 init:L({cwd:"/home/jsmith/Downloads",files:{"/home/jsmith/Downloads":d("jsmith","jsmith","755"),
  "/home/jsmith/Downloads/agent-4.2.deb":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:5242880,sha256:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90",md5:"5d41402abc4b2a76b9719d911017c592",content:"(binary)"},
  "/home/jsmith/Downloads/plugin-1.7.tar.gz":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:880640,sha256:"c4e1b7a92f0d3e85a6b19c27d40f8e3a1b5c9d72e06f4a8b3c1d5e97f2a0b6c4",content:"(binary)"},
  "/home/jsmith/Downloads/SHA256SUMS":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:200,content:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90  agent-4.2.deb\n71ab0c3d9e5f2b8a4c6d1e7f03a9b5c2d8e4f1a6b0c7d3e9f5a2b8c4d1e6f0a7  plugin-1.7.tar.gz"}}}),
 tasks:[
  ["Computed the SHA-256 of both files",s=>["/home/jsmith/Downloads/agent-4.2.deb","/home/jsmith/Downloads/plugin-1.7.tar.gz"].every(p=>(s.flags.hash||[]).includes(p))],
  ["Checked them against SHA256SUMS",s=>!!s.flags.hashCheck||((s.flags.cat||[]).includes("/home/jsmith/Downloads/SHA256SUMS")&&(s.flags.hash||[]).length>=2)],
  ["Deleted the file that failed",s=>!s.files["/home/jsmith/Downloads/plugin-1.7.tar.gz"]],
  ["Kept the file that passed",s=>!!s.files["/home/jsmith/Downloads/agent-4.2.deb"]]],
 hints:["sha256sum FILE prints the hash; sha256sum -c SHA256SUMS checks every line for you.","A mismatched hash means the file was corrupted or tampered with — don't install it.","MD5 is broken for security use; always compare SHA-256."],
 solution:["sha256sum agent-4.2.deb plugin-1.7.tar.gz","sha256sum -c SHA256SUMS","rm plugin-1.7.tar.gz"],
 wrap:"Hashes prove integrity: if even one bit changes, the SHA-256 value changes completely. Get the expected value from a trusted, ideally signed, source (not the same mirror as the file), compare, and discard anything that fails. Digital signatures (gpg, code signing) add proof of who published it."},

/* ---------- 1.3 certificate check and CSR ---------- */
{id:"t-cert",obj:"1.3",also:["4.1"],icon:"📜",term:"linux",title:"Terminal: Find the Expired Certificate and Make a CSR",
 device:"TERMINAL · jsmith@web01 · /etc/ssl/web",
 brief:"Customers report a certificate warning on the shop. Two certificates live in <b>/etc/ssl/web</b>: <b>shop.crt</b> and <b>api.crt</b>. Today is <b>2026-12-07</b>. Check each certificate's validity dates to find the problem. Then create a new <b>2048-bit or larger</b> private key at <b>/etc/ssl/web/shop-2027.key</b> and a certificate signing request <b>/etc/ssl/web/shop-2027.csr</b> for <b>CN=shop.example.com</b> using that key, ready to send to the CA.",
 init:L({cwd:"/etc/ssl/web",files:{"/etc/ssl":d(),"/etc/ssl/web":d("root","root","755"),
  "/etc/ssl/web/shop.crt":{t:"f",owner:"root",group:"root",mode:"644",size:1900,content:"-----BEGIN CERTIFICATE-----",cert:{cn:"shop.example.com",issuer:"Example Public CA R3",from:"Nov 30 00:00:00 2025 GMT",to:"Nov 30 23:59:59 2026 GMT",san:["shop.example.com"]}},
  "/etc/ssl/web/api.crt":{t:"f",owner:"root",group:"root",mode:"644",size:1900,content:"-----BEGIN CERTIFICATE-----",cert:{cn:"api.example.com",issuer:"Example Public CA R3",from:"Jun  1 00:00:00 2026 GMT",to:"Jun  1 23:59:59 2027 GMT",san:["api.example.com"]}}}}),
 tasks:[
  ["Checked the dates on both certificates",s=>["/etc/ssl/web/shop.crt","/etc/ssl/web/api.crt"].every(p=>(s.flags.x509||[]).includes(p))],
  ["Created a 2048-bit+ key at /etc/ssl/web/shop-2027.key",s=>!!(s.flags.genkey&&s.flags.genkey.path==="/etc/ssl/web/shop-2027.key"&&s.flags.genkey.bits>=2048)],
  ["The private key is readable only by its owner",s=>{const f=s.files["/etc/ssl/web/shop-2027.key"];return !!f&&/^[46]00$/.test(f.mode)}],
  ["Created shop-2027.csr for CN=shop.example.com with that key",s=>!!(s.flags.csr&&s.flags.csr.path==="/etc/ssl/web/shop-2027.csr"&&s.flags.csr.cn==="shop.example.com"&&s.flags.csr.key==="/etc/ssl/web/shop-2027.key")]],
 hints:["openssl x509 -in shop.crt -noout -dates shows Not Before / Not After.","/etc/ssl/web is owned by root, so key and CSR creation need sudo.","sudo openssl genrsa -out shop-2027.key 2048, then sudo openssl req -new -key shop-2027.key -out shop-2027.csr -subj \"/CN=shop.example.com\""],
 solution:["openssl x509 -in shop.crt -noout -dates","openssl x509 -in api.crt -noout -dates","sudo openssl genrsa -out /etc/ssl/web/shop-2027.key 2048","sudo openssl req -new -key /etc/ssl/web/shop-2027.key -out /etc/ssl/web/shop-2027.csr -subj \"/CN=shop.example.com\""],
 wrap:"shop.crt expired on November 30, 2026, which triggers browser warnings. The fix: generate a new key pair (keep the private key at 600 permissions, never send it anywhere), create a CSR with the right Common Name/SANs, have the CA sign it, install it, and add expiry monitoring or automated renewal so it doesn't happen again."},

/* ---------- 4.4 / 2.4 rogue listener ---------- */
{id:"t-listen",obj:"4.4",also:["2.4","4.8"],icon:"📡",term:"linux",title:"Terminal: Track Down an Unexpected Open Port",
 device:"TERMINAL · jsmith@web01 · Ubuntu Server (10.10.5.40)",
 brief:"web01 should expose only SSH and HTTPS. A routine scan says otherwise. Scan the server with version detection, find which process owns the unexpected port, record that program's SHA-256 for the IoC report, then stop the process and make sure its service can't start again at boot.",
 init:L({env:{names:{},up:["10.10.5.40"],scan:{"10.10.5.40":[{port:22,svc:"ssh",ver:"OpenSSH 9.6p1 Ubuntu"},{port:443,svc:"https",ver:"nginx 1.24.0"},{port:4444,svc:"krb524?",ver:"(unknown banner: x8-shell 0.3)"}],"web01":[{port:22,svc:"ssh",ver:"OpenSSH 9.6p1 Ubuntu"},{port:443,svc:"https",ver:"nginx 1.24.0"},{port:4444,svc:"krb524?",ver:"(unknown banner: x8-shell 0.3)"}]}},
  files:{"/usr/local/bin/sysupd":{t:"f",owner:"root",group:"root",mode:"755",size:184320,sha256:"e3b98a4da31a127d4bde6e43033f66ba274cab0eb7eb1c70ec41402bf6273dd8",content:"(binary)"}},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"root",pid:7731,name:"/usr/local/bin/sysupd -l 4444"},{user:"jsmith",pid:2290,name:"-bash"}],
  listen:[{port:22,proc:"sshd",pid:812,user:"root"},{port:443,proc:"nginx",pid:1204,user:"www-data"},{port:4444,proc:"sysupd",pid:7731,user:"root"}],
  svc:{"sysupd":{enabled:true,active:true},"nginx":{enabled:true,active:true,web:"<h1>Shop</h1>"}}}),
 tasks:[
  ["Scanned web01 with nmap version detection",s=>!!s.flags.nmapSv],
  ["Found the owning process with sudo ss -tlnp",s=>!!s.flags.ssRoot],
  ["Recorded the SHA-256 of /usr/local/bin/sysupd",s=>(s.flags.hash||[]).includes("/usr/local/bin/sysupd")],
  ["Process 7731 is stopped and port 4444 is closed",s=>!(s.procs||[]).some(p=>p.pid===7731)&&!(s.listen||[]).some(l=>l.port===4444)],
  ["The sysupd service is stopped and disabled",s=>s.svc.sysupd&&!s.svc.sysupd.active&&!s.svc.sysupd.enabled],
  ["nginx is still running",s=>!!(s.svc.nginx&&s.svc.nginx.active)&&(s.listen||[]).some(l=>l.port===443)]],
 hints:["nmap -sV 10.10.5.40 shows open ports and service banners.","Without sudo, ss can't show processes owned by other users.","Kill the process, then sudo systemctl disable --now sysupd (or stop + disable) so it doesn't come back at boot. Don't touch nginx."],
 solution:["nmap -sV 10.10.5.40","sudo ss -tlnp","sha256sum /usr/local/bin/sysupd","sudo kill 7731","sudo systemctl stop sysupd","sudo systemctl disable sysupd"],
 wrap:"Unexpected listening ports are an indicator of compromise. Map port → process (ss/netstat), capture IoCs (hash, path, banner) before removing anything, stop the process and its persistence (service, cron), then investigate how it got there and hunt for the hash on other hosts."}
);
}
