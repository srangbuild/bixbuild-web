/* nav.js — แถบเมนูเดียวกันทุกหน้า (วาง <div id="hdr"></div> ไว้บนสุดของ body แล้วโหลดไฟล์นี้หลัง data.js)
   รุ่น 4 (30 ต.ค. 2026): จัดเป็นหมวด ร้านค้า · ความรู้ · คลิปและเพลง · บริการ · เกี่ยวกับ + ปุ่มภาษา ตะกร้า สมาชิก
   จอกว้าง: เมนูแนวนอน หมวดเปิดเป็นรายการย่อย · จอแคบ: ปุ่ม ☰ เปิดทุกหมวดเต็มความกว้าง · หน้าเดียวกันใช้ลิงก์ #หัวข้อ */
(function () {
  "use strict";
  var S = window.SITE || {};
  try {
    if (new URLSearchParams(location.search).get("preview") === "1") {
      var dr = localStorage.getItem("build_site_draft");
      if (dr) {
        var dj = JSON.parse(dr);
        S = dj.data || dj;
      }
    }
  } catch (e) {}
    var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!/\.html$/.test(here)) here = "index.html";
  var pv = /[?&]preview=1/.test(location.search) ? "?preview=1" : "";
  var logged = false;
  try {
    logged = !!localStorage.getItem("build_member_token");
  } catch (e) {}
    var LL = window.REGION.menu(); /* languages: code, form of the language, short name, own name */
  var lang = "th";
  try {
    var lg = localStorage.getItem("build_lang");
    if (LL.some(function (x) {
      return x[0] === lg;
    })) lang = lg;
  } catch (e) {}
    var RG = window.REGION, enV = RG ? RG.ev() : "US"; /* 3 Nov 2026: each language has its countries (region.js). The country sets the standards, currency and date format. */
  /* 21 Nov 2026 launch scope 3ed: class s3 on <html> hides [data-full] text and shows [data-s3] text (nav.css) */
  if (RG && RG.scope3 && RG.scope3()) document.documentElement.classList.add("s3");
  /* 21 Nov 2026 (owner Q62): in scope 3ed the country pages laws.html and k-std-sources.html are for admins only (mode.js checks the pass) */
  var lawsOpen = !(RG && RG.scope3 && RG.scope3());
  try {
    if (!lawsOpen && sessionStorage.getItem("build_admin_tok")) lawsOpen = true;
  } catch (e) {}
    if (lang !== "th" && !/[?&]shot=1/.test(location.search)) {
      var kn = /(^|\/)(knowledge|k-[\w-]+)\.html$/.test(location.pathname) ? ["i18n-en-know.js"] : []; /* 30 Nov 2026: the English of the knowledge pages */
      /* 19 Dec 2026: the reviewers' corrections of one language only (i18n-fix/<lang>.js, gen_i18nfix.ps1); the file of all
         languages is about 4 MB */
      var fx = /^[a-z]{2,3}$/.test(lang) ? ["i18n-fix/" + lang + ".js"] : [];
      (lang === "en" ? ["en-var.js", "i18n-en.js"].concat(kn, "i18n.js") : ["i18n-en.js"].concat(kn,
        "i18n-core.js").concat(fx, "i18n.js")).forEach(function (f) {
          var sc = document.createElement("script");
          sc.src = f;
          sc.async = false;
          document.head.appendChild(sc);
        });
      /* 6 Dec 2026 (S3) R2-10 R3-08: the page body (not the menu) stays hidden until i18n.js has translated it once,
         so Thai does not flash before English. Shown after 2.5 s at most, even when a file fails to load. */
      var de = document.documentElement, hs = document.createElement("style");
      hs.textContent = "html.i18n-hold body>:not(#hdr):not(.skip){visibility:hidden!important}";
      document.head.appendChild(hs);
      de.classList.add("i18n-hold");
      setTimeout(function () {
        de.classList.remove("i18n-hold");
      }, 2500);
    }
  var hasSheets = Array.isArray(S.sheets) && S.sheets.length > 0, memOn = !S.member || S.member.on !== false;
  var gear = (S.products || []).some(function (p) {
    return p.on !== false && /^https?:\/\//i.test(p.url || "");
  });
  /* 26 Nov 2026: a menu item must not point to a section that the home page hides.
     The home page hides a section when it has no open item (index.js, showSec). The same test is used here. */
  var isUrl = function (u) {
    return /^https?:\/\//i.test(u || "");
  }, adm = !!(window.SITE_MODE && window.SITE_MODE.preview);
  var svcOpen = adm || (S.services || []).some(function (x) {
    return isUrl(x.url) || /^[a-z0-9_-]+\.html(#[\w-]+)?$/i.test(x.page || "");
  });
  var musicOpen = adm || (S.music || []).some(function (m) {
    return isUrl(m.url);
  });
  /* 30 Nov 2026 (owner): one place for each item, no item twice. The marketplace is its own product, so it has its own group.
     Row of a group: [page, #section, Thai, English, icon, Thai note, English note] */
  var nSh = (S.sheets || []).filter(function (x) {
    return x.hidden !== true;
  }).length;
  var ICON = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    box: '<path d="m12 3 9 5v8l-9 5-9-5V8l9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    sheet: '<path d="M6 3h9l4 4v14H6z"/><path d="m9 12 2 2 4-4M9 18h7"/>',
    team: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.6-6 6-6s6 2.4 6 6M16 5.2a3 3 0 0 1 0 5.8M18 14.6c1.9.9 3 2.8 3 5.4"/>',
    pen: '<path d="m4 20 1-4L16 5l3 3L8 19l-4 1z"/><path d="m14 7 3 3"/>',
    gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14"/><path d="M12 7S8 7 8 4.8 11 3 12 7zM12 7s4 0 4-2.2S13 3 12 7z"/>',
    book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5M8.5 11l2 2 3.5-3.5"/>',
    stamp: '<path d="M9 3h6l-1 8h-4z"/><path d="M5 15c0-2 2-4 7-4s7 2 7 4v2H5zM5 21h14"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12M3.5 6l1 1L6 5M3.5 12l1 1L6 11M3.5 18l1 1L6 17"/>',
    world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    shop: '<path d="M4 9v11h16V9M3 9l2-5h14l2 5z"/><path d="M9 20v-6h6v6"/>',
    sell: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M9 8h4a2 2 0 0 1 0 4H9zM9 12h4.5a2 2 0 0 1 0 4H9zM11 6v12"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    safe: '<path d="m12 3 8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'
  };
  var clips = [["index.html", "episodes", "คลิปทุกตอน", "All episodes", "info", "", ""]].concat(musicOpen
    ? [["index.html",
      "music", "เพลง", "Music", "info", "", ""]] : []).concat(gear ? [["index.html", "gear",
        "ของที่ใช้ในคลิป",
        "Gear in the videos", "info", "", ""]] : []);
  var menu = [
    { t: "หน้าหลัก", e: "Home", i: ["index.html", ""], phone: true },
    // on a wide screen the logo is the way home
    hasSheets ? {
      t: "ใบตรวจงาน",
      e: "Check sheets",
      shop: true,
      sub: [["guide.html", "", "งานไหนใช้ใบไหน", "Which sheet for which job", "map",
        "เริ่มที่นี่ ไม่ต้องรู้ชื่อใบ", "Start here"], ["sheets.html", "packs", "แพ็กเกจตามงาน",
          "Packages by project", "box", "รับโอน สร้าง ต่อเติม ในชุดเดียว",
          "Handover, build or extend, in one set"],
        ["sheets.html", "list", "เลือกทีละใบ", "Single sheets", "sheet", nSh + " ใบ ดูตัวอย่างก่อนซื้อ",
          nSh + " sheets, look before you buy"], ["packages.html", "",
            "แผนรายปี บริษัท และหน่วยงานรัฐ",
            "Yearly, company and agency plans", "team", "ใช้ได้ทุกใบ ใส่โลโก้ได้",
            "All sheets, with your logo"],
        ["request.html", "", "สั่งทำเฉพาะโครงการ", "Custom documents", "pen",
          "ร้านทำเอกสารตามงานของคุณ",
          "Made for your project"], ["index.html", "free", "ใบฟรี ไม่ต้องสมัคร", "Free sheets",
            "gift",
            "โหลดแล้วพิมพ์ได้เลย", "Download and print"]]
        // 28 Nov 2026 (owner's order): no separate menu item for the document system. A bought sheet opens from the member page.
    } : null,
    { // 24 Dec 2026 (owner): the 2 programs are their own services, with their entry on this site
      t: "โปรแกรม",
      e: "Programs",
      sub: [["bixbim.html", "", "BIXBIM แบบบ้าน 3 มิติ", "BIXBIM 3D building", "box",
        "ปริมาณวัสดุและรายการสั่งของ · กำลังทดสอบ",
        "Quantities and order lists · in testing"], ["bixbook.html", "", "BIXBOOK จัดการ PDF",
          "BIXBOOK PDF tools", "book",
          "กำลังทดสอบ · จะเปิดให้ใช้ฟรี", "In testing · will be free"]]
    },
    {
      t: "ความรู้",
      e: "Knowledge",
      sub: [["knowledge.html", "", "ความรู้ทั้งหมด", "All guides", "book",
        "กฎหมาย บ้าน ตึกสูง โซลาร์",
        "Law, houses, high-rise, solar"], [lang === "en" ? "en-how.html" : "how.html", "",
          "วิธีตรวจงานทีละงาน", "How to inspect",
          "search",
          "มีภาพทุกจุดที่ต้องดู", "A picture for each check point"], ["knowledge.html", "permit",
            "ขออนุญาตก่อสร้างและโรงงาน", "Permits", "stamp", "ใช้เอกสารอะไร ยื่นที่ไหน",
            "Documents and offices"],
        ["knowledge.html", "ms", "Method statement", "Method statements", "list",
          "วิธีทำงานที่ต้องส่งก่อนเริ่มงาน",
          "Send it before the work starts"]].concat(lawsOpen ? [["laws.html", "",
            "กฎหมายและมาตรฐานรายประเทศ",
            "Laws and standards by country", "world", "", ""]] : [])
    },
    clips.length > 1 ? { t: musicOpen ? "คลิปและเพลง" : "คลิป", e: "Videos", sub: clips }
    : { t: "คลิป", e: "Videos", i: ["index.html", "episodes"] },
    svcOpen && (S.services || []).some(function (x) { // a service that is not the custom document page
      return isUrl(x.url) || (x.page && !/^request\.html/.test(x.page));
    }) ? { t: "บริการ", e: "Services", i: ["index.html", "service"] } : null,
    hasSheets ? {
      t: "ตลาด", // 7 Dec 2026 (D8): the owner named the seller area "ตลาด"
      e: "Marketplace",
      sub: [["market.html", "list", "ซื้อ โปรแกรม หนังสือ ไฟล์", "Buy programs, books and files",
        "shop",
        "ร้านตรวจสินค้าก่อนวางขาย", "Checked before sale"], ["market.html", "sell",
          "ฝากขายกับเรา",
          "Sell with us", "sell", "ส่งใบสมัคร ร้านตอบใน 3 วันทำการ", "Reply in 3 working days"]].concat(logged
            ? [["member.html", "sell", "ยอดขายของฉัน", "My sales", "coin",
              // 7 Dec 2026 (SL-09): the page now opens for every member (a non-seller sees how to apply)
              "ยอดขาย ส่วนแบ่ง และวิธีสมัครฝากขาย",
              "Sales, share and how to apply"]] : [])
    } : null,
    {
      t: "เกี่ยวกับ",
      e: "About",
      sub: [["index.html", "about", "เกี่ยวกับเรา", "About us", "info",
        "ช่อง รายการ และคำถามที่พบบ่อย",
        "The channel and questions"], ["trust.html", "", "ความปลอดภัยและลิขสิทธิ์",
          "Safety and copyright", "safe",
          "ข้อมูลของคุณ การชำระเงิน การอ้างอิง", "Your data, payment, sources"], ["contact.html",
            "", "ติดต่อร้าน",
            // 12 Dec 2026: the same page as the footer link (before: member.html#ask)
            "Contact", "chat", "ถามได้ ร้านตอบเอง", "Ask the shop"]]
    }
  ].filter(Boolean);
  var shopPages = ["sheets.html", "product.html", "cart.html", "checkout.html", "request.html"];
  function ic(k) {
    return ICON[k] ? '<svg class="bh-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + ICON[k] + "</svg>" : "";
  }
  function href(p, h) {
    if (p === here && h) return "#" + h;
    return p + pv + (h ? "#" + h : "");
  }

  var box = document.getElementById("hdr");
  if (!box) return;
  box.className = "bh";
  /* 6 Dec 2026 (S3) R3-07 R2-06: drawn icons, no font glyph (☰ ✕ ▾ showed as boxes on some phones) */
  var svgI = function (d, w) {
    return '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" aria-hidden="true" focusable="false" style="display:inline-block;vertical-align:middle"><path d="'
      + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }, IC = {
    menu: svgI("M4 7h16M4 12h16M4 17h16", 22),
    x: svgI("M6 6l12 12M18 6L6 18", 22),
    down: svgI("M7 10l5 5 5-5", 12)
  };
  /* 6 Dec 2026 (S3) R3-07 R3-12 R2-03: the ▾ of a menu group is drawn · right-to-left pages (ar ur he): drop-down lists and
     the language list open toward the page, not off the screen · Arabic, Urdu and Hebrew letters come from a font that has them */
  var nst = document.createElement("style");
  nst.textContent = ".bh .bh-top::after{content:\"\";display:inline-block;width:.42em;height:.42em;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:translateY(-.22em) rotate(45deg);margin-inline-start:.5em;opacity:.8}"
    + "[dir=rtl] .bh .bh-sub{left:auto;right:0}[dir=rtl] .bh .bh-grp:nth-last-of-type(-n+2) .bh-sub{right:auto;left:0}"
    + "@media (min-width:641px){[dir=rtl] .bh .bh-lmenu{right:auto;left:0}}[dir=rtl] .bh-lmenu button,[dir=rtl] .bh-lmenu a{text-align:right}"
    + "html:lang(ar) body,html:lang(ur) body{font-family:\"IBM Plex Sans Thai\",\"Noto Sans Arabic\",\"Segoe UI\",Tahoma,\"Geeza Pro\",\"Noto Naskh Arabic\",Arial,sans-serif}"
    + "html:lang(ar) :is(h1,h2,h3,.kn),html:lang(ur) :is(h1,h2,h3,.kn){font-family:Kanit,\"Noto Sans Arabic\",\"Segoe UI\",Tahoma,\"Geeza Pro\",Arial,sans-serif}"
    + "html:lang(he) body{font-family:\"IBM Plex Sans Thai\",\"Noto Sans Hebrew\",\"Segoe UI\",\"Arial Hebrew\",Arial,sans-serif}"
    + "html:lang(he) :is(h1,h2,h3,.kn){font-family:Kanit,\"Noto Sans Hebrew\",\"Segoe UI\",\"Arial Hebrew\",Arial,sans-serif}";
  document.head.appendChild(nst);
  function flag(cc) {
    return RG && RG.svg ? RG.svg(cc) : "";
  } /* flags are in region.js */
  function lab(t, e) {
    return lang === "th" ? t : e;
  }
  var navHtml = "";
  menu.forEach(function (m) {
    if (m.i) {
      var on = m.i[0] === here && !m.i[1];
      navHtml += '<a' + (m.phone ? ' class="bh-ph"' : "") + ' href="' + href(m.i[0], m.i[1]) + '"' + (on
        ? ' aria-current="page"' : "") + ' data-noi18n="1">'
        + lab(m.t, m.e) + "</a>";
      return;
    }
    /* 24 Dec 2026 (R2-01): a row that is only a part of the home page does not mark its group on the home page */
    var cur = m.sub.some(function (x) {
      return x[0] === here && x[0] !== "index.html";
    }) || (m.shop && (shopPages.indexOf(here) >= 0 || !!(window.BUILD && window.BUILD.isItemPage(here)))); // the page file of one item (sheet-…, pack-…) is a shop page
    navHtml += '<div class="bh-grp"><button class="bh-top' + (cur ? " on" : "") + '" type="button" aria-expanded="false" data-noi18n="1">'
      + lab(m.t, m.e) + '</button><div class="bh-sub">' + m.sub.map(function (x) {
        var c = x[0] === here && !x[1];
        return '<a href="' + href(x[0], x[1]) + '"' + (c ? ' aria-current="page"' : "") + ' data-noi18n="1">'
          + ic(x[4]) + "<span>" + lab(x[2], x[3]) + (x[5] ? "<small>" + lab(x[5], x[6]) + "</small>" : "")
          + "</span></a>";
      }).join("") + "</div></div>";
  });
  if (hasSheets && memOn) navHtml += '<a class="bh-mm" href="member.html' + pv + '" data-noi18n="1">'
    + (logged ? lab("บัญชีของฉัน", "My account") : lab("สมาชิก", "Member")) + "</a>";
  // ปุ่มตะกร้าอยู่นอกเมนูพับ เห็นทุกขนาดจอ (24 ต.ค. 2026) · จำนวนรายการอัปเดตโดย cart.js
  var nCart = 0;
  try {
    if (window.BUILD && window.BUILD.cart) nCart = window.BUILD.cart.get().length;
    else {
      var raw = JSON.parse(localStorage.getItem("build_cart") || "[]");
      nCart = Array.isArray(raw) ? raw.length : 0;
    }
  } catch (e) {}
    var cartBtn = hasSheets ? '<a class="bh-cart navcart" href="cart.html' + pv + '"' + (here === "cart.html"
      ? ' aria-current="page"' : "") + ' aria-label="' + lab("ตะกร้า", "Cart") + '" data-noi18n="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L22 7H6"/></svg><span>'
    + lab("ตะกร้า", "Cart") + "</span><i" + (nCart ? "" : " hidden") + ">" + nCart + "</i></a>" : "";
  var memText = logged ? lab("บัญชีของฉัน", "My account") : lab("สมาชิก", "Member");
  var memBtn = hasSheets && memOn ? '<a class="bh-mem" href="member.html' + pv + '"' + (here === "member.html"
    ? ' aria-current="page"' : "") + ' data-noi18n="1" aria-label="' + memText + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-5 8-5s6.5 1 8 5"/></svg><span>'
    + memText + "</span></a>" : "";
  // เมนูภาษา: ไทยและอังกฤษแปลโดยร้าน · ภาษาอื่นใช้ปุ่มแปลของเบราว์เซอร์ (ลิงก์ Google Translate ใช้ไม่ได้ เพราะ CSP ของเว็บบล็อกตามตั้งใจ ทดสอบ 31 ต.ค. 2026)
  var uiLoc = lang === "en" ? "en-" + enV : lang, sWord = RG && RG.searchWord ? RG.searchWord(lang) : "Search";
  window.BH_SEARCH = sWord;
  /* 3 Nov 2026: alphabetical in the language on the screen. Each row also shows the own name of the language, so a reader finds it in any case. */
  var lRows = LL.map(function (x) {
    var code = x[1] ? x[0] + "-" + x[1] : x[0];
    return {
      x: x,
      code: code,
      cc: x[1] || (x[0] === "th" ? "TH" : RG ? RG.list(x[0])[0] : ""),
      n: RG && RG.langName ? RG.langName(code, uiLoc === lang ? lang : uiLoc) : x[3]
    };
  }).sort(function (a, b) {
    return a.n.localeCompare(b.n, uiLoc);
  });
  var langMenu = '<div class="bh-lmenu" id="bh-lmenu" hidden data-noi18n="1"><input class="bh-lq" id="bh-lq" type="search" autocomplete="off" spellcheck="false" placeholder="'
    + sWord + '" aria-label="' + sWord + '"><div class="bh-lgrid">' + lRows.map(function (r) {
      var x = r.x;
      return '<button type="button" data-l="' + x[0] + '"' + (x[1] ? ' data-v="' + x[1] + '"' : "")
        + ' data-code="' + r.code + '"' + (lang === x[0] && (!x[1] || x[1] === enV) ? ' aria-current="true"' : "")
        + ">" + flag(r.cc) + '<span class="bh-ln"><b>' + r.n + "</b>" + (r.n !== x[3] ? "<small>" + x[3]
          + "</small>" : "") + "</span></button>";
    }).join("") + '</div><p class="bh-lnone" hidden>' + sWord + ": 0</p><p>" + lab("ไทยและอังกฤษแปลโดยร้าน · ภาษาอื่นเป็นคำแปลฉบับร่าง คำหลักแปลแล้ว ส่วนที่เหลือแสดงเป็นอังกฤษ",
      "Thai and English are complete. Other languages are first drafts: main words are translated, and the rest stays in English.")
    + "</p><p>" +
    lab("ภาษาอื่น: ใช้ปุ่มแปลในเบราว์เซอร์ของคุณ (ถ้าเครื่องรองรับ) · Chrome มือถือ: เมนู ⋮ แล้วกด แปล · iPhone Safari: ปุ่ม aA แล้วกด แปลเว็บไซต์ · Edge: เมนู ⋯ แล้วกด แปล",
      "Other languages: use the translate button in your browser, if your device has one. Chrome on a phone: menu ⋮, then Translate. iPhone Safari: aA button, then Translate Website. Edge: menu ⋯, then Translate.")
    + "</p></div>";
  var regList = lang !== "th" && RG ? RG.list(lang, lang === "en" ? enV : "") : [], regNow = RG && lang !== "th"
    ? RG.of(lang) : "", regName = function (cc) {
      return RG.regionName(cc, lang);
    };
  if (regList.length > 1) langMenu = langMenu.replace('<input class="bh-lq"',
    '<label class="bh-reg"><span>' + lab("ประเทศ", "Country") + '</span><select id="bh-region" aria-label="'
    + lab("ประเทศของคุณ", "Your country") + '">' + regList.map(function (cc) {
      return '<option value="' + cc + '"' + (cc === regNow ? " selected" : "") + ">" + regName(cc) + "</option>";
    }).join("") + '</select></label><input class="bh-lq"');
  var langBtn = '<div class="bh-lwrap"><button class="bh-lang" type="button" id="bh-lang" aria-haspopup="true" aria-expanded="false" aria-controls="bh-lmenu" aria-label="'
    + lab("เลือกภาษา", "Choose language") + '" data-noi18n="1">' + flag(lang === "th" ? "TH" : RG ? RG.of(lang) : "")
    + " " + (LL.filter(function (x) {
      return x[0] === lang;
    })[0] || ["", "", lang.toUpperCase()])[2] + " " + IC.down + "</button>" + langMenu + "</div>";
  box.innerHTML = '<div class="bh-in"><a class="bh-logo" href="' + (here === "index.html" ? "#top" : "index.html"
    + pv) + '" data-noi18n="1" aria-label="BIXBUILD"><img class="bh-wm" src="img/logo-wordmark-dark.png" alt="" width="152" height="22"></a><nav class="bh-nav" id="bh-nav" aria-label="'
    + lab("เมนูหลัก", "Main menu") + '">' + navHtml + '</nav><div class="bh-tools">' + langBtn + cartBtn
    + memBtn + '<button class="bh-btn" type="button" aria-expanded="false" aria-controls="bh-nav" aria-label="'
    + lab("เปิดเมนู", "Open menu") + '">' + IC.menu + "</button></div></div>";
  var btn = box.querySelector(".bh-btn");
  function setOpen(o) {
    box.classList.toggle("open", o);
    btn.setAttribute("aria-expanded", String(o));
    btn.innerHTML = o ? IC.x : IC.menu;
    btn.setAttribute("aria-label", o ? lab("ปิดเมนู", "Close menu") : lab("เปิดเมนู", "Open menu"));
  }
  function closeGroups(except) {
    [].forEach.call(box.querySelectorAll(".bh-grp.open"), function (g) {
      if (g !== except) {
        g.classList.remove("open");
        g.querySelector(".bh-top").setAttribute("aria-expanded", "false");
      }
    });
  }
  btn.addEventListener("click", function () {
    setOpen(!box.classList.contains("open"));
  });
  /* 25 Dec 2026: long menu words (Tamil and others) made the header wider than the screen. The header becomes smaller in 2 steps
     until it fits. On a phone the groups are always open, so their names are headings and not buttons to press. */
  function fit() {
    var wide = window.matchMedia("(min-width:1081px)").matches, bar = box.querySelector(".bh-in");
    box.classList.remove("tight", "tight2");
    ["tight", "tight2"].forEach(function (step) {
      if (wide && bar.scrollWidth > bar.clientWidth) box.classList.add(step);
    });
    [].forEach.call(box.querySelectorAll(".bh-top"), function (t) {
      t.disabled = !wide;
      t.setAttribute("aria-expanded", String(!wide || t.parentNode.classList.contains("open")));
    });
  }
  fit();
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  box.addEventListener("click", function (ev) {
    var top = ev.target.closest(".bh-top");
    if (top && window.matchMedia("(min-width:1081px)").matches) {
      var g = top.parentNode, o = !g.classList.contains("open");
      closeGroups(g);
      g.classList.toggle("open", o);
      top.setAttribute("aria-expanded", String(o));
      return;
    }
    var lb = ev.target.closest("#bh-lang"), lm = box.querySelector("#bh-lmenu");
    if (lb) {
      var lo = lm.hidden;
      lm.hidden = !lo;
      lb.setAttribute("aria-expanded", String(lo));
      if (lo) lqOpen();
      return;
    }
    var lc = ev.target.closest("#bh-lmenu [data-l]");
    if (lc) {
      var nl = lc.getAttribute("data-l"), nv = lc.getAttribute("data-v") || "";
      if (nl !== lang || (nv && nv !== enV)) {
        try {
          localStorage.setItem("build_lang", nl);
          if (nv && RG) RG.setForm(nv);
        } catch (e) {} location.reload();
      } else {
        lm.hidden = true;
      }
      return;
    }
    if (ev.target.closest(".bh-nav a")) {
      setOpen(false);
      closeGroups();
    }
  });
  box.addEventListener("change", function (ev) {
    if (ev.target.id === "bh-region" && RG) {
      RG.set(lang, ev.target.value);
      location.reload();
    }
  });
  /* search in the language menu */
  function lqNorm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  var lqKeys = false;
  function lqFilter(v) {
    var w = lqNorm(v).trim(), m = box.querySelector("#bh-lmenu"), n = 0;
    [].forEach.call(m.querySelectorAll("[data-code]"), function (b) {
      var hit = !w || (b.getAttribute("data-k") || "").indexOf(w) >= 0;
      b.hidden = !hit;
      if (hit) n++;
    });
    m.querySelector(".bh-lnone").hidden = n > 0;
  }
  function lqOpen() {
    var m = box.querySelector("#bh-lmenu"), q = m.querySelector("#bh-lq");
    if (!lqKeys && RG && RG.keysOfLang) {
      lqKeys = true;
      [].forEach.call(m.querySelectorAll("[data-code]"), function (b) {
        b.setAttribute("data-k", lqNorm(b.textContent + " " + RG.keysOfLang(b.getAttribute("data-code"),
          lang)));
      });
    }
    q.value = "";
    lqFilter("");
    var c = m.querySelector("[aria-current]");
    if (c) {
      var g = m.querySelector(".bh-lgrid");
      m.scrollTop = Math.max(0, c.offsetTop - g.offsetTop - 60);
    }
    if (!window.matchMedia("(pointer:coarse)").matches) q.focus();
  }
  box.addEventListener("input", function (ev) {
    if (ev.target.id === "bh-lq") lqFilter(ev.target.value);
  });
  box.addEventListener("keydown", function (ev) {
    if (ev.target.id === "bh-lq" && ev.key === "Enter") {
      ev.preventDefault();
      var f = box.querySelector("#bh-lmenu [data-code]:not([hidden])");
      if (f) f.click();
    }
  });
  function closeLang() {
    var m = box.querySelector("#bh-lmenu");
    if (m && !m.hidden) {
      m.hidden = true;
      box.querySelector("#bh-lang").setAttribute("aria-expanded", "false");
    }
  }
  document.addEventListener("click", function (ev) {
    if (!ev.target.closest(".bh-grp")) closeGroups();
    if (!ev.target.closest(".bh-lwrap") && !ev.target.closest(".pk-pop")) closeLang();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      setOpen(false);
      closeGroups();
      closeLang();
    }
  });
  (function () {
    var s = document.createElement("script");
    s.src = "pick.js";
    s.async = true;
    document.head.appendChild(s);
  })(); /* search box, flags and alphabetical order for long lists */
})();
