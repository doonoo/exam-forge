/* =====================================================================
   SECTERM — security commands for the Linux lab shell (engine/terminal.js):
   pipelines (grep/awk/sort/uniq/wc/head/tail), head/tail/wc on files,
   sha256sum/md5sum (+ -c), openssl (genrsa, req, x509), nmap, ss/netstat,
   kill, crontab, usermod -L / passwd -l, ufw. State lives on the lab's st.
   ===================================================================== */
const SEC_HELP="sha256sum [-c FILE], md5sum, openssl genrsa|req|x509, nmap [-sV] HOST, ss -tlnp, kill PID, crontab -l|-r [-u USER], usermod -L USER, passwd -l|-S USER, ufw status|enable|deny from IP, head/tail [-n N], wc -l, and pipes: cmd | grep [-v|-c|-i] | awk '{print $N}' | sort [-rn] | uniq -c | head";
function fakeHash(s,len){let h1=0x811c9dc5,h2=0x1234567,out="";const str=String(s);for(let r=0;out.length<len;r++){for(let i=0;i<str.length;i++){h1^=str.charCodeAt(i)+r;h1=Math.imul(h1,16777619)>>>0;h2=Math.imul(h2^h1,2246822519)>>>0}out+=(h1>>>0).toString(16).padStart(8,"0")+(h2>>>0).toString(16).padStart(8,"0")}return out.slice(0,len)}
function fileHash(f,alg){const k=alg==="md5"?"md5":"sha256";return f[k]||fakeHash((f.content||"")+(f.size||""),alg==="md5"?32:64)}
function secFilter(lines,seg){const a=tSplit(seg),c=a[0],fl=a.slice(1).filter(x=>/^-/.test(x)).join(""),pa=a.slice(1).filter(x=>!/^-/.test(x));
  switch(c){
  case "grep":{const pat=pa[0]||"",ci=/i/.test(fl),inv=/v/.test(fl);const m=l=>ci?l.toLowerCase().includes(pat.toLowerCase()):l.includes(pat);const r=lines.filter(l=>m(l)!==inv);return /c/.test(fl)?[String(r.length)]:r}
  case "awk":{const m=seg.match(/\{\s*print\s+\$(\d+)\s*\}/);if(!m)return ["awk: only '{print $N}' is supported in this lab"];const n=+m[1];return lines.map(l=>n===0?l:(l.trim().split(/\s+/)[n-1]||""))}
  case "sort":{const r=lines.slice();if(/n/.test(fl))r.sort((x,y)=>parseFloat(x)-parseFloat(y));else r.sort();if(/r/.test(fl))r.reverse();return r}
  case "uniq":{const out=[];lines.forEach(l=>{const last=out[out.length-1];if(last&&last.v===l)last.n++;else out.push({v:l,n:1})});return out.map(o=>/c/.test(fl)?String(o.n).padStart(7)+" "+o.v:o.v)}
  case "wc":return [String(lines.filter(l=>l!=="").length)];
  case "head":case "tail":{const ni=a.indexOf("-n"),n=ni>=0?+a[ni+1]:(/^-\d+$/.test(a[1]||"")?+a[1].slice(1):10);return c==="head"?lines.slice(0,n):lines.slice(-n)}
  default:return [`${c}: not supported after a pipe in this lab (try grep, awk, sort, uniq, wc, head, tail)`]}}
function secExec(st,line){const F=st.flags;let a=tSplit(line),root=false;if(a[0]==="sudo"){root=true;a=a.slice(1);if(!st.sudoer)return null}
  const cmd=a[0],args=a.slice(1),fl=args.filter(x=>/^-/.test(x)).join(""),pa=args.filter(x=>!/^-/.test(x));const val=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined};
  const needRoot=()=>`${cmd}: Permission denied (are you root? try sudo)`;
  switch(cmd){
  case "help":return "Supported in this lab: "+LIN_HELP+"\nSecurity tools: "+SEC_HELP;
  case "head":case "tail":case "wc":{const file=pa.filter(x=>!/^\d+$/.test(x)).pop();const p=lPath(st,file),f=lF(st,p);if(!f||f.t!=="f")return `${cmd}: cannot open '${file||""}': No such file or directory`;if(!lCan(st,p,4,root))return `${cmd}: ${file}: Permission denied`;(F.read=F.read||[]).push(p);const lines=(f.content||"").split("\n");
    if(cmd==="wc")return `${lines.length} ${file}`;return secFilter(lines,[cmd].concat(args.filter(x=>x!==file)).join(" ")).join("\n")}
  case "sha256sum":case "md5sum":{const alg=cmd==="md5sum"?"md5":"sha256";F.hash=(F.hash||[]);if(/c/.test(fl)){const p=lPath(st,val("-c")||pa[0]),f=lF(st,p);if(!f)return `${cmd}: ${pa[0]}: No such file or directory`;F.hashCheck=true;
      const out=(f.content||"").split("\n").filter(Boolean).map(l=>{const m=l.trim().match(/^([0-9a-f]+)\s+\*?(\S+)$/i);if(!m)return null;const tp=lPath(st,m[2]),tf=lF(st,tp);F.hash.push(tp);if(!tf)return `${m[2]}: FAILED open or read`;return `${m[2]}: ${fileHash(tf,alg)===m[1].toLowerCase()?"OK":"FAILED"}`}).filter(Boolean);
      const bad=out.filter(x=>/FAILED/.test(x)).length;return out.join("\n")+(bad?`\n${cmd}: WARNING: ${bad} computed checksum${bad>1?"s":""} did NOT match`:"")}
    if(!pa.length)return `${cmd}: missing file operand`;return pa.map(x=>{const p=lPath(st,x),f=lF(st,p);if(!f||f.t!=="f")return `${cmd}: ${x}: No such file or directory`;if(!lCan(st,p,4,root))return `${cmd}: ${x}: Permission denied`;F.hash.push(p);return `${fileHash(f,alg)}  ${x}`}).join("\n")+(alg==="md5"?"\n(note: MD5 is broken for security use; prefer SHA-256)":"")}
  case "openssl":{const sub=pa[0];
    if(sub==="genrsa"||sub==="genpkey"){const out=val("-out");const bits=+(pa.find(x=>/^\d{3,5}$/.test(x))||(String(val("-pkeyopt")||"").match(/\d+/)||[])[0]||2048);if(!out)return "usage: openssl genrsa -out FILE 2048";const p=lPath(st,out),par=p.split("/").slice(0,-1).join("/")||"/";if(!lCan(st,par,2,root))return `${out}: Permission denied`;
      st.files[p]={t:"f",owner:root?"root":st.user,group:root?"root":st.user,mode:"600",size:1700,content:"-----BEGIN PRIVATE KEY-----\n(redacted)\n-----END PRIVATE KEY-----",key:{bits}};F.genkey={path:p,bits};return bits<2048?`Generating RSA private key, ${bits} bit\n(warning: keys under 2048 bits are considered weak)`:`Generating RSA private key, ${bits} bit long modulus\n.....+++++\ne is 65537 (0x010001)`}
    if(sub==="req"){const key=val("-key"),out=val("-out"),subj=val("-subj")||"";if(!/new/.test(fl))return "usage: openssl req -new -key KEY -out FILE.csr -subj \"/CN=name\"";const kp=lPath(st,key||""),kf=lF(st,kp);if(!kf||!kf.key)return `Could not read private key from ${key||"(none)"}`;if(!lCan(st,kp,4,root))return `Can't open ${key} for reading, Permission denied`;if(!out)return "usage: openssl req -new -key KEY -out FILE.csr -subj \"/CN=name\"";
      const p=lPath(st,out);const cn=(subj.match(/CN=([^/]+)/)||[])[1]||"";st.files[p]={t:"f",owner:root?"root":st.user,group:root?"root":st.user,mode:"644",size:1000,content:"-----BEGIN CERTIFICATE REQUEST-----\n(base64)\n-----END CERTIFICATE REQUEST-----",csr:{cn,key:kp}};F.csr={path:p,cn,key:kp};return cn?"":"(no -subj given: in a real shell you'd now be prompted for the Common Name)"}
    if(sub==="x509"){const inn=val("-in"),p=lPath(st,inn||""),f=lF(st,p);if(!f)return `Could not open file or uri for loading certificate from ${inn||"(none)"}`;if(!lCan(st,p,4,root))return `Can't open ${inn}: Permission denied`;const c=f.cert;if(!c)return "Could not read certificate: not a PEM certificate";(F.x509=F.x509||[]).push(p);
      const parts=[];if(/subject/.test(fl))parts.push("subject=CN="+c.cn);if(/issuer/.test(fl))parts.push("issuer=CN="+c.issuer);if(/dates|startdate/.test(fl))parts.push("notBefore="+c.from);if(/dates|enddate/.test(fl))parts.push("notAfter="+c.to);
      if(/text/.test(fl)||!parts.length)parts.push(`Certificate:\n    Issuer: CN=${c.issuer}\n    Validity\n        Not Before: ${c.from}\n        Not After : ${c.to}\n    Subject: CN=${c.cn}\n    Public Key: RSA (${c.bits||2048} bit)\n    X509v3 Subject Alternative Name:\n        ${(c.san||[c.cn]).map(x=>"DNS:"+x).join(", ")}\n    Signature Algorithm: ${c.sig||"sha256WithRSAEncryption"}`);return parts.join("\n")}
    return "usage: openssl genrsa | req -new | x509 -in FILE -noout [-dates|-subject|-issuer|-text]"}
  case "nmap":{const host=pa[pa.length-1];if(!host)return "Nmap: no target specified";const S=(st.env.scan||{})[host];(F.nmap=F.nmap||[]).push(host);if(!S)return `Starting Nmap 7.95\nNote: Host seems down. If it is really up, but blocking our ping probes, try -Pn\nNmap done: 1 IP address (0 hosts up)`;
    const sv=/sV/.test(fl)||args.includes("-sV");if(sv)F.nmapSv=true;return `Starting Nmap 7.95\nNmap scan report for ${host}\nPORT      STATE  SERVICE${sv?"   VERSION":""}\n`+S.map(x=>`${(x.port+"/tcp").padEnd(9)} open   ${x.svc.padEnd(9)}${sv?" "+(x.ver||""):""}`).join("\n")+`\n\nNmap done: 1 IP address (1 host up)`}
  case "ss":case "netstat":{F.ss=true;if(root)F.ssRoot=true;const L=st.listen||[];return "State   Local Address:Port   Process\n"+L.map(x=>`LISTEN  ${(x.addr||"0.0.0.0")+":"+x.port}`.padEnd(30)+(root||x.user===st.user?`users:(("${x.proc}",pid=${x.pid}))`:"")).join("\n")+(root?"":"\n(run with sudo to see processes owned by other users)")}
  case "kill":{const pid=+pa[0];const p=(st.procs||[]).find(x=>x.pid===pid);if(!p)return `kill: (${pa[0]}) - No such process`;if(!root&&p.user!==st.user)return `kill: (${pid}) - Operation not permitted`;st.procs=st.procs.filter(x=>x!==p);st.listen=(st.listen||[]).filter(x=>x.pid!==pid);(F.killed=F.killed||[]).push(pid);return ""}
  case "crontab":{const u=val("-u")||st.user;if(u!==st.user&&!root)return "crontab: must be privileged to use -u";st.cron=st.cron||{};if(/l/.test(fl)){(F.cronList=F.cronList||[]).push(u);const c=st.cron[u]||[];return c.length?c.join("\n"):`no crontab for ${u}`}
    if(/r/.test(fl)){(F.cronRemoved=F.cronRemoved||[]).push(u);delete st.cron[u];return ""}return "usage: crontab -l | -r [-u user]"}
  case "usermod":case "passwd":{const u=pa[pa.length-1];
    if(cmd==="passwd"&&args.includes("-S")){if(!u)return "usage: passwd -S USER";if(!(st.users||[]).includes(u))return `passwd: user '${u}' does not exist`;const isL=!!(st.locked&&st.locked[u]);(F.passwdStatus=F.passwdStatus||[]).push(u);return `${u} ${isL?"L":"P"} 2026-12-01 0 99999 7 -1`}
    if(!(cmd==="usermod"&&/L/.test(fl))&&!(cmd==="passwd"&&/l/.test(fl)))return cmd==="usermod"?"usage: usermod -L USER (lock the account)":"usage: passwd -l|-S USER";if(!root)return needRoot();if(!(st.users||[]).includes(u))return `${cmd}: user '${u}' does not exist`;st.locked=st.locked||{};st.locked[u]=true;
    const sh=st.files&&st.files["/etc/shadow"];if(sh&&sh.content){sh.content=sh.content.split("\n").map(line=>{const pts=line.split(":");if(pts[0]===u&&pts[1]&&!/^[!*]/.test(pts[1])){pts[1]="!"+pts[1];return pts.join(":")}return line}).join("\n")}
    return cmd==="passwd"?"passwd: password changed.":""}
  case "ufw":{st.ufw=st.ufw||{active:false,rules:[]};const U=st.ufw;if(pa[0]==="status"){F.ufwStatus=true;return U.active?"Status: active\n\nTo                         Action      From\n"+U.rules.map(r=>`Anywhere                   DENY        ${r}`).join("\n"):"Status: inactive"}
    if(!root)return "ERROR: You need to be root to run this script";if(pa[0]==="enable"){U.active=true;return "Firewall is active and enabled on system startup"}
    if(pa[0]==="deny"&&pa[1]==="from"&&pa[2]){U.rules.push(pa[2]);return "Rule added"}return "usage: ufw status | ufw enable | ufw deny from IP"}
  default:return null}}
const _linExecSec=linExec;linExec=function(st,line){
  if(/\|/.test(line)&&!/\|\s*(sudo\s+)?tee\b/.test(line)){const segs=[];let cur="",q=null;for(const ch of line){if(q){if(ch===q)q=null;cur+=ch}else if(ch==='"'||ch==="'"){q=ch;cur+=ch}else if(ch==="|"){segs.push(cur.trim());cur=""}else cur+=ch}segs.push(cur.trim());
    const first=secExec(st,segs[0]);let out=first!==null&&first!==undefined?first:_linExecSec(st,segs[0]);let lines=String(out).split("\n");for(const s of segs.slice(1))lines=secFilter(lines,s);(st.flags.pipes=st.flags.pipes||[]).push(line);return lines.join("\n")}
  const r=secExec(st,line);return r!==null&&r!==undefined?r:_linExecSec(st,line)};
