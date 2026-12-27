/* doc.js: smart document page (1 Nov 2026 · country layers 2 Nov 2026 · same form as the PDF sheets 2 Nov 2026). The customer chooses language and country standard, then prints the sheet. No quotation step.
   Rule from the owner: the standard follows the country of the language. Same value in both countries = one value, both documents cited. Different values = the customer ticks one in the document.
   Rule C13 from the owner: the free edition keeps its form and its key items, in 1 language, any language. 2 languages are paid. */
(function () {
  "use strict";
  /* 27 Dec 2026: for about 10 minutes after a release a browser can still hold the old page, which does not load doc-lock.js.
     Ask for the page once more. The mark stops a second try. */
  if (!window.DocLock || !window.DocRecord) {
    try {
      if (!sessionStorage.getItem("doc_again")) {
        sessionStorage.setItem("doc_again", "1");
        location.reload();
      }
    } catch (e) {}
      return;
  }
  var B = window.BUILD, esc = B.esc, $ = function (id) {
    return document.getElementById(id);
  };
  var LANGS = window.REGION.docLangs();
  var RTL = { ar: 1, ur: 1, he: 1 };
  // ภาษา → ประเทศของมาตรฐาน · อังกฤษใช้หลายประเทศ จึงตามประเทศของภาษาคู่ หรือข้อกำหนดโครงการ
  var LANG_CC = window.LANG_CC || {};
  var CODE = window.CC_OF || {};
  var LAW = window.LAWDB || [], REC = {};
  // 21 Nov 2026 launch scope 3ed: only the Thai law record, so every standard, compare and site list holds Thailand (+ project specification) and ?c1= / ?site= of another country is ignored
  var S3 = !!(window.REGION && window.REGION.scope3 && window.REGION.scope3());
  LAW.forEach(function (x) {
    if (CODE[x.country] && (!S3 || CODE[x.country] === "TH")) REC[CODE[x.country]] = x;
  });
  function opts(list, sel) {
    var R = window.REGION;
    return list.map(function (x) {
      var n = R && R.langName ? R.langName(x[0], siteLang) : x[1];
      return '<option value="' + x[0] + '" data-noi18n="1"' + (x[0] === sel ? " selected" : "") + ">"
        + esc(n === x[1] ? n : n + " · " + x[1]) + "</option>";
    }).join("");
  }
  var sheets = (window.SITE && window.SITE.sheets || []).filter(function (x) {
    return /^[FT]-\d\d[A-Z]?$/.test(x.id);
  });
  $("sheet").innerHTML = sheets.map(function (x) {
    return '<option value="' + esc(x.id) + '">' + esc(x.code || x.id) + " · " + esc(x.title) + "</option>";
  }).join("");
  var siteLang = "th";
  try {
    siteLang = localStorage.getItem("build_lang") || "th";
  } catch (e) {}
    /* 3 Nov 2026: English of the US or the UK. On a Thai page the sheet stays in the form of the ready-made PDF files, which is UK English. */
    var EN_DEF = siteLang === "en" && window.EnVar ? "en-" + window.EnVar.cur() : "en-GB";
  function base(l) {
    return String(l || "").slice(0, 2);
  }
  function enDoc(d, l) { /* the sheet text arrives once in English: change it to the chosen form */
    var cs = [d.lang1, d.lang2, d.lang3].filter(Boolean), pos = cs.indexOf("en"), V = /^en-/.test(l
      || "") ? l.slice(3) : "";
    if (pos < 0 || !V || !window.EnVar) return d;
    (function walk(o) {
      if (Array.isArray(o)) {
        if (o.length === cs.length && o.every(function (x) {
          return typeof x === "string";
        })) {
          o[pos] = window.EnVar.conv(o[pos], V);
          return;
        }
          o.forEach(walk);
        return;
      }
      if (o && typeof o === "object") Object.keys(o).forEach(function (k) {
        walk(o[k]);
      });
    })(d);
    return d;
  }
  $("lang1").innerHTML = opts(LANGS, siteLang === "en" ? EN_DEF : LANGS.some(function (x) {
    return x[0] === siteLang;
  }) ? siteLang : "th");
  $("lang2").innerHTML = opts(LANGS, siteLang === "th" ? EN_DEF : "th");
  function zr(c) {
    var z = window.REGION && siteLang !== "th" ? window.REGION.list(siteLang) : [], i = z.indexOf(c);
    return i >= 0 ? i : c === "TH" ? 900 : 999;
  } /* countries that use the language of the page come first */
  function ccOpts(none) {
    var SP = window.StdPick, list = LAW.map(function (x) {
      return [CODE[x.country], SP ? SP.label(CODE[x.country]) : x.countryTh + " · " + x.country];
    }).filter(function (x) {
      return x[0] && (!S3 || x[0] === "TH");
    }).sort(function (a, b) {
      return zr(a[0]) - zr(b[0]) || a[1].localeCompare(b[1], siteLang);
    });
    return (none ? '<option value="">' + esc(none) + "</option>" : "") + '<option value="INT">ตามข้อกำหนดโครงการ (กรอกค่าเอง)</option>'
      + list.map(function (x) {
        return '<option value="' + x[0] + '">' + esc(x[1]) + "</option>";
      }).join("");
  }
  $("c1").innerHTML = ccOpts("");
  $("c2").innerHTML = ccOpts("ไม่เทียบประเทศที่ 2");
  if ($("site")) $("site").innerHTML = ccOpts("").replace(/<option value="INT">[^<]*<\/option>/, ""); // 3 Nov 2026: ประเทศที่ตั้งงาน กำหนดกฎหมายในภาคผนวก ข
  function nLang() {
    var r = document.querySelector("input[name=nlang]:checked");
    return r ? +r.value : 1;
  }
  function drawLang() {
    var two = nLang() === 2;
    $("l2wrap").hidden = !two;
    $("swapWrap").hidden = !two;
    $("l1txt").textContent = two ? "ภาษาที่ 1 (ข้อความหลัก)" : "ภาษาของเอกสาร";
  }
  var touched = { c1: false, c2: false };
  function ccOfLang(l) { // 7 พ.ย. 2026: ประเทศเริ่มต้นของภาษา ตามลำดับในทะเบียนโซน (สเปน → สเปน ไม่ใช่สหรัฐฯ) · อังกฤษตามรูปแบบที่เลือก (en-US / en-GB)
    var b0 = base(l);
    if (b0 === "en") return LANG_CC[l] || "";
    var z = window.REGION && window.REGION.list ? window.REGION.list(b0) || [] : [];
    return z[0] || LANG_CC[b0] || LANG_CC[l] || "";
  }
  function ownedCc(sheet) { // ประเทศมาตรฐานที่สิทธิ์ของสมาชิกครอบคลุม: ไทยและข้อกำหนดโครงการเสมอ + ฉบับประเทศที่ซื้อ · null = ยังไม่รู้สิทธิ์ (ยังไม่เข้าสู่ระบบ หรือยังไม่ซื้อใบนี้)
    var vs = typeof OWN === "object" && OWN ? OWN[sheet] : null;
    if (!vs) return null;
    var o = { TH: 1, INT: 1 };
    vs.forEach(function (v) {
      if (REC[v]) o[v] = 1;
    });
    return o;
  }
  var followNote = "";
  function follow() { // ภาษาไหนยึดประเทศนั้น จนกว่าลูกค้าจะเปลี่ยนเอง · 7 พ.ย. 2026: สมาชิกที่ซื้อใบนี้แล้วแต่ไม่มีฉบับประเทศนั้น ใช้มาตรฐานไทยตามฉบับที่ซื้อ และบอกให้รู้ (ไม่ตกไปฉบับฟรีเงียบๆ)
    var l1 = $("lang1").value, l2 = nLang() === 2 ? $("lang2").value : "", withTh = base(l1) === "th"
      || base(l2) === "th", ofL = function (l) {
        return !l || (base(l) === "en" && withTh) ? "" : ccOfLang(l);
      }, a = ofL(l1), b = ofL(l2), al = ownedCc($("sheet").value), want = a || b || "INT"; /* English with Thai is the Thai edition: it stays on Thai standards */
    followNote = "";
    if (!S3 && al && want !== "INT" && !al[want]) { // launch scope 3ed sells no country edition, so it shows no such note
      followNote = "ใช้มาตรฐานไทยตามฉบับที่คุณซื้อ · ค่ามาตรฐานของ" + ccName(want) + "ต้องซื้อฉบับประเทศนั้นเพิ่ม";
      want = "TH";
      b = "";
    }
    if (S3) { // launch scope 3ed: English uses the Thai reference values too
      if (want !== "INT") want = "TH";
      b = "";
    }
    if (!touched.c1) $("c1").value = want;
    if (!touched.c2) $("c2").value = a && b && a !== b ? b : "";
    drawCc();
  }
  function ccName(cc) {
    return window.StdPick ? window.StdPick.label(cc) : cc === "TH" ? "ไทย" : cc === "INT" ? "ข้อกำหนดโครงการ" : REC[cc]
      ? REC[cc].countryTh : cc;
  }
  function covLine(cc) {
    if (!cc) return "";
    var T = window.I18N_TR || function (x) {
      return x;
    }; // 14 พ.ย. 2026: ข้อความนี้ประกอบจากหลายส่วน ระบบแปลหน้าเว็บจับไม่ได้ จึงแปลทีละส่วนที่นี่
    if (cc === "INT") return T("ข้อกำหนดโครงการ: ช่องเกณฑ์เว้นให้กรอกเองตามข้อกำหนดของโครงการ");
    if (cc === "TH") return T("ไทย: ค่าเต็มตามฉบับไทย");
    var D0 = window.DOCCOV || {}, id = $("sheet").value, t = (D0.numeric || {})[id] || 0, n = ((D0.cc
      || {})[cc] || {})[id] || 0;
    return ccName(cc) + ": " + T("มีค่าจากแหล่งรัฐฉบับปัจจุบัน") + " " + n + " / " + t + " " + T("ข้อของใบนี้")
      + (n < t ? " · " + T("ข้อที่เหลือเว้นให้กรอกตามข้อกำหนดของโครงการ") : ""); // 14 พ.ย. 2026: ตรงกับกฎใหม่ (พิมพ์เฉพาะค่าจากรัฐ ฉบับปัจจุบัน)
  }
  var pickFirst = null;
  function drawCc() {
    var a = $("c1").value, b = $("c2").value, r = REC[a];
    $("ccInfo").textContent = [covLine(a), b && b !== a ? covLine(b) : "", followNote].filter(Boolean).join(" · ");
    var li = $("lawInfo");
    li.textContent = "";
    if (r) { /* ชื่อกฎหมายเป็นชื่อทางการ ไม่แปล · คำกำกับแยกส่วนเพื่อแปลตามภาษาของหน้า */
      var names = [r.lawName, r.codeName].filter(Boolean).join(" · "), sp = document.createElement("span"),
        part = function (t) {
          var e = document.createElement("span");
          e.textContent = t;
          li.appendChild(document.createTextNode(" · "));
          li.appendChild(e);
        };
      if (!/[\u0e01-\u0e5b]/.test(names)) sp.setAttribute("data-noi18n", "1");
      sp.textContent = names;
      li.appendChild(sp);
      part("ตรวจเมื่อ");
      li.appendChild(document.createTextNode(" " + r.checked));
      if (r.confidence !== "official") part("ยังไม่ยืนยันจากแหล่งทางการ");
    }
    $("c2wrapNote").hidden = !b || b === a;
    if (window.StdPick && $("stdBox")) {
      window.StdPick.list($("stdBox"), { sheet: $("sheet").value, cc: a, picked: pickFirst });
      pickFirst = null;
    } // เลือกมาตรฐานที่ใช้ในเอกสาร ถ้าเรื่องนั้นมีหลายตัว
  }
  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.name === "nlang") {
      drawLang();
      follow();
    }
    else if (t.id === "lang1" || t.id === "lang2") follow();
    else if (t.id === "c1" || t.id === "c2") {
      touched[t.id] = true;
      drawCc();
    }
    else if (t.id === "sheet") follow();
  });
  $("swapPick").addEventListener("click", function () {
    var a = $("lang1").value;
    $("lang1").value = $("lang2").value;
    $("lang2").value = a;
    if (touched.c1 || touched.c2) {
      var x = $("c1").value, y = $("c2").value;
      if (y) {
        $("c1").value = y;
        $("c2").value = x;
      }
    }
    follow();
  }); // สลับลำดับภาษาก่อนสร้างเอกสาร · บรรทัดหลักและกล่องกรอกย้ายตาม
  /* 3 Nov 2026: site coordinates. They stay on this device and print on the sheet. No map script loads and no key is used: the link opens Google Maps in a new tab. */
  function geoVal() {
    var g = $("geo"), m = g ? /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(g.value) : null;
    return m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180 ? m[1] + ", " + m[2] : "";
  }
  function geoDraw() {
    var a = $("geoMap");
    if (!a) return;
    var g = geoVal();
    a.hidden = !g;
    if (g) a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(g.replace(" ",
      ""));
    geoCountry();
  }
  /* 14 Nov 2026 (คำสั่งเจ้าของ): แผนที่เปิดตามประเทศที่ตั้งงานที่เลือก · ไม่มีพิกัด = เปิดแผนที่ของประเทศนั้น (พร้อมชื่อพื้นที่ตรวจถ้ากรอก) ให้ผู้ใช้ปักหมุดเอง */
  function geoCountry() {
    var c = $("geoCountry"), sv = $("site");
    if (!c || !sv) return;
    var o = sv.options[sv.selectedIndex], cc = sv.value, en = "", area;
    try {
      en = new Intl.DisplayNames(["en"], { type: "region" }).of(cc) || "";
    } catch (e) {}
      if (!en || en === cc) en = (o ? o.textContent : "") || cc;
    area = String(($("f-doc").elements.location || {}).value || "").trim();
    c.hidden = !!geoVal() || !cc;
    c.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([area, en].filter(Boolean).join(", "));
  }
  if ($("geoBtn")) {
    $("geo").addEventListener("input", geoDraw);
    if ($("f-doc").elements.location) $("f-doc").elements.location.addEventListener("input",
      geoCountry);
    if ($("site")) $("site").addEventListener("change", function () {
      touched.site = true;
      geoCountry();
    });
    // ประเทศที่ตั้งงานตามประเทศที่ 1 จนกว่าผู้ใช้จะเลือกเอง: กฎหมายในภาคผนวก ข (รวมผังเมืองและที่ดิน) และแผนที่จึงตรงกับประเทศที่เลือก
    $("c1").addEventListener("change", function () {
      var sv = $("site"), v = $("c1").value;
      if (!sv || touched.site || !v) return;
      if ([].some.call(sv.options, function (o) {
        return o.value === v;
      })) sv.value = v;
      geoCountry();
    });
    $("geoBtn").addEventListener("click", function () {
      if (!navigator.geolocation) {
        say("เครื่องนี้ไม่รองรับการระบุตำแหน่ง พิมพ์พิกัดเองได้", true);
        return;
      }
      navigator.geolocation.getCurrentPosition(function (p) {
        $("geo").value = p.coords.latitude.toFixed(5) + "," + p.coords.longitude.toFixed(5);
        geoDraw();
      }, function () {
        say("เปิดสิทธิ์ตำแหน่งในเบราว์เซอร์ หรือพิมพ์พิกัดเองได้", true);
      }, { enableHighAccuracy: true, timeout: 15000 });
    });
  }
  var q = new URLSearchParams(location.search);
  if (q.get("item") && sheets.some(function (x) {
    return x.id === q.get("item");
  })) $("sheet").value = q.get("item");
  if (q.get("lang") === "en") $("lang1").value = EN_DEF;
  else if (q.get("lang") && LANGS.some(function (x) {
    return x[0] === q.get("lang");
  })) $("lang1").value = q.get("lang");
  function setN(n) {
    var r = document.querySelector('input[name=nlang][value="' + n + '"]');
    if (r) r.checked = true;
  }
  // ลิงก์จากหน้าเอกสารของฉัน: ไม่มีรหัส = ฉบับอังกฤษ-ไทย · EN หรือ TH = ภาษาเดียว · รหัสประเทศ = ภาษาของประเทศนั้นคู่กับไทย
  (function () {
    if (!q.has("cc")) return;
    var cc = String(q.get("cc") || "").toUpperCase();
    if (!cc) {
      $("lang1").value = EN_DEF;
      $("lang2").value = "th";
      setN(2);
      return;
    }
    if (cc === "EN" || cc === "TH") {
      $("lang1").value = cc === "EN" ? EN_DEF : "th";
      setN(1);
      return;
    }
    if (!REC[cc]) return;
    var l = Object.keys(LANG_CC).filter(function (k) {
      return k !== "en" && LANG_CC[k] === cc;
    })[0];
    if (l) $("lang1").value = l;
    $("lang2").value = l === "th" ? EN_DEF : "th";
    setN(2);
    $("c1").value = cc;
    $("c2").value = cc === "TH" ? "" : "TH";
    touched.c1 = true;
    touched.c2 = true;
  })();
  if (q.get("c1")) {
    var c1q = String(q.get("c1")).toUpperCase();
    if (c1q === "TH" || c1q === "INT" || REC[c1q]) {
      $("c1").value = c1q;
      touched.c1 = true;
      if (q.get("st")) pickFirst = String(q.get("st")).split("|").filter(Boolean);
    }
  }
  /* 3 Nov 2026 (คำสั่งเจ้าของ): ค่าที่ลูกค้าตั้งตอนใส่ตะกร้า (ภาษา มาตรฐาน ประเทศที่ตั้งงาน เมือง) ตั้งให้เองเมื่อเปิดใบนั้น
     ใช้เฉพาะเมื่อค่าตรงกับฉบับในลิงก์ (cc) ลิงก์ที่ระบุภาษาหรือมาตรฐานเองมีผลก่อน */
  (function () {
    var cf = null, sv = $("site");
    try {
      cf = (JSON.parse(localStorage.getItem("build_cart_cfg") || "{}") || {})[$("sheet").value] || null;
    } catch (e) {}
      var has = function (v) {
        return sv && v && [].some.call(sv.options, function (o) {
          return o.value === v;
        });
      };
    if (sv) sv.value = has(String(q.get("site") || "").toUpperCase()) ? String(q.get("site")).toUpperCase()
      : cf && has(cf.site) ? cf.site : has($("c1").value) ? $("c1").value : "TH";
    if (!cf) return;
    if (cf.city && !$("f-doc").elements.location.value) $("f-doc").elements.location.value = String(cf.city).slice(0,
      100);
    if (q.get("lang") || q.get("c1")) return;
    var cc = q.has("cc") ? String(q.get("cc") || "").toUpperCase() : null, ls = [cf.l1, cf.n === 2 ? cf.l2 : ""].filter(Boolean),
      local = ls.every(function (l) {
        return base(l) === "th" || base(l) === "en";
      }) && (cf.std === "TH" || cf.std === "INT"), fit = cc === null || ((cc === "" || cc === "EN"
        || cc === "TH") ? local
        : cf.std === cc || ls.some(function (l) {
          return LANG_CC[l] === cc || (window.REGION && window.REGION.langsOf(cc).indexOf(base(l)) >= 0);
        }));
    if (!fit) return;
    var okL = function (l) {
      return LANGS.some(function (x) {
        return x[0] === l;
      });
    };
    setN(cf.n === 1 ? 1 : 2);
    if (okL(cf.l1)) $("lang1").value = cf.l1;
    if (cf.n === 2 && okL(cf.l2)) $("lang2").value = cf.l2;
    if (cf.std && (cf.std === "TH" || cf.std === "INT" || REC[cf.std])) {
      $("c1").value = cf.std;
      $("c2").value = "";
      touched.c1 = true;
      touched.c2 = true;
    }
  })();
  drawLang();
  follow();
  // ยังไม่เข้าสู่ระบบ: บอกตั้งแต่ต้นว่าอะไรดาวน์โหลดได้เลย · เข้าสู่ระบบแล้วกลับมาหน้านี้พร้อมตัวเลือกเดิม
  function keepNext() {
    try {
      sessionStorage.setItem("build_next", "doc.html?item=" + encodeURIComponent($("sheet").value) + "&lang="
        + encodeURIComponent($("lang1").value));
    } catch (e) {}
  }
  $("loginBar").hidden = !!B.token.get();
  $("loginLink").addEventListener("click", keepNext);
  // เข้าสู่ระบบแล้ว: ทำเครื่องหมายใบที่มีสิทธิ์ และบอกว่าได้ฉบับไหน
  var OWN = {};
  /* 28 Nov 2026 (owner): a paid document opened from the member page (go=1) follows the edition bought, and the choices are
     locked: sheet, number of languages, languages, standard country. TH = Thai · EN = English · "" = English + Thai. */
  function lockToEdition(v) {
    var two = !v, fire = function (el) {
      if (el) el.dispatchEvent(new Event("change", { bubbles: true }));
    }, pick = function (sel, code) {
      if (!sel) return;
      var o = [].filter.call(sel.options, function (x) {
        return x.value === code || x.value.indexOf(code + "-") === 0;
      })[0];
      if (o && !(code === "en" && /^en-/.test(sel.value))) sel.value = o.value;
      fire(sel);
    }, r = document.querySelector('input[name=nlang][value="' + (two ? 2 : 1) + '"]');
    if (r) {
      r.checked = true;
      fire(r);
    }
    pick($("lang1"), v === "TH" ? "th" : "en");
    if (two) pick($("lang2"), "th");
    if ($("c1")) {
      $("c1").value = "TH";
      fire($("c1"));
    }
    if ($("c2")) {
      $("c2").value = "";
      fire($("c2"));
    }
    ["sheet", "lang1", "lang2", "c1", "c2"].forEach(function (id) {
      if ($(id)) $(id).disabled = true;
    });
    [].forEach.call(document.querySelectorAll("input[name=nlang]"), function (i) {
      i.disabled = true;
    });
    try { // the card is an extra: a fault in it must not stop the document that the buyer opens
      ownView(v);
    } catch (e) {
      document.body.classList.remove("doc-own");
    }
  }
  /* 30 Nov 2026 (owner): a bought document is not "made" again. The page shows the document, what the purchase fixed (locked),
     and only the job data that prints on its head. */
  function chip(t, val) {
    return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span><small>'
      + t + "</small><b>" + val + "</b></span></li>";
  }
  function goHref(id, v) {
    return "doc.html?item=" + encodeURIComponent(id) + "&cc=" + encodeURIComponent(v) + "&go=1";
  }
  function ownView(v) {
    var id = $("sheet").value, x = sheets.filter(function (y) {
      return y.id === id;
    })[0] || {}, f = $("f-doc"), box = $("ownCard"), others = (OWN[id] || []).filter(function (o) {
      return o !== v;
    }), sv = $("site"), site = sv && sv.selectedOptions && sv.selectedOptions[0] ? sv.selectedOptions[0].textContent.trim() : "",
      img = String(x.img || "").replace("sheets/img/", "sheets/thumb/").replace(/\.png$/, ".jpg");
    document.body.classList.add("doc-own");
    $("dh").innerHTML = "เอกสารของคุณ";
    $("dp").textContent = "ค่าที่เลือกตอนซื้อล็อกไว้ให้แล้ว กรอกข้อมูลงาน ติ๊กหน้างาน แล้วพิมพ์ได้เลย";
    box.hidden = false;
    box.innerHTML = '<div class="card ownc">' + (img ? '<img src="' + esc(img) + '" alt="" width="300" height="424">' : "")
      + '<div><p class="code">' + esc(B.code(x) || id) + "</p><h2>" + esc(x.title || "") + '</h2><ul class="lockl">'
      + chip("ภาษา", esc(B.LANGS[v] || v || "")) + chip("มาตรฐาน", "ไทย") + (site ? chip("กฎหมายที่ตั้งงาน",
        esc(site)) : "")
      + (x.nPro ? chip("จำนวนข้อ", esc(x.nPro)) : "") + '</ul><p class="ownb"><a class="b line sm" href="member.html#docs">เอกสารทั้งหมดของฉัน</a>'
      + (/^[FT]-/.test(id) ? '<a class="b line sm" href="how-' + esc(id) + '.html">วิธีตรวจทีละจุด มีภาพ</a>' : "")
      + others.map(function (o) {
        return '<a class="b line sm" href="' + esc(goHref(id, o)) + '"><span>เปิดฉบับ</span> <span>'
          + esc(B.LANGS[o] || o) + "</span></a>";
      }).join("") + "</p></div></div>";
    if (!$("jobFold")) {
      var d = document.createElement("details");
      d.id = "jobFold";
      d.innerHTML = "<summary>ข้อมูลงานบนหัวเอกสาร (ไม่บังคับ)</summary>";
      [].slice.call(f.children).forEach(function (c) {
        if (!c.classList.contains("opt") && c.id !== "rightInfo" && c.id !== "freeNow") d.appendChild(c);
      });
      f.insertBefore(d, f.firstChild);
    }
    $("makeBtn").textContent = "ใส่ข้อมูลนี้ในเอกสาร";
    $("rightInfo").hidden = true;
  }
  function drawRight() {
    var vs = OWN[$("sheet").value], el = $("rightInfo");
    if (document.body.classList.contains("doc-own")) return;
    el.hidden = !vs;
    el.innerHTML = vs ? "<span>คุณซื้อใบนี้แล้ว เปิดฉบับเต็มได้เลย</span> " + vs.map(function (v) {
      return '<a class="b pri sm" href="' + esc(goHref($("sheet").value, v)) + '"><span>เปิดฉบับ</span> <span>'
        + esc(B.LANGS[v] || v) + "</span></a>";
    }).join(" ") : "";
  }
  $("sheet").addEventListener("change", drawRight);
  if (B.token.get()) B.call("me", { token: B.token.get() }).then(function (r) {
    (r.owned || []).forEach(function (id) {
      var k = B.rootOf(id), v = B.varOf(id);
      if (!OWN[k]) OWN[k] = [];
      if (OWN[k].indexOf(v) < 0) OWN[k].push(v);
    });
    [].forEach.call($("sheet").options, function (o) {
      if (OWN[o.value]) o.textContent = "✓ " + o.textContent;
    });
    drawRight();
    if (!touched.c1) follow(); // 7 พ.ย. 2026: สิทธิ์มาถึงแล้ว เลือกประเทศเริ่มต้นใหม่ตามสิทธิ์ที่ซื้อ
    /* 28 Nov 2026 (owner's order: the paid edition is this system): the link "เปิดเอกสาร" of the member page carries go=1.
       The document of a bought sheet opens at once, in the languages of the edition (cc). Rights are known here. */
    if (q.get("go") === "1" && OWN[$("sheet").value]) {
      lockToEdition(q.has("cc") ? String(q.get("cc") || "").toUpperCase() : OWN[$("sheet").value][0]);
      if ($("f-doc").requestSubmit) $("f-doc").requestSubmit();
      else $("f-doc").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    }
  }).catch(function () {});
  function say(t, bad) {
    var m = $("msg");
    m.hidden = !t;
    m.className = "msg " + (bad ? "bad" : "ok");
    m.textContent = t || "";
    if (t && m.scrollIntoView) m.scrollIntoView({ block: "nearest" }); // 24 Nov 2026: the message sits above the form, so bring it into view
  }

  // ---------- ตัวสร้างฟอร์ม: โครงเดียวกับใบ PDF (gen_sheets.ps1) แต่ข้อความมาจากหลังบ้านตามภาษาที่เลือก ----------
  var D = null, META = {}, IDX = null, fitOn = true; // the document, the job data of the form, the index of the content (doc-record.js)
  var LOCK = window.DocLock; // what can change, and the record of the filled document (doc-lock.js)
  var CE = (function () {
    var e = document.createElement("div");
    try {
      e.contentEditable = "plaintext-only";
      if (e.contentEditable === "plaintext-only") return "plaintext-only";
    } catch (x) {} return "true";
  })();
  var CEA = ' contenteditable="' + CE + '" spellcheck="false"';
  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICO = {
    sun: SVG + '<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg>',
    cloud: SVG + '<path d="M7 18h10.5a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.3 10.2 4 4 0 0 0 7 18z"/></svg>',
    rain: SVG + '<path d="M7 14h10.5a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 6.6 7.2 3.5 3.5 0 0 0 7 14z"/><path d="M8 17l-1 4M12.5 17l-1 4M17 17l-1 4"/></svg>',
    wind: SVG + '<path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 14h15a3 3 0 1 1-3 3"/><path d="M3 19h7"/></svg>',
    lock: '<svg class="lk" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="11" rx="1.5" fill="#000"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>',
    cam: SVG + '<path d="M3 8h4l1.6-2.5h6.8L17 8h4v11H3z"/><circle cx="12" cy="13.3" r="3.3"/></svg>'
  };
  function langs() {
    return [D.lang1, D.lang2, D.lang3].filter(Boolean);
  }
  function at(c) {
    return ' lang="' + c + '" dir="' + (RTL[c] ? "auto" : "ltr") + '"';
  }
  // ข้อความหลักกับบรรทัดภาษาถัดไป
  function M(arr) {
    var cs = langs();
    return (arr || []).map(function (t, i) {
      var c = cs[i] || "en";
      return "<span" + (i ? ' class="l2' + (i === 2 ? " l3" : "") + '"' : "") + at(c) + ">" + esc(t)
        + "</span>";
    }).join("");
  }
  // ป้ายกำกับ: ภาษาหลัก + ภาษาถัดไปตัวเล็ก
  function Lab(arr) {
    var cs = langs();
    return '<span class="lb">' + (arr || []).map(function (t, i) {
      var c = cs[i] || "en";
      return i ? "<i" + at(c) + ">" + esc(t) + "</i>" : "<span" + at(c) + ">" + esc(t) + "</span>";
    }).join(" ") + "</span>";
  }
  // ทุกภาษาในบรรทัดเดียว
  function One(arr) {
    var cs = langs();
    return (arr || []).map(function (t, i) {
      return "<span" + at(cs[i] || "en") + ">" + esc(t) + "</span>";
    }).join(" ");
  }
  function Sla(arr) {
    return (arr || []).map(esc).join(" / ");
  }
  var UNIT = "mm|cm|m²|m³|m|t|kg|kN|MPa|°C|%|s|min|h|days?|hours?|A|V|Ω|MΩ|bar|kPa|in\\.|ft|psi|°F|lb|gal|มม\\.|ซม\\.|ตร\\.ม\\.|ลบ\\.ม\\.|ม\\.|กก\\.|ตัน|นาที|ชม\\.|วัน|องศา|ซม";
  var BLANK = new RegExp("_{2,}( (?:" + UNIT + ")(?=[\\s,.;·)]|$))?", "g"), SPLIT = /\s+·\s+|;\s+|；\s*|؛\s*/;
  function nBlank(s) {
    return (String(s || "").match(/_{2,}/g) || []).length;
  }
  // กล่องกรอกอยู่บรรทัดหลัก บรรทัดถัดไปมีเลขชี้กล่องเดียวกัน (กรอกครั้งเดียว) · หน่วยไม่แยกจากกล่อง
  function boxed(s, num, k) {
    var out = "", last = 0, m, re = new RegExp(BLANK.source, "g"), str = String(s || "");
    while ((m = re.exec(str))) {
      k.n++;
      out += esc(str.slice(last, m.index)) + '<span class="fb">' + (num ? '<span class="bn">' + k.n
        + "</span>" : "") + '<span class="bl"' + CEA + "></span>" + esc(m[1] || "") + "</span>";
      last = m.index + m[0].length;
    }
    return out + esc(str.slice(last));
  }
  function numbered(s, k) {
    var out = "", last = 0, m, re = /_{2,}/g, str = String(s || "");
    while ((m = re.exec(str))) {
      k.n++;
      out += esc(str.slice(last, m.index)) + '<span class="bn">' + k.n + "</span>";
      last = m.index + m[0].length;
    }
    return out + esc(str.slice(last));
  }
  function Bi(arr, bul) {
    arr = arr || [];
    var cs = langs(), n = nBlank(arr[0]), same = arr.length > 1 && n > 0 && arr.slice(1).every(function (s) {
      return nBlank(s) === n;
    });
    return arr.map(function (t, i) {
      var k = { n: 0 }, c = cs[i] || "en", parts = bul ? String(t || "").split(SPLIT).filter(Boolean) : [String(t
        || "")];
      var cell = function (p) {
        return i === 0 || !same ? boxed(p, same, k) : numbered(p, k);
      }, body = parts.length > 1 ? '<span class="mb">' + parts.map(function (p) {
        return "<span>" + cell(p) + "</span>";
      }).join("") + "</span>" : cell(parts[0] || "");
      return "<span" + (i ? ' class="l2' + (i === 2 ? " l3" : "") + '"' : "") + at(c) + ">" + body
        + "</span>";
    }).join("");
  }
  function docCode(d) { // รหัสเอกสาร: -P ฉบับเต็ม · -F ฉบับฟรี · ต่อท้ายด้วยรหัสภาษา ยกเว้นฉบับอังกฤษ-ไทย
    var base = String(d.code || ("BX-" + d.id.replace("-", "") + "-P")).replace(/-[PF]$/, "") + "-"
      + (d.owned ? "P" : "F"), cs = [d.lang1, d.lang2].filter(Boolean);
    return base + (cs.length === 2 && cs.indexOf("en") >= 0 && cs.indexOf("th") >= 0 ? "" : "-" + cs.join("-").toUpperCase());
  }
  function ctryName(c) {
    var cs = langs();
    return cs.every(function (x) {
      return x === "th";
    }) ? c.th : cs.indexOf("th") >= 0 ? c.en + " (" + c.th + ")" : c.en;
  }
  function stdText() {
    var d = D;
    return (d.ctry || []).map(ctryName).join(" + ") + (d.stdName ? " · " + d.stdName : "");
  }
  function keyPlan() {
    var L = D.lab, s = '<svg viewBox="0 0 22 15.5" fill="none" stroke="#000" stroke-width=".2" font-family="Arial" font-size="1.7" text-anchor="middle" aria-hidden="true">',
      x, y;
    for (x = 0; x <= 8; x++) for (y = 0; y <= 7; y++) s += '<circle cx="' + (3.6 + 1.5 * x) + '" cy="'
      + (3.6 + 1.6 * y) + '" r=".13" fill="#8A939E" stroke="none"/>';
    s += '<rect x="3.0" y="2.95" width="13.2" height="12.3" stroke-width=".22"/>';
    for (x = 0; x <= 4; x++) s += '<rect x="' + (3.25 + 2.6 * x) + '" y=".35" width="2.15" height="1.9" stroke-width=".16"/>';
    for (y = 0; y <= 3; y++) s += '<rect x=".3" y="' + (3.35 + 3.0 * y) + '" width="2.2" height="2.3" stroke-width=".16"/>';
    s += '<circle cx="19.15" cy="7.2" r="2.45" stroke-width=".22"/><path d="M19.15 4.4v.6M19.15 9.4v.6M16.35 7.2h.6M21.35 7.2h.6" stroke-width=".2"/><circle cx="19.15" cy="7.2" r=".18" fill="#000" stroke="none"/>';
    s += '<text x="19.15" y="12.3" fill="#000" stroke="none" font-size="1.45">' + esc(L.north[0])
      + "</text>" + (L.north[1] ? '<text x="19.15" y="14.1" fill="#3F4A58" stroke="none" font-size="1.45">'
        + esc(L.north[1]) + "</text>" : "") + "</svg>";
    return '<div class="kpc"><b>' + esc(L.kp[0]) + (L.kp[1] ? " <span>" + esc(L.kp[1]) + "</span>" : "")
      + "</b>" + s + "</div>";
  }
  function head(kind, plan) {
    var d = D, L = d.lab, cs = langs(), tt = d.title || [], brand = /^T-/.test(d.id) ? L.brandT : L.brandF;
    return '<header class="hd' + (plan ? " kp" : "") + '"><div class="lg"><div><img class="bx-word" src="img/logo-wordmark.png" alt="BIXBUILD">'
      + brand.map(function (x, i) {
        return "<span" + at(cs[i] || "en") + ">" + esc(x) + "</span>";
      }).join("") + '</div></div><div class="ti"><small>' + kind + "</small><h1" + at(cs[0]) + ">"
      + esc(tt[0]) + "</h1>" + tt.slice(1).map(function (x, i) {
        return "<h2" + at(cs[i + 1] || "en") + ">" + esc(x) + "</h2>";
      }).join("") + '</div><div class="cd"><div data-k="hd.no"><b>' + Sla(L.sheetNo) + '</b><span class="w"'
      + CEA
      + '></span></div><div data-k="hd.date"><b>' + Sla(L.dateChk) + '</b><span class="w"' + CEA + ">"
      + esc((META && META.date)
        || "") + "</span></div></div>"
      + (plan ? keyPlan() : "") + "</header>";
  }
  function kindLine(arr) { // the small line over the title, in all languages of the document
    var cs = langs();
    return arr.map(function (t, i) {
      return "<span" + at(cs[i] || "en") + ">" + esc(t) + "</span>";
    }).join(" · ");
  }
  function info(rows) { // [label, text, name of the field]
    return '<section class="info">' + rows.map(function (r, i) {
      return '<div data-k="info.' + r[2] + '"' + (i === rows.length - 1 && rows.length % 2 ? ' class="wide"' : "")
        + ">" + Lab(r[0])
        + '<span class="iv w"' + CEA + ">" + esc(r[1] || "") + "</span></div>";
    }).join("") + "</section>";
  }
  function strip() {
    var d = D, L = d.lab, wx = "<div>" + '<span class="lb">' + esc(L.weather[0]) + (L.weather[1] ? "<i>"
      + esc(L.weather[1]) + "</i>" : "") + "</span>" + ["sun", "cloud", "rain", "wind"].map(function (k) {
        return '<span class="wx" data-k="wx.' + k + '"><b class="tick"></b>' + ICO[k] + '<span class="wt">'
          + esc(L[k][0])
          + (L[k][1] ? " <small>" + esc(L[k][1]) + "</small>" : "") + "</span></span>";
      }).join("") + "</div>", g = "";
    if (d.gauge) g = '<div class="gauge"><span class="lb">' + esc(L.gauge[0]) + (L.gauge[1] ? "<i>"
      + esc(L.gauge[1]) + "</i>" : "") + "</span>" + [0.1, 0.2, 0.3, 0.5, 1, 2, 3].map(function (w) {
        return '<span class="gb"><i style="width:' + w + 'mm"></i>' + w.toFixed(1) + "</span>";
      }).join("") + '<span class="cal"><i></i>' + esc(L.cal[0]) + (L.cal[1] ? "<br>" + esc(L.cal[1]) : "")
      + "</span></div>";
    return '<div class="strip">' + wx + g + "</div>";
  }
  function notices() { // คำเตือนเฉพาะงาน · ค่าของประเทศ · เอกสารแปลด้วยเครื่อง
    var d = D, L = d.lab, h = d.warnTxt ? '<p class="warn">' + M(d.warnTxt) + "</p>" : "";
    if ((d.ccs || []).some(function (c) {
      return c !== "TH";
    })) h += '<p class="warn">' + M(L.cnote) + "</p>";
    if (d.rgs && d.rgs.length && L.rgn) h += '<p class="warn">' + M(L.rgn) + " " + esc(d.rgs.join(", "))
      + "</p>"; // C19
    if (d.nWeak && L.weakN) h += '<p class="warn">' + M(L.weakN) + "</p>"; // C19
    return h;
  }
  function c19o(o, L) { // C19: ป้ายค่าภูมิภาค และค่าที่ต่ำกว่าที่ตั้งงาน ในตัวเลือก
    return (o.rg && L.rgv ? '<span class="rf2 rgv">' + One(L.rgv) + " " + esc(o.rg) + "</span>" : "")
      + (o.weak && L.weakO ? '<span class="rf2 wk">' + One(L.weakO) + "</span>" : "");
  }
  function c19x(r, L) { // C19: ป้ายค่าภูมิภาค และคำเตือนค่าต่ำกว่าที่ตั้งงาน พร้อมค่าของที่ตั้งงาน (คำตอบ Q41)
    return (r.rg && L.rgv ? '<div class="rf rgv">' + One(L.rgv) + " " + esc(r.rg) + "</div>" : "")
      + (r.weak && L.weak ? '<div class="weak">' + One(L.weak) + " " + esc(r.weak.cc) + " · " + Bi(r.weak.cr,
        true)
        + (r.weak.ref ? '<span class="rf2">' + esc(r.weak.ref) + "</span>" : "") + "</div>" : "");
  }
  function crCell(r, n) {
    var L = D.lab, ex = c19x(r, L);
    if (r.opts) return '<div class="opts2">' + r.opts.map(function (o) {
      return '<label class="pick' + (o.tag ? " ptag" : "") + (o.weak ? " pweak" : "") + '" data-cc="'
        + esc(o.cc) + '"><input type="radio" name="pk'
        + n + '" value="' + esc(o.cc) + '"><span class="tk" aria-hidden="true"></span><span class="ctag">'
        + esc(o.tag || o.cc) + '</span><span class="ptx">' + Bi(o.cr, true) + (o.ref ? '<span class="rf2">'
          + esc(o.ref) + "</span>" : "") + c19o(o, L) + "</span></label>";
    }).join("") + "</div>" + ex;
    return Bi(r.cr, true) + (r.jref ? '<div class="rf">' + One(L.also) + " " + esc(r.jref) + "</div>" : "")
      + (r.ref ? '<div class="rf">' + One(L.ref) + " " + One(r.ref) + "</div>" : "") + ex;
  }
  function thw(c) {
    var s = (c || []).join(" ");
    return /\bdate\b|วันที่/i.test(s) ? ' style="min-width:15mm"' : /\btime\b|เวลา/i.test(s) ? ' style="min-width:13mm"' : /\bno\.|เลข/i.test(s)
      ? ' style="min-width:11mm"' : "";
  }
  function blankRows(cols, rows) {
    var o = "", i, j;
    for (i = 0; i < rows; i++) {
      o += "<tr>";
      for (j = 0; j < cols; j++) o += '<td class="w"' + CEA + "></td>";
      o += "</tr>";
    }
    return o;
  }
  function recTable(x, i) {
    var L = D.lab;
    return '<div class="keep"><h3>' + M(x.title) + (x.plain && D.owned ? "<small>" + One(L.measS)
      + "</small>" : "") + '</h3><table class="rec" data-k="rec.' + i + '"><thead><tr><th style="width:9mm">'
      + M(L.seq)
      + "</th>" + x.cols.map(function (c) {
        return "<th" + thw(c) + ">" + M(c) + "</th>";
      }).join("") + "</tr></thead><tbody>" + blankRows(x.cols.length + 1, x.n) + "</tbody></table></div>";
  }
  function sign(roles) { // the names of 2 or 3 signature boxes in the labels: sCon, sSup, sOwn, sIns, sAck
    var L = D.lab;
    return '<div class="sig c' + roles.length + '">' + roles.map(function (k) {
      return '<div data-k="sig.' + k.slice(1).toLowerCase() + '"><h4>' + M(L[k]) + "</h4>" + [L.company,
        L.signature, L.name, L.position, L.date].map(function (f) {
          return "<p>" + Lab(f) + '<span class="w"' + CEA + "></span></p>";
        }).join("") + "</div>";
    }).join("") + "</div>";
  }
  function notesBox(lab, n) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<span class="w"' + CEA + "></span>";
    return '<div class="nt" data-k="nt"><b>' + One(lab) + "</b>" + s + "</div>";
  }
  function rpBar(extra) {
    var d = D, L = d.lab;
    return '<div class="rp" data-k="rp"><b>' + M(L.rp) + "</b><span>" + esc(docCode(d)) + " " + esc((d.title
      || [])[0]) + '</span><span class="f">' + One(L.rpSheet) + ' <span class="w"' + CEA + '></span></span><span class="f">'
      + One(L.date) + ' <span class="w"' + CEA + "></span></span>" + (extra ? '<span class="f">' + One(L.rpNo)
        + ' <span class="w"' + CEA + "></span></span>" : "") + "</div>";
  }
  function freeRefs() {
    var d = D, L = d.lab, th = langs()[0] === "th", list = d.frefs || [], cc0 = (d.ccs || [])[0];
    if (cc0 && cc0 !== "TH" && cc0 !== "INT") { // ฉบับฟรีอ้างอิงมาตรฐานของประเทศที่เลือก
      var sd0 = window.StdPick ? window.StdPick.data(cc0, d.id) : null, nm = d.used ? d.used : d.picked
        && d.picked.length
        ? d.picked : sd0 ? sd0.s : (REC[cc0] && REC[cc0].codeName ? [REC[cc0].codeName] : []); // 14 พ.ย. 2026: d.used = เฉพาะมาตรฐานที่ใช้จริงในใบนี้
      return nm.length ? " · " + One(L.refsShort) + ": " + nm.slice(0, 4).map(esc).join(" · ") + " ("
        + One(L.refsFull) + ")" : "";
    }
    if (!list.length) return "";
    return " · " + One(L.refsShort) + ": " + list.map(function (x) {
      return esc(th ? x[0] : (x[5] || x[0])) + " " + esc(th ? x[1] : (x[2] || x[1]));
    }).join(" · ") + " (" + One(L.refsFull) + ")";
  }
  function upBox() { // ฉบับฟรีบอกว่าฉบับเต็มมีอะไรเพิ่ม เหมือนใบ PDF
    var d = D, L = d.lab, code = String(d.code || ("BX-" + d.id.replace("-", "") + "-P")).replace(/-[PF]$/,
      "") + "-P", base = window.SITE && window.SITE.site && window.SITE.site.url ? String(window.SITE.site.url).replace(/\/+$/,
        "") + "/" : "";
    return '<div class="up"><b>' + One(L.upT) + " · " + esc(code) + "</b><ul><li>" + One(L.upItems)
      + ": " + d.nPro + "</li><li>" + One(L.upStages) + ": " + d.nStages + "</li><li>" + One(L.upH)
      + ": " + d.nHold + "</li><li>" + One(L.up2L) + "</li><li>" + One(L.upRec) + "</li><li>" + One(L.upDef)
      + "</li><li>" + One(L.upPh) + "</li><li>" + One(L.upSign) + '</li></ul><div style="margin-top:1mm">'
      + One(L.upMore) + ": " + esc(base + "sheets.html") + "</div></div>";
  }
  // 26 Dec 2026 (owner: a free document has one language): the free Thai sheet leaves out an English gloss in brackets after the
  // Thai words, such as (shop drawing). The paid sheet is unchanged. gen_sheets.ps1 has the same rule for the free PDF.
  function plainTh(arr) {
    return D.lang1 !== "th" ? arr : (arr || []).map(function (t) {
      return String(t || "").replace(/\s*\([A-Za-z]{3,}(?: [A-Za-z]{2,})+\)/g, "");
    });
  }
  function freeForm(m) {
    var d = D, L = d.lab, kind = kindLine((/^T-/.test(d.id) ? L.kindFT : L.kindF).map(function (t, i) {
      return t + " · " + d.nFree + " " + ((L.keyN || [])[i] || "");
    }));
    var rows = [[L.project, m.project, "project"], [L.area, m.location, "location"], [L.contractor,
      m.contractor, "contractor"],
      [L.drawing, "", "drawing"]];
    if ((d.ccs || []).some(function (c) {
      return c !== "TH";
    })) rows.push([L.std, stdText(), "std"]);
    var h = head(kind, false) + info(rows) + notices();
    h += '<table class="chk"><colgroup><col style="width:8mm"><col style="width:70mm"><col style="width:68mm"><col style="width:8mm"><col style="width:8.5mm"><col></colgroup><thead><tr><th>'
      + M(L.no) + "</th><th>" + M(L.hItems) + "</th><th>" + M(L.hCrit) + "</th><th>C</th><th>NC</th><th>"
      + M(L.hRem) + "</th></tr></thead><tbody>";
    var n = 0;
    d.stages.forEach(function (st) {
      st.items.forEach(function (r) {
        h += '<tr data-i="' + esc(IDX.items[n++].id) + '"' + (r.warn ? ' class="fl"' : "") + '><td class="n">'
          + n + (r.warn ? " ⚑" : "")
          + '</td><td class="it">' + Bi(plainTh(r.it), false) + '</td><td class="cr">' + crCell(r, n)
          + '</td><td class="bx"></td><td class="bx"></td><td class="w"'
          + CEA + "></td></tr>";
      });
    });
    h += '</tbody></table><p class="lgd">C = ' + One(L.cC) + " · NC = " + One(L.cNC) + " · " + One(L.lgFree)
      + freeRefs() + "</p>";
    var hasRec = (d.recs || []).length > 0;
    var tail = '<div class="keep"><p class="sh2 top">' + M(L.sh2) + "</p>" + sign(["sIns", "sAck"])
      + "</div>" + notesBox(L.notesF,
        hasRec ? 2 : 4) + upBox() + '<p class="fine">' + One(L.fine) + " · " + One(L.freeShare) + "</p>"
      + flagNote();
    // 28 Nov 2026 (hub Q14): the drawing uses the free space of a page that ends anyway: before the record page (which starts on a
    // new page), or after the last block when the free sheet is one page, so page 1 stays the whole free sheet
    if (hasRec) h += figBlock() + '<div class="pb">' + rpBar(false) + d.recs.map(recTable).join("")
      + tail + "</div>";
    else h += tail + figBlock();
    return h;
  }
  function flagNote() {
    var d = D, L = d.lab;
    return d.machine ? '<p class="fine">' + One(L.flag) + "</p>" : "";
  }
  /* 28 Nov 2026 (hub Q14) · 29 Nov 2026 (owner: the line drawings were hard to read): one picture for each check point, with its text.
     Data: doc-draw.js (window.DOCDRAW, made by gen_draw_web.ps1) · pictures: sheets/draw/<id>-<n>.svg next to this script.
     Professional edition: bold = item number of the check table · free edition: its own row number ("—" = professional edition only).
     The text is Thai and English. A document in another language uses the English line. A picture cites no standard.
     The picture has an empty alt text, because the text under it says the same thing. */
  var DRAW_ROOT = (document.currentScript && document.currentScript.src || "").replace(/[?#].*$/, "").replace(/[^\/]*$/,
    "");
  var FIG = {
    th: {
      t: "ภาพประกอบจุดตรวจ",
      pro: "เฉพาะฉบับมืออาชีพ",
      note: "✓ ควรเป็น · ✕ ต้องแก้ · วงส้ม = จุดที่ต้องดู · เลขตัวหนา = เลขข้อในตารางตรวจ · ภาพช่วยอธิบาย ไม่มีมาตราส่วน ไม่ใช่แบบก่อสร้าง ให้ยึดแบบและข้อกำหนดของงาน"
    },
    en: {
      t: "CHECK POINT PICTURES", // capitals like the other headings of the English sheet
      pro: "professional edition only",
      note: "✓ as it should be · ✕ needs correction · Orange ring = where to look · Bold number = item number in the check table · The pictures explain. They are not to scale and not construction drawings. The drawings and the specification of the job come first."
    }
  };
  function figKey(c) {
    return /^th/.test(String(c || "")) ? "th" : "en";
  }
  function figBlock() {
    var d = D, g = window.DOCDRAW && window.DOCDRAW.sheets ? window.DOCDRAW.sheets[d.id] : null;
    if (!g || !g.p || !g.p.length || !DRAW_ROOT) return "";
    var ks = [];
    langs().forEach(function (c) { // one line per language of the document; a second language with the same text is not repeated
      var k = figKey(c);
      if (ks.indexOf(k) < 0) ks.push(k);
    });
    var tx = function (f) {
      return ks.map(function (k, i) {
        return "<span" + (i ? ' class="l2"' : "") + ' lang="' + k + '">' + esc(FIG[k][f]) + "</span>";
      }).join("");
    };
    var rows = g.p.map(function (p) {
      var no = d.owned ? p.i : p.f, txt = ks.map(function (k, i) {
        return "<span" + (i ? ' class="l2"' : "") + ' lang="' + k + '">' + esc(p[k]) + "</span>";
      }).join("");
      return '<li data-s="' + esc((p.s || []).join(" ")) + '"><span class="fp"><img src="' + esc(DRAW_ROOT
        + "sheets/draw/" + d.id + "-" + p.n + ".svg") + '" width="' + window.DOCDRAW.w + '" height="'
        + window.DOCDRAW.h + '" alt=""></span><span class="ft"><b class="fi">'
        + esc(no || "—") + "</b> " + txt + (no ? "" : ' <span class="pro" lang="' + ks[0] + '">(' + esc(FIG[ks[0]].pro)
          + ")</span>") + "</span></li>";
    }).join("");
    return '<div class="fig keep"><h3>' + tx("t") + '</h3><ol class="figl n' + g.p.length + '">' + rows
      + '</ol><p class="fnote">' + tx("note") + "</p></div>";
  }
  function proForm(m) {
    var d = D, L = d.lab, isT = /^T-/.test(d.id), intl = (d.ccs || []).some(function (c) {
      return c !== "TH";
    }), lawText = (d.ctry || []).filter(function (c) {
      return c.cc !== "INT";
    }).map(ctryName).join(" + "), two = langs().length > 1;
    // 28 Nov 2026 (owner): every job field typed on the form prints in the sheet, so nobody writes it again on paper
    var rows = [[L.project, m.project, "project"], [L.location, m.location, "location"], [L.contractor,
      m.contractor, "contractor"],
      [L.supervisor, m.supervisor, "supervisor"], [L.drawRev, m.drawRev, "drawing"], [L.areaGrid, m.area,
        "area"],
      [L.refer, stdText(), "std"], [L.time, "", "time"]];
    if (intl) rows.push([L.law, lawText ? lawText + " · Annex B" : "", "law"], [L.licensed, "",
      "licensed"], [L.permit, "", "permit"]);
    var h = head(kindLine(isT ? L.kindPT : L.kindP), true) + info(rows) + strip() + notices()
      + '<p class="sh1">' + M(L.sh1) + "</p>";
    var cm = d.cmp || {};
    if (cm.same || cm.diff || cm.none || cm.own) h += '<div class="cmpb"><b>' + One(L.cmpT) + "</b>"
      + [[cm.same, L.cmpS], [cm.diff, L.cmpD], [cm.own, L.cmpO], [cm.none, L.cmpN]].filter(function (x) {
        return x[0];
      }).map(function (x) {
        return '<span class="cm"><em>' + x[0] + "</em><span>" + M(x[1]) + "</span></span>";
      }).join("") + "</div>";
    h += '<table class="chk"><colgroup><col style="width:8mm"><col style="width:10mm"><col style="width:55mm"><col style="width:60mm"><col style="width:15mm"><col style="width:7mm"><col style="width:7mm"><col style="width:8mm"><col></colgroup><thead><tr><th>'
      + esc(L.no[0]) + "</th><th>" + M(L.point) + "</th><th>" + M(L.hItems) + "</th><th>" + M(L.hCrit)
      + "</th><th>" + M(L.method) + "</th><th>C</th><th>NC</th><th>N/A</th><th>" + M(L.hRem) + "</th></tr></thead>";
    var n = 0;
    d.stages.forEach(function (st, si) {
      h += '<tbody class="sg" data-sg="' + si + '"><tr class="st"><td colspan="9">' + (si + 1) + ". "
        + M(st.name) + "</td></tr>";
      st.items.forEach(function (r, ii) {
        n++;
        if (ii === 1) h += '</tbody><tbody data-sg="' + si + '">';
        var isH = r.p === "H";
        h += '<tr data-i="' + esc(IDX.items[n - 1].id) + '"' + (isH || r.warn ? ' class="' + (isH ? "hp" : "")
          + (r.warn ? " fl" : "") + '"' : "")
          + '><td class="n">' + (si + 1) + "." + (ii + 1) + (r.warn ? " ⚑" : "") + '</td><td class="pt"><b class="'
          + esc(r.p) + '">' + esc(r.p) + "</b>" + (isH ? ICO.lock : "") + '</td><td class="it">' + Bi(r.it,
            false) + '</td><td class="cr">' + crCell(r, n) + '</td><td class="hw">' + M(r.m) + '</td><td class="bx"></td><td class="bx"></td><td class="bx"></td>'
          + (isH ? '<td style="vertical-align:bottom"><span class="ph">' + ICO.cam + One(L.photo)
            + '<i class="w"' + CEA + "></i></span></td>" : '<td class="w"' + CEA + "></td>") + "</tr>";
      });
      h += "</tbody>";
    });
    h += '</table><p class="lgd"><span class="lg1">C = ' + One(L.cC) + '</span> · <span class="lg1">NC = '
      + One(L.cNC) + '</span> · <span class="lg1">N/A = ' + One(L.cNA) + '</span><br><span class="lg1"><span class="mk H">H</span>'
      + One(L.lgH) + '</span> · <span class="lg1"><span class="mk W">W</span>' + One(L.lgW) + '</span> · <span class="lg1"><span class="mk">R</span>'
      + One(L.lgR) + '</span> · <span class="lg1"><span class="mk S">S</span>' + One(L.lgS) + "</span><br>"
      + (two ? '<span class="lg1"><span class="bn">1</span>' + One(L.lgBox) + "</span><br>" : "") + '<span class="lg1">'
      + One(L.lgPlan)
      + "</span></p>"; // 24 Nov 2026 (owner): one group per line, items never split, aligned to the start

    // ผลการตรวจ ลายเซ็น 3 ฝ่าย วิธีใช้ หมายเหตุ
    // data-part marks the blocks that the print choice can leave out (stages: data-sg on each tbody)
    h += '<div data-part="sign"><div class="keep"><h3>' + M(L.result) + '</h3><div class="res" data-k="res"><span><b class="tick"></b>'
      + One(L.r1) + '</span><span><b class="tick"></b>' + One(L.r2.slice(0, 1)) + ' <span class="bl"'
      + CEA
      + "></span>" + L.r2.slice(1).map(function (x, i) {
        return '<span class="l2"' + at(langs()[i + 1]) + ">" + esc(x) + "</span>";
      }).join("") + '</span><span><b class="tick"></b>' + One(L.r3) + '</span><span class="ipc">'
      + One(L.ipc) + ' <span class="bl"' + CEA + '></span></span></div><p class="sh2">' + M(L.sh2)
      + "</p>" + sign(["sCon", "sSup", "sOwn"]) + "</div>";
    h += '<ol class="use">' + [L.use1, L.use2, L.use3, L.use4, L.use5].map(function (u) {
      return "<li>" + M(u) + "</li>";
    }).join("") + "</ol>" + notesBox(L.notesP, 4);
    h += '<p class="fine">' + One(L.fine) + " · " + One(L.proOnly) + "</p>" + flagNote() + "</div>";
    // แผ่นบันทึก: หน้าใหม่ พิมพ์เพิ่มได้ตามจำนวนรายการ
    h += '<div class="pb" data-part="rec">' + rpBar(true) + '<p class="addn">' + One(L.rpAdd) + "</p>"
      + (d.recs
        || []).map(recTable).join("");
    h += '<div class="keep"><h3>' + M(L.defT) + "<small>" + One(L.defS) + '</small></h3><table class="rec" data-k="def"><thead><tr><th style="width:9mm">'
      + M(L.seq) + '</th><th style="width:14mm">' + M(L.dItem) + '</th><th style="width:30mm">' + M(L.dLoc)
      + "</th><th>" + M(L.dFound) + '</th><th style="width:38mm">' + M(L.dFix) + '</th><th style="width:17mm">'
      + M(L.dDue) + '</th><th style="width:23mm">' + M(L.dRe) + "</th></tr></thead><tbody>" + blankRows(7,
        8) + "</tbody></table></div>";
    h += '<div class="keep"><h3>' + M(L.phT) + "<small>" + One(L.phS) + '</small></h3><table class="rec" data-k="ph"><thead><tr><th style="width:14mm">'
      + M(L.phNo) + '</th><th style="width:14mm">' + M(L.dItem) + '</th><th style="width:38mm">' + M(L.dLoc)
      + "</th><th>" + M(L.phSub) + '</th><th style="width:27mm">' + M(L.phDt) + "</th></tr></thead><tbody>"
      + blankRows(5, 7) + "</tbody></table></div></div>";
    // 29 Nov 2026 (hub Q14): the drawing goes after the record sheets, where the last record page has free space (measured on 116 PDFs)
    return h + figBlock() + '<div data-part="annex">' + annexes() + "</div>";
  }
  function refRow(x) {
    var cs = langs(), hasTh = cs.indexOf("th") >= 0, onlyTh = cs.every(function (c) {
      return c === "th";
    }), code = onlyTh ? x[0] : (x[5] || x[0]), by = onlyTh ? x[3] : (x[6] || x[3]);
    return "<li><b>" + esc(code) + "</b> " + esc(hasTh ? x[1] : (x[2] || x[1])) + (hasTh && !onlyTh
      && x[2] ? '<span class="l2">' + esc(x[2]) + "</span>" : "") + (by ? ' <span style="color:#3F4A58">('
        + esc(by) + ")</span>" : "") + "</li>";
  }
  function relBlock(cc) { // 3 Nov 2026: กฎหมายที่เกี่ยวข้องของประเทศที่ตั้งงาน (ผังเมือง ที่ดิน ผู้อนุญาต วิศวกร สถาปนิก อัคคีภัย ไฟฟ้า ความปลอดภัย สิ่งแวดล้อม มาตรฐาน)
    var list = (window.LAWREL || {})[cc] || [], TOP = [["plan", "Town planning and land use"], ["land",
      "Land"], ["gov",
        "Local permit authority"], ["eng", "Engineers"], ["arch", "Architects"], ["fire",
          "Fire safety"], ["elec", "Electrical"],
      ["osh", "Occupational safety and health"], ["env", "Environment"], ["std",
        "Technical standards"]], site = window.SITE
      && window.SITE.site && window.SITE.site.url ? String(window.SITE.site.url).replace(/\/+$/, "") : "";
    if (!list.length) return "";
    // the last line: the link to the laws page (admin only in scope 3ed, 21 Nov 2026 Q62), and the meaning of the star when a law has one
    var notes = [window.REGION && REGION.scope3 && REGION.scope3() ? "" : '<b><span data-en="Official links">Official links</span>:</b> '
      + esc(site + "/laws.html#" + cc), list.every(function (r) {
        return r.o;
      }) ? "" : '* <span data-en="confirm with the authority">confirm with the authority</span>'].filter(Boolean);
    var body = function (r) {
      return r.b ? " · " + esc(cc === "TH" ? thaiWords(r.b) : r.b) : "";
    };
    return '<div class="lawc"><h4><span data-en="Related laws">Related laws</span></h4>' + TOP.map(function (t) {
      var it = list.filter(function (r) {
        return r.t === t[0];
      });
      return it.length ? '<div><b><span data-en="' + esc(t[1]) + '">' + esc(t[1]) + "</span>:</b> "
        + it.map(function (r) {
          return esc(lawName(r.n, r.l)) + body(r)
            + (r.s === "draft" ? ' [<span data-en="draft, not yet in force">draft, not yet in force</span>]' : r.s
              ? ' [<span data-en="passed, not yet in force">passed, not yet in force</span>]' : "") // 7 Nov 2026
            + (r.o ? "" : " *");
        }).join("; ") + "</div>" : "";
    }).join("") + (notes.length ? "<div>" + notes.join(" · ") + "</div>" : "") + "</div>";
  }
  /* 24 Dec 2026: a Thai document gives the official Thai name first. The English name follows only when the document is also English. */
  function lawName(en, local) {
    var cs = langs();
    if (!local) return en;
    if (cs[0] !== "th" || !/[\u0E00-\u0E7F]/.test(local)) return en + " (" + local + ")";
    return local + (cs.length > 1 ? " (" + en + ")" : "");
  }
  function thaiWords(t) { // the Thai name of a Thai authority in a Thai document
    return langs()[0] === "th" && window.StdPick && window.StdPick.thai ? window.StdPick.thai(t) : t;
  }
  function lawBlock(cc, c, tag) {
    var r = REC[cc] || null, x = (c && c.law) || {};
    if (!r && !c) return "";
    var tx = function (t) {
      return '<span data-en="' + esc(t) + '">' + esc(t) + "</span>";
    }, row = function (k, v, keep) {
      return v ? "<div><b>" + tx(k) + ":</b> " + (keep ? esc(v) : tx(v)) + "</div>" : "";
    }, name = window.StdPick ? window.StdPick.labelIn(cc, langs()[0]) : r ? r.country : (c ? c.en : cc); // คำบนภาคผนวกตามภาษาของเอกสาร ชื่อทางการและลิงก์คงเดิม
    return '<div class="lawc"><h4>' + esc(name) + "</h4>" + (tag ? "<div><b>" + tx(tag) + "</b></div>" : "")
      + (r ? row("Law", lawName(r.lawName, r.lawNameLocal), true) + row("Authority", r.authority) + row("Code",
        thaiWords(r.codeName), true) + row("Standards body", thaiWords(r.standardsBody), true) + row("Licensed persons",
          r.licensed) : "")
      + row("Permit body", x.permitBody) + row("Mandatory inspections", x.mandatoryInspections) + row("Licensed persons (detail)",
        x.licensedPersons) + row("Statutory language", x.statutoryLanguage) + row("Notes", x.notes)
      + (r ? row("Source", r.sourceUrl, true) + row("Source 2", r.sourceUrl2, true) + row("Checked",
        r.checked + " · " + thaiWords(r.confidence), true) : "") + (x.sources && x.sources.length ? row("More sources",
          x.sources.join(" · "), true) : "") + "</div>";
  }
  function evOf(name) { // หน้าทางการของมาตรฐานชื่อนี้ จากทุกประเทศที่เลือก (ชื่อตรงกัน หรือชื่อหนึ่งขึ้นต้นด้วยอีกชื่อ)
    var R = window.DOCREFS && window.DOCREFS.cc, hit = "";
    if (!R || !name) return "";
    (D.ctry || []).forEach(function (c) {
      var ev = R[c.cc] && R[c.cc].ev;
      if (!ev || hit) return;
      if (ev[name]) hit = ev[name];
      else Object.keys(ev).some(function (k) {
        if (k.indexOf(name) === 0 || name.indexOf(k) === 0) {
          hit = ev[k];
          return true;
        }
        return false;
      });
    });
    return /^https?:\/\//.test(hit) ? hit : "";
  }
  function annexes() { // ภาคผนวก ก มาตรฐานอ้างอิงและลำดับการใช้เกณฑ์ · ภาคผนวก ข กรอบกฎหมายของประเทศที่เลือก (อยู่ท้ายเอกสาร ตามคำสั่งผู้ใช้ 2 พ.ย. 2026)
    var d = D, L = d.lab, cs = langs();
    var codeRow = function (c) {
      var m = c.code || {}, keys = Object.keys(m).filter(function (k) {
        return m[k];
      });
      return keys.length ? '<div class="stdc"><h4>' + esc(c.en) + "</h4>" + keys.map(function (k) {
        var lb = {
          building: "Building work",
          concrete: "Concrete",
          steel: "Steel",
          electrical: "Electrical",
          plumbing: "Plumbing and sanitation",
          fire: "Fire",
          safety: "Safety"
        }[k] || k;
        return '<div><b><span data-en="' + esc(lb) + '">' + esc(lb) + "</span>:</b> " + '<span data-en="'
          + esc(m[k]) + '">' + esc(m[k]) + "</span></div>";
      }).join("") + "</div>" : "";
    };
    var thRefs = (d.ccs || []).indexOf("TH") >= 0 && (d.refs || []).length ? '<div class="refs" style="margin:0;border:0"><b>'
      + M(L.refsT) + "</b><ul>" + d.refs.map(refRow).join("") + "</ul><p>" + One(L.refsN) + "</p></div>" : "";
    var one = function (a) { // the text of the first language
      return "<span" + at(cs[0]) + ">" + esc(a[0]) + "</span>";
    }, ord = '<p class="ordb" data-k="ord"><b>' + one(L.ordT) + '</b> <b class="tick"></b>1 ' + one(L.ordA)
      + ' <b class="tick"></b>2 ' + one(L.ordB) + ' <b class="tick"></b>3 ' + one(L.ordC) + ' <span class="bl"'
      + CEA + "></span> · " + one(L.ordN) + cs.slice(1).map(function (c, i) {
        return '<span class="l2"' + at(c) + ">" + esc(L.ordT[i + 1]) + ": 1 " + esc(L.ordA[i + 1])
          + " · 2 " + esc(L.ordB[i + 1]) + " · 3 " + esc(L.ordC[i + 1]) + " · " + esc(L.ordN[i + 1])
          + "</span>";
      }).join("") + "</p>";
    // 14 พ.ย. 2026 คำสั่งเจ้าของ: มาตรฐานที่ขึ้นในเอกสารต้องเป็นตัวที่ใช้จริงในใบที่ออก · d.used = ชื่อเอกสารของค่าที่พิมพ์ในแถวจริง (หลังบ้านรุ่น 14c ขึ้นไป) · หลังบ้านรุ่นเก่าไม่มี d.used จึงใช้แบบเดิม
    var usedL = d.used || (d.picked && d.picked.length ? d.picked : null);
    var h = '<section class="annex pb"><h3>' + M(L.annexA) + "</h3>" + (usedL && usedL.length
      ? '<div class="refs" style="margin:0;border:0"><b>' + M(L.stdUsed) + "</b><ul>" + usedL.map(function (n) { // 7 พ.ย. 2026 คำสั่งเจ้าของ: มาตรฐานที่ใช้ในเอกสารต้องมีแหล่งอ้างอิงที่ตามไปดูได้ · ลิงก์หน้าทางการจาก doc-refs.js (evidence) เมื่อมี
        var u = evOf(n);
        return '<li data-noi18n="1">' + esc(n) + (u ? ' <span class="rf2">' + esc(u) + "</span>" : "")
          + "</li>";
      }).join("") + "</ul></div>" : "")
      + thRefs + (d.used ? "" : (d.ctry || []).map(codeRow).join("")) + (d.stdName ? '<div class="stdc"><h4>'
        + esc(d.stdName)
        + "</h4>" + M(L.user) + "</div>" : "") + ord + "</section>";
    var site = $("site") ? $("site").value : "", inC = (d.ctry || []).some(function (c) {
      return c.cc === site;
    });
    var lawHtml = (site && !inC && REC[site] ? lawBlock(site, null, "Construction site") : "") + (d.ctry
      || []).filter(function (c) {
        return c.cc !== "INT";
      }).map(function (c) {
        return lawBlock(c.cc, c, c.cc === site ? "Construction site" : "Country of the standard");
      }).join("") + (site ? relBlock(site) : ""); // 3 Nov 2026: กฎหมายตามประเทศที่ตั้งงานขึ้นก่อน แล้วตามด้วยกฎหมายที่เกี่ยวข้อง
    if (lawHtml) h += '<section class="annex"><h3>' + M(L.annexB) + "</h3>" + lawHtml + '<div class="ord2">'
      + M(L.lnote) + "</div></section>";
    return h;
  }
  function pageCss(d) { // ท้ายทุกหน้า: รหัส ชื่อผู้ซื้อ เลขหน้า · 28 พ.ย. 2026 คำสั่งเจ้าของ: ฉบับวันที่เห็นเฉพาะหลังบ้าน ไม่พิมพ์ในเอกสาร
    var st = $("pageCss"), L = d.lab, q2 = function (s) {
      return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n]+/g, " ")
        + '"';
    };
    if (!st) {
      st = document.createElement("style");
      st.id = "pageCss";
      document.head.appendChild(st);
    }
    var f = 'font: 7.6pt "Segoe UI", "Leelawadee UI", Arial, sans-serif; color: #111;';
    st.textContent = "@media print { @page { size: A4; margin: 12mm 11mm 15mm 11mm; @bottom-left { content: "
      + q2(docCode(d)) + "; " + f + " } @bottom-center { content: "
      + q2(footMid(d)) + "; " + f + " } @bottom-right { content: " + q2(L.page[0]
        + " ") + ' counter(page) " / " counter(pages); ' + f + " }"
      + " } }";
  }
  function footMid(d) { // the middle of the footer: the same words on screen and on paper
    return "BIXBUILD" + (d.owned && d.licensee ? " · Licensed to " + d.licensee + (d.licNo ? " · " + d.licNo : "")
      + planTo(d) : "");
  }
  // 28 Nov 2026 (28c): a document made under a time plan prints the end of the right in the footer (no-overlap rule 1)
  function planTo(d) {
    if (!d || !d.until) return "";
    var t = new Date(d.until);
    if (isNaN(t.getTime())) return "";
    return " · Plan valid to " + t.toLocaleDateString("en-GB", { timeZone: "Asia/Bangkok" });
  }
  function noteBar(d) { // ข้อความบนจอเหนือเอกสาร ไม่พิมพ์ · แปลตามภาษาของเว็บ
    var h = "", cm = d.cmp || {};
    if (!d.owned) {
      var want = (d.ccs || []).filter(function (c) {
        return c !== "TH" && c !== "INT";
      })[0] || (d.lang1 === "en" ? "" : LANG_CC[d.lang1]) || "", href = "product.html?id=" + encodeURIComponent(d.id)
        + (want && want !== "TH" ? "&cc=" + want : "") + "#editions";
      h += '<div class="dn"><span><b>' + esc(d.outside ? "ภาษาหรือมาตรฐานนี้ไม่อยู่ในฉบับที่คุณซื้อ จึงแสดงฉบับฟรี" : "นี่คือฉบับฟรี: ข้อหลัก 1 ภาษา")
        + "</b>" + (d.freeOne ? " · ฉบับฟรีแสดงเฉพาะภาษาที่ 1" : "") + " · ซื้อใบนี้เพื่อใช้ครบทุกข้อ และ 2 ภาษา</span>"
        + '<a class="b pri sm" href="' + esc(href) + '">' + esc(want && want !== "TH" ? "ซื้อฉบับ"
          + ccName(want) + "ของใบนี้" : "ซื้อใบนี้") + "</a>" + (d.outside ? ' <button class="b line sm" type="button" id="useTH">ใช้ภาษาและมาตรฐานตามฉบับที่ซื้อ</button>' : "")
        + "</div>"; // 7 พ.ย. 2026: ทางกลับหนึ่งคลิก ไม่ต้องหาช่องประเทศเอง
    }
    if (cm.diff || (cm.none && (d.ccs || []).length > 1)) h += '<div class="pbar"><b>ค่าที่ต่างกัน:</b> '
      + d.ccs.map(function (c) {
        return '<button class="b line sm" type="button" data-all="' + esc(c) + '">ใช้ค่า' + esc(ccName(c))
          + "ทั้งใบ</button>";
      }).join(" ") + ' <button class="b line sm" type="button" data-all="">ล้าง ให้ติ๊กหน้างาน</button><span class="note" id="pickN"></span></div>';
    $("docNote").innerHTML = h;
  }
  function fit() { // จอเล็ก: ย่อทั้งแผ่นให้พอดีจอ · กดขยายเพื่อกรอกได้
    var w = $("pagewrap"), box = sheetBox(), btn = $("fitBtn");
    if (!w || !box || $("result").hidden) return;
    var cs = getComputedStyle(w), avail = w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      z = Math.min(1, avail / 794), small = z < 0.995;
    btn.hidden = !small;
    box.style.zoom = small && fitOn ? z.toFixed(3) : "";
    btn.textContent = fitOn ? "ขยายเต็มขนาด" : "ย่อให้พอดีจอ";
  }
  window.addEventListener("resize", fit);
  function sheetBox() { // what the screen shows: the document, or the copies of the chosen parts (partsShow)
    return $(document.body.classList.contains("pp-split") ? "printParts" : "sheetOut");
  }
  // 29 Nov 2026 (owner): the preview is cut into A4 sheets at the same places as the PDF (doc-pages.js)
  var pgTimer = 0;
  function pages() {
    clearTimeout(pgTimer);
    pgTimer = 0;
    if (!D || !window.DocPages || $("result").hidden) return;
    var n = window.DocPages.layout(sheetBox(), {
      left: docCode(D),
      mid: footMid(D),
      page: D.lab.page[0],
      more: langs().map(function (c) { // after the name of a table that goes on
        return /^th/.test(c) ? "(ต่อ)" : "(continued)";
      })
    });
    if ($("pgInfo")) {
      $("pgInfo").hidden = !n;
      $("pgN").textContent = String(n);
    }
    fit();
    shapeNow = shape();
  }
  /* 27 Dec 2026: the page stopped for 0.3 to 2 seconds after each field, because every field cut the whole document 3 to 6 times.
     Now the work waits for a pause of the person. The sheets are cut again only when a line got another height, and the drawing
     looks for a new place only when the number of sheets changed. Before the print and the PDF file sealed() does the whole work. */
  var PAUSE = 700, calm = 0, shapeNow = "", placedAt = "", stale = false; // stale: something was typed after the last full work
  function shape() { // the same heights give the same sheets
    return [].map.call(sheetBox().querySelectorAll("tr,table,:scope > *"), function (e) {
      return e.offsetHeight + (e.tagName === "TABLE" ? "x" + e.offsetWidth : "");
    }).join();
  }
  function settle() {
    clearTimeout(calm);
    calm = 0;
    if (!D || $("result").hidden) return;
    if (shape() !== shapeNow) pages();
    if (editing || document.body.matches(".pp-split,.pp-some") || $("sheetOut").contains(document.activeElement)) return;
    if ($("sheetOut").getAttribute("data-pages") !== placedAt) placeFig();
  }
  function settleSoon() {
    stale = true;
    clearTimeout(calm);
    calm = setTimeout(settle, PAUSE);
  }
  /* The drawing uses the free space of the document.
     Professional edition: it goes where the document needs the fewest sheets, after the record pages (its normal place) or before them.
     24 Dec 2026: when both places need the same number, it goes where it fills an almost empty sheet. When both places need one more
     sheet, it goes after the annexes if there is room.
     Free edition (29 Nov 2026, owner): the drawing never takes a sheet of its own. When no place has room, it is left out. */
  var figEl = null, figNext = null; // the drawing of this document, and the block after it in the form
  function placeFig() {
    if (figEl && window.DocPages) putFig();
    placedAt = $("sheetOut").getAttribute("data-pages");
    stale = false;
  }
  function putFig() {
    var box = $("sheetOut"), rec = box.querySelector(":scope > .pb");
    var count = function () {
      pages();
      return +box.getAttribute("data-pages") || 0;
    }, put = function (next) {
      window.DocPages.clear(box);
      box.insertBefore(figEl, next);
      return count();
    }, out = function () {
      window.DocPages.clear(box);
      if (figEl.parentNode) figEl.parentNode.removeChild(figEl);
      return count();
    }, sheets;
    figEl.classList.remove("big");
    sheets = out(); // the document without the drawing
    window.DocPages.clear(box); // the gaps are gone, so the next block is a real block
    var end = rec ? rec.nextSibling : figNext;
    if (!D.owned) {
      if (put(figNext) > sheets && (end === figNext || put(end) > sheets)) out();
      return;
    }
    // [the block after the drawing, its cost]: after the record pages, before them, at the end of the annexes
    var annex = box.querySelector('[data-part="annex"]'), best = null, last = null;
    [end, rec, annex && annex.nextSibling].forEach(function (next, i) {
      if (!next || (i === 2 && best[1] < sheets + 1)) return;
      var cost = put(next) + (+box.getAttribute("data-low") || 0) / 10;
      last = next;
      if (!best || cost < best[1]) best = [next, cost];
    });
    var alone = !!best && best[1] >= sheets + 1; // no sheet has room: the drawing has its own sheet, so its pictures are large
    figEl.classList.toggle("big", alone);
    if (best && (alone || best[0] !== last)) put(best[0]);
  }
  function placeAgain() { // a late font or a late translation changed the line heights
    if (document.body.matches(".pp-split,.pp-some")) {
      pages();
      stale = false;
      return;
    }
    if (!figEl) pages();
    placeFig();
  }
  function pagesSoon() {
    clearTimeout(pgTimer);
    pgTimer = setTimeout(pages, 250);
  }
  $("sheetOut").addEventListener("input", settleSoon);
  ["focusin", "focusout"].forEach(function (n) { // the person goes on: the work waits again
    $("sheetOut").addEventListener(n, function () {
      if (calm || stale) settleSoon();
    });
  });
  $("sheetOut").addEventListener("load", pagesSoon, true); // a picture arrived
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pagesSoon);
  window.addEventListener("beforeprint", function () { // also for Ctrl+P
    if (D) sealed();
    if (pgTimer) pages();
  });
  function sealed() { // the paper takes the locked parts from our content, never from the page
    if (editing) setEdit(false);
    LOCK.seal();
    if (document.body.classList.contains("pp-split")) partsShow(); // the copies take the text of this moment
    else if (stale) placeAgain(); // the work that waits for a pause (settle)
  }
  function draw(again) { // again: redraw() puts the values back and then cuts the pages
    var d = D, cs = langs(), box = $("sheetOut");
    partsClear();
    box.className = "fm" + (cs[0] === "th" ? " thf" : "") + (cs.length > 2 ? " t3" : "");
    box.setAttribute("dir", [d.lang1, d.lang2].filter(Boolean).every(function (c) {
      return RTL[c];
    }) ? "rtl" : "ltr");
    box.setAttribute("lang", cs[0]);
    box.innerHTML = (d.owned ? proForm(META) : freeForm(META)) + (d.owned ? '<p class="lic">' + esc(docCode(d))
      + " · BIXBUILD · Licensed to " + esc(d.licensee) + (d.licNo ? " · " + esc(d.licNo) : "")
      + esc(planTo(d))
      + "</p>" : "");
    LOCK.set(box, d, IDX, {
      ce: CEA,
      mode: CE,
      pick: function (inp) {
        setPick(inp.closest(".opts2"), inp);
      },
      parts: function () {
        partsDraw(true);
      },
      changed: function (typing) { // in the edit mode the rows must not move under the finger of the person
        if (editing) pagesSoon();
        else if (typing) settle();
        else placeAgain();
      },
      redraw: redraw,
      ready: sealed
    });
    if (window.DocBrand) window.DocBrand.apply(box, d); // 30 Nov 2026: logo, watermark and own items of the yearly plans
    if (window.DocBook) window.DocBook.set(d, {
      M: M,
      Bi: Bi,
      cr: crCell,
      root: DRAW_ROOT,
      code: docCode(d),
      project: (META && META.project) || "",
      lic: docCode(d) + " · BIXBUILD · Licensed to " + (d.licensee || "") + (d.licNo ? " · "
        + d.licNo : "") + planTo(d)
    }); // the illustrated handbook
    figEl = box.querySelector(":scope > .fig");
    figNext = figEl && figEl.nextSibling;
    noteBar(d);
    pageCss(d);
    if (window.StdPick) window.StdPick.trEn(box, cs[0], function () { // ภาคผนวกตามภาษาของเอกสาร
      LOCK.relock();
      placeAgain();
    });
    $("swapBtn").hidden = !d.lang2;
    editing = false;
    $("editBtn").textContent = "แก้ไขเอกสาร";
    $("addRow").hidden = true;
    if ($("editNote")) $("editNote").hidden = true;
    $("result").hidden = false;
    drawPicks();
    partsDraw(again);
    // 28 Nov 2026 (owner): report a problem from the document itself; the member page opens the report form of this sheet
    if ($("reportLink")) {
      $("reportLink").hidden = !d.owned;
      $("reportLink").href = "member.html?report=" + encodeURIComponent(d.id) + "#docs";
    }
    if (document.fonts && document.fonts.status === "loading") document.fonts.ready.then(placeAgain);
    if (again) return;
    pages();
    placeFig();
  }
  function redraw(change) { // the same document once more, with everything that a person typed or changed
    var rec = LOCK.take(), some = document.body.matches(".pp-split,.pp-some");
    if (change) change();
    draw(true);
    LOCK.put(rec);
    drawPicks();
    if (some) partsShow();
    else placeAgain();
  }
  function render(d, meta, index) {
    D = d;
    META = meta;
    IDX = index;
    /* 27 Dec 2026: a sheet with 1 reference came with that row alone, not with a list of 1 row, so Annex A printed single letters.
       For such a sheet the back end finds no free reference either: the free sheet takes them from the list of names (doc-refs.js). */
    if (d.refs && typeof d.refs[0] === "string") d.refs = [d.refs];
    if (!d.owned && !(d.frefs || []).length) {
      var thRef = (((window.DOCREFS || {}).cc || {}).TH || {}).sheets || {};
      d.frefs = ((thRef[d.id] || {}).t || []).filter(function (x) {
        return x[4] === true;
      });
    }
    // 25 Dec 2026: the sheet has no edition date at the bottom left since 28 Nov 2026, so the note must not send the reader there
    if (d.lab && d.lab.proOnly) d.lab.proOnly = [].concat(d.lab.proOnly).map(function (t) {
      return String(t).replace(/\s*\((?:compare the date at the bottom left|เทียบวันที่ที่มุมล่างซ้าย)\)/,
        "");
    });
    draw();
    $("result").scrollIntoView({ block: "start" });
    if (q.get("book") === "1" && $("bookBtn") && !$("bookBtn").hidden) $("bookBtn").click(); // from the member page: the handbook of this document
  }
  function drawPicks() {
    var el = $("pickN");
    if (!el) return;
    var all = document.querySelectorAll(".opts2").length, on = document.querySelectorAll(".opts2.chosen").length;
    el.textContent = " เลือกแล้ว " + on + " จาก " + all + " ข้อ · ข้อที่ยังไม่เลือกพิมพ์เป็นช่องติ๊กทั้ง 2 ค่า";
  }
  function setPick(group, inp) {
    group.classList.toggle("chosen", !!inp);
    [].forEach.call(group.querySelectorAll(".pick"), function (p) {
      var i = p.querySelector("input"), on = !!inp && i === inp;
      i.checked = on;
      p.classList.toggle("on", on);
    });
  }
  var busy = false;
  $("f-doc").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (busy) return;
    var f = ev.target, v = function (n) {
      return String(f.elements[n].value || "").trim();
    }, tok = B.token.get();
    $("freeNow").hidden = true;
    if (!tok) {
      var sx = sheets.filter(function (x) {
        return x.id === v("sheet");
      })[0], l0 = base(v("lang1"));
      if (nLang() === 1 && sx && sx.free && sx.ok === true && (l0 === "th" || l0 === "en")) { // ฉบับฟรีไทยและอังกฤษมีไฟล์พร้อม ไม่ต้องสมัคร
        say("");
        $("freeNow").innerHTML = "<span><b>ฉบับฟรีของใบนี้พร้อมดาวน์โหลด ไม่ต้องสมัคร</b></span>" + '<a class="b pri sm" href="'
          + esc(l0 === "en" ? B.freeEN(sx) : sx.free) + '" download>' + (l0 === "en" ? "ดาวน์โหลด PDF (English)" : "ดาวน์โหลด PDF (ไทย)")
          + "</a>";
        $("freeNow").hidden = false;
        return;
      }
      say(nLang() === 2 ? "2 ภาษาต้องซื้อ เข้าสู่ระบบก่อนสร้างเอกสาร" : "ภาษานี้สร้างจากระบบเอกสาร เข้าสู่ระบบก่อน (สมัครฟรี)",
        true);
      $("loginBar").hidden = false;
      keepNext();
      return;
    }
    var pick2 = nLang() === 2 ? v("lang2") : "", pick1 = v("lang1");
    if (base(pick1) === base(pick2)) {
      say("เลือกภาษาที่ 2 ให้ต่างจากภาษาที่ 1", true);
      return;
    }
    busy = true;
    var b = f.querySelector("button[type=submit]"), old = b.textContent;
    b.disabled = true;
    b.textContent = "กำลังสร้างเอกสาร…";
    say("ครั้งแรกของภาษานั้นอาจใช้เวลาประมาณ 1 นาที เพราะระบบเตรียมและตรวจทุกช่อง");
    B.call("docBuild", {
      token: tok,
      sheet: v("sheet"),
      lang1: base(pick1),
      lang2: base(pick2),
      std: v("c1"),
      std2: v("c2"),
      site: $("site") ? $("site").value : "",
      stds: window.StdPick && $("stdBox") ? window.StdPick.selected($("stdBox")) : []
    })
      .then(function (r) {
        var index = window.DocRecord.content(r.doc), meta = {
          project: [v("project"), f.elements.detail ? v("detail") : "", f.elements.org ? v("org") : "",
            f.elements.contractNo ? v("contractNo") : ""].filter(Boolean).join(" · "),
          // 28 Nov 2026: B2B and B2G: company or agency, contract no. or project code
          contractor: v("contractor"),
          location: [v("location"), geoVal()].filter(Boolean).join(" · "),
          supervisor: [f.elements.supervisor ? v("supervisor") : "", f.elements.committee ? v("committee") : ""].filter(Boolean).join(" · "),
          drawRev: f.elements.drawRev ? v("drawRev") : "",
          area: f.elements.area ? v("area") : "",
          date: f.elements.chkDate && /^\d{4}-\d{2}-\d{2}$/.test(v("chkDate")) ? v("chkDate").split("-").reverse().join("/") : ""
        }, kept = !jobPending && D && D.id === r.doc.id ? keepAsk(meta) : null;
        say("");
        render(enDoc(r.doc, /^en-/.test(pick1) ? pick1 : pick2), meta, index);
        if (jobPending || kept) jobApply(jobPending || kept, !jobPending);
        jobPending = null;
      })
      .catch(function (e) {
        say(e.message || "สร้างเอกสารไม่สำเร็จ ลองใหม่อีกครั้ง", true);
        jobPending = null;
      })
      .then(function () {
        busy = false;
        b.disabled = false;
        b.textContent = old;
      });
  });
  /* 28 Nov 2026 (owner + council): print the sheet in parts (before / during / after work) so the inspector takes only the part
     of that visit. Works on whatever the sheet holds (any language, country layers, custom rows), because it reads the built sheet.
     Every printed part repeats the header, the job data, the weather strip, the warnings, the legend with the hold-point rule, the sign boxes
     and the disclaimer; the page footer (code, licensee, licence no., page x / y) stays the same for every page.
     Nothing is rebuilt: the parts are copies, so text typed in the sheet stays.
     24 Dec 2026: the screen shows the chosen parts as A4 sheets before the print, and the paper is the same. */
  function stageName(tr) { // the number, then the name in each language, with a space between them
    return [].filter.call(tr.cells[0].childNodes, function (n) {
      return !(n.classList && n.classList.contains("noprint"));
    }).map(function (n) {
      return n.textContent.trim();
    }).filter(Boolean).join(" ");
  }
  function partsDraw(keep) { // keep: the person's choice stays (a stage came, went or got another name)
    var box = $("partsBox"), d = D, off = {};
    if (!box) return;
    box.hidden = !(d && d.owned);
    if (box.hidden) return;
    if (keep) [].forEach.call($("ppStages").querySelectorAll("input"), function (i) {
      off[i.value] = !i.checked;
    });
    $("ppStages").innerHTML = [].map.call($("sheetOut").querySelectorAll("tbody.sg"), function (b) {
      var no = b.getAttribute("data-sg"), tr = b.querySelector("tr.st");
      return tr.hidden ? "" : '<label><input type="checkbox" name="ppS" value="' + no + '"' + (off[no]
        ? "" : " checked")
        + '> <span data-noi18n="1">' + esc(stageName(tr)) + "</span></label>"; // a stage without an item has no choice
    }).join("");
    if (!keep) partsWhole();
    if ($("ppFigL")) $("ppFigL").hidden = !$("sheetOut").querySelector(".fig"); // 28 Nov 2026: the drawing choice shows only when the sheet has one
    partsCount();
  }
  function partsPick() {
    var g = function (n) {
      return [].filter.call(document.querySelectorAll('#partsBox input[name="' + n + '"]'), function (i) {
        return i.checked;
      }).map(function (i) {
        return i.value;
      });
    };
    return {
      st: g("ppS").map(Number),
      parts: g("ppP"),
      split: !!($("ppSplit") && $("ppSplit").checked),
      all: document.querySelectorAll('#partsBox input[name="ppS"]').length,
      // 28 Nov 2026 (hub Q14): print the drawing of the check points · noFig = the person took it out (a sheet without a drawing counts as whole)
      fig: !!($("ppFig") && $("ppFig").checked),
      noFig: !!($("ppFig") && !$("ppFig").checked && $("sheetOut").querySelector(".fig"))
    };
  }
  function partsMode(p) { // all = the whole document · some = the other blocks are hidden · split = one copy for each part
    if (!p.st.length && !p.parts.length) return "none";
    if (p.split) return "split";
    return p.st.length === p.all && p.parts.length === 3 && !p.noFig ? "all" : "some";
  }
  function partsCount() {
    var p = partsPick(), el = $("ppCount");
    if (!el) return;
    var n = p.split ? p.st.length + p.parts.length : (p.st.length || p.parts.length ? 1 : 0);
    // the words are fixed in doc.html (translated once with the page); only the numbers change here
    var mode = { none: "none", all: "all", split: "parts", some: "stages" }[partsMode(p)];
    [].forEach.call(el.querySelectorAll(":scope > [data-pp]"), function (s) {
      s.hidden = s.getAttribute("data-pp") !== mode;
    });
    el.querySelector('[data-pp="n"]').textContent = p.st.length + " / " + p.all;
    el.querySelector('[data-pp="m"]').textContent = String(n);
  }
  function partsBuild(p) { // copies: one part per chosen stage, then the chosen blocks, each on its own page
    var src = $("sheetOut"), out = $("printParts"), q = function (s) {
      return src.querySelector(s);
      // 27 Dec 2026: a part also takes the warnings of the job (electricity, height) and the note on the limits: one part can go to the site alone
    }, keepTop = [q("header.hd"), q("section.info"), q(".strip")].concat([].slice.call(src.querySelectorAll(":scope > .warn,:scope > .sh1"))).filter(Boolean),
      table = q("table.chk"),
      lgd = q("p.lgd"), chg = q(".chg"), sig = q('[data-part="sign"] .sig'), fine = q('[data-part="sign"] p.fine'),
      fig = q(".fig"), total = p.st.length;
    out.className = src.className;
    out.setAttribute("dir", src.getAttribute("dir") || "ltr");
    out.setAttribute("lang", src.getAttribute("lang") || "th");
    out.innerHTML = "";
    function part(label) {
      var pt = document.createElement("div");
      pt.className = "ppart";
      keepTop.forEach(function (e) {
        pt.appendChild(e.cloneNode(true));
      });
      var l = document.createElement("p");
      l.className = "ppl";
      l.textContent = label;
      pt.insertBefore(l, pt.children[1] || null);
      out.appendChild(pt);
      return pt;
    }
    p.st.forEach(function (si, k) {
      var st = src.querySelectorAll("tbody.sg tr.st")[si];
      var pt = part("(" + (k + 1) + "/" + total + ") " + (st ? stageName(st) : "")), t = table.cloneNode(true);
      [].forEach.call(t.querySelectorAll("tbody"), function (b) {
        if (b.getAttribute("data-sg") !== String(si)) b.parentNode.removeChild(b);
      });
      pt.appendChild(t);
      // 28 Nov 2026 (hub Q14): the drawing goes with each part that has a point of that stage (the whole legend, so the numbers stay)
      var withFig = fig && p.fig && [].some.call(fig.querySelectorAll(".figl li[data-s]"), function (li) {
        return li.getAttribute("data-s").split(" ").indexOf(String(si + 1)) >= 0;
      });
      [lgd, chg, sig, fine, withFig ? fig : null].forEach(function (e) {
        if (e) pt.appendChild(e.cloneNode(true));
      });
    });
    p.parts.forEach(function (k) {
      var blk = q('[data-part="' + k + '"]');
      if (!blk) return;
      var pt = k === "annex" ? document.createElement("div") : part("");
      if (k === "annex") {
        pt.className = "ppart";
        out.appendChild(pt);
      }
      if (k === "sign" && chg) pt.appendChild(chg.cloneNode(true));
      pt.appendChild(blk.cloneNode(true));
    });
    if (window.DocPages) window.DocPages.clear(out); // the sheets of the screen are not part of a copy
    [].forEach.call(out.querySelectorAll(".fig.big"), function (e) {
      e.classList.remove("big");
    });
    [].forEach.call(out.querySelectorAll("[contenteditable],[tabindex]"), function (e) { // a copy is for reading only
      ["contenteditable", "tabindex", "role", "aria-checked", "data-mk"].forEach(function (a) {
        e.removeAttribute(a);
      });
    });
    [].forEach.call(out.querySelectorAll("p.ppl"), function (l) {
      if (!l.textContent) l.parentNode.removeChild(l);
    });
  }
  function partsHide(p) { // the blocks that are not chosen are not on the sheets
    var src = $("sheetOut"), off = function (e, no) {
      if (e) e.classList.toggle("pp-off", no);
    }, fg = src.querySelector(".fig");
    [].forEach.call(src.querySelectorAll("tbody[data-sg]"), function (b) {
      off(b, p.st.indexOf(+b.getAttribute("data-sg")) < 0);
    });
    ["sign", "rec", "annex"].forEach(function (k) {
      off(src.querySelector('[data-part="' + k + '"]'), p.parts.indexOf(k) < 0);
    });
    // no stage: the table has no rows, so its head and its key are not on the sheets
    off(src.querySelector("table.chk"), !p.st.length);
    off(src.querySelector("p.lgd"), !p.st.length);
    // the list of changes goes with the check items and with the signatures. "No change" goes with the signatures only
    var sg = p.parts.indexOf("sign") >= 0, ch = src.querySelector(".chg");
    off(ch, !sg && !(p.st.length && ch && !ch.classList.contains("chg0")));
    // 28 Nov 2026 (hub Q14): the drawing is there when it is chosen and a chosen stage has one of its points
    if (fg) off(fg, !p.fig || ![].some.call(fg.querySelectorAll(".figl li[data-s]"), function (li) {
      return li.getAttribute("data-s").split(" ").some(function (s) {
        return p.st.indexOf(+s - 1) >= 0;
      });
    }));
  }
  function partsClear() { // the screen shows the whole document again
    document.body.classList.remove("pp-split", "pp-some");
    [].forEach.call(document.querySelectorAll(".pp-off"), function (e) {
      e.classList.remove("pp-off");
    });
    if ($("printParts")) $("printParts").innerHTML = "";
    if ($("ppBar")) $("ppBar").hidden = true;
  }
  function partsShow() { // the screen shows what the print makes
    var p = partsPick(), mode = partsMode(p);
    partsClear();
    if (mode === "split") partsBuild(p);
    else if (mode === "some") partsHide(p);
    if (mode === "split" || mode === "some") {
      document.body.classList.add("pp-" + mode);
      if ($("ppBar")) $("ppBar").hidden = false;
    }
    pages();
  }
  function partsWhole() { // every part is chosen
    [].forEach.call(document.querySelectorAll("#partsBox input"), function (i) {
      i.checked = i.id !== "ppSplit";
    });
    partsCount();
  }
  function partsBack() {
    partsWhole();
    partsShow();
  }
  if ($("partsBox")) $("partsBox").addEventListener("change", function () {
    partsCount();
    partsShow();
  });
  if ($("ppAll")) $("ppAll").addEventListener("click", partsBack);
  $("printBtn").addEventListener("click", function () {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    var mode = D && D.owned && $("partsBox") ? partsMode(partsPick()) : "all", title = document.title,
      late;
    if (mode === "none") {
      say("เลือกอย่างน้อย 1 ส่วนก่อนพิมพ์", true);
      return;
    }
    sealed();
    function back() { // the name of the page is the file name of the PDF, so it changes only for the print
      clearTimeout(late);
      window.removeEventListener("afterprint", back);
      document.title = title;
    }
    document.title = docCode(D) + (mode === "all" ? "" : " (part)");
    window.addEventListener("afterprint", back);
    late = setTimeout(back, 60000); // a phone can answer before the paper is ready, or not at all
    window.print();
  });
  $("fitBtn").addEventListener("click", function () {
    fitOn = !fitOn;
    fit();
  });
  // สลับภาษา 1 ↔ 2 โดยไม่ต้องสร้างใหม่: กล่องกรอกย้ายไปบรรทัดหลักของภาษาใหม่ ค่าที่กรอกแล้วยังอยู่
  function swapText(o) {
    if (Array.isArray(o)) {
      if (o.length >= 2 && o.every(function (x) {
        return typeof x === "string";
      })) {
        var t = o[0];
        o[0] = o[1];
        o[1] = t;
        return;
      }
        o.forEach(swapText);
      return;
    }
    if (o && typeof o === "object") Object.keys(o).forEach(function (k) {
      swapText(o[k]);
    });
  }
  function swapNow() { // each value stays on its check item (doc-lock.js), also after a left out or an own item
    redraw(function () {
      var l = D.lang1;
      ["lab", "title", "sum", "stages", "recs", "warnTxt"].forEach(function (k) {
        swapText(D[k]);
      });
      D.lang1 = D.lang2;
      D.lang2 = l;
    });
  }
  $("swapBtn").addEventListener("click", swapNow);
  // แก้ข้อความ ซ่อนข้อ และเพิ่มข้อได้ · จุดหยุดรอตรวจ ค่าเกณฑ์ ที่มา คำเตือน และบรรทัดสิทธิ์ล็อกไว้ (doc-lock.js)
  var editing = false;
  function setEdit(on) {
    if (on && document.body.classList.contains("pp-split")) partsBack(); // a copy cannot be edited
    editing = on;
    if (window.DocPages) window.DocPages.clear($("sheetOut")); // the gaps are not rows of the document
    $("editBtn").textContent = on ? "เสร็จสิ้นการแก้ไข" : "แก้ไขเอกสาร";
    $("addRow").hidden = !on;
    if ($("editNote")) $("editNote").hidden = !on;
    LOCK.edit(on);
    pages();
  }
  $("editBtn").addEventListener("click", function () {
    setEdit(!editing);
  });
  /* 14 Nov 2026 (คำสั่งเจ้าของ): บันทึกข้อมูลที่กรอกแยกตามงาน · เก็บในเบราว์เซอร์ของเครื่องนี้ (localStorage)
     11 Dec 2026 (07a wave 3): หน้านี้ไม่ส่งงานขึ้นเซิร์ฟเวอร์เอง งานถูกส่งไปเก็บในบัญชีเฉพาะเมื่อสมาชิกกด เก็บในบัญชี ที่หน้าสมาชิก (member.js jobSync)
     เก็บ: ค่าในฟอร์มด้านบน + ค่าที่กรอก ผลตรวจ และสิ่งที่แก้ ของเอกสารที่สร้างแล้ว · เปิดงาน = ตั้งฟอร์ม สร้างเอกสารใหม่ แล้วเติมข้อมูลกลับ
     24 Dec 2026: ข้อมูลผูกกับเลขข้อ (doc-record.js รุ่น 2) งานรุ่นเดิมที่ผูกกับลำดับช่องยังเปิดได้ */
  var JOBK = "build_doc_jobs", jobPending = null, JOBF = ["sheet", "lang1", "lang2", "c1", "c2",
    "stdName", "project", "detail",
    "contractor", "location", "supervisor", "drawRev", "area", "chkDate", "org", "contractNo",
    "committee"];
  function jobsGet() {
    try {
      var j = JSON.parse(localStorage.getItem(JOBK) || "{}");
      return j && typeof j === "object" ? j : {};
    } catch (e) {
      return {};
    }
  }
  function jobsList() {
    var s = $("jobPick");
    if (!s) return;
    var j = jobsGet(), keep = s.value;
    s.innerHTML = '<option value="">งานใหม่</option>' + Object.keys(j).sort(function (a, b) {
      return (j[b].at || 0) - (j[a].at || 0);
    }).map(function (k) {
      return '<option value="' + esc(k) + '" data-noi18n="1">' + esc(k) + "</option>"; // 27 Dec 2026: the name of a job is never sent to the translator
    }).join("");
    if (keep && j[keep]) s.value = keep;
  }
  function jobApply(s, again) { // s = a record of version 2 or 1. again: the same sheet was built again, so the new job data go first
    if (!again && s.v === 2 && s.lang && D.lang2 && s.lang[0] === D.lang2) swapNow(); // the language that stood first at the save
    var look = LOCK.open(s, again);
    drawPicks();
    placeAgain();
    if (look) $("lockBox").scrollIntoView({ block: "start" }); // the text above the sheet says what to look at
    else if (!again) say("เปิดงานที่บันทึกไว้แล้ว");
  }
  /* The same sheet is built again. Another language or standard: everything stays. Other job data: it can be another place of the
     site, so the person says if the results go with it. Results of one place must never stand on the sheet of another place. */
  function keepAsk(meta) {
    var other = JSON.stringify(meta) !== JSON.stringify(META), TK = window.I18N_TR || String, rec = LOCK.take();
    if (!Object.keys(rec.items).length && !Object.keys(rec.page).length && !rec.hidden.length && !rec.added.length
      && !rec.own.length
      && !rec.text.length) return null;
    return !other || window.confirm(TK("ข้อมูลงานเปลี่ยนแล้ว ใช้ผลตรวจที่กรอกไว้ต่อหรือไม่ กด ตกลง = ใช้ต่อ · กด ยกเลิก = เริ่มใบเปล่า"))
      ? rec : null;
  }
  /* The words of a message box in the language of the page. No translation yet = English, never Thai on a page of another language. */
  function boxText(th, en) {
    var t = window.I18N_TR ? window.I18N_TR(th) : th;
    return siteLang !== "th" && /[\u0E01-\u0E2E]/.test(t) ? en : t;
  }
  /* The name of a job in a message box: a line of its own between U+2068 and U+2069. i18n.js never translates such a line. */
  function nameLine(name) {
    return "\n\u2068" + String(name).replace(/[\r\n\u2066-\u2069]/g, " ") + "\u2069";
  }
  if ($("jobSave")) $("jobSave").addEventListener("click", function () {
    if (!D) return;
    LOCK.seal(true);
    var f = $("f-doc"), form = {}, j = jobsGet(), btn = $("jobSave");
    JOBF.forEach(function (n) {
      if (f.elements[n]) form[n] = f.elements[n].value;
    });
    form.nlang = nLang();
    form.site = $("site") ? $("site").value : "";
    form.geo = $("geo") ? $("geo").value : "";
    var name = (String(form.project || "").trim() || String(form.detail || "").trim() || String(form.location
      || "").trim() || "งานไม่มีชื่อ")
      + " · " + D.id;
    if (!j[name] && Object.keys(j).length >= 60) {
      window.alert(boxText("บันทึกได้ไม่เกิน 60 งานในเครื่องนี้ ลบงานเก่าก่อน",
        "You can save 60 works at most on this device. Delete old work first"));
      return;
    }
    // 24 Nov 2026: a job of the same name that this visit did not open or save is not replaced without a question
    if (j[name] && !jobMine[name] && !window.confirm(boxText("มีงานชื่อนี้อยู่แล้ว บันทึกทับหรือไม่",
      "A saved job with this name already exists. Replace it?")
      + nameLine(name))) return;
    jobMine[name] = 1;
    // 11 Dec 2026 (07a wave 3, group M): the account link of the job stays (sid, ver, syncAt, acct, own, photos). A job
    // kept in the account then shows รอส่ง on the member page, which sends it (member.js jobSync).
    var keep = j[name] || {}, nj = { at: Date.now(), form: form, doc: LOCK.take() };
    ["sid", "ver", "syncAt", "acct", "own", "photos"].forEach(function (x) {
      if (keep[x] !== undefined) nj[x] = keep[x];
    });
    j[name] = nj;
    try {
      localStorage.setItem(JOBK, JSON.stringify(j));
    } catch (e) {
      window.alert(boxText("พื้นที่เก็บของเบราว์เซอร์เต็ม ลบงานเก่าก่อน",
        "The browser storage is full. Delete old work first"));
      return;
    }
    jobsList();
    $("jobPick").value = name;
    if (nj.acct) say("บันทึกในเครื่องนี้แล้ว · งานนี้เก็บในบัญชีด้วย ฉบับใหม่จะส่งไปเมื่อเปิดหน้าสมาชิก เมนู งานที่บันทึก");
    btn.textContent = "บันทึกแล้ว";
    setTimeout(function () {
      btn.textContent = "บันทึกงานนี้";
    }, 2000);
  });
  var jobMine = {}; // names of the jobs this visit opened or saved
  if ($("jobLoad")) $("jobLoad").addEventListener("click", function () {
    var job = jobsGet()[$("jobPick").value], f = $("f-doc");
    if (!job && D && !$("result").hidden) { // "new job": the same sheet, empty
      if (!window.confirm((window.I18N_TR || String)("เริ่มใบเปล่าหรือไม่ ค่าที่กรอกบนใบนี้จะหายไป งานที่บันทึกไว้ยังอยู่"))) return;
      draw();
      say("เริ่มใบเปล่าแล้ว");
      return;
    }
    if (!job) {
      say("เลือกงานที่บันทึกไว้ก่อน", true);
      return;
    }
    jobMine[$("jobPick").value] = 1;
    var fm = job.form || {}, set = function (el, val) {
      if (!el || val == null || val === "") return;
      el.value = val;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    set(f.elements.sheet, fm.sheet);
    setN(fm.nlang === 2 ? 2 : 1);
    var r = document.querySelector("input[name=nlang]:checked");
    if (r) r.dispatchEvent(new Event("change", { bubbles: true }));
    set(f.elements.lang1, fm.lang1);
    if (fm.nlang === 2) set(f.elements.lang2, fm.lang2);
    touched.c1 = true;
    touched.c2 = true;
    touched.site = true;
    set(f.elements.c1, fm.c1);
    set(f.elements.c2, fm.c2);
    if ($("site") && fm.site) $("site").value = fm.site;
    JOBF.slice(JOBF.indexOf("stdName")).forEach(function (n) { // every job field, also the fields of the folded part
      if (f.elements[n]) f.elements[n].value = fm[n] || "";
    });
    if ($("geo")) $("geo").value = fm.geo || "";
    geoDraw();
    jobPending = job.doc || {};
    f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
  });
  if ($("jobDel")) $("jobDel").addEventListener("click", function () {
    var k = $("jobPick").value, j = jobsGet();
    if (!k || !j[k]) {
      say("เลือกงานที่บันทึกไว้ก่อน", true);
      return;
    }
    // 11 Dec 2026 (07a wave 3, group M): a job kept in the account stays there (delete it on the member page)
    // (group M review) each fixed text goes through I18N_TR, so the English page asks in English; the job name stays as typed
    var TJ = window.I18N_TR || function (x) {
      return x;
    };
    // (group M review 2) site photos of this job that still wait to be sent (build_photo_q, member.js) are not deleted
    // here: the member page sends them to their account job, or lists them with a reason and a delete button
    var nq = 0;
    try {
      nq = (JSON.parse(localStorage.getItem("build_photo_q") || "[]") || []).filter(function (x) {
        return x && x.k === k;
      }).length;
    } catch (e) {
      nq = 0;
    }
    if (!window.confirm(TJ("ลบงานนี้ออกจากเครื่องนี้ ลบแล้วกู้คืนไม่ได้") + nameLine(k) + (j[k].sid
      ? "\n"
      + TJ("ฉบับที่เก็บในบัญชียังอยู่ ลบได้ที่หน้าสมาชิก เมนู งานที่บันทึก") : "") + (nq ? "\n"
        + TJ("งานนี้มีรูปหน้างานที่ยังรอส่ง รูปยังไม่ถูกลบ ดูหรือลบได้ที่หน้าสมาชิก เมนู งานที่บันทึก") : ""))) return;
    delete j[k];
    try {
      localStorage.setItem(JOBK, JSON.stringify(j));
    } catch (e) {}
      jobsList();
    say("ลบงานแล้ว");
  });
  jobsList();
  geoCountry();
  $("sheetOut").addEventListener("click", function (ev) {
    var t = ev.target, bx = t.closest("td.bx");
    if (bx) {
      LOCK.tick(bx); // ติ๊กได้ช่องเดียวต่อแถว
      return;
    }
    var wx = t.closest(".wx");
    if (wx) {
      wx.querySelector(".tick").classList.toggle("on");
      return;
    }
    var tk = t.closest(".tick");
    if (tk) {
      var on = tk.classList.contains("on"), grp = tk.closest(".res,.ordb");
      if (grp) [].forEach.call(grp.querySelectorAll(".tick"), function (c) {
        c.classList.remove("on");
      });
      tk.classList.toggle("on", !on);
    }
  });
  $("sheetOut").addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.matches && t.matches(".pick input")) {
      setPick(t.closest(".opts2"), t);
      drawPicks();
    }
  });
  $("sheetOut").addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && ev.target.classList && (ev.target.classList.contains("bl") || ev.target.classList.contains("iv"))) {
      ev.preventDefault();
      ev.target.blur();
      return;
    }
    // ช่องติ๊ก: Space หรือ Enter ทำงานเหมือนคลิก (ใช้ตัวฟังคลิกด้านบนตัวเดียว)
    if ((ev.key === " " || ev.key === "Enter") && ev.target.hasAttribute && ev.target.hasAttribute("data-mk")) {
      ev.preventDefault();
      ev.target.click();
    }
  });
  /* ---------- ช่องติ๊กใช้ได้ด้วยคีย์บอร์ดและโปรแกรมอ่านหน้าจอ (25 พ.ย. 2026) ----------
     ช่องติ๊กวาดเป็น td.bx และ b.tick (ไม่ใช่ input) เพื่อให้พิมพ์ออกมาเหมือนแบบฟอร์มกระดาษ
     ตัวนี้เพิ่ม tabindex role และ aria-checked ให้ทุกช่อง และอัปเดตเมื่อสถานะเปลี่ยน
     ช่องในแถวเดียวกัน (td.bx) เลือกได้ช่องเดียว จึงใช้ role="radio" · ช่อง .wx ใช้ทั้งช่องเป็นปุ่ม */
  function markName(e) {
    if (e.tagName === "TD") { // ชื่อคอลัมน์จากหัวตาราง + ข้อตรวจของแถว
      var tb = e.closest("table"), hr = tb && tb.tHead && tb.tHead.rows[tb.tHead.rows.length - 1],
        col = 0, c;
      for (c = e.previousElementSibling; c; c = c.previousElementSibling) col += c.colSpan || 1;
      var h = "";
      if (hr) for (var i = 0, at = 0; i < hr.cells.length; i++) {
        if (col >= at && col < at + (hr.cells[i].colSpan || 1)) h = hr.cells[i].textContent;
        at += hr.cells[i].colSpan || 1;
      }
      var it = e.parentNode.querySelector(".it");
      return (h.trim() || "ช่องติ๊ก") + (it && it.textContent.trim() ? " · " + it.textContent.trim().slice(0,
        80) : "");
    }
    var own = e.textContent; // .wx: ข้อความในช่องเอง
    if (e.classList.contains("tick")) { // ข้อความหลังช่องติ๊กจนถึงช่องติ๊กถัดไป
      own = "";
      for (var n = e.nextSibling; n && !(n.nodeType === 1 && n.classList.contains("tick")); n = n.nextSibling) own += n.textContent;
      var grp = e.closest(".ordb"), ttl = grp && grp.querySelector("b:not(.tick)");
      if (ttl) own = ttl.textContent + " · " + own; // หัวข้อของกลุ่ม เช่น ลำดับการแก้ไข
    }
    return String(own || "").replace(/\s+/g, " ").trim().slice(0, 80) || "ช่องติ๊ก";
  }
  function markTarget(e) { // ช่องที่เก็บสถานะ on
    return e.classList.contains("wx") ? e.querySelector(".tick") : e;
  }
  function markSync(root) {
    [].forEach.call(root.querySelectorAll("td.bx, .wx, .tick"), function (e) {
      if (e.classList.contains("tick") && e.closest(".wx")) return; // ช่องใน .wx ใช้ .wx เป็นปุ่มแทน
      var t = markTarget(e);
      if (!t) return;
      if (!e.hasAttribute("data-mk")) {
        e.setAttribute("data-mk", "1");
        e.setAttribute("tabindex", "0");
        e.setAttribute("role", e.tagName === "TD" || e.closest(".res,.ordb") ? "radio" : "checkbox");
        e.setAttribute("aria-label", markName(e));
      }
      e.setAttribute("aria-checked", t.classList.contains("on") ? "true" : "false");
    });
  }
  if (window.MutationObserver) {
    var mkBusy = false;
    new MutationObserver(function () {
      if (mkBusy) return;
      mkBusy = true; // การตั้งค่า aria ไม่ใช่ class จึงไม่เรียกตัวนี้ซ้ำ · กันไว้อีกชั้น
      markSync($("sheetOut"));
      mkBusy = false;
    }).observe($("sheetOut"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }
  markSync($("sheetOut"));
  $("docNote").addEventListener("click", function (ev) { // 7 พ.ย. 2026: ปุ่ม "ใช้มาตรฐานไทยตามฉบับที่ซื้อแล้ว" สร้างเอกสารใหม่ด้วยมาตรฐานไทยทันที
    if (!ev.target.closest("#useTH")) return;
    // 28 Nov 2026: languages follow the edition too (the back end sends the languages and standards of the right)
    var rt = (D && D.right) || {}, okL = function (v) {
      return !rt.langs || rt.langs.indexOf(base(v)) >= 0;
    };
    if (rt.langs && rt.langs.length) {
      if (!okL($("lang1").value)) $("lang1").value = rt.langs.indexOf("th") >= 0 ? "th" : rt.langs.indexOf("en") >= 0
        ? EN_DEF : $("lang1").value;
      if (nLang() === 2 && (!okL($("lang2").value) || base($("lang2").value) === base($("lang1").value))) setN(1);
      drawLang();
    }
    touched.c1 = true;
    touched.c2 = true;
    if (!rt.stds || rt.stds.indexOf($("c1").value) < 0) $("c1").value = "TH";
    $("c2").value = "";
    drawCc();
    if ($("f-doc").requestSubmit) $("f-doc").requestSubmit();
    else $("f-doc").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
  });
  $("docNote").addEventListener("click", function (ev) {
    var all = ev.target.closest("[data-all]");
    if (!all) return;
    var cc = all.getAttribute("data-all");
    [].forEach.call($("sheetOut").querySelectorAll(".opts2"), function (g) {
      var p = cc ? g.querySelector('.pick[data-cc="' + cc + '"] input') : null;
      setPick(g, p);
    });
    drawPicks();
  });
  $("addRow").addEventListener("click", LOCK.add);
})();
