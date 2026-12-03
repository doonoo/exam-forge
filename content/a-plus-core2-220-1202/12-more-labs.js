/* ----- More settings labs (original). Appended to EXAM.labs. ----- */
{
const T=s=>String(s==null?"":s).trim(), lc=s=>T(s).toLowerCase();
const tog=(id,label,init,on,off)=>({id,type:"toggle",label,init,on:on||"Yes",off:off||"No"});
EXAM.labs.push(
/* ---------- 2.2 Active Directory onboarding ---------- */
{id:"ad",obj:"2.2",also:["4.1"],icon:"🏢",title:"Onboard a User in Active Directory",
 device:"ACTIVE DIRECTORY USERS AND COMPUTERS · contoso.local · new user Ana Ruiz (aruiz)",
 brief:"Set up the new accountant <b>Ana Ruiz (aruiz)</b>. Put her account where the Accounting Group Policies apply. She needs the <b>Accounting-Staff</b> and <b>VPN-Users</b> groups only, home folder <b>H:</b> at <b>\\\\fs01\\home\\aruiz</b>, the logon script <b>map.bat</b>, and her Documents redirected to the server. She must choose her own password at first sign-in.",
 panels:[
  {name:"Account",fields:[
   {id:"ou",type:"select",label:"Organizational unit",opts:["Users (default container)","Contoso > Sales","Contoso > Accounting"],init:"Users (default container)"},
   tog("enabled","Account enabled",false,"Enabled","Disabled"),
   tog("mustChange","User must change password at next logon",false)]},
  {name:"Member Of",fields:[
   tog("gAcct","Accounting-Staff",false,"Member","Not a member"),
   tog("gVpn","VPN-Users",false,"Member","Not a member"),
   tog("gDA","Domain Admins",true,"Member","Not a member"),
   tog("gSales","Sales-Staff",false,"Member","Not a member")]},
  {name:"Profile",fields:[
   {id:"home",type:"text",label:"Home folder: connect H: to",ph:"\\\\server\\share\\user",init:""},
   {id:"script",type:"text",label:"Logon script",ph:"script.bat",init:""}]},
  {name:"Group Policy",fields:[
   {id:"redirect",type:"select",label:"Folder redirection (Documents)",opts:["Not configured","Redirect to \\\\fs01\\home\\%USERNAME%\\Documents"],init:"Not configured"}]}],
 tasks:[
  ["In the Accounting OU, enabled",s=>s.ou==="Contoso > Accounting"&&s.enabled===true],
  ["Member of Accounting-Staff and VPN-Users only",s=>s.gAcct&&s.gVpn&&!s.gDA&&!s.gSales],
  ["Home folder H: is \\\\fs01\\home\\aruiz",s=>lc(s.home).replace(/\//g,"\\")==="\\\\fs01\\home\\aruiz"],
  ["Logon script map.bat",s=>lc(s.script)==="map.bat"],
  ["Documents redirected to the server",s=>/^Redirect/.test(s.redirect)],
  ["Must change password at first logon",s=>s.mustChange===true]],
 hints:["Group Policies apply by OU, so the account must be in the Accounting OU.","Least privilege: Domain Admins is never for an accountant.","The home folder and logon script live on the account's Profile tab."],
 solution:[["ou","Contoso > Accounting"],["enabled",true],["mustChange",true],["gAcct",true],["gVpn",true],["gDA",false],["home","\\\\fs01\\home\\aruiz"],["script","map.bat"],["redirect","Redirect to \\\\fs01\\home\\%USERNAME%\\Documents"]],
 wrap:"OUs decide which GPOs apply; security groups decide permissions; home folders, logon scripts and folder redirection give users their files on any domain PC. Grant only the groups the job needs."},

/* ---------- 4.1 ticket documentation ---------- */
{id:"ticket",obj:"4.1",icon:"🎫",title:"Write a Good Ticket",
 device:"HELP DESK · new ticket #58213",
 brief:"The CFO calls at 8:20 AM: from home, the VPN fails with 'certificate expired' on laptop <b>CT-04471</b>; other users connect fine. The board meeting starts at 9:00. You confirm the client certificate expired and needs to be reissued by the network team. Fill in the ticket using the help desk's priority matrix.",
 panels:[
  {name:"Classification",fields:[
   {type:"info",html:"<table><tr><th>Priority</th><th>When</th></tr><tr><td>Critical</td><td>Many users or a business-critical service is down</td></tr><tr><td>High</td><td>One user completely blocked with an urgent deadline</td></tr><tr><td>Medium</td><td>Degraded, or a workaround exists</td></tr><tr><td>Low</td><td>Requests and questions</td></tr></table>"},
   {id:"cat",type:"select",label:"Category",opts:["Hardware","Software","Network / remote access","Printing","Account request"],init:"Hardware"},
   {id:"sev",type:"select",label:"Priority",opts:["Low","Medium","High","Critical"],init:"Low"},
   {id:"esc",type:"select",label:"Assign to",opts:["Tier 1 (help desk)","Tier 2 (network team)","Vendor support"],init:"Tier 1 (help desk)"},
   {id:"asset",type:"text",label:"Asset tag",init:""}]},
  {name:"Notes",fields:[
   {id:"desc",type:"select",label:"Issue description",opts:["VPN broken again.","CFO can't connect to VPN from home since about 8:15 AM. Error: 'certificate expired.' Other users connect normally. Laptop CT-04471. Needed for 9:00 board meeting.","User is upset and says IT never works."],init:"VPN broken again."},
   {id:"prog",type:"select",label:"Progress note",opts:["Looked at it.","Confirmed the client certificate expired yesterday; help desk can't reissue it. Escalated to Tier 2 at 8:28 AM and told the CFO the expected time.","Will check later."],init:"Looked at it."}]}],
 tasks:[
  ["Category: network / remote access",s=>/^Network/.test(s.cat)],
  ["Priority: High (one user blocked, urgent deadline)",s=>s.sev==="High"],
  ["Escalated to the team that can reissue the certificate",s=>/^Tier 2/.test(s.esc)],
  ["Asset tag recorded",s=>T(s.asset).toUpperCase()==="CT-04471"],
  ["Clear issue description and progress note",s=>/^CFO can't/.test(s.desc)&&/^Confirmed/.test(s.prog)]],
 hints:["Use the matrix: is it many users, or one user blocked?","Escalate to whoever can actually fix it, and record when.","Good notes say who, what, when, the exact error, what you checked, and what's next."],
 solution:[["cat","Network / remote access"],["sev","High"],["esc","Tier 2 (network team)"],["asset","CT-04471"],["desc","CFO can't connect to VPN from home since about 8:15 AM. Error: 'certificate expired.' Other users connect normally. Laptop CT-04471. Needed for 9:00 board meeting."],["prog","Confirmed the client certificate expired yesterday; help desk can't reissue it. Escalated to Tier 2 at 8:28 AM and told the CFO the expected time."]],
 wrap:"A good ticket has user and device info, the right category and severity, the escalation level, and clear, concise notes: issue description, progress and resolution. Future techs (and SLAs) depend on it."},

/* ---------- 4.2 change request ---------- */
{id:"change",obj:"4.2",also:["4.3"],icon:"📋",title:"Submit a Change Request",
 device:"CHANGE MANAGEMENT · request CHG-2291 · upgrade file server FS01's OS",
 brief:"You're planning to upgrade the OS on file server <b>FS01</b> (200 users, about 45 minutes of downtime, reboots required). It isn't urgent and isn't a pre-approved routine task. Complete the request so the change advisory board will approve it, and so the change can be undone safely.",
 panels:[
  {name:"Request",fields:[
   {id:"type",type:"select",label:"Change type",opts:["Standard (pre-approved)","Normal","Emergency"],init:"Standard (pre-approved)"},
   {id:"when",type:"select",label:"Date and time",opts:["Tuesday 10:00 AM (business hours)","Saturday 11:00 PM (maintenance window)","During the year-end change freeze"],init:"Tuesday 10:00 AM (business hours)"},
   tog("notify","Affected users notified in advance",false)]},
  {name:"Risk & plans",fields:[
   {id:"test",type:"select",label:"Testing",opts:["Not tested","Tested on a sandbox copy of FS01"],init:"Not tested"},
   {id:"rollback",type:"select",label:"Rollback plan",opts:["None","Revert to the VM snapshot taken right before the upgrade"],init:"None"},
   tog("backup","Verified full backup before the change",false)]},
  {name:"Approval & close",fields:[
   {id:"approve",type:"select",label:"Approval",opts:["Requester approves their own change","Change advisory board (CAB)"],init:"Requester approves their own change"},
   {id:"close",type:"select",label:"Closing the change",opts:["Close right after the install finishes","Close after users confirm their shares work"],init:"Close right after the install finishes"}]}],
 tasks:[
  ["Normal change type",s=>s.type==="Normal"],
  ["Scheduled in the maintenance window, users notified",s=>/^Saturday/.test(s.when)&&s.notify===true],
  ["Tested in a sandbox first",s=>/^Tested/.test(s.test)],
  ["A rollback plan and a verified backup",s=>/^Revert/.test(s.rollback)&&s.backup===true],
  ["CAB approval, closed after end-user acceptance",s=>/^Change advisory/.test(s.approve)&&/^Close after users/.test(s.close)]],
 hints:["Standard changes are routine and pre-approved; emergencies are urgent fixes. This is neither.","Avoid business hours and change freezes.","A rollback plan undoes the change; a backup plan protects the data."],
 solution:[["type","Normal"],["when","Saturday 11:00 PM (maintenance window)"],["notify",true],["test","Tested on a sandbox copy of FS01"],["rollback","Revert to the VM snapshot taken right before the upgrade"],["backup",true],["approve","Change advisory board (CAB)"],["close","Close after users confirm their shares work"]],
 wrap:"A complete change request covers purpose, scope, type, timing (maintenance window, not a freeze), affected systems and users, risk, sandbox testing, rollback and backup plans, CAB approval, implementation, peer review and end-user acceptance."},

/* ---------- 4.9 remote access security ---------- */
{id:"remote",obj:"4.9",icon:"🛰️",title:"Secure Remote Access",
 device:"SECURITY REVIEW · remote access settings for a 60-person office",
 brief:"An audit found risky remote access. Fix it: Remote Desktop must not be reachable straight from the internet and should require Network Level Authentication; the VPN needs MFA; switches still accept Telnet; Linux servers allow SSH passwords; VNC is used across the internet unencrypted; techs share one RMM login; and the support tool lets anyone with a link connect.",
 panels:[
  {name:"Windows & VPN",fields:[
   {id:"rdp",type:"select",label:"Remote Desktop exposure",opts:["Port 3389 forwarded from the internet","Reachable only through the VPN or an RD Gateway"],init:"Port 3389 forwarded from the internet"},
   tog("nla","Require Network Level Authentication (NLA)",false,"Required","Off"),
   tog("vpnmfa","Require MFA for VPN sign-in",false,"Required","Off")]},
  {name:"Servers & devices",fields:[
   tog("telnet","Telnet management on network switches",true,"On","Off"),
   {id:"ssh",type:"select",label:"SSH sign-in on Linux servers",opts:["Passwords allowed","Key-based only, passwords disabled"],init:"Passwords allowed"},
   {id:"vnc",type:"select",label:"VNC sessions",opts:["Direct over the internet, unencrypted","Only inside an SSH tunnel or the VPN"],init:"Direct over the internet, unencrypted"}]},
  {name:"Support tools",fields:[
   {id:"rmm",type:"select",label:"RMM console accounts",opts:["One shared technician login","Individual accounts with MFA"],init:"One shared technician login"},
   {id:"assist",type:"select",label:"Remote support sessions",opts:["Anyone with the session link can connect","Started from the managed tool, with user consent"],init:"Anyone with the session link can connect"}]}],
 tasks:[
  ["RDP reachable only through VPN or a gateway, with NLA",s=>/^Reachable/.test(s.rdp)&&s.nla===true],
  ["MFA required on the VPN",s=>s.vpnmfa===true],
  ["Telnet off (use SSH instead)",s=>s.telnet===false],
  ["SSH uses keys, not passwords",s=>/^Key-based/.test(s.ssh)],
  ["VNC only inside an encrypted tunnel",s=>/^Only inside/.test(s.vnc)],
  ["Individual RMM accounts with MFA; consent-based support sessions",s=>/^Individual/.test(s.rmm)&&/^Started/.test(s.assist)]],
 hints:["Internet-facing RDP is a top ransomware entry point.","Telnet and basic VNC send data unencrypted.","Shared logins remove accountability; RMM tools are powerful targets."],
 solution:[["rdp","Reachable only through the VPN or an RD Gateway"],["nla",true],["vpnmfa",true],["telnet",false],["ssh","Key-based only, passwords disabled"],["vnc","Only inside an SSH tunnel or the VPN"],["rmm","Individual accounts with MFA"],["assist","Started from the managed tool, with user consent"]],
 wrap:"Each remote access method needs its own controls: RDP behind a VPN/gateway with NLA, MFA on VPNs, SSH keys instead of passwords, encrypted tunnels for VNC, no Telnet, and individual MFA-protected accounts for RMM and remote support tools."}
);
}
