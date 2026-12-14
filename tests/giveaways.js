// Giveaway detector for written questions [obj, prompt, exhibit, correct|[two], [wrong...], expl, [why...]].
// echo:  a single-answer question with no exhibit whose correct option repeats 2+ distinctive stem words
//        (5+ letters or containing a digit) that no wrong option uses, so it can be picked by word-matching.
// silly: a wrong option that rules itself out ("regardless of", "doesn't matter", "without checking", ...).
const STOP = new Set(("about above after again against all also always among another answer any are around based because been before being below best between both but " +
  "can cannot change choose could does doing during each either every exhibit first following from further have having here into its itself just least likely " +
  "more most must need needs next only other over same should since some such than that their them then there these they this those through under until upon " +
  "using very want what when where which while with would your network networks device devices traffic server servers client clients users technician " +
  "administrator engineer company office problem issue").split(" "));
const plain = s => String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").toLowerCase();
const words = s => new Set((plain(s).match(/[a-z0-9][a-z0-9.\-\/]*[a-z0-9]/g) || []).filter(t => !STOP.has(t) && (/\d/.test(t) || t.length >= 5)));
const SILLY = /\b(regardless of|doesn't matter|does not matter|without checking|without telling|without testing|ignore it|ignore the rest|anyway|at random|just guess)\b/i;
module.exports = function giveaways(qs, keyOf) {
  keyOf = keyOf || (i => "q" + i);
  const echo = [], silly = [];
  qs.forEach((q, i) => {
    const cor = [].concat(q[3]), wr = q[4];
    if (wr.some(w => SILLY.test(plain(w))) && !cor.some(c => SILLY.test(plain(c)))) silly.push(keyOf(i));
    if (q[2] || Array.isArray(q[3])) return;
    const st = words(q[1]), W = wr.map(words);
    const hit = [...words(cor[0])].filter(t => st.has(t) && !W.some(w => w.has(t)));
    if (hit.length >= 2) echo.push(keyOf(i) + " (" + hit.join(", ") + ")");
  });
  return { echo, silly };
};
