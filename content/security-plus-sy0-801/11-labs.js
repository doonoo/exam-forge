/* ----- Hands-on labs (original). Each task is checked against the lab's settings state. ----- */
{
const T=s=>String(s==null?"":s).trim(), lc=s=>T(s).toLowerCase();
const spfOk=v=>{const s=lc(v);return /^v=spf1\s/.test(s)&&/ip4:203\.0\.113\.25(\s|$)/.test(s)&&/include:_spf\.mailvendor\.net(\s|$)/.test(s)&&/\s-all$/.test(s)&&(s.match(/v=spf1/g)||[]).length===1};
EXAM.labs=[
/* ---------- 4.1 / 3.2 firewall rules ---------- */
{id:"fw",obj:"4.1",also:["3.2"],icon:"🧱",title:"Build the Screened Subnet Firewall Rules",
 device:"EDGE FIREWALL FW1 · Rule base for Internet, DMZ (172.16.10.0/24) and LAN (10.10.0.0/16)",
 brief:"The company is moving its public website to the DMZ web server <b>172.16.10.20</b>. Customers must reach it over HTTPS only. The web server needs to query the order database <b>10.10.5.30</b> on TCP 1433 — nothing else from the DMZ may reach the LAN. Admins manage servers only from the jump host <b>10.10.1.5</b> over SSH. Remote desktop from the internet must be closed, and anything not explicitly allowed must be denied. Turn on logging for denied traffic so the SOC can see probes.",
 panels:[
  {name:"Inbound from Internet",fields:[
   {id:"r443",type:"select",label:"Internet → 172.16.10.20 TCP 443 (HTTPS)",opts:["Allow","Deny"],init:"Deny"},
   {id:"r80",type:"select",label:"Internet → 172.16.10.20 TCP 80 (HTTP)",opts:["Allow","Allow (redirect to HTTPS only)","Deny"],init:"Allow"},
   {id:"r3389",type:"select",label:"Internet → any TCP 3389 (RDP)",opts:["Allow","Deny"],init:"Allow"},
   {id:"r22in",type:"select",label:"Internet → any TCP 22 (SSH)",opts:["Allow","Deny"],init:"Allow"}]},
  {name:"DMZ → LAN",fields:[
   {id:"rdb",type:"select",label:"172.16.10.20 → 10.10.5.30 TCP 1433",opts:["Allow","Deny"],init:"Deny"},
   {id:"rdmzany",type:"select",label:"DMZ (any) → LAN (any) any port",opts:["Allow","Deny"],init:"Allow"}]},
  {name:"Admin & defaults",fields:[
   {id:"rssh",type:"select",label:"Source allowed to SSH into DMZ servers",opts:["Any internal host","10.10.1.5 (jump host) only","Any host on the internet"],init:"Any internal host"},
   {id:"rdef",type:"select",label:"Default rule (bottom of the rule base)",opts:["Allow any any","Deny any any (implicit deny)"],init:"Allow any any"},
   {id:"rlog",type:"toggle",label:"Log traffic that matches deny rules",init:false,on:"Logging on",off:"Logging off"}]}],
 tasks:[
  ["Customers can reach the web server over HTTPS",s=>s.r443==="Allow"],
  ["Port 80 is closed or only redirects to HTTPS",s=>s.r80!=="Allow"],
  ["RDP and SSH from the internet are blocked",s=>s.r3389==="Deny"&&s.r22in==="Deny"],
  ["The web server can reach only the database on TCP 1433",s=>s.rdb==="Allow"&&s.rdmzany==="Deny"],
  ["Only the jump host can SSH into DMZ servers",s=>/jump host/.test(s.rssh)],
  ["Everything else is denied and denied traffic is logged",s=>/^Deny/.test(s.rdef)&&s.rlog===true]],
 hints:["A screened subnet only works if the DMZ can't reach the LAN freely; allow just the one database flow.","Remote admin access belongs behind a jump host, not open to the internet.","Firewalls process rules top-down; the last rule should be an implicit deny."],
 solution:[["r443","Allow"],["r80","Allow (redirect to HTTPS only)"],["r3389","Deny"],["r22in","Deny"],["rdb","Allow"],["rdmzany","Deny"],["rssh","10.10.1.5 (jump host) only"],["rdef","Deny any any (implicit deny)"],["rlog",true]],
 wrap:"Screened subnet design: expose only the required public ports, allow one narrow flow from the DMZ to the LAN, route admin access through a jump host, close RDP/SSH to the internet, end with an implicit deny and log denied traffic so probes and misconfigurations are visible."},

/* ---------- 4.1 email authentication ---------- */
{id:"mail",obj:"4.1",icon:"✉️",title:"Stop Spoofed Email with SPF, DKIM and DMARC",
 device:"DNS ZONE example.com · Mail settings",
 brief:"Attackers are spoofing <b>@example.com</b> in invoice scams. The company sends mail from its own server <b>203.0.113.25</b> and from its marketing vendor (SPF include <b>_spf.mailvendor.net</b>). Publish one correct SPF record that hard-fails everything else, turn on DKIM signing, and publish DMARC that tells receivers to <b>reject</b> failing mail and send aggregate reports to <b>dmarc@example.com</b>. Finally, block emails containing card numbers from leaving the company.",
 panels:[
  {name:"SPF",fields:[
   {id:"spf",type:"text",label:"SPF TXT record for example.com",init:"v=spf1 +all"},
   {id:"spf2",type:"toggle",label:"Second SPF record (v=spf1 include:old-host.net ~all)",init:true,on:"Published",off:"Removed"},
   {id:"spfview",type:"calc",label:"Receiver's view",fn:s=>spfOk(s.spf)&&!s.spf2?"SPF: pass for 203.0.113.25 and the vendor; hard fail (-all) for any other sender.":(s.spf2?"SPF: permerror (more than one SPF record).":"SPF: record doesn't authorize exactly the company server and the vendor with -all.")}]},
  {name:"DKIM & DMARC",fields:[
   {id:"dkim",type:"toggle",label:"DKIM signing with selector s1 (public key published at s1._domainkey)",init:false,on:"On",off:"Off"},
   {id:"dmarcp",type:"select",label:"DMARC policy (p=)",opts:["No DMARC record","none","quarantine","reject"],init:"No DMARC record"},
   {id:"rua",type:"text",label:"DMARC aggregate report address (rua=mailto:...)",init:""}]},
  {name:"Outbound DLP",fields:[
   {id:"dlp",type:"select",label:"Outbound DLP rule for messages containing payment card numbers",opts:["Off","Log only","Block and notify sender"],init:"Off"}]}],
 tasks:[
  ["SPF authorizes 203.0.113.25 and the vendor include",s=>/ip4:203\.0\.113\.25/i.test(T(s.spf))&&/include:_spf\.mailvendor\.net/i.test(T(s.spf))],
  ["SPF ends with -all and there is only one SPF record",s=>spfOk(s.spf)&&s.spf2===false],
  ["DKIM signing is on",s=>s.dkim===true],
  ["DMARC policy is reject",s=>s.dmarcp==="reject"],
  ["DMARC reports go to dmarc@example.com",s=>/^(mailto:)?dmarc@example\.com$/i.test(T(s.rua))],
  ["Card numbers can't be emailed out",s=>/^Block/.test(s.dlp)]],
 hints:["A domain may publish only one SPF record; two cause a permanent error.","+all authorizes the whole internet; -all hard-fails anything not listed.","DMARC p=reject tells receivers to refuse mail that fails aligned SPF/DKIM."],
 solution:[["spf","v=spf1 ip4:203.0.113.25 include:_spf.mailvendor.net -all"],["spf2",false],["dkim",true],["dmarcp","reject"],["rua","mailto:dmarc@example.com"],["dlp","Block and notify sender"]],
 wrap:"SPF lists permitted senders (one record, ending in -all), DKIM signs messages so changes are detected, and DMARC ties them to the visible From domain with a policy (none → quarantine → reject) and reporting. Many organizations start at p=none, review reports, then move to reject. DLP stops sensitive data leaving by email."},

/* ---------- 4.5 identity and access policy ---------- */
{id:"iam",obj:"4.5",also:["3.2"],icon:"🪪",title:"Write the Identity & Access Policy",
 device:"IDENTITY PROVIDER · Authentication and access policies",
 brief:"After a password-spraying attack and an MFA-fatigue incident, leadership wants modern sign-in security. Require <b>phishing-resistant</b> MFA for everyone. Follow current password guidance: at least <b>14 characters</b>, check new passwords against breached-password lists, and don't force periodic changes (change only on suspected compromise). Lock accounts after <b>10</b> failed attempts. Block sign-ins flagged as impossible travel. Admins should get privileges <b>just in time</b> after approval. Departed employees' accounts must be disabled the same day by the HR feed. Keep two vaulted <b>break-glass</b> accounts with alerts on every use.",
 panels:[
  {name:"Authentication",fields:[
   {id:"mfa",type:"select",label:"MFA method required",opts:["None","SMS one-time code","Push approval (tap Approve)","Passkeys / FIDO2 security keys"],init:"Push approval (tap Approve)"},
   {id:"len",type:"select",label:"Minimum password length",opts:["8","10","14","20"],init:"8"},
   {id:"breach",type:"toggle",label:"Block passwords found in breach lists",init:false,on:"On",off:"Off"},
   {id:"expire",type:"select",label:"Password expiration",opts:["Every 30 days","Every 90 days","Only on suspected compromise"],init:"Every 30 days"},
   {id:"lock",type:"select",label:"Account lockout threshold",opts:["Never lock","3 attempts","10 attempts"],init:"Never lock"}]},
  {name:"Conditional access",fields:[
   {id:"travel",type:"select",label:"Sign-ins flagged as impossible travel",opts:["Allow","Allow and log","Block and require reset"],init:"Allow and log"},
   {id:"admin",type:"select",label:"Domain admin rights",opts:["Permanent for all IT staff","Just-in-time, approved, 2-hour limit"],init:"Permanent for all IT staff"}]},
  {name:"Life cycle",fields:[
   {id:"deprov",type:"select",label:"When HR marks someone as departed",opts:["Disable at the next quarterly review","Disable automatically the same day"],init:"Disable at the next quarterly review"},
   {id:"bg",type:"select",label:"Break-glass accounts",opts:["None","Two shared admin accounts used daily","Two vaulted accounts, alert on every use"],init:"None"}]}],
 tasks:[
  ["MFA is phishing-resistant",s=>/Passkeys/.test(s.mfa)],
  ["Passwords are 14+ characters and checked against breach lists",s=>+s.len>=14&&s.breach===true],
  ["No forced periodic changes; lockout after 10 attempts",s=>/compromise/.test(s.expire)&&/^10/.test(s.lock)],
  ["Impossible travel is blocked",s=>/^Block/.test(s.travel)],
  ["Admin rights are just in time",s=>/Just-in-time/.test(s.admin)],
  ["Same-day deprovisioning and vaulted break-glass accounts",s=>/same day/.test(s.deprov)&&/vaulted/.test(s.bg)]],
 hints:["Push approvals and SMS codes can be phished or fatigued; passkeys are bound to the real site.","Current guidance favors length and breach screening over frequent forced changes.","Break-glass accounts are for emergencies only and must be monitored."],
 solution:[["mfa","Passkeys / FIDO2 security keys"],["len","14"],["breach",true],["expire","Only on suspected compromise"],["lock","10 attempts"],["travel","Block and require reset"],["admin","Just-in-time, approved, 2-hour limit"],["deprov","Disable automatically the same day"],["bg","Two vaulted accounts, alert on every use"]],
 wrap:"Modern IAM: phishing-resistant MFA (passkeys/FIDO2), long passwords screened against breaches, changes on compromise rather than on a timer, sensible lockout, conditional access for risky sign-ins, just-in-time privileged access, automated same-day deprovisioning and monitored break-glass accounts."},

/* ---------- 4.1 server hardening ---------- */
{id:"harden",obj:"4.1",also:["4.4"],icon:"🔩",title:"Harden a Linux Web Server",
 device:"web01 · Ubuntu Server · sshd_config, services, SELinux/AppArmor policy and logging",
 brief:"web01 failed a CIS benchmark scan. Fix it: SSH must not allow root logins or passwords (keys only). Remove the legacy <b>Telnet</b> and <b>FTP</b> services. Put mandatory access control in enforcing mode. The host firewall should deny inbound traffic by default except <b>443</b> from anywhere and <b>22</b> from the jump host. Turn on automatic security updates, and forward logs to the SIEM <b>siem.example.com</b> over an encrypted channel.",
 panels:[
  {name:"SSH",fields:[
   {id:"root",type:"select",label:"PermitRootLogin",opts:["yes","prohibit-password","no"],init:"yes"},
   {id:"pass",type:"select",label:"PasswordAuthentication",opts:["yes","no"],init:"yes"}]},
  {name:"Services & MAC",fields:[
   {id:"telnet",type:"toggle",label:"telnetd service",init:true,on:"Running",off:"Removed"},
   {id:"ftp",type:"toggle",label:"vsftpd (FTP) service",init:true,on:"Running",off:"Removed"},
   {id:"mac",type:"select",label:"Mandatory access control mode",opts:["Disabled","Permissive","Enforcing"],init:"Permissive"}]},
  {name:"Firewall & updates",fields:[
   {id:"fwdef",type:"select",label:"Host firewall default inbound policy",opts:["Allow","Deny"],init:"Allow"},
   {id:"fw443",type:"select",label:"Inbound TCP 443",opts:["Allow from anywhere","Deny"],init:"Allow from anywhere"},
   {id:"fw22",type:"select",label:"Inbound TCP 22",opts:["Allow from anywhere","Allow from 10.10.1.5 (jump host) only","Deny"],init:"Allow from anywhere"},
   {id:"auto",type:"toggle",label:"Unattended security updates",init:false,on:"On",off:"Off"}]},
  {name:"Logging",fields:[
   {id:"siem",type:"select",label:"Forward logs to siem.example.com",opts:["Off","UDP 514 (plain syslog)","TCP 6514 (syslog over TLS)"],init:"Off"}]}],
 tasks:[
  ["SSH blocks root logins",s=>s.root==="no"],
  ["SSH uses keys only (no passwords)",s=>s.pass==="no"],
  ["Telnet and FTP are removed",s=>s.telnet===false&&s.ftp===false],
  ["MAC is enforcing",s=>s.mac==="Enforcing"],
  ["Default deny inbound; 443 open; SSH only from the jump host",s=>s.fwdef==="Deny"&&/^Allow/.test(s.fw443)&&/jump host/.test(s.fw22)],
  ["Automatic security updates on",s=>s.auto===true],
  ["Logs go to the SIEM over TLS",s=>/6514/.test(s.siem)]],
 hints:["Remove services you don't need instead of just leaving them unused.","Permissive mode only logs violations; enforcing actually blocks them.","Syslog over TLS uses TCP 6514; classic syslog on UDP 514 is cleartext."],
 solution:[["root","no"],["pass","no"],["telnet",false],["ftp",false],["mac","Enforcing"],["fwdef","Deny"],["fw443","Allow from anywhere"],["fw22","Allow from 10.10.1.5 (jump host) only"],["auto",true],["siem","TCP 6514 (syslog over TLS)"]],
 wrap:"Hardening: disable direct root login and password SSH, remove unneeded and cleartext services, enforce mandatory access control (SELinux/AppArmor), default-deny host firewall with narrow exceptions, automatic security updates, and encrypted log forwarding so evidence survives a compromise."},

/* ---------- 3.4 backup and recovery plan ---------- */
{id:"dr",obj:"3.4",also:["5.1"],icon:"♻️",title:"Plan Backups and Disaster Recovery",
 device:"BACKUP & DR CONSOLE · Order-processing system",
 brief:"The business impact analysis says the order system can lose at most <b>1 hour</b> of data (RPO) and must be back within <b>4 hours</b> (RTO). Ransomware hit a competitor and deleted their backups, so backups here must be <b>immutable</b> with a copy <b>offsite</b>. Keep 35 days of restore points. Test restores every quarter. The servers need power protection that rides through short outages and long ones.",
 panels:[
  {name:"Backups",fields:[
   {id:"freq",type:"select",label:"Backup frequency",opts:["Every 24 hours","Every 4 hours","Every hour"],init:"Every 24 hours"},
   {id:"immut",type:"toggle",label:"Immutable backup storage (object lock)",init:false,on:"On",off:"Off"},
   {id:"offsite",type:"toggle",label:"Replicate a copy to an offsite region",init:false,on:"On",off:"Off"},
   {id:"ret",type:"select",label:"Retention",opts:["7 days","35 days","Forever"],init:"7 days"},
   {id:"test",type:"select",label:"Restoration testing",opts:["Never","Quarterly","Only after a disaster"],init:"Never"}]},
  {name:"Recovery site & power",fields:[
   {id:"site",type:"select",label:"Recovery site",opts:["Cold site","Warm site","Hot site"],init:"Cold site"},
   {id:"ups",type:"toggle",label:"UPS for the server racks",init:true,on:"Installed",off:"None"},
   {id:"gen",type:"toggle",label:"Standby generator",init:false,on:"Installed",off:"None"}]}],
 tasks:[
  ["Backups meet the 1-hour RPO",s=>s.freq==="Every hour"],
  ["Backups are immutable and copied offsite",s=>s.immut===true&&s.offsite===true],
  ["35-day retention and quarterly restore tests",s=>s.ret==="35 days"&&s.test==="Quarterly"],
  ["The recovery site can meet a 4-hour RTO",s=>s.site==="Hot site"],
  ["Power covers short and long outages",s=>s.ups===true&&s.gen===true]],
 hints:["RPO is about data loss: back up at least as often as the RPO.","A cold site takes days or weeks; a warm site needs data restored; a hot site can take over within hours.","A UPS bridges seconds to minutes; a generator covers long outages."],
 solution:[["freq","Every hour"],["immut",true],["offsite",true],["ret","35 days"],["test","Quarterly"],["site","Hot site"],["ups",true],["gen",true]],
 wrap:"Recovery design follows the BIA: backup frequency meets the RPO, the site type meets the RTO, immutable offsite copies survive ransomware, retention covers how far back you may need to go, regular restore tests prove it all works, and UPS plus generator keep power on."},

/* ---------- 3.3 data protection ---------- */
{id:"data",obj:"3.3",also:["4.1"],icon:"🗄️",title:"Protect the Customer Data",
 device:"DATA GOVERNANCE CONSOLE · Customer database and related systems",
 brief:"Set protections for customer data. The <b>data owner</b> (VP of Sales) classifies the customer database as <b>Confidential</b>. Payment card numbers should be replaced in the main database so most systems never hold real numbers. Support agents should see only the last four digits. Laptops that sync customer reports need protection if stolen. Data for an analytics vendor must not identify individuals. Records are kept 7 years, then destroyed so they can't be recovered.",
 panels:[
  {name:"Classification & roles",fields:[
   {id:"cls",type:"select",label:"Customer database classification",opts:["Public","Internal","Confidential"],init:"Internal"},
   {id:"owner",type:"select",label:"Who sets the classification and approves access",opts:["Database administrator (custodian)","VP of Sales (data owner)","Help desk"],init:"Database administrator (custodian)"}]},
  {name:"Protection methods",fields:[
   {id:"card",type:"select",label:"Card numbers in the main database",opts:["Stored in plaintext","Hashed","Tokenized (vault holds the real numbers)"],init:"Stored in plaintext"},
   {id:"support",type:"select",label:"Support agent screens",opts:["Show full card number","Mask all but the last 4 digits"],init:"Show full card number"},
   {id:"fde",type:"toggle",label:"Full disk encryption on laptops",init:false,on:"On",off:"Off"},
   {id:"vendor",type:"select",label:"Export sent to the analytics vendor",opts:["Full records","Encrypted full records (vendor gets the key)","Deidentified records"],init:"Full records"}]},
  {name:"Life cycle",fields:[
   {id:"ret",type:"select",label:"Retention period",opts:["1 year","7 years","Forever"],init:"Forever"},
   {id:"disp",type:"select",label:"Disposal method at end of retention",opts:["Delete rows","Crypto-shred (destroy encryption keys) and purge"],init:"Delete rows"}]}],
 tasks:[
  ["Classified Confidential by the data owner",s=>s.cls==="Confidential"&&/owner/.test(s.owner)],
  ["Card numbers are tokenized",s=>/^Tokenized/.test(s.card)],
  ["Support sees only the last 4 digits",s=>/^Mask/.test(s.support)],
  ["Laptops use full disk encryption",s=>s.fde===true],
  ["The vendor gets deidentified data",s=>s.vendor==="Deidentified records"],
  ["7-year retention, then unrecoverable disposal",s=>s.ret==="7 years"&&/Crypto-shred/.test(s.disp)]],
 hints:["The owner is accountable for classification; the custodian implements controls.","Hashing is one-way, so payments couldn't be processed; tokenization keeps the real number in a vault.","If the vendor holds the key, encryption doesn't stop them identifying people."],
 solution:[["cls","Confidential"],["owner","VP of Sales (data owner)"],["card","Tokenized (vault holds the real numbers)"],["support","Mask all but the last 4 digits"],["fde",true],["vendor","Deidentified records"],["ret","7 years"],["disp","Crypto-shred (destroy encryption keys) and purge"]],
 wrap:"Pick the method for the need: tokenization removes real values from most systems, masking limits what people see, full disk encryption protects data at rest on lost devices, deidentification protects privacy in shared datasets, and retention ends with disposal that can't be undone."}
];
}
