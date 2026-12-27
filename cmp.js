/* cmp.js: one table of every way to use the check sheets (30 Nov 2026). Prices come from data.js.
   Pages put a div with the id cmpAll. A cell: 1 = included, 0 = not included, other = text.
   7 Dec 2026 (SL-04 / D11): 15 rows in 3 groups (was 36 in 6). Rows that were the same in every column went to the lines
   above and under the table. A cell may be { l: [...] }: one line per part (text, or [small, bold, small]). */
(function () {
  "use strict";
  var B = window.BUILD, box = document.getElementById("cmpAll");
  if (!B || !box) return;
  var S = window.SITE || {}, biz = S.biz || {}, esc = B.esc, q = B.preview || "", plan = (B.plans || [])[0];
  function nums(list, f) {
    return (list || []).map(f).filter(Boolean);
  }
  function low(list) {
    var p = nums(list, function (x) {
      return +x.price || 0;
    });
    return p.length ? Math.min.apply(null, p) : 0;
  }
  function perSeat(list) {
    var p = nums(list, function (x) {
      return Math.round(x.price / Math.max(1, x.seats));
    });
    return p.length ? B.baht(Math.min.apply(null, p)) + "–" + B.baht(Math.max.apply(null, p)) : "–";
  }
  var pages = nums(B.sheets, function (x) {
    return +x.pages || 0;
  }), pg = pages.length ? Math.min.apply(null, pages) + "–" + Math.max.apply(null, pages) : "–";
  var yr = plan ? B.baht(B.memberPrice(plan.price)) : "";
  /* 7 Dec 2026 (SL-04 review / D10f): check sheets and test-record sheets (id T-) each have their own price line, as the
     owner wrote it: "ใบตรวจงาน ฿99–149 · ใบบันทึกทดสอบ ฿59". Every number comes from data.js. */
  function range(list) {
    var p = nums(list, function (x) {
      return B.memberPrice(+x.price || 0);
    });
    if (!p.length) return "";
    var a = Math.min.apply(null, p), z = Math.max.apply(null, p);
    return a === z ? B.baht(a) : B.baht(a) + "–" + B.baht(z);
  }
  var sells = B.sheets.filter(B.canSell), isT = function (x) {
    return /^T-/.test(x.id);
  }, chk = range(sells.filter(function (x) {
    return !isT(x);
  })), tst = range(sells.filter(isT));
  var pro = [chk ? ["ใบตรวจงาน", chk, "ต่อใบ"] : 0, tst ? ["ใบบันทึกทดสอบ", tst, "ต่อใบ"] : 0].filter(Boolean);
  function from(list) {
    var n = low(list);
    return n ? ["เริ่ม", B.baht(n), "ต่อปี"] : "ขอใบเสนอราคา";
  }
  var sMin = (+biz.seatMin || 5) + " คนขึ้นไป"; // 7 Dec 2026 (SL-06): the smallest company plan comes from data.js
  var COLS = [["ฉบับฟรี", "ทุกคน", "sheets.html" + q + "#list", "โหลดฟรี"],
    ["ฉบับมืออาชีพ", "B2C · รายใบหรือชุด", "sheets.html" + q + "#packs", "เลือกซื้อ"],
    ["แผนรายปี บุคคล", "B2C · 1 คน", "packages.html" + q + "#plan", "ดูแผน"],
    ["แผนบริษัท", "B2B · " + sMin, "packages.html" + q + "#b2b", "ดูแผน"],
    ["แผนหน่วยงานรัฐ", "B2G · " + sMin, "packages.html" + q + "#b2g", "ดูแผน"]];
  var all = "ทุกใบ และใบใหม่ระหว่างปี", two = "ไทย อังกฤษ หรือ 2 ภาษา", full = "ครบทุกข้อ พิมพ์ได้",
    steps = "ครบทุกขั้น และจุดหยุดรอตรวจ (H)", recs = "ตารางค่าที่วัด ใบข้อบกพร่อง และรูปถ่ายรายข้อ",
    form = ["", pg, "หน้า A4 · ลงชื่อ 3 ฝ่าย"], back = "ภายใน 7 วัน ถ้ายังไม่เปิดเอกสาร",
    heads = "เก็บได้ 5 ชุด";
  /* 7 Dec 2026 (SL-04 review / P9): the way to pay follows data.js pay. With the transfer hidden (pay.transfer false) the
     buyer pays by card only (Stripe), so the cell names no PromptPay or slip. The shop issues the receipt (RC number). */
  var P = S.pay || {}, card = {
    l: [P.transfer === false ? "บัตรเครดิต / เดบิต" : "พร้อมเพย์หรือบัตร", "ใบเสร็จรับเงิน"]
  };
  function seatCell(list) { // the lowest yearly price, then the price for one user
    var p = perSeat(list);
    return { l: p === "–" ? [from(list)] : [from(list), ["", p, "ต่อคนต่อปี"]] };
  }
  /* 7 Dec 2026 (SL-04 / D11): 15 rows. Gone from the table: rows that were the same in every column (knowledge and short
     guides, no automatic renewal, nothing a plan does not give) are now the lines above and under it; the user's name and
     right number on every page and "free member sign-up" are in the note; changing a company user is step 5 of the company
     plan. Merged: check items + hold points, the 3 record forms, sign lines + pages, fill in + edit, logo + watermark + 5
     headers, price + price per user, how to pay + receipt + quotation, invoice and handover note. */
  var ROWS = [["ราคาและเนื้อหาในใบ"],
    ["ราคา", "ฟรี", pro.length ? { l: pro } : "ยังไม่เปิดขาย", yr ? ["", yr, "ต่อปี"] : 0, seatCell(biz.b2b),
      seatCell(biz.b2g)],
    ["รายการตรวจ", "จุดสำคัญที่เจ้าของบ้านควรดูเอง", steps, steps, steps, steps],
    ["แบบบันทึกในชุด", 0, recs, recs, recs, recs],
    ["คู่มือพร้อมภาพของงาน", "ฉบับย่อบนเว็บ", full, full, full, full],
    ["รูปแบบใบ", ["", "1–2", "หน้า A4 · ลงชื่อ 2 ฝ่าย"], form, form, form, form],
    ["ภาษาบนใบ", "1 ภาษา ไทยหรืออังกฤษ", "1 หรือ 2 ภาษา ตามฉบับที่ซื้อ", two, two, two],
    ["การใช้งานและสิทธิ์"],
    ["จำนวนใบ", "ทุกใบ (ฉบับฟรี)", "ใบหรือชุดที่ซื้อ", all, all, all],
    ["จำนวนผู้ใช้", "ไม่จำกัด", "1 คน", "1 คน", sMin, sMin],
    ["ใช้ได้นาน", "ตลอดไป", "ตลอดไป", "1 ปี", "1 ปี", "1 ปี"],
    // 7 Dec 2026 (SL-04): the free file on the site is always the newest edition, so the free cell is no longer "–"
    ["ฉบับใหม่เมื่อร้านปรับปรุง", "โหลดฉบับล่าสุดได้เสมอ", "เมื่อเลือกแบบรับฉบับใหม่", 1, 1, 1],
    ["กรอกงาน แก้ข้อความ และเพิ่มข้อในระบบเอกสาร (จุดหยุดรอตรวจและค่าเกณฑ์ล็อกไว้)", "เมื่อสมัครฟรี",
      1, 1, 1, 1],
    ["หัวเอกสารของบริษัท (โลโก้ ชื่อ ลายน้ำ)", 0, 0, heads, heads, heads],
    ["ข้อตรวจของโครงการ เก็บในเครื่องที่ใช้", 0, 0, "20 ข้อต่อใบ", "20 ข้อต่อใบ", "20 ข้อต่อใบ"],
    ["การชำระเงิน"],
    ["วิธีชำระเงินและเอกสารการเงิน", "ไม่มีค่าใช้จ่าย", card, card,
      { l: ["โอนตามใบแจ้งหนี้", "ใบเสนอราคา ใบแจ้งหนี้ และใบเสร็จ"] },
      { l: ["โอนหลังตรวจรับ", "ใบเสนอราคา ใบส่งมอบงาน ใบแจ้งหนี้ และใบเสร็จ"] }],
    ["ขอคืนเงิน", 0, back, back, "ตามใบเสนอราคา", "ตามใบเสนอราคา"]];
  function part(v) {
    if (!Array.isArray(v)) return "<span>" + esc(v) + "</span>";
    return (v[0] ? "<small>" + esc(v[0]) + "</small> " : "") + "<b>" + esc(v[1]) + "</b> <small>" + esc(v[2])
      + "</small>";
  }
  function mark(v) {
    if (v === 1) return '<i class="y" aria-hidden="true">✓</i><span class="sr">มี</span>';
    if (v === 0) return '<i class="n" aria-hidden="true">–</i><span class="sr">ไม่มี</span>';
    if (v && v.l) return v.l.map(function (x) {
      return '<span class="cx-l">' + part(x) + "</span>";
    }).join("");
    return part(v);
  }
  function cols(f) {
    return COLS.map(f).join("");
  }
  var body = ROWS.map(function (r) {
    if (r.length === 1) return '<tr class="gr"><th colspan="6" scope="colgroup">' + esc(r[0]) + "</th></tr>";
    return '<tr><th scope="row">' + esc(r[0]) + "</th>" + cols(function (c, i) {
      return '<td data-c="' + i + '">' + mark(r.length === 2 ? r[1] : r[i + 1]) + "</td>";
    }) + "</tr>";
  }).join("");
  /* 7 Dec 2026 (SL-04 / D11): the same-in-every-column facts, and where the full details are. Every text part is its own
     node, so the English dictionary can match it whole. */
  var lead = '<p class="cx-note cx-top"><span>ทุกแบบอ่านความรู้ ตัวเลขกฎหมาย และคู่มือย่อพร้อมภาพบนเว็บได้ฟรี</span></p>',
    note = '<div class="cx-foot"><p class="cx-note"><span>ไม่มีแบบไหนต่ออายุเองหรือตัดเงินซ้ำ</span> · <span>'
    + "แบบที่ซื้อต้องสมัครสมาชิกฟรีก่อน ท้ายทุกหน้ามีชื่อผู้ใช้และเลขสิทธิ์</span></p>"
    + '<p class="cx-note"><span>ใบตรวจงานไม่ใช่การรับรองมาตรฐานหรือรับรองงาน ไม่แทนการตรวจโดยวิศวกรผู้มีใบอนุญาต '
    + "และห้ามขาย แจก หรือดัดแปลงไปขาย</span></p>"
    + '<p class="cx-note"><span>รายละเอียดครบ:</span> <a href="' + esc("terms.html" + q) + '">'
    + "เงื่อนไขการใช้</a> · <a href=\"" + esc("packages.html" + q + "#plan") + '">ข้อควรรู้ก่อนซื้อแผนรายปี</a></p></div>';
  box.innerHTML = lead + '<div class="cx-tabs" role="group" aria-label="เลือกแบบที่ต้องการดู">' + cols(function (c,
    i) {
      return '<button type="button" class="chip" data-c="' + i + '" aria-pressed="' + (i === 1) + '">'
        + esc(c[0]) + "</button>";
    }) + '</div><div class="cx-wrap"><table class="cx" data-show="1"><thead><tr><th scope="col">สิ่งที่ได้</th>'
    + cols(function (c, i) {
      return '<th scope="col" data-c="' + i + '"><span>' + esc(c[0]) + "</span><small>" + esc(c[1])
        + "</small></th>";
    }) + "</tr></thead><tbody>" + body + "</tbody><tfoot><tr><td></td>" + cols(function (c, i) {
      return '<td data-c="' + i + '"><a class="b ' + (i === 1 ? "pri" : "line") + ' sm" href="' + esc(c[2])
        + '">'
        + esc(c[3]) + "</a></td>";
    }) + "</tr></tfoot></table></div>" + note;
  box.addEventListener("click", function (ev) { // on a phone the table shows one column, and the buttons choose it
    var b = ev.target.closest(".cx-tabs .chip");
    if (!b) return;
    box.querySelector(".cx").setAttribute("data-show", b.getAttribute("data-c"));
    [].forEach.call(box.querySelectorAll(".cx-tabs .chip"), function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
  });
})();
