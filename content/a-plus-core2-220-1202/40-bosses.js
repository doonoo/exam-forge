/* ================= A+ Core 2: the boss of each domain and the final boss =================
   ab = what it does from half health on: rush (25 s per question), shield (only Sure hits), regen (+1 health a turn), jam (no tools), fog (Sure or Guess only).
   seed = which creature engine/boss.js draws. say = what it says when you miss. */
EXAM.bosses={
 "1":{n:"Blue Screen",line:"Your PC ran into a problem. The problem is me.",ab:"rush",seed:"s47",
  say:["Collecting error info. Zero percent complete.","You did save your work, didn't you?","Wrong tool. Try the one you never open.","Restarting in three, two…"]},
 "2":{n:"Phishmonger",line:"Urgent: your account closes in ten minutes. Click here.",ab:"fog",seed:"s30",
  say:["Thanks for the password.","You read the display name, not the address.","A padlock doesn't make me honest.","Act now. Think later."]},
 "3":{n:"Pop-Up Hydra",line:"Close one window and two more open.",ab:"regen",seed:"s54",
  say:["Two more for you.","You skipped quarantine, didn't you?","I'm still in the startup list.","I live in your restore points."]},
 "4":{n:"The Undocumented Change",line:"Someone changed something on Friday at 4:55. They left no note.",ab:"jam",seed:"s72",
  say:["What rollback plan?","Nobody told the users.","There's no ticket for that.","Who approved that answer?"]},
 final:{n:"The Ticket Queue",line:"Eighty-seven open tickets, and every one is marked urgent.",seed:"s73",
  say:["Another one just came in.","Have you tried turning it off and on again?","They replied to all.","The user says it's still broken."]}};
