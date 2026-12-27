(function () {
  "use strict";
  var B = window.BUILD, esc = B.esc, q = B.preview;
  var $ = function (id) {
    return document.getElementById(id);
  };
  $("yr").textContent = new Date().getFullYear();
  if (B.demo) $("demo").hidden = false;
  if (q) [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.href = a.getAttribute("href") + q;
  });
  // รายการเดียวกับหลังบ้าน (Code.gs ตัวแปร RQ_KINDS และ RQ_LANGS)
  // 28 Nov 2026 (owner's order: B2B and B2G sales): the last 2 kinds ask for a quote for several users (field จำนวน = users)
  var KINDS = ["ใบตรวจงานภาษาอื่น", "เกณฑ์ตามมาตรฐานของประเทศอื่น", "ใบตรวจงานตามแบบของโครงการ",
    "Method statement", "เช็กลิสต์เอกสารขออนุญาต", "แบบฟอร์มอื่น",
    "สิทธิ์ใช้งานสำหรับบริษัท (หลายผู้ใช้)",
    "จัดซื้อสำหรับหน่วยงานรัฐ"];
  /* 7 Dec 2026 (SL-08 / D14): each kind = [group of fields, short line on the card, what to write in the details box]
     sheet = languages and standard asked (the only kinds that send lang1) · doc = Method statement · permit = area · seat = number of users */
  var INFO = {
    "ใบตรวจงานภาษาอื่น": ["sheet", "ใบตรวจงานในภาษาที่ร้านยังไม่มี",
      "ใช้กับงานอะไร ใครเป็นคนกรอก ต้องการภาษาคู่ไหน"],
    "เกณฑ์ตามมาตรฐานของประเทศอื่น": ["sheet", "ค่าเกณฑ์ตามมาตรฐานทางการของประเทศที่โครงการตั้งอยู่",
      "ประเทศไหน มาตรฐานเล่มไหน ใช้กับใบตรวจใด"],
    "ใบตรวจงานตามแบบของโครงการ": ["sheet", "ชื่อโครงการ โลโก้ และรายการตรวจของงานคุณ",
      "ใช้กับงานอะไร ใครเป็นคนกรอก มีแบบหรือตัวอย่างที่ใช้อยู่หรือไม่"],
    "Method statement": ["doc", "ขั้นตอนการทำงาน สำหรับยื่นผู้ควบคุมงาน",
      "งานอะไร ขนาดงานเท่าไร ผู้ควบคุมงานขอหัวข้อใดบ้าง"],
    "เช็กลิสต์เอกสารขออนุญาต": ["permit", "รายการเอกสารที่ต้องเตรียมก่อนยื่นขออนุญาต",
      "อาคารประเภทไหน สร้างใหม่หรือต่อเติม ยื่นที่เขตหรือจังหวัดใด"],
    // 7 Dec 2026 (SL-08): the back end (07a rqLangNeed) asks languages for RQ_KINDS 0 to 2 only, so other forms are "doc"
    "แบบฟอร์มอื่น": ["doc", "ใบบันทึกทดสอบ ใบส่งมอบงาน หรือแบบฟอร์มของทีม",
      "แบบฟอร์มอะไร ใครเป็นคนกรอก มีตัวอย่างที่ใช้อยู่หรือไม่"],
    "สิทธิ์ใช้งานสำหรับบริษัท (หลายผู้ใช้)": ["seat", "สิทธิ์ใช้งานหลายผู้ใช้สำหรับบริษัท",
      "กี่คน ใช้ใบหรือชุดใด และชื่อที่ใช้ในใบเสนอราคา"],
    "จัดซื้อสำหรับหน่วยงานรัฐ": ["seat", "ใบเสนอราคาสำหรับหน่วยงานรัฐ",
      "ชื่อหน่วยงาน วิธีจัดซื้อ และเอกสารที่ต้องใช้ประกอบการเสนอราคา"]
  };
  var QTY_T = {
    sheet: "จำนวน (ฉบับ ชุด หรือโครงการ)",
    doc: "จำนวนฉบับ",
    permit: "จำนวนฉบับ",
    seat: "จำนวนผู้ใช้"
  };
  var LAW_T = {
    sheet: "กฎหมายท้องถิ่น: ประเทศที่โครงการตั้งอยู่ (ไม่บังคับ)",
    permit: "พื้นที่ที่จะยื่น: ประเทศ จังหวัด หรือเขต (ไม่บังคับ)"
  };
  // 21 Nov 2026 launch scope 3ed: no other-language sheets, no other-country standard (the back end refuses them too)
  var S3 = !!(window.REGION.scope3 && window.REGION.scope3()), KIND0 = S3 ? "ใบตรวจงานตามแบบของโครงการ" : "ใบตรวจงานภาษาอื่น";
  if (S3) KINDS = KINDS.slice(2);
  var RQ = window.REGION.request(), LANGS = RQ.langs, SAMPLE = RQ.sample, LCODE = RQ.code;
  function typeOf(k) {
    return INFO[k] ? INFO[k][0] : "sheet";
  }
  $("rq-kinds").innerHTML = KINDS.map(function (k, i) {
    var inf = INFO[k] || ["sheet", "", ""];
    return '<label class="rq-kind"><input type="radio" name="kind" value="' + esc(k) + '" id="kind'
      + i + '"><span><b>' + esc(k)
      + "</b>" + (inf[1] ? "<small>" + esc(inf[1]) + "</small>" : "") + "</span></label>";
  }).join("");
  /* 3 Nov 2026: the Thai word for a language can also mean the country. The name comes from the browser in the language of the page, and the value stays the Thai name that the back end checks. */
  var UI = "th";
  try {
    UI = localStorage.getItem("build_lang") || "th";
  } catch (e) {}
    function lgName(l) {
      var c = LCODE[l];
      if (!c || UI === "th") return l;
      try {
        return new Intl.DisplayNames([UI], { type: "language" }).of(c) || l;
      } catch (e) {
        return l;
      }
    }
  function lgOpt(l, sel) {
    var R = window.REGION, c = LCODE[l], n = lgName(l), o = c && R && R.ownName ? R.ownName(c) : "";
    return '<option value="' + esc(l) + '"' + (l === sel ? " selected" : "") + (c ? ' data-lc="' + esc(c)
      + '"' + (UI !== "th" ? ' data-noi18n="1"' : "") : ' data-last="1"') + ">" + esc(o && o !== n
        ? n + " · " + o : n) + "</option>";
  }
  (function () {
    var R = window.REGION, sp = $("stdPick"), oth = sp.querySelector('[value="other"]');
    if (S3 && oth) {
      oth.parentNode.removeChild(oth);
      return;
    }
    if (!B.CTRY || !R) return;
    Object.keys(B.CTRY).forEach(function (k) {
      var o = document.createElement("option");
      o.value = k;
      o.setAttribute("data-lc", k);
      o.setAttribute("data-src", B.CTRY[k][0]);
      o.setAttribute("data-noi18n", "1");
      o.textContent = UI === "th" ? B.CTRY[k][0] : R.regionName(k, UI);
      sp.insertBefore(o, oth);
    });
  })();
  $("lang1").innerHTML = LANGS.map(function (l) {
    return lgOpt(l, "อังกฤษ (สหรัฐอเมริกา)");
  }).join("");
  $("lang2").innerHTML = LANGS.map(function (l) {
    return lgOpt(l, "ไทย");
  }).join("");
  var f = $("f-rq");
  function kindNow() {
    var r = f.querySelector("input[name=kind]:checked");
    return r ? r.value : "";
  }
  function setKind(k) {
    [].forEach.call(f.querySelectorAll("input[name=kind]"), function (r) {
      r.checked = r.value === k;
    });
    fit();
  }
  function nLang() {
    var r = f.querySelector("input[name=n]:checked");
    return r ? +r.value : 2;
  }
  function draw() {
    var two = nLang() === 2;
    $("l2w").hidden = !two;
    $("l1t").textContent = two ? "ภาษาบรรทัดบน (มีช่องกรอก)" : "ภาษาของเอกสาร";
    var a = $("lang1").value, b = $("lang2").value;
    $("pv").innerHTML = "<b>ตัวอย่างหน้าตา 1 ข้อ</b><br>" + '<span data-noi18n="1">' + esc(SAMPLE[a]
      || a) + "</span> [ ช่องกรอก ] มม." + (two ? '<span class="l2"><span data-noi18n="1">' + esc(SAMPLE[b]
        || b) + "</span> ① (บรรทัดล่างชี้กล่องเดียวกัน)</span>" : "") + '<span class="l2">คำตัวอย่างเป็นฉบับร่าง</span>'
      + (two && a === b ? '<span class="l2 rq-bad">เลือกภาษาบรรทัดล่างให้ต่างจากบรรทัดบน</span>' : "");
  }
  // 7 Dec 2026 (SL-08): step 2 shows only the fields of the chosen kind
  function fit() {
    var k = kindNow(), t = typeOf(k);
    [].forEach.call(f.querySelectorAll(".rq-grp"), function (g) {
      g.hidden = (" " + g.getAttribute("data-for") + " ").indexOf(" " + t + " ") < 0;
    });
    $("qtyt").textContent = QTY_T[t] || QTY_T.sheet;
    $("lawt").textContent = LAW_T[t] || LAW_T.sheet;
    // 2 text nodes, so the English page can match each one whole (i18n)
    $("desc-tip").innerHTML = "<span>เล่าสั้น ๆ:</span> <span>" + esc(INFO[k] ? INFO[k][2]
      : INFO["ใบตรวจงานตามแบบของโครงการ"][2]) + "</span>";
    $("rq-picked").innerHTML = k ? "งานที่เลือก: <b>" + esc(k) + "</b>" : "";
  }
  /* 24 Dec 2026 (M-6b): the code fields offer the codes and names of data.js. Free text still works. A new code
     goes after the codes that are typed already, because a browser list replaces the whole field. */
  var SHEETS = (B.sheets || []).filter(function (x) {
    return x && x.ok === true && x.hidden !== true;
  }), PACKS = (B.bundles || []).filter(function (x) {
    return x && x.hidden !== true;
  });
  function codeList(inp, dl, list) {
    function fill() {
      var before = (/^.*[\s,]/.exec(inp.value) || [""])[0];
      dl.innerHTML = list.filter(function (x) {
        return before.indexOf(x.id) < 0;
      }).map(function (x) {
        return '<option value="' + esc(before + x.id) + '">' + esc(UI !== "th" && x.titleEn ? x.titleEn : x.title)
          + "</option>";
      }).join("");
    }
    if (!inp || !dl) return;
    inp.addEventListener("input", fill);
    fill();
  }
  codeList($("items"), $("codes"), SHEETS);
  codeList($("items2"), $("codes2"), PACKS.concat(SHEETS));
  var P = new URLSearchParams(location.search), jump = false;
  if (P.get("item")) {
    $("items").value = String(P.get("item")).replace(/[^\w .,+-]/g, "").slice(0, 300);
    setKind(KIND0);
    jump = true;
  }
  if (P.get("kind") && KINDS.indexOf(P.get("kind")) >= 0) {
    setKind(P.get("kind"));
    jump = true;
  }
  // 28 Nov 2026 (28c): the packages page sends the number of seats of the chosen company or agency package
  var seatsQ = parseInt(P.get("seats") || "", 10);
  if (seatsQ > 0) $("qty").value = String(Math.min(10000, seatsQ));

  /* ---------- 7 Dec 2026 (SL-08): steps, errors tied to the fields, focus ---------- */
  var cur = 1;
  function show(n, focus) {
    cur = n;
    [1, 2, 3].forEach(function (i) {
      $("st" + i).hidden = i !== n;
    });
    [].forEach.call(document.querySelectorAll("#rq-steps li"), function (li) {
      var i = +li.getAttribute("data-step");
      if (i === n) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
      li.className = i < n ? "done" : "";
    });
    if (n === 3) sum();
    if (focus) $("h" + n + "st").focus();
  }
  function clearErr(n) {
    [].forEach.call($("st" + n).querySelectorAll(".rq-err"), function (p) {
      p.hidden = true;
      p.textContent = "";
    });
    [].forEach.call($("st" + n).querySelectorAll("[aria-invalid]"), function (x) {
      x.removeAttribute("aria-invalid");
    });
  }
  function err(list) { // list of [field, error id, text] · the first bad field gets the focus
    list.forEach(function (e) {
      var p = $(e[1]);
      p.textContent = e[2];
      p.hidden = false;
      if (e[0]) e[0].setAttribute("aria-invalid", "true");
    });
    if (list.length && list[0][0]) list[0][0].focus();
    return !list.length;
  }
  function val(n) {
    var x = f.elements[n];
    return x ? String(x.value || "").trim() : "";
  }
  function check(n) {
    clearErr(n);
    var bad = [], t = typeOf(kindNow());
    if (n === 1 && !kindNow()) bad.push([f.querySelector("input[name=kind]"), "e-kind",
      "เลือกงานที่ต้องการ 1 อย่าง"]);
    if (n === 2) {
      if (t === "sheet" && nLang() === 2 && val("lang1") === val("lang2"))
        bad.push([$("lang2"), "e-lang", "ภาษาบรรทัดล่างต้องต่างจากบรรทัดบน หรือเลือก 1 ภาษา"]);
      var qn = Number(val("qty"));
      if (!(qn >= 1 && qn <= 10000 && Math.round(qn) === qn)) bad.push([$("qty"), "e-qty",
        "ใส่จำนวนเป็นเลขเต็ม 1 ถึง 10,000"]);
      if (val("desc").length < 10) bad.push([$("desc"), "e-desc",
        "เล่ารายละเอียดของงานอย่างน้อย 10 ตัวอักษร"]);
      if (val("link") && !/^https?:\/\/[^\s<>"]+$/i.test(val("link")))
        bad.push([$("link"), "e-link", "ลิงก์ต้องขึ้นต้นด้วย https:// หรือเว้นว่างไว้"]);
    }
    if (n === 3) {
      if (!val("name")) bad.push([$("name"), "e-name", "กรอกชื่อผู้ติดต่อ"]);
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(val("email"))) bad.push([$("email"), "e-email",
        "กรอกอีเมลให้ถูกต้อง เช่น name@example.com"]);
      if (!$("consent").checked) bad.push([$("consent"), "e-consent", "ติ๊กยินยอมก่อนส่งคำขอ"]);
    }
    return err(bad);
  }
  function stdText() { // the std string sent to the back end (the summary shows its parts in their own rows)
    var t = typeOf(kindNow()), law = val("law");
    if (t === "permit") return law ? "พื้นที่ที่จะยื่น: " + law : "";
    if (t !== "sheet") return "";
    var sp = f.elements.stdPick, o = sp.options[sp.selectedIndex];
    return (o ? o.getAttribute("data-src") || o.text : "") + (law ? " · กฎหมาย: " + law : "");
  }
  function sum() { // what will be sent, before the send button
    var k = kindNow(), t = typeOf(k), two = nLang() === 2, rows = [["งาน", k]];
    if (t === "sheet") rows.push(["ภาษา", lgName(val("lang1")) + (two ? " + " + lgName(val("lang2")) : "")]);
    /* 7 Dec 2026 (SL-08 / D14): each value in its own row, so the label is not repeated and the English page can
       translate the labels whole (i18n matches whole text nodes) */
    var law = val("law"), sp = f.elements.stdPick, o = sp && sp.options[sp.selectedIndex];
    if (t === "sheet" && o) rows.push(["มาตรฐานอ้างอิง", o.text]);
    if (t === "sheet" && law) rows.push(["กฎหมาย", law]);
    if (t === "permit" && law) rows.push(["พื้นที่", law]);
    rows.push([QTY_T[t] || QTY_T.sheet, val("qty")]);
    if (val("due")) rows.push(["ต้องการภายใน", val("due")]);
    $("rq-sum").innerHTML = "<b>สรุปคำขอ</b><dl>" + rows.map(function (r) {
      return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
    }).join("") + "</dl>";
  }
  function say(t) {
    var m = $("msg");
    m.hidden = !t;
    m.className = "msg bad";
    m.textContent = t || "";
  }
  $("go2").addEventListener("click", function () {
    if (check(1)) show(2, true);
  });
  $("go3").addEventListener("click", function () {
    if (check(2)) show(3, true);
  });
  $("back1").addEventListener("click", function () {
    show(1, true);
  });
  $("back2").addEventListener("click", function () {
    show(2, true);
  });
  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.name === "n" || t.id === "lang1" || t.id === "lang2") draw();
    if (t.name === "kind") {
      fit();
      clearErr(1);
    }
  });
  // 7 Dec 2026 (SL-08 / D14): after a good send, open the form again (send another, or a card's quote button)
  function unfold() {
    $("rq-done").hidden = true;
    f.hidden = false;
    $("rq-steps").hidden = false;
  }
  document.addEventListener("click", function (ev) {
    var k = ev.target.closest && ev.target.closest("[data-kind]");
    if (k && KINDS.indexOf(k.getAttribute("data-kind")) >= 0) { // a card's quote button: kind chosen, go to step 2
      if (!$("rq-done").hidden) unfold();
      setKind(k.getAttribute("data-kind"));
      clearErr(1);
      /* 11 Dec 2026 (W3 browser fix): the card link goes to #form. The browser then moves the focus to that target, and
         a section that cannot take focus leaves it on the page body, so the step 2 heading lost the focus it just got.
         A plain click stays on this page and the focus on the heading scrolls the form into view. A click with Ctrl,
         Shift or the middle button still opens the link. */
      if (!(ev.button > 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey)) ev.preventDefault();
      show(2, true);
    }
  });
  draw();
  fit();
  show(jump ? 2 : 1, false);
  // signed-in members: fill the name and the e-mail (sign-in is optional, D14)
  var ME = null; // 7 Dec 2026 (SL-08): kept, so the name and e-mail come back after a send (f.reset clears them)
  function fillMe() {
    if (!ME) return;
    if (!val("name") && ME.name) $("name").value = ME.name;
    if (!val("email") && ME.email) $("email").value = ME.email;
  }
  if (B.token && B.token.get()) B.call("me").then(function (r) {
    var m = r && r.member;
    if (!m) return;
    ME = { name: m.name || "", email: m.email || "" };
    fillMe();
    $("rq-who").textContent = "เข้าสู่ระบบแล้ว · ร้านส่งอีเมลยืนยันให้ทันทีหลังส่งคำขอ";
  }).catch(function () {});

  var busy = false;
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (busy) return;
    if (cur < 3) { // the Enter key inside step 1 or 2 means "next"
      if (check(cur)) show(cur + 1, true);
      return;
    }
    if (!check(1)) return show(1, true);
    if (!check(2)) {
      show(2, false);
      return check(2);
    }
    if (!check(3)) return;
    if (val("hp")) { // 24 Dec 2026 (P0-7): the hidden field has text. Empty it, so a second press by a person sends the form
      f.elements.hp.value = "";
      say("ส่งไม่สำเร็จ ลองใหม่อีกครั้ง");
      $("msg").focus();
      return;
    }
    say("");
    var k = kindNow(), t = typeOf(k), two = nLang() === 2, link = val("link");
    var body = {
      name: val("name"),
      email: val("email").toLowerCase(),
      contact: val("contact"),
      org: val("org"),
      kind: k,
      items: t === "seat" ? val("items2") : t === "permit" ? "" : val("items"),
      std: stdText(),
      qty: +val("qty") || 1,
      due: val("due"),
      /* 7 Dec 2026 (SL-08): the back end (07a) keeps msg for the shop's message TO the customer, so the customer's own
         message and the link go into desc (the column the shop reads in the request tab and in the new-request e-mail) */
      desc: val("desc") + (link ? "\n\nลิงก์แบบหรือตัวอย่าง: " + link : "") + (val("msg") ? "\n\nข้อความถึงร้าน: "
        + val("msg") : ""),
      hp: "", // the back end may refuse a request that has text here
      consent: true
    };
    if (t === "sheet") { // only check-sheet kinds send languages
      body.lang1 = val("lang1");
      body.lang2 = two ? val("lang2") : "";
    }
    busy = true;
    var btn = $("send");
    btn.disabled = true;
    btn.textContent = "กำลังส่ง…";
    B.call("request", body)
      .then(function (r) {
        var rq = (r && r.request) || {};
        f.reset();
        fillMe();
        draw();
        fit();
        show(1, false);
        f.hidden = true;
        $("rq-steps").hidden = true;
        $("rq-no").textContent = rq.id || "";
        $("rq-mail").textContent = rq.mailed === true ? "ร้านส่งอีเมลยืนยันให้แล้ว"
          : "จดเลขคำขอนี้ไว้ ร้านตอบทางอีเมลที่ให้ไว้";
        $("rq-done").hidden = false;
        $("rq-done-h").focus();
      })
      .catch(function (e) {
        say(e && e.message ? e.message : "ส่งไม่สำเร็จ ลองใหม่อีกครั้ง");
        $("msg").focus(); // 7 Dec 2026 (SL-08): focus moves to the error (tabindex=-1), the browser scrolls to it
        $("msg").scrollIntoView({ block: "nearest" });
      })
      .then(function () {
        busy = false;
        btn.disabled = false;
        btn.textContent = "ส่งคำขอ";
      });
  });
  $("rq-again").addEventListener("click", function () {
    unfold();
    show(1, true);
  });
})();
