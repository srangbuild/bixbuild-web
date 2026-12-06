/* packages.js (28 Nov 2026, 28c): packages and prices. Prices come from data.js (sheets, bundles, plans, biz).
   Buying a plan uses the same cart as every other item. Company and agency packages go to the quote request form. */
(function () {
  "use strict";
  var B = window.BUILD, S = window.SITE || {}, $ = function (id) {
    return document.getElementById(id);
  }, esc = B.esc, baht = B.baht, biz = S.biz || {};
  var yr = $("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());
  function minMax(list) {
    var p = list.map(function (x) {
      return B.memberPrice(+x.price || 0);
    }).filter(function (n) {
      return n > 0;
    });
    return p.length ? [Math.min.apply(null, p), Math.max.apply(null, p)] : [0, 0];
  }
  function cell(k, html) {
    [].forEach.call(document.querySelectorAll('[data-p="' + k + '"]'), function (td) {
      td.innerHTML = html;
    });
  }
  var sells = B.sheets.filter(function (x) {
    return B.canSell(x);
  }), packs = B.bundles.filter(function (x) {
    return B.canSell(x);
  }), plan = (B.plans || [])[0] || null, sm = minMax(sells), pm = minMax(packs);
  cell("sheet", sm[0] ? esc(baht(sm[0])) : "–");
  cell("sheet2", sm[0] ? "<span>ใบละ</span> " + esc(baht(sm[0])) + "–" + esc(baht(sm[1])) : "–");
  cell("pack", pm[0] ? "<span>ชุดละ</span> " + esc(baht(pm[0])) + "–" + esc(baht(pm[1])) : "–");
  var planOn = !!(plan && B.canSell(plan));
  cell("plan", planOn ? esc(baht(B.memberPrice(plan.price))) + " <span>ต่อปี</span>" : "<span>ยังไม่เปิดขาย</span>");
  var b2b = Array.isArray(biz.b2b) ? biz.b2b : [], b2g = Array.isArray(biz.b2g) ? biz.b2g : [];
  cell("b2b", b2b.length ? "<span>เริ่ม</span> " + esc(baht(b2b[0].price)) + " <span>ต่อปี</span>" : "<span>ขอใบเสนอราคา</span>");
  cell("b2g", b2g.length ? "<span>เริ่ม</span> " + esc(baht(b2g[0].price)) + " <span>ต่อปี</span>" : "<span>ขอใบเสนอราคา</span>");

  // personal yearly plan
  if (B.pics && $("plan-pics")) $("plan-pics").innerHTML = B.pics({
    items: B.sheets.map(function (x) {
      return x.id;
    })
  }, 5);
  $("plan-n").textContent = String(B.planSheets ? B.planSheets().length : B.sheets.length);
  $("plan-price").textContent = plan ? baht(B.memberPrice(plan.price)) : "–";
  var buy = $("plan-buy"), msg = $("plan-msg");
  if (!planOn) {
    buy.disabled = true;
    msg.textContent = "ยังไม่เปิดขาย";
  }
  buy.addEventListener("click", function () {
    if (!planOn) return;
    var err = B.cart.add(plan.id);
    if (err) {
      msg.textContent = err;
      return;
    }
    location.href = "cart.html" + (B.preview || "");
  });

  /* 30 Nov 2026 (owner: easy to understand): one choice opens one plan; the price follows the number of users */
  function seat(box) {
    var k = box.getAttribute("data-kind"), list = k === "b2b" ? b2b : b2g, inp = box.querySelector("input"),
      kind = k === "b2b"
      ? "สิทธิ์ใช้งานสำหรับบริษัท (หลายผู้ใช้)" : "จัดซื้อสำหรับหน่วยงานรัฐ";
    function set() {
      var n = Math.max(5, Math.min(500, Math.floor(+inp.value || 5))), sum = B.seatPrice ? B.seatPrice(list,
        n) : 0;
      box.querySelector("output").textContent = String(n);
      box.querySelector(".pk-sum b").textContent = sum ? baht(sum) : "–";
      box.querySelector(".pk-sum i").textContent = sum ? baht(Math.round(sum / n)) : "–";
      box.querySelector("a").href = "request.html?kind=" + encodeURIComponent(kind) + "&seats=" + n;
    }
    inp.addEventListener("input", set);
    box.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-n]");
      if (!b) return;
      inp.value = b.getAttribute("data-n");
      set();
    });
    set();
  }
  [].forEach.call(document.querySelectorAll(".pk-seat"), seat);
  var panes = [].slice.call(document.querySelectorAll(".pk-pane")), cards = [].slice.call(document.querySelectorAll(".pk-who a"));
  function show(id, go) {
    if (!panes.some(function (p) {
      return p.id === id;
    })) return;
    panes.forEach(function (p) {
      p.hidden = p.id !== id;
    });
    cards.forEach(function (c) {
      c.setAttribute("aria-selected", String(c.getAttribute("href") === "#" + id));
    });
    if (go) $(id).scrollIntoView({ block: "start" });
  }
  cards.forEach(function (c) {
    c.addEventListener("click", function (ev) {
      ev.preventDefault();
      var id = c.getAttribute("href").slice(1);
      history.replaceState(null, "", "#" + id);
      show(id, true);
    });
  });
  window.addEventListener("hashchange", function () {
    show(location.hash.slice(1), true);
  });
  var first = location.hash.slice(1);
  show(panes.some(function (p) {
    return p.id === first;
  }) ? first : "one", !!first);
})();
