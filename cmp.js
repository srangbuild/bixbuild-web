/* cmp.js: one table of every way to use the check sheets (30 Nov 2026). Prices come from data.js.
   Pages put a div with the id cmpAll. A cell: 1 = included, 0 = not included, other = text. */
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
  var one = B.memberPrice(low(B.sheets.filter(B.canSell))), yr = plan ? B.baht(B.memberPrice(plan.price)) : "";
  function from(list) {
    var n = low(list);
    return n ? ["เริ่ม", B.baht(n), "ต่อปี"] : "ขอใบเสนอราคา";
  }
  var COLS = [["ฉบับฟรี", "ทุกคน", "sheets.html" + q + "#list", "โหลดฟรี"],
    ["ฉบับมืออาชีพ", "B2C · รายใบหรือชุด", "sheets.html" + q + "#packs", "เลือกซื้อ"],
    ["แผนรายปี บุคคล", "B2C · 1 คน", "packages.html" + q + "#plan", "ดูแผน"],
    ["แผนบริษัท", "B2B · 5 คนขึ้นไป", "packages.html" + q + "#b2b", "ดูแผน"],
    ["แผนหน่วยงานรัฐ", "B2G · 5 คนขึ้นไป", "packages.html" + q + "#b2g", "ดูแผน"]];
  var P = [0, 1, 1, 1, 1], all = "ทุกใบ และใบใหม่ระหว่างปี", two = "ไทย อังกฤษ หรือ 2 ภาษา";
  var ROWS = [["ความรู้"],
    ["ความรู้และตัวเลขกฎหมายทุกเรื่อง", 1],
    ["คู่มือย่อพร้อมภาพทุกงาน", 1],
    ["เนื้อหาในใบ"],
    ["จุดสำคัญที่เจ้าของบ้านควรดูเอง", 1],
    ["รายการตรวจครบทุกขั้นของงาน"].concat(P),
    ["จุดหยุดรอตรวจ (H) ที่ห้ามทำต่อจนกว่าจะผ่าน"].concat(P),
    ["ตารางบันทึกค่าที่วัดได้"].concat(P),
    ["ใบรายการข้อบกพร่องและการตรวจซ้ำ"].concat(P),
    ["บันทึกรูปถ่ายอ้างอิงรายข้อ"].concat(P),
    ["คู่มือพร้อมภาพของงาน", "ฉบับย่อบนเว็บ", "ครบทุกข้อ พิมพ์ได้", "ครบทุกข้อ พิมพ์ได้",
      "ครบทุกข้อ พิมพ์ได้", "ครบทุกข้อ พิมพ์ได้"],
    ["ช่องลงชื่อ", "2 ฝ่าย", "3 ฝ่าย", "3 ฝ่าย", "3 ฝ่าย", "3 ฝ่าย"],
    ["ภาษาบนใบ", "1 ภาษา ไทยหรืออังกฤษ", "1 หรือ 2 ภาษา ตามฉบับที่ซื้อ", two, two, two],
    ["จำนวนหน้า A4", "1–2", pg, pg, pg, pg],
    ["การใช้งาน"],
    ["จำนวนใบ", "ทุกใบ (ฉบับฟรี)", "ใบหรือชุดที่ซื้อ", all, all, all],
    ["จำนวนผู้ใช้", "ไม่จำกัด", "1 คน", "1 คน", "5 คนขึ้นไป", "5 คนขึ้นไป"],
    ["ใช้ได้นาน", "ตลอดไป", "ตลอดไป", "1 ปี", "1 ปี", "1 ปี"],
    ["ฉบับใหม่เมื่อร้านปรับปรุง", 0, "เมื่อเลือกแบบรับฉบับใหม่", 1, 1, 1],
    ["กรอกข้อมูลงานในระบบเอกสาร", "เมื่อสมัครฟรี", 1, 1, 1, 1],
    ["แก้ไขข้อความและเพิ่มแถวก่อนพิมพ์", "เมื่อสมัครฟรี", 1, 1, 1, 1],
    ["ชื่อผู้ใช้และเลขสิทธิ์ท้ายทุกหน้า"].concat(P),
    ["เปลี่ยนผู้ใช้", 0, 0, 0, "1 ครั้งต่อคนต่อปี", "1 ครั้งต่อคนต่อปี"],
    ["สิทธิพิเศษของแผนรายปี"],
    ["โลโก้และชื่อบริษัทบนหัวเอกสาร", 0, 0, 1, 1, 1],
    ["ลายน้ำข้อความของบริษัท", 0, 0, 1, 1, 1],
    ["ข้อตรวจของโครงการ จำไว้ใช้ทุกครั้ง", 0, 0, "20 ข้อต่อใบ", "20 ข้อต่อใบ", "20 ข้อต่อใบ"],
    ["หัวเอกสารหลายบริษัทหรือหลายโครงการ", 0, 0, "5 ชุด", "5 ชุด", "5 ชุด"],
    ["ราคาและการซื้อ"],
    ["ราคา", "ฟรี", ["เริ่มต้น", B.baht(one), "ต่อใบ"], yr ? ["", yr, "ต่อปี"] : 0, from(biz.b2b),
      from(biz.b2g)],
    ["ราคาต่อคนต่อปี", 0, 0, yr || 0, perSeat(biz.b2b), perSeat(biz.b2g)],
    ["สมัครสมาชิก", "ไม่ต้อง", "ต้องสมัคร", "ต้องสมัคร", "ผู้ใช้ทุกคน", "ผู้ใช้ทุกคน"],
    ["วิธีชำระเงิน", "ไม่มีค่าใช้จ่าย", "พร้อมเพย์หรือบัตร", "พร้อมเพย์หรือบัตร", "โอนตามใบแจ้งหนี้",
      "โอนหลังตรวจรับ"],
    ["ใบเสร็จรับเงิน"].concat(P),
    ["ใบเสนอราคาและใบแจ้งหนี้", 0, 0, 0, 1, 1],
    ["ใบส่งมอบงาน", 0, 0, 0, 0, 1],
    ["ตัดเงินหรือต่ออายุเอง", "ไม่มี", "ไม่มี", "ไม่มี", "ไม่มี", "ไม่มี"],
    ["ขอคืนเงิน", 0, "ภายใน 7 วัน ถ้ายังไม่เปิดเอกสาร", "ภายใน 7 วัน ถ้ายังไม่เปิดเอกสาร",
      "ตามใบเสนอราคา", "ตามใบเสนอราคา"],
    ["ไม่มีในทุกแบบ"],
    ["การรับรองมาตรฐานหรือรับรองงาน", 0],
    ["การตรวจหน้างานแทนวิศวกรผู้มีใบอนุญาต", 0],
    ["สิทธิ์ขาย แจกจ่าย หรือดัดแปลงแล้วนำไปขาย", 0]];
  function mark(v) {
    if (v === 1) return '<i class="y" aria-hidden="true">✓</i><span class="sr">มี</span>';
    if (v === 0) return '<i class="n" aria-hidden="true">–</i><span class="sr">ไม่มี</span>';
    if (!Array.isArray(v)) return "<span>" + esc(v) + "</span>";
    return (v[0] ? "<small>" + esc(v[0]) + "</small> " : "") + "<b>" + esc(v[1]) + "</b> <small>" + esc(v[2])
      + "</small>";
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
  box.innerHTML = '<div class="cx-tabs" role="group" aria-label="เลือกแบบที่ต้องการดู">' + cols(function (c,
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
    }) + "</tr></tfoot></table></div>";
  box.addEventListener("click", function (ev) { // on a phone the table shows one column, and the buttons choose it
    var b = ev.target.closest(".cx-tabs .chip");
    if (!b) return;
    box.querySelector(".cx").setAttribute("data-show", b.getAttribute("data-c"));
    [].forEach.call(box.querySelectorAll(".cx-tabs .chip"), function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
  });
})();
