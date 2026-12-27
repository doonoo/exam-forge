/* ================= A+ Core 1: the boss of each domain and the final boss =================
   ab = what it does from half health on: rush (25 s per question), shield (only Sure hits), regen (+1 health a turn), jam (no tools), fog (Sure or Guess only).
   seed = which creature engine/boss.js draws. say = what it says when you miss. */
EXAM.bosses={
 "1":{n:"Swollen Cell",line:"A battery that keeps growing. Whatever you do, don't puncture it.",ab:"rush",seed:"s67",
  say:["Is the trackpad supposed to bulge?","Feel that heat?","That connector only fits one way. Not that way.","The screen was fine until you opened it."]},
 "2":{n:"Rogue DHCP",line:"Handing out addresses nobody asked for since Tuesday.",ab:"fog",seed:"s4",
  say:["Have an address. Any address.","That gateway is mine.","169.254 again? How sad.","Wrong port, technician."]},
 "3":{n:"Tray Two",line:"It says there's paper jammed in Tray Two. There is no Tray Two.",ab:"jam",seed:"s78",
  say:["Please open the door you just closed.","Toner low. Toner is always low.","Wrong slot.","That was the last good roller."]},
 "4":{n:"VM Sprawl",line:"Somebody cloned a test machine once. Now there are four hundred.",ab:"regen",seed:"s74",
  say:["Cloned. Again.","Who's paying for all this?","You shut down the wrong one.","A snapshot of a snapshot of a snapshot."]},
 "5":{n:"No POST",line:"Fans spin. No picture. No beep. No clue.",ab:"shield",seed:"s63",
  say:["Did you reseat the memory?","It worked before you touched it.","Try swapping the part you already swapped.","Listen closely. Nothing."]},
 final:{n:"The Frankenbuild",line:"Parts from nine machines, no manual, and it has to ship by five.",seed:"s14",
  say:["That leftover screw was important.","None of these parts match.","Which cable did you forget?","It boots. Sometimes."]}};
