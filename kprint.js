/* kprint.js (30 Nov 2026): print a knowledge page as a clean A4 document. The reader chooses the parts, and who it is for.
   knowledge.js loads this file when the reader presses the print button. Nothing is stored or sent. */
(function () {
  "use strict";
  var doc = document, B = window.BUILD, S = window.SITE || {}, main = doc.getElementById("main");
  if (!B || !main) return;
  var esc = B.esc, L = S.links || {}, SITE = "https://bixbuild.com/";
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
  var SETS = [["แบบย่อ อ่านจบเร็ว", ["short", "law", "facts", "docs"], false,
    "เหมาะกับส่งต่อให้คนอื่น"],
    ["แบบทำตามทีละขั้น มีภาพ", ["short", "t", "law", "steps", "docs", "facts", "mistakes"], true,
      "เหมาะกับคนที่กำลังจะทำเอง"],
    ["แบบครบทุกเรื่อง", null, true, "เหมาะกับเก็บเข้าแฟ้ม มีแหล่งอ้างอิง"]];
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
    return h + '<div class="kp-ad free"><div><small>ใช้ฟรี ไม่ต้องสมัคร</small><b>ใบตรวจงานฉบับฟรี</b><span>พิมพ์ไปตรวจงานเองได้ ทุกงานตั้งแต่เสาเข็มถึงรับมอบบ้าน</span></div>'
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
    root.innerHTML = '<table class="kp-t"><thead><tr><td><div class="kp-h"><div><img class="bx-word" src="img/logo-wordmark.png" alt="BIXBUILD"><span>'
      + "bixbuild.com" + (L.lineId ? " · LINE " + esc(L.lineId) : "") + "</span></div>" + (o.to || o.from
        ? '<p>' + (o.to ? "<span><span>ถึง</span> "
          + "<bdi>" + esc(o.to) + "</bdi></span>" : "") + (o.from ? "<span><span>จาก</span> <bdi>" + esc(o.from)
            + "</bdi></span>" : "")
        + "</p>" : "")
      + '</div></td></tr></thead><tbody><tr><td><div class="kp-top"><div><h1>' + esc(h1 ? h1.textContent : doc.title)
      + '</h1><p dir="auto">' + esc(meta)
      + '</p></div><figure>' + qr(SITE + here) + '<figcaption>อ่านบนเว็บ</figcaption></figure></div><div class="kp-b"></div>'
      + (notice ? '<p class="kp-n">'
        + esc(notice.textContent) + "</p>" : "") + (o.ads ? '<div class="kp-ads">' + promo() + "</div>" : "")
      + '</td></tr></tbody><tfoot><tr><td><div class="kp-s"></div></td></tr></tfoot></table><div class="kp-f"><span>© BIXBUILD</span><span>'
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
  /* 30 Nov 2026 (owner: hard to understand, easy to miss): step 1 = a ready paper with a picture and the list of what is in it,
     step 2 = a clear row to add or remove parts, step 3 = names on the paper. The print button stays in sight and says what it prints. */
  function pages(n) { // a small picture of 1, 2 or 3 sheets of paper
    var s = "";
    for (var i = n - 1; i >= 0; i--) s += '<g transform="translate(' + (4 + i * 7) + " " + (4 + (n - 1 - i) * 0)
      + ')"><rect width="34" height="46" rx="3" fill="#fff" stroke="#9FB1C3" stroke-width="1.6"/>'
      + (i ? "" : '<rect x="5" y="6" width="24" height="5" rx="1" fill="#0E1E3A"/>' + (n > 1 ? '<rect x="5" y="15" width="24" height="11" rx="1.5" fill="#FFD9B8"/>'
        : '<path d="M5 17h24M5 22h24" stroke="#C9D6E3" stroke-width="2"/>') + '<path d="M5 31h24M5 36h24M5 41h14" stroke="#C9D6E3" stroke-width="2"/>')
      + "</g>";
    return '<svg viewBox="0 0 58 54" width="58" height="54" aria-hidden="true">' + s + "</svg>";
  }
  function choice(s, i) {
    var inc = parts.filter(function (p) {
      return inSet(s, p);
    }).map(function (p) {
      return "<span>" + esc(p.title) + "</span>";
    });
    return '<label><input type="radio" name="set" value="' + i + '"' + (i === 0 ? " checked" : "") + ">"
      + pages(i + 1) + "<span><b>"
      + esc(s[0]) + "</b><small>" + esc(s[3]) + "</small><em>" + inc.join(" · ") + "</em></span></label>";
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
    d.innerHTML = '<form method="dialog"><div class="kp-hd"><h2 id="kp-t">พิมพ์ หรือบันทึกเป็น PDF</h2><button class="kp-x" value="x" aria-label="ปิด">✕</button></div>'
      + '<div class="kp-in"><h3><i>1</i><span>เลือกแบบที่ต้องการ</span></h3><fieldset class="kp-pick" aria-label="เลือกแบบที่ต้องการ">'
      + SETS.map(choice).join("")
      + '</fieldset><details class="kp-more"><summary><i>2</i><span><b>เลือกเองว่าจะพิมพ์ส่วนไหน</b><small>ไม่บังคับ แตะเพื่อเพิ่มหรือตัดออก</small></span></summary><fieldset class="two">'
      + parts.map(function (p) {
        return tick("p", p.i, p.title, inSet(SETS[0], p));
      }).join("") + tick("pics", "", "ใส่ภาพประกอบ", SETS[0][2]) + tick("ads", "",
        "ใส่ใบตรวจงานที่ตรงกับเรื่องนี้ ท้ายกระดาษ", true)
      + '</fieldset></details><details class="kp-more"><summary><i>3</i><span><b>ใส่ชื่อผู้รับและผู้ส่งบนหัวกระดาษ</b><small>ไม่บังคับ ใช้เมื่อส่งต่อให้คนอื่น</small></span></summary><div class="kp-who">'
      + field("to", "ส่งถึงใคร") + field("from", "จากใคร") + "</div></details></div>"
      + '<div class="kp-ft"><button type="button" class="b pri kp-go" data-go="1">พิมพ์ หรือบันทึกเป็น PDF</button><p class="kp-sum"><span>จะพิมพ์</span> <b></b> <span>ส่วน</span></p></div></form>';
    doc.body.appendChild(d);
    var f = d.querySelector("form"), sum = function () {
      var n = f.querySelectorAll('[name="p"]:checked').length;
      d.querySelector(".kp-sum b").textContent = n + " / " + parts.length;
      d.querySelector(".kp-go").disabled = !n;
    };
    sum();
    d.addEventListener("change", function (ev) {
      if (ev.target.name === "set") {
        var set = SETS[+ev.target.value];
        [].forEach.call(f.querySelectorAll('[name="p"]'), function (c) {
          c.checked = inSet(set, parts[+c.value]);
        });
        f.elements.pics.checked = set[2];
      }
      sum();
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
