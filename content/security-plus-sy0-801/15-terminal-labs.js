/* ----- Command-line labs (original scenarios; run by engine/linux.js). Appended to EXAM.labs.
   The machine is a complete Ubuntu server. A lab only names what is special about it: its own files,
   services, processes, listeners, scheduled jobs and firewall rules. ----- */
{
const clone=o=>JSON.parse(JSON.stringify(o));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==="object"&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const d=(o,g,m)=>({t:"d",owner:o||"root",group:g||o||"root",mode:m||"755"});
const BASE=()=>({shell:"linux",distro:"ubuntu",host:"web01",user:"jsmith",cwd:"/home/jsmith",now:"2026-12-06T08:20:00",sudoer:true,groups:["sudo","adm"],users:["root","jsmith","deploy","www-data","syslog"],allGroups:["root","jsmith","adm","sudo","www-data","deploy"],
 files:{},pkgs:{inst:["bash","coreutils","openssh-server","nginx"],avail:{},updated:true},svc:{},net:{ip:"10.10.5.40",dns:["10.10.0.10"]},env:{names:{},up:[]},mounts:{"/":{dev:"/dev/sda2",size:75*2**30,base:21*2**30}},
 procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"jsmith",pid:2290,name:"-bash"}],listen:[{port:22,proc:"sshd",pid:812,user:"root"}],cron:{}});
const L=o=>()=>merge(BASE(),clone(o));
const ran=(st,re)=>(st.hist||[]).some(h=>re.test(h)),piped=(st,re)=>(st.flags.pipes||[]).some(p=>re.test(p)),grepped=(st,re)=>(st.flags.grep||[]).some(p=>re.test(p));
const NGINX={nginx:{enabled:true,active:true,web:"<h1>Shop</h1>"}},WEB=[{port:22,proc:"sshd",pid:812,user:"root"},{port:443,proc:"nginx",pid:1204,user:"www-data"}];

/* auth.log for the brute-force hunt: 42 tries from one address, 5 from another, then one success.
   Names that don't exist on the server are logged as "invalid user", two words longer than the rest */
const ATT="45.83.12.9",ADMIN="10.10.1.5",real=["root","deploy","jsmith"],names=["root","admin","root","deploy","ubuntu","root","test","deploy","oracle","root"],T0=2*3600+11*60+4,LOG=[];
const at=s=>[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,"0")).join(":"),fail=(s,pid,u,ip,port)=>LOG.push([s,`sshd[${pid}]: Failed password for ${real.includes(u)?"":"invalid user "}${u} from ${ip} port ${port} ssh2`]);
for(let i=0;i<42;i++)fail(T0+i*67,4410+i*3,names[i%names.length],ATT,51122+i*2);
for(let i=0;i<5;i++)fail(T0+86+i*541,4411+i*24,"admin","198.51.100.7",40100+i*7);
LOG.push([T0-772,`sshd[3990]: Accepted publickey for jsmith from ${ADMIN} port 52211 ssh2`],[2*3600+58*60+40,`sshd[4620]: Accepted password for deploy from ${ATT} port 50931 ssh2`],[2*3600+58*60+40.5,"sshd[4620]: pam_unix(sshd:session): session opened for user deploy(uid=1001) by deploy(uid=0)"],[3*3600+4*60+12,"sshd[4620]: pam_unix(sshd:session): session closed for user deploy"]);
const AUTH=LOG.sort((a,b)=>a[0]-b[0]).map(([s,t])=>`Dec  6 ${at(s)} web01 ${t}`).join("\n");

EXAM.labs.push(
/* ---------- 4.8 / 2.5 brute force hunt ---------- */
{id:"t-auth",obj:"4.8",also:["2.5","4.7"],icon:"🐧",term:"linux",title:"Terminal: Hunt a Brute-Force Attack in auth.log",
 device:"Terminal · jsmith@web01 · Ubuntu Server",
 brief:"The monitoring reports dozens of failed SSH sign-ins on <b>web01</b> last night. Find out in <b>/var/log/auth.log</b> which address tried the most and whether it got in. Then contain it. The host firewall already has rules that allow SSH and HTTPS, but someone left it switched off: make it refuse the attacker and turn it on, and don't lock out the admins, who connect from <b>10.10.1.5</b>. Lock the account that was taken over, remove its scheduled jobs, and stop the program that runs under it.",
 init:L({files:{"/var/log/auth.log":{t:"f",owner:"syslog",group:"adm",mode:"640",content:AUTH},"/home/deploy/.cache":d("deploy","deploy","700"),"/home/deploy/.cache/kworkerd":{t:"f",owner:"deploy",group:"deploy",mode:"755",size:3145728,m:"2026-12-06T02:59:31",content:"(binary)"}},
  svc:NGINX,listen:WEB,ufw:{active:false,rules:[{a:"allow",p:"22/tcp"},{a:"allow",p:"443/tcp"}]},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"jsmith",pid:2290,name:"-bash"},{user:"deploy",pid:6610,cpu:97.8,name:"/home/deploy/.cache/kworkerd --pool stratum+tcp://203.0.113.66:3333"}],
  cron:{deploy:["*/5 * * * * /home/deploy/.cache/kworkerd --pool stratum+tcp://203.0.113.66:3333 >/dev/null 2>&1"]},jrn:[["2026-12-06T03:00:47","crontab[4702]","(deploy) REPLACE (deploy)",{u:"cron"}]]}),
 tasks:[
  ["Searched the log for failed sign-ins",s=>grepped(s,/fail/)||piped(s,/fail/i)||ran(s,/\blastb\b|awk.*Fail/i)],
  ["Found the sign-in that succeeded",s=>grepped(s,/accept/)||piped(s,/accept/i)||ran(s,/(^|[|;&]\s*)last\b|awk.*Accept/i)],
  ["The host firewall is on, refuses 45.83.12.9, and still lets the admins in",s=>LINUX.blocks(s,ATT)&&!LINUX.blocks(s,ADMIN)],
  ["The account deploy is locked",s=>!!(s.locked&&s.locked.deploy)],
  ["Read deploy's crontab, then removed it",s=>(s.flags.cronList||[]).includes("deploy")&&!LINUX.jobs(s,"deploy").length],
  ["The miner kworkerd no longer runs",s=>!(s.procs||[]).some(p=>/kworkerd/.test(p.name))]],
 hints:["grep 'Failed password' /var/log/auth.log shows every failed try. This counts them by address: grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn. $(NF-3) is the fourth word from the end. In these lines that is always the address, however long the user name is.",
  "grep Accepted /var/log/auth.log shows who got in and from where. Compare those addresses with your list.",
  "ufw reads its rules from top to bottom and the first match decides. A deny below \"allow 22/tcp\" never gets a say about SSH, so put it on top: sudo ufw insert 1 deny from 45.83.12.9. While the firewall is off, sudo ufw show added lists the rules. sudo ufw enable turns it on.",
  "Lock the account with sudo usermod -L deploy. Read its jobs with sudo crontab -l -u deploy and remove them with sudo crontab -r -u deploy. ps aux shows what eats the processor, and sudo kill with its PID ends it. If it's back a few minutes later, cron started it again: remove the crontab first."],
 solution:["grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn","grep Accepted /var/log/auth.log","sudo ufw show added","sudo ufw insert 1 deny from 45.83.12.9","sudo ufw enable","sudo ufw status numbered","sudo usermod -L deploy","sudo crontab -l -u deploy","sudo crontab -r -u deploy","ps aux","sudo kill 6610"],
 wrap:"<p><b>What the log says:</b> 45.83.12.9 failed 42 times in 46 minutes and then signed in as deploy with a password. Many failures followed by a success from the same address is the classic sign of a brute-force attack that worked. The second address, 198.51.100.7, only tried five times and never got in.</p><p><b>Why this order:</b> block the source, lock the account, remove the way back (the cron job), then stop the program. If you kill the miner first, cron starts it again within five minutes.</p><p><b>What's still open:</b> usermod -L only blocks the password. An SSH key in ~deploy/.ssh/authorized_keys would still work, so check that file too. Then keep a copy of the log for the incident report, give deploy new credentials, and turn password sign-ins off in sshd_config so only keys work.</p>"},

/* ---------- 1.3 / 4.3 hash verification ---------- */
{id:"t-hash",obj:"1.3",also:["2.3","4.8"],icon:"🧮",term:"linux",title:"Terminal: Verify Downloads with SHA-256",
 device:"Terminal · jsmith@web01 · ~/Downloads",
 brief:"You downloaded the monitoring agent <b>agent-4.2.deb</b> and a plugin, <b>plugin-1.7.tar.gz</b>, from a mirror. The vendor publishes the SHA-256 values of both, and you copied them from the signed release page into <b>SHA256SUMS</b>. Compute the hashes, check them against that list, delete any file that fails, and keep the one that passes.",
 init:L({cwd:"/home/jsmith/Downloads",files:{"/home/jsmith/Downloads":d("jsmith","jsmith","755"),
  "/home/jsmith/Downloads/agent-4.2.deb":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:5242880,m:"2026-12-06T08:11:20",sha256:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90",content:"(binary)"},
  "/home/jsmith/Downloads/plugin-1.7.tar.gz":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",size:880640,m:"2026-12-06T08:12:02",sha256:"c4e1b7a92f0d3e85a6b19c27d40f8e3a1b5c9d72e06f4a8b3c1d5e97f2a0b6c4",content:"(binary)"},
  "/home/jsmith/Downloads/SHA256SUMS":{t:"f",owner:"jsmith",group:"jsmith",mode:"644",m:"2026-12-06T08:14:45",content:"9f2c7a1e5b44d0c8e3f61a27b90d5c4e8a7f3b2d1c6e9a0f4b8d2c7e1a5f3b90  agent-4.2.deb\n71ab0c3d9e5f2b8a4c6d1e7f03a9b5c2d8e4f1a6b0c7d3e9f5a2b8c4d1e6f0a7  plugin-1.7.tar.gz"}}}),
 tasks:[
  ["Computed the SHA-256 value of both files",s=>["/home/jsmith/Downloads/agent-4.2.deb","/home/jsmith/Downloads/plugin-1.7.tar.gz"].every(p=>(s.flags.hash||[]).includes(p))],
  ["Compared them with SHA256SUMS",s=>!!s.flags.hashCheck||((s.flags.read||[]).includes("/home/jsmith/Downloads/SHA256SUMS")&&(s.flags.hash||[]).length>=2)],
  ["Deleted the file that failed",s=>!s.files["/home/jsmith/Downloads/plugin-1.7.tar.gz"]],
  ["Kept the file that passed",s=>!!s.files["/home/jsmith/Downloads/agent-4.2.deb"]]],
 hints:["sha256sum FILE prints the hash of a file. sha256sum -c SHA256SUMS reads the list and checks every file on it for you.","OK means the file is exactly what the vendor published. FAILED means at least one bit differs, through a broken download or because somebody changed it. Either way, don't install it.","rm FILE deletes the one that failed. Leave the other one alone."],
 solution:["sha256sum agent-4.2.deb plugin-1.7.tar.gz","sha256sum -c SHA256SUMS","rm plugin-1.7.tar.gz","ls -l"],
 wrap:"<p><b>What a hash proves:</b> integrity. Change one bit and the whole SHA-256 value changes, so a match means the file arrived exactly as it was published.</p><p><b>What it doesn't prove:</b> who published it. If an attacker controls the mirror, they can replace the file and the list next to it. That's why the list has to come from a source you trust, best with a digital signature on it.</p><p><b>Why not MD5?</b> Attackers can build two different files with the same MD5 value, and the same is true of SHA-1. Use SHA-256 or better.</p><p><b>Next step on the job:</b> download the plugin again from the vendor itself. If it fails there too, report it, because then it isn't your connection.</p>"},

/* ---------- 1.3 certificate check and CSR ---------- */
{id:"t-cert",obj:"1.3",also:["4.1"],icon:"📜",term:"linux",title:"Terminal: Find the Expired Certificate and Make a CSR",
 device:"Terminal · jsmith@web01 · /etc/ssl/web",
 brief:"Customers see a certificate warning. This server runs two sites, <b>shop.example.com</b> and <b>api.example.com</b>, with the certificates <b>shop.crt</b> and <b>api.crt</b> in <b>/etc/ssl/web</b>. Today is <b>December 7, 2026</b>. Read the dates of both certificates and find the one that causes it. Then prepare the renewal: a new private key of <b>2048 bits or more</b> in <b>/etc/ssl/web/shop-2027.key</b>, and with it a certificate signing request for <b>CN=shop.example.com</b> in <b>/etc/ssl/web/shop-2027.csr</b>, ready to send to the CA.",
 init:L({now:"2026-12-07T08:20:00",cwd:"/etc/ssl/web",svc:NGINX,listen:WEB,procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"jsmith",pid:2290,name:"-bash"}],
  env:{names:{"shop.example.com":"10.10.5.40","api.example.com":"10.10.5.40"},up:[]},tls:{"shop.example.com":"/etc/ssl/web/shop.crt","api.example.com":"/etc/ssl/web/api.crt"},sites:{"api.example.com":'{"status":"ok"}'},
  files:{"/etc/ssl/web":d("root","root","755"),
  "/etc/ssl/web/shop.crt":{t:"f",owner:"root",group:"root",mode:"644",size:1900,m:"2025-11-30T09:12:44",content:"-----BEGIN CERTIFICATE-----",cert:{cn:"shop.example.com",issuer:"Example Public CA R3",from:"Nov 30 00:00:00 2025 GMT",to:"Nov 30 23:59:59 2026 GMT",san:["shop.example.com"]}},
  "/etc/ssl/web/api.crt":{t:"f",owner:"root",group:"root",mode:"644",size:1900,m:"2026-06-01T10:03:10",content:"-----BEGIN CERTIFICATE-----",cert:{cn:"api.example.com",issuer:"Example Public CA R3",from:"Jun  1 00:00:00 2026 GMT",to:"Jun  1 23:59:59 2027 GMT",san:["api.example.com"]}}}}),
 tasks:[
  ["Read the dates of both certificates",s=>["/etc/ssl/web/shop.crt","/etc/ssl/web/api.crt"].every(p=>(s.flags.x509||[]).includes(p))],
  ["A new key of 2048 bits or more is in /etc/ssl/web/shop-2027.key",s=>!!(s.flags.genkey&&s.flags.genkey.path==="/etc/ssl/web/shop-2027.key"&&s.flags.genkey.bits>=2048)],
  ["Only its owner can read the private key",s=>{const f=s.files["/etc/ssl/web/shop-2027.key"];return !!f&&/^[46]00$/.test(f.mode)}],
  ["shop-2027.csr asks for CN=shop.example.com and was made with that key",s=>!!(s.flags.csr&&s.flags.csr.path==="/etc/ssl/web/shop-2027.csr"&&s.flags.csr.cn==="shop.example.com"&&s.flags.csr.key==="/etc/ssl/web/shop-2027.key")]],
 hints:["openssl x509 -in shop.crt -noout -dates prints notBefore and notAfter. Compare notAfter with today. curl https://shop.example.com shows what a customer gets.","The folder /etc/ssl/web belongs to root, so creating the key and the request needs sudo.","First the key: sudo openssl genrsa -out shop-2027.key 2048. Then the request made with it: sudo openssl req -new -key shop-2027.key -out shop-2027.csr -subj \"/CN=shop.example.com\"."],
 solution:["openssl x509 -in shop.crt -noout -dates","openssl x509 -in api.crt -noout -dates","sudo openssl genrsa -out /etc/ssl/web/shop-2027.key 2048","sudo openssl req -new -key /etc/ssl/web/shop-2027.key -out /etc/ssl/web/shop-2027.csr -subj \"/CN=shop.example.com\"","openssl req -in /etc/ssl/web/shop-2027.csr -noout -subject","ls -l"],
 wrap:"<p><b>The cause:</b> shop.crt was valid until November 30, 2026, a week ago. The site itself works, but browsers no longer trust its identity. api.crt is fine until June 2027.</p><p><b>How a renewal works:</b> you make a key pair and a CSR, which holds your public key and the names you want. The CA checks that you control the domain, signs it, and sends back the certificate. The private key never leaves the server and stays at mode 600.</p><p><b>What the exam likes to ask:</b> the CSR goes to the CA, the private key never does. Browsers today read the names from the Subject Alternative Name (SAN), so a real request lists them there too: -addext \"subjectAltName=DNS:shop.example.com\".</p><p><b>So it doesn't happen again:</b> watch the expiry dates in your monitoring, or renew automatically with ACME.</p>"},

/* ---------- 4.4 / 2.4 rogue listener ---------- */
{id:"t-listen",obj:"4.4",also:["2.4","4.8"],icon:"📡",term:"linux",title:"Terminal: Track Down an Unexpected Open Port",
 device:"Terminal · jsmith@web01 · Ubuntu Server (10.10.5.40)",
 brief:"web01 should offer only SSH and HTTPS, but the weekly scan found a third open port. Scan the server yourself with version detection and find the program behind the port. Record the program's SHA-256 value for the incident report before you change anything. Then stop it, and make sure its service can't start again at the next boot. The shop has to stay online.",
 init:L({env:{names:{},up:["10.10.5.40"],scan:{"10.10.5.40":[{port:22,svc:"ssh",ver:"OpenSSH 9.6p1 Ubuntu"},{port:443,svc:"https",ver:"nginx 1.24.0"},{port:4444,svc:"krb524?",ver:"(unknown banner: x8-shell 0.3)"}],"web01":[{port:22,svc:"ssh",ver:"OpenSSH 9.6p1 Ubuntu"},{port:443,svc:"https",ver:"nginx 1.24.0"},{port:4444,svc:"krb524?",ver:"(unknown banner: x8-shell 0.3)"}]}},
  files:{"/usr/local/bin/sysupd":{t:"f",owner:"root",group:"root",mode:"755",size:184320,m:"2026-12-04T23:41:09",sha256:"e3b98a4da31a127d4bde6e43033f66ba274cab0eb7eb1c70ec41402bf6273dd8",content:"(binary)"}},
  procs:[{user:"root",pid:1,name:"/sbin/init"},{user:"root",pid:812,name:"/usr/sbin/sshd -D"},{user:"www-data",pid:1204,name:"nginx: worker process"},{user:"root",pid:7731,name:"/usr/local/bin/sysupd -l 4444"},{user:"jsmith",pid:2290,name:"-bash"}],
  listen:WEB.concat({port:4444,proc:"sysupd",pid:7731,user:"root"}),
  svc:Object.assign({sysupd:{enabled:true,active:true,d:"System Update Helper",x:"/usr/local/bin/sysupd -l 4444",at:"/etc/systemd/system",since:"2026-12-04T23:41:22"}},NGINX)}),
 tasks:[
  ["Scanned web01 with nmap and version detection",s=>!!s.flags.nmapSv],
  ["Found the program behind the port, as root",s=>!!s.flags.ssRoot],
  ["Recorded the SHA-256 value of /usr/local/bin/sysupd",s=>(s.flags.hash||[]).includes("/usr/local/bin/sysupd")],
  ["sysupd is stopped and port 4444 is closed",s=>!(s.procs||[]).some(p=>/sysupd/.test(p.name))&&!(s.listen||[]).some(l=>l.port===4444)],
  ["Its service is off and won't start at boot",s=>!!s.svc.sysupd&&!s.svc.sysupd.active&&!s.svc.sysupd.enabled],
  ["The shop still runs (nginx on port 443)",s=>!!(s.svc.nginx&&s.svc.nginx.active)&&(s.listen||[]).some(l=>l.port===443)]],
 hints:["nmap -sV 10.10.5.40 lists the open ports with the programs that answer there.","sudo ss -tlnp names the program and its PID for every listening port. Without sudo you only see your own programs.","Take the hash while the file is still there: sha256sum /usr/local/bin/sysupd.","sudo systemctl disable --now sysupd stops the service and takes it out of the boot sequence in one go. kill alone ends the program only until the next restart. Leave nginx alone."],
 solution:["nmap -sV 10.10.5.40","sudo ss -tlnp","systemctl status sysupd","sha256sum /usr/local/bin/sysupd","sudo systemctl disable --now sysupd","sudo ss -tlnp"],
 wrap:"<p><b>The chain:</b> open port, process, file, service. ss gives you the PID and the name behind the port, systemctl status shows the unit and the path, and the path gives you the file to hash.</p><p><b>What gave it away:</b> a name that sounds like an update helper, a program in /usr/local/bin that no package installed, a unit file in /etc/systemd/system from last Friday night, and a banner no real service sends. Port 4444 is also the default of a well-known attack framework.</p><p><b>Why the hash comes first:</b> it's an indicator of compromise. Other tools can search every machine for the same file, even if it has another name there. Once you've cleaned up, that evidence is gone.</p><p><b>What's next:</b> somebody installed this as root. Find out how, look for the same hash on other servers, and plan to rebuild this one from a clean image.</p>"}
);
}
