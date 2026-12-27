/* =====================================================================
   TASK BOARDS (performance-based questions), A+ Core 1 220-1201
   Row: [what the player reads, right answer, why]. steps: [[step, why, label?]] in the right order.
   Every answer of a board can be offered for its other rows, so each row must fit exactly one of them.
   Keep the ids: best scores are saved by id.
   ===================================================================== */
EXAM.sims=[

/* ---------- 1.0 Mobile devices ---------- */
{id:"laptop",obj:"1.1",title:"Inside a Laptop",n:6,desc:"Name 6 laptop parts by what they do.",inst:"You have a laptop open on the bench. Name each part.",pairs:[
 ["The memory module that fits a laptop","SODIMM","About half as long as a desktop DIMM. In thin laptops the memory is soldered on."],
 ["A drive the size of a stick of gum","M.2 SSD","It plugs straight into the board. 2280 means 22 mm wide and 80 mm long."],
 ["It has swollen and lifts the touchpad","Battery","Stop using it at once. A swollen lithium-ion battery can catch fire."],
 ["Two thin wires that run around the screen","Wi-Fi antenna","They clip onto the wireless card. Forget one, and the signal is weak."],
 ["A small M.2 card for Wi-Fi and Bluetooth","Wireless card","It can be replaced, but check first which cards the maker allows."],
 ["Unlocks the laptop with a finger","Biometric reader","After a replacement, users have to register their fingers again."],
 ["A small slide in front of the camera","Privacy shutter","If the camera shows only black, look here first."],
 ["Lets users sign in by holding a badge close to the laptop","NFC scanner","NFC works over a few centimeters."],
 ["The flat, thin cable between the keyboard and the board","Ribbon cable","It tears easily. Open the latch of its connector before you pull."]]},

{id:"swapbatt",obj:"1.1",title:"Replace a Laptop Battery",desc:"Put the 6 steps of a safe battery swap in order.",inst:"A laptop needs a new internal battery. Put the steps in order.",
 note:"Power comes off first and goes on last. The same order works for almost every laptop repair.",steps:[
 ["Back up the data, shut down and unplug the charger","Nothing inside may be under power, and a repair is never without risk for the data."],
 ["Open the case and pull the battery's connector off the board","The old battery still feeds the board until this plug is out."],
 ["Remove the screws and lift out the old battery","Use a plastic tool. Never bend or pierce a lithium-ion battery."],
 ["Fit the new battery and connect it","Same part number as the old one."],
 ["Close the case and charge the battery fully","With the case closed, nothing can touch the board."],
 ["Check the battery's health in the operating system","The report must show the new battery with its full capacity. Then recycle the old one."]]},

{id:"mobconn",obj:"1.2",title:"Connect the Accessory",n:6,desc:"Match 6 needs to a plug, a radio or an accessory.",inst:"Users ask for these things. Pick what each one needs.",pairs:[
 ["Pay at the till by holding the phone close to the reader","NFC","It works over about 4 cm, which is part of its security."],
 ["A wireless headset for calls at the desk","Bluetooth","A personal area network of about 10 m."],
 ["One reversible plug for charging, data and a monitor","USB-C","The plug alone doesn't promise video or fast charging. Check what the port supports."],
 ["The charging cable of an iPhone 14","Lightning","Apple changed to USB-C with the iPhone 15."],
 ["The charging cable of an old Android phone, which fits only one way around","microUSB","It is the flat one with the slanted corners."],
 ["The cable of a 15-year-old digital camera","miniUSB","Thicker than microUSB, and gone from new devices."],
 ["Give a laptop internet through the phone's data plan","Hotspot","Also called tethering. Watch the data limit."],
 ["At the desk, one connection for power, network and two monitors","Docking station","A port replicator would only add ports."],
 ["Write and draw on the screen of a tablet","Stylus","Active pens have to be paired and charged."]]},

{id:"btpair",obj:"1.3",title:"Pair a Bluetooth Headset",desc:"Put CompTIA's 5 pairing steps in order.",inst:"A user has a new Bluetooth headset. Put the steps on the phone in order.",
 note:"If a device doesn't show up in the list, it isn't in pairing mode, or it's still connected to somebody else's phone.",steps:[
 ["Turn on Bluetooth","Without the radio, there is nothing to pair."],
 ["Put the headset into pairing mode","Usually by holding a button until a light blinks. Only then can others see it."],
 ["Choose the headset from the list of devices","The phone lists everything nearby that can be found."],
 ["Enter or confirm the PIN","It proves that both sides mean the same device."],
 ["Test the connection","Play a sound and make a call before the user leaves."]]},

{id:"phone",obj:"1.3",title:"Set Up a Company Phone",n:6,desc:"Match 6 needs to phone settings and services.",inst:"You prepare phones for the sales team. Pick the setting or service for each need.",pairs:[
 ["The network has to recognize the subscriber by a small chip card","SIM card","Move it to another phone, and the number moves with it."],
 ["A second number without a second card","eSIM","The profile is downloaded, often by scanning a code."],
 ["Every phone must have a PIN and can be erased from a distance","MDM","Mobile device management pushes rules and apps to all phones."],
 ["Company mail on a private phone, kept apart from the private apps","Work profile","For BYOD: the company can erase its own part and nothing else."],
 ["The same contacts and appointments on the phone and the laptop","Account synchronization","Watch the data limit when large mailboxes sync over the mobile network."],
 ["Switch off every radio with one tap","Airplane mode","You can turn Wi-Fi and Bluetooth back on afterwards."],
 ["Show the nearest customer on a map","Location services","Satellites, cell towers and Wi-Fi together find the position."]]},

/* ---------- 2.0 Networking ---------- */
{id:"ports",obj:"2.1",title:"Port to Protocol",n:6,desc:"Match 6 ports to their protocols.",inst:"A firewall review lists these open ports. Pick the protocol for each one.",
 pairs:EXAM.ports.map(p=>[(/[-\/]/.test(p[0])?"Ports ":"Port ")+p[0].replace("-","–"),p[2],p[3]])},

{id:"tcpudp",obj:"2.1",title:"TCP or UDP?",n:7,desc:"Sort 7 examples by the transport they use.",inst:"Sort each example by its transport protocol.",
 note:"TCP makes sure that everything arrives, in order. UDP sends and forgets, which is faster.",pairs:[
 ["Remote command line with SSH","TCP","Every character has to arrive."],
 ["Sending mail with SMTP","TCP","A message with holes in it would be useless."],
 ["A PC asks a DHCP server for an address","UDP","Without an address, it couldn't open a TCP connection."],
 ["A PC looks up a name in DNS","UDP","One small question, one small answer. Zone transfers use TCP."],
 ["Opening a web page over HTTP","TCP","The page is put together from pieces that must all be there."],
 ["Copying a file from a Windows share (SMB)","TCP","One missing block would ruin the file."],
 ["Reading mail with IMAP","TCP","The server and the client keep a connection open."],
 ["The voice in an internet call","UDP","A piece that comes late is no use, so nobody waits for it."],
 ["It opens with a three-way handshake","TCP","SYN, SYN/ACK, ACK."],
 ["It sends without checking that anything arrived","UDP","Connectionless: less overhead, no guarantee."]]},

{id:"wifistd",obj:"2.2",title:"Wi-Fi Standards",n:6,desc:"Match 6 facts to an 802.11 standard.",inst:"Pick the Wi-Fi standard each fact describes.",pairs:[
 ["5 GHz only, up to 54 Mb/s","802.11a","From 1999, together with 802.11b."],
 ["2.4 GHz, up to 11 Mb/s","802.11b","The slowest one still in the exam."],
 ["2.4 GHz, up to 54 Mb/s","802.11g","As fast as 802.11a, on the other band."],
 ["The first with several antennas at once (MIMO), on 2.4 and 5 GHz","802.11n (Wi-Fi 4)","Up to 600 Mb/s with four streams."],
 ["5 GHz only, and it serves several devices at the same time","802.11ac (Wi-Fi 5)","That is MU-MIMO. In this version it works only for downloads."],
 ["Splits each channel into small parts for many users (OFDMA)","802.11ax (Wi-Fi 6)","Made for crowded places. The 6E version adds the 6 GHz band."],
 ["Channels of 320 MHz","802.11be (Wi-Fi 7)","Twice as wide as the widest in Wi-Fi 6."]]},

{id:"bands",obj:"2.2",title:"2.4, 5 or 6 GHz?",n:7,desc:"Sort 7 facts by Wi-Fi band.",inst:"Sort each fact by the band it describes.",
 note:"Lower frequencies reach farther, higher ones have more room.",pairs:[
 ["Only channels 1, 6 and 11 don't overlap","2.4 GHz","Three 20 MHz channels fill the whole band."],
 ["Reaches farthest through walls","2.4 GHz","Lower frequencies are absorbed less."],
 ["Microwave ovens and Bluetooth can disturb it","2.4 GHz","They use the same frequencies."],
 ["The oldest smart plugs work only here","2.4 GHz","Cheap devices often have no second radio."],
 ["802.11ac works only here","5 GHz","Wi-Fi 4 and Wi-Fi 6 can use both older bands."],
 ["Shares some channels with weather radar","5 GHz","If the access point hears radar, it has to change the channel."],
 ["Came with Wi-Fi 6E","6 GHz","The E stands for extended."],
 ["WPA3 is required for a network with a password","6 GHz","WPA2 isn't allowed in this band."],
 ["Shortest range, but the most free channels","6 GHz","Good for a busy office with many access points."]]},

{id:"hosts",obj:"2.3",title:"What Does This Server Do?",n:6,desc:"Match 6 jobs to a server or appliance.",inst:"A small company asks what each server is for. Pick the one that does each job.",pairs:[
 ["Turns names into IP addresses","DNS server","Without it, users could only open sites by address."],
 ["Gives every PC its address, mask and gateway","DHCP server","One place to change settings for all PCs."],
 ["Holds the shared folders","File server","Windows clients reach it over SMB."],
 ["Keeps the queues and hands out the drivers for all printers","Print server","A shared printer on a PC works only while that PC is on."],
 ["Collects the log messages of all devices","Syslog server","The logs survive even if a device dies."],
 ["Checks who may use the Wi-Fi and the VPN, and writes it down","AAA server","Authentication, authorization and accounting. RADIUS is the usual protocol."],
 ["Makes sure that all clocks agree","NTP server","Sign-ins with Kerberos fail when a clock is more than 5 minutes off."],
 ["Stops junk mail before it reaches a mailbox","Spam gateway","It checks the sender, the content and the links."],
 ["Firewall, intrusion prevention and content filter in one box","UTM","Handy for a small office, but also a single point of failure."],
 ["Shares the visitors among several web servers","Load balancer","If one server fails, the others take over."],
 ["Fetches web pages for the users and blocks some of them","Proxy server","It also keeps copies of pages that many people open."],
 ["Watches and controls the pumps of a water plant","SCADA","Often old and hard to patch, so it belongs in a network of its own."]]},

{id:"dnsdhcp",obj:"2.4",title:"DNS and DHCP Settings",n:6,desc:"Match 6 needs to the right record or setting.",inst:"An admin has to set these up. Choose the DNS record, DHCP setting or feature for each.",pairs:[
 ["Point a name to an IPv4 address","A record","The basic record for every server."],
 ["Point a name to an IPv6 address","AAAA record","Four As, because the address is four times as long."],
 ["Make www another name for the same host","CNAME record","It points to a name, never to an address."],
 ["Say which server receives the mail for the domain","MX record","The lowest number is tried first."],
 ["List the servers that may send mail for the domain","SPF record","Stored as a TXT record. It makes forged senders easier to spot."],
 ["Sign outgoing mail so that receivers can check it","DKIM record","It holds the public key, also as a TXT record."],
 ["Tell receivers what to do with mail that fails the checks","DMARC record","None, quarantine or reject."],
 ["The printer gets the same address from DHCP every time","Reservation","The server knows the printer by its MAC address."],
 ["Keep some addresses from ever being handed out","Exclusion","For devices with a static address in the same range."],
 ["The range of addresses DHCP hands out","Scope","Too small a scope, and the last clients get no address."],
 ["How long a client may keep its address","Lease","Short for guests, long for the office."],
 ["Separate guests from staff on the same switch","VLAN","Two networks on one device, as if they were two switches."]]},

{id:"netdev",obj:"2.5",title:"Which Network Device?",n:6,desc:"Match 6 jobs to network hardware.",inst:"Pick the device that does each job.",pairs:[
 ["Connects the home network with the provider's network","Router","It moves packets between networks by IP address."],
 ["Connects wired devices and can separate them into VLANs","Managed switch","It has settings, statistics and a login."],
 ["Connects wired devices and has no settings at all","Unmanaged switch","Plug it in and it works. That's all it does."],
 ["Brings wireless devices onto the wired network","Access point","A home router has one built in."],
 ["The cables from all wall jacks end here in neat rows","Patch panel","It has no electronics. Short patch cords lead from here to the switch."],
 ["Allows or blocks traffic by rules","Firewall","It stands between a network you trust and one you don't."],
 ["Adds power to one Ethernet cable","PoE injector","For a camera or an access point when the switch can't supply power."],
 ["Turns the signal on the TV cable into Ethernet","Cable modem","It uses the DOCSIS standard."],
 ["Turns the provider's light signal into Ethernet","ONT","Optical network terminal, the end of the fiber in the house."],
 ["Uses the telephone line for the internet","DSL modem","The farther from the provider's office, the slower."],
 ["Gives a PC its network port and its MAC address","NIC","Network interface card, usually part of the motherboard."]]},

{id:"sohomap",obj:"2.5",kind:"place",title:"Wire a Small Office",desc:"Put 6 devices in the right place on the diagram.",inst:"A small office gets internet over the TV cable. Put the right device in each spot.",more:["ONT"],
 note:"From the outside in: the modem speaks the provider's language, the router separates the two networks, and the switch spreads everything out.",pairs:[
 ["Turns the provider's coax signal into Ethernet","Cable modem","With a fiber line, an ONT would be here."],
 ["Shares one public address and keeps strangers out","Router with firewall","It uses NAT, so the whole office goes out with one address."],
 ["Connects all wired devices and powers the one on the ceiling","PoE switch","Without PoE, the ceiling would need a power outlet."],
 ["On the ceiling, for the laptops and phones","Access point","The best place is the middle of the room, not the wiring closet."],
 ["Holds the shared files","NAS","Give it a static address or a reservation."],
 ["Prints for everyone in the office","Network printer","It needs a fixed address, or the PCs lose it after a restart."]],
 map:{w:100,h:98,links:[[50,7,50,25],[50,25,50,48],[50,48,50,68],[50,68,18,88],[50,68,50,88],[50,68,82,88]],nodes:[[50,6,"TV cable from the street"]],
  slots:{"Turns the provider's coax signal into Ethernet":[50,23],"Shares one public address and keeps strangers out":[50,44],"Connects all wired devices and powers the one on the ceiling":[50,66],"On the ceiling, for the laptops and phones":[17,88],"Holds the shared files":[50,88],"Prints for everyone in the office":[83,88]}}},

{id:"ipkind",obj:"2.6",title:"Public, Private or Special?",n:7,desc:"Sort 7 IPv4 addresses. New addresses every time.",inst:"Sort each IPv4 address.",
 note:"Private: 10.x, 172.16 to 172.31, and 192.168. APIPA: 169.254. Loopback: 127.",pairs:[
 ["<code>10.0.0.15</code>","Private","Everything that starts with 10 is private."],
 ["<code>172.20.1.9</code>","Private","The private block runs from 172.16 to 172.31."],
 ["<code>172.40.1.9</code>","Public","The private block ends at 172.31."],
 ["<code>192.168.1.42</code>","Private","The usual range of home routers."],
 ["<code>169.254.12.7</code>","APIPA","Windows gave itself this address because no DHCP server answered."],
 ["<code>127.0.0.1</code>","Loopback","\"This computer\". A ping to it tests the PC's own network software."]],
 build(){return simIpKinds(this.inst)}},

{id:"isp",obj:"2.7",title:"Internet Connection Types",n:6,desc:"Match 6 descriptions to a kind of internet connection.",inst:"A consultant compares internet connections. Pick the type each description fits.",pairs:[
 ["Works almost anywhere, but every click takes over half a second","Satellite","That's the trip to a satellite 36,000 km up. Low-orbit systems are faster."],
 ["Light through glass, with an ONT in the house","Fiber","The fastest choice, often with the same speed in both directions."],
 ["Shares the line with the neighbors, over the TV cable","Cable","That's why it gets slower in the evening."],
 ["Runs over the telephone line and gets slower with distance","DSL","Far from the provider's office, little is left."],
 ["Uses a SIM card and 4G or 5G","Cellular","Good on the road and as a spare connection. Watch the data limit."],
 ["A dish on the roof points at a tower a few miles away","WISP","A wireless internet service provider. It needs a clear line of sight."]]},

{id:"nettypes",obj:"2.7",title:"LAN, WAN and the Others",n:5,desc:"Name 5 networks by their size and purpose.",inst:"Pick the network type each description fits.",pairs:[
 ["A phone, a watch and a headset on one person","PAN","Personal area network, usually Bluetooth."],
 ["The wired PCs and printers on one office floor","LAN","Local area network."],
 ["The laptops of the same office, without cables","WLAN","A LAN over Wi-Fi."],
 ["The offices of a company in five countries","WAN","Wide area network. The internet is the largest one."],
 ["The buildings of a university across one city","MAN","Metropolitan area network: between LAN and WAN."],
 ["Only servers and their shared disks","SAN","Storage area network. Don't mix it up with a NAS, which is a single device."]]},

{id:"tools",obj:"2.8",title:"Network Tool for the Job",n:6,desc:"Match 6 tasks to the right network tool.",inst:"A technician has these tasks. Pick the tool for each one.",pairs:[
 ["Put an RJ45 plug on the end of a cable","Crimper","It presses the gold contacts into the wires."],
 ["Take off the outer jacket without cutting the wires","Cable stripper","A knife goes too deep sooner or later."],
 ["Find out which channels the neighbors use","Wi-Fi analyzer","It also shows how strong the signal is in every corner."],
 ["Follow an unlabeled cable from the wall to the closet","Toner probe","The toner puts a sound on the cable, and the probe picks it up at the other end."],
 ["Press wires into a keystone jack or a 110 block","Punchdown tool","It pushes the wire between the metal teeth and cuts off the rest."],
 ["Check a new cable for broken or crossed wires","Cable tester","It checks all eight wires from end to end."],
 ["Find out if a network port can send and receive","Loopback plug","It leads the signal straight back into the same port."],
 ["Copy the traffic on a link to an analyzer","Network tap","It sits in the line and doesn't disturb the traffic."]]},

/* ---------- 3.0 Hardware ---------- */
{id:"display",obj:"3.1",title:"Display Technologies",n:6,desc:"Match 6 descriptions to screen types and parts.",inst:"Pick the display technology or part each description fits.",pairs:[
 ["Good colors from every angle, for design work","IPS","In-plane switching. A little slower and paler in the blacks than its rivals."],
 ["Cheap and very fast, but the picture fades from the side","TN","Twisted nematic, the oldest of the three LCD types."],
 ["The deepest blacks of the LCD types","VA","Vertical alignment. Fast dark scenes can smear."],
 ["Every pixel makes its own light, so black is really black","OLED","Without a backlight it's thin, but a still picture can burn in."],
 ["Thousands of tiny lights behind the LCD, switched in zones","Mini-LED","It comes close to OLED and doesn't burn in."],
 ["Supplies power to the lamp behind an old LCD","Inverter","It turns DC into the AC that a fluorescent lamp needs. Screens with LEDs have none."],
 ["Turns the touch of a finger into input","Digitizer","If the picture is fine but touch is dead, this layer is broken."],
 ["How many pixels fit into one inch","Pixel density","The same resolution looks sharper on a smaller screen."],
 ["How often the picture is drawn in a second","Refresh rate","60 Hz is enough for office work. Gamers want 144 Hz or more."]]},

{id:"connectors",obj:"3.2",title:"Pick the Connector",n:6,desc:"Match 6 jobs to the right connector.",inst:"These connections are on today's work orders. Choose the connector for each one.",pairs:[
 ["The phone line of a DSL modem","RJ11","Narrower than a network plug, with 2 or 4 wires."],
 ["A PC and the network jack in the wall","RJ45","8 wires in four twisted pairs."],
 ["A cable modem and the coax outlet","F-type","It screws onto the coax, like the cable behind a TV."],
 ["The fiber cable of an SFP module","LC","Small, with a latch, usually two side by side."],
 ["Old fiber with a round plug that you twist","ST","Stick and twist."],
 ["A square fiber plug that you push in","SC","Stick and click."],
 ["Power for an older DVD drive or case fan","Molex","Four round pins: 12 V, 5 V and two grounds."],
 ["The serial port of an old PC, for a console cable","DB9","Many network technicians still carry a USB adapter for it."],
 ["Charging an iPhone 14","Lightning","Newer iPhones have USB-C."],
 ["A modern laptop and phone share one charger","USB-C","It fits both ways around."],
 ["The end of the wall cables in the wiring closet","Punchdown block","The wires are pressed in with a punchdown tool."]]},

{id:"video",obj:"3.2",title:"Which Video Cable?",n:5,desc:"Match descriptions to 5 video connections.",inst:"Pick the video connection each description fits.",pairs:[
 ["Analog, with 15 pins and two screws","VGA","The picture gets softer over long cables. Only old projectors still need it."],
 ["Picture and sound in one plug, on every TV","HDMI","Type A is the big one, type C the mini and type D the micro version."],
 ["Picture and sound, and two monitors can be chained on one port","DisplayPort","That's multi-stream transport. The plug has one slanted corner and a latch."],
 ["Digital picture without sound, a wide white plug with screws","DVI","DVI-D is digital only. DVI-I carries an analog signal as well."],
 ["One small plug carries picture, data and power","USB-C","Only if the port supports DisplayPort mode or Thunderbolt."]]},

{id:"t568b",obj:"3.2",title:"Wire a Plug to T568B",desc:"Put the 8 wires in the right order, from pin 1.",inst:"You put a plug on a network cable. Put the wires in T568B order, starting at pin 1.",
 note:"T568A swaps the orange and the green pair. The same standard on both ends makes a straight-through cable, one of each makes a crossover cable.",steps:[
 ["White/orange","The orange pair comes first in T568B.","Pin 1"],
 ["Orange","Pins 1 and 2 are one pair.","Pin 2"],
 ["White/green","The green pair is split around the blue one: pins 3 and 6.","Pin 3"],
 ["Blue","The blue pair sits in the middle, solid color first.","Pin 4"],
 ["White/blue","Pins 4 and 5 are one pair.","Pin 5"],
 ["Green","The other half of the green pair.","Pin 6"],
 ["White/brown","The brown pair comes last.","Pin 7"],
 ["Brown","Pins 7 and 8 are the same in T568A.","Pin 8"]]},

{id:"speeds",obj:"3.2",title:"From Slow to Fast",desc:"Put 7 connections in order of speed.",inst:"Put these connections in order, from the slowest to the fastest.",
 note:"The names changed often. Remember the numbers: 480 Mb/s, then 5, 10, 20 and 40 Gb/s.",steps:[
 ["USB 2.0","480 Mb/s. Fine for a mouse, slow for a backup.","1, the slowest"],
 ["USB 3.0 (USB 3.2 Gen 1)","5 Gb/s. The ports are often blue.","2"],
 ["SATA 3","6 Gb/s, which is why a SATA SSD ends at about 550 MB/s.","3"],
 ["USB 3.2 Gen 2","10 Gb/s, twice as fast as Gen 1.","4"],
 ["USB 3.2 Gen 2x2","20 Gb/s over two lanes. It needs USB-C.","5"],
 ["Thunderbolt 4","40 Gb/s, with the USB-C plug.","6"],
 ["Thunderbolt 5","80 Gb/s, and up to 120 Gb/s in one direction for screens.","7, the fastest"]]},

{id:"ram",obj:"3.3",title:"Know Your Memory",n:6,desc:"Match 6 descriptions to memory terms.",inst:"Pick the memory term each description fits.",pairs:[
 ["The long module for a desktop PC","DIMM","The notch keeps you from putting in the wrong generation."],
 ["The short module for laptops and mini PCs","SODIMM","It isn't interchangeable with the long one."],
 ["Finds and corrects single-bit errors in a server","ECC","The board and the CPU have to support it."],
 ["Two equal modules in the right slots double the bandwidth","Dual channel","The slots usually have matching colors. One big module wastes half the speed."],
 ["The newest generation, at 1.1 V","DDR5","It manages its own voltage on the module."],
 ["288 pins at 1.2 V","DDR4","The newer generation has 288 pins too, but the notch is in another place."],
 ["240 pins at 1.5 V, in PCs from around 2010","DDR3","If the PC is this old, a new one is usually cheaper than an upgrade."],
 ["The PC uses part of the drive when the memory is full","Virtual memory","It keeps programs alive, but slowly. More memory is the real cure."],
 ["The firmware setting that runs modules at the speed on the box","XMP","AMD's version is called EXPO. Without it, the memory runs at the standard speed."]]},

{id:"raid",obj:"3.4",title:"RAID for the Requirement",n:6,desc:"Choose the RAID level for 6 needs and results.",inst:"Pick the RAID level that fits each description.",
 note:"Usable space: RAID 0 all drives, RAID 1 one drive, RAID 5 all but one, RAID 6 all but two, RAID 10 half. And RAID is never a backup.",pairs:[
 ["All speed and no safety: one dead drive loses everything","RAID 0","The data is striped over all drives, without a copy."],
 ["Two drives with the same content","RAID 1","A mirror. One can fail, and you have the space of one."],
 ["At least 3 drives, and any one of them may fail","RAID 5","The parity is spread over all drives and costs the space of one."],
 ["At least 4 drives, and any two of them may fail","RAID 6","Two sets of parity cost the space of two drives."],
 ["Mirrored pairs that are striped for speed","RAID 10","Fast and safe, but half of the space is gone."],
 ["Four 2 TB drives give 8 TB","RAID 0","Nothing is kept for safety."],
 ["Four 2 TB drives give 6 TB","RAID 5","One drive's worth of parity: 4 − 1 = 3 drives of data."],
 ["Two 2 TB drives give 2 TB","RAID 1","The second drive holds the copy."]]},

{id:"drives",obj:"3.4",title:"Choose the Drive",n:6,desc:"Match 6 descriptions to storage devices.",inst:"Pick the storage device each description fits.",pairs:[
 ["Much space for little money, with spinning platters","Hard disk drive","5,400 or 7,200 rpm in PCs, up to 15,000 in servers."],
 ["The fastest drive for a PC, straight on the PCIe bus","NVMe SSD","Several gigabytes per second, usually in an M.2 slot."],
 ["No moving parts, 2.5 inches wide, about 550 MB/s","SATA SSD","The connection sets the limit, not the drive. A good upgrade for an old laptop."],
 ["Made for servers that work around the clock","SAS drive","A SAS controller also accepts SATA drives, but not the other way around."],
 ["Memory card for a camera","SD card","microSD is the small version for phones and drones."],
 ["Pocket storage for the USB port","Flash drive","Handy and easily lost, so encrypt it."],
 ["Discs with 25 GB on one layer","Blu-ray drive","A DVD holds 4.7 GB and a CD 700 MB."]]},

{id:"boardmap",obj:"3.5",kind:"place",title:"Map of a Motherboard",desc:"Name 8 connectors on an ATX board.",inst:"This is an ATX motherboard with its rear ports on the left. Name each marked spot.",
 note:"Boards differ in detail, but the CPU always sits next to the memory, and the power plugs always sit at the edges.",pairs:[
 ["Square, with a lever and a metal frame","CPU socket","An AMD CPU doesn't fit an Intel socket, and not every generation fits the same one."],
 ["Long slots with clips at the end","RAM slots","With two modules, use the slots the manual names, often the second and the fourth."],
 ["8 pins in the corner, near the CPU","CPU power","Forget this plug, and the fans turn but nothing starts."],
 ["24 pins at the right edge","Main power","The biggest plug of the power supply."],
 ["A small flat slot with one screw at its end","M.2 slot","For an NVMe drive. Check the length the board allows."],
 ["The long slot for the graphics card","PCIe x16","The slot next to the CPU is the fastest one."],
 ["L-shaped ports at the edge","SATA ports","For 2.5 and 3.5-inch drives and DVD drives."],
 ["A round holder with a coin cell","CMOS battery","It keeps the clock running while the PC is unplugged."]],
 map:{w:100,h:112,boxes:[[3,3,94,106,3],[3,12,12,38,1],[36,20,24,24,2],[70,10,4,44,1],[77,10,4,44,1],[91,34,6,26,1],[14,3,18,7,1],[20,57,34,6,1],[14,74,52,5,1],[88,74,9,22,1],[44,88,11,11,5.5]],links:[],nodes:[[9,31,"Rear<br>ports"]],
  slots:{"Square, with a lever and a metal frame":[48,32],"Long slots with clips at the end":[75,20],"8 pins in the corner, near the CPU":[24,7],"24 pins at the right edge":[85,47],"A small flat slot with one screw at its end":[37,60],"The long slot for the graphics card":[34,76],"L-shaped ports at the edge":[84,85],"A round holder with a coin cell":[49,94]}}},

{id:"cpuswap",obj:"3.5",title:"Replace a CPU",desc:"Put the 7 steps of a CPU upgrade in order.",inst:"You upgrade the CPU of a desktop PC. Put the steps in order.",
 note:"No force at any point: a CPU drops into its socket by its own weight. If it doesn't, it's turned the wrong way.",steps:[
 ["Check in the board's CPU list that it fits, and update the firmware","The old CPU must still be in place for the update."],
 ["Shut down, unplug the PC and put on an ESD strap","Static electricity you can't even feel can kill a CPU."],
 ["Take off the cooler and wipe away the old paste","Turn it a little before you lift, because the paste holds on."],
 ["Open the lever and lift out the old CPU","Hold it by the edges."],
 ["Set in the new CPU by its triangle and close the lever","The triangle marks the corner that belongs to the mark on the socket."],
 ["Put on fresh paste, mount the cooler and plug in its fan","A pea-sized drop is enough. The paste fills tiny gaps between the metals."],
 ["Start the PC and check the temperature in the UEFI","If it climbs fast, the cooler doesn't sit flat or the fan isn't running."]]},

{id:"uefi",obj:"3.5",title:"Board and Firmware",n:6,desc:"Match 6 needs to parts and firmware settings.",inst:"Pick the part or setting each description fits.",pairs:[
 ["Stores the keys for BitLocker","TPM","A small chip on the board. Windows 11 requires version 2.0."],
 ["Only signed boot files may start","Secure Boot","It stops malware that loads before Windows."],
 ["The PC should start from a USB stick first","Boot order","Many boards also show a one-time menu with F11 or F12."],
 ["Virtual machines won't start, or they are very slow","Virtualization support","Intel calls it VT-x, AMD calls it AMD-V. It's often off by default."],
 ["Nobody may change these settings without permission","Firmware password","Don't mix it up with the boot password, which is asked at every start."],
 ["The smallest common board, with one expansion slot","Mini-ITX","17 by 17 cm, for small cases."],
 ["The full-size board for towers","ATX","microATX is shorter and has fewer slots."],
 ["Carries the heat from the CPU to the cooler","Thermal paste","Replace it whenever the cooler comes off."],
 ["A separate device that guards keys for many servers","HSM","A hardware security module. A PC has a TPM for its own keys."]]},

{id:"psu",obj:"3.6",title:"Power Supply Plugs and Terms",n:6,desc:"Match 6 descriptions to power connectors and terms.",inst:"Pick the connector or term each description fits.",pairs:[
 ["The biggest plug, for the motherboard","24-pin ATX","It's often split into 20 + 4 pins to fit old boards."],
 ["The plug for the CPU","4+4-pin EPS","It carries 12 V and sits near the socket."],
 ["The plug for a graphics card","6+2-pin PCIe","75 W with 6 pins and 150 W with 8."],
 ["The flat plug for an SSD","SATA power","15 contacts, next to the small data plug."],
 ["Four round pins for older drives and fans","Molex","Hard to plug in and even harder to pull out."],
 ["Cables you don't need stay in the box","Modular power supply","Less clutter means better airflow. Never mix cables of different models."],
 ["A server keeps running when one unit burns out","Redundant power supply","Two units, ideally on two circuits. You can swap one while the server runs."],
 ["Says how little energy is lost as heat","80 PLUS rating","Bronze, Silver, Gold, Platinum and Titanium. It says nothing about the wattage."],
 ["Set to 115 V in Europe, it destroys the unit","Voltage switch","Most new units adapt by themselves. On old ones, look at the back first."]]},

{id:"mfp",obj:"3.7",title:"Office Printer Settings",n:6,desc:"Match 6 wishes to printer features.",inst:"The office gets a new multifunction printer. Pick the feature for each wish.",pairs:[
 ["Print on both sides of the paper","Duplex","The driver has to know that the unit is there."],
 ["Copy 30 loose pages without turning each one","ADF","Automatic document feeder. Dust on its glass strip makes lines on every copy."],
 ["The salary list must not lie in the tray","Badge release","The job waits until its owner stands at the printer."],
 ["Scans should land in a shared folder","Scan to SMB","It needs an account with write access. When its password expires, scanning stops."],
 ["Exactly the same result on every printer, for the design team","PostScript","A page description language that doesn't depend on the device."],
 ["Fast printing of everyday office documents","PCL","Made by HP and understood by almost every office printer."],
 ["One place for the queues, drivers and rights of 40 printers","Print server","The PCs get the right driver from it by themselves."],
 ["A wide table should be printed sideways","Landscape","The orientation setting. The other one is portrait."],
 ["Who printed 400 pages on Sunday?","Audit log","It lists the user, time and number of pages."]]},

{id:"laser",obj:"3.8",title:"How a Laser Printer Prints",desc:"Put the 7 stages of laser printing in order.",inst:"Put the stages of the laser printing process in order.",
 note:"A memory aid in your own words helps: Please Come Early, Don't Take Free Coffee.",steps:[
 ["Processing","The printer turns the page into a pattern of dots in its memory."],
 ["Charging","A roller gives the whole drum an even negative charge."],
 ["Exposing","The laser draws the page. Where it hits, the charge almost disappears."],
 ["Developing","Toner sticks to the places the laser has hit."],
 ["Transferring","A positive charge under the paper pulls the toner off the drum."],
 ["Fusing","Heat of about 200 °C and pressure melt the toner into the paper."],
 ["Cleaning","A blade scrapes off what's left, and the drum is ready for the next page."]]},

{id:"maint",obj:"3.8",title:"Printer Care by Type",n:7,desc:"Sort 7 jobs by the kind of printer.",inst:"Sort each maintenance job by the printer it belongs to.",
 note:"Laser uses toner and heat, inkjet uses ink and a fine printhead, thermal uses special paper, impact uses a ribbon.",pairs:[
 ["Install a maintenance kit with a new fuser","Laser","When the page counter reaches the maker's limit. Reset the counter afterwards."],
 ["Clean up the powder with a special vacuum","Laser","A normal vacuum blows the fine toner back into the room."],
 ["Replace the drum","Laser","Keep it out of the light while you do it."],
 ["Run the cleaning program for blocked nozzles","Inkjet","It uses ink, so don't run it more than two or three times."],
 ["Align the printhead after new cartridges","Inkjet","Crooked lines and color shadows are the sign."],
 ["Load heat-sensitive paper","Thermal","If the receipt comes out blank, the roll is in upside down."],
 ["Clean the heating element with isopropyl alcohol","Thermal","Let it cool down first."],
 ["Replace the ribbon","Impact","The text gets paler and paler until then."],
 ["Load forms with carbon copies","Impact","The pins hit hard enough to print through several sheets."]]},

/* ---------- 4.0 Virtualization and cloud ---------- */
{id:"virt",obj:"4.1",title:"Virtualization Terms",n:6,desc:"Match 6 descriptions to virtualization terms.",inst:"Pick the term each description fits.",pairs:[
 ["Installed directly on the hardware of a server","Type 1 hypervisor","No other operating system lies in between. ESXi and Proxmox are examples."],
 ["Runs as a program on your own desktop","Type 2 hypervisor","VirtualBox, for example. Good for learning and testing."],
 ["Packs an app with its libraries and shares the host's kernel","Container","It starts in seconds, because no operating system has to boot."],
 ["The staff's desktops run in the data center","VDI","A cheap thin client is enough at the desk."],
 ["Open a suspicious file where it can't do any harm","Sandbox","Go back to the snapshot afterwards, and it never happened."],
 ["The virtual machine gets its own address in the office network","Bridged network","For the others, it looks like one more PC."],
 ["The virtual machine goes out under the host's address","NAT network","It can reach the internet, but nobody can reach it directly."],
 ["The virtual machines see only each other","Internal network","The right choice for testing malware."],
 ["Must be turned on in the firmware first","CPU virtualization support","VT-x on Intel, AMD-V on AMD."]]},

{id:"cloudvm",obj:"4.2",title:"Cloud Terms",n:6,desc:"Match 6 descriptions to cloud terms.",inst:"Pick the cloud term each description fits.",pairs:[
 ["Rent virtual servers and patch the operating system yourself","IaaS","Infrastructure as a service: the most work and the most freedom."],
 ["Hand over your code, and the provider runs all the rest","PaaS","Platform as a service, for developers."],
 ["Open a finished program in the browser, such as webmail","SaaS","Software as a service: nothing to install."],
 ["Several hospitals share a cloud that's built for their rules","Community cloud","Shared by organizations with the same needs."],
 ["Only one company uses it","Private cloud","Full control, but the company pays for all of it."],
 ["Your own servers, connected to a public cloud","Hybrid cloud","Sensitive data stays at home, and peaks go to the cloud."],
 ["More servers at noon and fewer at night, by itself","Rapid elasticity","You don't pay for idle machines."],
 ["You pay for what the meter shows","Metered utilization","Like electricity. A forgotten server costs money as well."],
 ["Many customers on the same hardware, each with only their own data","Multitenancy","Like apartments in one building."],
 ["Data that leaves the cloud, which providers like to charge for","Egress","Data going in is called ingress and is usually free."],
 ["The same files on the laptop and on the phone","File synchronization","Deleted here means deleted there too, so it's no backup."]]},

/* ---------- 5.0 Hardware and network troubleshooting ---------- */
{id:"hwsym",obj:"5.1",title:"Hardware Symptom to Cause",n:6,desc:"Find the MOST likely cause of 6 PC problems.",inst:"These PCs are on the bench. Pick the MOST likely cause of each symptom.",pairs:[
 ["The clock shows an old date after every power-off","Empty CMOS battery","A coin cell for a few cents, usually a CR2032."],
 ["Small cylinders on the board are bulging and leaking","Failing motherboard","Swollen capacitors. Replace the board."],
 ["It turns off under load, and the heatsink is full of dust","Overheating","The CPU protects itself. Clean it, renew the paste and check the fan."],
 ["A burning smell comes from the back of the case","Failing power supply","Unplug it at once, and replace the unit. Never open it."],
 ["Nothing happens at all: no fan, no light","No power","Check the outlet, the cable and the switch before you test the power supply."],
 ["It beeps at the start and shows no picture","POST error","The number of beeps names the part. Look it up in the board's manual."],
 ["Blue screens at random, and a memory test reports errors","Faulty RAM","Test the modules one at a time to find the bad one."],
 ["It restarts whenever the new graphics card has to work hard","Power supply too weak","Add up what the parts need and leave 20 to 30% to spare."],
 ["It rattles, and the noise stops when you hold the fan","Worn fan bearing","Replace the fan before the part under it gets too hot."]]},

{id:"drivesym",obj:"5.2",title:"Drive and RAID Problems",n:6,desc:"Find the MOST likely cause of 6 storage problems.",inst:"Pick the MOST likely cause of each symptom.",pairs:[
 ["A hard drive clicks again and again","Mechanical failure","Copy the data now, if it can still be read. Then replace the drive."],
 ["\"Bootable device not found\", with a USB stick still plugged in","Wrong boot device","The PC tries to start from the stick. Pull it out or correct the boot order."],
 ["The PC warns at the start that a drive will fail soon","S.M.A.R.T. alert","The drive watches itself. Believe it and back up today."],
 ["An amber light on one of four disks, and the server still works","Degraded array","Replace the disk with the light, not another one, and let it rebuild."],
 ["Two of the disks in a RAID 5 have failed","Array lost","RAID 5 survives one. Now you need the backup."],
 ["A new disk is in Disk Management, but not in File Explorer","Not initialized","Initialize it, create a partition and format it."],
 ["The firmware doesn't list the drive at all","Loose cable or dead drive","Try another cable and another port first."],
 ["An SSD that's 99% full has become slow","No free space","It needs free cells to work with. Keep 10 to 20% empty."],
 ["The database waits, and the disk is busy all the time","Too few IOPS","It needs more operations per second, not more space. An SSD helps."]]},

{id:"screenfix",obj:"5.3",title:"Screen and Projector Problems",n:6,desc:"Find the MOST likely cause of 6 display problems.",inst:"Pick the MOST likely cause of each symptom.",pairs:[
 ["The monitor says \"no signal\", but the PC is running","Wrong input source","Somebody pressed the button for HDMI 2. Then check the cable."],
 ["The text is blurry since the resolution was changed","Not the native resolution","An LCD is only sharp with its own number of pixels."],
 ["A pale copy of the taskbar stays on an OLED screen","Burn-in","It doesn't go away. A screen saver would have prevented it."],
 ["One tiny dot is always black","Dead pixel","Check the warranty, because many makers accept a few."],
 ["The projector turns off after 20 minutes","Overheating","Clean the filter and free the vents."],
 ["The projector's picture is wider at the top than at the bottom","Keystone not corrected","The projector is tilted. Level it or correct it in the menu."],
 ["The projector's picture has become very dark over the years","Old lamp","Replace it and reset the hour counter."],
 ["The colors change when you touch the plug","Bad cable","Push it in firmly. If that doesn't help, replace the cable."],
 ["The TV shows the picture, but the sound comes from the laptop","Wrong audio output","Choose the HDMI device in the sound settings."],
 ["The laptop's picture can only be seen with a flashlight","Dead backlight","The LCD works, but nothing lights it from behind."]]},

{id:"phonefix",obj:"5.4",title:"Phone and Tablet Problems",n:6,desc:"Find the MOST likely cause of 6 mobile problems.",inst:"Pick the MOST likely cause of each symptom.",pairs:[
 ["The screen is lifting out of the frame","Swollen battery","Turn it off, don't charge it, and replace the battery."],
 ["It charges only if you hold the plug at an angle","Dirty or worn charging port","Often it's just lint. Clean it with a wooden toothpick while the phone is off."],
 ["After a fall, the picture is fine but touch reacts in the wrong place","Broken digitizer","The touch layer is broken, the display isn't."],
 ["The small indicator in the SIM slot has turned red","Liquid damage","Turn it off and don't charge it. The warranty usually doesn't cover this."],
 ["No calls, no data and no Wi-Fi, all at the same time","Airplane mode","Three failures at once point to one switch."],
 ["No new app can be installed, and the camera won't save photos","Storage full","Move the photos away or delete what isn't used."],
 ["On the dashboard in the sun, it gets hot and slow","Overheating","Let it cool in the shade. Not in the fridge, where water condenses."],
 ["A company phone refuses to install a game","MDM policy","The company allows only certain apps. It isn't a fault."],
 ["Empty by noon, and an unknown app used most of the battery","Malware","Remove the app, then check where it came from."],
 ["It rings and vibrates, but the screen stays black","Broken display","The phone itself is alive. Back it up before the repair."]]},

{id:"netfix",obj:"5.5",title:"Network Problems",n:6,desc:"Find the MOST likely cause of 6 network problems.",inst:"Pick the MOST likely cause of each symptom.",pairs:[
 ["The PC has the address 169.254.7.20","DHCP didn't answer","Check the cable first, then the DHCP server. Then run ipconfig /renew."],
 ["Calls stutter, while downloads run at full speed","Jitter","The packets arrive at uneven intervals. QoS gives the calls priority."],
 ["The light at the switch port goes on and off all day","Port flapping","Usually a bad cable or plug. Replace that first."],
 ["The Wi-Fi breaks off whenever someone heats up lunch","Interference","The microwave oven disturbs 2.4 GHz. Move to 5 GHz."],
 ["In the last office, pages load slowly on Wi-Fi, but fine on the cable","Weak signal","Too far from the access point, or too many walls."],
 ["Websites don't open by name, but they do by address","DNS failure","The line works. Check the DNS server in the settings."],
 ["Since the Wi-Fi password was changed, a phone can't connect","Old password saved","Forget the network and enter the new password."],
 ["At 8 p.m. everything is slow, for everyone in the house","Congestion","The line is full. Limit the big downloads or get a faster one."],
 ["The speed test is good, but every click takes a second to react","High latency","Speed and delay are two different things. Satellite lines are typical."],
 ["Only this PC is offline, and the light at its port is dark","Cable unplugged or broken","No light means no link. Start with the plug."]]},

{id:"printer",obj:"5.6",title:"Printer Symptom to Cause",n:6,desc:"Find the MOST likely cause of 6 printer problems.",inst:"The help desk logged these printer problems. Pick the MOST likely cause of each.",pairs:[
 ["A thin line runs down every page of a laser printer","Scratched drum","The same spot touches every page. Clean the glass, then replace the drum."],
 ["Pages full of strange characters","Wrong driver","The printer gets a language it doesn't understand, such as PostScript instead of PCL."],
 ["The print rubs off when you touch it","Failing fuser","The toner wasn't melted into the paper. Check the paper setting too."],
 ["No paper is taken from the tray","Worn pickup rollers","Clean them with a damp cloth. If they're smooth, replace them."],
 ["Several sheets go through at once","Worn separation pad","Damp paper does the same, so try a fresh pack first."],
 ["All jobs are stuck in the queue","Print spooler hangs","Restart the service. Then delete the job at the top."],
 ["The whole page is pale","Toner almost empty","Or the economy mode is on. Look at the settings first."],
 ["A pale copy of the picture appears again further down the page","Ghosting","The drum wasn't cleaned or discharged after the first turn."],
 ["Creases and jams since the last delivery of paper","Wrong or damp paper","Check the weight and store the paper dry."]]}
];
