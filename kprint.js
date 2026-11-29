/* kprint.js (30 Nov 2026): print a knowledge page as a clean A4 document. The reader chooses the parts, and who it is for.
   knowledge.js loads this file when the reader presses the print button. Nothing is stored or sent. */
(function () {
  "use strict";
  var doc = document, B = window.BUILD, S = window.SITE || {}, main = doc.getElementById("main");
  if (!B || !main) return;
  var esc = B.esc, L = S.links || {}, SITE = "https://srangbuild.com/";
  var here = location.pathname.split("/").pop() || "knowledge.html";
  function titleOf(s) {
    var h = s.querySelector("h2");
    if (h) return h.textContent.trim();
    return s.querySelector(".k-short") ? "สรุปสั้น ๆ" : s.querySelector("table") ? "ตารางเทียบ" : "";
  }
  var parts = [].filter.call(main.querySelectorAll("section"), function (s) {
    return titleOf(s) && !s.querySelector(".k-rel");
  }).map(function (s, i) {
    return {
      i: i,
      el: s,
      id: s.id,
      title: titleOf(s),
      key: s.querySelector(".k-short") ? "short" : s.id || "t"
    };
  });
  var SETS = [["แผ่นเดียวส่งต่อ", ["short", "facts", "docs"], false], ["พร้อมขั้นตอนและภาพ", ["short",
    "t", "steps", "docs",
    "facts", "mistakes"], true], ["ครบทั้งเรื่อง", null, true]];
  function inSet(set, p) {
    return !set[1] || set[1].indexOf(p.key) >= 0;
  }
  function qr(text) { // a QR picture of an address, made in this browser (qr.js)
    try {
      var m = B.qrTest.encode(text), n = m.length, s = "";
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) s += "M" + x + " " + y + "h1v1h-1z";
      return '<svg class="kp-qr" viewBox="-2 -2 ' + (n + 4) + " " + (n + 4) + '" aria-hidden="true"><path fill="#fff" d="M-2-2h'
        + (n + 4) + "v" + (n + 4) + "h-" + (n + 4) + 'z"/><path d="' + s + '"/></svg>';
    } catch (e) {
      return "";
    }
  }
  function promo() { // the pack that fits this topic (own product), one sponsor when the shop has one, and the free sheets
    var rel = main.querySelector(".k-rel"), h = "", a = rel && rel.querySelector("a"), t = rel && rel.querySelector("b");
    if (a && t) {
      var href = a.getAttribute("href"), id = (/^(?:pack|sheet)-([\w-]+)\.html/.exec(href) || [])[1],
        x = id && B.find(id);
      h += '<div class="kp-ad">' + (x && B.pics ? B.pics(x, 1) : "") + '<div><small>ตัวช่วยจากร้าน</small><b>'
        + esc(t.textContent) + "</b><span>"
        + esc((rel.querySelector("p") || {}).textContent || "") + "</span>" + (x && +x.price > 0 ? "<em><span>เริ่มต้น</span> "
          + B.baht(B.memberPrice(x.price)) + "</em>" : "") + "</div>" + qr(SITE + href.split("?")[0])
        + "</div>";
    }
    var ad = ((S.ads || {}).items || []).filter(function (x) {
      return x && x.on !== false && x.print !== false && x.title && /^https?:/.test(x.url || "");
    })[0];
    if (ad && (S.ads || {}).on !== false) h += '<div class="kp-ad"><div><small>' + esc(ad.label || "โฆษณา")
      + "</small><b>" + esc(ad.title)
      + "</b><span>" + esc(ad.text || "") + "</span></div>" + qr(ad.url) + "</div>";
    return h + '<div class="kp-ad free"><div><small>ใช้ฟรี ไม่ต้องสมัคร</small><b>ใบตรวจงานฉบับฟรี</b><span>พิมพ์ไปตรวจงานเองได้ ไม่ต้องสมัคร</span></div>'
      + qr(SITE + "sheets.html") + "</div>";
  }
  function build(o) {
    var old = doc.getElementById("kpRoot"), root = doc.createElement("div"), h1 = doc.querySelector(".hero h1"),
      notice = main.querySelector(".k-notice");
    if (old) old.remove();
    root.id = "kpRoot";
    var meta = [].map.call(doc.querySelectorAll(".hero p:not(.k-crumb)"), function (p) {
      return p.textContent.trim();
    })[0] || "";
    root.innerHTML = '<table class="kp-t"><thead><tr><td><div class="kp-h"><img src="img/logo.png" alt=""><div><b>สร้าง | BUILD TH</b><span>'
      + "srangbuild.com" + (L.lineId ? " · LINE " + esc(L.lineId) : "") + "</span></div>" + (o.to || o.from
        ? '<p>' + (o.to ? "<span><span>ถึง</span> "
          + esc(o.to) + "</span>" : "") + (o.from ? "<span><span>จาก</span> " + esc(o.from) + "</span>" : "")
        + "</p>" : "")
      + '</div></td></tr></thead><tbody><tr><td><div class="kp-top"><div><h1>' + esc(h1 ? h1.textContent : doc.title)
      + "</h1><p>" + esc(meta)
      + '</p></div><figure>' + qr(SITE + here) + '<figcaption>อ่านบนเว็บ</figcaption></figure></div><div class="kp-b"></div>'
      + (notice ? '<p class="kp-n">'
        + esc(notice.textContent) + "</p>" : "") + (o.ads ? '<div class="kp-ads">' + promo() + "</div>" : "")
      + '</td></tr></tbody><tfoot><tr><td><div class="kp-s"></div></td></tr></tfoot></table><div class="kp-f"><span>© สร้าง | BUILD TH</span><span>'
      + esc(SITE.replace("https://", "") + here) + "</span></div>";
    var b = root.querySelector(".kp-b");
    parts.forEach(function (p) {
      if (o.parts.indexOf(p.i) < 0) return;
      var c = p.el.cloneNode(true);
      c.removeAttribute("id");
      [].forEach.call(p.el.querySelectorAll("input[type=checkbox]"), function (x, i) { // the ticks of the reader stay on the paper
        c.querySelectorAll("input[type=checkbox]")[i].checked = x.checked;
      });
      [].forEach.call(c.querySelectorAll("details"), function (d) {
        d.open = true;
      });
      [].forEach.call(c.querySelectorAll("[data-check]"), function (d) {
        var l = d.querySelector("ol");
        if (!l) return;
        l.hidden = false;
        d.innerHTML = l.outerHTML;
      });
      if (!o.pics) [].forEach.call(c.querySelectorAll(".k-fig"), function (f) {
        f.remove();
      });
      if (!c.querySelector("h2") && p.key !== "short") c.insertAdjacentHTML("afterbegin",
        '<div class="head"><h2>' + esc(p.title) + "</h2></div>");
      [].forEach.call(c.querySelectorAll("img"), function (m) {
        m.loading = "eager";
      });
      b.appendChild(c);
    });
    doc.body.appendChild(root);
    doc.body.classList.add("kp-on");
    return root;
  }
  function clear() {
    var r = doc.getElementById("kpRoot");
    if (r) r.remove();
    doc.body.classList.remove("kp-on");
  }
  function open() {
    var d = doc.createElement("dialog"), from = doc.activeElement;
    d.className = "kp";
    d.setAttribute("aria-labelledby", "kp-t");
    d.innerHTML = '<form method="dialog"><h2 id="kp-t">พิมพ์หรือส่งต่อ</h2><p>เลือกแบบสำเร็จ หรือเลือกทีละส่วน</p><div class="kp-set" role="group">'
      + SETS.map(function (s, i) {
        return '<button type="button" class="chip" data-set="' + i + '" aria-pressed="' + (i === 0)
          + '">' + esc(s[0]) + "</button>";
      }).join("") + '</div><fieldset><legend>ส่วนที่จะพิมพ์</legend>' + parts.map(function (p) {
        return '<label><input type="checkbox" name="p" value="' + p.i + '"' + (inSet(SETS[0], p) ? " checked" : "")
          + "><span>" + esc(p.title) + "</span></label>";
      }).join("") + '</fieldset><fieldset><legend>ตัวเลือก</legend><label><input type="checkbox" name="pics"><span>ภาพประกอบ</span></label>'
      + '<label><input type="checkbox" name="ads" checked><span>ตัวช่วยที่ตรงกับเรื่องนี้</span></label></fieldset><div class="kp-who"><label><span>ถึง</span><input name="to" maxlength="60" autocomplete="off"></label>'
      + '<label><span>จาก</span><input name="from" maxlength="60" autocomplete="off"></label></div><p class="kp-go"><button type="button" class="b pri" data-go="1">พิมพ์หรือบันทึกเป็น PDF</button> <button class="b line" value="x">ปิด</button></p></form>';
    doc.body.appendChild(d);
    var f = d.querySelector("form");
    d.addEventListener("click", function (ev) {
      var s = ev.target.closest("[data-set]");
      if (s) {
        var set = SETS[+s.getAttribute("data-set")];
        [].forEach.call(d.querySelectorAll("[data-set]"), function (b) {
          b.setAttribute("aria-pressed", String(b === s));
        });
        [].forEach.call(f.querySelectorAll('[name="p"]'), function (c) {
          c.checked = inSet(set, parts[+c.value]);
        });
        f.elements.pics.checked = set[2];
      }
      if (ev.target.closest("[data-go]")) {
        var o = {
          pics: f.elements.pics.checked,
          ads: f.elements.ads.checked,
          to: f.elements.to.value.trim(),
          from: f.elements.from.value.trim(),
          parts: [].filter.call(f.querySelectorAll('[name="p"]'), function (c) {
            return c.checked;
          }).map(function (c) {
            return +c.value;
          })
        };
        if (!o.parts.length) return;
        d.close();
        var r = build(o), im = [].map.call(r.querySelectorAll("img"), function (m) {
          return m.decode ? m.decode().catch(function () {}) : null;
        });
        Promise.race([Promise.all(im), new Promise(function (ok) {
          setTimeout(ok, 3000);
        })]).then(function () { // print after the pictures are ready (3 seconds at most)
          window.addEventListener("afterprint", clear, { once: true });
          window.print();
        });
      }
    });
    d.addEventListener("close", function () {
      d.remove();
      if (from && from.focus) from.focus();
    });
    if (d.showModal) d.showModal();
    else d.setAttribute("open", "");
  }
  window.KPRINT = { open: open, build: build, clear: clear, parts: parts };
})();
