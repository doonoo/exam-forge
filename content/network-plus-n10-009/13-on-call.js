// On Call. Keep each ticket next to its follow-up. Append only to preserve saved question keys.

EXAM.cases.push({
  id:"call-counter", obj:"1.7", also:["5.3", "5.5"], icon:"🧾",
  title:"One Register Can't Reach the Stockroom",
  story:"A store moved one register to a new counter. It reaches its gateway, but a stock server by numeric address times out. The register next to it works.",
  wrap:"A mask changes the forwarding decision. Check whether the client should resolve the destination itself or hand the packet to a router.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which difference could change whether the server is treated as local?",
     evidence:"Register A   10.18.4.70/24   fails\nRegister B   10.18.4.71/26   works\nBoth use     10.18.4.65 as gateway\nStock server 10.18.4.137",
     o:[
       ["The prefix length on register A", true, "The mask determines which destination bits the client compares to its own network."],
       ["The final host digit on register B", false, "Both host addresses fit the intended subnet. They should be different."],
       ["The shared gateway on both registers", false, "Two devices on one subnet can use the same router."],
     ]},
    {q:"What is the intended network address at the counter?",
     evidence:"Address plan   10.18.4.70 /26\nMask           255.255.255.192",
     o:[
       ["10.18.4.64", true, "A /26 advances in blocks of 64. The block containing .70 spans .64 through .127."],
       ["10.18.4.0", false, "That is the first /26. It stops at .63."],
       ["10.18.4.65", false, "That is the first assignable host in the block."],
     ]},
    {q:"What does this capture show the failing client trying to do?",
     evidence:"ARP from 10.18.4.70\nWho has 10.18.4.137?\nNo response on this VLAN",
     o:[
       ["Discover the server's MAC locally", true, "The broad mask puts .137 on link from this client's perspective. The router is never selected."],
       ["Find the next hop's hardware address", false, "A request for the router would name .65 as the target."],
       ["Translate the stockroom hostname", false, "The capture contains an address resolution request for a numeric destination."],
     ]},
    {q:"Which repair and test match the approved plan?",
     evidence:"Counter VLAN  10.18.4.64/26\nRouter        10.18.4.65\nServer VLAN   10.18.4.128/26",
     o:[
       ["Apply /26 to A and test a stock lookup", true, "The server now falls outside the local block. A successful lookup tests the entire route and service."],
       ["Use .137 as A's gateway and test a sale", false, "A server on a different subnet is not the counter's router."],
       ["Apply /24 to B and repeat the lookup", false, "This reproduces the faulty decision on the good client."],
     ]},
  ]
});
EXAM.qs.push([
  "1.7", "An auditorium needs a static address for a new controller. Which unused candidate belongs to its assigned subnet and is a valid unicast host?",
  "Plan       192.0.2.160/27\nGateway    192.0.2.161\nReserved   .162 through .181",
  "192.0.2.190",
  ["192.0.2.191", "192.0.2.160", "192.0.2.192"],
  "A /27 leaves five host bits, so each block contains 32 addresses. This one starts at .160 and ends at .191. Set aside the network and broadcast addresses, then remove the gateway and reservations. The last usable address is .190. You can also spot the upper boundary by finding the next multiple of 32 and subtracting one.",
  [
    "The all-ones host value is the broadcast address here.",
    "The first address identifies the network itself.",
    "This starts the next /27 block."
  ]
]);

EXAM.cases.push({
  id:"call-uplink", obj:"2.2", also:["5.3", "5.5"], icon:"🔀",
  title:"The Uplink That Passes Half the Traffic",
  story:"A library added a makerspace on VLAN 36. Staff on VLAN 12 still work over the same switch uplink. Two makerspace PCs can talk to each other but neither can reach its gateway upstairs.",
  wrap:"Check the access port, then trace the VLAN across each trunk. Keep working VLANs in the allowed set and test them after the change.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which check narrows the fault to the path between the switches?",
     evidence:"Access switch   VLAN 36 active\nPC ports        access VLAN 36\nUpstairs test   VLAN 36 gateway responds",
     o:[
       ["Compare the trunk state at each end", true, "The local segment and upstairs gateway both work. Inspect the link that must carry the VLAN between them."],
       ["Review the gateway's upstream DNS list", false, "The failed test is to the gateway by address. Name resolution is outside that path."],
       ["Replace a patch lead on the first PC", false, "Both PCs exchange traffic locally and share the same upstream symptom."],
     ]},
    {q:"What is preventing traffic from crossing the link?",
     evidence:"               Downstairs   Upstairs\nMode           trunk        trunk\nNative VLAN    99           99\nAllowed        12,99        12,36,99",
     o:[
       ["The downstairs list omits a required VLAN", true, "A trunk can be up while excluding a tagged VLAN. The two allowed lists must both carry 36."],
       ["The two native VLANs must be different", false, "The native assignments agree, which is normally desirable."],
       ["The upstairs link is operating as an access port", false, "Both operational modes explicitly show a trunk."],
     ]},
    {q:"Which approved change preserves the working networks?",
     evidence:"Downstairs Gi1/0/48\nswitchport mode trunk\nswitchport trunk allowed vlan 12,99",
     o:[
       ["switchport trunk allowed vlan add 36", true, "The additive form extends the existing set without dropping staff or management traffic."],
       ["switchport trunk allowed vlan 36", false, "The replacement list contains only the new VLAN and removes the existing ones."],
       ["switchport trunk native vlan 36", false, "Moving the untagged network changes a different setting and creates a mismatch."],
     ]},
    {q:"Which evidence is sufficient to close the change?",
     evidence:"Both ends allow 12,36,99\nForwarding state still to be confirmed",
     o:[
       ["Test makerspace and staff services across the uplink", true, "Check forwarding and applications on the repaired network, then perform a regression test on the unchanged one."],
       ["Confirm both switch ports show a link light", false, "The link was already up while one VLAN failed."],
       ["Ping between the two makerspace PCs again", false, "Their traffic stays on the same switch and worked at the start."],
     ]},
  ]
});
EXAM.qs.push([
  "2.2", "A voice rollout requires tagged phone traffic and untagged management traffic over an existing switch link. What should be corrected before cutover?",
  "                    West     East\nOperational mode    trunk    trunk\nAllowed VLANs       8,20,30  8,20,30\nNative VLAN         8        20\nPlan: management 8, voice 30",
  "Set the east native VLAN to 8",
  ["Set the west native VLAN to 30", "Remove VLAN 8 from the east allowed list", "Use access VLAN 30 on the west uplink"],
  "With standard untagged native traffic, a frame arriving without a tag is assigned to the receiving trunk's native VLAN. The ends currently disagree about the meaning of those frames. Matching both ends to management VLAN 8 preserves that traffic while the phone VLAN continues to travel with an 802.1Q tag.",
  [
    "That would make the voice VLAN native and still leave the ends different.",
    "Removing the management VLAN breaks its intended path.",
    "An access uplink would no longer provide this multi-VLAN trunk."
  ]
]);

EXAM.cases.push({
  id:"call-airtime", obj:"2.3", also:["5.4", "5.5"], icon:"📶",
  title:"The Gallery's Busy Airwaves",
  story:"Three neighboring rooms in a US gallery use 2.4 GHz audio guides. Playback from a local server started stuttering in the center room after its access point was replaced. The guides cannot use another band.",
  wrap:"Build a channel plan around the actual clients and neighboring cells. Compare retries, airtime and playback under the same load after changing it.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"What should you collect during a busy tour?",
     evidence:"Signal at center   -49 dBm\nWired stream       clean\nWireless retries   up sharply",
     o:[
       ["A channel survey across the three rooms", true, "Strong signal can coexist with interference. Measure the spectrum the guides must share."],
       ["A list of IP reservations on the media server", false, "A reservation list will not explain why frames need retransmission on an established connection."],
       ["A trace of the internet provider's route", false, "The stream comes from the local server and works over wire."],
     ]},
    {q:"Which radio is disrupting the intended arrangement?",
     evidence:"Room       West    Center   East\nChannel    1       3        11\nWidth      20 MHz on all radios\nPlan       1 / 6 / 11",
     o:[
       ["The center radio overlaps the west cell", true, "Channel numbers are closer together than the width of these transmissions. Channels 1 and 3 overlap."],
       ["The west and east radios share a channel", false, "Those two radios are far apart in frequency on this plan."],
       ["All three cells have excessive channel width", false, "Twenty megahertz is the narrow width selected for this deployment."],
     ]},
    {q:"Which center-room configuration restores the design?",
     evidence:"Survey     Ch 6 clear during tours\nNeighbors  Ch 1 and Ch 11, 20 MHz\nGuides     2.4 GHz only",
     o:[
       ["Channel 6 at 20 MHz", true, "The vacant middle channel completes the three-cell design in this US deployment."],
       ["Channel 4 at 20 MHz", false, "It remains too close to the west channel for the specified separation."],
       ["Channel 6 at 40 MHz", false, "Bonding consumes more of the limited spectrum and overlaps neighboring cells."],
     ]},
    {q:"Which result supports keeping the new configuration?",
     evidence:"Baseline   30 guides, busy tour\nRetries    26% of frames\nPlayback   9 gaps in 10 min",
     o:[
       ["Repeat with 30 guides and compare retries and gaps", true, "A matched load and the user-visible symptom make this a meaningful before-and-after test."],
       ["Measure peak download speed beside the empty-room AP", false, "One idle-room speed test misses competition during a tour."],
       ["Check only the new center signal strength", false, "Signal strength was already high while the guides were failing."],
     ]},
  ]
});
EXAM.qs.push([
  "2.3", "A bookstore must keep two older barcode readers online while shifting compatible tablets away from a crowded radio. Which feature best fits the goal?",
  "Readers   2.4 GHz only\nTablets   dual band\n5 GHz     good coverage, low use\nPolicy    one existing SSID",
  "Enable band steering toward 5 GHz",
  ["Disable 2.4 GHz on both access points", "Increase the 2.4 GHz channel width", "Enable client isolation on the SSID"],
  "Band steering encourages capable clients to associate on a preferred radio while leaving the legacy band available. A client still participates in the association decision, so check actual radio membership after enabling the feature. With good coverage on the higher band, moving even some tablets reduces the number of devices competing with the readers for airtime.",
  [
    "The older readers have no alternate band to join.",
    "A wider channel does not direct tablets to a different radio.",
    "Isolation limits client communication rather than influencing band choice."
  ]
]);

EXAM.cases.push({
  id:"call-noon", obj:"3.2", also:["5.4"], icon:"📊",
  title:"The Noon Slowdown",
  story:"Every weekday at noon, video calls freeze at a satellite office. The circuit looks healthy by the time support checks it at 13:00.",
  wrap:"A baseline tells you when performance changes. Flow records tell you who was moving the bytes. A repeat measurement tests the explanation.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which data would show whether this is a recurring capacity problem?",
     evidence:"Circuit   100 Mbps each way\nCalls     12:00–12:20 affected\nErrors    no link alarms",
     o:[
       ["Graph utilization by direction across several days", true, "Short intervals on the correct interface can reveal spikes a daily average hides."],
       ["Read the current negotiated speed at 13:00", false, "Link speed describes capacity. Usage varies throughout the day."],
       ["Record one round trip to the router after lunch", false, "A later sample cannot reconstruct the affected window."],
     ]},
    {q:"What should you inspect to identify the busiest sender without collecting payloads?",
     evidence:"11:55   out 28 Mbps   in 24 Mbps\n12:05   out 99 Mbps   in 23 Mbps\n12:25   out 31 Mbps   in 21 Mbps",
     o:[
       ["Flow records ranked by bytes sent", true, "Flow metadata can associate traffic volume with source and destination addresses."],
       ["Interface byte totals on the WAN port", false, "They confirm pressure on the link but combine every sender."],
       ["A list of currently learned switch MACs", false, "The forwarding table locates devices but has no per-flow byte totals."],
     ]},
    {q:"Which job warrants a controlled schedule test?",
     evidence:"12:00–12:20 outbound\nMedia archive   12.8 GB\nMeeting bridge   1.1 GB\nSoftware checks  0.8 GB",
     o:[
       ["The media archive replication", true, "This job accounts for most of the outbound bytes in the affected interval."],
       ["The meeting bridge synchronization", false, "The bridge is affected, but its measured contribution is much smaller."],
       ["The office software update check", false, "The software checks account for the smallest measured transfer."],
     ]},
    {q:"What would give the best evidence that moving the job worked?",
     evidence:"Approved trial   archive at 20:00\nOther changes    none\nSuccess          normal calls, archive complete",
     o:[
       ["Compare noon calls and confirm the evening copy", true, "Both goals matter. Moving a transfer that silently fails is not a successful repair."],
       ["Confirm the archive starts at the new time", false, "A start event says nothing about completion or daytime call quality."],
       ["Compare midnight usage with the old noon peak", false, "Different demand at midnight makes this a poor comparison for the original symptom."],
     ]},
  ]
});
EXAM.qs.push([
  "3.2", "A team has identified two endpoints sharing a busy link. It needs to see whether a request reaches one server and how long the reply takes. Which collection method provides the missing detail?",
  "Flow summary, 10 min\nClient  192.0.2.18\nServer  192.0.2.60\nPackets 40,180     Bytes 33 MB",
  "Capture packets from a mirror of the server port",
  ["Collect five-minute totals for both switch interfaces", "Export the routing table from the upstream router", "Poll the switch for link-state transitions"],
  "A permitted, narrowly filtered capture on a mirrored server port gives individual packet timestamps in both directions. Match an observable request to its response to estimate the interval at that observation point. Aggregate counters do not retain the individual exchanges. For encrypted applications, application logs may also be needed to interpret the transaction.",
  [
    "Totals blend many requests together.",
    "Routes describe forwarding decisions rather than individual exchanges.",
    "Link transitions show availability changes, not response timing."
  ]
]);

EXAM.cases.push({
  id:"call-pool", obj:"1.2", also:["3.2", "5.1"], icon:"⚖️",
  title:"One Checkout Server Is Doing All the Work",
  story:"A ticketing site slowed after a release. The public address is reachable. Both checkout servers are running, yet only one sees customers.",
  wrap:"A passing network check and a passing application check answer different questions. Keep a meaningful readiness check and verify real requests after recovery.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Where should you look first for the decision that sends requests to a server?",
     evidence:"Path   browser → public virtual IP → pool\nNode A   540 requests/min\nNode B     0 requests/min",
     o:[
       ["The load balancer's target status", true, "The load balancer chooses among targets it considers eligible for service."],
       ["The public resolver's cache lifetime", false, "Both servers sit behind one virtual address. The client resolves that shared address."],
       ["The access switch's MAC aging timer", false, "A MAC timer does not select members of an HTTP pool."],
     ]},
    {q:"Which observation explains why B was removed from rotation?",
     evidence:"Health rule   GET /ready needs 200\nA   TCP open   HTTP 200\nB   TCP open   HTTP 404",
     o:[
       ["B's application check returns an unexpected code", true, "Its listener accepts a connection but the requested readiness route is missing."],
       ["B's network interface is disconnected", false, "An HTTP response proves that the checking system can reach a listener."],
       ["The pool requires a different public DNS record", false, "The failed check already reached B and received a response."],
     ]},
    {q:"Which change keeps the existing readiness guarantee?",
     evidence:"Service contract   /ready checks database\nNode B release     readiness route omitted\nApproved rollback  last healthy build",
     o:[
       ["Roll B back to the build with the readiness route", true, "This restores the expected database-aware check while A continues serving users."],
       ["Change the rule to accept any HTTP response", false, "An error page could put an unusable server back in rotation."],
       ["Replace the check with a TCP connection test", false, "A working listener is already proven. Database readiness would be lost."],
     ]},
    {q:"Which observation supports closing the ticket?",
     evidence:"B now passes the required checks\nPolicy   weighted distribution, A twice B",
     o:[
       ["Both nodes process purchases at the expected ratio", true, "A real transaction tests the service and a suitably long sample tests the distribution."],
       ["Both nodes receive exactly half of purchases", false, "Equal shares would conflict with the configured weights."],
       ["Both nodes now respond to a local ping", false, "A ping never exercises the checkout route or distribution policy."],
     ]},
  ]
});
EXAM.qs.push([
  "1.2", "A museum uses one public address for its shop. Its current gateway forwards every connection to a single server. Which component would let it continue serving new requests when that server fails?",
  "App hosts   two identical copies\nEndpoint    one stable address\nRule        exclude failed copies automatically",
  "A load balancer with backend health checks",
  ["A content cache with an extended expiration time", "A firewall with a single destination translation", "A web proxy for employees' outbound traffic"],
  "A load balancer can present one service address, check multiple independent servers and choose a healthy target for each new request. The checks should exercise the functions needed by the application. Existing sessions may still require a retry or shared state, so the design here specifically addresses new requests.",
  [
    "A cache can serve stored objects but cannot complete a new purchase on a failed origin.",
    "A static translation continues pointing at the one configured server.",
    "An outbound proxy represents clients making external requests."
  ]
]);

EXAM.cases.push({
  id:"call-answers", obj:"1.4", also:["3.4", "5.5"], icon:"📨",
  title:"The Directory That Only Fails for Large Answers",
  story:"A campus directory works until a lookup returns many addresses. The resolver and the directory both respond to ordinary requests. An approved firewall change went live overnight.",
  wrap:"Classic DNS uses both UDP and TCP. A small lookup proves only the path it exercised. Test a larger reply and inspect the actual transport.",
  followUp:EXAM.qs.length,
  steps:[
    {q:"Which comparison tests whether the reply size matters?",
     evidence:"Same client, same resolver\nShort list    works\nLong list     times out",
     o:[
       ["Capture both exchanges at the same client", true, "Comparing the two exchanges isolates the first point where their behavior differs."],
       ["Compare their website certificate expiration dates", false, "The failure occurs during address lookup before a website session starts."],
       ["Change the resolver and query only the short list", false, "That changes the path and repeats a test that already passes."],
     ]},
    {q:"What should the client normally try next for this conventional DNS exchange?",
     evidence:"Client → resolver   UDP 53 query\nResolver → client   UDP answer\nFlags               TC=1",
     o:[
       ["Retry the lookup over TCP", true, "The truncation bit indicates an incomplete message. A TCP retry can retrieve the full response."],
       ["Treat the partial records as the complete list", false, "Truncation explicitly warns that the response is incomplete."],
       ["Send a reverse lookup for the resolver address", false, "That asks for a different record and leaves the original query incomplete."],
     ]},
    {q:"Which minimal policy change matches the captured failure?",
     evidence:"Source      client VLAN\nDestination approved resolver\nUDP 53      allowed\nTCP 53      denied during retry",
     o:[
       ["Permit TCP 53 to the approved resolver", true, "This adds the missing transport on the intended path and preserves destination restrictions."],
       ["Permit larger UDP packets from the directory host", false, "The blocked event is a TCP retry to the resolver."],
       ["Permit HTTPS to every external name server", false, "The client is using conventional DNS on its configured internal resolver."],
     ]},
    {q:"How should support validate the fix?",
     evidence:"Change installed on the client firewall\nResolver cache may contain an old reply",
     o:[
       ["Observe a fresh large lookup and all expected records", true, "A complete answer and a successful TCP exchange confirm the original failure mode is gone."],
       ["Repeat the short query until it passes twice", false, "Small answers already worked before the policy change."],
       ["Check that the directory landing page is cached", false, "A local page can load without the client resolving the service again."],
     ]},
  ]
});
EXAM.qs.push([
  "1.4", "A new policy permits only conventional DNS from a reporting subnet to an internal resolver. Which additional rule restores the failed operation while keeping the existing destination restriction?",
  "Source      reporting subnet\nDestination 192.0.2.53\nSmall lookup over UDP     OK\nExplicit lookup over TCP  blocked",
  "Permit TCP to 192.0.2.53 on port 53",
  ["Permit UDP to 192.0.2.53 on port 123", "Permit TCP to 192.0.2.53 on port 853", "Permit UDP to 192.0.2.53 on port 5353"],
  "The destination is already a working resolver. The failing operation specifically uses conventional DNS over TCP, which uses the same well-known port number as its UDP counterpart. Keep the rule scoped to the reporting subnet and the approved resolver. An explicit TCP query tests that path even if the requested record would fit into a small UDP reply.",
  [
    "UDP 123 is used for network time service.",
    "TCP 853 normally carries DNS over TLS, a different service.",
    "UDP 5353 is associated with multicast DNS."
  ]
]);
