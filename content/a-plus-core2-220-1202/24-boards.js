/* =====================================================================
   TASK BOARDS (performance-based questions), A+ Core 2 220-1202
   Row: [what the player reads, right answer, why]. steps: [[step, why, label?]] in the right order.
   Every answer of a board can be offered for its other rows, so each row must fit exactly one of them.
   Keep the ids: best scores are saved by id.
   ===================================================================== */
(function(){
const c=t=>`<code>${t}</code>`,KNOW="Know",HAVE="Have",ARE="Are";
EXAM.sims=[

/* ---------- 1.0 Operating systems ---------- */
{id:"fs",obj:"1.1",title:"Choose the File System",n:6,desc:"Pick the best file system for 6 drives.",inst:"Pick the BEST file system for each drive.",pairs:[
 ["The system drive of a Windows 11 PC","NTFS","It has permissions, encryption and a journal, and Windows can only start from it."],
 ["A USB drive for a Mac and a PC, with video files of 8 GB","exFAT","Both systems can write to it, and it has no 4 GB limit for a file."],
 ["A stick that even an old car radio must read","FAT32","Almost everything reads it. A single file can't be larger than 4 GB."],
 ["The internal SSD of a new Mac","APFS","Apple's file system since 2017, made for SSDs and snapshots."],
 ["The root partition of an Ubuntu desktop","ext4","The usual choice on most Linux desktops."],
 ["A Red Hat server with very large files","XFS","The default of Red Hat Enterprise Linux. It can grow, but not shrink."],
 ["A Windows Server storage pool that has to repair damaged data by itself","ReFS","Resilient File System, built for integrity on large volumes."]]},

{id:"install",obj:"1.2",title:"Which Kind of Installation?",n:6,desc:"Choose the installation method for 6 situations.",inst:"Pick the installation method or drive layout for each situation.",pairs:[
 ["An old PC full of problems should get a fresh start","Clean install","It wipes the drive, so back up the data first."],
 ["Windows 10 becomes Windows 11, and apps and files stay","In-place upgrade","Check the hardware and the programs before you start."],
 ["60 equal PCs should all get the same setup","Image deployment","One finished PC is the model, and its image goes to all the others."],
 ["A new laptop is sent to an employee's home and sets itself up","Zero-touch deployment","The user signs in, and the company's settings arrive over the internet."],
 ["Setup should start over the network, without any USB stick","PXE boot","The network card asks a server for the setup files. Turn it on in the firmware."],
 ["Windows is damaged, but apps and files must survive","Repair install","Windows is installed over itself."],
 ["The maker left a hidden area with setup files on the drive","Recovery partition","It brings the PC back to the state it was sold in."],
 ["A 4 TB drive in a PC with UEFI","GPT","MBR ends at 2 TB."],
 ["An old PC with BIOS, and at most four primary partitions","MBR","The old layout. Modern PCs with UEFI use GPT."]]},

{id:"upgrade",obj:"1.2",title:"Upgrade to Windows 11",desc:"Put the 5 steps of a safe upgrade in order.",inst:"A user's Windows 10 PC gets Windows 11, and all programs should stay. Put the steps in order.",
 note:"If the check or the backup is missing, the upgrade is a gamble. Both cost a few minutes.",steps:[
 ["Check that the PC, its drivers and the programs are ready","TPM 2.0, UEFI, 4 GB of RAM, 64 GB of storage and a supported CPU. There is no point in going on without them."],
 ["Back up the user's files and settings","An upgrade can fail halfway."],
 ["Start setup and choose to keep files and apps","Choose \"nothing\" here, and it becomes a clean install."],
 ["Install the updates and the missing drivers","Device Manager shows what is still unknown."],
 ["Let the user test the programs, the printer and the network","The user knows best what they need every day."]]},

{id:"editions",obj:"1.3",title:"Home, Pro or Enterprise?",n:7,desc:"Find the smallest Windows edition for 7 needs.",inst:"Pick the smallest edition of Windows 11 that can do each job.",
 note:"The line runs between Home and Pro: domain, BitLocker, Group Policy Editor and Remote Desktop host all start with Pro.",pairs:[
 ["Connect to another PC with Remote Desktop","Home","Every edition can be the client. Only the PC you connect to needs Pro."],
 ["Let others connect to this PC with Remote Desktop","Pro","Home can't be the host."],
 ["Join the company's domain","Pro","Home PCs stay in a workgroup."],
 ["Encrypt the drive with BitLocker and manage the keys","Pro","Home has only a simple device encryption, and only on some PCs."],
 ["Change policies with gpedit.msc","Pro","The Group Policy Editor is missing in Home."],
 ["Sign in with a face or a PIN","Home","Windows Hello is in every edition."],
 ["A gaming PC with 64 GB of RAM","Home","Home can use up to 128 GB."],
 ["A workstation with 1 TB of RAM","Pro","Pro can use up to 2 TB."],
 ["2,000 PCs under one volume license, with BranchCache in the branch offices","Enterprise","Sold only through volume licensing."]]},

{id:"wintools",obj:"1.4",title:"Pick the Windows Tool",n:6,desc:"Match 6 tasks to the right Windows tool.",inst:"For each task, choose the tool a technician should open.",pairs:[
 ["Find out why a service failed last night","Event Viewer","eventvwr.msc. Look in the System log around the time of the failure."],
 ["Give a new disk a drive letter and format it","Disk Management","diskmgmt.msc. A new disk has to be initialized first."],
 ["Go back to the previous display driver","Device Manager","devmgmt.msc, tab Driver, Roll Back Driver."],
 ["Run a cleanup script every Friday at 6 p.m.","Task Scheduler","taskschd.msc. It also starts tasks at sign-in or after an event."],
 ["Keep a program from starting at sign-in","Task Manager","The tab Startup apps. Ctrl+Shift+Esc opens it."],
 ["Start in Safe Mode after the next restart","System Configuration","msconfig.exe, tab Boot. Remember to turn it off again."],
 ["See the firmware version, the RAM and the Secure Boot state","System Information","msinfo32.exe. It only shows, it changes nothing."],
 ["Find out which process keeps the disk busy right now","Resource Monitor","resmon.exe shows disk, network, CPU and memory for each process."],
 ["Record the CPU load over a whole week","Performance Monitor","perfmon.msc collects counters over time and makes a report."],
 ["Add a user to the local Administrators group","Local Users and Groups","lusrmgr.msc. It doesn't exist in Home."],
 ["Remove an expired personal certificate","Certificate Manager","certmgr.msc shows the certificates of the current user."]]},

{id:"cmds",obj:"1.5",title:"Command Line Match",n:6,desc:"Match 6 situations to a Windows command.",inst:"Pick the Windows command for each situation.",pairs:[
 ["Windows files are damaged","sfc /scannow","It replaces damaged system files. If it can't, run DISM first."],
 ["Drive D: has file system errors","chkdsk D: /f","/f repairs, /r also looks for bad sectors."],
 ["A new Group Policy should apply at once","gpupdate /force","Otherwise it can take about 90 minutes."],
 ["Which policies did this user really get?","gpresult /r","It lists the policies that were applied and those that were filtered out."],
 ["Connect the share \\\\fs01\\shared as drive S:","net use","net use S: \\\\fs01\\shared /persistent:yes keeps it after a restart."],
 ["Which program listens on port 443?","netstat -ano","The last column is the process ID. Look it up in Task Manager."],
 ["Does DNS know this name?","nslookup","It asks the DNS server directly, whatever the browser does."],
 ["At which hop do packets get lost?","pathping","tracert shows the way, pathping also counts the losses."],
 ["Keep a folder tree equal to its copy on a backup drive","robocopy /MIR","Careful: mirroring also deletes in the copy what is gone in the original."],
 ["Wipe a USB drive and partition it again","diskpart","Choose the disk carefully. clean doesn't ask twice."],
 ["Switch off a user account","net user","net user jdoe /active:no disables it without deleting anything."]]},

{id:"settings",obj:"1.6",title:"Where Is That Setting?",n:6,desc:"Find the place in Windows for 6 settings.",inst:"Users ask for these changes. Pick the place where you find each setting.",pairs:[
 ["Show file extensions, so that invoice.pdf.exe gives itself away","File Explorer Options","Tab View. Hidden files are shown here too."],
 ["Remove an old desktop program","Programs and Features","The same page turns Windows features on and off."],
 ["The laptop should keep running with the lid closed","Power Options","\"Choose what closing the lid does.\""],
 ["The search never finds files in D:\\Projects","Indexing Options","Add the folder, and Windows Search will know it."],
 ["Enter the address of the proxy server","Internet Options","Tab Connections, LAN settings."],
 ["Let one program through the firewall","Windows Defender Firewall","\"Allow an app\", for the network profile you need."],
 ["Turn on the magnifier and larger text","Accessibility","Older versions call it Ease of Access."],
 ["The clock is right, but one hour off after a flight","Time and language","Choose the time zone, don't move the clock."],
 ["Decide which apps may use the camera","Privacy","Each app has its own switch."],
 ["The microphone is much too quiet","Sound","Tab Recording, then the properties of the microphone."]]},

{id:"winnet",obj:"1.7",title:"Windows on the Network",n:6,desc:"Match 6 needs to a Windows network feature.",inst:"Pick the network feature or setting each description fits.",pairs:[
 ["In a hotel, nobody should see the laptop on the network","Public profile","Discovery and file sharing are off."],
 ["At home, the PC may be found, to share files and a printer","Private profile","Discovery is on. Use it only in networks you trust."],
 ["Active by itself when the PC reaches its domain controller","Domain profile","You can't choose it by hand."],
 ["Windows shouldn't download big updates over a phone's data plan","Metered connection","It also slows down the sync of cloud files."],
 ["Ten PCs without a server, and each has its own accounts","Workgroup","Fine for a small office. Every password has to be kept on every PC."],
 ["One account works on every PC in the company","Domain","Active Directory keeps the accounts and rules in one place."],
 ["The folder \\\\fs01\\HR should appear as drive H: at every sign-in","Mapped drive","Choose \"Reconnect at sign-in\"."],
 ["All web traffic should pass a filter server first","Proxy server","If the server is gone, no page opens, but ping still works."],
 ["A small server needs an address that never changes","Static IP address","Enter the mask, the gateway and the DNS server as well."]]},

{id:"mac",obj:"1.8",title:"Find Your Way on a Mac",n:6,desc:"Match 6 tasks to macOS features.",inst:"A Windows technician has to help Mac users. Pick the macOS feature for each task.",pairs:[
 ["Start a program by typing its name","Spotlight","Command + Space."],
 ["Browse files and folders","Finder","What File Explorer is on Windows."],
 ["See all open windows and desktops at once","Mission Control","Swipe up with three fingers, or press F3."],
 ["Look up a saved Wi-Fi password","Keychain","It stores passwords and certificates."],
 ["Bring back yesterday's version of a file","Time Machine","It needs a backup drive or a network share."],
 ["Repair the file system with First Aid","Disk Utility","It also erases and partitions drives."],
 ["The data of a stolen MacBook must stay unreadable","FileVault","Encryption for the whole startup disk, like BitLocker."],
 ["A program hangs and doesn't react any more","Force Quit","Command + Option + Esc."],
 ["The row of program icons at the edge of the screen","Dock","A dot under an icon means that the program is running."],
 ["Type Unix commands","Terminal","The standard shell is zsh."]]},

{id:"linux",obj:"1.9",title:"Linux Command Match",n:6,desc:"Match 6 tasks to a Linux command.",inst:"Pick the Linux command for each task.",pairs:[
 ["In which folder am I?","pwd","Print working directory."],
 ["Make a script executable","chmod","chmod +x backup.sh, or with numbers: chmod 755 backup.sh."],
 ["Give a file to another user","chown","chown alice report.txt. It needs sudo."],
 ["Find the word \"error\" in a log","grep","grep -i error /var/log/syslog ignores upper and lower case."],
 ["Install a program on Ubuntu","apt","On Fedora and Red Hat, it's dnf."],
 ["How much space is left on the drives?","df","df -h shows readable sizes. du shows the size of folders."],
 ["Run one command with administrator rights","sudo","Safer than signing in as root, and it's logged."],
 ["Read the manual of a command","man","Leave it with q."],
 ["Watch the running processes live","top","ps shows them once, top all the time."],
 ["Ask for the DNS records of a domain","dig","dig example.com MX asks for the mail servers."],
 ["Check a file system for errors","fsck","Only while it isn't mounted."],
 ["Rename a file","mv","Move and rename are the same command."]]},

{id:"perms",obj:"1.9",title:"Read Linux Permissions",n:6,desc:"Turn 6 permission strings into numbers.",inst:"Write each permission string as a number: read is 4, write is 2, execute is 1. First the owner, then the group, then everybody else.",pairs:[
 [c("rwxr-xr-x"),"755","4+2+1 = 7, then 4+1 = 5 twice. The usual setting for programs."],
 [c("rw-r--r--"),"644","4+2 = 6, then 4 twice. The usual setting for documents."],
 [c("rwx------"),"700","Only the owner may do anything."],
 [c("rw-------"),"600","Required for private SSH keys, or ssh refuses to use them."],
 [c("rw-r-----"),"640","The group may read, everybody else gets nothing."],
 [c("rwxr-x---"),"750","The group may start it, everybody else gets nothing."],
 [c("rwxrwxrwx"),"777","Everybody may do everything, which is almost always a mistake."],
 [c("r-xr-xr-x"),"555","Everybody may start it, nobody may change it."]]},

{id:"appreq",obj:"1.10",title:"Before You Install",n:6,desc:"Find the point that matters in 6 software requests.",inst:"Each request has one point to check before the installation. Pick it.",pairs:[
 ["The program is 64-bit, and the old PC runs 32-bit Windows","CPU and OS architecture","64-bit programs don't run on 32-bit Windows. The other way around works."],
 ["The CAD program asks for 8 GB of VRAM","Dedicated graphics card","A graphics chip in the CPU borrows normal RAM and is too slow for this."],
 ["The program only starts with its USB dongle","Hardware token","No dongle, no program. Plan for a lost one."],
 ["The download ends in .iso","Mountable image","Double-click it, and Windows shows it as a DVD drive."],
 ["300 users will watch training videos at the same time","Impact on the network","The program may be small, but its traffic isn't."],
 ["The help desk has never seen the program","Impact on operations","Plan training and instructions before the rollout."],
 ["It stores customer data in a country where that's not allowed","Impact on the business","Licenses, laws and security are part of the decision."],
 ["The program was written for macOS only","OS compatibility","Ask for a Windows version or a web version."]]},

{id:"cloudapps",obj:"1.11",title:"Cloud Office Tools",n:6,desc:"Match 6 situations to parts of a cloud office suite.",inst:"The company moves to a cloud office suite. Pick what each situation is about.",pairs:[
 ["The same files on the office PC, the laptop and the phone","Storage sync","Deleted on one device means deleted on all of them."],
 ["All files should be visible, but the small drive is nearly full","Files on demand","The file stays in the cloud until somebody opens it."],
 ["Three people write in one report at the same time","Co-editing","Nobody has to send versions around any more."],
 ["A new user can sign in, but has no mailbox","License not assigned","The account and the license are two separate steps."],
 ["The password of the office PC works for the cloud mail too","Identity synchronization","The accounts of Active Directory are copied to the cloud."],
 ["A quick question to a colleague, without an email","Instant messaging","Channels keep the answers where the whole team finds them."],
 ["A meeting with video and a shared screen","Videoconferencing","Check the camera, microphone and permissions before it starts."]]},

/* ---------- 2.0 Security ---------- */
{id:"physlog",obj:"2.1",title:"Physical or Logical?",n:8,desc:"Sort 8 security measures.",inst:"Sort each measure: does it protect the place or the data and accounts?",
 note:"If you could walk into it, it's physical. If it's a setting, it's logical.",pairs:[
 ["Bollards in front of the entrance","Physical","They stop vehicles."],
 ["Two doors that never open at the same time","Physical","An access control vestibule stops tailgating."],
 ["A camera over the server room door","Physical","It doesn't stop anyone, but it shows who it was."],
 ["A detector for metal at the exit","Physical","A magnetometer finds weapons and stolen drives."],
 ["A badge reader","Physical","It opens a real door, even though software decides."],
 ["Every account gets only the rights it needs","Logical","Least privilege."],
 ["A list that says who may open a folder","Logical","An access control list."],
 ["A code from an app after the password","Logical","Multifactor authentication."],
 ["Administrator rights for one hour only","Logical","Just-in-time access, often part of privileged access management."],
 ["A filter that stops card numbers in outgoing mail","Logical","Data loss prevention."],
 ["Every request is checked, even from the office","Logical","That's zero trust. Software decides, not a door or a guard."]]},

{id:"factors",obj:"2.1",title:"Know, Have or Are?",n:7,desc:"Sort 7 ways to sign in by their factor.",inst:"Is it something you know, something you have or something you are?",
 note:"MFA needs two different factors. A password and a PIN are both things you know, so together they're still one factor.",pairs:[
 ["A password",KNOW,"It can be guessed, stolen or told to somebody."],
 ["The PIN of a bank card",KNOW,"The card is one factor, the PIN the other."],
 ["The name of your first pet",KNOW,"A weak one, because it may be on social media."],
 ["A smart card",HAVE,"Lose it, and you can't sign in until it's replaced."],
 ["A code from an authenticator app",HAVE,"It proves that you have the phone."],
 ["A USB security key",HAVE,"It can't be tricked by a fake website."],
 ["A code by text message",HAVE,"The weakest of this kind, because a number can be moved to another SIM."],
 ["A fingerprint",ARE,"You always have it with you, but you can't change it after a leak."],
 ["A scan of your face",ARE,"Windows Hello uses infrared, so a photo doesn't fool it."],
 ["A palm print",ARE,"Biometrics, like the finger and the retina."]]},

{id:"winsec",obj:"2.2",title:"Windows Security Features",n:6,desc:"Match 6 needs to a Windows feature.",inst:"Pick the Windows feature for each need.",pairs:[
 ["The whole system drive must be encrypted","BitLocker","It keeps its key in the TPM. Store the recovery key somewhere else."],
 ["A USB stick must be encrypted","BitLocker To Go","It asks for a password on any other PC."],
 ["One user wants to encrypt a single folder","EFS","Tied to the user's certificate. Lose that, and the files are lost."],
 ["Windows should ask before a program gets full rights","UAC","User Account Control. A normal user has to enter an admin's password."],
 ["Sign in with a face or a finger","Windows Hello","The PIN that comes with it works on this one device only."],
 ["400 PCs should all lock after 10 minutes","Group Policy","Set it once on the server for all of them."],
 ["The PCs of the accounting team need their own container in Active Directory","Organizational unit","A policy can be linked to it."],
 ["The user's Documents folder should really be on a server","Folder redirection","It's backed up there, and it follows the user to other PCs."],
 ["A new file takes over the rights of its folder","Inheritance","You can switch it off for a folder with special rules."],
 ["Known viruses should be stopped the moment they arrive","Defender Antivirus","That's real-time protection. Keep the definitions up to date."]]},

{id:"effperm",obj:"2.2",title:"What May the User Do?",n:6,desc:"Work out the real rights in 6 NTFS and share cases.",inst:"Work out what the user can really do in each case.",
 note:"Three rules: rights from several groups add up. Over the network, the stricter of share and NTFS wins. Deny beats allow.",pairs:[
 ["Over the network. Share: Read. NTFS: Modify","Read","Both lists count over the network, and the stricter one wins."],
 ["Over the network. Share: Full control. NTFS: Read","Read","Here NTFS is the stricter one."],
 ["Over the network. Share: Change. NTFS: Full control","Modify or Change","Change on a share is about the same as Modify in NTFS."],
 ["Signed in at the server itself. Share: Read. NTFS: Full control","Full control","Share rights don't apply to someone who sits at the PC."],
 ["Signed in at the server itself. Share: Full control. NTFS: Read","Read","Only NTFS counts here."],
 ["Signed in at the PC. One group has Read, another has Modify, and the user is in both","Modify or Change","NTFS rights from several groups add up."],
 ["Over the network. Share: Full control. NTFS: Deny Full control for one of the user's groups","No access","A deny beats every allow."],
 ["Over the network. Share: Full control. NTFS: Full control","Full control","Many admins open the share like this and set the limits in NTFS."]]},

{id:"wifisec",obj:"2.3",title:"Wi-Fi Protection and Sign-In",n:6,desc:"Match 6 descriptions to protocols.",inst:"Pick the protocol or method each description fits.",pairs:[
 ["The newest protection for Wi-Fi. A recorded handshake can't be cracked at home","WPA3","It uses SAE in place of the old handshake."],
 ["Old encryption from 2003 that's no longer safe","TKIP","If a router still offers it, choose AES only."],
 ["The strong encryption in WPA2","AES","Also called CCMP in this place."],
 ["The server that checks each employee's account for the Wi-Fi","RADIUS","Together with 802.1X. If someone leaves, you disable one account."],
 ["Checks administrators on switches and encrypts the whole message","TACACS+","It can also allow or refuse single commands."],
 ["Tickets in place of passwords inside a Windows domain","Kerberos","The clocks may not be more than 5 minutes apart."],
 ["The whole family types the same password","Pre-shared key","Easy, but if one person must go, everybody needs a new one."],
 ["A password and a code from the phone","MFA","Two different factors."]]},

{id:"malware",obj:"2.4",title:"Name That Malware",n:6,desc:"Match 6 symptoms to a type of malware.",inst:"Pick the type of malware behind each story.",pairs:[
 ["The files have a new ending and won't open, and there's a note about a payment","Ransomware","Disconnect the PC at once. The way back is the backup."],
 ["The CPU runs at 100% all night, with no program open","Cryptominer","Somebody else earns money with your electricity."],
 ["A free game also opened a back door","Trojan","It looks useful. The user installs it on their own."],
 ["The antivirus finds nothing, because the malware sits deep in the system","Rootkit","Scan from outside Windows, or reinstall."],
 ["Everything you type is sent to a stranger","Keylogger","It can also be a small plug between the keyboard and the PC."],
 ["A phone secretly reports its place and messages to someone the owner knows","Stalkerware","Get advice before you remove it, because the other person will notice."],
 ["It lives in memory only and uses PowerShell, so there's no file to scan","Fileless malware","Watch the behavior, not the files. That's what EDR does."],
 ["Ads everywhere since a toolbar was installed","Adware","More annoying than dangerous, but it opens the door for others."],
 ["It starts before Windows, from the first sectors of the drive","Boot sector virus","Secure Boot is made to stop this."],
 ["It copies itself from PC to PC without any help","Worm","It uses a hole in a network service. Patches and segments stop it."]]},

{id:"defend",obj:"2.4",title:"Tools Against Malware",n:6,desc:"Match 6 descriptions to a protection tool.",inst:"Pick the protection each description fits.",pairs:[
 ["Compares files with known malware","Antivirus","Good against old enemies, weak against brand-new ones."],
 ["Watches what happens on each PC and can cut it off from the network","EDR","Endpoint detection and response."],
 ["An outside team watches the alarms day and night","MDR","Managed detection and response: you rent the people too."],
 ["Connects signals from PCs, mail, network and cloud","XDR","Extended detection and response sees the whole path of an attack."],
 ["Opens attachments in a safe place before they're delivered","Email security gateway","Most malware still arrives by mail."],
 ["People learn not to click on everything","User education","The only protection that also works against new tricks."],
 ["Scan the drive while its Windows isn't running","Recovery environment","The malware can't hide or defend itself."],
 ["The only way to be really sure after a rootkit","Reinstall the OS","Then restore the data, not the programs, from the backup."]]},

{id:"social",obj:"2.5",title:"Spot the Trick",n:6,desc:"Name 6 social engineering attacks.",inst:"Name the social engineering attack in each story.",pairs:[
 ["A call from \"the bank\" that asks for a one-time code","Vishing","Voice phishing. The bank never asks for the code."],
 ["A text message about a parcel, with a link","Smishing","Phishing by SMS, so the trick comes as a text message."],
 ["A sticker with a QR code on a parking meter leads to a fake payment page","QR code phishing","Also called quishing. You can't read a QR code with your eyes."],
 ["An email made only for the head of finance","Whaling","Phishing for the big fish."],
 ["An email about a real project, made for one engineer","Spear phishing","It uses details that make you trust it."],
 ["Someone walks through the badge door behind an employee","Tailgating","A vestibule or a polite question stops it."],
 ["A Wi-Fi with the same name as the one in the café","Evil twin","A VPN protects you even if you fall for it."],
 ["Somebody reads your password while you type","Shoulder surfing","A privacy filter on the screen helps."],
 ["Printouts are taken from the trash","Dumpster diving","A shredder stops it."],
 ["The supplier's real mailbox was hacked, and it sends a new bank account","Business email compromise","Call the number you already know before you change an account."],
 ["Someone claims to be from IT and asks for your password","Impersonation","IT doesn't need your password."]]},

{id:"threats",obj:"2.5",title:"Threats and Weak Spots",n:6,desc:"Match 6 descriptions to an attack or a weakness.",inst:"Pick the term each description fits.",pairs:[
 ["Thousands of hacked devices flood one website","DDoS","Distributed, so blocking one address doesn't help."],
 ["The attack uses a hole that nobody has a patch for yet","Zero-day attack","The maker had zero days to fix it."],
 ["Tries every possible password","Brute-force attack","Long passwords and a lockout make it hopeless."],
 ["Tries words, names and leaked passwords from a list","Dictionary attack","That's why \"Summer2026!\" is a bad password."],
 ["Someone sits between you and the website and reads along","On-path attack","Encryption and certificate warnings protect you."],
 ["A script in a forum post runs in every visitor's browser","Cross-site scripting","It attacks the visitors, not the server."],
 ["A login form passes the attacker's commands on to the database","SQL injection","It attacks the server behind the form."],
 ["An employee copies the customer list before leaving","Insider threat","Nobody had to break in."],
 ["The update of a trusted program brings the malware along","Supply chain attack","The attacker broke into the maker, not into you."],
 ["A PC with Windows 7 is still in use","End-of-life system","New holes are never closed. Replace it or cut it off from the network."]]},

{id:"removal",obj:"2.6",title:"Malware Removal Steps",desc:"Put CompTIA's removal procedure in order.",inst:"A Windows Home PC shows fake virus warnings. Put the removal procedure in order.",
 note:"The two steps people forget: turn System Restore off before the cleaning and on again after it.",steps:[
 ["Investigate and verify the symptoms","Make sure it's malware and not a broken program."],
 ["Quarantine the PC","Pull the network cable and turn off the Wi-Fi, so that it can't spread or call home."],
 ["Turn off System Restore","Otherwise the malware survives in an old restore point."],
 ["Update the anti-malware software","The scanner has to know the newest malware before it looks for it."],
 ["Scan and remove, in Safe Mode or a preinstallation environment","Malware that isn't running can't defend itself."],
 ["Reimage or reinstall if it can't be removed for certain","If you still doubt it, don't hand the PC back."],
 ["Schedule scans and run updates","So that it doesn't happen again next week."],
 ["Turn on System Restore and create a restore point","Now the PC is clean, and so is the restore point."],
 ["Educate the user","Show how it came in. That's the last step, and the exam likes to ask for it."]]},

{id:"harden",obj:"2.7",title:"Harden the Workstation",n:6,desc:"Choose the setting that stops 6 problems.",inst:"Pick the setting that BEST prevents each problem.",pairs:[
 ["A stolen laptop gives up its data","Disk encryption","Without the key, the drive is worthless to a thief."],
 ["Someone tries hundreds of passwords","Account lockout","After five wrong tries, the account waits."],
 ["The account of an intern still works after they have left","Account expiration date","Set it on the first day, so that nobody has to remember."],
 ["Someone signs in with a stolen password at 3 a.m.","Logon hours","Nobody works then, so no account has to."],
 ["A USB stick from the parking lot starts a program by itself","AutoRun turned off","The stick still opens, but nothing starts alone."],
 ["Someone starts the PC from their own USB stick","Firmware password","It protects the boot order."],
 ["The user is at lunch, and the PC is open for everybody","Screen lock with timeout","Teach Windows key + L as well."],
 ["Every attacker knows the name of one account","Administrator account renamed","Or disable it, and use personal admin accounts."],
 ["The same password is used on 30 websites","Password manager","It invents and remembers a different one for each."],
 ["A service that nobody needs has a hole","Unused services disabled","What doesn't run can't be attacked."]]},

{id:"mobsec",obj:"2.8",title:"Protect the Phone",n:6,desc:"Choose the protection for 6 phone problems.",inst:"Pick the measure that BEST fits each situation.",pairs:[
 ["The phone lies somewhere in the house or on the train","Locator app","It rings, or shows the place on a map."],
 ["The phone was stolen and won't come back","Remote wipe","It works as soon as the phone is online again."],
 ["The thief tries one PIN after the other","Limit on failed attempts","After ten tries, the phone locks or erases itself."],
 ["The thief takes the memory out of the phone","Device encryption","On modern phones it's on as soon as you set a PIN."],
 ["The new phone should have all photos and settings","Remote backup","Check now and then that it really runs."],
 ["500 company phones need the same rules","MDM","Mobile device management."],
 ["Company mail on a private phone, without access to the private photos","Work profile","The company can erase only its own part."],
 ["A known hole in the system is being attacked","OS update","Phones that get no more updates should be replaced."],
 ["Anyone who picks it up can read everything","Screen lock","A swipe isn't a lock. Use a PIN, a finger or a face."]]},

{id:"destroy",obj:"2.9",title:"Data Destruction Decisions",n:6,desc:"Choose the best method for 6 old drives.",inst:"Choose the BEST method for each situation.",pairs:[
 ["The laptops stay in the company, but no data may be left","Overwrite the drives","For SSDs, use the maker's secure erase."],
 ["Old magnetic tapes have to become unreadable","Degaussing","A strong magnet erases them. It does nothing to an SSD."],
 ["Hundreds of drives must be destroyed, with proof","Service with certificate","The certificate of destruction is the proof for the auditor."],
 ["One dead hard drive with secret data, and no service nearby","Drill through the platters","Wear goggles, and make several holes."],
 ["The same person goes on using the drive, and nothing on it is secret","Standard format","The data can still be recovered."],
 ["Paper and drives should end as ashes","Incineration","A special plant does this, never your own yard."]]},

{id:"soho",obj:"2.10",title:"Secure the Small Office",n:6,desc:"Choose the router setting for 6 risks.",inst:"Pick the setting or measure that answers each risk.",pairs:[
 ["The router still has the password from its label","New admin password","The default ones are on the internet, sorted by model."],
 ["Visitors need the internet, but not the file server","Guest network","It's kept apart from the office network."],
 ["One camera server must be reachable from outside, on a single port","Port forwarding","Only this port, to this device. A VPN would be safer still."],
 ["Programs open ports in the router without asking","UPnP turned off","Convenient for games, and for malware too."],
 ["The maker has published a hole in the router","Firmware update","Many routers can do this at night by themselves."],
 ["Gambling sites must not open in the office","Content filtering","It blocks whole categories."],
 ["The public web server must not stand next to the office PCs","Screened subnet","If it's hacked, the attacker is still outside."],
 ["The neighbors could read along on the Wi-Fi","WPA3 encryption","WPA2 with AES if an old device can't do it."],
 ["Anyone in the waiting room could press the reset button","Secure placement","Lock the router away, but not in a metal box."],
 ["The menu of the router opens from the internet","Remote management turned off","Manage it from inside, over HTTPS."]]},

{id:"browser",obj:"2.11",title:"Browser Settings",n:6,desc:"Choose the browser setting for 6 situations.",inst:"Pick the BEST setting or action for each situation.",pairs:[
 ["The browser warns about the bank's website","Check the certificate","Expired, wrong name or unknown issuer. Don't type anything until it's clear."],
 ["Is the downloaded setup file really the original?","Compare the hash","The maker publishes it next to the download."],
 ["New windows with ads keep opening","Pop-up blocker","Allow exceptions for the few sites that need them."],
 ["The start page changed by itself after a \"free PDF tool\"","Remove the extension","Then reset the browser's settings."],
 ["On a shared PC, no history should stay behind","Private browsing","It hides nothing from the network or the provider."],
 ["Nobody on the network should see which names you look up","Secure DNS","DNS over HTTPS."],
 ["A page shows old content, although it was changed","Clear the cache","Ctrl + F5 often is enough."],
 ["A different, long password for every website","Password manager","It also notices fake addresses, because it doesn't fill them in."],
 ["The bookmarks should be on all your devices","Browser sync","Sign in with an account, and protect it with MFA."]]},

/* ---------- 3.0 Software troubleshooting ---------- */
{id:"winfix",obj:"3.1",title:"Repair Windows",n:6,desc:"Choose the BEST fix for 6 Windows problems.",inst:"Pick the BEST fix for each problem.",pairs:[
 ["Blue screens since yesterday's graphics driver","Roll back the driver","Ask what changed, then undo it."],
 ["\"No operating system found\", with a USB stick plugged in","Check the boot order","Pull out the stick and try again."],
 ["Windows itself reports damaged system files","Run sfc /scannow","If it can't repair them, run DISM first."],
 ["\"Low memory\" with 8 GB of RAM and 40 open tabs","Close programs or add RAM","Task Manager shows who uses the most."],
 ["One service doesn't start, and its password was changed last week","Update the service account","The service signs in with an account too."],
 ["Signing in takes four minutes, and the roaming profile has 20 GB","Make the profile smaller","It's copied over the network every time."],
 ["\"Not enough USB controller resources\"","Move devices to other ports","Too many devices hang on one controller."],
 ["The clock is wrong again every morning","Replace the CMOS battery","In a domain, also check the time server."],
 ["Since the last update, Windows no longer reaches the sign-in screen","Uninstall the update in WinRE","The recovery menu appears after three failed starts."],
 ["One program crashes, all others work","Repair or reinstall the program","Look in Event Viewer for the reason first."]]},

{id:"appfix",obj:"3.2",title:"Repair the Phone",n:6,desc:"Choose the BEST fix for 6 phone problems.",inst:"Pick the BEST fix for each problem.",pairs:[
 ["The picture doesn't turn when the phone is turned","Turn off the rotation lock","If only one app is affected, the app doesn't support it."],
 ["The update stops: not enough space","Free up storage","Large updates need several gigabytes."],
 ["The update waits, and the battery is at 15%","Plug in the charger","Most phones want 50% or a charger."],
 ["One app closes right after it opens","Clear the app's cache","Then update it, then reinstall it."],
 ["Yesterday's headset isn't found any more","Pair it again","Remove it from the list first."],
 ["Tap to pay has stopped working at every till","Turn on NFC","It's a switch of its own, next to Bluetooth."],
 ["Wi-Fi, mobile data and VPN all fail since a failed update","Reset the network settings","It deletes saved Wi-Fi passwords, so tell the user first."],
 ["Empty at noon, with full brightness and GPS always on","Lower brightness, limit location","The battery page shows what uses the most."]]},

{id:"mobrisk",obj:"3.3",title:"Danger on the Phone",n:6,desc:"Name the risk behind 6 phone stories.",inst:"Name the risk in each story.",pairs:[
 ["The app comes from a website and not from the store","Sideloading","Nobody has checked it."],
 ["An iPhone's limits were removed to install anything","Jailbreak","The protection between the apps is gone, and updates often stop working."],
 ["An Android user gave themselves full system rights","Root access","Every app that gets these rights can read everything."],
 ["It looks like the bank's app, but the publisher is someone else","App spoofing","Check the publisher and the number of downloads."],
 ["\"Your phone has 13 viruses, tap here\"","Fake security warning","Close the page. A website can't scan your phone."],
 ["The data plan is used up after three days, and an unknown app is at the top of the list","Malicious app","Remove it, then change the passwords you used on the phone."],
 ["A menu for programmers lets any connected PC control the phone","Developer mode","Turn it off if you don't write apps."]]},

{id:"pcsec",obj:"3.4",title:"Is This PC Infected?",n:6,desc:"Find the cause behind 6 suspicious signs.",inst:"Pick the MOST likely cause of each sign.",pairs:[
 ["Every search ends on a strange page","Malicious browser extension","Remove it and reset the search engine."],
 ["\"Your PC is infected, call this number now\"","Fake antivirus alert","Don't call. Close the browser with Task Manager."],
 ["Every website has a certificate warning, and the PC thinks it's 2019","Wrong date","The certificates aren't valid yet, seen from 2019."],
 ["The bank's name leads to a wrong address, but only on this PC","Changed hosts file","Windows reads this file before it asks DNS."],
 ["All websites open, except Windows Update and the makers of antivirus software","Malware blocks its enemies","Scan from outside Windows."],
 ["Friends get strange emails from the user's address, and the Sent folder is full of them","Stolen mail password","Change it, sign out all devices and turn on MFA."],
 ["Ads slide in at the corner, even when no page is open","Website notifications","The user once clicked Allow. Take the permission back in the browser."],
 ["All web pages fail, but ping works, and an unknown proxy is entered","Rogue proxy setting","The traffic went through a stranger's server."]]},

/* ---------- 4.0 Operational procedures ---------- */
{id:"paper",obj:"4.1",title:"Which Document?",n:6,desc:"Choose the document that answers 6 questions.",inst:"Each question has its answer in one document. Pick it.",pairs:[
 ["How exactly do we install this program?","SOP","A standard operating procedure: the same steps for everyone."],
 ["Who has this laptop, and how long is its warranty?","Asset inventory","It follows a device from the purchase to its disposal."],
 ["Which services stop if this server is turned off?","CMDB","The configuration management database knows how things depend on each other."],
 ["Has anybody solved this error before?","Knowledge base article","Write one when you've solved something new."],
 ["What has to be ready on a new employee's first day?","Onboarding checklist","Account, rights, device, MFA and a short training."],
 ["What has to be locked and returned on the last day?","Off-boarding checklist","The account goes first."],
 ["How soon must the help desk react?","SLA","Service-level agreement."],
 ["What went wrong on Friday, and what do we change?","Incident report","Facts and lessons, no blame."],
 ["What does the number on the sticker mean?","Asset tag","It leads from the device to its record."]]},

{id:"change",obj:"4.2",title:"A Change, Done Properly",desc:"Put the 7 stages of a change in order.",inst:"The accounting program gets a new version. Put the stages of the change in order.",
 note:"The rollback plan has to exist before the approval. The board wants to know how you'll get back.",steps:[
 ["Fill in the request: purpose and scope","What should change, and why?"],
 ["Find out who is affected and how risky it is","Now you know whom to ask and when it would hurt least."],
 ["Try it in a sandbox and write the rollback plan","Here, a mistake costs nothing."],
 ["Get the approval of the change board","It checks the risk, the date and the way back."],
 ["Make the change in the maintenance window","Not a day earlier, and never during a change freeze."],
 ["Let the users test and accept it","It's finished when they can work, not when setup says 100%."],
 ["Document the result and close the request","The next person will thank you."]]},

{id:"chtype",obj:"4.2",title:"Standard, Normal or Emergency?",n:6,desc:"Sort 6 changes by their type.",inst:"Sort each change by its type.",
 note:"Standard was approved once for all. Normal goes to the board. An emergency is done first and written up right after.",pairs:[
 ["The monthly Windows updates, by the usual procedure","Standard","Low risk and approved in advance."],
 ["A new employee gets a PC from the prepared image","Standard","Done a hundred times, always the same way."],
 ["The file server moves to the cloud","Normal","It affects everyone, so the board has to see it."],
 ["The accounting program gets a new major version","Normal","It needs a test, a date and an approval."],
 ["A firewall is replaced by another brand","Normal","All rules have to be moved, which is risky."],
 ["A hole is being attacked right now, and the patch has just come out","Emergency","Waiting for the next meeting would be worse than the change."],
 ["The core switch is dead, and the spare goes in at once","Emergency","The paperwork follows as soon as everyone can work again."]]},

{id:"backup",obj:"4.3",title:"Backup Types",n:6,desc:"Match 6 descriptions to a backup term.",inst:"Pick the backup type or term each description fits.",pairs:[
 ["Copies everything, every time","Full","The simplest to restore, but it takes the most time and space."],
 ["Copies only what changed since the last backup of any kind","Incremental","Quick every night, slow to restore, because you need the whole chain."],
 ["Copies everything that changed since the last full backup","Differential","It grows from day to day, but you need only two sets to restore."],
 ["Builds a new full backup from the sets it already has","Synthetic full","The PCs don't have to send everything again."],
 ["Three copies, on two kinds of media, one of them somewhere else","3-2-1 rule","Fire and ransomware can't reach all three."],
 ["Daily, weekly and monthly sets are kept for different times","Grandfather-father-son","You can go back to last week or last year."],
 ["The files are restored to another folder first","Alternative location","So that you don't overwrite the newer ones by mistake."],
 ["Now and then, somebody restores a file to see if it works","Backup testing","A backup that was never tested is only a hope."]]},

{id:"restore",obj:"4.3",title:"Which Sets Do You Need?",n:5,desc:"Plan the restore after 5 failures. New days every time.",inst:"The backups run every night. For each failure, pick the sets you need to restore everything.",
 note:"Incremental: the full backup and every set since. Differential: the full backup and the last set. Full every night: just the last set.",pairs:[
 ["Full on Sunday, incremental on the other nights. The drive dies on Wednesday morning","Sunday, Monday, Tuesday","Every incremental set holds one day only."],
 ["Full on Sunday, differential on the other nights. The drive dies on Wednesday morning","Sunday, Tuesday","Tuesday's set holds everything since Sunday."],
 ["Full every night. The drive dies on Wednesday morning","Tuesday","The last set is complete."],
 ["Full on Sunday, incremental on the other nights. The drive dies on Monday morning","Sunday","No other set exists yet."],
 ["Full on Sunday, differential on the other nights. The drive dies on Friday morning","Sunday, Thursday","The sets between them aren't needed."]],
 build(){const D=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],day=sample([3,4,5,6],3),
   inc=f=>({l:`Full on Sunday, incremental on the other nights. The drive dies on ${D[f]} morning`,a:D.slice(0,f).join(", "),w:`Every incremental set holds one day only, so you need the full one and all sets up to ${D[f-1]}, in this order.`}),
   dif=f=>({l:`Full on Sunday, differential on the other nights. The drive dies on ${D[f]} morning`,a:`Sunday, ${D[f-1]}`,w:`${D[f-1]}'s set holds everything since Sunday, so two sets are enough.`}),
   ful=f=>({l:`Full every night. The drive dies on ${D[f]} morning`,a:D[f-1],w:"Every set is complete, so the last one is enough."});
   const rows=shuffle([inc(day[0]),inc(day[1]),dif(day[0]),dif(day[2]),ful(pick([2,3,4,5,6]))]),all=[...rows.map(r=>r.a),dif(day[1]).a,inc(day[2]).a];
   return {inst:this.inst,kind:"match",rows,choices:shuffle([...new Set(all)])}}},

{id:"safety",obj:"4.4",title:"Work Safely",n:6,desc:"Choose the right protection for 6 jobs.",inst:"Pick what protects you or the equipment BEST in each situation.",pairs:[
 ["You're about to touch a memory module","ESD strap","Clip it to bare metal of the case. You don't feel a discharge that kills a chip."],
 ["You carry a loose graphics card to another building","Antistatic bag","The shiny kind. Normal plastic builds up static."],
 ["A power strip is on fire","Class C extinguisher","Or CO2. Water conducts electricity."],
 ["A UPS of 40 kg has to go into the rack","Lift with two people","Bend your knees and keep your back straight."],
 ["You blow the dust out of an old PC","Goggles and mask","The dust ends up in your eyes and lungs."],
 ["A cable lies across the walkway","Cable management","Somebody will trip, or pull the server down."],
 ["You're about to open the case","Unplug the power","Then press the power button, to empty the last bit of charge."],
 ["A broken wire could put the metal case under voltage","Grounding","The current goes into the earth and not through you."]]},

{id:"environ",obj:"4.5",title:"Power, Climate and Waste",n:6,desc:"Find the right answer to 6 environment problems.",inst:"Pick the BEST answer to each problem.",pairs:[
 ["Toner got into someone's eye. What now?","Safety data sheet","It lists the dangers and the first aid for every chemical."],
 ["A strong spike comes over the line in a thunderstorm","Surge suppressor","It takes one hit for the devices. Replace it afterwards."],
 ["The voltage drops for a few seconds, several times a day","UPS","It fills short gaps from its battery and gives time to shut down."],
 ["The power is out for two days","Generator","A UPS lasts for minutes, a generator as long as there is fuel."],
 ["Small shocks from static all winter","Humidifier","Below 40% humidity, static builds up easily."],
 ["Water drops on cold metal parts","Dehumidifier","Condensation leads to rust and short circuits."],
 ["The network closet reaches 38 °C","Better ventilation","Heat shortens the life of every device."],
 ["The heatsinks are full of dust","Compressed air","Or a vacuum that's safe for electronics. Do it outside."],
 ["Old batteries and monitors","Recycling center","They contain poisonous metals and don't belong in the trash."]]},

{id:"policy",obj:"4.6",title:"Licenses, Data and Rules",n:6,desc:"Match 6 descriptions to a policy or legal term.",inst:"Pick the term each description fits.",pairs:[
 ["Who had the seized laptop, and when?","Chain of custody","One gap, and the evidence may be worthless in court."],
 ["What employees may do with the company's PCs","Acceptable use policy","Everyone signs it before the first sign-in."],
 ["The contract you accept with a click during setup","EULA","End-user license agreement."],
 ["You may change the program and pass it on","Open-source license","Often with conditions, so read it."],
 ["You pay once and use the version as long as you like","Perpetual license","New versions usually cost extra."],
 ["You pay every month, and it stops when you stop","Subscription license","Always the newest version."],
 ["Card numbers of customers","PCI DSS","The rules of the card companies."],
 ["The medical records of a patient","PHI","Protected health information. In the USA, HIPAA applies."],
 ["Name, address and passport number","PII","Personally identifiable information."],
 ["Nobody may talk about the new product","NDA","Non-disclosure agreement. If both sides sign one, it's mutual."],
 ["A film can be played, but not copied","DRM","Digital rights management."]]},

{id:"manners",obj:"4.7",title:"Would You Say That?",n:8,desc:"Judge 8 moments with a customer.",inst:"You're at the customer's desk. Is it professional or not?",
 note:"Listen, ask open questions, use plain words, keep your promises and never judge.",pairs:[
 ["\"What happens when you click Print?\"","Professional","An open question. The customer tells you more than yes or no."],
 ["\"Everybody knows that you have to save first.\"","Unprofessional","It blames the customer and helps nobody."],
 ["You're stuck in traffic and call the customer","Professional","Being late can happen. Not calling mustn't."],
 ["You answer a private message while the customer explains","Unprofessional","The customer sees it, and you miss half of the story."],
 ["To a florist: \"Your DHCP lease has expired.\"","Unprofessional","Say: \"The PC lost its place in the network. I'll get it a new one.\""],
 ["You repeat the problem in your own words","Professional","Now you both know that you understood it."],
 ["A letter from the bank lies on the desk, and you read it","Unprofessional","Private papers are none of your business. Ask the customer to put them away."],
 ["You offer a repair or a replacement and name both prices","Professional","The customer decides, with all the facts."],
 ["An angry customer shouts, and you explain why they're wrong","Unprofessional","Stay calm, let them finish and say what you'll do next."],
 ["You call the next day and ask if everything still works","Professional","Two minutes that people remember."],
 ["\"It'll be done in five minutes\", and you know that it takes an hour","Unprofessional","Set an honest time and keep to it."]]},

{id:"scripts",obj:"4.8",title:"Script File Types",n:6,desc:"Match 6 script files to their language.",inst:"Pick the scripting language of each file.",pairs:[
 [c("logon.bat"),"Windows batch file","The oldest kind, for simple commands such as net use."],
 [c("deploy.ps1"),"PowerShell","Works with objects, not only with text. Scripts may be blocked by the execution policy."],
 [c("legacy.vbs"),"VBScript","Old, and on its way out of Windows."],
 [c("backup.sh"),"Shell script","For Linux and macOS. The first line names the shell: #!/bin/bash."],
 [c("inventory.py"),"Python","Runs on every system that has Python installed."],
 [c("menu.js"),"JavaScript","Runs in the browser, and outside of it with Node.js."]]},

{id:"scriptuse",obj:"4.8",title:"What Is the Script For?",n:6,desc:"Match 6 script lines to their purpose.",inst:"You find these lines in the company's scripts. Pick what each one does.",pairs:[
 [c("net use S: \\\\fs01\\sales"),"Map a network drive","Typical for a logon script."],
 [c("Restart-Computer -ComputerName PC07"),"Restart another PC","PowerShell does it over the network."],
 [c("robocopy C:\\Data E:\\Data /MIR"),"Back up files","/MIR makes the target equal to the source."],
 [c("Get-ComputerInfo > info.txt"),"Gather information","The > writes the output into a file."],
 [c("msiexec /i app.msi /qn"),"Install a program silently","/qn shows no window and asks nothing."],
 [c("apt update && apt upgrade -y"),"Install updates","-y answers yes to every question."],
 [c("Remove-Item C:\\Temp\\* -Recurse"),"Clean up a folder","One wrong path here does great damage, so test it first."]]},

{id:"remote",obj:"4.9",title:"Remote Access Picks",n:6,desc:"Choose the access method for 6 needs.",inst:"Pick the BEST remote access method for each need.",pairs:[
 ["Work on the desktop of a Windows 11 Pro PC from another place","RDP","TCP 3389. Never open it to the internet, use a VPN first."],
 ["An encrypted command line on a Linux server","SSH","SSH encrypts the whole session and uses TCP 22."],
 ["Share the screen of a Mac or Linux desktop","VNC","Works on every system, but it isn't encrypted by itself."],
 ["Run PowerShell commands on 200 Windows PCs at once","WinRM","It works in the background, without a screen."],
 ["Update and watch all customers' PCs from one console","RMM","Remote monitoring and management. Protect it well, because it can reach everyone."],
 ["Reach the company's internal servers from home","VPN","The tunnel comes first, then RDP or SSH inside it."],
 ["See the screen of a virtual machine on a KVM host","SPICE","Made for virtual machines, with sound and USB."],
 ["See the user's screen while they watch what you do","Screen-sharing tool","For support. The user has to agree first."]]},

{id:"ai",obj:"4.10",title:"AI at Work",n:6,desc:"Name the point behind 6 AI stories.",inst:"Pick the term each story is about.",pairs:[
 ["The chatbot names a command that doesn't exist","Hallucination","It sounds sure and is wrong. Check every command before you run it."],
 ["It rates people from one part of town lower, without a reason","Bias","The training data was one-sided."],
 ["Someone pastes customer data into a free chatbot","Data privacy violation","What you type may be stored or used for training."],
 ["Someone hands in the AI's text as their own","Plagiarism","Say when and how you used it."],
 ["The company runs its own model, and nothing leaves the building","Private AI","More work, but the data stays inside."],
 ["Which tools are allowed, and what may be typed in?","Appropriate use policy","If there is none, ask before you use one."],
 ["The mail program suggests an answer","Application integration","The AI is built into a program you already use."]]}
];
})();
