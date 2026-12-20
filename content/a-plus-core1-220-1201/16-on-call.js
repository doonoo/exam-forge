// On Call. Keep each ticket next to its follow-up. Append only to preserve saved question keys.

EXAM.cases.push({
  id:"call-wall", obj:"2.8", also:["3.2", "5.5"], icon:"🔎",
  title:"The Jack Behind the Bookcase",
  story:"A reading room needs a wired desk. The wall plate has two labels and neither matches the panel directory. The copper cables are disconnected from active equipment. A new panel is ready for the identified run.",
  wrap:"A toner locates a cable. A wire map checks conductor connections. An end-to-end test confirms service. Each answers a different question.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"How can you identify the far end of this unpowered cable among forty unlabeled runs?",
     evidence:"Desk     plate R14 or R41\nCloset   loose cables, no switch links\nTools    basic copper kit",
     o:[
       ["Use a tone generator and inductive probe", true, "Apply a traceable signal at the jack and locate it in the closet with the probe."],
       ["Plug a loopback adapter into the desk NIC", false, "A local loopback tests a port but does not identify the remote cable."],
       ["Use a punchdown tool on the suspected panel port", false, "That changes the termination before you have identified the run."],
     ]},
    {q:"Which test distinguishes the two candidates electrically?",
     evidence:"Strongest tone   cable 18\nFainter tone     cable 19 beside it\nBoth runs        disconnected",
     o:[
       ["Place a wire-map remote at the desk and test each run", true, "The remote completes the test path through the actual cable. A tone may couple into its neighbor."],
       ["Assign the louder trace to the desk immediately", false, "The louder lead is promising, but the next cable also carries a tone."],
       ["Measure the desk's wireless signal at each cable", false, "Wireless signal does not identify a copper termination."],
     ]},
    {q:"What result should the ticket record?",
     evidence:"Cable 18 remote found\nPins 1 2 3 4 5 6 7 8\nFar  1 2 3 4 5 6 - 8\nCable 19 no remote",
     o:[
       ["An open on conductor 7 of cable 18", true, "One pin has no continuity to the far end. Inspect its terminations and the run."],
       ["A reversal of conductors 7 and 8", false, "A reversal would return both conductors in opposite positions."],
       ["A short between conductors 6 and 7", false, "The tester reports a missing path rather than a connection between two pins."],
     ]},
    {q:"The run is now terminated and patched to the assigned switch. Which closeout is most complete?",
     evidence:"Retest   pins 1 through 8 map correctly\nTarget   wired access to library catalog",
     o:[
       ["Test a catalog lookup and label both ends", true, "The wire map confirms continuity. The service test validates the desk and the labels prevent a repeat."],
       ["Label the closet and certify gigabit performance from the wire map", false, "Simple continuity alone cannot certify high-frequency performance."],
       ["Repeat the trace and leave both original labels", false, "Another tone cannot prove service and leaves the misleading directory in place."],
     ]},
  ]
});
EXAM.qs.push([
  "2.8", "A new copper run has perfect pin-to-pin continuity but performs poorly. A better tester flags conductors that should be twisted together. What defect does the evidence indicate?",
  "Expected pairs   1/2  3/6  4/5  7/8\nPhysical pairs   1/2  3/5  4/6  7/8\nContinuity       straight through",
  "A split pair at both terminations",
  ["An open conductor on the receive pair", "A reversed pair at one termination", "A short between two conductors"],
  "A continuity check follows each numbered pin to the other end. It can pass when the same incorrect pair grouping is repeated at both ends. The physical twists are what help reject interference, so separating a signal across different twisted pairs can degrade performance even with perfect continuity. Re-terminate to the approved wiring scheme and retest.",
  [
    "An open interrupts the connection on at least one pin.",
    "A reversal changes the order seen at the far end.",
    "A short connects conductors that should remain separate."
  ]
]);

EXAM.cases.push({
  id:"call-dock", obj:"1.2", also:["3.2", "5.3"], icon:"🔌",
  title:"The Traveling Presenter's Dock",
  story:"A presenter borrowed a USB-C dock. The keyboard and mouse work through it, but the projector reports no signal. The dock uses native DisplayPort Alt Mode for video.",
  wrap:"The connector tells you what fits. The host, cable and accessory must also support the signal the user wants.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which test isolates the projector and its input cable from the borrowed dock?",
     evidence:"Dock to projector   HDMI\nLaptop              built-in HDMI available\nProjector           HDMI 1 selected",
     o:[
       ["Connect the same HDMI lead directly to the laptop", true, "This keeps the projector and its cable while bypassing the USB-C path."],
       ["Change the dock, HDMI cable and projector together", false, "A working result would leave three possible explanations."],
       ["Connect a second mouse to the dock", false, "The first mouse has already verified basic USB data."],
     ]},
    {q:"Which difference matters after the direct HDMI test works?",
     evidence:"Laptop manual\nLeft USB-C    data and charging\nRight USB-C   data, charging, DP Alt Mode\nDock cable    currently on left",
     o:[
       ["Only the right port supplies the dock's video signal", true, "Identical sockets can support different optional features. The dock needs a DisplayPort signal from its host."],
       ["Both ports must provide video because both charge", false, "Charging capability does not establish support for video."],
       ["The dock needs an external keyboard before video starts", false, "The dock already passes keyboard input, and that is independent of the video path."],
     ]},
    {q:"Why does the right port still produce no image?",
     evidence:"Cable tag   USB 2.0 data and charging only\nDock guide  use supplied full-featured cable\nDirect HDMI still works",
     o:[
       ["The borrowed lead lacks the required video lanes", true, "A basic data and charging lead can carry mouse traffic without carrying the high-speed signals used for video."],
       ["The HDMI input needs a different network address", false, "This is a wired video input. It does not use IP for the image."],
       ["The dock must be paired in Bluetooth settings", false, "This dock communicates through its physical USB-C connection."],
     ]},
    {q:"What should be checked before handing the kit back?",
     evidence:"Right port plus supplied lead   image present\nPresenter needs slides and private notes",
     o:[
       ["Run a sample presentation in extended mode", true, "Confirm the audience sees slides and the laptop shows private notes. Tag the working port and cable for reuse."],
       ["Duplicate both displays and verify identical content", false, "A mirrored desktop cannot provide the separate presenter view requested."],
       ["Show a test slide using the built-in HDMI connection", false, "The presenter needs the dock to work, so test the final setup."],
     ]},
  ]
});
EXAM.qs.push([
  "1.2", "A design team wants to buy a dock for an existing laptop. Which model meets every requirement using one connection to the computer?",
  "Host   USB-C with DP Alt Mode and 65 W charging\nNeeds  65 W delivered to host, wired LAN, HDMI\nPolicy no additional display driver",
  "Native DP dock, HDMI, Ethernet, 90 W to host",
  ["USB graphics dock, HDMI, Ethernet, driver required", "Native DP dock, HDMI, Ethernet, 45 W to host", "Native DP dock, HDMI, Wi-Fi, 90 W to host"],
  "Check the complete path from the computer to each peripheral. The laptop can provide native video, so the dock can convert it to HDMI without a separate USB graphics driver. Wired networking requires Ethernet. A compatible power source rated for up to 90 W can negotiate the 65 W the host needs. Compare delivered host power with the requirement, since a dock may reserve power for itself.",
  [
    "The graphics driver conflicts with the deployment policy.",
    "The host would receive less than the required 65 W.",
    "A wireless connection does not supply the requested wired port."
  ]
]);

EXAM.cases.push({
  id:"call-tray", obj:"3.7", also:["5.6"], icon:"🖨️",
  title:"A Pay Slip in the Output Tray",
  story:"A small office shares one multifunction printer. A confidential job printed before its owner reached the device. The office wants people to collect their own documents without buying hardware.",
  wrap:"Check when output becomes physical and who can release it. Network access and an audit trail serve different purposes from holding a job.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which requirement addresses the exposure directly?",
     evidence:"Queue access   employees only\nOutput tray    public hallway\nRelease mode   immediate",
     o:[
       ["Hold each sensitive job until its owner is present", true, "The risk is a printed sheet sitting unattended. A held job postpones output until collection."],
       ["Record the submitting account in the print log", false, "Logs can establish who sent a job, but the sheet still prints immediately."],
       ["Restrict the queue to office employees", false, "That restriction already exists and does not protect the tray."],
     ]},
    {q:"Which available driver option meets the requirement?",
     evidence:"Printer capabilities\nPersonal job with per-job PIN\nProof and hold\nOrdinary stored job, no authentication",
     o:[
       ["Personal job with a private PIN", true, "The owner must enter the job's code at the panel before printing."],
       ["Proof and hold with one sample copy", false, "The sample would appear before collection, exposing the first copy."],
       ["Ordinary stored job in the shared list", false, "Any person using the panel could release that unauthenticated job."],
     ]},
    {q:"The PIN option appears on one workstation only. What should you compare first?",
     evidence:"PC A    manufacturer driver, job storage enabled\nPC B    generic class driver\nDevice  same printer and queue destination",
     o:[
       ["The drivers and enabled device features", true, "A generic driver may expose fewer finishing and security controls. Match the approved working configuration."],
       ["The toner levels reported by each workstation", false, "Supplies affect output quality, not whether a driver offers a private job mode."],
       ["The default paper orientation on the device", false, "Page rotation cannot add a job storage feature to a driver."],
     ]},
    {q:"Which acceptance test demonstrates the intended protection?",
     evidence:"Test job   synthetic payroll page\nPolicy     no sheet before authorization",
     o:[
       ["Try a wrong PIN, then the right one, and count copies", true, "The negative test checks that output stays locked. The positive test confirms authorized release produces exactly one copy."],
       ["Print one ordinary test page from each PC", false, "That proves connectivity but bypasses the hold feature."],
       ["Review the completed jobs list after a successful PIN", false, "The list cannot establish whether a page came out before release."],
     ]},
  ]
});
EXAM.qs.push([
  "3.7", "A clinic needs one copy of a training booklet for inspection before releasing the remaining copies of the same job. Which available print mode meets the requirement?",
  "Copies requested    60\nContent             public training material\nBefore approval     print exactly 1\nAfter approval      print remaining 59",
  "Proof and hold",
  ["Private printing with a PIN", "Immediate collated printing", "Store only for later printing"],
  "Proof and hold prints one sample and retains the rest of the job until approval. That lets the operator inspect duplex alignment, orientation and finishing before spending paper on the entire run. Confirm the selected model counts the sample toward the requested total. This workflow is useful for quality review when the content can safely appear in the output tray.",
  [
    "This holds the entire job for an authorized release.",
    "Collation controls ordering and does not pause the run for review.",
    "Store-only mode does not automatically produce the sample."
  ]
]);

EXAM.cases.push({
  id:"call-slot", obj:"3.4", also:["3.5", "5.2"], icon:"💾",
  title:"The Invisible Upgrade",
  story:"A repair shop has added an M.2 drive to a photo workstation. It fits the socket and is secured correctly. The existing boot drive works, but the new drive is absent from the firmware storage inventory.",
  wrap:"Check form factor, length, electrical interface and supported protocol separately. Confirm the correct disk before any operation that writes to it.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which check comes before partitioning?",
     evidence:"Original drive   visible in firmware and OS\nNew drive        missing in both\nBoot             normal",
     o:[
       ["Compare the module label with the slot specifications", true, "The platform has yet to enumerate the device. Check compatibility before choosing an OS tool."],
       ["Assign a new Windows drive letter", false, "A drive letter requires a volume on a disk the system can see."],
       ["Move the new disk to the top of the boot order", false, "Boot priority cannot make an unrecognized data disk appear."],
     ]},
    {q:"Which mismatch explains the result?",
     evidence:"Installed    M.2 2280 SATA, B+M key\nSocket 2     2280, PCIe NVMe only\nBoard guide  SATA signaling unavailable here",
     o:[
       ["The module needs a SATA interface", true, "The socket and length can fit while the required storage interface is absent."],
       ["The module is physically too long", false, "Both specifications support the same 2280 dimensions."],
       ["The slot needs a different file system", false, "The firmware can identify a compatible drive before a file system exists."],
     ]},
    {q:"Which stocked part meets the second socket's requirements?",
     evidence:"Socket 2     PCIe NVMe, M key\nMount        2280 only\nOther bays   occupied",
     o:[
       ["M.2 2280 M-key NVMe SSD", true, "It matches the protocol, connector key and mounting position."],
       ["M.2 2242 M-key NVMe SSD", false, "The protocol matches, but there is no approved 42 mm mounting point."],
       ["M.2 2280 B+M-key SATA SSD", false, "It still requires electrical support the socket lacks."],
     ]},
    {q:"What should happen before preparing the replacement for use?",
     evidence:"Firmware inventory\nNVMe 0   1 TB    serial ending 1220\nNVMe 1   1 TB    serial ending 2934\nWork order       new blank drive ends 2934",
     o:[
       ["Match the serial and confirm the new disk is blank", true, "Capacity alone cannot distinguish the two drives. Verify identity and intended use before writing anything."],
       ["Select the first 1 TB disk in the OS list", false, "The existing boot drive is also 1 TB and enumeration order can vary."],
       ["Select whichever drive currently has a letter", false, "The boot volume likely already has a letter. A new blank disk usually does not."],
     ]},
  ]
});
EXAM.qs.push([
  "3.4", "A technician has two unused modules and two empty sockets. Which installation makes both drives usable according to the board manual?",
  "Module P   2280 SATA, B+M key\nModule Q   2280 PCIe NVMe, M key\nSocket A   accepts either listed module\nSocket B   accepts only 2280 PCIe NVMe\nNo shared lanes or disabled ports",
  "Install P in A and Q in B",
  ["Install Q in A and P in B", "Install P in B and leave A empty", "Install Q in B and retire module P"],
  "Start with the most restrictive socket. Only Q can use socket B, leaving the dual-interface socket A for P. M.2 describes a physical format, and the length code describes dimensions. Neither by itself guarantees that the board implements the module's interface. Here the manual explicitly confirms the necessary compatibility for both drives.",
  [
    "P needs SATA signaling that B does not provide.",
    "P cannot operate in B, and Q would be left unused.",
    "A supports P, so both drives can be installed."
  ]
]);

EXAM.cases.push({
  id:"call-marquee", obj:"3.1", also:["5.3"], icon:"🖥️",
  title:"Fuzzy Text at the Welcome Desk",
  story:"The welcome desk now has a larger LCD. The receptionist says letters look soft after a coworker enlarged them. A screenshot looks sharp on a second machine.",
  wrap:"Separate the pixel grid, the size of desktop elements and the frequency of updates. Change one setting at a time and test with the person who uses the screen.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What is the most useful first comparison?",
     evidence:"Panel specification  2560 × 1440\nCurrent desktop      1600 × 900\nRefresh              stable 60 Hz",
     o:[
       ["Compare the active resolution with the native grid", true, "Scaling a smaller desktop across a fixed LCD grid can soften letter edges."],
       ["Compare the display's color gamut with the brochure", false, "Gamut affects which colors can be shown, not how this grid maps text."],
       ["Compare audio output devices on the two machines", false, "Audio routing cannot change the number of desktop pixels."],
     ]},
    {q:"Which change tests the leading explanation?",
     evidence:"OS recommended mode   2560 × 1440\nCable supports        2560 × 1440 at 60 Hz",
     o:[
       ["Select 2560 × 1440 and keep 60 Hz", true, "Using the panel's native dimensions removes the need to stretch a lower-resolution image."],
       ["Select 1920 × 1080 and keep 60 Hz", false, "The display would still interpolate a smaller image."],
       ["Keep 1600 × 900 and reduce to 30 Hz", false, "That alters movement cadence while keeping the mismatched grid."],
     ]},
    {q:"The text is crisp now, but too small. What should you adjust?",
     evidence:"Resolution    native\nOS scale      100%\nApplication   supports high-DPI scaling",
     o:[
       ["Increase the operating system's display scale", true, "A scale setting can enlarge the interface while retaining the native pixel grid."],
       ["Lower the resolution by one more step", false, "That brings the interpolation problem back."],
       ["Increase the screen's refresh rate", false, "Refresh rate changes update frequency rather than text size."],
     ]},
    {q:"What is the strongest closeout check?",
     evidence:"New settings   2560 × 1440, 125%\nDaily task     check visitors into a kiosk app",
     o:[
       ["Have the receptionist read and complete a test form", true, "Real application text and controls reveal clipping or scaling problems a settings panel can miss."],
       ["Confirm the monitor displays a solid color evenly", false, "This checks panel uniformity but skips the actual readability issue."],
       ["Measure the refresh rate with a video clip", false, "Motion smoothness was never the reported symptom."],
     ]},
  ]
});
EXAM.qs.push([
  "3.1", "Two displays have the same aspect ratio and diagonal. Which specification explains why one can show finer static detail from an image at native size?",
  "Panel A  27 in   1920 × 1080   144 Hz\nPanel B  27 in   3840 × 2160    60 Hz\nBoth     same color gamut and brightness",
  "Higher pixel density on B",
  ["Higher refresh rate on A", "A wider color gamut on B", "A larger physical area on A"],
  "Panel B fits twice as many pixels along each dimension into the same physical size. That doubles the linear pixel density and gives four times the total pixel count. With suitable source detail and a native-resolution signal, it can resolve finer spatial features. Refresh rate describes how frequently the image can change over time.",
  [
    "Faster updates can improve motion but do not add spatial detail.",
    "The table specifies equal gamuts.",
    "The equal diagonal and aspect ratio give the same screen area."
  ]
]);

EXAM.cases.push({
  id:"call-dispatch", obj:"1.3", also:["5.4"], icon:"📱",
  title:"Deliveries That Appear Back at the Depot",
  story:"Couriers use a managed iPhone app to report deliveries. Today's records appeared only when one driver returned to depot Wi-Fi. The phone stayed online during the route.",
  wrap:"A working cellular connection does not guarantee that every app may use it. Confirm permission, data limits and successful server receipt.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What should support check before asking the driver to reinstall?",
     evidence:"Dispatch app   6 pending when off Wi-Fi\nBrowser        loads new pages over cellular\nOther drivers  delivering normally",
     o:[
       ["Inspect cellular access for the dispatch app", true, "The connection works for another app. Check what is permitted for this one while its pending records are intact."],
       ["Remove the app and reload the managed profile", false, "Removal may discard pending work before you know why it is waiting."],
       ["Request a carrier replacement for the SIM", false, "The same SIM is currently providing working cellular service."],
     ]},
    {q:"Which setting explains the location pattern?",
     evidence:"Cellular data       on\nBrowser             on\nDispatch            off\nDispatch sync       automatic",
     o:[
       ["Dispatch can currently transfer only over Wi-Fi", true, "The device-wide switch permits cellular use, but the app-specific switch blocks it for Dispatch."],
       ["The phone has lost its cellular subscription", false, "Active browser transfers contradict a total loss of service."],
       ["The server accepts traffic only from the depot", false, "Other drivers are completing uploads off site. The local setting explains this phone."],
     ]},
    {q:"Which action fits the approved mobile policy?",
     evidence:"Dispatch data allowed on company plan\nPhoto backup restricted to Wi-Fi\nChange limited to this app",
     o:[
       ["Enable cellular access for Dispatch only", true, "This restores the authorized workflow and keeps high-volume photo backup on Wi-Fi."],
       ["Enable cellular access for every business app", false, "This exceeds the change scope and may consume the shared allowance."],
       ["Disable automatic sync in Dispatch", false, "That would make the workflow less automatic without granting cellular access."],
     ]},
    {q:"How should the technician verify the repair?",
     evidence:"Depot queue    now empty\nTest order     DEMO-8\nGoal           exactly one immediate receipt",
     o:[
       ["Send DEMO-8 over cellular and verify it once on the server", true, "A server acknowledgment for the correct order demonstrates delivery and checks for a duplicate."],
       ["Submit DEMO-8 on depot Wi-Fi and check the app", false, "Wi-Fi was already the working path."],
       ["Open a fresh web page with Wi-Fi disabled", false, "This only repeats the browser test that passed initially."],
     ]},
  ]
});
EXAM.qs.push([
  "1.3", "A field team wants urgent updates on the road without exceeding its remaining monthly mobile allowance. Which configuration satisfies both constraints?",
  "Remaining allowance  300 MB\nUrgent forms          40 MB total\nTraining videos      900 MB total\nApps                 independently configurable",
  "Allow forms on cellular and keep videos on Wi-Fi",
  ["Permit both apps to refresh over cellular", "Permit only training videos on cellular", "Limit both apps to the office wireless network"],
  "The forms require far less data than the remaining allowance and have a time-sensitive delivery requirement. Restricting the video app to Wi-Fi keeps its much larger transfer off the mobile plan. Check that mobile sync is actually enabled inside the forms app as well as in the operating system, then monitor the resulting usage.",
  [
    "The combined transfer exceeds the remaining allowance.",
    "The video transfer alone is too large and urgent forms would wait.",
    "The urgent updates would be delayed until a Wi-Fi connection became available."
  ]
]);
