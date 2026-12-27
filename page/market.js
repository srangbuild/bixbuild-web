(function () {
  "use strict";
  var B = window.BUILD, esc = B.esc, q = B.preview;
  var $ = function (id) {
    return document.getElementById(id);
  };
  $("yr").textContent = new Date().getFullYear();
  if (B.demo) $("demo").hidden = false;
  if (q) [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.href = a.getAttribute("href") + q;
  });
  // 11 Dec 2026: an old cached market.html has no search, sort or count elements; the page then works without them
  var $$ = function (id) {
    return $(id) || {
      hidden: true,
      value: "",
      addEventListener: function () {},
      focus: function () {}
    };
  };
  var pLink = function (id) {
    return B.itemHref(id);
  };
  var DEL = {
    file: "ดาวน์โหลดได้ทันทีหลังชำระ",
    ship: "ส่งพัสดุ",
    manual: "ร้านส่งรายละเอียดทางอีเมล"
  };
  /* 11 Dec 2026 (07a wave 3, FIX-S09): categories, search and sort.
     - The list comes from the back end (marketList {s, cat, q, sort}): items on sale only, and the count of each category.
       s = one random id of this page load (8-40 letters and digits), kept in window.BUILD_SID. It only feeds the per-s
       cap of marketList. stat.js makes its own id (makeId) and does not read BUILD_SID, so the ev rows and the
       marketList requests of one visit do NOT share an id (market.html does not load stat.js either).
     - data.js gives the picture, summary, seller and the cart rule of each item (joined by id).
     - The page draws the data.js list at once ("quick"), then the answer of the back end ("server"). With no answer
       (offline, busy, an error) it draws the data.js list ("local") only when data.js knows every item the back end
       listed; else it keeps the cards of the back end and writes a retry note into #count ("kept"), and on a first load
       with an empty data.js it shows a retry line ("none"). #cards data-src and data-ask tell the tests which.
     - The two empty cards go into #mkempty (outside the 3-column grid #cards), so they take the full width.
     - #count is a polite live region: it is written only by the "server" and "local" draws and only when its text
       changes, so a screen reader does not hear it on every key press.
     - English (i18n.js matches whole text nodes): the lead and the count are ONE text node each, with the number inside
       (dictionary keys "ZV1Z รายการ · ร้านตรวจสินค้าและลิขสิทธิ์ก่อนวางขาย", "พบ ZV1Z รายการ", "พบ ZV1Z รายการ · แสดง ZV2Z รายการแรก").
       On each card "โดย", the delivery text and the format are their own text nodes; the seller name is data-noi18n.
     - The category list and the rule "no cat = from the kind" are the same as Code.gs MK_CATS and mkCat.
     - cat and sort stay in the address (?cat=…&sort=…) for a link to one category; the search text never goes there. */
  var CATS = ["sheets-forms", "calc-tools", "courses", "templates", "software", "other"];
  var CAT_TH = {
    "sheets-forms": "ใบตรวจและแบบฟอร์ม",
    "calc-tools": "เครื่องมือคำนวณ",
    courses: "คอร์สและคลิปสอน",
    templates: "เทมเพลตและไฟล์",
    software: "โปรแกรม",
    other: "อื่น ๆ"
  };
  var OF_KIND = {
    "โปรแกรม": "software",
    "เทมเพลตหรือไฟล์": "templates",
    "คอร์สหรือคลิปสอน": "courses"
  };
  var SORTS = ["new", "price-asc", "price-desc", "name"];
  var SID = (function () {
    var s = String(window.BUILD_SID || "");
    if (!/^[A-Za-z0-9]{8,40}$/.test(s)) s = window.BUILD_SID = B.rand(12);
    return s;
  })();
  // แสดงเฉพาะสินค้าที่ร้านตรวจแล้ว · ปุ่มใส่ตะกร้าเฉพาะสินค้าที่เปิดขาย
  // 21 Nov 2026 (owner order): items not on sale yet ("เร็ว ๆ นี้") show only in the admin preview (data.js list only)
  var ADM = !!(window.SITE_MODE && window.SITE_MODE.preview);
  var mine = B.market.filter(function (x) {
    return x.ok === true && x.hidden !== true && (ADM || B.canSell(x));
  }), byId = {};
  mine.forEach(function (x) {
    byId[String(x.id)] = x;
  });
  function catOf(x) {
    var c = String((x && x.cat) || "").trim().toLowerCase();
    return CATS.indexOf(c) >= 0 ? c : OF_KIND[String((x && x.kind) || "")] || "other";
  }
  var st = { cat: "", q: "", sort: "new" }, seq = 0, timer = 0, srv = -1;
  (function () {
    var c = /[?&]cat=([a-z-]+)/.exec(location.search), s = /[?&]sort=([a-z-]+)/.exec(location.search);
    if (c && CATS.indexOf(c[1]) >= 0) st.cat = c[1];
    if (s && SORTS.indexOf(s[1]) >= 0) st.sort = s[1];
  })();
  $$("msort").value = st.sort;
  function keepUrl() {
    try {
      var rest = location.search.replace(/^\?/, "").split("&").filter(function (p) {
        return p && !/^(cat|sort)=/.test(p);
      });
      if (st.cat) rest.push("cat=" + st.cat);
      if (st.sort !== "new") rest.push("sort=" + st.sort);
      history.replaceState(history.state, "", location.pathname + (rest.length ? "?" + rest.join("&") : "")
        + location.hash);
    } catch (e) {}
  }
  // the same filter and order as Code.gs mkFilter ('new' = the newest item number first)
  function localList() {
    var qq = st.q.toLowerCase(), all = mine.map(function (x) {
      return {
        id: String(x.id),
        title: String(x.title || ""),
        price: +x.price || 0,
        cat: catOf(x),
        kind: x.kind,
        delivery: x.delivery
      };
    });
    var hit = all.filter(function (x) {
      return (!st.cat || x.cat === st.cat) && (!qq || x.title.toLowerCase().indexOf(qq) >= 0 || x.id.toLowerCase()
        === qq);
    }).sort(function (x, y) {
      if (st.sort === "price-asc" || st.sort === "price-desc") {
        var d = x.price - y.price;
        if (d) return st.sort === "price-asc" ? d : -d;
      } else if (st.sort === "name") {
        var c = x.title.localeCompare(y.title, "th");
        if (c) return c;
      }
      return x.id < y.id ? 1 : x.id > y.id ? -1 : 0;
    });
    return {
      items: hit,
      total: hit.length,
      cats: CATS.map(function (c) {
        return {
          id: c,
          n: all.filter(function (x) {
            return x.cat === c;
          }).length
        };
      })
    };
  }
  function card(r) {
    var x = byId[String(r.id)] || null, cat = CATS.indexOf(r.cat) >= 0 ? r.cat : catOf(x || r),
      label = CAT_TH[cat],
      price = +r.price || (x ? +x.price : 0) || 0, href = pLink(String(r.id)), sell = !!x && B.canSell(x);
    return '<article class="card mk" data-id="' + esc(r.id) + '" data-cat="' + esc(cat) + '"><a class="im" href="'
      + esc(href) + '" tabindex="-1" aria-hidden="true">' + (x && x.img ? '<img src="' + esc(x.img)
        + '" alt="" loading="lazy">' : "<span>" + esc(label) + "</span>") + '</a><div class="tx"><span class="kind"><span>'
      + esc(label) + '</span> · <span data-noi18n="1">' + esc(r.id) + '</span></span><h3><a href="'
      + esc(href) + '">'
      + esc((x && x.title) || r.title) + "</a></h3>" + (x && x.seller
        ? '<span class="by"><span>โดย</span> <span data-noi18n="1">' + esc(x.seller) + "</span></span>" : "")
      + (x && x.sum ? "<p>" + esc(x.sum) + "</p>" : "") + '<span class="by"><span>' + esc(DEL[r.delivery
        || (x && x.delivery)] || DEL.manual) + "</span>" + (x && x.format ? ' · <span class="fmt">'
          + esc(x.format)
          + "</span>" : "")
      + '</span><div class="ft"><span class="price">' + (price > 0 ? esc(B.baht(B.memberPrice(price))) : "")
      + "</span>" + (sell ? '<button class="b pri sm" type="button" data-add="' + esc(r.id) + '">ใส่ตะกร้า</button>'
        : x ? '<span class="pill gray">เร็ว ๆ นี้</span>' : '<a class="b line sm" href="' + esc(href)
        + '">ดูรายละเอียด</a>') + "</div></div></article>";
  }
  function drawChips(cats, size) {
    var box = $("chips"), act = document.activeElement, had = act && box.contains(act) ? act.getAttribute("data-cat")
      : null;
    var list = [{ id: "", n: size }].concat((cats || []).filter(function (c) {
      return c && CATS.indexOf(c.id) >= 0 && (+c.n > 0 || c.id === st.cat);
    }));
    box.innerHTML = list.map(function (c) {
      return '<button class="chip" type="button" data-cat="' + esc(c.id) + '" aria-pressed="' + (c.id === st.cat)
        + '"><span>' + esc(c.id ? CAT_TH[c.id] : "ทั้งหมด") + '</span> <span class="n" data-noi18n="1">'
        + (+c.n || 0)
        + "</span></button>";
    }).join("");
    box.hidden = list.length < 3 && !st.cat;
    if (had !== null) [].forEach.call(box.children, function (b) {
      if (b.getAttribute("data-cat") === had) b.focus();
    });
  }
  var OPEN_CARD = '<div class="card pad empty2 mk-open"><h3 class="t">เปิดรับฝากขายแล้ว</h3><p class="note">ยังไม่มีสินค้าวางขาย · ผู้เขียนหนังสือ ผู้พัฒนาโปรแกรม และคนทำเทมเพลต ส่งใบสมัครได้เลย</p><p class="mk-cta chips"><a class="b pri" href="#apply">ส่งใบสมัครฝากขาย</a></p></div>',
    NONE_CARD = '<div class="card pad empty2 mk-none"><h3 class="t">ไม่พบสินค้าที่ตรงกับที่เลือก</h3><p class="note">ลองคำค้นอื่น หรือดูทุกหมวด</p><p class="mk-cta chips"><button class="b line sm" type="button" data-clear="1">ล้างตัวกรอง</button> <a class="b pri sm" href="#apply">ส่งใบสมัครฝากขาย</a></p></div>',
    RETRY_CARD = '<div class="card pad empty2 mk-retry"><p class="note">โหลดรายการสินค้าไม่สำเร็จ</p><p class="mk-cta chips"><button class="b line sm" type="button" data-retry="1">ลองอีกครั้ง</button></p></div>';
  /* 12 Dec 2026 (audit 3.7): while no consignment item is on sale, the page also shows up to 3 packs that the shop itself
     makes and sells. They are read at run time from data.js (B.bundles): on sale (B.canSell), not hidden, in data.js order.
     Each card has the same price as the sheets page (B.memberPrice of the card price, "เริ่มต้น" when the pack has more
     than one edition), the pack page link and the normal cart button (cart.js opens the settings dialog on data-add).
     No seller name, rating or sales number: these are the shop's own items, never shown as consignment items.
     The lead and the count stay empty, so the page never counts them as consignment items. */
  var SHOP_MAX = 3;
  var shopList = (B.bundles || []).filter(function (x) {
    return !!x && x.hidden !== true && !x.of && B.canSell(x);
  }).slice(0, SHOP_MAX), shopDrawn = false;
  function shopCard(x) {
    var href = pLink(x.id), many = B.langsOf(x).length > 1;
    return '<article class="card mk" data-id="' + esc(x.id) + '" data-shop="1"><div class="tx">'
      + (B.pics ? B.pics(x, 3) : "") + '<span class="kind"><span data-noi18n="1">' + esc(B.code(x))
      + "</span> · <span>" + x.items.length + ' ใบ</span></span><h3><a href="' + esc(href) + '">' + esc(x.title)
      + '</a></h3><span class="by"><span>ขายโดยร้าน BIXBUILD</span></span>' + (x.who ? "<p>" + esc(x.who)
        + "</p>"
        : "") + '<span class="by"><span>เปิดใช้ในระบบเอกสาร กรอก แล้วพิมพ์หรือบันทึกเป็น PDF ได้</span></span>'
      + '<span class="by"><a href="' + esc(href) + '">ดูรายละเอียดชุด ›</a></span><div class="ft"><span class="price">'
      + (many ? '<small class="from">เริ่มต้น</small> ' : "") + esc(B.baht(B.memberPrice(x.price)))
      + '</span><button class="b pri sm" type="button" data-add="' + esc(x.id) + '">ใส่ตะกร้า</button></div></div></article>';
  }
  // on = no consignment item to show (the open card or the retry line) · an old cached market.html has no #mkshop
  function putShop(on) {
    var box = $("mkshop"), grid = $("shopcards");
    if (!box || !grid) return;
    if (!on || !shopList.length) {
      box.hidden = true;
      return;
    }
    if (!shopDrawn) {
      grid.innerHTML = shopList.map(shopCard).join("");
      shopDrawn = true;
    }
    box.hidden = false;
    try {
      window.dispatchEvent(new Event("build-cart")); // cart.js marks the packs that are in the cart already
    } catch (e) {}
  }
  // the empty card goes into #mkempty, outside the grid · an old cached market.html has no #mkempty: then the card goes
  // into the grid and spans all columns (CSSOM, not a style attribute, so the strict CSP still holds)
  function putEmpty(html) {
    var box = $("mkempty");
    if (box) {
      box.innerHTML = html;
      box.hidden = !html;
    } else if (html) {
      var cards = $("cards");
      cards.innerHTML = html;
      if (cards.firstChild && cards.firstChild.style) cards.firstChild.style.gridColumn = "1 / -1";
    }
  }
  // the live region: never on a quick draw, never the same text again
  function putCount(text, src) {
    var el = $$("count");
    if (src === "quick" || el.textContent === text) return;
    el.textContent = text;
  }
  // r = {items, total, cats} · src = quick / server / local · my = the number of the request it answers
  function show(r, src, my) {
    var cards = $("cards"), size = 0, items = (r.items || []).filter(function (x) {
      return x && x.id;
    });
    (r.cats || []).forEach(function (c) {
      size += +(c && c.n) || 0;
    });
    cards.setAttribute("data-src", src);
    cards.setAttribute("data-ask", String(my));
    if (src === "server") srv = size;
    if (!size) {
      $("lead").textContent = "";
      $$("tools").hidden = true;
      $("chips").hidden = true;
      putCount("", src);
      cards.innerHTML = "";
      putEmpty(OPEN_CARD);
      putShop(true);
      return;
    }
    putShop(false);
    $("lead").textContent = size + " รายการ · ร้านตรวจสินค้าและลิขสิทธิ์ก่อนวางขาย";
    $$("tools").hidden = false;
    drawChips(r.cats, size);
    var total = +r.total || 0;
    putCount(st.cat || st.q ? (total > items.length ? "พบ " + total + " รายการ · แสดง " + items.length
      + " รายการแรก"
      : "พบ " + total + " รายการ") : "", src);
    cards.innerHTML = items.map(card).join("");
    putEmpty(items.length ? "" : NONE_CARD);
    try {
      window.dispatchEvent(new Event("build-cart"));
    } catch (e) {}
  }
  // the quick draw only when data.js knows every item the back end last listed (srv = that count, -1 = no answer yet):
  // with an older or empty data.js a quick draw would show a short list, or hide the search box while the visitor types.
  // A skipped quick draw still moves seq on, so an older answer that comes late is not drawn.
  function quick() {
    if (!ADM && srv > mine.length) {
      seq++;
      return;
    }
    show(localList(), ADM ? "local" : "quick", ++seq);
  }
  var retried = false; // true after the one automatic retry of a first load with no answer
  function ask() {
    clearTimeout(timer);
    if (ADM) return;
    var my = ++seq;
    B.call("marketList", { s: SID, cat: st.cat, q: st.q, sort: st.sort })
      .then(function (r) {
        if (my !== seq) return;
        if (!r || !Array.isArray(r.items) || !Array.isArray(r.cats)) throw new Error("bad answer");
        show(r, "server", my);
      })
      .catch(function () {
        if (my !== seq) return;
        // (review round 4) a refused or failed request (busy, the 35 s limit, no signal) after the back end already
        // listed more items than data.js knows: keep its cards, chips and the search box; only the count line says why
        if (srv > mine.length) return keep(my);
        // no answer yet and nothing in data.js: a retry line, not the "no items on sale" card
        if (srv < 0 && !mine.length) {
          $("cards").setAttribute("data-src", "none");
          $("cards").setAttribute("data-ask", String(my));
          // 24 Dec 2026 (R2-02): try once more without a click, then show the open card and the retry line below it
          if (!retried) {
            retried = true;
            timer = setTimeout(ask, 1500);
            return;
          }
          putEmpty(OPEN_CARD + RETRY_CARD);
          putShop(true);
          return;
        }
        show(localList(), "local", my); // data.js knows every item the back end listed (or the back end listed none)
      });
  }
  function keep(my) {
    var cards = $("cards");
    cards.setAttribute("data-src", "kept");
    cards.setAttribute("data-ask", String(my));
    putCount("โหลดรายการใหม่ไม่สำเร็จ · ลองอีกครั้งในอีกสักครู่", "kept");
  }
  $("chips").addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest("[data-cat]") : null;
    if (!b) return;
    var c = b.getAttribute("data-cat") || "";
    st.cat = CATS.indexOf(c) >= 0 ? c : "";
    keepUrl();
    quick();
    ask();
  });
  $$("mq").addEventListener("input", function () {
    var v = String($$("mq").value || "").trim().slice(0, 60);
    if (v === st.q) return;
    st.q = v;
    quick();
    clearTimeout(timer);
    timer = setTimeout(ask, 350);
  });
  $$("tools").addEventListener("submit", function (ev) {
    ev.preventDefault();
    st.q = String($$("mq").value || "").trim().slice(0, 60);
    quick();
    ask();
  });
  $$("msort").addEventListener("change", function () {
    var v = $$("msort").value;
    st.sort = SORTS.indexOf(v) >= 0 ? v : "new";
    keepUrl();
    quick();
    ask();
  });
  $("list").addEventListener("click", function (ev) { // the clear button sits in #mkempty (or #cards on an old page)
    var rb = ev.target.closest ? ev.target.closest("[data-retry]") : null;
    if (rb) { // the retry line of a first load with no answer
      putEmpty('<p class="note mk-wait">กำลังโหลด…</p>');
      retried = false;
      ask();
      return;
    }
    var b = ev.target.closest ? ev.target.closest("[data-clear]") : null;
    if (!b) return;
    st.cat = "";
    st.q = "";
    $$("mq").value = "";
    keepUrl();
    quick();
    ask();
    $$("mq").focus();
  });
  // first draw: the data.js list at once · with no item in data.js a short loading line instead of the "open" card,
  // because the back end may still list items (the open card comes only when the back end or data.js has none)
  if (ADM || mine.length) quick();
  else putEmpty('<p class="note mk-wait">กำลังโหลด…</p>');
  ask();

  // ใบสมัครฝากขาย → หลังบ้าน (action consign) · กันส่งซ้ำระหว่างรอ
  function say(t, bad) {
    var m = $("msg");
    m.hidden = !t;
    m.className = "msg " + (bad ? "bad" : "ok");
    m.textContent = t || "";
    if (t) m.scrollIntoView({ block: "nearest" });
  }
  var busy = false;
  // 24 Dec 2026 (P0-7): a field that people do not see. A program that fills every field fills it too, and nothing is sent.
  var trap = document.createElement("div");
  trap.className = "vh";
  trap.setAttribute("aria-hidden", "true");
  trap.innerHTML = '<label>เว้นช่องนี้ว่างไว้<input type="text" name="hp" tabindex="-1" autocomplete="off"></label>';
  $("f-cs").insertBefore(trap, $("f-cs").firstChild);
  $("f-cs").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (busy) return;
    var f = ev.target, v = function (n) {
      return String((f.elements[n] && f.elements[n].value) || "").trim();
    };
    if (!v("name") || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v("email"))) {
      say("กรอกชื่อและอีเมลให้ถูกต้อง", true);
      return;
    }
    if (!v("kind")) {
      say("เลือกประเภทสินค้า", true);
      return;
    }
    if (v("title").length < 3 || v("desc").length < 20) {
      say("กรอกชื่อสินค้า และรายละเอียดอย่างน้อย 20 ตัวอักษร", true);
      return;
    }
    if (v("url") && !/^https:\/\//.test(v("url"))) {
      say("ลิงก์ตัวอย่างต้องขึ้นต้นด้วย https://", true);
      return;
    }
    if (!f.elements.own.checked) {
      say("ยืนยันเรื่องลิขสิทธิ์และเงื่อนไขก่อนส่ง", true);
      return;
    }
    if (v("hp")) { // a browser can fill it by mistake: empty it, so a second press sends the form
      f.elements.hp.value = "";
      say("ส่งไม่สำเร็จ ลองใหม่อีกครั้ง", true);
      return;
    }
    busy = true;
    var btn = f.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "กำลังส่ง…";
    B.call("consign", {
      name: v("name"),
      email: v("email").toLowerCase(),
      contact: v("contact"),
      kind: v("kind"),
      cat: CATS.indexOf(v("cat")) >= 0 ? v("cat") : "",
      // 11 Dec 2026 (FIX-S09): empty = the shop takes it from the kind
      title: v("title"),
      desc: v("desc"),
      price: +v("price") || 0,
      url: v("url"),
      hp: "", // the back end may refuse a request that has text here
      own: true
    })
      .then(function (r) {
        f.reset();
        say(r.consign.mailed === false ? "ส่งใบสมัคร " + r.consign.id + " แล้ว · จดเลขใบสมัครนี้ไว้ ร้านตอบกลับทางอีเมลภายใน 3 วันทำการ · สมัครสมาชิกฟรีด้วยอีเมลเดียวกันนี้ เพื่อตอบรับส่วนแบ่งและดูยอดขาย"
          : "ส่งใบสมัคร " + r.consign.id + " แล้ว · ร้านส่งอีเมลยืนยันให้แล้ว และตอบกลับภายใน 3 วันทำการ · ดูสถานะได้ในหน้าสมาชิก เมนู ตลาด");
      })
      .catch(function (e) {
        say(e && e.message ? e.message : "ส่งไม่สำเร็จ ลองใหม่อีกครั้ง", true);
      })
      .then(function () {
        busy = false;
        btn.disabled = false;
        btn.textContent = "ส่งใบสมัคร";
      });
  });
})();
