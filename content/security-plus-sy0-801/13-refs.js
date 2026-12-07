/* ----- Reference cheat sheets (original summaries) ----- */
EXAM.refs=(EXAM.refs||[]).concat([
{id:"controls",t:"Controls & cryptography",html:`
<h3>Control categories and types</h3>
<table class="cheat"><tr><th>Categories (who/what)</th><th>Types (what it does)</th></tr>
<tr><td><b>Technical</b>: firewalls, encryption, EDR<br><b>Managerial</b>: policies, risk assessments<br><b>Operational</b>: procedures people follow, training<br><b>Physical</b>: locks, fences, guards' barriers</td>
<td><b>Preventive</b> stops · <b>Deterring</b> discourages · <b>Detective</b> finds · <b>Corrective</b> fixes after · <b>Compensating</b> substitutes · <b>Directive</b> instructs</td></tr></table>
<h3>Core concepts</h3>
<ul><li><b>CIA</b>: confidentiality (encryption, access control), integrity (hashing, signatures), availability (redundancy, backups).</li><li><b>AAA</b>: authentication, authorization, accounting. <b>Non-repudiation</b>: digital signatures.</li><li><b>Zero Trust</b>: verify every request (identity + device + context), least privilege, assume breach.</li></ul>
<h3>Which key?</h3>
<table class="cheat"><tr><td>Confidential message to Bob</td><td>Encrypt with <b>Bob's public key</b></td></tr><tr><td>Digital signature</td><td>Sign the hash with <b>your private key</b>; verify with your public key</td></tr><tr><td>Bulk data / disks</td><td>Symmetric (AES-128/256)</td></tr><tr><td>Key exchange</td><td>Asymmetric (ECDHE, DH)</td></tr></table>
<h3>PKI quick facts</h3>
<ul><li>Key pair → <b>CSR</b> → CA signs → certificate. Root → intermediate → leaf (chain of trust).</li><li>Revocation: <b>CRL</b> (published list) vs <b>OCSP</b> (real-time query; stapling = server attaches the answer).</li><li><b>Wildcard</b> *.example.com covers one subdomain level. <b>Self-signed</b>: no outside trust. <b>Key escrow</b>: third party holds keys for recovery.</li><li>Hashing: SHA-256/SHA-3 (good), MD5/SHA-1 (broken). <b>Salt</b> each password; use bcrypt/PBKDF2/Argon2.</li><li>Encryption levels: full disk, partition, volume, file, database, record. Transport: TLS 1.2/1.3, IPsec, SSH.</li></ul>`},
{id:"attacks",t:"Attacks & indicators",html:`
<h3>Malware</h3>
<table class="cheat"><tr><td><b>Ransomware</b></td><td>Encrypts/steals data for payment</td></tr><tr><td><b>Trojan</b></td><td>Disguised as legitimate software</td></tr><tr><td><b>Worm</b></td><td>Self-spreading over the network</td></tr><tr><td><b>Virus</b></td><td>Needs a host file and user action</td></tr><tr><td><b>Rootkit</b></td><td>Hides deep in the OS</td></tr><tr><td><b>Logic bomb</b></td><td>Runs when a condition is met</td></tr><tr><td><b>Fileless</b></td><td>Lives in memory, abuses PowerShell/WMI</td></tr><tr><td><b>Keylogger / spyware / adware</b></td><td>Steals keystrokes / activity / shows ads</td></tr></table>
<h3>Credential and app attacks</h3>
<table class="cheat"><tr><td><b>Password spraying</b></td><td>One common password, many accounts</td></tr><tr><td><b>Brute force</b></td><td>Many passwords, one account</td></tr><tr><td><b>MFA fatigue</b></td><td>Floods push prompts until one is approved</td></tr><tr><td><b>SQL injection</b></td><td>' OR '1'='1 → parameterized queries</td></tr><tr><td><b>Directory traversal</b></td><td>../../etc/passwd → input allow lists</td></tr><tr><td><b>Buffer overflow</b></td><td>Overwrites memory → bounds checks, DEP/ASLR</td></tr><tr><td><b>Replay</b></td><td>Resends captured auth → nonces, timestamps</td></tr><tr><td><b>Forgery (CSRF/SSRF)</b></td><td>Tricks a browser/server into sending requests</td></tr></table>
<h3>Network and social</h3>
<p><b>On-path</b> (MITM), <b>DNS cache poisoning</b>, <b>protocol downgrade</b>, <b>rogue AP/DHCP</b>, <b>DDoS</b>. Phishing family: <b>spear</b> (targeted), <b>whaling</b> (executives), <b>smishing</b> (SMS), <b>vishing</b> (voice), <b>quishing</b> (QR), <b>deepfakes</b>, <b>BEC</b>.</p>
<h3>Indicators of compromise</h3>
<p>Impossible travel · concurrent sessions · mass account lockouts · cleared logs (event 1102) · unknown processes with high CPU · matches on hashes/IPs/domains from threat feeds · odd timestamps · plaintext strings (C2 URLs) in binaries.</p>
<h3>AI threats</h3><p>Prompt injection (direct and indirect) · poisoning · jailbreaking · evasion · model manipulation · data loss and privacy · bias · hallucinations · agent code execution and session hijacking.</p>`},
{id:"arch",t:"Architecture & resilience",html:`
<h3>Cloud responsibility</h3>
<table class="cheat"><tr><th>Model</th><th>Customer manages</th></tr><tr><td>IaaS</td><td>OS, apps, data, identities, network config</td></tr><tr><td>PaaS</td><td>Apps, data, identities</td></tr><tr><td>SaaS</td><td>Data, identities, settings</td></tr></table>
<p>Deployment: public, private, hybrid, community; multicloud = several providers. Serverless, microservices and IaC change where security work happens — permissions, APIs, templates.</p>
<h3>Infrastructure</h3>
<ul><li>Screened subnet (DMZ) for public servers; implicit deny; jump hosts for admin; out-of-band management.</li><li>IDS on SPAN/tap (alerts) vs IPS inline (blocks). Fail-open = availability, fail-closed = security.</li><li>Zero Trust: user auth + device health + per-app access. SSE = SWG + CASB + ZTNA from the cloud.</li><li>gMSA: auto-rotated service account passwords. Watch for privilege creep.</li></ul>
<h3>Data protection</h3>
<table class="cheat"><tr><td>Masking</td><td>Show only part (****4821)</td></tr><tr><td>Tokenization</td><td>Replace with a vault-mapped token</td></tr><tr><td>Hashing</td><td>One-way integrity check</td></tr><tr><td>Encryption</td><td>Reversible with a key</td></tr><tr><td>Deidentification</td><td>Remove identifiers</td></tr><tr><td>Geofencing</td><td>Location-based restrictions</td></tr></table>
<p>Roles: <b>owner</b> (accountable), <b>custodian</b> (implements), <b>steward</b> (quality), <b>controller</b> vs <b>processor/subprocessor</b>. States: at rest, in transit, in use.</p>
<h3>Resilience</h3>
<table class="cheat"><tr><td>RTO</td><td>Max downtime</td></tr><tr><td>RPO</td><td>Max data loss (time)</td></tr><tr><td>MTTR</td><td>Average repair time</td></tr><tr><td>MTBF</td><td>Average time between failures</td></tr><tr><td>Hot / warm / cold</td><td>Minutes–hours / days / weeks</td></tr></table>
<p>Backups: full, incremental (since last any), differential (since last full), snapshots; immutable + offsite; test restores. Power: UPS (short), generator (long), redundant PSUs, surge protection. Tests: tabletop, simulation, failover, parallel processing.</p>`},
{id:"ops",t:"Security operations & incident response",html:`
<h3>Mitigation toolbox</h3>
<table class="cheat"><tr><td>WAF</td><td>Layer 7 web attack filtering</td></tr><tr><td>NAC / 802.1X</td><td>Device admission with posture checks</td></tr><tr><td>EDR / XDR</td><td>Endpoint behavior detection and response / across many sources</td></tr><tr><td>DLP</td><td>Blocks sensitive data leaving</td></tr><tr><td>Deception</td><td>Honeypot, honeynet, honeyfile, honeytoken, canary account</td></tr><tr><td>Email</td><td>SPF (senders), DKIM (signature), DMARC (policy+reports), BIMI (logo)</td></tr><tr><td>App security</td><td>Input validation, secure cookies, SAST, code signing, secrets scanning</td></tr><tr><td>OS</td><td>Group Policy, SELinux, allow-list application control</td></tr></table>
<h3>Vulnerability management cycle</h3><p>Identify (credentialed scans, IPAM, CSPM, code review) → prioritize (CVSS + exposure + exploitation + asset value) → remediate or document an exception with compensating controls → <b>verify</b> by rescanning → report (internal; bug bounty and responsible disclosure externally).</p>
<h3>Monitoring</h3><p>SIEM aggregation and correlation, alert tuning, archiving. Protocols: syslog (UDP 514 / TLS 6514), SNMPv3, NetFlow/IPFIX, SCAP. Port mirroring for sensors. Synchronize time with NTP.</p>
<h3>Identity</h3><p>SAML (web SSO assertions), OAuth (delegated authorization), OIDC (identity on OAuth), LDAP(S). MFA factors: know / have / are; passkeys resist phishing. Models: RBAC, rule-based, time-based, MAC, DAC, just-in-time. Access reviews stop privilege creep.</p>
<h3>Incident response</h3>
<table class="cheat"><tr><td>1</td><td>Preparation (plan, roles, training, tabletops, playbooks)</td></tr><tr><td>2</td><td>Identification (detection, advisories, threat hunting)</td></tr><tr><td>3</td><td>Investigation (forensics, chain of custody, legal hold, e-discovery)</td></tr><tr><td>4</td><td>Containment (isolate/quarantine)</td></tr><tr><td>5</td><td>Eradication and recovery</td></tr><tr><td>6</td><td>Notification (stakeholders, customers, law enforcement, regulators)</td></tr><tr><td>7</td><td>Post-incident: lessons learned, root cause, PIR</td></tr></table>
<p><b>Order of volatility</b>: registers/cache → RAM → swap/temp → disk → remote logs → archives/backups. Windows events: 4624 logon, 4625 failed, 4720 account created, 4732 added to group, 4740 lockout, 1102 log cleared.</p>`},
{id:"grc",t:"Governance, risk & compliance",html:`
<h3>Governance artifacts</h3>
<table class="cheat"><tr><td><b>Policy</b></td><td>High-level mandatory rule (AUP, BYOD, clean desk, IR, data classification, access control)</td></tr><tr><td><b>Standard</b></td><td>Mandatory specifics (AES-256, password length, baselines)</td></tr><tr><td><b>Procedure</b></td><td>Step-by-step (SOPs, runbooks)</td></tr><tr><td><b>Guideline</b></td><td>Advice (benchmarks, advisories, reference architectures)</td></tr><tr><td><b>Plans</b></td><td>Business continuity, disaster recovery</td></tr></table>
<h3>Risk math</h3>
<p><b>SLE</b> = asset value × exposure factor · <b>ALE</b> = SLE × <b>ARO</b>. Example: $80,000 × 50% = $40,000 SLE; once every 20 years → ARO 0.05 → ALE $2,000.</p>
<p>Treatments: <b>mitigate</b>, <b>transfer</b> (insurance), <b>avoid</b> (stop the activity), <b>accept</b> (documented). Residual risk vs risk appetite. Qualitative (heat map) vs quantitative (money).</p>
<h3>Third parties</h3>
<table class="cheat"><tr><td>RFI / RFP / RFQ / EOI</td><td>Info / proposal / quote / interest</td></tr><tr><td>SLA / SLO</td><td>Service levels with remedies / specific target</td></tr><tr><td>MOU / MOA</td><td>Intent (non-binding) / formal responsibilities</td></tr><tr><td>NDA / MSA / SOW</td><td>Confidentiality / umbrella terms / one project's work</td></tr></table>
<p>Monitor vendors: right to audit, attestations, questionnaires, service-level monitoring. Rules of engagement before any testing.</p>
<h3>Compliance and privacy</h3><p>Right to be forgotten, opt-in vs opt-out, data correction, processing restrictions; controller vs processor; legal holds override retention. Consequences: fines, sanctions, legal action, lost licenses, reputational damage.</p>
<h3>Audits and testing</h3><p>Gap analysis; internal (compliance, audit committee, self-assessment) vs external (regulatory, independent third-party). Pen tests: known / partially known / unknown environments; red (offense), blue (defense), purple (integrated); passive vs active recon. Reference models: MITRE ATT&CK, Cyber Kill Chain, Diamond Model.</p>
<h3>Awareness</h3><p>Onboarding, ongoing, targeted, corrective training; LMS and one-to-one/one-to-many delivery; measure click and report rates; cover BEC, social engineering, passwords, remote work, removable media, OPSEC.</p>`}
]);
