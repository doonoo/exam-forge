/* ----- Break/Fix "explain it in your own words" rubric (engine/realgear.js).
   EXAM.bfWhy[ticketId][faultIndex] = [[label, regex], ...]: the key points a good explanation of
   that fault names. The engine adds one more point automatically: the show command that proves it
   (the fault's `proof` list, or show running-config). Text is lowercased first, and
   "GigabitEthernet0/5", "Gi 0/5" and "g0/5" all become "gi0/5". Keep each regex forgiving
   (synonyms, abbreviations), because the learner also grades themselves against the model answer.
   All original content. ----- */
EXAM.bfWhy={
bf_acct:[
 [["Gi0/5 was in the wrong VLAN (VLAN 20, Sales)",/wrong vlan|vlan ?20|sales|(access|port'?s?) vlan|vlan (assignment|membership)|wrong broadcast domain|mis-?assigned/],
  ["It belongs in VLAN 30 (ACCT)",/vlan ?30|\bacct\b|accounting/]],
 [["The port was administratively shut down",/shut|admin\w*\.? ?down|disabled|turned off/],
  ["It was the PC's own port, Gi0/5",/gi0\/5|port 5\b|(pc|user|desk|accounting|access)('s)? (switch ?)?port/]],
 [["VLAN 30 wasn't allowed across the trunk",/(not|n'?t|never) (allow|permit|carr|pass|cross|go|on\b|in\b)\w*|missing|pruned|left (out|off)|removed|allowed(-| )?(vlan )?list/],
  ["The uplink trunk, Gi0/24",/trunk|gi0\/24|uplink/],
  ["The accounting VLAN, VLAN 30",/vlan ?30|\bacct\b|accounting vlan/]]],
bf_inet:[
 [["The default route was wrong",/default route|0\.0\.0\.0|gateway of last resort|static route/],
  ["Its next hop (203.0.113.6) isn't on the ISP's /30",/next[ -]?hop|203\.0\.113\.6|\.6\b|not (on|in) (the |a )?(\w+ )?(subnet|network|\/30)|wrong (next|ip|address|gateway|neighbou?r)|\/30|typo/]],
 [["There was no default route",/(no|missing|deleted|removed|lost|without|lacked|lacking)( a| the| any)? default( static)? route|default( static)? route (was |is |had been |got )?(missing|gone|deleted|removed|lost)|last resort (is |was )?not set|no route (out )?to (the )?internet/],
  ["The ISP's side of the link, 203.0.113.1, is the next hop",/203\.0\.113\.1\b|ip route 0\.0\.0\.0 0\.0\.0\.0|isp('s)? (side|router|address|next hop|end)/]],
 [["The ISP interface was administratively shut down",/shut|admin\w*\.? ?down|disabled|turned off/],
  ["The ISP link, Gi0/1",/gi0\/1\b|isp (interface|link|port|circuit|side)|wan (interface|port|link)|outside interface/]]],
bf_acl:[
 [["The HR rule allowed the wrong port (80, HTTP)",/wrong port|port 80|\b80\b|\bhttp\b|eq (80|www)/],
  ["The payroll site needs TCP 443 (HTTPS)",/443|https/]],
 [["A deny entry sat above the HR permit",/(deny|block)\w*.{0,40}(above|before|first|ahead|top|higher|preced)|(above|before|ahead of) the (hr )?permit|rule order|order of (the )?(rules|entries|aces|acl)|out of order|wrong order|re-?order/],
  ["ACLs are read top-down and stop at the first match",/first match|top[- ]down|top to bottom|in order|sequen|match(es|ed)? first|hit(s)? (it |that )?first|processed/]],
 [["The HR rule had the wrong source subnet",/source|subnet|network|typo|wrong (address|range|network)/],
  ["HR is 192.168.30.0/24, not 192.168.3.0",/192\.168\.30\.0|192\.168\.3\.0\b|\.30\.0\b/]]],
bf_svi:[
 [["The VLAN 20 SVI was administratively shut down",/shut|admin\w*\.? ?down|disabled|turned off/],
  ["The staff gateway: interface Vlan20 (the SVI)",/vlan ?20|svi|gateway|interface vlan/]],
 [["The VLAN 20 SVI had the wrong IP address (192.168.21.1)",/wrong (ip|address)|192\.168\.21\.1|\.21\.1\b|mis-?typed|typo|(ip|address) (was|is) wrong|(didn'?t|doesn'?t|did not|does not) match|mismatch/],
  ["It must be the PCs' gateway, 192.168.20.1",/192\.168\.20\.1\b|\.20\.1\b|gateway/]],
 [["IP routing was turned off on the switch",/ip routing|routing (was |is |got |had been )?(off|disabled|turned off|not (on|enabled))|(not|wasn'?t|isn'?t) routing|no routing/],
  ["SW1 is the Layer 3 switch that routes between the VLANs",/layer ?3|\bl3\b|inter-?vlan|between (the )?vlans|\bsvis?\b/]]],
bf_ospf:[
 [["Gi0/1 was a passive OSPF interface",/passive/],
  ["So it sent no hellos and no neighbor formed with HQ",/hello|neighbou?r|adjacen|peer/]],
 [["The HQ link was in the wrong OSPF area (area 1)",/wrong area|area ?1\b|area mismatch|mismatched area|different area|areas? (don'?t|didn'?t|did not|do not) match/],
  ["It has to be area 0 to match HQ",/area ?0\b|backbone/]],
 [["The network statement didn't match the HQ link",/network (statement|command)|10\.0\.1\.0|typo|wildcard|(not|wasn'?t|isn'?t|never) (advertis|enabled|included|covered|running|participat|matched)/],
  ["The link is 10.0.0.0/30, so Gi0/1 never joined OSPF",/10\.0\.0\.0|\/30|0\.0\.0\.3|gi0\/1|hq link|(not|never|didn'?t|did not) (join|run|in ospf)/]]],
bf_dhcp:[
 [["Vlan40 had no DHCP relay (ip helper-address)",/(no|missing|without|lacked|lacking|removed|deleted|forgot)( an?| the)? (ip )?(dhcp )?(helper|relay)|(helper|relay)(-address| address)? (was |is |had been )?(missing|gone|removed|deleted|not (set|configured|there))/],
  ["Routers don't forward the DHCP broadcast to another subnet",/broadcast|discover|(don'?t|doesn'?t|won'?t|never|can'?t|cannot) (forward|cross|pass|reach|leave)|forward(s|ed)? (the )?request|10\.10\.20\.5|other subnet|different subnet/]],
 [["Vlan40's helper pointed at the wrong server (10.10.20.50)",/wrong (server|ip|address|helper|relay)|10\.10\.20\.50|\.50\b|typo|(helper|relay)( address)? (was |is )?(wrong|incorrect|bad)/],
  ["The DHCP server is 10.10.20.5",/10\.10\.20\.5\b/]],
 [["Interface Vlan40 was administratively shut down",/shut|admin\w*\.? ?down|disabled|turned off/],
  ["Vlan40 is both the new hires' gateway and their relay",/vlan ?40|\bsvi\b|gateway|relay|helper/]]]
};
