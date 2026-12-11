/* contact.html: 11 Dec 2026 (FIX-S21). The page shows the e-mail, LINE and channels in plain HTML, so it works without
   scripts. This script only swaps the channel list to the set of the current language (Thai or global) from data.js. */
(function () {
  "use strict";
  var esc = window.escHtml, L = window.siteLinks ? window.siteLinks() : (window.SITE || {}).links || {};
  var box = document.getElementById("ct-social");
  if (!box || !esc) return;
  var rows = [["tiktok", "TikTok"], ["youtube", "YouTube"], ["facebook", "Facebook"], ["instagram",
    "Instagram"], ["x",
      "X"], ["line", "LINE"]].filter(function (r) {
        return /^https:\/\//.test(L[r[0]] || "");
      });
  if (!rows.length) return;
  box.innerHTML = rows.map(function (r) {
    return '<li><a href="' + esc(L[r[0]]) + '" target="_blank" rel="noopener">' + esc(r[1]) + "</a></li>";
  }).join("");
})();
