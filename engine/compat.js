/* =====================================================================
   COMPAT — small helpers the modules moved from the Network+ game expect
   (Config Lab, Network Lab, subnetting). Safe no-ops for other exams.
   ===================================================================== */
function tEsc(s){return esc(String(s==null?"":s))}
function rr(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function confetti(){if(typeof fxConfetti==="function")fxConfetti()}
function labsHub(){labList()}
