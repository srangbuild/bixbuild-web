(function () {
  "use strict";
  var B = window.BUILD, S = B.S, esc = B.esc, q = B.preview;
  var $ = function (id) {
    return document.getElementById(id);
  };
  $("yr").textContent = new Date().getFullYear();
  if (B.demo) $("demo").hidden = false;
  if (q) [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.href = a.getAttribute("href") + q;
  });
  if (B.token.get()) {
    $("join").textContent = "ไปหน้าสมาชิก";
  }
  var sh = B.sheets, groups = [], cur = "ทั้งหมด", term = "", sortBy = "code";
  // 27 Nov 2026: launch scope 3ed makes documents in Thai and English only, so the text says so. The full text comes back when the scope key leaves data.js.
  var s3ed = !!(window.REGION && window.REGION.scope3 && window.REGION.scope3());
  $("hero-pts").innerHTML = [s3ed ? "ฉบับฟรี 1 ภาษา: ไทยหรืออังกฤษ" : "ฉบับฟรี 1 ภาษา เลือกได้ทุกภาษา",
    "ฉบับมืออาชีพ เลือกได้ 3 แบบ: อังกฤษ-ไทยในใบเดียว ไทยอย่างเดียว หรืออังกฤษอย่างเดียว",
    // 21 พ.ย. 2026: เปิดขายฉบับภาษาเดียวแล้ว
    "จุดหยุดรอตรวจ (H) ตารางบันทึกค่า ใบข้อบกพร่อง ลงชื่อ 3 ฝ่าย",
    "ชำระแล้วเปิดใช้ได้ทันที · เปิดซ้ำได้ทุกเมื่อ"].map(function (t) {
      return "<li>" + esc(t) + "</li>";
    }).join("");
  function norm(s) {
    return String(s || "").toLowerCase().replace(/[\s\-]/g, "");
  }
  function hit(x) {
    if (!term) return true;
    if (B.findSheet) return B.findSheet(x, term); // 30 Nov 2026: common words and spelling mistakes (find.js)
    var t = norm(term);
    return [x.id, x.title, x.titleEn, x.group, x.sum].some(function (v) {
      return norm(v).indexOf(t) >= 0;
    });
  }
  function order(a, b) {
    if (sortBy === "price") return a.price - b.price || (a.id < b.id ? -1 : 1);
    if (sortBy === "priceD") return b.price - a.price || (a.id < b.id ? -1 : 1);
    if (sortBy === "items") return b.nPro - a.nPro;
    return 0;
  }
  $("q").addEventListener("input", function () {
    term = this.value.trim();
    draw();
  });
  $("sort").addEventListener("change", function () {
    sortBy = this.value;
    draw();
  });
  sh.forEach(function (x) {
    if (x.group && groups.indexOf(x.group) < 0) groups.push(x.group);
  });
  var ready = sh.filter(function (x) {
    return x.ok === true;
  }).length;
  var nSell = sh.filter(B.canSell).length;
  $("list-lead").textContent = sh.length + " ใบ · " + (nSell === sh.length ? "เปิดขายทุกใบ" : nSell
    ? "เปิดขาย " + nSell + " ใบ" : "ยังไม่เปิดขาย") + " · ฉบับฟรีดาวน์โหลดได้ " + ready + " ใบ 1 ภาษา"
    + (ready < sh.length ? " · ที่เหลือกำลังตรวจรายการ" : "") + " · กดชื่อใบเพื่อดูรายละเอียด";
  // ราคาแสดงทุกใบ · ปุ่มใส่ตะกร้ามีเฉพาะรายการที่เปิดขายแล้ว (ตรวจรายการแล้ว + เปิดขาย + เปิดรับชำระ) · ชุดรวมบอกส่วนที่ถูกกว่าซื้อแยก
  // 26 พ.ย. 2026: ป้าย "ถูกกว่าซื้อแยก" อยู่บรรทัดของตัวเอง ราคากับปุ่มจึงอยู่แถวเดียวกันเสมอ แม้ราคา 4 หลัก · noSave = การ์ดที่บอกส่วนต่างไว้แล้ว
  function buy(x, noSave) {
    var ed = B.defEd(x), many = B.langsOf(x).length > 1; // ราคาบนการ์ด = ฉบับ 1 ภาษา (ถูกที่สุด) · ฉบับ 2 ภาษาราคาสูงกว่า
    var pr = +x.price > 0 ? '<span class="price">' + (many ? '<small class="from">เริ่มต้น</small> ' : "")
      + B.baht(B.memberPrice(x.price))
      + "</span>" : "", sv = B.cart.saving(x.id + (ed ? "." + ed : ""));
    var save = sv > 0 && !noSave ? '<span style="flex:1 0 100%"><span class="pill ok">ถูกกว่าซื้อแยก '
      + B.baht(sv)
      + "</span></span>" : "";
    return B.canSell(x) ? save + pr + '<button class="b pri sm" type="button" data-add="' + esc(x.id)
      + '">ใส่ตะกร้า</button>' : save + pr + '<span class="pill">' + (B.reviewed(x) ? "เปิดขายเร็ว ๆ นี้" : "กำลังตรวจรายการ")
      + "</span>";
  }
  function relabel() {
    try {
      window.dispatchEvent(new Event("build-cart"));
    } catch (e) {}
  }
  function pLink(id) {
    return B.itemHref(id);
  } // หน้าสินค้ารายใบ (24 ต.ค. 2026) · 27 Nov 2026: the address comes from BUILD.itemHref (the page file of the item)
  /* 7 Dec 2026 (SL-02 / D9 option C): every card shows a picture of its job (the one map page/jobpics.js, made by
     tools_v10\gen_job_pics.ps1) and a link to the real first page (the small SAMPLE picture sheets/thumb/<id>.jpg).
     The full first page stays on the product page only. The pictures come from the site root, also when this page is a copy in _dev. */
  var ROOT = (document.currentScript && document.currentScript.src || "").replace(/[?#].*$/, "").replace(/page\/[^\/]*$/,
    ""), JP = window.BUILD_JOBPIC || null;
  function imgOf(p) {
    return '<img src="' + esc(ROOT + p.src) + '" alt="' + esc(p.alt) + '" width="240" height="170" loading="lazy" decoding="async">';
  }
  function jobStrip(ids, n) { // up to n different job pictures of a list of sheets (11 Dec 2026: the one copy is JP.strip)
    var out = JP && JP.strip ? JP.strip(ids, n) : [];
    return out.length ? '<span class="pics">' + out.map(imgOf).join("") + "</span>" : "";
  }
  function packPics(x, n) { // an audience pack has its own picture, a job set shows the pictures of its sheets
    var p = JP && JP.forItem(x.id);
    if (p) return '<span class="pics">' + imgOf(p) + "</span>";
    return JP ? jobStrip(x.items, n) : (B.pics ? B.pics(x, n) : "");
  }
  function firstPage(x) { // the small picture of the real first page (gen_sheet_thumbs.ps1), only for a checked sheet
    return x.ok === true && /^sheets\/img\/[\w\-]+\.png$/.test(x.img || "") ? ROOT + x.img.replace("sheets/img/",
      "sheets/thumb/").replace(/\.png$/, ".jpg") : "";
  }
  if (!JP) { // sheets.html does not load the map yet: load it here, then draw the cards again
    var jps = document.createElement("script");
    jps.src = ROOT + "page/jobpics.js";
    jps.onload = function () {
      JP = window.BUILD_JOBPIC || null;
      if (JP) {
        draw();
        drawPacks();
        reland(); // 11 Dec 2026 (SL2 review): the pack cards grew, so a search from another page jumps to the results again
      }
    };
    document.head.appendChild(jps);
  }
  /* 11 Dec 2026 (owner order, previews): the card picture is a real page, the top of page 1 of the FREE edition (header and
     the first items, faded, with SAMPLE): sheets/peek/<id>.jpg 480x340 and <id>@1x.jpg 240x170, made by
     tools_v10\gen_sheet_peek.ps1. A page in another language shows the English free page (<id>_EN). The job picture is a
     small badge on it (hidden on a phone). Only for a checked sheet, as the first-page link. */
  function uiTh() {
    var l = document.documentElement.getAttribute("data-lang");
    try {
      l = l || localStorage.getItem("build_lang");
    } catch (e) {}
      return !l || l === "th";
  }
  function peekOf(x) {
    if (x.ok !== true || !/^sheets\/img\/[\w\-]+\.png$/.test(x.img || "")) return "";
    var th = uiTh(), base = ROOT + "sheets/peek/" + x.id + (th ? "" : "_EN"), alt = th ? "ตัวอย่างบางส่วนของหน้าแรก ใบตรวจ "
      + B.code(x) + " " + x.title + " ฉบับฟรี (มีลายน้ำ SAMPLE)" : "Part of page 1 of check sheet "
      + B.code(x) + " "
      + (x.titleEn || x.title) + ", free edition (SAMPLE watermark)";
    return '<img class="sh-peek" src="' + esc(base + ".jpg") + '" srcset="' + esc(base + "@1x.jpg")
      + " 240w, "
      + esc(base
        + ".jpg") + ' 480w" sizes="(max-width:640px) 96px, 340px" alt="' + esc(alt)
      + '" width="240" height="170" loading="lazy" decoding="async">';
  }
  function card(x) { // 11 Dec 2026 (SL2 review): the picture link is hidden from screen readers, the title link goes to the same page
    var pic = JP && JP.forItem(x.id), fp = firstPage(x), pk = peekOf(x);
    return '<article class="card sh"><div class="tx">' + (pk ? '<a class="jp pkl" href="' + esc(pLink(x.id))
      + '" tabindex="-1" aria-hidden="true">' + pk + (pic ? '<img class="jb" src="' + esc(ROOT + pic.src)
        + '" alt="" width="56" height="40" decoding="async">' : "") + "</a>" : pic ? '<a class="jp" href="'
      + esc(pLink(x.id)) + '" tabindex="-1" aria-hidden="true"><span class="pics">' + imgOf(pic) + "</span></a>" : "")
      + (fp ? '<a class="note fp" href="'
        + esc(fp) + '" data-first="' + esc(x.id) + '">ดูตัวอย่างหน้าแรก ›</a>' : '<small class="note">ตัวอย่างจะแสดงเมื่อตรวจรายการเสร็จ</small>')
      + '<span class="code">' + "<span>" + esc(B.code(x)) + "</span> · <span>" + esc(x.group)
      + '</span></span><h3><a href="'
      + esc(pLink(x.id)) + '" style="color:inherit;text-decoration:none">' + esc(x.title) + "</a></h3>"
      + (x.titleEn ? '<p lang="en" style="color:var(--mute);font-size:14px;margin-top:-4px">' + esc(x.titleEn)
        + "</p>" : "") + "<p>" + esc(x.sum) + '</p><div class="two"><div class="ver"><b>ฉบับฟรี</b><small>'
      + esc(x.nFree) + " จุดสำคัญ · " + (+x.freePages || 1) + " หน้า · 1 ภาษา</small>" + (x.ok === true
        ? '<span class="fl3"><a class="b line sm" data-noi18n="1" lang="th" href="' + esc(x.free)
        + '" download>ไทย</a><a class="b line sm" data-noi18n="1" lang="en" href="' + esc(B.freeEN(x))
        + '" download>English</a><a class="b line sm" href="doc.html' + (q ? q + "&" : "?") + "item="
        + encodeURIComponent(x.id) + '" data-full="1">ภาษาอื่น</a></span>' : '<span class="pill gray">กำลังตรวจรายการ</span>')
      + '</div><div class="ver pro"><b>ฉบับมืออาชีพ</b><small>' + esc(x.nPro) + " ข้อ · จุด H "
      + esc(x.nHold) + " จุด" + (x.pages ? " · " + esc(x.pages) + " หน้า" : "") + "</small>" // 26 พ.ย. 2026: ไม่แสดงวันที่ฉบับก่อนซื้อ (คำสั่งเจ้าของ)
      + buy(x) + '<a class="note" style="margin:0" href="' + esc(pLink(x.id)) + '">ดูรายละเอียด แบบสิทธิ์ และมาตรฐานอ้างอิง ›</a></div></div></div></article>';
  }
  /* 29 Nov 2026 (owner: too much text on a phone): on a phone the whole list shows as work groups that open and close.
     A search, a chosen group or another order shows the sheets in one list, as on a wide screen. */
  var PHONE = window.matchMedia ? window.matchMedia("(max-width:600px)") : { matches: false }, openG = {};
  function topics() { // the knowledge topics that match the words
    var box = $("kfind"), was = term;
    if (!box || !B.findBox) return;
    if (B.findNorm(term).length < 2) {
      box.hidden = true;
      return;
    }
    B.findLoad(function () {
      if (was !== term) return;
      box.innerHTML = B.findBox(term);
      box.hidden = !box.innerHTML;
    });
  }
  function draw() {
    topics();
    var list = sh.filter(function (x) {
      return (cur === "ทั้งหมด" || x.group === cur) && hit(x);
    }).slice().sort(order), byGroup = PHONE.matches && cur === "ทั้งหมด" && !term && sortBy === "code";
    $("cards").classList.toggle("bygroup", byGroup);
    $("chips").hidden = byGroup;
    $("cards").innerHTML = byGroup ? groups.map(function (g) {
      var of = list.filter(function (x) {
        return x.group === g;
      });
      return of.length ? '<details class="shg" data-g="' + esc(g) + '"' + (openG[g] ? " open" : "")
        + "><summary><b>"
        + esc(g) + "</b><span><span>" + of.length + "</span> <span>ใบ</span></span></summary>" + of.map(card).join("")
        + "</details>" : "";
    }).join("") : list.map(card).join("") || '<p class="note">' + (term ? '<span>ไม่พบใบตรวจงานที่ตรงกับคำค้นนี้</span> <b data-noi18n="1">“'
      + esc(term) + '”</b> · <span>ลองคำอื่น หรือเลือกกลุ่ม ทั้งหมด</span>' : "ยังไม่มีใบตรวจงานในกลุ่มนี้")
      + "</p>";
    relabel();
  }
  if (PHONE.addEventListener) PHONE.addEventListener("change", draw);
  $("cards").addEventListener("toggle", function (ev) {
    var g = ev.target.getAttribute("data-g");
    if (g) openG[g] = ev.target.open;
  }, true);
  $("chips").innerHTML = ["ทั้งหมด"].concat(groups).map(function (g) {
    return '<button class="chip" type="button" data-v="' + esc(g) + '" aria-pressed="' + (g === cur)
      + '">' + esc(g) + "</button>";
  }).join("");
  $("chips").addEventListener("click", function (ev) {
    var b = ev.target.closest(".chip");
    if (!b) return;
    cur = b.getAttribute("data-v") || b.textContent;
    [].forEach.call($("chips").children, function (c) {
      c.setAttribute("aria-pressed", String(c === b));
    });
    draw();
  });
  try { // 29 Nov 2026: the search box of the home page sends its words here
    term = (new URLSearchParams(location.search).get("q") || "").trim().slice(0, 60);
  } catch (e) {}
    draw();
  /* 6 Dec 2026 (S3) R3-11: a search from another page (sheets.html?q=...) lands on the results. Before, scrollIntoView ran
     while the page was still loading and the smooth scroll of the site stopped at the top. Now the jump waits for the
     page load, is instant, keeps the search box under the fixed menu bar, and runs once more if the layout moved
     (pictures, fonts, translation), unless the user has scrolled already. */
  function toResults() {
    var t = $("q").closest(".tools2") || $("list"), h = $("hdr"), off = 8, root = document.documentElement,
      was;
    if (h && /sticky|fixed/.test(getComputedStyle(h).position)) off += h.getBoundingClientRect().height;
    was = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top + window.pageYOffset - off));
    root.style.scrollBehavior = was;
  }
  if (term) {
    $("q").value = term;
    var moved = false, mark = function () {
      moved = true;
    };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (e) {
      window.addEventListener(e, mark, { once: true, passive: true });
    });
    var go = function () {
      if (moved) return;
      toResults();
      setTimeout(function () {
        if (!moved) toResults();
      }, 500);
    };
    if (document.readyState === "complete") setTimeout(go, 0);
    else window.addEventListener("load", go);
  }
  function reland() { // 11 Dec 2026 (SL2 review): after a late redraw, once the page has loaded and the user has not scrolled
    if (term && moved === false && document.readyState === "complete") toResults();
  }
  // แพ็กเกจตามกลุ่มผู้ใช้ (สภา 30 ต.ค. 2026): พูดภาษาคนซื้อ ไม่ใช่ภาษางานช่าง · ส่วนต่างคำนวณจริงจากราคารายใบ
  var packs = B.bundles.filter(function (x) {
    return x.aud && x.aud !== "job";
  }), AUD = { home: "บ้านและคอนโด", building: "อาคาร", factory: "โรงงาน" };
  function saveOf(x) {
    var sum = x.items.reduce(function (t, id) {
      var s = B.find(id);
      return t + (s ? B.memberPrice(s.price) : 0);
    }, 0);
    return Math.max(0, sum - B.memberPrice(x.price));
  }
  function drawPacks() { // 7 Dec 2026 (SL-01): drawn again when the job pictures arrive
    $("packcards").innerHTML = packs.map(function (x) {
      return '<div class="card pad pack">' + packPics(x, 3) + '<span class="code">'
        + esc(AUD[x.aud] || "") + " · " + x.items.length + ' ใบ</span><h3 style="margin:0;font-size:19px;color:#0E1E3A;font-family:inherit"><a href="'
        + esc(pLink(x.id)) + '" style="color:inherit;text-decoration:none">' + esc(x.title) + '</a></h3><p style="margin:0;font-weight:600;font-size:15px;color:#344054">'
        + esc(x.who || "") + '</p><p style="margin:0;font-size:15px">' + esc(x.text) + '</p><p class="note" style="margin:0">ถูกกว่าซื้อแยก '
        + B.baht(saveOf(x)) + ' · <a href="' + esc(pLink(x.id)) + '">ดูว่ามีใบอะไรบ้าง ›</a></p><div class="sum" style="margin:auto 0 0">'
        + buy(x, true) + "</div></div>";
    }).join("");
    if (!packs.length) $("packs").hidden = true;
    $("bundles").innerHTML = B.bundles.filter(function (x) {
      return !x.aud || x.aud === "job";
    }).map(function (x) {
      // 26 พ.ย. 2026: บอกชื่องาน ไม่ใช่รหัสใบ · แสดง 4 ชื่อแรก ที่เหลือบอกเป็นจำนวน (แบบเดียวกับหน้าสินค้า)
      // หน้าภาษาอื่นแสดงรหัสใบตามเดิม เพราะชื่องานที่ต่อกันเป็นข้อความเดียว ระบบแปลหาไม่เจอ
      var thUi = true;
      try {
        thUi = (localStorage.getItem("build_lang") || "th") === "th";
      } catch (e) {}
        var nm = x.items.map(function (id) {
          var s = B.find(id);
          return s ? (thUi ? s.title : s.id) : id;
        }), names = thUi ? nm.slice(0, 4).join(" · ") + (nm.length > 4 ? " และอีก " + (nm.length - 4)
          + " ใบ" : "")
        : nm.join(" · ");
      return '<div class="card pad pack">' + packPics(x, 3) + '<span class="code">'
        + "<span>" + esc(B.code(x)) + "</span> · <span>" + x.items.length + ' ใบ</span></span><h3 style="margin:2px 0 4px;font-size:19px;color:#0E1E3A;font-family:inherit"><a href="'
        + esc(pLink(x.id)) + '" style="color:inherit;text-decoration:none">' + esc(x.title) + '</a></h3><p style="margin:0 0 4px;font-size:15.5px">'
        + esc(x.text) + '</p><p class="note" style="margin:0 0 12px">' + esc(names) + ' · <a href="'
        + esc(pLink(x.id))
        + '">ดูรายละเอียดชุด ›</a></p><div class="sum" style="margin:0">' + buy(x) + "</div></div>";
    }).join("");
    relabel();
  }
  drawPacks();
  if (!B.bundles.length) $("bundle").hidden = true;
  /* 7 Dec 2026 (SL-02 / D9): the link "ดูตัวอย่างหน้าแรก" opens the small first-page picture in a dialog on this page.
     Without dialog support, or with Ctrl, Shift or the middle button, the link opens the picture itself. Esc and ปิด close it,
     and the focus goes back to the link. */
  var dlg = null, dlgFrom = null;
  function firstOpen(a) {
    var x = B.find(a.getAttribute("data-first") || "");
    if (!x || typeof document.createElement("dialog").showModal !== "function") return false;
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "firstpage";
      dlg.className = "fpdlg";
      dlg.setAttribute("aria-labelledby", "firstpage-h");
      document.body.appendChild(dlg);
      dlg.addEventListener("click", function (ev) { // 11 Dec 2026 (SL2 review): the padding is on the inner .fpin, so only the backdrop is the dialog itself
        if (ev.target === dlg || ev.target.closest("[data-close]")) dlg.close();
      });
      dlg.addEventListener("close", function () {
        /* 11 Dec 2026 (W3 browser fix): the cards are drawn again when the job pictures arrive, so the link that opened
           the box may be gone: the focus then goes to the link of the same sheet in the new cards */
        var to = dlgFrom && (document.contains(dlgFrom) ? dlgFrom : document.querySelector('#cards a[data-first="'
          + String(dlgFrom.getAttribute("data-first") || "").replace(/[^\w\-]/g, "") + '"]'));
        if (to) {
          var g = to.closest && to.closest("details"); // a link in a closed group cannot take the focus (phone layout)
          if (g && !g.open) g.open = true;
          to.focus();
        }
        dlgFrom = null;
      });
    }
    dlgFrom = a;
    dlg.innerHTML = '<div class="fpin"><h2 id="firstpage-h"><span>' + esc(B.code(x)) + "</span> <span>"
      + esc(x.title)
      + '</span></h2><img src="'
      + esc(a.getAttribute("href")) + '" alt="ตัวอย่างหน้าแรกของ ' + esc(x.id) + " " + esc(x.title)
      + ' ฉบับมืออาชีพ" width="300" height="424"><p class="note">ตัวอย่างหน้าแรกของฉบับมืออาชีพ (มีคำว่า SAMPLE และตัดท้ายหน้า) · ไฟล์ที่ได้ไม่มีคำว่า SAMPLE</p><p class="row"><a class="b pri sm" href="'
      + esc(pLink(x.id)) + '">ดูรายละเอียด แบบสิทธิ์ และมาตรฐานอ้างอิง ›</a> <button class="b line sm" type="button" data-close="1">ปิด</button></p></div>';
    dlg.showModal();
    var cb = dlg.querySelector("[data-close]");
    if (cb) cb.focus();
    return true;
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[data-first]");
    if (!a || ev.button > 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    if (firstOpen(a)) ev.preventDefault();
  });
  $("perks").innerHTML = (B.M.perks || []).map(function (p) {
    return "<li>" + esc(p) + "</li>";
  }).join("");
  if (B.M.on === false) $("member").hidden = true;
  var nx = S.sheetsNext || [];
  if (nx.length) {
    $("next").hidden = false;
    $("nextlist").innerHTML = nx.map(function (p) {
      return "<li>" + esc(p) + "</li>";
    }).join("");
  }
  var f02 = B.find("F-02");
  if (f02 && f02.ok === true) $("how-guide").hidden = false;
  if (B.P.transfer === false) { // 27 Nov 2026: the transfer channel is hidden, so the steps name only the ways a buyer can use now · 11 Dec 2026: card only, no PromptPay or slip
    $("how-pay").textContent = "เปิดตะกร้า ตรวจรายการ แล้วกด ชำระเงิน · เข้าสู่ระบบหรือสมัครสมาชิก (ฟรี) · ชำระด้วยบัตรเครดิตหรือเดบิต · ระบบส่งอีเมลทุกขั้น และมีลิงก์ติดตามสถานะ";
    $("how-wait").textContent = "ชำระแล้ว ระบบเปิดเอกสารให้ใช้ทันที";
  } else if (B.P.hours) $("how-wait").textContent = "ร้านตรวจยอดเข้าบัญชีภายใน " + B.P.hours + " ชั่วโมง แล้วเปิดสิทธิ์ให้ดาวน์โหลด (ชำระออนไลน์ เปิดได้ทันที)";
  // 2 พ.ย. 2026: ลูกค้าภาษาอื่นเห็นว่ามาตรฐานตามประเทศของตน มีข้อมูลแล้วกี่ใบ
  (function () {
    var lg = "th";
    try {
      lg = localStorage.getItem("build_lang") || "th";
    } catch (e) {} if (lg === "th" || (window.REGION && window.REGION.scope3 && window.REGION.scope3())) return; // launch scope 3ed has the Thai edition only
    var load = function (u, cb) {
      var s = document.createElement("script");
      s.src = u;
      s.onload = cb;
      document.head.appendChild(s);
    };
    load("doc-cov.js", function () {
      load("doc-law.js", function () {
        var cc = (window.LANG_CC || {})[lg], bar = $("ccBar");
        if (!cc || !bar) return;
        var cov = ((window.DOCCOV || {}).cc || {})[cc] || {}, n = Object.keys(cov).filter(function (k) {
          return cov[k] > 0;
        }).length, all = B.sheets.filter(function (x) {
          return /^[FT]-/.test(x.id);
        }).length, name = cc;
        try {
          name = new Intl.DisplayNames([lg], { type: "region", style: "short" }).of(cc);
        } catch (e) {}
          bar.innerHTML = '<b data-noi18n="1">' + esc(name) + ": </b><span>มีค่าที่ตรวจแล้ว " + n + " ใบ จาก "
          + all + ' ใบ ใบอื่นเปิดฟอร์มได้ และกรอกค่าตามข้อกำหนดโครงการ</span> <a href="doc.html">เปิดฟอร์มตามมาตรฐานของประเทศคุณ</a>';
        bar.hidden = false;
      });
    });
  })();
})();
