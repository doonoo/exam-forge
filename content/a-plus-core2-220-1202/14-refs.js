/* ----- Reference cheat sheets (original summaries) ----- */
EXAM.refs=(EXAM.refs||[]).concat([
{id:"wincmd",t:"Windows command line",d:"Commands to type and the consoles to open",html:`
<table class="cheat"><tr><th>Command</th><th>What it does</th></tr>
<tr><td class="mono">ipconfig /all · /release · /renew · /flushdns</td><td>Show IP settings; drop and request a DHCP lease; clear the DNS cache</td></tr>
<tr><td class="mono">ping · tracert · pathping</td><td>Test reachability; list the hops; hops plus per-hop loss statistics</td></tr>
<tr><td class="mono">nslookup</td><td>Query DNS (optionally against a chosen server)</td></tr>
<tr><td class="mono">netstat -ano</td><td>Connections and listening ports with the owning process ID</td></tr>
<tr><td class="mono">hostname · whoami · winver</td><td>Computer name; signed-in account; Windows version/build</td></tr>
<tr><td class="mono">net use · net user</td><td>Map/disconnect network drives; manage local user accounts</td></tr>
<tr><td class="mono">gpupdate /force · gpresult /r</td><td>Reapply Group Policy now; show which policies applied</td></tr>
<tr><td class="mono">sfc /scannow</td><td>Check and repair protected system files (run elevated)</td></tr>
<tr><td class="mono">DISM /Online /Cleanup-Image /RestoreHealth</td><td>Repair the component store when SFC can't fix files</td></tr>
<tr><td class="mono">chkdsk /f · /r</td><td>Fix file-system errors; also locate bad sectors</td></tr>
<tr><td class="mono">diskpart · format</td><td>Partition and manage disks; create a file system</td></tr>
<tr><td class="mono">robocopy · xcopy · copy</td><td>Robust copy with retries/mirroring; copy folder trees; copy files</td></tr>
<tr><td class="mono">cd · dir · md · rmdir</td><td>Change directory; list; make directory; remove directory</td></tr>
<tr><td class="mono">shutdown /r /t 0 · /s</td><td>Restart now; shut down</td></tr></table>
<p class="sub">Add <b>/?</b> to any command for help. Many repair commands need an elevated (Run as administrator) prompt.</p>
<h3>Consoles and tools</h3>
<table class="cheat"><tr><td class="mono">eventvwr.msc</td><td>Event Viewer: logs and errors</td></tr><tr><td class="mono">devmgmt.msc</td><td>Device Manager: drivers</td></tr>
<tr><td class="mono">diskmgmt.msc</td><td>Disk Management: partitions, volumes, letters</td></tr><tr><td class="mono">services.msc</td><td>Start, stop and set startup type of services</td></tr>
<tr><td class="mono">taskschd.msc</td><td>Task Scheduler</td></tr><tr><td class="mono">perfmon.msc · resmon</td><td>Performance counters; live resource use</td></tr>
<tr><td class="mono">lusrmgr.msc</td><td>Local users and groups</td></tr><tr><td class="mono">gpedit.msc</td><td>Local Group Policy (Pro and higher)</td></tr>
<tr><td class="mono">certmgr.msc</td><td>User certificates</td></tr><tr><td class="mono">compmgmt.msc</td><td>Computer Management (many tools in one)</td></tr>
<tr><td class="mono">msconfig · msinfo32</td><td>Boot options/safe boot; full system information</td></tr><tr><td class="mono">regedit</td><td>Registry editor (back up first)</td></tr>
<tr><td class="mono">cleanmgr · dfrgui</td><td>Disk Cleanup; optimize/defragment drives</td></tr><tr><td class="mono">dxdiag</td><td>DirectX and display/sound diagnostics</td></tr></table>`},
{id:"linux",t:"Linux & macOS",d:"Commands, permission math, paths and macOS tools",html:`
<table class="cheat"><tr><th>Command</th><th>Purpose</th></tr>
<tr><td class="mono">ls -l · pwd · cd</td><td>List with permissions; current directory; change directory</td></tr>
<tr><td class="mono">cp · mv · rm (-r)</td><td>Copy; move/rename; delete (recursively)</td></tr>
<tr><td class="mono">grep · find</td><td>Search text inside files; find files by name/attribute</td></tr>
<tr><td class="mono">chmod 755 file</td><td>Set permissions (r=4, w=2, x=1 for owner/group/others)</td></tr>
<tr><td class="mono">chown user:group file</td><td>Change owner and group</td></tr>
<tr><td class="mono">su · sudo</td><td>Switch user (root); run one command with elevated rights</td></tr>
<tr><td class="mono">apt · dnf</td><td>Package managers: Debian/Ubuntu; Fedora/RHEL</td></tr>
<tr><td class="mono">ip addr · ping · curl · dig · traceroute</td><td>Interfaces and addresses; reachability; fetch a URL; DNS lookup; trace hops</td></tr>
<tr><td class="mono">ps · top</td><td>Process list; live process/CPU/memory view</td></tr>
<tr><td class="mono">df -h · du -sh</td><td>Free space per file system; size of a folder</td></tr>
<tr><td class="mono">mount · fsck</td><td>Attach a file system; check/repair one (unmounted)</td></tr>
<tr><td class="mono">cat · man · nano</td><td>Show a file; manual pages; simple text editor</td></tr></table>
<h3>Permission math</h3><table class="cheat"><tr><td class="mono">7 = rwx</td><td class="mono">6 = rw-</td><td class="mono">5 = r-x</td><td class="mono">4 = r--</td><td class="mono">0 = ---</td></tr></table>
<p><span class="mono">chmod 640 report</span> → owner read/write, group read, others nothing.</p>
<h3>Important paths</h3><p class="mono">/etc (config) · /home (users) · /var/log (logs) · /etc/hosts · /etc/resolv.conf (DNS) · /etc/fstab (mounts)</p>
<h3>macOS quick list</h3>
<table class="cheat"><tr><td><b>Time Machine</b></td><td>Built-in backup</td></tr><tr><td><b>FileVault</b></td><td>Full-disk encryption</td></tr><tr><td><b>Keychain</b></td><td>Stores passwords and certificates</td></tr>
<tr><td><b>Spotlight</b></td><td>Search</td></tr><tr><td><b>Disk Utility</b></td><td>Repair and erase disks (First Aid)</td></tr><tr><td><b>Terminal</b></td><td>Command line (zsh)</td></tr>
<tr><td><b>Force Quit</b></td><td>Cmd+Option+Esc</td></tr><tr><td><b>.dmg / .pkg / .app</b></td><td>Disk image; installer package; application bundle</td></tr></table>`},
{id:"security",t:"Security & malware removal",d:"Removal steps, malware types, wireless security, data destruction",html:`
<h3>Malware removal steps (in order)</h3>
<table class="cheat"><tr><td>1</td><td><b>Investigate and verify</b> malware symptoms</td></tr>
<tr><td>2</td><td><b>Quarantine</b> the infected system (disconnect from the network)</td></tr>
<tr><td>3</td><td><b>Disable System Restore</b> (Windows) so infected restore points are not kept</td></tr>
<tr><td>4</td><td><b>Remediate</b>: update anti-malware, scan and remove (Safe Mode or a preinstallation environment)</td></tr>
<tr><td>5</td><td><b>Schedule scans and run updates</b></td></tr>
<tr><td>6</td><td><b>Enable System Restore</b> and create a fresh restore point</td></tr>
<tr><td>7</td><td><b>Educate the end user</b></td></tr></table>
<h3>Malware types</h3>
<table class="cheat"><tr><td><b>Ransomware</b></td><td>Encrypts files and demands payment; restore from offline backups</td></tr><tr><td><b>Trojan</b></td><td>Pretends to be legitimate software</td></tr>
<tr><td><b>Rootkit</b></td><td>Hides deep in the OS/boot process; may need offline scanning or reimaging</td></tr><tr><td><b>Virus / worm</b></td><td>Virus needs a host file and user action; a worm spreads on its own across the network</td></tr>
<tr><td><b>Spyware / keylogger</b></td><td>Steals activity or keystrokes</td></tr><tr><td><b>Boot sector virus</b></td><td>Infects the boot record; Secure Boot helps prevent it</td></tr>
<tr><td><b>Cryptominer</b></td><td>Uses CPU/GPU to mine; high usage and heat</td></tr><tr><td><b>Stalkerware / PUP</b></td><td>Monitoring apps installed without consent; potentially unwanted programs</td></tr></table>
<h3>Wireless security</h3>
<table class="cheat"><tr><td><b>WPA3</b></td><td>SAE replaces the pre-shared key handshake; best choice</td></tr><tr><td><b>WPA2</b></td><td>AES (CCMP); acceptable when WPA3 isn't supported</td></tr>
<tr><td><b>Enterprise</b></td><td>802.1X with RADIUS/TACACS+ instead of a shared password</td></tr><tr><td><b>Avoid</b></td><td>WEP, WPA/TKIP, WPS</td></tr></table>
<h3>Social engineering</h3><p><b>Phishing</b> (email) · <b>vishing</b> (voice) · <b>smishing</b> (SMS) · <b>whaling</b> (executives) · <b>tailgating</b> (follows you in without consent) · <b>piggybacking</b> (with consent) · <b>shoulder surfing</b> · <b>impersonation</b> · <b>dumpster diving</b> · <b>evil twin</b> (fake access point)</p>
<h3>Data destruction</h3><p>Physical: shredding, drilling, degaussing (magnetic media only), incineration. Logical: secure erase/wipe before reuse. Get a <b>certificate of destruction</b> from third parties.</p>`},
{id:"backup",t:"Backups, file systems & editions",d:"Backup types, file systems and Windows editions",html:`
<h3>Backup types</h3>
<table class="cheat"><tr><th>Type</th><th>Copies</th><th>Restore needs</th></tr>
<tr><td><b>Full</b></td><td>Everything</td><td>The one full backup</td></tr>
<tr><td><b>Incremental</b></td><td>Changes since the last backup of any type</td><td>Last full + every incremental since (fast backups, slower restore)</td></tr>
<tr><td><b>Differential</b></td><td>Changes since the last full backup</td><td>Last full + latest differential (grows daily, faster restore)</td></tr>
<tr><td><b>Synthetic full</b></td><td>Built from a full plus incrementals, without rereading the source</td><td>The synthetic full</td></tr></table>
<ul><li><b>3-2-1 rule:</b> 3 copies, on 2 types of media, 1 off-site.</li><li><b>GFS rotation:</b> grandfather (monthly), father (weekly), son (daily).</li><li><b>Test restores</b> regularly; an untested backup is a guess.</li></ul>
<h3>File systems</h3>
<table class="cheat"><tr><td><b>NTFS</b></td><td>Windows default: permissions, EFS encryption, compression, journaling, very large volumes</td></tr>
<tr><td><b>FAT32</b></td><td>Universal compatibility; 4 GB max file size</td></tr><tr><td><b>exFAT</b></td><td>Flash drives and SD cards; large files; cross-platform</td></tr>
<tr><td><b>ReFS</b></td><td>Resilient file system for servers and Storage Spaces</td></tr><tr><td><b>ext4 / XFS</b></td><td>Common Linux file systems</td></tr><tr><td><b>APFS</b></td><td>Current macOS default (HFS+ is older)</td></tr></table>
<h3>Windows editions (desktop)</h3>
<table class="cheat"><tr><th>Feature</th><th>Home</th><th>Pro / Enterprise</th></tr>
<tr><td>Join a domain / Entra ID management</td><td>✘</td><td>✔</td></tr><tr><td>BitLocker</td><td>✘ (device encryption only on some hardware)</td><td>✔</td></tr>
<tr><td>Group Policy Editor (gpedit.msc)</td><td>✘</td><td>✔</td></tr><tr><td>Remote Desktop host</td><td>✘ (client only)</td><td>✔</td></tr><tr><td>Hyper-V</td><td>✘</td><td>✔</td></tr></table>
<p class="sub">Upgrade paths, minimum hardware (TPM 2.0, UEFI Secure Boot for Windows 11) and license types (OEM, retail, volume) are covered in 1.2–1.3.</p>`},
{id:"ops",t:"Operational procedures",d:"Change management, tickets, safety and remote access",html:`
<h3>Change management</h3>
<table class="cheat"><tr><td>1</td><td>Request with <b>purpose</b>, <b>scope</b> and business reason</td></tr><tr><td>2</td><td><b>Risk analysis</b> (risk level) and test in a sandbox</td></tr>
<tr><td>3</td><td>Written <b>plan</b> with a <b>rollback/backout plan</b></td></tr><tr><td>4</td><td><b>Change advisory board (CAB)</b> approval; schedule a maintenance window</td></tr>
<tr><td>5</td><td>Implement, notify <b>stakeholders</b>, get end-user acceptance</td></tr><tr><td>6</td><td><b>Document</b> the change and update the asset/configuration records</td></tr></table>
<h3>Documentation and tickets</h3><ul><li>Tickets record the user and device info, a clear problem description, category and severity, escalation and the resolution.</li><li>Keep a <b>knowledge base</b>, network diagrams, an <b>asset inventory</b>, and policies like the <b>AUP</b>, <b>SLA</b> and incident response plan.</li></ul>
<h3>Safety</h3>
<ul><li><b>ESD:</b> wrist strap and mat, antistatic bags; handle parts by the edges.</li><li><b>Electrical:</b> unplug before opening; never open a PSU or CRT; equipment grounding.</li>
<li><b>Lifting:</b> bend at the knees, keep the load close; get help with heavy items.</li><li>Read the <b>SDS (safety data sheet)</b> for toner, batteries and chemicals; recycle batteries and e-waste per local rules.</li>
<li><b>Environment:</b> temperature and humidity control (low humidity raises ESD risk), UPS and surge protection, proper ventilation.</li></ul>
<h3>Remote access</h3>
<table class="cheat"><tr><th>Tool</th><th>Port</th><th>Notes</th></tr><tr><td><b>RDP</b></td><td>TCP 3389</td><td>Windows remote desktop; protect with a VPN/gateway and NLA</td></tr>
<tr><td><b>SSH</b></td><td>TCP 22</td><td>Encrypted command line (Linux, network gear)</td></tr><tr><td><b>VNC</b></td><td>TCP 5900</td><td>Cross-platform screen sharing</td></tr>
<tr><td><b>Telnet</b></td><td>TCP 23</td><td>Unencrypted; avoid</td></tr><tr><td><b>RMM / screen-share tools</b></td><td>Vendor</td><td>Managed remote support; verify identity, get consent</td></tr><tr><td><b>VPN</b></td><td>Varies</td><td>Encrypted tunnel into the network</td></tr></table>
<h3>Professionalism</h3><p>Be on time, avoid distractions, listen without interrupting, don't argue or dismiss, set expectations and follow up, keep customer data confidential.</p>`}
]);
