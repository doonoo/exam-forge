// On Call. Keep each ticket next to its follow-up. Append only to preserve saved question keys.

EXAM.cases.push({
  id:"call-mix", obj:"1.8", also:["4.3"], icon:"🎧",
  title:"Yesterday's Mix Is Gone",
  story:"A podcast editor on a Mac saved a shorter version over a finished episode. Both mixes are needed. Time Machine has been running and the project is on a backed-up local volume.",
  wrap:"Choose a recovery point based on when the content was correct. Preserve current work first and verify the recovered file in its real application.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What should you protect first?",
     evidence:"Current episode   18-minute edit, wanted\nMissing episode   31-minute edit, wanted\nProject folder    local and writable",
     o:[
       ["Save a separate verified copy of the short edit", true, "A restore may put a file back in its original location. Protect the needed current content first."],
       ["Replace the project folder with yesterday's copy", false, "That risks losing newer work, including the short edit."],
       ["Move the project into the Trash before restoring", false, "The current project is needed and there is no reason to remove it."],
     ]},
    {q:"Which tool should you open from the folder containing the episode?",
     evidence:"Source   local project folder\nBackup   mounted and recognized\nNeed     an earlier version of one file",
     o:[
       ["Time Machine", true, "You can browse backed-up versions for this folder and select a specific item."],
       ["Activity Monitor", false, "It displays running processes and resource use rather than historical files."],
       ["Disk Utility First Aid", false, "Checking a file system cannot reverse an intentional save over a file."],
     ]},
    {q:"Which snapshot is the best candidate?",
     evidence:"09:40   recording still incomplete\n10:05   producer approves long edit\n10:22   short edit replaces long edit\nBackups 09:30, 10:15, 10:30",
     o:[
       ["10:15", true, "The long edit was approved by then and the overwrite had yet to happen."],
       ["09:30", false, "The recording was incomplete at 09:40, so this is too early."],
       ["10:30", false, "The short edit had already replaced the long one."],
     ]},
    {q:"What evidence is sufficient to close this request?",
     evidence:"Restored file    31 min\nProtected copy   18 min\nContent check    pending editor review",
     o:[
       ["Play both edits and confirm the expected endings", true, "Duration is a useful clue, but the editor can verify content and label the two versions distinctly."],
       ["Confirm the backup disk has available space", false, "Capacity says nothing about either recovered mix."],
       ["Check the new file timestamp against today's date", false, "A timestamp cannot identify which ending the editor wanted."],
     ]},
  ]
});
EXAM.qs.push([
  "1.8", "A researcher deleted one folder from a Mac on Friday. Which recovery approach restores the latest complete copy with the least impact on unrelated work?",
  "12:00   final data saved\n12:30   successful Time Machine backup\n13:00   folder deleted\n14:00   other projects edited",
  "Restore just that folder from the 12:30 backup",
  ["Restore the whole volume to the 12:30 state", "Restore the folder from Thursday's backup", "Run a file system check on the current volume"],
  "The backup after the final save and before deletion contains the desired folder. Open the containing folder, browse to that point in Time Machine and select only the missing item. Verify its contents after restoration. Restoring at the smallest useful scope protects later changes elsewhere on the Mac and avoids unnecessary disruption.",
  [
    "A volume rollback would also affect the 14:00 changes.",
    "Thursday's copy lacks the final data saved on Friday.",
    "A routine file system check does not restore an intentionally deleted item."
  ]
]);

EXAM.cases.push({
  id:"call-roster", obj:"1.9", also:["2.7"], icon:"🐧",
  title:"The Roster That Opens for One Person",
  story:"A volunteer center uses a Linux workstation. The coordinator can read a schedule, but another member of the roster group cannot. Policy allows the group to read the file and only the owner to edit it.",
  wrap:"Interpret each permission class separately. For an existing file, a small symbolic change preserves the bits that were already correct.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which part of the listing applies to Lee?",
     evidence:"User   lee, groups staff and roster\nFile   -rw------- 1 jo roster rota.txt\nNo extended ACLs, parent path accessible",
     o:[
       ["The middle three permission bits", true, "Lee is in the file's group and is not its owner. The group field currently grants nothing."],
       ["The first three permission bits", false, "Those apply to the owner, Jo."],
       ["The final three permission bits", false, "Those apply to other users when neither owner nor group matches."],
     ]},
    {q:"Which change should the file owner make?",
     evidence:"Current     -rw-------\nWanted      -rw-r-----\nFile        rota.txt",
     o:[
       ["chmod g+r rota.txt", true, "Adding group read preserves the owner's existing access and leaves others unchanged."],
       ["chmod o+r rota.txt", false, "This adds read access for the other class and still leaves the group field empty."],
       ["chmod g+rw rota.txt", false, "The group would gain write access as well as read access."],
     ]},
    {q:"What numeric mode matches the approved result?",
     evidence:"Owner     read and write\nGroup     read\nOthers    none",
     o:[
       ["640", true, "Read contributes four and write contributes two. The three classes therefore give six, four and zero."],
       ["660", false, "The group would be able to write."],
       ["644", false, "Users outside the group would gain read access."],
     ]},
    {q:"Which test covers both the grant and its boundary?",
     evidence:"After change   -rw-r----- jo roster\nLee            ordinary group member\nSam            ordinary nonmember",
     o:[
       ["Confirm Lee can read only and Sam cannot read", true, "Test from the affected identities. Lee should be unable to modify the file and Sam should have no content access."],
       ["Confirm Jo can still read and write the file", false, "Jo already had those permissions and cannot demonstrate group behavior."],
       ["Confirm an administrator can print the entire file", false, "Elevated privileges can hide ordinary permission failures."],
     ]},
  ]
});
EXAM.qs.push([
  "1.9", "An artist can read other work in the same directory. Which single change lets the art group update this file while preserving all other ordinary permission bits?",
  "User   fran, member of art\nFile   -rw-r-----  kim art  proof.txt\nWanted -rw-rw----\nNo ACL or read-only mount",
  "chmod g+w proof.txt",
  ["chmod o+w proof.txt", "chmod g+x proof.txt", "chmod 664 proof.txt"],
  "The middle triplet belongs to the file's group. It already includes read access, so adding the group write bit changes exactly one permission. The owner retains read and write access, and the final triplet remains empty. An equivalent numeric mode under these conditions would be 660. Inspect the result and verify it as an ordinary group member.",
  [
    "That would affect users outside the owning group.",
    "Execute permission would not let the group edit the contents.",
    "The final 4 grants read access to others."
  ]
]);

EXAM.cases.push({
  id:"call-train", obj:"1.11", also:["4.1"], icon:"☁️",
  title:"A Slide Deck That Vanished on the Train",
  story:"A presenter saw a OneDrive deck in File Explorer at the office. On a train with no signal, its name was still visible, but it would not open. Back online, it opens again.",
  wrap:"A filename in a sync folder can represent a placeholder. Pick the files that must travel, wait for the download, then test them offline.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which status explains the missing contents?",
     evidence:"Slides.pptx    blue cloud\nAgenda.docx    solid green circle, white check\nBoth listed in the same synced folder",
     o:[
       ["The slides were online-only", true, "A cloud placeholder can be listed locally while the file contents still require a connection."],
       ["The slides were permanently deleted", false, "The same file opens again after reconnecting."],
       ["The agenda was still uploading", false, "Its status means it has been marked for local availability."],
     ]},
    {q:"Which action meets the travel requirement?",
     evidence:"Travel folder   600 MB\nFree disk       5 GB\nWhole library   87 GB",
     o:[
       ["Mark the travel folder Always keep on this device", true, "This requests local copies of the selected material, which fits the disk budget."],
       ["Select Free up space for the travel folder", false, "That removes downloaded content and leaves online placeholders."],
       ["Mark the entire library for offline use", false, "The library is far larger than available space."],
     ]},
    {q:"What is still missing before the presenter leaves?",
     evidence:"Slides.pptx    solid green circle, white check\nVideo.mp4      circular sync arrows\nDeck links to the separate video file",
     o:[
       ["Wait for the video to finish syncing", true, "The deck depends on that file. A downloaded presentation cannot supply an externally linked video by itself."],
       ["Send the presenter a sharing link to the video", false, "A web link does not guarantee that video bytes exist offline."],
       ["Pause sync and close the laptop", false, "Pausing can strand the dependency mid-transfer."],
     ]},
    {q:"Which test best represents the trip?",
     evidence:"Travel folder   all items kept locally\nNext meeting    disconnected laptop",
     o:[
       ["Go offline and run the slides through video playback", true, "A realistic rehearsal exercises the local files, links and player without silently fetching a missing item."],
       ["Open the deck in the online browser editor", false, "That uses the connectivity the traveler will lack."],
       ["Check that each filename appears in Explorer", false, "The filenames were already visible during the failure."],
     ]},
  ]
});
EXAM.qs.push([
  "1.11", "A trainer returns from a trip and needs disk space. Teammates must retain access to a fully synced OneDrive folder, and its names should remain visible locally. Which operation fits?",
  "Archive        12 GB, stored locally\nCloud copy     confirmed current\nFiles On-Demand enabled",
  "Select Free up space on the archive",
  ["Delete the archive in the synced folder", "Pause synchronization for the day", "Move the folder outside the sync root"],
  "Free up space removes the downloaded contents and keeps cloud placeholders in the synced folder. Users keep access to the cloud version, and opening an online-only file later downloads it again when connected. Check that changes have fully uploaded before reclaiming space, and keep any files needed during disconnected work available locally.",
  [
    "Deletion inside the synced folder can propagate to other users.",
    "Pausing does not remove the existing local data.",
    "Moving it out of the sync tree can remove the shared copy."
  ]
]);

EXAM.cases.push({
  id:"call-opening", obj:"1.4", also:["3.1"], icon:"⏳",
  title:"Three Minutes Before the First Customer",
  story:"A ticket desk PC reaches the Windows sign-in screen quickly. After sign-in, the clerk waits several minutes before the sales app responds. It runs normally for the rest of the day.",
  wrap:"Locate the slow phase before changing settings. Startup impact helps prioritize a test, but a repeatable comparison makes the case.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which view gives a starting list of apps launched when this user signs in?",
     evidence:"Power to sign-in     21 s\nSign-in to usable   184 s\nRest of day         normal",
     o:[
       ["Task Manager, Startup apps", true, "This shows user startup entries, their enabled state and measured impact."],
       ["Disk Management, volume list", false, "Partition layout does not identify which user applications launch at sign-in."],
       ["Device Manager, hidden devices", false, "This lists hardware and drivers rather than automatic app starts."],
     ]},
    {q:"Which entry is the best first candidate for an approved trial?",
     evidence:"Security agent     high     required\nPhoto importer     high     optional, new\nTicket launcher    low      required",
     o:[
       ["The optional photo importer", true, "Its installation coincides with the change, it has high measured impact, and policy permits a trial."],
       ["The required security agent", false, "The desk must retain protection. High impact alone does not prove the cause."],
       ["The required ticket launcher", false, "Removing the needed app changes what it means for the desk to be ready."],
     ]},
    {q:"How should the test be run?",
     evidence:"Change approval  disable one startup entry\nMeasure          same user, same sales app\nRollback         restore original startup state",
     o:[
       ["Disable the importer at startup and repeat sign-in", true, "This changes one variable and keeps the application installed for manual use."],
       ["Uninstall all optional applications before timing", false, "Multiple changes obscure the cause and exceed approval."],
       ["End the process after the desktop has settled", false, "That misses the actual sign-in period and leaves automatic launch enabled."],
     ]},
    {q:"Which conclusion fits the measured trial?",
     evidence:"Importer enabled     184 s, 179 s\nImporter disabled     33 s,  36 s\nManual photo import   works",
     o:[
       ["Keep automatic launch off and record the timings", true, "The repeated improvement supports the change and manual import remains available."],
       ["Replace the boot drive due to the earlier delay", false, "The system met the target after a software configuration change."],
       ["Report the photo application as unusable", false, "Only automatic launch was disabled. The manual test succeeded."],
     ]},
  ]
});
EXAM.qs.push([
  "1.4", "A workstation runs normally after sign-in, then becomes busy at exactly 14:00 even when nobody is present. Which Windows tool should you inspect for the configured trigger and action?",
  "13:59   normal\n14:00   inventory process starts\n14:09   inventory process exits\nRecurs each weekday",
  "Task Scheduler",
  ["Startup apps in Task Manager", "Device Manager", "Disk Management"],
  "A recurring weekday time is a clue to a schedule. In Task Scheduler, inspect the task's triggers, action, run history if enabled and account context. Match the recorded start time and executable before requesting a change. A process observed at a regular time is evidence to investigate, not permission to disable an organizational inventory job.",
  [
    "Startup apps describe programs launched at sign-in.",
    "Device Manager focuses on hardware and drivers.",
    "Disk Management displays storage layout and volumes."
  ]
]);

EXAM.cases.push({
  id:"call-folder", obj:"2.2", also:["1.7"], icon:"📂",
  title:"Reads at the Desk, Writes on the Server",
  story:"An editor can update a draft when signed in locally on a file server, but can only read the same file through its Windows network share. The same account is used in both tests.",
  wrap:"Evaluate the share and file system separately for a network request. A remote operation has to pass both checks.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What should you compare first?",
     evidence:"Open locally   read and edit\nOpen via SMB   read only\nSame draft, same identity",
     o:[
       ["Effective share and NTFS permissions", true, "The local path uses NTFS. The network path also passes the share permission check."],
       ["The user's display name and desktop theme", false, "Neither changes the token or the rights on the shared file."],
       ["The file's extension and default editor", false, "The identical file opens successfully in both places. The difference tracks the access path."],
     ]},
    {q:"What restricts the remote edit?",
     evidence:"Effective grants for Editors\nShare   Read\nNTFS    Modify\nNo other grants or denies",
     o:[
       ["The share allows reads only", true, "Modify on disk cannot make a write pass a read-only share check."],
       ["NTFS Modify omits writing to files", false, "Modify includes the ability to change file contents."],
       ["The two grants combine to grant Full Control", false, "These are separate checks. Combining them cannot elevate the user to Full Control."],
     ]},
    {q:"Which approved change gives editors the needed operations?",
     evidence:"Team needs   create, edit and remove drafts\nOther users  retain read-only access\nNTFS         Editors already have Modify",
     o:[
       ["Grant Editors Change on the share", true, "Change permits those operations through the share. NTFS still controls access to the underlying folder."],
       ["Grant all users Full Control on the share", false, "That widens access beyond the approved group and permissions."],
       ["Grant Editors Full Control on NTFS only", false, "The share would still prevent network writes."],
     ]},
    {q:"How should you validate both parts of the request?",
     evidence:"New SMB sessions ready\nTest accounts   one editor, one reader\nData            disposable sample only",
     o:[
       ["Test edits as the editor and a denied write as the reader", true, "Use the network path for both accounts and confirm the reader can still open the sample."],
       ["Edit locally as an administrator and check ownership", false, "This bypasses the share and uses the wrong account."],
       ["Ask both users whether they can see the folder", false, "Visibility does not demonstrate the required write boundary."],
     ]},
  ]
});
EXAM.qs.push([
  "2.2", "A department share was changed yesterday. What can a reviewer do through the network with this effective combination?",
  "Share permission   Change\nNTFS permission    Read\nOther grants       none\nDeny entries       none",
  "Open an existing document for reading",
  ["Save changes to an existing document", "Create a document in the folder", "Delete a document from the folder"],
  "The share permits several changes, but each operation must also be allowed by NTFS. Read access to the folder and documents permits opening the content. It does not include the rights needed to create, edit or delete. Diagnose effective rights using the actual user and path, especially when local and remote tests behave differently.",
  [
    "NTFS does not grant writing to the document.",
    "Creating a file requires additional directory permissions.",
    "The required file or parent deletion rights are absent."
  ]
]);

EXAM.cases.push({
  id:"call-draft", obj:"4.10", also:["4.1", "4.6"], icon:"📝",
  title:"A Fix That Exists Only in the Chat",
  story:"A support agent used an approved AI writing tool to draft a help article. It describes a setting nobody on the team can find. The article is still private.",
  wrap:"Treat generated instructions as a draft. Minimize input data, verify the actual product version and publish only steps that someone has reproduced.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What can be supplied under this policy for a second draft?",
     evidence:"Allowed     sanitized product details\nProhibited  personal data and ticket attachments\nTicket      email, device ID, error text",
     o:[
       ["A generic symptom and product version", true, "The model can work with the relevant behavior and version after identifying details have been removed."],
       ["A screenshot with just the person's name blurred", false, "The remaining email and device identifier are still outside policy."],
       ["The original ticket in a private chat thread", false, "The tool's approval does not override the restrictions on input data."],
     ]},
    {q:"What should the reviewer do about the missing menu?",
     evidence:"Draft     select Smart Repair under Tools\nProduct   installed edition 6.2\nCitation  no matching article found",
     o:[
       ["Check the versioned manual and a test installation", true, "Confirm both edition and version. A fluent explanation can describe a setting that does not exist."],
       ["Request three more answers and take the majority", false, "Several outputs may reproduce the same inaccurate suggestion."],
       ["Publish the paragraph with a lower confidence label", false, "An unverified step can still waste time or misdirect a reader."],
     ]},
    {q:"Which limitation best explains this output?",
     evidence:"Vendor confirms the command never existed\nTool supplied a detailed but fictitious menu path",
     o:[
       ["A hallucination", true, "A plausible invented feature is an example of a hallucination."],
       ["A quota limit", false, "A usage cap can prevent more requests but does not explain a fabricated command."],
       ["A role-based restriction", false, "The vendor ruled out the feature itself, including for administrators."],
     ]},
    {q:"Which version is ready for publication?",
     evidence:"Verified workaround   refresh catalog, then reopen\nTest device           same edition and build\nReviewer              reproduced recovery",
     o:[
       ["A sanitized, versioned procedure with test results", true, "The reader can check applicability and recognize success. The reviewer can trace where the advice came from."],
       ["The model's original wording with the bad menu renamed", false, "A changed label still leaves the underlying invented procedure."],
       ["An unedited transcript including the internal ticket", false, "That violates the handling rule and includes failed suggestions."],
     ]},
  ]
});
EXAM.qs.push([
  "4.10", "A support team wants an AI tool to summarize recurring requests. Which process respects the policy while preserving an accuracy check?",
  "Permitted   approved internal tool, cleaned text\nRestricted  customer identifiers and raw logs\nRequired    human verification before distribution",
  "Remove identifiers, summarize approved excerpts and check the draft",
  ["Upload the raw logs internally and redact the resulting summary", "Submit anonymized notes to a public service and review its response", "Use approved excerpts and publish after a second generation agrees"],
  "Data handling applies to the material entering a tool as well as to the result. Select the minimum approved text and remove identifying details before submitting it. Then compare each reported pattern against the underlying tickets, looking for omitted exceptions and invented details. A human reviewer should approve the final distribution according to the stated policy.",
  [
    "Redaction after processing is too late for this input restriction.",
    "The public service is outside the approved environment.",
    "A repeated model answer does not meet the human review requirement."
  ]
]);
