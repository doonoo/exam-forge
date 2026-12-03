/* ----- Exhibit questions (appended; keep order stable). All original. ----- */
EXAM.qs.push(
["5.5","A user reports no network access. The technician runs a command on the user's PC and sees the exhibit. What is the MOST likely cause?",
`C:\\> ipconfig

Ethernet adapter Ethernet:
   Connection-specific DNS Suffix  . :
   Link-local IPv6 Address . . . . . : fe80::4c1a:9b2e:71d0:3a5f%12
   Autoconfiguration IPv4 Address. . : 169.254.88.17
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :`,
"The PC could not get a lease from a DHCP server",["The DNS server address is set to the wrong value","The default gateway router has a failed WAN link","The network adapter driver needs a rollback"],
"A 169.254.x.x address with a 255.255.0.0 mask is APIPA (Automatic Private IP Addressing). Windows assigns it to itself when it asks for a DHCP lease and nobody answers. The adapter has link (it has an address at all), so check the cable/switch port, then the DHCP server or scope, then run ipconfig /release and /renew. There is no default gateway, which also fits a failed DHCP lease.",
["DNS problems don't change the IPv4 address. The PC has no DHCP-assigned settings at all, including DNS.","A WAN outage leaves the PC with a normal DHCP address from the local router; it doesn't produce APIPA.","A bad driver usually shows a missing or disabled adapter. Here the adapter works and self-assigned an address."]],
["2.4","A PC can print to a local printer at 192.168.1.20 but can't reach any website. Based on the exhibit, which setting should the technician correct?",
`IPv4 Address. . . . . . . . . . . : 192.168.1.57
Subnet Mask . . . . . . . . . . . : 255.255.255.0
Default Gateway . . . . . . . . . : 192.168.2.1
DNS Servers . . . . . . . . . . . : 192.168.1.1`,
"The default gateway",["The subnet mask","The IPv4 address","The DNS server"],
"With a /24 mask (255.255.255.0) the PC's network is 192.168.1.0, so its gateway must be on that network (for example 192.168.1.1). 192.168.2.1 is on a different subnet, so the PC can't reach it: local traffic (the printer) works, but nothing can leave the subnet. The DNS server 192.168.1.1 is probably the router, which suggests the gateway should be 192.168.1.1 too.",
["255.255.255.0 is a normal mask for this network and local printing works, so the mask is fine.","192.168.1.57 is a valid host address on the same network as the printer.","DNS can't be tested until the PC can reach a router; the gateway on the wrong subnet is the clear error."]],
["5.5","Users can reach websites by IP address but not by name. Based on the exhibit, what should the technician check FIRST?",
`C:\\> ping 8.8.8.8
Reply from 8.8.8.8: bytes=32 time=14ms TTL=117
Reply from 8.8.8.8: bytes=32 time=13ms TTL=117

C:\\> ping www.example.com
Ping request could not find host www.example.com. Please check the name and try again.`,
"Name resolution (DNS) settings and the DNS server",["The patch cable and switch port link lights","The default gateway address on the PC","The proxy settings in the web browser"],
"Replies from 8.8.8.8 prove the cable, IP address, gateway and internet link all work. Only the name lookup fails ('could not find host'), which points at DNS: check the DNS server address in ipconfig /all, test with nslookup, and flush the cache with ipconfig /flushdns.",
["A bad cable would stop the ping to 8.8.8.8 too.","The gateway must be working, or the ping to an internet IP address would fail.","A proxy affects browsers only; the ping command fails here too, so the issue is below the browser."]],
["2.1","A firewall log shows the entries in the exhibit. Which service is the remote host trying to reach on the server?",
`ACTION  PROTO  SRC              DST            DPORT
ALLOW   TCP    203.0.113.40     10.0.0.15      3389
ALLOW   TCP    203.0.113.40     10.0.0.15      3389
DENY    TCP    203.0.113.40     10.0.0.15      445`,
"Remote Desktop Protocol (RDP)",["Secure Shell (SSH)","Server Message Block (SMB) only","Simple Network Management Protocol (SNMP)"],
"TCP 3389 is RDP, Windows Remote Desktop. The allowed sessions go to 3389; the denied attempt to 445 (SMB file sharing) was blocked. Exposing RDP straight to the internet is risky; it should sit behind a VPN or RD Gateway with strong authentication.",
["SSH uses TCP 22.","SMB is TCP 445; those attempts were denied, while the allowed traffic is RDP.","SNMP uses UDP 161/162."]],
["5.2","A file server shows the status in the exhibit. What should the technician do NEXT?",
`RAID Controller 0 - Virtual Disk 0
Level ........ RAID 5      State ..... DEGRADED
Disk 0 ....... Online      Disk 1 .... Online
Disk 2 ....... FAILED      Disk 3 .... Online
Rebuild ...... Not started (no hot spare)`,
"Replace Disk 2 with a matching drive and let the array rebuild",["Delete the array and recreate it as RAID 0 for speed","Reinitialize all four disks to clear the error state","Shut the server down until a new controller is shipped"],
"RAID 5 survives one failed disk, so the array is degraded but still serving data with no redundancy left. Confirm backups are current, then hot-swap Disk 2 with a compatible drive (same size or larger, same type) and let the controller rebuild. A second failure before the rebuild finishes would lose the array.",
["Deleting and recreating the array destroys the data, and RAID 0 has no redundancy at all.","Reinitializing wipes the disks and the data on them.","The controller reports the disk, not itself, as failed; the array can keep running while the drive is replaced."]],
["5.1","A desktop shuts down by itself after about ten minutes of gaming. The technician checks firmware and sees the exhibit. What is the MOST likely cause?",
`PC Health Status
CPU Temperature ........ 97 °C   (WARNING)
System Temperature ..... 41 °C
CPU Fan Speed .......... 0 RPM
System Fan 1 ........... 1180 RPM
+12V ................... 12.096 V`,
"The CPU cooler fan has stopped or is unplugged",["The +12 V rail from the power supply is failing","The case fans are spinning too fast","The system RAM is running at the wrong speed"],
"A CPU at 97 °C with its fan at 0 RPM means the cooler isn't moving air. The CPU throttles and then the board shuts down to protect itself. Check that the fan is plugged into the CPU_FAN header, clear dust, and replace the fan or cooler (reapply thermal paste if the heatsink is removed).",
["+12.096 V is well within the ±5% tolerance, so the rail looks healthy.","1180 RPM is a normal case fan speed and doesn't cause overheating.","Wrong RAM speed causes instability or no POST, not a CPU temperature warning."]],
["3.6","A technician is choosing a power supply for the build in the exhibit. Which PSU is the BEST choice?",
`Estimated peak power draw
CPU (125 W TDP, boost) ....... 180 W
Graphics card ................ 285 W
Motherboard, RAM, fans ....... 60 W
Two NVMe SSDs, USB devices ... 25 W
------------------------------------
Total ........................ 550 W`,
"750 W, 80 Plus Gold",["550 W, 80 Plus Bronze","500 W, 80 Plus Platinum","1600 W, 80 Plus Titanium"],
"Size the PSU above the peak load with headroom, roughly 20–40%, for spikes, aging and efficiency. 550 W × 1.3 ≈ 715 W, so a quality 750 W unit fits well, and an efficient Gold rating keeps heat down. Also make sure it has the GPU's power connectors.",
["A 550 W unit would run at 100% at peak, with no headroom for power spikes.","500 W is below the peak load no matter how efficient it is.","1600 W works but costs far more and runs inefficiently at this low load; it isn't the best choice."]],
["2.6","After a new network printer was installed, users report it sometimes stops responding and an IP conflict warning appears on one PC. Based on the exhibit, what is the cause?",
`Router - LAN settings
LAN IP ............. 192.168.0.1 /24
DHCP server ........ Enabled
DHCP pool .......... 192.168.0.100 - 192.168.0.199
Reservations ....... (none)

Printer - TCP/IP
Mode ............... Manual (static)
IP address ......... 192.168.0.150`,
"The printer's static IP is inside the DHCP pool",["The router's LAN IP is outside the pool","The DHCP pool is too small for the office","The printer should use a /16 subnet mask"],
"DHCP doesn't know about addresses set by hand, so it can lease 192.168.0.150 to a PC as well, causing a duplicate-IP conflict. Fix it by giving the printer a static address outside the pool (for example 192.168.0.20) or by creating a DHCP reservation for the printer's MAC address.",
["The router's own address is normally outside the pool, which is correct.","Pool size doesn't cause a conflict with one specific address.","Changing the mask wouldn't stop DHCP from handing out the printer's address."]],
["5.6","Printed pages from a laser printer smear when touched. The technician prints the status page in the exhibit. What should the technician do?",
`Printer status page
Total page count ......... 201,442
Toner cartridge .......... 63% remaining
Maintenance kit .......... 0% life remaining  ** REPLACE **
Paper tray 2 ............. Letter, 75 g/m²`,
"Install the maintenance kit, which includes a new fuser",["Replace the toner cartridge with a new one","Switch the paper in tray 2 to a heavier weight","Update the printer's driver on every PC"],
"Toner that smears or rubs off wasn't fused: the fuser's heat and pressure melt it into the paper. The status page says the maintenance kit (fuser, rollers and pads) has reached end of life. Power off, let the fuser cool, install the kit and reset the maintenance counter.",
["63% toner is plenty, and low toner causes faded prints, not smearing.","75 g/m² is standard paper; heavier paper makes fusing harder, not easier.","A driver problem causes garbled output, not unfused toner."]],
["2.2","Users on the office Wi-Fi complain about slow speeds. A Wi-Fi analyzer shows the exhibit for the 2.4 GHz band. The AP and laptops are dual-band. What should the technician do FIRST?",
`SSID              BAND     CH   SIGNAL
OfficeNet (ours)  2.4 GHz   6   -48 dBm
Suite200          2.4 GHz   6   -55 dBm
CoffeeGuest       2.4 GHz   6   -61 dBm
Lobby-WiFi        2.4 GHz   5   -66 dBm
Printer-Direct    2.4 GHz   7   -70 dBm
(5 GHz band: no networks found)`,
"Move clients to the AP's 5 GHz band",["Raise the AP's 2.4 GHz transmit power to maximum","Change the SSID name to stand out from neighbors","Enable WPS so laptops reconnect automatically"],
"Channel 6 is crowded with three networks, plus overlap from channels 5 and 7. The 5 GHz band is empty and has many non-overlapping channels, and every device supports it, so enabling 5 GHz (or band steering) gives the biggest improvement. On 2.4 GHz, stick to channels 1, 6 or 11.",
["More power doesn't remove co-channel interference and can make it worse for neighbors.","The SSID name has no effect on interference or speed.","WPS is a security risk and has nothing to do with channel congestion."]],
["3.3","A user added RAM to a desktop and expected a speed boost, but benchmarks barely changed. Based on the exhibit, what should the technician do?",
`Memory slots (board manual: use A2 + B2 for two modules)
Slot A1 ... 8 GB DDR4-3200
Slot A2 ... 8 GB DDR4-3200
Slot B1 ... empty
Slot B2 ... empty
Channel mode ......... Single`,
"Move one module so they sit in A2 and B2",["Replace both modules with DDR5 sticks","Enable ECC mode in the firmware setup","Set the RAM voltage as high as it will go"],
"Both modules share channel A, so the memory runs in single-channel mode. Moving them to A2 and B2, as the manual says, puts one in each channel and enables dual-channel, roughly doubling memory bandwidth. Then confirm in firmware or a system tool that the mode reads Dual.",
["DDR5 modules physically won't fit a DDR4 board.","ECC needs ECC modules and board support; it adds error correction, not speed.","Raising voltage risks instability and damage and doesn't fix the channel layout."]],
["4.1","A virtual machine can't reach the internet, but the host can. Based on the exhibit, which change will fix it?",
`VM settings: WIN11-LAB
Processors .......... 2
Memory .............. 8192 MB
Network adapter 1 ... Attached to: Internal network ("labnet")
Guest IP ............ 169.254.12.80`,
"Attach the adapter to NAT or a bridged network",["Add two more virtual processors to the VM","Increase the VM's memory allocation to 16 GB","Reinstall the guest operating system"],
"An internal network only connects VMs to each other: there's no route to the host's adapter, no DHCP, and so the guest falls back to an APIPA address. Switching to NAT (the VM shares the host's IP) or bridged (the VM gets its own address on the physical LAN) gives it internet access.",
["CPU count doesn't affect network connectivity.","Memory doesn't affect connectivity either.","The guest OS is working; it's the virtual network that's isolated."]]
);
