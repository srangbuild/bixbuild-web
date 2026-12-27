(function () {
  "use strict";
  var B = window.BUILD, esc = B.esc, q = B.preview, P = B.P, ST = B.ST, PAY = B.pay;
  var $ = function (id) {
    return document.getElementById(id);
  };
  $("yr").textContent = new Date().getFullYear();
  if (B.demo) $("demo").hidden = false;
  if (q) [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.href = a.getAttribute("href") + q;
  });
  var L = function (page, query) {
    return page + (q ? q + (query ? "&" + query : "") : (query ? "?" + query : ""));
  };
  var HERE = location.origin + location.pathname;
  var me = null, busy = false, taxOpen = false, capNames = null; // capNames = ช่องทางที่บัญชี Opn ของร้านเปิดอยู่จริง (null = อ่านไม่ได้ ใช้รายการของร้าน)
  PAY.capability().then(function (c) {
    if (c) {
      capNames = c.names;
      var f0 = $("f-co");
      if (me && f0 && !busy && !f0.dataset.touched) formView();
    }
  });

  /* 11 Dec 2026 (wave 3, FIX-S17): one discount code per order. The cut and the new total on this page come only from the
     answer of couponCheck (the server prices the cart). order checks the code again and Stripe charges the server total.
     An invite link (?ref=FRxxxxxxxx) waits in this tab only (sessionStorage) and goes into the code box here. */
  var REF_KEY = "build_ref", CODE_RE = /^[A-Z0-9][A-Z0-9_-]{2,23}$/, REF_RE = /^FR[A-HJ-NP-Z2-9]{8}$/;
  var cpn = null, cpnTyped = "", cpnBusy = false, refTried = false, coUpd = null;
  /* the last hint of the code box (parts + class): a new form draws it again, so the text does not vanish while the cut
     stays in the summary. parts = [[text, isNumber], ...]: each part is its own text node, because the English page
     translates whole text nodes (a sentence with a number in it would stay in Thai). */
  var hintNow = { parts: [], cls: "" };
  /* an invite code that this account can never use is taken out of sessionStorage (it would be checked on every visit and use
     up the tries of the hour). The server answer may carry a reason key (why); without it the page knows the three
     reasons of refErr in Code.gs word for word. Other refusals (under the minimum, a plan in the cart) can change, so the code
     stays. _dev/coupon_tests.js part f and g press these with the real server text. */
  var REF_DEAD_WHY = /^(unknown|self|first)$/, REF_DEAD = ["โค้ดชวนเพื่อนนี้ใช้ไม่ได้",
    "ใช้โค้ดชวนเพื่อนของบัญชีตัวเองไม่ได้",
    "โค้ดชวนเพื่อนใช้ได้กับคำสั่งซื้อแรกของบัญชีเท่านั้น"];
  function refDead(r) {
    if (!r) return false;
    if (typeof r.why === "string" && r.why) return REF_DEAD_WHY.test(r.why);
    return REF_DEAD.indexOf(String(r.reason || "").trim()) >= 0;
  }
  /* "ยอดซื้อตั้งแต่ 300 บาท" -> [["ยอดซื้อตั้งแต่", false], ["300", true], ["บาท", false]] · the text is cut at spaces only:
     a word with a digit and no Thai letter (300, 1,000,000, an item code such as F-01A.TH) stays whole in its own
     <bdi>; a number glued to Thai letters (฿300, 3ครั้ง) is cut at the number; words next to each other stay one part */
  var THAI_RX = /[฀-๿]/;
  function numParts(t) {
    var out = [];
    var push = function (p, isNum) {
      var last = out[out.length - 1];
      if (!p) return;
      if (!isNum && last && !last[1]) last[0] += " " + p;
      else out.push([p, isNum]);
    };
    String(t == null ? "" : t).split(/\s+/).forEach(function (w) {
      if (!/\d/.test(w)) return push(w, false);
      if (!THAI_RX.test(w)) return push(w, true);
      w.split(/(฿?\d(?:[\d,.]*\d)?)/).forEach(function (p, i) {
        push(p, i % 2 === 1);
      });
    });
    return out;
  }
  function putParts(el, parts) { // text nodes only (no HTML): words in <span>, numbers and amounts in <bdi>
    el.textContent = "";
    parts.forEach(function (p, i) {
      if (i) el.appendChild(document.createTextNode(" "));
      var s = document.createElement(p[1] ? "bdi" : "span");
      s.textContent = p[0];
      el.appendChild(s);
    });
  }
  function partsHtml(parts) {
    return parts.map(function (p) {
      return (p[1] ? "<bdi>" : "<span>") + esc(p[0]) + (p[1] ? "</bdi>" : "</span>");
    }).join(" ");
  }
  function refGet() {
    try {
      var c = sessionStorage.getItem(REF_KEY) || "";
      return REF_RE.test(c) ? c : "";
    } catch (e) {
      return "";
    }
  }
  function refDrop() {
    try {
      sessionStorage.removeItem(REF_KEY);
    } catch (e) {}
  }
  (function refKeep() { // the same as cart.js: this page loads before cart.js
    try {
      var m = /[?&]ref=([^&#]*)/.exec(location.search), c = m ? decodeURIComponent(m[1]).trim().toUpperCase() : "";
      if (REF_RE.test(c)) sessionStorage.setItem(REF_KEY, c);
    } catch (e) {}
  })();
  function cartKey(ids) {
    return ids.slice().sort().join(",");
  }
  function cpnOn(ids) { // the checked code still belongs to this cart
    return !!(cpn && cpn.key === cartKey(ids));
  }
  // t = a fixed text of this page (one text node) or a parts list (numParts of a server reason) · cls "ok" | "bad" | ""
  function cpnHint(t, cls) {
    hintNow = {
      parts: Array.isArray(t) ? t : t ? [[String(t), false]] : [],
      cls: cls || ""
    };
    var h = $("cpnHint"), i = $("cpn");
    if (i) {
      if (hintNow.cls === "bad" && !i.readOnly) i.setAttribute("aria-invalid", "true");
      else i.removeAttribute("aria-invalid");
    }
    if (!h) return;
    putParts(h, hintNow.parts);
    h.className = "hint" + (hintNow.cls ? " " + hintNow.cls : "");
  }
  function cpnRow(ids) { // the code box: typed or checked code and one button (.b is inline-flex, so no hidden buttons)
    var on = cpnOn(ids);
    return '<input type="text" id="cpn" name="cpn" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" aria-describedby="cpnHint" value="'
      + esc(on ? cpn.code : cpnTyped) + '"' + (on ? " readonly" : "") + (!on && hintNow.cls === "bad"
        ? ' aria-invalid="true"' : "") + ">" + (on
          ? '<button class="b line" type="button" data-cpn="off">เอาโค้ดออก</button>'
          : '<button class="b line" type="button" data-cpn="go"' + (cpnBusy ? " disabled" : "") + ">"
          + (cpnBusy ? "กำลังตรวจ…" : "ใช้โค้ด") + "</button>");
  }
  function cpnBox(ids) { // the last hint is drawn again (a new form after a price or capability load keeps the text)
    // 12 Dec 2026 (audit 4.1): the label names both kinds of code, the same words as the hint on the cart page
    return '<div class="cpn" id="cpnbox"><label for="cpn">โค้ดส่วนลดหรือโค้ดชวนเพื่อน <small>ไม่บังคับ</small></label><div class="cpn-row" id="cpnrow">'
      + cpnRow(ids) + '</div><p class="hint' + (hintNow.cls ? " " + hintNow.cls : "")
      + '" id="cpnHint" aria-live="polite">' + partsHtml(hintNow.parts) + "</p></div>";
  }
  /* keyboard and screen reader: the row is drawn again after each answer, so the focus that was in it goes to the new
     control (the "เอาโค้ดออก" button after a good code, else the box; a disabled button cannot take focus) */
  function cpnFocus(had) {
    if (!had) return;
    var off = document.querySelector('#cpnrow [data-cpn="off"]'), i = $("cpn"), el = off || i;
    if (el) el.focus({ preventScroll: true });
  }
  function cpnCheck(raw, auto) {
    var ids = B.cart.get(), code = String(raw || "").replace(/\s+/g, "").toUpperCase(), key = cartKey(ids);
    if (cpnBusy || !$("cpnrow")) return;
    cpnTyped = code;
    if (!code) return cpnHint("พิมพ์โค้ดส่วนลดก่อน แล้วกด ใช้โค้ด", "bad");
    if (!CODE_RE.test(code)) return cpnHint("โค้ดส่วนลดเป็นตัวอักษรอังกฤษ ตัวเลข - หรือ _ ยาว 3 ถึง 24 ตัว ตรวจแล้วพิมพ์ใหม่",
      "bad");
    cpnBusy = true;
    cpn = null;
    if (coUpd) coUpd();
    cpnHint(auto ? "พบโค้ดชวนเพื่อนจากลิงก์ที่คุณเปิด · กำลังตรวจโค้ด…" : "กำลังตรวจโค้ด…");
    B.call("couponCheck", { code: code, cart: ids }).then(function (r) {
      cpnBusy = false;
      var before = +(r && r.before), total = +(r && r.total), cut = +(r && r.discount) || 0;
      if (key !== cartKey(B.cart.get())) {
        if (coUpd) coUpd();
        return cpnHint("ตะกร้าเปลี่ยนระหว่างตรวจโค้ด กด ใช้โค้ด อีกครั้ง", "bad");
      }
      if (r && r.valid === true && isFinite(total) && isFinite(before) && total >= 0 && total <= before) {
        cpn = {
          code: String(r.code || code),
          cut: cut,
          before: before,
          total: total,
          invite: r.invite === true,
          key: key
        };
        if (coUpd) coUpd();
        var okT = cpn.invite ? "ใช้โค้ดชวนเพื่อนแล้ว" : "ใช้โค้ดแล้ว";
        return cpnHint([[okT, false], ["·", false], ["ลด", false], [amt(cut), true], ["·", false],
          ["ยอดชำระใหม่", false], [amt(total), true]], "ok");
      }
      // an invite code that this account can never use (unknown, own code, not the first order) is not put in again;
      // a cart under the minimum or with a plan can still change, so the code stays
      if (code === refGet() && refDead(r)) refDrop();
      if (coUpd) coUpd();
      cpnHint(numParts((r && r.reason) || "ใช้โค้ดนี้ไม่ได้"), "bad"); // a server reason may hold a number
    }).catch(function (e) {
      cpnBusy = false;
      if (coUpd) coUpd();
      cpnHint(numParts((e && e.message) || "ตรวจโค้ดไม่ได้ ลองใหม่อีกครั้ง"), "bad");
    });
  }

  function say(t, bad, retry) {
    var m = $("msg");
    stepOn = false;
    if (!t) {
      m.hidden = true;
      return;
    }
    m.hidden = false;
    m.className = "msg " + (bad ? "bad" : "ok");
    if (Array.isArray(t)) putParts(m, t); // 11 Dec 2026 (wave 3): a sentence with an amount, as parts (English page)
    else m.textContent = t;
    // 6 Dec 2026 (S3, S1 leftover): a payment that failed to start gets a retry button next to the reason
    if (retry) {
      var rb = document.createElement("button");
      rb.type = "button";
      rb.className = "b pri sm";
      rb.style.marginInlineStart = "8px"; // 6 Dec 2026 (S3 review): start side, so RTL (ar, he, ur) keeps the gap
      rb.textContent = "ลองใหม่";
      rb.addEventListener("click", function () {
        if (busy) return;
        say("");
        retry();
      });
      m.appendChild(document.createTextNode(" "));
      m.appendChild(rb);
    }
    m.scrollIntoView({ block: "nearest" });
    if (retry) rb.focus({ preventScroll: true });
  }
  // 6 Dec 2026 (S3, S1 leftover): what the page waits for, in words (load the payment system · send to Stripe) · "" = clear
  var stepOn = false; // the message line shows a step text (step() may clear it; other messages stay)
  function step(t) {
    var s = document.querySelector("#view [data-go]");
    if (s && t) s.textContent = t;
    if (t) {
      var m = $("msg");
      m.hidden = false;
      m.className = "msg ok";
      m.textContent = t;
      stepOn = true;
      if (!s) m.scrollIntoView({ block: "nearest" }); // with the form button the text is already where the user looks
    } else if (stepOn) say("");
  }
  function lock(on, txt) {
    busy = on;
    [].forEach.call(document.querySelectorAll("#view button, #view input, #view select, #view textarea"),
      function (b) {
        if (on) {
          b.dataset.was = b.disabled ? "1" : "";
          b.disabled = true;
        } else b.disabled = b.dataset.was === "1";
      });
    var s = document.querySelector("#view [data-go]");
    if (s) { // 11 Dec 2026 (wave 3): drawn back from its own markup, so the words and the amount stay separate nodes
      if (on) {
        if (!s.dataset.html) s.dataset.html = s.innerHTML;
        s.textContent = txt || "กำลังดำเนินการ…";
      } else if (s.dataset.html) {
        s.innerHTML = s.dataset.html;
        delete s.dataset.html;
        reQuote(); // 19 Dec 2026: a quote that came while the button was locked
      }
    }
  }
  function steps(n) {
    [].forEach.call($("steps").children, function (li, i) {
      li.className = i < n ? "done" : i === n ? "on" : "";
      if (i === n) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  }
  function title(id) {
    var x = B.find(id);
    return (x ? B.code(x) + " " + x.title : id) + (B.isCtry(B.varOf(id)) ? " · " + B.LANGS[B.varOf(id)] : "");
  }
  function planTx(id) {
    var x = B.find(id);
    if (B.isMarket(x)) return "สินค้าฝากขาย · " + ({ file: "ดาวน์โหลดหลังชำระ", ship: "ส่งพัสดุ",
      manual: "ร้านส่งทางอีเมล" }[x.delivery] || "ร้านส่งทางอีเมล");
    if (B.isPlan(x)) return "<bdi>แผนรายปี ใช้ได้ 1 ปีนับจากวันที่ร้านยืนยันยอด</bdi>"; // 27 Dec 2026: a plan is not kept for ever
    // ระบบเต็ม: ค่าที่ตั้งตอนใส่ตะกร้า (ภาษา มาตรฐาน ที่ตั้งงาน) · รอบเปิดตัว 3ed หรือยังไม่ได้ตั้ง: ชื่อฉบับภาษา · ฉบับประเทศบอกในชื่อรายการแล้ว
    var cl = B.cfg && x ? B.cfg.line(x.id) : "", ed = B.isCtry(B.varOf(id)) ? "" : B.LANGS[B.varOf(id)]
      || "";
    // 30 พ.ย. 2026: แยกข้อความเป็นชิ้น (bdi) เพราะตัวแปลภาษาจับทั้งชิ้นข้อความ ถ้ารวมกันบรรทัดนี้จะค้างเป็นไทย
    return "<bdi>" + (B.isUpd(id) ? "รับฉบับใหม่ตลอด" : "ซื้อฉบับนี้ เก็บได้ตลอด") + "</bdi>" + (cl
      || ed
      ? " · <bdi>" + esc(cl || ed) + "</bdi>" : "");
  }
  function trackUrl(o) {
    return o.track ? HERE.replace(/[^\/]*$/, "") + "track.html?o=" + encodeURIComponent(o.id) + "&k="
      + encodeURIComponent(o.track) : "";
  }
  function pv(x) {
    return '<span data-noi18n="1">' + esc(x) + "</span>";
  } // ข้อมูลของลูกค้าไม่ส่งไปแปล
  function copyBtn(text, label) {
    return '<button type="button" class="copy" data-copy="' + esc(text) + '">' + (label || "คัดลอก")
      + "</button>";
  }
  function taxOk(id) {
    var d = String(id || "").replace(/\D/g, "");
    if (!/^\d{13}$/.test(d)) return false;
    var s = 0;
    for (var i = 0; i < 12; i++) s += +d[i] * (13 - i);
    return (11 - s % 11) % 10 === +d[12];
  }
  function fmtTax(id) {
    var d = String(id || "").replace(/\D/g, "").slice(0, 13);
    return [d.slice(0, 1), d.slice(1, 5), d.slice(5, 10), d.slice(10, 12), d.slice(12, 13)].filter(String).join("-");
  }
  function findOrder(oid) {
    return ((me && me.orders) || []).filter(function (o) {
      return o.id === oid;
    })[0] || null;
  }
  function refresh() {
    return B.call("me").then(function (r) {
      me = r;
      return r;
    });
  }

  // ---------- ยอดตามสิทธิ์ที่มีอยู่ (กติกาเดียวกับหลังบ้าน) ----------
  function rights() {
    var r = {};
    ((me && me.lib) || []).forEach(function (d) {
      r[d.id] = d.plan === "edition" ? "edition" : "updates";
    });
    return r;
  }
  function lineAmt(id) {
    // ยอดคิดที่เดียวใน app.js กติกาเดียวกับหลังบ้าน (อัปเกรดจ่ายส่วนต่าง · ผู้ซื้อเดิมลด · 1 ภาษาเป็น 2 ภาษาจ่ายส่วนต่าง)
    return B.cart.lineAmt(id, rights(), +(me && me.pay && me.pay.repeatOff) || 0);
  }

  // ---------- ตัวติดตาม 5 ขั้น ----------
  function tracker(o) {
    if (o.status === ST.cancel || o.status === ST.refund) return ""; // 4 Dec 2026 (S1 review): no steps for a refund
    var stp = o.status === ST.wait || o.status === ST.reject ? 1 : o.status === ST.check ? 2 : o.status === ST.paid
      ? (o.dl1 ? 5 : 4) : 0;
    var times = [o.created, o.slipAt, o.status === ST.paid ? o.okAt : "", o.okAt, o.dl1], sw = function (iso) {
      return B.when(iso).replace(/ \d{4} /, " ");
    };
    return '<div class="trk" aria-label="ขั้นตอนของคำสั่งซื้อ">' + ["สั่งซื้อ", "ชำระเงิน",
      "ตรวจยอด", "พร้อมใช้งาน", "เปิดเอกสารแล้ว"].map(function (nm, i) {
        var done = i < stp, cl = done ? "d" : i === stp ? (o.status === ST.reject && i === 1 ? "x" : "a") : "";
        return '<span class="' + cl + '"><b>' + (done ? "✓" : i + 1) + "</b>" + nm + (done && times[i]
          ? "<small>" + esc(sw(times[i])) + "</small>" : "") + "</span>";
      }).join("") + "</div>";
  }

  // ---------- หน้าเข้าระบบก่อนสั่งซื้อ ----------
  function gateView() {
    steps(1);
    var ids = B.cart.get(), total = ids.reduce(function (t, id) {
      return t + B.cart.price(id);
    }, 0);
    $("view").innerHTML = '<div class="cog"><div class="card cosec"><h2>เข้าสู่ระบบเพื่อสั่งซื้อ</h2><p style="margin:0">เอกสารที่ซื้อเก็บไว้ในบัญชีของคุณ เปิดใช้ได้ทุกเมื่อ และระบบพิมพ์ชื่อผู้ซื้อกับเลขสิทธิ์ท้ายทุกหน้า จึงต้องมีบัญชีก่อนสั่งซื้อ · สมัครฟรี ใช้เวลาราว 1 นาที</p>'
      +
      '<div class="buy" style="margin:0"><a class="b pri" href="' + L("member.html") + '" data-next="1">เข้าสู่ระบบ หรือสมัครสมาชิก</a></div><p class="note">เข้าด้วย Google LINE Facebook หรืออีเมลก็ได้ · เข้าระบบแล้วระบบพากลับมาหน้านี้ ตะกร้ายังอยู่ครบ</p>'
      + (refGet() ? '<p class="note" id="refnote"><span>โค้ดชวนเพื่อนจากลิงก์ที่คุณเปิด</span> <b data-noi18n="1">'
        + esc(refGet()) + "</b> · <span>ระบบใส่ให้หลังเข้าสู่ระบบ และตรวจสิทธิ์ตอนนั้น</span></p>"
        // 12 Dec 2026 (audit 4.1): a buyer with a code learns that the box comes after the sign-in
        : '<p class="note" id="cpnnote">มีโค้ดส่วนลดหรือโค้ดชวนเพื่อน? ใส่ได้หลังเข้าสู่ระบบ</p>')
      + "</div>"
      + summary(ids, total, false) + "</div>";
  }
  function summary(ids, total, withOwn) {
    return '<aside><div class="card sumc"><h2>คำสั่งซื้อของคุณ</h2><ul class="mini">' + ids.map(function (id) {
      var a = withOwn ? lineAmt(id) : { amt: B.cart.price(id) };
      return "<li><span>" + esc(title(id)) + "<small>" + planTx(id) + (a.up ? " · อัปเกรด จ่ายส่วนต่าง" : "")
        + (a.off ? (a.lang ? " · เพิ่มเป็น 2 ภาษา จ่ายส่วนต่าง" : " · ผู้ซื้อเดิม ลด " + a.pct + "%") : "")
        + (a.block ? " · คุณมีแล้ว" : "") + "</small></span><b>" + (a.block ? "–" : amt(a.amt))
        + "</b></li>";
    }).join("") + "</ul>" +
      '<dl id="sumdl">' + sumRows(ids, withOwn) + '</dl><div class="tot"><span>ยอดชำระ</span><b id="sumtot">'
      + B.thbFx(withOwn && cpnOn(ids) ? cpn.total : total) + '</b></div><p class="note"><a href="' + L("cart.html")
      + '">แก้ไขตะกร้า</a></p></div></aside>';
  }
  // 11 Dec 2026 (wave 3): the discount lines are the numbers of the server answer (couponCheck), never worked out here
  function sumRows(ids, withOwn) {
    var on = withOwn && cpnOn(ids);
    return "<dt>ค่าส่ง</dt><dd>ไม่มี (ไฟล์ดิจิทัล)</dd>" + (on ? "<dt>ยอดก่อนส่วนลด</dt><dd>" + amt(cpn.before)
      + '</dd><dt><span>ส่วนลด</span> <span data-noi18n="1">' + esc(cpn.code) + '</span></dt><dd class="sv">−'
      + amt(cpn.cut) + "</dd>" : "");
  }
  // 19 Dec 2026: an amount of the checkout in the page currency; plain baht on a baht page (the total keeps its USD)
  function amt(n) {
    return B.dispCur() === "THB" ? B.thb(n) : B.thbFx(n);
  }
  // 19 Dec 2026: the confirm button shows the amount in the currency the buyer pays in (the box above it). Baht when
  // the buyer pays baht; else the shop figure first, then the exact back end quote (PAY.onQuote) with USD in brackets.
  // Without the currency box (online pay off or under the minimum) the order is paid in baht: the button says baht.
  // Before the quote comes: the page figure only when the box currency is the page currency, else baht.
  function goAmt(t) {
    var c = PAY.cur(me);
    return curOn && c !== "THB" && c === B.dispCur() ? B.thbFx(t) : B.thb(t);
  }
  PAY.onQuote = function (c, v, t) {
    var go = document.querySelector("#view [data-go] bdi");
    if (t !== goNow) return;
    lastQ = { c: c, v: v, t: t };
    if (!go || busy) return; // lock(false) puts the last quote back (reQuote)
    go.textContent = c === "THB" || !(+v > 0) ? goAmt(t) : B.inUsd(c, v, t); // "₩4,035 ($2.98)", USD alone
    // the total above shows the same figure when it is in the same currency (the page rate can be some hours older)
    var st = $("sumtot"), us = st && st.textContent.match(/\(\$[\d,.]+\)/);
    if (st && c !== "THB" && +v > 0 && c === B.dispCur()) {
      st.textContent = "\u2068" + B.fmtCur(c, v) + (us ? " " + us[0] : "") + "\u2069";
    }
  };
  function reQuote() {
    if (lastQ && lastQ.t === goNow && lastQ.c === PAY.cur(me)) PAY.onQuote(lastQ.c, lastQ.v, lastQ.t);
  }
  // the baht amount on the button (a late quote of an older amount is dropped) · the currency box is on · the last quote
  var goNow = 0, curOn = false, lastQ = null;
  // 11 Dec 2026 (wave 3): the confirm button as parts (English page): words in <span>, the amount alone in <bdi>
  function goParts(t) {
    goNow = t;
    return partsHtml([["ยืนยันคำสั่งซื้อ", false], ["·", false], ["ชำระ", false], [goAmt(t), true]]);
  }
  function cutRow(o, li) { // the code of an order made (o.coupon from the server), on the pay and done views
    var c = o && o.coupon;
    if (!c || !(+c.cut > 0)) return "";
    var a = '<span>ส่วนลด</span> <span data-noi18n="1">' + esc(c.code) + "</span>", b = "−" + (li ? B.thb : amt)(
      +c.cut);
    return li ? '<li><span>' + a + '</span><b class="sv">' + b + "</b></li>" : '<dl><dt>' + a + '</dt><dd class="sv">'
      + b + "</dd></dl>";
  }

  // ---------- หน้าชำระเงินหลัก ----------
  function formView() {
    steps(1);
    var ids = B.cart.get(), m = me.member, t = m.tax || {}, blocked = 0, total = 0;
    ids.forEach(function (id) {
      var a = lineAmt(id);
      if (a.block) blocked++;
      else total += a.amt;
    });
    var open = (me.orders || []).filter(function (o) {
      return o.status === ST.wait || o.status === ST.reject;
    });
    if (!ids.length) {
      $("view").innerHTML = '<div class="card empty" style="margin-top:14px"><p style="font-size:18px;color:var(--navy);font-weight:600">ตะกร้าว่าง</p>'
        + (open.length ? '<p>คุณมีคำสั่งซื้อที่ยังไม่ได้ชำระ ' + open.length + " รายการ</p>" + open.map(function (o) {
          return '<p><button class="b pri" type="button" data-payorder="' + esc(o.id) + '"><span>ชำระ</span> '
            + pv(o.id) + " · " + amt(o.amount) + "</button></p>";
        }).join("") : "") + '<a class="b line" href="' + L("sheets.html") + '">เลือกใบตรวจงาน</a></div>';
      return;
    }
    // 11 Dec 2026 (wave 3): a checked code of another cart is dropped · the amount to pay is the server total of the code
    var stale = !!cpn && !cpnOn(ids), auto = false;
    if (stale) {
      cpnTyped = cpn.code;
      cpn = null;
    }
    if (!cpn && !refTried && !cpnTyped && refGet()) {
      cpnTyped = refGet();
      auto = true;
    }
    var pay = function () {
      return cpnOn(ids) ? cpn.total : total;
    };
    var online = PAY.online(me), minOn = PAY.minOnline(me), ms = PAY.methods(me, capNames, pay()),
      canOnline = online && ms.length && pay() >= minOn;
    curOn = !!canOnline;
    lastQ = null;
    var drawPm = function () {
      var t = pay();
      ms = PAY.methods(me, capNames, t);
      var thb = PAY.cur(me) === "THB", can2 = online && ms.length && t >= minOn;
      if (!PAY.slip()) return can2 ? methodGroups(ms) + PAY.instTable(ms, t) : PAY.NOPAY; // ร้านซ่อนช่องทางโอนแนบสลิป
      return (can2 ? methodGroups(ms) + PAY.instTable(ms, t) : "") + (thb || !can2 ? transferRow(can2) : '<p class="note" style="margin:8px 0 0">ช่องทางอื่นและการโอนเงินจ่ายเป็นบาท เลือกสกุลเงิน THB เพื่อดูทั้งหมด</p>');
    };
    var transferRow = function (can2) {
      return '<p class="kn pmh">โอนเงินเข้าบัญชีร้าน</p><label><input type="radio" name="pm" value="transfer"'
        + (can2 ? "" : " checked") + "><b>โอนเงินแล้วแนบสลิป</b><small>" + esc(P.bank ? "ธนาคาร "
          + P.bank + " หรือพร้อมเพย์ของร้าน · " : "") + (me.pay && me.pay.slipAuto ? "ระบบตรวจสลิปกับธนาคารอัตโนมัติ เปิดไฟล์ได้ในไม่กี่วินาที" : "ร้านตรวจยอดภายใน "
            + esc(P.hours || 24) + " ชั่วโมง แล้วเปิดไฟล์ให้") + "</small></label>";
    };
    PAY.onCur = function () {
      var b = $("pmbox"), go = document.querySelector("#view [data-go] bdi");
      if (b) b.innerHTML = drawPm();
      if (go && !busy) go.textContent = goAmt(pay()); // 19 Dec 2026: the new currency at once; the exact quote follows
    };
    var why = !PAY.slip() ? (online && PAY.testNote(me) ? '<p class="note">ตอนนี้ชำระออนไลน์เป็นโหมดทดสอบของร้าน ยังไม่ตัดเงินจริง</p>' : "")
      : online && pay() < minOn ? '<p class="note">ยอดต่ำกว่า ' + minOn + " บาท ชำระออนไลน์ไม่ได้ (ขั้นต่ำของผู้ให้บริการรับชำระ) · ชำระด้วยการโอนแล้วแนบสลิป</p>" : (online
        && PAY.testNote(me) ? '<p class="note">ตอนนี้ชำระออนไลน์เป็นโหมดทดสอบของร้าน ยังไม่ตัดเงินจริง</p>' : "");
    var hasTax = !!(t.name || t.id);
    taxOpen = taxOpen || hasTax;
    $("view").innerHTML = '<div class="cog"><form class="f" id="f-co" novalidate style="gap:14px">'
      +
      '<div class="card cosec"><h2>1. ผู้ซื้อ</h2><div class="who2"><div><b>' + pv(m.name) + "</b><br>"
      + (m.email ? pv(m.email) : '<span class="note">ยังไม่มีอีเมล</span>') + '</div><button class="b line sm" type="button" data-out="1">ไม่ใช่คุณ? ออกจากระบบ</button></div>'
      +
      (m.email ? '<p class="note">ระบบส่งอีเมลยืนยันคำสั่งซื้อ ผลการชำระ และลิงก์ติดตามไปที่อีเมลนี้</p>' : '<label>อีเมลสำหรับรับการแจ้งเตือนคำสั่งซื้อ<input type="email" name="email" maxlength="120" inputmode="email" autocomplete="email" required></label>')
      + "</div>" +
      '<div class="card cosec"><h2>2. ข้อมูลออกใบเสร็จ <small>ไม่บังคับ</small></h2><label class="ck"><input type="checkbox" name="wantTax"'
      + (taxOpen ? " checked" : "") + '><span>ออกใบเสร็จในนามบริษัท หรือใส่ชื่อ ที่อยู่ และเลขประจำตัวผู้เสียภาษี (ใบเสร็จออกอัตโนมัติทุกคำสั่งซื้อ)</span></label>'
      +
      '<div id="taxbox"' + (taxOpen ? "" : " hidden") + ' style="display:grid;gap:12px"><div class="chips" role="radiogroup" aria-label="ประเภทผู้ซื้อ"><label class="ck"><input type="radio" name="ttype" value="person"'
      + (t.type !== "company" ? " checked" : "") + '><span>บุคคลธรรมดา</span></label><label class="ck"><input type="radio" name="ttype" value="company"'
      + (t.type === "company" ? " checked" : "") + '><span>นิติบุคคล</span></label></div>' +
      '<div class="g2"><label>ชื่อบนเอกสาร<input type="text" name="tname" maxlength="120" autocomplete="organization" value="'
      + esc(t.name || m.name || "") + '"></label><label>เลขประจำตัวผู้เสียภาษี 13 หลัก<input type="text" name="taxid" maxlength="17" inputmode="numeric" value="'
      + esc(fmtTax(t.id)) + '"><small class="hint" id="taxhint"></small></label></div>' +
      '<label id="brl"' + (t.type === "company" ? "" : " hidden") + '>สาขา<input type="text" name="branch" maxlength="40" placeholder="สำนักงานใหญ่ หรือ สาขาที่ 00001" value="'
      + esc(t.branch || "") + '"></label><label>ที่อยู่สำหรับออกเอกสาร<textarea name="taddr" rows="2" maxlength="300">'
      + esc(t.addr || "") + '</textarea></label><p class="note">บันทึกในโปรไฟล์ของคุณ ใช้ครั้งต่อไปได้ · ร้านยังไม่ได้จดภาษีมูลค่าเพิ่ม เอกสารเป็นใบเสร็จรับเงิน ไม่ใช่ใบกำกับภาษี</p></div></div>'
      +
      '<div class="card cosec"><h2>3. วิธีชำระเงิน</h2><fieldset class="paym"><legend class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">เลือกวิธีชำระเงิน</legend>'
      + (canOnline ? PAY.curBar(me, pay()) : "") + '<div id="pmbox">' + drawPm() + "</div></fieldset>"
      /* 11 Dec 2026 (wave 3): pay.transfer false = no bank transfer. The note names no method: the methods are the radio
         labels above (pay.js LABEL), and which methods the Stripe page offers is set in the shop's Stripe account. */
      + (PAY.slip() ? "" : '<p class="note" id="pmnote">ข้อมูลการชำระเงินกรอกในหน้าของผู้ให้บริการรับชำระ ไม่ผ่านเว็บร้าน</p>')
      + why + "</div>" +
      '<div class="card cosec"><p class="note refund" style="margin:10px 0 0"><b>การคืนเงิน:</b> ยังไม่ได้เปิดเอกสาร แจ้งขอคืนเงินได้ภายใน 7 วันนับจากวันที่ร้านยืนยันยอด · เปิดเอกสารแล้วไม่คืนเงิน เว้นแต่เอกสารเปิดไม่ได้ หรือไม่ตรงกับรายการที่สั่ง (ร้านแก้ไขให้ถูกต้องหรือคืนเงิน)</p><label class="ck" style="margin-top:10px"><input type="checkbox" name="agree" required><span>ฉันอ่านและยอมรับ <a href="'
      + L("terms.html") + '" target="_blank" rel="noopener">ข้อตกลงการใช้งาน</a> และเข้าใจว่าสินค้าเป็นไฟล์ดิจิทัล ใช้ในงานของตนเองและหน่วยงานของตน ห้ามขายหรือแจกจ่ายต่อ · ไฟล์ทุกหน้ามีชื่อและอีเมลของฉันพิมพ์ท้ายกระดาษ</span></label>'
      // 30 Nov 2026 (council): pay.thOnly = online sale for buyers in Thailand only. A buyer in another country asks for a quote.
      + (B.P.thOnly === true ? '<label class="ck" style="margin-top:10px"><input type="checkbox" name="inTh" required><span><span>ฉันซื้อในประเทศไทย</span> · <a href="'
        + L("request.html") + '">อยู่ต่างประเทศ ขอใบเสนอราคา</a></span></label>' : "") +
      (blocked ? '<p class="msg bad">มีรายการที่คุณมีอยู่แล้ว ' + blocked + ' รายการ <a href="' + L("cart.html")
        + '">แก้ไขในตะกร้า</a> ก่อนสั่งซื้อ</p>' : "") +
      // 11 Dec 2026 (wave 3, FIX-S17): the code box is always on (coupons of the admin page, invite codes, PROMO_CODES)
      cpnBox(ids) +
      '<button class="b pri" type="submit" data-go="1"' + (blocked ? " disabled" : "") + ">" + goParts(pay())
      + '</button><p class="note">กดแล้วระบบสร้างคำสั่งซื้อ ส่งอีเมลยืนยัน และพาไปขั้นชำระเงิน · ยกเลิกคำสั่งซื้อที่ยังไม่ชำระได้เองในหน้าสมาชิก</p></div>'
      +
      "</form>" + summary(ids, total, true) + "</div>";
    taxHint();
    // after a code answer: the code box, the summary lines, the methods (minimum online amount), the currency preview and
    // the confirm button show the new amount · the method that was picked stays picked
    coUpd = function () {
      var t = pay(), f = $("f-co"), row = $("cpnrow"), dl = $("sumdl"), st = $("sumtot"), pb = $("pmbox");
      if (!f) return;
      var had = !!row && row.contains(document.activeElement);
      if (row) row.innerHTML = cpnRow(ids);
      cpnFocus(had);
      if (dl) dl.innerHTML = sumRows(ids, true);
      if (st) st.textContent = B.thbFx(t);
      if (pb) {
        var was = (f.querySelector("input[name=pm]:checked") || {}).value;
        pb.innerHTML = drawPm();
        [].forEach.call(pb.querySelectorAll("input[name=pm]"), function (r) {
          if (was && r.value === was) r.checked = true;
        });
      }
      var sel = document.querySelector("#view [data-paycur]");
      if (sel) {
        sel.setAttribute("data-thb", String(t));
        if (PAY.curPreview) PAY.curPreview();
      }
      var go = document.querySelector("#view [data-go] bdi"); // only the amount changes; the words stay their own nodes
      if (go && !busy) {
        goNow = t;
        go.textContent = goAmt(t);
      }
    };
    if (stale) cpnHint("ตะกร้าเปลี่ยน ส่วนลดเดิมใช้กับตะกร้านี้ไม่ได้ กด ใช้โค้ด อีกครั้ง", "bad");
    if (auto) { // a little later: many screen readers do not read a live region that is filled when it is made
      refTried = true;
      setTimeout(function () {
        if ($("cpnrow") && !cpn && cpnTyped) cpnCheck(cpnTyped, true);
      }, 50);
    }
  }
  // ช่องทางชำระออนไลน์ จัดเป็นกลุ่ม: แนะนำ · สากล · แอปธนาคาร · กระเป๋าเงิน (รุ่น 26 ต.ค. 2026)
  function methodGroups(ms) {
    var first = true;
    return PAY.GROUPS.map(function (g) {
      var list = ms.filter(function (k) {
        return PAY.LABEL[k][2] === g[0];
      });
      if (!list.length) return "";
      var had = first;
      return PAY.groupBox(g, list.length, '<p class="kn pmh">' + esc(g[1]) + "</p>", PAY.groupNote(list)
        + list.map(function (k) {
          var c = first;
          first = false;
          return '<label><input type="radio" name="pm" value="' + k + '"' + (c ? " checked" : "") + "><b>"
            + esc(PAY.LABEL[k][0]) + "</b><small>" + esc(PAY.LABEL[k][1]) + "</small>" + PAY.feeHtml(k,
              list)
            + "</label>";
        }).join(""), had);
    }).join("");
  }
  function taxHint() {
    var f = $("f-co");
    if (!f) return;
    var i = f.elements.taxid, h = $("taxhint");
    if (!i || !h) return;
    var d = i.value.replace(/\D/g, "");
    h.textContent = !d ? "" : d.length < 13 ? "ยังไม่ครบ 13 หลัก" : taxOk(d) ? "รูปแบบเลขถูกต้อง" : "ตรวจเลขอีกครั้ง (เลขหลักสุดท้ายไม่ตรงกับสูตรตรวจ)";
    h.className = "hint" + (d.length === 13 ? (taxOk(d) ? " ok" : " bad") : "");
  }

  // ---------- ขั้นชำระของคำสั่งซื้อที่สร้างแล้ว ----------
  function payBox(o) {
    var rows = '<dt>ยอดที่ต้องโอน</dt><dd style="font-family:Kanit,sans-serif;font-size:24px;color:#0E1E3A">'
      + B.thb(o.amount) + copyBtn(String(o.amount), "คัดลอกยอด") + "</dd>" + (P.bank ? "<dt>ธนาคาร</dt><dd>"
        + esc(P.bank) + "</dd>" : "") + (P.name ? "<dt>ชื่อบัญชี</dt><dd>" + pv(P.name) + "</dd>" : "")
      + (P.acc ? "<dt>เลขบัญชี</dt><dd>" + esc(P.acc) + copyBtn(String(P.acc).replace(/\D/g, ""))
        + "</dd>" : "") + "<dt>อ้างอิง</dt><dd>" + esc(o.id) + copyBtn(o.id) + "</dd>";
    return '<div class="paybox">' + (o.status === ST.reject ? '<p class="msg bad">สลิปเดิมไม่ผ่าน'
      + (o.note ? ": " + esc(o.note) : "") + " กรุณาแนบใหม่</p>" : "") + B.qrBox(o) + "<dl>" + rows
      + "</dl>" + (P.note ? '<p class="note" style="margin:0">' + esc(P.note) + "</p>" : "") +
      '<form class="f" id="f-slip" data-oid="' + esc(o.id) + '"><label>รูปสลิป (JPG หรือ PNG)<input type="file" name="slip" accept="image/jpeg,image/png" required></label><label>วันและเวลาที่โอน<input type="datetime-local" name="paidAt" required></label><button class="b pri" type="submit">ส่งสลิป</button></form></div>';
  }
  function payView(o, method, keep) {
    PAY.onCur = function () {
      payView(o, method, true);
    };
    steps(1);
    var ms = PAY.methods(me, capNames, o.amount), online = PAY.online(me) && ms.length && o.amount >= PAY.minOnline(me);
    var on = online ? '<div class="payopts" role="group" aria-label="ชำระออนไลน์"><p class="kn" style="margin:0 0 8px;color:#0E1E3A;font-weight:700">ชำระออนไลน์ เปิดไฟล์ได้ทันที</p>'
      + PAY.curBar(me, o.amount) + PAY.GROUPS.map(function (g) {
        var list = ms.filter(function (k) {
          return PAY.LABEL[k][2] === g[0];
        });
        return list.length ? PAY.groupBox(g, list.length, '<p class="note pmh2">' + esc(g[1]) + "</p>",
          PAY.groupNote(list) + '<div class="po">' + list.map(function (k) {
            return '<button type="button" class="pobtn" data-pay="' + k + '" data-oid="' + esc(o.id)
              + '"><b>' + esc(PAY.LABEL[k][0]) + "</b><small>" + esc(PAY.LABEL[k][1]) + "</small>" + PAY.feeHtml(k,
                list) + "</button>";
          }).join("") + "</div>") : "";
      }).join("") + PAY.instTable(ms, o.amount) + '<p class="note" style="margin:8px 0 0">เลขบัตรไม่ผ่านเว็บร้าน ผู้ให้บริการรับชำระเงินเป็นผู้ดูแล'
      + (PAY.testNote(me) ? " · โหมดทดสอบของร้าน ยังไม่ตัดเงินจริง" : "") + "</p></div>" : "";
    var slipTx = me.pay && me.pay.slipAuto ? "ระบบตรวจสลิปอัตโนมัติ" : "ร้านตรวจยอดภายใน " + esc(P.hours
      || 24) + " ชั่วโมง";
    $("view").innerHTML = '<div class="cog"><div class="card cosec"><h2><span>ชำระคำสั่งซื้อ</span> '
      + pv(o.id)
      + '</h2><p style="margin:0">ยอดชำระ <b class="price">' + amt(o.amount) + "</b> · ระบบส่งอีเมลยืนยันคำสั่งซื้อไปแล้ว</p>"
      + tracker(o) +
      (!PAY.slip() ? (online ? on : PAY.NOPAY) : method === "transfer" && online ? payBox(o) + '<details class="alt"'
        + (keep ? " open" : "")
        + "><summary>เปลี่ยนวิธี: จ่ายออนไลน์ เปิดไฟล์ได้ทันที</summary>" + on + "</details>"
        : on + (online ? '<details class="alt"><summary>โอนเงินเข้าบัญชีร้านแล้วแนบสลิป (' + slipTx
          + ")</summary>" + payBox(o) + "</details>" : payBox(o))) +
      '<p class="note">ปิดหน้านี้ได้ ชำระภายหลังได้ที่หน้าสมาชิก เมนู คำสั่งซื้อ</p>'
      // 22 พ.ย. 2026 (คำสั่งเจ้าของ: หาปุ่มยกเลิกไม่เจอ): ปุ่มยกเลิกเป็นปุ่มเต็ม ไม่ใช่ลิงก์เล็กในข้อความ
      + '<div style="display:flex;justify-content:flex-end;margin:6px 0 0"><button type="button" class="b line sm" data-cancel="'
      + esc(o.id) + '">ยกเลิกคำสั่งซื้อนี้</button></div></div>'
      +
      '<aside><div class="card sumc"><h2>รายการ</h2><ul class="mini">' + o.items.map(function (id) {
        return "<li><span>" + esc(title(id)) + "<small>" + planTx(id) + "</small></span></li>";
      }).join("") + "</ul>" + cutRow(o) + '<div class="tot"><span>ยอดชำระ</span><b>' + amt(o.amount)
      + "</b></div></div></aside></div>";
  }
  function startOnline(o, method) {
    return PAY.start(o, method, {
      back: "checkout",
      lock: lock,
      step: step, // 6 Dec 2026 (S3)
      msg: function (t, bad, retry) {
        say(t, bad, retry);
      },
      paid: function () {
        return refresh().then(function () {
          doneView(o.id);
        });
      }
    });
  }

  /* 11 Dec 2026 (wave 3): the shop's own count (stat.js): pay_ok once for each paid order that this page learned of.
     stat.js may not run yet (extras.js loads it after this file): then the queue, with the same key as BXSTAT.paid. */
  function statPaid(o) {
    var id = (o.items || [])[0] || "", S = window.BXSTAT;
    if (S && typeof S.paid === "function") S.paid(o.id, id);
    else (window.BXSTATQ = window.BXSTATQ || []).push({ e: "pay_ok", id: id, once: "pay:" + o.id });
  }

  // ---------- เสร็จสิ้น ----------
  // quiet = an order opened again from a link (?done=), or a return link (?pay=) that this tab did not start: the page did not
  // learn of a payment, so pay_ok is not sent
  function doneView(oid, note, quiet) {
    var o = findOrder(oid);
    if (!o) {
      say("ไม่พบคำสั่งซื้อ " + oid + " ในบัญชีนี้", true);
      return formView();
    }
    if (o.status === ST.wait || o.status === ST.reject) {
      say(note || "", !!note);
      return payView(o);
    }
    steps(o.status === ST.paid ? 3 : 2);
    var paid = o.status === ST.paid, tl = trackUrl(o);
    if (paid && !quiet) statPaid(o);
    var head = paid ? '<div class="ic" aria-hidden="true">✓</div><h1>ชำระเงินสำเร็จ</h1><p>ระบบเปิดสิทธิ์ใช้เอกสารแล้ว และส่งอีเมลพร้อมเลขสิทธิ์ของเอกสารทุกฉบับไปที่ '
      + (me.member.email ? pv(me.member.email) : "อีเมลของคุณ") + "</p>"
      : o.status === ST.check ? '<div class="ic wait" aria-hidden="true">⏳</div><h1>ได้รับสลิปแล้ว</h1><p>'
      + (me.pay && me.pay.slipAuto
        ? "ระบบกำลังตรวจสลิปกับธนาคารอัตโนมัติ หน้านี้อัปเดตผลให้เอง · ถ้าระบบตรวจไม่ได้ ร้านตรวจให้ภายใน "
        + esc(P.hours || 24) + " ชั่วโมง"
        : "ร้านกำลังตรวจยอดเข้าบัญชี ภายใน " + esc(P.hours || 24) + " ชั่วโมง") + " · ตรวจแล้วระบบเปิดสิทธิ์ใช้เอกสารและส่งอีเมลแจ้ง</p>"
      : '<div class="ic wait" aria-hidden="true">!</div><h1>คำสั่งซื้อ ' + esc(o.status) + "</h1>";
    $("view").innerHTML = '<div class="card done" style="margin-top:14px">' + head + '<span class="oid">'
      + esc(o.id) + "</span>" + tracker(o) +
      '<ul class="mini" style="width:100%;max-width:560px;text-align:left">' + o.items.map(function (id) {
        return "<li><span>" + esc(title(id)) + "<small>" + planTx(id) + "</small></span></li>";
      }).join("") + cutRow(o, true) + '<li><span><b>ยอดชำระ</b></span><b>' + B.paidAmt(o) + "</b></li></ul>"
      +
      '<div class="row">' + (paid ? '<a class="b pri" href="' + L("member.html") + '#docs">เปิดเอกสารของฉัน</a><a class="b line" href="'
        + L("member.html") + '#orders">ใบเสร็จรับเงิน</a>' : '<a class="b pri" href="' + L("member.html")
        + '#orders">ดูคำสั่งซื้อของฉัน</a>') + (tl ? '<a class="b line" href="' + esc(tl) + '" target="_blank" rel="noopener">หน้าติดตามสถานะ</a>' : "")
      + "</div>" +
      (tl ? '<p class="note">ลิงก์ติดตามเปิดได้โดยไม่ต้องเข้าระบบ ส่งต่อให้ฝ่ายบัญชีได้ ' + copyBtn(tl,
        "คัดลอกลิงก์") + "</p>" : "") + '<p class="note"><a href="' + L("sheets.html") + '">เลือกซื้อใบตรวจงานต่อ</a></p></div>';
    try {
      history.replaceState(null, "", HERE + (q || "") + (q ? "&" : "?") + "done=" + encodeURIComponent(o.id));
    } catch (e) {}
      doneWatch(o);
  }
  // 22 Nov 2026 (owner: show the automatic slip check in real time): while this order waits for the check, ask again every
  // 15 s (up to 40 times, only while the tab is visible) and show the result as soon as it changes
  var doneTimer = 0, doneTries = 0;
  function doneWatch(o) {
    clearTimeout(doneTimer);
    if (o.status !== ST.check || !(me && me.pay && me.pay.slipAuto) || doneTries >= 40) return;
    doneTimer = setTimeout(function () {
      if (document.hidden) return doneWatch(o);
      doneTries++;
      refresh().then(function () {
        var n = findOrder(o.id);
        if (!n) return;
        if (n.status === ST.check) return doneWatch(n);
        doneTries = 0;
        doneView(n.id, n.status === ST.reject ? "สลิปไม่ผ่านการตรวจ" + (n.note ? ": " + n.note : "")
          + " · แนบสลิปใหม่ได้ด้านล่าง" : "");
      }).catch(function () {
        doneWatch(o);
      });
    }, 15000);
  }

  // ---------- สร้างคำสั่งซื้อ ----------
  function sameItems(a, b) {
    return a.length === b.length && a.slice().sort().join(",") === b.slice().sort().join(",");
  }
  function submit(f) {
    var ids = B.cart.get(), pm = (f.querySelector("input[name=pm]:checked") || {}).value || "transfer";
    if (!ids.length) {
      say("ตะกร้าว่าง", true);
      return;
    }
    if (pm === "transfer" && !PAY.slip()) { // ร้านซ่อนช่องทางโอนแนบสลิป และไม่มีช่องทางออนไลน์ให้เลือก
      say("ตอนนี้ยังไม่มีช่องทางชำระสำหรับยอดนี้ ลองใหม่ภายหลัง", true);
      return;
    }
    if (!f.elements.agree.checked) {
      say("กดยอมรับข้อตกลงการใช้งานก่อนสั่งซื้อ", true);
      f.elements.agree.focus();
      return;
    }
    if (f.elements.inTh && !f.elements.inTh.checked) {
      say("ตอนนี้ร้านขายออนไลน์ให้ผู้ซื้อในประเทศไทย กดยืนยันก่อนสั่งซื้อ หรือขอใบเสนอราคา", true);
      f.elements.inTh.focus();
      return;
    }
    // 11 Dec 2026 (wave 3): only a code that the server checked for this cart goes with the order
    var cIn = f.elements.cpn, typed = cIn ? String(cIn.value || "").replace(/\s+/g, "").toUpperCase() : "",
      code = cpnOn(ids) ? cpn.code : "", want = code ? cpn.total : -1;
    if (cpnBusy) {
      say("รอตรวจโค้ดส่วนลดสักครู่ แล้วกดอีกครั้ง", true);
      return;
    }
    if (typed && typed !== code) {
      say("กด ใช้โค้ด เพื่อตรวจโค้ดส่วนลดก่อน หรือลบโค้ดออกจากช่อง", true);
      cIn.focus();
      return;
    }
    var steps0 = [], m = me.member;
    if (!m.email) {
      var em = String(f.elements.email.value || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em)) {
        say("ใส่อีเมลให้ถูกรูปแบบ", true);
        f.elements.email.focus();
        return;
      }
      steps0.push(function () {
        return B.call("profile", { name: m.name, email: em });
      });
    }
    if (f.elements.wantTax.checked) {
      var tx = {
        type: (f.querySelector("input[name=ttype]:checked") || {}).value || "person",
        name: f.elements.tname.value.trim(),
        id: f.elements.taxid.value.replace(/\D/g, ""),
        branch: f.elements.branch ? f.elements.branch.value.trim() : "",
        addr: f.elements.taddr.value.trim()
      };
      if (!tx.name) {
        say("กรอกชื่อบนเอกสาร", true);
        return;
      }
      if (tx.id && tx.id.length !== 13) {
        say("เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก", true);
        return;
      }
      if (tx.type === "company" && !tx.id) {
        say("นิติบุคคลต้องมีเลขประจำตัวผู้เสียภาษี 13 หลัก", true);
        return;
      }
      if (tx.id && !taxOk(tx.id) && !confirm("เลขนี้ไม่ผ่านสูตรตรวจของเลขประจำตัว 13 หลัก ยืนยันว่าพิมพ์ถูกต้อง?")) return;
      var old = m.tax || {};
      if (tx.type !== (old.type || "person") || tx.name !== (old.name || "") || tx.id !== (old.id
        || "") || tx.branch !== (old.branch || "") || tx.addr !== (old.addr || "")) steps0.push(function () {
          return B.call("profile", { tax: tx });
        });
    }
    if (busy) return;
    lock(true, "กำลังสร้างคำสั่งซื้อ…"); // 6 Dec 2026 (S3, S1 leftover): one of the 3 waiting texts
    step("กำลังสร้างคำสั่งซื้อ…");
    var chain = steps0.reduce(function (p, fn) {
      return p.then(fn);
    }, Promise.resolve());
    chain.then(function () {
      // คำสั่งซื้อที่ยังไม่ชำระและมีรายการเดียวกัน ใช้ต่อ ไม่สร้างซ้ำ
      var reuse = (me.orders || []).filter(function (o) {
        return (o.status === ST.wait || o.status === ST.reject) && sameItems(o.items, ids);
      })[0];
      // มีโค้ดส่วนลด = สร้างคำสั่งซื้อใหม่เสมอ เพื่อให้หลังบ้านคิดยอดด้วยโค้ด
      // 30 พ.ย. 2026: คำยืนยันซื้อในไทยส่งไปเก็บกับคำสั่งซื้อ · คำสั่งซื้อเดิมที่ยังไม่มีคำยืนยัน (inTh === false) บันทึกเพิ่มก่อนชำระ
      var th = !!(f.elements.inTh && f.elements.inTh.checked), body = { items: ids };
      if (code) body.code = code;
      if (th) body.inTh = true;
      if (!reuse || code) return B.call("order", body);
      return (th && reuse.inTh === false ? B.call("thOk", { order: reuse.id, inTh: true }) : Promise.resolve(null)).then(function (r) {
        return { order: (r && r.order) || reuse, reused: true };
      });
    }).then(function (r) {
      var o = r.order;
      if (code && !r.reused) { // the code is on the order now: the box starts empty next time, an invite code is used up
        if (code === refGet()) refDrop();
        cpn = null;
        cpnTyped = "";
        hintNow = { parts: [], cls: "" };
      }
      B.cart.clear();
      try {
        sessionStorage.setItem("build_co_order", o.id);
      } catch (e) {
        e = null; // no storage (private mode): the order is still on the account
      }
      return refresh().then(function () {
        lock(false);
        step("");
        var o2 = findOrder(o.id) || o;
        /* 11 Dec 2026 (wave 3 review): the code changed between the check and the order. The buyer reads the new amount
           first: the page does not go to the payment page by itself, the buyer presses a method button of the pay view */
        var moved = !r.reused && !!code && +o2.amount !== want;
        var amtMsg = [["ยอดชำระเป็นยอดที่ระบบคิดตอนสร้างคำสั่งซื้อ", false], [amt(o2.amount),
          true]];
        amtMsg.push(["·", false], ["ตรวจยอดแล้วเลือกวิธีชำระด้านล่าง", false]);
        payView(o2, pm);
        if (r.reused) say([["ใช้คำสั่งซื้อ", false], [o.id, true], ["ที่ยังไม่ได้ชำระ (รายการเดียวกัน) ไม่สร้างซ้ำ",
          false]]);
        else if (moved) say(amtMsg);
        if (!moved && pm !== "transfer" && PAY.online(me) && o2.amount >= PAY.minOnline(me)) startOnline(o2,
          pm);
      });
    }).catch(function (e) {
      lock(false);
      say(e && e.message ? e.message : "สร้างคำสั่งซื้อไม่สำเร็จ", true);
    });
  }

  // ---------- เหตุการณ์ ----------
  $("view").addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-next],[data-out],[data-pay],[data-copy],[data-cancel],[data-payorder],[data-cpn]");
    if (!t) return;
    if (t.dataset.next) {
      try {
        sessionStorage.setItem("build_next", "checkout.html" + (q || ""));
      } catch (e) {} return;
    }
    if (t.dataset.copy != null) {
      var byHand = function () { // เบราว์เซอร์ไม่ยอมให้คัดลอก → แสดงข้อความให้คัดลอกเอง ปุ่มไม่เงียบ
        window.prompt("คัดลอกข้อความนี้", t.dataset.copy);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.dataset.copy).then(function () {
        t.textContent = "คัดลอกแล้ว";
      }, byHand);
      else byHand();
      return;
    }
    if (busy) return;
    if (t.dataset.cpn === "go") {
      cpnCheck(($("cpn") || {}).value, false);
      return;
    }
    if (t.dataset.cpn === "off") {
      if (cpn && cpn.code === refGet()) refDrop(); // the buyer took the invite code off: it is not put back
      cpn = null;
      cpnTyped = "";
      if (coUpd) coUpd();
      cpnHint("เอาโค้ดออกแล้ว");
      if ($("cpn")) $("cpn").focus();
      return;
    }
    if (t.dataset.out) {
      B.call("logout").catch(function () {}).then(function () {
        B.token.clear();
        me = null;
        gateView();
        say("ออกจากระบบแล้ว");
      });
      return;
    }
    if (t.dataset.payorder) {
      var o0 = findOrder(t.dataset.payorder);
      if (o0) payView(o0);
      return;
    }
    if (t.dataset.pay) {
      /* 27 Nov 2026: the order number is on the button. It was read from the slip form before, and that form is not on the page
         when the transfer channel is hidden (pay.transfer false), so every method button did nothing. A click is never silent now. */
      var slipForm = document.querySelector("#f-slip"), oid = t.dataset.oid || (slipForm ? slipForm.dataset.oid : "");
      var o1 = findOrder(oid);
      if (o1) startOnline(o1, t.dataset.pay);
      else say("ไม่พบคำสั่งซื้อนี้ในหน้า โหลดหน้านี้ใหม่ แล้วเลือกวิธีชำระอีกครั้ง", true);
      return;
    }
    if (t.dataset.cancel) {
      if (!confirm("ยกเลิกคำสั่งซื้อ " + t.dataset.cancel + " ?")) return;
      lock(true);
      B.call("cancel", { order: t.dataset.cancel }).then(refresh).then(function () {
        lock(false);
        say("ยกเลิกคำสั่งซื้อแล้ว · สั่งใหม่ได้จากตะกร้า");
        formView();
      }).catch(function (e) {
        lock(false);
        say(e.message, true);
      });
    }
  });
  $("view").addEventListener("change", function (ev) {
    var e = ev.target, f = e.form;
    if (f) f.dataset.touched = "1";
    if (e.name === "wantTax") {
      taxOpen = e.checked;
      $("taxbox").hidden = !e.checked;
    }
    if (e.name === "ttype") {
      var br = $("brl");
      if (br) br.hidden = e.value !== "company";
    }
    if (f && f.id === "f-slip" && e.name === "slip") say("");
  });
  $("view").addEventListener("input", function (ev) {
    var e = ev.target;
    if (e.form) e.form.dataset.touched = "1";
    if (e.name === "taxid") {
      e.value = fmtTax(e.value);
      taxHint();
    }
    if (e.id === "cpn" && !e.readOnly) {
      var up = e.value.toUpperCase();
      if (up !== e.value) e.value = up;
      cpnTyped = up.replace(/\s+/g, "");
    }
  });
  $("view").addEventListener("keydown", function (ev) { // Enter in the code box checks the code (does not send the order)
    var e = ev.target;
    if (ev.key !== "Enter" || e.id !== "cpn") return;
    ev.preventDefault();
    if (!busy && !e.readOnly) cpnCheck(e.value, false);
  });
  $("view").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target;
    if (f.id === "f-co") {
      submit(f);
      return;
    }
    if (f.id === "f-slip") {
      var file = f.elements.slip.files[0], at = f.elements.paidAt.value, oid = f.dataset.oid;
      if (!file || !at) {
        say("เลือกรูปสลิปและใส่เวลาที่โอน", true);
        return;
      }
      lock(true);
      B.shrink(file).then(function (img) {
        return B.call("slip", { order: oid, image: img, paidAt: at });
      }).then(refresh).then(function () {
        lock(false);
        doneView(oid);
      }).catch(function (e) {
        lock(false);
        say(e.message, true);
      });
    }
  });
  window.addEventListener("build-cart", function () {
    if (me && $("f-co") && !busy) formView();
  });

  // ---------- เริ่มหน้า ----------
  /* 11 Dec 2026 (wave 3 review): pay.js keeps the order id in sessionStorage build_pay_wait (this tab only) just before it
     sends the buyer to the payment page, and PAY.returned() clears it. Read before that call: the return counts pay_ok only
     when this tab sent the buyer. A return link opened again (new tab, bookmark, history) is quiet: no second pay_ok. */
  var waited = (function () {
    try {
      return sessionStorage.getItem("build_pay_wait") || "";
    } catch (e) {
      return "";
    }
  })();
  var back = PAY.returned(), sp = (function () {
    try {
      return new URLSearchParams(location.search);
    } catch (e) {
      return null;
    }
  })(), doneId = sp ? sp.get("done") : "";
  if (!B.token.get()) {
    if (back || doneId) {
      $("view").innerHTML = '<div class="card empty" style="margin-top:14px"><p>เข้าสู่ระบบเพื่อดูผลการชำระเงิน</p><a class="b pri" href="'
        + L("member.html") + '#orders">ไปหน้าสมาชิก</a></div>';
      return;
    }
    gateView();
    return;
  }
  if (back) {
    steps(2);
    $("view").innerHTML = '<div class="card done" style="margin-top:14px"><div class="ic wait" aria-hidden="true">⏳</div><h1>กำลังตรวจผลการชำระเงิน</h1><p>รอสักครู่ ระบบกำลังถามผลจากผู้ให้บริการรับชำระ</p></div>';
    back.check.then(function (c) {
      return refresh().then(function () {
        doneView(back.oid, c.status === "successful" ? "" : (c.message || ""), waited !== back.oid);
        if (c.status !== "successful" && !c.message) say("ยังไม่ได้รับผลการชำระ · ถ้าชำระแล้ว ระบบจะเปิดไฟล์และแจ้งทางอีเมลภายใน 10 นาที");
      });
    })
      .catch(function (e) {
        var payFail = "ตรวจผลการชำระเงินไม่สำเร็จ คุณยังเข้าสู่ระบบอยู่ · ถ้าชำระแล้ว ระบบเปิดไฟล์และแจ้งทางอีเมลภายใน 10 นาที";
        if (e && (e.slow || e.net)) return failView(payFail, e); // the back end did not answer: no second wait
        refresh().then(function () {
          doneView(back.oid, "", waited !== back.oid);
          say(e.message, true);
        }, function () {
          // 4 Dec 2026 (S1 R3-02): before, only the message changed and the card stayed on "กำลังตรวจผลการชำระเงิน"
          failView(payFail, e);
        });
      });
    return;
  }
  refresh().then(function () {
    if (doneId && findOrder(doneId)) doneView(doneId, "", true);
    else formView();
  }).catch(function (e) {
    if (/กรุณาเข้าสู่ระบบ/.test(String(e && e.message))) { // หลังบ้านไม่รับการเข้าสู่ระบบนี้แล้ว
      B.token.clear();
      me = null;
      gateView();
      say(e.message + " · เข้าสู่ระบบอีกครั้ง", true);
      return;
    }
    // ปัญหาชั่วคราว (เครือข่าย เซิร์ฟเวอร์): ยังเข้าสู่ระบบอยู่ ให้ลองใหม่
    // 4 Dec 2026 (S1 R3-02): call() now ends after its time limit, so a back end that does not answer also lands here
    failView("โหลดข้อมูลไม่สำเร็จ คุณยังเข้าสู่ระบบอยู่ และตะกร้ายังอยู่ครบ", e);
  });
  // 4 Dec 2026 (S1 R3-02): one card for a load that failed: the reason, the error of the call and a retry button (the page loads again)
  function failView(text, e) {
    $("view").innerHTML = '<div class="card pad"><p style="margin:0 0 12px">' + esc(text)
      + '</p><button class="b pri" type="button" id="retryLoad">ลองใหม่</button></div>';
    $("retryLoad").addEventListener("click", function () {
      location.reload();
    });
    say((e && e.message) || "โหลดข้อมูลไม่สำเร็จ", true);
  }
})();
