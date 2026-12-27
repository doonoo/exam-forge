/* =====================================================================
   TASK BOARDS (performance-based questions), Network+ N10-009
   Row: [what the player reads, right answer, why]. steps: [[step, why, label?]] in the right order.
   Every answer of a board can be offered for its other rows, so each row must fit exactly one of them.
   Keep the ids: best scores are saved by id.
   ===================================================================== */
(function(){
const c=t=>`<code>${t}</code>`;
const L={1:"1 Physical",2:"2 Data link",3:"3 Network",4:"4 Transport",5:"5 Session",6:"6 Presentation",7:"7 Application"};
EXAM.sims=[

/* ---------- 1.0 Networking concepts ---------- */
{id:"osi",obj:"1.1",title:"OSI Layer Sort",n:7,desc:"Put 7 devices, units and protocols in the right layer.",inst:"Pick the OSI layer each item belongs to.",pairs:[
 ["Port numbers",L[4],"TCP and UDP use ports to hand the data to the right application."],
 ["ICMP (ping)",L[3],"ICMP rides directly inside an IP packet and has no ports, so it belongs with IP."],
 ["802.1Q VLAN tags",L[2],"The tag is 4 bytes inside the Ethernet frame."],
 ["A router",L[3],"It forwards by destination IP address."],
 ["IP addresses",L[3],"They are the logical addresses that routing uses."],
 ["Opening and closing a conversation between two applications",L[5],"The session layer sets the conversation up, keeps it going and ends it."],
 ["MAC addresses",L[2],"The hardware address delivers a frame on the local segment only."],
 ["A switch that forwards by MAC address",L[2],"It reads the frame header and nothing deeper. A multilayer switch also routes, and that part is layer 3."],
 ["Cabling and connectors",L[1],"The medium carries signals. It knows no addresses."],
 ["Bits on the wire",L[1],"Voltage, light or radio waves: the raw signal."],
 ["Segments",L[4],"The unit of data TCP makes. UDP calls its unit a datagram."],
 ["A wireless access point",L[2],"It bridges 802.11 frames to Ethernet frames by MAC address."],
 ["TCP and UDP",L[4],"The transport protocols: one reliable with a handshake, one fast without."],
 ["Packets",L[3],"An IP header with its payload."],
 ["A repeater",L[1],"It makes the signal strong again without reading it."],
 ["Encryption and data formatting",L[6],"Encryption, compression and character sets prepare the data for the application."],
 ["Frames",L[2],"The data link unit, with MAC addresses in front and a frame check sequence at the end."],
 ["HTTP, DNS and SMTP",L[7],"Protocols that applications speak directly."],
 ["A hub",L[1],"It repeats every bit out of every port, so all ports share one collision domain."]]},

{id:"encap",obj:"1.1",title:"Encapsulation, Step by Step",desc:"Follow a web request down the layers of the sending PC.",inst:"A browser sends a request. Put what happens on the sending PC in order, from the application to the cable.",
 note:"Data, segment, packet, frame, bits: one name per layer on the way down. The receiver undoes the steps from the bottom up, which is called decapsulation.",steps:[
 ["The browser hands down its data, an HTTP request","Layers 7 to 5. There are no addresses on it yet."],
 ["TCP adds port numbers and a sequence number","Layer 4. The unit is now a segment."],
 ["IP adds the source and destination IP addresses","Layer 3. The unit is now a packet, and these two addresses stay the same all the way (unless NAT changes them)."],
 ["Ethernet adds MAC addresses and a frame check sequence","Layer 2. The unit is now a frame. The destination MAC address is the next hop's, usually the gateway's."],
 ["The network card sends the bits as a signal","Layer 1. Now it's voltage, light or radio."]]},

{id:"appliances",obj:"1.2",title:"Which Appliance?",n:6,desc:"Match 6 jobs to the appliance or service that does them.",inst:"An architect lists what each part of a new network must do. Pick the appliance or service for each job.",pairs:[
 ["Sits inline and drops traffic that matches attack signatures","IPS","Inline means that it can block. An IDS only sees a copy."],
 ["Gives servers block-level storage over Fibre Channel or iSCSI","SAN","The server sees a raw disk and formats it itself. A NAS would offer files."],
 ["Spreads web requests across a server pool and skips servers that fail their health check","Load balancer","The health check is the point: users never land on a dead server."],
 ["Analyzes a copy of the traffic and raises alerts, but can't block anything","IDS","It isn't in the path of the traffic, so it can warn but not stop a packet."],
 ["Terminates many remote users' encrypted tunnels at the network edge","VPN concentrator","It is built to hold many tunnels at once."],
 ["Serves cached copies of content from places close to the users","CDN","A shorter distance means less delay, and the original server has less to do."],
 ["Manages lightweight access points, their channels and roaming","Wireless LAN controller","The access points get their whole configuration from it."],
 ["Forwards packets between subnets by IP address","Router","It looks up the next hop for every packet in its routing table."],
 ["Caches and filters employees' outbound web browsing","Forward proxy","It stands in front of the clients. A reverse proxy stands in front of the servers."],
 ["Shares files and folders over SMB or NFS","NAS","File-level storage: the NAS owns the file system and the clients see folders."],
 ["Separates zones and filters by application and user, not only by port","Next-generation firewall","A simple packet filter sees addresses and ports. This one also knows the application behind them."]]},

{id:"cloudsvc",obj:"1.3",title:"IaaS, PaaS or SaaS?",n:7,desc:"Sort 7 cloud services by who manages what.",inst:"Sort each service by its cloud model.",
 note:"Ask what the customer still has to patch. The operating system: IaaS. Only their own code: PaaS. Nothing: SaaS.",pairs:[
 ["A virtual server whose operating system you patch yourself","IaaS","You manage everything from the operating system up."],
 ["Email and calendar in the browser, paid per user","SaaS","The provider runs the whole application. You manage users and data."],
 ["You upload code, and the provider runs the OS and the runtime","PaaS","You manage only the application and its data."],
 ["A managed database without access to its operating system","PaaS","The provider patches the OS and the database engine."],
 ["A virtual network with your own firewall image in it","IaaS","Networks, disks and virtual machines are the raw building blocks."],
 ["An online help desk system that your team signs in to","SaaS","There is nothing to install or to patch."],
 ["Block storage attached to a virtual server","IaaS","You format the disk and look after what's on it."],
 ["A web hosting platform that publishes the code you push to it","PaaS","You push the application. Servers and scaling are the platform's job."],
 ["A customer database that the sales team rents by subscription","SaaS","A finished application, reached through a browser."]]},

{id:"cloudnet",obj:"1.3",title:"Parts of a Cloud Network",n:6,desc:"Match 6 needs to the right cloud building block.",inst:"The company moves its servers to a public cloud. Pick the part that meets each need.",pairs:[
 ["An isolated network of your own inside the provider's cloud","VPC","Virtual private cloud. You choose its address range and its subnets."],
 ["Private servers can fetch updates from the internet, but nothing can connect in to them","NAT gateway","It translates outbound connections only. An internet gateway would work in both directions."],
 ["The public subnet exchanges traffic with the internet in both directions","Internet gateway","The subnet also needs a route to it, and the server needs a public address."],
 ["Firewall rules that belong to a chosen group of servers","Network security group","The rules follow the servers' virtual network cards, wherever they are."],
 ["Firewall rules that apply to every server in a subnet","Network security list","It's tied to the subnet, so a new server there gets the rules at once."],
 ["A private circuit to the provider with steady speed and delay","Direct Connect","It bypasses the internet. It costs more and takes longer to set up than a VPN."],
 ["An encrypted link to the cloud today, over the internet line you already have","VPN","Cheap and quick, but it is only as good as the internet between the two ends."],
 ["Firewalls and routers that run as software on ordinary servers","NFV","Network functions virtualization replaces single-purpose boxes with virtual machines."],
 ["Servers are added at the rush hour and removed at night, by themselves","Elasticity","Scalability means that you can grow. Elasticity does it automatically, in both directions."],
 ["Many customers share the same hardware without seeing each other","Multitenancy","Software keeps the customers apart. Sharing is what makes public cloud affordable."]]},

{id:"ports",obj:"1.4",title:"Port Matcher",n:6,desc:"Match 6 protocols to their port numbers.",inst:"Select the port number each protocol uses.",
 pairs:EXAM.ports.map(p=>[p[2],p[0],p[3].split(" Tip:")[0]])},

{id:"tcpudp",obj:"1.4",title:"TCP or UDP?",n:8,desc:"Sort 8 protocols by the transport they use.",inst:"Sort each protocol by the transport it uses.",
 note:"Ask what a lost packet would do. If the data is ruined, it's TCP. If a late copy is useless or the question is tiny, it's UDP.",pairs:[
 ["SSH on port 22","TCP","A terminal session can't afford to lose a character."],
 ["A normal DNS lookup by a PC","UDP","One small question, one small answer. Zone transfers and very large answers use TCP 53."],
 ["DHCP","UDP","The client has no address yet, so it couldn't open a TCP connection."],
 ["TFTP","UDP","It brings its own simple acknowledgments and has no login."],
 ["SNMP polling","UDP","Short questions to port 161. Traps go to 162."],
 ["NTP","UDP","A time message that arrives late because it was sent again would be wrong."],
 ["SMTP between two mail servers","TCP","Every byte of the message has to arrive."],
 ["Syslog on port 514","UDP","Fire and forget. Syslog over TLS uses TCP 6514."],
 ["SMB file sharing","TCP","A file copy needs every block, in the right order."],
 ["FTP","TCP","Two connections: 21 for commands and 20 for data in active mode."],
 ["The audio of a phone call (RTP)","UDP","A packet that arrives late is useless in a call, so nothing is sent twice."],
 ["Telnet","TCP","A terminal session like SSH, but readable by anyone on the path."],
 ["Queries to a Microsoft SQL Server on port 1433","TCP","A result with missing rows would be worse than a slow one."]]},

{id:"traffic",obj:"1.4",title:"Who Gets the Packet?",n:7,desc:"Sort 7 examples into unicast, multicast, anycast and broadcast.",inst:"Sort each example by its traffic type.",
 note:"Unicast is one to one. Broadcast is one to all in the VLAN. Multicast is one to every member of a group. Anycast is one to the nearest of several twins.",pairs:[
 ["An ARP request for the gateway's MAC address","Broadcast","The sender doesn't know who has the address, so it asks everyone in the VLAN."],
 ["The first DHCP message of a laptop","Broadcast","It doesn't know any server yet."],
 ["OSPF hello packets to 224.0.0.5","Multicast","Only routers that joined the group listen. 224.0.0.0/4 is the multicast range."],
 ["One TV stream to every set-top box that tuned in","Multicast","The source sends it once. The network copies it for the members of the group."],
 ["One DNS address that answers from the nearest of 30 cities","Anycast","Many servers share the address, and routing leads you to the closest one."],
 ["An SSH session from a PC to a switch","Unicast","One sender and one receiver."],
 ["An IPv6 neighbor solicitation to ff02::1:ff4d:12a7","Multicast","IPv6 has no broadcast. Addresses that start with ff are multicast."],
 ["A CDN address that is announced from every continent","Anycast","One address in many places: a user in Tokyo and one in Paris reach different servers."],
 ["A file download over HTTPS","Unicast","Every user gets a separate stream."],
 ["A frame to ff:ff:ff:ff:ff:ff","Broadcast","Every host in the VLAN has to look at it. Routers don't pass it on."]]},

{id:"ipproto",obj:"1.4",title:"Inside the IP Packet",n:6,desc:"Match 6 jobs to ICMP, GRE, TCP, UDP and the IPsec protocols.",inst:"Each of these protocols rides directly on IP or helps to protect it. Pick the one that does the job.",pairs:[
 ["Carries ping and the message \"destination unreachable\"","ICMP","It reports errors and tests reachability. It has a type and a code, but no ports."],
 ["Wraps other traffic, even multicast, in a tunnel without encrypting it","GRE","Because it doesn't encrypt, it is often run inside IPsec."],
 ["Proves that a packet is genuine and unchanged, but leaves it readable","AH","Authentication header. It protects integrity, not secrecy."],
 ["Encrypts the contents of a packet in a VPN","ESP","Encapsulating security payload. It can also check integrity, so most VPNs use only this one."],
 ["Agrees on the keys and settings before a VPN tunnel comes up","IKE","Internet Key Exchange uses UDP 500, or 4500 behind NAT. If the settings don't match, there is no tunnel."],
 ["Numbers every byte and sends lost data again","TCP","It opens with a three-way handshake: SYN, SYN/ACK, ACK."],
 ["Sends without a handshake and without checking that it arrived","UDP","Its header is only 8 bytes, against at least 20 for TCP."]]},

{id:"media",obj:"1.5",title:"Pick the Right Media",n:6,desc:"Choose the BEST cable for 6 jobs.",inst:"Choose the BEST cable for each installation.",pairs:[
 ["10 Gb/s over copper to an office 95 m from the IDF","Cat 6a","It carries 10 Gb/s over the full 100 m. Plain Cat 6 manages about 55 m."],
 ["A copper drop to a machine beside large motors and welders","Shielded twisted pair (STP)","The grounded shield keeps the electrical noise away from the pairs."],
 ["A 1 Gb/s desk drop, 70 m from the IDF, at the lowest cost","Cat 6 UTP","It carries 1 Gb/s over 100 m. Cat 6a or fiber would also work, but they cost more."],
 ["A cable modem to the provider's wall outlet","RG-6 coax","Coax with F-type connectors is what cable internet and TV use."],
 ["10 Gb/s between two racks 150 m apart in the same building","Multimode fiber","Copper ends at 100 m. OM3 reaches 300 m at 10 Gb/s, with cheaper modules than single-mode."],
 ["A run through the air space above a drop ceiling","Plenum-rated cable","Its jacket gives off little smoke in a fire. Building codes require it where the air circulates."],
 ["A vertical run between two floors, at the lowest cost that meets code","Riser-rated cable","Its jacket keeps a fire from climbing the shaft. Plenum cable is allowed there too, but costs more."],
 ["25 Gb/s over 3 m from a server to the top-of-rack switch","Twinax DAC cable","A direct attach copper cable has the modules built in and is the cheapest choice for a few meters."],
 ["10 Gb/s between two buildings 2 km apart","Single-mode fiber","Multimode ends at a few hundred meters. 10GBASE-LR reaches 10 km."]]},

{id:"connect",obj:"1.5",title:"Connectors and Modules",n:6,desc:"Recognize 6 plugs and transceivers by their description.",inst:"Pick the connector or module that fits each description.",pairs:[
 ["Small square fiber connector with a latch, found on most SFP modules","LC","Two of them fit side by side in one SFP: transmit and receive."],
 ["Larger square fiber connector that you push in and pull out","SC","Remember it as the \"square\" or \"stick and click\" connector."],
 ["Round fiber connector with a twist-lock","ST","Remember \"stick and twist\". You find it in older multimode installations."],
 ["One plug with 12 or more fibers for a 40 or 100 Gb/s link","MPO","Multi-fiber push on. Several lanes run side by side."],
 ["Narrow plug on the phone line of a DSL modem","RJ11","It has 6 positions, of which 2 or 4 are wired."],
 ["8-pin plug on an Ethernet patch cable","RJ45","All four pairs are needed for 1 Gb/s."],
 ["Threaded coax connector on a cable modem","F-type","It screws on, so a TV cable doesn't slip off."],
 ["Coax connector with a quarter-turn lock","BNC","Older cameras, test equipment and early Ethernet use it."],
 ["Hot-swap module for a single 1 Gb/s link","SFP","SFP+ has the same size and carries 10 Gb/s."],
 ["Hot-swap module with four lanes for 40 or 100 Gb/s","QSFP","The Q stands for quad. Four lanes of 10 or 25 Gb/s make 40 or 100."]]},

{id:"topo",obj:"1.6",title:"Name the Network Design",n:6,desc:"Match 6 descriptions to a topology or traffic flow.",inst:"Pick the term each description fits.",pairs:[
 ["Every leaf switch connects to every spine switch","Spine and leaf","Any two servers are the same number of hops apart, which suits data centers."],
 ["One pair of switches does the work of both core and distribution","Collapsed core","Two layers in place of three: cheaper and simple enough for one building."],
 ["Access, distribution and core each have their own switches","Three-tier","It scales to a large campus, because every layer has one job."],
 ["Every site has a direct link to every other site","Full mesh","The most robust and the most expensive: 10 sites need 45 links."],
 ["All branches connect to headquarters and to nothing else","Star (hub and spoke)","Few links, but traffic between branches takes a detour, and the hub is a single point of failure."],
 ["One dedicated link joins exactly two buildings","Point to point","The simplest design there is."],
 ["Data centers in a full mesh, and every office built as a star","Hybrid","It mixes two or more topologies, as most real networks do."],
 ["A web server asks the database server in the next rack","East-west traffic","It moves sideways and never leaves the data center."],
 ["A customer on the internet opens the web shop","North-south traffic","It goes into or out of the data center, through the edge firewall."]]},

{id:"ipkind",obj:"1.7",title:"Public, Private or Special?",n:7,desc:"Sort 7 IPv4 addresses. New addresses every time.",inst:"Sort each IPv4 address.",
 note:"Private: 10.0.0.0/8, 172.16.0.0/12 (172.16 to 172.31) and 192.168.0.0/16. APIPA: 169.254.0.0/16. Loopback: 127.0.0.0/8.",pairs:[
 [c("10.200.3.7"),"Private","10.0.0.0/8 is private."],
 [c("172.31.9.40"),"Private","The private block runs from 172.16 to 172.31."],
 [c("172.32.9.40"),"Public","The private block ends at 172.31."],
 [c("192.168.50.1"),"Private","192.168.0.0/16 is private."],
 [c("192.186.50.1"),"Public","Read it again: 186, not 168."],
 [c("169.254.80.12"),"APIPA","The host gave itself this address because no DHCP server answered."],
 [c("127.0.0.1"),"Loopback","The whole 127.0.0.0/8 block means \"this computer\"."]],
 build(){const o=()=>rr(1,254),x=()=>rr(0,255),near=pick([[172,pick([15,32,33,rr(34,99)]),"The private block runs from 172.16 to 172.31, so this one is outside."],[192,pick([167,169,186]),"Only 192.168 is private."],[pick([9,11]),x(),"Only addresses that start with 10 belong to 10.0.0.0/8."]]);
  const all=[[`10.${x()}.${x()}.${o()}`,"Private","10.0.0.0/8 is private."],[`172.${rr(16,31)}.${x()}.${o()}`,"Private","The private block runs from 172.16 to 172.31."],[`192.168.${x()}.${o()}`,"Private","192.168.0.0/16 is private."],
   [`169.254.${rr(1,254)}.${o()}`,"APIPA","The host gave itself this address because no DHCP server answered."],[pick(["127.0.0.1",`127.${x()}.${x()}.${o()}`]),"Loopback","The whole 127.0.0.0/8 block means \"this computer\"."],
   [`${near[0]}.${near[1]}.${x()}.${o()}`,"Public",near[2]],[`${rr(20,99)}.${x()}.${x()}.${o()}`,"Public","It is in none of the reserved blocks, so it can be routed on the internet."]];
  return {inst:this.inst,kind:"bins",rows:shuffle(all).map(([l,a,w])=>({l:c(l),a,w})),choices:["Public","Private","APIPA","Loopback"]}}},

{id:"ipv6types",obj:"1.8",title:"IPv6 Address Types",n:6,desc:"Identify 6 IPv6 addresses by their first digits.",inst:"A packet capture shows these IPv6 addresses. Identify the type of each one.",pairs:[
 [c("2600:1f18:4a3:6e00::25"),"Global unicast","Everything in 2000::/3 (it starts with 2 or 3) is routable on the internet."],
 [c("fd12:3456:789a:1::25"),"Unique local","fc00::/7 is private, like 10.0.0.0/8 in IPv4. In practice you see fd."],
 [c("fe80::1c2b:3aff:fe4d:12a7"),"Link-local","fe80::/10 works on the local link only. Every IPv6 interface has one."],
 [c("ff02::1"),"All-nodes multicast","It reaches every IPv6 host on the link, the closest thing to a broadcast."],
 [c("ff02::1:ff4d:12a7"),"Solicited-node multicast","Neighbor Discovery uses it in place of an ARP broadcast. The last 24 bits come from the address it looks for."],
 [c("::1"),"Loopback","The IPv6 version of 127.0.0.1."],
 [c("::"),"Unspecified","The source of a host that has no address yet."],
 [c("::ffff:192.0.2.10"),"IPv4-mapped","An IPv4 address written in IPv6 form, so that one program can serve both."],
 [c("64:ff9b::c000:20a"),"NAT64 prefix","64:ff9b::/96 with an IPv4 address at the end: c000:20a is 192.0.2.10."]]},

{id:"modern",obj:"1.8",title:"Modern Network Terms",n:6,desc:"Match 6 descriptions to SD-WAN, VXLAN, zero trust and others.",inst:"Pick the technology each description fits.",pairs:[
 ["A central controller tells every switch how to forward","SDN","The control plane moves out of the devices. Applications talk to the controller through an API."],
 ["Branch routers set themselves up and choose the best of several internet links per application","SD-WAN","It doesn't care which transport it gets: MPLS, broadband or LTE."],
 ["Layer 2 networks stretch between data centers across a layer 3 network","VXLAN","It packs frames into UDP and allows about 16 million segments. VLANs stop at 4,094."],
 ["Every request is checked, even if it comes from inside the network","Zero trust","Being inside earns nothing: policy-based authentication and least privilege for everyone."],
 ["The WAN and its security come together as one cloud service","SASE","Secure access service edge. SSE is the security half without the WAN."],
 ["Switch configurations live in version control, and playbooks apply them","Infrastructure as code","Changes can be reviewed, repeated and rolled back, and drift shows up at once."],
 ["Every host runs IPv4 and IPv6 at the same time","Dual stack","The usual way to migrate, because nothing breaks on the way."],
 ["IPv6 packets cross an IPv4-only network inside IPv4 packets","Tunneling","The network in between sees only IPv4."],
 ["Phones that have only IPv6 reach a server that has only IPv4","NAT64","It translates between the two protocols, usually together with DNS64."]]},

/* ---------- 2.0 Network implementation ---------- */
{id:"lpm",obj:"2.1",title:"Which Route Wins?",n:5,desc:"Read a routing table and choose the next hop for 5 packets. New table every time.",inst:"",
 note:"The longest matching prefix always wins. Administrative distance and metric only decide between routes to the same prefix.",pairs:[
 ["Matches 10.0.0.0/8 and 10.4.0.0/16","10.4.0.0/16","The longer prefix describes the destination more exactly."],
 ["Matches 10.4.0.0/16 and 10.4.7.0/24","10.4.7.0/24","24 matching bits beat 16."],
 ["Matches only 0.0.0.0/0","Default route","It matches everything, with zero bits, so it is used only when nothing else fits."],
 ["Matches 10.4.7.0/24 and 10.4.7.192/28, for the destination 10.4.7.200","10.4.7.192/28","192 to 207 is inside the /28."],
 ["Same prefix from OSPF (110) and a static route (1)","Static route","With equal prefixes the lower administrative distance wins."]],
 build(){const a=rr(2,60),b=rr(2,120),q=16*rr(4,14),pub=pick(["198.51.100.","203.0.113."]);
  const T=[["0.0.0.0",0,"203.0.113.1","S*"],["10.0.0.0",8,"10.255.0.1","O"],[`10.${a}.0.0`,16,"10.255.0.5","O"],[`10.${a}.${b}.0`,24,"10.255.0.9","O"],[`10.${a}.${b}.${q}`,28,"10.255.0.13","S"],["172.16.0.0",12,"10.255.0.17","B"]];
  const D=[`10.${a}.${b}.${q+rr(1,14)}`,`10.${a}.${b}.${pick([rr(2,60),q>=224?rr(65,200):q+rr(17,28)].filter(n=>n<255&&(n<q||n>q+15)))}`,`10.${a}.${b+rr(1,100)}.${rr(1,254)}`,`10.${a+rr(1,100)}.${rr(0,255)}.${rr(1,254)}`,`172.${rr(16,31)}.${rr(0,255)}.${rr(1,254)}`,pick([`172.${rr(32,60)}.4.${rr(1,254)}`,pub+rr(20,200)])];
  const hits=ip=>T.filter(r=>fwIn(ip,[r[0],r[1]])).sort((x,y)=>y[1]-x[1]);
  return {inst:`This is the router's table. Which next hop does it use for each destination?`,xname:"show ip route",exhibit:T.map(r=>`${r[3].padEnd(3)}${(r[0]+"/"+r[1]).padEnd(19)}via ${r[2]}`).join("\n"),
   rows:sample(D,5).map(ip=>{const h=hits(ip);return {l:c(ip),a:h[0][2],w:h.length===1?"Only the default route matches.":`It matches ${h.map(r=>"/"+r[1]).join(", ").replace(/, ([^,]*)$/," and $1")}. The longest, <b>${h[0][0]}/${h[0][1]}</b>, wins.`}}),choices:T.map(r=>r[2]),kind:"match"}}},

{id:"routing",obj:"2.1",title:"Routing Building Blocks",n:6,desc:"Match 6 descriptions to routing protocols, NAT and gateway redundancy.",inst:"Pick the term each description fits.",pairs:[
 ["Open standard that splits a network into areas and counts cost by bandwidth","OSPF","A link-state protocol. Its administrative distance on Cisco is 110."],
 ["Joins the networks of different companies and providers on the internet","BGP","It chooses paths between autonomous systems by policy, over TCP 179."],
 ["Made by Cisco, keeps a backup route ready and weighs bandwidth and delay","EIGRP","Administrative distance 90, so on Cisco it beats OSPF for the same route."],
 ["A route an administrator typed in by hand","Static route","Administrative distance 1. It never changes by itself, which suits a site with one way out."],
 ["Used when no other line of the table matches","Default route","0.0.0.0/0 is the shortest possible prefix, so any other match beats it."],
 ["Two routers share one virtual gateway address, and the second takes over in a failure","FHRP","VRRP and HSRP are examples. The clients never change their gateway."],
 ["Hundreds of inside hosts go out through one public address","PAT","Port address translation tells the connections apart by port number."],
 ["One router interface is the gateway of several VLANs","Subinterfaces","Router on a stick: each subinterface has its own VLAN tag and address."],
 ["Decides between OSPF and a static route to the same prefix","Administrative distance","It says how much a source is trusted. Lower wins. Metric compares routes of one protocol only."]]},

{id:"swports",obj:"2.2",title:"Set Up the Switch Port",n:6,desc:"Choose the port settings for 6 devices.",inst:"You're preparing a new access switch. Pick the setting each port needs.",pairs:[
 ["An office PC","Access port in the data VLAN","The PC sends untagged frames, and the switch puts them in one VLAN."],
 ["A desk phone with a PC plugged into the back of it","Access port with a voice VLAN","The phone tags its calls for the voice VLAN. The PC's frames stay untagged."],
 ["The uplink to the next switch, for all VLANs","802.1Q trunk","It carries many VLANs on one cable and tags each frame with its VLAN."],
 ["Two parallel cables to the same switch that should share the load","LACP port channel","Spanning tree sees one link, so neither cable is blocked."],
 ["A wall jack in an empty office","Shut down, in an unused VLAN","An open jack is an invitation to anyone who walks in."],
 ["The storage network, where every device uses jumbo frames","MTU of 9000","Every device on the path needs it. One port left at 1500 drops the big frames."],
 ["An old machine that only runs at 100 Mb/s, full duplex, with negotiation turned off","Speed and duplex set by hand","If only one side negotiates, that side falls back to half duplex, and you get a duplex mismatch."],
 ["A sensor that needs a copy of the server's traffic","Mirror (SPAN) destination","The port sends copies and does no normal switching any more."]]},

{id:"stp",obj:"2.2",kind:"place",title:"Spanning Tree Roles",desc:"Find the root bridge and label all 6 ports. New switches every time.",inst:"",
 note:"Three steps: the lowest bridge ID (priority, then MAC address) becomes the root. Every other switch picks its best path to the root as its root port. On each link that's left, the switch with the better bridge ID keeps its port open.",pairs:[
 ["Any port of the root bridge","Designated","The root bridge forwards on all its ports."],
 ["The port with the cheapest path to the root bridge","Root port","Every switch except the root has exactly one."],
 ["On a link between two other switches, the end with the lower bridge ID","Designated","One side of every link has to forward."],
 ["On that link, the end with the higher bridge ID","Blocked","This is what breaks the loop. It opens again if another link fails."],
 ["The port that connects a PC","Designated","With PortFast it skips the waiting time, because a PC can't cause a loop."]],
 build(){const hex=()=>rr(16,255).toString(16),macs=shuffle([rr(16,79),rr(80,149),rr(150,255)]).map(m=>`00:1a:2b:${hex()}:${hex()}:${m.toString(16)}`),mid=m=>parseInt(m.split(":").join("").slice(6),16);
  const eq=Math.random()<.4,low=ri(3),pr=[0,1,2].map(i=>eq?32768:i===low?pick([4096,8192]):Math.random()<.5?32768:28672);
  const sw=[0,1,2].map(i=>({n:"SW"+(i+1),p:pr[i],m:macs[i]})),better=(x,y)=>x.p!==y.p?x.p<y.p:mid(x.m)<mid(y.m),why=(x,y)=>x.p!==y.p?`priority ${x.p} beats ${y.p}`:"the priorities are equal, and its MAC address is lower";
  const root=sw.reduce((a,b)=>better(b,a)?b:a),oth=sw.filter(s=>s!==root),win=better(oth[0],oth[1])?oth[0]:oth[1],los=win===oth[0]?oth[1]:oth[0];
  const role=(s,t)=>s===root?["Designated",`${s.n} is the root bridge, and the root forwards on all its ports.`]:t===root?["Root port",`${s.n} reaches the root directly on this port, which is its cheapest path.`]:s===win?["Designated",`${s.n} against ${t.n}: ${why(s,t)}, so ${s.n} forwards on this link.`]:["Blocked",`${t.n} wins this link: ${why(t,s)}. So ${s.n} blocks its end, which breaks the loop.`];
  const E=[[0,1,36.5,30],[0,2,63.5,30],[1,0,25,48],[2,0,75,48],[1,2,31,90],[2,1,69,90]],lab=(i,j)=>`${sw[i].n}, port to ${sw[j].n}`;
  return {inst:"Three switches are cabled in a ring with equal links. Work out the root bridge first, then label every port.",kind:"place",
   rows:E.map(([i,j])=>{const r=role(sw[i],sw[j]);return {l:lab(i,j),a:r[0],w:r[1]}}),choices:["Root port","Designated","Blocked"],
   map:{w:100,h:100,links:[[50,10,15,64],[50,10,85,64],[15,64,15,90],[15,90,85,90],[85,90,85,64]],nodes:[[50,9],[15,66],[85,66]].map(([x,y],i)=>[x,y,`<b>${sw[i].n}</b><br>priority ${sw[i].p}<br>…${sw[i].m.slice(9)}`]),slots:Object.fromEntries(E.map(([i,j,x,y])=>[lab(i,j),[x,y]]))}}}},

{id:"bands",obj:"2.3",title:"2.4, 5 or 6 GHz?",n:7,desc:"Sort 7 facts by Wi-Fi band.",inst:"Sort each fact by the band it describes.",
 note:"Lower frequencies reach farther, higher ones have more room. 2.4 GHz is slow and crowded, 6 GHz is fast and short.",pairs:[
 ["Only channels 1, 6 and 11 don't overlap","2.4 GHz","The band is so narrow that three 20 MHz channels fill it."],
 ["Reaches farthest through walls","2.4 GHz","Lower frequencies are absorbed less."],
 ["A microwave oven or Bluetooth can disturb it","2.4 GHz","They use the same frequencies."],
 ["Some of its channels are shared with radar (DFS)","5 GHz","The access point has to leave a DFS channel when it hears radar."],
 ["802.11ac (Wi-Fi 5) works only here","5 GHz","Wi-Fi 4 and Wi-Fi 6 also use 2.4 GHz."],
 ["802.11a used it back in 1999","5 GHz","802.11b came out in the same year for 2.4 GHz."],
 ["Opened up with Wi-Fi 6E","6 GHz","The E stands for extended."],
 ["WPA2 isn't allowed here","6 GHz","Networks need WPA3, or Enhanced Open if there is no password."],
 ["Has room for 320 MHz channels in Wi-Fi 7","6 GHz","No other band has that much space in one piece."]]},

{id:"wlan",obj:"2.3",title:"Wireless Building Blocks",n:6,desc:"Match 6 descriptions to wireless terms.",inst:"Pick the wireless term each description fits.",pairs:[
 ["Every employee signs in to the Wi-Fi with their own account","WPA3-Enterprise","802.1X asks a RADIUS server. If someone leaves, you disable one account."],
 ["Everyone in a small office types the same passphrase","WPA3-Personal","A pre-shared key. If someone leaves, everybody needs a new one."],
 ["The MAC address of one access point's radio","BSSID","It tells you which access point a client is really using."],
 ["One network name on many access points, so that users can roam","ESSID","Same name and same security on every access point."],
 ["Visitors accept the terms on a web page before they get online","Captive portal","Typical for guest networks in hotels and shops."],
 ["Gets its whole configuration from a controller","Lightweight access point","Dozens can be managed at once."],
 ["Is set up on its own, one by one","Autonomous access point","Fine for one or two, tiresome for fifty."],
 ["Sends equally in every direction around it","Omnidirectional antenna","The usual choice in the middle of a room."],
 ["Aims the signal at a building across the street","Directional antenna","Yagi and parabolic antennas are examples."],
 ["Two laptops connect without any access point","Ad hoc network","Also called an independent basic service set."],
 ["Nudges clients that can use 5 GHz away from 2.4 GHz","Band steering","It keeps the crowded band free for devices that have no choice."]]},

{id:"rack",obj:"2.4",title:"Rack and Airflow Planner",n:6,desc:"Place 6 pieces of rack gear for weight, cabling and cooling.",inst:"You're filling a new rack in a room with hot and cold aisles and cable trays above the racks. Choose the BEST place for each item.",pairs:[
 ["Server front (air intake)","Facing the cold aisle","Cool air goes in at the front. Turned around, it would breathe the hot exhaust."],
 ["Server rear (exhaust)","Facing the hot aisle","All exhausts blow into the same aisle, where the warm air is taken away."],
 ["Switch with port-side intake","Ports toward the cold aisle","The air goes in on the side of the ports."],
 ["Switch with port-side exhaust","Ports toward the hot aisle","The air comes out on the side of the ports. Check the fan direction before you order."],
 ["Horizontal cable manager","1U between patch panel and switch","The patch cords get a path and don't hang in front of the ports."],
 ["UPS and battery packs","Bottom of the rack","Batteries are the heaviest parts. Low weight keeps the rack from tipping over."],
 ["Zero-U PDU","Upright on the rear rails","It takes no rack units and puts an outlet next to every device."],
 ["Empty rack units","Covered with blanking panels","Through open gaps, hot air would flow back to the front."],
 ["Patch panel for the horizontal runs","Top of the rack","It's nearest to the cable trays, so the permanent cables stay short and out of the way."]]},

{id:"install",obj:"2.4",title:"Rooms, Power and Climate",n:6,desc:"Match 6 descriptions to installation terms.",inst:"The new office is being fitted out. Pick the term each description fits.",pairs:[
 ["The room where the provider's line enters the building","MDF","Main distribution frame. The backbone to the other floors starts here."],
 ["The closet on each floor that feeds the desks","IDF","Intermediate distribution frame, connected to the MDF by the backbone."],
 ["Batteries that bridge the time until the generator runs","UPS","It covers minutes, not hours. The generator covers hours."],
 ["Spreads the power to the devices in one rack","PDU","Power distribution unit. A metered one shows the load, so you don't overload the circuit."],
 ["Puts out a fire without ruining the electronics","Clean agent system","It uses gas. Water from sprinklers would finish off what the fire left."],
 ["The place where the strands of the backbone fiber end","Fiber distribution panel","It protects the splices and lets you patch without touching the backbone."],
 ["What builds up when the air is too dry","Static electricity","Below about 40% humidity, a discharge can damage components."],
 ["What forms when the air is too humid","Condensation","Water drops lead to corrosion and short circuits."],
 ["1.75 inches of height in a rack","Rack unit (U)","A standard full rack has 42 of them."]]},

/* ---------- 3.0 Network operations ---------- */
{id:"docs",obj:"3.1",title:"Which Document?",n:6,desc:"Choose the document that answers 6 questions.",inst:"Each question has its answer in one document. Pick it.",pairs:[
 ["Which wall jack does patch panel port 17 go to?","Cable map","Jacks, panels and ports with their labels."],
 ["Which subnets and VLANs exist, and where are they routed?","Logical network diagram","It shows how traffic flows, not where the boxes stand."],
 ["In which room is the switch, and which cable leads there?","Physical network diagram","Devices, cables and places as they really are."],
 ["Which devices are in units 20 to 24?","Rack diagram","One drawing per rack, unit by unit."],
 ["Which addresses in 10.20.0.0/16 are still free?","IPAM","IP address management keeps track of subnets, addresses and who has them."],
 ["When does the support for this firewall end?","Asset inventory","Serial numbers, licenses, warranty and end-of-support dates."],
 ["Where in the building is the Wi-Fi too weak?","Wireless heat map","The result of a site survey, drawn on the floor plan."],
 ["How fast must the provider react to an outage?","SLA","The service-level agreement promises numbers and says what happens if they're missed."],
 ["What should this router's configuration look like?","Golden configuration","The approved baseline. Anything that differs from it is drift."]]},

{id:"change",obj:"3.1",title:"A Change, Done Properly",desc:"Put the 7 stages of a planned change in order.",inst:"The core switch needs new firmware. Put the change process in order.",
 note:"The two stages people skip are the ones that hurt: the backup before the change and the documentation after it.",steps:[
 ["Submit a change request that says what and why","Without a request, nobody else knows that something is about to change."],
 ["Work out the risk, the impact and the way back","The board can only decide if it knows what could go wrong and how you would undo it."],
 ["Get the approval and a maintenance window","Approval comes before any work."],
 ["Tell the users about the downtime","They need the date, so this follows the approval."],
 ["Back up the configuration, then make the change","The backup is your way back, so it must exist before the first command."],
 ["Test, and roll back if something is wrong","Do it inside the window, while the users still expect trouble."],
 ["Update the documentation and close the request","The next technician works from the diagram, not from your memory."]]},

{id:"sources",obj:"3.2",title:"Pick the Monitoring Source",n:6,desc:"Choose the tool that answers 6 monitoring questions.",inst:"The network team needs these answers. Pick the source that gives each one BEST.",pairs:[
 ["Who used up the internet line last night, and with whom did they talk?","Flow data (NetFlow)","It records who talked to whom, how long and how much, without the contents."],
 ["How did the CPU load of the router develop over 30 days?","SNMP polling","The manager asks every few minutes and draws the curve."],
 ["Tell me the moment a power supply fails","SNMP trap","The device reports by itself and doesn't wait to be asked."],
 ["What exactly did the server answer in the failed handshake?","Packet capture","Only a capture shows the contents, byte by byte."],
 ["Did the same account fail on the VPN, the firewall and the file server?","SIEM","It collects the logs of many systems and connects events that belong together."],
 ["Keep the messages of all switches in one place, even if a switch dies","Syslog server","The local log is lost in a reboot. The copy on the server isn't."],
 ["Is this amount of traffic normal for a Monday?","Baseline","Without a record of normal you can't recognize what's unusual."],
 ["Feed the IDS a copy of everything on port 12","Port mirroring","The switch copies the frames to the sensor's port."]]},

{id:"sevs",obj:"3.2",title:"Syslog Severity Ladder",desc:"Put the 8 syslog levels in order, from worst to harmless.",inst:"Put the syslog severity levels in order, from 0 (the worst) to 7.",
 note:"A memory aid: Every Admin Can Easily Write New Incident Diaries. If you log at level 4, you get levels 0 to 4.",steps:[
 ["Emergency","The system is unusable.","Level 0"],
 ["Alert","Somebody has to act right now.","Level 1"],
 ["Critical","A critical condition, such as a hardware failure.","Level 2"],
 ["Error","Something failed. Cisco reports an interface that goes down at this level.","Level 3"],
 ["Warning","It still works, but it may become a problem.","Level 4"],
 ["Notice","Normal, but worth knowing, such as a configuration change.","Level 5"],
 ["Informational","Ordinary messages about ordinary work.","Level 6"],
 ["Debug","Every detail. Turn it on only while you're looking for a fault.","Level 7"]]},

{id:"drterms",obj:"3.3",title:"Disaster Recovery Terms",n:6,desc:"Match 6 descriptions from a recovery plan to the right term.",inst:"The recovery plan uses these descriptions. Pick the term each one defines.",pairs:[
 ["The longest that a system may stay down","RTO","Recovery time objective. It looks forward from the outage: when must it work again?"],
 ["The most data the business can afford to lose","RPO","Recovery point objective. It looks back from the outage: how old may the last backup be?"],
 ["The average time a repair takes","MTTR","Mean time to repair. Spare parts on the shelf make it shorter."],
 ["The average time a device runs before it breaks","MTBF","Mean time between failures. Higher is better."],
 ["A second site with equipment and current data that takes over within minutes","Hot site","The fastest and most expensive choice."],
 ["A second site with power, network and some equipment, ready in a day or so","Warm site","The data still has to be restored."],
 ["An empty room with power, ready in days or weeks","Cold site","The cheapest choice and the slowest."],
 ["Both sites work at the same time and share the load","Active-active","Nothing stands idle, and the loss of one site means less capacity, not an outage."],
 ["The second firewall does nothing until the first one fails","Active-passive","Simple, but you pay for a device that waits."],
 ["The team talks through a disaster around a table","Tabletop exercise","Nobody touches a system. A validation test really switches over."]]},

{id:"dora",obj:"3.4",title:"How a Laptop Gets Its Address",desc:"Put a DHCP exchange across a router in order.",inst:"A laptop is plugged in. The DHCP server is in another subnet. Put the exchange in order.",
 note:"DORA: discover, offer, request, acknowledge. The relay is the extra step when the server isn't in the same VLAN.",steps:[
 ["The laptop broadcasts a DHCPDISCOVER","Its source address is 0.0.0.0, because it has none yet."],
 ["The router relays the message to the server","Broadcasts stop at a router. The IP helper address passes this one on as unicast."],
 ["The server answers with a DHCPOFFER","The relay's address tells the server which scope to use."],
 ["The laptop asks for that address with a DHCPREQUEST","It's a broadcast again, so that other servers see their offer was declined."],
 ["The server confirms with a DHCPACK","Now the lease is recorded, together with the gateway and the DNS servers."],
 ["The laptop checks with ARP that nobody uses the address, then starts to use it","If somebody answers, it declines and starts over."]]},

{id:"dns",obj:"3.4",title:"DNS Record Builder",n:6,desc:"Pick the record type for 6 DNS needs.",inst:"Choose the DNS record type that meets each need.",pairs:[
 ["Point www.example.com to an IPv4 address","A","An address record. The IPv6 version is AAAA."],
 ["Send the domain's email to its mail server","MX","Mail exchanger. The lowest preference number is tried first."],
 ["Say which servers are authoritative for the zone","NS","Name server records also hand a subdomain to other servers."],
 ["Point a hostname to an IPv6 address","AAAA","Four As, because an IPv6 address is four times as long as an IPv4 address."],
 ["Make shop.example.com another name for store.example.net","CNAME","An alias points to a name, never to an address."],
 ["Find the name that belongs to 10.0.0.5","PTR","A pointer record in the reverse zone, here 5.0.0.10.in-addr.arpa."],
 ["Hold the zone's serial number and timers","SOA","Start of authority. Secondary servers compare the serial number to see if they need a new copy."],
 ["Publish the domain's SPF policy","TXT","SPF, DKIM and DMARC are all stored as text records."]]},

{id:"dnsorder",obj:"3.4",title:"A Name Becomes an Address",desc:"Follow a DNS lookup from the PC to the authoritative server.",inst:"A PC opens www.example.com for the first time, and nothing is cached. Put the lookup in order.",
 note:"The PC asks one recursive question. The resolver does the walking: root, top-level domain, authoritative server.",steps:[
 ["The PC looks in its own cache and hosts file","No packet leaves the PC if the answer is already there. A wrong line in the hosts file wins too."],
 ["The PC asks its DNS resolver","A recursive query: give me the answer, not a hint."],
 ["The resolver asks a root server","The root doesn't know the address. It points to the servers for .com."],
 ["The resolver asks a .com server","It points to the name servers of example.com."],
 ["The resolver asks the name server of example.com","This one is authoritative: it has the A record."],
 ["The resolver stores the answer and gives it to the PC","It keeps it as long as the TTL says. That's why a changed record takes a while to reach everyone."]]},

{id:"dhcp",obj:"3.4",title:"Address and Time Services",n:6,desc:"Match 6 needs to DHCP, SLAAC and time settings.",inst:"Pick the setting or service that meets each need.",pairs:[
 ["The range of addresses a server may hand out in a subnet","Scope","One scope per subnet."],
 ["The printer gets the same address every time, from the DHCP server","Reservation","The server ties the address to the printer's MAC address."],
 ["Ten addresses in the middle of the range must never be handed out","Exclusion","For devices that have a static address inside the range."],
 ["How long a client may keep its address","Lease time","Short for guests who come and go, long for desk PCs."],
 ["Clients in VLAN 30 reach a server in VLAN 10","DHCP relay","The IP helper address on the VLAN's gateway passes the broadcast on."],
 ["Tell the clients their gateway and DNS servers","DHCP options","Option 3 is the gateway, option 6 the DNS servers."],
 ["An IPv6 host builds its own address from the router's announcement","SLAAC","Stateless address autoconfiguration: the prefix comes from the router, the rest from the host."],
 ["Keep all clocks within a few milliseconds","NTP","UDP 123. The lower the stratum, the closer to the reference clock."],
 ["Keep machines within a microsecond of each other","PTP","Precision Time Protocol, with time stamps made in the hardware."],
 ["Make sure nobody can fake the time messages","NTS","Network Time Security adds keys and signatures to NTP."]]},

{id:"remote",obj:"3.5",title:"Ways In From Outside",n:6,desc:"Choose the access method for 6 situations.",inst:"Pick the access method each situation calls for or describes.",pairs:[
 ["Two offices stay connected over the internet, and the users notice nothing","Site-to-site VPN","The routers or firewalls keep the tunnel up. The PCs need no software."],
 ["Everything a remote laptop sends goes through the company first","Full tunnel","Company filters also apply to web browsing, but the company's line carries all of it."],
 ["Only traffic for company subnets goes into the tunnel","Split tunnel","It saves bandwidth, but the rest of the traffic isn't inspected."],
 ["A contractor opens one internal web page with nothing but a browser","Clientless VPN","It runs over HTTPS. It reaches web applications, not the whole network."],
 ["Admins sign in to one hardened server first and go on from there","Jump box","One guarded door to the management network, with one log."],
 ["The router is down, and you reach its console port over a cellular modem","Out-of-band management","It doesn't depend on the network that just failed."],
 ["An encrypted command line over the normal network","SSH","In-band management on TCP 22."],
 ["A script reads and changes settings with web calls","API","Automation talks to the device in a fixed format, not through a screen."]]},

/* ---------- 4.0 Network security ---------- */
{id:"access",obj:"4.1",title:"Who May Do What?",n:6,desc:"Match 6 descriptions to authentication and authorization terms.",inst:"Pick the term each description fits.",pairs:[
 ["A password and then a code from a phone app","MFA","Two different factors: something you know and something you have."],
 ["Sign in once, open every application","SSO","Convenient, so protect that one sign-in with MFA."],
 ["Checks administrators on network devices, command by command, and encrypts everything","TACACS+","TCP 49. It separates authentication, authorization and accounting."],
 ["Checks Wi-Fi and VPN users and encrypts only the password","RADIUS","UDP 1812 and 1813."],
 ["The directory that stores the users and groups","LDAP","Port 389, or 636 with TLS. Active Directory speaks it."],
 ["Tells a web application that the company has already checked the user","SAML","The identity provider signs a statement, and the application trusts it."],
 ["Rights belong to the job, and people get them through their job","RBAC","Role-based access control: a new accountant gets the accounting role."],
 ["Everyone gets only what the work needs","Least privilege","A stolen account can then do less damage."],
 ["Signing in works only inside a marked area on the map","Geofencing","It uses the device's location."]]},

{id:"secterms",obj:"4.1",title:"Security Vocabulary",n:6,desc:"Match 6 descriptions to security terms and rules.",inst:"Pick the term each description fits.",pairs:[
 ["A missing patch on a web server","Vulnerability","A weakness. By itself it does nothing."],
 ["The program that uses the missing patch to get in","Exploit","It turns a weakness into a break-in."],
 ["A criminal group that looks for unpatched servers","Threat","Anyone or anything that could do harm."],
 ["How likely the harm is, and how bad it would be","Risk","It needs all of it: a threat, a weakness and something to lose."],
 ["A fake server that exists only to be attacked and watched","Honeypot","Nobody has a reason to touch it, so every visit is interesting. Several of them make a honeynet."],
 ["Nobody can change a message without being noticed","Integrity","The I in CIA. Hashes and signatures provide it."],
 ["Only the right people can read the data","Confidentiality","The C in CIA. Encryption and access rights provide it."],
 ["Rules for everyone who handles payment cards","PCI DSS","One reason why card terminals get their own network segment."],
 ["The European law on personal data","GDPR","It applies to any company that handles the data of people in the EU."],
 ["The data may not leave the country","Data locality","It decides which cloud region you may use."]]},

{id:"named",obj:"4.2",title:"Name the Attack",n:7,desc:"Recognize 7 attacks from what you see.",inst:"The security team collected these reports. Name each attack.",pairs:[
 ["A switch's address table is full, and it sends every frame to every port","MAC flooding","The attacker sends thousands of fake MAC addresses. Port security limits them."],
 ["A PC claims the gateway's IP address with its own MAC address","ARP spoofing","All traffic to the gateway then passes through the attacker."],
 ["A frame carries two VLAN tags, and the second one names the server VLAN","VLAN hopping","The first switch removes the outer tag, and the next one reads the inner one."],
 ["An access point in the parking lot uses the company's network name","Evil twin","Clients connect by name and send their logins to the attacker."],
 ["An employee plugs a private access point into the office network","Rogue access point","No bad intent is needed. It opens the network to everyone in range."],
 ["PCs suddenly get addresses and a gateway from an unknown device","Rogue DHCP server","Often just a home router with its LAN port plugged in. DHCP snooping blocks it."],
 ["Thousands of hacked cameras flood one website","DDoS","Distributed: there are too many sources to block them one by one."],
 ["An email leads to a copy of the company's sign-in page","Phishing","It attacks people, not technology."],
 ["Someone carrying boxes is let in through the badge door","Tailgating","Politeness is the weakness here."],
 ["A resolver stores a false address for the bank's name","DNS poisoning","Everyone who asks this resolver ends up on the wrong server."],
 ["An attacker searches the trash for network diagrams","Dumpster diving","A shredder stops it."]]},

{id:"attack",obj:"4.3",title:"Attack and Defense",n:6,desc:"Match 6 attacks to the control that stops them.",inst:"Select the control that BEST stops each attack.",pairs:[
 ["Visitors follow employees through a secure door","Access control vestibule","Two doors that never open together let one person through at a time."],
 ["A rogue DHCP server hands out addresses","DHCP snooping","Only ports you trust may send offers."],
 ["ARP poisoning in the user VLAN","Dynamic ARP Inspection","It compares ARP messages with the table that DHCP snooping built."],
 ["A user plugs a switch into their desk port","BPDU guard","The port shuts down as soon as it hears a spanning tree message."],
 ["Unknown devices are plugged into wall jacks","802.1X (NAC)","Without a valid sign-in, the port stays closed."],
 ["Forged DNS answers fill the resolver's cache","DNSSEC","The records are signed, so the resolver can reject a forged one."],
 ["Thousands of fake MAC addresses fill the switch's table","Port security","It limits how many addresses a port may learn."],
 ["VLAN hopping with two tags","Unused native VLAN","The trick works only from the native VLAN, so nobody should be in it."],
 ["Users open web addresses that are known to be malicious","URL filtering","The firewall compares each address with a list of categories."]]},

{id:"zones",obj:"4.3",kind:"place",title:"Place the Devices by Zone",desc:"Put 6 devices where they belong in a segmented network.",inst:"The diagram has six empty spots. Put the right device in each one.",more:["Hub"],
 note:"Read a design like this from the outside in: what can the internet reach, what can the staff reach, and what must stay out of reach of both?",pairs:[
 ["All traffic between the internet and the company passes here","Next-gen firewall","It's the only way between the zones, so it can filter all of them."],
 ["In the screened subnet, open to the internet","Web server","If it is broken into, the firewall still stands between it and the inside."],
 ["Routes between the internal VLANs","Layer 3 switch","It has a gateway address (SVI) for every VLAN."],
 ["Gets a copy of the traffic and raises alerts","IDS sensor","It hangs on a mirror port. It can warn, but it isn't in the path."],
 ["Connects the staff's laptops without cables","Access point","It bridges the Wi-Fi to the staff VLAN."],
 ["In the server VLAN, out of reach of the internet","Database server","Only the web server may ask it, through a single firewall rule."]],
 map:{w:100,h:96,links:[[50,8,50,48],[50,27,83,27],[50,48,17,48],[50,48,20,78],[50,48,80,78]],
  nodes:[[50,7,"Internet"],[83,14,"Screened subnet"],[17,61,"Mirror port"],[20,91,"Staff VLAN"],[80,91,"Server VLAN"]],
  slots:{"All traffic between the internet and the company passes here":[50,27],"In the screened subnet, open to the internet":[83,27],"Routes between the internal VLANs":[50,49],"Gets a copy of the traffic and raises alerts":[17,48],"Connects the staff's laptops without cables":[20,78],"In the server VLAN, out of reach of the internet":[80,78]}}},

{id:"fworder",obj:"4.3",kind:"order",title:"Firewall Rule Order",desc:"Put 5 rules in the only order that enforces the policy. New rules every time.",inst:"",
 note:"Exceptions first, general rules last. A rule that comes after a wider one never gets a chance.",pairs:[
 ["Block one host","First","It is the narrowest rule. Any permit above it would let the host in."],
 ["Permit one subnet to one service","Before the wider deny","It's an exception to the rule that follows."],
 ["Deny that service to everyone else","After the exception","Above it, it would block the admins too."],
 ["Permit everything else between the internal networks","Near the end","It's wide, so all exceptions must come before it."],
 ["Deny everything","Last","It writes down the implicit deny, so that you can log it."]],
 build(){const F=fwSet(),w=["The narrowest rule. Any permit above it would let the quarantined laptop in.",`The exception for the admins must come before the rule that closes ${F.svc[0]} for everyone.`,`It closes ${F.svc[0]} for the rest. After the next rule, it would come too late.`,"A wide permit for the other services. All exceptions are above it.","Deny everything that no rule has allowed."];
   return {inst:`Policy for the server subnet <b>10.0.${F.s}.0/24</b>:<ul><li>The quarantined laptop <b>10.0.${F.a}.${F.q}</b> is blocked from everything.</li><li>The admin subnet <b>10.0.${F.a}.0/24</b> may use ${F.svc[0]} (TCP ${F.svc[1]}) to the servers.</li><li>No other internal host may use ${F.svc[0]} to the servers.</li><li>Internal hosts (10.0.0.0/16) may use every other service on the servers.</li><li>Everything else is denied.</li></ul>The firewall reads from the top, and the first match wins. Tap the rules in the right order.`,
    rows:F.R.map((r,i)=>({l:"Rule "+(i+1),a:r.t,w:w[i]})),choices:shuffle(F.R.map(r=>r.t)),mono:true}}},

{id:"fwflow",obj:"4.3",title:"Allowed or Denied?",desc:"Follow 6 connections through an access list. New list every time.",inst:"",
 note:"Start at rule 1 for every connection and stop at the first line where protocol, source, destination and port all fit.",pairs:[
 ["Protocol, source, destination and port all fit","This rule decides","The firewall stops reading here."],
 ["Only the port is different","Read the next rule","One field that doesn't fit is enough to skip a rule."],
 ["The rule says ip and the packet is TCP","The protocol fits","ip covers TCP, UDP and ICMP."],
 ["The rule has no port","Every port fits","Without \"eq\" the port doesn't matter."],
 ["No rule fits","Denied","Every access list ends with an implicit deny."]],
 build(){const F=fwSet(),R=F.R,o=rr(31,60),srv=`10.0.${F.s}.${rr(10,200)}`,P=F.svc[1];
   const flows=[{src:`10.0.${F.a}.${F.q}`,dst:srv,proto:"tcp",port:P},{src:`10.0.${F.a}.${F.q}`,dst:srv,proto:"tcp",port:443},{src:`10.0.${F.a}.${rr(10,80)}`,dst:srv,proto:"tcp",port:P},
    {src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"tcp",port:P},{src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"tcp",port:443},{src:`10.0.${F.a}.${rr(10,80)}`,dst:srv,proto:"tcp",port:443},
    {src:"203.0.113.50",dst:srv,proto:"tcp",port:443},{src:`10.0.${o}.${rr(10,200)}`,dst:"8.8.8.8",proto:"udp",port:53},{src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"udp",port:161}];
   const why=f=>{const i=fwMatch(R,f),r=R[i],skip=[];for(let k=0;k<i;k++){const x=R[k];skip.push(!fwIn(f.src,x.src)?`rule ${k+1} is for another source`:!fwIn(f.dst,x.dst)?`rule ${k+1} is for another destination`:x.proto==="tcp"&&f.proto!=="tcp"?`rule ${k+1} is only for TCP`:`rule ${k+1} is only for port ${x.port}`)}
    return `${skip.length?cap(skip.join(", "))+". ":""}Rule ${i+1} fits, and it says ${r.act.toLowerCase()}.`};
   return {inst:`This access list protects the server subnet. The first match wins. For each connection, pick the result and the rule that decides it.`,xname:"Access list",exhibit:R.map((r,i)=>`${i+1}  ${r.t}`).join("\n"),
    rows:sample(flows,6).map(f=>({l:c(`${f.src} → ${f.dst} ${f.proto.toUpperCase()} ${f.port}`),a:fwLabel(R,fwMatch(R,f)),w:why(f)})),choices:R.map((r,i)=>fwLabel(R,i))}}},

/* ---------- 5.0 Network troubleshooting ---------- */
{id:"tsteps",obj:"5.1",title:"Troubleshooting Steps in Order",desc:"Put CompTIA's 7 troubleshooting steps in order.",inst:"Put the CompTIA troubleshooting steps in order.",
 note:"The exam asks for the FIRST or NEXT step again and again. Find out which step the story is in, then take the one after it.",steps:[
 ["Identify the problem","Question the users, look for changes, repeat the fault, gather facts."],
 ["Establish a theory of probable cause","Question the obvious first. Work from the top, from the bottom, or divide and conquer."],
 ["Test the theory to determine the cause","If the theory was wrong, find a new one or escalate."],
 ["Establish a plan of action and identify potential effects","Now you know the cause. Think about who is affected before you touch anything."],
 ["Implement the solution or escalate as necessary","This is the first step that changes the network for good."],
 ["Verify full system functionality and implement preventive measures","Let the user confirm it, and make sure it doesn't come back."],
 ["Document findings, actions, outcomes and lessons learned","It's always last, and it's part of the job."]]},

{id:"steps",obj:"5.1",title:"Which Step Is This?",n:7,desc:"Match 7 actions of a technician to the troubleshooting step.",inst:"A technician does these things during a week. Which step of the methodology is each one?",pairs:[
 ["Asks the user what has changed since yesterday","Identify the problem","Questioning users and asking about changes belong to step 1."],
 ["Reads the logs and tries to make the fault happen again","Identify the problem","Gathering facts comes before any idea about the cause."],
 ["Suspects the patch cable, because the port light is off","Establish a theory","A guess with a reason. Nothing is proven yet."],
 ["Tries a cable that is known to work, to see if the light comes on","Test the theory","The swap is a test. If the light comes on, the theory is confirmed."],
 ["Chooses a maintenance window and writes down how to undo the change","Establish a plan of action","The cause is known. Now the repair is prepared."],
 ["Replaces the switch in the agreed window","Implement the solution","The plan is carried out."],
 ["Has the user work for ten minutes and adds an alert for the future","Verify functionality","It works again, and next time you'll hear about it earlier."],
 ["Writes the cause and the fix into the ticket","Document the findings","The next technician with this fault will find it."]]},

{id:"cablefault",obj:"5.2",title:"Cable and Port Faults",n:6,desc:"Find the physical cause behind 6 symptoms.",inst:"Pick the MOST likely cause of each symptom.",pairs:[
 ["A new fiber link stays dark until the two strands are swapped at one end","Transmit and receive reversed","Each side's transmitter has to reach the other side's receiver."],
 ["Errors appear only while the elevator motor is running","Electromagnetic interference","The cable passes too close to the motor. Move it, shield it or use fiber."],
 ["A copper run of 130 m has a weak and unstable link","Attenuation","The signal fades with distance. Twisted pair ends at 100 m."],
 ["The certifier finds one pair's signal on another pair, near the plug","Crosstalk","The pairs were untwisted too far. Terminate the plug again."],
 ["An access point restarts whenever its second radio turns on","Not enough PoE power","It needs more than the port gives, for example 802.3at in place of 802.3af."],
 ["A single-mode link died after somebody replaced a module with one for multimode","Transceiver mismatch","The wavelength and the fiber type must fit on both ends."],
 ["The port counts frames that are longer than allowed","Giants","The other side sends jumbo frames, and this port still expects 1500 bytes."],
 ["The port counts frames of less than 64 bytes","Runts","Leftovers of collisions, or a failing network card."],
 ["One end counts late collisions, the other CRC errors","Duplex mismatch","One side runs at half duplex and the other at full."],
 ["One cable of a port channel shows \"suspended\"","LACP settings don't match","Speed, VLANs and mode have to be the same on every link of the bundle."]]},

{id:"svcfault",obj:"5.3",title:"Service and Setup Faults",n:6,desc:"Find the wrong setting behind 6 symptoms.",inst:"Pick the MOST likely cause of each symptom.",pairs:[
 ["New PCs in VLAN 30 get 169.254 addresses. All other VLANs are fine","No DHCP relay in that VLAN","The broadcast ends at the gateway, because the IP helper address is missing there."],
 ["Early birds get an address. Whoever comes after 10 a.m. gets none","DHCP scope exhausted","All leases are taken. Make the range larger or the lease time shorter."],
 ["A PC reaches its neighbors, but nothing outside its subnet","Wrong default gateway","Inside the subnet, no gateway is needed. That's why only the rest fails."],
 ["A PC reaches the internet, but not the subnet next door","Subnet mask too wide","It thinks the neighbor subnet is local, so it asks with ARP and never uses the gateway."],
 ["A server drops off the network each time a certain laptop starts","Duplicate IP address","Both use the same address, and the neighbors follow whoever spoke last."],
 ["After someone added a patch cable, every light blinks and nothing works","Switching loop","Broadcasts go around forever. Spanning tree should have blocked one of the ports."],
 ["After a move, a PC gets an address from the guest network","Wrong VLAN on the port","The port decides the VLAN, not the PC."],
 ["The TTL runs out while two routers pass a packet back and forth","Routing loop","Each one thinks that the other knows the way."],
 ["All internal subnets work, but nobody reaches the internet","Missing default route","The router has no line for unknown destinations and drops the packets."],
 ["Websites open, but the new application on TCP 8443 times out","Blocked by an access list","One port fails and the rest works: look for a filter."]]},

{id:"slow",obj:"5.4",title:"Why Is It Slow?",n:6,desc:"Name the performance problem behind 6 complaints.",inst:"Name the performance problem behind each complaint.",pairs:[
 ["Voices in calls sound chopped, because packets arrive at uneven intervals","Jitter","The delay changes from packet to packet. QoS and a jitter buffer help."],
 ["Every click over the satellite link takes more than half a second","Latency","The signal travels to a satellite about 36,000 km up. More bandwidth doesn't help."],
 ["Downloads stall every day at 5 p.m., when the line is at 100%","Congestion","More traffic arrives than the line can carry, so packets wait or are dropped."],
 ["Fast servers and fast PCs, but one old 100 Mb/s switch between them","Bottleneck","The slowest part of the path sets the speed."],
 ["The Wi-Fi drops while the microwave oven is running","Interference","Something other than Wi-Fi disturbs 2.4 GHz. A spectrum analyzer shows it."],
 ["Neighboring access points use channels 1, 3 and 6","Channel overlap","On 2.4 GHz, only 1, 6 and 11 stay out of each other's way."],
 ["The meeting room at the end of the hall shows one bar","Insufficient coverage","The signal is too weak there. It needs another access point."],
 ["A phone holds on to a distant access point while it passes a nearer one","Roaming problem","The client decides when to switch. Tuned power levels and roaming settings help it."],
 ["Everyone is thrown off the Wi-Fi again and again, and a capture shows deauthentication frames","Client disassociation","Somebody forges these frames. Protected management frames, required in WPA3, stop them."]]},

{id:"cmd",obj:"5.5",title:"Right Tool for the Job",n:6,desc:"Match 6 tasks to the right command or tool.",inst:"Pick the command or tool a technician should use for each task.",
 pairs:EXAM.tools.map(t=>[t[1][0].toUpperCase()+t[1].slice(1),t[0],t[3]])},

{id:"showout",obj:"5.5",title:"Read the Output",n:6,desc:"Diagnose 6 problems from command output.",inst:"Each line comes from a switch, a router or a PC. Pick what it tells you.",pairs:[
 [c("arp -a: 10.0.0.1 … (incomplete)"),"The gateway doesn't answer ARP","The PC asked for the MAC address and heard nothing. The gateway is down, unplugged or in another VLAN."],
 [c("Half-duplex, 100Mb/s … 1,204 late collision"),"Duplex mismatch","The other side runs full duplex and talks whenever it likes."],
 [c("R1# show ip route … Gateway of last resort is not set"),"No default route","The router drops every packet for a network that isn't in its table."],
 [c("show ip ospf neighbor: 10.255.0.2  EXSTART/DR"),"MTU differs between two OSPF routers","They see each other but can't exchange their databases. A different MTU is the usual reason."],
 [c("4,812 input errors, 4,790 CRC, 0 frame"),"Damaged cable or interference","Frames arrive corrupted. Check the cable, the plugs and what runs next to it."],
 [c("Gi1/0/7 is down, line protocol is down (err-disabled)"),"Port shut down by a protection","Port security or BPDU guard turned it off. Remove the cause, then shutdown and no shutdown."],
 [c("%CDP-4-NATIVE_VLAN_MISMATCH … Gi0/24 (1), with SW2 Gi0/24 (99)"),"Trunk ends disagree on untagged traffic","This side puts it in VLAN 1, the other in VLAN 99. Set the same native VLAN on both."],
 [c("show ntp associations: ~10.0.0.5  .INIT.  st 16  reach 0"),"The time server never answered","Stratum 16 means not synchronized, and reach 0 means no reply so far."],
 [c("12,488 input errors, 12,488 giants, 0 CRC"),"Frames are larger than the port's MTU","The other side sends jumbo frames. Set the MTU on the whole path."],
 [c("tracert: 1 10.1.1.1 · 2 10.1.2.1 · 3 10.1.1.1 · 4 10.1.2.1 …"),"Routing loop","Two routers send the packet back and forth until the TTL runs out."],
 [c("*** dns1 can't find portal.corp.local: Non-existent domain"),"The name isn't in DNS","The server did answer, so DNS works. The record is missing or the name is misspelled."],
 [c("*** Request to UnKnown timed-out (10.0.0.53)"),"The DNS server doesn't answer","No reply at all: wrong address, server down or UDP 53 blocked."],
 [c("Total output drops: 48,211 … output rate 998 Mbit/s, 1000Mb/s"),"The link is full","More has to go out than the port can send, so the queue drops the rest."],
 [c("Gi1/0/9  auto  off  0.0  Ieee PD  Power denied"),"The PoE budget is used up","The switch has no power left for this device."],
 [c("arp -a: 10.0.0.1 and 10.0.0.77 both aa-bb-cc-11-22-33"),"ARP spoofing","10.0.0.77 claims to be the gateway, so your traffic passes through it."],
 [c("Gi1/0/3 is administratively down, line protocol is down"),"Port switched off in the configuration","Somebody typed shutdown. no shutdown brings it back."],
 [c("Rx Power: -31.8 dBm (low alarm threshold -14.0 dBm)"),"Too much light is lost in the fiber","Look for a dirty connector, a tight bend, a break or the wrong module at the other end."],
 [c("IPv4 Address: 169.254.31.7  Mask: 255.255.0.0"),"No DHCP server answered","Windows gave itself an APIPA address."],
 [c("show interfaces trunk: Gi0/24, VLANs allowed 1,10,20")+" while VLAN 30 users are cut off","A VLAN is missing on the trunk","Only the VLANs on the list get across. Add 30, and don't overwrite the rest."]]}
];
})();
/* ----- An access list with its policy, new for every set: used by the two firewall boards ----- */
function fwIn(ip,[net,p]){if(net==="any")return true;const m=maskOf(p);return ((ip2i(ip.split(".").map(Number))&m)>>>0)===((ip2i(net.split(".").map(Number))&m)>>>0)}
function fwSet(){const a=rr(2,9),s=rr(10,30),q=rr(90,99),svc=pick([["SSH",22],["RDP",3389]]);
  const R=[{act:"DENY",proto:"ip",src:[`10.0.${a}.${q}`,32],dst:["any",0],t:`DENY ip host 10.0.${a}.${q} → any`},
   {act:"PERMIT",proto:"tcp",src:[`10.0.${a}.0`,24],dst:[`10.0.${s}.0`,24],port:svc[1],t:`PERMIT tcp 10.0.${a}.0/24 → 10.0.${s}.0/24 eq ${svc[1]}`},
   {act:"DENY",proto:"tcp",src:["10.0.0.0",16],dst:[`10.0.${s}.0`,24],port:svc[1],t:`DENY tcp 10.0.0.0/16 → 10.0.${s}.0/24 eq ${svc[1]}`},
   {act:"PERMIT",proto:"ip",src:["10.0.0.0",16],dst:[`10.0.${s}.0`,24],t:`PERMIT ip 10.0.0.0/16 → 10.0.${s}.0/24`},
   {act:"DENY",proto:"ip",src:["any",0],dst:["any",0],t:"DENY ip any → any"}];
  return {a,s,q,svc,R}}
function fwMatch(R,f){for(let i=0;i<R.length;i++){const r=R[i];if(r.proto==="tcp"&&f.proto!=="tcp")continue;if(r.port&&r.port!==f.port)continue;
  if(fwIn(f.src,r.src)&&fwIn(f.dst,r.dst))return i}return -1}
function fwLabel(R,i){return i<0?"Denied by the implicit deny":`${R[i].act==="PERMIT"?"Permitted":"Denied"} by rule ${i+1}`}
