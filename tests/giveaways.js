// Giveaway detector for written questions [obj, prompt, exhibit, correct|[two], [wrong...], expl, [why...]].
// A "giveaway" is a question someone can answer by matching words instead of knowing the topic.
//
//  echo:   single-answer, no exhibit: the correct option repeats 2+ distinctive words from the prompt that no wrong
//          option uses. Tests fail on any.
//  number: no exhibit: a number from the prompt ("6 GHz", "230 V", "16 GB") reappears in a correct option, as 6, 6E,
//          16GB..., while no wrong option uses any of the prompt's numbers. This is the "6 GHz -> Wi-Fi 6E" tell that
//          started the v37 cleanup; the first version of this file missed it. Tests fail on any.
//  silly:  a wrong option that rules itself out ("regardless of", "doesn't matter", "without checking", ...). Tests fail on any.
//  lone:   single-answer, no exhibit: the correct option is the ONLY option that repeats any distinctive prompt word,
//          so someone matching words has nothing else to pick. Tests fail on any.
//  single: single-answer, no exhibit: exactly one distinctive prompt word is repeated only by the correct option.
//          Weaker signal: when the wrong options repeat other prompt words ("The static route" vs "The OSPF route" for a
//          prompt naming both) nothing stands out. Each exam caps it with EXAM.maxSingleEcho: lower the cap as questions
//          are fixed, never raise it, and new questions can't add more.
//
// Distinctive words: 5+ letters, anything with a digit, or an all-caps acronym of 3+ characters (DHCP, OSPF, NVR).
// Plurals are folded ("routers" = "router", "VLANs" = "VLAN"), so rewording "all routers" to "every router" doesn't hide an echo.
// Questions with an exhibit are exempt from echo/number/single: they have to quote their exhibit.
const STOP = new Set(("about above after again against all also always among another answer any are around based because been before being below best between both but " +
  "can cannot change choose could does doing during each either every exhibit first following from further have having here into its itself just least likely " +
  "more most must need needs next only other over same should since some such than that their them then there these they this those through under until upon " +
  "using very want what when where which while with would your network networks device devices traffic server servers client clients users technician " +
  "administrator engineer company office problem issue doesn haven wouldn couldn shouldn weren").split(" ")); // "doesn" etc. are contraction stems ("doesn't")
const plain = s => String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ");
const fold = t => (t.length >= 6 && /[a-z]s$/.test(t) && !/ss$/.test(t)) ? t.slice(0, -1) : t;
function words(s) {
  const out = new Set();
  for (const m of plain(s).matchAll(/[A-Za-z0-9][A-Za-z0-9.\-\/+]*[A-Za-z0-9+]/g)) {
    const o = m[0], t = o.toLowerCase();
    if (STOP.has(t)) continue;
    if (o.length >= 4 && /^[A-Z][A-Z0-9+\-]+s$/.test(o)) { out.add(t.slice(0, -1)); continue; } // acronym plural: NICs = NIC
    if (/\d/.test(t) || t.length >= 5 || (o.length >= 3 && /^[A-Z][A-Z0-9+\-]+$/.test(o))) out.add(fold(t));
  }
  return out;
}
// whole numbers written in the prompt: "6", "2.4", "230", "2242" (not the 1 in 802.1D or the 2 in M.2)
const numbers = s => new Set(plain(s).toLowerCase().match(/(?<![a-z0-9.\-])\d+(?:\.\d+)*(?![0-9a-z]|\.\d)/g) || []);
// the leading number of each token in an option: "6e" -> 6, "16gb" -> 16, "2.5" -> 2.5, "230" -> 230
const leads = s => new Set((plain(s).toLowerCase().match(/(?<![a-z0-9.\-])\d+(?:\.\d+)*/g) || []));
const SILLY = /\b(regardless of|doesn't matter|does not matter|without checking|without telling|without testing|ignore it|ignore the rest|anyway|at random|just guess)\b/i;
module.exports = function giveaways(qs, keyOf) {
  keyOf = keyOf || (i => "q" + i);
  const echo = [], silly = [], number = [], single = [], lone = [];
  qs.forEach((q, i) => {
    const cor = [].concat(q[3]), wr = q[4];
    if (wr.some(w => SILLY.test(plain(w))) && !cor.some(c => SILLY.test(plain(c)))) silly.push(keyOf(i));
    if (q[2]) return;
    const sn = numbers(q[1]);
    if (sn.size && !wr.some(w => [...leads(w)].some(n => sn.has(n)))) {
      const hit = [...new Set(cor.flatMap(c => [...leads(c)]).filter(n => sn.has(n)))];
      if (hit.length) number.push(keyOf(i) + " (" + hit.join(", ") + ")");
    }
    if (Array.isArray(q[3])) return;
    const st = words(q[1]), W = wr.map(words);
    const hit = [...words(cor[0])].filter(t => st.has(t) && !W.some(w => w.has(t)));
    if (hit.length && !W.some(w => [...w].some(t => st.has(t)))) lone.push(keyOf(i) + " (" + hit.join(", ") + ")");
    if (hit.length >= 2) echo.push(keyOf(i) + " (" + hit.join(", ") + ")");
    else if (hit.length === 1) single.push(keyOf(i) + " (" + hit[0] + ")");
  });
  return { echo, silly, number, single, lone };
};
