/* ----- Reference cheat sheets (original summaries) ----- */
EXAM.refs=(EXAM.refs||[]).concat([
{id:"cables",t:"Cables & connectors",d:"Copper, fiber, connectors, USB and video",html:`
<h3>Copper network cable (twisted pair)</h3>
<table class="cheat"><tr><th>Category</th><th>Typical speed</th><th>Max length</th><th>Notes</th></tr>
<tr><td><b>Cat 5</b></td><td>100 Mbps</td><td>100 m</td><td>Legacy Fast Ethernet</td></tr>
<tr><td><b>Cat 5e</b></td><td>1 Gbps</td><td>100 m</td><td>Most common minimum for Gigabit</td></tr>
<tr><td><b>Cat 6</b></td><td>1 Gbps (10 Gbps to ~55 m)</td><td>100 m</td><td>Tighter twists, often a spline</td></tr>
<tr><td><b>Cat 6a</b></td><td>10 Gbps</td><td>100 m</td><td>Thicker; best choice for 10GBASE-T runs</td></tr></table>
<ul><li><b>Plenum</b> jacket (fire-retardant, low smoke) is required in air-handling spaces; <b>PVC</b> is fine elsewhere. <b>Direct burial</b> cable is rated for underground runs.</li>
<li><b>STP/shielded</b> cable resists EMI near motors and fluorescent lighting; <b>UTP</b> is standard office cable.</li>
<li>Wiring standards: <b>T568A</b> and <b>T568B</b>. Same standard on both ends = straight-through; A on one end, B on the other = crossover.</li></ul>
<h3>Other cable types</h3>
<table class="cheat"><tr><th>Cable</th><th>Use</th></tr>
<tr><td><b>Coaxial RG6</b></td><td>Cable TV/cable internet with an <b>F-type</b> connector (RG59 is older and thinner)</td></tr>
<tr><td><b>Single-mode fiber</b></td><td>Laser light, long distances (kilometers), narrow core</td></tr>
<tr><td><b>Multimode fiber</b></td><td>LED/VCSEL light, shorter runs (hundreds of meters), wider core, cheaper optics</td></tr></table>
<h3>Connectors</h3>
<table class="cheat"><tr><td><b>RJ45</b></td><td>8P8C twisted-pair Ethernet</td></tr><tr><td><b>RJ11</b></td><td>6P2C/4C phone line, DSL</td></tr>
<tr><td><b>F-type</b></td><td>Threaded coax connector</td></tr><tr><td><b>LC / SC / ST</b></td><td>Fiber: LC small push-latch (SFP), SC square push-pull, ST round bayonet twist</td></tr>
<tr><td><b>Punchdown block</b></td><td>Terminates cable runs on a patch panel or 110/66 block with a punchdown tool</td></tr></table>
<h3>Peripheral and video</h3>
<table class="cheat"><tr><th>Interface</th><th>Notes</th></tr>
<tr><td><b>USB 2.0</b></td><td>480 Mbps</td></tr><tr><td><b>USB 3.x (5/10/20 Gbps)</b></td><td>3.2 Gen 1 = 5, Gen 2 = 10, Gen 2x2 = 20 Gbps; blue or labeled SS ports</td></tr>
<tr><td><b>USB4 / Thunderbolt 3/4</b></td><td>Up to 40 Gbps over USB-C; carries display, data and power (USB PD)</td></tr>
<tr><td><b>HDMI</b></td><td>Digital video + audio; TVs, monitors, projectors</td></tr><tr><td><b>DisplayPort</b></td><td>Digital video + audio; daisy-chaining (MST); common on PCs</td></tr>
<tr><td><b>DVI</b></td><td>Digital (DVI-D), analog (DVI-A) or both (DVI-I); no audio</td></tr><tr><td><b>VGA</b></td><td>Analog DE-15; older projectors; quality drops with length</td></tr>
<tr><td><b>SATA / eSATA</b></td><td>SATA III = 6 Gbps internal; eSATA = external version</td></tr></table>`},
{id:"raid",t:"RAID & storage",d:"RAID levels, drive types and failing-drive signs",html:`
<table class="cheat"><tr><th>Level</th><th>Method</th><th>Min drives</th><th>Usable capacity</th><th>Survives</th></tr>
<tr><td><b>RAID 0</b></td><td>Striping</td><td>2</td><td>100%</td><td>No drive failure (fastest, no redundancy)</td></tr>
<tr><td><b>RAID 1</b></td><td>Mirroring</td><td>2</td><td>50%</td><td>1 drive</td></tr>
<tr><td><b>RAID 5</b></td><td>Striping + single parity</td><td>3</td><td>n − 1 drives</td><td>1 drive</td></tr>
<tr><td><b>RAID 6</b></td><td>Striping + double parity</td><td>4</td><td>n − 2 drives</td><td>2 drives</td></tr>
<tr><td><b>RAID 10</b></td><td>Stripe of mirrors</td><td>4</td><td>50%</td><td>1 drive per mirror pair</td></tr></table>
<p><b>RAID is not a backup.</b> It protects against drive failure, not deletion, ransomware or a dead controller.</p>
<p><b>Example:</b> four 2 TB drives = 8 TB in RAID 0, 6 TB in RAID 5, 4 TB in RAID 6 or RAID 10.</p>
<h3>Drive types</h3>
<table class="cheat"><tr><td><b>HDD</b></td><td>Spinning platters; 5,400/7,200 rpm (desktop), 10,000/15,000 rpm (enterprise); clicking or grinding = failing</td></tr>
<tr><td><b>SATA SSD</b></td><td>2.5-inch or M.2 form factor, limited by SATA's 6 Gbps</td></tr>
<tr><td><b>NVMe SSD</b></td><td>M.2 (M key) or add-in card over PCIe lanes; much faster than SATA</td></tr>
<tr><td><b>M.2 keys</b></td><td>M key = PCIe x4/NVMe (and some SATA); B+M key = SATA or PCIe x2; check the motherboard manual</td></tr>
<tr><td><b>Flash</b></td><td>USB drives, SD/microSD cards</td></tr></table>
<h3>Drive and RAID trouble signs</h3>
<ul><li>S.M.A.R.T. warnings, clicking, slow reads and bootable-device-not-found errors point at the drive.</li><li>A degraded array still serves data: replace the failed member and let it rebuild before a second drive fails.</li><li>Check cables and the controller/BIOS mode (AHCI vs RAID) when a new drive or array isn't detected.</li></ul>`},
{id:"printer",t:"Printers",d:"The laser process, and which part causes which defect",html:`
<h3>Laser printing process (in order)</h3>
<table class="cheat"><tr><td>1</td><td><b>Processing</b></td><td>The page is rendered into a bitmap in memory</td></tr>
<tr><td>2</td><td><b>Charging</b></td><td>The primary charge roller/corona gives the drum a uniform negative charge</td></tr>
<tr><td>3</td><td><b>Exposing</b></td><td>The laser discharges the drum where the image goes</td></tr>
<tr><td>4</td><td><b>Developing</b></td><td>Toner sticks to the discharged areas of the drum</td></tr>
<tr><td>5</td><td><b>Transferring</b></td><td>The transfer roller/belt pulls toner from the drum onto the paper</td></tr>
<tr><td>6</td><td><b>Fusing</b></td><td>Heat and pressure melt toner into the paper</td></tr>
<tr><td>7</td><td><b>Cleaning</b></td><td>Leftover toner is scraped off and the drum charge is erased</td></tr></table>
<p>Memory trick: <b>P</b>lease <b>C</b>harge <b>E</b>very <b>D</b>evice <b>T</b>o <b>F</b>ull <b>C</b>apacity.</p>
<h3>Symptoms to parts</h3>
<table class="cheat"><tr><th>Symptom</th><th>Likely cause</th></tr>
<tr><td>Toner rubs off / smears</td><td>Fuser not heating</td></tr><tr><td>Repeating marks at fixed intervals</td><td>Damaged drum or roller (measure the spacing)</td></tr>
<tr><td>Ghost images</td><td>Drum not cleaned/erased, or worn drum</td></tr><tr><td>Vertical white line</td><td>Blocked or scratched drum/toner path</td></tr>
<tr><td>Faded prints</td><td>Low toner or economy mode</td></tr><tr><td>Paper jams / multiple sheets</td><td>Worn pickup rollers or separation pad, wrong paper</td></tr>
<tr><td>Garbled text</td><td>Wrong or corrupt driver</td></tr><tr><td>Speckled output</td><td>Leaking toner cartridge</td></tr></table>
<h3>Other printer types</h3>
<ul><li><b>Inkjet:</b> clogged nozzles → run cleaning and alignment; replace cartridges or printhead.</li><li><b>Thermal:</b> heated printhead on heat-sensitive paper (receipts); clean the head, replace the paper roll.</li><li><b>Impact:</b> pins strike a ribbon for multipart forms; replace the ribbon and printhead.</li>
<li><b>Maintenance kits</b> (laser) replace the fuser, rollers and pads at the page count the vendor specifies.</li></ul>`},
{id:"wifi",t:"Wi-Fi & internet connections",d:"Wi-Fi standards, internet connections, network types",html:`
<table class="cheat"><tr><th>Standard</th><th>Name</th><th>Bands</th><th>Notes</th></tr>
<tr><td>802.11a</td><td></td><td>5 GHz</td><td>Up to 54 Mbps</td></tr><tr><td>802.11b</td><td></td><td>2.4 GHz</td><td>Up to 11 Mbps</td></tr>
<tr><td>802.11g</td><td></td><td>2.4 GHz</td><td>Up to 54 Mbps</td></tr><tr><td>802.11n</td><td>Wi-Fi 4</td><td>2.4 / 5 GHz</td><td>MIMO, up to 600 Mbps</td></tr>
<tr><td>802.11ac</td><td>Wi-Fi 5</td><td>5 GHz</td><td>MU-MIMO (downlink), gigabit-class</td></tr><tr><td>802.11ax</td><td>Wi-Fi 6 / 6E</td><td>2.4 / 5 GHz (+6 GHz for 6E)</td><td>OFDMA, better in crowded areas</td></tr>
<tr><td>802.11be</td><td>Wi-Fi 7</td><td>2.4 / 5 / 6 GHz</td><td>Wider channels, multi-link operation</td></tr></table>
<ul><li><b>2.4 GHz:</b> longer range, better through walls, only 3 non-overlapping channels (1, 6, 11), more interference.</li><li><b>5 / 6 GHz:</b> more channels and speed, shorter range.</li>
<li>Other wireless: <b>Bluetooth</b> (PAN, pairing), <b>NFC</b> (centimeters, tap to pay), <b>RFID</b> (badges and tags).</li></ul>
<h3>Internet connection types</h3>
<table class="cheat"><tr><td><b>Fiber</b></td><td>Fastest and most symmetric; ONT at the premises</td></tr><tr><td><b>Cable</b></td><td>Coax with a DOCSIS cable modem; bandwidth shared in the neighborhood</td></tr>
<tr><td><b>DSL</b></td><td>Phone line; speed drops with distance from the provider</td></tr><tr><td><b>Satellite</b></td><td>Rural reach; high latency for geostationary, lower for LEO constellations; weather sensitive</td></tr>
<tr><td><b>Cellular</b></td><td>4G/5G hotspots and fixed wireless</td></tr><tr><td><b>WISP</b></td><td>Fixed wireless from a local provider's tower</td></tr></table>
<h3>Network types</h3><p><b>PAN</b> (personal) · <b>LAN</b> (building) · <b>WLAN</b> (wireless LAN) · <b>MAN</b> (city) · <b>WAN</b> (wide area) · <b>SAN</b> (storage network)</p>`},
{id:"tshoot",t:"Troubleshooting & hardware quick facts",d:"The methodology, RAM, power, POST and virtualization",html:`
<h3>CompTIA troubleshooting methodology</h3>
<table class="cheat"><tr><td>1</td><td><b>Identify the problem</b>: gather information from the user, identify changes, duplicate the problem, back up data before making changes</td></tr>
<tr><td>2</td><td><b>Establish a theory of probable cause</b>: question the obvious; research if needed</td></tr>
<tr><td>3</td><td><b>Test the theory</b>: if confirmed, move on; if not, form a new theory or escalate</td></tr>
<tr><td>4</td><td><b>Establish a plan of action</b> and implement the solution (follow vendor instructions)</td></tr>
<tr><td>5</td><td><b>Verify full system functionality</b> and implement preventive measures</td></tr>
<tr><td>6</td><td><b>Document</b> findings, actions and outcomes</td></tr></table>
<h3>RAM</h3>
<table class="cheat"><tr><th>Type</th><th>Desktop DIMM</th><th>Laptop SODIMM</th></tr><tr><td>DDR3</td><td>240-pin</td><td>204-pin</td></tr><tr><td>DDR4</td><td>288-pin</td><td>260-pin</td></tr><tr><td>DDR5</td><td>288-pin (different notch)</td><td>262-pin</td></tr></table>
<ul><li>Generations are keyed differently and are <b>not</b> interchangeable.</li><li>Install matched pairs in the slots the manual marks for <b>dual-channel</b>.</li><li><b>ECC</b> RAM corrects single-bit errors (servers); it needs board and CPU support.</li></ul>
<h3>Power and POST</h3>
<ul><li>PSU rails: <b>+3.3 V, +5 V, +12 V</b>. Main connector is 24-pin ATX; CPU 4/8-pin; PCIe 6/8-pin or 12V-2x6 (16-pin) for GPUs.</li>
<li>Size the PSU above the total load and match 115/230 V input (most are auto-switching).</li>
<li>No power at all → outlet, PSU switch, PSU; power but no POST → RAM, CPU, motherboard, beep codes/debug LEDs.</li>
<li>Random reboots/BSOD → overheating, failing RAM (test it), bad PSU, driver issue.</li></ul>
<h3>Virtualization and cloud</h3>
<table class="cheat"><tr><td><b>Type 1 hypervisor</b></td><td>Bare metal (servers)</td></tr><tr><td><b>Type 2 hypervisor</b></td><td>Runs as an app on a host OS</td></tr>
<tr><td><b>IaaS</b></td><td>You manage the OS and up (VMs, networks)</td></tr><tr><td><b>PaaS</b></td><td>You manage apps and data on a provider's platform</td></tr><tr><td><b>SaaS</b></td><td>Finished application (web email, office suites)</td></tr>
<tr><td><b>Deployment</b></td><td>Public, private, hybrid, community</td></tr><tr><td><b>Traits</b></td><td>Shared resources, metered utilization, rapid elasticity, high availability, file synchronization</td></tr></table>`}
]);
