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
  // each choice: name, the parts (null = every part), pictures, what the reader gets
  var SETS = [["ฉบับสั้น ส่งต่อได้", ["short", "law", "facts", "docs"], false,
    "สรุป ตัวเลข และเอกสาร ส่งต่อได้ทันที"],
    ["พร้อมขั้นตอนและภาพ", ["short", "t", "law", "steps", "docs", "facts", "mistakes"], true,
      "ทำตามได้ทีละขั้น มีภาพประกอบ"],
    ["ครบทั้งเรื่อง", null, true, "รวมคำศัพท์ คำถามที่พบบ่อย และแหล่งอ้างอิง"]];
  function inSet(set, p) {
    if (set === SETS[0] && p.key === "law" && parts.some(function (x) { // the one-page set keeps the short numbers when the page has them
      return x.key === "facts";
    })) return false;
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
  // 30 Nov 2026 (owner's order: simpler): 3 ready choices and 1 button. The fine choices stay behind "ปรับเพิ่ม".
  function choice(s, i) {
    return '<label><input type="radio" name="set" value="' + i + '"' + (i === 0 ? " checked" : "") + "><span><b>"
      + esc(s[0])
      + "</b><small>" + esc(s[3]) + "</small></span></label>";
  }
  function tick(name, value, label, on) {
    return '<label><input type="checkbox" name="' + name + '"' + (value === "" ? "" : ' value="' + value
      + '"') + (on
        ? " checked" : "") + "><span>" + esc(label) + "</span></label>";
  }
  function field(name, label) {
    return "<label><span>" + esc(label) + '</span><input name="' + name + '" maxlength="60" autocomplete="off"></label>';
  }
  function open() {
    var d = doc.createElement("dialog"), from = doc.activeElement;
    d.className = "kp";
    d.setAttribute("aria-labelledby", "kp-t");
    d.innerHTML = '<form method="dialog"><div class="kp-hd"><h2 id="kp-t">พิมพ์หรือส่งต่อ</h2><button class="kp-x" value="x" aria-label="ปิด">✕</button></div>'
      + '<fieldset class="kp-pick" aria-labelledby="kp-t">' + SETS.map(choice).join("") + "</fieldset>"
      + '<button type="button" class="b pri kp-go" data-go="1">พิมพ์หรือบันทึกเป็น PDF</button>'
      + '<details class="kp-more"><summary>ปรับเพิ่ม</summary><fieldset class="two"><legend>ส่วนที่จะพิมพ์</legend>'
      + parts.map(function (p) {
        return tick("p", p.i, p.title, inSet(SETS[0], p));
      }).join("") + tick("pics", "", "ภาพประกอบ", SETS[0][2]) + tick("ads", "",
        "ตัวช่วยที่ตรงกับเรื่องนี้", true)
      + '</fieldset><div class="kp-who">' + field("to", "ถึง") + field("from", "จาก") + "</div></details></form>";
    doc.body.appendChild(d);
    var f = d.querySelector("form");
    d.addEventListener("change", function (ev) {
      if (ev.target.name !== "set") return;
      var set = SETS[+ev.target.value];
      [].forEach.call(f.querySelectorAll('[name="p"]'), function (c) {
        c.checked = inSet(set, parts[+c.value]);
      });
      f.elements.pics.checked = set[2];
    });
    d.addEventListener("click", function (ev) {
      if (!ev.target.closest("[data-go]")) return;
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
      print(o);
    });
    d.addEventListener("close", function () {
      d.remove();
      if (from && from.focus) from.focus();
    });
    if (d.showModal) d.showModal();
    else d.setAttribute("open", "");
  }
  function print(o) { // print after the pictures are ready (3 seconds at most)
    var r = build(o), im = [].map.call(r.querySelectorAll("img"), function (m) {
      return m.decode ? m.decode().catch(function () {}) : null;
    });
    Promise.race([Promise.all(im), new Promise(function (ok) {
      setTimeout(ok, 3000);
    })]).then(function () {
      window.addEventListener("afterprint", clear, { once: true });
      window.print();
    });
  }
  window.KPRINT = { open: open, build: build, clear: clear, parts: parts };
})();
