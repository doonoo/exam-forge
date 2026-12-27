/* ================= Security+: the boss of each domain and the final boss =================
   ab = what it does from half health on: rush (25 s per question), shield (only Sure hits), regen (+1 health a turn), jam (no tools), fog (Sure or Guess only).
   seed = which creature engine/boss.js draws. say = what it says when you miss. */
EXAM.bosses={
 "1":{n:"Null Cipher",line:"It encrypts nothing and tells everyone it's secure.",ab:"shield",seed:"s37",
  say:["That hash had no salt.","I read that in plain text.","Public key or private key? Pick one.","Signed is not the same as secret."]},
 "2":{n:"Zero Day",line:"Nobody has a patch for it. Not even the vendor.",ab:"rush",seed:"s48",
  say:["No signature for me.","You patched the wrong server.","I was in before you logged on.","That wasn't phishing. It was vishing."]},
 "3":{n:"Flat Network",line:"One subnet, four hundred hosts, and all of them trust each other.",ab:"regen",seed:"s58",
  say:["One host down. I moved to the next.","What segmentation?","Everything trusts everything here.","Your firewall is facing the wrong way."]},
 "4":{n:"Alert Storm",line:"Nine thousand alerts this morning. One of them is real.",ab:"fog",seed:"s70",
  say:["You just closed the real one.","False positive. Or was it?","Nine thousand more on the way.","Check the time stamps again."]},
 "5":{n:"Paper Tiger",line:"The policy is perfect. Nobody has ever read it.",ab:"jam",seed:"s32",
  say:["That's a standard, not a policy.","Where's your evidence?","The risk register says otherwise.","Who owns that risk? Not you."]},
 final:{n:"The Breach",line:"It's been inside for two hundred days. You found out from a reporter.",seed:"s40",
  say:["I already have your backups.","Which log told you that? I cleared it.","Legal wants a word.","Still inside."]}};
