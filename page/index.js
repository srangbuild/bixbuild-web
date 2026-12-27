(function () {
  "use strict";
  var S = window.SITE || {};
  try {
    if (new URLSearchParams(location.search).get("preview") === "1") {
      var d = localStorage.getItem("build_site_draft");
      if (d) S = JSON.parse(d);
    }
  } catch (e) {}
    var L = (window.siteLinks ? window.siteLinks() : S.links) || {}, B = S.brand || {};
  var $ = function (id) {
    return document.getElementById(id);
  };
  var esc = window.escHtml;
  var ok = function (u) {
    return /^https?:\/\//i.test(u || "");
  };
  var pv = /[?&]preview=1/.test(location.search) ? "?preview=1" : ""; /* 2 Nov 2026: defined early · the free-sheet button used it before it was set (link ended in "undefined") */
  var MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.",
    "พ.ย.", "ธ.ค."];
  var fmt = function (iso, short) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || "");
    if (!m) return "";
    return (+m[3]) + " " + MON[+m[2] - 1] + (short ? "" : " " + m[1]);
  };
  /* 29 Nov 2026: a clip has a day and a Thai time (data.js, from the calendar, gen_web_schedule.ps1). It counts as released only after that moment. */
  var airAt = function (e) {
    return e && e.date ? new Date(e.date + "T" + (/^\d\d:\d\d$/.test(e.time || "") ? e.time : "18:00")
      + ":00+07:00")
      : null;
  };
  var notYet = function (e) {
    var d = airAt(e);
    return !!d && d > new Date();
  };
  var airText = function (e) { // the day and the time on the clock of the viewer
    var d = airAt(e);
    return d ? (window.BUILD && window.BUILD.when ? window.BUILD.when(d) : fmt(e.date) + " " + (e.time
      || "")) : "";
  };
  var PLAT = [["tiktok", "TikTok", "TT"], ["youtube", "YouTube", "YT"], ["facebook", "Facebook",
    "FB"], ["instagram", "Instagram", "IG"], ["x", "X", "X"]];
  var ext = ' target="_blank" rel="noopener"';
  /* 21 Nov 2026 (owner order): items that are not open yet ("เร็ว ๆ นี้") are hidden from customers.
     The admin preview (?preview=1 with an admin pass, mode.js) still shows them, so the shop can check them before opening. */
  var ADM = !!(window.SITE_MODE && window.SITE_MODE.preview);
  function showSec(id, html) { // fill a list, and hide its whole section when nothing is left to show
    var el = $(id);
    el.innerHTML = html;
    var sec = el.closest("section");
    if (sec) sec.hidden = !html;
  }

  // แบรนด์
  document.title = (B.name || "BIXBUILD") + " — " + (B.tagline || "");
  $("eyebrow").textContent = B.tagline || "";
  var SCH = window.BUILD && window.BUILD.schedText ? window.BUILD.schedText(B.schedule || "") : null; // 7 พ.ย. 2026 กฎข้อ 33: วันและเวลาฉายแสดงตามเขตเวลาของผู้ชม พร้อม (GMT+X)
  $("schedule").textContent = "รายการประจำ “" + (B.show || "") + "” " + (SCH ? SCH.text : (B.schedule
    || "")) + " · "; // ส่วนท้ายเป็นข้อความของตัวเอง เพื่อให้ตัวแปลหาคำแปลเจอ
  $("schedule").appendChild(document.createElement("span")).textContent = "เลือกแพลตฟอร์มที่คุณใช้อยู่";
  $("ep-title").textContent = (B.show || "ตอนทั้งหมด");
  $("foot-name").textContent = B.name || "";
  $("yr").textContent = new Date().getFullYear();
  if (S.announce && S.announce.on && S.announce.text) {
    var an = $("announce");
    an.hidden = false;
    an.innerHTML = ok(S.announce.url) ? '<a href="' + esc(S.announce.url) + '"' + ext + ">" + esc(S.announce.text)
      + "</a>" : esc(S.announce.text);
  }

  // ปุ่มหลัก · 24 Dec 2026: one main action (free sheets), then the shop, then companies. The clip button is in the channel section.
  $("hero-cta").innerHTML = '<a class="b pri" href="sheets.html' + pv + '#compare">โหลดใบตรวจงานฟรี</a>'
    + '<a class="b sec" href="guide.html' + pv + '">งานของฉันใช้ใบไหน</a>'
    + '<a class="b sec" href="packages.html' + pv + '">บริษัทและหน่วยงาน</a>';
  var anySale = (S.pay || {}).on === true && (S.sheets || []).some(function (x) {
    return x.hidden !== true && x.ok === true && x.sale === true;
  });
  var eps = S.episodes || [], frees = S.freebies || [];
  // แสดงเฉพาะตอนที่ปล่อยแล้ว กับตอนของสัปดาห์ถัดไป (2 ตอนที่ใกล้ที่สุด)
  var hasLink = function (e) {
    return PLAT.some(function (p) {
      return ok((e.watch || {})[p[0]]);
    });
  };
  var outEps = eps.filter(function (e) {
    return hasLink(e); // 23 Dec 2026: a clip counts as released only when it has a watch link
  }).sort(function (a, b) { // the newest clip first
    return (b.date || "") < (a.date || "") ? -1 : 1;
  });
  var nextEps = eps.filter(function (e) {
    return outEps.indexOf(e) < 0 && e.date && notYet(e);
  }).sort(function (a, b) {
    return a.date < b.date ? -1 : 1;
  }).slice(0, 2);
  var shown = outEps.concat(nextEps);
  /* 24 Dec 2026: the facts under the buttons speak about the sheets, which are on sale. The dates of the clips stay in the clip section. */
  var open = (S.sheets || []).filter(function (x) {
    return x.hidden !== true;
  }), low = open.filter(function (x) {
    return anySale && x.ok === true && x.sale === true && +x.price > 0;
  }).map(function (x) {
    return +x.price;
  }).sort(function (a, b) {
    return a - b;
  })[0], fact = function (big, small) {
    return "<li><b>" + big + "</b><span>" + small + "</span></li>";
  };
  $("facts").innerHTML = fact(open.filter(function (x) {
    return x.free;
  }).length || open.length, "ใบฟรี ไม่ต้องสมัคร") + (low && window.BUILD && window.BUILD.baht
    ? fact(window.BUILD.baht(low), "ราคาเริ่มต้นต่อใบ") : "") + fact("2", "ภาษา ไทยและอังกฤษ");
  /* 11 Dec 2026 (FIX-S01, FIX-S19): the clip covers carry the old logo and Thai text, and media work is paused (D5).
     While SITE.mediaCovers is false the episode cards show no cover. */
  var COV = S.mediaCovers !== false || ADM;
  // 29 Nov 2026 (C95): the jobs of the visitor, with pictures. A job opens the step chart with that job chosen.
  var BU = window.BUILD || {}, picsOf = BU.pics || function () { // an older app.js in the browser has no pictures
    return "";
  }, jobs = (BU.bundles || []).filter(function (x) {
    return x.aud && x.aud !== "job" && Array.isArray(x.items);
  });
  /* 7 Dec 2026 (SL-01, owner: every topic its own picture): the job cards, the sheet box and the shop cards take their pictures
     from the one map page/jobpics.js (tools_v10\gen_job_pics.ps1). Without the map the cards keep the strips of check-point pictures. */
  var JP = window.BUILD_JOBPIC || null;
  function jpImg(p) {
    return '<img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" width="240" height="170" loading="lazy" decoding="async">';
  }
  function jobPics(x, n) { // the own picture of a pack, or up to n different job pictures of its sheets (11 Dec 2026: JP.strip)
    var p = JP && JP.forItem(x.id);
    if (p) return '<span class="pics">' + jpImg(p) + "</span>";
    if (!JP || !JP.strip) return picsOf(x, n);
    var out = JP.strip(x.items, n);
    return out.length ? '<span class="pics">' + out.map(jpImg).join("") + "</span>" : picsOf(x, n);
  }
  if ($("joblist")) $("joblist").innerHTML = jobs.map(function (x) {
    return '<a class="card job" href="guide.html' + (pv ? pv + "&" : "?") + "for=" + encodeURIComponent(x.id)
      + '">'
      + jobPics(x, 3) + "<b>" + esc(x.who || x.title) + "</b><small><span>" + esc(x.title)
      + "</span> · <span>"
      + x.items.length + "</span> <span>ใบ</span></small></a>";
  }).join("");
  if (!jobs.length && $("jobs")) $("jobs").hidden = true;
  if (pv && $("find")) $("find").insertAdjacentHTML("beforeend",
    '<input type="hidden" name="preview" value="1">');

  // ช่องทาง · 24 Dec 2026 (owner review, bx.pdf page 2): the real mark of each app, and its Thai and English channel side by side
  var MARK = {
    tiktok: ["#111111",
      "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"],
    youtube: ["#FF0000",
      "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"],
    facebook: ["#1877F2",
      "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"],
    instagram: ["#D6296F",
      "M7 1.500h10A5.500 5.500 0 0 1 22.500 7v10a5.500 5.500 0 0 1-5.500 5.500H7A5.500 5.500 0 0 1 1.500 17V7A5.500 5.500 0 0 1 7 1.500zM7 3.700A3.300 3.300 0 0 0 3.700 7v10A3.300 3.300 0 0 0 7 20.300h10a3.300 3.300 0 0 0 3.300-3.300V7A3.300 3.300 0 0 0 17 3.700zM12 6.700a5.300 5.300 0 1 1 0 10.600 5.300 5.300 0 0 1 0-10.600zm0 2.200a3.100 3.100 0 1 0 0 6.200 3.100 3.100 0 0 0 0-6.200zM17.600 5.100a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600z"],
    x: ["#111111",
      "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"],
    line: ["#06C755",
      "M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"]
  };
  var WHAT = {
    tiktok: "คลิปสั้นทุกตอน",
    youtube: "Shorts และคลิปรวมตอน",
    facebook: "Reels และตอบคำถาม",
    instagram: "Reels",
    x: "ข่าวและเกร็ดสั้น",
    line: "ถามร้านและรับข่าว"
  };
  function handle(k, u) { // the name of the channel, read from its address
    if (k === "line") return (S.links || {}).lineId || "LINE";
    if (/profile\.php/.test(u)) return B.name || "BIXBUILD";
    var m = /^https?:\/\/[^/]+\/@?([\w.]+)/.exec(u);
    return m ? "@" + m[1] : "";
  }
  function chan(k, u, word) {
    return '<a class="cl" href="' + esc(u) + '"' + ext + "><b>" + word + '</b><small data-noi18n="1">'
      + esc(handle(k, u)) + "</small></a>";
  }
  var TH = S.links || {}, EN = S.linksEn || {};
  $("channels").innerHTML = PLAT.concat([["line", "LINE"]]).filter(function (p) {
    return ok(TH[p[0]]) || ok(EN[p[0]]);
  }).map(function (p) {
    var k = p[0], a = TH[k], b = EN[k], rows;
    if (ok(a) && a === b) rows = chan(k, a, "ไทยและอังกฤษ"); // one channel for the two languages
    else rows = (ok(a) ? chan(k, a, "ช่องไทย") : "") + (ok(b) ? chan(k, b, "ช่องอังกฤษ") : "");
    return '<div class="card cx"><span class="mk" style="background:' + MARK[k][0] + '"><svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" fill-rule="evenodd" aria-hidden="true"><path d="'
      + MARK[k][1] + '"/></svg></span><span class="hd"><strong data-noi18n="1">' + p[1] + "</strong><small>"
      + WHAT[k] + '</small></span><span class="lk">' + rows + "</span></div>";
  }).join("");
  // ของแจก
  var epName = {};
  eps.forEach(function (e) {
    epName[e.id] = e.title;
  });
  $("freebies").innerHTML = frees.map(function (f, i) {
    return '<details class="card fb"' + (i === 0 ? " open" : "") + '><summary><span class="n">' + "ฟรี"
      + "</span><strong>" + esc(f.title) + '</strong></summary><div class="in"><ol>'
      + (f.items || []).map(function (x) {
        return "<li>" + esc(x) + "</li>";
      }).join("") + "</ol>" + (f.note ? '<p class="note">' + esc(f.note) + "</p>" : "") + '<div class="row"><a class="b line sm" href="free.html?id='
      + encodeURIComponent(f.id) + '">เปิดฉบับพิมพ์</a>' + (ok(L.line) && f.keyword ? '<span class="kw">หรือพิมพ์ <b>'
        + esc(f.keyword) + "</b> ใน LINE รับไฟล์</span>" : "") + "</div></div></details>";
  }).join("");
  $("leadbox").innerHTML = ok(L.line)
    ? "<p><strong>รับไฟล์พิมพ์ครบทุกชุดทาง LINE</strong><small>เพิ่มเพื่อนแล้วระบบส่งให้ทันที มีชุดใหม่จะแจ้งก่อนใคร เลิกติดตามได้ทุกเมื่อ</small></p>"
    + '<a class="b pri" href="' + esc(L.line) + '"' + ext + ">เพิ่มเพื่อน LINE" + (L.lineId ? " " + esc(L.lineId) : "")
    + "</a>"
    : "<p><strong>ไฟล์พิมพ์ครบทุกชุด</strong><small>กด “เปิดฉบับพิมพ์” ของชุดที่ต้องการ แล้วสั่งพิมพ์หรือบันทึกเป็น PDF ได้เลย</small></p>"
    + '<a class="b pri" href="free.html">เปิดทุกชุด</a>';

  // ใบตรวจงานและสมาชิก (แสดงเมื่อมีใบตรวจงานใน data.js)
  var shs = (Array.isArray(S.sheets) ? S.sheets : []).filter(function (x) {
    return x.hidden !== true;
  });
  /* 30 Nov 2026 (owner): the free section shows the real sheets of the shop. S.home.hot in data.js can change the choice. */
  var HOT = (S.home && Array.isArray(S.home.hot) && S.home.hot) || ["F-18", "F-08", "F-10", "F-07",
    "F-05",
    "F-12", "F-16", "F-17"], hotTH = true;
  try {
    hotTH = (localStorage.getItem("build_lang") || "th") === "th";
  } catch (e) {}
    $("hotfree").innerHTML = HOT.map(function (id) {
      var x = shs.filter(function (y) {
        return y.id === id && y.ok === true && y.free;
      })[0];
      if (!x) return "";
      var to = esc(window.BUILD.itemHref(x.id)), en = window.BUILD.freeEN(x),
        pic = String(hotTH || !en ? x.free : en).replace("sheets/free/", "sheets/thumb/").replace(/\.pdf.*$/,
          ".jpg"); // page 1 of the free file (gen_free_thumbs.ps1)
      return '<article class="card hot"><a class="im" href="' + to + '" tabindex="-1" aria-hidden="true"><img src="'
        + esc(pic) + '" alt="" loading="lazy" width="300" height="424"></a><div class="tx"><h3><a href="'
        + to + '">'
        + esc(x.title) + "</a></h3><small>" + esc(x.nFree) + " จุดสำคัญ · " + (+x.freePages || 1)
        + ' หน้า · 1 ภาษา</small><b class="ver">ฉบับฟรี</b><span class="dl"><a class="b line sm" data-noi18n="1" lang="th" href="'
        + esc(x.free) + '" download>ไทย</a>' + (en ? '<a class="b line sm" data-noi18n="1" lang="en" href="'
          + esc(en) + '" download>English</a>' : "") + "</span></div></article>";
    }).join("");
  $("hotfree").hidden = !$("hotfree").innerHTML;
  if (shs.length) {
    var rdy = shs.filter(function (x) {
      return x.ok === true;
    }).length, memOn = !S.member || S.member.on !== false;
    $("sheets").hidden = false;

    // เปิดขายแล้ว (24 ต.ค. 2026): บอกราคาเริ่มต้นและปุ่มเข้าร้าน
    var onSale = (S.pay || {}).on === true ? shs.filter(function (x) {
      return x.ok === true && x.sale === true && +x.price > 0;
    }) : [];
    var minP = onSale.map(function (x) {
      return +x.price;
    }).sort(function (a, b) {
      return a - b;
    })[0];
    $("sheetbox").innerHTML = jobPics({
      items: shs.map(function (x) {
        return x.id;
      })
    }, 6) + "<p><strong><span>ใบตรวจงาน</span> <span>" + shs.length + " ใบ</span></strong><small><span>"
      + (window.REGION && window.REGION.scope3 && window.REGION.scope3()
        /* 27 Nov 2026: launch scope 3ed makes documents in Thai and English only.
         The sentence has its own element: the translation list holds this sentence alone, and a longer text node found no pair
         (English readers then got a machine translation of poor quality). */
        ? "ฉบับฟรีพิมพ์ใช้ได้ทันที (1–2 หน้า ฉบับไทยหรืออังกฤษ) และฉบับมืออาชีพอังกฤษ-ไทยที่มีจุดหยุดรอตรวจ ตารางบันทึกค่าเฉพาะงาน และใบข้อบกพร่อง"
        : "ฉบับฟรีพิมพ์ใช้ได้ทันที (1–2 หน้า, 1 ภาษา เลือกได้ทุกภาษา) และฉบับมืออาชีพอังกฤษ-ไทยที่มีจุดหยุดรอตรวจ ตารางบันทึกค่าเฉพาะงาน และใบข้อบกพร่อง")
      + "</span>" + (onSale.length ? " · เปิดขายแล้ว " + onSale.length + " ใบ ราคาเริ่มต้น " + (window.BUILD
        && window.BUILD.baht
        ? window.BUILD.baht(minP) : "฿" + Number(minP).toLocaleString("th-TH")) + " · ชุดรวมถูกกว่าซื้อแยก · ชำระแล้วเปิดใช้ได้ทันที" : rdy < shs.length
        ? " · กำลังทยอยเปิดให้ดาวน์โหลด" : "") + '</small></p><span class="row"><a class="b pri" href="sheets.html'
      + pv + '">' + (onSale.length ? "เลือกซื้อใบตรวจงาน" : "ดูใบตรวจงาน") + "</a>" + (memOn ? '<a class="b sec" href="member.html'
        + pv + '">' + (onSale.length ? "บัญชีสมาชิก" : "สมัครสมาชิกฟรี") + "</a>" : "") + "</span>";
  }

  // ตอน
  var topics = [];
  shown.forEach(function (e) {
    if (e.topic && topics.indexOf(e.topic) < 0) topics.push(e.topic);
  });
  var cur = "ทั้งหมด";
  function links(o, cls) {
    o = o || {};
    return PLAT.filter(function (p) {
      return ok(o[p[0]]);
    }).map(function (p, i) {
      return '<a class="' + (i === 0 && cls ? cls : "") + '" href="' + esc(o[p[0]]) + '"' + ext + ">"
        + p[1] + "</a>";
    }).join("");
  }
  var PHPIC = ["job-concrete", "job-handover", "job-rebar", "job-electric", "job-roof",
    "job-newhouse"];
  function drawEps() {
    $("eps").innerHTML = shown.filter(function (e) {
      return cur === "ทั้งหมด" || e.topic === cur;
    }).filter(function (e) { // a past episode with no watch link would say "เร็ว ๆ นี้": hidden from customers
      return ADM || links(e.watch, "") || notYet(e);
    }).map(function (e, i) {
      var w = links(e.watch, "p"), s = links(e.song, "");
      // 12 Dec 2026 (owner review): a card with no cover never shows an empty dark box, it shows a job picture
      var ph = !(COV && e.cover), pic = PHPIC[i % PHPIC.length];
      var badge = w ? '<span class="pill ok">ดูได้แล้ว</span>' : (notYet(e) ? '<span class="pill"><span>ปล่อย</span> '
        + airText(e) + "</span>" : '<span class="pill gray">เร็ว ๆ นี้</span>');
      var flag = w ? "" : badge;
      return '<article class="card ep"><div class="im' + (ph ? " ph" : "") + '">' + (ph ? '<img src="img/ui/'
        + pic
        + '.svg" alt="" loading="lazy" width="480" height="340">' : '<img src="' + esc(e.cover)
        + '" alt="' + esc(e.title) + '" loading="lazy" width="360" height="480">') + (w ? badge : "")
        + '</div><div class="tx"><h3>' + esc(e.title) + "</h3>" + (flag ? '<div class="when">' + flag
          + "</div>" : "") + '<div class="meta">'
        + esc(e.topic || "") + (e.date && !notYet(e) ? " · " + fmt(e.date) : "") + "</div>" + (w ? '<div class="acts">'
          + w + "</div>" : "") + (e.songTitle && (s || e.songDate) ? '<div class="song">เพลง “' + esc(e.songTitle)
            + "”"
            + (s ? ' <span class="acts" style="display:inline-flex;margin-left:4px">' + s + "</span>" : (e.songDate
              ? " · " + fmt(e.songDate, true) : "")) + "</div>" : "") + "</div></article>";
    }).join("");
  }
  $("chips").innerHTML = ["ทั้งหมด"].concat(topics).map(function (t) {
    return '<button class="chip" type="button" data-v="' + esc(t) + '" aria-pressed="' + (t === cur)
      + '">' + esc(t) + "</button>";
  }).join("");
  $("chips").addEventListener("click", function (ev) {
    var b = ev.target.closest(".chip");
    if (!b) return;
    cur = b.getAttribute("data-v") || b.textContent;
    [].forEach.call($("chips").children, function (c) {
      c.setAttribute("aria-pressed", String(c === b));
    });
    drawEps();
  });
  drawEps();

  // ของที่ใช้ในคลิป (แสดงเฉพาะรายการที่ใส่ลิงก์แล้ว)
  var pr = (S.products || []).filter(function (p) {
    return p.on !== false && ok(p.url);
  });
  if (pr.length) {
    $("gear").hidden = false;
    $("disclosure").textContent = S.disclosure || "";
    $("foot-disc").textContent = S.disclosure || "";
    $("prods").innerHTML = pr.map(function (p) {
      return '<div class="card pd"><h3>' + esc(p.name) + "</h3><p>" + esc(p.why) + '</p><div class="meta">'
        + (epName[p.ep] ? esc(epName[p.ep]) + " · " : "") + esc(p.cat || "") + '</div><a class="b line sm" href="'
        + esc(p.url) + '" target="_blank" rel="sponsored nofollow noopener">ดูราคาที่ ' + esc(p.network
          || "ร้านค้า") + " →</a></div>";
    }).join("");
  }

  // บริการ ร้าน เพลง คำถาม
  // รายการที่มีหน้าในเว็บนี้เอง (ช่อง page เช่น sheets.html) ได้ปุ่มไปหน้านั้น · รายการที่ยังไม่เปิดได้ปุ่มแจ้งเตือนทาง LINE
  // บริการหรือของที่ยังไม่เปิด: ผู้ใช้เห็นชื่อ + เร็ว ๆ นี้ + ปุ่มรับแจ้งเตือน · รายละเอียดและราคาอยู่ในหลังบ้าน (คำสั่งผู้ใช้ 30 ต.ค. 2026)
  function item(x) {
    var open = ok(x.url), pg = /^[a-z0-9_-]+\.html(#[\w-]+)?$/i.test(x.page || "") ? x.page : "",
      live = open || !!pg;
    if (live && x.points) { // 30 Nov 2026 (owner): easy to read: a picture, for whom, 3 points, the price, one button
      // 7 Dec 2026 (SL-01): a shop card named in the map (by its page) has its own picture instead of the fan of free sheets
      var own = JP && JP.shop && JP.shop[x.page] ? JP.of(JP.shop[x.page]) : null;
      var pics = own ? '<span class="pics">' + jpImg(own) + "</span>" : x.img ?'<span class="pics"><img src="'
        + esc(x.img) + '" alt="" loading="lazy" width="240" height="170"></span>' : '<span class="fan">'
        + (x.pics || []).map(function (id) {
          return '<img src="sheets/thumb/BUILD_' + esc(id) + '_free' + (hotTH ? "" : "_EN") + '.jpg" alt="" loading="lazy" width="420" height="594">';
        }).join("") + "</span>";
      return '<a class="card shc" href="' + esc(open ? x.url : pg) + '"' + (open ? ext : "") + ">" + pics
        + "<h3>" + esc(x.title) + "</h3><p>" + esc(x.text)
        + "</p><ul>" + x.points.map(function (t) {
          return "<li>" + esc(t) + "</li>";
        }).join("") + '</ul><span class="ft"><b>' + esc(x.price || "") + "</b><i>" + esc(x.cta || "ดูรายการและราคา")
        + " ›</i></span></a>";
    }
    return '<div class="card it' + (live ? "" : " soon") + '"><h3>' + esc(x.title) + ' <span class="pill'
      + (live ? " ok" : "") + '">' + esc(open ? (x.price || "เปิดแล้ว") : pg ? (x.price || "เปิดขายแล้ว") : "เร็ว ๆ นี้")
      + "</span></h3>" + (live ? "<p>" + esc(x.text) + "</p>" : "") + (open ? '<a class="b line sm" href="'
        + esc(x.url) + '"' + ext + ">ดูรายละเอียด →</a>" : (pg ? '<a class="b line sm" href="' + esc(pg)
          + '">' + esc(x.cta || "ดูรายการและราคา") + " →</a>" : (ok(L.line) ? '<a class="b line sm" href="'
            + esc(L.line) + '"' + ext + ">แจ้งเตือนเมื่อเปิดทาง LINE</a>" : ""))) + "</div>";
  }
  var isLive = function (x) {
    return ok(x.url) || /^[a-z0-9_-]+\.html(#[\w-]+)?$/i.test(x.page || "");
  };
  showSec("services", (S.services || []).filter(function (x) {
    return ADM || isLive(x);
  }).map(item).join(""));
  showSec("shopitems", (S.shop || []).filter(function (x) {
    return ADM || isLive(x);
  }).map(item).join(""));
  showSec("musiclinks", (S.music || []).filter(function (m) {
    return ADM || ok(m.url);
  }).map(function (m) {
    var on = ok(m.url);
    return '<a class="card ch' + (on ? "" : " off") + '" href="' + (on ? esc(m.url) : "#") + '"' + (on
      ? ext : ' tabindex="-1" aria-disabled="true"') + "><i>♪</i><span><strong>" + esc(m.title) + "</strong><small>"
      + esc(m.text) + '</small></span><span class="arr">' + (on ? "→" : "") + "</span></a>";
  }).join(""));
  $("faq").innerHTML = (S.faq || []).map(function (f) {
    return "<details><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>";
  }).join("");
  if (L.email) $("contact").innerHTML = 'ติดต่องานและสปอนเซอร์: <a href="mailto:' + esc(L.email) + '">'
    + esc(L.email) + "</a>";

  // แถบปุ่มล่างจอ (มือถือ)
  var dock = $("dock");
  dock.innerHTML = '<a class="b pri" href="sheets.html' + pv + '#compare">โหลดใบตรวจงานฟรี</a>';
  if (dock.innerHTML) window.addEventListener("scroll", function () {
    dock.classList.toggle("show", window.scrollY > 520);
  }, { passive: true });

  /* 12 Dec 2026 (audit 2b): the Organization data for search engines is the static #org block in index.html only.
     The second block this script added had no @id and repeated the channel list, so it was removed. */
  /* 11 Dec 2026 (07a wave 3): GA4 starts only through stat.js, whose BUILD_GA checks the consent, Do Not Track, Global
     Privacy Control and the CSP of the page. This page no longer starts GA4 by itself; it only sends the outbound-click
     event when GA4 already runs. */
  document.addEventListener("click", function (ev) {
    if (typeof window.gtag !== "function") return;
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href^='http']") : null;
    if (a) window.gtag("event", "outbound_click", {
      link_url: a.href,
      link_text: (a.textContent || "").trim().slice(0, 60)
    });
  });
  /* 6 Dec 2026 (S3) R2-10: the browser jumps to #about or #episodes before this script, the pictures and the translation
     have filled the page, so the section moves away. Jump again when the page has its final size, unless the person has scrolled. */
  (function () {
    var id = "", moved = false;
    try {
      id = decodeURIComponent((location.hash || "").slice(1));
    } catch (e) {}
      if (!/^[\w-]+$/.test(id)) return;
    ["wheel", "touchmove", "keydown", "mousedown"].forEach(function (t) {
      window.addEventListener(t, function () {
        moved = true;
      }, { passive: true, once: true });
    });
    function go() {
      var t = document.getElementById(id);
      if (moved || !t || t.hidden || !t.offsetParent) return;
      t.scrollIntoView({ block: "start", behavior: "instant" });
    }
    window.addEventListener("load", go);
    document.addEventListener("build-i18n-done", go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 1500);
  })();
})();
