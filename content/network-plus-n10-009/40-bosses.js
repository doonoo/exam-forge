/* ================= Network+: the boss of each domain and the final boss =================
   ab = what it does from half health on: rush (25 s per question), shield (only Sure hits), regen (+1 health a turn), jam (no tools), fog (Sure or Guess only).
   seed = which creature engine/boss.js draws. say = what it says when you miss. */
EXAM.bosses={
 "1":{n:"The Encapsulator",line:"It wraps every answer in seven layers and hopes you lose count.",ab:"shield",seed:"s77",
  say:["Which layer was that again?","Headers on headers on headers.","You peeled the wrong layer.","That address isn't even in this subnet."]},
 "2":{n:"Loop Lord",line:"It never blocks a port and it never stops forwarding.",ab:"rush",seed:"s55",
  say:["Round and round we go.","Spanning tree can't save you now.","Wrong VLAN, technician.","Forwarding. Forever."]},
 "3":{n:"Ghost in the Rack",line:"An undocumented change from three years ago. Nobody knows what it does.",ab:"fog",seed:"s28",
  say:["It's not in the documentation.","Nobody logged that change.","The diagram is out of date.","Did you check the baseline?"]},
 "4":{n:"Evil Twin",line:"Same SSID, stronger signal, worse intentions.",ab:"jam",seed:"s18",
  say:["You joined the wrong network.","Looks just like the real one.","I'll take those credentials.","Trust me, I'm the gateway."]},
 "5":{n:"The Intermittent",line:"Works when you watch it. Fails when you leave.",ab:"regen",seed:"s43",
  say:["It was working a minute ago.","Did you test your theory?","Back again.","Cannot reproduce."]},
 final:{n:"The Outage",line:"Every site is down, the phones are ringing, and it's 4:55 on a Friday.",seed:"s61",
  say:["It's always DNS. Except today.","The ticket queue just doubled.","Management is on line one.","No rollback plan? Bold."]}};
