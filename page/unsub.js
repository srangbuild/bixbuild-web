/* unsub.js (11 Dec 2026, wave 3 group U, owner D18): the one-click unsubscribe page of the reminder and news mails.
   The mail link is unsub.html?m=<member number>&k=<32 hex HMAC>. The page never sends by itself on load: mail scanners
   open links before the reader does, so the mail stops only when a person presses the button. Order, payment and
   receipt mails go on (the back end action unsub switches off newEdition, news, cart and remind only).
   - no login: the back end checks the signature of m (action unsub {m, k} -> {done: true})
   - a link with a bad or missing m or k is refused here and nothing is sent
   - the query is taken out of the address bar as soon as m and k are read (before stat.js or GA can read the address),
     so the link is not in a page address that is copied, shared or sent on; m and k live in memory only. The browser
     may still keep the visit to the full link in its own history: the page cannot remove that, and says nothing more
   - review fix (wave 3b): when the back end refuses the link as wrong (a bad signature, SERVER[0]) the page shows the
     "refused" view with no button: pressing again can never work and would only add to the hourly limit of bad links.
     The "press again" button stays only for a lost connection, a slow answer, an unknown error and the hourly limits
   - after a failed press the focus goes back to the button, so a keyboard or screen-reader user can press again
   - every text is a whole text node (i18n matches whole text nodes) and no value of the link is shown
   - review fix (11 Dec 2026, wave 3b): a page with no m and no k (a reload, or the tab opened again after the address
     bar was cleaned) is not called a wrong link: it asks for the link from the mail again (state "none"). The wrong-link
     text is kept for a query that fails linkOk(). An error the page does not know (a status number from app.js, a
     JSON error, any other back-end text) shows the page's own fixed text, so every visible text has one English key:
     only the 3 known refusals of the back end (Code.gs unsub) are shown as they come. */
(function () {
  "use strict";
  var B = window.BUILD, $ = function (id) {
    return document.getElementById(id);
  };
  var MID = /^M[0-9A-Za-z]{4,30}$/, KEY = /^[0-9a-f]{32}$/; // the same forms as the back end (UNSUB_MID, unsubErr)
  var yr = $("yr");
  if (yr) yr.textContent = new Date().getFullYear();
  var q = new URLSearchParams(location.search), mid = String(q.get("m") || "").trim(), key = String(q.get("k")
    || "").trim().toLowerCase(), busy = false;
  forget(); // at once on load: this script runs before extras.js, so stat.js and GA only ever see the bare page address
  var hasM = q.has("m"), hasK = q.has("k");
  var FAIL = "บันทึกไม่สำเร็จ ลองกดอีกครั้ง", AGAIN = "ติดต่อระบบไม่ได้ ลองกดอีกครั้ง กดซ้ำได้โดยไม่มีผลเสีย",
    SERVER = ["ลิงก์เลิกรับอีเมลนี้ไม่ถูกต้อง",
      "มีการใช้ลิงก์ที่ไม่ถูกต้องจำนวนมาก ลองใหม่ในอีก 1 ชั่วโมง",
      "ลองใหม่ในอีก 1 ชั่วโมง"]; // the refusals of Code.gs unsub(): the only back-end texts shown as they come
  var STOPS = "<p>ร้านจะหยุดส่งอีเมลเตือนชำระเงิน อีเมลข่าว อีเมลแจ้งฉบับใหม่ และอีเมลเตือนตะกร้า ไปยังบัญชีนี้</p>",
    GOES = '<p class="note">อีเมลเรื่องคำสั่งซื้อ การชำระเงิน และใบเสร็จ ยังส่งตามปกติ</p>',
    NOTIFY = '<a class="b line sm" href="member.html#notify">ไปที่การแจ้งเตือนในหน้าสมาชิก</a>';
  function say(t, bad) {
    var m = $("msg");
    m.textContent = t || "";
    m.className = "msg" + (bad ? " bad" : " ok");
    m.hidden = !t;
  }
  function view(state, html) {
    var v = $("view");
    v.setAttribute("data-state", state);
    v.innerHTML = html;
  }
  function linkOk() {
    return MID.test(mid) && KEY.test(key);
  }
  function paintBad() {
    view("bad", "<p>ลิงก์เลิกรับอีเมลนี้ไม่ครบหรือไม่ถูกต้อง</p>"
      + '<p class="note">เปิดลิงก์จากอีเมลของร้านอีกครั้ง หรือเข้าสู่ระบบแล้วปิดอีเมลได้ที่หน้าสมาชิก เมนู การแจ้งเตือน</p>'
      + '<div class="rowbtn">' + NOTIFY + "</div>");
  }
  function paintNone() { // no m and no k: most often a reload after the page took the link out of the address bar
    view("none",
      "<p>เปิดลิงก์เลิกรับอีเมลจากอีเมลของร้านอีกครั้ง แล้วกดปุ่มเลิกรับอีเมลในหน้านี้</p>"
      + '<p class="note">หน้านี้ลบลิงก์ออกจากช่องที่อยู่ทันทีที่เปิด เพื่อไม่ให้ลิงก์ติดไปเมื่อคัดลอกหรือแชร์ที่อยู่หน้า จึงต้องเปิดลิงก์จากอีเมลใหม่ทุกครั้งที่โหลดหน้า</p>'
      + '<p class="note">เข้าสู่ระบบแล้วปิดอีเมลได้เองที่หน้าสมาชิก เมนู การแจ้งเตือน</p>'
      + '<div class="rowbtn">' + NOTIFY + "</div>");
  }
  function paintRefused() { // the back end said the link is wrong: no button, the way to the notify menu instead
    view("refused",
      '<p class="note">เปิดลิงก์จากอีเมลของร้านอีกครั้ง หรือเข้าสู่ระบบแล้วปิดอีเมลได้ที่หน้าสมาชิก เมนู การแจ้งเตือน</p>'
      + '<div class="rowbtn">' + NOTIFY + "</div>");
    var m = $("msg");
    if (m) { // the button is gone: the refusal itself gets the focus, so a screen reader reads it
      m.setAttribute("tabindex", "-1");
      m.focus();
    }
  }
  function paintAsk() {
    view("ask", "<p>กดปุ่มด้านล่างครั้งเดียวเพื่อเลิกรับอีเมล</p>" + STOPS + GOES
      + '<div class="rowbtn"><button class="b pri" type="button" id="go">เลิกรับอีเมล</button></div>');
    $("go").addEventListener("click", send);
  }
  function paintDone() {
    view("done", '<h2 id="done" tabindex="-1">เลิกรับอีเมลเรียบร้อยแล้ว</h2>'
      + "<p>ร้านจะไม่ส่งอีเมลเตือนชำระเงิน อีเมลข่าว อีเมลแจ้งฉบับใหม่ และอีเมลเตือนตะกร้า ไปยังบัญชีนี้อีก</p>"
      + GOES
      + '<p class="note">เปิดรับอีกครั้งได้ทุกเมื่อที่หน้าสมาชิก เมนู การแจ้งเตือน</p>'
      + '<div class="rowbtn">' + NOTIFY + '<a class="b line sm" href="index.html">กลับหน้าหลัก</a></div>');
    var d = $("done");
    if (d) d.focus();
  }
  function forget() { // the link holds the member number and its key: keep it out of the address bar and the history
    try {
      if (location.search) history.replaceState(null, "", location.pathname);
    } catch (e) {}
  }
  function send() {
    if (busy || !linkOk()) return;
    busy = true;
    var go = $("go");
    if (go) {
      go.disabled = true;
      go.textContent = "กำลังบันทึก…";
    }
    $("view").setAttribute("data-state", "busy");
    say("");
    B.call("unsub", { m: mid, k: key }).then(function (r) {
      busy = false;
      if (!r || r.done !== true) throw new Error(FAIL);
      paintDone();
    }).catch(function (e) {
      busy = false;
      // unsub can be sent again without harm, so a lost or slow answer only asks for one more press
      var em = e && e.message ? String(e.message).trim() : "", net = !!(e && (e.net || e.slow));
      say(net ? AGAIN : SERVER.indexOf(em) >= 0 ? em : FAIL, true);
      if (!net && em === SERVER[0]) { // a wrong link stays wrong: no button that can never work
        paintRefused();
        return;
      }
      $("view").setAttribute("data-state", "ask");
      var g = $("go");
      if (g) {
        g.disabled = false;
        g.textContent = "ลองอีกครั้ง";
        g.focus(); // the busy button lost the focus when it was disabled: give it back
      }
    });
  }
  if (!B || typeof B.call !== "function") {
    // the link is already out of the address bar, so a reload cannot help: ask for the link from the mail again
    view("bad", "<p>เปิดหน้านี้ไม่สำเร็จ เปิดลิงก์จากอีเมลของร้านอีกครั้ง</p>");
    return;
  }
  if (linkOk()) paintAsk();
  else if (!hasM && !hasK) paintNone();
  else paintBad();
})();
