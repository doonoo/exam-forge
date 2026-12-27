/* ===== CompTIA Network+ (N10-009): Additional question bank — Domains 1 & 2 (48 original questions, 4 per objective). ===== */
EXAM.qs.push(

/* ==================== 1.1 OSI Reference Model (4) ==================== */

["1.1",
 "As an incoming Ethernet transmission climbs up the protocol stack on a workstation from the physical medium to the web browser, what is the sequence of data units processed?",
 null,
 "Bits, then frames, then packets, then segments, then application data",
 [
  "Bits, then segments, then packets, then frames, then application data",
  "Bits, then packets, then frames, then segments, then application data",
  "Frames, then bits, then segments, then packets, then application data"
 ],
 "On a receiving host, de-encapsulation works bottom-to-top from Layer 1 through Layer 7. The NIC first reads raw electrical or optical bits at Layer 1, then validates the Layer 2 frame header and FCS trailer. After stripping the frame, the OS inspects the Layer 3 IP packet header, followed by the Layer 4 TCP or UDP segment or datagram, and finally passes the reassembled payload to the Layer 7 application. All the other orders transpose transport, network, or data link stages, which reverses how headers wrap one another. Exam tip: remember 'Please Do Not Throw Sausage Pizza Away'—sending encapsulates down, receiving de-encapsulates up.",
 [
  "Transport segments sit inside network packets, so they cannot be stripped before packets and frames are removed.",
  "Layer 2 frames wrap Layer 3 packets on the wire, so the NIC must process frames before handing packets upward.",
  "Bits are read off the physical medium at Layer 1 before the NIC can delimit a Layer 2 frame boundary."
 ]],

["1.1",
 "A support engineer inspects a decoded capture from a broken API integration shown in the exhibit. Which OSI layer corresponds directly to the specific failure preventing the client from accepting the response?",
 `=== Packet Capture Summary (Client 10.4.2.18 -> API 10.4.8.40) ===
Frame 14: Ethernet II  Src aa:bb:cc:11:22:01  Dst aa:bb:cc:99:88:02  Type 0x0800
Frame 14: IPv4         Src 10.4.2.18  Dst 10.4.8.40  TTL 62  Proto TCP (6)
Frame 15: TCP          SYN/ACK completed  Dst Port 443  Window 64240
Frame 18: TLSv1.3      ServerHello, Certificate (CN=staging.internal.test)
Frame 19: TLSv1.3      Alert (Level: Fatal, Description: Bad Certificate)
                       Host header requested: billing.internal.test`,
 "Layer 6 (Presentation), because certificate formatting and TLS negotiation handle encryption and syntax",
 [
  "Layer 4 (Transport), because the TCP three-way handshake failed to complete before timing out on port 443",
  "Layer 3 (Network), because the TTL counter expired before reaching the destination subnet",
  "Layer 2 (Data Link), because the destination MAC address did not match the gateway"
 ],
 "Examining the capture bottom-up shows Ethernet II forwarding works, IPv4 arrives with plenty of TTL remaining, and TCP finishes its three-way handshake on port 443. The failure occurs inside TLSv1.3 when the server presents a certificate whose common name (staging.internal.test) does not match billing.internal.test, triggering a fatal alert. Within the classic OSI reference model, encryption, TLS handshakes, character encoding, and compression belong to Layer 6 (Presentation). In TCP/IP terminology TLS sits between transport and application, which CompTIA Network+ commonly maps to Layer 6. Exam tip: when TCP completes but TLS, encoding, or decryption breaks, look at Layer 6.",
 [
  "Frame 15 explicitly confirms the TCP SYN/ACK handshake completed successfully on port 443.",
  "TTL is 62, meaning packets traversed only a couple of hops and did not expire in transit.",
  "The Ethernet header successfully delivered frames between the hosts, as shown by the completed TCP replies."
 ]],

["1.1",
 "Which TWO responsibilities belong to the Presentation layer (Layer 6) of the OSI model?",
 null,
 [
  "Translating data between character encodings such as UTF-8 and ASCII",
  "Compressing media streams before handing them to the session layer"
 ],
 [
  "Establishing checkpoints to resume interrupted remote procedure calls",
  "Assigning sequence numbers so out-of-order byte streams reassemble cleanly",
  "Calculating hop-by-hop routing tables across interconnected autonomous systems"
 ],
 "Layer 6 (Presentation) ensures data sent by one system's application layer can be understood by another system's application layer. Classic Layer 6 functions include character encoding translation (ASCII, EBCDIC, UTF-8), data compression/decompression, serialization formatting (JSON, XML, JPEG), and encryption/decryption such as TLS. Checkpointing and dialog synchronization for RPC sessions belong to Layer 5 (Session). Sequence numbers and reliable reassembly belong to Layer 4 (Transport), while routing tables across networks belong to Layer 3 (Network). Exam tip: think of Layer 6 as formatting, compressing, and encrypting—turning raw data into a usable, secure format.",
 [
  "Dialog control and recovery checkpoints during long transfers are Layer 5 (Session) tasks, not Layer 6.",
  "Byte-stream sequence numbering and ordered reassembly are handled by TCP at Layer 4 (Transport).",
  "Building routing tables and exchanging reachability across networks are Layer 3 (Network) responsibilities."
 ]],

["1.1",
 "Remote callers report that a video conferencing app connects reliably and shows participants' names in the lobby, but incoming video stays garbled until both endpoints switch to a different codec profile. At which OSI layer is the issue most likely occurring?",
 null,
 "Layer 6, because mismatched syntax formatting changes how compressed media payloads are decoded",
 [
  "Layer 3, because packets are dropping asymmetrically along the corporate WAN routing path between sites",
  "Layer 2, because VLAN trunk tagging stripped the priority field from the frames",
  "Layer 5, because the conference endpoint dialog closed unexpectedly during codec authentication setup"
 ],
 "Because participants connect, authenticate, and exchange lobby metadata normally, physical connectivity, switching, routing, transport ports, and session setup are all working. The symptom—garbled video resolved purely by changing the codec profile—indicates a syntax or formatting mismatch between how the sender encodes and the receiver decodes the payload. In the OSI model, codecs, compression, encryption, and character formats reside at Layer 6 (Presentation). Asymmetric routing or dropped packets would typically cause freezing, missing lobby messages, or call teardown. A trunk tag mismatch would break connectivity for an entire VLAN rather than one codec setting. Exam tip: codec, encryption, or encoding mismatches point to Layer 6.",
 [
  "Routing asymmetry or packet drops would affect lobby connectivity and control signaling, not just a selectable codec.",
  "Missing or stripped VLAN tags break Layer 2 reachability for the whole segment rather than one media decoder.",
  "If the session dialog terminated during authentication, users could not stay connected in the lobby together."
 ]],

/* ==================== 1.2 Appliances, Applications & Functions (4) ==================== */

["1.2",
 "An e-commerce company places an appliance in front of four internal web servers so visitors connect to a single public IP address while the appliance terminates TLS, hides backend hostnames, and caches static product images. Which device role is described?",
 null,
 "Reverse proxy",
 [
  "Forward proxy",
  "Network-attached storage",
  "Passive intrusion detection sensor"
 ],
 "A reverse proxy stands in front of backend servers on behalf of those servers, receiving client requests from the internet, offloading TLS encryption, caching frequently requested static files, concealing internal server addresses, and often distributing sessions across a server pool. A forward proxy works in the opposite direction: it sits in front of internal users to broker and filter their outbound requests to external websites. NAS appliances provide shared file storage over SMB or NFS. A passive IDS analyzes mirrored traffic out-of-band without sitting inline to terminate TLS or serve cached objects. Exam tip: forward proxy protects/filters outbound clients; reverse proxy fronts inbound servers.",
 [
  "A forward proxy represents internal clients making outbound web requests rather than fronting public-facing web servers.",
  "NAS provides centralized file-level storage over SMB or NFS and does not terminate public TLS web sessions.",
  "A passive IDS receives a copied traffic stream and alerts on threats; it cannot serve cached content or terminate TLS."
 ]],

["1.2",
 "Review the security appliance log excerpt shown in the exhibit. Which appliance is generating these alerts and actively blocking the malformed requests?",
 `=== Security Event Stream ===
2026-04-12 14:22:08Z  ACTION=BLOCK  PROTO=HTTPS(443)  DST=/api/v2/orders
  RULE=OWASP-942100  DETAIL="SQL injection token 'UNION SELECT' in JSON body"
2026-04-12 14:22:11Z  ACTION=BLOCK  PROTO=HTTPS(443)  DST=/search?q=
  RULE=OWASP-941100  DETAIL="Cross-site scripting &lt;script&gt; tag in query string"
2026-04-12 14:22:15Z  ACTION=ALLOW  PROTO=HTTPS(443)  DST=/api/v2/orders`,
 "Web application firewall (WAF)",
 [
  "Layer 4 stateful packet-filtering firewall",
  "Wireless LAN controller (WLC)",
  "Virtual private network concentrator"
 ],
 "The log shows HTTPS traffic on port 443 being inspected down to HTTP URI paths, query parameters, and JSON payloads, matching OWASP Core Rule Set signatures for SQL injection and cross-site scripting (XSS) while permitting legitimate HTTPS requests to the same endpoint. That deep HTTP/HTTPS Layer 7 inspection is the hallmark of a web application firewall (WAF). A Layer 4 stateful firewall filters by IP addresses, ports, and connection state without parsing JSON bodies or query strings. A WLC manages lightweight wireless APs, and a VPN concentrator terminates encrypted remote-access tunnels. Exam tip: SQLi, XSS, and OWASP rules blocking HTTP/S requests = WAF.",
 [
  "A Layer 4 stateful firewall evaluates IPs, ports, and TCP session state; it cannot parse SQL keywords inside JSON bodies.",
  "A wireless LAN controller manages lightweight AP configurations, radio channels, and client roaming.",
  "A VPN concentrator terminates encrypted remote tunnels and does not apply OWASP application-layer attack rules."
 ]],

["1.2",
 "A virtualization team needs high-throughput shared storage where each hypervisor mounts raw logical volumes and manages its own filesystem directly. Which TWO statements accurately describe a storage area network (SAN) built for this workload?",
 null,
 [
  "Servers access shared storage at the block level rather than through file shares",
  "Traffic commonly travels over dedicated Fibre Channel fabrics or iSCSI networks"
 ],
 [
  "Workstations map shared folders natively over standard SMB or NFS exports",
  "Each storage chassis plugs directly into a single host's internal PCIe bus",
  "Edge PoP nodes cache read-only static web objects closer to global visitors"
 ],
 "A SAN provides block-level storage across a dedicated, low-latency storage network—typically Fibre Channel (using HBAs and Fibre Channel switches) or Ethernet running iSCSI or FCoE. Each host sees the presented LUNs as locally attached raw disks and formats them with its own cluster filesystem, which suits hypervisors and high-IOPS databases. Mapping folders over SMB or NFS describes a NAS appliance, not a SAN. Connecting drives exclusively to a single server's bus describes direct-attached storage (DAS). Caching web assets on edge points of presence describes a content delivery network (CDN). Exam tip: block-level + Fibre Channel/iSCSI = SAN; file-level + SMB/NFS = NAS.",
 [
  "File-level folder sharing over SMB or NFS is how a NAS operates, not a block-level SAN.",
  "Storage wired directly into one server without a network fabric is direct-attached storage (DAS).",
  "Global edge caching of static HTTP content describes a content delivery network (CDN)."
 ]],

["1.2",
 "Before migrating a public web portal to a new IP address, an administrator lowers the domain record's DNS TTL value from 24 hours to 300 seconds one day in advance. Why does changing that TTL value matter, and how does it differ from IP TTL?",
 null,
 "DNS TTL controls how long resolvers cache an entry, whereas IP TTL counts router hops before dropping a packet",
 [
  "DNS TTL limits router hops for recursive lookup queries, whereas IP TTL controls how long browsers keep session cookies",
  "DNS TTL sets the TCP retransmission timeout, whereas IP TTL sets how long a web server caches static files",
  "DNS TTL encrypts resolver responses in transit, whereas IP TTL limits the maximum packet payload size"
 ],
 "The acronym TTL appears in two distinct networking contexts on CompTIA Network+. In DNS, TTL is a duration in seconds that tells recursive resolvers and clients how long to cache a record before re-querying the authoritative server; lowering it ahead of a cutover shrinks stale-cache delays. In IPv4 (and Hop Limit in IPv6), TTL is a counter decremented by 1 at each Layer 3 router hop so looping packets are dropped when the value hits 0—which traceroute relies on to map hops. Exam tip: DNS TTL = cache time in seconds; IP TTL = router hop limit.",
 [
  "IP TTL has nothing to do with browser cookies, and DNS TTL measures cache lifetime rather than hop count.",
  "DNS TTL does not govern TCP retransmission timers, and IP TTL does not configure HTTP caching headers.",
  "Record authentication uses DNSSEC rather than DNS TTL, and packet payload limits depend on MTU, not IP TTL."
 ]],

/* ==================== 1.3 Cloud Concepts & Connectivity (4) ==================== */

["1.3",
 "A legacy accounting database cannot be sharded across multiple nodes, so peak month-end reporting forces the cloud team to double the single virtual machine's CPU cores and memory overnight. Which scaling approach is this?",
 null,
 "Vertical scaling, because capacity increases by resizing an individual compute instance",
 [
  "Horizontal scaling, because additional identical instances automatically join a cluster pool",
  "Elastic load balancing, because web traffic spreads across multiple availability zones",
  "Multitenant bursting, because idle neighbors donate excess RAM without reconfiguration"
 ],
 "Vertical scaling (scaling up) adds more compute resources—CPU, RAM, or faster storage—to an existing single instance. It suits monolithic or stateful databases that cannot easily distribute work across clones, though it often has an upper hardware ceiling and can require a reboot. Horizontal scaling (scaling out) adds or removes multiple identical instances behind a load balancer, which works well for stateless web tiers. Elastic load balancing distributes traffic rather than enlarging one node, and multitenancy keeps customer workloads isolated rather than sharing neighbor RAM on demand. Exam tip: bigger box = vertical (scale up); more boxes = horizontal (scale out).",
 [
  "Horizontal scaling adds more instances side by side rather than upgrading CPU and memory on a single VM.",
  "Load balancing distributes client requests across existing servers; it does not double one VM's CPU or RAM.",
  "Cloud hypervisors strictly isolate tenants; one customer cannot borrow RAM dynamically from another tenant's VM."
 ]],

["1.3",
 "An engineer deploys a public web server in a cloud VPC. Clients report connection timeouts when browsing to port 443, even though the web service is running and accepts local requests. Review the exhibit to determine the MOST likely cause.",
 `=== VPC Subnet Configuration (Web Tier: 10.20.1.0/24) ===
Route Table:
  10.20.0.0/16  ->  local
  0.0.0.0/0     ->  igw-0a9f22b1 (Internet Gateway)

Security Group (sg-web, stateful):
  Inbound:  TCP 443   Source 0.0.0.0/0   ALLOW
  Outbound: ALL       Dest   0.0.0.0/0   ALLOW

Network ACL (nacl-pub, stateless):
  Rule 100  Inbound   TCP 443   Source 0.0.0.0/0   ALLOW
  Rule 100  Outbound  TCP 443   Dest   0.0.0.0/0   ALLOW
  Rule *    Both      ALL       ALL                DENY`,
 "The stateless network ACL blocks outbound reply packets heading to clients' ephemeral ports",
 [
  "The route table needs a NAT gateway entry instead of an internet gateway for inbound HTTPS",
  "The stateful security group must add an explicit inbound rule allowing ephemeral return traffic",
  "The web instance needs a private peering link to reach the internet gateway in its own VPC"
 ],
 "Security groups are stateful: once inbound TCP 443 is permitted, the return packet to the client's high ephemeral port (such as TCP 1024–65535) is automatically allowed. Network ACLs, however, are stateless and inspect every packet in both directions independently. Here, Rule 100 outbound permits only destination port 443—not the client's random ephemeral destination port—so reply traffic hits the implicit deny rule and times out. Fixing nacl-pub requires allowing outbound TCP ephemeral ports (1024–65535). The internet gateway route is already correct for a public subnet. Exam tip: stateful SG = auto-return; stateless NACL = always allow return ephemeral ports.",
 [
  "Public-facing servers accepting inbound connections use an internet gateway; NAT gateways are for outbound-only private subnets.",
  "A stateful security group automatically permits return traffic for allowed inbound sessions, and return traffic is outbound anyway.",
  "Subnets within a VPC reach their attached internet gateway directly via the route table without needing VPC peering."
 ]],

["1.3",
 "A hospital network keeps electronic medical record databases in its on-premises data center to meet local data residency rules while running burst analytics jobs on a public cloud platform connected via encrypted tunnels. Which TWO statements accurately describe this hybrid architecture?",
 null,
 [
  "Private on-premises infrastructure and public cloud services operate together as one integrated environment",
  "Connectivity between environments commonly relies on site-to-site IPsec VPN or dedicated private links"
 ],
 [
  "All virtual machines share no hypervisor isolation because workloads span multiple deployment models",
  "Every application tier must be rewritten as software-as-a-service before spanning both environments",
  "Users access public cloud resources strictly through unencrypted internet routing without authentication"
 ],
 "A hybrid cloud combines at least one private/on-premises infrastructure with one or more public cloud platforms, letting organizations keep regulated or latency-sensitive data locally while taking advantage of elastic cloud compute. The two environments integrate over encrypted site-to-site IPsec VPNs or dedicated carrier circuits such as Direct Connect or ExpressRoute. Hypervisor isolation and multitenancy safeguards remain enforced, existing IaaS/PaaS workloads can run without full SaaS rewrites, and cross-site traffic stays encrypted and authenticated. Exam tip: regulated data stays home + burst compute in cloud = hybrid cloud.",
 [
  "Combining private and public environments does not remove hypervisor isolation between tenant virtual machines.",
  "Hybrid deployments frequently run standard VMs, containers, and databases without rewriting them into SaaS apps.",
  "Sending medical or corporate traffic unencrypted over the public internet violates standard security and compliance rules."
 ]],

["1.3",
 "A development team subscribes to a managed relational database service in the public cloud. The vendor handles server hardware, operating system patching, engine upgrades, and automated failover, while the developers manage schemas, indexes, and SQL queries. Which cloud service model is this?",
 null,
 "PaaS, because the provider runs the OS and middleware while customers deploy data and application logic",
 [
  "IaaS, because the customer installs, patches, backs up, and hardens the guest operating system on raw VMs",
  "SaaS, because end users consume a finished browser application without managing schemas or code",
  "NFV, because virtual switches replace dedicated branch routers inside the provider's core racks"
 ],
 "Under Platform as a Service (PaaS), the cloud provider manages physical infrastructure, virtualization, operating systems, patching, backups, and runtime engines, freeing customers to focus on application code, database schemas, and queries. Under Infrastructure as a Service (IaaS), customers take responsibility for guest OS patching and installed software. Software as a Service (SaaS) delivers a complete, ready-to-use product—such as webmail or CRM—leaving customers only user administration and data. Network Functions Virtualization (NFV) virtualizes network appliances like firewalls and routers rather than delivering managed database platforms. Exam tip: manage OS = IaaS; manage code/schema = PaaS; just log in and use = SaaS.",
 [
  "IaaS leaves operating system patching and database engine administration to the customer rather than the cloud vendor.",
  "SaaS provides a finished end-user application where customers do not build schemas, tune indexes, or run custom code.",
  "NFV replaces dedicated hardware network appliances with software VMs; it is not a database service model."
 ]],

/* ==================== 1.4 Ports, Protocols & Traffic Types (4) ==================== */

["1.4",
 "During an all-hands meeting, a single video encoder transmits one stream to destination address 239.10.20.30 so only lobby displays and conference rooms that subscribed via IGMP receive the frames. Which traffic transmission type is being used?",
 null,
 "Multicast, delivering one source stream selectively to hosts joined to a group",
 [
  "Broadcast, delivering one source stream identically to every host on the subnet",
  "Anycast, routing each viewer to the nearest geographically cloned encoder node",
  "Unicast, transmitting one separate point-to-point copy for every subscribed screen"
 ],
 "Multicast sends a single stream to a Class D IPv4 group address (224.0.0.0–239.255.255.255), conserving bandwidth on links with many receivers. Hosts signal interest by joining the group via IGMP (IPv4) or MLD (IPv6), and multicast-aware switches forward frames only toward subscribed ports. Broadcast reaches every device in the local broadcast domain (255.255.255.255 or subnet broadcast) and does not cross routers. Anycast assigns one IP to multiple locations so routing sends each client to the closest instance. Unicast builds separate one-to-one streams per receiver. Exam tip: 224.0.0.0/4 + IGMP = multicast.",
 [
  "Broadcast targets all hosts in a single Layer 2 domain rather than only IGMP-subscribed receivers across VLANs.",
  "Anycast sends a client's traffic to the single closest node sharing an IP, typically for DNS or CDNs, not group streams.",
  "Unicast duplicates the video stream separately for each viewer, which wastes bandwidth compared with multicast."
 ]],

["1.4",
 "A site-to-site IPsec VPN tunnel works directly between two static public routers, but fails right after a branch office is moved behind a carrier-grade NAT gateway. Review the tunnel profile in the exhibit to identify why traffic breaks.",
 `=== Branch Tunnel Configuration ===
Phase 1: IKEv1/v2   UDP 500 -> UDP 4500 (NAT-T detected)
Phase 2: IPsec Protocol 51 (AH - Authentication Header)
         Transform: HMAC-SHA256 | Mode: Tunnel
         Encryption: NONE
Result:  Packets dropped after carrier NAT rewrites source IP`,
 "AH authenticates the outer IP header, so NAT address rewriting invalidates the integrity check",
 [
  "UDP 4500 blocks Phase 1 negotiation whenever payload encryption is disabled across the branch tunnel",
  "IKE requires TCP port 500 rather than UDP port 500 when traversing a NAT gateway",
  "NAT gateways drop all IPsec tunnels unless GRE encapsulation replaces Phase 2 first"
 ],
 "Authentication Header (AH, IP protocol 51) provides integrity and authentication across the entire packet—including immutable fields of the outer IP header. When a NAT device modifies the source or destination IP address (or port), the AH hash no longer matches and the receiver discards the packet. Encapsulating Security Payload (ESP, IP protocol 50) does not cover the outer IP header in its integrity check and works seamlessly with UDP 4500 NAT-Traversal (NAT-T), while also encrypting the payload. Exam tip: AH = auth/integrity only + breaks through NAT; ESP = encryption + NAT-friendly with UDP 4500.",
 [
  "UDP 4500 enables NAT-T encapsulation for ESP traffic; it does not block negotiation because encryption is off.",
  "IKE always uses UDP 500 (and UDP 4500 for NAT-T), never TCP 500.",
  "Standard IPsec tunnels using ESP traverse NAT natively via UDP 4500 without requiring GRE."
 ]],

["1.4",
 "A compliance audit flags branch servers for transmitting automated cron alert emails over plaintext SMTP port 25 and allowing remote shell access over Telnet port 23. Which TWO replacement ports should the firewall permit to enforce encrypted equivalents?",
 null,
 [
  "TCP 22 for SSH remote command-line administration",
  "TCP 587 for SMTPS authenticated mail submission"
 ],
 [
  "UDP 69 for TFTP unauthenticated file transfers",
  "TCP 80 for HTTP web administration consoles",
  "UDP 161 for unencrypted SNMPv2c polling queries"
 ],
 "Replacing Telnet (TCP 23) with SSH (TCP 22) encrypts remote command-line management and also supports SFTP over the same port. Replacing legacy plaintext SMTP relay (TCP 25) for client/script alert submission with SMTPS/STARTTLS submission on TCP 587 aligns with the CompTIA Network+ N10-009 port table and ensures credentials and message bodies travel encrypted. TFTP (UDP 69) has no authentication or encryption, HTTP (TCP 80) sends web traffic in plaintext, and SNMPv2c (UDP 161) relies on plaintext community strings. Exam tip: Telnet 23 → SSH 22; SMTP submission → 587.",
 [
  "TFTP over UDP 69 is unencrypted and unauthenticated, making it unsuitable as a secure replacement.",
  "HTTP over TCP 80 transmits administrative credentials and pages in plaintext; HTTPS uses TCP 443.",
  "SNMPv2c over UDP 161 sends plaintext community strings and is for monitoring rather than mail or shell access."
 ]],

["1.4",
 "A workstation tries to send 1500-byte packets with the Don't Fragment (DF) bit set across an IPsec VPN tunnel whose effective MTU is 1400 bytes. Which ICMP control message notifies the sender to reduce its packet size?",
 null,
 "ICMP Destination Unreachable — Fragmentation Needed (Type 3, Code 4)",
 [
  "ICMP Time Exceeded in Transit — Hop Limit Reached (Type 11, Code 0)",
  "ICMP Echo Reply (Type 0, Code 0)",
  "ICMP Redirect Message (Type 5, Code 1)"
 ],
 "Path MTU Discovery (PMTUD) depends on routers returning ICMP Type 3, Code 4 (Destination Unreachable: Fragmentation Needed and DF Set) whenever a packet exceeds the next hop's MTU and cannot be fragmented. If an over-zealous firewall blocks all ICMP traffic, the sender never learns to shrink its packets, causing small pings and handshakes to succeed while large uploads hang (a 'black hole MTU' condition). Type 11 indicates TTL reached 0, Type 0 answers ping requests, and Type 5 tells hosts a better local gateway exists. Exam tip: blocking ICMP breaks both ping and PMTUD (Type 3, Code 4).",
 [
  "Type 11 (Time Exceeded) reports that a packet's TTL hit zero—commonly seen in traceroute—not an MTU limit.",
  "Type 0 (Echo Reply) is simply the response packet generated when answering a ping Echo Request.",
  "Type 5 (Redirect) informs a host to use a different local router for a specific destination prefix."
 ]],

/* ==================== 1.5 Transmission Media & Transceivers (4) ==================== */

["1.5",
 "During a closet refresh, a technician replaces old multimode patch panels fitted with round bayonet twist-lock fiber connectors to match modern 10G SFP+ transceivers. Which connector change is taking place?",
 null,
 "Migrating from ST connectors to LC duplex connectors",
 [
  "Migrating from SC connectors to RJ11 modular connectors",
  "Migrating from BNC connectors to F-type coax connectors",
  "Migrating from MPO connectors to RJ45 copper connectors"
 ],
 "Legacy ST (Straight Tip) fiber connectors use a round metal barrel with a bayonet twist-lock ring, reminiscent of BNC coax. Modern SFP and SFP+ optical transceivers almost universally use small-form-factor LC (Lucent Connector) duplex connectors with a push-in latching tab—half the width of SC connectors, enabling high port density. SC uses a square push-pull body, RJ11 carries analog telephone copper pairs, BNC and F-type are coaxial connectors, and MPO holds 12+ fibers for parallel 40/100G optics. Exam tip: ST = twist-lock round fiber; SC = square push-pull; LC = tiny tab for SFP/SFP+.",
 [
  "SC is a square push-pull fiber connector, and RJ11 is a small copper phone plug incompatible with SFP+ optics.",
  "BNC and F-type are both coaxial copper connectors rather than fiber-optic connectors used on SFP+ ports.",
  "MPO handles multi-fiber parallel optics (40G/100G), and RJ45 is for twisted-pair Ethernet, not optical transceivers."
 ]],

["1.5",
 "A data center engineer opens a spare parts bin containing four transceivers. Review the specification sheet in the exhibit. Which transceiver should be installed for a 6 km campus backbone link over yellow OS2 fiber?",
 `=== Spare Transceiver Inventory ===
Module A: SFP+   850 nm   OM4 MMF    Max 400 m    LC Duplex   Cyan pull-tab
Module B: SFP+   1310 nm  OS2 SMF    Max 10 km    LC Duplex   Blue pull-tab
Module C: QSFP28 850 nm   OM4 MMF    Max 100 m    MPO-12      Beige pull-tab
Module D: SFP+   Copper   Cat 6a     Max 30 m     RJ45        Metal bail`,
 "Module B, because 1310 nm single-mode optics reach up to 10 km over OS2 fiber",
 [
  "Module A, because 850 nm multimode optics handle 6 km runs cleanly with LC duplex",
  "Module C, because MPO-12 parallel optics automatically adapt down to duplex OS2 fiber",
  "Module D, because Cat 6a RJ45 SFP+ modules bridge multi-kilometer campus links cheaply"
 ],
 "Yellow OS2 jacket denotes single-mode fiber (SMF), designed for long-distance laser transmissions such as 1310 nm (LR) or 1550 nm (ER/ZR). Module B (10GBASE-LR, 1310 nm, SMF, 10 km) comfortably covers the 6 km span with matching LC duplex connectors. Module A (SR, 850 nm) is short-range multimode capped around 300–400 m on OM4 and cannot match SMF core size. Module C is parallel multimode MPO-12 capped at 100 m, and Module D is copper RJ45 capped at 30 m (well under 6 km). Exam tip: yellow = SMF (LR, 1310 nm, km scale); aqua = OM3/OM4 MMF (SR, 850 nm, hundreds of meters).",
 [
  "Module A is a short-range 850 nm multimode transceiver limited to 400 m and mismatched with yellow OS2 SMF.",
  "Module C uses 12-fiber multimode MPO connectors and supports only 100 m; it cannot connect to duplex SMF.",
  "Module D is a 10GBASE-T copper SFP+ module restricted to about 30 m over Cat 6a, far short of 6 km."
 ]],

["1.5",
 "An architect selects single-mode fiber (SMF) instead of multimode fiber (MMF) for an outdoor fiber ring spanning multiple buildings across an industrial park. Which TWO technical advantages justify choosing SMF?",
 null,
 [
  "Significantly longer maximum link distances measured in kilometers rather than hundreds of meters",
  "Lower modal dispersion because a laser drives light down a narrow 9-micron core"
 ],
 [
  "Lower optical transceiver hardware cost compared with short-range LED multimode optics",
  "Full backward compatibility with passive RJ45 patch panels and standard copper crimpers",
  "Ability to carry high-wattage PoE++ DC power alongside optical data signals"
 ],
 "Single-mode fiber features a tiny ~9 µm core driven by a focused laser, letting a single light path travel with minimal modal dispersion and low attenuation over kilometers to tens of kilometers—ideal for campus backbones and carrier WAN rings. Multimode fiber uses a wider core (50 or 62.5 µm) with cheaper LED/VCSEL optics, which suffer greater modal dispersion and limit reach to a few hundred meters at 10 Gbps. Fiber never terminates on RJ45 copper blocks and is non-conductive glass, so it cannot carry PoE DC power. Exam tip: SMF = narrow core, laser, long distance; MMF = wide core, cheaper optics, short runs.",
 [
  "Single-mode laser transceivers generally cost more than short-range multimode optical modules.",
  "Fiber uses SC, LC, ST, or MPO optical terminations and cannot be crimped into copper RJ45 plugs.",
  "Glass fiber cables are electrically non-conductive and cannot carry PoE direct-current power to edge gear."
 ]],

["1.5",
 "At a warehouse demarcation point, a technician connects a legacy analog fax machine to a wall jack, a cable modem to the ISP drop, and an IP camera to a switch patch panel. Which connector trio matches those three connections in order?",
 null,
 "RJ11 for the fax, F-type coax for the cable modem, and RJ45 for the IP camera",
 [
  "RJ45 for the fax, BNC coax for the cable modem, and RJ11 for the IP camera",
  "RJ11 for the fax, LC fiber for the cable modem, and F-type coax for the IP camera",
  "ST fiber for the fax, F-type coax for the cable modem, and BNC coax for the IP camera"
 ],
 "Analog telephone/fax POTS lines use narrower RJ11 modular plugs (6P2C/6P4C). Broadband cable modems connect to RG-6 coaxial drops using threaded F-type connectors that screw on firmly. Twisted-pair Ethernet links such as IP cameras (often powered via PoE) use 8-pin RJ45 (8P8C) connectors. BNC is a twist-lock coax connector used in legacy video/RF gear rather than modern cable modems, and ST/LC are optical fiber connectors. Exam tip: phone/fax = RJ11; Ethernet = RJ45; cable modem coax = threaded F-type; legacy twist-lock coax = BNC.",
 [
  "Analog fax lines use narrower RJ11 jacks, IP cameras use RJ45 Ethernet, and cable modems use threaded F-type coax.",
  "Broadband cable modems use F-type coaxial drops rather than LC fiber, and IP cameras require RJ45 Ethernet.",
  "Fax machines do not use ST fiber optics, and modern PoE IP cameras use RJ45 twisted pair rather than BNC coax."
 ]],

/* ==================== 1.6 Topologies, Architectures & Types (4) ==================== */

["1.6",
 "A financial firm interconnects six regional data centers in a full-mesh topology so any site can communicate directly with every other site. Later, a seventh data center is added to the full mesh. How many total links exist before and after the expansion?",
 null,
 "15 links before adding the site, and 21 links after",
 [
  "12 links before adding the site, and 14 links after",
  "30 links before adding the site, and 42 links after",
  "18 links before adding the site, and 24 links after"
 ],
 "A full-mesh topology links every node directly to every other node, calculated with the formula n(n − 1) / 2 where n is the number of nodes. For 6 sites: 6 × 5 / 2 = 15 bidirectional links. Adding a 7th site requires connecting it directly to each of the 6 existing sites (+6 links): 7 × 6 / 2 = 21 links total. The formula divides by 2 so links between A↔B and B↔A are not double-counted (which yields the 30/42 distractor). Exam tip: memorize n(n−1)/2—4→6, 5→10, 6→15, 7→21, 8→28.",
 [
  "Multiplying n × 2 does not produce full-mesh connectivity; each new site must wire to all existing peers.",
  "30 and 42 forget to divide by 2, counting every bidirectional link between two sites twice.",
  "18 and 24 do not follow the n(n − 1) / 2 link formula for full-mesh redundancy."
 ]],

["1.6",
 "Examine the campus network diagram in the exhibit. Which LAN architecture design is depicted?",
 `             [ Internet / WAN Edge Router ]
                       |         |
         +-------------+         +-------------+
         |                                     |
  [ Core/Dist SW-A ] ==== LACP ==== [ Core/Dist SW-B ]
     |   |     |                       |     |   |
     |   |     +-------+       +-------+     |   |
     |   +---+         |       |         +---+   |
  [Acc-1] [Acc-2]   [Acc-3] [Acc-4]   [Acc-5] [Acc-6]`,
 "Collapsed core (two-tier) architecture",
 [
  "Traditional three-tier campus architecture",
  "Data center spine-and-leaf Clos fabric",
  "Wide-area hub-and-spoke star topology"
 ],
 "A collapsed core (two-tier) design merges the distribution and core layers into a single redundant pair of high-capacity Layer 3 switches (Core/Dist SW-A and SW-B) with access switches dual-homed directly to both. This saves hardware cost, rack space, and power in small-to-medium buildings that do not need a separate high-speed core tier aggregating dozens of buildings. A three-tier design separates core, distribution, and access switches. A spine-and-leaf fabric puts servers directly on leaves with zero leaf-to-leaf links and typically 3+ spines, while hub-and-spoke describes branch WAN sites homing to HQ. Exam tip: two switch layers (combined core+distribution + access) = collapsed core.",
 [
  "A traditional three-tier campus separates dedicated distribution switches between the core and access tiers.",
  "A spine-and-leaf data center fabric connects servers to leaf switches with multiple non-blocking spines above.",
  "Hub-and-spoke describes remote WAN branches routing back through a central headquarters node."
 ]],

["1.6",
 "A cloud provider deploys a modern data center fabric to support heavy east-west virtualization traffic between storage and compute racks. Which TWO properties define a spine-and-leaf topology?",
 null,
 [
  "Every leaf switch connects directly to every spine switch for equal-cost paths",
  "Server-to-server traffic experiences a consistent, predictable hop count across the fabric"
 ],
 [
  "Leaf switches connect horizontally to adjacent leaves to bypass spine congestion",
  "Access switches cascade three layers deep beneath a single root STP bridge",
  "All traffic enters through a central hub router using static default routes only"
 ],
 "In a spine-and-leaf (Clos) data center fabric, leaf switches connect end devices (compute and storage servers), and every leaf uplinks to every spine switch—creating predictable latency (typically leaf→spine→leaf, two hops) for heavy east-west traffic. Layer 3 ECMP spreads load across all spines without relying on Spanning Tree to block redundant links. Leaf switches never interconnect directly to other leaves, and spine switches never connect directly to each other. Cascading switches beneath a single STP root describes legacy hierarchical LANs rather than modern fabrics. Exam tip: every leaf touches every spine, never leaf-to-leaf.",
 [
  "Leaf-to-leaf links are prohibited in a pure spine-and-leaf fabric; traffic always traverses a spine switch.",
  "Deep cascading beneath a single Spanning Tree root describes legacy LANs with blocked redundant paths.",
  "A central hub router with static routes is a hub-and-spoke WAN model, not a non-blocking data center fabric."
 ]],

["1.6",
 "A retail company links 25 small storefronts back to headquarters over broadband VPNs in a star pattern, while connecting its three regional fulfillment warehouses to one another with direct private fiber links in a full mesh. How is the overall WAN architecture classified?",
 null,
 "Hybrid topology, combining hub-and-spoke branch access with a meshed core",
 [
  "Pure bus topology, sharing a single coaxial backbone segment across all stores",
  "Ring topology, circulating tokens sequentially around all 28 company locations",
  "Ad hoc topology, letting storefronts relay customer data peer-to-peer without infrastructure"
 ],
 "Real-world enterprise networks rarely follow a single textbook geometry everywhere. Here, the company combines two distinct topologies—hub-and-spoke (star) for low-cost storefront sites needing only HQ connectivity, and full mesh among the three high-availability warehouses needing direct low-latency failover—creating a hybrid topology. Pure bus topologies use a single shared backbone cable with terminators, ring topologies daisy-chain nodes in a closed loop, and ad hoc refers to infrastructure-less peer-to-peer wireless links between nearby devices. Exam tip: mixing two or more topologies (e.g., star + mesh) = hybrid.",
 [
  "A bus topology shares one linear coaxial trunk and is obsolete for modern multi-site retail WANs.",
  "A ring topology loops each node to exactly two neighbors; nothing here forms a single sequential loop.",
  "Ad hoc describes temporary infrastructure-less wireless peer links, not enterprise VPNs and private fiber."
 ]],

/* ==================== 1.7 IPv4 Addressing & Subnetting (4) ==================== */

["1.7",
 "Using VLSM on the allocated block 172.16.40.0/22, an engineer assigns subnets from largest to smallest: Sales (250 hosts), Support (110 hosts), Engineering (55 hosts), and Lab (12 hosts). What is the network address and prefix of the Engineering subnet?",
 null,
 "172.16.41.128/26",
 [
  "172.16.41.0/26",
  "172.16.41.192/26",
  "172.16.40.128/26"
 ],
 "Start with 172.16.40.0/22 (covering 172.16.40.0 through 172.16.43.255) and allocate largest first to keep boundaries aligned. Sales needs 250 usable hosts → /24 (254 usable): 172.16.40.0/24 (ending .40.255). Support needs 110 usable hosts → /25 (126 usable): 172.16.41.0/25 (ending .41.127). Engineering needs 55 usable hosts → /26 (62 usable, 64 total addresses): starting immediately after .41.127 gives 172.16.41.128/26 (usable .129–.190, broadcast .191). The Lab (12 hosts, /28) then starts at 172.16.41.192/28. Exam tip: always double-check host counts + 2 (network and broadcast) and pack largest-to-smallest.",
 [
  "172.16.41.0 is already occupied by the Support /25 subnet (172.16.41.0–172.16.41.127).",
  "172.16.41.192 is where the next block begins after Engineering's /26 ends at 172.16.41.191 (assigned to Lab /28).",
  "172.16.40.128 falls inside the Sales /24 subnet (172.16.40.0–172.16.40.255) and cannot be reused."
 ]],

["1.7",
 "A newly imaged kiosk can communicate with printers sitting on the same VLAN switch, but cannot reach the internet or any remote branch office. Review the kiosk's configuration in the exhibit to identify the fault.",
 `=== Kiosk Network Configuration ===
IPv4 Address:      192.168.18.130
Subnet Mask:       255.255.255.192   (/26)
Default Gateway:   192.168.18.126
DNS Server:        10.1.0.53`,
 "The configured default gateway lies outside the kiosk's /26 subnet",
 [
  "The kiosk IP address is actually the network ID of its /26 subnet",
  "The kiosk IP address falls inside the reserved APIPA link-local range",
  "The subnet mask 255.255.255.192 leaves zero usable host addresses"
 ],
 "A mask of 255.255.255.192 (/26) creates increments of 64 addresses: .0–.63, .64–.127, .128–.191, and .192–.255. The kiosk IP 192.168.18.130 sits in the 192.168.18.128/26 subnet (usable hosts .129 through .190). However, its default gateway 192.168.18.126 sits in the previous subnet (192.168.18.64/26, usable .65–.126), so the kiosk cannot ARP for its router—explaining why local VLAN traffic works while routed remote traffic fails. Exam tip: a PC's default gateway MUST always sit in the exact same subnet as its IP address.",
 [
  "192.168.18.128 is the network ID; .130 is a valid usable host address inside 192.168.18.128/26.",
  "APIPA uses 169.254.0.0/16, whereas 192.168.18.130 is a standard RFC 1918 private Class C-space address.",
  "A /26 subnet provides 64 total addresses minus 2 (network and broadcast), leaving 62 usable host addresses."
 ]],

["1.7",
 "While auditing firewall logs, an analyst spots packets using destination addresses inside 224.0.0.0/4 alongside source addresses from 169.254.0.0/16. How are those two IPv4 ranges categorized?",
 null,
 "224.0.0.0/4 is Class D multicast space, and 169.254.0.0/16 is APIPA link-local addressing",
 [
  "224.0.0.0/4 is Class E experimental space, and 169.254.0.0/16 is RFC 1918 internal private space",
  "224.0.0.0/4 is loopback testing space, and 169.254.0.0/16 is public internet space",
  "224.0.0.0/4 is Class C unicast space, and 169.254.0.0/16 is carrier-grade NAT space"
 ],
 "Recognizing special-use IPv4 blocks immediately speeds up packet-capture and firewall triage. Class D (224.0.0.0–239.255.255.255, /4) is reserved for multicast groups such as OSPF (224.0.0.5/6) and IPTV streams. Link-local APIPA (169.254.0.0/16) is self-assigned by hosts that fail to receive a DHCP lease; it is non-routable. For comparison: loopback is 127.0.0.0/8, Class E experimental is 240.0.0.0/4, RFC 1918 private ranges are 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16, and carrier-grade NAT is 100.64.0.0/10. Exam tip: 169.254 = DHCP failure; 224–239 = multicast.",
 [
  "Class E experimental space starts at 240.0.0.0/4, and RFC 1918 private space does not include 169.254.0.0/16.",
  "Loopback uses 127.0.0.0/8, and 169.254.0.0/16 is non-routable link-local rather than public internet space.",
  "Class C unicast ends at 223.255.255.255, and carrier-grade NAT (RFC 6598) occupies 100.64.0.0/10."
 ]],

["1.7",
 "A core router advertises the four contiguous branch prefixes shown in the exhibit. Which single summarized CIDR route represents all four networks accurately without advertising extra unassigned space?",
 `=== Branch Router Advertised Prefixes ===
10.44.0.0/24
10.44.1.0/24
10.44.2.0/24
10.44.3.0/24`,
 "10.44.0.0/22",
 [
  "10.44.0.0/21",
  "10.44.0.0/23",
  "10.44.0.0/20"
 ],
 "Route summarization (supernetting) combines contiguous power-of-two blocks into a single shorter prefix. Four /24 networks require borrowing 2 bits left from the /24 mask (2² = 4), producing a /22 mask (255.255.252.0). Checking binary alignment on the third octet: 0 = 00000000, 1 = 00000001, 2 = 00000010, 3 = 00000011—the first 6 bits of the third octet (plus 16 bits from 10.44) match identically, giving 10.44.0.0/22 covering exactly 10.44.0.0–10.44.3.255. /23 covers only two /24s, while /21 (eight) and /20 (sixteen) over-advertise extra space. Exam tip: 4 contiguous /24s aligned on a multiple of 4 = /22.",
 [
  "A /21 prefix summarizes eight /24 networks (10.44.0.0–10.44.7.255), advertising four extra unassigned subnets.",
  "A /23 prefix covers only two /24 networks (10.44.0.0–10.44.1.255), leaving out 10.44.2.0/24 and 10.44.3.0/24.",
  "A /20 prefix summarizes sixteen /24 networks (10.44.0.0–10.44.15.255), which is four times too large."
 ]],

/* ==================== 1.8 Modern Environments (4) ==================== */

["1.8",
 "An operations team manages router baselines with Ansible playbooks committed to a Git repository. One night, an engineer logs into a branch router manually via SSH and alters an ACL rule. When the automated playbook runs in diff mode the next morning, what does it detect and correct?",
 null,
 "Configuration drift, reconciling the router back to the version-controlled source of truth",
 [
  "Overlay encapsulation failure, rebuilding the VXLAN tunnel endpoints on the branch router",
  "Split-brain routing, forcing an immediate BGP autonomous system number reset across branches",
  "Certificate revocation delay, pushing fresh self-signed PKI keys over unencrypted Telnet"
 ],
 "Infrastructure as Code (IaC) treats network configurations like software stored in source control (Git) with branching, peer review, and automated deployment. When someone makes an out-of-process manual edit directly on a device, the live running state diverges from the declared Git template—a condition called configuration drift. Running the idempotent playbook in check/diff mode identifies the mismatch, and applying it restores consistency with the approved baseline. Nothing in this scenario involves VXLAN tunnels, BGP AS resets, or Telnet PKI pushes. Exam tip: manual CLI edits breaking IaC parity = configuration drift.",
 [
  "VXLAN tunnels carry Layer 2 overlays over Layer 3 networks; an ACL edit mismatch is not an overlay failure.",
  "A manual ACL edit does not cause a BGP autonomous system conflict or split-brain routing reset.",
  "IaC automation checks configuration compliance and avoids pushing keys over insecure protocols like Telnet."
 ]],

["1.8",
 "An IPv6-only mobile carrier network must let subscribers reach legacy IPv4-only web servers. Review the translation packet header shown in the exhibit. Which IPv6 transition technology is in use?",
 `=== Subscriber to Gateway Translation Trace ===
Client (IPv6-only):  2001:db8:cafe:12::44
DNS64 Synth Reply:   64:ff9b::c633:6419   (embeds 198.51.100.25)
Destination Server:  198.51.100.25        (IPv4-only web host)
Gateway Action:      Translates IPv6 header <-> IPv4 header`,
 "NAT64 paired with DNS64 using the well-known prefix 64:ff9b::/96",
 [
  "Dual-stack operation assigning native IPv4 and IPv6 addresses to every client",
  "6to4 tunneling encapsulating native IPv4 packets inside untouched IPv6 frames",
  "VXLAN bridging extending a single Layer 2 VLAN across routed WAN backbones"
 ],
 "NAT64 translates between IPv6-only clients and IPv4-only servers by embedding the 32-bit IPv4 destination address inside the last 32 bits of the well-known NAT64 prefix 64:ff9b::/96 (here, c6.33.64.19 hex = 198.51.100.25 decimal). DNS64 synthesizes AAAA records pointing to that 64:ff9b:: prefix whenever a requested domain only publishes an A record. Dual-stack runs both protocols natively on every endpoint without translating headers. Tunneling wraps one protocol inside another rather than rewriting headers, and VXLAN extends Layer 2 frames over Layer 3 UDP 4789. Exam tip: see 64:ff9b::/96 = NAT64.",
 [
  "The exhibit specifies an IPv6-only client and an IPv4-only server; dual-stack requires both addresses on endpoints.",
  "Tunneling encapsulates packets unmodified end-to-end rather than translating IPv6 headers into IPv4 headers.",
  "VXLAN encapsulates Ethernet Layer 2 frames in UDP 4789 for data center interconnects, not IPv6-to-IPv4 translation."
 ]],

["1.8",
 "An enterprise moves away from backhauling branch internet traffic to a central headquarters firewall and instead adopts a cloud-delivered SASE framework. Which TWO capabilities are combined within SASE?",
 null,
 [
  "SD-WAN connectivity steering branch traffic dynamically across broadband, LTE, and MPLS links",
  "Cloud-delivered Security Service Edge (SSE) controls such as ZTNA, SWG, and CASB"
 ],
 [
  "Dedicated chassis-based hardware load balancers installed exclusively inside each branch IDF",
  "Legacy hub-and-spoke Frame Relay circuits replacing encrypted internet transport",
  "Flat unsegmented VLANs allowing branch guest devices direct access to headquarters servers"
 ],
 "Secure Access Service Edge (SASE) converges software-defined WAN networking (SD-WAN) with cloud-delivered security services—collectively called Security Service Edge (SSE), which encompasses secure web gateway (SWG), cloud access security broker (CASB), zero-trust network access (ZTNA), and firewall-as-a-service (FWaaS). Together, branches and remote workers connect directly to nearby cloud edge points of presence with consistent policy enforcement. Installing dedicated heavy hardware at every branch, reverting to legacy Frame Relay, or flattening VLANs contradicts SASE's cloud-native zero-trust model. Exam tip: SASE = SD-WAN + SSE (cloud security).",
 [
  "SASE shifts inspection and policy enforcement to cloud edge services rather than stacking chassis appliances in every branch.",
  "Legacy Frame Relay circuits are deprecated WAN technologies replaced by SD-WAN over broadband, MPLS, or cellular.",
  "SASE enforces Zero Trust segmentation rather than exposing headquarters resources over flat unsegmented VLANs."
 ]],

["1.8",
 "In a software-defined networking (SDN) campus architecture, an orchestration dashboard asks the central controller to isolate a compromised endpoint, and the controller subsequently pushes flow-table rules down to affected switches. Which interface types perform those two communications in order?",
 null,
 "Northbound API from app to controller, then southbound API from controller to switches",
 [
  "Southbound API from app to controller, then northbound API from controller to switches",
  "Data plane trunk from app to controller, then east-west API from controller to switches",
  "Management console serial link from app to controller, then BGP peering to switches"
 ],
 "SDN separates the control plane (the central brain/controller) from the data plane (switches forwarding packets). Above the controller sits the application/orchestration layer, communicating via northbound APIs (typically REST/JSON) to express business intent such as isolating a host. Below the controller sits the infrastructure/data plane, programmed via southbound APIs (such as OpenFlow, NETCONF, or RESTCONF) that install concrete forwarding rules. East-west interfaces exchange state between clustered controllers. Exam tip: think vertically on the stack diagram—apps live 'north' (northbound API), switches live 'south' (southbound API).",
 [
  "This reverses the vertical SDN hierarchy: business apps talk northbound to the controller, never southbound.",
  "Applications use RESTful APIs rather than Layer 2 trunks, and east-west APIs link peer controllers together.",
  "SDN automation uses programmatic APIs rather than RS-232 serial consoles or BGP peering between apps and controllers."
 ]],

/* ==================== 2.1 Routing Technologies (4) ==================== */

["2.1",
 "A router's table contains two entries: 10.20.0.0/16 learned from a static route (AD 1), and 10.20.12.0/24 learned via OSPF (AD 110). Which route forwards a packet destined to 10.20.12.55, and why?",
 null,
 "The OSPF route, because longest prefix match takes priority over administrative distance",
 [
  "The static route, because administrative distance 1 always overrides any dynamic protocol",
  "Both OSPF and static routes equally, balancing packets across different mask lengths",
  "Neither route, because conflicting masks force the router to drop packets with ICMP errors"
 ],
 "Routers always select the most specific matching route first—longest prefix match—before considering administrative distance (AD) or metric. Here, /24 matches 24 bits of 10.20.12.55 while /16 matches only 16 bits, so OSPF's 10.20.12.0/24 wins immediately even though static AD 1 beats OSPF AD 110. Administrative distance breaks ties only when two routing sources advertise the exact same prefix and exact same prefix length (for example, both advertising 10.20.12.0/24). Exam tip: order of route selection is 1) Longest prefix match, 2) Lowest AD, 3) Lowest metric.",
 [
  "AD is compared only when competing routes share identical prefix lengths; /24 beats /16 before AD is checked.",
  "Routers never load-balance across two different prefix lengths from different routing sources.",
  "Overlapping prefixes with different mask lengths are completely normal in CIDR routing tables and cause no drops."
 ]],

["2.1",
 "Two routers provide redundant gateway access to VLAN 50 via HSRP using virtual IP 10.50.0.1. After R1 recovered from a power outage, clients continued routing through R2. Inspect the status output in the exhibit to explain why.",
 `=== HSRP Status — VLAN 50 (VIP: 10.50.0.1) ===
R1: State = Standby   Priority = 120   Preempt = Disabled
R2: State = Active    Priority = 100   Preempt = Enabled
Hello timer: 3 sec    Hold timer: 10 sec`,
 "Preemption is disabled on R1, so it will not reclaim the Active role despite higher priority",
 [
  "R1 has a mismatched virtual IP address compared with R2 on VLAN 50",
  "Hello and hold timers are too long, causing HSRP to freeze in Standby mode",
  "HSRP always assigns the Active forwarding role to the router configured with the lowest numerical priority"
 ],
 "In First Hop Redundancy Protocols (HSRP and VRRP), the router with the highest priority normally wins the Active (or Master) election—here, R1 with priority 120 beats R2 with priority 100. However, when R1 went offline, R2 legitimately took over as Active. Because Preempt is disabled on R1, HSRP will not disrupt the working Active router when R1 returns. Enabling preemption on R1 allows it to reclaim Active status automatically whenever its priority exceeds the current Active router's priority. Exam tip: higher priority won't fail back unless Preempt is enabled.",
 [
  "Both routers share the same VIP (10.50.0.1) and formed a valid Active/Standby pair on VLAN 50.",
  "Hello 3 seconds and Hold 10 seconds are the standard default HSRP timers and do not freeze election states.",
  "HSRP elects the router with the HIGHEST priority value (default 100), not the lowest."
 ]],

["2.1",
 "An enterprise connects to two separate ISPs over diverse circuits and plans to exchange internet routing prefixes using eBGP. Which TWO statements accurately describe BGP operation?",
 null,
 [
  "It exchanges routing information between distinct autonomous systems using path attributes",
  "It establishes neighbor peering sessions reliably over TCP port 179"
 ],
 [
  "It uses hop count strictly limited to 15 hops as its sole loop-prevention metric",
  "It sends multicast hellos to 224.0.0.5 to build a link-state database per area",
  "It carries an internal administrative distance of 90 by default on Cisco routers"
 ],
 "Border Gateway Protocol (BGP) is the path-vector exterior routing protocol powering the internet. It peers between autonomous systems (eBGP) or inside an AS (iBGP) using TCP port 179, making routing updates reliable across explicit neighbors. Path selection considers rich attributes—AS_PATH, local preference, origin, MED—rather than simple interface bandwidth or hop count. Hop count capped at 15 describes RIP; multicast 224.0.0.5 link-state areas describe OSPF; and internal AD 90 describes EIGRP (eBGP is AD 20, iBGP is AD 200). Exam tip: BGP = TCP 179, AS numbers, path-vector attributes, eBGP AD 20.",
 [
  "A 15-hop maximum metric defines RIP (distance-vector), not internet-scale BGP.",
  "Using multicast 224.0.0.5 to synchronize a link-state database is characteristic of OSPF.",
  "AD 90 is EIGRP internal; eBGP defaults to AD 20 and iBGP defaults to AD 200."
 ]],

["2.1",
 "An organization hosts a single internal customer-booking server at 192.168.50.20 and must allow external browsers on the internet to initiate inbound HTTPS sessions permanently through dedicated public IP 203.0.113.15. Which translation method meets this exact requirement?",
 null,
 "Static NAT, mapping 192.168.50.20 permanently one-to-one with 203.0.113.15",
 [
  "PAT (NAT overload), sharing 203.0.113.15 permanently across 192.168.50.20 and outbound office PCs",
  "Dynamic NAT pool, loaning 203.0.113.15 temporarily only after the server calls out",
  "FHRP virtual IP, assigning 203.0.113.15 across two internal VLAN switches"
 ],
 "Static NAT creates a permanent one-to-one mapping between an internal private IP address and an external public IP address. Because the mapping is always present in the router's translation table, external clients can initiate inbound sessions at any time—making static NAT ideal for hosted web, mail, or VPN endpoints. PAT (NAT overload) tracks many outbound internal clients sharing one public IP by source port number. Standard dynamic NAT assigns temporary addresses from a pool only when internal hosts start outbound traffic. FHRP provides gateway redundancy rather than address translation. Exam tip: permanent inbound hosting on its own public IP = static NAT.",
 [
  "PAT multiplexes many outbound internal hosts over one IP using ports; it does not permanently publish one host without port forwarding.",
  "Dynamic NAT builds temporary entries only after an internal device initiates outbound traffic first.",
  "FHRP shares a default gateway VIP between routers for failover and does not translate private to public IPs."
 ]],

/* ==================== 2.2 Switching Technologies & Features (4) ==================== */

["2.2",
 "An office cubicle has a single Ethernet wall jack running to an IP desk phone, and a desktop PC plugs into the phone's secondary pass-through port. How does the switch keep voice and data separated over that single cable?",
 null,
 "The phone places voice traffic in a tagged voice VLAN while PC frames travel untagged in the data VLAN",
 [
  "The switch creates two independent IP subnets using pure hub repeating without VLAN tags",
  "The PC automatically tags its frames with 802.1Q voice headers while the phone stays untagged",
  "The wall jack carries analog voice on pins 4 and 5 while sending Ethernet frames exclusively on pins 1, 2, 3, and 6"
 ],
 "A switch access port configured with both a data VLAN and a voice VLAN acts as a mini-trunk toward the IP phone. Using LLDP-MED (or CDP), the switch informs the phone which VLAN ID belongs to voice traffic. The IP phone tags its VoIP frames with that 802.1Q voice VLAN ID (and QoS priority bits) while forwarding frames from the daisy-chained PC untagged onto the standard access/data VLAN. That cleanly isolates voice traffic for QoS and security without needing two wall drops per desk. Exam tip: single jack + IP phone + PC = tagged voice VLAN + untagged data VLAN.",
 [
  "Repeaters operate at Layer 1 and cannot isolate VLANs or separate broadcast domains logically.",
  "Standard desktop PCs do not tag frames with the voice VLAN; the IP phone handles tagging its own VoIP traffic.",
  "Modern IP desk phones transmit VoIP packets over Ethernet rather than analog POTS pairs."
 ]],

["2.2",
 "Two aggregation switches are wired with four fiber links intended to bundle into a single 40 Gbps logical link. After deployment, link aggregation fails to form. Review the output in the exhibit to pinpoint the mismatch.",
 `=== Link Aggregation Check ===
SW-CORE-1 (Gi1/0/1-4):  channel-group 10 mode active    (LACP)
SW-AGG-2  (Gi1/0/1-4):  channel-group 10 mode on        (Static)
Status:                 Po10 (SD — Down / Standalone ports)`,
 "SW-CORE-1 actively negotiates LACP while SW-AGG-2 forces static mode without negotiation",
 [
  "LACP allows a maximum of only two physical links per aggregated logical bundle",
  "Channel-group numbers must be different on opposite ends of the same bundle",
  "Optical fiber links cannot participate in EtherChannel or LACP link aggregation bundles between switches"
 ],
 "When configuring LACP (IEEE 802.3ad / 802.1AX), both ends must negotiate—either active/active or active/passive. Setting SW-AGG-2 to mode 'on' forces unconditional static bundling with zero LACPDU frames sent, so SW-CORE-1 receives no negotiation replies and leaves the port-channel down or suspended. Changing SW-AGG-2 to mode 'active' (or 'passive') immediately matches SW-CORE-1 and brings up the 40 Gbps bundle. LACP supports up to 8 active links per bundle (plus standbys), works over copper or fiber, and channel-group numbers are locally significant. Exam tip: active+active or active+passive works; active+on fails.",
 [
  "Standard LACP supports up to 8 active physical links (and additional standby links) in a single bundle.",
  "Port-channel/channel-group IDs are locally significant on each switch and do not have to differ or even match.",
  "Fiber-optic uplinks routinely form LACP bundles as long as speed, duplex, VLANs, and negotiation mode match."
 ]],

["2.2",
 "A storage engineer proposes raising the Ethernet MTU to 9000 bytes (jumbo frames) for a dedicated iSCSI backup VLAN. Which TWO statements accurately describe jumbo frame requirements and impact?",
 null,
 [
  "Every switch, router, and NIC along the Layer 2/Layer 3 path must support and match the larger MTU",
  "Mismatched MTUs between endpoints can cause silent packet drops or degraded throughput from fragmentation"
 ],
 [
  "Jumbo frames eliminate the need for VLAN tags by embedding subnet masks directly in frame headers",
  "Enabling MTU 9000 on the storage array alone forces upstream switches to resize frames automatically",
  "Standard Ethernet frames default to 9000 bytes out of the box unless shortened to 1500 bytes"
 ],
 "Standard Ethernet frames carry a 1500-byte payload MTU. Jumbo frames extend that ceiling (commonly to 9000 or 9216 bytes) so bulk transfers like iSCSI storage or VM live migrations process fewer headers and CPU interrupts per gigabyte moved. However, MTU must match end-to-end across every switch port, SVI, router interface, and server NIC in the path; switches do not automatically raise their own MTU when one host sends larger frames, and mismatches trigger giants, fragmentation, or black-hole drops. Exam tip: jumbo frames = consistent MTU 9000 end-to-end or packets drop.",
 [
  "Jumbo frames increase maximum payload size; they do not replace 802.1Q VLAN tagging or carry subnet masks.",
  "Intermediate switches discard oversized frames as 'giants' unless manually configured to match the higher MTU.",
  "Default IEEE 802.3 Ethernet MTU is 1500 bytes, not 9000 bytes."
 ]],

["2.2",
 "A workstation NIC is hardcoded to 100 Mbps full duplex, while the access switch port it plugs into remains set to auto-negotiation. What link result occurs, and why do performance counters spike?",
 null,
 "The switch falls back to 100 Mbps half duplex, creating a duplex mismatch with late collisions",
 [
  "The switch negotiates 1000 Mbps full duplex while the workstation stays at 100 Mbps, overflowing receive buffers",
  "The link shuts down permanently into err-disabled mode because IEEE standards block mixed modes",
  "Both devices shift to half duplex automatically and eliminate all CSMA/CD collisions"
 ],
 "When one side is statically forced to 100 Mbps full duplex and the opposite side stays on auto-negotiation, the auto-negotiating side receives no FLP negotiation pulses. It can still sense the link speed (100 Mbps), so per IEEE 802.3 rules it safely defaults to half duplex. The result is a classic duplex mismatch: the PC sends full-duplex assuming no collisions while the switch listens with CSMA/CD and flags late collisions, CRC errors, and sluggish throughput. Fix it by setting both ends to auto or both ends statically identical. Exam tip: one side forced full + one side auto = duplex mismatch.",
 [
  "Without auto-negotiation pulses from a forced 100 Mbps NIC, the switch cannot jump to 1000 Mbps full duplex.",
  "Duplex mismatch degrades speed badly with collisions, but it does not trigger an err-disabled security shutdown.",
  "The forced workstation stays at full duplex, meaning only the switch falls back to half duplex—causing the mismatch."
 ]],

/* ==================== 2.3 Wireless Devices & Technologies (4) ==================== */

["2.3",
 "An enterprise deploys outdoor-adjacent 5 GHz access points operating on UNII-2 Extended channels shared with airport weather radar. Which IEEE amendment mandates Dynamic Frequency Selection (DFS) and Transmit Power Control (TPC) so Wi-Fi radios avoid radar interference?",
 null,
 "802.11h, detecting radar pulses and vacating or throttling affected 5 GHz channels",
 [
  "802.11r, speeding up fast BSS roaming transitions across 5 GHz radar channels between access points",
  "802.11w, encrypting wireless management frames to block deauthentication floods",
  "802.11s, forming self-healing multi-hop wireless mesh backhaul links between APs"
 ],
 "IEEE 802.11h adds spectrum and power management controls to 5 GHz Wi-Fi (originally aligned with European regulatory rules and adopted broadly worldwide). Dynamic Frequency Selection (DFS) listens for primary radar signatures and automatically moves APs to another channel if radar is detected. Transmit Power Control (TPC) lowers radio output when excessive power is unnecessary, reducing interference. By contrast, 802.11r handles Fast BSS Transition roaming, 802.11w enforces Protected Management Frames, and 802.11s standardizes wireless mesh networking. Exam tip: 802.11h = DFS + TPC (radar avoidance on 5 GHz).",
 [
  "802.11r optimizes fast roaming handoffs so VoIP/video sessions do not stall while moving between APs.",
  "802.11w provides Protected Management Frames (PMF) to stop forged deauthentication and disassociation attacks.",
  "802.11s defines wireless mesh networking protocols for multi-hop AP-to-AP backhaul topologies."
 ]],

["2.3",
 "Employees on the third floor experience constant packet retries and sluggish Wi-Fi despite strong signal bars. Review the wireless site survey excerpt in the exhibit. Which channel-plan fix eliminates the root cause?",
 `=== 2.4 GHz Floor 3 AP Survey ===
AP-301 (North):  Channel 1    Width: 40 MHz    Power: Max (20 dBm)
AP-302 (East):   Channel 3    Width: 40 MHz    Power: Max (20 dBm)
AP-303 (South):  Channel 6    Width: 40 MHz    Power: Max (20 dBm)
AP-304 (West):   Channel 8    Width: 40 MHz    Power: Max (20 dBm)`,
 "Set channel width to 20 MHz and assign only non-overlapping channels 1, 6, and 11",
 [
  "Widen channels to 80 MHz on channels 2, 5, and 9 to double usable aggregate RF throughput",
  "Lock every access point onto channel 6 at 40 MHz so clients never have to roam",
  "Switch the APs to channels 1, 4, 7, and 10 at 40 MHz to space them evenly apart"
 ],
 "The 2.4 GHz ISM band is crowded and narrow, offering only three non-overlapping 20 MHz channels in North America: 1, 6, and 11. Running 40 MHz channels on 2.4 GHz—plus using overlapping intermediate channels 3 and 8—causes destructive adjacent-channel interference (ACI), where overlapping transmissions corrupt each other instead of taking polite turns via CSMA/CA. Dropping back to 20 MHz width and staggering APs cleanly across channels 1, 6, and 11 (and lowering excessive power if needed) immediately slashes retries. Exam tip: 2.4 GHz always uses 20 MHz width on channels 1, 6, and 11.",
 [
  "80 MHz channels do not fit inside the 2.4 GHz band; widening channels worsens overlap dramatically.",
  "Putting all APs on channel 6 creates heavy co-channel contention where every client shares one slice of airtime.",
  "Channels 1, 4, 7, and 10 still overlap significantly on 2.4 GHz—especially at 40 MHz width—causing ACI."
 ]],

["2.3",
 "A boutique hotel upgrades guest-backoffice Wi-Fi from WPA2-Personal (PSK) to WPA3-Personal. Which TWO security improvements does WPA3-Personal introduce over WPA2-Personal?",
 null,
 [
  "Simultaneous Authentication of Equals (SAE) resists offline dictionary password-guessing attacks",
  "Individualized forward secrecy keeps captured past traffic unreadable even if the passphrase leaks later"
 ],
 [
  "Replaces AES encryption entirely with legacy TKIP rotating keys for older hardware compatibility",
  "Eliminates the need for any passphrase or authentication handshake on enterprise VLANs",
  "Forces wireless management frames to broadcast unencrypted in plaintext for faster roaming"
 ],
 "WPA3-Personal replaces WPA2's pre-shared-key authentication with Simultaneous Authentication of Equals (SAE, a Dragonfly key exchange). SAE defeats passive capture and offline brute-force dictionary cracking against weak passphrases, and provides forward secrecy—meaning an attacker who later discovers the Wi-Fi passphrase cannot decrypt previously recorded sessions. WPA3 also requires Protected Management Frames (PMF/802.11w) and strong AES/GCMP encryption, never deprecated TKIP. It still requires a passphrase (or OWE for open networks), never open plaintext enterprise VLANs. Exam tip: WPA3-Personal = SAE + forward secrecy + mandatory PMF.",
 [
  "TKIP is insecure and deprecated; WPA3 uses modern AES-based ciphers and forbids TKIP.",
  "WPA3-Personal still requires a passphrase (using SAE); unauthenticated access would expose the backoffice VLAN.",
  "WPA3 mandates Protected Management Frames (802.11w), encrypting management frames rather than exposing them."
 ]],

["2.3",
 "A distribution warehouse needs Wi-Fi coverage down a single narrow 120-meter loading aisle lined with tall steel shelving, without spilling signal outside into the public parking lot. Which antenna style should be mounted at the end of the aisle?",
 null,
 "A directional antenna (such as a patch or Yagi) aimed straight down the aisle",
 [
  "An omnidirectional dipole antenna mounted centrally above the warehouse aisle",
  "A high-power isotropic radiator broadcasting equally across a full 360-degree sphere",
  "A passive copper repeater wired without radios along the shelving frames"
 ],
 "Directional antennas—including patch, panel, sector, Yagi, and parabolic dish designs—concentrate RF energy into a focused beam along a desired direction. Mounting a directional patch or Yagi antenna at one end of a narrow corridor focuses strong signal straight down the steel aisle while minimizing bleed into the parking lot (both boosting SNR and shrinking external attack surface). Omnidirectional antennas spread signal 360 degrees horizontally, wasting energy through exterior walls. Isotropic radiators are theoretical reference models, not real purchasable hardware. Exam tip: long aisle or point-to-point = directional; open office ceiling = omni.",
 [
  "An omnidirectional antenna radiates 360 degrees horizontally, spilling unnecessary signal out into the parking lot.",
  "An isotropic radiator is a theoretical mathematical reference antenna used to express dBi gain, not physical gear.",
  "Passive copper strips do not act as active Wi-Fi repeaters down a 120-meter shielded steel corridor."
 ]],

/* ==================== 2.4 Physical Installations (4) ==================== */

["2.4",
 "During a dry winter week, technicians notice static shocks when touching patch panels and two replacement switch blades fail on insertion. The server room hygrometer reads 14% relative humidity. What environmental risk does this represent?",
 null,
 "Excessive electrostatic discharge (ESD) risk caused by overly dry air",
 [
  "Condensation corrosion risk caused by moisture saturating circuit boards",
  "Thermal runaway risk caused exclusively by zero airflow inside hot aisles",
  "Over-voltage surge risk caused by an ungrounded utility transformer tap"
 ],
 "Data centers and MDF/IDF closets typically maintain relative humidity within roughly 40%–60% (ASHRAE recommended envelopes vary slightly, roughly 45%–55% as the classic exam sweet spot). Dropping well below 30%—such as 14% in dry heated winter air—lets static charges accumulate rapidly, causing electrostatic discharge (ESD) that destroys sensitive CMOS chips and switch line cards. Conversely, humidity pushed above 60%–80% risks condensation and metallic corrosion. Exam tip: too dry = ESD static damage; too humid = condensation and corrosion.",
 [
  "Condensation and corrosion occur when relative humidity climbs too high (typically well above 60%), not at 14%.",
  "Thermal runaway relates to cooling failure or blocked airflow, not low humidity causing static shocks.",
  "Static shocks during winter low humidity point to ESD buildup rather than a utility transformer voltage spike."
 ]],

["2.4",
 "A branch closet runs all rack equipment off a single 120 V, 20 A branch circuit feeding one rack PDU. After adding a second storage array, the breaker trips unexpectedly. Review the load sheet in the exhibit to identify the installation issue.",
 `=== Closet Rack Power Load (120 V / 20 A Circuit) ===
Application Server 1:    480 W
Application Server 2:    480 W
Storage Array 1 + 2:     620 W
Core Switches (x2):      300 W
PoE Access + AP Load:    280 W
Total Continuous Load: 2,160 W  (18.0 A @ 120 V)
Continuous 80% Limit:  1,920 W  (16.0 A @ 120 V)`,
 "The rack exceeds the 80% continuous-load rating of its 20 A branch circuit",
 [
  "The storage arrays require 48 V DC utility input instead of 120 V AC rack power",
  "The rack PDU must be mounted horizontally inside the U-space to reduce wattage draw",
  "The switches draw too little current, causing under-load breaker trips on 120 V circuits"
 ],
 "Electrical safety standards limit continuous loads on a standard branch circuit to 80% of the breaker's nominal rating. On a 20 A, 120 V circuit, safe continuous draw is 16.0 A (1,920 W at unity power factor). Summing the closet gear yields 2,160 W (18.0 A)—exceeding the 80% continuous threshold and risking heat buildup and nuisance trips under peak spin-up or PoE demand. Installing a second dedicated 20 A circuit (ideally on separate PDUs/UPS units) resolves both overload and single-point-of-failure risk. Exam tip: continuous load rule = 80% of breaker amps × voltage.",
 [
  "Standard enterprise rack storage arrays take 120 V or 208–240 V AC power via standard C13/C19 PDU outlets.",
  "PDU mounting orientation (vertical Zero-U vs horizontal) improves airflow and rack space; it never reduces wattage draw.",
  "Standard circuit breakers trip on over-current/overload, never because switches draw too little current."
 ]],

["2.4",
 "A contractor builds out a new second-floor IDF wiring closet supporting 96 desktop drops. Which TWO physical installation practices meet CompTIA Network+ rack and safety standards?",
 null,
 [
  "Securing equipment inside a lockable perforated cabinet to balance access control with airflow",
  "Bonding rack frames, patch panels, and cable trays to the closet grounding busbar"
 ],
 [
  "Mounting the heaviest UPS battery packs at the top rack units for faster visual LED checks",
  "Leaving empty front rack spaces completely open to improve front-to-back hot-air mixing",
  "Running vertical PDU strips across front patch-panel ports to shorten copper patch cords"
 ],
 "Proper IDF/MDF buildouts protect equipment both physically and electrically. Lockable cabinets with perforated mesh doors prevent unauthorized tampering while preserving front-to-back cool-air intake and hot-air exhaust. Proper grounding/bonding ties metal racks, shielded patch panels, and overhead ladder racks to the telecommunications grounding busbar (TGB), draining fault currents safely. Heavy UPS units always mount at the bottom to keep the center of gravity stable; blanking panels seal open U-spaces to stop hot exhaust from recirculating into intakes; and vertical Zero-U PDUs mount on rear rails outside patch spaces. Exam tip: heavy gear low, blanking panels on gaps, racks grounded, doors lockable + vented.",
 [
  "Heavy UPS battery packs mounted high make the rack top-heavy and dangerous; always place them at the bottom.",
  "Open front U-spaces allow hot rear exhaust to recirculate into server intakes; cover gaps with blanking panels.",
  "Zero-U PDUs mount vertically on the rear rails so they never block front patch panels or cabling."
 ]],

["2.4",
 "While designing an enterprise MDF housing active core routers and uninterruptible power supplies, the facilities team debates fire-suppression options. Why is a clean-agent gaseous system preferred over a wet-pipe water sprinkler system?",
 null,
 "It extinguishes electrical fires without leaving conductive residue or destroying energized electronics",
 [
  "It cools server processors continuously during normal operation to eliminate the need for redundant CRAC units",
  "It increases closet humidity above 80% rapidly so cables cannot generate static sparks",
  "It uses ordinary tap water mixed with foam to cut construction costs in half"
 ],
 "Water sprinklers soak energized servers, switches, and UPS batteries, causing catastrophic short circuits and total hardware loss even from minor localized fires. Clean-agent gaseous fire-suppression systems (such as FM-200, Novec 1230/FK-5-1-12, or inert-gas mixtures) interrupt combustion chemically or reduce oxygen just enough to halt flames without damaging delicate circuit boards or leaving residue to clean up. They strictly activate during fire events—they do not act as continuous cooling or humidification equipment. Exam tip: MDF/data center fire suppression = clean-agent gas (dry/non-conductive), never wet sprinklers.",
 [
  "Fire-suppression cylinders discharge only during a detected fire event; they do not cool hardware continuously.",
  "Raising humidity above 80% risks condensation damage and corrosion across powered circuit boards.",
  "Water and conductive foam ruin energized networking electronics and are avoided in MDF equipment rooms."
 ]]

);
