/* ----- Troubleshooting cases for Core 1 (original). One good option per step.
   m: step of the troubleshooting method, r: what you see after the right decision. ----- */
EXAM.cases=[
{id:"k-nopost",obj:"5.1",also:["3.3"],icon:"🔔",title:"No POST After a RAM Upgrade",
 story:"A customer put two more memory modules into a desktop that worked fine yesterday. Now the fans spin, the screen stays black, and the board beeps in a repeating pattern.",
 steps:[
  {m:1,q:"What do you do first?",r:"Manual, page 62\n1 long, 3 short beeps: memory error\n\nSlots A2 and B2   old kit, 2 x 16 GB\nSlots A1 and B1   new kit, 2 x 16 GB",o:[
   ["Look up the beep code in the board's manual",true,"The board is telling you which test failed. Every maker has its own codes, so use the manual of this board."],
   ["Test the power supply with a power supply tester",false,"The fans spin and the speaker beeps, so the board has power. Read its message before you test parts."],
   ["Clear the CMOS to load the default settings",false,"It may help later, but it throws away settings and doesn't tell you what failed. The beeps do."],
   ["Connect the monitor with a different cable",false,"A beep code means that the self-test failed. The picture comes only after it."]]},
  {m:2,q:"The code stands for a memory error. What's the most likely cause?",r:"Old kit   DDR5-5600  CL40  1.10 V\nNew kit   DDR5-6000  CL30  1.35 V\nOne latch of slot A1 is still open",o:[
   ["The new modules are loose or of the wrong type",true,"They're the only thing that has changed. Seating, type and slots come first."],
   ["The old modules failed at the same moment",false,"Possible, but unlikely. Start with what was changed."],
   ["The graphics card has come loose during the work",false,"That would give a video code. This one is for memory."],
   ["Windows can't handle this much memory",false,"The PC hasn't even looked for Windows yet."]]},
  {m:3,q:"How do you test the theory?",r:"Old kit alone                 starts\nOld kit + new module 1        starts\nOld kit + new module 2        beeps\nNew module 2 alone in A2      beeps",o:[
   ["Start with the old kit, then add one at a time",true,"One change at a time. Now you know which module or slot is bad."],
   ["Put all four modules into other slots and start again",false,"Whether it works or not, you still wouldn't know why."],
   ["Update the firmware to the newest version",false,"Risky on a PC that doesn't start properly. Make it run again first."],
   ["Run the Windows memory test overnight",false,"It needs a PC that starts. Use it at the end."]]},
  {m:5,q:"New module 2 fails in every slot, even alone. What now?",r:"Replacement kit: DDR5-5600, CL40, on the\nboard maker's list of tested memory",o:[
   ["Exchange it for a kit from the board maker's list",true,"The two modules were tested as a pair, so exchange both. The list shows what works in this board."],
   ["Raise the memory voltage in the firmware until it runs",false,"That hides a broken part and may damage the others."],
   ["Let the customer work with three modules",false,"They paid for two new ones. And with three, the channels are uneven, which costs speed."],
   ["Replace the motherboard",false,"All slots work with the other modules."]]},
  {m:6,q:"The new kit is in, and the PC starts. What's next?",r:"Installed    64 GB, dual channel, 5600 MT/s\nMemory test  4 passes, 0 errors",o:[
   ["Check the size in the firmware and test the memory",true,"Verify all of it: size, speed and no errors. Then write it into the ticket."],
   ["Turn on the fastest memory profile",false,"First show that it's stable at normal settings."],
   ["Hand it back, because it reaches the desktop",false,"A weak module can start and crash an hour later."],
   ["Reinstall Windows to find the new memory",false,"Windows finds new memory on its own."]]}],
 wrap:"Beeps and debug codes come from the self-test, before any operating system. Look the code up, ask what changed, then test one part at a time until the bad one is alone."},

{id:"k-dim",obj:"5.3",icon:"🔦",title:"A Laptop Screen You Can Barely See",
 story:"A user's laptop screen went almost black overnight. Windows starts, because you can hear its sounds.",
 steps:[
  {m:1,q:"What do you do first?",r:"With the light: sign-in picture, very faint\nBrightness keys: no change",o:[
   ["Hold a flashlight against the screen while the laptop is on",true,"If you can see the desktop faintly, the panel draws a picture, and only the light is missing."],
   ["Reinstall the graphics driver",false,"You don't know yet whether there's a picture. Look first."],
   ["Order a new display",false,"Maybe it's only a cable. A new display is the last step, not the first."],
   ["Hold the power button for 30 seconds to drain the laptop",false,"That helps a laptop that hangs. This one is running."]]},
  {m:2,q:"There is a faint picture. What does it tell you?",r:"Theory: the backlight, its power,\nor the display cable",o:[
   ["The panel works, but its backlight doesn't",true,"The pixels are drawn. Nothing shines through them."],
   ["The graphics chip is broken",false,"Then there would be no picture, or a damaged one."],
   ["Windows has crashed after the sign-in",false,"It plays its sounds, and the sign-in picture is there."],
   ["The resolution is set too high for this panel",false,"A wrong resolution makes the picture blurry or cut off, not dark."]]},
  {m:3,q:"How do you make sure that the rest of the laptop is fine?",r:"External monitor   perfect, 1920 x 1080\nBuilt-in display   still dark",o:[
   ["Connect an external monitor",true,"A clean picture there clears the graphics chip, the driver and Windows in one step."],
   ["Start Windows in Safe Mode",false,"It tests drivers. This screen is dark before Windows even starts."],
   ["Update the firmware of the laptop",false,"A risk without a reason. Nothing points to the firmware."],
   ["Set the brightness to 100% in Windows",false,"The keys had no effect, and the slider does the same thing."]]},
  {m:3,q:"You open the laptop. What do you check before you order a part?",r:"Plug on the board     firmly seated\nCable at the hinge    no damage\nReseated              still dark",o:[
   ["The display cable, from the board to the hinge",true,"It bends each time the lid moves. A loose plug costs nothing to fix."],
   ["The thin black and white wires around the display",false,"Those are the Wi-Fi antennas."],
   ["The ribbon cable of the keyboard",false,"The keyboard works and has nothing to do with the light."],
   ["The CPU's thermal paste",false,"Heat would make the laptop slow or turn it off."]]},
  {m:5,q:"The cable is fine, and the display is still dark. What's the repair?",r:"New display fitted\nBrightness        all steps visible\nLid moved 20x     no flicker",o:[
   ["Replace the display with the same part number",true,"In modern laptops, the LED backlight is part of the display. Test it with the lid open and closed."],
   ["Replace the inverter that powers the backlight",false,"Only old laptops with fluorescent tubes have one. This one has LEDs."],
   ["Replace the motherboard",false,"The external picture is perfect. The display fails far more often, and it costs less."],
   ["Leave the user with the external monitor",false,"A workaround for today, not a repair."]]}],
 wrap:"A picture that you can see only with a flashlight means that the backlight is off. An external monitor clears the graphics side. Then it's the cable or the display."},

{id:"k-raid",obj:"5.2",icon:"💽",title:"Clicking Drive in a Server",
 story:"The file server of a small office beeps, and something inside it clicks. The users can still open their files. The server has four drives in a RAID 5.",
 steps:[
  {m:1,q:"What do you do first?",r:"Array 1   RAID 5   4 x 4 TB   DEGRADED\nBay 1     online\nBay 2     FAILED\nBay 3     online\nBay 4     online, 38 read errors",o:[
   ["Open the status page of the RAID controller",true,"It names the failed drive and shows how the others are doing."],
   ["Pull out the drive that seems to click and replace it",false,"Find out first which one has failed. The wrong one would end the array."],
   ["Restart the server",false,"A weak drive may not come back after a restart."],
   ["Run chkdsk /r on the data volume",false,"Hours of heavy reading, on drives that are already failing."]]},
  {m:2,q:"What's the risk right now?",r:"Bay 4 already shows read errors.",o:[
   ["If one more drive fails, all files are gone",true,"RAID 5 survives exactly one failure, and that one has happened."],
   ["None, because RAID 5 keeps two copies of everything",false,"That's RAID 1. RAID 5 has parity, enough for one drive."],
   ["The files on drive 2 are missing now",false,"The controller calculates them from the other drives. That's why nobody notices."],
   ["The array will turn itself into a RAID 0",false,"It runs without protection now, but it doesn't change its type."]]},
  {m:4,q:"What comes before the new drive goes in?",r:"Backup 02:00       completed, 6.1 TB\nTest restore       3 of 3 files OK",o:[
   ["Check last night's backup and restore a test file",true,"The rebuild reads every sector of the remaining drives. If one gives up, only the backup is left."],
   ["Defragment the volume for a faster rebuild",false,"That's exactly the load that you don't want now."],
   ["Delete the array and create it again",false,"That would erase all files."],
   ["Replace bay 4 at the same time",false,"Two missing drives end a RAID 5. One after the other."]]},
  {m:5,q:"How do you make sure that you pull the right drive?",r:"Bay 2             locate light blinks\nSerial number     same as in the controller",o:[
   ["Use the locate light and the serial number",true,"Two checks, because a mistake here can't be undone."],
   ["Take the one that feels hot",false,"A healthy drive under load is hot, too."],
   ["Take the second one from the left",false,"Some servers count from 0, and some from the right."],
   ["Pull one after the other until the beeping stops",false,"The first wrong one destroys the array."]]},
  {m:6,q:"The new drive is in. What now?",r:"Rebuild    100% after 9 h 40 min\nArray 1    OPTIMAL\nBay 4      replaced the next evening",o:[
   ["Watch the rebuild to the end, then replace bay 4 too",true,"Until the rebuild is done, there's no protection. And bay 4 has already announced itself."],
   ["Format the new drive in Windows",false,"Windows sees only the array. The controller fills the drive."],
   ["Turn the server off, so that nothing disturbs the rebuild",false,"The controller works only while it has power."],
   ["Close the ticket, because the beeping has stopped",false,"The alarm is off, but the array is still degraded."]]}],
 wrap:"A degraded RAID 5 is one failure away from losing everything. Backup first, find the right drive twice, replace it, and watch the rebuild. RAID keeps a server running, but it isn't a backup."},

{id:"k-laser",obj:"5.6",also:["3.8"],icon:"🖨️",title:"Smudged, Ghosted Laser Prints",
 story:"The laser printer of an office makes pages that smear when you touch them. A faint copy of the text shows up again further down the page.",
 steps:[
  {m:1,q:"What do you do first?",r:"Pages printed        214,300\nMaintenance kit      due at 200,000\nTest page            toner rubs off,\n                     ghost image 94 mm lower",o:[
   ["Print a test page and read the printer's counters",true,"The test page shows the fault without any PC. The counter shows what's overdue."],
   ["Put in a new toner cartridge and print again",false,"The text is dark enough. See what the printer says first."],
   ["Reinstall the driver on the PCs",false,"A driver can't make toner fall off the paper."],
   ["Clean the pickup rollers of the tray",false,"That helps against jams and double pages."]]},
  {m:2,q:"The toner rubs off. Which step of the printing process has failed?",r:"processing > charging > exposing >\ndeveloping > transferring > FUSING >\ncleaning",o:[
   ["Fusing",true,"The fuser melts the toner into the paper. If it's worn or too cold, the toner lies loose on top."],
   ["Exposing",false,"The laser draws the picture on the drum. If this fails, the text is missing."],
   ["Charging",false,"Without an even charge, the whole page turns gray or black."],
   ["Transferring",false,"The toner did reach the paper. It just doesn't stick."]]},
  {m:3,q:"How do you find the part that makes the ghost image?",r:"Service manual, repeating marks\nDeveloper roller   41 mm\nDrum               75 mm\nFuser roller       94 mm   matches",o:[
   ["Compare the distance with the service manual",true,"Every roller repeats its mark after one full turn. The distance names the part."],
   ["Print the same document on another laser printer",false,"That shows that the document is fine, but not which part is worn."],
   ["Print the page on both sides",false,"You'd get the same fault twice."],
   ["Raise the print density",false,"More toner makes loose toner worse."]]},
  {m:5,q:"The maintenance kit is here. How do you do the repair?",r:"Fuser and rollers replaced\nMaintenance counter reset at 214,310",o:[
   ["Unplug it, let it cool, fit the kit and reset the counter",true,"The fuser is about 200 °C hot. Without the reset, the printer goes on asking for service."],
   ["Fit the kit with the power on, to read the messages",false,"The fuser burns, and there's high voltage inside."],
   ["Clean the old fuser with alcohol and keep it",false,"Its coating is worn. Cleaning doesn't bring that back."],
   ["Set the paper type to Heavy and leave it like that",false,"More heat may hide the fault for a week, but the worn part stays."]]},
  {m:6,q:"Some toner has spilled inside. How do you clean it up?",r:"10 test pages: no smear, no ghost\nThe user prints and is happy",o:[
   ["With a vacuum cleaner made for toner",true,"Its filter holds the fine powder, and it doesn't build up static."],
   ["With compressed air",false,"Then the toner is in the room and in your lungs."],
   ["With a normal vacuum cleaner on its lowest setting",false,"The powder goes through the filter, and static can set it on fire."],
   ["With a cloth and hot water",false,"Heat melts toner, and then it sticks for good."]]}],
 wrap:"Match the fault with the step of the process: toner that rubs off is the fuser, and marks at equal distances are a roller or the drum. The maintenance kit replaces the worn parts together."},

{id:"k-swollen",obj:"5.4",also:["1.1"],icon:"🔋",title:"A Phone That Won't Lie Flat",
 story:"A user brings a company phone. The screen is lifting at one edge. The phone gets warm while it charges, and it stops at 60%.",
 steps:[
  {m:2,q:"What's the most likely cause?",r:"Gap at the edge     3 mm\nOn the table        the phone rocks\nBattery health      71%",o:[
   ["A swollen battery",true,"Gas builds up in the cell and pushes the screen out. Heat and bad charging fit as well."],
   ["Dried-out glue around the screen",false,"The screen would be loose, but the phone wouldn't rock or get hot."],
   ["Water inside the phone",false,"The moisture indicator would be red. Water doesn't bend a phone."],
   ["A bent charging port",false,"That stops the charging, but it doesn't lift the screen."]]},
  {m:4,q:"What do you do at once?",r:"Phone off, on a tile, away from paper",o:[
   ["Turn it off and lay it on something that can't burn",true,"A damaged lithium-ion cell can catch fire at any time. Safety comes before the repair."],
   ["Press the screen back and hold it in place with a clamp",false,"Pressure can pierce the cell, and then it burns."],
   ["Play a video until the battery is empty",false,"Using it makes more heat."],
   ["Put it in the fridge",false,"The gas stays in the cell, and you add moisture."]]},
  {m:4,q:"The user needs the data on it. What do you do?",r:"Cloud backup        today, 6:12 a.m.\nManaged by MDM      yes",o:[
   ["Look up when the last backup was made",true,"If it's current, nobody has to turn the phone on again."],
   ["Charge it for ten minutes and copy everything",false,"Charging is the most dangerous thing you could do now."],
   ["Take the memory chip out",false,"It's soldered, and what's on it is encrypted."],
   ["Tell the user that the data is lost",false,"You haven't looked yet."]]},
  {m:5,q:"Who replaces the battery, and how?",r:"New battery, screen glued again\nCharging: 100%, no heat",o:[
   ["A trained technician, with plastic tools and the phone off",true,"Metal can pierce or short the cell. The maker's instructions say how to loosen the glue."],
   ["You, with a flat screwdriver, to save the user a day",false,"One slip, and the cell is on fire."],
   ["The user, with a kit from the internet",false,"Not with a company phone, and never with a swollen cell."],
   ["Nobody. Tape the screen down and watch it",false,"The pressure goes on growing."]]},
  {m:7,q:"What happens to the old battery?",r:"Handed in at the battery collection\npoint, contacts taped, noted in the ticket",o:[
   ["Tape its contacts and take it to battery recycling",true,"In a container that can't burn. The safety data sheet and the local rules say how."],
   ["Put it into the box with old phones and cables",false,"A damaged cell can set the whole box on fire."],
   ["Put it into the normal trash",false,"It burns in the garbage truck."],
   ["Put it into a drawer, as proof for the warranty claim",false,"A photo is enough for the warranty."]]}],
 wrap:"A swollen battery is a safety problem first and a repair second. Stop using and charging it, check the backup, let a trained person replace it, and recycle the old cell."},

{id:"k-wifi",obj:"5.5",also:["2.2"],icon:"📶",title:"Wi-Fi Drops Every Lunchtime",
 story:"Every day around noon, the laptops near the break room lose the Wi-Fi. In the rest of the office, all is well. The access point there uses only 2.4 GHz.",
 steps:[
  {m:1,q:"What do you do first?",r:"Drops: 12 to 1 p.m., within 10 m of\nthe break room\n\n11:58   channel 9   noise -88 dBm\n12:06   channel 9   noise -61 dBm\n        14 clients lost",o:[
   ["Ask when and where, and read the access point's log",true,"A pattern in time and place is half of the answer."],
   ["Replace the access point",false,"A broken one would fail at other times, too."],
   ["Give the laptops new Wi-Fi drivers, one after the other",false,"Different laptops all fail at the same time in the same place."],
   ["Make the DHCP leases longer",false,"The laptops lose the radio signal, not their addresses."]]},
  {m:2,q:"The noise rises at noon, only near the break room. What's your theory?",r:"Two microwave ovens, 4 m from the\naccess point",o:[
   ["The microwave ovens disturb the 2.4 GHz band",true,"They work at about 2.45 GHz, and noon is when people heat their lunch."],
   ["Too many people watch videos on their phones at lunch",false,"That makes the Wi-Fi slow. It doesn't raise the noise."],
   ["The provider's line is full at noon",false,"Then the whole office would feel it."],
   ["The access point gets too hot",false,"It would restart or slow down. The noise wouldn't change."]]},
  {m:3,q:"How do you test it?",r:"Oven off   noise -88 dBm\nOven on    noise -60 dBm\nOven off   noise -87 dBm",o:[
   ["Heat a cup of water and watch the noise level",true,"On, off and on again. If the noise follows the oven, the theory is proven."],
   ["Turn the access point off for an hour and ask the users",false,"Then nobody has Wi-Fi, and you've learned nothing."],
   ["Move one laptop to a cable for a day",false,"It'll work, but it says nothing about the radio."],
   ["Change the Wi-Fi password",false,"A password has nothing to do with noise."]]},
  {m:5,q:"What's the best fix?",r:"5 GHz on, channel 44, 40 MHz\nClients on 5 GHz: 19 of 21",o:[
   ["Turn on 5 GHz and move the laptops to the new band",true,"The oven can't reach that band, and it has many more channels."],
   ["Make the 2.4 GHz channel 40 MHz wide for more speed",false,"A wider channel catches even more noise."],
   ["Set the access point to full power",false,"The laptops' answers would still drown in the noise."],
   ["Hide the network name",false,"The noise doesn't care about names."]]},
  {m:5,q:"Two old scanners can use only 2.4 GHz. Which channel do you choose for them?",r:"Channel 1    3 neighbors   -80 dBm\nChannel 6    7 neighbors   -58 dBm\nChannel 11   1 neighbor    -85 dBm   chosen",o:[
   ["The quietest one of 1, 6 and 11",true,"In the USA, these are the only three that don't overlap."],
   ["Channel 9 again, because no neighbor uses it",false,"It overlaps with 6 and 11 and gets the noise of both."],
   ["Channel 3, in the middle between 1 and 6",false,"It overlaps with both."],
   ["Channel 14, because it's the furthest away",false,"It isn't allowed in the USA."]]}],
 wrap:"When Wi-Fi fails at certain times or places, look for the pattern and measure the noise. The usual cure is 5 or 6 GHz, or a clean channel out of 1, 6 and 11."},

{id:"k-heat",obj:"5.1",also:["3.5"],icon:"🌡️",title:"The Gaming PC That Shuts Off",
 story:"A gaming PC turns itself off after about 30 minutes of play. After a break, it starts again as if nothing had happened. It's four years old.",
 steps:[
  {m:1,q:"What do you do first?",r:"Changed       nothing, never cleaned\nEvent 41      Kernel-Power, 23 times\nFront filter  gray with dust",o:[
   ["Ask what changed, read the log and open the case",true,"Event 41 only says that the power went away. The dust says more."],
   ["Order a stronger power supply, because of the graphics card",false,"Maybe later. It ran for four years with this one."],
   ["Reinstall the game",false,"A game can crash, but it doesn't cut the power."],
   ["Scan the PC for malware",false,"Malware rarely turns a PC off, and never exactly when it's hot."]]},
  {m:2,q:"What's your theory?",r:"Theory: the CPU or the graphics card\ngets too hot",o:[
   ["The PC protects itself from too much heat",true,"It takes half an hour to get hot, and a break to cool down. That fits."],
   ["The power supply is too weak for the graphics card",false,"Then it would fail in the first minutes of full load, and it has worked for years."],
   ["A memory module is faulty",false,"That gives blue screens and crashes, at any time."],
   ["The CMOS battery is empty",false,"Then the clock and the settings would be wrong."]]},
  {m:3,q:"How do you test it?",r:"Minute   CPU      GPU     CPU fan\n0         44 °C   39 °C    900 rpm\n10        91 °C   74 °C   1000 rpm\n18       100 °C   79 °C   1000 rpm\n         power off",o:[
   ["Watch the temperatures while a stress test runs",true,"You see the heat climb, and you see that the fan doesn't follow."],
   ["Feel the case with your hand",false,"The case can be cool while the CPU is at 100 °C."],
   ["Let the PC run idle overnight",false,"Without load, it never gets hot."],
   ["Take the graphics card out and play again",false,"It would stay cooler, but you wouldn't know why."]]},
  {m:5,q:"The CPU reaches 100 °C, and its fan doesn't speed up. What do you do?",r:"Heat sink clean, new paste, new fan\nFan speed    900 to 2100 rpm",o:[
   ["Clean it, renew the thermal paste, replace the fan",true,"All three belong together: air, contact and speed."],
   ["Turn off the thermal protection in the firmware settings",false,"Then the CPU breaks in place of shutting off."],
   ["Leave the side panel open",false,"It disturbs the airflow, lets in dust and hides the fault."],
   ["Limit the CPU to half its speed",false,"The customer paid for all of it. Repair the cooling."]]},
  {m:6,q:"How do you finish the job?",r:"60 minutes of stress test\nCPU 71 °C   GPU 70 °C   no shutdown",o:[
   ["Stress-test it for an hour and advise yearly cleaning",true,"It took half an hour to fail, so test for longer than that."],
   ["Start the game once and hand the PC back",false,"One minute proves nothing."],
   ["Overclock it a little, now that there's room for more heat",false,"Nobody asked for it, and it brings the heat back."],
   ["Close the ticket with the word \"dust\"",false,"The next technician should know about the fan and the temperatures."]]}],
 wrap:"A PC that turns off under load and starts again after a break is too hot. Measure it, bring back airflow and contact, then prove it with a test that lasts longer than the fault needed."},

{id:"k-isp",obj:"5.5",also:["2.6"],icon:"🌐",title:"The Whole Office Is Offline",
 story:"At 9:05 a.m., all 30 people in an office report that no website opens. The file server and the printers still work.",
 steps:[
  {m:1,q:"What do you do first?",r:"ping 192.168.1.1   reply, 1 ms   (router)\nping 8.8.8.8       request timed out\nping fs01          reply, 1 ms",o:[
   ["Ping the router, then an address on the internet",true,"Two pings show how far the connection reaches."],
   ["Restart all PCs",false,"30 PCs don't break in the same minute."],
   ["Restart the main switch",false,"The file server works, so the switch does too. You'd only cut off the rest."],
   ["Change the DNS server on one PC and try a website again",false,"Useful if only names fail. Find out whether addresses fail as well."]]},
  {m:2,q:"The router answers, but nothing beyond it does. Where is the fault?",r:"Theory: the modem, the line\nor the provider",o:[
   ["Between the router and the provider",true,"Everything up to the router works, for everyone."],
   ["In DNS",false,"8.8.8.8 is an address. No name was needed."],
   ["In the DHCP server",false,"Without addresses, the PCs couldn't reach the file server."],
   ["In the cables from the patch panel to the desks",false,"They carry the local traffic, and that works."]]},
  {m:3,q:"How do you test it?",r:"Modem     power green, online OFF\nLaptop    directly on the modem:\n          no internet",o:[
   ["Read the modem's lights and connect a laptop directly to it",true,"Now the router is out of the way. The fault is still there, so the router isn't the cause."],
   ["Reset the router to its factory settings",false,"You'd lose the configuration, and the modem still wouldn't be online."],
   ["Run a speed test",false,"There's no connection to measure."],
   ["Replace the cable between the switch and the file server",false,"The file server works."]]},
  {m:5,q:"A restart of the modem didn't help. What now?",r:"Provider: fiber cut at a building site\nTicket 88213, repair until 2 p.m.",o:[
   ["Call the provider and tell them what you've tested",true,"The line is their job. Your tests save the first ten minutes of the call."],
   ["Buy a new modem",false,"First ask whether the line is down. That costs one call."],
   ["Install new firmware on the router and restart it twice",false,"Even without the router, the laptop got no internet."],
   ["Wait until it comes back",false,"The provider may not know about it yet."]]},
  {m:5,q:"The repair will take until 2 p.m. What do you do for the users?",r:"Hotspot for 10 people, data limit watched\n1:40 p.m.  modem online, all tests OK",o:[
   ["Tell them the time, and set up a hotspot for urgent work",true,"An honest time and a way to go on. Test everything again when the line is back."],
   ["Tell them that it'll be back in ten minutes, to calm them",false,"You know that it won't. A broken promise costs more trust than bad news."],
   ["Say nothing until it works",false,"Thirty people will call you, one after the other."],
   ["Connect the office to the neighbor's Wi-Fi",false,"Not without permission, and not with company data."]]}],
 wrap:"The extent of a fault shows where it is: everyone, and only the internet, means the way out. Test step by step up to the modem, then hand the provider your results and keep the users informed."},

{id:"k-vm",obj:"4.1",also:["3.5"],icon:"🧊",title:"The VM That Won't Start",
 story:"A developer has installed a hypervisor on a new desktop. Every 64-bit virtual machine stops with the message: hardware virtualization is not available.",
 steps:[
  {m:1,q:"What do you check first?",r:"Task Manager > Performance > CPU\nCores             8\nVirtualization    Disabled",o:[
   ["Whether virtualization is turned on for the CPU",true,"The message talks about the hardware. Task Manager shows the answer."],
   ["Whether the hypervisor is the newest version",false,"The message is about the hardware. Look there first."],
   ["Whether the installation image was downloaded completely",false,"The VM doesn't even get as far as the image."],
   ["Whether the drive has enough space",false,"Then the message would name the drive."]]},
  {m:5,q:"The CPU can do it, but it's disabled. Where do you turn it on?",r:"UEFI > Advanced > CPU > SVM Mode: Enabled\nTask Manager: Virtualization: Enabled\nThe Ubuntu VM starts",o:[
   ["In the UEFI setup, as Intel VT-x or AMD-V",true,"AMD boards often call it SVM. Many PCs are delivered with it turned off."],
   ["In Windows, under Optional features",false,"Hyper-V itself is turned on there. It needs the CPU's support as well."],
   ["In the settings of the virtual machine, under Processor",false,"A VM can only use what the host offers."],
   ["In Device Manager, under Processors",false,"There's no such switch."]]},
  {m:2,q:"The VM runs, but now the whole PC is very slow. What's the cause?",evidence:"Host memory      16 GB\nVM 1 memory      14 GB\nHost CPU         12% busy\nHost disk        100% busy, page file 11 GB",r:"VM 1 set to 6 GB\nHost disk  4% busy, the PC reacts at once",o:[
   ["The VM takes nearly all of the host's memory",true,"Only 2 GB are left for Windows, so it uses the disk as memory. Leave enough for the host."],
   ["The VM needs more of the host's eight CPU cores",false,"The CPU has almost nothing to do. The disk is busy."],
   ["NAT slows the network down",false,"The whole PC is slow, not the network."],
   ["The virtual disk is too small",false,"Then the VM would complain, not the host."]]},
  {m:5,q:"Colleagues should reach the VM from their own PCs. Which network mode do you choose?",r:"VM address: 192.168.1.87, from the\noffice's DHCP server",o:[
   ["Bridged",true,"The VM gets its own address in the office network, like a real PC."],
   ["NAT",false,"The VM gets out, but nobody gets in without port forwarding."],
   ["Host-only",false,"Only this one PC could reach it."],
   ["Internal",false,"Only other VMs on the same PC could reach it."]]}],
 wrap:"Three questions for every VM: is virtualization on in the firmware, is there enough memory for host and guests together, and does the network mode fit the job?"},

{id:"k-display",obj:"5.3",also:["3.1"],icon:"🖥️",title:"The Second Monitor Shows Nothing",
 story:"A user connects a second monitor to the HDMI port of a new desktop. The monitor says: no signal. The first monitor works.",
 steps:[
  {m:1,q:"What do you check first?",r:"Monitor 1    DisplayPort, graphics card\nMonitor 2    HDMI, motherboard\nInput        HDMI 1, correct",o:[
   ["Which port the cable uses, and which input is chosen",true,"Two quick looks solve most cases of \"no signal\"."],
   ["Whether the graphics driver is new enough for two monitors",false,"The first monitor works with it. Look at the cables first."],
   ["Whether the monitor gets enough power",false,"It shows a message, so it has power."],
   ["Whether HDCP is turned on",false,"That matters for protected films, not for the desktop."]]},
  {m:2,q:"The cable is in the motherboard, and the CPU is an i5-14400F. Why is there no signal?",r:"F at the end = CPU without graphics",o:[
   ["The port needs graphics in the CPU, and this one has none",true,"Even with such a CPU, the port is often off as soon as a graphics card is installed."],
   ["Windows needs a restart before it finds a second HDMI monitor",false,"Windows finds a monitor while it's running. Here, the port itself is dead."],
   ["The HDMI cable is too long",false,"Two meters are no problem for HDMI."],
   ["The monitor needs its own driver",false,"A monitor shows a picture even without one."]]},
  {m:5,q:"On the graphics card, it works, but both monitors show the same. What do you do?",r:"Windows + P > Extend\nDisplay 2   1920 x 1080, native 2560 x 1440",o:[
   ["Change the display mode to Extend",true,"Windows + P is the quickest way. Duplicate is for presentations."],
   ["Turn off the first monitor in the firmware",false,"The firmware doesn't manage the desktop."],
   ["Swap the two cables",false,"Both monitors would still show the same."],
   ["Lower the refresh rate",false,"That changes how smooth it looks, not what's shown."]]},
  {m:5,q:"The text on the new monitor is blurry. What do you change?",r:"2560 x 1440, scaling 125%\nThe text is sharp, the user can read it",o:[
   ["Set the native resolution, then scale the text",true,"A flat panel is sharp only at its native resolution."],
   ["Raise the brightness",false,"That makes it brighter, not sharper."],
   ["Use a VGA cable, because it's made for monitors",false,"An analog signal would be worse."],
   ["Turn on Night light",false,"That only changes the colors."]]}],
 wrap:"No signal: check port and input first. Then the display mode, then the native resolution. CPUs with an F at the end have no graphics, so the ports on the board stay dark."}
];
