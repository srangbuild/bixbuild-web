/* util.js: shared helpers. Load this file first on every page. One copy of the HTML escape, used by all other scripts. */
(function () {
  "use strict";
  /* 29 Nov 2026: clickjacking guard. The host cannot send X-Frame-Options, so the page itself refuses to show inside a frame of
     another site. A frame of this site (the local test pages) stays allowed. */
  if (window.top !== window.self) {
    var sameSite = false;
    try {
      sameSite = window.top.location.origin === window.location.origin;
    } catch (e) {
      sameSite = false;
    }
    if (!sameSite) {
      document.documentElement.style.display = "none";
      try {
        window.top.location = window.location.href;
      } catch (e2) {
        /* a sandboxed frame cannot move the top window: the page stays hidden */
      }
    }
  }
  window.escHtml = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
})();
