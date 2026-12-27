/* ----- Troubleshooting cases for Core 2 (original). One good option per step.
   m: step of the troubleshooting method (left out where it isn't about a fault),
   r: what you see after the right decision. ----- */
EXAM.cases=[
{id:"c-bsod",obj:"3.1",also:["1.4"],icon:"💥",title:"Blue Screens After an Update",
 story:"Monday morning, an accountant's PC shows a blue screen a few minutes after every sign-in. On Friday, all was well. Payroll has to be done by noon.",
 steps:[
  {m:1,q:"What do you do first?",r:"DRIVER_IRQL_NOT_LESS_OR_EQUAL\nWhat failed: e2f68.sys\n\nUpdate history, Sunday 3:10 a.m.\n  Network driver 2.1.4.0   installed",o:[
   ["Write down the stop code and ask what has changed",true,"The code names the part, and the update history names the day."],
   ["Reset the PC and keep the user's files",false,"It takes hours, and you don't know yet what's wrong."],
   ["Swap the memory modules, because blue screens come from RAM",false,"Sometimes they do. Read the message before you open the case."],
   ["Install all updates that are still waiting",false,"An update may be the cause. Don't add more now."]]},
  {m:2,q:"The message names e2f68.sys, a network driver. What's your theory?",r:"Theory: Sunday's network driver is faulty",o:[
   ["The new driver is the cause",true,"The file, the date and the first crash fit together."],
   ["The network card is broken",false,"It worked until the driver changed. Test the simpler theory first."],
   ["The user's profile is damaged",false,"That gives odd desktops or sign-in errors, not a named driver."],
   ["Malware has got into the system",false,"Possible, but a named driver and an update on Sunday fit much better."]]},
  {m:3,q:"Windows crashes before you can do anything. How do you get in?",r:"Troubleshoot > Advanced options >\nStartup Settings > Enable Safe Mode\n10 minutes without a crash",o:[
   ["Start in Safe Mode from the recovery menu",true,"Three failed starts open the menu. Safe Mode doesn't load this driver, and it stays calm, so the theory holds."],
   ["Press F8 as soon as the PC starts",false,"On Windows 10 and 11, F8 is off unless somebody turned it on."],
   ["Unplug the network cable and sign in as usual",false,"The driver loads even without a cable."],
   ["Start from a USB stick and install Windows again",false,"One driver is the problem, not all of Windows."]]},
  {m:5,q:"What's the most direct fix?",r:"Device Manager > Network adapters >\nDriver > Roll Back Driver\n2.1.4.0 back to 2.1.3.15",o:[
   ["Roll back the driver in Device Manager",true,"Windows keeps the driver from before for exactly this case."],
   ["Delete the file e2f68.sys by hand",false,"Windows would miss it, and the next update would bring it back."],
   ["Turn off the network card",false,"No crash, but also no network and no payroll."],
   ["Restore last month's image of the whole PC",false,"It works, but a month of changes is gone."]]},
  {m:6,q:"The PC runs again. What's left?",r:"Driver update paused\nPayroll program     tested by the user\nSame model          11 PCs, also paused",o:[
   ["Pause this update, let the user test, write it down",true,"Verify, prevent, document. The other PCs of this model would have been next."],
   ["Turn off Windows Update on this PC",false,"It would miss every security fix from now on."],
   ["Nothing, because the PC has stopped crashing",false,"Tonight, Windows would install the same driver again."],
   ["Ask the user to click away all update messages in future",false,"Updates are the job of IT, not of the user."]]}],
 wrap:"The stop code names the part, the update history names the change. Get in through Safe Mode, undo the one change, then make sure that it doesn't come back tonight."},

{id:"c-ransom",obj:"3.4",also:["2.6","4.6"],icon:"🔒",title:"Files Locked on the Shared Drive",
 story:"A user calls: the files on their desktop and on the shared drive S: now end in .lck and won't open. A text file named READ_ME asks for Bitcoin. Others are starting to report the same on S:.",
 steps:[
  {q:"What do you do first?",r:"Cable out, Wi-Fi off, PC still on\nS: no new .lck files since 10:42",o:[
   ["Take the user's PC off the network",true,"It can't reach the share any more, and its memory is still there for the investigation."],
   ["Start a full virus scan on the user's PC",false,"While it scans, the PC goes on encrypting the share."],
   ["Restore S: from last night's backup",false,"The malware is still running. It would encrypt the restored files as well."],
   ["Turn the PC off at the power button",false,"That stops it too, but the memory is lost, and with it traces and perhaps the key."]]},
  {q:"The PC is isolated. Who has to know now?",r:"Incident 2231 opened\nS: read-only for everyone\nSearch for .lck on all servers: only S:",o:[
   ["The security team, as the incident plan says",true,"Ransomware is a security incident. From here on, the plan decides who does what."],
   ["Only the user who called",false,"Others are affected, and the company may have to report it."],
   ["Everyone, in an email with the READ_ME file attached",false,"The plan says who informs the staff. An attachment like that helps nobody."],
   ["The attackers, to ask for more time",false,"Contact with them is a matter for management, lawyers and the police."]]},
  {q:"How does the data come back?",r:"Last clean backup    yesterday, 10 p.m.\nFirst .lck file      today, 9:58 a.m.\nRestored             41,220 files",o:[
   ["From a clean backup, once the malware is gone",true,"First clean up, then restore. Choose a backup from before the first locked file."],
   ["With System Restore on the file server",false,"It brings back system files and settings, not the documents on a share."],
   ["By renaming .lck back to the old ending",false,"The contents are encrypted. The name is only a label."],
   ["With the free test program that the ransom note offers",false,"Never run the attacker's software on a server."]]},
  {q:"What happens to the infected PC?",r:"Way in: invoice_0412.zip, opened 9:51 a.m.\nPC reimaged, password changed",o:[
   ["It gets a new image, and the user a short training",true,"Only a new installation is sure to be clean. And the user learns how it got in."],
   ["It goes back to the user if a full scan finds nothing",false,"A scan can't prove that nothing is left."],
   ["It's set back to last week's restore point",false,"Restore points don't remove everything, and they may be infected."],
   ["It's encrypted with BitLocker and used again",false,"That protects against theft, not against malware that's already inside."]]}],
 wrap:"Isolate, report, clean, restore, teach. A backup that the malware couldn't reach is what turns a disaster into a bad day."},

{id:"c-phone",obj:"3.3",also:["2.8"],icon:"📱",title:"A Phone That Burns Through Data",
 story:"A salesperson's company Android phone has used up its data in a week. Ads fill the home screen, and the phone gets warm in the pocket. Last week, they installed a \"free VPN\" from a link in a text message.",
 steps:[
  {m:1,q:"What do you look at first?",r:"Mobile data this week\nFreeShield VPN   18.2 GB   background\nMaps              0.9 GB\nMail              0.4 GB",o:[
   ["The data and battery use of each app",true,"Two lists, and the same name is at the top of both."],
   ["The signal strength in the sales area",false,"A weak signal costs battery, but it doesn't show ads."],
   ["The size of the data plan in the contract",false,"A bigger plan would only feed the app."],
   ["The brightness and the screen time",false,"They cost battery, not data."]]},
  {m:2,q:"FreeShield is at the top of both lists. What is it?",r:"Installed from     a browser download\nStore entry        none\nRights             SMS, contacts, device admin",o:[
   ["Malware that was sideloaded",true,"It came by a link in a message, it isn't in the store, and it wants far too many rights."],
   ["A normal VPN that needs a lot of data",false,"A VPN carries only your own traffic. 18 GB in the background isn't yours."],
   ["A good app with a faulty update",false,"An app from the store would get updates. This one came from a link."],
   ["An app that the company has installed",false,"The MDM lists its own apps. This one isn't there."]]},
  {m:5,q:"The Uninstall button is gray. What do you do?",r:"Settings > Security > Device admin apps\nFreeShield: off\nUninstall: done",o:[
   ["Take away its admin right, then uninstall it",true,"Device admins can't be removed. Without the right, it's a normal app again."],
   ["Restart the phone in airplane mode and wait",false,"The app would go on as soon as the radio is back."],
   ["Clear its cache, limit its data and turn off its notifications",false,"The ads get quieter, and the malware stays."],
   ["Reset the phone to factory settings at once",false,"That's the last resort. Try the direct way first."]]},
  {m:6,q:"The app is gone, and the ads have stopped. What else?",r:"Scan                clean\nPasswords changed   mail, CRM, bank\nMFA                 signed in again",o:[
   ["Scan the phone and change the passwords used on it",true,"The app could read text messages. Treat everything typed on the phone as stolen."],
   ["Nothing, because the cause has been removed",false,"The app is gone, but the passwords may be too."],
   ["Root the phone to look for leftovers",false,"Root access takes down the walls between the apps."],
   ["Ask the provider for a new phone number",false,"The number wasn't the way in. The link was."]]},
  {m:7,q:"How do you keep this off all company phones?",r:"Unknown sources     blocked by MDM\nPhones checked      64 of 64",o:[
   ["Block unknown sources by MDM, and train the users",true,"A rule on every phone, and people who know why it's there."],
   ["Write an email that asks everyone to be careful with links",false,"People forget emails. A rule on the phone doesn't."],
   ["Allow only iPhones from now on",false,"Expensive, and phishing works on every phone."],
   ["Turn off text messages on all phones",false,"The sales team needs them, and links come by mail and chat as well."]]}],
 wrap:"Data, battery, ads and heat together mean malware. Find it in the lists of data and battery use, take its admin right, remove it, change the passwords, and close the way in for all phones."},

{id:"c-redirect",obj:"3.4",also:["2.11"],icon:"🧭",title:"The Bank Site That Isn't the Bank",
 story:"An office manager types the address of the company's bank. The page looks right, but the browser shows a certificate warning. On the PC next to it, the page opens without a warning.",
 steps:[
  {m:1,q:"What should the user do right now?",r:"Certificate for    *.web-host77.example\nIssued by          unknown\nThis site          doesn't match",o:[
   ["Stop, and type nothing into the page",true,"The certificate belongs to someone else, so the page may too."],
   ["Continue once, to see whether the account shows up",false,"That would hand the password to whoever runs the page."],
   ["Reload the page until the warning is gone",false,"The warning is right. Reloading doesn't change who's on the other side."],
   ["Call the number that is shown on the page",false,"On a false page, the number is false, too. Use the one on the bank card."]]},
  {m:2,q:"Only this PC shows the wrong page. Where do you look?",r:"C:\\Windows\\System32\\drivers\\etc\\hosts\n203.0.113.66   www.bank.example\n\nProxy: off     DNS: from DHCP, correct",o:[
   ["In its hosts file, DNS settings and proxy",true,"These three decide where a name leads, and each PC has its own."],
   ["In the DNS settings of the router",false,"Then the PC next to it would get the wrong page as well."],
   ["In the clock and time zone of the PC",false,"A wrong clock gives warnings on all secure pages, not only on one."],
   ["At the bank, because its certificate has expired",false,"The PC next to it opens the page without a warning."]]},
  {m:5,q:"The hosts file sends the bank to a foreign address. What do you do?",r:"Extension \"Coupon Helper\"     removed\nTrojan that wrote the line    removed\nwww.bank.example              198.51.100.20",o:[
   ["Remove it, then find the malware that wrote it",true,"The line is only the result. If the malware stays, it comes back."],
   ["Write the bank's real address into the hosts file",false,"If the bank moves its server, the user is lost again. And the malware stays."],
   ["Install another browser for banking",false,"All browsers on the PC follow the hosts file."],
   ["Clear the browser's cache and cookies",false,"The wrong address isn't in the browser."]]},
  {m:6,q:"The PC is clean. The user did sign in on the false page yesterday. What now?",r:"Bank called, access renewed\nNo foreign transfers\nReported to the security team",o:[
   ["Call the bank, new password from another PC",true,"Quickly, and from a PC that was never infected. Then report it in the company."],
   ["Watch the account for a few weeks",false,"The attacker has the password now, not in a few weeks."],
   ["Change the Windows password of the user",false,"The bank password was stolen, not this one."],
   ["Nothing, because the browser did show a warning",false,"The user went on in spite of it. The password is gone."]]}],
 wrap:"One PC, one wrong page: look at its hosts file, DNS, proxy and extensions. Remove the cause as well as the entry, and treat every password that was typed as stolen."},

{id:"c-appinstall",obj:"3.2",also:["2.8"],icon:"⬇️",title:"The App That Won't Install",
 story:"A new employee can't install the company's time-clock app on a company iPhone. The store shows an error. The phone has been in a drawer for two years.",
 steps:[
  {m:1,q:"What do you check first?",r:"Free storage     21 GB\niOS              16.2\nThe app needs    iOS 17 or later\nWi-Fi            connected",o:[
   ["Free storage, and the iOS version the app needs",true,"The two most common reasons, and you see both in one minute."],
   ["The payment method of the Apple account",false,"The app is free, and the message would say so."],
   ["The mobile signal in the building",false,"The phone is on Wi-Fi."],
   ["Whether the app can be installed on a colleague's phone",false,"Useful later. The requirements are quicker to check."]]},
  {m:5,q:"The iOS is too old for the app. What do you do?",r:"iOS updated in 25 minutes\nStore: \"This app is not allowed\"",o:[
   ["Update iOS, on Wi-Fi and with the charger connected",true,"A large download that must not stop halfway."],
   ["Reset the phone to factory settings",false,"A reset deletes the data, but the iOS stays as old as it is."],
   ["Look for an older version of the app on a download website",false,"Nobody has checked such a file, and iOS won't install it."],
   ["Jailbreak the phone, so that it takes any app",false,"That turns off the phone's protection, and the MDM would lock it out."]]},
  {m:2,q:"iOS is new, but now the store says that the app isn't allowed. Why?",r:"Settings > General >\nVPN & Device Management\nProfile: Company MDM, assigned apps only",o:[
   ["The company's MDM allows only assigned apps",true,"It's a managed phone. The MDM decides, not the store."],
   ["The app isn't sold in this country",false,"Colleagues in the same office use it."],
   ["The employee's age isn't entered in the account",false,"That limits games and films, not a time clock."],
   ["The update has damaged the store",false,"The store works. It gives a clear reason."]]},
  {m:5,q:"What's the right way now?",r:"App assigned to the group New hires\nInstalled by itself after 2 minutes\nFirst punch recorded",o:[
   ["Ask the MDM administrator to assign the app",true,"One change in the group, and the next new employee gets it by themselves."],
   ["Remove the management profile from the phone",false,"The phone would lose all company settings, and it breaks the policy."],
   ["Sign in to the store with a private account",false,"The limit is on the phone, not on the account."],
   ["Let the employee use a private phone",false,"Not without asking. The company phone is there for this."]]}],
 wrap:"An app that won't install: storage, version, connection, power. If all of that is fine, ask who manages the phone."},

{id:"c-lostlaptop",obj:"2.8",also:["2.7","4.6"],icon:"💼",title:"Laptop Left on a Train",
 story:"A consultant calls from the station. 20 minutes ago, they left the company laptop on a train. Contracts with personal data of clients are on it. The laptop uses BitLocker and is enrolled in the company's device management.",
 steps:[
  {q:"What should happen first?",r:"2:20 p.m.   reported\n2:24 p.m.   lock command sent\nLast contact  1:51 p.m., station Wi-Fi",o:[
   ["Report it, so that IT can lock the laptop",true,"The lock works only if it's sent quickly. The report also starts the clock for legal deadlines."],
   ["Wait until the evening, because most things are handed in",false,"By then, somebody has had it for hours."],
   ["Call the railway, and tell IT tomorrow",false,"Do call them, but IT comes first."],
   ["Change the consultant's private passwords",false,"Good later. The company's access is more urgent."]]},
  {q:"The laptop is offline, so the lock hasn't arrived. What protects the data now?",r:"C:           fully encrypted\nUnlocked by  TPM and PIN",o:[
   ["BitLocker, because the drive needs its key",true,"That also holds if the thief puts the drive into another PC."],
   ["The Windows password of the consultant",false,"Without encryption, a thief simply reads the drive in another PC."],
   ["The device management, even without a connection",false,"It reaches the laptop only over the internet."],
   ["The firewall and the virus scanner",false,"They don't help against someone who holds the drive."]]},
  {q:"After a day, there's no trace of it. What now?",r:"Remote wipe        waiting for contact\nSign-in sessions   ended\nVPN certificate    revoked",o:[
   ["Send a remote wipe and revoke all of its access",true,"The drive is one thing, the laptop's access to the company is another."],
   ["Suspend BitLocker, so that the laptop can be located",false,"That would take away the protection."],
   ["Delete the consultant's user account",false,"They still have to work. New password, new sessions, new laptop."],
   ["Leave it at that, because the drive is encrypted",false,"Its VPN certificate still opens the company's network."]]},
  {q:"Personal data was on it. What else?",r:"Report to the data protection officer\nEncryption proven by the MDM record\nDecision: documented, no notice needed",o:[
   ["Document everything, and let the data protection team decide",true,"Whether clients or authorities have to be told is a legal question. The proof of encryption helps."],
   ["Do nothing more, because encrypted data can't be lost",false,"Often no notice is needed then, but that has to be decided and written down."],
   ["Tell all clients today by email",false,"The law and the contracts say who is told, when and how."],
   ["Remove the laptop from the inventory",false,"The record stays, with the date and the story of the loss."]]}],
 wrap:"Report at once. Encryption protects the drive, revoking protects the company, and the paperwork protects everyone afterwards."},

{id:"c-mfacall",obj:"2.5",also:["2.1"],icon:"📞",title:"The Helpful \"Help Desk\" Call",
 story:"An employee says that the help desk has called. The caller said that their account was locked and asked for the code that had just arrived on their phone. The employee read it out.",
 steps:[
  {q:"What was that?",r:"Caller       number withheld\n10:14 a.m.   text from the company:\n             \"Your code is 482913.\n             Never share it.\"",o:[
   ["Vishing, to get the second factor",true,"Somebody already had the password. The code was the last thing they needed."],
   ["Smishing, because a text message was involved",false,"The text message was real. The trick came by voice."],
   ["SIM swapping, to take over the number",false,"Then the code would have reached the attacker without any call."],
   ["A real call from the help desk",false,"IT never asks for a code or a password."]]},
  {q:"What do you do first?",r:"10:31   password reset\n10:31   3 sessions ended\n10:33   unknown MFA device removed",o:[
   ["Reset the password and end all sessions",true,"The attacker may be signed in right now. A new password alone doesn't throw them out."],
   ["Ask the employee to change the password tonight",false,"The attacker won't wait for tonight."],
   ["Block the caller's number",false,"It was withheld, and numbers are easy to fake."],
   ["Turn off the second factor for this account",false,"Then the stolen password alone would be enough."]]},
  {q:"The log shows a sign-in from abroad one minute after the call. What now?",r:"10:15   sign-in from abroad, successful\n10:16   new MFA device\n10:19   mail rule: forward all to outside",o:[
   ["Escalate it, and find out what was changed",true,"The mail rule would have gone on sending copies, even with a new password."],
   ["Close the ticket, because the password is new",false,"Nobody has looked at what the attacker did in those 16 minutes."],
   ["Delete the foreign entry from the log",false,"That's evidence."],
   ["Block the whole country in the firewall",false,"Attackers change their address in seconds. First see what they did."]]},
  {q:"How does this attack fail next time?",r:"Security keys for finance and IT\nNew rule on the intranet:\nIT never asks for codes",o:[
   ["With passkeys, and a clear rule about codes",true,"There's no code to read out, and everybody knows that IT never asks for one."],
   ["With codes by text message in place of the app",false,"That's the weaker way."],
   ["With a password of at least 20 characters",false,"The attacker already had the password."],
   ["With codes that are valid for only 30 seconds",false,"The attacker was on the phone and used it at once."]]}],
 wrap:"Whoever asks for a code is the attacker. Throw them out first, then look for what they left behind: devices, mail rules, tokens. Phishing-resistant MFA ends this trick."},

{id:"c-change",obj:"4.2",also:["4.3"],icon:"🔁",title:"The Update That Broke Payroll",
 story:"Last night, the accounting software on the payroll server was updated, as approved. This morning, every payroll export stops with a database error. Payday is tomorrow.",
 steps:[
  {m:1,q:"What do you open first?",r:"Change 1187    accounting 12.4 to 13.0\nRollback       server snapshot + database\nTime needed    40 minutes",o:[
   ["The change request with its rollback plan",true,"It was written for exactly this morning."],
   ["The forum of the software's maker",false,"You may find the error there, but not your way back."],
   ["The payroll data, to correct the export by hand",false,"Nobody has approved that, and nobody could check it by tomorrow."],
   ["The list of last night's Windows updates",false,"Look at the change you know about first."]]},
  {m:4,q:"The maker needs three days for a fix. What do you do?",r:"Change owner agrees at 8:40 a.m.\nUsers told: no entries until 10 a.m.",o:[
   ["Roll back to 12.4, with the owner's approval",true,"Payday can't wait three days. The way back was planned and tested."],
   ["Wait for the fix and pay the staff later",false,"The rollback takes 40 minutes."],
   ["Restore only the old program folder and keep the database",false,"The update has changed the database as well. Both have to fit together."],
   ["Install Windows again on the server",false,"The operating system isn't the problem."]]},
  {m:4,q:"What do you do right before the rollback?",r:"Database 13.0 saved     2.1 GB, checked\nUsers signed out        14 of 14",o:[
   ["Back up the state as it is now",true,"If the rollback fails, you can at least come back to here."],
   ["Delete the snapshot to make room",false,"That is your way back."],
   ["Let the users work on, to save time",false,"Everything they enter now would be lost."],
   ["Close the change request",false,"The change isn't finished until payroll works."]]},
  {m:6,q:"Version 12.4 runs again. What's left?",r:"Export       tested by payroll: OK\nLesson       the sandbox had no export job\nNext try     after payday, with that test",o:[
   ["Let payroll confirm it, and find out why the test missed it",true,"User acceptance, documentation and a better test. That's how the next try succeeds."],
   ["Install 13.0 again next weekend",false,"With the same test, you'd get the same surprise."],
   ["Mark the change as successful",false,"It was rolled back. The record has to say so."],
   ["Leave out the sandbox test next time, because it found nothing",false,"It found nothing because the export wasn't in it. Improve it."]]}],
 wrap:"A rollback plan is written for the morning after. Save the current state, go back, let the users confirm it, and find out why the test didn't catch the fault."},

{id:"c-angry",obj:"4.7",icon:"🙂",title:"An Angry Customer at the Desk",
 story:"A customer stands at the repair desk and is upset. Their laptop was promised for yesterday, it isn't ready, and they have a presentation in two hours.",
 steps:[
  {q:"How do you begin?",r:"\"So you need a working laptop by 11,\nwith your slides on it. Is that right?\"",o:[
   ["Let them finish, then repeat what they need",true,"Someone who feels heard gets calmer. And you know what this is really about: the slides."],
   ["Explain at once that the supplier is late",false,"It may be true, but it sounds like an excuse. Listen first."],
   ["Ask them to calm down before you go on",false,"Hardly anyone calms down because they're told to."],
   ["Get your manager before it gets louder",false,"Try it yourself first. Escalate if you can't solve it."]]},
  {q:"The missing part comes tomorrow. What do you offer?",r:"Loaner laptop, signed out until Friday\nRepair ready: tomorrow, 4 p.m.",o:[
   ["A loaner for today, and a firm time for the repair",true,"It solves the two hours, and it sets a promise that you can keep."],
   ["The repair within the next hour",false,"The part isn't here. A second broken promise is worse than the first."],
   ["A discount of 20% on the repair",false,"Kind, but it doesn't help with the presentation."],
   ["The address of a shop nearby that rents out laptops",false,"The problem would only move to someone else."]]},
  {q:"How do you get the slides onto the loaner?",r:"Copied: Desktop\\Pitch, 1 folder\nTested: the slides open",o:[
   ["Let the customer show you the folder, and copy only that",true,"Their data is private. Take only what they give you."],
   ["Copy the whole user folder, to be on the safe side",false,"There may be private photos and mails in it."],
   ["Ask for the password and do it later on your own",false,"Never ask for a password. The customer can type it."],
   ["Search the drive for all presentations",false,"You'd see files that are none of your business."]]},
  {q:"\"Is the screen black because of a virus?\" What do you answer?",r:"The customer nods and asks\nwhen they can pick it up.",o:[
   ["\"No, a cable to the screen is broken. Your files are fine.\"",true,"Plain words, and an answer to the worry behind the question."],
   ["\"No, that's not at all how viruses work.\"",false,"True, but it makes the customer feel stupid."],
   ["\"The eDP connector has lost its contact.\"",false,"The customer doesn't know what that is."],
   ["\"It could be a virus. We'll see once the lid is open.\"",false,"You know the cause, so say it."]]},
  {q:"The laptop was repaired and picked up. What's the last step?",r:"Two days later: all is well.\nNote in the ticket, ticket closed.",o:[
   ["Call after two days and ask whether everything works",true,"Two minutes, and an angry customer comes back as a regular one."],
   ["Write into the ticket that the customer is difficult",false,"Customers may ask to read such notes. Write down facts."],
   ["Ask for a good review in return for the loaner",false,"A favor with a price isn't a favor."],
   ["Close the ticket, because nobody has complained",false,"Many unhappy customers just don't come back."]]}],
 wrap:"Listen, repeat, offer a choice, promise only what you can keep, and speak plainly. Respect what's private, and call again when it's over."},

{id:"c-prohibited",obj:"4.6",icon:"⚖️",title:"Something You Shouldn't Have Found",
 story:"While copying a customer's data to a new drive, a technician sees folder names that point to illegal content. The order was only to replace the drive.",
 steps:[
  {q:"What does the technician do first?",r:"3:10 p.m.  copying stopped\nNoted: time, folder names, drive number",o:[
   ["Stop, and open nothing else",true,"Every click changes the evidence, and looking may itself be against the law."],
   ["Open one file, to be sure",false,"It's not the technician's job to be sure."],
   ["Finish the copy, because the customer is waiting",false,"That would spread the content to a second drive."],
   ["Delete the folders and go on",false,"That destroys evidence."]]},
  {q:"Who has to be told?",r:"3:20 p.m.  manager informed\n3:45 p.m.  police informed by the manager",o:[
   ["The manager, who informs the police",true,"One clear way. The policy says who speaks with the police."],
   ["The customer, so that they can explain it",false,"The customer could destroy evidence."],
   ["Two colleagues, for a second opinion",false,"The fewer people see it, the better the evidence."],
   ["Nobody, because a customer's data is private",false,"Privacy doesn't cover crimes. The company has to report it."]]},
  {q:"What happens to the PC until the police arrive?",r:"3:25   locked in the safe by the manager\n5:40   handed to an officer, signature\nNo gap in the list",o:[
   ["It's locked away, with a record of every handover",true,"That's the chain of custody: who had it, when, and why."],
   ["It stays on the bench with a sign on it",false,"Anyone could touch it. Then the evidence is worth nothing."],
   ["The customer gets it back, with an apology for the delay",false,"It's evidence now."],
   ["The drive is sent to the police by mail",false,"Evidence is handed over in person, with a signature."]]},
  {q:"How do the investigators read the drive without changing it?",r:"SHA-256 of the original   9f2c...e1\nSHA-256 of the copy       9f2c...e1",o:[
   ["They make a bit-by-bit copy behind a write blocker",true,"The equal hashes prove that the copy is exact. The original goes back into the safe."],
   ["They start the PC and look around carefully",false,"Windows writes thousands of files at every start."],
   ["They copy the folders to a USB drive",false,"Deleted files and the original time stamps would be missing."],
   ["They connect it to another PC as a second drive",false,"Windows writes to a drive as soon as it's connected."]]}],
 wrap:"Stop, report, secure, document. You're not the investigator. Your job is that the evidence reaches the investigators unchanged and without a gap."}
];
