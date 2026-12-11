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
  /* 29 Nov 2026: a page made for one language (data-lang on the html tag) and a link with ?hl=xx
     set the language of the site before any other script reads it. */
  try {
    var pageLang = document.documentElement.getAttribute("data-lang") || (/[?&]hl=([a-z]{2})(?:&|$)/.exec(location.search)
      || [])[1];
    if (pageLang && localStorage.getItem("build_lang") !== pageLang) localStorage.setItem("build_lang",
      pageLang);
  } catch (e3) {
    /* no storage in this browser: the page shows in Thai */
  }
  window.escHtml = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  /* 11 Dec 2026 (SOCIAL-SYNC-01): the Thai site shows the Thai channels (SITE.links). Every other language shows the
     global channels (SITE.linksEn). A channel with no address is not shown. */
  window.siteLinks = function () {
    var S = window.SITE || {}, l = "th";
    try {
      l = String(localStorage.getItem("build_lang") || "th").slice(0, 2);
    } catch (e4) {
      l = "th";
    }
    return (l !== "th" && S.linksEn) || S.links || {};
  };
})();
