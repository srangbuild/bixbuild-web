/* extras.js — ส่วนเสริมของทุกหน้าสาธารณะ (โหลดหลัง data.js) ข้อมูลทั้งหมดอยู่ใน data.js
   1) แถบแจ้งการเก็บข้อมูลในเบราว์เซอร์ (คุกกี้และที่เก็บในเครื่อง): จำเป็น / สถิติ · สถิติ (GA4) จะเริ่มก็ต่อเมื่อผู้ชมกดยอมรับ
   2) พื้นที่โฆษณา: วาดในกล่อง <div id="adslot"> มีป้าย โฆษณา ทุกชิ้น · ถ้ายังไม่มีผู้ลงโฆษณา แสดงการ์ด รับโฆษณา
   3) หน้าต่างถวายพระพร: แสดงเฉพาะวันที่กำหนดใน data.js → tribute และเฉพาะเมื่อ tribute.on = true (ค่าเริ่มต้นคือปิด)
   4) ลิงก์ท้ายหน้า: ข้อตกลงการใช้งาน · นโยบายความเป็นส่วนตัว · ตั้งค่าคุกกี้ · ลงโฆษณา */
(function () {
  "use strict";
  var S = window.SITE || {};
  try {
    if (new URLSearchParams(location.search).get("preview") === "1") {
      var dr = localStorage.getItem("build_site_draft");
      if (dr) S = JSON.parse(dr);
    }
  } catch (e) {}
    var pv = /[?&]preview=1/.test(location.search) ? "?preview=1" : "";
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!/\.html$/.test(here)) here = "index.html";
  function esc(s) {
    return window.escHtml(s);
  }
  function ok(u) {
    return /^https?:\/\//i.test(u || "");
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  var css = "@media (max-width:520px){.bx-fa{bottom:74px!important}}.bx-ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:90;max-width:760px;margin:0 auto;background:#0E1E3A;color:#fff;border-radius:18px;padding:16px 18px;box-shadow:0 16px 40px rgba(14,30,58,.45);font:15px/1.55 \"IBM Plex Sans Thai\",\"Leelawadee UI\",sans-serif}"
    +
    ".bx-ck p{margin:0 0 10px}.bx-ck a{color:#FFB98F}.bx-ck .r{display:flex;flex-wrap:wrap;gap:8px}.bx-ck button{border:0;border-radius:999px;padding:9px 18px;font:700 15px/1.2 \"Kanit\",\"Leelawadee UI\",sans-serif;cursor:pointer}"
    +
    /* 29 Nov 2026 (owner: too much text on a phone): on a phone the notice is one short row, and it sits above the buy bar */
    "@media (max-width:520px){.bx-ck{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 14px;border-radius:14px;font-size:13.5px;line-height:1.5}.bx-ck p{margin:0;flex:1;min-width:0}.bx-ck .r{flex:none;flex-direction:column}.bx-ck button{padding:11px 14px;font-size:14px}}@media (max-width:859px){body:has(.mbar.on) .bx-ck{bottom:88px}}"
    +
    ".bx-ck .a{background:#F0A020;color:#0E1E3A}.bx-ck .n{background:#fff;color:#0E1E3A}" +
    ".bx-ad{border:1px dashed #C9D2DC;border-radius:16px;padding:14px 16px;background:#fff;display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:18px 0}.bx-ad .tg{font:700 12.5px/1 \"Kanit\",sans-serif;background:#E8ECF1;color:#475466;border-radius:999px;padding:5px 10px;flex:none}"
    +
    ".bx-ad img{width:120px;height:auto;border-radius:10px;flex:none}.bx-ad b{display:block;color:#0E1E3A;font-size:17px}.bx-ad span{color:#3B4654;font-size:14.5px}.bx-ad a.go{margin-left:auto;background:#0E1E3A;color:#fff;text-decoration:none;border-radius:999px;padding:9px 18px;font:700 15px/1.2 \"Kanit\",sans-serif;max-width:100%;text-align:center}" // 27 Nov 2026: no nowrap, long translations (Russian, Japanese) pushed a phone screen sideways
    +
    ".bx-tb{position:fixed;inset:0;z-index:95;background:rgba(10,20,34,.82);display:grid;place-items:center;padding:16px}.bx-tc{background:#FFFDF6;color:#3A2B05;max-width:560px;width:100%;border-radius:18px;border:3px solid #C9A227;padding:26px 22px 22px;text-align:center;font-family:\"IBM Plex Sans Thai\",\"Leelawadee UI\",sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.5)}"
    +
    ".bx-tc img{max-width:100%;max-height:46vh;border-radius:10px;margin:0 auto 14px;display:block}.bx-tc h2::before{display:none!important;content:none!important}.bx-tc h2{font:700 34px/1.25 \"Kanit\",\"Leelawadee UI\",sans-serif;margin:0 0 8px;color:#7A5A00}.bx-tc p{margin:4px 0;font-size:17px;line-height:1.6}.bx-tc button{margin-top:16px;background:#7A5A00;color:#fff;border:0;border-radius:999px;padding:10px 26px;font:700 16px/1.2 \"Kanit\",sans-serif;cursor:pointer}"
    +
    ".bx-tc .en{margin:12px 0 0;padding-top:10px;border-top:1px solid #E6D9A8;color:#5A4510}.bx-tc .en b{display:block;font:700 22px/1.3 \"Kanit\",sans-serif;color:#7A5A00;margin:0 0 2px}.bx-tc .en p{font-size:15px;margin:2px 0}.bx-tc{max-height:94vh;overflow:auto}"
    +
    ".bx-fa{position:fixed;left:14px;bottom:14px;z-index:80;width:250px;background:#fff;border:1px solid #C9D2DC;border-radius:16px;box-shadow:0 14px 34px rgba(14,30,58,.22);padding:12px 14px 14px;font:14.5px/1.5 \"IBM Plex Sans Thai\",\"Leelawadee UI\",sans-serif;color:#16202B}"
    +
    ".bx-fa .tg{display:inline-block;font:700 12.5px/1 \"Kanit\",sans-serif;background:#E8ECF1;color:#475466;border-radius:999px;padding:5px 9px}.bx-fa .x{position:absolute;right:6px;top:4px;width:34px;height:34px;border:0;background:none;font-size:22px;line-height:1;color:#475466;cursor:pointer;border-radius:999px}.bx-fa .x:hover{background:#EEF1F5}"
    +
    ".bx-fa img{display:block;width:100%;height:auto;border-radius:10px;margin:8px 0 0}.bx-fa b{display:block;margin-top:8px;color:#0E1E3A;font-size:16px;line-height:1.35}.bx-fa span.t{display:block;color:#3B4654;font-size:13.5px;margin-top:2px}"
    +
    ".bx-fa a.go{display:block;margin-top:10px;text-align:center;background:#0E1E3A;color:#fff;text-decoration:none;border-radius:999px;padding:8px 14px;font:700 14.5px/1.2 \"Kanit\",sans-serif}"
    +
    ".bx-fa .dots{display:flex;gap:5px;justify-content:center;margin-top:9px}.bx-fa .dots i{width:6px;height:6px;border-radius:99px;background:#C9D2DC}.bx-fa .dots i.on{background:#8A5200}"
    +
    "@media (max-width:860px){.bx-fa{left:8px;right:76px;bottom:8px;width:auto;padding:8px 40px 8px 12px;border-radius:14px}.bx-fa .in{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:\"tg go\" \"b go\";column-gap:10px;align-items:center}.bx-fa .tg{grid-area:tg;justify-self:start;font-size:12.5px;padding:3px 8px}.bx-fa img,.bx-fa span.t,.bx-fa .dots{display:none}.bx-fa b{grid-area:b;margin:3px 0 0;font-size:14px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.bx-fa a.go{grid-area:go;margin:0;padding:8px 12px;font-size:13.5px;white-space:nowrap}.bx-fa .x{top:50%;transform:translateY(-50%);right:2px}}"
    +
    ".bx-fl{font-size:14px}.bx-fl a,.bx-fl button{color:inherit;text-decoration:underline;background:none;border:0;padding:12px 4px;display:inline-block;font:inherit;cursor:pointer}"
    +
    /* 24 Dec 2026 (R2-05): on a product page the notice is one line, so the price and the cart button stay in view */
    ".bx-ck.one{display:flex;align-items:center;gap:12px;padding:8px 12px 8px 16px;border-radius:14px;font-size:14px;line-height:1.45}.bx-ck.one p{margin:0;flex:1;min-width:0}.bx-ck.one .r{flex:none}.bx-ck.one .x2{display:none}.bx-ck.one button{min-height:44px;padding:8px 16px;font-size:14px}"
    +
    "@media print{.bx-ck,.bx-ad,.bx-tb,.bx-fa{display:none!important}}"
    + /* 6 Dec 2026 (S3) R3-06 R3-10 R2-06: while the notice is open, the cart and help buttons sit above it (not under it),
         and the short message after "add to cart" shows at the top right under the menu bar, away from the notice */
    "@media (max-width:1240px){body.ck-on .bc-fab,body.ck-on .bt-fab{bottom:calc(var(--ck-h,0px) + 10px)!important}body.ck-on .bc-fab.on~.bt-fab{bottom:calc(var(--ck-h,0px) + 74px)!important}}"
    + "body .bc-msg{top:70px;bottom:auto;left:auto;right:16px;transform:none;max-width:min(420px,calc(100% - 32px));border-radius:14px;text-align:start;z-index:102}"
    + "[dir=rtl] body .bc-msg{right:auto;left:16px}.bx-fa .x svg{display:block;margin:auto}";
  var ICX = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- 1) การยินยอม ----------
  var CK = "build_consent"; // "need" = เฉพาะที่จำเป็น · "all" = ยอมรับสถิติด้วย
  function getC() {
    try {
      return localStorage.getItem(CK) || "";
    } catch (e) {
      return "";
    }
  }
  function setC(v) {
    try {
      localStorage.setItem(CK, v);
      localStorage.setItem(CK + "_at", new Date().toISOString());
    } catch (e) {}
  }
  var hasStats = /^G-[A-Z0-9]{6,}$/.test((S.site && S.site.ga4) || "");
  var bar = null;
  // 26 พ.ย. 2026: แถบนี้ลอยอยู่ล่างจอ จึงเว้นที่ท้ายหน้าเท่าความสูงของแถบ เพื่อไม่ให้บังลิงก์กฎหมายท้ายหน้า
  function ckRoom() {
    document.body.style.paddingBottom = bar ? bar.offsetHeight + 24 + "px" : "";
    /* 6 Dec 2026 (S3) R3-06: --ck-h = room the bar takes at the foot of the screen. The style at the top of this file lifts the cart and help buttons
       above it, and a field or button that gets focus scrolls above it (scroll-padding), so nothing stays under the bar. */
    var h = bar ? Math.max(0, Math.round(window.innerHeight - bar.getBoundingClientRect().top)) : 0;
    document.body.classList.toggle("ck-on", !!bar);
    document.documentElement.style.setProperty("--ck-h", h + "px");
    document.documentElement.style.scrollPaddingBottom = bar ? h + 12 + "px" : "";
  }
  window.addEventListener("resize", ckRoom);
  window.addEventListener("load", ckRoom);
  document.addEventListener("focusin", function (ev) {
    var t = ev.target;
    if (!bar || !t || !t.getBoundingClientRect || bar.contains(t) || t === document.body) return;
    var r = t.getBoundingClientRect(), top = bar.getBoundingClientRect().top;
    var d = Math.min(r.bottom - top + 16, Math.max(0, r.top - 80));
    if (r.height && r.bottom > top - 8 && d > 0) window.scrollBy(0, d);
  });
  function consent(force) {
    if (S.consent && S.consent.on === false) return;
    if (bar) {
      bar.remove();
      bar = null;
      ckRoom();
    }
    if (getC() && !force) return;
    var txt = (S.consent && S.consent.text) || "เว็บนี้เก็บข้อมูลในเบราว์เซอร์เท่าที่จำเป็นต่อการใช้งาน";
    // 11 Dec 2026 (wave 3 review): each sentence in its own <span>, so each sentence has one key in the English list
    // (i18n matches whole text nodes; one node with both sentences had no key and stayed Thai)
    bar = el("div", "bx-ck", "<p><span>" + esc(txt) + "</span> <span class=\"x2\">" + (hasStats ? "ร้านนับยอดเข้าชมแบบรวมโดยไม่ใช้คุกกี้ และจะใช้ Google Analytics ก็ต่อเมื่อคุณกดยอมรับสถิติ" : "ร้านนับยอดเข้าชมแบบรวมโดยไม่ใช้คุกกี้ ไม่มีคุกกี้โฆษณาและไม่มีการติดตามข้ามเว็บ")
      + '</span> · <a href="privacy.html' + pv + '">นโยบายความเป็นส่วนตัว</a></p><div class="r">' +
      (hasStats ? '<button type="button" class="n" data-c="need">ยอมรับเฉพาะที่จำเป็น</button><button type="button" class="a" data-c="all">ยอมรับสถิติด้วย</button>' : '<button type="button" class="a" data-c="need">รับทราบ</button>')
      + "</div>");
    // one line on the pages of an item. With statistics on, the notice stays complete, because it asks a question.
    if (!hasStats && /^((en-)?sheet-|pack-|product\.)/.test(here)) bar.className += " one";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "การเก็บข้อมูลในเบราว์เซอร์");
    bar.addEventListener("click", function (ev) {
      var v = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-c");
      if (!v) return;
      setC(v);
      bar.remove();
      bar = null;
      ckRoom();
      if (v === "all" && typeof window.BUILD_GA === "function") window.BUILD_GA();
      floatAd();
    });
    document.body.appendChild(bar);
    ckRoom();
  }

  // ---------- 2) พื้นที่โฆษณา ----------
  function ads() {
    var box = document.getElementById("adslot"), A = S.ads || {};
    if (!box || A.on === false) return;
    var live = (A.items || []).filter(function (x) {
      return x && x.on !== false && x.title && ok(x.url);
    });
    if (live.length) {
      box.innerHTML = live.map(function (x) {
        return '<div class="bx-ad"><span class="tg">' + esc(x.label || "โฆษณา") + "</span>" + (x.img
          ? '<img src="' + esc(x.img) + '" alt="" loading="lazy">' : "") + "<div><b>" + esc(x.title)
          + "</b><span>" + esc(x.text || "") + '</span></div><a class="go" href="' + esc(x.url) + '" target="_blank" rel="sponsored noopener">ดูรายละเอียด →</a></div>';
      }).join("");
    } else if (A.pitch && A.pitch.on !== false) {
      var mail = (S.links && S.links.email) || "";
      box.innerHTML = '<div class="bx-ad"><span class="tg">พื้นที่โฆษณา</span><div><b>' + esc(A.pitch.title
        || "พื้นที่นี้รับโฆษณา") + "</b><span>" + esc(A.pitch.text || "") + "</span></div>" + (mail
          ? '<a class="go" href="mailto:' + esc(mail) + "?subject=" + encodeURIComponent("สนใจลงโฆษณากับ BIXBUILD")
          + '">ติดต่อลงโฆษณา</a>' : "") + "</div>";
    }
  }

  // ---------- 2b) โฆษณาแบบลอย: เลื่อนตามจอ อยู่มุมล่างซ้าย ไม่ทับเนื้อหา ปิดได้ทุกเมื่อ มีป้ายทุกชิ้น ----------
  // ตั้งค่าที่ data.js → ads.float { on, pages } · ไม่มีโฆษณาจริง = แสดงการ์ด รับโฆษณา · ขึ้นหลังผู้ชมตอบแถบคุกกี้แล้ว เพื่อไม่ให้ซ้อนกัน
  function floatAd() {
    var A = S.ads || {}, F = A.float || {};
    if (A.on === false || F.on !== true) return;
    var pages = Array.isArray(F.pages) && F.pages.length ? F.pages : ["index.html", "sheets.html"];
    if (pages.indexOf(here) < 0) return;
    if (document.querySelector(".bx-fa")) return;
    if (!(S.consent && S.consent.on === false) && !getC()) return;
    var key = "build_ad_closed";
    try {
      if (sessionStorage.getItem(key)) return;
    } catch (e) {}
      // แผ่นที่สลับกัน: 1) โฆษณาจริง (ป้าย โฆษณา) 2) ของช่องเอง จาก ads.float.own (ป้าย จากช่องเรา) 3) ประกาศรับโฆษณา (ป้าย พื้นที่โฆษณา)
      var mail = (S.links && S.links.email) || "", slides = [];
    (A.items || []).forEach(function (x) {
      if (x && x.on !== false && x.float !== false && x.title && ok(x.url)) slides.push({
        tag: x.label || "โฆษณา",
        title: x.title,
        text: x.text || "",
        img: x.img || "",
        href: x.url,
        cta: "ดูรายละเอียด",
        out: true,
        rel: "sponsored noopener"
      });
    });
    (F.own || []).forEach(function (x) {
      if (!x || x.on === false || !x.title) return;
      var pg = /^[a-z0-9_-]+\.html(#[\w-]+)?$/i.test(x.page || "") ? x.page : "", link = S.links
        && x.link ? S.links[x.link] : "";
      if (pg && pg.split("#")[0].toLowerCase() === here) return; // ไม่ชวนไปหน้าที่ผู้ชมอยู่แล้ว
      var href = pg ? pg + pv : (ok(link) ? link : (ok(x.url) ? x.url : ""));
      if (!href) return;
      slides.push({
        tag: "จากช่องเรา",
        title: x.title,
        text: x.text || "",
        img: "",
        href: href,
        cta: x.cta || "ดูเลย",
        out: !pg,
        rel: "noopener"
      });
    });
    if (A.pitch && A.pitch.on !== false && mail) slides.push({
      tag: "พื้นที่โฆษณา",
      title: A.pitch.title || "พื้นที่นี้รับโฆษณา",
      text: A.pitch.text || "",
      img: "",
      href: "mailto:" + mail + "?subject=" + encodeURIComponent("สนใจลงโฆษณากับ BIXBUILD"),
      cta: "ติดต่อลงโฆษณา",
      out: false,
      rel: ""
    });
    if (!slides.length) return;
    var box = el("aside", "bx-fa",
      '<div class="in"></div><button type="button" class="x" aria-label="ปิด">' + ICX + "</button>"); /* 6 Dec 2026 (S3) R3-07: a drawn ✕, no font glyph (a box on some phones) */
    box.setAttribute("aria-label", "โฆษณาและข่าวจากช่อง");
    var inner = box.querySelector(".in"), at = 0, timer = null, hold = false;
    function draw() {
      var s = slides[at];
      inner.innerHTML = '<span class="tg">' + esc(s.tag) + "</span>" + (s.img ? '<img src="' + esc(s.img)
        + '" alt="" loading="lazy">' : "") + "<b>" + esc(s.title) + '</b><span class="t">' + esc(s.text)
        + '</span><a class="go" href="' + esc(s.href) + '"' + (s.out ? ' target="_blank"' : "")
        // 27 พ.ย. 2026: ลิงก์ที่เปิดแท็บใหม่ต้องมี noopener เสมอ แม้รายการนั้นไม่ได้ตั้งค่า rel
        + (s.out || s.rel ? ' rel="' + esc(((s.rel || "") + (s.out && !/noopener/.test(s.rel || "")
          ? " noopener" : "")).trim())
          + '"' : "") + ">" + esc(s.cta) + "</a>" + (slides.length > 1 ? '<span class="dots">'
            + slides.map(function (q, i) {
              return '<i class="' + (i === at ? "on" : "") + '"></i>';
            }).join("") + "</span>" : "");
    }
    draw();
    if (slides.length > 1) {
      timer = setInterval(function () {
        if (hold || document.hidden) return;
        at = (at + 1) % slides.length;
        draw();
      }, Math.max(5, +F.seconds || 9) * 1000);
      box.addEventListener("mouseenter", function () {
        hold = true;
      });
      box.addEventListener("mouseleave", function () {
        hold = false;
      });
      box.addEventListener("focusin", function () {
        hold = true;
      });
      box.addEventListener("focusout", function () {
        hold = false;
      });
    }
    box.querySelector(".x").addEventListener("click", function () {
      if (timer) clearInterval(timer);
      box.remove();
      try {
        sessionStorage.setItem(key, "1");
      } catch (e) {}
    });
    // ไม่แสดงโฆษณาหรือข่าวของช่องซ้อนกับหน้าถวายพระพร: รอจนผู้ชมกด เข้าสู่เว็บไซต์ ก่อน
    if (document.querySelector(".bx-tb")) document.addEventListener("build-tribute-closed",
      function () {
        document.body.appendChild(box);
      }, { once: true });
    else document.body.appendChild(box);
  }

  // ---------- 3) หน้าต่างถวายพระพร (ปิดไว้จนกว่าเจ้าของเว็บตรวจข้อความและเปิดเอง) ----------
  // mode "days" = แสดงเฉพาะวันที่กำหนด · mode "always" = แสดงทุกวัน (ครั้งแรกของการเข้าเว็บแต่ละรอบ) ใช้รายการ always
  function tribute() {
    var T = S.tribute || {};
    if (T.on !== true || here !== "index.html") return;
    var now = new Date(), md = ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
    var day = (T.days || []).filter(function (d) {
      return d && d.on !== false && d.from && md >= d.from && md <= (d.to || d.from);
    })[0];
    if (!day && T.mode === "always" && T.always && T.always.head) day = T.always;
    if (!day) return;
    // ผู้ใช้สั่ง 18 ต.ค. 2026: ขึ้นแค่ครั้งแรกที่เข้าเว็บ (จำในเบราว์เซอร์นั้น) · วันพิเศษที่มีข้อความของวันนั้น ขึ้นอีก 1 ครั้งในวันนั้นของแต่ละปี
    var key = day === T.always ? "build_tribute_seen" : "build_tribute_" + now.getFullYear() + md,
      store = null;
    try {
      store = window.localStorage;
      store.setItem("build_t_test", "1");
      store.removeItem("build_t_test");
    } catch (e) {
      try {
        store = window.sessionStorage;
      } catch (e2) {
        store = null;
      }
    }
    try {
      if (store && store.getItem(key)) return;
      if (store) store.setItem(key, "1");
    } catch (e) {}
      var wrap = el("div", "bx-tb",
        '<div class="bx-tc" role="dialog" aria-modal="true" aria-label="' + esc(day.head || "") + '">'
        + (day.img ? '<img src="' + esc(day.img) + '" alt="' + esc(day.imgAlt || T.imgAlt || "") + '">' : "")
        + "<h2>" + esc(day.head || "") + "</h2>" + (day.lines || []).map(function (l) {
          return "<p>" + esc(l) + "</p>";
        }).join("") + (T.sign ? '<p class="sg">' + esc(T.sign) + "</p>" : "") +
        (day.headEn || (day.linesEn || []).length || T.signEn ? '<div class="en" lang="en">' + (day.headEn
          ? "<b>" + esc(day.headEn) + "</b>" : "") + (day.linesEn || []).map(function (l) {
            return "<p>" + esc(l) + "</p>";
          }).join("") + (T.signEn ? "<p>" + esc(T.signEn) + "</p>" : "") + "</div>" : "")
        +
        '<button type="button">' + esc(T.button || "เข้าสู่เว็บไซต์") + "</button></div>");
    function close() {
      if (!wrap.parentNode) return;
      wrap.remove();
      try {
        document.dispatchEvent(new Event("build-tribute-closed"));
      } catch (e) {}
    }
    wrap.addEventListener("click", function (ev) {
      if (ev.target.tagName === "BUTTON") close();
    }); // ปิดได้ทางปุ่มเข้าสู่เว็บไซต์ (และปุ่ม Esc เพื่อการเข้าถึง) ตามที่ผู้ใช้สั่ง 18 ต.ค.
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") close();
    });
    document.body.appendChild(wrap);
    var b = wrap.querySelector("button");
    if (b) b.focus();
  }

  // ---------- 4) ท้ายหน้า (30 พ.ย. 2026): เมนู ความปลอดภัย ลิขสิทธิ์ ชุดเดียวกันทุกหน้า ----------
  var FI = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-6.500 7-6.500s7 2.500 7 6.500"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><path d="m4 4 16 16"/>'
  };
  function foot() {
    var f = document.querySelector("footer"), main = document.getElementById("main");
    if (!f && main) {
      f = el("footer", "", '<div class="wrap"></div>');
      main.parentNode.insertBefore(f, main.nextSibling);
    }
    var w = f && f.querySelector(".wrap");
    if (!w || w.querySelector(".ft-g")) return;
    var L = (window.siteLinks ? window.siteLinks() : S.links) || {}, mail = L.email || "", shop = Array.isArray(S.sheets)
      && S.sheets.length,
      adOn = !(S.ads
        && S.ads.on === false);
    var a = function (p, h, t) {
      return '<li><a href="' + (p === here && h ? "" : p + pv) + (h ? "#" + h : "") + '">' + t + "</a></li>";
    }, col = function (t, items) {
      return "<div><h2>" + t + "</h2><ul>" + items.join("") + "</ul></div>";
    }, tr = function (k, t) {
      return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        + FI[k] + "</svg><span>" + t + "</span></li>";
    };
    var cols = [];
    if (shop) cols.push(col("ใบตรวจงาน", [a("guide.html", "", "งานไหนใช้ใบไหน"), a("sheets.html",
      "packs",
      "แพ็กเกจตามงาน"), a("sheets.html", "list", "เลือกทีละใบ"), a("packages.html", "",
        "แผนรายปี บริษัท และหน่วยงานรัฐ"),
      a("index.html", "free", "ใบฟรี ไม่ต้องสมัคร")]));
    cols.push(col("ความรู้", [a("knowledge.html", "", "ความรู้ทั้งหมด"), a(/^en/.test(document.documentElement.lang)
      ? "en-how.html" : "how.html", "",
      "วิธีตรวจงานทีละงาน"),
      a("knowledge.html", "permit", "ขออนุญาตก่อสร้างและโรงงาน"), a("index.html", "episodes",
        "คลิปทุกตอน")]));
    cols.push(col("ซื้อและช่วยเหลือ", (shop ? [a("member.html", "", "บัญชีของฉัน และคำสั่งซื้อ"), a("cart.html",
      "",
      "ตะกร้า")] : []).concat([a("contact.html", "", "ติดต่อร้าน")], /^https:\/\//.test(L.line || "")
        ? ['<li><a href="' + esc(L.line) + '" target="_blank" rel="noopener">LINE' + (L.lineId ? " "
          + esc(L.lineId) : "")
          + "</a></li>"] : [], mail ? ['<li><a href="mailto:' + esc(mail) + '">' + esc(mail) + "</a></li>"] : [])));
    cols.push(col("เกี่ยวกับ", [a("index.html", "about", "เกี่ยวกับเรา")].concat(shop ? [a("market.html",
      "",
      "ตลาด")] : [], [a("trust.html", "", "ความปลอดภัยและลิขสิทธิ์")], adOn && mail ? ['<li><a href="mailto:'
        + esc(mail)
        + "?subject=" + encodeURIComponent("สนใจลงโฆษณากับ BIXBUILD") + '">ลงโฆษณา</a></li>'] : [])));
    // the notes of the page itself: one stays open, more than one folds
    var own = [].filter.call(w.children, function (e) {
      return e.tagName === "P" && e.textContent.trim() && !e.querySelector("#yr") && !/^©/.test(e.textContent.trim());
    }), lg = w.querySelector(".langs"), n = own.length > 1 ? el("details", "ft-n",
      "<summary>ข้อควรทราบ</summary>")
      : el("div", "ft-n");
    own.forEach(function (p) {
      n.appendChild(p);
    });
    [].forEach.call(w.children, function (e) {
      if (e !== lg) e.hidden = true; // the old copyright line stays in the page, the scripts of the page fill its year
    });
    w.appendChild(el("nav", "ft-g", cols.join("")));
    w.lastChild.setAttribute("aria-label", "เมนูท้ายหน้า");
    w.appendChild(el("ul", "ft-t", tr("lock", "เชื่อมต่อแบบเข้ารหัส HTTPS") + tr("card",
      "ชำระผ่าน Stripe เลขบัตรไม่ผ่านเว็บร้าน") + tr("user", "เก็บข้อมูลเท่าที่จำเป็น ขอลบได้") + tr("eye",
        "ไม่มีคุกกี้โฆษณา ไม่ติดตามข้ามเว็บ")));
    if (n.children.length) w.appendChild(n);
    if (lg) w.appendChild(lg);
    var p = el("div", "ft-l",
      '<p><img class="ft-wm" src="img/logo-wordmark-dark.png" alt="BIXBUILD" width="138" height="20" loading="lazy"><span>© '
      + new Date().getFullYear() + " BIXBUILD</span> <span>สงวนลิขสิทธิ์</span> · <span>ห้ามคัดลอก ดัดแปลง หรือขายต่อโดยไม่ได้รับอนุญาต ไฟล์ฉบับฟรีส่งต่อได้โดยไม่ดัดแปลง</span></p>"
      + '<p class="bx-fl"><a href="terms.html' + pv + '">ข้อตกลงการใช้งาน</a> <a href="privacy.html'
      + pv
      + '">นโยบายความเป็นส่วนตัว</a> <a href="trust.html' + pv + '">ลิขสิทธิ์และการอ้างอิง</a>' + (S.consent
        && S.consent.on === false ? "" : ' <button type="button" data-ck="1">ตั้งค่าคุกกี้</button>')
      + "</p>");
    p.addEventListener("click", function (ev) {
      if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-ck")) consent(true);
    });
    w.appendChild(p);
  }
  function start() {
    foot();
    ads();
    tribute();
    consent(false);
    floatAd();
    var bs = document.createElement("script");
    bs.src = "bot.js";
    document.body.appendChild(bs);
    statLoad();
  }
  /* 11 Dec 2026 (07a wave 3, group S): the shop's own count without cookies (stat.js) on every page that loads this file.
     Once only: not when stat.js already runs (window.BXSTAT) or the page has its own <script src="stat.js"> tag. */
  function statLoad() {
    if (window.BXSTAT) return;
    var tags = document.getElementsByTagName("script");
    for (var i = 0; i < tags.length; i++) {
      if (/(^|\/)stat\.js(\?|$)/.test(tags[i].getAttribute("src") || "")) return;
    }
    var st = document.createElement("script");
    st.src = "stat.js";
    document.body.appendChild(st);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
