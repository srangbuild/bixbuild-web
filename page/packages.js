/* packages.js (28 Nov 2026, 28c): packages and prices. Prices come from data.js (sheets, bundles, plans, biz).
   Buying a plan uses the same cart as every other item. Company and agency packages go to the quote request form. */
(function () {
  "use strict";
  var B = window.BUILD, S = window.SITE || {}, $ = function (id) {
    return document.getElementById(id);
  }, esc = B.esc, baht = B.baht, biz = S.biz || {};
  var yr = $("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());
  var panes = [].slice.call(document.querySelectorAll(".pk-pane")), cards = [].slice.call(document.querySelectorAll(".pk-who a"));
  /* 7 Dec 2026 (SL-04): the 4 cards are real tabs. Only the chosen tab is in the Tab order (tabindex 0, the rest -1);
     the arrow keys, Home and End move to a tab and open its pane; Enter or Space opens the focused tab.
     7 Dec 2026 (SL-04 review): the tabs are wired first, so an error in the price, plan or seat code below cannot leave
     them half-wired. The page has no typed tabindex: show() sets it. */
  function show(id, go) {
    if (!panes.some(function (p) {
      return p.id === id;
    })) return;
    panes.forEach(function (p) {
      p.hidden = p.id !== id;
    });
    cards.forEach(function (c) {
      var on = c.getAttribute("href") === "#" + id;
      c.setAttribute("aria-selected", String(on));
      c.setAttribute("tabindex", on ? "0" : "-1");
    });
    if (go) $(id).scrollIntoView({ block: "start" });
  }
  function pick(c, go) {
    var id = c.getAttribute("href").slice(1);
    history.replaceState(null, "", "#" + id);
    show(id, go);
  }
  cards.forEach(function (c, i) {
    c.addEventListener("click", function (ev) {
      ev.preventDefault();
      pick(c, true);
    });
    c.addEventListener("keydown", function (ev) {
      var k = ev.key, n = cards.length, to = -1;
      if (k === "ArrowRight" || k === "ArrowDown") to = (i + 1) % n;
      else if (k === "ArrowLeft" || k === "ArrowUp") to = (i - 1 + n) % n;
      else if (k === "Home") to = 0;
      else if (k === "End") to = n - 1;
      else if (k === " " || k === "Spacebar") {
        ev.preventDefault();
        pick(c, true);
        return;
      }
      if (to < 0) return;
      ev.preventDefault();
      cards[to].focus();
      pick(cards[to], false);
    });
  });
  window.addEventListener("hashchange", function () {
    show(location.hash.slice(1), true);
  });
  var first = location.hash.slice(1);
  show(panes.some(function (p) {
    return p.id === first;
  }) ? first : "one", !!first);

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
  }), plan = (B.plans || [])[0] || null, pm = minMax(packs);
  /* 7 Dec 2026 (SL-04 review / D10f): check sheets and test-record sheets (id T-) each show their own price, as the owner
     wrote it: "ใบตรวจงาน ฿99–149 · ใบบันทึกทดสอบ ฿59". Every number comes from data.js. */
  function span(list) {
    var m = minMax(list);
    return m[0] ? esc(baht(m[0])) + (m[1] > m[0] ? "–" + esc(baht(m[1])) : "") : "";
  }
  function isT(x) {
    return /^T-/.test(x.id);
  }
  var chk = span(sells.filter(function (x) {
    return !isT(x);
  })), tst = span(sells.filter(isT));
  function two(sep) {
    var p = [];
    if (chk) p.push("<span>ใบตรวจงาน</span> " + chk);
    if (tst) p.push("<span>ใบบันทึกทดสอบ</span> " + tst);
    return p.length ? p.join(sep) : "–";
  }
  cell("sheet", two("<br>"));
  cell("sheet2", two("<br>"));
  cell("pack", pm[0] ? "<span>ชุดละ</span> " + esc(baht(pm[0])) + "–" + esc(baht(pm[1])) : "–");
  var planOn = !!(plan && B.canSell(plan));
  cell("plan", planOn ? esc(baht(B.memberPrice(plan.price))) + " <span>ต่อปี</span>" : "<span>ยังไม่เปิดขาย</span>");
  var b2b = Array.isArray(biz.b2b) ? biz.b2b : [], b2g = Array.isArray(biz.b2g) ? biz.b2g : [],
    seatMin = Math.max(1, Math.floor(+biz.seatMin || 5)); // 7 Dec 2026 (SL-06): the smallest company plan comes from data.js
  cell("min", esc(seatMin + " คนขึ้นไป"));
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
      var n = Math.max(seatMin, Math.min(500, Math.floor(+inp.value || seatMin)));
      var sum = B.seatPrice ? B.seatPrice(list, n) : 0;
      box.querySelector("output").textContent = String(n);
      box.querySelector(".pk-sum b").textContent = sum ? baht(sum) : "–";
      box.querySelector(".pk-sum i").textContent = sum ? baht(Math.round(sum / n)) : "–";
      box.querySelector("a").href = "request.html?kind=" + encodeURIComponent(kind) + "&seats=" + n;
    }
    inp.min = String(seatMin);
    if ((+inp.max || 0) < seatMin) inp.max = String(seatMin);
    if ((+inp.value || 0) < seatMin) inp.value = String(seatMin);
    /* 7 Dec 2026 (SL-06 review): the first quick button is the smallest plan of data.js (seatMin); the other buttons at
       or under it are taken off */
    [].forEach.call(box.querySelectorAll("[data-n]"), function (b, i) {
      if (!i) {
        b.setAttribute("data-n", String(seatMin));
        if (b.firstChild && b.firstChild.nodeType === 3) b.firstChild.nodeValue = seatMin + " ";
      } else if (+b.getAttribute("data-n") <= seatMin) b.parentNode.removeChild(b);
    });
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
})();
