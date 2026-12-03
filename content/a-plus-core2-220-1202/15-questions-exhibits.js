/* ----- Exhibit questions (appended; keep order stable). All original. ----- */
EXAM.qs.push(
["1.5","A technician suspects unwanted software and runs the command in the exhibit. Which command should the technician run NEXT to identify the program?",
`C:\\> netstat -ano | findstr LISTENING
  TCP    0.0.0.0:135       0.0.0.0:0    LISTENING    1012
  TCP    0.0.0.0:445       0.0.0.0:0    LISTENING    4
  TCP    0.0.0.0:4444      0.0.0.0:0    LISTENING    5120
  TCP    0.0.0.0:5040      0.0.0.0:0    LISTENING    7344`,
`tasklist /fi "PID eq 5120"`,["nslookup 0.0.0.0","ipconfig /displaydns","gpresult /r"],
"Port 4444 is unusual (it's a common default for remote-access backdoors), and the last column is the process ID (PID) that owns it. tasklist /fi \"PID eq 5120\" shows the executable name, which you can then investigate in Task Manager (Open file location) before following the malware removal steps.",
["nslookup resolves names; 0.0.0.0 just means 'all local interfaces'.","The DNS cache shows recent lookups, not which program owns a port.","gpresult reports applied Group Policy, not processes."]],
["3.1","A PC is freezing and opening files is slow. Event Viewer shows repeated entries like the exhibit. What should the technician do FIRST?",
`Log: System    Level: Error
Source: disk    Event ID: 7
The device, \\Device\\Harddisk0\\DR0, has a bad block.
(Logged 37 times in the past 24 hours)`,
"Back up the user's data right away",["Run Disk Defragmenter on the drive","Increase the size of the paging file","Roll back the latest display driver"],
"Repeated 'bad block' errors mean the physical disk is failing. The priority is the data: back it up now while the drive still reads, then check S.M.A.R.T., run chkdsk /r if appropriate, and replace the drive. Heavy operations like defragmenting can push a failing drive over the edge.",
["Defragmenting stresses a failing drive and doesn't repair bad blocks (and SSDs shouldn't be defragmented).","The paging file has nothing to do with physical bad blocks.","Event ID 7 from the disk source is a storage error, not a video driver issue."]],
["1.9","A Linux user can't run a script and gets 'Permission denied'. Based on the exhibit, which command fixes it so only the owner can run it?",
`$ ls -l deploy.sh
-rw-r--r-- 1 maria devops 2140 Mar 3 09:12 deploy.sh
$ ./deploy.sh
bash: ./deploy.sh: Permission denied`,
"chmod 744 deploy.sh",["chown root deploy.sh","chmod 666 deploy.sh","sudo rm deploy.sh"],
"rw-r--r-- (644) has no execute (x) bit for anyone. chmod 744 gives the owner rwx (7) and leaves group and others read-only (4), so maria can run it and nobody else can. chmod u+x deploy.sh would do the same thing symbolically.",
["Changing the owner to root removes maria's control and still doesn't add execute.","666 is read/write for everyone, still with no execute bit, and makes the file world-writable.","Deleting the script isn't a fix."]],
["2.2","A user in both groups shown in the exhibit can open files in the Reports share but can't save changes. Why?",
`Folder: D:\\Shares\\Reports   (NTFS permissions)
  Sales ............. Allow: Modify
  Interns ........... Deny:  Write
  Everyone .......... Allow: Read
User jlee is a member of: Sales, Interns`,
"The explicit Deny on Interns overrides the Allow",["NTFS uses the permission of the first group listed","Everyone: Read is the most restrictive, so it wins","Share permissions always override NTFS permissions"],
"A user's effective NTFS permissions combine all their groups, but an explicit Deny beats an Allow. jlee gets Modify from Sales, but the Interns Deny Write removes the ability to save. Remove jlee from Interns or change that entry. (When share and NTFS permissions both apply, the most restrictive of the two wins.)",
["Order in the list doesn't matter; permissions are combined.","Allow permissions add together; Read doesn't cancel Modify. Only a Deny removes rights.","Share and NTFS permissions both apply and the more restrictive wins; that isn't what's happening here, since the share isn't mentioned."]],
["2.6","A technician confirms the symptoms in the exhibit on a user's laptop and believes it's malware. According to best practice, what should the technician do NEXT?",
`Task Manager - Processes
Name            CPU    Location
svch0st.exe     96%    C:\\Users\\dkim\\AppData\\Roaming\\svch0st.exe
Chrome          2%     C:\\Program Files\\Google\\Chrome\\
Antimalware     0%     (service stopped)`,
"Disconnect the laptop from the network",["Disable System Restore on the laptop","Run a full scan with updated anti-malware","Teach the user how to spot fake downloads"],
"The symptoms are verified: a look-alike name (svch0st with a zero), running from AppData, eating CPU, and antivirus stopped all point to malware such as a cryptominer. The next step is quarantine: disconnect it from the network so it can't spread or phone home. Then disable System Restore, remediate, schedule scans and updates, re-enable System Restore, and educate the user.",
["Disabling System Restore is step 3, after quarantine.","Remediation (scanning and removal) is step 4.","User education is the last step."]],
["1.7","A new Windows PC can browse the internet but fails to join the corp.local domain with 'An Active Directory Domain Controller could not be contacted.' Based on the exhibit, what should the technician change?",
`Ethernet adapter Ethernet:
   IPv4 Address. . . . . . . . . . . : 10.10.20.55
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 10.10.20.1
   DNS Servers . . . . . . . . . . . : 8.8.8.8
Domain controller: DC01 (10.10.20.5), runs DNS for corp.local`,
"Set the DNS server to 10.10.20.5",["Set the default gateway to 10.10.20.5","Change the subnet mask to 255.255.0.0","Rename the PC to match the domain name"],
"Domain-joined computers find domain controllers through DNS (SRV records). A public resolver like 8.8.8.8 knows nothing about corp.local, so the join fails even though the internet works. Point DNS at the internal DNS server (the DC at 10.10.20.5), usually by fixing the DHCP scope options.",
["The gateway is correct; internet access already works.","The /24 mask already puts the PC and DC on the same subnet.","The computer name doesn't need to match the domain."]],
["3.4","Every time a user opens their bank's website, a page asking for their card details appears. Other users are fine. The technician opens the file in the exhibit. What should the technician do?",
`C:\\Windows\\System32\\drivers\\etc\\hosts
# localhost name resolution is handled within DNS itself.
#	127.0.0.1       localhost
203.0.113.77    www.examplebank.com
203.0.113.77    examplebank.com`,
"Remove the bank entries and scan for malware",["Clear the browser cache and cookies only","Reinstall the web browser from the vendor","Change the DNS server to a public resolver"],
"The hosts file is checked before DNS. These lines redirect the bank's name to an attacker's server, which is why only this PC is affected. Remove the entries (restore the default file), then scan for the malware that changed it, run ipconfig /flushdns, and have the user change passwords from a clean device.",
["Clearing the cache won't stop the hosts file from redirecting the name.","Reinstalling the browser doesn't change the hosts file.","Changing DNS doesn't help, because Windows uses the hosts entry before it asks any DNS server."]],
["4.3","A server failed at 10 a.m. on Thursday. Using the schedule in the exhibit, which backups must be restored to recover the most recent data?",
`Backup schedule (all jobs run at 11:00 p.m.)
Sunday ......... Full
Monday ......... Incremental
Tuesday ........ Incremental
Wednesday ...... Incremental
Thursday ....... Incremental
Friday ......... Incremental
Saturday ....... Incremental`,
"Sunday's full, then Monday, Tuesday and Wednesday",["Sunday's full and Wednesday's incremental only","Wednesday's incremental only","Sunday's full and Thursday's incremental"],
"Each incremental holds only the changes since the previous backup, so the restore needs the last full backup plus every incremental after it, in order: Sunday, Monday, Tuesday, Wednesday. Thursday's job hadn't run yet at 10 a.m. If these were differentials, Sunday plus Wednesday's differential would be enough.",
["That would work for differential backups, not incrementals; Monday's and Tuesday's changes would be lost.","An incremental alone holds one day of changes, not the whole server.","Thursday's backup runs at 11 p.m., after the failure, so it doesn't exist yet."]],
["1.4","A technician installs a new 1 TB drive, but it doesn't appear in File Explorer. Disk Management shows the exhibit. What should the technician do FIRST?",
`Disk 0   Basic   476.92 GB   Online   C: (NTFS)  Healthy (Boot, Page File)
Disk 1   Unknown 931.51 GB   Not Initialized
         931.51 GB Unallocated`,
"Initialize Disk 1 as GPT",["Extend drive C: onto Disk 1","Format Disk 1 as FAT32","Run chkdsk /f on Disk 1"],
"A brand-new disk has no partition table, so Windows lists it as Not Initialized. Initialize it (GPT for modern UEFI systems and disks over 2 TB), then create a New Simple Volume, format it NTFS and assign a letter.",
["You can't extend a volume onto an uninitialized disk, and spanning C: across disks is risky anyway.","You can't format until the disk is initialized and has a volume; FAT32 is also a poor choice for a 1 TB internal drive.","chkdsk needs a formatted volume to check."]],
["2.7","A technician reviews the Security log in the exhibit on a workstation. Which setting would BEST protect against this activity?",
`Event ID  Time      Account         Source IP     Result
4625      02:14:03  Administrator   10.0.0.45     Failure
4625      02:14:04  Administrator   10.0.0.45     Failure
4625      02:14:04  Administrator   10.0.0.45     Failure
... 2,310 similar events in 20 minutes ...`,
"An account lockout policy",["A longer screen saver timeout","Turning on Windows Update notifications","Enabling AutoRun for removable media"],
"Thousands of failed logons (Event ID 4625) against one account from one IP is a brute-force attack. An account lockout policy (lock after a few failures for a set time) stops guessing. Also rename or disable the built-in Administrator, require strong passwords and investigate 10.0.0.45.",
["Screen saver timeouts protect an unattended console, not network logons.","Updates matter, but notifications don't stop password guessing.","AutoRun should be disabled; enabling it adds risk and is unrelated."]],
["3.3","A user says their phone gets hot and the battery drains fast. Settings shows the exhibit. What should the technician do FIRST?",
`Battery usage (last 24 h)
FlashTorch Pro ......... 46%   Background: 23 h 10 min
Screen ................. 18%
Messages ............... 7%
Maps ................... 5%
FlashTorch Pro permissions: Contacts, SMS, Location (always), Microphone`,
"Uninstall the flashlight app",["Replace the battery right away","Turn off the phone's Bluetooth","Factory reset the phone today"],
"A flashlight app running in the background almost all day and asking for SMS, contacts, location and microphone access is classic malicious or grayware behavior, and it explains the heat and drain. Remove the app, review other app permissions, scan with a mobile security tool and update the OS. Escalate to a reset only if problems continue.",
["The battery isn't the cause; one app is using nearly half of it.","Bluetooth isn't in the usage list and isn't the problem.","A factory reset is a last resort; removing the offending app comes first."]],
["4.8","A technician finds the script in the exhibit scheduled on a print server. What does it do?",
`# restart-print.ps1
$svc = Get-Service -Name Spooler
if ($svc.Status -ne 'Running') {
    Restart-Service -Name Spooler
    Write-Output "$(Get-Date) Spooler restarted" | Out-File C:\\Logs\\spool.log -Append
}`,
"Restarts the Print Spooler if it isn't running and logs it",["Deletes every queued print job on the server","Installs updated print drivers from the vendor","Stops the Print Spooler to block print attacks"],
"It's a PowerShell script (.ps1). It reads the Spooler service status; if it isn't 'Running' (-ne means not equal), it restarts the service and appends a timestamped line to C:\\Logs\\spool.log. Scheduling it is a simple automated remediation, the kind of task scripting is good for.",
["Nothing in the script touches the print queue folder or jobs.","No driver installation commands appear.","It starts the service when it's down; it never stops it on purpose."]]
);
