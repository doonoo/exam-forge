/* ===== CompTIA Network+ (N10-009): Additional question bank — Domains 3, 4 & 5 (52 original questions, 4 per objective). ===== */
EXAM.qs.push(

/* ==================== 3.1 Processes, Documentation & Change Management (4) ==================== */

["3.1",
 "After an unapproved late-night edit breaks SNMP settings on two regional switches, the network lead replaces their active startup files with the approved standardized template stored in the company repository. Which configuration baseline is being restored?",
 null,
 "Golden configuration",
 [
  "Running configuration",
  "Ephemeral startup draft",
  "Unvalidated backup snapshot"
 ],
 "A golden configuration (also called a standard baseline or template) represents the clean, tested, security-hardened reference config approved for a class of devices. When a switch drifts or receives a bad edit, rolling back to the golden config restores uniform compliance—unlike copying a random historical backup snapshot that might still carry old unapproved rules or the broken running configuration currently active in volatile RAM. Exam tip: approved reference template = golden config; live RAM = running config; saved NVRAM = startup config.",
 [
  "The running configuration resides in volatile RAM and currently contains the broken unapproved edits.",
  "A draft configuration has not passed testing or change approval and should not restore production gear.",
  "An unvalidated backup snapshot may contain older drift or misconfigurations rather than the approved baseline."
 ]],

["3.1",
 "A branch expansion runs into IP conflicts right after provisioning a new floor's DHCP scope. Review the IPAM table excerpt in the exhibit to identify the exact documentation conflict.",
 `=== Corporate IPAM Export — Region East ===
Subnet ID          Site / Purpose         Status       VLAN
10.60.8.0/23       Bldg-A Users (8.0–9.255)  Active    VLAN 108
10.60.9.0/24       Bldg-B Lab (9.0–9.255)    Assigned  VLAN 109
10.60.10.0/24      Bldg-A Voice              Active    VLAN 110
10.60.11.0/24      Bldg-B Guest              Active    VLAN 111`,
 "10.60.9.0/24 overlaps directly with the upper half of the active 10.60.8.0/23 block",
 [
  "VLAN 110 and VLAN 111 exceed the maximum 802.1Q VLAN identifier range allowed across trunks",
  "10.60.10.0/24 and 10.60.11.0/24 share identical broadcast addresses inside IPAM",
  "A /23 subnet cannot hold more than 128 usable host addresses for Building A users"
 ],
 "An IPAM tool prevents addressing errors only when entries are checked for overlaps. A /23 mask spans two contiguous /24 blocks: 10.60.8.0/23 covers 10.60.8.0 through 10.60.9.255. Assigning 10.60.9.0/24 to Building B's lab directly overlaps the second half of Building A's active user subnet, causing duplicate routes and IP conflicts across both VLANs. Moving Building B Lab to a free block (such as 10.60.12.0/24) eliminates the collision. 802.1Q supports VLAN IDs up to 4094, .10.0/24 and .11.0/24 are completely separate, and a /23 yields 510 usable host addresses. Exam tip: verify subnet boundaries whenever mixing /23 and /24 blocks.",
 [
  "Standard 802.1Q VLAN identifiers range from 1 to 4094, so VLAN 110 and VLAN 111 are completely valid.",
  "10.60.10.255 and 10.60.11.255 are distinct broadcast addresses for two separate /24 networks.",
  "A /23 subnet contains 512 total addresses (510 usable hosts), not 128."
 ]],

["3.1",
 "A technician is asked to prepare documentation before an overnight IDF closet recabling project. Which TWO items belong specifically on a physical network diagram rather than a purely logical topology diagram?",
 null,
 [
  "Exact rack unit (U) mounting elevations and vertical cabinet placements for each switch",
  "Patch-panel port mappings, cable run labels, and wall-jack termination locations"
 ],
 [
  "IPv4 subnet prefixes, CIDR masks, and OSPF area boundary assignments across routers",
  "802.1Q VLAN identifiers and Layer 3 default gateway addresses mapped per department",
  "Active BGP autonomous system peering relationships between upstream carrier circuits"
 ],
 "Physical diagrams (including rack elevations and cable maps) record where hardware actually sits and how wires run: building closets, rack U-positions, patch panel numbers, port labels, fiber/copper media types, and termination outlets. Logical diagrams abstract away physical wiring and rack heights to show how traffic flows: IP subnets, VLANs, routing protocol areas, AS numbers, and security zones. Keeping both current cuts troubleshooting time sharply during outages and hardware refreshes. Exam tip: things you can touch or label with a sharpie = physical; IPs, VLANs, and routing = logical.",
 [
  "Subnet masks, CIDR blocks, and OSPF routing areas describe traffic paths on a logical diagram.",
  "VLAN IDs and Layer 3 gateways belong on a logical Layer 2/Layer 3 network diagram, not a rack map.",
  "BGP autonomous system peering describes logical internet routing relationships rather than physical cables."
 ]],

["3.1",
 "A firewall vendor notifies customers that a branch appliance model was discontinued for new purchases last quarter, though the vendor will keep releasing critical security firmware updates for 18 more months. Which lifecycle milestone has the model reached?",
 null,
 "End-of-life (EOL) has been reached, while end-of-support (EOS) remains 18 months away",
 [
  "End-of-support (EOS) was reached last quarter, halting all 18 months of security updates",
  "Service-level agreement (SLA) breach has occurred, requiring immediate warranty replacement",
  "Asset decommissioning is complete, so all running configurations must be erased immediately"
 ],
 "Hardware lifecycle management distinguishes two key milestones. End-of-life (EOL, or end-of-sale) means the vendor stops manufacturing and selling the product—you can no longer order new units, though existing gear remains patched. End-of-support (EOS) is the later deadline when firmware updates, bug fixes, and technical support terminate completely—turning the appliance into an unpatched security and compliance risk. Here, sales stopped last quarter (EOL), while security updates continue for 18 months (EOS still ahead). Exam tip: EOL = stop selling; EOS = stop patching/supporting (bigger security risk).",
 [
  "Because security firmware updates continue for 18 more months, end-of-support has not arrived yet.",
  "Discontinuing a hardware model from new sales is normal lifecycle planning, not an SLA breach.",
  "Decommissioning happens when gear is retired from service—not while it still receives vendor patches."
 ]],

/* ==================== 3.2 Network Monitoring (4) ==================== */

["3.2",
 "A security operations analyst wants a 30-day history showing top talkers, source/destination IPs, port numbers, and byte volumes crossing the campus WAN without storing gigabytes of full packet payloads on disk. Which telemetry source BEST fits this goal?",
 null,
 "Flow data (such as NetFlow, sFlow, or IPFIX)",
 [
  "Full-packet PCAP captures stored continuously on local disks",
  "SNMP MIB interface link-status trap alerts only",
  "LLDP neighbor discovery broadcasts collected hourly"
 ],
 "Flow telemetry (NetFlow, IPFIX, sFlow) exports concise metadata summaries of each conversation—source/destination IP, ports, protocol, timestamps, and byte/packet counts—without recording payload contents. That keeps storage tiny while letting teams spot top talkers, bandwidth hogs, and unusual outbound spikes across weeks or months. Continuous full PCAP captures consume massive storage quickly and include raw payloads. SNMP link-status traps report up/down interface events rather than per-IP conversations, and LLDP only maps directly connected physical neighbors. Exam tip: metadata conversations / top talkers / low storage = NetFlow/IPFIX/sFlow; deep payload inspection = PCAP.",
 [
  "Continuous full-packet PCAP captures store raw payloads and quickly consume massive disk storage over 30 days.",
  "SNMP link-status traps alert on port state transitions and cannot report per-conversation IP byte totals.",
  "LLDP discovers directly attached Layer 2 neighbors and does not collect historical flow conversation statistics."
 ]],

["3.2",
 "An engineer notices that critical firewall crash messages appear on the central SIEM, yet routine TCP connection-established messages never arrive. Review the device logging configuration in the exhibit to explain why.",
 `=== Syslog Severity Reference & Device Config ===
0=Emergency  1=Alert   2=Critical   3=Error
4=Warning    5=Notice  6=Info       7=Debug

FW-EDGE-01# show run | include logging
logging host 10.90.0.15 transport udp port 514
logging trap warnings`,
 "logging trap warnings sends only levels 0–4, suppressing level 6 informational logs",
 [
  "UDP port 514 accepts only emergency level 0 messages and silently drops levels 1 through 7",
  "Lower severity numbers represent less urgent events, so warnings excludes critical crashes too",
  "Syslog servers require TCP port 514 whenever firewall logs exceed severity level 3"
 ],
 "Syslog ranks severity inversely from 0 (most severe: Emergency) down to 7 (least severe: Debug). Configuring 'logging trap warnings' (level 4) instructs the device to export messages at level 4 and more severe—meaning levels 0, 1, 2, 3, and 4—while suppressing levels 5 (Notice), 6 (Informational), and 7 (Debug). Routine connection-established messages are Informational (level 6), so the firewall never transmits them. Raising the threshold to 'informational' (level 6) captures them while still avoiding noisy Debug output. Exam tip: 0 = worst, 7 = noisiest; setting level X sends 0 through X.",
 [
  "UDP 514 carries all configured syslog severity levels 0 through 7 without restricting messages to level 0.",
  "Severity numbering is inverted: lower numbers (0–2) are MORE urgent than higher numbers (5–7).",
  "UDP 514 supports all severity levels cleanly; TCP/TLS 6514 is only chosen for reliability or encryption."
 ]],

["3.2",
 "A network team migrates monitoring across 300 switches from SNMPv2c to SNMPv3 before a security audit. Which TWO capabilities make SNMPv3 substantially safer than SNMPv2c?",
 null,
 [
  "Per-user cryptographic authentication (such as SHA) replacing shared plaintext community strings",
  "Optional payload encryption (such as AES) under authPriv mode to hide polling data in transit"
 ],
 [
  "Eliminating UDP ports 161 and 162 completely in favor of unauthenticated ICMP echo messages",
  "Broadcasting MIB counter tables automatically to every workstation on the access VLAN",
  "Disabling all agent access control views so any external IP can poll read-write parameters"
 ],
 "SNMPv2c relies on unencrypted plaintext community strings (often defaults like 'public' and 'private') sent openly over UDP 161/162, exposing both credentials and configuration data to packet sniffing. SNMPv3 introduces the User-based Security Model (USM) with three tiers: noAuthNoPriv, authNoPriv (hashed authentication via SHA/MD5), and authPriv (authentication plus symmetric encryption such as AES). SNMPv3 still uses UDP 161 (polling) and 162 (traps) and enforces granular access-control views rather than broadcasting MIB tables. Exam tip: SNMPv3 authPriv = authentication (SHA) + privacy/encryption (AES).",
 [
  "SNMPv3 continues using UDP 161 for polling and UDP 162 for traps rather than switching to ICMP.",
  "SNMP sends unicast polling replies and traps strictly to authorized managers, never broadcasting MIB tables.",
  "SNMPv3 strengthens view-based access control rather than opening unrestricted read-write access."
 ]],

["3.2",
 "At 10:15 a.m. on Tuesday, WAN link utilization spikes to 88% sustained, triggering an automated alert even though the interface is not yet saturated. The historical Tuesday-morning average over the prior 90 days is 34% with a narrow deviation of ±5%. Which monitoring concept triggered the alert?",
 null,
 "Anomaly detection comparing live metrics against a documented historical baseline",
 [
  "Interface packet-loss comparison measuring dropped CRC frames against historical logs",
  "Neighbor topology discovery mapping newly added LLDP switches in the closet",
  "Configuration compliance auditing flagging unapproved ACL edits against Git"
 ],
 "Performance monitoring begins by establishing a baseline—capturing normal traffic patterns across representative hours, days, and seasonal peaks (here, ~34% ±5% on Tuesday mornings). Anomaly detection watches for statistically significant deviations from that baseline, surfacing unusual events like rogue backups, misrouted traffic, or data exfiltration long before a link hits 100% saturation and outages begin. Packet-loss counters check drops/CRC errors, discovery maps attached neighbors, and configuration auditing compares device settings against templates. Exam tip: normal history = baseline; sudden deviation from history = anomaly.",
 [
  "CRC error and packet-loss counters measure physical or queue corruption, not deviation from a 90-day average.",
  "LLDP neighbor discovery builds adjacency maps and does not alert on WAN bandwidth utilization shifts.",
  "Configuration auditing detects drifted device configs rather than real-time traffic utilization spikes."
 ]],

/* ==================== 3.3 Disaster Recovery (4) ==================== */

["3.3",
 "A hardware refresh replaces single-power-supply access switches with dual-PSU modular chassis while also staging pre-configured spare transceivers on-site in every building. Which two availability metrics do those two actions improve, respectively?",
 null,
 "Dual power supplies increase MTBF, while on-site spares decrease MTTR",
 [
  "Dual power supplies decrease MTBF, while on-site spares increase MTTR",
  "Dual power supplies lower RPO, while on-site spares increase RTO",
  "Dual power supplies raise RTO, while on-site spares eliminate all RPO"
 ],
 "Mean Time Between Failures (MTBF) measures reliability: the average operating time before a failure occurs, so higher is better. Adding redundant dual power supplies keeps switches running when one supply fails, raising MTBF. Mean Time to Repair (MTTR) measures maintainability: the average time needed to restore service after a failure, so lower is better. Stocking pre-configured spares on-site cuts shipping delays and lowers MTTR. RTO and RPO govern disaster downtime and acceptable data loss limits rather than component reliability directly. Exam tip: want HIGH MTBF (stays up longer) and LOW MTTR (fixes faster).",
 [
  "This flips the desired direction of both metrics: reliability should rise (higher MTBF) and repair time should shrink (lower MTTR).",
  "Hardware spares reduce recovery time rather than increasing RTO, and dual PSUs improve uptime reliability rather than backup intervals.",
  "Raising RTO makes allowable downtime worse, and power redundancy alone does not eliminate backup data-loss windows (RPO)."
 ]],

["3.3",
 "A regional insurance carrier specifies a maximum acceptable outage (RTO) of 18 hours and acceptable data loss (RPO) of 1 hour, while requiring a lower recurring budget than a live mirrored secondary data center. Review the options in the exhibit to pick the BEST recovery site.",
 `=== Disaster Recovery Site Proposals ===
Option A: Empty shell building, HVAC/power wired, zero racks or servers     (RTO: 4 weeks, Cost: $)
Option B: Pre-installed racks, cooling, partial servers, hourly backups    (RTO: 12–24 hrs, Cost: $$)
Option C: Identical live servers, real-time sync replication, auto-failover (RTO: <10 min, Cost: $$$$)
Option D: Shared local conference room with folding desks and Wi-Fi only   (RTO: 3 weeks, Cost: $)`,
 "Option B (warm site), meeting both the 18-hour RTO and budget target",
 [
  "Option A (cold site), minimizing cost while restoring production servers inside 18 hours",
  "Option C (hot site), eliminating every hourly backup dependency without higher expense",
  "Option D (cold mobile lounge), delivering automated server failover within minutes"
 ],
 "A warm site balances readiness and cost: racks, power, cooling, network circuits, and core hardware are pre-staged, while current application data is synced or restored periodically—typically delivering recovery within hours to a day (here 12–24 hours, right inside the 18-hour RTO target) at moderate cost. A cold site (Option A) lacks hardware entirely and takes weeks to equip, violating the 18-hour RTO. A hot site (Option C) provides live real-time mirroring and near-zero RTO but carries the highest ongoing cost, exceeding the budget preference. Option D is just office workspace without server infrastructure. Exam tip: weeks = cold; hours–1 day = warm; minutes/seconds = hot.",
 [
  "Option A requires weeks to procure, rack, and restore servers, missing the 18-hour RTO by a wide margin.",
  "Option C meets the RTO but violates the requirement for lower recurring expense than a live mirrored facility.",
  "Option D has no pre-staged racks, power redundancy, or servers, so it cannot host failover within 18 hours."
 ]],

["3.3",
 "An online banking platform runs simultaneously out of two geographically separated regions, splitting customer requests evenly across both facilities at all times. Which TWO advantages define this active-active deployment compared with active-passive?",
 null,
 [
  "Both sites handle live production workloads concurrently, eliminating idle standby capacity",
  "If one region fails, surviving infrastructure continues serving traffic with minimal interruption"
 ],
 [
  "Secondary site servers stay powered down inside storage crates until a disaster declaration",
  "Zero network bandwidth is ever required to synchronize account state between the two regions",
  "Only one site may advertise routes or DNS entries to customers during normal daily operations"
 ],
 "In an active-active architecture, both (or all) sites actively process live traffic simultaneously via global load balancing or anycast/DNS. That maximizes hardware ROI (no dark standby racks sitting idle) and produces near-zero failover delay when one region goes dark, because the remaining region is already booted, warmed, and serving users. By contrast, active-passive keeps the standby region idle until failover. Active-active still requires careful data replication bandwidth and continuous health checks between regions. Exam tip: active-active = both live always, faster failover, higher sync complexity.",
 [
  "Keeping backup gear powered off in storage crates describes a cold/passive approach rather than active-active.",
  "Simultaneous live writes across regions require reliable replication links to keep account balances consistent.",
  "Active-active advertises healthy endpoints from both regions concurrently to distribute live traffic."
 ]],

["3.3",
 "Every six months, the IT director gathers networking, legal, security, and facilities leads in a conference room for three hours to walk verbally through a simulated ransomware outage checklist without shutting down or redirecting any production servers. Which DR test type is this?",
 null,
 "Tabletop exercise",
 [
  "Full-interruption failover test",
  "Parallel cutover validation test",
  "Unannounced chaos-engineering shutoff"
 ],
 "A tabletop exercise is a low-risk, discussion-based walkthrough where stakeholders talk step-by-step through a realistic outage scenario, verifying roles, call trees, escalation paths, vendor contacts, and runbook gaps—all without touching live systems. A parallel test builds and tests the backup environment alongside production without interrupting live users. A full-interruption test actually powers down or cuts off the primary site, validating real failover at higher operational risk. Chaos testing injects real faults into live infrastructure. Exam tip: conference-room verbal walkthrough = tabletop; test backup alongside live = parallel; kill primary = full-interruption.",
 [
  "A full-interruption test actually takes primary production offline, carrying service outage risk absent here.",
  "A parallel test stands up and runs actual backup systems alongside production rather than staying purely verbal.",
  "Chaos engineering deliberately shuts down real live components, which conflicts with leaving production untouched."
 ]],

/* ==================== 3.4 IPv4/IPv6 Services (4) ==================== */

["3.4",
 "A branch DHCP scope covers 192.168.30.0/24. The administrator must stop DHCP from leasing .1 through .20 (used by statically addressed routers and switches) while guaranteeing the lobby camera always receives 192.168.30.75 whenever it renews. Which two scope features accomplish this?",
 null,
 "An exclusion range for .1–.20, plus a MAC-based reservation for 192.168.30.75",
 [
  "A DHCP reservation for .1–.20, plus a lease-duration timer for 192.168.30.75",
  "A DHCP relay helper agent for .1–.20, plus an exclusion range for 192.168.30.75",
  "An option 003 entry for .1–.20, plus a DNS PTR record for 192.168.30.75"
 ],
 "DHCP exclusions carve out blocks of addresses inside a scope that the server will never lease to anyone—perfect for statically configured infrastructure like routers, firewalls, and servers (.1–.20). DHCP reservations bind one specific IP address permanently to one client's MAC address so that device always receives the same address dynamically (.75 for the camera) and still pulls DNS/gateway options automatically. Relay agents (IP helper) forward broadcast DHCP Discover packets across routers; option 003 sets the default gateway; PTR handles reverse DNS lookups. Exam tip: block static range = exclusion; pin one device via MAC = reservation.",
 [
  "Exclusions block ranges from assignment, while reservations tie one IP to one MAC; lease duration sets expiration time.",
  "DHCP relay forwards broadcasts across subnets rather than blocking ranges, and excluding .75 prevents the camera from getting it.",
  "Option 003 advertises the default gateway IP, and a DNS PTR record maps an IP back to a hostname without controlling DHCP."
 ]],

["3.4",
 "External senders report that emails addressed to users at example.org bounce with a DNS lookup error, and mail filters reject messages sent from mail.example.org during reverse checks. Inspect the zone excerpt in the exhibit to identify the two configuration errors.",
 `=== DNS Forward Zone: example.org ===
@      IN  NS     ns1.example.org.
www    IN  A      198.51.100.10
shop   IN  CNAME  www.example.org.
mail   IN  A      198.51.100.25
@      IN  MX  10 198.51.100.25
@      IN  TXT    "v=spf1 mx -all"
=== Reverse Zone: 100.51.198.in-addr.arpa ===
10     IN  PTR    www.example.org.
(no entry for 25)`,
 "The MX points to an IP instead of a hostname, and mail lacks a PTR reverse record",
 [
  "The TXT SPF record forbids IPv4 lookups, and the CNAME record conflicts with the zone NS entry",
  "The NS record must contain an IPv4 address, and the A record for mail must use CNAME syntax",
  "The WWW A record duplicates the mail IP, and priority 10 exceeds the legal MX maximum of 5"
 ],
 "Per RFC standards, an MX record must point to a canonical hostname (such as mail.example.org.) that resolves via an A/AAAA record—never directly to a bare IP address (198.51.100.25). Second, receiving mail servers routinely perform reverse DNS (FCrDNS) verification to combat spam; because 198.51.100.25 has no matching PTR record in 100.51.198.in-addr.arpa pointing to mail.example.org., outbound messages get rejected or flagged. SPF syntax here is valid, NS and MX targets both require hostnames (not IPs), and MX preference values range from 0 to 65535 (lower wins). Exam tip: MX/NS/CNAME targets = hostnames, never bare IPs; mail servers need PTR records.",
 [
  "The SPF record 'v=spf1 mx -all' is valid syntax, and shop CNAME pointing to www does not conflict with the apex NS.",
  "NS records must point to hostnames (never bare IPs), and an MX target should resolve to an A/AAAA record rather than a CNAME.",
  "The www (.10) and mail (.25) IPs are distinct, and MX priority values span 0–65535 with lower values preferred."
 ]],

["3.4",
 "A security architect reviews DNSSEC alongside DNS over HTTPS (DoH) when upgrading corporate resolver infrastructure. Which TWO statements accurately contrast these technologies?",
 null,
 [
  "DNSSEC cryptographically signs DNS records to verify authenticity and integrity without encrypting queries",
  "DoH encrypts DNS queries and answers inside HTTPS sessions over TCP port 443 for privacy in transit"
 ],
 [
  "DNSSEC hides every client domain lookup inside TLS tunnels on TCP port 853 to block eavesdropping",
  "DoH replaces authoritative zone signing by issuing digital signatures directly on root A records",
  "Both technologies eliminate the need for recursive resolvers by broadcasting lookups locally on Layer 2"
 ],
 "Exam candidates frequently mix up DNSSEC with encrypted DNS (DoH and DoT). DNSSEC adds cryptographic signatures (RRSIG, DNSKEY) to DNS zones so validating resolvers know responses were not forged or poisoned in transit—providing integrity and authenticity, not confidentiality/encryption. DoH (DNS over HTTPS, TCP 443) and DoT (DNS over TLS, TCP 853) encrypt the query channel between client and resolver for privacy against passive snooping—but do not prove the upstream zone data itself wasn't tampered with. Using both together protects both privacy and integrity. Exam tip: DNSSEC = signed/tamper-proof (not encrypted); DoH = encrypted on 443; DoT = encrypted on 853.",
 [
  "Encrypting DNS over TLS on TCP port 853 describes DoT, not DNSSEC—DNSSEC queries remain unencrypted plaintext.",
  "DoH secures the transport tunnel for privacy; it does not sign authoritative zone records like DNSSEC does.",
  "Neither DNSSEC nor DoH removes recursive resolvers or switches DNS to Layer 2 local broadcasts."
 ]],

["3.4",
 "A broadcast television studio and an electronic trading floor require sub-microsecond clock alignment across servers and switch fabric interfaces using hardware timestamping. Which time synchronization protocol meets this requirement?",
 null,
 "Precision Time Protocol (PTP, IEEE 1588)",
 [
  "Network Time Protocol (NTP, UDP 123)",
  "Network Time Security (NTS)",
  "Simple Network Time Protocol (SNTP)"
 ],
 "Standard NTP (UDP 123) synchronizes enterprise servers, Kerberos authentication, and syslog timestamps within a few milliseconds over LANs/WANs. NTS layers cryptographic authentication onto NTP to prevent time-spoofing attacks. When industrial automation, telecom, broadcast video, or financial trading demands sub-microsecond (even nanosecond) precision, engineers deploy Precision Time Protocol (PTP, IEEE 1588), which leverages hardware-level timestamps inside specialized boundary/transparent switches and NICs to cancel queuing jitter. SNTP is a simplified, lower-accuracy subset of NTP. Exam tip: millisecond logs/Kerberos = NTP; authenticated NTP = NTS; sub-microsecond hardware sync = PTP.",
 [
  "NTP achieves millisecond-level accuracy suitable for logs and Kerberos, not sub-microsecond hardware alignment.",
  "NTS adds cryptographic authentication to NTP to prevent spoofing, rather than providing hardware-timestamp precision.",
  "SNTP simplifies standard NTP for lightweight devices and delivers lower accuracy than full NTP or PTP."
 ]],

/* ==================== 3.5 Network Access & Management Methods (4) ==================== */

["3.5",
 "Hundreds of remote employees saturate the headquarters firewall's internet pipe because their VPN clients send all Netflix, OS updates, and video meetings through HQ before exiting to the internet. How can the engineer cut HQ bandwidth usage while keeping ERP traffic encrypted?",
 null,
 "Configure a split-tunnel VPN sending only corporate ERP subnets through the encrypted tunnel",
 [
  "Enforce a full-tunnel VPN routing all internet destinations back through headquarters first",
  "Disable encryption on the site-to-site IPsec tunnel carrying ERP traffic to lower firewall CPU",
  "Switch remote employees from encrypted VPN software to plaintext Telnet sessions over port 23"
 ],
 "A split-tunnel VPN routes only designated corporate subnets (like the ERP app) across the encrypted tunnel while allowing general internet traffic (video calls, streaming, cloud updates) to exit directly through the employee's local ISP. That immediately relieves HQ firewall load and improves latency for cloud apps, though security teams must protect endpoints directly (EDR/SSE) since internet egress bypasses HQ inspection. A full-tunnel VPN keeps all traffic forced through HQ—the exact bottleneck described. Disabling encryption or using Telnet exposes corporate data in plaintext. Exam tip: offload internet traffic locally = split tunnel; inspect everything at HQ = full tunnel.",
 [
  "A full-tunnel VPN forces every internet packet back through HQ, which is the exact configuration saturating the firewall.",
  "Removing tunnel encryption exposes sensitive ERP traffic to interception rather than solving routing efficiency.",
  "Plaintext Telnet provides remote shell access with zero encryption and cannot carry secure ERP web sessions."
 ]],

["3.5",
 "Review the management access diagram in the exhibit. Which network management method enables administrators to recover the core switch even after an erroneous ACL blocks all production VLAN interfaces?",
 `=== Core Management Architecture ===
Production Network (10.10.x.x) ---> Core SW Gig Ports (VLANs 10–99)

Separate Cellular LTE Router (Backup ISP)
   └──> Encrypted Mgmt Firewall
           └──> Serial Console Server (RS-232)
                   └──> Core SW Console Port (DB-9 / USB-C)`,
 "Out-of-band (OOB) management via a dedicated cellular console server path",
 [
  "In-band management sharing the production VLAN interfaces and trunk links",
  "Clientless SSL web-portal VPN riding across the blocked core switch HTTPS port",
  "Standard SNMPv2c polling using the core switch's primary production loopback IP"
 ],
 "Out-of-band (OOB) management provides a physically separate access plane—commonly a dedicated management VLAN/switch backed by a cellular/LTE modem connected to serial console servers plugged directly into network gear console ports. Because it bypasses production Ethernet ports, routing tables, and ACLs entirely, engineers can fix lockouts, boot failures, or broken firmware remotely during full outages. In-band management shares the production network and breaks whenever that plane fails. Clientless VPN or SNMP polling through production interfaces will fail along with the blocked VLANs. Exam tip: separate LTE/serial console rescue path = out-of-band (OOB).",
 [
  "In-band management rides over the same production ports and VLANs, so the faulty ACL locks administrators out too.",
  "If the production ACL blocks VLAN interfaces, browser-based VPN sessions crossing those interfaces cannot reach the switch.",
  "SNMP polling over the production loopback relies on in-band reachability and cannot fix an inaccessible switch CLI."
 ]],

["3.5",
 "A security audit finds engineers connecting directly from laptops on untrusted Wi-Fi into core routers' HTTP GUIs and SSH ports. Which TWO remediation controls reflect hardened remote administration best practices?",
 null,
 [
  "Require administrators to connect through a hardened jump host (bastion) using MFA before reaching device CLIs",
  "Disable legacy HTTP/Telnet management services and enforce SSH with key-based authentication"
 ],
 [
  "Expose every core router's HTTPS management GUI directly to public IPv4 space for faster troubleshooting",
  "Store shared root passwords inside an unencrypted text document on the corporate guest file share",
  "Allow SNMPv1 read-write access from source 0.0.0.0/0 so scripts work without firewall adjustments"
 ],
 "Hardening network management planes reduces blast radius sharply. Funnelling administrative sessions through a hardened, MFA-protected jump host (bastion) creates one tightly audited choke point instead of exposing dozens of router control planes broadly. Disabling plaintext HTTP and Telnet while switching to SSH (preferably with key-based authentication and role-based access) protects credentials and command sessions from eavesdropping and brute-forcing. Exposing GUIs publicly, storing plaintext shared passwords, or enabling open SNMPv1 read-write invites immediate compromise. Exam tip: bastion/jump host + MFA + SSH keys + disable HTTP/Telnet.",
 [
  "Publishing router management GUIs directly to the public internet dramatically expands the attack surface.",
  "Sharing plaintext root passwords in a guest file share violates confidentiality, least privilege, and accountability.",
  "Unrestricted SNMPv1 read-write access uses plaintext community strings and allows anyone to alter router configs."
 ]],

["3.5",
 "External tax auditors need temporary read-only access to one internal web-based document portal using unmanaged laptops, without permission or ability to install VPN client software. Which VPN deployment fits best?",
 null,
 "Clientless (browser-based) SSL/TLS VPN over TCP port 443",
 [
  "Permanent site-to-site IPsec tunnel terminating on a branch hardware router",
  "Split-tunnel desktop VPN client installed via local administrator privileges",
  "Point-to-point GRE tunnel carrying unencrypted multicast routing updates"
 ],
 "A clientless VPN (often an HTTPS web portal on TCP 443) lets users authenticate in a standard web browser with MFA and access published internal web apps, shares, or reverse-proxied tools without installing OS agents or holding local admin rights—making it ideal for temporary contractors and auditors on unmanaged laptops. Site-to-site IPsec links entire offices/routers together rather than individual web browsers. Client-based VPNs require installing local software agents, and GRE tunnels provide no encryption by default and are used between routers. Exam tip: unmanaged browser-only contractor access = clientless SSL VPN (443).",
 [
  "Site-to-site IPsec connects fixed office networks via dedicated routers, not temporary traveling auditors on laptops.",
  "Client-based VPN software cannot be deployed here because auditors lack permission or ability to install agents.",
  "GRE is a router-to-router encapsulation protocol with no built-in encryption and does not serve browser portals."
 ]],

/* ==================== 4.1 Security Concepts (4) ==================== */

["4.1",
 "A large enterprise wants centralized AAA for network engineers logging into switches and routers, requiring full packet encryption, granular per-command authorization checks, and reliable TCP transport. Which protocol meets every requirement?",
 null,
 "TACACS+ (TCP port 49)",
 [
  "RADIUS (UDP ports 1812/1813)",
  "SAML (HTTPS federated SSO assertions)",
  "Unencrypted LDAP (TCP port 389)"
 ],
 "TACACS+ (TCP port 49) excels at device administration AAA because it encrypts the entire packet payload (usernames, passwords, commands, responses) and separates Authentication, Authorization, and Accounting into distinct phases—enabling fine-grained per-command authorization (e.g., permitting 'show' commands while blocking 'reload'). RADIUS (UDP 1812/1813) encrypts only the password field inside the payload and combines authentication with authorization, making it ideal for network access (Wi-Fi, 802.1X, VPN) rather than granular CLI command control. SAML handles web SSO, and plain LDAP lacks encryption. Exam tip: device admin + per-command + TCP 49 = TACACS+; Wi-Fi/VPN access = RADIUS.",
 [
  "RADIUS uses UDP, combines authentication and authorization, and encrypts only the password field rather than the full payload.",
  "SAML federates web browser single sign-on via XML assertions; it does not authorize individual router CLI commands.",
  "Unencrypted LDAP queries directories over port 389 without full AAA command-level accounting or packet encryption."
 ]],

["4.1",
 "Review the data-handling summary in the exhibit for a multinational retailer operating stores in the United States and European Union. Which two compliance and regulatory requirements apply directly to those two databases?",
 `=== Retailer Database Inventory ===
DB-1 (US Data Center):  Stores customer credit card PAN, CVV audit status, cardholder logs
DB-2 (EU Data Center):  Stores German & French shoppers' names, home addresses, order history
Constraint:             EU personal data must remain hosted within EU jurisdiction`,
 "PCI DSS applies to DB-1 cardholder data, and GDPR data locality applies to DB-2 EU personal data",
 [
  "GDPR applies exclusively to DB-1 credit card tracks, and PCI DSS applies exclusively to DB-2 home addresses",
  "SOX governs both retail databases exclusively, replacing encryption rules with public audit posting",
  "HIPAA dictates data residency for EU shoppers, while PCI DSS applies only to unencrypted Wi-Fi guest portals"
 ],
 "Two core regulatory concepts appear frequently on CompTIA Network+. Payment Card Industry Data Security Standard (PCI DSS) mandates strict segmentation, encryption, logging, and firewall rules for systems storing, processing, or transmitting payment card data—putting DB-1 inside the Cardholder Data Environment (CDE). General Data Protection Regulation (GDPR) protects EU residents' personal data and reinforces strict privacy and data-locality/residency controls requiring DB-2 to remain in EU jurisdiction unless lawful transfer safeguards exist. Exam tip: credit cards = PCI DSS; EU citizen personal data / residency = GDPR.",
 [
  "This swaps the two frameworks: payment cards fall under PCI DSS, while EU personal data falls under GDPR.",
  "SOX focuses on corporate financial reporting integrity, not EU shopper privacy or cardholder network segmentation.",
  "HIPAA covers U.S. medical health information, not European retail addresses or credit card databases."
 ]],

["4.1",
 "A manufacturing plant operates programmable logic controllers (PLCs) and SCADA terminals alongside corporate office laptops. Which TWO reasons justify isolating OT/ICS networks into dedicated VLANs behind strict firewalls?",
 null,
 [
  "Legacy industrial controllers frequently cannot run modern endpoint security agents or reboot for frequent patches",
  "Strict segmentation stops ransomware or phishing compromises on corporate PCs from pivoting into physical machinery"
 ],
 [
  "PLCs depend on unblocked public internet routing to download firmware autonomously during production shifts",
  "Putting office desktops and SCADA controllers in one flat broadcast domain speeds up IEEE 802.1X deployment",
  "Operational technology devices generate zero network traffic unless bridged directly to guest Wi-Fi SSIDs"
 ],
 "Operational technology (OT), ICS, and SCADA hardware control physical machinery, power grids, valves, and assembly lines. Many controllers run decades-old embedded OSes designed for continuous uptime: they cannot run modern antivirus agents, may crash under aggressive port scans, and can only be patched during rare scheduled plant shutdowns. Isolating OT/ICS behind dedicated firewalls and VLANs prevents IT malware, phishing breaches, or guest/BYOD traffic from spreading laterally into safety-critical systems. Exam tip: OT/ICS/SCADA/IIoT = hard-to-patch legacy gear → always segment from IT and guest networks.",
 [
  "Exposing PLCs directly to the public internet is a severe security risk; updates should be staged offline or via jump servers.",
  "Combining corporate PCs and OT controllers in a flat broadcast domain maximizes blast radius rather than improving security.",
  "Guest Wi-Fi should be fully isolated from both corporate IT and OT environments with zero bridging."
 ]],

["4.1",
 "A security team spins up an isolated virtual Linux server running a deliberately tempting SSH listener and fake customer CSV files on an unused subnet, alerting analysts immediately whenever any host touches it. What security control is deployed?",
 null,
 "Honeypot",
 [
  "Intrusion prevention system (IPS)",
  "Content delivery network (CDN)",
  "Web application firewall (WAF)"
 ],
 "A honeypot is a decoy system configured to resemble a valuable target (such as an exposed database, SSH server, or PLC) in order to lure attackers, generate high-fidelity early-warning alerts, and record attacker tactics safely away from real production data. Multiple interconnected honeypots form a honeynet. An IPS inspects live production traffic inline to drop known attack signatures. A CDN caches public web assets near users, and a WAF filters malicious HTTP/HTTPS web requests protecting real applications. Exam tip: single fake decoy server = honeypot; group of decoy systems = honeynet.",
 [
  "An IPS sits inline on real production links to block exploit signatures rather than acting as a fake decoy host.",
  "A CDN caches legitimate static content at geographic edge locations to accelerate website performance.",
  "A WAF protects active web applications from Layer 7 attacks like SQLi and XSS, not decoy SSH logging."
 ]],

/* ==================== 4.2 Attacks & Their Impact (4) ==================== */

["4.2",
 "A rogue laptop plugged into an open conference-room jack sends tens of thousands of Ethernet frames bearing randomized source MAC addresses every second. Moments later, unicast traffic destined for other hosts starts appearing on the laptop's port. Which attack is occurring?",
 null,
 "MAC flooding, exhausting the switch's CAM table until it fails open and floods frames",
 [
  "ARP poisoning, sending forged replies linking the gateway IP to the attacker's MAC address",
  "DNS spoofing, inserting bogus A records into the recursive resolver's local cache",
  "VLAN hopping, inserting dual 802.1Q tags so frames cross trunk ports into restricted subnets"
 ],
 "Switches learn source MAC addresses and store port mappings inside a finite Content-Addressable Memory (CAM) table. In a MAC flooding attack, an attacker blasts thousands of frames with spoofed random source MACs until the table fills completely. Unable to learn new legitimate entries, many switches fail open into hub-like behavior, flooding unicast traffic out every port in the VLAN so the attacker can sniff it. Port security (limiting learned MAC addresses per port) stops MAC flooding cleanly. Exam tip: random source MAC flood + switch acts like a hub = MAC flooding (fix: port security).",
 [
  "ARP poisoning spoofs IP-to-MAC bindings using forged ARP replies rather than exhausting the CAM table with random MACs.",
  "DNS spoofing alters hostname-to-IP resolution caches rather than forcing a Layer 2 switch to flood frames.",
  "VLAN hopping targets trunk tag stripping across VLAN boundaries rather than overflowing a switch's MAC lookup table."
 ]],

["4.2",
 "Users complain that browsing feels sluggish and certificates occasionally show odd mismatches. A technician runs 'arp -a' on a workstation and captures the output in the exhibit. Which attack is underway?",
 `=== Workstation ARP Cache (arp -a) ===
Interface: 10.5.0.42 --- 0x6
  Internet Address      Physical Address      Type
  10.5.0.1              00-1a-2b-99-88-77     dynamic
  10.5.0.12             aa-44-cc-55-00-19     dynamic
  10.5.0.88             00-1a-2b-99-88-77     dynamic
  10.5.0.255            ff-ff-ff-ff-ff-ff     static`,
 "ARP poisoning (spoofing), allowing 10.5.0.88 to intercept gateway traffic",
 [
  "Smurf amplification attack, bouncing ICMP broadcast replies toward the victim host",
  "Evil twin wireless attack, cloning the corporate ESSID on an unauthorized laptop hotspot",
  "VLAN double-tagging attack, bypassing access-port filters via nested 802.1Q headers"
 ],
 "On a healthy Ethernet LAN, each unique host IP address maps to its own distinct MAC address (unless routers intentionally share a virtual FHRP MAC). Here, both the default gateway (10.5.0.1) and another workstation (10.5.0.88) resolve dynamically to identical MAC address 00-1a-2b-99-88-77. That classic signature reveals ARP poisoning/spoofing, allowing 10.5.0.88 to hijack frames meant for the router and run an on-path (man-in-the-middle) interception. Enabling Dynamic ARP Inspection (DAI) paired with DHCP snooping prevents forged ARP replies. Exam tip: two IPs (gateway + random host) sharing one MAC = ARP spoofing (fix: DAI).",
 [
  "A Smurf attack abuses ICMP echo requests to a subnet broadcast address to amplify DoS floods, not duplicate ARP entries.",
  "An evil twin operates at the wireless SSID layer and does not inject matching dynamic gateway MACs into a wired ARP cache.",
  "VLAN double-tagging crafts nested 802.1Q headers to cross trunks rather than forging local IP-to-MAC mappings."
 ]],

["4.2",
 "A coffee shop visitor turns on a high-power portable AP right next to a corporate office lobby to execute an evil twin attack. Which TWO actions characterize how an evil twin operates?",
 null,
 [
  "Broadcasting the exact same SSID name as the legitimate corporate wireless network",
  "Presenting stronger signal power to lure nearby clients into associating for credential theft or traffic interception"
 ],
 [
  "Physically unplugging fiber uplinks inside the MDF to trigger an STP root bridge re-election",
  "Flooding the corporate DHCP server pool over Ethernet ports until clients receive APIPA addresses",
  "Mailing deceptive PDF invoices to finance employees to exploit desktop spreadsheet macros"
 ],
 "A rogue AP is any unauthorized access point plugged into a network, whereas an evil twin is specifically a malicious fake AP impersonating a legitimate wireless network by cloning its SSID (often advertising a stronger RSSI so auto-connecting laptops roam onto it). Once clients connect, attackers often serve a fake captive portal requesting corporate logins or sniff/intercept session traffic. Unplugging MDF fiber is physical sabotage, DHCP starvation targets IP assignment, and malicious invoice PDFs describe phishing/malware delivery. Exam tip: rogue AP = unauthorized box; evil twin = cloned SSID impersonating the real network.",
 [
  "Unplugging MDF fiber cables is physical tampering/sabotage, not a wireless evil twin impersonation.",
  "DHCP starvation exhausts wired/wireless IP pools; an evil twin impersonates the legitimate wireless SSID.",
  "Deceptive emailed PDF invoices describe email phishing rather than cloning a wireless access point."
 ]],

["4.2",
 "An attacker connected to a switch access port placed in native VLAN 1 crafts Ethernet frames containing two stacked 802.1Q headers—an outer tag for VLAN 1 and an inner tag for restricted Finance VLAN 50. As the frame crosses the trunk link to the next switch, why does this VLAN hopping attack work?",
 null,
 "The ingress switch drops the outer native tag and forwards the inner VLAN 50 frame across the trunk",
 [
  "The first switch strips both outer and inner native tags and routes the VLAN 50 frame automatically over OSPF area 0",
  "The DHCP server grants VLAN 50 leases whenever two identical 802.1Q headers arrive together",
  "Spanning Tree disables trunk filtering whenever BPDUs carry non-native VLAN identifiers"
 ],
 "Double-tagging VLAN hopping exploits native VLAN behavior on 802.1Q trunks. When the attacker sends a frame carrying an outer tag matching the trunk's native VLAN (commonly default VLAN 1), the ingress switch assumes it is native traffic, removes the outer tag only, and transmits the remaining frame—now exposing the forged inner VLAN 50 tag—across the trunk to the downstream switch, which delivers it straight into VLAN 50. It is strictly one-way unless paired with return paths, and is mitigated by moving the trunk native VLAN to an unused ID (never assigned to user access ports) and explicitly tagging native VLAN traffic. Exam tip: fix double-tagging by changing native VLAN off VLAN 1 to an unused VLAN.",
 [
  "Layer 2 switches forward frames based on VLAN tags; routers do not redistribute VLAN tags into OSPF.",
  "DHCP servers allocate IP leases and do not trigger double-tagged Layer 2 frame switching.",
  "STP prevents switching loops and does not disable VLAN trunk isolation upon seeing tagged BPDUs."
 ]],

/* ==================== 4.3 Security Features & Defenses (4) ==================== */

["4.3",
 "An architect hosts a public customer ordering website that queries an internal SQL database containing sensitive inventory records. How should the network firewalls be arranged so a compromised web server cannot reach internal office PCs or databases directly?",
 null,
 "Place the web server in a screened subnet (DMZ) between outer and inner firewalls",
 [
  "Connect the web server directly onto the untrusted internet switch outside all firewall policies",
  "Place both the web server and internal SQL database together on the trusted employee desktop VLAN",
  "Assign the web server a static public IP and bridge it straight into the unsegmented core switch"
 ],
 "A screened subnet (formerly called a DMZ) creates a buffered perimeter zone between an untrusted external network and a trusted internal LAN. Internet visitors can hit the web server on TCP 443 through the outer firewall, while the inner firewall permits only narrowly scoped database queries (e.g., TCP 1433) from that web server to the backend SQL host—blocking lateral movement toward desktops, domain controllers, or arbitrary internal subnets if the web server gets hacked. Exam tip: public-facing servers that still need limited internal access belong in a screened subnet (DMZ).",
 [
  "Leaving a public web server outside all firewall controls exposes it to unrestricted scanning and port attacks.",
  "Co-locating public web servers with internal databases and employee PCs removes perimeter isolation completely.",
  "Bridging a public IP straight into the core switch hands any web attacker direct internal LAN reachability."
 ]],

["4.3",
 "An engineer adds a new permit rule at the bottom of an inbound firewall ACL so remote contractors can access internal HTTPS portal 10.8.0.50, yet traffic stays blocked. Inspect the rulebase in the exhibit to pinpoint the defect.",
 `=== Firewall Inbound ACL: OUTSIDE_IN (top-down, first match wins) ===
Rule 10:  permit  tcp  any              host 10.8.0.20   eq 443
Rule 20:  deny    tcp  any              10.8.0.0/24      eq 443
Rule 30:  permit  tcp  198.51.100.0/24  host 10.8.0.50   eq 443
Rule 99:  deny    ip   any              any              (implicit)`,
 "Rule 20 shadows Rule 30 because ACLs process top-down and stop at the first matching entry",
 [
  "Rule 99 overrides explicit permit entries placed above it during sequential rule evaluation",
  "Firewall ACLs execute bottom-up, evaluating Rule 99 before reaching Rule 30 or Rule 10",
  "HTTPS traffic requires UDP port 443 rules rather than TCP port 443 inside ACLs"
 ],
 "Access Control Lists evaluate sequentially top-down, stopping at the very first rule whose conditions match—first match wins—followed by an implicit deny all at the end. Here, packets from 198.51.100.x heading to 10.8.0.50 on TCP 443 match Rule 20 (deny any to 10.8.0.0/24 eq 443) before ever reaching Rule 30. Placing the more specific permit rule above the broader deny rule (e.g., Rule 15) immediately fixes the shadowed rule. Note that Rule 10 already worked because it sat above Rule 20. Exam tip: always place specific permits/denies ABOVE broad subnet rules.",
 [
  "An implicit or explicit deny at the end catches only traffic that failed to match every rule above it.",
  "Standard firewall ACLs evaluate top-down in ascending sequence order, never bottom-up.",
  "Standard HTTPS web traffic uses TCP port 443 (QUIC/HTTP3 uses UDP 443, though standard TLS portals use TCP)."
 ]],

["4.3",
 "During a physical walkthrough, auditors flag 28 active Ethernet wall jacks in public waiting rooms and empty hallways. Which TWO switch hardening actions BEST reduce unauthorized physical plug-in risk?",
 null,
 [
  "Administratively shut down all unused access ports until a work order requires activation",
  "Assign unused ports to an isolated, unrouted dead (blackhole) VLAN with zero access to production subnets"
 ],
 [
  "Configure every unoccupied lobby port as an 802.1Q trunk carrying all corporate and VoIP VLANs",
  "Enable static MAC flooding on open ports so switches clear ARP tables every ten seconds",
  "Set unused switch ports to PoE++ maximum output so unplugged jacks continuously supply 90 W"
 ],
 "Unused active switch ports in lobbies and hallways let anyone plug in a laptop or rogue AP and immediately join the LAN. Defense-in-depth hardening applies two simple steps: administratively disable ('shutdown') every unused port, and move those ports out of default VLAN 1 or user VLANs into a dead/parking/blackhole VLAN that has no SVI, gateway, DHCP scope, or trunking anywhere. Turning open jacks into trunks hands attackers every VLAN on a platter; PoE wasted output and deliberate flooding create faults rather than security. Exam tip: unused ports = shutdown + dead/unrouted VLAN.",
 [
  "Leaving lobby jacks configured as 802.1Q trunks exposes every corporate VLAN to anyone who plugs in.",
  "MAC flooding is a denial-of-service/sniffing attack, never a switch hardening defense.",
  "Forcing 90 W PoE++ output onto vacant wall jacks does not block unauthorized access and wastes power budget."
 ]],

["4.3",
 "A hospital replaces static MAC-address filtering on its wired Ethernet ports with IEEE 802.1X certificate-based NAC. Why is 802.1X significantly stronger than MAC filtering?",
 null,
 "MACs are easily spoofed; 802.1X verifies identity via EAP and RADIUS",
 [
  "802.1X disables port encryption entirely, letting administrators verify passwords in plaintext",
  "MAC filtering blocks legitimate switches from forwarding BPDUs over redundant trunk links",
  "802.1X removes the need for any authentication server by trusting every device's hostname"
 ],
 "Static MAC filtering relies on a 48-bit hardware address that anyone can read off a printer label or sniff off the wire and clone in seconds—making MAC whitelisting easy to bypass and tedious to administer at scale. IEEE 802.1X (port-based NAC) holds the switch port (authenticator) closed except for EAPoL authentication frames until the endpoint (supplicant) proves identity—ideally via machine/user PKI certificates (EAP-TLS)—validated centrally by a RADIUS authentication server. Exam tip: MAC filtering = spoofable; 802.1X = supplicant + authenticator + RADIUS (EAP).",
 [
  "802.1X secures authentication inside EAP (such as EAP-TLS certificates), never by exposing plaintext passwords.",
  "MAC filtering applies to client access control and does not intentionally interfere with trunk BPDU forwarding.",
  "802.1X specifically depends on a centralized authentication server (such as RADIUS) rather than trusting hostnames."
 ]],

/* ==================== 5.1 Troubleshooting Methodology (4) ==================== */

["5.1",
 "Users report they cannot log in to an internal HTTPS billing application. The technician pings the server IP successfully with 2 ms latency, then tests TCP port 443 and sees a connection completion before discovering an expired TLS certificate. Which troubleshooting approach did the technician apply?",
 null,
 "Divide-and-conquer, starting near the middle and moving upward after connectivity succeeded",
 [
  "Top-to-bottom, rewriting browser application plugins before verifying cabling or IP addresses",
  "Bottom-to-top, checking fiber light levels and patch panels after ping already replied",
  "Trial-and-error replacement, swapping core switches immediately to eliminate guesswork"
 ],
 "Divide-and-conquer troubleshooting tests right at the middle of the OSI stack—commonly Layer 3 with ping. Because ping succeeded quickly (2 ms), Layers 1, 2, and 3 are likely healthy, immediately ruling out cabling, VLAN trunks, and routing. Moving upward to Layer 4 (TCP 443) and then Layer 6 (TLS certificate validation) pinpoints the expired certificate fast. Top-to-bottom starts at Layer 7 (app settings), while bottom-to-top starts at Layer 1 (physical cabling/lights). Exam tip: start with ping (Layer 3) and branch up or down = divide-and-conquer.",
 [
  "Top-to-bottom begins at Layer 7 application checks first rather than starting with a Layer 3 ping.",
  "Bottom-to-top starts at Layer 1 physical cabling and transceivers before running Layer 3 reachability tests.",
  "Swapping working core switches without gathering evidence violates the structured CompTIA methodology."
 ]],

["5.1",
 "Three branch accountants call the help desk complaining their shared ERP report won't open. Before forming theories or touching firewall ACLs, the technician asks whether anyone else is affected, how long the failure has lasted, and if any updates ran overnight. Which step of CompTIA's seven-step troubleshooting methodology is this?",
 null,
 "Step 1 — Identify the problem (gather info, scope, and recent changes)",
 [
  "Step 3 — Test the theory to determine the cause across multiple subnets",
  "Step 5 — Implement the solution or escalate the ticket to tier-three engineering",
  "Step 7 — Document findings, actions, outcomes, and lessons learned in the wiki"
 ],
 "Step 1 of the CompTIA troubleshooting methodology (Identify the problem) covers gathering information, questioning users, identifying symptoms, determining whether anything changed recently, and approaching multiple problems individually. Establishing scope (one PC vs an entire branch) and recent changes (overnight patch or ACL edit) prevents chasing false theories. Step 3 tests an established theory; Step 5 implements the planned fix; Step 7 documents outcomes after verification finishes. Exam tip: asking 'who is affected?' and 'what changed?' = Step 1.",
 [
  "Testing a theory occurs in Step 3 only after Step 1 gathers facts and Step 2 forms a probable-cause theory.",
  "Implementing a fix happens in Step 5 after testing and planning potential impacts in Step 4.",
  "Documentation wraps up the process in Step 7 after Step 6 verifies full system functionality."
 ]],

["5.1",
 "After replacing a faulty patch cord and restoring a downed accounting switch uplink, which TWO actions belong specifically in Step 6 (Verify full system functionality and, if applicable, implement preventive measures)?",
 null,
 [
  "Confirm accountants can reach the ERP server and transfer files cleanly with zero error counters",
  "Install proper cable strain relief and routing clips so future door movement cannot pinch the cord again"
 ],
 [
  "Ask users what software updates occurred last evening before forming an initial root-cause hypothesis",
  "Draft the change-window rollback steps and identify dependent switches before unplugging the bad cable",
  "Write the final post-incident summary and lessons-learned notes into the ticketing knowledge base"
 ],
 "Step 6 verifies that the repair actually solved the user-facing symptom completely—not just showing a green link light—and puts preventive safeguards in place (like proper strain relief, port labels, or monitoring alerts) so the exact fault does not repeat. Asking users what changed belongs in Step 1 (Identify). Drafting a plan of action and potential effects belongs in Step 4 (Plan), while recording the final post-incident write-up and lessons learned belongs in Step 7 (Document). Exam tip: test full end-to-end health + stop it happening again = Step 6.",
 [
  "Questioning users about recent changes and symptoms happens in Step 1 (Identify the problem).",
  "Establishing a plan of action and noting potential effects belongs in Step 4 before touching production.",
  "Recording findings, actions, and lessons learned is Step 7 (Document findings, actions, and outcomes)."
 ]],

["5.1",
 "A technician confirms that a misconfigured trunk ACL is blocking Warehouse VLAN 40 on the core switch. Before applying the fix during noon production hours, the technician reviews dependent VoIP phones, notifies the floor manager, and drafts quick revert commands. Which troubleshooting step is being executed?",
 null,
 "Step 4 — Establish a plan of action and identify potential effects",
 [
  "Step 2 — Establish a theory of probable cause (question the obvious)",
  "Step 3 — Test the theory to determine the cause",
  "Step 6 — Verify full system functionality and implement preventive measures"
 ],
 "Once Step 3 confirms the root cause, Step 4 requires planning how to apply the change safely—evaluating side effects on dependent services (like VoIP), choosing a maintenance window if needed, notifying stakeholders, and preparing rollback steps before modifying production configs. Jumping straight from Step 3 to editing a live core switch risks turning a single-VLAN issue into a wider outage. Step 2 guesses probable causes, Step 3 validates them, and Step 6 verifies everything after Step 5 executes the change. Exam tip: checking side effects + notifications + rollback plan BEFORE editing = Step 4.",
 [
  "Forming a theory of probable cause happens in Step 2, before confirming the trunk ACL is the culprit.",
  "Step 3 tests whether a suspected theory explains the fault; here the cause is already confirmed.",
  "Step 6 happens after implementing the fix (Step 5), whereas planning side effects happens beforehand."
 ]],

/* ==================== 5.2 Cabling & Physical Interface Issues (4) ==================== */

["5.2",
 "A technician installs a new LC duplex single-mode fiber patch cord connecting two matching 10GBASE-LR transceivers across clean end faces, yet both switch ports remain down/down with zero received optical power. Swapping the A and B fibers inside the plastic clip on one end immediately brings the link up. What caused the outage?",
 null,
 "Transposed TX/RX polarity preventing each laser from reaching the peer receiver",
 [
  "Modal dispersion from mismatched 50-micron and 62.5-micron multimode fiber cores",
  "Severe electromagnetic interference radiating off nearby fluorescent lighting ballasts",
  "Insufficient PoE++ switch budget shutting down the optical laser diode drivers"
 ],
 "Duplex fiber pairs dedicate one strand to transmit (TX) and the other to receive (RX). If a patch cable or intermediate patch panel wires straight-through instead of crossing over (A↔B), both ends' transmitters shine into each other while both receivers see dark glass (no light). Flipping the duplex polarity clip on one end reverses TX/RX immediately so TX feeds RX cleanly. Single-mode glass fibers are immune to EMI, carry no PoE power, and do not suffer multimode core-size mismatch. Exam tip: matching optics + clean fiber + no Rx light + fixed by flipping clip = TX/RX polarity mismatch.",
 [
  "The link uses single-mode fiber (OS2), not mixed 50 µm and 62.5 µm multimode cores.",
  "Optical glass fiber is non-conductive and completely immune to electromagnetic interference from lights.",
  "Fiber SFP+ transceivers draw minimal board power directly from the switch, not IEEE PoE++ budgets."
 ]],

["5.2",
 "Inspect the optical transceiver diagnostics and counter output shown in the exhibit. Both sides run matching 10GBASE-LR optics across a 2 km single-mode trunk, yet frames drop steadily and the link flaps. What is the MOST likely root cause?",
 `=== show interfaces TenGigabitEthernet1/1/1 transceiver detail ===
Interface status: up / up (flapping)
Tx Power:  -2.1 dBm   (normal range: -8.2 to +0.5 dBm)
Rx Power: -27.8 dBm   (low alarm threshold: -14.4 dBm)
Input errors: 18,442   CRC errors: 18,390   Runts: 0   Giants: 0`,
 "Excessive optical attenuation from dirty connectors, tight bends, or damaged fiber",
 [
  "A jumbo-frame MTU mismatch arriving from an upstream server configured at 9000 bytes",
  "A duplex mismatch caused by one side running CSMA/CD half duplex at 10 Gbps",
  "An exhausted switch PoE budget powering down the remote building's fiber transceiver"
 ],
 "Optical DOM (Digital Optical Monitoring) diagnostics clearly isolate physical fiber health. The local laser transmits normally (−2.1 dBm), yet received power is severely attenuated at −27.8 dBm—far below the −14.4 dBm low-alarm threshold—causing weak signal-to-noise ratio and heavy CRC corruption (18,390 CRC errors). Dirty/dusty ferrule end faces, pinched cables exceeding minimum bend radius, or fractured fibers are classic causes. Giants are 0 (ruling out MTU jumbo frames), 10 Gbps Ethernet operates full-duplex only, and optical transceivers do not use PoE. Exam tip: low Rx dBm + CRC errors = clean/inspect/test fiber.",
 [
  "Giants count is 0, confirming no oversized jumbo frames are triggering MTU rejections.",
  "10 Gigabit Ethernet runs exclusively in full-duplex mode and does not support half-duplex CSMA/CD.",
  "Optical SFP+ transceivers receive internal switch chassis power rather than IEEE PoE."
 ]],

["5.2",
 "A help desk engineer checks a desktop wall jack and sees the switch port stuck in 'err-disabled' state (down/down). Which TWO events commonly trigger a switch port to enter 'err-disabled'?",
 null,
 [
  "Receiving unauthorized BPDU frames on an access port protected by BPDU Guard",
  "Exceeding the allowed learned MAC count on a port configured with port security shutdown mode"
 ],
 [
  "Unplugging a laptop cleanly at the end of a workday to save docking-station power",
  "Assigning an unused access port to a dedicated blackhole VLAN with zero hosts attached",
  "Lowering the SNMP polling interval from five minutes down to one minute on the NMS"
 ],
 "The 'err-disabled' state means the switch actively shut down an interface to protect the network after detecting a violation or hardware fault. Two classic triggers are BPDU Guard firing when a user plugs an unmanaged switch/loop into a PortFast desk jack, and port security violation mode 'shutdown' firing when too many (or unauthorized) MAC addresses appear. Unplugging a PC yields 'notconnect' (normal down/down), assigning a dead VLAN stays 'notconnect', and SNMP polling rates do not disable switch ports. Exam tip: 'err-disabled' = rule/safety violation (BPDU Guard, port security, duplex/loop guard).",
 [
  "Normally disconnecting a laptop places the port in a standard down/notconnect state, not err-disabled.",
  "Moving a vacant port into an unrouted VLAN leaves it harmlessly idle rather than triggering err-disabled.",
  "Increasing SNMP polling frequency may raise minor CPU load, but it never places a port into err-disabled."
 ]],

["5.2",
 "After technicians plug four new pan-tilt-zoom security cameras (IEEE 802.3bt PoE++, 60 W each) into a 24-port access switch, two previously working VoIP phones shut off completely while data-only desktops keep functioning. What is the MOST likely cause?",
 null,
 "The switch exhausted its total PoE power budget across all connected powered devices",
 [
  "The cameras negotiated 10 Gbps speeds beyond the switch Cat 6 cable rating at 30 meters",
  "The VoIP phones switched spontaneously from VLAN 20 into an unrouted native VLAN 1",
  "The four PTZ cameras ran out of fiber optic wavelengths inside the Cat 6 copper patch panel"
 ],
 "Even when individual switch ports support IEEE 802.3bt (PoE++ / Type 3 up to 60 W), the switch chassis carries a total PoE power budget determined by its internal power supplies (for example, 370 W total). Adding four 60 W cameras suddenly adds 240 W of draw; if existing APs and phones already consumed most of the budget, the switch denies power to lower-priority or newly negotiating ports—dropping phones offline while non-PoE desktops stay up unaffected. Verifying with 'show power inline' confirms budget exhaustion immediately. Exam tip: adding high-wattage APs/PTZ cameras kills older PoE devices = total PoE budget exceeded.",
 [
  "Cat 6 easily supports 10 Gbps up to 55 m, and speed negotiation does not power off unrelated VoIP phones.",
  "A VLAN change breaks IP reachability rather than cutting physical electrical power off the phone screens.",
  "Copper Cat 6 Ethernet carries DC power and electrical signals, not optical fiber wavelengths."
 ]],

/* ==================== 5.3 Network Service Issues (4) ==================== */

["5.3",
 "Users on floors 1 through 4 experience sluggish inter-VLAN transfers whenever the campus gets busy. Review the Spanning Tree status excerpt in the exhibit to determine the root cause.",
 `=== show spanning-tree vlan 10 (Captured on Core Switch) ===
Root ID    Priority    32768
           Address     0001.42aa.1100   (Old 10/100 Access SW — Floor 2)
           Cost        19
           Port        26 (GigabitEthernet1/0/26)

Bridge ID  Priority    32768   (default)
           Address     0050.88cc.9912   (Core Switch — 40G Chassis)`,
 "Tied STP priorities elected the old Floor 2 switch (lowest MAC) as root bridge",
 [
  "The Core Switch has a higher MAC address, blocking spanning tree from booting at Layer 2",
  "Spanning Tree requires all switches in VLAN 10 to share an identical bridge ID priority 0",
  "Port 26 operates at 100 Mbps, disabling 802.1Q VLAN tags on the Core Switch chassis"
 ],
 "Spanning Tree elects the root bridge using the lowest Bridge ID (Priority + MAC address). Because the administrator left every switch at the default priority 32768, the election fell back to the tie-breaker: lowest MAC address. Older hardware often carries lower MAC addresses—here, an aging 10/100 Floor 2 switch (0001.42aa.1100) won root over the 40G Core Switch (0050.88cc.9912), forcing optimal traffic to detour awkwardly through a weak closet switch. Setting the Core Switch priority lower (e.g., 4096 or 'root primary') fixes path selection immediately. Exam tip: default priority 32768 tie → oldest switch wins lowest MAC → always hard-code Core priority low.",
 [
  "Spanning Tree boots normally and elected a root bridge; the issue is that the WRONG switch won the election.",
  "All switches should NOT share priority 0; only the primary core switch should receive the lowest priority (e.g., 4096).",
  "Lower link speed increases STP path cost (19 for 100 Mbps) rather than stripping 802.1Q VLAN tagging."
 ]],

["5.3",
 "Newly connected laptops on Floor 3 obtain IP addresses automatically and can ping one another locally, yet none can reach the internet or headquarters servers. Inspect the exhibit output to locate the misconfigured network service setting.",
 `=== Laptop ipconfig /all (Floor 3 VLAN 20) ===
DHCP Enabled. . . . . . . . : Yes
IPv4 Address. . . . . . . . : 10.10.20.45
Subnet Mask . . . . . . . . : 255.255.255.0
Default Gateway . . . . . . : 10.10.30.1
DHCP Server . . . . . . . . : 10.10.20.5

=== Core Router SVI ===
interface Vlan20
 ip address 10.10.20.1 255.255.255.0`,
 "DHCP scope option 003 hands out 10.10.30.1 instead of the VLAN 20 gateway 10.10.20.1",
 [
  "The laptop received an APIPA fallback address because DHCP server 10.10.20.5 is offline",
  "VLAN 20 needs a /16 subnet mask so DHCP broadcasts can cross into the headquarters router",
  "The Core Router SVI interface must be configured with the laptop's IP address 10.10.20.45"
 ],
 "Comparing the client lease against the router's VLAN 20 SVI exposes an exact mismatch: the laptops sit in 10.10.20.0/24 (where the gateway SVI is 10.10.20.1), yet DHCP delivered 10.10.30.1 as the default gateway. Because 10.10.30.1 lives in a completely different /24 subnet, laptops cannot ARP for it and all off-subnet traffic fails while local 10.10.20.x pings keep working. Fixing DHCP option 003 (router/gateway) to 10.10.20.1 resolves the outage as leases renew. Exam tip: DHCP client works locally + fails off-subnet = check gateway option 003 and subnet mask first.",
 [
  "The laptop received a valid leased address (10.10.20.45), not an APIPA address (169.254.x.x).",
  "Expanding the mask to /16 masks the typo awkwardly rather than correcting the wrong router IP; VLAN 20 is designed as /24.",
  "A router SVI holds the gateway address (.1) and must never duplicate an active client host address (.45)."
 ]],

["5.3",
 "On busy convention days, visitors arriving at a hotel lobby pull 169.254.x.x APIPA addresses on their phones even though the DHCP server service is healthy and running. Which TWO conditions most commonly cause DHCP pool exhaustion?",
 null,
 [
  "Overly long DHCP lease durations keeping disconnected guest phones occupying addresses for days",
  "A subnet scope prefix too small to cover peak concurrent wireless visitor counts"
 ],
 [
  "Shortening lease times to two hours so departed visitors release addresses rapidly",
  "Configuring DHCP snooping on switch uplinks to trust the authorized corporate DHCP server",
  "Creating a /22 scope supporting over 1,000 addresses for a lobby peaking at 180 guests"
 ],
 "When a healthy DHCP server runs out of free addresses in a scope, new clients get no DORA Offer and fall back to self-assigned 169.254.x.x APIPA addresses. Two classic causes drive exhaustion in transient guest/lobby environments: excessively long lease times (e.g., 7–14 days, holding dead leases long after visitors check out) and an undersized subnet/scope (e.g., a /24 holding only ~250 leases during a 500-device conference). Shortening lease times (e.g., 1–4 hours) and expanding the scope prefix quickly eliminate pool exhaustion. Exam tip: healthy DHCP + APIPA during peak crowd = check lease duration (too long) and scope size (too small).",
 [
  "Shortening guest leases frees up departed devices' IP addresses quickly, preventing pool exhaustion.",
  "Correctly trusting the legitimate server in DHCP snooping protects normal DHCP operation without draining leases.",
  "A /22 subnet provides 1,022 usable hosts—plenty of headroom for a lobby peaking around 180 visitors."
 ]],

["5.3",
 "A desktop workstation loses connectivity intermittently for several seconds at a time and displays an OS warning about a hardware address conflict. Checking the gateway router's ARP table shows 10.40.1.72 alternating rapidly between two legitimate company-owned MAC addresses. What is the issue?",
 null,
 "A duplicate IP assignment between one statically configured host and a peer",
 [
  "A missing default route entry in the branch router's static routing table",
  "A mismatched 802.1Q native VLAN configuration on the MDF core switch trunk",
  "An expired DNSSEC zone signature causing recursive resolver SERVFAIL replies"
 ],
 "Duplicate IP conflicts happen most often when someone configures a static IP address inside an active DHCP range without adding an exclusion or reservation, or assigns the same static IP to two devices accidentally. The router and peers see ARP entries flip back and forth between two valid MAC addresses claiming 10.40.1.72, causing sporadic drops and OS conflict popups. Look up both MACs via 'show mac address-table' and LLDP/CDP to locate both ports, then correct the static IP or exclude the range from DHCP. Exam tip: OS IP conflict + flipping legitimate MACs = duplicate IP.",
 [
  "A missing default route blocks all external reachability consistently rather than flipping ARP entries between two MACs.",
  "A native VLAN mismatch drops untagged trunk traffic or triggers CDP warnings rather than local IP conflict dialogs.",
  "DNSSEC signature expiration breaks name resolution lookups rather than causing Layer 2/3 IP address conflicts."
 ]],

/* ==================== 5.4 Performance Issues (4) ==================== */

["5.4",
 "Call center agents complain that VoIP audio sounds robotic and cuts in and out unpredictably. Diagnostics show 25 ms average latency, 0.1% packet loss, and only 32% WAN bandwidth utilization, yet inter-packet arrival delay swings wildly between 5 ms and 110 ms. Which metric is degrading call quality?",
 null,
 "Jitter, causing erratic packet arrival spacing that starves voice playback buffers",
 [
  "Throughput bottlenecking, delaying packet arrival by exhausting WAN capacity",
  "Persistent packet loss, dropping more than half of every voice stream before delivery",
  "High average latency, delaying round-trip pings well above 500 milliseconds"
 ],
 "Real-time voice and video depend on steady, predictable packet spacing. Jitter measures the variation in arrival delay between consecutive packets. Even when average latency looks healthy (25 ms), packet loss is negligible (0.1%), and bandwidth headroom is ample (32%), swings from 5 ms to 110 ms exceed the endpoint's jitter buffer—creating robotic, clipped, or choppy audio. Applying QoS prioritization (DSCP EF) places voice packets ahead of bursty bulk transfers so arrival timing stays smooth (target jitter < 30 ms). Exam tip: varying arrival delays / choppy voice with low average ping = jitter.",
 [
  "WAN bandwidth utilization sits comfortably at 32%, confirming the circuit is not saturated.",
  "Measured packet loss is only 0.1%, well within tolerable thresholds for clear VoIP audio.",
  "Average latency is a fast 25 ms, far below thresholds that introduce noticeable voice lag."
 ]],

["5.4",
 "An employee walks down a warehouse corridor carrying a tablet during a live inventory scan. Although the tablet stands directly beneath AP-2 with strong potential signal, the scanner drops packets and lags badly. Review the roaming trace in the exhibit to identify the problem.",
 `=== Tablet Wireless Client Roaming Log ===
09:10:02  Connected to AP-1 (North)   RSSI: -52 dBm   Retries: 2%
09:10:25  Walking south toward AP-2   RSSI: -68 dBm   Retries: 8%
09:10:48  Directly beneath AP-2       AP-1 RSSI: -84 dBm   Retries: 41%
          Scan list shows AP-2 available at -55 dBm  (NOT associated)`,
 "A sticky client failing to roam from weak AP-1 (−84 dBm) to strong AP-2 (−55 dBm)",
 [
  "Excessive co-channel contention caused by AP-1 running on 6 GHz UNII-5 channels",
  "A Layer 1 fiber TX/RX polarity reversal connecting AP-2 to the floor access switch",
  "Exhausted DHCP lease scope preventing the tablet from maintaining its original IP"
 ],
 "Clients—not access points—ultimately decide when to roam. When a device clings stubbornly to a distant AP (−84 dBm with 41% retries) despite standing right underneath a healthier AP (−55 dBm on the same ESSID), it is called a sticky client. Remediation includes reducing overly high AP transmit power (shrinking cell overlap), updating client Wi-Fi drivers/roaming aggressiveness, or enabling 802.11k/v/r fast-roaming assists on the wireless controller so clients transition promptly around −65 to −70 dBm. Exam tip: weak RSSI + high retries while a stronger AP sits right there = sticky client / roaming threshold.",
 [
  "The tablet shows high retries due to clinging to −84 dBm signal rather than 6 GHz channel width contention.",
  "AP-2 is broadcasting healthy beacon frames at −55 dBm; the client simply has not transitioned over to it.",
  "The tablet never dropped its IP address or failed DHCP—it simply remained associated to distant AP-1."
 ]],

["5.4",
 "Warehouse staff report Wi-Fi dead zones near the shipping bay and erratic disconnections every time forklifts pass the breakroom microwave. Which TWO environmental factors explain this wireless degradation?",
 null,
 [
  "Heavy physical attenuation from reinforced concrete walls, metal racking, or low-E coated glass",
  "Non-Wi-Fi RF interference operating in the 2.4 GHz band from appliances like microwave ovens"
 ],
 [
  "Standard Cat 6 patch cords running cleanly beside overhead fiber trays inside ceiling plenum space",
  "Disabling legacy 802.11b data rates so clients associate using faster modern modulation schemes",
  "Enabling 802.11h radar avoidance channels inside the 5 GHz UNII-2 Extended spectrum"
 ],
 "Wireless performance degrades from both absorption/attenuation (physical barriers like dense concrete, steel racks, elevator shafts, and metal-tinted low-E glass) and non-802.11 RF interference (devices sharing the unlicensed 2.4 GHz ISM band such as microwave ovens, cordless phones, Bluetooth headsets, and wireless cameras). Conducting a spectrum-analyzer survey spots non-Wi-Fi noise, while migrating enterprise devices onto 5 GHz or 6 GHz avoids microwave interference. Proper plenum cabling and disabling slow 802.11b rates actually improve reliability and airtime efficiency. Exam tip: concrete/low-E glass = attenuation; microwaves/cordless phones = 2.4 GHz interference.",
 [
  "Neat horizontal cabling inside ceiling trays does not attenuate or interfere with overhead AP radio waves.",
  "Disabling legacy 802.11b rates improves airtime efficiency by reducing slow management overhead.",
  "802.11h DFS helps APs avoid radar interference cleanly rather than causing breakroom dead zones."
 ]],

["5.4",
 "A company upgrades its ISP fiber circuit from 200 Mbps to 1 Gbps, yet large backups crossing between headquarters and the data center stall right around 94 Mbps in both directions. Bandwidth charts on the ISP handoff show less than 10% load. What is the MOST likely cause?",
 null,
 "A 100BASE-TX bottleneck link somewhere along the end-to-end forwarding path",
 [
  "A wireless channel-width reduction forcing wired fiber uplinks onto 20 MHz bands",
  "An NTP stratum mismatch slowing TCP handshake acknowledgments to 94 Mbps",
  "A DNSSEC record expiration capping backup packet sizes to 64-byte runt frames"
 ],
 "Throughput is always limited by the narrowest link in the chain (the bottleneck). Topping out cleanly around ~94 Mbps—right below the theoretical 100 Mbps wire speed once Ethernet/IP/TCP headers are subtracted—is the unmistakable signature of a Fast Ethernet (100BASE-TX) interface, an older Cat 5 patch cord, a damaged pair dropping Gigabit down to 100 Mbps, or a legacy firewall port sitting in the path. Checking 'show interface' speeds hop by hop reveals the 100 Mbps link immediately. Exam tip: stuck at ~94 Mbps = 100 Mbps bottleneck; stuck at ~940 Mbps = 1 Gbps bottleneck.",
 [
  "Wireless channel width affects Wi-Fi radios only and does not throttle wired fiber circuits to 94 Mbps.",
  "NTP time sync ensures accurate logs and Kerberos tickets; it does not cap TCP backup throughput.",
  "DNSSEC validates DNS records and has zero effect on steady-state bulk transfer line speed."
 ]],

/* ==================== 5.5 Tools & Commands (4) ==================== */

["5.5",
 "An office technician needs to locate which specific unlabeled Ethernet cable inside a crowded bundle of 150 drops behind an MDF rack runs back to desk jack 3B-14. Which handheld tool pair solves this fastest?",
 null,
 "Tone generator and inductive probe (fox and hound)",
 [
  "Visual fault locator (VFL) flashing red laser light down the strand",
  "Optical time-domain reflectometer (OTDR) graphing splice loss distances",
  "Inline optical power meter measuring transceiver dBm receive levels"
 ],
 "A tone generator injects an audible modulated electrical signal into the target copper jack (3B-14), while the technician waves an inductive probe across the MDF bundle until the tone rings loudest—identifying the exact unlabeled copper cable in seconds without disconnecting 150 other lines. VFLs, OTDRs, and optical power meters are strictly fiber-optic tools that shine or measure light down glass strands and do nothing on twisted-pair copper drops. Exam tip: find unlabeled copper wire in bundle = toner and probe; find glass fiber break/bend = VFL/OTDR.",
 [
  "A visual fault locator shines visible red laser light down glass fiber cores and does not trace copper Ethernet pairs.",
  "An OTDR measures attenuation and distance to breaks in optical fiber links rather than locating copper drops.",
  "An optical power meter reads dBm light levels from fiber transceivers and cannot detect copper cables."
 ]],

["5.5",
 "During a routine server audit on a Linux bastion host, an engineer runs 'ss -tulpn' and reviews the output in the exhibit. Which finding requires immediate remediation?",
 `=== Linux Bastion Listening Sockets (ss -tulpn) ===
Netid  State   Local Address:Port   Process
tcp    LISTEN  127.0.0.1:5432       users:(("postgres",pid=912))
tcp    LISTEN  10.10.0.5:22         users:(("sshd",pid=440))
tcp    LISTEN  0.0.0.0:23           users:(("telnetd",pid=1184))
udp    LISTEN  10.10.0.5:123        users:(("ntpd",pid=510))`,
 "An unencrypted Telnet daemon (PID 1184) listening on all interfaces (0.0.0.0:23)",
 [
  "PostgreSQL (PID 912) restricted exclusively to local loopback address 127.0.0.1:5432",
  "SSH (PID 440) listening only on the internal management address 10.10.0.5:22",
  "NTP (PID 510) syncing clock timestamps over UDP port 123 on 10.10.0.5"
 ],
 "Inspecting active listening sockets ('ss' or 'netstat') quickly surfaces rogue or legacy services. Here, PostgreSQL is safely bound only to localhost (127.0.0.1), SSH is scoped securely to internal address 10.10.0.5 on port 22, and NTP runs normally on UDP 123. However, 'telnetd' (PID 1184) is actively listening on 0.0.0.0:23—every IP interface on the host—exposing plaintext remote shell access. Disabling the Telnet service and confirming port 23 closes eliminates the exposure. Exam tip: 0.0.0.0 = listening on all interfaces; port 23 = insecure plaintext Telnet.",
 [
  "Binding PostgreSQL to 127.0.0.1 keeps database connections strictly local rather than exposing them externally.",
  "SSH on TCP 22 is the encrypted standard replacement for Telnet and is limited to the internal management IP.",
  "NTP on UDP 123 is normal time synchronization traffic bound to the internal management interface."
 ]],

["5.5",
 "A field crew repairs a broken outdoor fiber trunk spanning 3 kilometers between two buildings. Which TWO diagnostic tools are specifically built for testing, locating, and tracing optical fiber faults?",
 null,
 [
  "Visual fault locator (VFL) sending visible laser light to reveal tight bends, cracked connectors, or close breaks",
  "Optical time-domain reflectometer (OTDR) measuring backscattered light to calculate exact distance to splices or cuts"
 ],
 [
  "Copper wire-map punch-down certifier verifying T568A/T568B pinouts on RJ45 wall jacks",
  "Analog tone generator and inductive probe tracking audible tones across copper patch bundles",
  "Voltage multimeter testing 120 V AC continuity along PDU rack power rails"
 ],
 "Fiber troubleshooting requires light-based instruments matched to the fault range. A visual fault locator (VFL) emits bright visible red laser light down a fiber core so techs see glow leaks at tight bends, cracked patch cords, or mislabeled patch panels right inside the closet. An OTDR fires short pulses down long outdoor spans and times reflections to pinpoint exact splice losses or breaks hundreds or thousands of meters away. Wire-map testers, copper toners, and multimeters test metallic copper/electrical circuits, not glass fiber. Exam tip: short-range visible red light = VFL; exact distance to cut miles away = OTDR.",
 [
  "A wire-map tester validates electrical pin continuity on copper RJ45 Ethernet cables, not glass fiber.",
  "An inductive toner/probe detects electrical tones on copper twisted-pair wiring and cannot trace optical fiber.",
  "A multimeter measures electrical voltage, resistance, and continuity on power wiring rather than optical light."
 ]],

["5.5",
 "A forensic security team needs a guaranteed lossless, full-duplex copy of every frame—including malformed CRC-error frames—crossing a busy 10 Gbps core uplink without placing extra CPU burden on the production switch or dropping frames during traffic spikes. Which capture method meets that requirement?",
 null,
 "Installing a passive hardware network tap inline on the uplink",
 [
  "Configuring a switch SPAN port mirroring both directions onto one overloaded 1 Gbps port",
  "Running periodic SNMPv2c polls every five minutes to pull raw Ethernet frame payloads",
  "Enabling active traceroute loops across the uplink to copy passing packet headers"
 ],
 "A hardware network tap sits passively inline (splitting optical light or bridging copper signals) and copies 100% of full-duplex traffic—including physical-layer CRC errors and runts—directly to the capture appliance with zero switch CPU impact and zero dropped frames. By contrast, switch port mirroring (SPAN) competes with production buffers, drops packets during congestion (especially stuffing bidirectional 10G onto 1G!), and normally strips corrupted CRC frames. SNMP returns counters rather than full frames, and traceroute only probes Layer 3 hops. Exam tip: guaranteed lossless forensics + CRC frames = network tap; quick convenience copy = SPAN.",
 [
  "A SPAN port can drop mirrored frames under load—especially squeezing 10 Gbps duplex onto 1 Gbps—and drops CRC-error frames.",
  "SNMP polls MIB statistics and error counters; it cannot capture full raw Ethernet frame payloads.",
  "Traceroute sends TTL-incremented probe packets to list router hops rather than copying third-party frames."
 ]]

);
