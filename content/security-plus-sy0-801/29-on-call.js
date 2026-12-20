// On Call. Keep each ticket next to its follow-up. Append only to preserve saved question keys.

EXAM.cases.push({
  id:"call-transfer", obj:"4.5", also:["1.1"], icon:"🪪",
  title:"Two Jobs, One Account",
  story:"An employee moved from purchasing to accounts payable. An access review shows they can still create vendors and approve payments. Policy separates those duties and the transfer is final.",
  wrap:"A role change calls for removal as well as provisioning. Trace inherited grants and retest the combination of actions that made the access risky.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which records establish what the employee should be able to do?",
     evidence:"HR event         permanent transfer, effective Monday\nOld department   Purchasing\nNew department   Accounts payable",
     o:[
       ["The role matrix and transfer record", true, "The role matrix defines authorized duties. The transfer record tells you which row applies now."],
       ["A list of successful sign-ins this month", false, "Authentication history proves use of an identity, not authority to perform each action."],
       ["Last quarter's completed access review", false, "That review predates the job change and may have been correct at the time."],
     ]},
    {q:"Where does the conflicting permission originate?",
     evidence:"Effective access report\nCreate vendor    Buyers via Purchasing-Team\nApprove payment  Payables via AP-Team\nDirect grants    none",
     o:[
       ["The retained Purchasing-Team membership", true, "The old parent group still confers the Buyers role. Direct assignments alone would miss this path."],
       ["The new AP-Team membership", false, "The payment role is required for the new assignment. It does not confer vendor creation."],
       ["A direct grant to the employee's account", false, "The report explicitly shows that both permissions are inherited."],
     ]},
    {q:"Which approved action restores separation while keeping the employee productive?",
     evidence:"Purchasing-Team no longer required\nAP-Team         approved\nBuyers role     required for remaining buyers",
     o:[
       ["Remove this user from Purchasing-Team", true, "This removes the obsolete source while preserving the valid role and other buyers' access."],
       ["Remove vendor creation from the shared Buyers role", false, "That would disrupt the remaining purchasing staff."],
       ["Require an extra authentication factor for payments", false, "Stronger sign-in checks leave both conflicting permissions with one person."],
     ]},
    {q:"Which test demonstrates a successful correction?",
     evidence:"Test environment with refreshed membership\nSample vendor and test payment ready",
     o:[
       ["Verify creation fails and approval works", true, "This checks both the prohibited action and the retained job function under the updated identity."],
       ["Verify sign-in with the team’s MFA policy", false, "A successful sign-in says nothing about the resulting permissions."],
       ["Confirm that Purchasing-Team still exists", false, "Group existence does not establish this employee's effective access."],
     ]},
  ]
});
EXAM.qs.push([
  "4.5", "A temporary employee retained permissions after moving through three teams. Which recurring control best detects these accumulated entitlements?",
  "Role history     shipping → returns → scheduling\nCurrent access   all three applications\nCurrent need     scheduling only",
  "Have application owners recertify effective access",
  ["Shorten the lifetime of interactive login sessions", "Increase the minimum password length for movers", "Centralize successful sign-in events in a dashboard"],
  "An access review compares what each identity can do with the duties it currently performs. Owners should inspect both direct and inherited assignments, remove obsolete access and retain evidence of the decision. A review triggered by each role change can catch excess privileges sooner, while a periodic review catches missed transfers. Shorter sessions and stronger credentials improve other aspects of identity management but leave those authorizations attached to the account.",
  [
    "A new session can still inherit all three grants.",
    "Password requirements do not remove application assignments.",
    "An unused entitlement can remain invisible in sign-in records."
  ]
]);

EXAM.cases.push({
  id:"call-counts", obj:"3.3", also:["5.1"], icon:"📋",
  title:"The Report With One Person in It",
  story:"A training provider wants to share attendance totals with a sponsor. Names were removed from the draft, but the sponsor knows the staff and shift rosters at each site. The approved purpose requires regional totals only.",
  wrap:"Think about what a recipient can infer using information they already have. Share the least detailed result that answers the approved question.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which row creates the clearest risk of singling someone out?",
     evidence:"Site    Shift    Attendees\nNorth   day      48\nWest    night     1\nWest night shift has only one employee.\nSouth   day      51",
     o:[
       ["West on the night shift", true, "A unique worker on a known shift could be linked to attendance even without a name in the file."],
       ["North on the day shift", false, "The row covers many people. The clearest direct singling-out risk is the much smaller group."],
       ["South on the day shift", false, "This is the largest group and offers no unique combination in the table."],
     ]},
    {q:"What should be shared under the approved purpose?",
     evidence:"Sponsor request    total per region\nAll three sites    Central region\nNo row-level data requested",
     o:[
       ["One Central total of 100", true, "Regional aggregation answers the request and drops the unnecessary site and shift breakdown."],
       ["A row per person with a stable random ID", false, "Individual records introduce linkability that the sponsor does not need."],
       ["A site table with the shift column removed", false, "The West count would still isolate one attendee."],
     ]},
    {q:"What is wrong with the proposed alternative?",
     evidence:"Proposed release\nCentral 100   North 48   South 51\nWest    suppressed",
     o:[
       ["The missing count can be recovered by subtraction", true, "The visible numbers leave just one possible value for West. Suppressing a single cell is insufficient here."],
       ["The regional total is mathematically inconsistent", false, "The three sites really do add up to 100."],
       ["The missing count needs an individual tracking code", false, "Adding an identifier would not prevent inference from the totals."],
     ]},
    {q:"Which review should happen before release?",
     evidence:"Owner requires review against earlier releases\nPrior reports may contain overlapping totals",
     o:[
       ["Test for disclosure across reports", true, "Even an aggregate can reveal details when combined with other tables. Document the release decision."],
       ["Confirm the export contains no name column", false, "Names were absent from the original risky draft too."],
       ["Verify the file is encrypted in transit", false, "Transport protection does not limit what an authorized recipient can infer."],
     ]},
  ]
});
EXAM.qs.push([
  "3.3", "A service desk needs to join repeat requests for trend analysis. A separate controlled service must still be able to reconnect a record to the requester. Which design best meets both needs?",
  "Analysts   need stable links across tickets\nNames      excluded from analytics\nOwner      authorized to recover identity",
  "Use random tokens with a protected lookup service",
  ["Generate unrelated random values for every ticket", "Publish reversible name mappings beside the report", "Replace all requesters with the same generic label"],
  "Consistent tokens let analysts link records for the same person without seeing the original identifier. The mapping must be held separately, protected and available only to authorized roles. This is pseudonymization because a controlled path back to the identity remains. Treat the resulting records as sensitive and check for identifying combinations in the remaining fields. A design that removes every link would prevent the requested repeat-contact analysis.",
  [
    "A new unrelated value per ticket breaks cross-ticket linkage.",
    "Supplying the lookup table to analysts defeats the separation requirement.",
    "A single shared value merges unrelated people into one group."
  ]
]);

EXAM.cases.push({
  id:"call-rehearsal", obj:"3.4", also:["5.2"], icon:"⏱️",
  title:"Green Backups, Missed Target",
  story:"A booking service rehearsed a site outage. Staff restored a usable copy of the database and declared success. The service owner wants both recovery commitments evaluated.",
  wrap:"Time the complete service interruption and measure the age of the recovered data separately. Record each objective with its own evidence.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which event ends the outage under this agreement?",
     evidence:"10:00   outage begins\n10:21   database starts\n10:34   staff can complete bookings\nService definition   successful booking",
     o:[
       ["The booking at 10:34", true, "The business operation defines recovery. Starting one component is an intermediate milestone."],
       ["The database startup at 10:21", false, "Other dependencies still prevented staff from booking."],
       ["The time the last backup completed", false, "That describes the available data, not when service resumed."],
     ]},
    {q:"How did the exercise perform against its time target?",
     evidence:"Interruption   10:00 to 10:34\nRTO            45 minutes",
     o:[
       ["Met with 11 minutes to spare", true, "The interruption lasted 34 minutes. Subtracting from the target leaves 11 minutes."],
       ["Missed by 11 minutes", false, "The actual outage is shorter than the permitted interval."],
       ["Met with 24 minutes to spare", false, "That calculation stops at database startup instead of service recovery."],
     ]},
    {q:"What is the data recovery result?",
     evidence:"Outage starts                 10:00\nLast restored transaction     09:38\nRPO                           15 minutes\nTransactions continued until the outage",
     o:[
       ["Missed by 7 minutes", true, "The restored data is 22 minutes behind the outage. That exceeds the tolerance by seven minutes."],
       ["Met with 7 minutes to spare", false, "A 22-minute gap is greater than the 15-minute allowance."],
       ["Missed by 41 minutes", false, "That includes time spent restoring service after the outage began."],
     ]},
    {q:"Which improvement addresses the failed objective most directly?",
     evidence:"RTO met, RPO missed\nRestore team already meets its runbook times",
     o:[
       ["Capture changes more often and retest recovery", true, "More frequent recoverable points can reduce lost work. Confirm the new process can actually restore them."],
       ["Provision a faster administrative workstation", false, "Faster tools during restoration do not bring back transactions absent from the copy."],
       ["Add technicians to the service restart shift", false, "A faster restart targets downtime rather than the earlier data gap."],
     ]},
  ]
});
EXAM.qs.push([
  "3.4", "A file service has two recovery commitments. Which assessment of the exercise is correct?",
  "Interruption         14:20\nRestored data as of  14:12\nService usable       15:05\nRPO 10 min           RTO 30 min",
  "RPO met, RTO missed",
  ["RPO missed, RTO met", "Both objectives met", "Both objectives missed"],
  "Measure the age of the restored information against the start of the interruption. From 14:12 to 14:20 is eight minutes, inside the ten-minute recovery point allowance. Next measure the outage from 14:20 until users can work again at 15:05. The 45-minute interruption exceeds the recovery time commitment by 15 minutes. Faster service restoration would address this result even if the backup schedule stayed exactly the same.",
  [
    "That reverses the two measurements.",
    "The service was unavailable longer than 30 minutes.",
    "The recovered information was only eight minutes behind."
  ]
]);

EXAM.cases.push({
  id:"call-quiet", obj:"4.4", also:["4.8"], icon:"📉",
  title:"The Quietest Morning on Record",
  story:"A security dashboard shows zero events for one branch. The branch is open. Other offices continue to produce their usual volume. Support must establish whether the monitoring feed is trustworthy.",
  wrap:"A quiet dashboard is meaningful only when its inputs are healthy. Monitor the collection path separately from the events it carries.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which comparison best separates a quiet source from a broken feed?",
     evidence:"Branch opens    08:00\nDashboard       zero events since 07:42\nUsual volume    80 to 120 events per hour",
     o:[
       ["Compare local events with central arrivals", true, "Local events after 07:42 would establish that the source was active while the dashboard was quiet."],
       ["Raise the threshold for failed sign-in alerts", false, "Changing detection logic cannot prove whether the underlying events arrived."],
       ["Review the total event count across all offices", false, "Healthy sites can hide a gap at a single location."],
     ]},
    {q:"Where should you focus next?",
     evidence:"Source log       recent entries at 09:05\nLocal forwarder  queue growing\nCollector        last receipt 07:42\nSame time zone on all systems",
     o:[
       ["The forwarding path into the collector", true, "Events exist and are queued locally. Check connector status, reachability and delivery errors."],
       ["The source's event generation policy", false, "The local log is producing fresh entries."],
       ["The dashboard's choice of chart colors", false, "A display issue would not account for the growing delivery queue."],
     ]},
    {q:"What evidence best demonstrates that new events are arriving after repair?",
     evidence:"Connector   healthy\nQueue       draining older entries\nTest        authorized event with ID demo-42",
     o:[
       ["Find demo-42 and its times in the collector", true, "A unique current event distinguishes working ingestion from a replay of the backlog."],
       ["Wait for the central chart to show a nonzero count", false, "Backlogged events alone can make the chart move."],
       ["Check that demo-42 exists in the local log", false, "Local generation already worked while central ingestion was broken."],
     ]},
    {q:"Which ongoing control detects this failure promptly?",
     evidence:"Each site sends a heartbeat every five minutes\nExpected maintenance windows are registered",
     o:[
       ["Flag late site heartbeats outside maintenance", true, "Track each source independently and route stale-feed alerts to the responsible team."],
       ["Alert when total company traffic exceeds its peak", false, "An increase elsewhere could mask the loss of one branch."],
       ["Raise severity only for authentication failures", false, "Those rules need incoming data and may stay silent during a collection outage."],
     ]},
  ]
});
EXAM.qs.push([
  "4.4", "A coordinator sees a burst of events at 11:00 after a communication outage. Which interpretation is best supported by these records?",
  "ID    Source time   Received centrally\n51    09:10         11:00:01\n52    09:25         11:00:02\n53    09:40         11:00:03\nClocks verified, same zone",
  "A backlog reached the collector together",
  ["All three actions occurred within two seconds", "The source clock advanced by nearly two hours", "Three sources reported a single identical event"],
  "The source timestamps span thirty minutes, while the central receipt times span only two seconds. Delivery resumed after an interruption and older records arrived close together. Use the verified event times to reconstruct the activity and the receipt times to measure collection delay. An alert that counts events solely by arrival time could interpret a recovered queue as a sudden surge, so review the rule against the intended timeline.",
  [
    "Only the central arrivals are bunched together.",
    "The clocks were independently checked and the delays differ between rows.",
    "The records have separate IDs and distinct original event times."
  ]
]);

EXAM.cases.push({
  id:"call-vendor", obj:"5.3", also:["5.2"], icon:"🤝",
  title:"The Vendor With the Wrong Report",
  story:"A community sports league wants an online registration service. The finalist provided an impressive independent assessment, but procurement has doubts about what it covers. The league has shared no participant data.",
  wrap:"Check the service, period and control scope behind any assurance claim. Record obligations before use and keep monitoring after onboarding.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What gap matters most in the evidence?",
     evidence:"Buying      hosted registration platform\nReport      provider's payroll processing service\nDates       current review period",
     o:[
       ["The report covers a different service", true, "A current report can be irrelevant when its control scope excludes the system you will use."],
       ["The report was completed this year", false, "The dates are current. The mismatch is in what was assessed."],
       ["The assessment was performed independently", false, "An independent assessment is useful when its scope fits the decision."],
     ]},
    {q:"What should the buyer obtain before deciding?",
     evidence:"Policy requires evidence for registration data\nVendor offers a price concession and a demo",
     o:[
       ["Request in-scope assurance and review exceptions", true, "Match the evidence to the actual service, review period and risks before approving use."],
       ["Accept the demo as evidence of control effectiveness", false, "A product demonstration rarely establishes sustained operation of security controls."],
       ["Use the discount to lower the risk rating", false, "Price is a business consideration. It cannot establish how information is protected."],
     ]},
    {q:"Which term supports an independent review later?",
     evidence:"Vendor now supplies current in-scope evidence\nLeague requires the ability to verify controls during the contract",
     o:[
       ["A right-to-audit clause with agreed procedures", true, "This can define which records may be examined, by whom, when and under what safeguards."],
       ["A nondisclosure agreement covering the demo", false, "Confidentiality terms alone do not grant inspection rights."],
       ["A statement of work listing rollout dates", false, "A project schedule by itself does not authorize future control reviews."],
     ]},
    {q:"What makes oversight sustainable once the service is approved?",
     evidence:"Vendor registry   entry created\nNext assessment   due in 12 months\nMaterial changes  require earlier review",
     o:[
       ["Set review owners, deadlines and triggers", true, "Someone must act on both scheduled reviews and significant changes in the service."],
       ["Archive the selection report until renewal", false, "An important change may occur well before renewal."],
       ["Have finance confirm each invoice is accurate", false, "Billing checks do not assess the continuing control environment."],
     ]},
  ]
});
EXAM.qs.push([
  "5.3", "A supplier promises a measurable support response and service credits for missing it. Which document is the clearest place for this commitment?",
  "Priority A   response within 30 minutes\nMeasurement  monthly\nRemedy       agreed service credit",
  "A service-level agreement",
  ["A mutual nondisclosure agreement", "A request for information", "A nonbinding expression of interest"],
  "A service-level agreement records measurable service commitments between parties. For this arrangement, define how an incident is classified, when the clock starts and stops, how performance is reported and what remedy follows a missed commitment. A numerical target alone could be a service-level objective. Here the agreed measurement process and service credits make the broader agreement the appropriate place to capture the requirement and its consequences.",
  [
    "It governs the treatment of confidential information.",
    "This gathers information during vendor research.",
    "It signals interest before specific service obligations are agreed."
  ]
]);

EXAM.cases.push({
  id:"call-duplicate", obj:"4.6", also:["4.4"], icon:"🎫",
  title:"Two Tickets for Every Alert",
  story:"The operations team connected its alert system to a ticket queue. A slow acknowledgment now produces duplicate tickets and competing assignments. The integration has a test environment.",
  wrap:"Design retries around the identity of the event. Test duplicates and genuinely different alerts before enabling a workflow broadly.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which evidence most strongly suggests a retry rather than two detections?",
     evidence:"10:01:00  event A17  create request\n10:01:02  event A17  reply timeout\n10:01:03  event A17  create request\nQueue     tickets 91 and 92, both A17",
     o:[
       ["A17 reappears after a timeout", true, "A missing reply does not mean the first operation failed. The queue may have created ticket 91 before the timeout."],
       ["The queue assigned two ticket numbers", false, "Two numbers confirm duplicate output but do not explain whether the source retried."],
       ["The requests arrived within the same minute", false, "Independent events can also occur close together."],
     ]},
    {q:"Which design keeps retries safe when the receiving API supports idempotency keys?",
     evidence:"Event IDs unique across the integration\nOne ticket wanted per event\nAPI remembers accepted keys through the retry window",
     o:[
       ["Use the original event ID as the key on each attempt", true, "A repeated request can return the result of the original operation instead of creating another ticket."],
       ["Generate a different key for each delivery attempt", false, "The receiving service would see each retry as a new operation."],
       ["Use the device name as the key for every event", false, "Separate incidents on the same device could collapse into one ticket."],
     ]},
    {q:"Which test checks both duplicate prevention and preservation of distinct work?",
     evidence:"Sandbox alerts   A17 and B24\nSame device      yes\nExpected         one ticket per event",
     o:[
       ["Replay A17 twice and B24 once, expect two tickets", true, "One ticket should represent both deliveries of A17 and a second should represent B24."],
       ["Send A17 once and check for a single ticket", false, "That exercises only the ordinary success path."],
       ["Send both IDs and accept one combined ticket", false, "That loses the distinct event the test is meant to protect."],
     ]},
    {q:"How should the team introduce the revised workflow?",
     evidence:"Pilot scope       one queue\nManual fallback   staffed\nQuality goals     no missing or duplicate tickets",
     o:[
       ["Reconcile event and ticket IDs in the pilot", true, "Reconciliation catches both duplicate records and lost alerts. Keep a fallback if the mapping breaks."],
       ["Measure whether the total number of tickets falls", false, "A lower count could indicate silently discarded alerts."],
       ["Turn off the retry mechanism in all queues", false, "A transient failure could then lose legitimate work, and the approved scope is smaller."],
     ]},
  ]
});
EXAM.qs.push([
  "4.6", "An automation team wants routine ticket enrichment to run automatically while service interruptions remain subject to human review. Which workflow meets the stated rule?",
  "Allowed   look up inventory and add owner\nApproval  required before disabling a service\nFailure   approver unavailable",
  "Enrich now and await approval before disabling",
  ["Disable the service and request retrospective approval", "Treat a lookup success as approval for both actions", "Cancel enrichment whenever the approver is unavailable"],
  "A workflow can separate a low-impact information lookup from an action that changes service availability. Perform the approved enrichment, keep a record of the evidence and pause before the restricted step. If no reviewer is available, route the pending decision according to policy while leaving the service in its current state. This gives staff useful context and preserves the explicit human decision point for an operation with a wider impact.",
  [
    "The policy requires a decision before interruption.",
    "A successful lookup provides evidence about an asset. Approval is a separate decision.",
    "This withholds a permitted task even though the workflow requires it to run automatically."
  ]
]);
