/* stat.js (11 Dec 2026, wave 3, owner D16): the shop's own visit counts, with no cookies.
   Sent to the back end (Code.gs action ev, which only adds to day counts):
   - the page file name (sheets, product, ...), and for the page view only the host of the page the visitor came from
     (www.google.com), never the full address;
   - an event name from a fixed list (NAMES, the same list as Code.gs EV_NAMES) and an item code (F-05).
   Never sent: who the visitor is (no member token, no e-mail, no account id), what was typed, the full address.
   Nothing is stored in the browser: s = a random id made for this page load only. It lives in memory and is gone when the
   page closes; the back end uses it only to limit requests and never stores it. No cookie is set or sent (credentials
   "omit"). Do Not Track or Global Privacy Control on = nothing is sent. The request is a beacon: fetch with keepalive
   (it still goes out when the page closes); navigator.sendBeacon is used only where fetch is missing, because
   sendBeacon cannot leave cookies out. A page opened on this computer (localhost) never sends to the live back end.
   Google Analytics 4 starts only after the visitor chose "ยอมรับสถิติด้วย" in the notice of extras.js (localStorage
   build_consent = "all"), only when data.js site.ga4 holds an id, never with Do Not Track or Global Privacy Control on,
   and only on a page whose CSP allows the Google script. stat.js always puts its own BUILD_GA in place and always
   starts GA4 with its own loader (an older copy set before stat.js is never called).
   Review fix (11 Dec 2026, wave 3b): GA4 is told the page address without the query (page_location = origin + path)
   and the page the visitor came from without the query (page_referrer = origin + path on this site, the origin only
   for another site). Some pages hold a key in the query (track.html?o=..&k=.., checkout.html?done=..), and a bare
   gtag config would send the full address and the full document.referrer to Google.
   Loaded once on every page by extras.js; doc.html and free.html do not load extras.js and load stat.js themselves.
   Another script reports an event with BXSTAT.ev(name, id). When stat.js may not be loaded yet it uses the queue
   (window.BXSTATQ = window.BXSTATQ || []).push({ e: name, id: id }): stat.js counts what is in the queue when it loads
   and every push after that. The event window "bx-stat" (detail { e, id }) is heard from the moment stat.js runs; an
   event sent before that is lost (the page has no listener yet), so a script that may run first uses the queue.
   An event that must count once per page load (a paid order shown again by a later check) carries a key:
   BXSTAT.once(key, name, id), BXSTAT.paid(orderId, itemId), or once in the queue item or detail. The key stays in memory
   and is never sent. A page shown again by a reload or by the back button never counts pay_ok or checkout_start again
   (the browser's navigation type, read in memory). A new tab that opens the result page again still counts: pay_ok is
   a count of result pages that showed a paid order, not a count of orders (the admin page says so).
   checkout_start counts only a checkout page opened with items in the cart, not the return from the payment page
   (?pay=) and not an order view (?done=). */
(function () {
  "use strict";
  if (window.BXSTAT) return;
  var NAMES = ["view", "item_view", "cart_add", "cart_remove", "checkout_start", "pay_ok", "search",
    "doc_open",
    "doc_print", "free_dl", "guide_click", "seller_view"];
  var API_RX = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
  // MAX_EV events and MAX_REQ requests in one page load (the back end takes 60 requests in 30 minutes from one s)
  var MAX_EV = 80, MAX_REQ = 40, BATCH = 10, WAIT_MS = 1500;
  var queue = [], timer = 0, nEv = 0, nReq = 0, once = {}, lastSearch = 0;
  var SID = makeId(), PAGE = pageName(), REF = refHost(), NAV = navType();
  // a page shown again (reload, back or forward button): the same result or checkout page is not a new step
  var AGAIN = NAV === "reload" || NAV === "back_forward", ONCE_PAGE = ["pay_ok", "checkout_start"];
  function navType() { // how this page load started: navigate, reload or back_forward (read only, kept in memory)
    var p = window.performance, o;
    try {
      o = p && p.getEntriesByType ? p.getEntriesByType("navigation")[0] : null;
      if (o && o.type) return String(o.type);
    } catch (e) {
      o = null;
    }
    o = p && p.navigation;
    return (o && ["navigate", "reload", "back_forward"][o.type]) || "navigate";
  }
  function makeId() {
    var abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", a = [], out = "", i;
    try {
      a = (window.crypto || window.msCrypto).getRandomValues(new Uint8Array(20));
    } catch (e) {
      for (i = 0; i < 20; i++) a[i] = Math.floor(Math.random() * 256);
    }
    for (i = 0; i < 20; i++) out += abc.charAt(a[i] % abc.length);
    return out;
  }
  function site() {
    return window.SITE || {};
  }
  function api() {
    var a = String((site().member || {}).api || "");
    return API_RX.test(a) && a.indexOf("/EMULATOR/") < 0 ? a : "";
  }
  function local() {
    return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  }
  function pageName() {
    var f = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (!/\.html$/.test(f)) f = "index.html";
    return f.replace(/\.html$/, "").slice(0, 80);
  }
  function refHost() { // the host only ("self" for this site), never the path or the query
    var r = String(document.referrer || ""), h = "";
    if (!r) return "";
    try {
      h = new URL(r).hostname.toLowerCase();
    } catch (e) {
      return "other";
    }
    if (!h) return "";
    return h === location.hostname.toLowerCase() ? "self" : h.slice(0, 120);
  }
  function query(k) {
    try {
      return new URLSearchParams(location.search).get(k) || "";
    } catch (e) {
      return "";
    }
  }
  // F-05, F-05.TH, F-05+U and f-05 all count as F-05 (the item, not the edition)
  function root(id) {
    var m = /^([A-Z]{1,2}-[A-Z0-9]{1,6})(?:\.[A-Z]{2})?(?:\+U)?$/.exec(String(id || "").toUpperCase().trim());
    return m ? m[1] : "";
  }
  function dnt() {
    var n = window.navigator || {};
    return n.doNotTrack === "1" || n.doNotTrack === "yes" || window.doNotTrack === "1" || n.msDoNotTrack === "1"
      || n.globalPrivacyControl === true;
  }
  // nothing is counted: Do Not Track or Global Privacy Control, a robot on the live site, the owner's draft preview
  function off() {
    var n = window.navigator || {};
    return dnt() || (!!api() && n.webdriver === true) || /[?&]preview=1/.test(location.search);
  }
  function consentAll() {
    try {
      return localStorage.getItem("build_consent") === "all";
    } catch (e) {
      return false;
    }
  }
  function gaId() {
    var g = String((site().site || {}).ga4 || "");
    return /^G-[A-Z0-9]{6,}$/.test(g) ? g : "";
  }
  // the CSP of the page allows the Google script (free.html and admin.html do not): never ask for a blocked script
  function cspGa() {
    var m = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    return !m || /googletagmanager\.com/.test(m.getAttribute("content") || "");
  }
  function gaOk() {
    return !!gaId() && consentAll() && !dnt() && cspGa();
  }
  function ev(e, id) {
    if (NAMES.indexOf(e) < 0 || off() || nEv >= MAX_EV || (AGAIN && ONCE_PAGE.indexOf(e) >= 0)) return false;
    var x = { e: e }, r = e === "view" ? "" : root(id);
    if (r) x.id = r;
    nEv++;
    queue.push(x);
    if (window.gtag && e !== "view" && gaOk()) {
      try {
        window.gtag("event", e, r ? { item_id: r } : {});
      } catch (e2) {}
    }
    if (queue.length >= BATCH) flush();
    else {
      clearTimeout(timer);
      timer = setTimeout(flush, WAIT_MS);
    }
    return true;
  }
  function send(text) {
    var url = api();
    // a page opened on this computer (localhost) never counts on the live back end: the owner's own tests and previews
    // would make the real figures wrong
    if (url && local()) return Promise.resolve(false);
    if (url) {
      // fetch with keepalive (the request still goes out when the page closes, like sendBeacon) and credentials
      // "omit": the browser sends no cookie. sendBeacon always sends cookies, so it is the fallback for old browsers only.
      if (window.fetch) return fetch(url, {
        method: "POST",
        body: text,
        keepalive: true,
        credentials: "omit",
        mode: "no-cors",
        cache: "no-store",
        referrerPolicy: "no-referrer"
      }).then(function () {
        return true;
      }, function () {
        return false;
      });
      try {
        return Promise.resolve(!!(navigator.sendBeacon && navigator.sendBeacon(url, text)));
      } catch (e) {
        return Promise.resolve(false);
      }
    }
    // test mode on this computer (no back end address in data.js): the back end copy that runs in this browser
    // (demo/gas_emu.js). Nothing leaves the computer. The real site never loads the copy for statistics.
    var B = window.BUILD;
    if (!local() || !B || !B.demo || typeof B.ensureEmu !== "function") return Promise.resolve(false);
    return B.ensureEmu().then(function () {
      return JSON.parse(window.doPost({ postData: { contents: text }, parameter: {} }).getContent());
    }).then(null, function () {
      return false;
    });
  }
  function flush() {
    clearTimeout(timer);
    timer = 0;
    var out = [];
    while (queue.length) {
      var list = queue.splice(0, BATCH);
      if (nReq >= MAX_REQ || off()) continue;
      nReq++;
      var body = { action: "ev", s: SID, p: PAGE, evs: list };
      if (REF) body.ref = REF;
      out.push(send(JSON.stringify(body)));
    }
    return Promise.all(out);
  }
  // one count per key in this page load (the key is kept in memory only and never sent)
  function onceEv(key, e, id) {
    key = String(key || "").slice(0, 100);
    if (!key || once[key]) return false;
    once[key] = 1;
    return ev(e, id);
  }
  // one event from another script: { e: name, id: item, once: key } (the queue or the event "bx-stat")
  function fromOther(d) {
    d = d && typeof d === "object" ? d : {};
    return d.once ? onceEv(d.once, String(d.e || ""), d.id) : ev(String(d.e || ""), d.id);
  }
  // a paid order shown on the page: pay_ok once per order (checkout.js shows the result again after each check)
  function paid(orderId, id) {
    var k = String(orderId || "").trim();
    return k ? onceEv("pay:" + k, "pay_ok", id) : false;
  }
  // the items in the cart (localStorage build_cart of app.js, read only): {F-05: 1}
  function cartRoots() {
    var a = [], o = {};
    try {
      a = JSON.parse(localStorage.getItem("build_cart") || "[]");
    } catch (e) {
      a = [];
    }
    (Array.isArray(a) ? a : []).forEach(function (id) {
      var r = root(id);
      if (r) o[r] = 1;
    });
    return o;
  }
  function start() {
    ev("view");
    var m = /^(?:en-)?(?:sheet|pack)-([a-z0-9-]+)$/.exec(PAGE);
    if (m) ev("item_view", m[1]);
    else if (PAGE === "product" && query("id")) ev("item_view", query("id"));
    var cartNow = cartRoots();
    // a start of payment = the checkout page with items in the cart. Not counted: the return from the payment page
    // (?pay=), an order shown again (?done=), an empty cart (after the order emptied it), a reload or the back button
    // (ev refuses checkout_start and pay_ok on a page shown again)
    if (PAGE === "checkout" && !query("pay") && !query("done") && Object.keys(cartNow).length) ev("checkout_start");
    if (PAGE === "doc" && query("item")) ev("doc_open", query("item"));
    if (PAGE === "market" && location.hash === "#apply") onceEv("seller", "seller_view");
    // app.js sends "build-cart" after every change of the cart in this tab. The checkout page empties the cart after an
    // order is made: that is not a removal by the buyer, so it is not counted there.
    window.addEventListener("build-cart", function () {
      var now = cartRoots();
      Object.keys(now).forEach(function (k) {
        if (!cartNow[k]) ev("cart_add", k);
      });
      if (PAGE !== "checkout") Object.keys(cartNow).forEach(function (k) {
        if (!now[k]) ev("cart_remove", k);
      });
      cartNow = now;
    });
    document.addEventListener("click", function (evt) {
      var a = evt.target && evt.target.closest ? evt.target.closest("a[href]") : null;
      if (!a) return;
      var h = a.getAttribute("href") || "", f = /_([FT]-[A-Za-z0-9]{1,6})_free(?:_EN)?\.pdf(?:$|[?#])/.exec(h);
      if (f) ev("free_dl", f[1]);
      else if (PAGE === "guide") {
        var g = /(?:^|\/)(?:en-)?(?:sheet|pack)-([A-Za-z0-9-]+)\.html|[?&]id=([A-Za-z0-9.+-]+)/.exec(h);
        if (g) ev("guide_click", g[1] || g[2]);
      }
      if (/(?:^|\/)market\.html[^#]*#apply$/.test(h)) onceEv("seller", "seller_view");
    }, true);
    // a search is counted, never its words (at most one in 5 seconds)
    document.addEventListener("change", function (evt) {
      var t = evt.target;
      if (!t || !t.matches || !t.matches('input[type="search"]') || !t.value || Date.now() - lastSearch < 5000) return;
      lastSearch = Date.now();
      ev("search");
    }, true);
    window.addEventListener("hashchange", function () {
      if (PAGE === "market" && location.hash === "#apply") onceEv("seller", "seller_view");
    });
    window.addEventListener("beforeprint", function () {
      var s = document.getElementById("sheet");
      if (PAGE === "doc") ev("doc_print", (s && s.value) || query("item"));
    });
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flush();
    });
  }
  // the page the visitor came from, for GA4: origin + path on this site, the origin only for another site, never a query
  function refClean() {
    var r = String(document.referrer || ""), u;
    if (!r) return "";
    try {
      u = new URL(r);
    } catch (e) {
      return "";
    }
    if (!/^https?:$/.test(u.protocol)) return "";
    return u.origin === location.origin ? u.origin + u.pathname : u.origin + "/";
  }
  // Google Analytics 4, only with consent. extras.js calls BUILD_GA when the visitor presses "ยอมรับสถิติด้วย".
  // stat.js always puts its own BUILD_GA in place, so the checks of gaOk (consent, Do Not Track, Global Privacy Control,
  // CSP) hold on every page, and always uses its own loader, so the config never carries a query. It stops when
  // window.gtag is there, so GA4 never loads twice (page/index.js only sends its outbound click when gtag runs).
  window.BUILD_GA = function () {
    var id = gaId();
    if (window.gtag || !gaOk()) return false;
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    // the address without its query: track.html?o=..&k=.. holds a key that opens an order
    window.gtag("config", id, {
      page_location: location.origin + location.pathname,
      page_referrer: refClean()
    });
    return true;
  };
  window.BUILD_GA.bx = true;
  window.BXSTAT = {
    NAMES: NAMES.slice(),
    ev: ev,
    once: onceEv,
    paid: paid,
    flush: flush,
    off: off,
    gaOk: gaOk,
    page: PAGE,
    nav: NAV
  };
  // other scripts: the event "bx-stat" is heard from now on (not only after the page has loaded), and the queue
  // window.BXSTATQ is counted now (at most 40 items that were pushed before stat.js ran), then every push at once
  window.addEventListener("bx-stat", function (evt) {
    fromOther(evt && evt.detail);
  });
  var early = Array.isArray(window.BXSTATQ) ? window.BXSTATQ.slice(0, 40) : [];
  window.BXSTATQ = {
    push: function () {
      for (var i = 0; i < arguments.length; i++) fromOther(arguments[i]);
      return 0;
    }
  };
  early.forEach(fromOther);
  if (gaOk()) window.BUILD_GA();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
