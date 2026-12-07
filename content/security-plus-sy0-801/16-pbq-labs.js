/* ----- Performance-based labs and extra sims (original). Appended to EXAM.labs / EXAM.sims. ----- */
{
const RULES={
 "A: Allow 10.1.5.10 → 172.16.1.10 TCP 22":{src:["10.1.5.10",32],dst:["172.16.1.10",32],port:22,act:"Allow"},
 "B: Deny 10.1.5.0/24 → 172.16.1.0/24 any":{src:["10.1.5.0",24],dst:["172.16.1.0",24],port:"any",act:"Deny"},
 "C: Allow 10.1.0.0/16 → 172.16.1.10 TCP 443":{src:["10.1.0.0",16],dst:["172.16.1.10",32],port:443,act:"Allow"},
 "D: Deny any → any (deny all)":{src:["0.0.0.0",0],dst:["0.0.0.0",0],port:"any",act:"Deny"},
 "E: Allow any → 172.16.1.10 any":{src:["0.0.0.0",0],dst:["172.16.1.10",32],port:"any",act:"Allow"}};
const RN=Object.keys(RULES);
const ipn=s=>s.split(".").reduce((t,x)=>t*256+ +x,0);
const inNet=(ip,[net,bits])=>bits===0||Math.floor(ipn(ip)/2**(32-bits))===Math.floor(ipn(net)/2**(32-bits));
const FLOWS=[["Jump host 10.1.5.10 → 172.16.1.10 SSH (22)","10.1.5.10","172.16.1.10",22,"Allow"],["User 10.1.5.20 → 172.16.1.10 HTTPS (443)","10.1.5.20","172.16.1.10",443,"Deny"],["Branch user 10.1.8.30 → 172.16.1.10 HTTPS (443)","10.1.8.30","172.16.1.10",443,"Allow"],["Branch user 10.1.8.30 → 172.16.1.10 SSH (22)","10.1.8.30","172.16.1.10",22,"Deny"]];
const order=s=>["p1","p2","p3","p4"].map(k=>s[k]).filter(v=>RULES[v]);
const evalFlow=(s,f)=>{for(const k of order(s)){const r=RULES[k];if(inNet(f[1],r.src)&&inNet(f[2],r.dst)&&(r.port==="any"||r.port===f[3]))return [r.act,k[0]]}return ["Deny","implicit"]};
const flowOk=(s,i)=>evalFlow(s,FLOWS[i])[0]===FLOWS[i][4];
const LOGS=[
 ["l1",`GET /search?q=%27%20UNION%20SELECT%20username,password%20FROM%20users--  403`],
 ["l2",`sshd: Failed password for invalid user admin from 203.0.113.9 (x 2,400 in 10 min)`],
 ["l3",`Sign-in: jlee  09:02 Chicago, US  →  09:11 Bucharest, RO  (success, MFA approved)`],
 ["l4",`GET /files?name=..%2F..%2F..%2Fetc%2Fpasswd  200`],
 ["l5",`Security log: Event 1102 The audit log was cleared. Subject: svc_backup 03:12`],
 ["l6",`IdP: 1 failed sign-in each for 510 accounts from 198.51.100.40, password "Welcome2026!"`]];
const ATTACKS=["SQL injection","Brute force","Impossible travel (stolen credentials)","Directory traversal","Log manipulation","Password spraying","Cross-site scripting"];
const ANS={l1:"SQL injection",l2:"Brute force",l3:"Impossible travel (stolen credentials)",l4:"Directory traversal",l5:"Log manipulation",l6:"Password spraying"};
const VOL=["CPU registers and cache","RAM (system memory)","Swap/page file and temp files","Local disk","Remote logs and monitoring data","Archived backups"];

EXAM.labs.push(
/* ---------- 4.1 firewall rule order (PBQ) ---------- */
{id:"fworder",obj:"4.1",also:["3.2"],icon:"🧮",title:"PBQ: Put the Firewall Rules in Order",
 device:"FIREWALL FW2 · Rule base between LAN (10.1.0.0/16) and server subnet (172.16.1.0/24) · processed top-down, first match wins",
 brief:"Arrange four rules so that: the admin <b>jump host 10.1.5.10</b> can SSH to the server <b>172.16.1.10</b>; every other device in the <b>10.1.5.0/24</b> user subnet is blocked from the server subnet completely; other internal users can reach <b>172.16.1.10</b> over HTTPS only; and everything else is denied. The live results update as you change the order.",
 panels:[
  {name:"Rule base",fields:[
   {id:"p1",type:"select",label:"Rule 1 (evaluated first)",opts:RN,init:RN[2]},
   {id:"p2",type:"select",label:"Rule 2",opts:RN,init:RN[1]},
   {id:"p3",type:"select",label:"Rule 3",opts:RN,init:RN[0]},
   {id:"p4",type:"select",label:"Rule 4 (evaluated last)",opts:RN,init:RN[4]},
   {id:"res",type:"calc",label:"Test traffic",fn:s=>"<table class='cheat'>"+FLOWS.map((f,i)=>{const [a,by]=evalFlow(s,f);return `<tr><td>${f[0]}</td><td><b>${a}</b> (${by==="implicit"?"no match":"rule "+by})</td><td>${a===f[4]?"✅":"❌ should be "+f[4]}</td></tr>`}).join("")+"</table>"}]}],
 tasks:[
  ["The jump host can SSH to the server",s=>flowOk(s,0)],
  ["Other 10.1.5.0/24 users are blocked, even on HTTPS",s=>flowOk(s,1)],
  ["Other internal users reach the server on HTTPS",s=>flowOk(s,2)],
  ["Other internal users can't SSH to the server",s=>flowOk(s,3)],
  ["Each rule is used once and the list ends with deny all",s=>new Set(order(s)).size===4&&/^D:/.test(s.p4)&&!order(s).some(k=>/^E:/.test(k))]],
 hints:["First match wins: put the most specific exception (the jump host) above the broad deny for its subnet.","The subnet deny must sit above the broad HTTPS allow, or 10.1.5.x users would match the allow first.","Rule E is far too broad — it would allow anything to the server."],
 solution:[["p1",RN[0]],["p2",RN[1]],["p3",RN[2]],["p4",RN[3]]],
 wrap:"Firewall rules are evaluated top-down and stop at the first match. Order them from most specific to most general: specific allow (jump host SSH), then the broad deny it's an exception to (user subnet), then the general allow (internal HTTPS), and finally an explicit deny-all. Overly broad rules like 'any → server any' defeat least privilege."},

/* ---------- 2.5 / 4.8 log triage (PBQ) ---------- */
{id:"triage",obj:"2.5",also:["4.8"],icon:"🔎",title:"PBQ: Triage the SOC Queue",
 device:"SIEM · Six alerts waiting for an analyst",
 brief:"Read each log excerpt and classify the activity. One attack type in the list doesn't appear in the queue.",
 panels:[
  {name:"Alerts 1–3",fields:LOGS.slice(0,3).flatMap(([id,txt],i)=>[{id:id+"x",type:"info",label:"Alert "+(i+1),html:`<div class="log exhibit">${txt}</div>`},{id,type:"select",label:"Alert "+(i+1)+" is",opts:["(choose)"].concat(ATTACKS),init:"(choose)"}])},
  {name:"Alerts 4–6",fields:LOGS.slice(3).flatMap(([id,txt],i)=>[{id:id+"x",type:"info",label:"Alert "+(i+4),html:`<div class="log exhibit">${txt}</div>`},{id,type:"select",label:"Alert "+(i+4)+" is",opts:["(choose)"].concat(ATTACKS),init:"(choose)"}])}],
 tasks:[
  ["Alerts 1 and 4 (web requests) are classified correctly",s=>s.l1===ANS.l1&&s.l4===ANS.l4],
  ["Alerts 2 and 6 (failed logins) are told apart correctly",s=>s.l2===ANS.l2&&s.l6===ANS.l6],
  ["Alert 3 (sign-in locations) is classified correctly",s=>s.l3===ANS.l3],
  ["Alert 5 (security log) is classified correctly",s=>s.l5===ANS.l5]],
 hints:["UNION SELECT in a query string is a database attack; ../ sequences walk up the directory tree.","Thousands of tries against one account is brute force; one try each against hundreds of accounts is spraying.","Event 1102 means someone cleared the Security log."],
 solution:Object.entries(ANS),
 wrap:"Indicators tell attacks apart: query syntax (SQL injection), path sequences (traversal), failure patterns (brute force vs spraying), geography and timing (impossible travel) and audit-log tampering (event 1102). Classify quickly, then escalate the ones that succeeded — the 200 response on the traversal and the successful foreign sign-in come first."},

/* ---------- 4.7 order of volatility (PBQ) ---------- */
{id:"volatility",obj:"4.7",also:["4.8"],icon:"🧊",title:"PBQ: Collect Evidence in Order of Volatility",
 device:"FORENSICS · Compromised finance server, still powered on",
 brief:"You're about to collect evidence from a running server suspected of being compromised. Put the six sources in the order you should collect them, starting with the <b>most volatile</b>.",
 panels:[
  {name:"Collection order",fields:[1,2,3,4,5,6].map(n=>({id:"v"+n,type:"select",label:"Collect #"+n+(n===1?" (first)":n===6?" (last)":""),opts:["(choose)"].concat(VOL),init:"(choose)"}))}],
 tasks:[
  ["CPU registers/cache first, then RAM",s=>s.v1===VOL[0]&&s.v2===VOL[1]],
  ["Swap/temp files, then local disk",s=>s.v3===VOL[2]&&s.v4===VOL[3]],
  ["Remote logs, then archived backups last",s=>s.v5===VOL[4]&&s.v6===VOL[5]]],
 hints:["What disappears first when the power goes off?","Data in RAM is lost at shutdown; data on disk survives.","Backups and archives change least, so they come last."],
 solution:VOL.map((v,i)=>["v"+(i+1),v]),
 wrap:"Order of volatility: registers and cache, RAM, swap/page and temp files, disk, remote logs and monitoring data, then archives and backups. Pulling the plug first loses memory-resident malware, keys and network connections. Hash everything and record chain of custody as you go."}
);

EXAM.sims.push(
 {id:"irphase",obj:"4.7",title:"Incident Response Phases",inst:"Match each action to the incident response phase it belongs to.",pairs:[
  ["Run a tabletop exercise on a ransomware scenario","Preparation"],["Triage a SIEM alert and confirm it's a real incident","Identification"],["Image the disk and record chain of custody","Investigation"],["EDR isolates the infected laptop from the network","Containment"],["Remove persistence and restore from clean backups","Eradication/recovery"],["Report the breach to the regulator within the legal deadline","Notification/external reporting"],["Hold a root cause analysis and update the playbook","Post-incident"]],n:6},
 {id:"secproto",obj:"3.2",title:"Secure Replacements",inst:"Pick the secure replacement for each insecure protocol or practice.",pairs:[
  ["Telnet for remote administration","SSH"],["FTP for file transfers","SFTP"],["HTTP for the customer portal","HTTPS"],["SNMPv2c with community strings","SNMPv3"],["LDAP queries in cleartext","LDAPS"],["POP3 for mail retrieval","POP3S"],["Syslog over UDP 514","Syslog over TLS (TCP 6514)"]],n:6},
 {id:"datasrc",obj:"4.8",title:"Pick the Data Source",inst:"Choose the data source that BEST answers each investigation question.",pairs:[
  ["Who entered the server room at 2 AM?","Badge access logs and surveillance footage"],["How much data left the network, and to where?","NetFlow/IPFIX records"],["What exactly was inside the transfer?","Packet capture"],["What malware was running only in memory?","Memory dump"],["Which accounts had failed sign-ins?","Authentication logs"],["Was this host vulnerable last month?","Vulnerability scan history"],["Who changed the firewall rule?","Audit logs"]],n:6}
);
}
