/* ----- Exhibit questions (appended; keep order stable). All original. ----- */
EXAM.qs.push(
["1.3","Users get a browser warning on the intranet site. Review the certificate details in the exhibit. What is the MOST likely cause?",
`Subject:      CN=intranet.corp.example.com
Issuer:       CN=Corp Issuing CA 2
Valid from:   2025-11-02
Valid to:     2026-11-02
SAN:          intranet.corp.example.com
Today:        2026-12-07`,
"The certificate has expired",["The subject name doesn't match","The issuer is a public CA","The SAN lists too many names"],
 "The certificate was valid only until November 2, 2026, and today is December 7, 2026, so browsers reject it as expired. The subject and SAN match the site, and an internal issuing CA is fine if its root is trusted. Renew it and set up expiry monitoring or automated renewal.",
 ["The CN and SAN both match intranet.corp.example.com.","An internal CA is expected here; the problem is the date.","Only one name is listed in the SAN."]],
["4.3","An analyst runs the scan in the exhibit against a server that should only host a website. Which finding is the BIGGEST concern?",
`PORT     STATE  SERVICE   VERSION
22/tcp   open   ssh       OpenSSH 9.6
23/tcp   open   telnet    Linux telnetd
443/tcp  open   https     nginx 1.26
3306/tcp open   mysql     MySQL 8.0`,
"Telnet is running",["HTTPS on 443","SSH on 22","The nginx version is shown"],
 "Telnet sends credentials and sessions in cleartext and has no place on a hardened server; it should be removed. MySQL exposed on the network is also a concern for a web-only server (bind it to localhost or firewall it). HTTPS is expected, and SSH is normal if restricted to admin sources.",
 ["HTTPS is the website's required service.","SSH is encrypted and normal when limited to admin hosts.","Version banners are minor compared with a cleartext remote shell."]],
["4.1","Review the firewall rules in the exhibit, processed top-down. A user on 10.1.5.20 can't reach the web server 172.16.1.10 on HTTPS. Why?",
`#  Source        Destination    Port  Action
1  10.1.5.0/24   any            any   Deny
2  10.1.0.0/16   172.16.1.10    443   Allow
3  any           any            any   Deny`,
"Rule 1 matches first and denies the traffic",["Rule 2 uses the wrong port","Rule 3 overrides rule 2","HTTPS requires UDP"],
 "Firewalls stop at the first matching rule. 10.1.5.20 is in 10.1.5.0/24, so rule 1 denies it before rule 2 is evaluated. To fix it, move a more specific allow above rule 1 or narrow rule 1.",
 ["Port 443 is correct for HTTPS.","Rule 3 is only reached if nothing above matches.","HTTPS uses TCP 443 (HTTP/3 uses UDP, but the rule base here is TCP)."]],
["4.1","Review the DNS record in the exhibit. What will receiving mail servers do with messages that fail DMARC alignment?",
`_dmarc.example.com.  TXT  "v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@example.com"`,
"Treat them as suspicious, such as sending to spam",["Reject them outright","Deliver them normally with no action","Encrypt them before delivery"],
 "p=quarantine tells receivers to treat failing messages as suspicious, usually by placing them in spam or junk. p=reject would refuse them, and p=none only monitors. rua sends aggregate reports to the listed address.",
 ["Rejection requires p=reject.","Normal delivery with monitoring is p=none.","DMARC doesn't encrypt messages."]],
["2.1","Review the CVSS vector in the exhibit. Which statement is correct?",
`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   Base score 9.8`,
"It's remotely exploitable without credentials or user interaction",["It requires physical access to the device","An attacker needs administrator privileges first","A user must click a link for it to work"],
 "AV:N means attack vector Network, AC:L low complexity, PR:N no privileges required and UI:N no user interaction. Combined with high confidentiality, integrity and availability impact, that gives a 9.8 critical — the kind of flaw to patch first.",
 ["Physical access would show AV:P.","Required privileges would show PR:L or PR:H.","User interaction would show UI:R."]],
["5.2","Review the risk data in the exhibit. What is the annualized loss expectancy for the laptop theft risk?",
`Risk           Asset value  Exposure factor  ARO
Laptop theft   $2,500       100%             6 per year
Server flood   $120,000     40%              0.02 per year`,
"$15,000",["$2,500","$960","$48,000"],
 "For laptop theft, SLE = $2,500 × 100% = $2,500. ALE = SLE × ARO = $2,500 × 6 = $15,000 per year. (For the flood, SLE = $48,000 and ALE = $960.)",
 ["$2,500 is the SLE for one theft.","$960 is the server flood's ALE.","$48,000 is the server flood's SLE."]],
["4.8","Review the exhibit from a Linux server's auth log. What happened?",
`Dec  6 02:11:04 web01 sshd[4410]: Failed password for root from 45.83.12.9 port 51122
Dec  6 02:11:06 web01 sshd[4410]: Failed password for root from 45.83.12.9 port 51122
... 1,284 similar lines ...
Dec  6 02:58:40 web01 sshd[5120]: Accepted password for deploy from 45.83.12.9 port 50931
Dec  6 02:59:02 web01 sudo:  deploy : COMMAND=/usr/bin/crontab -e`,
"Brute force succeeded, then a cron job was edited",["A normal admin login during maintenance","A failed attack with no access gained","A DNS poisoning attempt"],
 "Over a thousand failed root logins from one IP, followed by a successful password login to the deploy account from the same IP and an immediate crontab edit, shows a successful brute-force attack and likely persistence. Isolate the host, review the cron entry, rotate credentials, and disable SSH passwords in favor of keys.",
 ["Admins don't come from an attacking IP after 1,284 failures.","The 'Accepted password' line shows access was gained.","Nothing in the log involves DNS."]],
["3.2","Review the network design in the exhibit. Which change BEST improves security?",
`Internet ── Firewall ── Core switch ── [Web server] [File server] [HR database] [User PCs]
(all hosts on one flat VLAN 10.0.0.0/24)`,
"Move the web server to a screened subnet and segment the rest",["Add more user PCs to VLAN 10","Remove the firewall to reduce latency","Give the web server a second public IP"],
 "A flat network lets an attacker who compromises the public web server reach the HR database and file server directly. Placing public servers in a screened subnet and separating internal systems into segments with firewall rules between them limits lateral movement.",
 ["More hosts on the flat VLAN increases exposure.","Removing the firewall eliminates the perimeter control.","An extra public IP adds exposure without isolation."]]
);
