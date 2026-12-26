/* =====================================================================
   CALCULATOR — a standard one and an IPv4 subnet calculator, in a sheet that opens
   from the header, from any round and from Reference. The expression parser is written
   by hand, so nothing typed here is ever run as code.
   ===================================================================== */
const CALC = {
  open: false,
  tab: "std",
  expr: "",
  disp: "0",
  hist: [],
  justEval: false,
  ip: "192.168.10.45",
  p: 26,
  maskTxt: "255.255.255.192",
  needHosts: "50",
  cmpIp: ""
};

/* ---------- Standard Calculator: safe recursive-descent parser ---------- */
function calcTokenize(raw) {
  const s = String(raw || "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/√/g, "sqrt")
    .replace(/\s+/g, "");
  if (!s) return { ok: false, err: "Empty" };
  const rawToks = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/[0-9.]/.test(ch)) {
      let num = "";
      let dots = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === ".") dots++;
        if (dots > 1) return { ok: false, err: "Error" };
        num += s[i++];
      }
      if (num === ".") return { ok: false, err: "Error" };
      rawToks.push({ t: "num", v: parseFloat(num) });
    } else if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++];
      const low = id.toLowerCase();
      if (low === "sqrt") rawToks.push({ t: "fn", v: "sqrt" });
      else if (low === "x" && rawToks.length) rawToks.push({ t: "op", v: "*" });
      else return { ok: false, err: "Error" };
    } else if ("+-*/^%".includes(ch)) {
      rawToks.push({ t: "op", v: ch });
      i++;
    } else if (ch === "(" || ch === ")") {
      rawToks.push({ t: ch, v: ch });
      i++;
    } else {
      return { ok: false, err: "Error" };
    }
  }
  // Insert implicit multiplication: 2(3), (2)(3), 2sqrt(9), 50%(2)
  const toks = [];
  for (let k = 0; k < rawToks.length; k++) {
    const cur = rawToks[k];
    if (k > 0) {
      const prev = rawToks[k - 1];
      const prevEndsVal = prev.t === "num" || prev.t === ")" || (prev.t === "op" && prev.v === "%");
      const curStartsVal = cur.t === "num" || cur.t === "(" || cur.t === "fn";
      if (prevEndsVal && curStartsVal) toks.push({ t: "op", v: "*" });
    }
    toks.push(cur);
  }
  return { ok: true, toks };
}

function calcEval(raw) {
  const tk = calcTokenize(raw);
  if (!tk.ok) return tk;
  const toks = tk.toks;
  let pos = 0;
  const peek = () => toks[pos] || null;
  const next = () => toks[pos++] || null;

  function parseExpr() {
    let val = parseTerm();
    while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
      const op = next().v;
      const rhs = parseTerm();
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm() {
    let val = parseUnary();
    while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/")) {
      const op = next().v;
      const rhs = parseUnary();
      if (op === "/" && rhs === 0) throw new Error("Div0");
      val = op === "*" ? val * rhs : val / rhs;
    }
    return val;
  }
  function parseUnary() {
    if (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
      const op = next().v;
      const val = parseUnary();
      return op === "-" ? -val : val;
    }
    return parsePower();
  }
  function parsePower() {
    const base = parsePostfix();
    if (peek() && peek().t === "op" && peek().v === "^") {
      next();
      const exp = parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }
  function parsePostfix() {
    let val = parsePrimary();
    while (peek() && peek().t === "op" && peek().v === "%") {
      next();
      val = val / 100;
    }
    return val;
  }
  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error("Incomplete");
    if (t.t === "num") { next(); return t.v; }
    if (t.t === "fn" && t.v === "sqrt") {
      next();
      const lp = next();
      if (!lp || lp.t !== "(") throw new Error("Expected (");
      const v = parseExpr();
      const rp = next();
      if (!rp || rp.t !== ")") throw new Error("Expected )");
      if (v < 0) throw new Error("Domain");
      return Math.sqrt(v);
    }
    if (t.t === "(") {
      next();
      const v = parseExpr();
      const rp = next();
      if (!rp || rp.t !== ")") throw new Error("Expected )");
      return v;
    }
    throw new Error("Unexpected");
  }

  try {
    const val = parseExpr();
    if (pos !== toks.length || !Number.isFinite(val)) return { ok: false, err: "Error" };
    const clean = Math.abs(val) < 1e-12 ? 0 : Number(val.toPrecision(12));
    return { ok: true, value: clean, text: String(clean) };
  } catch (e) {
    return { ok: false, err: "Error" };
  }
}

function calcNumMeta(val) {
  if (!Number.isSafeInteger(val) || val < 0 || val > 0xFFFFFFFF) return "";
  return `HEX 0x${val.toString(16).toUpperCase()} · BIN ${val.toString(2)}`;
}

function calcUpdateStdDom() {
  const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
  const num = CALC.disp === "Error" ? NaN : Number(CALC.disp);
  set("calcexpr", CALC.expr && CALC.expr !== CALC.disp ? CALC.expr : " ");
  set("calcval", CALC.disp);
  set("calcmeta", Number.isFinite(num) && /^-?\d+$/.test(CALC.disp) ? calcNumMeta(num) : "");
  put("calchist", CALC.hist.map((h, i) => `<button type="button" class="chipt" onclick="calcUseHist(${i})" title="Use this result">${esc(h.e)} = <b>${esc(h.r)}</b></button>`).join(""));
}

function calcPress(tok) {
  const isOp = t => ["+", "-", "*", "/", "^", "%"].includes(t);
  if (tok === "C") {
    CALC.expr = "";
    CALC.disp = "0";
    CALC.justEval = false;
  } else if (tok === "BKSP") {
    if (CALC.justEval) {
      CALC.expr = "";
      CALC.disp = "0";
      CALC.justEval = false;
    } else {
      CALC.expr = CALC.expr.slice(0, -1);
      CALC.disp = CALC.expr || "0";
    }
  } else if (tok === "NEG") {
    if (CALC.disp === "Error") {
      CALC.expr = "-";
      CALC.disp = "-";
      CALC.justEval = false;
    } else if (!CALC.expr) {
      CALC.expr = "-";
      CALC.disp = "-";
    } else if (CALC.justEval) {
      CALC.expr = CALC.expr.startsWith("-") ? CALC.expr.slice(1) : "-" + CALC.expr;
      CALC.disp = CALC.expr;
      CALC.justEval = false;
    } else if (CALC.expr.startsWith("-") && !/[+\-*/^]/.test(CALC.expr.slice(1))) {
      CALC.expr = CALC.expr.slice(1);
      CALC.disp = CALC.expr || "0";
    } else {
      CALC.expr = "-" + (/[+\-*/^]/.test(CALC.expr) ? `(${CALC.expr})` : CALC.expr);
      CALC.disp = CALC.expr;
    }
  } else if (tok === "2X") {
    if (CALC.justEval) {
      CALC.expr = "2^";
      CALC.justEval = false;
    } else {
      CALC.expr += "2^";
    }
    CALC.disp = CALC.expr;
  } else if (tok === "SQRT") {
    if (CALC.justEval) {
      CALC.expr = "sqrt(";
      CALC.justEval = false;
    } else {
      CALC.expr += "sqrt(";
    }
    CALC.disp = CALC.expr;
  } else if (tok === "=") {
    const raw = (CALC.expr || CALC.disp).trim();
    if (!raw || raw === "Error") return;
    const res = calcEval(raw);
    if (res.ok) {
      CALC.hist.unshift({ e: raw, r: res.text });
      if (CALC.hist.length > 6) CALC.hist.pop();
      CALC.disp = res.text;
      CALC.expr = res.text;
      CALC.justEval = true;
    } else {
      CALC.disp = "Error";
      CALC.justEval = true;
    }
  } else {
    if (CALC.justEval) {
      if (isOp(tok)) {
        CALC.expr = CALC.disp === "Error" ? "0" + tok : CALC.disp + tok;
      } else {
        CALC.expr = tok;
      }
      CALC.justEval = false;
    } else {
      CALC.expr += tok;
    }
    CALC.disp = CALC.expr || "0";
  }
  if (CALC.open && CALC.tab === "std") calcUpdateStdDom();
}

function calcUseHist(i) {
  const item = CALC.hist[i];
  if (!item) return;
  CALC.expr = item.r;
  CALC.disp = item.r;
  CALC.justEval = false;
  if (CALC.open && CALC.tab === "std") calcUpdateStdDom();
}

function calcCopy(text) {
  const s = String(text == null ? "" : text);
  if (!s) return;
  try {
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toast("Copied"), () => toast("This browser doesn't allow copying"));
      return;
    }
  } catch (e) {}
  toast(esc(s));
}

/* one more line in the notes of the running round */
const calcInRound = () => !!(R && !R.finished);
function calcToNotes(text) {
  const line = String(text == null ? "" : text).trim();
  if (!calcInRound() || !line) return;
  const next = R.notes ? R.notes + "\n" + line : line;
  setScratchpad(next);
  const t = document.getElementById("padtxt");
  if (t) t.value = next;
  toast("Added to your notes");
}

/* ---------- IPv4 Subnetting Calculator ---------- */
function parseIpv4(str) {
  const m = String(str || "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const a = m.slice(1).map(Number);
  return a.every(o => o >= 0 && o <= 255) ? a : null;
}

function maskToPrefix(str) {
  const s = String(str == null ? "" : str).trim();
  if (!s) return null;
  const pm = s.match(/^\/?(\d{1,2})$/);
  if (pm) {
    const p = +pm[1];
    return p >= 0 && p <= 32 ? p : null;
  }
  const a = parseIpv4(s);
  if (!a) return null;
  const m = ip2i(a);
  for (let p = 0; p <= 32; p++) {
    if (maskOf(p) === m) return p;
  }
  return null;
}

function ipScope(a) {
  const [o1, o2] = a;
  const cls = o1 <= 127 ? "Class A" : o1 <= 191 ? "Class B" : o1 <= 223 ? "Class C" : o1 <= 239 ? "Class D (Multicast)" : "Class E (Reserved)";
  let scope = "Public";
  if (o1 === 0) scope = "Reserved (current network)";
  else if (o1 === 127) scope = "Loopback";
  else if (o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168)) scope = "Private (RFC 1918)";
  else if (o1 === 169 && o2 === 254) scope = "Link-local (APIPA)";
  else if (o1 === 100 && o2 >= 64 && o2 <= 127) scope = "Shared (CGNAT RFC 6598)";
  else if (o1 >= 224 && o1 <= 239) scope = "Multicast";
  else if (o1 >= 240) scope = "Reserved / Experimental";
  return { cls, scope };
}

function subnetCalcInfo(ipInput, maskOrPrefix) {
  let rawIp = String(ipInput || "").trim();
  let p = null;
  if (rawIp.includes("/")) {
    const parts = rawIp.split("/");
    if (parts.length !== 2) return { ok: false, err: "Type an address like 192.168.10.45/26." };
    rawIp = parts[0].trim();
    p = maskToPrefix(parts[1]);
    if (p == null) return { ok: false, err: "A prefix is a number from 0 to 32." };
  }
  const a = parseIpv4(rawIp);
  if (!a) return { ok: false, err: "An IPv4 address has four numbers from 0 to 255." };
  if (p == null) {
    p = maskToPrefix(maskOrPrefix);
    if (p == null) return { ok: false, err: "That isn't a valid mask. In binary a mask is all ones, then all zeros." };
  }
  const ipI = ip2i(a);
  const m = maskOf(p);
  const wc = (~m) >>> 0;
  const netI = (ipI & m) >>> 0;
  const bcI = (netI | wc) >>> 0;
  const net = i2ip(netI);
  const bc = i2ip(bcI);
  const total = Math.pow(2, 32 - p);
  const usable = p === 32 ? 1 : p === 31 ? 2 : Math.max(0, total - 2);
  const usableNote = p === 32 ? "1, a single host" : p === 31 ? "2, for a point-to-point link" : usable.toLocaleString();
  const first = p === 32 ? net : p === 31 ? net : i2ip((netI + 1) >>> 0);
  const last = p === 32 ? net : p === 31 ? bc : i2ip((bcI - 1) >>> 0);
  const nextNet = (p === 0 || bcI === 0xFFFFFFFF) ? null : i2ip((bcI + 1) >>> 0);
  const { cls, scope } = ipScope(a);
  const magic = p >= 1 && p <= 30 ? explainBlock(ipI, p) : "";
  return {
    ok: true, ip: a.join("."), ipI, p, m,
    mask: i2ip(m), wildcard: i2ip(wc),
    netI, net, bcI, bc,
    first, last, nextNet,
    total, usable, usableNote,
    cls, scope, magic
  };
}

function hostsToSubnet(n) {
  const num = Number(String(n == null ? "" : n).trim());
  if (!Number.isSafeInteger(num) || num < 1 || num > 4294967294) {
    return { ok: false, err: "Type a whole number from 1 to 4,294,967,294." };
  }
  let p = 30;
  while (p > 0 && Math.pow(2, 32 - p) - 2 < num) p--;
  const total = Math.pow(2, 32 - p);
  return { ok: true, need: num, p, mask: i2ip(maskOf(p)), total, usable: total - 2 };
}

function sameSubnetCheck(ipA, ipB, p) {
  const a = parseIpv4(ipA);
  const b = parseIpv4(ipB);
  if (!a || !b || !Number.isInteger(p) || p < 0 || p > 32) {
    return { ok: false, err: "Type a second full IPv4 address." };
  }
  const m = maskOf(p);
  const netA = (ip2i(a) & m) >>> 0;
  const netB = (ip2i(b) & m) >>> 0;
  return { ok: true, same: netA === netB, netA: i2ip(netA), netB: i2ip(netB), p };
}

function subnetSummaryLine(info) {
  if (!info || !info.ok) return "";
  return `${info.ip}/${info.p} (${info.mask}) | Network ${info.net} | Hosts ${info.first} to ${info.last} | Broadcast ${info.bc} | Usable ${info.usable}`;
}

function calcSubnetUpdate(from) {
  const ipEl = document.getElementById("sc_ip");
  const preEl = document.getElementById("sc_pre");
  const maskEl = document.getElementById("sc_mask");
  const hEl = document.getElementById("sc_hosts");
  const cmpEl = document.getElementById("sc_cmp");
  if (from === "ip" && ipEl) {
    CALC.ip = ipEl.value;
    if (CALC.ip.includes("/")) {
      const m = CALC.ip.split("/")[1];
      const p = maskToPrefix(m);
      if (p != null) {
        CALC.p = p;
        CALC.maskTxt = i2ip(maskOf(p));
        if (preEl) preEl.value = String(p);
        if (maskEl) maskEl.value = CALC.maskTxt;
      }
    }
  } else if (from === "pre" && preEl) {
    const p = maskToPrefix(preEl.value);
    if (p != null) {
      CALC.p = p;
      CALC.maskTxt = i2ip(maskOf(p));
      if (maskEl) maskEl.value = CALC.maskTxt;
      if (CALC.ip.includes("/")) {
        CALC.ip = CALC.ip.split("/")[0].trim() + "/" + p;
        if (ipEl) ipEl.value = CALC.ip;
      }
    }
  } else if (from === "mask" && maskEl) {
    CALC.maskTxt = maskEl.value;
    const p = maskToPrefix(CALC.maskTxt);
    if (p != null) {
      CALC.p = p;
      if (preEl) preEl.value = String(p);
      if (CALC.ip.includes("/")) {
        CALC.ip = CALC.ip.split("/")[0].trim() + "/" + p;
        if (ipEl) ipEl.value = CALC.ip;
      }
    }
  } else if (from === "hosts" && hEl) {
    CALC.needHosts = hEl.value;
  } else if (from === "cmp" && cmpEl) {
    CALC.cmpIp = cmpEl.value;
  }
  calcRenderSubnetOut();
}

function calcApplyPrefix(p) {
  CALC.p = p;
  CALC.maskTxt = i2ip(maskOf(p));
  if (CALC.ip.includes("/")) CALC.ip = CALC.ip.split("/")[0].trim() + "/" + p;
  const ipEl = document.getElementById("sc_ip");
  const preEl = document.getElementById("sc_pre");
  const maskEl = document.getElementById("sc_mask");
  if (ipEl) ipEl.value = CALC.ip;
  if (preEl) preEl.value = String(p);
  if (maskEl) maskEl.value = CALC.maskTxt;
  calcRenderSubnetOut();
}

function calcRenderSubnetOut() {
  const info = subnetCalcInfo(CALC.ip, CALC.maskTxt), err = t => `<p class="note bad">${esc(t)}</p>`;
  if (!info.ok) put("sc_out", err(info.err));
  else {
    const sum = esc(JSON.stringify(subnetSummaryLine(info))), row = (k, v, m) => `<div><dt>${k}</dt><dd class="${m ? "" : "mono"}">${v}</dd></div>`;
    put("sc_out", `<dl class="facts scgrid">${row("Network", `${info.net}/${info.p}`)}${row("Usable hosts", `${info.first} to ${info.last}`)}${row("Broadcast", info.bc)}${row("Next subnet", info.nextNet || "none, this is the end of IPv4")}${row("Subnet mask", info.mask)}${row("Wildcard mask", info.wildcard)}${row("Addresses", `${info.total.toLocaleString()} in total, usable: ${info.usableNote}`, 1)}${row("Kind", `${esc(info.cls)}, ${esc(info.scope)}`, 1)}</dl>
      ${bitsHtml(info.ipI, info.p)}${info.magic ? `${blocksHtml(info.ipI, info.p)}<p class="note">${info.magic}</p>` : ""}
      <div class="row"><button type="button" class="btn ghost sm" onclick="calcCopy(${sum})">Copy</button>${calcInRound() ? `<button type="button" class="btn ghost sm" onclick="calcToNotes(${sum})">${ic("note")}Add to notes</button>` : ""}</div>`);
  }
  if (!String(CALC.needHosts || "").trim()) put("sc_hout", "");
  else {
    const h = hostsToSubnet(CALC.needHosts);
    put("sc_hout", h.ok ? `<p class="note"><b class="mono">/${h.p}</b> (${h.mask}) has ${h.usable.toLocaleString()} usable hosts. <button type="button" class="lk" onclick="calcApplyPrefix(${h.p})">Use /${h.p} above</button></p>` : err(h.err));
  }
  if (!info.ok || !String(CALC.cmpIp || "").trim()) put("sc_cout", "");
  else {
    const c = sameSubnetCheck(info.ip, CALC.cmpIp, info.p);
    put("sc_cout", c.ok ? `<p class="note ${c.same ? "good" : "bad"}">${ic(c.same ? "check" : "x")} <b>${c.same ? "Same subnet." : "Different subnets."}</b> ${c.same ? `Both are in <span class="mono">${c.netA}/${c.p}</span>, so they talk directly.` : `One is in <span class="mono">${c.netA}/${c.p}</span>, the other in <span class="mono">${c.netB}/${c.p}</span>, so traffic goes through the gateway.`}</p>` : err(c.err));
  }
}

/* ---------- the sheet and its keys ---------- */
function openCalc(tab) {
  if (tab === "std" || tab === "subnet") CALC.tab = tab;
  CALC.open = true;
  calcRender();
}
const closeCalc = () => closeModal();
on("closed", () => { CALC.open = false; });

function calcSetTab(tab) {
  CALC.tab = tab === "subnet" ? "subnet" : "std";
  calcRender();
}

const CALC_KEYS = [["(", "("], [")", ")"], ["^", "x<sup>y</sup>"], ["2X", "2<sup>x</sup>"], ["SQRT", "√"],
  ["C", "C", "clr"], ["BKSP", "⌫"], ["%", "%"], ["/", "÷"], ["7", "7", "n"], ["8", "8", "n"], ["9", "9", "n"], ["*", "×"],
  ["4", "4", "n"], ["5", "5", "n"], ["6", "6", "n"], ["-", "−"], ["1", "1", "n"], ["2", "2", "n"], ["3", "3", "n"], ["+", "+"], ["NEG", "±"], ["0", "0", "n"], [".", ".", "n"], ["=", "=", "eq"]];
const CALC_SAY = { "^": "to the power of", "2X": "2 to the power of", SQRT: "square root", C: "clear", BKSP: "delete", "/": "divided by", "*": "times", "-": "minus", "+": "plus", NEG: "plus or minus", "=": "equals" };

function calcRender() {
  const key = ([k, l, c]) => `<button type="button" class="calckey ${c || "op"}" onclick="calcPress('${k}')" aria-label="${CALC_SAY[k] || k}">${l}</button>`;
  const std = `<div class="calcdisp" aria-live="polite"><div class="calcexpr mono" id="calcexpr"></div><div class="calcval mono" id="calcval"></div><div class="calcmeta mono" id="calcmeta"></div></div>
    <div class="calckeys fn">${CALC_KEYS.slice(0, 5).map(key).join("")}</div><div class="calckeys">${CALC_KEYS.slice(5).map(key).join("")}</div>
    <div class="row"><button type="button" class="btn ghost sm" onclick="calcCopy(CALC.disp)">Copy</button>${calcInRound() ? `<button type="button" class="btn ghost sm" onclick="calcToNotes((CALC.hist.length&&CALC.justEval?CALC.hist[0].e+' = ':'')+CALC.disp)">${ic("note")}Add to notes</button>` : ""}</div>
    <div class="chips calchist" id="calchist"></div>`;
  const fld = (id, l, inp) => `<div class="lbf"><label class="lbl" for="${id}">${l}</label>${inp}</div>`, ed = (id, v, ph, on, x) => `<input id="${id}" class="ans" value="${esc(v)}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" ${x || 'inputmode="decimal"'} oninput="calcSubnetUpdate('${on}')">`;
  const sub = `<div class="scin">${fld("sc_ip", "Address", ed("sc_ip", CALC.ip, "192.168.10.45/26", "ip", 'inputmode="text"'))}${fld("sc_pre", "Prefix", `<select id="sc_pre" class="ans" onchange="calcSubnetUpdate('pre')">${Array.from({ length: 33 }, (_, p) => `<option value="${p}" ${CALC.p === p ? "selected" : ""}>/${p}</option>`).join("")}</select>`)}${fld("sc_mask", "Mask", ed("sc_mask", CALC.maskTxt, "255.255.255.192", "mask"))}</div>
    <div id="sc_out" aria-live="polite"></div>
    <h3>How big does it have to be?</h3>${fld("sc_hosts", "Hosts needed", ed("sc_hosts", CALC.needHosts, "50", "hosts", 'inputmode="numeric"'))}<div id="sc_hout" aria-live="polite"></div>
    <h3>Is this one in the same subnet?</h3>${fld("sc_cmp", "Second address", ed("sc_cmp", CALC.cmpIp, "192.168.10.70", "cmp"))}<div id="sc_cout" aria-live="polite"></div>`;
  sheet("Calculator", `${seg("Kind of calculator", [["std", "Standard"], ["subnet", "Subnet"]], CALC.tab, v => `calcSetTab('${v}')`)}${CALC.tab === "std" ? std : sub}`, "", "calcbox");
  if (CALC.tab === "std") calcUpdateStdDom(); else calcRenderSubnetOut();
}

/* the keyboard works the standard calculator while it's open, never the round behind it */
function calcKey(e) {
  if (!CALC.open || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) || CALC.tab !== "std") return;
  const k = e.key, tok = /^[0-9.()+\-*/^%]$/.test(k) ? k : k === "Enter" || k === "=" ? "=" : k === "Backspace" ? "BKSP" : /^(Delete|c)$/i.test(k) ? "C" : "";
  if (!tok) return;
  if (e.preventDefault) e.preventDefault();
  calcPress(tok);
}
