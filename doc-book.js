/* doc-book.js (30 Nov 2026): the illustrated handbook of a sheet. A buyer reads it before and during the work; the check sheet records the results.
   It is made in this browser from the document that is open, so it has the same items, languages and licence line.
   A free document shows the link to the free guide of the same work. doc.js calls DocBook.set after each draw. */
(function () {
  "use strict";
  var esc = window.escHtml, doc0 = null, o = null, $ = function (id) {
    return document.getElementById(id);
  };
  var TX = {
    book: ["คู่มือพร้อมภาพ", "Illustrated handbook"],
    how: ["ใช้คู่มือนี้อย่างไร", "How to use this handbook"],
    s1: ["อ่านก่อนเริ่มงาน แล้วเลือกขั้นที่จะทำวันนี้",
      "Read before work and choose the stage of today"],
    s2: ["เตรียมแบบ ข้อกำหนด และเครื่องมือวัดให้ครบ",
      "Prepare the drawings, the specification and the measuring tools"],
    s3: ["ดูภาพก่อน แล้วอ่านข้อที่มีเลขเดียวกัน",
      "See the picture, then read the item with the same number"],
    s4: ["ข้อที่มีตัว H ต้องหยุดรอตรวจ ห้ามทำต่อจนกว่าจะผ่าน",
      "Stop at each H item. Do not go on until it passes"],
    s5: ["บันทึกผลในใบตรวจ และถ่ายรูปทุกข้อ H",
      "Record the results in the check sheet and photograph each H item"],
    st: ["ขั้น", "Stage"],
    crit: ["เกณฑ์", "Criteria"],
    way: ["วิธีตรวจ", "Method"],
    hold: ["หยุดรอตรวจ", "Hold point"],
    photo: ["รูปที่ต้องถ่าย", "Photos to take"],
    rec: ["บันทึกที่ต้องเก็บ", "Records to keep"],
    none: ["ไม่มี", "None"],
    note: ["คู่มือนี้ช่วยตรวจและบันทึก ไม่แทนแบบ ข้อกำหนดของงาน หรือการตรวจโดยวิศวกรผู้มีใบอนุญาต",
      "This handbook helps to check and record. It does not replace the drawings, the specification or an inspection by a licensed engineer."]
  };
  function ls() {
    return [doc0.lang1, doc0.lang2].filter(Boolean).map(function (c) {
      return c === "th" ? 0 : 1;
    }).filter(function (x, i, a) {
      return a.indexOf(x) === i;
    });
  }
  function T(k) { // a label in the languages of the document
    return ls().map(function (n, i) {
      return "<span" + (i ? ' class="l2"' : "") + ' lang="' + (n ? "en" : "th") + '">' + esc(TX[k][n])
        + "</span>";
    }).join("");
  }
  function plain(html) { // the text of a cell with no boxes to fill in
    var d = document.createElement("div");
    d.innerHTML = html;
    [].forEach.call(d.querySelectorAll("input,button,.ph"), function (e) {
      e.remove();
    });
    [].forEach.call(d.querySelectorAll("[contenteditable]"), function (e) {
      e.removeAttribute("contenteditable");
    });
    return d.innerHTML;
  }
  function build() {
    var d = doc0, g = (window.DOCDRAW && window.DOCDRAW.sheets || {})[d.id], pics = g && g.p ? g.p : [],
      n = 0, hold = [], src = function (p) {
        return esc(o.root + "sheets/draw/" + d.id + "-" + p.n + ".svg");
      }, two = ls(), brand = document.querySelector("#sheetOut .hd .lg"), h = '<section class="bk-cover"><div class="bk-lg">'
      + (brand ? brand.innerHTML : "") + '</div><p class="bk-k">' + T("book") + "</p><h1>" + (d.title
        || []).map(function (x, i) {
          return "<span" + (i ? ' class="l2"' : "") + ">" + esc(x) + "</span>";
        }).join("") + '</h1><p class="bk-c">' + esc(o.code) + (o.project ? " · " + esc(o.project) : "")
      + '</p><div class="bk-hero">'
      + pics.slice(0, 4).map(function (p) {
        return '<img src="' + src(p) + '" alt="">';
      }).join("") + "</div><h2>" + T("how") + "</h2><ol>" + ["s1", "s2", "s3", "s4", "s5"].map(function (k) {
        return "<li>" + T(k) + "</li>";
      }).join("") + '</ol><p class="bk-n">' + T("note") + "</p></section>";
    (d.stages || []).forEach(function (st, si) {
      var mine = pics.filter(function (p) {
        return (p.s || []).indexOf(si + 1) >= 0;
      });
      h += '<section class="bk-st"><h2><b>' + (si + 1) + "</b> " + o.M(st.name) + "</h2>" + (mine.length
        ? '<div class="bk-pics">' + mine.map(function (p) {
          return '<figure><img src="' + src(p) + '" alt=""><figcaption><b>' + esc(p.i || "–") + "</b> "
            + two.map(function (k, i) {
              return "<span" + (i ? ' class="l2"' : "") + ">" + esc(k ? p.en : p.th) + "</span>";
            }).join("") + "</figcaption></figure>";
        }).join("") + "</div>" : "") + '<ol class="bk-it">' + st.items.map(function (r, ii) {
          n += 1;
          var no = (si + 1) + "." + (ii + 1), H = r.p === "H";
          if (H) hold.push('<li><b>' + no + "</b> " + plain(o.M(r.it)) + "</li>");
          return '<li class="' + (H ? "hp" : "") + '"><b class="no">' + no + '</b><div><div class="tx">'
            + plain(o.Bi(r.it, false)) + "</div>"
            + '<div class="cr"><em>' + T("crit") + "</em><div>" + plain(o.cr(r, n)) + "</div></div>"
            + '<div class="wy"><em>' + T("way") + "</em><div>" + plain(o.M(r.m)) + "</div></div></div>"
            + (H ? '<i class="tag">' + T("hold") + "</i>" : "") + "</li>";
        }).join("") + "</ol></section>";
    });
    h += '<section class="bk-end"><h2>' + T("photo") + '</h2><ol class="bk-ls">' + (hold.join("") || "<li>"
      + T("none") + "</li>") + "</ol><h2>" + T("rec")
      + '</h2><ul class="bk-ls">' + ((d.recs || []).map(function (r) {
        return "<li>" + o.M(r.t || r.name || r.title) + "</li>";
      }).join("") || "<li>" + T("none") + "</li>") + '</ul><p class="bk-n">' + T("note") + '</p><p class="bk-lic">'
      + esc(o.lic) + "</p></section>";
    return h;
  }
  function open() {
    var root = document.createElement("div");
    root.id = "bookRoot";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", TX.book[0]);
    root.innerHTML = '<div class="bk-bar noprint"><button type="button" class="b pri" id="bkPrint">พิมพ์หรือบันทึกเป็น PDF</button> <button type="button" class="b line" id="bkClose">ปิดคู่มือ</button></div><div class="bk-page" data-noi18n="1">'
      + build() + "</div>";
    document.body.appendChild(root);
    document.documentElement.classList.add("book-on");
    $("bkPrint").focus();
  }
  function close() {
    var r = $("bookRoot");
    if (r) r.remove();
    document.documentElement.classList.remove("book-on");
    if ($("bookBtn")) $("bookBtn").focus();
  }
  function set(d, opt) {
    doc0 = d;
    o = opt;
    var b = $("bookBtn"), f = $("bookFree");
    if (b) b.hidden = !d.owned;
    if (f) {
      f.hidden = !!d.owned;
      f.href = (d.lang1 === "th" ? "" : "en-") + "how-" + encodeURIComponent(d.id) + ".html";
    }
  }
  document.addEventListener("click", function (ev) {
    var id = ev.target.id;
    if (id === "bookBtn" && doc0 && doc0.owned) open();
    if (id === "bkPrint") window.print();
    if (id === "bkClose") close();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && $("bookRoot")) close();
  });
  window.DocBook = { set: set };
})();
