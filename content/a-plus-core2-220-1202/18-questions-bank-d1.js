/* ----- Bank expansion D1 (44 original questions: 4 each for 1.1-1.11). ----- */
EXAM.qs.push(
// ===== 1.1 OS types and filesystems (4) =====
["1.1","A small video studio shares 18 GB raw footage clips on a portable SSD between Windows workstations and macOS editing bays without installing third-party drivers. Which file system meets both requirements natively?",null,
"exFAT",["FAT32 for universal USB flash compatibility","NTFS for native read-write support everywhere","APFS for native Windows and macOS access"],
"exFAT was designed for removable storage that moves between operating systems and removes FAT32's 4 GB individual file size limit, so an 18 GB clip saves cleanly and both Windows and macOS read and write it natively with no add-ons. FAT32 works everywhere but rejects any single file above 4 GB. NTFS is read-only on macOS by default unless extra drivers are installed, and Windows cannot read or write APFS natively. Exam tip: flash drives or portable SSDs with files over 4 GB shared between Windows and Mac always point to exFAT.",
["FAT32 stops at 4 GB per file, so an 18 GB raw video clip cannot be copied to the drive.","macOS mounts NTFS read-only out of the box and requires third-party software to write files.","Windows has no built-in support for reading or writing Apple's APFS file system natively."]],

["1.1","A systems administrator builds a Windows file server using Storage Spaces to host archival engineering drawings that require built-in data corruption detection and automatic repair across resilient pools. Which file system is built specifically for that workload?",null,
"ReFS with integrity checks and auto-healing",["FAT32 designed for legacy removable flash storage","ext4 designed for standard Linux storage pools","exFAT designed for external solid-state drives"],
"ReFS (Resilient File System) is Microsoft's integrity-focused file system designed for very large volumes, virtualization, and Storage Spaces. Using checksums and integrity streams, it detects silent data corruption and repairs damaged blocks automatically when paired with resilient mirrors or parity. FAT32 is a legacy removable-media format lacking permissions and integrity checks. ext4 is a Linux file system that Windows cannot natively mount. exFAT is built for cross-platform flash drives and lacks enterprise resiliency features. Exam tip: checksums, Storage Spaces, and auto-repair on Windows servers signal ReFS.",
["FAT32 is an old format with a 4 GB file limit and no checksums, permissions, or repair tools.","ext4 belongs to Linux environments and lacks native Windows Storage Spaces integration.","exFAT serves portable drives across OSes and does not provide integrity streams or self-healing."]],

["1.1","A school district is comparing lightweight cloud-first laptops and Linux desktops for a computer lab. Which TWO statements accurately compare Chrome OS and Linux client systems?",null,
["Chrome OS focuses on web apps with managed cloud profiles","Linux distributions vary in desktop environments and package managers"],
["Chrome OS requires native Win32 installers for every classroom tool","Linux workstations cannot read or mount XFS or ext4 partitions","Chrome OS allows direct end-of-life bypasses for legacy Android 5 apps"],
"Chrome OS centers on the Chrome browser, web applications, and centrally managed Google profiles, delivering fast boot times and automatic background updates ideal for shared lab laptops. Linux is a family of distributions—such as Ubuntu, Fedora, and Debian—that differ in desktop environments (GNOME, KDE) and package managers (apt, dnf). Chrome OS does not natively run Win32 installers, Linux natively mounts ext4 and XFS, and Chrome OS does not override end-of-life limits on outdated Android versions. Exam tip: compare OS ecosystems by app model, update lifecycle, and hardware management.",
["Chrome OS runs web, Linux-container, and select Android apps rather than native Win32 installers.","Linux natively supports both ext4 and XFS; XFS is the default file system on RHEL and Fedora.","Chrome OS still enforces platform security and vendor update limits instead of bypassing EOL rules."]],

["1.1","A help desk reviews the lifecycle inventory in the exhibit. Which system presents the HIGHEST immediate compliance and security risk due to OS update limitations?",
`Asset Inventory — Field Devices
ID      Platform      Version            Last Feature Patch   Vendor Support
FLD-04  iPadOS        17.6               Current              Active (Q4)
FLD-09  Android       14 (OEM skin)      60 days ago          Active (2 yr left)
FLD-12  Windows 10    22H2 (Pro)         Oct 2025             Ended (no ESU)
FLD-15  Ubuntu Linux  24.04 LTS          14 days ago          Active (until 2029)`,
"FLD-12 because it reached end-of-life without ESU",["FLD-04 because tablet platforms skip security patches","FLD-09 because vendor updates trail by 60 days","FLD-15 because LTS branches stop patching annually"],
"FLD-12 runs Windows 10 22H2 after mainstream vendor support ended and without Extended Security Updates (ESU), meaning newly discovered vulnerabilities will no longer receive security patches. Running an end-of-life OS on a corporate network creates immediate compliance violations and increases exposure to malware and privilege escalation. By contrast, FLD-04, FLD-09, and FLD-15 remain within active vendor support windows and continue receiving patches. Exam tip: whenever an inventory chart shows an OS past vendor support with no ESU, prioritize upgrading or isolating it first.",
["iPadOS 17.6 is still listed as actively supported and receives regular Apple security updates.","A 60-day lag inside an active support window is minor compared to an unsupported EOL OS.","Ubuntu LTS releases receive five years of standard security updates, not annual cutoffs."]],

// ===== 1.2 OS installs and upgrades (4) =====
["1.2","A technician prepares a deployment plan for 60 identical laptops with empty 4 TB NVMe drives in UEFI mode. Which combination of partition style and deployment method installs the standardized corporate build fastest with minimal manual effort?",null,
["GPT partition style with image deployment over PXE","Zero-touch network provisioning from the MDM server"],
["MBR partition style to support 4 TB single volumes","In-place upgrade preserving no existing operating system","External optical DVD installation on every laptop sequentially"],
"Modern 4 TB drives in UEFI systems require GPT (GUID Partition Table), because MBR cannot address partitions past 2 TB and is tied to legacy BIOS boot. For 60 identical machines, network image deployment (PXE) or zero-touch provisioning automates OS setup, drivers, and baseline apps without walking laptop to laptop. An in-place upgrade requires an existing OS, and installing from optical discs across 60 laptops wastes hours and fails to deliver zero-touch efficiency. Exam tip: disks above 2 TB or UEFI systems always pair with GPT, never MBR.",
["MBR tops out at 2 TB and four primary partitions, so half of a 4 TB drive would be unusable.","An in-place upgrade needs a prior OS already installed; these laptops have blank NVMe drives.","Sequentially booting 60 laptops from physical optical discs is slow and requires manual handling."]],

["1.2","A technician inspects the disk setup in the exhibit before upgrading a workstation from Windows 10 to Windows 11. What prevents the upgrade from succeeding directly in UEFI mode?",
`C:\\> diskpart
DISKPART> list disk

  Disk ###  Status         Size     Free     Dyn  Gpt
  --------  -------------  -------  -------  ---  ---
  Disk 0    Online          931 GB  1024 KB
  Disk 1    Online         1863 GB      0 B        *

Windows 10 OS is installed on Disk 0.`,
"Disk 0 uses MBR and needs conversion to GPT",["Disk 1 lacks sufficient free unallocated space","Disk 0 exceeds the maximum UEFI capacity limit","Disk 1 is configured as a dynamic spanned disk"],
"Notice the asterisk under the Gpt column: Disk 1 has an asterisk, so it is GPT, while Disk 0 (holding Windows 10) has no asterisk, meaning it uses MBR. Windows 11 requires UEFI boot with Secure Boot, which depends on a GPT boot disk. Converting Disk 0 from MBR to GPT (for example with mbr2gpt after backing up data) clears the partition-style blocker without wiping the OS. Disk 1's free space is irrelevant to the boot disk, and 931 GB is well within UEFI limits. Exam tip: in list disk output, an empty Gpt column means MBR.",
["Disk 1 is a secondary data disk; the Windows upgrade checks the OS disk (Disk 0), not Disk 1.","UEFI and GPT easily support drives far beyond 2 TB, so 931 GB is nowhere near any limit.","The Dyn column is blank for both disks, confirming they are basic disks rather than dynamic."]],

["1.2","During a clean Windows installation on a new workstation, the installer lists zero drives even though the NVMe SSD is detected in UEFI firmware. Which step resolves this issue so setup can continue?",null,
"Load the third-party storage controller driver",["Convert the installation flash drive to FAT16","Enable a multiboot menu inside System Configuration","Boot into the vendor recovery partition first"],
"When UEFI firmware sees an NVMe or RAID controller drive that the Windows installer cannot display, Windows PE lacks the required mass-storage driver (such as Intel VMD or a RAID controller driver). Loading the vendor's third-party driver from the USB drive via 'Load driver' makes the storage device appear immediately. FAT16 cannot hold modern Windows install files, System Configuration is unavailable before an OS exists, and a blank SSD has no recovery partition yet. Exam tip: missing drives in Windows Setup almost always mean a third-party storage driver is needed.",
["FAT16 cannot accommodate multi-gigabyte install images and does not add missing storage drivers.","System Configuration (msconfig) runs inside an existing OS, not inside the preinstall wizard.","A brand-new workstation SSD does not contain an operating system recovery partition yet."]],

["1.2","A technician plans an OS repair and feature update for an accounting desktop whose apps suddenly fail to launch after a partial upgrade. Before initiating a repair install or recovery refresh, which TWO preparatory actions should the technician perform first?",null,
["Back up all user files and verify application licenses","Check hardware and driver compatibility with the target build"],
["Erase the recovery partition to maximize free space","Format the boot volume to clear old system drivers","Disable UEFI firmware before checking the drive health"],
"Before any repair install, refresh, or feature update, best practice is to protect user data with a verified backup (plus record licenses/keys) and validate hardware and driver compatibility against the target OS build so the upgrade does not stall or break specialized accounting peripherals. Deleting the recovery partition eliminates a fallback option, formatting destroys data instead of preserving it during a repair, and disabling UEFI breaks Windows 11 boot requirements. Exam tip: backup first, compatibility check second, then execute the install or repair.",
["Removing the recovery partition takes away an essential built-in rollback and repair option.","Formatting wipes the entire system and user data, turning a repair into a destructive clean install.","Disabling UEFI prevents Secure Boot and GPT-based Windows installations from booting properly."]],

// ===== 1.3 Windows editions (4) =====
["1.3","An architect's CAD workstation has a dual-socket motherboard, 256 GB of ECC RAM, and high-speed ReFS volumes. Which Windows 11 edition natively supports that hardware profile?",null,
"Windows 11 Pro for Workstations",["Windows 11 Home workstation upgrade","Windows 11 Pro standard retail build","Windows 11 N Home European edition"],
"Windows 11 Pro for Workstations is built for high-end workstations, supporting server-grade hardware including multiple physical CPUs (up to 4), up to 6 TB of RAM, persistent memory, SMB Direct, and ReFS volume creation. Standard Windows 11 Home supports only 1 CPU and up to 128 GB of RAM, and Pro supports up to 2 CPUs and 2 TB of RAM without native SMB Direct or ReFS creation features. The N editions simply omit bundled media apps and do not add workstation capabilities. Exam tip: dual-socket CPUs, ECC/persistent memory, or ReFS = Pro for Workstations.",
["Windows 11 Home caps memory at 128 GB and does not support dual-socket CPUs or ReFS creation.","Standard Pro lacks SMB Direct, ReFS creation, and 4-socket support aimed at heavy CAD nodes.","The N edition removes default media features and keeps Home's lower CPU and RAM limits."]],

["1.3","A European branch office purchases Windows 11 Pro N licenses to satisfy regional regulatory requirements. After imaging the laptops, employees report that a web training portal fails to play embedded audio and video clips. What explains the behavior?",null,
"N editions ship without bundled media apps and codecs",["N editions restrict network speeds on Ethernet ports","N editions disable Hyper-V and virtualization tools","N editions prevent joining corporate domains entirely"],
"Microsoft's 'N' editions (for Europe) and 'KN' editions (for South Korea) exclude Windows Media Player and related media technologies and codecs by default to comply with regional competition rulings. Installing the optional Media Feature Pack restores playback for apps and websites that rely on those codecs. N editions keep full Pro networking, domain join, BitLocker, and virtualization capabilities. Exam tip: if a Windows feature question mentions missing media codecs or playback in Europe, look for the N edition.",
["Ethernet speeds and NIC features are identical between standard Pro and Pro N editions.","Hyper-V and virtualization support remain fully available in Windows 11 Pro N.","Pro N supports Active Directory domain join just like standard Windows 11 Pro."]],

["1.3","A small business wants to upgrade 12 Windows 10 laptops using the matrix in the exhibit. Which statement BEST describes the upgrade path for PC-09?",
`Workstation Compatibility Audit
Host    Current OS        RAM     Firmware      TPM      Disk
PC-04   Win 10 Home 22H2  16 GB   UEFI (SB On)  TPM 2.0  GPT
PC-09   Win 10 Pro 22H2   16 GB   Legacy BIOS   None     MBR
PC-12   Win 10 Ent 22H2   32 GB   UEFI (SB On)  TPM 2.0  GPT`,
"Firmware and TPM block the upgrade",["Converting Ent to Pro is required before installing","RAM must be doubled to meet the minimum requirement","A domain join must be removed prior to checking TPM"],
"PC-09 runs Legacy BIOS, has no TPM, and uses an MBR disk. Officially, Windows 11 requires UEFI with Secure Boot, TPM 2.0, and a GPT boot partition, so PC-09 cannot run a supported in-place upgrade as configured. If the motherboard supports UEFI and TPM 2.0, the technician can back up data, convert MBR to GPT, switch to UEFI/Secure Boot, and enable TPM; otherwise the hardware requires replacement. 16 GB RAM is well above the 4 GB minimum. Exam tip: check TPM 2.0, UEFI/Secure Boot, and GPT together for Windows 11 eligibility.",
["PC-09 already runs Pro, not Enterprise, and Enterprise supports upgrading directly to Enterprise.","16 GB of RAM is four times Windows 11's 4 GB minimum requirement, so memory is not blocking.","Domain membership does not hide or interfere with TPM detection during an upgrade check."]],

["1.3","A clinic manager replaces several consumer laptops running Windows 11 Home so staff can centrally manage policies and host incoming remote support sessions. Which TWO features gained by moving to Windows 11 Pro directly fulfill those needs?",null,
["Local Group Policy Editor (gpedit.msc) and domain join","Ability to host incoming Remote Desktop (RDP) sessions"],
["Support for Wi-Fi 6E wireless adapters and Bluetooth","Built-in Windows Defender real-time malware scanning","Native exFAT formatting for portable USB flash drives"],
"Moving from Windows 11 Home to Pro unlocks corporate management tools including Active Directory domain join, Local Group Policy Editor (gpedit.msc), BitLocker full management, Hyper-V, and the ability to act as a Remote Desktop (RDP) host (TCP 3389). Home can launch outgoing RDP connections as a client, not host them. Wi-Fi 6E, Bluetooth, Microsoft Defender Antivirus, and exFAT support are already included in Home as well as Pro. Exam tip: gpedit.msc, domain join, BitLocker, Hyper-V, and hosting RDP always signal Pro or higher.",
["Home already supports modern Wi-Fi 6E and Bluetooth adapters with proper manufacturer drivers.","Microsoft Defender real-time protection is included natively in Windows 11 Home at no cost.","Windows 11 Home already formats and mounts exFAT removable drives natively without upgrading."]],

// ===== 1.4 Windows tools (4) =====
["1.4","A workstation feels sluggish every morning when employees open spreadsheets. The technician wants to log CPU, disk queue length, and memory counters continuously for three days to build a performance baseline. Which tool should the technician open?",null,
"Performance Monitor (perfmon.msc)",["Performance Troubleshooter (msdt.exe)","Optimize Drives (dfrgui.exe)","System Information (msinfo32.exe)"],
"Performance Monitor (perfmon.msc) collects historical metrics using Data Collector Sets and counter logs over hours or days, allowing technicians to establish baselines and compare abnormal spikes later. The Performance Troubleshooter only applies quick automated checks instead of multi-day counter logging, Optimize Drives defragments HDDs or trims SSDs, and System Information provides a static hardware/software snapshot rather than time-series logs. Exam tip: long-term baselines and logged counters mean perfmon.msc; live real-time process spikes mean Task Manager or Resource Monitor.",
["The Performance Troubleshooter runs brief automated checks instead of recording multi-day counter baselines.","Optimize Drives runs TRIM or defragmentation jobs and cannot track CPU or RAM baselines.","System Information displays a static inventory snapshot rather than multi-day logged counters."]],

["1.4","An IT intern wants to view which startup apps consume the most launch impact on a Windows 11 laptop, inspect active GPU temperature, and check which services are currently running. Where are all three located inside one utility?",null,
"Task Manager (Startup, Performance, Services)",["msconfig Startup and Services tabs only","Local Users and Groups (Users, Groups)","Certificate Manager (Personal, Trusted Root)"],
"Task Manager consolidates real-time monitoring and basic management into tabs: Processes, Performance (including CPU, memory, disk, network, and GPU temperature/utilization), App history, Startup apps (showing launch impact), Users, Details, and Services. Microsoft moved startup app controls out of msconfig into Task Manager, and msconfig never shows live GPU temperatures. Local Users and Groups manages local accounts, and Certificate Manager handles user/computer certificates. Exam tip: memorize every Task Manager tab and know startup launch impact lives there.",
["msconfig no longer manages startup apps in Windows 11 and never displays live GPU temperatures.","Local Users and Groups handles accounts and groups, not startup impact or live hardware charts.","Certificate Manager inspects digital certificates and keys rather than running apps or services."]],

["1.4","A technician opens Resource Monitor on a desktop that stalls when saving large documents and reviews the exhibit. Which finding best explains the stall?",
`Resource Monitor — Disk Activity
Image            PID    Read (B/s)   Write (B/s)   Total (B/s)   Response (ms)
backupagent.exe  4812   48,210,000   12,900,000    61,110,000    218
winword.exe      3104       42,000       18,500        60,500     94
System           4         120,000       95,000       215,000     72`,
"backupagent.exe is saturating disk I/O",["winword.exe has leaked all available system memory","System PID 4 is missing a critical signing certificate","The CPU clock speed dropped due to low battery"],
"Resource Monitor shows backupagent.exe generating over 61 MB/s of combined disk reads and writes with a 218 ms response time—driving up disk latency for every other app, including winword.exe (94 ms response). Rescheduling the backup outside work hours or throttling its I/O clears the stall. The exhibit displays Disk Activity only, so it gives no evidence of memory leaks, certificate issues, or battery throttling. Exam tip: when reading resmon.exe disk tables, watch both Total (B/s) and Response Time (ms).",
["The exhibit lists Disk Activity bytes per second, not RAM consumption or memory allocation.","No certificate error appears here; System PID 4 shows modest, normal background disk activity.","Battery state and CPU frequency are not displayed in the Resource Monitor Disk Activity pane."]],

["1.4","A technician suspects an outdated graphics driver and wants to schedule a weekly maintenance script on a Windows Pro workstation. Which TWO built-in MMC snap-ins open those respective tools directly from the Run dialog?",null,
["devmgmt.msc for inspecting or rolling back hardware drivers","taskschd.msc for running automated scripts on a schedule"],
["certmgr.msc for viewing installed root trust certificates","lusrmgr.msc for editing local security group membership","msconfig.exe for changing the active Safe Boot mode"],
"Device Manager (devmgmt.msc) lets technicians inspect, update, disable, or roll back hardware drivers, while Task Scheduler (taskschd.msc) triggers programs or scripts by time, startup, logon, or Event Viewer events. certmgr.msc handles certificates, lusrmgr.msc manages local users and groups, and msconfig.exe is a standalone executable (not an MMC snap-in) used for boot options and diagnostic startup. Exam tip: memorize every .msc shortcut so you can jump straight to the right tool on exam day.",
["certmgr.msc manages user digital certificates, not hardware drivers or scheduled scripts.","lusrmgr.msc manages local accounts and groups, not driver versions or automated task triggers.","msconfig.exe is a boot-configuration utility, not an MMC snap-in for drivers or scheduling."]],

// ===== 1.5 Windows CLI (4) =====
["1.5","A technician needs to mirror an entire 400 GB department folder tree to a new file server, keep NTFS permissions, retry failed locks automatically, and write a detailed transfer log. Which Windows command-line tool fits best?",null,
"robocopy with mirroring and logging switches",["format with the quick filesystem flag","rmdir with the recursive tree switch","hostname with the verbose display flag"],
"robocopy (Robust File Copy) replaces basic copy and xcopy utilities for large Windows migrations. It supports full directory mirroring (/MIR), preserving NTFS security permissions (/COPYALL or /SEC), automatic retries after transient lock failures (/R and /W), resumable transfers across drops, and structured log output (/LOG:). By contrast, format erases a partition, rmdir deletes folders and contents, and hostname merely prints the local computer's name. Exam tip: large mirrors, retries, NTFS permissions, or logging on Windows CLI always point to robocopy.",
["format prepares a disk partition by creating a file system and cannot transfer folder trees.","rmdir removes folders and their contents rather than copying or logging migrations.","hostname only outputs the local machine's network name and cannot copy any data."]],

["1.5","A help desk tech checks the command output in the exhibit after a user reports an updated firewall policy is not blocking an app yet. What does the output indicate should be checked?",
`C:\\> gpresult /r

USER SETTINGS
--------------
    Applied Group Policy Objects
    -----------------------------
        Default Domain Policy
        Printer Mapping GPO

    The following GPOs were not applied because they were filtered out
    ------------------------------------------------------------------
        AppBlock-Firewall-GPO
            Filtering:  Denied (Security)`,
"Security filtering excluded the user",["The computer has no working TCP/IP default gateway","The local hosts file is redirecting domain lookups","The winver build does not support any Group Policy"],
"gpresult /r shows Applied GPOs and Filtered-Out GPOs. Here, AppBlock-Firewall-GPO was skipped with 'Denied (Security)', meaning security filtering excluded the user or computer account—either the account is missing from the targeted security group or Apply Group Policy permission is denied. Network gateways, hosts entries, and Windows versions do not produce a 'Denied (Security)' GPO filter entry. Exam tip: read the filtered-out section of gpresult /r carefully before running gpupdate /force.",
["The PC already received two GPOs from Active Directory, proving basic network connectivity.","A broken hosts file would block contacting a DC entirely, not selectively filter a single GPO.","Receiving other GPOs proves the OS edition supports Group Policy processing properly."]],

["1.5","After a laptop experiences packet loss to a cloud portal, a technician wants a single command that both lists every router hop along the path AND measures packet-loss percentages at each hop over several minutes. Which command should the technician run?",null,
"pathping to the portal address",["tracert to the portal address","nslookup for the portal name","winver for the Windows build"],
"pathping combines tracert and ping: it maps the route to the destination and then sends sustained ICMP echo requests to every intermediate hop to calculate latency and packet-loss percentages per router. tracert shows hop order and one-shot round-trip times without prolonged loss percentages. nslookup queries DNS records, and winver displays the OS version and build. Exam tip: hop list only = tracert; hop list plus per-hop packet loss statistics = pathping.",
["tracert lists routers and single-pass timings, not sustained packet-loss percentages per hop.","nslookup checks DNS record resolution rather than measuring router hops or packet loss.","winver only displays the Windows edition, version, and build number in a dialog box."]],

["1.5","A technician wants to verify their exact active group memberships and confirm a user's login status from an elevated prompt before modifying a disabled account. Which TWO commands accomplish those tasks?",null,
["whoami /groups to display current security memberships","net user &lt;username&gt; to inspect account status and expiration"],
["md C:\\Temp\\Audit to create a new empty folder","ipconfig /all to check the DHCP lease timer","chkdsk C: /f to scan the volume for bad clusters"],
"whoami /groups outputs the signed-in user's security identifier and every group membership used for access tokens. net user &lt;username&gt; reports local account properties such as whether it is active, last logon, password expiration, and group membership (and can toggle /active:no or /active:yes). md creates directories, ipconfig /all views IP settings, and chkdsk checks file systems for errors. Exam tip: pair account-status checks with net user and token/group checks with whoami.",
["md (mkdir) creates a directory on disk and reports nothing about user accounts or groups.","ipconfig /all shows network adapter configuration and DHCP details, not user memberships.","chkdsk repairs file system metadata and bad sectors rather than checking login accounts."]],

// ===== 1.6 Windows settings (4) =====
["1.6","A field laptop user wants to close the lid during short commutes and resume open spreadsheets rapidly while preserving work if the battery completely drains. Which Windows power option satisfies that requirement?",null,
"Hibernate (saves RAM to disk)",["Sleep keeps RAM powered in a low-energy state only","USB selective suspend cuts power to idle peripherals","Fast Startup clears open user sessions upon shutdown"],
"Hibernate saves the entire contents of RAM to hiberfil.sys on disk and powers the machine down completely, so zero battery is drawn and open work survives even a total battery depletion. Sleep keeps RAM powered and still drains battery slowly until power dies (losing unsaved work unless hybrid sleep saves a copy). USB selective suspend only powers down idle USB devices, and Fast Startup applies only after closing user sessions during a shutdown. Exam tip: power off + restore open session = Hibernate; quick resume + RAM powered = Sleep.",
["Sleep relies on continuous trickle power to RAM; if the battery dies fully, unsaved work is lost.","USB selective suspend manages idle external USB ports and does not save open system memory.","Fast Startup saves kernel state during shutdown, but it closes all active user applications."]],

["1.6","Employees keep accidentally renaming important folders in File Explorer because extensions are hidden and double-clicking feels inconsistent. Where should the technician adjust visibility of file name extensions and hidden items globally?",null,
"File Explorer Options (View tab)",["Windows Explorer Preview pane toggle","Mail applet under Outlook profile menu","Indexing Options under Search settings"],
"File Explorer Options (Folder Options) controls how files and folders appear, including 'Hide extensions for known file types', 'Show hidden files, folders, and drives', and single- vs double-click opening under the General and View tabs. Showing extensions also helps users spot disguised executables like invoice.pdf.exe. Indexing Options governs search speed, Mail handles email profiles, and Sound configures audio hardware. Exam tip: hidden files and visible file extensions are always configured in File Explorer Options.",
["The Preview pane shows document thumbnails instead of toggling hidden items or file extensions.","The Mail Control Panel applet manages email accounts and data files rather than folder views.","Indexing Options controls which folders Windows Search indexes, not how extensions are shown."]],

["1.6","A workstation user needs high-contrast visuals, screen magnification, and sticky keys because of limited hand mobility. Which Windows settings category houses all three capabilities?",null,
"Accessibility (Ease of Access)",["Personalization and Lock screen","Programs and Features applet","Administrative Tools console"],
"Accessibility (formerly called Ease of Access in Windows 10) provides assistive tools including Magnifier, Narrator, Color Filters, High Contrast themes, Captions, and Sticky Keys/Filter Keys for users with visual, hearing, or motor impairments. Personalization changes wallpapers and colors cosmetically, Programs and Features uninstalls desktop software, and Administrative Tools launches MMC consoles for IT admins. Exam tip: whenever a question involves vision, hearing, or keyboard mobility accommodations, choose Accessibility / Ease of Access.",
["Personalization handles cosmetic themes, backgrounds, and taskbars rather than assistive input.","Programs and Features adds, repairs, or removes installed software and Windows features.","Administrative Tools groups system management consoles such as Services and Event Viewer."]],

["1.6","A laptop connected to a docking station repeatedly loses its wireless barcode scanner after two minutes of inactivity, and a browser app displays untrusted site warnings from outdated proxy settings. Which TWO Windows settings areas should the technician check?",null,
["Power Options (USB selective suspend setting)","Internet Options (Connections/LAN and security zones)"],
["Time & Language (Regional format and keyboard list)","Windows Update (Delivery Optimization cache limits)","Privacy (Background camera and microphone toggles)"],
"When USB peripherals drop off after idling, disabling USB selective suspend inside Power Options > Advanced power settings prevents Windows from cutting power to idle USB hubs. Legacy browsers and Windows apps that inherit WinINET proxy or security-zone settings pull from Internet Options (Connections > LAN settings and Security/Advanced tabs). Regional language, Delivery Optimization, and camera privacy do not cause idle USB drops or LAN proxy blocks. Exam tip: pair USB idle disconnects with Power Options and system proxy/zone settings with Internet Options.",
["Time & Language controls clocks, time zones, and keyboard layouts rather than USB power or proxy.","Delivery Optimization manages peer-to-peer update sharing, not proxy zones or idle USB power.","Privacy toggles control app access to hardware like cameras rather than USB suspend or proxies."]],

// ===== 1.7 Windows networking (4) =====
["1.7","A traveling salesperson connects to hotel Wi-Fi and wants Windows Defender Firewall to block incoming file-sharing and discovery requests while still permitting outbound web browsing. Which network profile should be selected?",null,
"Public network profile",["Private network profile","Domain network profile","Metered Ethernet profile"],
"The Public network profile is designed for untrusted networks such as cafes, airports, and hotels. It hides the PC from network discovery and applies stricter inbound firewall rules blocking file and printer sharing. Private is meant for trusted home or small-office LANs, and Domain activates automatically when authenticated to Active Directory. Metered controls background data usage rather than inbound firewall exposure. Exam tip: untrusted Wi-Fi = Public profile; trusted LAN = Private; AD-authenticated = Domain.",
["The Private profile assumes a trusted LAN and enables network discovery and sharing rules.","The Domain profile applies automatically only when the device authenticates to Active Directory.","A metered setting limits background downloads and updates, not inbound network discovery."]],

["1.7","A user at home connects via cellular hotspot with a strict 5 GB monthly cap, yet Windows keeps consuming data with automatic feature downloads. Which configuration reduces background OS and cloud-sync usage without disconnecting the internet?",null,
"Set the wireless connection as a metered connection",["Disable Windows Defender Firewall on the adapter","Switch the IPv4 address from dynamic to static","Change the DNS suffix inside Network and Sharing"],
"Marking a Wi-Fi or Ethernet connection as 'Metered' tells Windows Update, OneDrive, and Microsoft Store apps to pause non-essential background downloads and sync activity to conserve data limits. Disabling the firewall exposes the laptop without curbing updates, static IPv4 addressing does not restrict bandwidth usage, and changing a DNS suffix affects name lookups rather than download quotas. Exam tip: cellular hotspots and strict monthly bandwidth caps map directly to metered connections.",
["Turning off the firewall creates severe security risk and does not throttle automatic updates.","Static IP addressing changes how an IP is assigned and has no effect on update downloads.","A DNS suffix controls short-name resolution rather than curbing cloud sync or OS downloads."]],

["1.7","A finance clerk cannot map the shared folder shown in the exhibit from a Windows 11 desktop, even though ping to 10.20.4.12 succeeds. Which syntax correctly maps drive Z: persistently?",
`Share details from server admin:
  Server Name : FIN-SRV02
  IP Address  : 10.20.4.12
  Share Name  : Q4_Budgets
  Requirement : Reconnect automatically at every sign-in`,
"net use Z: \\\\FIN-SRV02\\Q4_Budgets /persistent:yes",["net use Z: //FIN-SRV02/Q4_Budgets /permanent:on","mapdrive Z: \\\\10.20.4.12\\C$\\Q4_Budgets /auto","net use \\\\FIN-SRV02:Q4_Budgets Z: /reconnect"],
"Windows UNC paths require two leading backslashes before the server hostname and a single backslash before the share name (`\\\\FIN-SRV02\\Q4_Budgets`). The built-in net use command assigns drive letter Z: to that share and includes `/persistent:yes` so Windows automatically reconnects the mapped drive every time the user signs back in. Forward slashes, fabricated commands like `mapdrive`, invalid flags like `/permanent:on`, or colon-separated paths fail syntax checks. Exam tip: remember UNC format (`\\\\server\\share`) and `/persistent:yes`.",
["Forward slashes and /permanent:on are invalid syntax for the Windows net use utility.","mapdrive is not a built-in Windows command, and C$ is a hidden administrative share.","The drive letter comes before the UNC path, and shares use backslashes rather than colons."]],

["1.7","A branch office workstation sits behind a corporate web proxy, cannot reach external HTTPS sites, and uses a static IPv4 configuration. After reviewing the exhibit, which mismatch is MOST likely breaking outbound browsing?",
`Workstation IP / Proxy Summary
  IPv4 Address    : 192.168.14.88
  Subnet Mask     : 255.255.255.0
  Default Gateway : 192.168.14.1
  DNS Server      : 192.168.14.10
  Proxy Setting   : 192.168.14.200:8080  (Actual proxy: 192.168.14.250:8080)`,
"The proxy IP address is wrong",["The default gateway falls outside the /24 subnet","The DNS server must be changed to a public IP first","The subnet mask prevents communicating with local hosts"],
"Comparing the workstation's configured proxy setting (192.168.14.200:8080) against the actual corporate proxy server (192.168.14.250:8080) reveals a wrong host IP address, causing every proxied HTTP and HTTPS browser request to time out or fail immediately. Meanwhile, the subnet mask (255.255.255.0), default gateway (192.168.14.1), and internal DNS server (192.168.14.10) all belong properly inside 192.168.14.0/24. Exam tip: when a PC has valid IP, mask, gateway, and DNS yet cannot browse, check the proxy address and port.",
["192.168.14.1 is directly inside the 192.168.14.0/24 subnet shared with 192.168.14.88.","Internal DNS is normal in corporate LANs and should not be bypassed to fix a bad proxy IP.","A 255.255.255.0 mask allows full local communication across 192.168.14.1 through .254."]],

// ===== 1.8 macOS features and tools (4) =====
["1.8","A designer on a Mac downloads a utility packaged as a .dmg file and finishes installing it. What is the standard way to install and later cleanly remove typical .dmg-distributed applications on macOS?",null,
"Drag to /Applications; move to Trash to remove",["Run setup.exe; remove inside Programs and Features","Move application bundle inside /System/Library","Mount via Keychain; delete using Spotlight search"],
"Most macOS apps shipped inside a .dmg (disk image) bundle are self-contained .app packages: mounting the .dmg lets the user drag the .app into `/Applications`, and uninstalling simply involves ejecting the installer image and moving the .app from `/Applications` to the Trash (or using an included uninstaller for .pkg installers). setup.exe and Programs and Features belong to Windows; `/System` holds protected OS files; Keychain stores passwords and certificates; Spotlight searches items. Exam tip: .dmg = mount & drag to /Applications; .pkg = wizard installer.",
["setup.exe and Programs and Features are Microsoft Windows mechanisms not present on macOS.","Deleting /System/Library would corrupt macOS core files rather than removing a user app.","Keychain manages credentials and Spotlight handles indexing/search, not app installation."]],

["1.8","A macOS user wants to work smoothly across multiple open apps by organizing windows into separate desktop spaces and viewing every open window at once with a single gesture. Which feature provides that overview?",null,
"Mission Control",["FileVault window and space encryption","Time Machine overview and backups","Disk Utility partition and space manager"],
"Mission Control gives macOS users a quick bird's-eye overview of every open window, full-screen application, and virtual Desktop (Space), letting them add extra desktops and drag windows smoothly across workspaces with a trackpad gesture or hotkey. FileVault encrypts the startup disk, Time Machine automates hourly, daily, and weekly backups to external or network drives, and Disk Utility handles formatting, partitioning, and First Aid repairs. Exam tip: multiple desktops and window overview on macOS always mean Mission Control.",
["FileVault encrypts stored data on the startup volume and does not manage desktop windows.","Time Machine handles automated versioned backups rather than window layout or Spaces.","Disk Utility checks, formats, and repairs storage drives instead of organizing workspaces."]],

["1.8","A technician checks a Mac user's terminal output in the exhibit while troubleshooting a corporate macOS security rollout. Based on the output, what must be enabled to protect data if the laptop is stolen?",
`$ fdesetup status
FileVault is Off.
$ sw_vers
ProductName:    macOS
ProductVersion: 15.1`,
"Enable FileVault and escrow its key",["Disable System Settings updates to preserve version 15.1","Delete ~/Library to clear stored Wi-Fi certificates","Enable Force Quit on all background Finder processes"],
"`fdesetup status` reports `FileVault is Off`, meaning the Mac's startup disk is unencrypted. Turning on FileVault applies full-disk encryption, and escrowing or securely storing the recovery key (for example in MDM) ensures IT can unlock the drive if the user forgets their password. Disabling updates skips Rapid Security Responses (RSR), deleting `~/Library` breaks user preferences and app data, and Force Quit only closes frozen apps. Exam tip: macOS full-disk encryption = FileVault; Windows equivalent = BitLocker.",
["Turning off OS updates prevents critical security patches and Rapid Security Responses.","Deleting the user's ~/Library folder wipes application preferences and breaks profile settings.","Force Quit terminates unresponsive applications and provides zero protection against theft."]],

["1.8","A MacBook user needs to copy a phone number on an iPhone and immediately paste it onto the MacBook, while also securely storing website passwords across both devices. Which TWO macOS/Apple features handle those tasks?",null,
["Continuity (Universal Clipboard) across signed-in devices","Keychain (iCloud Keychain) for passwords and certificates"],
["Terminal for raw shell-based volume formatting","Applications directory for shared network mounts","First Aid inside Disk Utility for repairing APFS snapshots"],
"Continuity encompasses Apple ecosystem features such as Universal Clipboard, AirDrop, AirPlay, and Handoff, letting nearby Macs, iPhones, and iPads signed into the same Apple ID share copy-paste content and live tasks seamlessly. Keychain Access securely stores passwords, secure notes, Wi-Fi keys, and digital certificates, and iCloud Keychain syncs them encrypted across trusted devices. Terminal opens a shell, `/Applications` holds app bundles, and First Aid repairs storage errors. Exam tip: cross-device clipboard = Continuity; synced passwords = Keychain.",
["Terminal runs command-line utilities rather than syncing clipboards or storing credentials.","/Applications holds installed software bundles instead of syncing passwords or clipboards.","Disk Utility's First Aid repairs file system errors and does not manage Apple ID sync features."]],

// ===== 1.9 Linux features and tools (4) =====
["1.9","A Linux desktop cannot resolve internal server names even though pinging 10.40.1.5 directly succeeds. Which file should the technician inspect to verify which DNS name servers are configured?",null,
"/etc/resolv.conf",["/etc/passwd for local account DNS shells","/etc/shadow for hashed password expiration","/etc/fstab for persistent boot drive mounts"],
"`/etc/resolv.conf` lists the DNS nameserver IP addresses (and search domains) that the Linux resolver queries when translating hostnames to IP addresses. `/etc/passwd` lists local user account details (UID, home directory, shell), `/etc/shadow` stores salted password hashes and aging policy, and `/etc/fstab` defines static file system mounts applied at boot. Exam tip: memorize the core five `/etc` files: `passwd` (accounts), `shadow` (hashes), `hosts` (static names), `resolv.conf` (DNS servers), and `fstab` (auto-mounts).",
["/etc/passwd lists user accounts, UIDs, and shells rather than DNS nameserver addresses.","/etc/shadow holds restricted password hashes and does not configure name resolution.","/etc/fstab specifies partitions and mount points loaded during boot, not DNS settings."]],

["1.9","An Ubuntu administrator wants to install a PDF viewer update using the native package manager and also check free disk space on every mounted file system in human-readable gigabytes. Which pair of commands performs both tasks?",null,
"apt with df -h",["dnf update/install with du -sh","fsck with ls -la /root","ps aux with chmod 644 /dev"],
"Debian and Ubuntu use `apt` to refresh package lists and install/upgrade software (whereas Fedora/RHEL use `dnf`). `df -h` (disk free, human-readable) reports total, used, and available space on every mounted file system. `du` totals sizes inside specific directories rather than whole mounted volumes, `fsck` checks unmounted file systems, `ps` lists processes, and `chmod` changes permissions. Exam tip: Debian/Ubuntu = `apt`; RHEL/Fedora = `dnf`; free space per mount = `df -h`; directory total = `du -sh`.",
["dnf is used by Fedora/RHEL rather than Ubuntu, and du measures folders rather than mounts.","fsck repairs unmounted file systems, and ls lists directory contents instead of free space.","ps reports running processes, and chmod edits permission bits rather than updating packages."]],

["1.9","A Linux workstation stops saving log files with a 'No space left on device' error. Based on the exhibit, which command locates the largest subdirectory inside `/var` so the technician can clear old logs safely?",
`$ df -h
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p2   80G   79G     0 100% /
tmpfs           7.8G  2.1M  7.8G   1% /dev/shm
/dev/nvme0n1p1  512M   48M  464M  10% /boot/efi`,
"sudo du -sh /var/* | sort -h",["sudo mount -a /dev/nvme0n1p2","sudo nano /etc/hosts","dig +short localhost"],
"With `/` at 100% (`Avail 0`), the root file system is completely full. Running `du -sh /var/* | sort -h` summarizes the size of each subdirectory under `/var` in human-readable order so the technician quickly spots runaway logs or caches to truncate safely. `mount -a` only mounts entries from `/etc/fstab`, editing `/etc/hosts` changes static name mappings, and `dig` performs DNS lookups. Exam tip: combine `df -h` to find the full mount, then `du -sh` to find what filled it.",
["mount -a attempts to mount configured fstab entries and will not identify oversized directories.","/etc/hosts holds static IP-to-name mappings and does not measure or reclaim disk space.","dig queries DNS servers for records and provides no information about local disk usage."]],

["1.9","A junior admin runs `ls -l` on a Linux system and sees `/etc/fstab` configured in the exhibit. Which statement accurately describes what systemd will attempt during boot?",
`$ cat /etc/fstab
UUID=a1b2-c3d4   /        ext4   defaults   0 1
UUID=e5f6-7890   /data    xfs    defaults   0 2`,
"Mounts /data (XFS) automatically",["It erases the /data volume before loading the kernel","It prevents root from reading files on the / mount","It installs an updated bootloader inside /data daily"],
"`/etc/fstab` stores persistent static mount definitions read automatically by `systemd` during Linux system startup. In the exhibit, the second line tells the OS to mount the XFS partition identified by `UUID=e5f6-7890` onto the `/data` directory using standard defaults and schedules a secondary boot-time file system check order (`2` after the root partition's `1`). It never erases volumes, blocks root access, or updates bootloaders. Exam tip: `/etc/fstab` mounts persist across reboots; manual `mount` calls do not.",
["fstab mounts existing file systems and never formats or erases partitions during boot.","The defaults option allows normal root and user access according to file permissions.","Bootloader updates are handled by package tools and firmware, never automatically by fstab."]],

// ===== 1.10 Application installation requirements (4) =====
["1.10","A technician reviews the software spec sheet in the exhibit alongside a department laptop's hardware before rolling out a CAD viewer. Which gap prevents installation or proper operation?",
`App Requirement: 3D Studio Viewer (64-bit)
  OS        : Windows 11 Pro 64-bit
  CPU / RAM : 4-core x64, 16 GB RAM minimum
  GPU       : Dedicated GPU, 4 GB VRAM minimum
  Storage   : 20 GB free SSD space

Target Laptop:
  OS        : Windows 11 Pro 64-bit
  CPU / RAM : 8-core x64, 32 GB RAM
  GPU       : Integrated graphics (shared memory)
  Storage   : 185 GB free NVMe SSD`,
"It lacks a dedicated GPU with 4 GB VRAM",["It runs a 64-bit OS instead of a 32-bit OS","It needs less RAM than 32 GB to launch","It has insufficient free NVMe storage space"],
"The laptop exceeds the CPU, RAM (32 GB vs 16 GB), OS, and storage (185 GB vs 20 GB) requirements, but fails the graphics specification: the CAD viewer requires a dedicated GPU with at least 4 GB of dedicated VRAM, while the laptop only has integrated graphics sharing system RAM. Running 3D software on integrated graphics may refuse to install, crash, or render unacceptably slowly. Exam tip: check every spec line individually—especially dedicated vs integrated GPU and VRAM.",
["The app explicitly requires a 64-bit operating system, which matches Windows 11 Pro 64-bit.","32 GB of RAM exceeds the 16 GB minimum; extra memory never blocks application installation.","185 GB free NVMe storage easily exceeds the 20 GB free SSD space requirement."]],

["1.10","A warehouse clerk tries installing a legacy 32-bit barcode utility on a brand-new ARM-based tablet, while a finance analyst needs a heavy 64-bit database client installed from an internal ISO image. Which installation detail is accurate?",null,
"64-bit OS runs most 32-bit apps",["32-bit operating systems can execute native 64-bit apps","ISO image files always require physical DVD burning","Hardware security tokens eliminate all RAM minimums"],
"Windows 64-bit (x64) includes the WoW64 subsystem so legacy 32-bit x86 applications run seamlessly in `Program Files (x86)`, whereas a 32-bit OS can never run 64-bit executables. ISO images mount natively in Windows 10/11 and macOS without burning optical discs, and hardware security tokens (such as smart cards or USB keys) handle authentication/licensing rather than replacing memory minimums. Exam tip: 32-bit apps run on 64-bit OSes; 64-bit apps never run on 32-bit OSes.",
["A 32-bit OS lacks the architecture and address space needed to execute 64-bit binaries.","Windows and macOS mount ISO files directly as virtual drives with no optical disc needed.","Hardware tokens verify identity or licenses and do not reduce an application's RAM requirement."]],

["1.10","An IT team plans to deploy a high-bandwidth video-encoding application onto 25 desktops during lunch. Which TWO operational or business impacts should be evaluated before pushing the installer?",null,
["Network saturation during large package distribution","Temporary loss of user productivity if reboots occur"],
["Whether the desktop mouse pad matches the monitor size","Whether employees prefer rounded window border colors","Replacing every wall outlet with a dedicated fiber line"],
"Deploying large application installers simultaneously across dozens of workstations can saturate shared LAN or WAN links (network impact), degrade voice or cloud business traffic, and trigger unexpected reboots, missing dependencies, or seat-licensing errors that halt employee workflows (operational and business impact). Staggering packages, using maintenance windows, and checking bandwidth throttling minimize disruption. Mouse pads, window border styles, and wall power outlets are completely irrelevant. Exam tip: weigh device, network, operational, and business impacts before any rollout.",
["Mouse pad dimensions have zero technical, network, or operational effect on software rollouts.","Window border colors are cosmetic user preferences, not business deployment risks.","Wall power outlets deliver electricity rather than data and do not connect to fiber lines."]],

["1.10","A hospital needs a clinical imaging client installed on 15 locked-down exam-room PCs that require a physical USB dongle to unlock licensing. Which installation source and requirement combination BEST fits?",null,
"Network share/image with verified token",["Unverified web download lacking license keys","Expired optical disc skipping OS version checks","Personal hotspot installer with zero AV scanning"],
"Using verified internal installation media (such as a staged network share package, enterprise image, or vendor-signed ISO) ensures file integrity and repeatable configuration across all 15 locked-down exam-room PCs. Tracking and provisioning the mandatory USB hardware licensing token ensures the imaging client actually activates once setup finishes. Unverified web downloads introduce malware risks, expired optical discs break OS compatibility, and skipping antivirus checks violates healthcare baselines. Exam tip: verify trusted media AND specialized hardware licensing tokens before rollout.",
["Downloading from unverified sources introduces malware risk and skips mandatory license checks.","Using outdated optical media that ignores OS compatibility causes failed installs or crashes.","Installing from an unapproved hotspot while skipping antivirus violates security baselines."]],

// ===== 1.11 Cloud-based productivity tools (4) =====
["1.11","A remote marketing team collaborates simultaneously on quarterly slide decks, spreadsheets, and word documents stored in the cloud, yet two laptops offline on a flight cannot edit key files. Which sync setting fixes this for future travel?",null,
"Always keep on this device",["Disable offline disk caching on all folders","Switch user accounts to read-only guest mode","Delete identity tokens before boarding flights"],
"Cloud storage clients (such as OneDrive, Google Drive, or Dropbox) default to files-on-demand to save SSD space, leaving placeholders that fail to open without internet. Toggling 'Always keep on this device' (or enabling offline availability) downloads full local copies beforehand so edits work offline and sync automatically once reconnected. Read-only guest blocks editing, disabling caching prevents offline work, and removing identity tokens signs users out. Exam tip: offline travel editing = pin files locally / Always keep on this device.",
["Read-only guest accounts prevent editing documents whether the laptop is online or offline.","Disabling local caching keeps files strictly in the cloud, worsening offline failures.","Deleting identity tokens removes authentication credentials and blocks access to synced files."]],

["1.11","A company adopts a cloud productivity suite and links its on-premises Active Directory so employees log into email, instant messaging, and video conferencing with one corporate password. Which capability does this describe?",null,
"Identity synchronization",["Local PST archiving with manual standalone keys","Peer-to-peer workgroup sharing with static DHCP leases","Offline optical media licensing without cloud accounts"],
"Identity synchronization (for example, linking on-premises Active Directory to Microsoft Entra ID or Google Workspace Directory) mirrors user accounts, security groups, and SSO credentials into the cloud suite automatically. Administrators can assign role-based licenses per user so email, instant messaging, spreadsheets, word processing, and video tools stay provisioned together—and can be revoked simultaneously at offboarding. Local PST files, peer-to-peer workgroups, and optical keys do not unify identities. Exam tip: AD plus single cloud sign-in equals identity synchronization.",
["PST archiving saves local Outlook mail snapshots and does not unify identities across tools.","Workgroups keep isolated accounts on every PC and lack centralized cloud synchronization.","Offline optical keys license standalone desktop installs with zero directory integration."]],

["1.11","A help desk checks a user's cloud sync status in the exhibit after she reports her laptop shows 0 MB free despite removing old photos. What should the technician recommend?",
`Cloud Sync Client — Folder Settings
Folder Name         Local Size    Cloud Size    Mode
Q3_Video_Raw        142 GB        142 GB        Always keep on device
Design_Templates    4.2 GB        4.2 GB        Always keep on device
HR_Policies         0.8 GB        0.8 GB        Online-only
Available local SSD space: 0.2 GB`,
"Switch Q3_Video_Raw to Online-only to free space",["Delete Q3_Video_Raw permanently from the cloud recycle bin","Turn off identity synchronization for HR_Policies","Upgrade the office switch from 1 Gbps to 10 Gbps"],
"The cloud sync client shows `Q3_Video_Raw` pinned locally (`Always keep on device`), consuming 142 GB of the laptop's SSD and leaving just 0.2 GB free. Changing its mode to `Online-only` (files-on-demand) removes the local copy while keeping the full 142 GB safely stored in the cloud, immediately freeing space. Permanently deleting it from the cloud risks data loss for the whole team, and changing switch speeds or identity sync will not reclaim SSD capacity. Exam tip: use Online-only mode to reclaim laptop disk space without deleting shared cloud files.",
["Permanent deletion destroys the team's master footage instead of simply freeing local space.","Disabling identity sync breaks access control and does not remove locally pinned video files.","Network switch bandwidth improves transfer speeds but cannot free local SSD storage space."]],

["1.11","An office manager hires ten temporary contractors for a three-month project and wants them using cloud email, spreadsheets, and video calls without paying for permanent annual seats. Which TWO cloud-suite tasks should the admin review?",null,
["Assign short-term subscription licenses matching needed apps","Configure conditional sharing permissions on cloud folders"],
["Purchase perpetual on-premises DVD suites for every desk","Disable multifactor authentication for temporary contractors","Grant anonymous public edit links across every finance folder"],
"Cloud productivity suites rely on flexible subscription licensing (monthly or role-based tiers) so companies can add seats for temporary workers and reclaim them at offboarding, paired with scoped sharing permissions (expiration dates, view/edit roles) to keep sensitive corporate folders protected. Perpetual DVDs waste budget and lack cloud collaboration, disabling MFA raises account-takeover risk, and public edit links expose confidential files. Exam tip: match cloud license tiers to duration and lock down external/contractor sharing.",
["Perpetual desktop DVDs carry higher upfront cost and lack cloud email, chat, and easy seat reclaim.","Disabling MFA lowers security on temporary accounts that still reach sensitive corporate data.","Anonymous public edit links expose internal finance records to unauthorized internet users."]]
);
