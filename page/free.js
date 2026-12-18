/* เมนูเดียวกับทุกหน้า · ไม่โหลดตอนถ่ายภาพหน้าเพื่อทำ PDF และรูป (shot=1) · ตอนพิมพ์ เมนูซ่อนตัวเอง */
(function () {
  if (/[?&]shot=1/.test(location.search)) return;
  var s = document.createElement("script");
  s.src = "nav.js";
  var hdr = document.getElementById("hdr"); /* 18 Dec 2026: free.html has no #hdr, so the menu never loaded there: then it goes first in the page */
  document.body.insertBefore(s, hdr ? hdr.nextSibling : document.body.firstChild);
})();
