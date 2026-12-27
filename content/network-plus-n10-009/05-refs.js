/* ----- Reference sheets. The first column is what you look up, the rest is what you should be able to say (the sheet can cover it).
   Ids stay the same: links and the Cram Sheet use them. ----- */
EXAM.refs=(EXAM.refs||[]).concat((()=>{
const T=(head,rows)=>`<table class="cheat"><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
const ip=n=>[24,16,8,0].map(s=>n>>>s&255).join("."),mask=p=>p?(0xffffffff<<(32-p))>>>0:0;
const mono=s=>`<span class="mono">${s}</span>`,sub=s=>`<div class="sub">${s}</div>`;
/* /16 to /32 worked out, so there is no typing mistake in it */
const prefixes=[...Array(17)].map((_,i)=>i+16).map(p=>{const m=mask(p),o=Math.ceil(p/8)-1,part=ip(m).split(".")[o],hosts=p===32?`1${sub("one host")}`:p===31?`2${sub("links only")}`:(2**(32-p)-2).toLocaleString("en-US");
  return [`<b>/${p}</b>`,`${mono(ip(m))}<div class="sub mono">${ip(~m>>>0)}</div>`,`${256-part}${sub(["1st","2nd","3rd","4th"][o]+" octet")}`,hosts]});
return [
{id:"subnet",t:"Subnetting cheat sheet",d:"Masks, block sizes and hosts, /16 to /32",html:`
<p>Find the octet where the prefix stops. <b>Block size = 256 − the mask value</b> in that octet, and subnets start at multiples of it. Hosts = 2 to the power of the host bits, minus 2.</p>
${T(["Prefix","Mask, wildcard","Block","Hosts"],prefixes)}
<h3>Worked once</h3><p>${mono("10.4.77.130/26")}: the mask is 192 in the 4th octet, so the block is 64. Multiples of 64 are 0, 64, 128, 192, and 130 sits in the one that starts at 128. Network ${mono("10.4.77.128")}, hosts .129 to .190, broadcast .191.</p>
<h3>Ranges that aren't ordinary addresses</h3>
${T(["Range","What it is"],[[mono("10.0.0.0/8"),"Private (RFC 1918)"],[mono("172.16.0.0/12"),"Private: 172.16 to 172.31. 172.32 is public"],[mono("192.168.0.0/16"),"Private"],[mono("169.254.0.0/16"),"APIPA: the host asked for DHCP and got no answer"],[mono("127.0.0.0/8"),"Loopback, the host itself"],[mono("224.0.0.0/4"),"Multicast (Class D)"],[mono("0.0.0.0/0"),"The default route: anything that matches nothing better"]])}
<h3>Classes, by first octet</h3>
${T(["Class","First octet","Default mask"],[["A","1 to 126","/8"],["B","128 to 191","/16"],["C","192 to 223","/24"],["D","224 to 239","Multicast, no mask"],["E","240 to 255","Experimental"]])}`},
{id:"ad",t:"Routing decisions",d:"Longest prefix, administrative distance, metric",html:`
<h3>Which route wins</h3><ol><li><b>Longest prefix.</b> A /26 beats a /24, and a /24 beats 0.0.0.0/0, whatever the source.</li><li><b>Lowest administrative distance</b>, when two sources offer the same prefix.</li><li><b>Lowest metric</b>, between routes of the same protocol.</li></ol>
<h3>Administrative distance (lower is trusted more)</h3>
${T(["Source","Distance"],[["Connected","0"],["Static","1"],["eBGP","20"],["EIGRP, internal","90"],["OSPF","110"],["RIP","120"],["EIGRP, external","170"],["iBGP","200"]])}
<h3>Routing protocols</h3>
${T(["Protocol","Type","Metric"],[["RIP"+sub("small, old networks"),"Distance vector","Hops, 15 at most"],["OSPF"+sub("inside a company, in areas"),"Link state","Cost, from bandwidth"],["EIGRP"+sub("inside, mostly Cisco"),"Advanced distance vector","Bandwidth and delay"],["BGP"+sub("between providers"),"Path vector","Path of AS numbers, and policy"]])}
<h3>Also on this objective</h3>
${T(["Term","Meaning"],[["Default route",`${mono("0.0.0.0/0")}, the way out when nothing else matches`],["Floating static","A static route with a higher distance, used only when the learned one is gone"],["Static NAT","One private address to one public address"],["Dynamic NAT","Private addresses share a pool of public ones"],["PAT","Many private hosts behind one public address, told apart by port"],["FHRP","Two routers share a virtual IP as the gateway. VRRP is the open standard, HSRP is Cisco's"],["Subinterface","One router port, one 802.1Q VLAN per subinterface: router on a stick"]])}`},
{id:"syslog",t:"Monitoring and syslog",d:"Which source answers what, SNMP, severity levels",html:`
<h3>Which source answers your question</h3>
${T(["Source","It tells you"],[["SNMP","How a device is doing: CPU, port status, errors, traffic"],["Flow data","Who talked to whom, on which port and how much. No contents"],["Packet capture","Exactly what was sent, byte by byte"],["Syslog","What a device says happened, and when"],["SIEM","Logs from everywhere, put next to each other"]])}
<h3>SNMP</h3>
${T(["Term","Meaning"],[["Poll","The manager asks the agent, UDP 161"],["Trap","The agent reports on its own, UDP 162"],["MIB and OID","The catalog of values, and the number of one value in it"],["v2c","A community string in plaintext: a password anybody can read"],["v3","User accounts, authentication and encryption"]])}
<h3>Syslog severity levels</h3>
${T(["Level","Severity","Means"],[["0","Emergency","The system is unusable"],["1","Alert","Act right now"],["2","Critical","A serious failure, such as hardware"],["3","Error","Something failed, such as a link going down"],["4","Warning","It works, but it will cause trouble"],["5","Notice","Normal, but worth knowing: somebody changed the configuration"],["6","Informational","Everyday events"],["7","Debugging","Every detail, for troubleshooting only"]])}
<p><b>Memory aid:</b> Every Awesome Cisco Engineer Will Need Ice cream Daily.</p>
<h3>How a level works as a filter</h3><p>You get the level you set and everything more serious. Level 4 sends 0 to 4 and leaves out 5, 6 and 7. Level 7 on a busy router can overload it.</p>
<h3>Reading a line</h3><p>${mono("%LINK-3-UPDOWN: Interface Gi0/5, changed state to down")}. The source is LINK, the severity is 3 (Error), and the event is UPDOWN. If the times on two devices don't agree, check NTP before you compare their logs.</p>
<p>Syslog is sent to a collector on UDP 514.</p>`},
{id:"wifi",t:"Wi-Fi",d:"Standards, channels, signal levels and security",html:`
<h3>802.11 standards</h3>
${T(["Standard","Band","Top speed on paper"],[["802.11a","5 GHz","54 Mb/s"],["802.11b","2.4 GHz","11 Mb/s"],["802.11g","2.4 GHz","54 Mb/s"],["802.11n, Wi-Fi 4","2.4 and 5 GHz","600 Mb/s"],["802.11ac, Wi-Fi 5","5 GHz only","about 6.9 Gb/s"],["802.11ax, Wi-Fi 6","2.4 and 5 GHz, plus 6 GHz as Wi-Fi 6E","about 9.6 Gb/s"],["802.11be, Wi-Fi 7","2.4, 5 and 6 GHz","about 46 Gb/s"]])}
<h3>Bands and channels</h3>
${T(["Band","Channels","Good and bad"],[["2.4 GHz","1, 6 and 11 don't overlap (US)","Longest range. Crowded, and microwaves and Bluetooth sit in it"],["5 GHz","Many 20 MHz channels, some shared with radar (DFS)","Fast, shorter range"],["6 GHz","The most and cleanest channels","Wi-Fi 6E and 7 only, WPA3 required, shortest range"]])}
<p>A wider channel (40, 80, 160 MHz) is faster and leaves fewer channels for the neighbors. In a dense office, 20 or 40 MHz usually works better.</p>
<h3>Signal</h3>
${T(["Reading","Meaning"],[["−50 dBm","Strong, close to the access point"],["−67 dBm","The usual target for voice and video"],["−70 dBm","Fine for web and email"],["−80 dBm","Slow or dropping"],["SNR 25 dB or more","The signal stands clear of the noise"]])}
<h3>Security</h3>
${T(["Mode","How it protects"],[["WEP, WPA","Broken or outdated. Replace them"],["WPA2","AES-CCMP. Personal uses a shared password, Enterprise uses 802.1X with RADIUS"],["WPA3","SAE instead of the old handshake, and protected management frames"],["Guest network","Its own VLAN, often with a captive portal"]])}
<h3>Names</h3>
${T(["Term","Meaning"],[["SSID","The network name people pick"],["BSSID","The MAC address of one access point radio"],["ESSID","The same SSID on many access points, so clients can roam"]])}`},
{id:"osi",t:"OSI model",d:"Seven layers: unit, what lives there, how it breaks",html:`
${T(["Layer","Lives here","When it breaks"],[["<b>7 Application</b><div class=\"sub\">data</div>","HTTP, DNS, SMTP, FTP: the services programs talk to","Ping works, the page or the name doesn't"],["<b>6 Presentation</b><div class=\"sub\">data</div>","Encryption, compression, character sets","Garbled data, TLS errors"],["<b>5 Session</b><div class=\"sub\">data</div>","Opening, keeping and closing sessions","Logins and calls that drop"],["<b>4 Transport</b><div class=\"sub\">segment (TCP), datagram (UDP)</div>","Port numbers, handshake, acknowledgments","One service fails and the others work: a blocked port"],["<b>3 Network</b><div class=\"sub\">packet</div>","IP addresses, routers, Layer 3 switches, ICMP","Local works, remote doesn't"],["<b>2 Data Link</b><div class=\"sub\">frame</div>","MAC addresses, switches, access points, VLAN tags","Wrong VLAN, a loop, no ARP answer"],["<b>1 Physical</b><div class=\"sub\">bits</div>","Cables, connectors, transceivers, hubs, repeaters","No link light, CRC errors"]])}
<p><b>From the bottom up:</b> Please Do Not Throw Sausage Pizza Away.</p>
<h3>Encapsulation</h3><p>On the way out: data, segment, packet, frame, bits. Each layer puts its header in front of what it got, and the frame also gets a trailer with a checksum. The receiver takes them off in reverse order.</p>
<h3>TCP or UDP</h3>
${T(["","TCP","UDP"],[["Before data","Handshake: SYN, SYN-ACK, ACK","Nothing, it just sends"],["Lost data","Sent again","Gone"],["Order","Put back in order","As it arrives"],["Used by","Web, mail, SSH, file transfer","Voice, video, DNS lookups, DHCP, NTP"]])}`},
{id:"cables",t:"Cables, optics and PoE",d:"Categories, fiber, transceivers, connectors, power",html:`
<h3>Twisted pair</h3>
${T(["Category","Speed","How far"],[["Cat 5","100 Mb/s","100 m"],["Cat 5e","1 Gb/s","100 m"],["Cat 6","10 Gb/s, or 1 Gb/s","about 55 m, or 100 m"],["Cat 6a","10 Gb/s","100 m"],["Cat 7","10 Gb/s, shielded","100 m"],["Cat 8","25 or 40 Gb/s","about 30 m"]])}
<p>Next to motors and power lines use shielded cable (STP). In spaces that move air use a <b>plenum</b> jacket: that is about smoke, not interference.</p>
<h3>Fiber</h3>
${T(["Type","How far","Jacket"],[["Single-mode, OS1 and OS2"+sub("laser, 9 micron core"),"Kilometers","Yellow"],["Multimode, OM3 and OM4"+sub("VCSEL laser, 50 micron core"),"300 to 400 m at 10 Gb/s","Aqua"],["Multimode, OM1 and OM2"+sub("LED, 62.5 and 50 micron core"),"Older and shorter","Orange"]])}<p>Colors are a habit, not a guarantee. Read the print on the jacket.</p>
<h3>Transceivers</h3>
${T(["Module","Speed"],[["SFP","1 Gb/s"],["SFP+","10 Gb/s"],["SFP28","25 Gb/s"],["QSFP+","40 Gb/s"],["QSFP28","100 Gb/s"]])}
<p>Both ends need the same speed, fiber type and wavelength. A <b>DAC</b> (twinaxial) cable has the modules built in and suits short runs inside a rack.</p>
<h3>Connectors</h3>
${T(["Connector","Looks like","Used for"],[["RJ45","8 pins, plastic latch","Ethernet"],["RJ11","Smaller, usually 2 or 4 pins","Phone lines and DSL"],["LC","Small, latch, in pairs","SFP modules"],["SC","Square, push-pull","Patch panels, older gear"],["ST","Round, twist and lock","Older multimode"],["MPO","Wide, 12 or more fibers in one","QSFP links and trunks"],["F-type","Coax, screws on","Cable modems"],["BNC","Coax, twist and lock","Video and old Ethernet"]])}
<h3>Pin order</h3>
${T(["Pin","T568B","T568A"],[["1","white/orange","white/green"],["2","orange","green"],["3","white/green","white/orange"],["4","blue","blue"],["5","white/blue","white/blue"],["6","green","orange"],["7","white/brown","white/brown"],["8","brown","brown"]])}
<p>The same order at both ends is a straight-through cable. A on one end and B on the other is a crossover, which modern ports rarely need because they switch over by themselves (auto MDI-X).</p>
<h3>Power over Ethernet</h3>
${T(["Standard","From the switch port","Typical device"],[["802.3af, PoE","15.4 W","IP phones, simple cameras"],["802.3at, PoE+","30 W","Access points, cameras that turn"],["802.3bt, Type 3","60 W","Fast access points, video phones"],["802.3bt, Type 4","90 W","Laptops, displays"]])}`},
{id:"switch",t:"Switching and spanning tree",d:"Port types, STP roles and states, port protections",html:`
<h3>Ports</h3>
${T(["Type","Carries"],[["Access port","One VLAN, untagged. For PCs and printers"],["Trunk","Many VLANs, each frame tagged with 802.1Q"],["Native VLAN","The one VLAN that crosses a trunk untagged. It must match at both ends"],["Voice VLAN","Tagged phone traffic on the same port as the PC behind the phone"],["SVI",`${mono("interface vlan 20")}: the gateway address of a VLAN on a Layer 3 switch`]])}
<p>VLAN IDs run from 1 to 4094. Two VLANs can only talk through a router or a Layer 3 switch.</p>
<h3>Spanning tree</h3><p>The <b>root bridge</b> is the switch with the <b>lowest</b> bridge ID: priority first (32768 by default), then the lowest MAC address. Set a low priority on the core switch, or the oldest switch in the building may win.</p>
${T(["Port role","Job"],[["Root port","The best path to the root. One on every switch that isn't the root"],["Designated port","Forwards for its segment. On the root, every port in use"],["Alternate port","Blocked, and ready to take over"]])}
${T(["State","What the port does"],[["Blocking","Listens for BPDUs only. RSTP calls it discarding"],["Listening","Takes part in the election, 15 seconds"],["Learning","Fills the MAC table, 15 seconds, no traffic yet"],["Forwarding","Normal traffic"]])}
<p>Classic STP (802.1D) needs 30 to 50 seconds after a change. RSTP (802.1w) usually needs a few seconds or less.</p>
<h3>Protections</h3>
${T(["Feature","What it does"],[["PortFast","An edge port forwards at once. Only for end devices"],["BPDU Guard","Shuts an edge port (err-disabled) when a switch is plugged in"],["Root Guard","Refuses a neighbor that claims to be a better root"],["Port security","Limits which and how many MAC addresses a port accepts"]])}
<h3>Link aggregation</h3><p>LACP (802.3ad) bundles links into one logical link. Speed, duplex, VLANs and mode must match on every member, or that port is suspended. At least one end has to be <b>active</b>: passive with passive never forms.</p>`},
{id:"names",t:"DHCP, DNS and time",d:"DORA, options, record types, secure DNS, NTP",html:`
<h3>DHCP in four steps</h3>
${T(["Step","Who says it","What it says"],[["Discover","Client, broadcast","Is there a DHCP server?"],["Offer","Server","You can have this address"],["Request","Client, broadcast","I'll take that one"],["Acknowledge","Server","It's yours for this lease time"]])}
<p>The server listens on UDP 67 and the client on UDP 68. Routers don't forward broadcasts, so another subnet needs a <b>relay</b> (${mono("ip helper-address")}). The client asks to renew when half of the lease is over.</p>
${T(["Option","Hands out"],[["3","Default gateway"],["6","DNS servers"],["15","Domain name"],["42","NTP servers"],["66 and 67","Boot server and boot file, for network boot"]])}
<h3>DNS records</h3>
${T(["Record","Points to"],[["A","A name to an IPv4 address"],["AAAA","A name to an IPv6 address"],["CNAME","A name to another name, never to an address"],["MX","The mail server of a domain. The lowest number is tried first"],["TXT","Free text: SPF, DKIM, DMARC, proof that you own the domain"],["NS","The name servers of the zone"],["PTR","An address back to a name, in the reverse zone"],["SOA","The zone itself: primary server, serial number, timers"]])}
${T(["Protection","What it does"],[["DNSSEC","Signs records, so a forged answer is noticed. It doesn't hide anything"],["DNS over TLS","Encrypts queries, TCP 853"],["DNS over HTTPS","Encrypts queries inside normal web traffic, TCP 443"]])}
<h3>Time</h3>
${T(["Protocol","Use"],[["NTP","UDP 123. Stratum 1 is attached to the reference clock, and each hop adds one. Good to milliseconds"],["PTP","Under a microsecond, with timestamps made in hardware"],["NTS","NTP with authentication, so nobody can feed you a false time"]])}`},
{id:"ipv6",t:"IPv6",d:"Address types, shortening, transition",html:`
<h3>Address types</h3>
${T(["Starts with","Type","Compare it to"],[[mono("2000::/3"),"Global unicast, routed on the internet","A public IPv4 address"],[mono("fc00::/7"),"Unique local. In practice it starts with fd","RFC 1918 private"],[mono("fe80::/10"),"Link-local, on every interface, never routed","169.254, but always there"],[mono("ff00::/8"),"Multicast. ff02::1 is every node on the link, ff02::2 every router","Broadcast, which is gone"],[mono("::1"),"Loopback","127.0.0.1"],[mono("2001:db8::/32"),"Documentation and examples only",""]])}
<h3>Shortening</h3><ol><li>Drop leading zeros in each group: ${mono("0db8")} becomes ${mono("db8")}.</li><li>Replace one run of all-zero groups with ${mono("::")}. Only once per address.</li></ol><p>${mono("2001:0db8:0000:0000:0000:0000:0000:0025")} becomes ${mono("2001:db8::25")}.</p>
<h3>How a host gets one</h3>
${T(["Method","How"],[["SLAAC","The router announces the /64 prefix and the host makes up the rest"],["DHCPv6","A server hands out the address, or only the DNS servers"],["Static","Typed in, for servers and routers"]])}
<p>A normal LAN is a <b>/64</b>. Neighbor Discovery, with multicast, does the job of ARP.</p>
<h3>Living alongside IPv4</h3>
${T(["Method","What happens"],[["Dual stack","Every device runs both"],["Tunneling","IPv6 packets travel inside IPv4 packets"],["NAT64","A gateway translates, so IPv6-only clients reach IPv4 servers"]])}`},
{id:"symptoms",t:"Symptom to cause",d:"What you see, where to look first, what proves it",html:`
<p>Cover the answers and say them out loud. This is most of domain 5 on one page.</p>
${T(["You see","Look here first","Proof"],[
["An address starting with 169.254","DHCP: wrong VLAN, no relay, empty scope, server down",mono("ipconfig /all")+", "+mono("show vlan")],
["Local works, remote doesn't","Default gateway, subnet mask, a missing route","ping the gateway, "+mono("show ip route")],
["It works by IP, not by name","DNS server setting or the record",mono("nslookup")],
["One service fails, the rest work","A blocked port, or the service isn't running","port test, "+mono("netstat")+" on the server"],
["A few hosts on the same subnet can't be reached","A wrong subnet mask on one of them","compare masks"],
["Drops that come and go, conflict message","Two devices with one IP address",mono("arp -a")+" shows the MAC changing"],
["Slow, late collisions climbing","Duplex mismatch",mono("show interface")+" on both ends"],
["CRC errors climbing","Damaged cable, bad termination, interference, dirty fiber",mono("show interface")+", cable tester"],
["Giants, or large transfers hang and pings work","MTU mismatch","ping with a large size and no fragmenting"],
["Everything is slow and every port light flickers","A Layer 2 loop","MAC addresses jump between ports"],
["The port says err-disabled","Port security or BPDU Guard shut it","the log, "+mono("show interface status")],
["A phone or access point won't start","PoE budget spent, or the wrong PoE standard",mono("show power inline")],
["Choppy voice, no errors, link not full","Jitter: voice isn't prioritized (QoS)","jitter and loss, not bandwidth"],
["2.4 GHz slows down every lunchtime","A microwave oven","spectrum analyzer"],
["The phone holds on to a far access point","Roaming: power too high, or different settings per access point","RSSI while walking"],
["Certificate warning on a site that worked yesterday","Expired certificate, or a wrong clock on the PC","the certificate dates and the PC's date"]])}`},
{id:"attacks",t:"Attacks and defenses",d:"What gives each attack away, and what stops it",html:`
${T(["Attack","What you'd notice","What stops it"],[
["ARP spoofing","One MAC address answers for several IPs, often the gateway","Dynamic ARP Inspection"],
["Rogue DHCP server","Clients with a gateway or DNS server that isn't yours","DHCP snooping"],
["MAC flooding","Thousands of addresses on one port, and the switch floods like a hub","Port security"],
["VLAN hopping, switch spoofing","An access port that turned into a trunk","Fixed access mode, no trunk negotiation"],
["VLAN hopping, double tagging","Frames in a VLAN the sender has no access to","A native VLAN that nobody uses"],
["DNS poisoning","The right name leads to a wrong address","DNSSEC, resolvers that only serve your users"],
["Evil twin","Your SSID from an access point you don't own","802.1X with a server certificate, wireless intrusion detection"],
["Rogue access point","Unknown hardware on your wired network","802.1X or NAC on every port"],
["DoS and DDoS","A flood from one source, or from thousands","Rate limits, filtering at the provider"],
["On-path","Certificate warnings, traffic taking an odd way","Encryption, Dynamic ARP Inspection"],
["Phishing","Urgency, a link that doesn't match the sender","Training, mail filtering, MFA"],
["Tailgating","Somebody without a badge in a locked area","An access control vestibule, a guard"]])}
<h3>802.1X, who is who</h3>
${T(["Role","Device"],[["Supplicant","The laptop that wants in"],["Authenticator","The switch or access point that holds the door"],["Authentication server","RADIUS, which decides"]])}
${T(["","RADIUS","TACACS+"],[["Port","UDP 1812 and 1813","TCP 49"],["Encrypts","Only the password","The whole payload"],["AAA","Authentication and authorization together","All three separate"],["Used for","Wi-Fi, VPN, 802.1X","Logging in to routers and switches"]])}`},
{id:"dr",t:"Recovery and availability",d:"RPO, RTO, sites, nines and tests",html:`
${T(["Metric","Question it answers","Better"],[["RPO","How much data, in time, can we lose?","Lower"],["RTO","How long can we be down?","Lower"],["MTTR","How long does a repair take on average?","Lower"],["MTBF","How long does it run between failures on average?","Higher"]])}
<p>The RPO sets how often you back up or replicate. The RTO sets what kind of site and staff you need.</p>
${T(["Site","What's there","Ready in"],[["Cold","Space, power, cooling","Days or weeks"],["Warm","Hardware too. Data must be restored","Hours to days"],["Hot","A running copy with current data","Minutes"]])}
${T(["Availability","Downtime in a year"],[["99%","3.65 days"],["99.9%","8.8 hours"],["99.99%","53 minutes"],["99.999%","5.3 minutes"]])}
${T(["Term","Meaning"],[["Active-active","Both sides serve traffic, so each must be able to carry it all"],["Active-passive","The standby waits and takes over"],["Tabletop exercise","People talk through the plan. No system is touched"],["Validation test","You really fail over, and find out"]])}`}]})());
