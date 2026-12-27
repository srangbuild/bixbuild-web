(function () {
  "use strict";
  var S = window.SITE || {};
  try {
    if (new URLSearchParams(location.search).get("preview") === "1") {
      var d = localStorage.getItem("build_site_draft");
      if (d) S = JSON.parse(d);
    }
  } catch (e) {}
    var esc = window.escHtml;
  var qs = new URLSearchParams(location.search), id = qs.get("id");
  if (qs.get("shot") === "1") document.body.className = "shot";
  document.getElementById("b-print").addEventListener("click", function () {
    window.print();
  });
  var epNo = {};
  (S.episodes || []).forEach(function (e) {
    epNo[e.id] = e.no;
  });
  var list = (S.freebies || []).filter(function (f) {
    return !id || f.id === id;
  });
  var B = S.brand || {}, L = S.links || {};
  var where = [S.site && S.site.url ? S.site.url.replace(/^https?:\/\//, "") : "", L.lineId ? "LINE "
    + L.lineId : ""].filter(Boolean).join(" · ");
  var lang = "th";
  try {
    if (qs.get("shot") !== "1") lang = localStorage.getItem("build_lang") || "th";
  } catch (e) {}
    var pick = function (th, en) {
      return lang !== "th" && en ? en : th; // 25 Dec 2026: the items exist in Thai and English, so all other languages get English
    }; // ฉบับฟรี 1 ภาษา (คำสั่ง C13)
  document.getElementById("out").innerHTML = list.length ? list.map(function (f) {
    var no = epNo[f.from] || "", code = f.code || ("BX-C" + (no || "00")), ie = f.itemsEn || [];
    var rows = (f.items || []).map(function (x, i) {
      return '<tr><td class="n">' + (i + 1) + '</td><td class="it">' + esc(pick(x, ie[i])) + '</td><td class="c"></td><td class="r"></td></tr>';
    }).join("");
    return '<article class="sheet"><header class="hd"><div class="lg"><div><img class="bx-word" src="img/logo-wordmark.png" alt="'
      + esc(B.name || "BIXBUILD") + '"><span>เช็กลิสต์จากคลิป</span></div></div><div class="ti"><small><span>เช็กลิสต์ฟรี</span>'
      + (no ? " · <span>" + esc(B.show) + "</span>" : "") + "</small><h2>" /* 29 Nov 2026: the episode number is not shown to customers */
      + esc(pick(f.title, f.titleEn))
      + "</h2>" + '</div><div class="cd"><div>ใบที่</div><div>วันที่</div></div></header>' +
      '<section class="info"><div>บ้าน / โครงการ<span></span></div><div>ผู้ตรวจ<span></span></div></section>'
      +
      '<table><thead><tr><th data-noi18n="1">' + (lang === "th" ? "ลำดับ" : "#") + '</th><th>รายการ</th><th>ทำแล้ว</th><th>บันทึก</th></tr></thead><tbody>'
      + rows + "</tbody></table>" +
      '<p class="lgd">ติ๊กช่อง “ทำแล้ว” ทีละข้อ · จดสิ่งที่เห็นในช่องบันทึก · เก็บแผ่นนี้ไว้กับเอกสารบ้าน</p>'
      +
      (f.note ? '<p class="note">' + esc(pick(f.note, f.noteEn)) + "</p>" : "") +
      '<div class="sig"><div><h3>ผู้ตรวจ</h3><p>ลงชื่อ<span></span></p><p>วันที่<span></span></p></div><div><h3>ผู้รับทราบ</h3><p>ลงชื่อ<span></span></p><p>วันที่<span></span></p></div></div>'
      +
      ((S.sheets || []).length ? '<p class="more"><b>ต้องการตรวจงานก่อสร้างทีละขั้น</b> ดูใบตรวจงาน '
        + (S.sheets || []).filter(function (x) {
          return x.hidden !== true;
        }).length + " งาน (เสาเข็ม ฐานราก เหล็กเสริม คอนกรีต หลังคา กันซึม ไฟฟ้า ประปา และอื่น ๆ) ที่หน้าใบตรวจงานของ "
        + esc(B.name) + "</p>" : "") +
      // 28 Nov 2026 (owner's order): the edition date shows in the back office only, not on the printed sheet
      '<div class="foot"><b>' + esc(code) + "</b><span>© "
      + esc(B.name) + " · ใช้และส่งต่อได้โดยไม่ดัดแปลง</span><span>" + esc(where) + "</span></div></article>";
  }).join("") : '<article class="sheet"><h2>ไม่พบเช็กลิสต์นี้</h2><p><a href="free.html">ดูทุกชุด</a></p></article>';
  if (list.length === 1) document.title = list[0].title + " — " + (B.name || "");
})();
