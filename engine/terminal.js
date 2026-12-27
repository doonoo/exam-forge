/* =====================================================================
   COMMAND LINES — termExec(st, line) runs one line on a lab's machine
   (st, made by the lab's init()) and returns what the window shows.
   The two shells are WINDOWS (windows.js) and LINUX (linux.js). They have
   the same doors: exec, prompt, parts, tab, save and close. Both note what
   a command did in st.flags, for the tasks of a lab, and keep what belongs
   to the window (variables, an open question or editor) in st.sh.
   ===================================================================== */
const ip4n=s=>{const m=String(s||"").match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);return m?m.slice(1).map(Number):null};
function sameNet(a,b,mask){const A=ip4n(a),B=ip4n(b),M=ip4n(mask);if(!A||!B||!M)return false;return A.every((x,i)=>(x&M[i])===(B[i]&M[i]))}
const shellOf=st=>st.shell==="linux"?LINUX:WINDOWS;
const termPrompt=st=>shellOf(st).prompt(st);
function termExec(st,line){line=String(line||"").trim();const ask=!!(st.sh&&st.sh.ask);if(!line&&!ask)return "";st.hist=st.hist||[];if(line)st.hist.push(line);st.flags=st.flags||{};
  try{return shellOf(st).exec(st,line)}catch(e){return "Error: "+e.message}}
/* for the tasks of a lab: is there a folder at this path? */
const wIsDir=(st,p)=>WINDOWS.isDir(st,p);
