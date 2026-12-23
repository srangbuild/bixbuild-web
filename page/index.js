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
  $("about-hero").textContent = B.about || "";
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

  // ปุ่มหลัก
  var firstCh = PLAT.filter(function (p) {
    return ok(L[p[0]]);
  })[0];
  var cta = "";
  cta += '<a class="b pri" href="sheets.html' + pv + '#compare">โหลดใบตรวจงานฟรี</a>'; /* มติสภา 30 ต.ค. 2026: ชูใบตรวจงาน เลิกแจกเช็กลิสต์จากคลิปบนหน้าเว็บ */
  if (firstCh) cta += '<a class="b sec" href="' + esc(L[firstCh[0]]) + '"' + ext + ">ดูคลิปบน " + firstCh[1]
    + "</a>";
  else cta += '<a class="b sec" href="#episodes">ดูตอนทั้งหมด</a>';
  var anySale = (S.pay || {}).on === true && (S.sheets || []).some(function (x) {
    return x.hidden !== true && x.ok === true && x.sale === true;
  });
  if (anySale) cta += '<a class="b sec" href="sheets.html' + (/[?&]preview=1/.test(location.search)
    ? "?preview=1" : "") + '">ร้านใบตรวจงาน</a>'; // เปิดขายแล้ว: ปุ่มเข้าร้านบนหน้าแรก
  $("hero-cta").innerHTML = cta;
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
  $("facts").innerHTML = (outEps.length ? "<li><b>" + outEps.length + "</b>ตอนที่ปล่อยแล้ว</li>" : (nextEps.length
    ? "<li><b>" + airText(nextEps[0]) + "</b>ตอนแรก</li>" : "")) + "<li><b>" + (SCH ? SCH.when : "อังคาร 18:00")
    + "</b>ตอนใหม่ทุกสัปดาห์</li><li><b>"
    + ((S.sheets || []).filter(function (x) {
      return x.free && x.hidden !== true;
    }).length || 29) + "</b>ใบตรวจงานฟรี</li>";
  /* 11 Dec 2026 (FIX-S01, FIX-S19): the clip covers carry the old logo and Thai text, and media work is paused (D5).
     While SITE.mediaCovers is false the hero shows job pictures and the episode cards show no cover. */
  var COV = S.mediaCovers !== false || ADM;
  var st = COV ? shown.concat(eps).filter(function (e) {
    return e.cover;
  }) : [{ cover: "img/ui/job-concrete.svg" }, { cover: "img/ui/job-building.svg" }, { cover: "img/ui/job-handover.svg" }];
  var pick = (COV ? [st[3] || st[0], st[0], st[7] || st[1]] : st).filter(Boolean); // job pictures: three different ones
  $("stack").className = COV ? "stack" : "stack pics";
  $("stack").innerHTML = pick.map(function (e) {
    return '<img src="' + esc(e.cover) + '" alt="" loading="lazy">';
  }).join("");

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

  // ช่องทาง
  var sub = {
    tiktok: "คลิปสั้นทุกตอน",
    youtube: "Shorts และคลิปรวมตอน",
    facebook: "Reels และตอบคำถาม",
    instagram: "Reels",
    x: "ข่าวและเกร็ดสั้น"
  };
  $("channels").innerHTML = PLAT.filter(function (p) {
    return ADM || ok(L[p[0]]);
  }).map(function (p, i) {
    var u = L[p[0]], on = ok(u);
    return '<a class="card ch' + (on ? "" : " off") + (on && p === firstCh ? " main" : "") + '" href="'
      + (on ? esc(u) : "#") + '"' + (on ? ext : ' tabindex="-1" aria-disabled="true"') + "><i>" + p[2]
      + "</i><span><strong>" + p[1] + "</strong><small>" + (on ? sub[p[0]] : "เร็ว ๆ นี้") + '</small></span><span class="arr">'
      + (on ? "→" : "") + "</span></a>";
  }).join("");

  // 23 Dec 2026 (owner review): the channels of the other language are one tap away, too
  var EN = S.linksEn || {}, other = L.tiktok === EN.tiktok ? S.links || {} : EN;
  var more = PLAT.filter(function (p) {
    return ok(other[p[0]]) && other[p[0]] !== L[p[0]];
  });
  if (more.length && $("channels-other")) {
    $("channels-other").hidden = false;
    $("channels-other").innerHTML = "<span>" + (other === EN ? "ช่องภาษาอังกฤษ" : "ช่องภาษาไทย") + "</span> "
      + more.map(function (p) {
        return ' <a href="' + esc(other[p[0]]) + '"' + ext + ">" + p[1] + "</a>";
      }).join("");
  }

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
        ? window.BUILD.baht(minP) : "฿" + Number(minP).toLocaleString("th-TH")) + " · ชุดรวมถูกกว่าซื้อแยก · ชำระแล้วดาวน์โหลดได้ทันที" : rdy < shs.length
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
      return '<article class="card ep"><div class="im' + (ph ? " ph" : "") + '">' + (ph ? '<img src="img/ui/'
        + pic
        + '.svg" alt="" loading="lazy" width="480" height="340">' : '<img src="' + esc(e.cover)
        + '" alt="' + esc(e.title) + '" loading="lazy" width="360" height="480">') + badge
        + '</div><div class="tx"><h3>' + esc(e.title) + '</h3><div class="meta">'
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
  dock.innerHTML = true ? '<a class="b pri" href="sheets.html' + pv + '#compare">โหลดใบตรวจงานฟรี</a>' : (firstCh
    ?'<a class="b pri" href="' + esc(L[firstCh[0]]) + '"' + ext + ">ติดตามบน " + firstCh[1] + "</a>" : "");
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
