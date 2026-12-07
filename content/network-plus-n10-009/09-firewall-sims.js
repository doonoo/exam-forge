/* ----- Firewall PBQs generated fresh each time (first match wins). ----- */
function fwIn(ip,[net,p]){if(net==="any")return true;const m=maskOf(p);return ((ip2i(ip.split(".").map(Number))&m)>>>0)===((ip2i(net.split(".").map(Number))&m)>>>0)}
function fwSet(){const a=rr(2,9),s=rr(10,30),q=rr(90,99),svc=pick([["SSH",22],["RDP",3389]]);
  const R=[{act:"DENY",proto:"ip",src:[`10.0.${a}.${q}`,32],dst:["any",0],t:`DENY ip host 10.0.${a}.${q} → any`},
   {act:"PERMIT",proto:"tcp",src:[`10.0.${a}.0`,24],dst:[`10.0.${s}.0`,24],port:svc[1],t:`PERMIT tcp 10.0.${a}.0/24 → 10.0.${s}.0/24 eq ${svc[1]}`},
   {act:"DENY",proto:"tcp",src:["10.0.0.0",16],dst:[`10.0.${s}.0`,24],port:svc[1],t:`DENY tcp 10.0.0.0/16 → 10.0.${s}.0/24 eq ${svc[1]}`},
   {act:"PERMIT",proto:"ip",src:["10.0.0.0",16],dst:[`10.0.${s}.0`,24],t:`PERMIT ip 10.0.0.0/16 → 10.0.${s}.0/24`},
   {act:"DENY",proto:"ip",src:["any",0],dst:["any",0],t:"DENY ip any → any"}];
  return {a,s,q,svc,R}}
function fwMatch(R,f){for(let i=0;i<R.length;i++){const r=R[i];if(r.proto==="tcp"&&f.proto!=="tcp")continue;if(r.port&&r.port!==f.port)continue;
  if(fwIn(f.src,r.src)&&fwIn(f.dst,r.dst))return i}return -1}
function fwLabel(R,i){return i<0?"Denied by the implicit deny":`${R[i].act==="PERMIT"?"Permitted":"Denied"} by rule ${i+1}`}
EXAM.sims.push(
{id:"fworder",obj:"4.3",title:"Firewall Rule Order",desc:"Put 5 firewall rules in the only order that enforces the policy (first match wins).",pairs:[],
 build(){const F=fwSet();const pos=["Position 1 (evaluated first)","Position 2","Position 3","Position 4","Position 5 (evaluated last)"];
   return {inst:`Policy for the server subnet <b>10.0.${F.s}.0/24</b>: (a) the quarantined laptop <b>10.0.${F.a}.${F.q}</b> is blocked from everything; (b) the admin subnet <b>10.0.${F.a}.0/24</b> may use ${F.svc[0]} (TCP ${F.svc[1]}) to the servers; (c) no other internal host may use ${F.svc[0]} to the servers; (d) internal hosts (10.0.0.0/16) may reach the servers on every other service; (e) everything else is denied. Rules are processed top-down and the first match wins. Place each rule.`,
    rows:F.R.map((r,i)=>({l:pos[i],a:r.t})),choices:shuffle(F.R.map(r=>r.t))}}},
{id:"fwflow",obj:"4.3",title:"Firewall: Allowed or Denied?",desc:"Trace 6 connections through an ACL and pick the rule that decides each one.",pairs:[],
 build(){const F=fwSet(),R=F.R,o=rr(31,60),srv=`10.0.${F.s}.${rr(10,200)}`,P=F.svc[1];
   const flows=[{src:`10.0.${F.a}.${F.q}`,dst:srv,proto:"tcp",port:P},{src:`10.0.${F.a}.${F.q}`,dst:srv,proto:"tcp",port:443},{src:`10.0.${F.a}.${rr(10,80)}`,dst:srv,proto:"tcp",port:P},
    {src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"tcp",port:P},{src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"tcp",port:443},{src:`10.0.${F.a}.${rr(10,80)}`,dst:srv,proto:"tcp",port:443},
    {src:"203.0.113.50",dst:srv,proto:"tcp",port:443},{src:`10.0.${o}.${rr(10,200)}`,dst:"8.8.8.8",proto:"udp",port:53},{src:`10.0.${o}.${rr(10,200)}`,dst:srv,proto:"udp",port:161}];
   const pickd=sample(flows,6);
   return {inst:`This ACL filters traffic toward the server subnet (first match wins):<span class="fwacl">${R.map((r,i)=>`${i+1}  ${r.t}`).join("<br>")}</span>For each connection, pick the result and the rule that decides it.`,
    rows:pickd.map(f=>({l:`<code>${f.src} → ${f.dst} ${f.proto.toUpperCase()} ${f.port}</code>`,a:fwLabel(R,fwMatch(R,f))})),choices:R.map((r,i)=>fwLabel(R,i))}}});
