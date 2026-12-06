/* Knowledge pages: 1-minute check, larger text, print, share, and hub search. The page reads fully without this file. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  (function () { /* 3 Nov 2026: find the office on Google Maps. A plain link that opens a new tab. Nothing loads until the reader presses it. */
    var MAP = {
      "k-build.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-extend.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-change-use.html": ["กองช่าง เทศบาล สำนักงานเขต",
        "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-highrise.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-setback.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-parking.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-no-permit.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-earthwork.html": ["กองช่าง เทศบาล สำนักงานเขต", "หาหน่วยงานที่รับคำขอใกล้คุณบน Google Maps"],
      "k-factory.html": ["สำนักงานอุตสาหกรรมจังหวัด", "หาสำนักงานอุตสาหกรรมจังหวัดบน Google Maps"],
      "k-venue.html": ["สถานีตำรวจ ที่ว่าการอำเภอ", "หาสถานีตำรวจและที่ว่าการอำเภอบน Google Maps"],
      "k-method-statement.html": ["โรงพยาบาล", "หาโรงพยาบาลใกล้หน้างานบน Google Maps"]
    };
    var here = (location.pathname.split("/").pop() || "").toLowerCase(), m = MAP[here], hook = doc.querySelector(".k-notice");
    if (!m || !hook) return;
    var p = doc.createElement("p"), a = doc.createElement("a");
    p.style.margin = "0 0 12px";
    a.textContent = m[1];
    a.rel = "noopener noreferrer";
    a.target = "_blank";
    var q = function () {
      var t = window.I18N_TR ? window.I18N_TR(m[0]) : m[0];
      return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t);
    };
    a.href = q();
    a.addEventListener("click", function () {
      a.href = q();
    });
    p.appendChild(a);
    hook.parentNode.insertBefore(p, hook);
  })();
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {} return null;
  }
  if (store("build_k_big") === "1") root.classList.add("k-big");

  /* 30 Nov 2026: the print button opens the choice of parts (kprint.js). The files load at the first press. A file that does not load = the plain print. */
  function printDoc() {
    if (window.KPRINT) {
      window.KPRINT.open();
      return;
    }
    var css = doc.createElement("link");
    css.rel = "stylesheet";
    css.href = "kprint.css";
    css.onload = function () {
      load("qr.js", function () {
        load("kprint.js", function () {
          if (window.KPRINT) window.KPRINT.open();
          else window.print();
        });
      });
    };
    css.onerror = function () {
      window.print();
    };
    doc.head.appendChild(css);
  }
  function load(src, next) {
    var s = doc.createElement("script");
    s.src = src;
    s.onload = s.onerror = next;
    doc.head.appendChild(s);
  }
  doc.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-k]");
    if (!t) return;
    var a = t.getAttribute("data-k");
    if (a === "print") printDoc();
    if (a === "big") {
      var on = root.classList.toggle("k-big");
      store("build_k_big", on ? "1" : "0");
    }
    /* 6 Dec 2026 (S2b): two domains serve this page (the main domain and the backup domain). A copied or shared
       link always points at the main address (the canonical link of the page) and keeps the section after #. */
    var shareHref = function () {
      var cn = doc.querySelector('link[rel="canonical"]');
      return cn && /^https:\/\//.test(cn.href) ? cn.href.split("#")[0] + location.hash : location.href;
    };
    if (a === "copy") {
      var ok = function () {
        var was = t.textContent;
        t.textContent = t.getAttribute("data-done");
        setTimeout(function () {
          t.textContent = was;
        }, 1500);
      };
      // 27 พ.ย. 2026: เบราว์เซอร์ไม่ยอมให้คัดลอก (หรือไม่มีคำสั่งนี้) → แสดงลิงก์ให้คัดลอกเอง ปุ่มไม่เงียบ
      var byHand = function () {
        window.prompt("คัดลอกลิงก์นี้", shareHref());
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareHref()).then(ok,
        byHand);
      else byHand();
    }
    if (a === "share") navigator.share({ title: doc.title, url: shareHref() }).catch(function () { /* the reader closed the share sheet */
    });
    if (a === "line") {
      window.open("https://social-plugins.line.me/lineit/share?url=" + encodeURIComponent(shareHref()),
        "_blank", "noopener");
    }
  });

  /* 30 Nov 2026 (owner: fewer buttons): print, share and text size stay; LINE, copy and the picture are inside "share" */
  doc.addEventListener("click", function (ev) {
    var d = doc.querySelector(".k-share[open]");
    if (d && !d.contains(ev.target)) d.open = false;
  });
  doc.addEventListener("keydown", function (ev) {
    var d = doc.querySelector(".k-share[open]");
    if (d && ev.key === "Escape") {
      d.open = false;
      d.querySelector("summary").focus();
    }
  });
  [].forEach.call(doc.querySelectorAll('[data-k="share"]'), function (b) { // only where the device has a share sheet
    b.hidden = !navigator.share;
  });

  /* Step-by-step check. The static list stays as the fallback when scripts do not run. */
  var box = doc.querySelector("[data-check]");
  if (box) {
    var data;
    try {
      data = JSON.parse(box.getAttribute("data-check"));
    } catch (e) {
      data = null;
    }
    if (data && data.q && data.q.length) {
      var list = box.querySelector("ol"), view = doc.createElement("div"), i = 0;
      if (list) list.hidden = true;
      box.appendChild(view);
      var text = function (el, s) {
        el.textContent = s;
        return el;
      };
      var mk = function (tag, cls) {
        var e = doc.createElement(tag);
        if (cls) e.className = cls;
        return e;
      };
      var result = function (msg, go) {
        view.textContent = "";
        var r = mk("div", "k-res " + (go ? "go" : "ok"));
        text(r, msg);
        var s = mk("small");
        text(s, data.note);
        r.appendChild(s);
        view.appendChild(r);
        var w = mk("div", "k-btns");
        w.style.marginTop = "12px";
        var again = mk("button");
        again.type = "button";
        text(again, data.again);
        again.addEventListener("click", function () {
          i = 0;
          show();
        });
        w.appendChild(again);
        view.appendChild(w);
        r.setAttribute("tabindex", "-1");
        r.focus();
      };
      var show = function () {
        view.textContent = "";
        var cur = data.q[i];
        var c = mk("p", "k-count");
        text(c, (i + 1) + " / " + data.q.length);
        view.appendChild(c);
        var q = mk("p", "k-q");
        text(q, cur.q);
        view.appendChild(q);
        var w = mk("div", "k-btns");
        var add = function (label, fn) {
          var b = mk("button");
          b.type = "button";
          text(b, label);
          b.addEventListener("click", fn);
          w.appendChild(b);
        };
        var next = function () {
          i += 1;
          if (i >= data.q.length) result(data.end, false);
          else show();
        };
        add(data.yes, function () {
          if (cur.y) result(cur.y, true);
          else next();
        });
        add(data.no, function () {
          if (cur.n) result(cur.n, false);
          else next();
        });
        add(data.unsure, function () {
          result(data.unsureMsg, true);
        });
        view.appendChild(w);
      };
      show();
    }
  }

  /* Hub search: filters the tiles by the words a person types. 30 Nov 2026: find.js knows the common words and spelling mistakes;
     a question with no exact match shows the topics that fit best. */
  var find = doc.getElementById("k-find");
  if (find) {
    var tiles = [].slice.call(doc.querySelectorAll("[data-tags]")), none = doc.getElementById("k-none"),
      secs = doc.querySelectorAll("[data-ksec]");
    var plain = function (s) {
      return String(s || "").toLowerCase();
    };
    var filter = function () {
      var B = window.BUILD || {}, nz = B.findNorm || plain, w = find.value.trim().split(/\s+/).map(nz).filter(Boolean);
      var ids = null, seen = 0, show = function (el) {
        var hay = nz(el.getAttribute("data-tags") + " " + el.textContent);
        return w.every(function (x) {
          return hay.indexOf(x) >= 0;
        });
      };
      if (w.length && !tiles.some(show) && B.findTopics) ids = B.findTopics(find.value, 6).map(function (k) {
        return "k-" + k.id + ".html";
      });
      tiles.forEach(function (el) {
        var a = el.querySelector("a"), hit = ids ? ids.indexOf(a ? a.getAttribute("href") : "") >= 0 : show(el);
        el.hidden = !hit;
        if (hit) seen += 1;
      });
      secs.forEach(function (s) {
        s.hidden = !s.querySelector("[data-tags]:not([hidden])");
      });
      if (none) none.hidden = seen > 0;
    };
    var asked = false, prep = function () { // find.js loads at the first use of the box
      if (asked) return;
      asked = true;
      load("find.js", function () {
        if (window.BUILD && window.BUILD.findLoad) window.BUILD.findLoad(filter);
      });
    };
    find.addEventListener("focus", prep);
    find.addEventListener("input", function () {
      prep();
      filter();
    });
  }
})();
