/* =====================================================================
   CALCULATORS — Standard expression calculator & IPv4 Subnetting calculator.
   Available globally from the HUD bar, active round toolbars, and Reference.
   Pure offline, zero eval/Function usage.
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
  const exEl = document.getElementById("calcexpr");
  const valEl = document.getElementById("calcval");
  const metaEl = document.getElementById("calcmeta");
  const hEl = document.getElementById("calchist");
  if (exEl) exEl.textContent = CALC.expr || " ";
  if (valEl) valEl.textContent = CALC.disp;
  if (metaEl) {
    const num = CALC.disp === "Error" ? NaN : Number(CALC.disp);
    metaEl.textContent = Number.isFinite(num) && /^-?\d+$/.test(CALC.disp) ? calcNumMeta(num) : "";
  }
  if (hEl) {
    hEl.innerHTML = CALC.hist.length
      ? CALC.hist.map((h, i) => `<button type="button" class="chipt" onclick="calcUseHist(${i})" title="Reuse result">${esc(h.e)} = <b>${esc(h.r)}</b></button>`).join("")
      : "";
  }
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
      navigator.clipboard.writeText(s).then(() => toast("📋 Copied to clipboard"), () => toast("Couldn't copy here"));
      return;
    }
  } catch (e) {}
  toast("Copied: " + esc(s));
}

function calcToNotes(text) {
  if (!R || R.finished || typeof setScratchpad !== "function") return;
  const line = String(text == null ? "" : text).trim();
  if (!line) return;
  const next = R.notes ? R.notes + "\n" + line : line;
  setScratchpad(next);
  const t = document.getElementById("padtxt");
  if (t) t.value = next;
  toast("📝 Added to scratchpad");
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

function toBin32(n) {
  const s = (n >>> 0).toString(2).padStart(32, "0");
  return s.slice(0, 8) + "." + s.slice(8, 16) + "." + s.slice(16, 24) + "." + s.slice(24, 32);
}

function binSplitHtml(n, p) {
  const raw = (n >>> 0).toString(2).padStart(32, "0");
  let net = "", host = "";
  for (let i = 0; i < 32; i++) {
    const ch = (i > 0 && i % 8 === 0 ? "." : "") + raw[i];
    if (i < p) net += ch;
    else host += ch;
  }
  return `<span class="scbnet">${net}</span><span class="scbhost">${host}</span>`;
}

function subnetCalcInfo(ipInput, maskOrPrefix) {
  let rawIp = String(ipInput || "").trim();
  let p = null;
  if (rawIp.includes("/")) {
    const parts = rawIp.split("/");
    if (parts.length !== 2) return { ok: false, err: "Enter a valid IPv4 address (e.g. 192.168.10.45/26)." };
    rawIp = parts[0].trim();
    p = maskToPrefix(parts[1]);
    if (p == null) return { ok: false, err: "Prefix must be between /0 and /32." };
  }
  const a = parseIpv4(rawIp);
  if (!a) return { ok: false, err: "Enter a valid IPv4 address (four octets 0–255)." };
  if (p == null) {
    p = maskToPrefix(maskOrPrefix);
    if (p == null) return { ok: false, err: "Enter a valid contiguous subnet mask or prefix (/0–/32)." };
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
  const usableNote = p === 32 ? "1 (host route)" : p === 31 ? "2 (RFC 3021 P2P)" : usable.toLocaleString();
  const first = p === 32 ? net : p === 31 ? net : i2ip((netI + 1) >>> 0);
  const last = p === 32 ? net : p === 31 ? bc : i2ip((bcI - 1) >>> 0);
  const nextNet = (p === 0 || bcI === 0xFFFFFFFF) ? null : i2ip((bcI + 1) >>> 0);
  const { cls, scope } = ipScope(a);
  const magic = p >= 1 && p <= 30 && typeof explainBlock === "function" ? explainBlock(ipI, p) : "";
  return {
    ok: true, ip: a.join("."), ipI, p, m,
    mask: i2ip(m), wildcard: i2ip(wc),
    netI, net, bcI, bc,
    first, last, nextNet,
    total, usable, usableNote,
    cls, scope,
    binIp: toBin32(ipI), binMask: toBin32(m),
    magic
  };
}

function hostsToSubnet(n) {
  const num = Number(String(n == null ? "" : n).trim());
  if (!Number.isSafeInteger(num) || num < 1 || num > 4294967294) {
    return { ok: false, err: "Enter a whole number from 1 to 4,294,967,294." };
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
    return { ok: false, err: "Enter two valid IPv4 addresses." };
  }
  const m = maskOf(p);
  const netA = (ip2i(a) & m) >>> 0;
  const netB = (ip2i(b) & m) >>> 0;
  return { ok: true, same: netA === netB, netA: i2ip(netA), netB: i2ip(netB), p };
}

function subnetSummaryLine(info) {
  if (!info || !info.ok) return "";
  return `${info.ip}/${info.p} (${info.mask}) | Net ${info.net} | Range ${info.first}–${info.last} | BC ${info.bc} | Usable ${info.usable}`;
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
  const out = document.getElementById("sc_out");
  const hOut = document.getElementById("sc_hout");
  const cOut = document.getElementById("sc_cout");
  const info = subnetCalcInfo(CALC.ip, CALC.maskTxt);
  if (out) {
    if (!info.ok) {
      out.innerHTML = `<div class="fb no" style="margin-top:8px">${esc(info.err)}</div>`;
    } else {
      const sum = subnetSummaryLine(info);
      const inRound = !!(R && !R.finished);
      const safeSum = esc(sum).replace(/'/g, "\\'");
      out.innerHTML = `<table class="cheat scgrid">
        <tr><td>Network ID</td><td class="mono">${info.net}/${info.p}</td></tr>
        <tr><td>Subnet mask</td><td class="mono">${info.mask}</td></tr>
        <tr><td>Wildcard mask</td><td class="mono">${info.wildcard}</td></tr>
        <tr><td>Usable range</td><td class="mono">${info.first} – ${info.last}</td></tr>
        <tr><td>Broadcast</td><td class="mono">${info.bc}</td></tr>
        <tr><td>Addresses</td><td class="mono">${info.total.toLocaleString()} total · <b>${info.usableNote}</b> usable</td></tr>
        <tr><td>Next subnet</td><td class="mono">${info.nextNet || "— (end of IPv4)"}</td></tr>
        <tr><td>Class &amp; scope</td><td>${esc(info.cls)} · ${esc(info.scope)}</td></tr>
      </table>
      <div class="scbin"><div><span class="sub">IP:  </span>${binSplitHtml(info.ipI, info.p)}</div><div><span class="sub">Mask:</span>${binSplitHtml(info.m, info.p)}</div><div class="sub" style="font-size:11px;margin-top:2px"><span class="scbnet">network (${info.p} bits)</span> · <span class="scbhost">host (${32 - info.p} bits)</span></div></div>
      ${info.magic ? `<div class="sub" style="font-size:12.5px;margin-top:6px">${info.magic}</div>` : ""}
      <div class="row" style="margin-top:8px"><button type="button" class="bmbtn" onclick="calcCopy('${safeSum}')">📋 Copy summary</button>${inRound ? `<button type="button" class="bmbtn" onclick="calcToNotes('${safeSum}')">→ Notes</button>` : ""}</div>`;
    }
  }
  if (hOut) {
    if (!String(CALC.needHosts || "").trim()) hOut.innerHTML = "";
    else {
      const h = hostsToSubnet(CALC.needHosts);
      hOut.innerHTML = h.ok
        ? `<div class="row" style="margin-top:6px;font-size:13px"><span>Smallest: <b class="mono">/${h.p}</b> (${h.mask}) · ${h.usable.toLocaleString()} usable</span><button type="button" class="bmbtn sm" onclick="calcApplyPrefix(${h.p})">Apply /${h.p}</button></div>`
        : `<div class="sub" style="color:var(--red);font-size:12px;margin-top:4px">${esc(h.err)}</div>`;
    }
  }
  if (cOut) {
    if (!String(CALC.cmpIp || "").trim()) cOut.innerHTML = "";
    else if (!info.ok) cOut.innerHTML = "";
    else {
      const c = sameSubnetCheck(info.ip, CALC.cmpIp, info.p);
      cOut.innerHTML = c.ok
        ? `<div style="margin-top:6px;font-size:13px;color:${c.same ? "var(--green)" : "var(--red)"}">${c.same ? "✔ Same subnet" : "✘ Different subnets"} <span class="mono sub">(${c.netA} vs ${c.netB} /${c.p})</span></div>`
        : `<div class="sub" style="color:var(--red);font-size:12px;margin-top:4px">${esc(c.err)}</div>`;
    }
  }
}

/* ---------- Modal, tabs & keyboard ---------- */
function calcBtnHtml() {
  return `<button type="button" class="bmbtn" onclick="openCalc()" title="Open calculator (Standard &amp; Subnetting)" aria-label="Calculator">🧮<span class="hl"> Calc</span></button>`;
}

function openCalc(tab) {
  if (tab === "std" || tab === "subnet") CALC.tab = tab;
  CALC.open = true;
  calcRender();
}

function closeCalc() {
  CALC.open = false;
  const m = document.getElementById("modal");
  if (m) m.innerHTML = "";
}

{
  const _cm = closeModal;
  closeModal = function () {
    CALC.open = false;
    return _cm.apply(this, arguments);
  };
}

function calcSetTab(tab) {
  CALC.tab = tab === "subnet" ? "subnet" : "std";
  calcRender();
}

function calcRender() {
  const m = document.getElementById("modal");
  if (!m) return;
  const inRound = !!(R && !R.finished);
  const stdActive = CALC.tab === "std";
  const prefixOpts = [];
  for (let p = 0; p <= 32; p++) prefixOpts.push(`<option value="${p}" ${CALC.p === p ? "selected" : ""}>/${p}</option>`);
  const stdBody = `
    <div class="calcdisp">
      <div class="calcexpr mono" id="calcexpr">${esc(CALC.expr || " ")}</div>
      <div class="calcval mono" id="calcval">${esc(CALC.disp)}</div>
      <div class="calcmeta mono" id="calcmeta"></div>
    </div>
    <div class="row" style="margin:6px 0 8px">
      <button type="button" class="bmbtn" onclick="calcCopy(CALC.disp)">📋 Copy</button>
      ${inRound ? `<button type="button" class="bmbtn" onclick="calcToNotes((CALC.expr&&CALC.expr!==CALC.disp?CALC.expr+' = ':'')+CALC.disp)">→ Notes</button>` : ""}
    </div>
    <div class="calckeys fn">
      <button type="button" class="calckey op" onclick="calcPress('(')">(</button>
      <button type="button" class="calckey op" onclick="calcPress(')')">)</button>
      <button type="button" class="calckey op" onclick="calcPress('^')">xʸ</button>
      <button type="button" class="calckey op" onclick="calcPress('2X')">2ˣ</button>
      <button type="button" class="calckey op" onclick="calcPress('SQRT')">√</button>
    </div>
    <div class="calckeys">
      <button type="button" class="calckey clr" onclick="calcPress('C')">C</button>
      <button type="button" class="calckey op" onclick="calcPress('BKSP')">⌫</button>
      <button type="button" class="calckey op" onclick="calcPress('%')">%</button>
      <button type="button" class="calckey op" onclick="calcPress('/')">÷</button>
      <button type="button" class="calckey" onclick="calcPress('7')">7</button>
      <button type="button" class="calckey" onclick="calcPress('8')">8</button>
      <button type="button" class="calckey" onclick="calcPress('9')">9</button>
      <button type="button" class="calckey op" onclick="calcPress('*')">×</button>
      <button type="button" class="calckey" onclick="calcPress('4')">4</button>
      <button type="button" class="calckey" onclick="calcPress('5')">5</button>
      <button type="button" class="calckey" onclick="calcPress('6')">6</button>
      <button type="button" class="calckey op" onclick="calcPress('-')">−</button>
      <button type="button" class="calckey" onclick="calcPress('1')">1</button>
      <button type="button" class="calckey" onclick="calcPress('2')">2</button>
      <button type="button" class="calckey" onclick="calcPress('3')">3</button>
      <button type="button" class="calckey op" onclick="calcPress('+')">+</button>
      <button type="button" class="calckey op" onclick="calcPress('NEG')">±</button>
      <button type="button" class="calckey" onclick="calcPress('0')">0</button>
      <button type="button" class="calckey" onclick="calcPress('.')">.</button>
      <button type="button" class="calckey eq" onclick="calcPress('=')">=</button>
    </div>
    <div class="calchist" id="calchist"></div>`;
  const subBody = `
    <div class="scinputs">
      <div class="lbf"><label class="lbl" for="sc_ip">IPv4 / CIDR</label><input id="sc_ip" class="ans sm" value="${esc(CALC.ip)}" placeholder="192.168.10.45 or /26" autocomplete="off" spellcheck="false" oninput="calcSubnetUpdate('ip')"></div>
      <div class="row" style="margin:6px 0 0">
        <select id="sc_pre" class="pfsel" style="width:auto;min-width:86px" onchange="calcSubnetUpdate('pre')">${prefixOpts.join("")}</select>
        <input id="sc_mask" class="ans sm" value="${esc(CALC.maskTxt)}" placeholder="255.255.255.192" autocomplete="off" spellcheck="false" oninput="calcSubnetUpdate('mask')">
      </div>
    </div>
    <div id="sc_out"></div>
    <div class="schelpers">
      <div class="lbf"><label class="lbl" for="sc_hosts">Hosts needed → smallest subnet</label><input id="sc_hosts" class="ans sm" type="number" min="1" value="${esc(CALC.needHosts)}" placeholder="e.g. 50" oninput="calcSubnetUpdate('hosts')"></div>
      <div id="sc_hout"></div>
      <div class="lbf" style="margin-top:8px"><label class="lbl" for="sc_cmp">Same-subnet check (2nd IP)</label><input id="sc_cmp" class="ans sm" value="${esc(CALC.cmpIp)}" placeholder="e.g. 192.168.10.70" autocomplete="off" spellcheck="false" oninput="calcSubnetUpdate('cmp')"></div>
      <div id="sc_cout"></div>
    </div>`;
  m.innerHTML = `<div class="modal" onclick="if(event.target===this)closeCalc()"><div class="card calcbox" role="dialog" aria-label="Calculator">
    <div class="calchead">
      <div class="calctabs">
        <button type="button" class="chipt ${stdActive ? "on" : ""}" onclick="calcSetTab('std')">🧮 Standard</button>
        <button type="button" class="chipt ${!stdActive ? "on" : ""}" onclick="calcSetTab('subnet')">🌐 Subnetting</button>
      </div>
      <button type="button" class="bmbtn sm" onclick="closeCalc()" aria-label="Close calculator">✕</button>
    </div>
    ${stdActive ? stdBody : subBody}
  </div></div>`;
  if (stdActive) calcUpdateStdDom();
  else calcRenderSubnetOut();
}

function calcKey(e) {
  if (!CALC.open) return false;
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) return true;
  if (CALC.tab === "std") {
    const k = e.key;
    if (/^[0-9.()+\-*/^%]$/.test(k)) { e.preventDefault && e.preventDefault(); calcPress(k); return true; }
    if (k === "Enter" || k === "=") { e.preventDefault && e.preventDefault(); calcPress("="); return true; }
    if (k === "Backspace") { e.preventDefault && e.preventDefault(); calcPress("BKSP"); return true; }
    if (k === "Delete" || k === "c" || k === "C") { e.preventDefault && e.preventDefault(); calcPress("C"); return true; }
  }
  return true;
}
