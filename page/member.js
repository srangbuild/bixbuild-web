(function () {
  "use strict";
  var B = window.BUILD, esc = B.esc, ST = B.ST, P = B.P, M = B.M, q = B.preview;
  var $ = function (id) {
    return document.getElementById(id);
  };
  $("yr").textContent = new Date().getFullYear();
  if (B.demo) $("demo").hidden = false;
  if (q) [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.href = a.getAttribute("href") + q;
  });
  var me = null, mode = "reg", busy = false, pending = null, forgot = { step: 1, email: "" },
    regWait = null, tab = "home", avDraft = null, payWatch = null;
  var want = (function () {
    try {
      return new URLSearchParams(location.search).get("buy") || "";
    } catch (e) {
      return "";
    }
  })();
  // รายการที่ติ๊กไว้ให้ก่อน: จากลิงก์ ?buy=F-01,B-ST (ตะกร้า) หรือจากตะกร้าที่ค้างในเครื่องนี้
  var wantList = (want ? want.split(",") : (B.cart ? B.cart.get() : [])).map(function (k) {
    return k === "F-01" ? "B-PL" : k;
  }); // ลิงก์เก่า F-01 (ก่อนแยกเข็มตอกและเข็มเจาะ 23 ต.ค. 2026) = ชุดเสาเข็ม
  // ที่อยู่กลับของ LINE และ TikTok ต้องตรงกับที่ตั้งในหน้าผู้พัฒนาของแต่ละค่ายทุกตัวอักษร
  // 25 พ.ย. 2026: บนเว็บจริงใช้ที่อยู่เดียวเสมอ (คนที่เปิด /member ก็ส่ง /member.html) · โดเมนเดียวกันเท่านั้น
  // เพราะ sessionStorage แยกตามโดเมน ถ้าเปลี่ยนโดเมนตอนกลับ ระบบจะตรวจ state ไม่ได้ · เครื่องทดสอบใช้ที่อยู่ของหน้าเอง
  /* 4 Dec 2026 (S1 · file 11 of the BIXBUILD plan): no fixed domain here. Two domains will serve this page, so the
     address is the page's own origin, and /member (no .html) becomes /member.html. The back end accepts SITE_URL
     + "/member.html" and the addresses in LINE_REDIRECTS / TIKTOK_REDIRECTS; the LINE and TikTok consoles must list
     every domain that is used. */
  var HERE = location.origin + location.pathname.replace(/\/member$/i, "/member.html");
  var PROV = { google: "Google", line: "LINE", facebook: "Facebook", tiktok: "TikTok" }, PLIST = ["google",
    "line", "facebook", "tiktok"];
  var ON = {
    google: B.demo || /\.apps\.googleusercontent\.com$/.test(M.googleClientId || ""),
    line: B.demo || /^\d{8,12}$/.test(String(M.lineChannelId || "")),
    facebook: B.demo || /^\d{8,20}$/.test(String(M.facebookAppId || "")),
    // tiktokLive: false = ซ่อนปุ่มไว้จนกว่า TikTok อนุมัติแอป (25 พ.ย. 2026 TikTok ตอบ unauthorized_client)
    tiktok: B.demo || (M.tiktokLive !== false && /^[A-Za-z0-9]{8,40}$/.test(String(M.tiktokClientKey
      || "")))
  };
  // อวาตาร์สัตว์ 12 ตัวของแก๊งสัตว์ (รหัสตรงกับหลังบ้าน Code.gs ตัวแปร AVATARS)
  var AV = [["otter", "นากช่าง"], ["koon", "คูน"], ["sloth", "ลอธ"], ["somo", "ส้มโอ"], ["nim",
    "นิ่ม"], ["jib", "จิ๊บ"], ["kaew", "แก้ว"], ["langan", "หลังอาน"], ["plai", "พลายพ่น"], ["jok",
      "จอก"], ["sinsae", "ซินแส"], ["hoi", "ห้อย"]];
  var PROVINCES = ["กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร", "ขอนแก่น",
    "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท", "ชัยภูมิ", "ชุมพร", "เชียงราย", "เชียงใหม่",
    "ตรัง", "ตราด", "ตาก", "นครนายก", "นครปฐม", "นครพนม", "นครราชสีมา", "นครศรีธรรมราช", "นครสวรรค์",
    "นนทบุรี", "นราธิวาส", "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี", "ประจวบคีรีขันธ์",
    "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา", "พะเยา", "พังงา", "พัทลุง", "พิจิตร", "พิษณุโลก",
    "เพชรบุรี", "เพชรบูรณ์", "แพร่", "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน", "ยโสธร",
    "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง", "ราชบุรี", "ลพบุรี", "ลำปาง", "ลำพูน", "เลย", "ศรีสะเกษ",
    "สกลนคร", "สงขลา", "สตูล", "สมุทรปราการ", "สมุทรสงคราม", "สมุทรสาคร", "สระแก้ว", "สระบุรี",
    "สิงห์บุรี", "สุโขทัย", "สุพรรณบุรี", "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย", "หนองบัวลำภู",
    "อ่างทอง", "อำนาจเจริญ", "อุดรธานี", "อุตรดิตถ์", "อุทัยธานี", "อุบลราชธานี"];
  var PAYM = B.pay.LABEL;
  /* 7 Dec 2026 (SL-10 / plan 2.4, D8, D12): the account page has 5 groups, shown as a side rail on a wide screen and as
     top tabs on a phone. Each group has its own sub-tabs. Row = [address after #, sub-tab name, group].
     Old addresses keep working: #profile #security #sell #shop #ask. #shop (from ?buy=) and #ask (button in the
     greeting card) have no sub-tab. The seller group is "ตลาด" (D8) and every member sees it (SL-09, bug B1). */
  var TABS = [["home", "ภาพรวม", "home"], ["docs", "ฉบับมืออาชีพ", "docs"], ["saved", "งานที่บันทึก",
    "docs"],
    ["free", "เอกสารฟรี", "docs"], ["shop", "ซื้อฉบับมืออาชีพ", "docs"], ["orders", "คำสั่งซื้อ",
      "orders"],
    ["receipts", "ใบเสร็จ", "orders"], ["sell", "ภาพรวมและใบสมัคร", "sell"], ["sales", "ยอดขาย",
      "sell"],
    ["payout", "การรับเงิน", "sell"], ["profile", "โปรไฟล์", "profile"], ["address",
      "ที่อยู่และใบเสร็จ",
      "profile"], ["notify", "การแจ้งเตือน", "profile"], ["security", "ความปลอดภัย", "profile"], ["ask",
        "ถามร้าน", "ask"]];
  var GROUPS = [["home", "ภาพรวม"], ["docs", "เอกสารของฉัน"], ["orders", "คำสั่งซื้อ"], ["sell",
    "ตลาด"],
    ["profile", "ตั้งค่าบัญชี"]], NOSUB = ["shop", "ask"];
  // 21 Nov 2026: seller data (loaded when the group opens) · 7 Dec 2026 (SL-10): month filter and rows shown in the sales list
  var sellData = null, sellBusy = false, sellMonth = "", sellShow = 50;
  var NAVI = {
    home: '<path d="m4 11 8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    docs: '<path d="M6 3h9l4 4v14H6z"/><path d="m9 13 2 2 4-4"/>',
    orders: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    sell: '<path d="M4 9h16l-1.6-5H5.6z"/><path d="M5 9v11h14V9"/><path d="M10 20v-6h4v6"/>',
    profile: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>'
  };
  function navIcon(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + NAVI[k] + "</svg>";
  }
  function groupOf(t) {
    for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === t) return TABS[i][2];
    return "home";
  }
  // an account from an old back end has no full profile: no address and no notification page then (full())
  function tabsShown() {
    var f = full();
    return TABS.filter(function (t) {
      return f || (t[0] !== "address" && t[0] !== "notify");
    });
  }

  function say(t, bad) {
    var m = $("msg");
    if (!t) {
      m.hidden = true;
      return;
    }
    m.hidden = false;
    m.className = "msg " + (bad ? "bad" : "ok");
    m.textContent = t;
    m.scrollIntoView({ block: "nearest" });
  }
  // 11 Dec 2026 (group M review): a text with a number. Each text is its own node, so the English page (which matches
  // whole text nodes) translates it: "t · label n"
  function sayN(t, label, n, bad) {
    say(t, bad);
    var m = $("msg"), s = document.createElement("span"), a = document.createElement("span"), b = document.createElement("b");
    m.textContent = "";
    s.textContent = t;
    a.textContent = label;
    b.textContent = String(n);
    m.appendChild(s);
    m.appendChild(document.createTextNode(" · "));
    m.appendChild(a);
    m.appendChild(document.createTextNode(" "));
    m.appendChild(b);
  }
  function lock(on) {
    busy = on;
    [].forEach.call(document.querySelectorAll("#view button"), function (b) {
      b.disabled = on;
    });
  }
  function run(p, okText) {
    if (busy) return;
    lock(true);
    return p.then(function (r) {
      lock(false);
      if (okText) say(okText);
      return r;
    }).catch(function (e) {
      lock(false);
      say(e && e.message ? e.message : "ทำรายการไม่สำเร็จ", true);
    });
  }
  /* 28 Nov 2026 (owner's order): the paid edition IS the document system (pay.deliver "doc"). A bought check sheet opens
     there (fill in, print, save as PDF); the shop corrects data in one place and no ready PDF file goes out.
     go=1 makes the document page build the document at once, in the languages of the edition (cc). */
  var DOCMODE = !!(P && P.deliver === "doc");
  function inSystem(id) { // check sheets and test records; shop test items (X) and consignment items keep their files
    return DOCMODE && /^[FT]-/.test(String(id));
  }
  function docHref(id) {
    return "doc.html?item=" + encodeURIComponent(B.rootOf(id)) + "&cc=" + encodeURIComponent(B.varOf(id))
      + (DOCMODE ? "&go=1" : "");
  }
  function docLink(id, plain) { // plain = the row already shows the code and the title
    var lab = B.LANGS[B.varOf(id)] || "";
    return '<a class="b pri sm" href="' + docHref(id) + '"><span>' + (DOCMODE ? "เปิดเอกสาร" : "สร้างเอกสาร")
      + "</span>" + (plain ? "" : " " + esc(B.rootOf(id)) + (lab ? " <span>" + esc(lab) + "</span>" : ""))
      + "</a>";
  }
  function title(id) {
    var x = B.find(id);
    return (x ? B.code(x) + " " + x.title : id) + (B.isCtry(B.varOf(id)) ? " · " + B.LANGS[B.varOf(id)] : "")
      + (B.isUpd(id) ? " · แบบรับฉบับใหม่ตลอด" : "");
  }
  // เข้าระบบสำเร็จ: ถ้ามาจากหน้าชำระเงิน (ร้านแบบอีคอมเมิร์ซ 24 ต.ค. 2026) พากลับไปหน้านั้น ตะกร้ายังอยู่ครบ
  function nextPage() {
    var n = "";
    try {
      n = sessionStorage.getItem("build_next") || "";
      sessionStorage.removeItem("build_next");
    } catch (e) {} return /^(checkout\.html(\?preview=1)?|doc\.html(\?[\w=&%.-]*)?)$/.test(n) ? n : "";
  }
  function signedIn(r) {
    B.token.set(r.token);
    pending = null;
    regWait = null;
    var nx = nextPage();
    if (nx) {
      location.replace(nx);
      return new Promise(function () {});
    }
    return refresh(true);
  }
  function dmy(iso) {
    var s = String(iso || ""), mt = /^(\d{4})-(\d\d)-(\d\d)/.exec(s);
    if (mt) return mt[3] + "/" + mt[2] + "/" + mt[1];
    // 26 พ.ย. 2026: ชีตส่งวันที่มาเป็นข้อความยาว ("Sun Oct 18 2026 00:00:00 GMT+0700") → แสดงเป็น วว/ดด/ปปปป
    // อ่านจากตัวอักษรตรง ๆ ไม่ผ่าน Date เพื่อให้ทุกเขตเวลาเห็นวันเดียวกัน
    var en = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2}),? (\d{4})\b/.exec(s);
    if (!en) return s;
    var mo = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(en[1]) / 3 + 1;
    return (en[2].length < 2 ? "0" : "") + en[2] + "/" + (mo < 10 ? "0" : "") + mo + "/" + en[3];
  }

  // ---------- รหัสผ่าน (กติกาเดียวกับหลังบ้าน · ผู้ใช้เลือก 18 ต.ค. 2026: มาตรฐานทั่วไป) ----------
  var COMMON = ["12345678", "123456789", "1234567890", "password", "password1", "password123",
    "passw0rd", "p@ssw0rd", "qwerty12", "qwerty123", "1q2w3e4r", "q1w2e3r4", "1qaz2wsx",
    "abc12345", "abcd1234", "a1234567", "aa123456", "asdf1234", "zxcvbnm1", "iloveyou1",
    "admin123", "welcome1", "letmein1", "thailand1", "bangkok1", "bangkok123", "test1234",
    "11223344", "12341234", "12121212", "123123123", "987654321"];
  function pwRules(p, email, name) {
    p = String(p || "");
    var low = p.toLowerCase(), local = String(email || "").split("@")[0].toLowerCase().replace(/[^a-z0-9]/g,
      ""), nm = String(name || "").trim().toLowerCase().replace(/\s+/g, "");
    return [
      ["len", "อย่างน้อย 8 ตัวอักษร", p.length >= 8 && p.length <= 128],
      ["mix", "มีทั้งตัวอักษรและตัวเลข", /[A-Za-zก-๎]/.test(p) && /[0-9๐-๙]/.test(p)],
      ["easy", "ไม่ใช่รหัสที่เดาง่ายหรือตัวซ้ำ", !!p && COMMON.indexOf(low) < 0 && !/^(.)\1+$/.test(p)
        && !/(.)\1{4,}/.test(p) && !/^(.{1,4})\1+$/.test(low)],
      ["own", "ไม่มีชื่อหรือชื่ออีเมลของคุณอยู่ในรหัส", !!p && !(local.length >= 4 && low.replace(/[^a-z0-9]/g,
        "").indexOf(local) >= 0) && !(nm.length >= 4 && low.replace(/\s+/g, "").indexOf(nm) >= 0)]
    ];
  }
  function pwScore(p) {
    p = String(p || "");
    var s = 0;
    if (p.length >= 8) s++;
    if (p.length >= 12) s++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
    if (/[^A-Za-z0-9฀-๿\s]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    return Math.min(4, s);
  }
  // ช่องรหัสผ่านพร้อมปุ่มแสดงรหัส · meter = แถบความแข็งแรงและรายการกติกา (ใช้กับรหัสผ่านใหม่)
  function pwField(name, label, ac, meter) {
    return '<label>' + label + '<span class="pw"><input type="password" name="' + name + '" maxlength="128" autocomplete="'
      + ac + '" required' + (meter ? ' data-pw="1" aria-describedby="pwr-' + name + '"' : "") + '><button type="button" class="eye" data-eye="1" aria-label="แสดงรหัสผ่าน">แสดง</button></span></label>'
      +
      (meter ? '<div class="pwm" aria-hidden="true"><i id="pwb-' + name + '"></i></div><ul class="pwr" id="pwr-'
        + name + '">' + pwRules("").map(function (r) {
          return '<li data-r="' + r[0] + '">' + r[1] + "</li>";
        }).join("") + '<li data-r="lvl" class="lvl">ความแข็งแรง: -</li></ul>' : "");
  }
  function pwPaint(f) {
    if (!f) return;
    var inp = f.querySelector("input[data-pw]");
    if (!inp) return;
    var email = f.elements.email ? f.elements.email.value : (forgot.email || (me && me.member && me.member.email)
      || ""), name = f.elements.name ? f.elements.name.value : ((me && me.member && me.member.name)
        || "");
    var rules = pwRules(inp.value, email, name), list = $("pwr-" + inp.name), bar = $("pwb-" + inp.name),
      sc = pwScore(inp.value), allOk = rules.every(function (r) {
        return r[2];
      });
    rules.forEach(function (r) {
      var li = list && list.querySelector('[data-r="' + r[0] + '"]');
      if (li) li.className = r[2] ? "ok" : "";
    });
    var lv = !inp.value ? "-" : !allOk ? "ยังใช้ไม่ได้" : ["พอใช้", "พอใช้", "ดี", "แข็งแรง",
      "แข็งแรงมาก"][sc];
    var lvl = list && list.querySelector('[data-r="lvl"]');
    if (lvl) lvl.textContent = "ความแข็งแรง: " + lv;
    if (bar) {
      bar.style.width = (!inp.value ? 0 : allOk ? 40 + sc * 15 : 15) + "%";
      bar.className = !allOk ? "w" : sc >= 3 ? "s" : "m";
    }
    var p2 = f.querySelector("input[name$='2']");
    if (p2 && p2.value) p2.setCustomValidity(p2.value === inp.value ? "" : "ไม่ตรงกัน");
  }
  // ตรวจก่อนส่ง: ผ่านทุกข้อและ 2 ช่องตรงกัน · คืนข้อความผิดข้อแรก (หลังบ้านตรวจซ้ำเสมอ)
  function pwOk(f, a, b) {
    var p = f.elements[a].value, email = f.elements.email ? f.elements.email.value : (forgot.email
      || (me && me.member && me.member.email) || ""), name = f.elements.name ? f.elements.name.value : ((me
        && me.member && me.member.name) || "");
    var bad1 = pwRules(p, email, name).filter(function (r) {
      return !r[2];
    })[0];
    if (bad1) return "รหัสผ่าน: " + bad1[1];
    if (b && f.elements[b] && f.elements[b].value !== p) return "รหัสผ่านทั้ง 2 ช่องไม่ตรงกัน";
    return "";
  }
  // ผลจาก social: เข้าระบบเลย หรือต้องยืนยันการสมัครก่อน (สมาชิกใหม่)
  function afterSocial(r) {
    if (r.pending) {
      pending = r;
      say("");
      pendingView();
      return;
    }
    return signedIn(r);
  }

  // ---------- เข้าสู่ระบบด้วยบริการภายนอก ----------
  var ICON = {
    google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>',
    line: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2.5C6.5 2.5 2 6.1 2 10.6c0 4 3.6 7.4 8.4 8 .3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.6 1.1-.5 6-3.5 8.2-6 1.5-1.7 2.2-3.3 2.2-5.1 0-4.5-4.5-8-10-8zM8.3 13H6.3c-.3 0-.5-.2-.5-.5V8.6c0-.3.2-.5.5-.5s.5.2.5.5v3.4h1.5c.3 0 .5.2.5.5s-.2.5-.5.5zm2.1-.5c0 .3-.2.5-.5.5s-.5-.2-.5-.5V8.6c0-.3.2-.5.5-.5s.5.2.5.5v3.9zm4.7 0c0 .2-.1.4-.3.5h-.2c-.2 0-.3-.1-.4-.2l-2-2.7v2.4c0 .3-.2.5-.5.5s-.5-.2-.5-.5V8.6c0-.2.1-.4.3-.5h.2c.2 0 .3.1.4.2l2 2.7V8.6c0-.3.2-.5.5-.5s.5.2.5.5v3.9zm3.2-2.5c.3 0 .5.2.5.5s-.2.5-.5.5h-1.5v.9h1.5c.3 0 .5.2.5.5s-.2.5-.5.5h-2c-.3 0-.5-.2-.5-.5V8.6c0-.3.2-.5.5-.5h2c.3 0 .5.2.5.5s-.2.5-.5.5h-1.5v.9h1.5z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z"/></svg>'
  };
  function socButtons(act, only) {
    var list = (only || PLIST).filter(function (p) {
      return ON[p];
    });
    if (!list.length) return "";
    // 6 Dec 2026 (S3) R2-04: Google draws its button 400 px wide at most, so all sign-in buttons share that width and stay equal
    return '<div class="soc" style="max-width:400px;margin-left:auto;margin-right:auto">' + list.map(function (p) {
      if (p === "google" && !B.demo) return '<div class="gwrap" id="g-btn" data-act="' + act + '"></div>';
      var cls = p === "line" ? "sb line" : p === "facebook" ? "sb fb" : p === "tiktok" ? "sb tt" : "sb";
      var label = (act === "link" ? "เชื่อมบัญชี " : "ดำเนินการต่อด้วย ") + PROV[p] + (B.demo ? " (ทดลอง)" : "");
      return '<button type="button" class="' + cls + '" data-soc="' + p + '" data-act="' + act + '">'
        + ICON[p] + "<span>" + label + "</span></button>";
    }).join("") + "</div>";
  }
  // Google: ปุ่มของ Google เอง (Google Identity Services)
  var gReady = false, gAct = "login", gTimer = 0, gW = 0, gRs = 0;
  /* 4 Dec 2026 (S1 · R3-01 R2-04): the Google script had no onerror. When accounts.google.com was blocked or slow, the
     Google button never came and nothing told the user. Now a failed or slow load (15 s) shows a short note and a retry
     button in the place of the button; the other ways to sign in stay usable. */
  function gFail() {
    clearTimeout(gTimer);
    var old = document.getElementById("gsi");
    if (old && !gReady) old.remove(); // a retry loads the script again
    var el = $("g-btn");
    if (!el || gReady) return;
    el.innerHTML = '<p class="note" style="margin:0;text-align:center">โหลดปุ่ม Google ไม่สำเร็จ ใช้วิธีอื่นด้านล่าง หรือกดลองใหม่</p>'
      + '<button class="b line sm" type="button" id="g-again">ลองโหลดปุ่ม Google ใหม่</button>';
    el.style.flexDirection = "column";
    el.style.alignItems = "center";
    el.style.gap = "6px";
    $("g-again").addEventListener("click", function () {
      el.innerHTML = "";
      el.style.flexDirection = el.style.alignItems = el.style.gap = "";
      gDraw();
    });
  }
  function gDraw() {
    var el = $("g-btn");
    if (!el || B.demo) return;
    gAct = el.dataset.act || "login";
    if (!gReady) {
      if (!document.getElementById("gsi")) {
        var sc = document.createElement("script");
        sc.id = "gsi";
        sc.src = "https://accounts.google.com/gsi/client";
        sc.async = true;
        sc.onload = function () {
          clearTimeout(gTimer);
          if (!(window.google && google.accounts && google.accounts.id)) return gFail();
          gReady = true;
          google.accounts.id.initialize({ client_id: M.googleClientId, callback: gDone, ux_mode: "popup" });
          gDraw();
        };
        sc.onerror = gFail;
        clearTimeout(gTimer);
        gTimer = setTimeout(gFail, 15000);
        document.head.appendChild(sc);
      }
      return;
    }
    if ($("g-again")) { // the script came after the note of a slow load: the button takes its place
      el.innerHTML = "";
      el.style.flexDirection = el.style.alignItems = el.style.gap = "";
    }
    // 4 Dec 2026 (R2-04): as wide as the other sign-in buttons (Google allows 400 px at most)
    /* 6 Dec 2026 (S3) R2-04: the words on the Google button follow the language of the page. Before, the button was always
       in Thai, and a device with no Thai font showed boxes (□□□) on the English page. */
    var lg = "th";
    try {
      lg = localStorage.getItem("build_lang") || "th";
    } catch (e) {}
      gW = Math.max(200, Math.min(400, el.clientWidth || 320));
    google.accounts.id.renderButton(el, {
      theme: "outline",
      size: "large",
      width: gW,
      text: gAct === "link" ? "continue_with" : mode === "reg" ? "signup_with" : "signin_with",
      locale: /^[a-z]{2,3}$/.test(lg) ? lg : "th",
      shape: "rectangular"
    });
  }
  // 6 Dec 2026 (S3) R2-04: a phone turned on its side gets a new width, so the Google button is drawn again at that width
  window.addEventListener("resize", function () {
    clearTimeout(gRs);
    gRs = setTimeout(function () {
      var el = $("g-btn");
      if (gReady && el && !$("g-again") && Math.abs(Math.min(400, el.clientWidth) - gW) > 16) {
        el.innerHTML = "";
        gDraw();
      }
    }, 250);
  });
  function gDone(resp) {
    soc("google", gAct, { credential: resp.credential });
  }
  // LINE และ TikTok: เปิดหน้าเข้าสู่ระบบของค่ายนั้น แล้วกลับมาที่หน้านี้พร้อมรหัสชั่วคราว (หลังบ้านแลกรหัสด้วยคีย์ลับของร้าน)
  function b64url(buf) {
    return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g,
      "_").replace(/=+$/, "");
  }
  function lineGo(act) {
    var st = {
      state: B.rand(16),
      nonce: B.rand(16),
      verifier: B.rand(32),
      act: act,
      t: Date.now()
    };
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(st.verifier)).then(function (h) {
      try {
        sessionStorage.setItem("build_line_auth", JSON.stringify(st));
      } catch (e) {}
        location.href = (M.lineAuthUrl || "https://access.line.me/oauth2/v2.1/authorize") + "?response_type=code&client_id="
        + encodeURIComponent(M.lineChannelId) + "&redirect_uri=" + encodeURIComponent(HERE) + "&state="
        + st.state + "&scope=" + encodeURIComponent("profile openid email") + "&nonce=" + st.nonce
        + "&code_challenge=" + b64url(h) + "&code_challenge_method=S256&ui_locales=th" + (M.lineBotPrompt
          ? "&bot_prompt=" + encodeURIComponent(M.lineBotPrompt) : "");
    });
  }
  function tiktokGo(act) {
    var st = { state: B.rand(16), act: act, t: Date.now() };
    try {
      sessionStorage.setItem("build_tt_auth", JSON.stringify(st));
    } catch (e) {}
      location.href = "https://www.tiktok.com/v2/auth/authorize/?client_key=" + encodeURIComponent(M.tiktokClientKey)
      + "&response_type=code&scope=user.info.basic&redirect_uri=" + encodeURIComponent(HERE) + "&state="
      + st.state;
    return Promise.resolve();
  }
  function oauthBack() { // กลับจาก LINE หรือ TikTok: ตรวจ state ก่อนส่งรหัสไปหลังบ้าน แล้วล้างพารามิเตอร์ออกจากแถบที่อยู่
    var sp;
    try {
      sp = new URLSearchParams(location.search);
    } catch (e) {
      return null;
    }
    if (!sp.get("state") || (!sp.get("code") && !sp.get("error"))) return null;
    var keys = { line: "build_line_auth", tiktok: "build_tt_auth" }, hit = null;
    Object.keys(keys).forEach(function (p) {
      var st = null;
      try {
        st = JSON.parse(sessionStorage.getItem(keys[p]) || "null");
      } catch (e) {} if (st && st.state === sp.get("state")) hit = { p: p, st: st };
    });
    try {
      sessionStorage.removeItem("build_line_auth");
      sessionStorage.removeItem("build_tt_auth");
      history.replaceState(null, "", HERE + (q || ""));
    } catch (e) {}
      if (sp.get("error")) {
        say("ยกเลิกการเข้าสู่ระบบ" + (hit ? "ด้วย " + PROV[hit.p] : ""), true);
        return null;
      }
    if (!hit || Date.now() - hit.st.t > 600000) {
      say("การเข้าสู่ระบบหมดเวลาหรือไม่ตรงกัน กดปุ่มอีกครั้ง", true);
      return null;
    }
    var data = hit.p === "line" ? {
      code: sp.get("code"),
      redirectUri: HERE,
      nonce: hit.st.nonce,
      verifier: hit.st.verifier
    } : { code: sp.get("code"), redirectUri: HERE };
    return { p: hit.p, act: hit.st.act, data: data };
  }
  // Facebook: Facebook SDK เปิดหน้าต่างเข้าสู่ระบบ แล้วหลังบ้านตรวจโทเคนด้วย debug_token
  var fbWait = null;
  function fbSdk() {
    if (fbWait) return fbWait;
    fbWait = new Promise(function (res, rej) {
      if (window.FB) {
        res(window.FB);
        return;
      }
      window.fbAsyncInit = function () {
        window.FB.init({
          appId: String(M.facebookAppId),
          cookie: false,
          xfbml: false,
          version: M.fbVersion || "v26.0"
        });
        res(window.FB);
      };
      var sc = document.createElement("script");
      sc.src = "https://connect.facebook.net/th_TH/sdk.js";
      sc.async = true;
      sc.crossOrigin = "anonymous";
      sc.onerror = function () {
        fbWait = null;
        rej(new Error("โหลด Facebook ไม่สำเร็จ ลองใหม่อีกครั้ง"));
      };
      document.head.appendChild(sc);
    });
    return fbWait;
  }
  function fbGo() {
    return fbSdk().then(function (FB) {
      return new Promise(function (res, rej) {
        FB.login(function (r) {
          if (r && r.authResponse && r.authResponse.accessToken) res(r.authResponse.accessToken);
          else rej(new Error("ยกเลิกการเข้าสู่ระบบด้วย Facebook"));
        }, { scope: "public_profile,email" });
      });
    })
      .then(function (t) {
        return { accessToken: t };
      });
  }
  // ส่งผลไปหลังบ้าน: act = login (เข้าสู่ระบบหรือสมัคร) หรือ link (เชื่อมกับบัญชีที่เข้าอยู่)
  function soc(p, act, data) {
    var cb = document.querySelector("#f-reg input[name=consent]");
    var body = { provider: p };
    Object.keys(data).forEach(function (k) {
      body[k] = data[k];
    });
    if (act === "link") return run(B.call("link", body).then(function (r) {
      me.member = mergeMember(r.member);
      tab = "security";
      paint();
    }), "เชื่อมบัญชี " + PROV[p] + " แล้ว");
    body.consent = !!(cb && cb.checked);
    return run(B.call("social", body).then(afterSocial), "");
  }
  function socClick(p, act) {
    if (B.demo) { // โหมดทดลอง: ตัวจำลองตอบแทนผู้ให้บริการ (LINE และ TikTok ทดลองไม่มีอีเมล เพื่อให้เห็นขั้นกรอกและยืนยันอีเมล)
      var back = HERE.replace(/[^\/]*$/, "") + "member.html";
      var d = p === "google" ? { credential: "EMU_GOOGLE_" + B.rand(2) } : p === "line" ? { code: "EMU_LINE_"
        + B.rand(2), redirectUri: back, nonce: B.rand(8) } : p === "tiktok" ? { code: "EMU_TT_" + B.rand(2),
          redirectUri: back } : { accessToken: "EMU_FB_" + B.rand(12) };
      return soc(p, act, d);
    }
    if (p === "line") {
      run(lineGo(act), "");
      return;
    }
    if (p === "tiktok") {
      run(tiktokGo(act), "");
      return;
    }
    if (p === "facebook") {
      if (busy) return;
      lock(true);
      fbGo().then(function (d) {
        lock(false);
        soc("facebook", act, d);
      }).catch(function (e) {
        lock(false);
        say(e.message, true);
      });
    }
  }

  // ---------- ยังไม่เข้าสู่ระบบ ----------
  function anySoc() {
    return PLIST.some(function (p) {
      return ON[p];
    });
  }
  function authView() {
    var perks = (M.perks || []).map(function (p) {
      return "<li>" + esc(p) + "</li>";
    }).join("");
    if (mode === "forgot") return forgotView();
    if (mode === "verify" && regWait) return verifyView();
    var tabs = '<div class="tabs2"><button class="chip" type="button" data-mode="reg" aria-pressed="'
      + (mode === "reg") + '">สมัครสมาชิก</button><button class="chip" type="button" data-mode="in" aria-pressed="'
      + (mode === "in") + '">เข้าสู่ระบบ</button></div>';
    var consent = '<label class="ck"><input type="checkbox" name="consent" required><span>' + esc(M.consent
      || "ฉันยินยอมให้เก็บข้อมูลที่กรอกเพื่อดูแลบัญชีสมาชิก") + ' <a href="privacy.html' + q + '" target="_blank" rel="noopener">อ่านนโยบาย</a></span></label>';
    var reg = '<form class="f" id="f-reg" novalidate><label>ชื่อที่ใช้เรียก<input type="text" name="name" maxlength="60" autocomplete="nickname" required></label><label>อีเมล<input type="email" name="email" maxlength="120" autocomplete="email" inputmode="email" required></label>'
      + pwField("pass", "ตั้งรหัสผ่าน", "new-password", true) + pwField("pass2",
        "ยืนยันรหัสผ่าน (พิมพ์ซ้ำอีกครั้ง)", "new-password", false) // 21 Nov 2026: ถามเฉพาะที่จำเป็นต่อการสร้างบัญชี · LINE ID โทรศัพท์ ที่อยู่ กรอกทีหลังได้ที่เมนู โปรไฟล์
      + consent + '<button class="b pri" type="submit">สมัครสมาชิกด้วยอีเมล</button><p class="note" style="margin:0">ระบบส่งรหัส 6 หลักไปที่อีเมล เพื่อยืนยันว่าเป็นอีเมลของคุณ ก่อนสร้างบัญชี</p></form>';
    var inn = '<form class="f" id="f-in" novalidate><label>อีเมล<input type="email" name="email" maxlength="120" autocomplete="email" inputmode="email" required></label>'
      + pwField("pass", "รหัสผ่าน", "current-password", false) + '<button class="b pri" type="submit">เข้าสู่ระบบ</button><p class="note" style="margin:0"><button type="button" class="linkbtn" data-mode="forgot">ลืมรหัสผ่าน หรือสมัครด้วย Google LINE Facebook แล้วอยากตั้งรหัสผ่าน</button></p></form>';
    var soc = socButtons("login");
    $("view").innerHTML = '<h1 class="pageh">สมาชิก</h1><p class="lead" style="margin:0 0 16px">'
      + (anySoc() ? "สมัครฟรี · ใช้บัญชีที่มีอยู่แล้วได้ ไม่ต้องจำรหัสผ่านใหม่" : "สมัครฟรีด้วยอีเมล ใช้เวลาไม่ถึง 1 นาที")
      + '</p>' +
      '<div class="card pad">' + tabs + (soc ? soc + '<p class="note" style="text-align:center;margin:8px 0 0">'
        + (mode === "reg" ? "สมัครครั้งแรกด้วยปุ่มด้านบน ระบบจะขอให้กดยินยอมก่อนสร้างบัญชี" : "เข้าสู่ระบบด้วยบัญชีที่เคยใช้สมัคร")
        + '</p><div class="or">หรือใช้อีเมล</div>' : "") + (mode === "reg" ? reg : inn) + "</div>"
      + (perks ? '<div class="card pad" style="margin-top:14px"><h2 style="margin:0 0 8px;font-size:18px">สมาชิกได้อะไร</h2><ul class="tick">'
        + perks + "</ul></div>" : "");
    gDraw();
  }
  function pendingView() {
    var p = pending, need = !!p.needEmail, sent = p.codeEmail || "", demoHint = "";
    if (B.demo && sent) {
      var mm = B.demoMail(sent);
      var mt = mm && /คือ (\d{6})/.exec(mm.body);
      demoHint = '<p class="msg ok" style="margin:0">โหมดทดลอง: อีเมลไม่ได้ส่งจริง ' + (mt ? "รหัสคือ <b>"
        + mt[1] + "</b>" : "") + "</p>";
    }
    $("view").innerHTML = '<h1 class="pageh">ยืนยันการสมัครสมาชิก</h1><p class="lead" style="margin:0 0 16px">ด้วยบัญชี '
      + esc(PROV[p.provider] || p.provider) + "</p>" +
      '<form class="f card pad" id="f-pend" novalidate><p style="margin:0">ชื่อ: <b>' + pv(p.name
        || "-") + "</b>" + (p.email ? "<br>อีเมล: <b>" + pv(p.email) + "</b>" : "") + "</p>" +
      (need ? '<label>อีเมลสำหรับรับไฟล์และการแจ้งเตือนคำสั่งซื้อ<input type="email" name="email" maxlength="120" autocomplete="email" inputmode="email" required value="'
        + esc(sent) + '"' + (sent ? " readonly" : "") + '></label><p class="note" style="margin:0">บัญชี '
        + esc(PROV[p.provider]) + " ไม่ได้ส่งอีเมลมาให้ร้าน จึงขออีเมลที่คุณใช้งาน และยืนยันด้วยรหัส 6 หลัก</p>" : "")
      +
      (sent ? demoHint + '<label>รหัส 6 หลักที่ส่งไปที่ ' + esc(sent) + '<input type="text" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></label><p class="note" style="margin:0"><button type="button" class="linkbtn" data-pend="again">ส่งรหัสใหม่</button> · <button type="button" class="linkbtn" data-pend="edit">แก้อีเมล</button></p>' : "")
      +
      '<label class="ck"><input type="checkbox" name="consent" required' + (p.consentOk ? " checked" : "")
      + '><span>' + esc(M.consent || "ฉันยินยอมให้เก็บข้อมูลเพื่อดูแลบัญชีสมาชิก") + ' <a href="privacy.html'
      + q + '" target="_blank" rel="noopener">อ่านนโยบาย</a></span></label>' +
      '<button class="b pri" type="submit">' + (need && !sent ? "ส่งรหัสยืนยันไปที่อีเมล" : "ยืนยันและสร้างบัญชี")
      + '</button><p class="note" style="margin:0">ถ้ามีบัญชีด้วยอีเมลอยู่แล้ว ให้ <button type="button" class="linkbtn" data-mode="in">เข้าสู่ระบบด้วยอีเมล</button> แล้วกด เชื่อมบัญชี ในเมนู ความปลอดภัย</p></form>';
    var c = document.querySelector("#f-pend input[name=code]");
    if (c) c.focus();
  }
  // ยืนยันอีเมลตอนสมัคร: ระบบส่งรหัส 6 หลัก · บัญชีถูกสร้างเมื่อใส่รหัสถูกเท่านั้น
  function verifyView() {
    var w = regWait, demoHint = "";
    if (B.demo) {
      var mm = B.demoMail(w.email);
      var mt = mm && /คือ (\d{6})/.exec(mm.body);
      demoHint = '<p class="msg ok" style="margin:0">โหมดทดลอง: อีเมลไม่ได้ส่งจริง ' + (mt ? "รหัสคือ <b>"
        + mt[1] + "</b>" : "") + "</p>";
    }
    $("view").innerHTML = '<h1 class="pageh">ยืนยันอีเมล</h1><p class="lead" style="margin:0 0 16px">อีกขั้นเดียว บัญชีจะถูกสร้างเมื่อยืนยันอีเมลแล้ว</p>'
      +
      '<form class="f card pad" id="f-vr" novalidate>' + demoHint + '<p style="margin:0">ส่งอีเมลยืนยันไปที่ <b>'
      + pv(w.email) + '</b> แล้ว กดลิงก์ในอีเมล หรือกรอกรหัส 6 หลักด้านล่าง ใช้ได้ 15 นาที · ไม่เห็นอีเมล ดูในโฟลเดอร์จดหมายขยะหรือโปรโมชัน</p>'
      +
      '<label>รหัส 6 หลักจากอีเมล<input type="text" name="code" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code" required></label>'
      +
      '<button class="b pri" type="submit">ยืนยันและสร้างบัญชี</button><p class="note" style="margin:0"><button type="button" class="linkbtn" data-vr="again">ส่งรหัสใหม่</button> · <button type="button" class="linkbtn" data-vr="edit">แก้อีเมล</button></p></form>';
    var c = document.querySelector("#f-vr input[name=code]");
    if (c) c.focus();
  }
  function forgotView() {
    var demoHint = "";
    if (B.demo && forgot.step === 2) {
      var mm = B.demoMail(forgot.email);
      var mt = mm && /รหัสของคุณคือ (\d{6})/.exec(mm.body);
      demoHint = '<p class="msg ok" style="margin:0">โหมดทดลอง: อีเมลไม่ได้ส่งจริง ' + (mt ? "รหัสคือ <b>"
        + mt[1] + "</b>" : "ไม่มีบัญชีของอีเมลนี้ในเครื่อง ระบบจึงไม่ได้ส่งรหัส") + "</p>";
    }
    $("view").innerHTML = '<h1 class="pageh">ตั้งรหัสผ่านใหม่</h1><p class="lead" style="margin:0 0 16px">ระบบส่งรหัส 6 หลักไปที่อีเมลที่สมัครไว้ ใช้ได้ 15 นาที</p>'
      +
      (forgot.step === 1 ? '<form class="f card pad" id="f-fg1" novalidate><label>อีเมลที่สมัครไว้<input type="email" name="email" maxlength="120" autocomplete="email" inputmode="email" required value="'
        + esc(forgot.email) + '"></label><button class="b pri" type="submit">ส่งรหัสไปที่อีเมล</button><p class="note" style="margin:0"><button type="button" class="linkbtn" data-mode="in">กลับไปหน้าเข้าสู่ระบบ</button></p></form>'
        : '<form class="f card pad" id="f-fg2" novalidate>' + demoHint + '<p style="margin:0">ส่งรหัสไปที่ <b>'
        + pv(forgot.email) + '</b> แล้ว (ถ้าเป็นอีเมลสมาชิก) · ไม่เห็นอีเมล ดูในโฟลเดอร์จดหมายขยะ</p><label>รหัส 6 หลัก<input type="text" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></label>'
        + pwField("newPass", "รหัสผ่านใหม่", "new-password", true) + pwField("newPass2",
          "ยืนยันรหัสผ่านใหม่ (พิมพ์ซ้ำ)", "new-password", false) + '<button class="b pri" type="submit">ตั้งรหัสผ่านใหม่และเข้าสู่ระบบ</button><p class="note" style="margin:0"><button type="button" class="linkbtn" data-fg="again">ขอรหัสใหม่</button> · <button type="button" class="linkbtn" data-mode="in">กลับไปหน้าเข้าสู่ระบบ</button></p></form>');
  }

  // ---------- เข้าสู่ระบบแล้ว: ตัวช่วย ----------
  function mergeMember(m) {
    var src = me && me.member && me.member.avatarSrc;
    if (m && m.avatar === "photo" && !m.avatarSrc && src) m.avatarSrc = src;
    return m;
  }
  function avatarHtml(m, cls) {
    var a = String(m.avatar || ""), k = /^a:(.+)$/.exec(a), init = esc((String(m.name || "?").trim()[0]
      || "?").toUpperCase());
    if (k) return '<img class="av ' + (cls || "") + '" src="img/avatar/' + esc(k[1]) + '.jpg" alt="">';
    if (a === "photo" && m.avatarSrc && /^data:image\//.test(m.avatarSrc)) return '<img class="av '
      + (cls || "") + '" src="' + esc(m.avatarSrc) + '" alt="">';
    return '<span class="av ini ' + (cls || "") + '" aria-hidden="true">' + init + "</span>";
  }
  // หลังบ้านรุ่น 2026-10-23 ขึ้นไปตอบ pay ใน me · รุ่นเก่ายังไม่มีโปรไฟล์เต็ม คลังเอกสาร และชำระออนไลน์ หน้าเว็บจึงซ่อนส่วนนั้นไว้ (ไม่มีปุ่มที่กดแล้วไม่บันทึก)
  function full() {
    return !!(me && me.pay);
  }
  // ---------- ประทับสิทธิ์ผู้ซื้อลงไฟล์ฉบับมืออาชีพ (คำสั่งผู้ใช้ 23 ต.ค. 2026) ----------
  // ข้อมูลผู้ซื้อและเวลามาจากหลังบ้าน (ไม่ใช่เครื่องลูกค้า) · เบราว์เซอร์วาดข้อความเป็นภาพ จึงพิมพ์ชื่อภาษาใดก็ได้ · บรรทัดเดียว ตัวเล็ก สีเทา ใต้หัวกระดาษท้ายหน้า ไม่บังเนื้อหา
  // 25 พ.ย. 2026: ไฟล์อยู่บนเว็บเราเอง (สำเนาเดิมจาก cdnjs ไม่แก้ไข) · ไม่พึ่งเว็บภายนอกตอนลูกค้าดาวน์โหลดไฟล์ที่ซื้อ · SRI เดิมยังล็อกไฟล์
  // สัญญาอนุญาต: vendor/pdf-lib-1.17.1.LICENSE.txt
  var PDFLIB = {
    src: "/vendor/pdf-lib-1.17.1.min.js",
    sri: "sha512-z8IYLHO8bTgFqj+yrPyIJnzBDf7DDhWwiEsk4sY+Oe6J2M+WQequeGS7qioI5vT6rXgVRb4K1UVQC5ER7MKzKQ=="
  }, pdfLibReady = null;
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve();
    if (!pdfLibReady) pdfLibReady = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = PDFLIB.src;
      s.integrity = PDFLIB.sri;
      s.crossOrigin = "anonymous";
      s.referrerPolicy = "no-referrer";
      s.onload = res;
      s.onerror = function () {
        pdfLibReady = null;
        rej(new Error("pdf-lib"));
      };
      document.head.appendChild(s);
    });
    return pdfLibReady;
  }
  // 2 บรรทัด อังกฤษบน ไทยล่าง (แบบเดียวกับแบบฟอร์ม) · ตัวอักษรอย่างน้อยราว 5.5 pt อ่านได้เมื่อพิมพ์
  function licLines(l) {
    var no = l.no || l.order; // เลขสิทธิ์ = เลขคำสั่งซื้อ/รหัสเอกสาร (หลังบ้าน 24 ต.ค. 2026) · รุ่นก่อนหน้าใช้เลขคำสั่งซื้อ
    // 28 Nov 2026 (owner's order): no edition date on the stamp · the shop finds the edition from the licence number
    return ["Licensed to " + l.name + " (" + l.email + ") · Licence " + no + " · " + (l.plan === "updates"
      ? "Updates plan" : "This edition") + " · Downloaded " + l.at + " · Not for resale or sharing",
      "สิทธิ์ใช้งานของ " + l.name + " · เลขสิทธิ์ " + no + " · " + (l.plan === "updates" ? "แบบรับฉบับใหม่" : "แบบฉบับนี้")
      + " · ดาวน์โหลด " + l.at + " · ห้ามจำหน่ายหรือแจกจ่ายต่อ"];
  }
  function licText(l) {
    return licLines(l).join("  |  ");
  }
  function licPng(lines, wPt, hPt) { // ภาพความละเอียด 4 เท่า ให้คมเมื่อพิมพ์ · พื้นโปร่งใส ไม่บังอะไรบนหน้า
    var k = 4, c = document.createElement("canvas");
    c.width = Math.round(wPt * k);
    c.height = Math.round(hPt * k);
    var x = c.getContext("2d"), rowH = c.height / lines.length;
    x.fillStyle = "#4A4A4A";
    x.textAlign = "center";
    x.textBaseline = "middle";
    lines.forEach(function (t, i) {
      var fs = 6.2 * k;
      do {
        x.font = fs + 'px "Segoe UI", "Leelawadee UI", Tahoma, sans-serif';
        if (x.measureText(t).width <= c.width - 8) break;
        fs -= 0.25 * k;
      }
      while (fs > 4.2 * k);
      x.fillText(t, c.width / 2, rowH * i + rowH / 2 + 0.5);
    });
    return c.toDataURL("image/png");
  }
  function stampPdf(j) {
    return loadPdfLib().then(function () {
      var L = window.PDFLib, raw = atob(j.b64), u = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i);
      return L.PDFDocument.load(u).then(function (doc) {
        var text = licText(j.lic);
        return doc.embedPng(licPng(licLines(j.lic), 560, 15)).then(function (img) {
          // วางเหนือบรรทัดท้ายกระดาษเดิมของใบงาน (รหัส · ฉบับ · หน้า อยู่ที่ 22–30 pt จากขอบล่าง วัดจากไฟล์ขอบล่าง 19 มม. จริง 24 ต.ค. 2026) และใต้เนื้อหา (เริ่มเหนือ 54 pt)
          // 32–47 pt จากขอบล่าง = 11.3–16.6 มม. อยู่ในพื้นที่ที่เครื่องพิมพ์ทั่วไปพิมพ์ได้ (ห่างขอบเกิน 4.2 มม.)
          doc.getPages().forEach(function (pg) {
            var sz = pg.getSize(), w = Math.min(560, sz.width - 30);
            pg.drawImage(img, { x: (sz.width - w) / 2, y: 32, width: w, height: w * 15 / 560 });
          });
          doc.setSubject(text);
          // 28 Nov 2026 (owner's order): the edition date is in the back office only (licences sheet), not in the file
          doc.setKeywords(["BIXBUILD", j.lic.order, j.lic.member]);
          doc.setProducer("BIXBUILD");
          doc.setModificationDate(new Date());
          return doc.save();
        });
      });
    });
  }
  function saveBytes(name, bytes) {
    saveBlob(name, new Blob([bytes], { type: "application/pdf" }));
  }
  function saveBlob(name, blob) { // 7 Dec 2026 (SL-10): one way to save a file made in this page (PDF, CSV, JSON)
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 4000);
  }
  function libOf() {
    return me.lib || (me.owned || []).map(function (id) {
      var s = B.find(id) || {};
      return {
        id: id,
        title: s.title || id,
        lastAt: "",
        newer: false
        };
    });
  }
  function payOnline() {
    return B.pay.online(me);
  } // ฝั่งหลังบ้านเปิดแล้ว + คีย์ถูก (pay.js)
  var capNames = null;
  B.pay.capability().then(function (c) {
    if (c) {
      capNames = c.names;
      if (me && tab === "orders") paint();
    }
  });
  function payMethods(amount) {
    return B.pay.methods(me, capNames, amount);
  }
  B.pay.onCur = function () {
    if (me && tab === "orders") paint();
  };
  function counts() {
    var o = me.orders || [], lib = libOf();
    return {
      todo: o.filter(function (x) {
        return x.status === ST.wait || x.status === ST.reject;
      }).length,
      check: o.filter(function (x) {
        return x.status === ST.check;
      }).length,
      docs: lib.length,
      newer: lib.filter(function (x) {
        return x.newer;
      }).length
    };
  }
  function fmtPhone(v) {
    var d = String(v || "").replace(/[^\d+]/g, "");
    if (/^0\d{9}$/.test(d)) return d.slice(0, 3) + "-" + d.slice(3, 6) + "-" + d.slice(6);
    if (/^0\d{8}$/.test(d)) return d.slice(0, 2) + "-" + d.slice(2, 5) + "-" + d.slice(5);
    return d;
  }
  function taxOk(id) {
    var d = String(id || "").replace(/\D/g, "");
    if (!/^\d{13}$/.test(d)) return false;
    var s = 0;
    for (var i = 0; i < 12; i++) s += +d[i] * (13 - i);
    return (11 - s % 11) % 10 === +d[12];
  }
  function fmtTax(id) {
    var d = String(id || "").replace(/\D/g, "").slice(0, 13);
    var parts = [d.slice(0, 1), d.slice(1, 5), d.slice(5, 10), d.slice(10, 12), d.slice(12, 13)];
    return parts.filter(String).join("-");
  }

  // ---------- คำสั่งซื้อ ----------
  function pv(x) {
    return '<span data-noi18n="1">' + esc(x) + "</span>";
  } // ข้อมูลของลูกค้าไม่ส่งไปแปล
  function copyBtn(text, label) {
    return '<button type="button" class="copy" data-copy="' + esc(text) + '">' + (label || "คัดลอก")
      + "</button>";
  }
  function payBox(o) { // โอนเงินเข้าบัญชีร้านแล้วแนบสลิป (ไม่มีค่าธรรมเนียม ร้านตรวจยอดเอง)
    var rows = '<dt>ยอดที่ต้องโอน</dt><dd style="font-family:Kanit,sans-serif;font-size:24px;color:#0E1E3A">'
      + B.thb(o.amount) + copyBtn(String(o.amount), "คัดลอกยอด") + "</dd>" + (P.bank ? "<dt>ธนาคาร</dt><dd>"
        + esc(P.bank) + "</dd>" : "") + (P.name ? "<dt>ชื่อบัญชี</dt><dd>" + pv(P.name) + "</dd>" : "")
      + (P.acc ? "<dt>เลขบัญชี</dt><dd>" + esc(P.acc) + copyBtn(String(P.acc).replace(/\D/g, ""))
        + "</dd>" : "") + "<dt>อ้างอิง</dt><dd>" + esc(o.id) + copyBtn(o.id) + "</dd>";
    return '<div class="paybox">' + (o.status === ST.reject ? '<p class="msg bad">สลิปเดิมไม่ผ่าน'
      + (o.note ? ": " + esc(o.note) : "") + " กรุณาแนบใหม่</p>" : "") + B.qrBox(o) + "<dl>" + rows
      + "</dl>" + (P.note ? '<p class="note" style="margin:0">' + esc(P.note) + "</p>" : "") +
      '<form class="f" data-slip="' + esc(o.id) + '"><label>รูปสลิป (JPG หรือ PNG)<input type="file" name="slip" accept="image/jpeg,image/png" required></label><label>วันและเวลาที่โอน<input type="datetime-local" name="paidAt" required></label><div class="sum" style="margin:0"><button class="b pri" type="submit">ส่งสลิป</button></div></form></div>';
  }
  function payChooser(o) { // ชำระออนไลน์: ระบบตรวจยอดและเปิดสิทธิ์ดาวน์โหลดเองทันที
    var ms = payMethods(o.amount);
    if (!ms.length) return "";
    return '<div class="payopts" role="group" aria-label="เลือกวิธีชำระ"><p class="kn" style="margin:0 0 8px;color:#0E1E3A;font-weight:700">ชำระออนไลน์ เปิดไฟล์ได้ทันที</p>'
      + B.pay.curBar(me, o.amount) + B.pay.GROUPS.map(function (g) {
        var list = ms.filter(function (k) {
          return PAYM[k][2] === g[0];
        });
        return list.length ? B.pay.groupBox(g, list.length, '<p class="note pmh2">' + esc(g[1]) + "</p>",
          B.pay.groupNote(list) + '<div class="po">' + list.map(function (k) {
            return '<button type="button" class="pobtn" data-pay="' + k + '" data-oid="' + esc(o.id)
              + '"><b>' + esc(PAYM[k][0]) + "</b><small>" + esc(PAYM[k][1]) + "</small>" + B.pay.feeHtml(k,
                list)
              + "</button>";
          }).join("") + "</div>") : "";
      }).join("") + B.pay.instTable(ms, o.amount) + '<p class="note" style="margin:8px 0 0">เลขบัตรไม่ผ่านเว็บร้าน ผู้ให้บริการรับชำระเงินเป็นผู้ดูแล'
      + (B.pay.testNote(me) ? " · ตอนนี้เป็นโหมดทดสอบของร้าน ยังไม่ตัดเงินจริง" : "")
      + "</p></div>";
  }
  // ตัวติดตาม 5 ขั้น: สั่งซื้อ → ชำระ → ร้านตรวจยอด → พร้อมดาวน์โหลด → ได้รับไฟล์แล้ว
  function tracker(o) {
    if (o.status === ST.cancel || o.status === ST.refund || o.dispute) return ""; // 4 Dec 2026 (S1 review): no steps for a refund
    var stp = o.status === ST.wait || o.status === ST.reject ? 1 : o.status === ST.check ? 2 : o.status === ST.paid
      ? (o.dl1 ? 5 : 4) : 0;
    var times = [o.created, o.slipAt, o.status === ST.paid ? o.okAt : "", o.okAt, o.dl1];
    var sw = function (iso) {
      var w = B.when(iso);
      return w.replace(/ \d{4} /, " ");
    }; // วันที่สั้น ให้พอดีจอมือถือ
    return '<div class="trk" aria-label="ขั้นตอนของคำสั่งซื้อ">' + ["สั่งซื้อ", "ชำระเงิน",
      "ตรวจยอด", "พร้อมใช้งาน", "เปิดเอกสารแล้ว"].map(function (nm, i) {
        var done = i < stp, cl = done ? "d" : i === stp ? (o.status === ST.reject && i === 1 ? "x" : "a") : "",
          t = done && times[i] ? '<small>' + esc(sw(times[i])) + "</small>" : "";
        return '<span class="' + cl + '"><b>' + (done ? "✓" : i + 1) + "</b>" + nm + t + "</span>";
      }).join("") + "</div>";
  }
  // 19 Dec 2026: an order still to pay online shows the amount in the buyer's currency (as the pay box below it); a
  // transfer or a rejected slip shows baht (the amount to transfer), and a paid, refunded or cancelled order its receipt amount
  function amtOf(o) {
    return o.status === ST.wait && o.method !== "transfer" && B.dispCur() !== "THB" ? B.thbFx(o.amount) : B.paidAmt(o);
  }
  function orderCard(o) {
    var cls = o.status === ST.paid ? "ok" : o.status === ST.cancel || o.status === ST.refund ? "gray" : o.status === ST.reject
      ? "bad" : "";
    // 4 Dec 2026 (S1 review): a refunded order says why its documents are gone
    var body = o.status === ST.refund ? '<p class="note">ร้านคืนเงินคำสั่งซื้อนี้แล้ว สิทธิ์ใช้เอกสารของคำสั่งซื้อนี้สิ้นสุดแล้ว</p>' : "";
    if (o.status === ST.wait || o.status === ST.reject) {
      var minOn = +(me && me.minOnline) || 20;
      if (P.on !== true) body = '<p class="note">ร้านยังไม่เปิดรับชำระเงิน</p>';
      // 27 พ.ย. 2026: ร้านซ่อนช่องทางโอนแนบสลิป (pay.js slip) → มีเฉพาะช่องทางออนไลน์ · สลิปที่ถูกตีกลับยังแนบใหม่ได้
      else if (!B.pay.slip() && o.status !== ST.reject) body = payOnline() && payMethods().length && o.amount >= minOn
        ? payChooser(o) : B.pay.NOPAY;
      else if (payOnline() && payMethods().length && o.amount >= minOn) body = payChooser(o) + '<details class="alt"><summary>หรือโอนเงินเข้าบัญชีร้านแล้วแนบสลิป (ร้านตรวจยอดภายใน '
        + esc(P.hours || 24) + ' ชั่วโมง)</summary>' + payBox(o) + "</details>";
      else body = (payOnline() && payMethods().length ? '<p class="note">ยอดต่ำกว่า ' + minOn + " บาท ชำระออนไลน์ไม่ได้ (ขั้นต่ำของผู้ให้บริการรับชำระ) · ชำระด้วยการโอนแล้วแนบสลิป</p>" : "")
        + payBox(o);
      // 22 พ.ย. 2026 (คำสั่งเจ้าของ: หาปุ่มยกเลิกไม่เจอ): ปุ่มยกเลิกอยู่ท้ายการ์ดเสมอ ไม่ซ่อนในส่วนโอนเงินที่พับไว้
      body += '<div class="ocancel" style="display:flex;justify-content:flex-end;margin:10px 0 0"><button class="b line sm" type="button" data-cancel="'
        + esc(o.id) + '" aria-label="ยกเลิกคำสั่งซื้อ ' + esc(o.id) + '">ยกเลิกคำสั่งซื้อ</button></div>';
    } else if (o.dispute) body = '<p class="note">ธนาคารของผู้ถือบัตรกำลังตรวจสอบการชำระนี้ ร้านพักสิทธิ์ใช้เอกสารไว้ก่อน เมื่อธนาคารแจ้งผล หน้านี้อัปเดตให้เอง</p>'; // 24 Dec 2026 (R3-04): a bank dispute, no slip
    else if (o.status === ST.check) body = '<p class="note">ได้รับสลิปแล้วเมื่อ ' + esc(B.when(o.slipAt))
      + (me && me.pay && me.pay.slipAuto ? " · ระบบกำลังตรวจสลิปกับธนาคารอัตโนมัติ หน้านี้อัปเดตผลให้เอง · ถ้าระบบตรวจไม่ได้ ร้านตรวจให้"
        + (P.hours ? " ภายใน " + esc(P.hours) + " ชั่วโมง" : "") : " · ร้านกำลังตรวจยอดเข้าบัญชี" + (P.hours
          ? " ภายใน " + esc(P.hours) + " ชั่วโมง" : ""))
      + " · ผลจะส่งไปที่อีเมลของคุณ</p>"
      + (B.demo ? '<button class="b line sm" type="button" data-approve="' + esc(o.id) + '">โหมดทดลอง: จำลองว่าร้านตรวจผ่านแล้ว</button>' : "");
    else if (o.status === ST.paid) body = '<div class="row" style="display:flex;flex-wrap:wrap;gap:8px">'
      + B.expand(o.items).map(function (id) {
        return B.isCtry(B.varOf(id)) || inSystem(id) ? docLink(id) : '<button class="b line sm" type="button" data-dl="'
          + esc(id) + '">ดาวน์โหลด ' + esc(id) + "</button>";
      }).join("") + '<button class="b line sm" type="button" data-rcpt="' + esc(o.id) + '">ใบเสร็จรับเงิน'
      + (o.receipt && o.receipt !== "pending" ? " " + esc(o.receipt) : "") + "</button>"
      // 28 Nov 2026 (owner's order): one report button per order, not one per file · the form lists the documents of this order
      + (rpIdsOf(o.id).length ? '<button class="b line sm" type="button" data-rpord="' + esc(o.id) + '" aria-expanded="'
        + (rpOrd === o.id) + '">แจ้งปัญหาเอกสาร</button>' : "") + "</div>"
      + (rpOrd === o.id && rpOpen ? rpForm(rpOpen, rpIdsOf(o.id)) : "");
    var how = o.method ? '<span class="note" style="margin:0"> · ' + esc(o.method) + "</span>" : "";
    // ลิงก์ติดตามส่วนตัว (เปิดได้โดยไม่ต้องเข้าระบบ ส่งต่อให้ฝ่ายบัญชีหรือผู้ร่วมงานได้) + ข้อมูลพัสดุเมื่อร้านส่งของจริง
    var tl = o.track ? location.origin + location.pathname.replace(/[^\/]*$/, "") + "track.html?o="
      + encodeURIComponent(o.id) + "&k=" + encodeURIComponent(o.track) : "";
    var trk2 = (o.ship ? '<p class="note" style="margin:8px 0 0">📦 ส่งพัสดุแล้ว · ' + esc(o.ship.carrier)
      + " เลขพัสดุ <b>" + esc(o.ship.no) + "</b>" + copyBtn(o.ship.no, "คัดลอกเลขพัสดุ") + (o.ship.at
        ? " · " + esc(o.ship.at) : "") + "</p>" : "") +
      (tl && o.status !== ST.cancel ? '<p class="note" style="margin:8px 0 0">ติดตามสถานะแบบไม่ต้องเข้าระบบ: <a href="'
        + esc(tl) + '" target="_blank" rel="noopener">เปิดหน้าติดตาม</a> ' + copyBtn(tl,
          "คัดลอกลิงก์") + "</p>" : "");
    return '<div class="card ord" id="o-' + esc(o.id) + '"><div class="top"><b>' + esc(o.id) + '</b><span class="pill '
      + cls + '">' + esc(o.status) + '</span><span class="note" style="margin:0">' + esc(B.when(o.created))
      + " · " + amtOf(o) + "</span>" + how + "</div><ul>" + o.items.map(function (id) {
        // 7 Dec 2026 (SL-09): a refunded order strikes its items, the right to use them has ended
        return "<li>" + (o.status === ST.refund ? "<s>" + esc(title(id)) + "</s>" : esc(title(id)))
          + "</li>";
      }).join("") + "</ul>" + (o.status === ST.paid ? body + '<details class="dmore"><summary>ดูขั้นตอนและลิงก์ติดตาม</summary>'
        + tracker(o) + trk2 + "</details>"
        : tracker(o) + trk2 + body) + "</div>";
  }
  function receipt(o) { // หลักฐานการชำระเงิน (ไม่ใช่ใบกำกับภาษี) เปิดหน้าต่างใหม่แล้วสั่งพิมพ์ หรือบันทึกเป็น PDF
    var w = window.open("", "_blank", "width=760,height=940");
    if (!w) {
      say("เบราว์เซอร์บล็อกหน้าต่างใหม่ อนุญาตป๊อปอัปของเว็บนี้แล้วลองอีกครั้ง", true);
      return;
    }
    var TT = function (x) {
      return window.I18N_TR ? window.I18N_TR(x) : x;
    }, uiL = "th";
    try {
      uiL = localStorage.getItem("build_lang") || "th";
    } catch (e) {} // คำบนเอกสารตามภาษาของเว็บ ข้อมูลลูกค้าไม่แปล
      var m = me.member, t = m.tax, rows = B.expand(o.items).map(function (id) {
        return "<tr><td>" + esc(TT(title(id))) + "</td></tr>";
      }).join("");
    var buyer = t ? "<tr><th>" + TT("ออกในนาม") + "</th><td>" + pv(t.name) + (t.id ? "<br>" + TT("เลขประจำตัวผู้เสียภาษี")
      + " " + pv(fmtTax(t.id)) : "") + (t.type === "company" && t.branch ? " · " + pv(t.branch) : "")
      + (t.addr ? "<br>" + pv(t.addr) : "") + "</td></tr>" : "<tr><th>" + TT("ชื่อผู้ซื้อ") + "</th><td>"
      + pv(m.name) + "</td></tr>";
    w.document.write('<!doctype html><html lang="' + esc(uiL) + '"><head><meta charset="utf-8"><title>'
      + TT("หลักฐานการชำระเงิน") + ' ' + esc(o.id) + '</title><style>body{font:16px/1.6 "Leelawadee UI","Sarabun",sans-serif;color:#16202B;margin:40px}h1{font-size:22px;margin:0}table{width:100%;border-collapse:collapse;margin:14px 0}td,th{border:1px solid #C9D2DC;padding:6px 10px;text-align:left;vertical-align:top}th{width:32%;background:#F6F4EF}.mute{color:#5A6573;font-size:14px}</style></head><body><p style="margin:0"><img src="'
      + esc(new URL("img/logo-wordmark.png", location.href).href) + '" alt="BIXBUILD" style="height:26px;width:auto"></p><h1>'
      + TT("หลักฐานการชำระเงิน") + '</h1><p class="mute">' + TT("เอกสารนี้ไม่ใช่ใบกำกับภาษี") + '</p><table><tr><th>'
      + TT("เลขคำสั่งซื้อ") + '</th><td>' + esc(o.id) + "</td></tr>" + buyer + "<tr><th>" + TT("อีเมล")
      + "</th><td>" + pv(m.email) + "</td></tr><tr><th>" + TT("วันที่สั่งซื้อ") + "</th><td>" + esc(B.when(o.created))
      + "</td></tr><tr><th>" + TT("ชำระด้วย") + "</th><td>" + esc(TT(o.method || "โอนเงินเข้าบัญชีร้าน"))
      + "</td></tr><tr><th>" + TT("ยืนยันยอดเมื่อ") + "</th><td>" + esc(B.when(o.okAt) || "-") + "</td></tr><tr><th>"
      + TT("ยอดชำระ") + "</th><td><b>" + B.thb(o.amount) + '</b></td></tr></table><table><tr><th style="width:auto">'
      + TT("รายการ (ไฟล์ PDF ดาวน์โหลดจากหน้าสมาชิก)") + '</th></tr>' + rows + '</table><p class="mute">'
      + TT("พิมพ์จากหน้าสมาชิก") + ' ' + esc(location.host) + " · " + esc(B.when(new Date().toISOString()))
      + "</p><script>window.onload=function(){window.print()}<\/script></body></html>");
    w.document.close();
  }
  // 2 แบบสิทธิ์ (คำสั่งผู้ใช้ 23 ต.ค. 2026): ซื้อฉบับนี้ (เก็บได้ตลอด) · รับฉบับใหม่ตลอด (อีกราคา) · ลูกค้าเลือกครั้งเดียวต่อคำสั่งซื้อ
  function planOf() {
    var r = document.querySelector("#f-order input[name=plan]:checked");
    return r ? r.value : "ed";
  }
  function shopBox() {
    var owned = me.owned || [], hiddenWant = B.allSheets.filter(function (x) {
      return x.hidden === true && wantList.indexOf(x.id) >= 0;
    });
    var list = B.bundles.concat(B.sheets, hiddenWant).filter(function (x) {
      return B.canSell(x) && (B.isBundle(x) ? !x.items.every(function (id) {
        return owned.indexOf(id) >= 0;
      }) : owned.indexOf(x.id) < 0);
    });
    if (!list.length) return '<div class="card pad"><p style="margin:0">' + (B.sheets.some(function (x) {
      return owned.indexOf(x.id) < 0;
    }) ? "ฉบับมืออาชีพยังไม่เปิดขาย เมื่อเปิดจะแจ้งทางอีเมลที่สมัครไว้" : "คุณมีครบทุกใบแล้ว") + '</p><p class="note"><a href="sheets.html'
      + q + '">ดูใบตรวจงานทั้งหมด</a></p></div>';
    // 7 Dec 2026 (SL-10): when the shop hides the transfer and slip (pay.transfer false), no line names them
    var how = !B.pay.slip() ? "ชำระออนไลน์ เปิดเอกสารได้ทันทีหลังชำระ" : payOnline() && payMethods().length
      ? "ชำระด้วยบัตร พร้อมเพย์ แอปธนาคาร หรือกระเป๋าเงินออนไลน์ เปิดไฟล์ได้ทันที หรือโอนเงินแล้วแนบสลิป" : "ชำระด้วยการโอนเงินหรือพร้อมเพย์แล้วแนบสลิป · ไฟล์เปิดดาวน์โหลดหลังร้านตรวจยอดแล้ว";
    var anyU = list.some(function (x) {
      return +x.priceU > 0;
    }), wantU = wantList.some(function (k) {
      return B.isUpd(k);
    });
    var plans = anyU ? '<fieldset class="plan" role="radiogroup" aria-label="แบบสิทธิ์"><legend>เลือกแบบสิทธิ์ <small>ใช้กับทุกรายการในคำสั่งซื้อนี้</small></legend>'
      +
      '<label><input type="radio" name="plan" value="ed"' + (wantU ? "" : " checked") + '><span><b>ซื้อฉบับนี้ เก็บได้ตลอด</b><small>ได้ไฟล์ฉบับวันที่ซื้อ เปิด ดาวน์โหลด และพิมพ์ได้ตลอด · ถ้าภายหลังมีฉบับใหม่ อัปเกรดได้โดยจ่ายเฉพาะส่วนต่าง</small></span></label>'
      +
      '<label><input type="radio" name="plan" value="up"' + (wantU ? " checked" : "") + '><span><b>รับฉบับใหม่ตลอด</b><small>เมื่อกฎหมาย มาตรฐาน หรือข้อกำหนดเปลี่ยน ร้านออกฉบับใหม่ คุณดาวน์โหลดฉบับล่าสุดได้ฟรีทุกครั้ง และได้อีเมลแจ้ง</small></span></label></fieldset>' : "";
    return '<form class="card pad" id="f-order">' + plans + '<div class="pick">' + list.map(function (x) {
      var p = B.cart.price(x.id), pu = +x.priceU > 0 ? B.cart.price(x.id + "+U") : 0, want = wantList.indexOf(x.id) >= 0
        || wantList.indexOf(x.id + "+U") >= 0;
      return '<label><input type="checkbox" name="it" value="' + esc(x.id) + '" data-price="' + p
        + '" data-priceu="' + pu + '"' + (want ? " checked" : "") + "><span>" + esc(B.code(x) + " "
          + x.title) + "<small>" + (B.isBundle(x) ? x.items.length + " ใบ: " + esc(x.items.join(" · ")) : esc(x.nPro)
            + " ข้อ · " + esc(x.pages) + " หน้า") + "</small></span><em>" + B.baht(p) + (pu ? '<small class="pu">รับฉบับใหม่ '
              + B.baht(pu) + "</small>" : "") + "</em></label>";
    }).join("") + '</div><div class="sum"><span>รวม <b class="price" id="total">' + B.baht(0) + '</b></span><button class="b pri" type="submit">ไปชำระเงิน</button></div><p class="note">ฉบับที่ได้คืออังกฤษ + ไทย เปลี่ยนเป็นฉบับภาษาเดียวได้ที่หน้าตะกร้า</p><p class="note">'
      + esc(how) + " · ระบบส่งอีเมลแจ้งทุกขั้น และมีลิงก์ติดตามสถานะ · ไฟล์ทุกหน้ามีชื่อผู้ซื้อและวันที่ดาวน์โหลดพิมพ์ท้ายกระดาษ</p></form>";
  }
  /* ห้องแชตกับร้าน (22 พ.ย. 2026 คำสั่งเจ้าของ: เหมือน LINE แนบรูป ไฟล์ คลิปได้)
     ข้อความอยู่ที่หลังบ้านแผ่น chat ที่เดียว · ไฟล์แนบเปิดผ่านหลังบ้านเท่านั้น (เจ้าของห้องหรือร้าน) · หน้านี้ดึงข้อความใหม่เองขณะเปิดเมนูนี้ */
  var chat = null, chatBusy = false, chatTimer = 0, chatIdle = 0, chatPend = null, chatUrl = {},
    chatSig = "", chatDraft = "";
  var CHAT_MAX = { image: 8, video: 20, file: 15 }, CHAT_EXT = /\.(jpe?g|png|gif|webp|mp4|mov|webm|pdf|docx|xlsx|pptx|zip)$/i;
  function chatKind(f) {
    return /^image\//.test(f.type) ? "image" : /^video\//.test(f.type) ? "video" : "file";
  }
  function chatSize(n) {
    return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  }
  function chatTime(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  function chatDay(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    var t = new Date(), y = new Date(Date.now() - 864e5), same = function (a) {
      return a.toDateString() === d.toDateString();
    };
    var w0 = String(B.when(iso)), dd = w0.replace(/,?\s*\d{1,2}:\d{2}.*$/, ""); // ตัดเวลาและเขตเวลาออก เหลือวันที่
    if (w0.charAt(0) === "\u2068" && dd.slice(-1) !== "\u2069") dd += "\u2069";
    return same(t) ? "วันนี้" : same(y) ? "เมื่อวาน" : esc(dd);
  }
  function chatText(s) { // ข้อความ: กันโค้ด แล้วทำลิงก์ http(s) ให้กดได้
    return esc(s).replace(/https?:\/\/[^\s<>"']+/g, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener noreferrer nofollow">' + u + "</a>";
    });
  }
  function chatFileHtml(x) {
    var f = x.file, u = chatUrl[x.id];
    if (f.kind === "image" && u) return '<img class="chat-img" src="' + u + '" alt="' + esc(f.name)
      + '" data-chatv="' + esc(x.id) + '">';
    if (f.kind === "video" && u) return '<video class="chat-vid" src="' + u + '" controls playsinline preload="metadata"></video>';
    return '<button type="button" class="chat-file" data-chatf="' + esc(x.id) + '"><span aria-hidden="true">'
      + (f.kind === "image" ? "🖼️" : f.kind === "video" ? "🎬" : "📄") + "</span><b>" + pv(f.name)
      + "</b><small>" + pv(chatSize(f.size)) + " · <span>"
      + (f.kind === "file" ? "กดเพื่อดาวน์โหลด" : "กดเพื่อเปิด") + "</span></small></button>";
  }
  function chatLog() {
    if (!chat) return '<p class="chat-empty">กำลังโหลดข้อความ…</p>';
    if (!chat.length) return '<p class="chat-empty">ยังไม่มีข้อความ พิมพ์ถามร้านได้เลย แนบรูปหน้างาน ไฟล์ หรือคลิปได้</p>';
    var day = "";
    return chat.map(function (x) {
      var d = chatDay(x.at), head = d !== day ? '<div class="chat-day">' + d + "</div>" : "";
      day = d;
      var me1 = x.from === "me";
      return head + '<div class="chat-row ' + (me1 ? "me" : "shop") + '"><div class="chat-bub">' + (me1
        ? ""
        : '<div class="chat-who">ร้าน BIXBUILD</div>') + (x.file ? chatFileHtml(x) : "") + (x.text ? '<span data-noi18n="1">'
          + chatText(x.text) + "</span>" : "") + (x.old ? '<span class="chat-old">คำถามจากระบบเดิม</span>' : "")
        + '</div><div class="chat-meta">' + (me1 && x.read ? "อ่านแล้ว<br>" : "") + esc(chatTime(x.at))
        + "</div></div>";
    }).join("");
  }
  function chatPendHtml() {
    if (!chatPend) return "";
    return '<div class="chat-pend">' + (chatPend.kind === "image" ? '<img src="' + chatPend.data + '" alt="">' : '<b aria-hidden="true">'
      + (chatPend.kind === "video" ? "🎬" : "📄") + "</b>") + "<span>" + pv(chatPend.name + " · " + chatSize(chatPend.size))
      + '</span><button type="button" class="b line sm" data-chatx="1">เอาออก</button></div>';
  }
  function askBox() {
    return '<div class="chat card"><div class="chat-log" id="chatlog" role="log" aria-live="polite" aria-label="ข้อความกับร้าน">'
      + chatLog() + "</div>" + '<div id="chatpend">' + chatPendHtml() + "</div>"
      + '<form class="chat-bar" id="f-chat" novalidate><label class="chat-att" title="แนบรูป ไฟล์ หรือคลิป"><span aria-hidden="true">📎</span><span class="sr">แนบรูป ไฟล์ หรือคลิป</span><input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm,.pdf,.docx,.xlsx,.pptx,.zip"></label>'
      + '<textarea name="text" rows="1" maxlength="2000" placeholder="พิมพ์ข้อความ" aria-label="ข้อความถึงร้าน">'
      + esc(chatDraft) + '</textarea><button class="b pri" type="submit">ส่ง</button></form></div>'
      + '<p class="note">ร้านตอบในเวลาทำการ ภายใน 2 วันทำการ และส่งอีเมลแจ้งเมื่อตอบ · แนบได้: รูป JPG PNG GIF WEBP ไม่เกิน 8 MB · คลิป MP4 MOV WEBM ไม่เกิน 20 MB · ไฟล์ PDF DOCX XLSX PPTX ZIP ไม่เกิน 15 MB · คำตอบเรื่องงานก่อสร้างเป็นความรู้ทั่วไป ไม่ใช่การรับรองทางวิศวกรรมของงานคุณ · อย่าพิมพ์รหัสผ่านหรือเลขบัตรในห้องแชต</p>';
  }
  function chatDraw(stick) {
    var lg = $("chatlog");
    if (!lg) return;
    var atEnd = stick || lg.scrollHeight - lg.scrollTop - lg.clientHeight < 80;
    lg.innerHTML = chatLog();
    if (atEnd) {
      lg.scrollTop = lg.scrollHeight;
      [].forEach.call(lg.querySelectorAll("img.chat-img,video.chat-vid"), function (m) { // รูปโหลดเสร็จทีหลัง: เลื่อนตามให้อยู่ข้อความล่าสุด
        m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", function () {
          lg.scrollTop = lg.scrollHeight;
        });
      });
    }
    chatAuto();
  }
  function chatAuto() { // เปิดรูปล่าสุด 6 รูปให้เองแบบ LINE · รูปเก่ากว่านั้นกดเปิด
    (chat || []).filter(function (x) {
      return x.file && x.file.kind === "image" && !chatUrl[x.id] && x.file.size <= 4194304;
    }).slice(-6).forEach(function (x) {
      chatOpen(x.id, true);
    });
  }
  var chatGetting = {};
  function chatOpen(id, quiet) {
    if (chatGetting[id]) return;
    var x = (chat || []).filter(function (y) {
      return y.id === id;
    })[0];
    if (!x || !x.file) return;
    if (chatUrl[id]) {
      if (x.file.kind === "file") chatSave(id, x.file.name);
      else if (x.file.kind === "image") window.open(chatUrl[id], "_blank", "noopener");
      return;
    }
    chatGetting[id] = 1;
    B.call("chatFile", { id: id }).then(function (r) {
      delete chatGetting[id];
      var bin = atob(r.b64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      chatUrl[id] = URL.createObjectURL(new Blob([arr], { type: r.type || "application/octet-stream" }));
      if (x.file.kind === "file") chatSave(id, r.name || x.file.name);
      chatDraw(false);
    }).catch(function (e) {
      delete chatGetting[id];
      if (!quiet) say((e && e.message) || "เปิดไฟล์ไม่สำเร็จ", true);
    });
  }
  function chatSave(id, name) {
    var a = document.createElement("a");
    a.href = chatUrl[id];
    a.download = name || "file";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function chatSet(r) {
    var list = (r && r.chat) || [], sig = list.map(function (x) {
      return x.id + (x.read ? "r" : "");
    }).join(",");
    var grew = !chat || list.length !== chat.length;
    chat = list;
    if (me) me.chatUnread = 0;
    if (sig !== chatSig) {
      chatSig = sig;
      chatIdle = 0;
      chatDraw(grew);
    } else chatIdle++;
  }
  function chatLoad() {
    if (chatBusy) return;
    chatBusy = true;
    B.call("chat").then(function (r) {
      chatBusy = false;
      chatSet(r);
      var nav = document.querySelector("a.mem-ask em"); // 7 Dec 2026 (SL-10): the unread count sits on the head button now
      if (nav) nav.remove();
      chatPoll();
    }).catch(function (e) {
      chatBusy = false;
      if (!chat) {
        chat = [];
        chatDraw(true);
      }
      say((e && e.message) || "โหลดข้อความไม่สำเร็จ", true);
      chatPoll();
    });
  }
  function chatPoll() { // ดึงข้อความใหม่ขณะเปิดเมนูนี้: ทุก 8 วินาที ถ้าเงียบนาน ช้าลงเป็น 30 วินาที · ซ่อนหน้า = หยุด
    clearTimeout(chatTimer);
    if (tab !== "ask" || !me) return;
    chatTimer = setTimeout(function () {
      if (tab !== "ask" || !me) return;
      if (document.hidden) return chatPoll();
      chatLoad();
    }, chatIdle > 15 ? 30000 : 8000);
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && tab === "ask" && me && $("chatlog")) chatLoad();
  });
  // เลือกไฟล์: ตรวจชนิดและขนาดก่อนส่ง · รูปใหญ่ย่อเหลือด้านยาว 2000 จุด (JPEG) ให้ส่งเร็ว · GIF ส่งตามเดิม
  function chatPick(file) {
    return new Promise(function (res, rej) {
      if (!file) return rej(new Error("เลือกไฟล์ใหม่"));
      if (!CHAT_EXT.test(file.name || "")) return rej(new Error("แนบได้เฉพาะรูป (JPG PNG GIF WEBP) คลิป (MP4 MOV WEBM) และไฟล์ PDF DOCX XLSX PPTX ZIP"));
      var k = chatKind(file);
      if (k === "file" && /\.(jpe?g|png|gif|webp)$/i.test(file.name)) k = "image";
      if (k === "file" && /\.(mp4|mov|webm)$/i.test(file.name)) k = "video";
      var fr = new FileReader();
      fr.onerror = function () {
        rej(new Error("อ่านไฟล์ไม่ได้"));
      };
      fr.onload = function () {
        var data = String(fr.result || "");
        if (k !== "image" || /\.gif$/i.test(file.name) || file.size <= 1572864) {
          if (file.size > CHAT_MAX[k] * 1048576) return rej(new Error((k === "image" ? "รูป" : k === "video"
            ? "คลิป" : "ไฟล์") + "ใหญ่เกิน " + CHAT_MAX[k] + " MB"));
          return res({ name: file.name, data: data, kind: k, size: file.size });
        }
        var im = new Image();
        im.onerror = function () {
          rej(new Error("ไฟล์นี้ไม่ใช่รูปภาพ"));
        };
        im.onload = function () {
          var s = Math.min(1, 2000 / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.round(im.width * s);
          c.height = Math.round(im.height * s);
          var g = c.getContext("2d");
          g.fillStyle = "#fff";
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(im, 0, 0, c.width, c.height);
          var out = c.toDataURL("image/jpeg", 0.85), n = Math.round((out.length - out.indexOf(",") - 1) * 0.75);
          if (n > CHAT_MAX.image * 1048576) return rej(new Error("รูปใหญ่เกิน 8 MB"));
          res({
            name: String(file.name).replace(/\.[^.]+$/, "") + ".jpg",
            data: out,
            kind: "image",
            size: n
          });
        };
        im.src = data;
      };
      fr.readAsDataURL(file);
    });
  }
  function chatSend(f) {
    var ta = f.elements.text, text = String(ta.value || "").trim();
    if (!text && !chatPend) {
      ta.focus();
      return;
    }
    if (text.length > 2000) return say("ข้อความยาวเกิน 2,000 ตัวอักษร", true);
    if (chatBusy || busy) return;
    var pend = chatPend, btn = f.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = pend ? "กำลังส่งไฟล์…" : "กำลังส่ง…";
    chatBusy = true;
    B.call("chatSend", { text: text, file: pend ? { name: pend.name, data: pend.data } : null }).then(function (r) {
      chatBusy = false;
      ta.value = "";
      chatDraft = "";
      ta.style.height = "";
      chatPend = null;
      var pe = $("chatpend");
      if (pe) pe.innerHTML = "";
      btn.disabled = false;
      btn.textContent = "ส่ง";
      say("");
      if (pend && pend.kind !== "file") { // รูปหรือคลิปที่เพิ่งส่ง: ใช้ไฟล์ในเครื่องแสดงทันที ไม่ต้องดาวน์โหลดกลับ
        var mine = ((r && r.chat) || []).filter(function (x) {
          return x.from === "me" && x.file;
        }).pop();
        if (mine && !chatUrl[mine.id]) chatUrl[mine.id] = pend.data;
      }
      chatSet(r);
      chatDraw(true);
      chatPoll();
      ta.focus();
    }).catch(function (e) {
      chatBusy = false;
      btn.disabled = false;
      btn.textContent = "ส่ง";
      say((e && e.message) || "ส่งข้อความไม่สำเร็จ", true);
    });
  }

  // ---------- แท็บต่าง ๆ ----------
  function paneHome() {
    var c = counts(), m = me.member, perks = (M.perks || []).map(function (p) {
      return "<li>" + esc(p) + "</li>";
    }).join(""), todo = [];
    if (!m.email) todo.push(["profile",
      "ใส่อีเมลในเมนู โปรไฟล์ ก่อนสั่งซื้อ เพื่อรับไฟล์และการแจ้งเตือน", "bad"]);
    (me.orders || []).filter(function (o) {
      return o.status === ST.wait || o.status === ST.reject;
    }).forEach(function (o) {
      todo.push(["orders", (o.status === ST.reject ? "แนบสลิปใหม่ของ " : "ชำระคำสั่งซื้อ ") + o.id
        + " ยอด " + amtOf(o), o.status === ST.reject ? "bad" : ""]);
    });
    if (c.newer) todo.push(["docs", "มีฉบับใหม่ของเอกสารที่คุณซื้อ " + c.newer + (DOCMODE ? " ใบ ดูได้ที่เมนู เอกสารของฉัน" : " ใบ ดาวน์โหลดได้ฟรี"),
      ""]);
    // การแจ้งเตือน: ข้อความจากร้านในห้องแชตที่ยังไม่ได้อ่าน (นับที่หลังบ้าน 22 พ.ย. 2026) · สินค้าที่ส่งแล้ว
    if (+me.chatUnread > 0) todo.push(["ask", "ร้านส่งข้อความถึงคุณ " + (+me.chatUnread) + " ข้อความ กดเพื่ออ่าน",
      ""]);
    (me.orders || []).filter(function (o) {
      var at = o.ship && Date.parse(String(o.ship.at || "").replace(" ", "T"));
      return o.ship && o.ship.no && (!at || Date.now() - at < 1209600000);
    }).slice(0, 3).forEach(function (o) {
      todo.push(["orders", "คำสั่งซื้อ " + o.id + " จัดส่งแล้ว เลขพัสดุ " + o.ship.no, ""]);
    });
    if (full() && (!m.phone || !m.avatar)) todo.push(["profile",
      "เพิ่มรูปโปรไฟล์และเบอร์โทร (ไม่บังคับ) ให้บัญชีดูครบ", "soft"]);
    if (!PLIST.some(function (p) {
      return m.linked && m.linked[p];
    }) && anySoc()) todo.push(["security",
      "เชื่อมบัญชี Google LINE หรือ Facebook เพื่อเข้าสู่ระบบได้ในคลิกเดียว", "soft"]);
    var tile = function (t, n, label, sub) {
      return '<a class="tile" href="#' + t + '"><b>' + n + "</b><span>" + label + "</span>" + (sub
        ? "<small>" + sub + "</small>" : "") + "</a>";
    };
    return '<div class="tiles">' + tile("orders", c.todo, "คำสั่งซื้อรอชำระ", c.check ? "รอร้านตรวจ "
      + c.check : "") + tile("docs", c.docs, "เอกสารของฉัน", c.newer ? "ฉบับใหม่ " + c.newer : "")
      + tile("ask", +me.chatUnread || 0, "ข้อความใหม่จากร้าน", "") + "</div>" +
      (todo.length ? '<section class="sec"><h2>สิ่งที่ควรทำต่อ</h2><div class="card todo">' + todo.map(function (x) {
        return '<a href="#' + x[0] + '" class="' + x[2] + '">' + esc(x[1]) + "<i>›</i></a>";
      }).join("") + "</div></section>" : '<section class="sec"><div class="card pad"><p style="margin:0">ทุกอย่างเรียบร้อย ไม่มีงานค้าง</p></div></section>')
      + homeCards() + lastDocs() + nextStage() + (perks ? '<section class="sec"><details class="card fold"><summary>สิทธิ์สมาชิก</summary><ul class="tick">'
        + perks
        + "</ul></details></section>" : "");
  }
  /* 7 Dec 2026 (SL-10): the overview also shows the time plan, the last order, the work saved on this device and the
     way into the seller area (ตลาด), each as one card that opens its page */
  function homeCards() {
    var o = (me.orders || []).slice().sort(function (a, b) {
      return String(b.created || "").localeCompare(String(a.created || ""));
    })[0], jl = jobList().slice(0, 3), out = planCard();
    if (o) out += '<section class="sec"><h2>คำสั่งซื้อล่าสุด</h2><a class="card pad mem-line" href="#orders"><span><b data-noi18n="1">'
      + esc(o.id) + '</b> <span class="pill gray">' + esc(o.status) + "</span></span><span>" + esc(B.when(o.created))
      + " · " + amtOf(o) + "</span><i>›</i></a></section>";
    if (jl.length) out += '<section class="sec"><h2>งานที่บันทึกล่าสุด</h2><div class="card todo">'
      + jl.map(function (j) {
        return '<a href="#saved"><span>' + pv(j.k) + "</span><i>›</i></a>";
      }).join("") + '</div><p class="note">เก็บในเครื่องนี้</p></section>';
    return out + '<section class="sec"><h2>ตลาด</h2><a class="card pad mem-line" href="#sell"><span>'
      + (me.seller
        ? "ดูยอดขาย ยอดเงิน และใบสมัครฝากขายของคุณ" : "ขายโปรแกรม หนังสือ หรือไฟล์ที่คุณทำเอง ฝากร้านขายได้")
      + "</span><i>›</i></a></section>";
  }
  function lastDocs() { // the documents that the member opened last
    var list = libOf().filter(function (d) {
      return inSystem(d.id) || B.isCtry(B.varOf(d.id));
    }).slice().sort(function (a, b) {
      return String(b.lastAt || "").localeCompare(String(a.lastAt || ""));
    }).slice(0, 3);
    return list.length ? '<section class="sec"><h2>เปิดเอกสารต่อ</h2><div class="docs">' + list.map(function (d) {
      return '<a class="card dgo" href="' + esc(docHref(d.id)) + '">' + docThumb(d.id) + "<span><b>"
        + esc(d.title) + "</b><small>" + esc(d.id)
        + (d.lastAt ? " · <span>เปิดล่าสุด</span> " + esc(B.when(d.lastAt)) : "") + "</small></span><i>›</i></a>";
    }).join("") + "</div></section>" : "";
  }
  function docThumb(id) {
    var x = B.find(B.rootOf(id)), im = x && /^sheets\/img\//.test(x.img || "") ? x.img.replace("sheets/img/",
      "sheets/thumb/").replace(/\.png$/, ".jpg") : "";
    return im ? '<img src="' + esc(im) + '" alt="" loading="lazy" width="300" height="424">' : "";
  }
  var TOPIC = {
    "F-02": ["k-earthwork.html", "ขุดดินและถมดิน"],
    "F-16": ["k-solar.html", "ติดโซลาร์ต้องขออนุญาตไหม"],
    "F-21": ["k-factory.html",
      "ขออนุญาตโรงงาน"],
    "F-22": ["k-method-statement.html", "Method statement"],
    "F-23": ["k-who-signs.html", "ใครต้องเซ็นแบบ"]
  };
  function freeHref(x) { // 26 Dec 2026: a free file has one language, so the Thai site gives the Thai file and every other language the English one
    var l = "th";
    try {
      l = localStorage.getItem("build_lang") || "th";
    } catch (e) {}
      return l === "th" ? x.free : B.freeEN(x);
  }
  function docMore(d) { // the handbook and everything that belongs to one document, in one place
    var r = B.rootOf(d.id), x = B.find(r), t = TOPIC[r], li = function (href, name, note, ext) {
      return '<li><a href="' + esc(href) + '"' + (ext || "") + "><b>" + name + "</b><small>" + note
        + "</small></a></li>";
    };
    if (!x || !/^[FT]-/.test(r)) return "";
    return '<details class="dmore"><summary>คู่มือและข้อมูลของใบนี้</summary><ul>' + li(docHref(d.id)
      + "&book=1", "คู่มือพร้อมภาพ",
      "เกณฑ์ วิธีตรวจ และจุดหยุดรอตรวจ ของฉบับที่ซื้อ") + li("how-" + r + ".html", "วิธีตรวจทีละจุด",
        "อ่านบนมือถือ มีภาพทุกจุด")
      + li(B.itemHref(r) + q, "ใบนี้ตรวจอะไรบ้าง", "รายการ มาตรฐานอ้างอิง และตัวอย่าง") + (x.free ? li(freeHref(x),
        "ใบฟรี พิมพ์แจกทีมได้",
        "เฉพาะข้อหลัก ไฟล์ PDF", " download") : "") + (t ? li(t[0], t[1], "ความรู้ที่เกี่ยวข้อง") : "")
      + "</ul></details>";
  }
  function useSteps() {
    return '<section class="sec"><h2>ใช้เอกสารอย่างไร</h2><ol class="use4">' + [["use-1",
      "เปิดเอกสาร", "ภาษาและมาตรฐานล็อกตามที่ซื้อ"], ["use-2",
        "กรอกข้อมูลงาน", "ชื่อโครงการ ผู้รับเหมา พื้นที่"], ["use-3", "ติ๊กหน้างาน",
          "ผ่าน ไม่ผ่าน และค่าที่วัดได้"], ["use-4", "พิมพ์หรือเก็บ PDF",
            "ลงชื่อ แล้วเก็บกับงวดงาน"]].map(function (s) {
              return '<li><img src="img/ui/' + s[0] + '.svg" alt="" width="240" height="170" loading="lazy"><b>'
                + s[1] + "</b><span>" + s[2] + "</span></li>";
            }).join("") + "</ol></section>";
  }
  // งานถัดไปตามลำดับงานทั่วไป: ซื้อใบไหนแล้ว แนะนำใบของงวดถัดไป 2 ใบ · ไม่มีส่วนลดหลอก ไม่เร่ง (ซื้อซ้ำ ข้อ 9 · 31 ต.ค. 2026)
  var STAGE = ["F-01A", "F-01B", "F-02", "F-04", "F-03", "F-05", "F-07", "F-06", "F-10", "F-11",
    "F-08", "F-09", "F-13", "F-15", "F-14", "F-12", "F-18"];
  function nextStage() {
    var own = libOf().map(function (d) {
      return d.id;
    }), last = -1;
    STAGE.forEach(function (id, i) {
      if (own.indexOf(id) >= 0) last = i;
    });
    if (last < 0) return "";
    var list = STAGE.slice(last + 1).filter(function (id) {
      var x = B.find(id);
      return x && x.ok === true && +x.price > 0 && own.indexOf(id) < 0 && !(id === "F-01B" && own.indexOf("F-01A") >= 0);
    }).slice(0, 2);
    if (!list.length) return "";
    return '<section class="sec"><h2>งานถัดไปที่ควรตรวจ</h2><div class="card pad"><p class="note" style="margin:0 0 10px">เรียงตามลำดับงานทั่วไป ลำดับจริงขึ้นกับแบบและผู้รับเหมา</p>'
      + list.map(function (id) {
        var x = B.find(id);
        return '<p style="margin:0 0 8px;display:flex;justify-content:space-between;gap:10px;align-items:center"><span>'
          + esc(B.code(x) + " " + x.title) + "<br><small>" + B.baht(B.memberPrice(x.price)) + '</small></span><a class="b line sm" href="'
          + esc(B.itemHref(x)) + '">ดูใบนี้</a></p>';
      }).join("") + "</div></section>";
  }
  // 28 Nov 2026 (28c): the time plan of the member (me.plan from the back end): end date, days left, renew. No automatic renewal.
  function planCard() {
    var P = me.plan;
    if (!P || !P.until) return "";
    var soon = !P.active || P.daysLeft <= 30;
    return '<section class="sec"><h2>แผนของฉัน</h2><div class="card pad"><p style="margin:0"><b>' + esc(P.title
      || P.id)
      + "</b></p><p style=\"margin:4px 0 0\">" + (P.active ? "<span>ใช้ได้ถึง</span> " + esc(B.when(P.until))
        + " · <span>เหลือ</span> "
        + (+P.daysLeft || 0) + " <span>วัน</span>" : "<span>หมดอายุแล้ว</span> " + esc(B.when(P.until)))
      + '</p><p class="note">ไม่ต่ออายุเอง ไม่ตัดเงินซ้ำ · ต่ออายุก่อนหมด วันที่เหลือต่อท้ายให้ · ใบที่ซื้อขาดไว้ยังเป็นของคุณตลอด</p><p style="margin:10px 0 0"><a class="b '
      + (soon ? "pri" : "line") + ' sm" href="packages.html' + q + '#plan">ต่ออายุแผน</a></p></div></section>';
  }
  // 7 Dec 2026 (SL-09): each owned document names the order it came from (lib[].order), so the buyer can match it with
  // the orders menu and the receipt · a right from a time plan keeps its own words "จากแผน" and gets no order line
  function ordLine(d) { // 7 Dec 2026 (review): a sheet also covered by an active plan carries the plan order: no line then
    var pl = me && me.plan;
    return d.order && !d.pass && !(pl && pl.order === d.order) ? '<br>จากคำสั่งซื้อ <span data-noi18n="1" style="font-family:Consolas,monospace">'
      + esc(d.order) + "</span>" : "";
  }
  function paneDocs() {
    var lib = libOf();
    var docRow = function (d) {
      if (d.doc || B.isCtry(B.varOf(d.id))) return '<div class="doc card"><div><b>' + esc(d.id) + "</b> "
        + esc(d.title) + "<small>ฉบับประเทศ สร้างจากหน้าเอกสารอัจฉริยะ เลือกภาษาและพิมพ์ได้ทุกครั้ง"
        + (d.lic ? '<br>เลขสิทธิ์ <span style="font-family:Consolas,monospace">' + esc(d.lic) + "</span>" : "")
        + ordLine(d) + '</small></div><span class="row" style="display:flex;gap:6px;flex-wrap:wrap">'
        + docLink(d.id)
        + rpBtn(d.id) + "</span></div>";
      // สินค้าฝากขาย (26 ต.ค. 2026): ส่งมอบแบบไฟล์ = ปุ่มดาวน์โหลด · ส่งพัสดุหรือส่งทางอีเมล = ข้อความบอกวิธีรับ
      var mx = B.find(d.id);
      if (B.isMarket(mx)) {
        var fl = mx.delivery === "file";
        return '<div class="doc card"><div><b>' + esc(d.id) + "</b> " + esc(d.title) + "<small>สินค้าฝากขาย"
          + (mx.seller ? " โดย " + esc(mx.seller) : "") + " · " + (fl ? (d.lastAt ? "ดาวน์โหลดล่าสุด "
            + esc(B.when(d.lastAt)) : "ยังไม่เคยดาวน์โหลด") : mx.delivery === "ship" ? "ร้านส่งพัสดุ ดูเลขพัสดุที่เมนู คำสั่งซื้อ" : "ร้านส่งรายละเอียดทางอีเมลของคุณ")
          + ordLine(d) + "</small></div>" + (fl ? '<span class="row" style="display:flex;gap:6px;flex-wrap:wrap"><button class="b '
            + (d.lastAt ? "line" : "pri") + ' sm" type="button" data-dl="' + esc(d.id) + '">ดาวน์โหลด</button></span>' : '<span class="pill gray">'
            + (mx.delivery === "ship" ? "ส่งพัสดุ" : "ส่งทางอีเมล") + "</span>") + "</div>";
      }
      // 28 Nov 2026 (owner's order): the edition date shows in the back office only · the member sees the plan and whether a newer edition exists
      var ed = d.plan === "edition", sys = inSystem(d.id);
      var st = d.newer ? '<span class="pill">มีฉบับใหม่</span>' : d.lastAt ? '<span class="pill ok">'
        + (ed ? "ฉบับของคุณ"
          : "ฉบับล่าสุดแล้ว") + "</span>" : '<span class="pill gray">' + (sys ? "ยังไม่เคยเปิด" : "ยังไม่เคยดาวน์โหลด")
        + "</span>";
      var planTx = d.pass ? "จากแผน (ใช้ได้ตามวันหมดอายุของแผน)" : ed ? "แบบฉบับนี้ (เก็บได้ตลอด)" : d.plan === "updates"
        ? "แบบรับฉบับใหม่ตลอด" : "";
      var upg = ed && d.upgrade ? '<button class="b line sm" type="button" data-upg="' + esc(d.id)
        + '">อัปเกรดเป็นรับฉบับใหม่ ' + B.baht(d.upgrade) + "</button>" : "";
      return '<div class="doc card d2">' + docThumb(d.id) + '<div><b>' + esc(d.title) + "</b><small>"
        + esc(d.id) + " · " + (planTx
          ? "<span>"
          + planTx + "</span>" : "") + (d.lastAt ? (planTx ? " · " : "") + "<span>" + (sys ? "เปิดล่าสุด" : "ดาวน์โหลดล่าสุด")
            + "</span> " + esc(B.when(d.lastAt))
            : "") + (d.lic ? '<br>เลขสิทธิ์ <span style="font-family:Consolas,monospace">'
              + esc(d.lic) + "</span>" : "") + ordLine(d) + "</small></div>" + st + '<span class="row" style="display:flex;gap:6px;flex-wrap:wrap">'
        + (sys ? docLink(d.id, true) : '<button class="b ' + ((d.newer && !ed) || !d.lastAt ? "pri" : "line")
          + ' sm" type="button" data-dl="' + esc(d.id) + '">ดาวน์โหลด' + (d.newer && !ed ? "ฉบับใหม่" : "")
          + "</button>")
        + upg + rpBtn(d.id) + "</span>" + docMore(d) + "</div>";
    };
    var gOf = function (d) {
      var x = B.find(B.rootOf(d.id));
      return B.isMarket(x) ? "สินค้าฝากขาย" : (x && x.group) || "อื่น ๆ";
    }, gs = lib.map(gOf).filter(function (g, i, all) {
      return all.indexOf(g) === i;
    }), rows = gs.map(function (g) { // the documents by work group; the report form opens under its document
      return (gs.length > 1 ? '<h3 class="dgrp">' + esc(g) + "</h3>" : "") + lib.filter(function (d) {
        return gOf(d) === g;
      }).map(function (d) {
        return docRow(d) + (rpOpen === d.id && !rpOrd ? rpForm(d.id) : "");
      }).join("");
    }).join(""), rpTop = rpOpen && !rpOrd && !lib.some(function (d) {
      return d.id === rpOpen;
    }) ? rpForm(rpOpen) : ""; // from a product page for a sheet that the member did not buy
    return planCard() + '<section class="sec"><h2>เอกสารฉบับมืออาชีพของฉัน</h2>' + rpTop + (lib.length > 3
      ? docFind() : "") + (lib.length
        ? '<div class="docs">'
        + rows + '</div><details class="card fold"><summary>สิทธิ์ของเอกสาร แบบฉบับนี้กับแบบรับฉบับใหม่</summary><p class="note">'
        + (DOCMODE
          ? "เปิดเอกสารได้ทุกเมื่อ กรอกข้อมูลงาน แล้วพิมพ์หรือบันทึกเป็น PDF · แบบฉบับนี้ = ได้ฉบับของวันที่ซื้อ ใช้ได้ตลอด อัปเกรดได้โดยจ่ายเฉพาะส่วนต่าง · แบบรับฉบับใหม่ = ได้ฉบับล่าสุดเสมอ · เมื่อร้านแก้ข้อมูลที่ผิด คุณได้ข้อมูลที่แก้แล้วทันที ไม่มีค่าใช้จ่าย · ทุกหน้ามีชื่อผู้ได้รับสิทธิ์และเลขสิทธิ์ท้ายกระดาษ · เมื่อร้านออกฉบับใหม่ ระบบแจ้งทางอีเมล (ปิดได้ที่เมนู ตั้งค่าบัญชี → การแจ้งเตือน)"
          : "ดาวน์โหลดซ้ำได้ทุกเมื่อ · แบบฉบับนี้ = ได้ฉบับวันที่ซื้อ เก็บได้ตลอด อัปเกรดได้โดยจ่ายเฉพาะส่วนต่าง · แบบรับฉบับใหม่ = ได้ฉบับล่าสุดเสมอ · ไฟล์ทุกหน้ามีชื่อผู้ซื้อ เลขสิทธิ์ และวันเวลาดาวน์โหลดพิมพ์ท้ายกระดาษ · เมื่อร้านออกฉบับใหม่ ระบบแจ้งทางอีเมล (ปิดได้ที่เมนู ตั้งค่าบัญชี → การแจ้งเตือน)")
        + "</p></details>" : '<div class="card pad"><p style="margin:0">ยังไม่มีเอกสารฉบับมืออาชีพ</p><p class="note"><a href="sheets.html'
        + q
        + '">ดูฉบับมืออาชีพที่เปิดขาย</a></p></div>')
      + "</section>" + (lib.length ? useSteps() : "") + rpList();
  }
  /* 7 Dec 2026 (SL-10): find a document by its code or name. The rows hide in the page; the list is not loaded again. */
  function docFind() {
    return '<form class="f mem-find" id="f-docq" role="search"><label>ค้นหาเอกสาร<input type="search" name="q" maxlength="60" autocomplete="off" placeholder="รหัส หรือชื่อเอกสาร" data-docq="1"></label></form><p class="note" id="docq-none" role="status" hidden>ไม่พบเอกสารที่ตรงกับคำค้น</p>';
  }
  function docFilter() {
    var i = document.querySelector("#pane [data-docq]");
    if (!i) return;
    var w = i.value.trim().toLowerCase(), shown = 0;
    [].forEach.call(document.querySelectorAll("#pane .docs > .doc"), function (d) {
      var hit = !w || d.textContent.toLowerCase().indexOf(w) >= 0;
      d.hidden = !hit;
      if (hit) shown++;
    });
    [].forEach.call(document.querySelectorAll("#pane .docs > .dgrp"), function (h) { // a work group with no row left hides its name
      var n = h.nextElementSibling, any = false;
      while (n && !n.classList.contains("dgrp")) {
        if (n.classList.contains("doc") && !n.hidden) any = true;
        n = n.nextElementSibling;
      }
      h.hidden = !any;
    });
    var e = $("docq-none");
    if (e) e.hidden = shown > 0;
  }
  function paneFree() {
    return '<section class="sec"><h2>เอกสารฟรี</h2><div class="card pad"><p style="margin:0 0 10px">ใบตรวจงานฉบับฟรี (ข้อหลักที่ต้องดู) เปิดให้สมาชิกทุกคน</p><p style="margin:0;display:flex;gap:8px;flex-wrap:wrap"><button class="b dark sm" type="button" data-dl="FREE-ALL" data-lang="TH">ไฟล์รวมฉบับฟรี ภาษาไทย</button><button class="b dark sm" type="button" data-dl="FREE-ALL" data-lang="EN">ไฟล์รวมฉบับฟรี ภาษาอังกฤษ</button><a class="b line sm" href="doc.html'
      + q + '" data-full="1">ฉบับฟรีภาษาอื่น</a><a class="b line sm" href="knowledge.html' + q + '">อ่านความรู้ก่อสร้าง</a></p></div></section>';
  }
  function paneOrders() {
    var list = me.orders || [];
    if (!list.length) return '<section class="sec"><h2>คำสั่งซื้อของฉัน</h2><div class="card pad"><p style="margin:0">ยังไม่มีคำสั่งซื้อ</p><p class="note"><a href="sheets.html'
      + q + '">ดูฉบับมืออาชีพที่เปิดขาย</a></p></div></section>';
    var part = function (t, st, fold) { // the orders by what the buyer must do; paid and cancelled orders fold
      var of = list.filter(function (o) {
        return st.indexOf(o.status) >= 0;
      });
      if (!of.length) return "";
      var h = '<div style="display:grid;gap:12px">' + of.map(orderCard).join("") + "</div>";
      return '<section class="sec">' + (fold ? '<details class="fold0"><summary><h2>' + t + " <em>"
        + of.length + "</em></h2></summary>" + h + "</details>"
        : "<h2>" + t + " <em>" + of.length + "</em></h2>" + h) + "</section>";
    };
    // 4 Dec 2026 (S1 review): refunded orders have their own folded group (before, they were in no group and disappeared)
    return part("รอคุณชำระ", [ST.wait, ST.reject]) + part("ร้านกำลังตรวจยอด", [ST.check]) + part("ชำระแล้ว",
      [ST.paid])
      + part("คืนเงินแล้ว", [ST.refund], true) + part("ยกเลิกแล้ว", [ST.cancel], true);
  }
  /* 7 Dec 2026 (SL-10): receipts in one list. A receipt exists once an order is paid. The button is the same one
     the order card has (data-rcpt). 7 Dec 2026 (SL-10 review): the back end opens a receipt for a paid order only,
     so a refunded order shows the refund mark and a note, with no open button. */
  function paneReceipts() {
    var list = (me.orders || []).filter(function (o) {
      return o.status === ST.paid || o.status === ST.refund;
    }).sort(function (a, b) {
      return String(b.created || "").localeCompare(String(a.created || ""));
    });
    if (!list.length) return '<section class="sec"><h2>ใบเสร็จ</h2><div class="card pad"><p style="margin:0">ยังไม่มีใบเสร็จ ใบเสร็จออกเมื่อชำระเงินแล้ว</p></div></section>';
    return '<section class="sec"><h2>ใบเสร็จ</h2><div class="card mem-rc">' + list.map(function (o) {
      var no = o.receipt && o.receipt !== "pending" ? o.receipt : "", rf = o.status === ST.refund;
      return '<div class="mem-rcrow" id="rc-' + esc(o.id) + '"><span><b data-noi18n="1">' + esc(o.id)
        + "</b>"
        + (no ? ' <span class="note" data-noi18n="1">' + esc(no) + "</span>" : "") + "<small>" + esc(B.when(o.created))
        + " · " + B.thb(o.amount) + (rf ? ' · <span class="pill gray">คืนเงินแล้ว</span>' : "")
        + "</small></span>" + (rf ? '<span class="note">ใบเสร็จนี้ยกเลิกแล้ว</span>'
          : '<button class="b line sm" type="button" data-rcpt="' + esc(o.id) + '">เปิดใบเสร็จ</button>')
        + "</div>";
    }).join("") + '</div><p class="note">ใบเสร็จเป็นหลักฐานการชำระเงิน เปิดแล้วพิมพ์หรือบันทึกเป็น PDF ได้</p></section>';
  }
  /* 7 Dec 2026 (SL-10 / D12): the work saved by the document page (doc.js, key build_doc_jobs) lives in this browser.
     11 Dec 2026 (07a wave 3, group M, FIX-S22): offline first, and kept in the account when the member asks for it.
     A job in the store may carry sid (the account job id), ver (its version), syncAt (the "at" that was sent last),
     acct (1 = keep in the account), own (a short tag of the account that sent it) and photos (photo ids). Labels:
     เก็บในเครื่อง (this device only), เก็บในบัญชีแล้ว (the account has this copy), รอส่ง (changed since the last send,
     or no signal yet). A job that changed on another device opens a dialog: keep this device's copy, take the account
     copy, or keep both. Site photos belong to one job, with its document code and an optional check item. The page
     makes a JPEG of at most 1600 px (this also drops EXIF data and GPS), keeps it in a queue on this device
     (build_photo_q) and sends it when it can.
     11 Dec 2026 (group M review 2): a job gets its account tag (own) at the moment it is marked for the account, and a
     job marked for the account without a tag belongs to no one (it is never sent into the account that signs in next).
     Each queued photo keeps the tag of its account (own) and, when known, the account job id (sid): only the photos of
     the signed-in account are counted, listed and sent, and a photo whose job left this device still goes to its account
     job (or waits with a reason) instead of being thrown away. The queue has a size budget (PHQ_CHARS, about 2.5 million
     characters: a browser keeps about 5 million per site, shared with the saved jobs), not a fixed number of photos,
     and a photo taken with no signal is made smaller (PH_KB_OFF). */
  var JOBS_KEY = "build_doc_jobs", PHQ_KEY = "build_photo_q", PHQ_CHARS = 2500000, PH_SIDE = 1600,
    PH_KB = 560,
    PH_KB_OFF = 300;
  var JOB_ITEM = /^[A-Z]-[0-9A-Z]{2,4}(\.[A-Z]{2})?$/, JOB_SID = /^J[0-9a-f]{16}$/, PH_PID = /^P[0-9a-f]{16}$/;
  var JOB_LBL = {
    local: ["เก็บในเครื่อง", "gray"],
    acct: ["เก็บในบัญชีแล้ว", "ok"],
    wait: ["รอส่ง", ""]
  };
  // list = the account's jobs (null = not read yet) · ph = photos per account job · img = picture per photo id (in memory
  // only) · conf = jobs that changed on another device · open = the job whose photo panel is open · pend = the photo
  // made ready in that panel · tag = the account these values belong to
  var wk = {
    list: null,
    quota: null,
    busy: false,
    again: false,
    loaded: false,
    err: "",
    jerr: {},
    sent: 0,
    conf: [],
    open: "",
    ph: {},
    phGen: 0,
    pherr: {},
    img: {},
    tried: {},
    pend: null,
    phBusy: false,
    imgRun: false,
    syncGen: 0,
    tag: ""
  };
  // 11 Dec 2026 (07a wave 3, group M review): another account signed in. The check that still runs (its jobList answer
  // can take 20-60 s on a cold start) belongs to the first account, so it must not touch this account: syncGen changes,
  // and every step of jobSync stops when its number is old (wkLive).
  function wkReset() {
    wk.list = null;
    wk.quota = null;
    wk.loaded = false;
    wk.busy = false;
    wk.again = false;
    wk.syncGen++;
    wk.err = "";
    wk.jerr = {};
    wk.sent = 0;
    wk.conf = [];
    wk.open = "";
    wk.ph = {};
    wk.phGen++;
    wk.pherr = {};
    wk.img = {};
    wk.tried = {};
    wk.pend = null;
  }
  var SYNC_OLD = { old: 1 }; // thrown inside jobSync when its check is no longer the current one
  function wkLive(g) { // the check number g is still the current one, for the account that started it
    return g === wk.syncGen && !!me && wk.tag === ownTag();
  }
  function TR(x) { // a whole text for confirm() in the English page
    return window.I18N_TR ? window.I18N_TR(x) : x;
  }
  function jobRead() {
    try {
      var o = JSON.parse(localStorage.getItem(JOBS_KEY) || "{}");
      return o && typeof o === "object" && !Array.isArray(o) ? o : {};
    } catch (e) {
      return {};
    }
  }
  function jobWrite(o) {
    try {
      localStorage.setItem(JOBS_KEY, JSON.stringify(o));
      return true;
    } catch (e) {
      say("ที่เก็บในเครื่องนี้เต็ม ลบงานหรือรูปเก่าก่อน", true);
      return false;
    }
  }
  /* a short tag of the signed-in account (a hash, not the e-mail itself): jobs of another account stay apart.
     11 Dec 2026 (group M review): the tag comes from the member's invite code (me.ref.code: random, one per member, made
     once, and it does not change when the shop changes the e-mail). Two members with the same name and no e-mail no
     longer share a tag. Without an invite code in the answer the page uses the last code tag it saw for this e-mail
     (build_doc_own keeps only the two hashes), else the e-mail tag. A job with the e-mail tag of this account is still
     this account's job. */
  var OWN_KEY = "build_doc_own";
  function tagOf(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 2147483647;
    return h.toString(36);
  }
  function mailTag() {
    var s = me && me.member ? String(me.member.email || "").trim().toLowerCase() : "";
    return s ? "a" + tagOf(s) : "";
  }
  function ownTag() {
    var rc = me && me.ref ? String(me.ref.code || "") : "", mt = mailTag(), kept = {};
    try {
      kept = JSON.parse(localStorage.getItem(OWN_KEY) || "{}") || {};
    } catch (e) {
      kept = {};
    }
    if (/^FR[A-Z0-9]{6,12}$/.test(rc)) {
      var rt = "r" + tagOf(rc);
      if (mt && (kept.a !== mt || kept.r !== rt)) try {
        localStorage.setItem(OWN_KEY, JSON.stringify({ a: mt, r: rt }));
      } catch (e) {}
        return rt;
    }
    return mt && kept.a === mt && /^r[0-9a-z]{1,8}$/.test(String(kept.r)) ? kept.r : mt;
  }
  function tagMine(t) { // t is the tag of the signed-in account (invite code tag, or its e-mail tag)
    var ot = ownTag(), mt = mailTag();
    return !!t && ((!!ot && t === ot) || (!!mt && t === mt));
  }
  // (group M review 2) a job with no tag is this device's job only while it is not marked for the account
  function jobMine(j) {
    if (!j) return false;
    if (!j.own) return !j.acct;
    return tagMine(j.own);
  }
  function jobMark(j) { // mark a job of this account for the account: label รอส่ง, with the tag of this account
    if (!jobMine(j)) jobUnlink(j);
    j.acct = 1;
    j.own = ownTag();
  }
  function jobState(j) { // "local", "acct" or "wait"
    if (!j || !j.acct || !jobMine(j)) return "local";
    return j.sid && (+j.syncAt || 0) >= (+j.at || 0) ? "acct" : "wait";
  }
  function jobItem(j) { // the document code of a job, when the back end accepts it
    var s = String((j && j.form && j.form.sheet) || "").trim();
    return JOB_ITEM.test(s) ? s : "";
  }
  function jobUnlink(j) { // this device's copy is no longer tied to an account job
    delete j.sid;
    delete j.ver;
    delete j.syncAt;
    delete j.own;
    delete j.uns;
    j.photos = [];
  }
  /* 11 Dec 2026 (group M review round 4): jobPut and photoPut are "write" calls (app.js): a slow answer (e.slow) or a
     lost connection (e.net) does not tell whether the back end saved it. The back end has no request id yet, so the page
     never sends such a job or photo again blindly: it marks it "uns" {t: the time of the first unsure send, ...} and,
     before the next send, looks for the saved copy in the account list (jobList / photoList). A new job matches by name
     (version 1, made after t - 10 min, not tied to another job here); a changed job by its id and the next version; a
     photo by its account job, item and exact size in bytes (made after t - 10 min, not already known here). Found: this
     device takes that copy and sends nothing. Not found: it is sent again. */
  var UNS_MS = 600000;
  function unsTime(s) {
    var t = Date.parse(String(s || ""));
    return isFinite(t) ? t : 0;
  }
  function jobUnsure(k, at0, sid, ver) { // the jobPut of job k got no clear answer
    var o = jobRead(), j = o[k];
    if (!j) return;
    var u = j.uns && typeof j.uns === "object" ? j.uns : null;
    j.uns = {
      t: u && +u.t ? Math.min(+u.t, Date.now()) : Date.now(),
      at: at0,
      sid: sid,
      ver: ver
    };
    jobWrite(o);
  }
  // after a jobList answer: the jobs of this account whose last send got no clear answer take their saved copy (on o
  // and list only) · answer: [[k, account job id, tag]] of the jobs taken (their waiting photos learn the id: phqSid)
  function jobSettle(o, list, tg) {
    var have = {}, got = [];
    Object.keys(o).forEach(function (k) {
      var j = o[k];
      if (j && j.sid && jobMine(j)) have[j.sid] = k;
    });
    Object.keys(o).forEach(function (k) {
      var j = o[k], u = j && j.uns;
      if (!u) return;
      delete j.uns;
      if (typeof u !== "object" || !jobMine(j) || !j.acct) return;
      var t0 = (+u.t || 0) - UNS_MS, nm = String(k).slice(0, 80).trim(), hit = null;
      (list || []).forEach(function (s) {
        if (hit || !s || !JOB_SID.test(String(s.id))) return;
        if (u.sid) { // a changed job: its own account job, one version on, changed after the send
          if (s.id === u.sid && j.sid === u.sid && (+s.ver || 0) === (+u.ver || 0) + 1 && unsTime(s.updated) >= t0)
            hit = s;
        } else if (!j.sid && !have[s.id] && (+s.ver || 0) === 1 && String(s.name || "").trim() === nm
          && unsTime(s.created) >= t0) hit = s;
      });
      if (!hit) return;
      j.sid = hit.id;
      j.ver = +hit.ver || 1;
      j.syncAt = +u.at || 0;
      j.own = j.own || tg;
      have[hit.id] = k;
      got.push([k, hit.id, j.own]);
    });
    return got;
  }
  function jobList() { // newest first: [{k, at, sheet, st, sid}]
    var o = jobRead();
    return Object.keys(o).map(function (k) {
      var j = o[k] || {}, f = j.form || {}, sh = String(f.sheet || String(k).split(" · ").pop() || "").trim();
      return {
        k: k,
        at: +j.at || 0,
        sheet: /^[A-Z]{1,3}-[\w.]{1,12}$/.test(sh) ? sh : "",
        st: jobState(j),
        sid: jobMine(j) && JOB_SID.test(String(j.sid || "")) ? j.sid : ""
      };
    }).sort(function (a, b) {
      return b.at - a.at;
    });
  }
  function jobFreeKey(o, name) {
    var base = String(name || "งานจากบัญชี").slice(0, 80), key = base, i = 2;
    while (o[key]) key = base + " (" + i++ + ")";
    return key;
  }
  function jobFromAcct(sj) { // a store entry made from an account job (jobGet or the conflict answer)
    var d = (sj && sj.data) || {}, now = Date.now();
    return {
      at: now,
      form: d.form && typeof d.form === "object" ? d.form : {},
      doc: d.doc && typeof d.doc === "object" ? d.doc : {},
      sid: sj.id,
      ver: +sj.ver || 1,
      syncAt: now,
      acct: 1,
      own: ownTag(),
      photos: (Array.isArray(d.photos) ? d.photos : []).filter(function (p) {
        return PH_PID.test(String(p));
      })
    };
  }
  function phqRead() {
    try {
      var a = JSON.parse(localStorage.getItem(PHQ_KEY) || "[]");
      return Array.isArray(a) ? a.filter(function (x) {
        return x && typeof x.q === "string" && typeof x.k === "string" && /^data:image\/jpeg;base64,/.test(String(x.data));
      }) : [];
    } catch (e) {
      return [];
    }
  }
  function phqWrite(a) {
    try {
      if (a.length) localStorage.setItem(PHQ_KEY, JSON.stringify(a));
      else localStorage.removeItem(PHQ_KEY);
      return true;
    } catch (e) {
      return false;
    }
  }
  function phqDrop(test) { // test = a queue id, or a function
    phqWrite(phqRead().filter(function (x) {
      return typeof test === "function" ? !test(x) : x.q !== test;
    }));
  }
  // (group M review 2) a queued photo of the signed-in account: its own tag, or (a photo kept before tags) the tag of
  // its job on this device. A photo of another account is never counted, listed or sent here.
  function phqOwn(x, o) {
    if (!x) return false;
    if (x.own) return tagMine(x.own);
    var j = (o || jobRead())[x.k];
    return !!(j && j.own) && tagMine(j.own);
  }
  function phqMine() {
    var o = jobRead();
    return phqRead().filter(function (x) {
      return phqOwn(x, o);
    });
  }
  function phqChars(a) { // the size of the queue in characters (what localStorage counts)
    return a.reduce(function (n, x) {
      return n + String(x.data || "").length + String(x.note || "").length + 200;
    }, 0);
  }
  function phqSid(k, sid, tg) { // the account job id of the photos of job k (known after a send of the job)
    var ch = false, a = phqRead().map(function (x) {
      if (x.k === k && x.own === tg && x.sid !== sid) {
        x.sid = sid;
        delete x.err;
        ch = true;
      }
      return x;
    });
    if (ch) phqWrite(a);
  }
  function wkPending() {
    return phqMine().length + jobList().filter(function (j) {
      return j.st === "wait";
    }).length;
  }
  function seq(list, fn) { // one call after another
    return list.reduce(function (p, x) {
      return p.then(function () {
        return fn(x);
      });
    }, Promise.resolve());
  }
  // (review round 4) paint() keeps the focus of a form field (draftsTake/draftsPut), not of a button: a check that ends
  // while the member is on a row button (รูปหน้างาน, ลบ, ...) puts the focus back on the same button of the new pane
  function btnSel(a) {
    if (!a || a.tagName !== "BUTTON" || !a.dataset || !(window.CSS && CSS.escape)) return "";
    var d = a.dataset, s = d.job ? '[data-job="' + CSS.escape(d.job) + '"]' : d.ph ? '[data-ph="' + CSS.escape(d.ph)
      + '"]' : "";
    if (!s) return "";
    ["k", "id", "q"].forEach(function (n) {
      if (d[n]) s += "[data-" + n + '="' + CSS.escape(d[n]) + '"]';
    });
    return "#pane " + s;
  }
  function focusSel(sel) {
    var b = sel ? document.querySelector(sel) : null;
    if (b && !b.disabled && document.activeElement !== b) b.focus({ preventScroll: true });
    return !!b;
  }
  function wkPaint() {
    if (!me || tab !== "saved") return;
    var a = document.activeElement, pn = $("pane"), sel = a && pn && pn.contains(a) ? btnSel(a) : "";
    paint();
    focusSel(sel);
  }
  function wkTake(r) {
    wk.list = (r && r.jobs) || [];
    wk.quota = (r && r.quota) || null;
  }
  // read the account list, take newer account copies of clean jobs, send the jobs that wait, then the photos that wait
  function jobSync() {
    if (!me) return Promise.resolve();
    if (wk.busy) {
      wk.again = true;
      return Promise.resolve();
    }
    if (navigator.onLine === false) {
      wk.err = "ยังไม่มีสัญญาณ งานและรูปที่รอส่งจะส่งเมื่อกลับมาออนไลน์";
      wk.loaded = true;
      wkPaint();
      return Promise.resolve();
    }
    // g = the number of this check, tg = the account tag it works for. After every answer go() stops the chain when
    // another account signed in meanwhile (wkReset), before the list, the unlink loop, pulls, pushes and photo sends.
    var g = ++wk.syncGen, tg = ownTag(), go = function (x) {
      if (!wkLive(g)) throw SYNC_OLD;
      return x;
    };
    wk.busy = true;
    wk.again = false;
    wk.err = "";
    wk.jerr = {};
    wk.sent = 0;
    wkPaint();
    return B.call("jobList").then(go).then(function (r) {
      wkTake(r);
      // (review round 4) a job whose last send got no clear answer takes its saved copy first, so it is not sent twice
      var o = jobRead(), by = {}, pulls = [], gone = {}, got = jobSettle(o, wk.list, tg);
      wk.list.forEach(function (s) {
        by[s.id] = s;
      });
      Object.keys(o).forEach(function (k) {
        var j = o[k];
        if (!j || !j.sid || !jobMine(j)) return;
        if (!by[j.sid]) { // deleted from the account on another device: this copy stays here, on this device only
          gone[j.sid] = 1;
          jobUnlink(j);
          j.acct = 0;
        } else if (jobState(j) === "acct" && (+by[j.sid].ver || 0) > (+j.ver || 0)) pulls.push([j.sid,
          k]);
      });
      if (jobWrite(o)) got.forEach(function (x) {
        phqSid(x[0], x[1], x[2]);
      });
      // the waiting photos of an account job that is gone wait for their job again (no send to a job that is gone)
      if (Object.keys(gone).length) phqWrite(phqRead().map(function (x) {
        if (x.sid && gone[x.sid] && x.own === tg) delete x.sid;
        return x;
      }));
      return seq(pulls, function (p) {
        go();
        return jobPull(p[0], p[1], g);
      });
    }).then(go).then(function () {
      return seq(jobList().filter(function (j) {
        return j.st === "wait";
      }), function (j) { // a job the back end refuses (size, quota) keeps its reason; the other jobs still go
        go();
        return jobPush(j.k, tg, g).catch(function (e) {
          if (e && (e.net || e.slow)) throw e;
          if (wkLive(g)) wk.jerr[j.k] = String((e && e.message) || "ส่งไม่สำเร็จ").slice(0, 160);
        });
      });
    }).then(go).then(function () {
      return seq(phqMine(), function (x) { // only the photos of this account (group M review 2)
        go();
        return phSend(x, g);
      });
    }).then(go).then(function () {
      if (!wk.sent) return;
      wk.phGen++; // the photo lists load again from the account
      wk.ph = {};
      wk.pherr = {};
      return B.call("jobList").then(go).then(wkTake);
    }).catch(function (e) {
      if (e === SYNC_OLD || !wkLive(g)) return; // an old check: its answer belongs to the account that left
      wk.err = (e && e.message) || "ติดต่อบัญชีไม่สำเร็จ ลองใหม่ภายหลัง";
    }).then(function () {
      if (g !== wk.syncGen) return; // a newer check (or wkReset) owns busy, loaded and the dialog now
      wk.busy = false;
      wk.loaded = true;
      wkPaint();
      jcNext();
      if (wk.again && !wk.conf.length) jobSync();
    });
  }
  // tg = the account tag when the job was sent: the account answer is written with that tag, also when another account
  // signed in meanwhile (the job is then the first account's job, with its account id, so it is never sent twice)
  function jobPush(k, tg, g) {
    var j = jobRead()[k];
    if (!j) return Promise.resolve();
    var at0 = +j.at || 0, mine = jobMine(j), it = jobItem(j), sid0 = mine && JOB_SID.test(String(j.sid
      || ""))
      ? j.sid : "", ver0 = mine ? +j.ver || 0 : 0;
    return B.call("jobPut", {
      id: sid0,
      ver: ver0,
      name: String(k).slice(0, 80),
      item: it,
      data: {
        v: 1,
        sheet: it,
        form: j.form || {},
        doc: j.doc || {},
        photos: mine && Array.isArray(j.photos) ? j.photos : []
      }
    }).then(function (r) {
      var o = jobRead(), j2 = o[k];
      if (!j2 || !r || String(j2.own || "") !== String(j.own || "")) return; // changed meanwhile: the next check decides
      if (r.conflict && r.job) {
        if (!wkLive(g)) return;
        if (!wk.conf.some(function (c) {
          return c.k === k;
        })) wk.conf.push({ k: k, job: r.job });
        return;
      }
      if (!r.saved || !r.job) return;
      if (!mine) j2.photos = [];
      j2.sid = r.job.id;
      j2.ver = +r.job.ver || 1;
      j2.syncAt = at0;
      j2.acct = 1;
      j2.own = tg || ownTag();
      delete j2.uns;
      if (!jobWrite(o)) return;
      phqSid(k, r.job.id, j2.own); // the waiting photos of this job know their account job now
      if (wkLive(g)) wk.sent++;
    }, function (e) {
      // (review round 4) no clear answer: the next check looks for the saved copy before it sends again (jobSettle)
      if (e && (e.slow || e.net) && mine) jobUnsure(k, at0, sid0, ver0);
      throw e;
    });
  }
  // k = the job on this device that takes the account copy ("" = a new job here) · g = the check number (jobSync only)
  // resolves true (kept on this device), false (this device's storage is full: jobWrite said so) or null (no job, or an
  // old check whose account left)
  function jobPull(id, k, g) {
    var tg0 = ownTag();
    return B.call("jobGet", { id: id }).then(function (r) {
      var sj = r && r.job;
      if (!sj || !JOB_SID.test(String(sj.id))) return null;
      if (g !== undefined ? !wkLive(g) : !me || ownTag() !== tg0) return null;
      var o = jobRead(), key = k && o[k] ? k : jobFreeKey(o, sj.name);
      o[key] = jobFromAcct(sj);
      if (!jobWrite(o)) return false;
      wk.ph[sj.id] = (r && r.photos) || [];
      return true;
    });
  }
  // the conflict dialog: one job at a time; Esc closes it and the job stays รอส่ง (the next check asks again)
  function jcNext() {
    if (!wk.conf.length || !me) return;
    var c = wk.conf[0], j = jobRead()[c.k], dl = $("jobdlg");
    if (!j) {
      wk.conf.shift();
      return jcNext();
    }
    if (!dl) {
      dl = document.createElement("dialog");
      dl.id = "jobdlg";
      dl.className = "mem-dlg";
      dl.setAttribute("aria-labelledby", "jobdlg-h");
      document.body.appendChild(dl);
      dl.addEventListener("click", jcPick);
      dl.addEventListener("cancel", function () {
        wk.conf = [];
      });
    }
    var dt = new Date(+j.at || 0);
    dl.innerHTML = '<h2 id="jobdlg-h">งานนี้ถูกแก้จากอีกเครื่อง</h2><p><b>' + pv(c.k) + '</b></p><dl class="mem-jc"><dt>ฉบับในเครื่องนี้ บันทึกเมื่อ</dt><dd>'
      + (j.at && isFinite(dt.getTime()) ? esc(B.when(dt.toISOString())) : "-") + "</dd><dt>ฉบับในบัญชี แก้ล่าสุด</dt><dd>"
      + esc(B.when(c.job.updated)) + '</dd></dl><p class="note">เลือกฉบับที่จะเก็บ ถ้าไม่แน่ใจ ให้เก็บไว้ทั้งสองฉบับ</p><div class="rp-row"><button class="b pri" type="button" data-jc="both">เก็บไว้ทั้งสองฉบับ</button><button class="b line" type="button" data-jc="acct">ใช้ฉบับในบัญชี</button><button class="b line" type="button" data-jc="mine">ใช้ฉบับในเครื่องนี้</button></div>';
    if (!dl.open) {
      if (dl.showModal) dl.showModal();
      else dl.setAttribute("open", "");
    }
    // 11 Dec 2026 (group M review): the safe choice has the focus and the main style, so one Enter loses nothing
    // (ใช้ฉบับในเครื่องนี้ writes over the account copy, and the other device then takes it)
    var b0 = dl.querySelector('[data-jc="both"]');
    if (b0) b0.focus();
  }
  function jcPick(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-jc]") : null;
    if (!b) return;
    if (wk.busy) { // (group M review 2) a click that does nothing says why
      say("กำลังตรวจงานกับบัญชี รอสักครู่");
      return;
    }
    var c = wk.conf.shift(), dl = $("jobdlg"), how = b.dataset.jc, o = jobRead(), j = c ? o[c.k] : null;
    if (dl.close) dl.close();
    else dl.removeAttribute("open");
    if (!c || !j) return jcNext();
    if (how === "mine") { // this device's copy goes over the account copy
      j.ver = +c.job.ver || 1;
      j.sid = c.job.id;
      j.own = ownTag();
    } else if (how === "acct") o[c.k] = jobFromAcct(c.job);
    else { // both: the account copy keeps the account job, this device's copy becomes a new job
      o[jobFreeKey(o, c.k + " (ฉบับในบัญชี)")] = jobFromAcct(c.job);
      jobUnlink(j);
      jobMark(j); // (group M review 2) marked for the account with this account's tag at once
      j.at = Date.now();
    }
    jobWrite(o);
    say(how === "acct" ? "ใช้ฉบับในบัญชีแล้ว" : "กำลังส่งฉบับในเครื่องนี้…");
    if (wk.conf.length) jcNext();
    else jobSync();
  }
  // ---------- site photos ----------
  function phKB(d) {
    return Math.round((String(d).length - String(d).indexOf(",") - 1) * 0.75 / 1024);
  }
  // a JPEG of at most PH_SIDE px on the long side and about kb KB (PH_KB, or PH_KB_OFF with no signal), made in this page
  function phShrink(file, kb) {
    var lim = +kb || PH_KB;
    return new Promise(function (res, rej) {
      if (!file || !(/^image\//.test(file.type || "") || /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name
        || ""))) return rej(new Error("เลือกไฟล์รูปภาพ"));
      if (file.size > 40 * 1048576) return rej(new Error("รูปใหญ่เกิน 40 MB"));
      var url = URL.createObjectURL(file), im = new Image();
      im.onerror = function () {
        URL.revokeObjectURL(url);
        rej(new Error("เปิดรูปนี้ไม่ได้ ลองถ่ายหรือเลือกรูปอื่น"));
      };
      im.onload = function () {
        URL.revokeObjectURL(url);
        var w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, s = Math.min(1,
          PH_SIDE / Math.max(w0,
            h0, 1)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w0 * s));
        c.height = Math.max(1, Math.round(h0 * s));
        var g = c.getContext("2d"), qv = 0.85;
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(im, 0, 0, c.width, c.height);
        var out = c.toDataURL("image/jpeg", qv);
        while (phKB(out) > lim && qv > (lim < PH_KB ? 0.25 : 0.45)) {
          qv -= 0.1;
          out = c.toDataURL("image/jpeg", qv);
        }
        if (!/^data:image\/jpeg;base64,/.test(out) || phKB(out) > 590) return rej(new Error("ย่อรูปนี้ให้เล็กพอไม่ได้ ลองรูปอื่น"));
        res({
          data: out,
          kb: phKB(out),
          w: c.width,
          h: c.height,
          takenAt: file.lastModified ? new Date(file.lastModified).toISOString() : ""
        });
      };
      im.src = url;
    });
  }
  // one queued photo; a refusal stays in the queue with its reason · g = the check number: the queue and the job keep
  // the stored photo also when another account signed in meanwhile (no second copy later), the panel lists do not
  // (group M review 2) the photo goes to its job on this device when that job is this account's job kept in the account;
  // else to the account job it was taken for (x.sid). With neither, it stays in the queue with a reason, never dropped:
  // the member sees it under "รูปที่รอส่งของงานที่ไม่อยู่ในเครื่องนี้" and decides.
  function phErr(x, t) {
    phqWrite(phqRead().map(function (y) {
      if (y.q === x.q) y.err = String(t || "ส่งไม่สำเร็จ").slice(0, 160);
      return y;
    }));
  }
  function phSend(x, g) {
    var o = jobRead(), j = o[x.k], mine = !!j && jobMine(j), xs = JOB_SID.test(String(x.sid || ""))
      ? x.sid
      : "", sid = "", viaX = false;
    if (mine && j.acct) { // its job here: wait until the job has its account id
      sid = jobState(j) !== "local" && JOB_SID.test(String(j.sid || "")) ? j.sid : "";
      if (!sid) return Promise.resolve();
    } else if (xs) { // its job left this device: the account job it was taken for
      sid = xs;
      viaX = true;
    }
    else if (mine) return Promise.resolve(); // this device's job only: it waits until the job is kept in the account
    else {
      if (x.err !== "งานนี้ถูกลบจากเครื่องนี้") phErr(x, "งานนี้ถูกลบจากเครื่องนี้");
      return Promise.resolve();
    }
    if (viaX && wk.list && !wk.list.some(function (s) {
      return s.id === sid;
    })) { // the account job is gone too: say so, keep the photo until the member deletes it
      if (x.err !== "งานนี้ถูกลบจากบัญชีแล้ว") phErr(x, "งานนี้ถูกลบจากบัญชีแล้ว");
      return Promise.resolve();
    }
      // (review round 4) the last send of this photo got no clear answer: look for it in the account before a new send
      var u = x.uns && typeof x.uns === "object" && x.uns.sid === sid ? x.uns : null;
    return (u ? phFind(x, sid, u) : Promise.resolve(null)).then(function (p0) {
      return p0 ? { photo: p0 } : B.call("photoPut", {
        job: sid,
        item: x.item || "",
        note: x.note || "",
        takenAt: x.takenAt || "",
        data: x.data
      });
    }).then(function (r) {
      phqDrop(x.q);
      var p = r && r.photo;
      if (!p || !PH_PID.test(String(p.id))) return;
      phClaim[p.id] = 1;
      var o2 = jobRead(), j2 = o2[x.k];
      if (j2 && j2.sid === sid && (!Array.isArray(j2.photos) || j2.photos.indexOf(p.id) < 0)) {
        // the job on this device that is tied to that account job
        j2.photos = (Array.isArray(j2.photos) ? j2.photos : []).concat([p.id]).slice(-500);
        jobWrite(o2);
      }
      if (!wkLive(g)) return;
      if (wk.ph[sid] && !wk.ph[sid].some(function (y) {
        return y && y.id === p.id;
      })) wk.ph[sid].push(p);
      wk.img[p.id] = x.data;
      wk.sent++;
    }, function (e) {
      if (e && (e.slow || e.net)) phUnsure(x, sid, e.message);
      else phErr(x, e && e.message);
    });
  }
  var phClaim = {}; // photo ids this page already took as the saved copy of a queued photo (one queued photo each)
  // the size in bytes of the JPEG in a data URL (what the back end stores as bytes)
  function phRaw(d) {
    var b = String(d || "").slice(String(d || "").indexOf(",") + 1).replace(/\s+/g, "");
    return Math.floor(b.length * 3 / 4) - (/==$/.test(b) ? 2 : /=$/.test(b) ? 1 : 0);
  }
  function phUnsure(x, sid, msg) { // keeps the time of the first unsure send (the search window starts there)
    phqWrite(phqRead().map(function (y) {
      if (y.q !== x.q) return y;
      var u = y.uns && typeof y.uns === "object" && y.uns.sid === sid ? y.uns : null;
      y.uns = { t: u && +u.t ? +u.t : Date.now(), sid: sid };
      y.err = String(msg || "ส่งไม่สำเร็จ").slice(0, 160);
      return y;
    }));
  }
  // the photo of account job sid that this queued photo made, or null · a failed list read fails the send (it stays)
  function phFind(x, sid, u) {
    var o = jobRead(), known = {}, n = phRaw(x.data), t0 = (+u.t || 0) - UNS_MS;
    Object.keys(o).forEach(function (k) {
      var j = o[k];
      if (j && j.sid === sid && Array.isArray(j.photos)) j.photos.forEach(function (id) {
        known[id] = 1;
      });
    });
    return B.call("photoList", { job: sid }).then(function (r) {
      return ((r && r.photos) || []).filter(function (p) {
        return p && PH_PID.test(String(p.id)) && !known[p.id] && !phClaim[p.id] && +p.bytes === n
          && String(p.item || "") === String(x.item || "") && unsTime(p.created) >= t0;
      })[0] || null;
    });
  }
  // an answer that started before a send or a reset is dropped (gen), so the list is never old. A failed load leaves the
  // list unknown (not empty): the panel shows the reason and a retry button (group M review)
  function phLoad(sid) {
    if (wk.phBusy) return;
    wk.phBusy = true;
    var g = wk.phGen;
    B.call("photoList", { job: sid }).then(function (r) {
      if (g !== wk.phGen) return;
      wk.ph[sid] = (r && r.photos) || [];
      delete wk.pherr[sid];
    }).catch(function (e) {
      if (g !== wk.phGen) return;
      delete wk.ph[sid];
      wk.pherr[sid] = String((e && e.message) || "โหลดรูปไม่สำเร็จ").slice(0, 160);
    }).then(function () {
      wk.phBusy = false;
      wkPaint();
    });
  }
  function phImgs() { // the pictures of the open panel, one call after another, each photo asked once per visit
    if (wk.imgRun) return;
    var ids = [].map.call(document.querySelectorAll("#phpanel img[data-phid]"), function (im) {
      return im.getAttribute("data-phid");
    }).filter(function (id) {
      return PH_PID.test(id) && !wk.tried[id];
    });
    if (!ids.length) return;
    wk.imgRun = true;
    seq(ids, function (id) {
      wk.tried[id] = 1;
      return B.call("photoGet", { id: id }).then(function (r) {
        var d = r && r.photo && r.photo.data, im = document.querySelector('#phpanel img[data-phid="'
          + id + '"]');
        if (typeof d !== "string" || !/^data:image\/jpeg;base64,/.test(d)) return;
        wk.img[id] = d;
        if (im) {
          im.src = d;
          im.removeAttribute("data-phid");
        }
      }).catch(function () {});
    }).then(function () {
      wk.imgRun = false;
      phImgs();
    });
  }
  function phqPic(x) { // one waiting photo with its delete button
    return '<span class="rp-pic mem-phq"><img src="' + esc(x.data) + '" alt="รูปที่รอส่ง"><small><span class="pill">รอส่ง</span>'
      + (x.note ? " " + pv(x.note) : "") + (x.err ? ' <span class="mem-pherr">' + esc(x.err) + "</span>" : "")
      + '</small><button type="button" class="b line sm" data-ph="qdel" data-q="' + esc(x.q) + '">ลบ</button></span>';
  }
  function phPanel(k, j) {
    var sid = jobState(j) !== "local" && JOB_SID.test(String(j.sid || "")) ? j.sid : "", list = sid
      ? wk.ph[sid] : [],
      pend = wk.pend && wk.pend.k === k ? wk.pend : null, perr = sid ? wk.pherr[sid] || "" : "";
    if (sid && !list && !wk.phBusy && !perr) setTimeout(function () {
      phLoad(sid);
    }, 0);
    var pics = phqMine().filter(function (x) { // only the photos of this account (group M review 2)
      return x.k === k;
    }).map(phqPic).concat((list || []).map(function (p) {
      var src = wk.img[p.id];
      return '<span class="rp-pic"><img ' + (src ? 'src="' + esc(src) + '"' : 'data-phid="' + esc(p.id)
        + '"')
        + ' alt="' + esc(p.note || "รูปหน้างาน") + '"><small>' + (p.note ? pv(p.note) + " · " : "")
        + esc(B.when(p.takenAt
          || p.created)) + '</small><button type="button" class="b line sm" data-ph="del" data-id="'
        + esc(p.id) + '">ลบ</button></span>';
    })).join("");
    return '<div class="mem-ph card pad" id="phpanel" role="region" aria-labelledby="phpanel-h"><h3 id="phpanel-h"><span>รูปหน้างาน</span> '
      + pv(k) + '</h3><form class="f" id="f-photo" data-k="' + esc(k) + '" novalidate><div class="rp-row"><label class="b line sm rp-add">ถ่ายรูป<input type="file" name="cam" accept="image/*" capture="environment"></label><label class="b line sm rp-add">เลือกรูปจากเครื่อง<input type="file" name="pic" accept="image/*"></label></div>'
      + (pend ? '<div class="rp-pics"><span class="rp-pic"><img src="' + esc(pend.data) + '" alt="รูปที่เลือก"><small>'
        + pend.w + " × " + pend.h + " · " + pend.kb
        + " KB</small></span></div>" : "")
      + '<div class="rp-two"><label>ข้อที่ตรวจ (ไม่บังคับ)<input type="text" name="pt" maxlength="20" autocomplete="off"></label><label>หมายเหตุ (ไม่บังคับ)<input type="text" name="note" maxlength="170" autocomplete="off"></label></div>'
      + '<p class="rp-row"><button class="b pri" type="submit">บันทึกรูป</button><button class="b line" type="button" data-ph="close">ปิด</button></p>'
      + '<p class="note">ระบบย่อรูปในเครื่องนี้ก่อนส่ง (ด้านยาวไม่เกิน 1,600 จุด) และตัดข้อมูลตำแหน่งในรูปออก · ไม่มีสัญญาณก็ถ่ายได้ รูปจะรอส่งเมื่อกลับมาออนไลน์ · รูปเก็บในบัญชี งานนี้จึงถูกเก็บในบัญชีด้วย</p></form>'
      + '<div class="rp-pics" id="phlist">' + (pics || (sid && !list ? "" : '<span class="note">ยังไม่มีรูปของงานนี้</span>'))
      + "</div>"
      + (perr ? '<p class="note" id="pherr" role="alert"><span class="mem-pherr">' + esc(perr)
        + '</span> <button class="b line sm" type="button" data-ph="reload" data-id="' + esc(sid)
        + '">โหลดรูปอีกครั้ง</button></p>' : sid && !list ? '<p class="note">กำลังโหลดรูป…</p>' : "")
      + "</div>";
  }
  function paneSaved() {
    if (me && !wk.loaded && !wk.busy) setTimeout(jobSync, 0);
    if (wk.open) setTimeout(phImgs, 0);
    var jl = jobList(), o = jobRead(), srv = wk.list || [], by = {}, have = {}, qn = {}, qa = phqMine(),
      nWait = qa.length, qt = wk.quota;
    // (group M review 2) waiting photos of this account whose job is no longer on this device (or is now another
    // account's job here): listed apart, never thrown away without the member's delete
    var lost = qa.filter(function (x) {
      return !o[x.k] || !jobMine(o[x.k]);
    }), lostBox = lost.length ? '<div class="card pad mem-phlost" id="phlost"><h3><span>รูปที่รอส่งของงานที่ไม่อยู่ในเครื่องนี้</span></h3><p class="note">รูปที่รู้ว่าเป็นของงานไหนในบัญชี จะส่งเข้างานนั้นเอง รูปที่ส่งไม่ได้ ลบได้ที่ปุ่ม ลบ</p><div class="rp-pics">'
      + lost.map(phqPic).join("") + "</div></div>" : "";
    srv.forEach(function (s) {
      by[s.id] = s;
    });
    qa.forEach(function (x) {
      qn[x.k] = (qn[x.k] || 0) + 1;
    });
    jl.forEach(function (j) {
      if (j.sid) have[j.sid] = 1;
      if (j.st === "wait") nWait++;
    });
    var only = srv.filter(function (s) {
      return !have[s.id];
    }), mb = function (n) {
      return (Math.round((+n || 0) / 104857.6) / 10).toLocaleString("th-TH");
    };
    var bar = '<div class="card pad mem-wkbar" id="wkbar"><p style="margin:0" role="status">' + (wk.busy
      ? "<span>กำลังตรวจงานกับบัญชี…</span>" : wk.err ? '<span class="mem-pherr">' + esc(wk.err) + "</span>" : nWait
      ? "<span>งานหรือรูปที่รอส่ง</span> <b>" + nWait + "</b>" : wk.loaded
      ? "<span>งานที่เลือกเก็บในบัญชีตรงกับในเครื่องนี้แล้ว</span>" : "") + "</p>"
      + (qt ? '<p class="note" style="margin:6px 0 0"><span>พื้นที่ในบัญชี</span> · <span>งาน</span> '
        + (+qt.jobs || 0)
        + "/" + (+qt.jobsMax || 0) + " · <span>รูป</span> " + (+qt.photos || 0) + "/" + (+qt.photosMax
          || 0) + " ("
        + mb(qt.photoBytes) + "/" + mb(qt.photoBytesMax) + " MB)</p>" : "")
      + '<p class="rp-row" style="margin:8px 0 0"><button class="b line sm" type="button" data-job="sync"'
      + (wk.busy
        ? " disabled" : "") + ">" + (nWait ? "ส่งตอนนี้" : "ตรวจกับบัญชีอีกครั้ง") + "</button></p></div>";
    var note = '<p class="note">งานในเครื่องเปิดได้แม้ไม่มีสัญญาณ ถ้าล้างข้อมูลเบราว์เซอร์ งานที่ยังไม่ได้เก็บในบัญชีจะหายไป · งานที่กด เก็บในบัญชี และรูปหน้างาน เก็บในพื้นที่ส่วนตัวของร้านบน Google Drive (ไม่แชร์สาธารณะ) สมาชิกคนอื่นเปิดไม่ได้ · ลบงานแล้วรูปของงานนั้นถูกลบด้วย · ลบบัญชีแล้วงานและรูปทั้งหมดถูกลบ</p>';
    if (!jl.length && !only.length) return '<section class="sec"><h2>งานที่บันทึก</h2>' + bar + lostBox
      + '<div class="card pad"><p style="margin:0">ยังไม่มีงานที่บันทึก</p><p class="note">กรอกข้อมูลงานในหน้าเอกสาร แล้วกดบันทึก งานจะแสดงที่นี่ · <a href="#docs">ไปที่เอกสารของฉัน</a></p></div>'
      + note + "</section>";
    var own = libOf();
    var rows = jl.map(function (j) {
      var x = j.sheet ? B.find(j.sheet) : null, dt = new Date(j.at), r = j.sheet ? B.rootOf(j.sheet) : "",
        mine = null, lb = JOB_LBL[j.st], s = j.sid ? by[j.sid] : null, n = (s ? +s.photos || 0 : 0)
        + (qn[j.k]
          || 0);
      // 7 Dec 2026 (SL-10 review): a bad saved date must not stop the page; an owned sheet opens in its own edition
      own.forEach(function (d) {
        if (r && B.rootOf(d.id) === r && (!mine || d.id === j.sheet)) mine = d;
      });
      return '<div class="mem-rcrow mem-job" data-st="' + j.st + '"><span><b>' + pv(j.k) + '</b> <span class="pill '
        + lb[1] + ' mem-jst">' + lb[0] + "</span><small>" + (x ? esc(B.code(x) + " " + x.title) + " · " : "")
        + (j.at && isFinite(dt.getTime()) ? "บันทึกเมื่อ " + esc(B.when(dt.toISOString())) : "")
        + (wk.jerr[j.k] && j.st === "wait" ? ' · <span class="mem-pherr">' + esc(wk.jerr[j.k]) + "</span>" : "")
        + '</small></span><span class="mem-act">'
        + (j.sheet ? '<a class="b line sm" href="' + esc(mine ? docHref(mine.id) : "doc.html?item="
          + encodeURIComponent(r))
          + '">เปิดหน้าเอกสาร</a>' : "")
        + (j.st === "local" ? '<button class="b line sm" type="button" data-job="acct" data-k="' + esc(j.k)
          + '">เก็บในบัญชี</button>' : "")
        + '<button class="b line sm" type="button" data-job="ph" data-k="' + esc(j.k) + '" aria-expanded="'
        + (wk.open
          === j.k) + '"><span>รูปหน้างาน</span>' + (n ? " <em>" + n + "</em>" : "") + "</button>"
        + '<button class="b line sm" type="button" data-job="del" data-k="' + esc(j.k) + '">ลบ</button></span></div>'
        + (wk.open === j.k ? phPanel(j.k, o[j.k] || {}) : "");
    }).join("") + only.map(function (s) {
      return '<div class="mem-rcrow mem-acct"><span><b>' + pv(s.name) + '</b> <span class="pill ok mem-jst">เก็บในบัญชีแล้ว</span><small>'
        + (s.item ? esc(s.item) + " · " : "") + "<span>แก้ล่าสุด</span> " + esc(B.when(s.updated))
        + ' · <span>ยังไม่อยู่ในเครื่องนี้</span></small></span><span class="mem-act"><button class="b line sm" type="button" data-job="pull" data-id="'
        + esc(s.id) + '">ดึงมาเครื่องนี้</button><button class="b line sm" type="button" data-job="adel" data-id="'
        + esc(s.id) + '">ลบ</button></span></div>';
    }).join("");
    return '<section class="sec"><h2>งานที่บันทึก</h2>' + bar + lostBox + '<div class="card mem-rc">'
      + rows
      + '</div><p class="note">เปิดหน้าเอกสาร แล้วเลือกงานจากช่อง "งานที่บันทึกไว้ในเครื่องนี้" แล้วกด เปิดงานนี้</p>'
      + '<p style="margin:10px 0 0"><button class="b line sm" type="button" data-job="export">บันทึกงานทั้งหมดเป็นไฟล์</button></p>'
      + note + "</section>";
  }
  function paneShop() {
    var n = B.cart ? B.cart.get().length : 0;
    return '<section class="sec"><h2>ซื้อฉบับมืออาชีพ</h2><div class="card pad" style="margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span style="flex:1;min-width:200px">เลือกดูรายละเอียดทีละใบ เลือกแบบสิทธิ์ แล้วชำระในหน้าชำระเงิน</span><a class="b line sm" href="sheets.html'
      + q + '">ดูร้านใบตรวจงาน</a>' + (n ? '<a class="b pri sm" href="checkout.html' + q + '">ชำระเงิน ('
        + n + " รายการในตะกร้า)</a>" : "") + "</div>" + shopBox() + "</section>";
  }
  /* 28 Nov 2026 (owner's order): report a problem in a document. Each document row has the button.
     The form asks only for the page, the item, what is wrong and what it should be, with up to 3 photos.
     The back end adds the purchase data itself (order, licence number, plan, edition used, purchase date),
     keeps the report as a record with a number and a status, and posts it in the shop chat with the photos. */
  // rpOpen = the document of the open form · rpOrd = the order whose card holds the form (orders tab), "" = documents tab
  var rpOpen = "", rpOrd = "", rpPics = [], rpBusy = false;
  var RP_PILL = { "แก้แล้ว": "ok", "ไม่ใช่ข้อผิดพลาด": "gray" };
  var RP_ID = /^[FT]-\d\d[A-Z]?(\.[A-Z]{2})?$/;
  function rpIdsOf(oid) { // the check sheets of one paid order that a buyer can report (not shop items of other sellers)
    var o = (me.orders || []).filter(function (x) {
      return x.id === oid;
    })[0];
    return o ? B.expand(o.items).filter(function (id, i, arr) {
      return RP_ID.test(id) && B.find(id) && arr.indexOf(id) === i;
    }) : [];
  }
  function rpName(id) {
    var x = B.find(id);
    return x ? esc(B.code(x)) + " <span>" + esc(x.title) + "</span>" : esc(id);
  }
  function rpSay(t) { // the page translates a whole text: the option text of a document is its code plus its title
    var tr = window.I18N_TR ? window.I18N_TR(t) : t;
    return tr || t;
  }
  function rpBtn(id) {
    return '<button class="b line sm" type="button" data-report="' + esc(id) + '" aria-expanded="' + (rpOpen === id)
      + '">แจ้งปัญหาในเอกสาร</button>';
  }
  function rpInfo(id) { // shown only; the back end reads the same data again from the orders
    var d = libOf().filter(function (x) {
      return x.id === id;
    })[0];
    if (!d) return "<span>คุณยังไม่ได้ซื้อใบนี้ ระบบบันทึกว่าแจ้งจากฉบับฟรีหรือหน้าตัวอย่าง</span>";
    // fixed words in their own span: the English page translates whole text nodes
    // the edition date shows in the back office only (owner, 28 Nov 2026): the back end adds it to the report itself
    return (d.lic ? "<span>เลขสิทธิ์</span> " + pv(d.lic) + " · " : "") + "<span>" + (d.plan === "updates"
      ? "แบบรับฉบับใหม่ตลอด" : "แบบฉบับนี้") + "</span>" + (d.buy ? " · <span>ซื้อวันที่</span> " + esc(dmy(d.buy)) : "");
  }
  function rpPicsHtml() {
    return rpPics.map(function (p, i) {
      return '<span class="rp-pic"><img src="' + p.data + '" alt="รูปที่ ' + (i + 1) + '"><button type="button" class="b line sm" data-rpx="'
        + i + '">เอาออก</button></span>';
    }).join("");
  }
  function rpForm(id, choices) { // choices = the documents of one order (orders tab): the buyer picks one
    var pick = choices && choices.length > 1 ? '<label>เอกสารที่ต้องการแจ้ง<select name="sheet">' + choices.map(function (c) {
      var x = B.find(c);
      return '<option value="' + esc(c) + '"' + (c === id ? " selected" : "") + ">" + esc(c + (x ? " "
        + rpSay(x.title) : ""))
        + "</option>";
    }).join("") + "</select></label>" : "";
    return '<form class="f card pad rp-form" id="f-report" data-id="' + esc(id) + '" novalidate><h3><span>แจ้งปัญหาในเอกสาร</span> <span class="rp-name">'
      + rpName(id) + '</span></h3>' + pick + '<p class="note"><span>ระบบแนบข้อมูลการซื้อให้เอง:</span> <span class="rp-info">'
      + rpInfo(id)
      + '</span></p><div class="rp-two"><label>หน้าที่<input type="text" name="page" maxlength="20" inputmode="numeric" autocomplete="off"></label><label>ข้อที่ หรือหัวข้อ<input type="text" name="item" maxlength="40" autocomplete="off"></label></div>'
      + '<label>สิ่งที่ผิดหรือไม่ชัด (ต้องกรอก)<textarea name="what" rows="3" maxlength="1000" required></textarea></label>'
      + '<label>ที่ควรเป็น และแหล่งอ้างอิง (ถ้าทราบ)<textarea name="should" rows="2" maxlength="1000"></textarea></label>'
      + '<div class="rp-row"><label class="b line sm rp-add">เพิ่มรูป<input type="file" name="pic" accept="image/jpeg,image/png,image/gif,image/webp" multiple></label><span class="note">ไม่เกิน 3 รูป เช่น รูปหน้าที่ผิด</span></div><div class="rp-pics" id="rppics">'
      + rpPicsHtml() + '</div><p class="rp-row"><button class="b pri" type="submit">ส่งเรื่อง</button><button class="b line" type="button" data-rpx="close">ปิด</button></p><p class="note">ร้านตอบในห้องแชตและทางอีเมล ภายใน 2 วันทำการ · อย่าพิมพ์รหัสผ่านหรือเลขบัตรในแบบนี้</p></form>';
  }
  function rpList() {
    var L = me.reports || [];
    if (!L.length) return "";
    return '<section class="sec"><h2>เรื่องที่คุณแจ้ง</h2><div class="rp-list">' + L.map(function (r) {
      var x = B.find(r.sheet);
      return '<div class="card pad"><div class="rp-head"><b>' + esc(r.id) + '</b><span class="pill '
        + (RP_PILL[r.status]
          || "") + '">' + esc(r.status) + "</span></div><small>" + (x ? esc(B.code(x)) + " <span>" + esc(x.title)
            + "</span>" : esc(r.sheet)) + (r.page ? " · <span>หน้าที่</span> " + pv(r.page) : "") + (r.item
              ? " · <span>ข้อที่</span> " + pv(r.item) : "")
        + " · <span>แจ้งเมื่อ</span> " + esc(B.when(r.at)) + '</small><p class="rp-what">' + pv(r.what)
        + "</p>"
        + (r.answer ? '<p class="note"><span>ร้านตอบ:</span> ' + pv(r.answer) + "</p>" : "") + (r.fixed
          ? '<p class="note"><span>แก้ในระบบแล้ว เปิดเอกสารของคุณได้เลย ไม่มีค่าใช้จ่าย</span></p>' : "")
        + "</div>";
    }).join("") + "</div></section>";
  }
  function rpAdd(files) { // photos only · each photo goes through the same check and resize as a chat photo
    var room = Math.max(0, 3 - rpPics.length), list = [].slice.call(files || [], 0, room), drawPics = function () {
      var pe = $("rppics");
      if (pe) pe.innerHTML = rpPicsHtml();
    };
    if ((files || []).length > room) say("แนบได้ไม่เกิน 3 รูป", true);
    return list.reduce(function (p, file) {
      return p.then(function () {
        if (!/\.(jpe?g|png|gif|webp)$/i.test(file.name || "")) throw new Error("แนบได้เฉพาะรูป JPG PNG GIF WEBP");
        return chatPick(file).then(function (d) {
          if (d.kind !== "image") throw new Error("แนบได้เฉพาะรูป JPG PNG GIF WEBP");
          if (rpPics.length < 3) rpPics.push(d);
        });
      });
    }, Promise.resolve()).then(drawPics).catch(function (er) {
      drawPics();
      say(er.message, true);
    });
  }
  function rpSend(f) {
    var what = String(f.elements.what.value || "").trim();
    if (what.length < 5) {
      say("บอกสิ่งที่ผิดอย่างน้อย 5 ตัวอักษร", true);
      f.elements.what.focus();
      return;
    }
    if (rpBusy || busy) return;
    var btn = f.querySelector("button[type=submit]");
    rpBusy = true;
    btn.disabled = true;
    btn.textContent = rpPics.length ? "กำลังส่งรูป…" : "กำลังส่ง…";
    B.call("report", {
      sheet: f.dataset.id,
      page: f.elements.page.value,
      item: f.elements.item.value,
      what: what,
      should: f.elements.should.value,
      files: rpPics.map(function (p) {
        return { name: p.name, data: p.data };
      })
    }).then(function (r) {
      var fromOrd = rpOrd;
      rpBusy = false;
      rpOpen = "";
      rpOrd = "";
      rpPics = [];
      if (r && r.reports) me.reports = r.reports;
      chat = null; // the chat has the new report message: load it again when the chat opens
      paint();
      say(fromOrd ? "ส่งเรื่องแล้ว ร้านจะตอบในห้องแชตและทางอีเมล ดูสถานะได้ที่เมนู เอกสารของฉัน"
        : "ส่งเรื่องแล้ว ร้านจะตอบในห้องแชตและทางอีเมล ดูสถานะได้ที่ เรื่องที่คุณแจ้ง");
      var li = fromOrd ? document.querySelector('[data-rpord="' + fromOrd + '"]') : document.querySelector(".rp-list");
      if (li) li.scrollIntoView({ block: "nearest" });
    }).catch(function (e) {
      rpBusy = false;
      btn.disabled = false;
      btn.textContent = "ส่งเรื่อง";
      say((e && e.message) || "ส่งเรื่องไม่สำเร็จ", true);
    });
  }
  function paneAsk() {
    return '<section class="sec" id="askbox"><h2>ห้องแชตกับร้าน</h2>' + askBox() + "</section>";
  }
  // ลิงก์ Google Maps จากพิกัดหรือลิงก์ที่บันทึกไว้ · ไม่มีหมุด = เปิดแผนที่เปล่าให้ค้นหาแล้วคัดลอกลิงก์
  function mapLink(v) {
    var s = String(v || "").trim();
    if (/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(s)) return "https://www.google.com/maps/search/?api=1&query="
      + encodeURIComponent(s);
    if (/^https:\/\//.test(s)) return s;
    return "https://www.google.com/maps";
  }
  function provOptions(sel) {
    return '<option value="">เลือกจังหวัด</option>' + PROVINCES.map(function (p) {
      return "<option" + (p === sel ? " selected" : "") + ">" + esc(p) + "</option>";
    }).join("");
  }
  /* 7 Dec 2026 (SL-10): the account settings are 3 pages now (profile, address and receipt details, notifications),
     so the form parts are built here once and each page takes its own parts */
  function profileParts() {
    var m = me.member, a = m.addr || {}, t = m.tax || {}, pr = m.prefs || { newEdition: true, news: false },
      cur = String(m.avatar || "");
    var thai = (a.country || "ไทย") === "ไทย";
    if (!full()) return {
      basic: '<section class="sec"><h2>ข้อมูลพื้นฐาน</h2><form class="f card pad" id="f-basic" novalidate><label>ชื่อที่ใช้เรียก<input type="text" name="name" maxlength="60" autocomplete="nickname" value="'
        + esc(m.name) + '" required></label>' + (m.email ? '<label>อีเมล<input type="email" value="'
          + esc(m.email) + '" readonly aria-readonly="true"></label>' : '<label>อีเมลสำหรับรับไฟล์และการแจ้งเตือน (ต้องใส่ก่อนสั่งซื้อ)<input type="email" name="email" maxlength="120" inputmode="email" autocomplete="email" required></label>')
        + '<label>LINE ID (ไม่บังคับ)<input type="text" name="line" maxlength="40" autocomplete="off" value="'
        + esc(m.line) + '"></label><button class="b pri" type="submit">บันทึกข้อมูล</button></form></section>'
    }; // 21 Nov 2026: no "coming soon" note for customers
    var avGrid = AV.map(function (x) {
      return '<label class="avpick"><input type="radio" name="av" value="a:' + x[0] + '"' + (cur === "a:"
        + x[0] ? " checked" : "") + '><img src="img/avatar/' + x[0] + '.jpg" alt="" loading="lazy"><span>'
        + esc(x[1]) + "</span></label>";
    }).join("");
    var parts = {};
    parts.avatar = '<section class="sec"><h2>รูปโปรไฟล์</h2><form class="f card pad" id="f-avatar" novalidate><div class="avnow">'
      + avatarHtml(avDraft ? { avatar: "photo", avatarSrc: avDraft, name: m.name } : m, "xl") + '<div><p style="margin:0">เลือกตัวละครจากแก๊งสัตว์ หรืออัปโหลดรูปของคุณ (ระบบตัดเป็นสี่เหลี่ยมจัตุรัสให้เอง)</p><label class="b line sm upl">อัปโหลดรูป<input type="file" name="photo" accept="image/jpeg,image/png" hidden></label>'
      + (cur ? ' <button type="button" class="linkbtn" data-avdel="1">ลบรูปโปรไฟล์</button>' : "")
      + '</div></div><div class="avgrid">' + avGrid + '</div><button class="b pri" type="submit">บันทึกรูปโปรไฟล์</button></form></section>';
    parts.basic = '<section class="sec"><h2>ข้อมูลพื้นฐาน</h2><form class="f card pad" id="f-basic" novalidate><div class="g2"><label>ชื่อที่ใช้เรียก<input type="text" name="name" maxlength="60" autocomplete="nickname" value="'
      + esc(m.name) + '" required></label>' +
      (m.email ? '<label>อีเมล<input type="email" value="' + esc(m.email) + '" readonly aria-readonly="true"></label>' : '<label>อีเมลสำหรับรับไฟล์และการแจ้งเตือน (ต้องใส่ก่อนสั่งซื้อ)<input type="email" name="email" maxlength="120" inputmode="email" autocomplete="email" required></label>')
      +
      '<label>เบอร์โทรศัพท์ (ไม่บังคับ)<input type="tel" name="phone" maxlength="16" inputmode="tel" autocomplete="tel" placeholder="08x-xxx-xxxx" data-phone="1" value="'
      + esc(fmtPhone(m.phone)) + '"></label><label>LINE ID (ไม่บังคับ)<input type="text" name="line" maxlength="40" autocomplete="off" value="'
      + esc(m.line) + '"></label><label>อาชีพ (ไม่บังคับ)<input type="text" name="occ" maxlength="60" list="occs" autocomplete="organization-title" value="'
      + esc(m.occ || "") + '"><datalist id="occs"><option value="เจ้าของบ้าน"><option value="ผู้รับเหมา"><option value="ช่างและหัวหน้าช่าง"><option value="ผู้ควบคุมงาน"><option value="วิศวกร"><option value="สถาปนิก"><option value="ผู้จัดการโครงการ"><option value="เจ้าของโรงงานหรือฝ่ายอาคาร"><option value="นิสิตนักศึกษา"></datalist></label><label>ตำแหน่งงาน (ไม่บังคับ)<input type="text" name="pos" maxlength="60" autocomplete="organization-title" value="'
      + esc(m.pos || "") + '"></label><label>บริษัทหรือหน่วยงาน (ไม่บังคับ)<input type="text" name="org" maxlength="100" autocomplete="organization" value="'
      + esc(m.org || "") + '"></label></div><p class="note" style="margin:0">อาชีพ ตำแหน่ง และหน่วยงานช่วยให้ร้านทำเอกสารที่ตรงกับงานของคุณมากขึ้น ไม่กรอกก็ใช้งานได้ครบ</p>'
      + (m.email ? '<p class="note" style="margin:0">เปลี่ยนอีเมลของบัญชี: กดปุ่ม ถามร้าน ด้านบน (เพื่อความปลอดภัย ร้านยืนยันตัวตนก่อนเปลี่ยน)</p>' : "")
      + '<button class="b pri" type="submit">บันทึกข้อมูลพื้นฐาน</button></form></section>';
    parts.addr = '<section class="sec"><h2>ที่อยู่จัดส่ง <small class="opt">ไม่บังคับ · ใช้กับสินค้าที่ต้องส่งของในอนาคต</small></h2><form class="f card pad" id="f-addr" novalidate><div class="g2"><label>ประเทศ<select name="country" data-country="1"><option'
      + (thai ? " selected" : "") + '>ไทย</option><option value="ต่างประเทศ"' + (!thai ? " selected" : "")
      + '>ต่างประเทศ</option></select></label>' + (thai ? "<span></span>" : '<label>ชื่อประเทศ (Country)<select name="ctry" data-country-name="1" autocomplete="shipping country-name">'
        + (function (now) {
          var R = window.REGION, ui = "th";
          try {
            ui = localStorage.getItem("build_lang") || "th";
          } catch (e) {} var rows = R && R.all ? R.all().filter(function (k) {
            return k !== "TH";
          }).map(function (k) {
            return [R.regionName(k, "en"), R.regionName(k, ui), k];
          }) : [];
          var has = rows.some(function (x) {
            return x[0] === now;
          });
          return '<option value="">เลือกประเทศ</option>' + (now && !has ? '<option value="' + esc(now)
            + '" selected>' + esc(now) + "</option>" : "") + rows.map(function (x) {
              return '<option value="' + esc(x[0]) + '" data-lc="' + x[2] + '" data-noi18n="1"' + (x[0] === now
                ? " selected" : "") + ">" + esc(x[1]) + "</option>";
            }).join("");
        })(a.country && a.country !== "ต่างประเทศ" ? a.country : "") + '</select></label>') +
      '<label>ชื่อผู้รับ<input type="text" name="name" maxlength="80" autocomplete="shipping name" value="'
      + esc(a.name || "") + '"></label><label>เบอร์โทรผู้รับ<input type="tel" name="phone" maxlength="16" inputmode="tel" autocomplete="shipping tel" data-phone="1" value="'
      + esc(fmtPhone(a.phone)) + '"></label></div>' +
      '<label>' + (thai ? "บ้านเลขที่ อาคาร หมู่บ้าน ซอย ถนน" : "ที่อยู่ (Street address)") + '<input type="text" name="line1" maxlength="200" autocomplete="shipping address-line1" value="'
      + esc(a.line1 || "") + '"></label><div class="g2">' +
      '<label>' + (thai ? "ตำบล / แขวง" : "ย่าน (District, ไม่บังคับ)") + '<input type="text" name="sub" maxlength="60" autocomplete="shipping address-level3" value="'
      + esc(a.sub || "") + '"></label><label>' + (thai ? "อำเภอ / เขต" : "เมือง (City)") + '<input type="text" name="dist" maxlength="60" autocomplete="shipping address-level2" value="'
      + esc(a.dist || "") + '"></label>' +
      '<label>' + (thai ? "จังหวัด" : "รัฐหรือจังหวัด (State / Province)") + (thai ? '<select name="prov" autocomplete="shipping address-level1">'
        + provOptions(a.prov) + "</select>" : '<input type="text" name="prov" maxlength="60" autocomplete="shipping address-level1" value="'
        + esc(a.prov || "") + '">') + '</label><label>รหัสไปรษณีย์<input type="text" name="zip" maxlength="10" inputmode="'
      + (thai ? "numeric" : "text") + '" autocomplete="shipping postal-code" value="' + esc(a.zip
        || "") + '"></label></div>' +
      '<label>หมุดบน Google Maps (ไม่บังคับ · ช่วยให้ขนส่งหาง่าย)<input type="text" name="map" maxlength="300" inputmode="url" placeholder="วางลิงก์จาก Google Maps หรือกดปุ่มใช้ตำแหน่งปัจจุบัน" value="'
      + esc(a.map || "") + '"></label><p class="note" style="margin:0"><button type="button" class="linkbtn" data-geo="1">ใช้ตำแหน่งปัจจุบันของเครื่องนี้</button> · <a href="'
      + esc(mapLink(a.map)) + '" target="_blank" rel="noopener" id="maplink">เปิด Google Maps</a></p>'
      +
      '<label>หมายเหตุถึงผู้ส่ง (ไม่บังคับ)<input type="text" name="note" maxlength="150" value="'
      + esc(a.note || "") + '"></label><p class="note" style="margin:0"><button type="button" class="linkbtn" data-fill="addr">ใช้ชื่อและเบอร์จากข้อมูลพื้นฐาน</button></p><div class="sum" style="margin:0"><button class="b pri" type="submit">บันทึกที่อยู่</button>'
      + (m.addr ? '<button class="b line sm" type="button" data-clear="addr">ลบที่อยู่</button>' : "")
      + "</div></form></section>";
    parts.tax = '<section class="sec"><h2>ข้อมูลออกใบเสร็จ <small class="opt">ไม่บังคับ · แสดงในใบเสร็จรับเงินของคำสั่งซื้อที่ชำระหลังจากบันทึก</small></h2><form class="f card pad" id="f-tax" novalidate><div class="chips" role="radiogroup"><label class="ck"><input type="radio" name="type" value="person"'
      + (t.type !== "company" ? " checked" : "") + '><span>บุคคลธรรมดา</span></label><label class="ck"><input type="radio" name="type" value="company"'
      + (t.type === "company" ? " checked" : "") + '><span>นิติบุคคล (บริษัท ห้าง หน่วยงาน)</span></label></div><div class="g2">'
      +
      '<label>ชื่อ' + (t.type === "company" ? "บริษัทหรือหน่วยงาน" : "ผู้ซื้อ") + '<input type="text" name="name" maxlength="120" autocomplete="organization" value="'
      + esc(t.name || "") + '"></label><label>เลขประจำตัวผู้เสียภาษี 13 หลัก' + (t.type === "company"
        ? "" : " (ไม่บังคับ)") + '<input type="text" name="taxid" maxlength="17" inputmode="numeric" data-taxid="1" value="'
      + esc(fmtTax(t.id)) + '"><small class="hint" id="taxhint"></small></label>' +
      (t.type === "company" ? '<label>สาขา<input type="text" name="branch" maxlength="40" placeholder="สำนักงานใหญ่ หรือ สาขาที่ 00001" value="'
        + esc(t.branch || "") + '"></label><span></span>' : "") + '</div><label>ที่อยู่สำหรับออกเอกสาร<textarea name="addr" rows="3" maxlength="300">'
      + esc(t.addr || "") + '</textarea></label><p class="note" style="margin:0"><button type="button" class="linkbtn" data-fill="tax">ใช้ที่อยู่จัดส่ง</button> · ร้านยังไม่ได้จดภาษีมูลค่าเพิ่ม เอกสารที่ออกจึงเป็นใบเสร็จรับเงิน ไม่ใช่ใบกำกับภาษี</p><div class="sum" style="margin:0"><button class="b pri" type="submit">บันทึกข้อมูลออกใบเสร็จ</button>'
      + (m.tax ? '<button class="b line sm" type="button" data-clear="tax">ลบข้อมูลนี้</button>' : "")
      + "</div></form></section>";
    parts.prefs = '<section class="sec"><h2>การแจ้งเตือนทางอีเมล</h2><form class="f card pad" id="f-prefs" novalidate><label class="ck"><input type="checkbox" name="newEdition"'
      + (pr.newEdition !== false ? " checked" : "") + '><span>แจ้งเมื่อเอกสารที่ฉันซื้อมีฉบับใหม่ (แนะนำ)</span></label><label class="ck"><input type="checkbox" name="news"'
      + (pr.news ? " checked" : "") + '><span>ข่าวคลิปใหม่ เอกสารใหม่ และโปรโมชัน (ไม่เกินเดือนละ 2 ฉบับ)</span></label>'
      // 11 Dec 2026 (07a wave 3, group M, owner D18): pay reminders (remind) and the cart reminder (cart, only the answer is kept)
      + '<label class="ck"><input type="checkbox" name="remind"' + (pr.remind !== false ? " checked" : "")
      + '><span>เตือนเมื่อคำสั่งซื้อยังไม่ได้ชำระ (1 ครั้งหลัง 1 วัน ถ้ารับข่าวด้วย เตือนอีก 1 ครั้งหลัง 3 วัน)</span></label><label class="ck"><input type="checkbox" name="cart"'
      + (pr.cart === true ? " checked" : "") + '><span>เตือนเมื่อมีรายการค้างในตะกร้า</span></label><p class="note" style="margin:0">การเตือนรายการค้างในตะกร้ายังไม่เปิดใช้ ตอนนี้ร้านเก็บเฉพาะคำตอบของคุณ · ทุกอีเมลเตือนมีลิงก์เลิกรับในคลิกเดียว · อีเมลเรื่องคำสั่งซื้อและความปลอดภัยของบัญชีส่งเสมอ ยกเว้นการเตือนชำระที่ปิดได้ด้านบน</p><button class="b line" type="submit">บันทึกการแจ้งเตือน</button></form></section>';
    return parts;
  }
  function paneProfile() {
    var p = profileParts();
    return (p.avatar || "") + p.basic + refBox();
  }
  /* 11 Dec 2026 (07a wave 3, group M, FIX-S17): the member's invite code from the back end (me.ref, made on the first
     view). The link opens the sheet shop with ?ref= (cart.js keeps it in that tab until checkout puts it in the code
     box). The back end checks every rule (first order only, minimum, no own code) and makes the reward code. */
  function refBox() {
    var r = me && me.ref;
    if (!r || !/^[A-Z0-9_-]{3,24}$/.test(String(r.code || ""))) return "";
    var link = location.origin + location.pathname.replace(/[^\/]*$/, "") + "sheets.html?ref=" + encodeURIComponent(r.code);
    return '<section class="sec" id="invite"><h2>ชวนเพื่อน</h2><div class="card pad"><p style="margin:0"><span>เพื่อนที่ใช้โค้ดของคุณกับคำสั่งซื้อแรกได้ส่วนลด</span> '
      + (+r.off || 0) + "% <span>เมื่อยอดสั่งซื้อตั้งแต่</span> " + (B.dispCur() === "THB" ? B.thb(+r.min
        || 0) : B.baht(+r.min || 0)) + " · <span>เมื่อเพื่อนชำระแล้วและผ่านไป</span> "
      + (+r.days || 0) + " <span>วันโดยไม่ขอคืนเงิน คุณได้โค้ดส่วนลด</span> " + (+r.reward || 0)
      + '% <span>ใช้ได้ 1 ครั้ง ภายใน 365 วัน ส่งให้ทางอีเมล</span></p><dl class="mem-ref"><dt>โค้ดของคุณ</dt><dd><b data-noi18n="1" id="refcode">'
      + esc(r.code) + "</b>" + copyBtn(r.code, "คัดลอกโค้ด") + '</dd><dt>ลิงก์ชวนเพื่อน</dt><dd><span data-noi18n="1" class="mem-reflink">'
      + esc(link) + "</span>" + copyBtn(link, "คัดลอกลิงก์")
      + '</dd></dl><p class="note" style="margin:0">ใช้โค้ดของตัวเองไม่ได้ · ใช้ได้กับคำสั่งซื้อแรกของบัญชีเพื่อนเท่านั้น · ถ้าเพื่อนขอคืนเงินก่อนครบกำหนด คุณจะไม่ได้โค้ด</p></div></section>';
  }
  function paneAddress() {
    var p = profileParts();
    return (p.addr || "") + (p.tax || "");
  }
  function paneNotify() {
    return profileParts().prefs || "";
  }
  function paneSecurity() {
    var m = me.member, L = m.linked || {}, has = PLIST.filter(function (p) {
      return L[p];
    }), can = PLIST.filter(function (p) {
      return ON[p] && !L[p];
    }), social = m.via && m.via !== "email";
    return '<section class="sec"><h2>บัญชีที่เชื่อมไว้</h2><div class="card pad"><div class="links">'
      + (has.length ? has.map(function (p) {
        return '<span class="pill ok">' + PROV[p] + "</span>";
      }).join("") : '<span class="note" style="margin:0">ยังไม่ได้เชื่อม</span>') + "</div>" +
      (can.length ? '<p class="note" style="margin:10px 0 6px">เชื่อมไว้แล้วเข้าสู่ระบบด้วยปุ่มนั้นได้ทันที บัญชีเดิมและไฟล์ที่ซื้อยังอยู่ครบ</p>'
        + socButtons("link", can) : "") + "</div></section>" +
      '<section class="sec"><h2>' + (social ? "ตั้งหรือเปลี่ยนรหัสผ่าน" : "เปลี่ยนรหัสผ่าน") + '</h2><div class="card pad">'
      + (social ? '<p style="margin:0">บัญชีนี้สมัครด้วย ' + esc(PROV[m.via] || m.via) + ' · ถ้าอยากเข้าด้วยอีเมลและรหัสผ่านด้วย ให้ออกจากระบบ แล้วกด ลืมรหัสผ่าน ที่หน้าเข้าสู่ระบบ</p>' : '<form class="f" id="f-pass" novalidate>'
        + pwField("pass", "รหัสผ่านเดิม", "current-password", false) + pwField("newPass",
          "รหัสผ่านใหม่", "new-password", true) + pwField("newPass2",
            "ยืนยันรหัสผ่านใหม่ (พิมพ์ซ้ำ)", "new-password", false) + '<button class="b line" type="submit">บันทึกรหัสผ่านใหม่</button></form>')
      + "</div></section>" +
      '<section class="sec"><h2>อุปกรณ์และข้อมูลของฉัน</h2><div class="card pad">' + (full() ? '<div class="rowbtn"><button class="b line sm" type="button" data-outall="1">ออกจากระบบทุกเครื่อง</button><span class="note" style="margin:0">ใช้เมื่อลืมออกจากระบบที่เครื่องอื่น หรือสงสัยว่ามีคนอื่นใช้บัญชี</span></div><div class="rowbtn"><button class="b line sm" type="button" data-export="1">ดาวน์โหลดข้อมูลของฉัน</button><span class="note" style="margin:0">ไฟล์ JSON ของข้อมูลบัญชี คำสั่งซื้อ คำถาม และประวัติดาวน์โหลด (สิทธิ์ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล)</span></div>' : "")
      + '<div class="rowbtn"><button class="b line sm danger" type="button" data-erase="1">ลบบัญชีของฉัน</button><span class="note" style="margin:0">ลบบัญชีและข้อมูลส่วนตัวทั้งหมด รวมสิทธิ์ดาวน์โหลดไฟล์ที่ซื้อไว้ · คำสั่งซื้อที่ชำระแล้วเก็บเป็นหลักฐานการขายโดยไม่มีข้อมูลติดต่อ</span></div></div></section>';
  }
  // 22 Nov 2026 (owner: no real-time slip check visible): while an order waits for the automatic slip check, ask the back end
  // again every 20 s (up to 30 times, only while this tab is visible) and repaint when a status changes. A failed call keeps
  // the member signed in (refresh() would sign out on any error).
  var slipTimer = 0, slipTries = 0;
  function slipWaiting() {
    return !!(me && me.pay && me.pay.slipAuto) && (me.orders || []).some(function (o) {
      return o.status === ST.check && o.slipAt && Date.now() - new Date(o.slipAt).getTime() < 90 * 60000;
    });
  }
  function slipWatch() {
    clearTimeout(slipTimer);
    if (!slipWaiting()) {
      slipTries = 0;
      return;
    }
    if (slipTries >= 30) return;
    slipTimer = setTimeout(function () {
      if (document.hidden || !me) return slipWatch();
      slipTries++;
      var before = (me.orders || []).map(function (o) {
        return o.id + ":" + o.status;
      }).join(",");
      B.call("me").then(function (r) {
        var after = (r.orders || []).map(function (o) {
          return o.id + ":" + o.status;
        }).join(",");
        me = r;
        if (after !== before) {
          paint();
          var paid = (r.orders || []).some(function (o) {
            return o.status === ST.paid && before.indexOf(o.id + ":" + ST.check) >= 0;
          });
          say(paid ? "ตรวจสลิปผ่านแล้ว ดาวน์โหลดไฟล์ได้เลย" : "ตรวจสลิปเสร็จแล้ว ดูผลในคำสั่งซื้อ",
            !paid);
        } else slipWatch();
      }).catch(function () {
        slipWatch();
      });
    }, 20000);
  }
  /* ---------- ข้อมูลที่พิมพ์ค้างไว้ไม่หายเมื่อหน้าวาดใหม่ (25 พ.ย. 2026) ----------
     หน้าวาดใหม่เมื่อบันทึกฟอร์มหนึ่ง หรือเมื่อระบบดึงสถานะคำสั่งซื้อทุก 20 วินาที
     เก็บช่องที่ผู้ใช้แก้แล้วยังไม่บันทึก แล้วใส่คืนหลังวาดใหม่ · ฟอร์มที่บันทึกสำเร็จแสดงค่าจากหลังบ้าน
     ไม่เก็บรหัสผ่าน ไฟล์ ช่องอ่านอย่างเดียว เลขบัญชีรับเงิน และห้องแชต (มีร่างของตัวเอง)
     เก็บในหน่วยความจำของหน้าเท่านั้น ไม่เขียนลงเครื่อง */
  // draftMap จำร่างไว้แม้ช่องนั้นหายไปชั่วคราวในรอบวาดหนึ่ง (เช่น ช่องชื่อประเทศเมื่อฟอร์มวาดซ้อนกัน)
  var paintedTab = "", touched = {}, draftMap = {}, skipForm = "", NOKEEP = /^(f-sellpay|f-chat|f-sellmonth|f-docq)$/; // 7 Dec 2026 (SL-10): the month filter and the search keep no draft
  function fKey(e) {
    var f = e.form;
    if (!f || !f.id || !e.name || NOKEEP.test(f.id)) return "";
    return f.id + "|" + e.name + (e.type === "radio" || e.type === "checkbox" ? "|" + e.value : "");
  }
  function draftsDrop(formId) { // เรียกเมื่อบันทึกฟอร์มสำเร็จ
    for (var k in touched) if (k.indexOf(formId + "|") === 0) delete touched[k];
    for (var j in draftMap) if (j.indexOf(formId + "|") === 0) delete draftMap[j];
    skipForm = formId;
  }
  ["input", "change"].forEach(function (t) {
    document.addEventListener(t, function (ev) {
      var e = ev.target, p = $("pane"), k = e && e.form && p && p.contains(e) ? fKey(e) : "";
      if (!k) return;
      if (e.type === "radio") { // ทั้งกลุ่มเปลี่ยนพร้อมกัน
        [].forEach.call(e.form.querySelectorAll("input[type=radio]"), function (r) {
          if (r.name === e.name) touched[fKey(r)] = 1;
        });
      } else touched[k] = 1;
    }, true);
  });
  function selDefault(s) {
    for (var i = 0; i < s.options.length; i++) if (s.options[i].defaultSelected) return s.options[i].value;
    return s.options.length ? s.options[0].value : "";
  }
  function draftsTake(root) {
    var out = { f: draftMap, a: null };
    if (!root) return out;
    [].forEach.call(root.querySelectorAll("input,select,textarea"), function (e) {
      var k = fKey(e);
      if (!k || e.readOnly || /^(password|file|hidden|submit|button)$/.test(e.type) || e.form.id === skipForm) return;
      if (e.type === "radio" || e.type === "checkbox") {
        if (touched[k] || e.checked !== e.defaultChecked) out.f[k] = { c: e.checked };
      } else if (touched[k] || e.value !== (e.tagName === "SELECT" ? selDefault(e) : e.defaultValue)) out.f[k] = { v: e.value };
    });
    var a = document.activeElement, ak = a && root.contains(a) ? fKey(a) : "";
    if (ak) out.a = { k: ak, s: a.selectionStart, e: a.selectionEnd };
    return out;
  }
  function draftsPut(root, kept) {
    if (!root) return;
    var redo = [];
    [].forEach.call(root.querySelectorAll("input,select,textarea"), function (e) {
      var k = fKey(e), o = k && kept.f[k];
      if (o) {
        if ("c" in o) e.checked = o.c;
        else if (e.tagName !== "SELECT" || [].some.call(e.options, function (x) {
          return x.value === o.v;
        })) e.value = o.v;
        // ช่องที่เปลี่ยนรูปฟอร์ม (ประเทศ · ประเภทผู้ออกใบเสร็จ) วาดฟอร์มตามค่าที่ใส่คืน
        var shape = (e.dataset && e.dataset.country) || (e.form.id === "f-tax" && e.name === "type");
        if (shape && ("c" in o ? e.checked && !e.defaultChecked : e.tagName === "SELECT" && e.value !== selDefault(e))) redo.push(e);
      }
      if (kept.a && k === kept.a.k && e.focus) {
        e.focus({ preventScroll: true });
        try {
          if (kept.a.s != null) e.setSelectionRange(kept.a.s, kept.a.e);
        } catch (x) {} // ช่องบางชนิดไม่มีตำแหน่งเคอร์เซอร์
      }
    });
    // ตัวฟัง change ของหน้า (ด้านล่าง) วาดฟอร์มใหม่ตามค่านี้ แล้วเรียก paint ที่ใส่ร่างคืนอีกรอบ
    // รอบนั้นค่าเริ่มต้นของฟอร์มเท่ากับค่าที่ใส่คืน จึงไม่วนซ้ำ
    if (redo[0]) redo[0].dispatchEvent(new Event("change", { bubbles: true }));
  }
  function paint() {
    if (!me || paintedTab !== tab) { // เปลี่ยนเมนูหรือออกจากระบบ: ล้างร่าง
      touched = {};
      draftMap = {};
    }
    var kept = me ? draftsTake($("pane")) : { f: {}, a: null };
    skipForm = "";
    paint0();
    paintedTab = me ? tab : "";
    if (me) draftsPut($("pane"), kept);
  }
  /* 7 Dec 2026 (SL-10 / plan 2.4): the menu of the account page. The 5 groups are a side rail on a wide screen and a
     row of tabs on a phone (page/member.css). A group with more than one page has its own sub-tabs (.acct-sub). */
  function subTabs(g) {
    return tabsShown().filter(function (t) {
      return t[2] === g && NOSUB.indexOf(t[0]) < 0;
    });
  }
  function memNav(badge) {
    var g = groupOf(tab);
    return '<nav class="acct-nav" aria-label="เมนูบัญชี">' + GROUPS.map(function (x) {
      var first = subTabs(x[0])[0], on = x[0] === g && tab !== "ask";
      return '<a href="#' + (first ? first[0] : x[0]) + '"' + (on ? ' aria-current="page"' : "") + ">"
        + navIcon(x[0])
        + "<span>" + x[1] + "</span>" + (badge[x[0]] ? "<em>" + badge[x[0]] + "</em>" : "") + "</a>";
    }).join("") + "</nav>";
  }
  function memSub() {
    var g = groupOf(tab), subs = subTabs(g), name = "";
    GROUPS.forEach(function (x) {
      if (x[0] === g) name = x[1];
    });
    if (tab === "ask" || subs.length < 2) return "";
    return '<nav class="acct-sub" aria-label="' + esc(name) + '">' + subs.map(function (t) {
      return '<a href="#' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : "") + ">" + t[1] + "</a>";
    }).join("") + "</nav>";
  }
  var PANES = {
    home: paneHome,
    docs: paneDocs,
    saved: paneSaved,
    free: paneFree,
    shop: paneShop,
    orders: paneOrders,
    receipts: paneReceipts,
    sell: paneSell,
    sales: paneSales,
    payout: panePayout,
    profile: paneProfile,
    address: paneAddress,
    notify: paneNotify,
    security: paneSecurity,
    ask: paneAsk
  };
  /* 24 Dec 2026: while the camera or the file window is open, a check with the account can draw this page again. The file
     input that the member used is then no longer in the page, its change event never reached #view, and the picture was
     lost with no message. Each file input reports its own file when it is not in the page any more. */
  function lostFiles() {
    [].forEach.call(document.querySelectorAll('#view input[type="file"]'), function (el) {
      el.addEventListener("change", function () {
        if (!$("view").contains(el)) viewChange({ target: el });
      });
    });
  }
  function paint0() {
    document.body.classList.toggle("on-chat", !!me && tab === "ask"); // ห้องแชต: ซ่อนปุ่มลอย (ผู้ช่วย ตะกร้า) ไม่ให้บังปุ่มส่ง
    document.body.classList.toggle("mem-in", !!me); // 7 Dec 2026 (SL-10): the wide layout with the side rail is for a signed-in member only
    if (!me) return authView();
    var m = me.member, c = counts();
    if (!tabsShown().some(function (t) {
      return t[0] === tab;
    })) tab = "home";
    var badge = {
      orders: c.todo,
      docs: c.newer
      }, unread = tab === "ask" ? 0 : +me.chatUnread || 0;
    $("view").innerHTML = '<div class="acct-head card pad">' + avatarHtml(m, "lg") + '<div class="who"><h1>สวัสดี '
      + pv(m.name) + '</h1><p class="note" style="margin:0">' + (m.email ? pv(m.email) : "ยังไม่มีอีเมล")
      + " · สมาชิกตั้งแต่ " + esc(B.when(m.created).replace(/,? \d\d:\d\d[^\u2069]*(\u2069?)$/, "$1"))
      + '</p></div><span class="mem-hbtn"><a class="b line sm mem-ask" href="#ask"' + (tab === "ask"
        ? ' aria-current="page"' : "") + ">ถามร้าน" + (unread ? "<em>" + unread + "</em>" : "")
      + '</a><button class="b line sm" type="button" data-out="1">ออกจากระบบ</button></span></div>'
      + '<div class="mem-grid">' + memNav(badge) + '<div class="mem-main">' + memSub() + '<div id="pane">'
      + PANES[tab]() + "</div></div></div>";
    lostFiles();
    [].forEach.call(document.querySelectorAll("img.qr"), function (im) {
      im.addEventListener("error", function () {
        im.parentNode.remove();
      });
    });
    [].forEach.call(document.querySelectorAll("img.av"), function (im) {
      im.addEventListener("error", function () {
        var s = document.createElement("span");
        s.className = im.className + " ini";
        s.textContent = (String(me.member.name || "?").trim()[0] || "?").toUpperCase();
        im.replaceWith(s);
      });
    });
    var cur = document.querySelector('.acct-nav a[aria-current]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "center" });
    slipWatch();
    total();
    gDraw();
    taxHint();
    if (tab === "ask") {
      var lg = $("chatlog");
      if (lg) lg.scrollTop = lg.scrollHeight;
      chatLoad();
      chatAuto();
    } else clearTimeout(chatTimer);
  }
  // ---------- ขายของฉัน (21 Nov 2026): ส่วนแบ่ง ยอดขาย ยอดถอนได้ บัญชีรับเงิน และรายการถอน · ตัวเลขทั้งหมดคำนวณที่หลังบ้าน ----------
  function money2(n) {
    return "฿" + (+n || 0).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function sellLoad(force) {
    if (sellBusy || (sellData && !force)) return;
    sellBusy = true;
    B.call("seller").then(function (r) {
      sellBusy = false;
      sellData = r;
      if (groupOf(tab) === "sell") paint(); // 7 Dec 2026 (SL-10): any of the 3 seller pages
    }).catch(function (e) {
      sellBusy = false;
      sellData = { error: (e && e.message) || "โหลดข้อมูลผู้ขายไม่สำเร็จ" };
      if (groupOf(tab) === "sell") paint();
    });
  }
  // 7 Dec 2026 (SL-10): the style of the seller pages moved to page/member.css (this page makes no style element now)
  /* 7 Dec 2026 (SL-09, bug B1): what a member with no consignment application sees. It says what selling here means,
     the 3 steps, and where to apply. The back end ties an application to the account by the member id or by the same
     e-mail (csOfMember), so the last line tells the member which e-mail to use; once an application exists, this tab
     shows its state in the list "ใบสมัครและส่วนแบ่ง". The steps follow market.html#sell. */
  function sellEmpty() {
    var em = me && me.member && me.member.email;
    return '<section class="sec"><h2>การฝากขายของฉัน</h2><div class="card pad"><p style="margin:0"><b>บัญชีนี้ยังไม่มีใบสมัครฝากขาย</b></p>'
      + '<p class="note">ฝากขาย คือ การนำโปรแกรม หนังสือ เทมเพลต หรือคอร์สที่คุณทำเองมาวางขายในร้าน ร้านรับชำระเงินและส่งมอบให้ผู้ซื้อ แล้วแบ่งรายได้ตามส่วนแบ่งที่ตกลงกัน</p>'
      + '<ol style="margin:10px 0;padding-left:22px;display:grid;gap:6px">' + [["ส่งใบสมัคร",
        "บอกสินค้า ราคาที่ต้องการ และลิงก์ตัวอย่าง"], ["ตกลงส่วนแบ่ง",
          "ร้านเสนอส่วนแบ่งทางอีเมลภายใน 3 วันทำการ คุณตอบรับหรือขอต่อรองได้ที่หน้านี้"], ["วางขายและรับเงิน",
            "ร้านตรวจสินค้าแล้ววางขายให้ คุณดูยอดขายและขอถอนเงินได้ที่หน้านี้"]].map(function (s) {
              return "<li><b>" + s[0] + "</b><br><span>" + s[1] + "</span></li>";
            }).join("") + '</ol><p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap"><a class="b pri" href="market.html'
      + q + '#apply">ส่งใบสมัครฝากขาย</a><a class="b line" href="market.html' + q
      + '#terms">อ่านเงื่อนไขฝากขาย</a></p><p class="note">ส่งใบสมัครแล้วแต่ยังไม่เห็นที่หน้านี้: ใบสมัครต้องใช้อีเมลเดียวกับบัญชีนี้ เมื่อร้านได้รับใบสมัคร สถานะของใบสมัครแสดงที่หน้านี้'
      + (em ? "<br>อีเมลของบัญชีนี้: " + pv(em) : "") + "</p></div></section>"; // whole sentences, so the English page can match them
  }
  /* 7 Dec 2026 (SL-10 / plan 2.4, D8): the seller area "ตลาด" has 3 pages: overview and applications (#sell), sales
     (#sales, month filter, totals, CSV of the member's own sales) and payouts (#payout). They share one load and the
     same loading, error and "no application" states. All figures come from the back end (action seller). */
  function sellGate() {
    var d = sellData;
    if (!d) {
      sellLoad();
      return '<section class="sec"><h2>การฝากขายของฉัน</h2><div class="card pad"><p style="margin:0">กำลังโหลดข้อมูลผู้ขาย…</p></div></section>';
    }
    if (d.error) return '<section class="sec"><h2>การฝากขายของฉัน</h2><div class="card pad"><p class="msg bad" style="margin:0">'
      + esc(d.error)
      + '</p><p><button class="b line sm" type="button" data-sell="reload">ลองใหม่</button></p></div></section>';
    return d.seller ? "" : sellEmpty();
  }
  function monthOf(at) { // the month of a sale in Thai time (UTC+7), e.g. "2026-12"
    var t = Date.parse(String(at || ""));
    return isNaN(t) ? "" : new Date(t + 7 * 3600e3).toISOString().slice(0, 7);
  }
  function dayTh(at) { // date and time in Thai time for the CSV file, e.g. "2026-12-07 14:05"
    var t = Date.parse(String(at || ""));
    return isNaN(t) ? String(at || "") : new Date(t + 7 * 3600e3).toISOString().slice(0, 16).replace("T",
      " ");
  }
  function uiLang() {
    try {
      return localStorage.getItem("build_lang") || "th";
    } catch (e) {
      return "th";
    }
  }
  function monthName(k) {
    var p = String(k).split("-");
    try {
      return new Date(Date.UTC(+p[0], +p[1] - 1, 15)).toLocaleDateString(uiLang() === "th" ? "th-TH" : "en-GB",
        {
          month: "long",
          year: "numeric",
          timeZone: "UTC"
          });
    } catch (e) {
      return String(k);
    }
  }
  function sellRows() { // the sales of the chosen month (all months when none is chosen)
    return ((sellData && sellData.sales) || []).filter(function (s) {
      return !sellMonth || monthOf(s.at) === sellMonth;
    });
  }
  function sellBal(d, act) { // act = the payout page: withdraw button and rules · the overview links there
    var R = d.rules || {}, b = d.balance || {}, P = d.pay, waits = (d.payouts || []).some(function (p) {
      return p.status === "รอโอน";
    });
    var canW = (+b.free || 0) >= (+R.min || 0) && P && !waits;
    return '<div class="card pad"><h3 style="margin:0 0 8px">ยอดเงิน</h3><dl class="sl-kv"><dt>ถอนได้ตอนนี้</dt><dd><b class="price">'
      + money2(b.free)
      + "</b></dd><dt>รอพ้นช่วงขอคืนเงิน (" + esc(R.hold) + " วัน)</dt><dd>" + money2(b.hold) + "</dd><dt>รอร้านโอน</dt><dd>"
      + money2(b.wait)
      + "</dd><dt>โอนแล้วทั้งหมด</dt><dd>" + money2(b.paid) + "</dd></dl>" + ((+b.free || 0) < 0 ? '<p class="msg bad">ยอดติดลบเพราะมีคำสั่งซื้อที่คืนเงินหลังร้านโอนแล้ว ยอดขายครั้งถัดไปหักส่วนนี้ก่อน</p>' : "")
      + (!act ? '<p class="note" style="margin:8px 0 0"><a href="#payout">ขอถอนเงินและตั้งบัญชีรับเงิน</a></p>' : '<p class="note">ถอนได้ครั้งละอย่างน้อย '
        + esc(B.thb(R.min)) + (+R.wht > 0 ? " · หักภาษี ณ ที่จ่าย " + esc(R.wht) + "%" : " · ร้านยังไม่หักภาษี ณ ที่จ่าย ผู้ขายยื่นภาษีของรายได้นี้เอง")
        + " · ร้านโอนภายใน 3 วันทำการ แล้วส่งอีเมลพร้อมเลขอ้างอิง</p>"
        + (canW ? '<button class="b pri" type="button" data-sell="withdraw">ขอถอน ' + money2(b.free)
          + "</button>"
          : '<p class="note" style="margin:0">' + (!P ? "ตั้งบัญชีรับเงินด้านล่างก่อนขอถอน" : waits
            ? "มีรายการถอนที่รอร้านโอนอยู่ 1 รายการ" : "ยอดถอนได้ยังไม่ถึงขั้นต่ำ")
          + "</p>")) + "</div>";
  }
  function paneSell() {
    var gate = sellGate();
    if (gate) return gate;
    var d = sellData, now = monthOf(new Date().toISOString()), mo = (d.sales || []).filter(function (s) {
      return monthOf(s.at) === now;
    }), mg = 0, ma = 0;
    mo.forEach(function (s) {
      mg += +s.gross || 0;
      ma += +s.amount || 0;
    });
    var apps = (d.apps || []).map(function (c) {
      var st = c.share != null ? '<span class="pill ok">ตกลงแล้ว ร้าน ' + c.share + "% · คุณ " + (100 - c.share)
        + "%</span>"
        : c.offer != null ? '<span class="pill">ร้านเสนอ ร้าน ' + c.offer + "% · คุณ " + (100 - c.offer)
        + "%</span>" : '<span class="pill gray">รอร้านเสนอส่วนแบ่ง</span>';
      var act = c.share == null && c.offer != null && c.status !== "ไม่รับ" ? '<div class="row" style="margin-top:8px"><button class="b pri sm" type="button" data-sell="accept" data-id="'
        + esc(c.id) + '" data-offer="' + esc(c.offer) + '">ตอบรับส่วนแบ่งนี้</button></div><form class="f" data-sellmsg="'
        + esc(c.id)
        + '" style="margin-top:8px"><label>ขอต่อรอง หรือถามร้าน<textarea name="msg" rows="2" maxlength="1000" placeholder="เช่น ขอส่วนแบ่งผู้ขาย 75% เพราะ…"></textarea></label><button class="b line sm" type="submit">ส่งข้อความถึงร้าน</button></form>'
        + '<p class="note">ตอบรับแล้ว ส่วนแบ่งล็อกตลอดอายุสินค้า ร้านและคุณเปลี่ยนไม่ได้</p>' : "";
      return '<div class="card pad"><p style="margin:0"><b>' + pv(c.title) + "</b> · " + esc(c.id) + " · "
        + esc(c.kind) + '</p><p class="note" style="margin:4px 0">สถานะ: '
        + esc(c.status) + "</p>" + (c.agreedAt ? '<p class="note" style="margin:0 0 4px">ตกลงเมื่อ <span data-noi18n="1">'
          + esc(B.when(c.agreedAt)) + "</span></p>" : "") + st
        + (c.note ? '<p class="note" style="white-space:pre-wrap">ข้อความจากร้าน: ' + pv(c.note) + "</p>" : "")
        + (c.sellerMsg ? '<p class="note" style="white-space:pre-wrap">ข้อความของคุณ: ' + pv(c.sellerMsg)
          + "</p>" : "") + act + "</div>";
    }).join("");
    var items = (d.items || []).length ? '<ul class="sl-mini">' + d.items.map(function (x) {
      return "<li><span>" + esc(x.id) + " " + pv(x.title) + "<small>" + (x.sale ? "วางขายอยู่" : "ยังไม่วางขาย")
        + "</small></span><b>" + esc(B.thb(x.price)) + "</b></li>";
    }).join("") + "</ul>" : '<p class="note" style="margin:0">ยังไม่มีสินค้าที่วางขาย · ร้านวางขายหลังตกลงส่วนแบ่งและตรวจสินค้าแล้ว</p>';
    var month = '<div class="card pad"><h3 style="margin:0 0 8px">เดือนนี้</h3><dl class="sl-kv"><dt>ยอดขาย</dt><dd>'
      + money2(mg) + "</dd><dt>ส่วนของคุณ</dt><dd>" + money2(ma) + '</dd></dl><p class="note" style="margin:8px 0 0"><a href="#sales">ดูยอดขายทุกเดือน</a></p></div>';
    return '<section class="sec"><h2>การฝากขายของฉัน</h2><div class="sl-grid">' + month + sellBal(d,
      false)
      + '<h3 class="sl-h">ใบสมัครและส่วนแบ่ง</h3>' + apps + '<div class="card pad"><h3 style="margin:0 0 8px">สินค้าของฉัน</h3>'
      + items + "</div></div></section>";
  }
  function paneSales() {
    var gate = sellGate();
    if (gate) return gate;
    var all = sellData.sales || [], months = all.map(function (s) {
      return monthOf(s.at);
    }).filter(function (k, i, a) {
      return k && a.indexOf(k) === i;
    });
    if (sellMonth && months.indexOf(sellMonth) < 0) sellMonth = "";
    var list = sellRows(), shown = list.slice(0, sellShow), g = 0, a = 0;
    list.forEach(function (s) {
      g += +s.gross || 0;
      a += +s.amount || 0;
    });
    var bar = '<form class="f sl-bar" id="f-sellmonth" novalidate><label>เดือน<select name="month" data-sellmonth="1"><option value="">ทุกเดือน</option>'
      + months.map(function (k) {
        return '<option value="' + esc(k) + '" data-noi18n="1"' + (k === sellMonth ? " selected" : "")
          + ">"
          + esc(monthName(k)) + "</option>";
      }).join("") + '</select></label><button class="b line sm" type="button" data-sell="csv"' + (list.length
        ? ""
        : " disabled") + ">ดาวน์โหลด CSV</button></form>";
    var table = list.length ? '<div class="sl-tw"><table class="sl-tbl"><thead><tr><th>วันที่</th><th>คำสั่งซื้อ</th><th>สินค้า</th><th>ยอดขาย</th><th>ส่วนของคุณ</th><th>ถอนได้</th></tr></thead><tbody>'
      + shown.map(function (s) {
        return "<tr><td>" + esc(B.when(s.at)) + "</td><td>" + esc(s.order) + "</td><td>" + esc(s.item)
          + "</td><td>" + money2(s.gross)
          + "</td><td>" + money2(s.amount) + "</td><td>" + (s.ready ? "พร้อม" : esc(B.when(s.availAt)))
          + "</td></tr>";
      }).join("") + '</tbody><tfoot><tr><th scope="row" colspan="3">รวมทั้งหมด</th><td>' + money2(g)
      + "</td><td>"
      + money2(a) + "</td><td></td></tr></tfoot></table></div>" + (list.length > shown.length
        ? '<p style="margin:10px 0 0"><button class="b line sm" type="button" data-sell="more">แสดงเพิ่ม</button></p>' : "")
      : '<p class="note" style="margin:0">' + (all.length ? "ไม่มียอดขายในเดือนนี้" : "ยังไม่มียอดขาย")
      + "</p>";
    return '<section class="sec"><h2>ยอดขาย</h2><div class="card pad">' + bar + table
      + '<p class="note">ส่วนของคุณ = ยอดขายหลังเฉลี่ยส่วนลด × (100 − ส่วนแบ่งร้าน)% · คำสั่งซื้อที่ยกเลิกหรือคืนเงินไม่นับ</p>'
      + '<p class="note" style="margin:0">ไฟล์ CSV มีเฉพาะยอดขายของคุณในเดือนที่เลือก</p>' + (all.length >= 200
        ? '<p class="note" style="margin:0">หน้านี้แสดงยอดขายล่าสุดไม่เกิน 200 รายการ</p>' : "") + "</div></section>";
  }
  // 7 Dec 2026 (SL-10): CSV of the member's own sales. A cell that starts like a formula gets a ' in front, so a
  // spreadsheet shows it as text. The file starts with a BOM, so Excel reads the Thai text.
  function csvCell(v) {
    var s = typeof v === "number" ? v.toFixed(2) : String(v == null ? "" : v);
    if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function salesCsv(list) {
    var head = uiLang() === "th" ? ["วันที่", "คำสั่งซื้อ", "รหัสสินค้า", "ชื่อสินค้า",
      "ยอดขาย (บาท)",
      "ส่วนแบ่งร้าน (%)", "ส่วนของคุณ (บาท)", "ถอนได้ตั้งแต่"] : ["Date", "Order", "Item code",
        "Item name",
        "Sale (THB)", "Shop share (%)", "Your part (THB)", "Available from"];
    return "\ufeff" + [head].concat(list.map(function (s) {
      return [dayTh(s.at), s.order, s.item, s.title, +s.gross || 0, String(s.share == null ? "" : s.share),
        +s.amount || 0, dayTh(s.availAt)];
    })).map(function (r) {
      return r.map(csvCell).join(",");
    }).join("\r\n") + "\r\n";
  }
  function panePayout() {
    var gate = sellGate();
    if (gate) return gate;
    var d = sellData, R = d.rules || {}, P = d.pay;
    var banks = (R.banks || []).map(function (k) {
      return '<option value="' + esc(k) + '"' + (P && P.bank === k ? " selected" : "") + ">" + esc(k)
        + "</option>"; // value stays Thai: the back end checks the bank name
    }).join(""), pm = P ? P.method : "promptpay";
    var payForm = '<form class="f card pad" id="f-sellpay" novalidate><h3 style="margin:0">บัญชีรับเงิน</h3>'
      + (P ? '<p class="note" style="margin:0">ตอนนี้: '
        + esc(P.method === "bank" ? P.bank : "พร้อมเพย์") + " " + esc(P.acc) + " · " + pv(P.name) + "</p>" : "")
      + '<fieldset class="chips" style="border:0;padding:0;margin:0"><legend class="note">รอบรับเงิน</legend><label class="ck"><input type="radio" name="mode" value="request"'
      + (!P || P.mode !== "monthly" ? " checked" : "") + '><span>กดขอถอนเอง</span></label><label class="ck"><input type="radio" name="mode" value="monthly"'
      + (P && P.mode === "monthly" ? " checked" : "") + '><span>ร้านโอนให้ทุกเดือน (วันที่ ' + esc(R.day)
      + ")</span></label></fieldset>"
      + '<fieldset class="chips" style="border:0;padding:0;margin:0"><legend class="note">ช่องทาง</legend><label class="ck"><input type="radio" name="method" value="promptpay"'
      + (pm !== "bank" ? " checked" : "") + '><span>พร้อมเพย์</span></label><label class="ck"><input type="radio" name="method" value="bank"'
      + (pm === "bank" ? " checked" : "") + '><span>บัญชีธนาคาร</span></label></fieldset><label id="sp-bank"'
      + (pm === "bank" ? "" : " hidden")
      + '>ธนาคาร<select name="bank">' + banks + '</select></label><label>เลขพร้อมเพย์หรือเลขบัญชี<input type="text" name="acc" inputmode="numeric" maxlength="20" autocomplete="off" placeholder="'
      + (P ? "ใส่ใหม่ทั้งหมดเมื่อต้องการเปลี่ยน" : "") + '"></label><label>ชื่อบัญชี (ตรงกับบัญชีธนาคาร)<input type="text" name="name" maxlength="80" autocomplete="name" value="'
      + esc(P ? P.name : "") + '"></label><button class="b pri" type="submit">บันทึกบัญชีรับเงิน</button><p class="note" style="margin:0">เปลี่ยนบัญชีแล้วระบบส่งอีเมลแจ้งทุกครั้ง · หน้าเว็บแสดงเลขบัญชีเพียง 4 ตัวท้าย</p></form>';
    var pos = (d.payouts || []).length ? '<ul class="sl-mini">' + d.payouts.map(function (p) {
      return "<li><span>" + esc(p.id) + " · " + esc(p.status) + "<small>" + esc(B.when(p.created)) + " · "
        + esc(p.method) + " " + esc(p.acc)
        + (p.ref ? " · อ้างอิง " + esc(p.ref) : "") + (p.wht ? " · หักภาษี " + money2(p.wht) : "") + (p.note
          ? " · " + pv(p.note) : "") + "</small></span><b>" + money2(p.net) + "</b></li>";
    }).join("") + "</ul>" : '<p class="note" style="margin:0">ยังไม่มีรายการถอน</p>';
    return '<section class="sec"><h2>การรับเงิน</h2><div class="sl-grid">' + sellBal(d, true) + payForm
      + '<div class="card pad"><h3 style="margin:0 0 8px">รายการถอน</h3>' + pos + "</div></div></section>";
  }
  function sellAct(action, data, okText) {
    if (sellBusy) return;
    sellBusy = true;
    lock(true);
    return B.call(action, data).then(function (r) {
      sellBusy = false;
      lock(false);
      sellData = r && r.view ? r.view : r && r.seller !== undefined ? r : null;
      if (!sellData) sellLoad(true);
      paint();
      say(okText);
    }).catch(function (e) {
      sellBusy = false;
      lock(false);
      say((e && e.message) || "ทำรายการไม่สำเร็จ", true);
    });
  }
  function go(t) {
    if (location.hash !== "#" + t) location.hash = t;
    else {
      tab = t;
      paint();
    }
  }
  function total() {
    var t = 0, up = planOf() === "up";
    [].forEach.call(document.querySelectorAll("#f-order input[name=it]"), function (c) {
      var pu = +c.dataset.priceu;
      if (up && !pu) {
        c.checked = false;
        c.disabled = true;
      } else c.disabled = false;
      if (c.checked) t += up ? pu : +c.dataset.price;
    });
    [].forEach.call(document.querySelectorAll("#f-order .pick label"), function (l) {
      var c = l.querySelector("input");
      l.classList.toggle("off", !!(c && c.disabled));
    });
    var e = $("total");
    if (e) e.textContent = B.baht(t);
  }
  function taxHint() {
    var i = document.querySelector("#f-tax input[name=taxid]"), h = $("taxhint");
    if (!i || !h) return;
    var d = i.value.replace(/\D/g, "");
    h.textContent = !d ? "" : d.length < 13 ? "ยังไม่ครบ 13 หลัก" : taxOk(d) ? "รูปแบบเลขถูกต้อง" : "ตรวจเลขอีกครั้ง (เลขหลักสุดท้ายไม่ตรงกับสูตรตรวจของเลขประจำตัว)";
    h.className = "hint" + (d.length === 13 ? (taxOk(d) ? " ok" : " bad") : "");
  }
  function refresh(keepMsg) {
    if (!B.token.get()) {
      me = null;
      authView();
      return Promise.resolve();
    }
    return B.call("me").then(function (r) {
      me = r;
      if (wk.tag !== ownTag()) { // 11 Dec 2026 (07a wave 3, group M): another account: forget the saved-work state
        wkReset();
        wk.tag = ownTag();
      }
      paint();
      if (tab !== "saved" && wkPending()) jobSync(); // work or photos that wait go out when the page opens
    }).catch(function (e) {
      if (/กรุณาเข้าสู่ระบบ/.test(String(e && e.message))) { // หลังบ้านไม่รับการเข้าสู่ระบบนี้แล้ว
        B.token.clear();
        me = null;
        authView();
        if (!keepMsg) say(e.message, true);
        return;
      }
      loadFail(e);
    });
  }
  // ปัญหาชั่วคราว (เครือข่าย เซิร์ฟเวอร์): ยังเข้าสู่ระบบอยู่ ให้ลองใหม่
  // 4 Dec 2026 (S1 R3-01): call() now ends after its time limit, so a back end that does not answer also lands here
  function loadFail(e) {
    $("view").innerHTML = '<div class="card pad"><p style="margin:0 0 12px">โหลดข้อมูลไม่สำเร็จ คุณยังเข้าสู่ระบบอยู่</p><button class="b pri" type="button" id="retryLoad">ลองใหม่</button></div>';
    $("retryLoad").addEventListener("click", function () {
      location.reload();
    });
    say((e && e.message) || "โหลดข้อมูลไม่สำเร็จ", true);
  }
  function readHash() {
    var h = String(location.hash || "").replace(/^#/, "");
    return TABS.some(function (t) {
      return t[0] === h;
    }) ? h : "home";
  }
  window.addEventListener("hashchange", function () {
    if (!me) return;
    var was0 = tab;
    tab = readHash();
    // 7 Dec 2026 (SL-10): the seller figures load again each time the member enters the seller area (ตลาด), not
    // when the member moves between its 3 pages; the month filter starts again with all months
    if (groupOf(tab) === "sell" && groupOf(was0) !== "sell") {
      sellData = null;
      sellMonth = "";
      sellShow = 50;
    }
    rpOpen = ""; // another menu: the report form closes (28 Nov 2026)
    rpOrd = "";
    rpPics = [];
    if (tab !== "saved") { // 11 Dec 2026 (07a wave 3): and so does the photo panel of saved work
      wk.open = "";
      wk.pend = null;
    } else if (was0 !== "saved" && !wk.busy) wk.loaded = false; // entering saved work checks the account again
    say("");
    paint();
    window.scrollTo({ top: 0 });
  });
  window.addEventListener("online", function () { // 11 Dec 2026 (07a wave 3, group M): send what waits
    if (me && (tab === "saved" || wkPending())) jobSync();
  });
  tab = readHash();
  if (want && !location.hash) tab = "shop"; // ลิงก์ซื้อ member.html?buy=รหัส เปิดหน้าซื้อทันทีหลังเข้าระบบหรือสมัคร
  // 28 Nov 2026: link member.html?report=<code>#docs from a product page opens the report form of that sheet
  (function () {
    var rp = "";
    try {
      rp = String(new URLSearchParams(location.search).get("report") || "").trim().toUpperCase();
    } catch (e) {}
      if (/^[FT]-\d\d[A-Z]?(\.[A-Z]{2})?$/.test(rp) && B.find(rp)) {
        rpOpen = rp;
        tab = "docs";
      }
  })();

  // ---------- รูปโปรไฟล์: ตัดเป็นสี่เหลี่ยมจัตุรัส 256 จุดในเครื่องผู้ใช้ก่อนส่ง ----------
  function cropAvatar(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\/(jpeg|png)$/.test(file.type)) return rej(new Error("รูปโปรไฟล์ต้องเป็น JPG หรือ PNG"));
      if (file.size > 15 * 1024 * 1024) return rej(new Error("ไฟล์ใหญ่เกิน 15 MB"));
      var fr = new FileReader();
      fr.onerror = function () {
        rej(new Error("อ่านไฟล์ไม่ได้"));
      };
      fr.onload = function () {
        var im = new Image();
        im.onerror = function () {
          rej(new Error("ไฟล์นี้ไม่ใช่รูปภาพ"));
        };
        im.onload = function () {
          var s = Math.min(im.width, im.height), c = document.createElement("canvas");
          c.width = c.height = 256;
          var g = c.getContext("2d");
          g.fillStyle = "#fff";
          g.fillRect(0, 0, 256, 256);
          g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 256, 256);
          var qv = 0.86, out = c.toDataURL("image/jpeg", qv);
          while (out.length > 120000 && qv > 0.4) {
            qv -= 0.1;
            out = c.toDataURL("image/jpeg", qv);
          }
          res(out);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  // ---------- ชำระออนไลน์ (pay.js) ----------
  function payOpen(oid, method) { // ทุกช่องทางใช้ pay.js ชุดเดียวกับหน้าชำระเงิน (30 ต.ค. 2026)
    var o = (me.orders || []).filter(function (x) {
      return x.id === oid;
    })[0];
    if (!o || busy) return;
    B.pay.start(o, method, {
      back: "",
      lock: lock,
      msg: function (t, bad) {
        say(t, bad);
      },
      paid: function () {
        return refresh(true).then(function () {
          go("docs");
          say("ชำระเงินสำเร็จ ดาวน์โหลดไฟล์ได้แล้ว ระบบส่งหลักฐานไปที่อีเมล");
        });
      }
    });
  }
  function payReturn() { // กลับจากหน้ายืนยันของธนาคาร ทรูมันนี่ หรือ 3-D Secure
    var sp;
    try {
      sp = new URLSearchParams(location.search);
    } catch (e) {
      return null;
    }
    var oid = sp.get("pay");
    if (!oid) return null;
    var from = "";
    try {
      from = sessionStorage.getItem("build_pay_from") || "";
    } catch (e) {}
      if (from === "checkout") {
        location.replace("checkout.html" + location.search);
        return true;
      } // หลังบ้านรุ่นก่อน 2026-10-25 ส่งกลับมาหน้านี้เสมอ
    var emu = sp.get("emudone");
    try {
      sessionStorage.removeItem("build_pay_wait");
      history.replaceState(null, "", HERE + (q || "") + "#orders");
    } catch (e) {}
      tab = "orders";
    return (B.demo && emu ? B.ensureEmu().then(function () {
      window.EMU.payDone(emu);
    }) : Promise.resolve()).then(function () {
      return B.call("payCheck", { order: oid }).then(function (c) {
        return refresh(true).then(function () {
          if (c.status === "successful") {
            go("docs");
            say("ชำระเงินสำเร็จ ดาวน์โหลดไฟล์ได้แล้ว");
          } else say(c.message || "กำลังรอผลจากผู้ให้บริการ ถ้าชำระแล้ว ระบบจะเปิดไฟล์และแจ้งทางอีเมลภายใน 10 นาที",
            !!c.message);
        });
      });
    }).catch(function (e) {
      if (e && (e.slow || e.net)) return loadFail(e); // 4 Dec 2026: the back end did not answer · no second wait
      refresh(true);
      say(e.message, true);
    });
  }

  // ---------- เหตุการณ์ ----------
  $("view").addEventListener("click", function (ev) {
    // 28 Nov 2026: [data-upg] was missing here, so the upgrade button of a document did nothing · [data-report] [data-rpx] are new
    var t = ev.target.closest("[data-geo],[data-mode],[data-out],[data-dl],[data-cancel],[data-approve],[data-erase],[data-soc],[data-copy],[data-rcpt],[data-fg],[data-eye],[data-vr],[data-pend],[data-pay],[data-outall],[data-export],[data-avdel],[data-fill],[data-clear],[data-sell],[data-chatf],[data-chatv],[data-chatx],[data-upg],[data-report],[data-rpx],[data-rpord],[data-job],[data-ph]");
    if (!t) return;
    if (t.dataset.rpord) { // orders tab: open or close the report form under this order, with a list of its documents
      var oid = t.dataset.rpord, oids = rpIdsOf(oid);
      if (rpOrd === oid || !oids.length) {
        rpOrd = "";
        rpOpen = "";
      } else {
        rpOrd = oid;
        rpOpen = oids[0];
      }
      rpPics = [];
      say("");
      paint();
      var rfo = $("f-report");
      if (rfo) {
        rfo.scrollIntoView({ block: "nearest" });
        (rfo.elements.sheet || rfo.elements.page).focus();
      } else {
        var rbo = document.querySelector('[data-rpord="' + oid + '"]');
        if (rbo) rbo.focus();
      }
      return;
    }
    if (t.dataset.report) { // open or close the report form under this document
      var rid = t.dataset.report;
      rpOpen = rpOpen === rid ? "" : rid;
      rpOrd = "";
      rpPics = [];
      say("");
      paint();
      var rf = $("f-report");
      if (rf) {
        rf.scrollIntoView({ block: "nearest" });
        rf.elements.page.focus();
      } else {
        var rb = document.querySelector('[data-report="' + rid + '"]');
        if (rb) rb.focus();
      }
      return;
    }
    if (t.dataset.rpx) { // the report form: cancel, or take one photo out
      if (t.dataset.rpx === "close") {
        var was = rpOpen, wasOrd = rpOrd;
        rpOpen = "";
        rpOrd = "";
        rpPics = [];
        paint();
        var rb2 = document.querySelector(wasOrd ? '[data-rpord="' + wasOrd + '"]' : '[data-report="'
          + was + '"]');
        if (rb2) rb2.focus();
      } else {
        rpPics.splice(+t.dataset.rpx, 1);
        var pe0 = $("rppics");
        if (pe0) pe0.innerHTML = rpPicsHtml();
      }
      return;
    }
    if (t.dataset.sell) { // ขายของฉัน (21 Nov 2026)
      var sa = t.dataset.sell;
      if (sa === "reload") {
        sellData = null;
        paint();
      } else if (sa === "accept") {
        if (!confirm("ตอบรับส่วนแบ่ง: ร้าน " + t.dataset.offer + "% · คุณ " + (100 - +t.dataset.offer)
          + "%\nตอบรับแล้วล็อกตลอดอายุสินค้า เปลี่ยนไม่ได้")) return;
        sellAct("sellerOffer", { id: t.dataset.id, accept: true, offer: +t.dataset.offer },
          "ตอบรับส่วนแบ่งแล้ว · ร้านส่งอีเมลยืนยันให้");
      } else if (sa === "withdraw") {
        if (!confirm("ขอถอนยอดที่ถอนได้ทั้งหมดเข้าบัญชีที่ตั้งไว้?")) return;
        sellAct("sellerWithdraw", {}, "ส่งคำขอถอนแล้ว · ร้านโอนภายใน 3 วันทำการ แล้วส่งอีเมลแจ้ง");
      } else if (sa === "more") { // 7 Dec 2026 (SL-10): 50 more rows of sales
        sellShow += 50;
        paint();
      } else if (sa === "csv") { // 7 Dec 2026 (SL-10): only the rows this page got for this member, of the chosen month
        var rows = sellRows();
        if (!rows.length) return;
        saveBlob("BIXBUILD_sales_" + (sellMonth || "all") + ".csv", new Blob([salesCsv(rows)], { type: "text/csv;charset=utf-8" }));
        say("ดาวน์โหลดไฟล์ CSV แล้ว " + rows.length + " รายการ");
      }
      return;
    }
    if (t.dataset.job) { // 7 Dec 2026 (SL-10): saved work · 11 Dec 2026 (07a wave 3, group M): kept in the account too
      var ja = t.dataset.job, jk = t.dataset.k || "", jo = jobRead(), jj = jo[jk];
      if (ja === "export") {
        saveBlob("BIXBUILD_saved_work.json", new Blob([JSON.stringify(jo, null, 1)], { type: "application/json" }));
        say("บันทึกไฟล์งานแล้ว");
      } else if (ja === "sync") {
        say("");
        jobSync();
      } else if (ja === "acct") { // keep this job in the account: it gets the label รอส่ง and goes now
        if (!jj) return;
        jobMark(jj); // (group M review 2) with the tag of this account at once, so no other account ever sends it
        if (!jobWrite(jo)) return;
        say("");
        paint();
        // (review round 4) the button is gone (the row now says รอส่ง): the focus goes to the photo button of that row
        focusSel(window.CSS && CSS.escape ? '#pane [data-job="ph"][data-k="' + CSS.escape(jk) + '"]' : "");
        jobSync();
      } else if (ja === "ph") { // open or close the photo panel of this job
        if (!jj) return;
        wk.open = wk.open === jk ? "" : jk;
        wk.pend = null;
        paint();
        var pp = wk.open ? $("phpanel") : null, pb = document.querySelector('#pane [data-job="ph"][data-k="'
          + (window.CSS && CSS.escape ? CSS.escape(jk) : jk) + '"]');
        if (pp) {
          pp.scrollIntoView({ block: "nearest" });
          var pl = pp.querySelector(".rp-add input");
          if (pl) pl.focus();
        } else if (pb) pb.focus();
      } else if (ja === "pull") { // an account job that is not on this device yet
        var pid0 = t.dataset.id || "";
        if (!JOB_SID.test(pid0)) return;
        if (wk.busy) { // (group M review 2) a click that does nothing says why
          say("กำลังตรวจงานกับบัญชี รอสักครู่");
          return;
        }
        t.disabled = true;
        jobPull(pid0, "").then(function (ok) { // false: jobWrite already said that this device's storage is full
          paint();
          if (ok) say("ดึงงานมาไว้ในเครื่องนี้แล้ว เปิดได้ในหน้าเอกสาร");
          else if (ok === null) say("ดึงงานไม่สำเร็จ", true);
          else say("ที่เก็บในเครื่องนี้เต็ม ลบงานหรือรูปเก่าก่อน", true);
        }).catch(function (e) {
          t.disabled = false;
          say((e && e.message) || "ดึงงานไม่สำเร็จ", true);
        });
      } else if (ja === "del" || ja === "adel") {
        var sid0 = ja === "adel" ? t.dataset.id || "" : jj && jobMine(jj) && JOB_SID.test(String(jj.sid
          || "")) ? jj.sid
          : "";
        if (ja === "del" ? !jj : !JOB_SID.test(sid0)) return;
        if (!sid0) { // this device only
          // (group M review 2) the waiting photos of this account that know no account job go with the job (the text
          // says so); a photo with its account job id, or a photo of another account, stays and still goes out
          var dropQ = function (x) {
            return x.k === jk && !x.sid && phqOwn(x, jo);
          }, nQ = phqRead().filter(dropQ).length;
          if (!confirm(TR(nQ ? "ลบงานนี้ออกจากเครื่องนี้ รวมรูปที่รอส่งของงานนี้? ลบแล้วเรียกคืนไม่ได้"
            : "ลบงานนี้ออกจากเครื่องนี้? ลบแล้วเรียกคืนไม่ได้"))) return;
          phqDrop(dropQ);
          delete jo[jk];
          jobWrite(jo);
          if (wk.open === jk) wk.open = "";
          paint();
          say("ลบงานแล้ว");
          return;
        }
        if (!JOB_SID.test(sid0) || !confirm(TR(ja === "adel" ? "ลบงานนี้ออกจากบัญชี รวมรูปหน้างานของงานนี้? ลบแล้วเรียกคืนไม่ได้"
          : "ลบงานนี้ทั้งในเครื่องนี้และในบัญชี รวมรูปหน้างานของงานนี้? ลบแล้วเรียกคืนไม่ได้"))) return;
        t.disabled = true;
        B.call("jobDel", { id: sid0 }).then(function (r) {
          var jo2 = jobRead(), ks = {};
          Object.keys(jo2).forEach(function (k2) {
            if (jo2[k2] && jo2[k2].sid === sid0 && jobMine(jo2[k2])) ks[k2] = 1;
          });
          // the waiting photos of this account for that job go with it (the text says so), also the ones whose job had
          // already left this device (they carry the account job id)
          phqDrop(function (x) {
            return (ks[x.k] || x.sid === sid0) && phqOwn(x, jo2);
          });
          Object.keys(ks).forEach(function (k2) {
            delete jo2[k2];
            if (wk.open === k2) wk.open = "";
          });
          jobWrite(jo2);
          wk.list = (wk.list || []).filter(function (s) {
            return s.id !== sid0;
          });
          delete wk.ph[sid0];
          paint();
          if (r && +r.photos) sayN("ลบงานแล้ว", "รูปหน้างานที่ลบด้วย", +r.photos);
          else say("ลบงานแล้ว");
        }).catch(function (e) {
          t.disabled = false;
          say((e && e.message) || "ลบงานไม่สำเร็จ", true);
        });
      }
      return;
    }
    if (t.dataset.ph) { // 11 Dec 2026 (07a wave 3, group M): the photo panel of a saved job
      var pa = t.dataset.ph;
      if (pa === "close") {
        var wasK = wk.open;
        wk.open = "";
        wk.pend = null;
        paint();
        var pb2 = document.querySelector('#pane [data-job="ph"][data-k="' + (window.CSS && CSS.escape
          ? CSS.escape(wasK)
          : wasK) + '"]');
        if (pb2) pb2.focus();
      } else if (pa === "reload") { // the photo list did not load: ask again
        var rsid = t.dataset.id || "";
        if (!JOB_SID.test(rsid) || wk.phBusy) return;
        delete wk.pherr[rsid];
        paint();
      } else if (pa === "qdel") {
        if (!confirm(TR("ลบรูปที่ยังไม่ได้ส่งนี้? ลบแล้วเรียกคืนไม่ได้"))) return;
        phqDrop(t.dataset.q || "");
        paint();
        say("ลบรูปแล้ว");
      } else if (pa === "del") {
        var phid = t.dataset.id || "";
        if (!PH_PID.test(phid) || !confirm(TR("ลบรูปนี้ออกจากบัญชี? ลบแล้วเรียกคืนไม่ได้"))) return;
        t.disabled = true;
        B.call("photoDel", { id: phid }).then(function () {
          var jo3 = jobRead();
          Object.keys(wk.ph).forEach(function (s) {
            var before = wk.ph[s].length;
            wk.ph[s] = wk.ph[s].filter(function (p) {
              return p.id !== phid;
            });
            (wk.list || []).forEach(function (l) {
              if (l.id === s && wk.ph[s].length < before) l.photos = Math.max(0, (+l.photos || 0) - 1);
            });
          });
          Object.keys(jo3).forEach(function (k3) {
            if (jo3[k3] && Array.isArray(jo3[k3].photos)) jo3[k3].photos = jo3[k3].photos.filter(function (p) {
              return p !== phid;
            });
          });
          jobWrite(jo3);
          delete wk.img[phid];
          paint();
          say("ลบรูปแล้ว");
        }).catch(function (e) {
          t.disabled = false;
          say((e && e.message) || "ลบรูปไม่สำเร็จ", true);
        });
      }
      return;
    }
    if (t.dataset.eye) {
      ev.preventDefault();
      var pi = t.parentNode.querySelector("input");
      var show = pi.type === "password";
      pi.type = show ? "text" : "password";
      t.textContent = show ? "ซ่อน" : "แสดง";
      t.setAttribute("aria-label", show ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน");
      return;
    }
    if (t.dataset.vr === "again") {
      run(B.call("registerResend", { email: regWait.email }).then(function () {
        verifyView();
      }), "ส่งรหัสใหม่แล้ว");
      return;
    }
    if (t.dataset.vr === "edit") {
      mode = "reg";
      regWait = null;
      say("");
      authView();
      return;
    }
    if (t.dataset.pend === "again") {
      run(B.call("socialFinish", { ticket: pending.pending, consent: true, email: pending.codeEmail }).then(function () {
        pendingView();
      }), "ส่งรหัสใหม่แล้ว");
      return;
    }
    if (t.dataset.pend === "edit") {
      pending.codeEmail = "";
      say("");
      pendingView();
      return;
    }
    if (t.dataset.soc) {
      socClick(t.dataset.soc, t.dataset.act || "login");
      return;
    }
    if (t.dataset.pay) {
      payOpen(t.dataset.oid, t.dataset.pay);
      return;
    }
    if (t.dataset.copy != null) {
      var tx = t.dataset.copy;
      var byHand = function () { // เบราว์เซอร์ไม่ยอมให้คัดลอก → แสดงข้อความให้คัดลอกเอง ปุ่มไม่เงียบ
        window.prompt("คัดลอกข้อความนี้", tx);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(function () {
        t.textContent = "คัดลอกแล้ว";
      }, byHand);
      else byHand();
      return;
    }
    if (t.dataset.rcpt) {
      var o0 = (me.orders || []).filter(function (o) {
        return o.id === t.dataset.rcpt;
      })[0];
      if (o0 && o0.rkey) { // กุญแจใบเสร็จ (หลังบ้าน 25c) · ไม่ใช้กุญแจลิงก์ติดตาม
        window.open("receipt.html?o=" + encodeURIComponent(o0.id) + "&k=" + encodeURIComponent(o0.rkey),
          "_blank", "noopener");
      } else if (o0) receipt(o0);
      return;
    } // ใบเสร็จรับเงินฉบับร้าน (รุ่น 2026-10-27) · คำสั่งซื้อรุ่นเก่าที่ไม่มีกุญแจ ใช้หลักฐานการชำระเงินแบบเดิม
    if (t.dataset.chatf || t.dataset.chatv) { // ห้องแชต: เปิดรูป คลิป หรือดาวน์โหลดไฟล์แนบ
      if (t.dataset.chatf) t.disabled = true;
      chatOpen(t.dataset.chatf || t.dataset.chatv, false);
      return;
    }
    if (t.dataset.chatx) {
      chatPend = null;
      var pe0 = $("chatpend");
      if (pe0) pe0.innerHTML = "";
      return;
    }
    if (t.dataset.fg) {
      forgot.step = 1;
      authView();
      return;
    }
    if (t.dataset.mode) {
      mode = t.dataset.mode;
      pending = null;
      if (mode === "forgot") forgot = { step: 1, email: "" };
      say("");
      authView();
      return;
    }
    if (t.dataset.out) {
      run(B.call("logout").then(function () {
        B.token.clear();
        me = null;
        mode = "in";
        authView();
      }), "ออกจากระบบแล้ว");
      return;
    }
    if (t.dataset.outall) {
      if (!confirm("ออกจากระบบทุกเครื่อง? เครื่องนี้จะยังเข้าสู่ระบบอยู่")) return;
      run(B.call("logoutAll").then(function (r) {
        B.token.set(r.token);
      }), "ออกจากระบบเครื่องอื่นทั้งหมดแล้ว");
      return;
    }
    if (t.dataset.export) {
      run(B.call("exportMe").then(function (r) {
        var s = JSON.stringify(r.file, null, 2), b64 = btoa(unescape(encodeURIComponent(s)));
        B.saveFile("BIXBUILD_ข้อมูลของฉัน_" + new Date().toISOString().slice(0, 10) + ".json",
          b64, "application/json");
      }), "เริ่มดาวน์โหลดข้อมูลของคุณแล้ว");
      return;
    }
    if (t.dataset.avdel) {
      if (!confirm("ลบรูปโปรไฟล์?")) return;
      avDraft = null;
      run(B.call("profile", { avatar: "" }).then(function (r) {
        me.member = r.member;
        paint();
      }), "ลบรูปโปรไฟล์แล้ว");
      return;
    }
    if (t.dataset.geo) {
      if (!navigator.geolocation) {
        say("เครื่องนี้ไม่รองรับการหาตำแหน่ง วางลิงก์จาก Google Maps แทนได้", true);
        return;
      }
      say("กำลังหาตำแหน่ง… ถ้าเบราว์เซอร์ถาม ให้กดอนุญาต");
      navigator.geolocation.getCurrentPosition(function (p) {
        var fm = $("f-addr");
        if (!fm) return;
        fm.elements.map.value = p.coords.latitude.toFixed(6) + "," + p.coords.longitude.toFixed(6);
        var ml = $("maplink");
        if (ml) ml.href = mapLink(fm.elements.map.value);
        say("ใส่พิกัดแล้ว ตรวจในแผนที่ แล้วกด บันทึกที่อยู่");
      }, function () {
        say("หาตำแหน่งไม่สำเร็จ วางลิงก์จาก Google Maps แทนได้", true);
      }, { enableHighAccuracy: true, timeout: 12000 });
      return;
    }
    if (t.dataset.fill === "addr") {
      var fa = $("f-addr");
      if (fa) {
        fa.elements.name.value = me.member.name || "";
        fa.elements.phone.value = fmtPhone(me.member.phone || "");
      }
      return;
    }
    if (t.dataset.fill === "tax") {
      var ft = $("f-tax"), ad = me.member.addr;
      if (ft && ad) ft.elements.addr.value = [ad.line1, ad.sub, ad.dist, ad.prov, ad.zip].filter(String).join(" ");
      else say("ยังไม่มีที่อยู่จัดส่ง", true);
      return;
    }
    if (t.dataset.clear) {
      if (!confirm(t.dataset.clear === "addr" ? "ลบที่อยู่จัดส่ง?" : "ลบข้อมูลออกใบเสร็จ?")) return;
      var body = {};
      body[t.dataset.clear] = null;
      run(B.call("profile", body).then(function (r) {
        me.member = mergeMember(r.member);
        paint();
      }), "ลบข้อมูลแล้ว");
      return;
    }
    if (t.dataset.dl) {
      var id = t.dataset.dl;
      run(B.call("download", { sheet: id, lang: t.dataset.lang || "" }).then(function (j) {
        if (B.demo && !/^JVBER/.test(String(j.b64 || ""))) {
          say("โหมดทดลอง: สิทธิ์ถูกต้อง ระบบบันทึกการดาวน์โหลดแล้ว · ไฟล์จริง " + j.name + " ส่งจากหลังบ้านเมื่อต่อระบบแล้ว");
          return null;
        }
        if (!j.lic) {
          B.saveFile(j.name, j.b64, j.type);
          say("เริ่มดาวน์โหลด " + j.name);
          return null;
        }
        return stampPdf(j).then(function (bytes) {
          saveBytes(j.name, bytes);
          say("เริ่มดาวน์โหลด " + j.name + " · ทุกหน้ามีชื่อผู้ซื้อและวันที่ดาวน์โหลด");
        }, function () {
          B.saveFile(j.name, j.b64, j.type);
          say("เริ่มดาวน์โหลด " + j.name + " · ประทับชื่อผู้ซื้อไม่สำเร็จ (เบราว์เซอร์โหลดตัวช่วยไม่ได้) ลองดาวน์โหลดใหม่ภายหลัง",
            true);
        });
      }).then(function () {
        return me && id !== "FREE-ALL" ? B.call("me").then(function (r) {
          me = r;
          paint();
        }) : null;
      }));
      return;
    }
    if (t.dataset.upg) {
      var uid0 = t.dataset.upg;
      // 30 พ.ย. 2026: ช่วงขายออนไลน์เฉพาะผู้ซื้อในไทย (pay.thOnly) ยืนยันก่อนสร้างคำสั่งซื้ออัปเกรด
      var upBody = { items: [uid0 + "+U"] };
      if (B.P.thOnly === true) {
        if (!confirm("ตอนนี้ร้านขายออนไลน์ให้ผู้ซื้อในประเทศไทย ยืนยันว่าคุณซื้อในประเทศไทย")) return;
        upBody.inTh = true;
      }
      run(B.call("order", upBody).then(function () {
        return refresh(true).then(function () {
          go("orders");
          say("สร้างคำสั่งซื้ออัปเกรด " + uid0 + " แล้ว จ่ายเฉพาะส่วนต่าง");
        });
      }));
      return;
    }
    if (t.dataset.cancel) {
      if (!confirm("ยกเลิกคำสั่งซื้อ " + t.dataset.cancel + " ?")) return;
      run(B.call("cancel", { order: t.dataset.cancel }).then(function () {
        return refresh(true);
      }), "ยกเลิกคำสั่งซื้อแล้ว");
      return;
    }
    if (t.dataset.approve) {
      run(B.callAdmin("adminOrder", { order: t.dataset.approve, status: ST.paid }).then(function () {
        return refresh(true);
      }), "โหมดทดลอง: ร้านยืนยันยอดแล้ว เปิดสิทธิ์ดาวน์โหลด");
      return;
    }
    if (t.dataset.erase) {
      if (!confirm("ลบบัญชีและข้อมูลทั้งหมดของคุณ รวมสิทธิ์ดาวน์โหลดไฟล์ที่ซื้อไว้ ?")) return;
      run(B.call("erase").then(function () {
        B.token.clear();
        me = null;
        authView();
      }), "ลบบัญชีแล้ว");
    }
  });
  function viewChange(ev) { // every change in the member page; also called by lostFiles for a file input that was drawn away
    var e = ev.target;
    if (e.name === "it" || e.name === "plan") total();
    if (e.form && e.form.id === "f-sellpay" && e.name === "method") $("sp-bank").hidden = e.value !== "bank";
    if (e.dataset && e.dataset.sellmonth) { // 7 Dec 2026 (SL-10): the month filter of the sales page
      sellMonth = e.value;
      sellShow = 50;
      paint();
      var sm0 = document.querySelector("#pane [data-sellmonth]");
      if (sm0) sm0.focus();
      return;
    }
    if (e.form && e.form.id === "f-photo" && (e.name === "cam" || e.name === "pic") && e.files && e.files[0]) {
      // 11 Dec 2026 (07a wave 3, group M): a site photo is made smaller in this page before anything else
      var phf = e.files[0], phk = e.form.dataset.k || "";
      e.value = "";
      say("กำลังย่อรูป…");
      phShrink(phf, navigator.onLine === false ? PH_KB_OFF : PH_KB).then(function (d) {
        d.k = phk;
        wk.pend = d;
        say("");
        paint();
        var sb = document.querySelector("#f-photo button[type=submit]");
        if (sb) sb.focus();
      }).catch(function (er) {
        say((er && er.message) || "เปิดรูปนี้ไม่ได้", true);
      });
      return;
    }
    if (e.form && e.form.id === "f-report" && e.name === "pic" && e.files && e.files.length) {
      rpAdd(e.files);
      e.value = "";
    }
    if (e.form && e.form.id === "f-report" && e.name === "sheet" && RP_ID.test(e.value)) { // another document of the order
      rpOpen = e.value;
      e.form.dataset.id = e.value;
      var rn = e.form.querySelector(".rp-name"), ri = e.form.querySelector(".rp-info");
      if (rn) rn.innerHTML = rpName(e.value);
      if (ri) ri.innerHTML = rpInfo(e.value);
    }
    if (e.form && e.form.id === "f-chat" && e.name === "file" && e.files && e.files[0]) {
      chatPick(e.files[0]).then(function (d) {
        chatPend = d;
        var pe1 = $("chatpend");
        if (pe1) pe1.innerHTML = chatPendHtml();
        say("");
      }).catch(function (er) {
        say(er.message, true);
      });
      e.value = "";
    }
    if (e.form && e.form.id === "f-avatar" && e.name === "photo" && e.files && e.files[0]) {
      cropAvatar(e.files[0]).then(function (d) {
        avDraft = d;
        [].forEach.call(e.form.querySelectorAll("input[name=av]"), function (r) {
          r.checked = false;
        });
        var holder = e.form.querySelector(".avnow");
        if (holder) holder.firstElementChild.outerHTML = avatarHtml({ avatar: "photo", avatarSrc: d,
          name: me.member.name }, "xl");
        if (!$("view").contains(e)) paint(); // the form was drawn again while the member chose the file
        say("ตรวจรูปตัวอย่าง แล้วกด บันทึกรูปโปรไฟล์");
      }).catch(function (er) {
        say(er.message, true);
      });
    }
    if (e.form && e.form.id === "f-avatar" && e.name === "av") {
      avDraft = null;
      var holder2 = e.form.querySelector(".avnow");
      if (holder2) holder2.firstElementChild.outerHTML = avatarHtml({ avatar: e.value, name: me.member.name },
        "xl");
    }
    if (e.dataset && e.dataset.country) {
      var f = e.form, data = {};
      ["name", "phone", "line1", "sub", "dist", "prov", "zip", "note", "map"].forEach(function (k) {
        data[k] = f.elements[k] ? f.elements[k].value : "";
      });
      data.country = e.value;
      var keep = me.member.addr;
      me.member.addr = data;
      paint();
      me.member.addr = keep;
    }
    if (e.form && e.form.id === "f-tax" && e.name === "type") {
      var ft = e.form, keepT = me.member.tax;
      me.member.tax = {
        type: e.value,
        name: ft.elements.name.value,
        id: ft.elements.taxid.value,
        branch: ft.elements.branch ? ft.elements.branch.value : "",
        addr: ft.elements.addr.value
      };
      paint();
      me.member.tax = keepT;
    }
  }
  $("view").addEventListener("change", viewChange);
  $("view").addEventListener("input", function (ev) {
    var e = ev.target, f = e.form;
    if (e.dataset && e.dataset.docq) return docFilter(); // 7 Dec 2026 (SL-10): find a document
    if (f && f.id === "f-chat" && e.name === "text") { // ช่องพิมพ์ขยายตามข้อความ · จำร่างไว้เมื่อหน้าวาดใหม่
      chatDraft = e.value;
      e.style.height = "";
      e.style.height = Math.min(160, e.scrollHeight + 2) + "px";
      return;
    }
    if (f && f.querySelector("input[data-pw]")) pwPaint(f);
    if (e.dataset && e.dataset.taxid) {
      var pos = e.value.length;
      e.value = fmtTax(e.value);
      taxHint();
    }
    if (e.name === "zip" && f && f.id === "f-addr" && f.elements.country.value === "ไทย") e.value = e.value.replace(/\D/g,
      "").slice(0, 5);
  });
  $("view").addEventListener("keydown", function (ev) { // ห้องแชต: Enter ส่ง · Shift+Enter ขึ้นบรรทัดใหม่ · ระหว่างพิมพ์ภาษาที่ต้องผสมคำ ไม่ส่ง
    var e = ev.target;
    if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing && e.name === "text" && e.form && e.form.id === "f-chat"
      && !(window.matchMedia && matchMedia("(pointer: coarse)").matches)) {
        ev.preventDefault();
        chatSend(e.form);
      }
  });
  $("view").addEventListener("focusout", function (ev) {
    var e = ev.target;
    if (e.dataset && e.dataset.phone) e.value = fmtPhone(e.value);
  });
  $("view").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target, v = function (n) {
      return f.elements[n] ? f.elements[n].value : "";
    };
    if (f.id === "f-docq" || f.id === "f-sellmonth") return; // 7 Dec 2026 (SL-10): Enter in the search or the filter sends nothing
    if (f.id === "f-report") return rpSend(f);
    if (f.id === "f-photo") { // 11 Dec 2026 (07a wave 3, group M): the photo goes into the queue on this device, then out
      var pk = f.dataset.k || "", pd = wk.pend, po = jobRead(), pj = po[pk], qa = phqRead();
      if (!pd || pd.k !== pk) {
        say("ถ่ายรูปหรือเลือกรูปก่อน", true);
        return;
      }
      if (!pj) return;
      // (group M review 2) a size budget for the whole queue (every account on this device), not a fixed count: the
      // saved jobs share the same storage
      var pt = v("pt").trim(), pn = v("note").trim(), px = {
        q: "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        k: pk,
        item: jobItem(pj),
        note: ((pt ? "ข้อ " + pt : "") + (pt && pn ? " · " : "") + pn).slice(0, 200),
        takenAt: pd.takenAt || "",
        data: pd.data,
        at: Date.now()
      };
      if (phqChars(qa.concat([px])) > PHQ_CHARS) {
        say("ที่เก็บรูปที่รอส่งในเครื่องนี้เต็มแล้ว ส่งรูปที่รอก่อน แล้วค่อยถ่ายรูปใหม่", true);
        return;
      }
      if (jobState(pj) === "local") { // a photo lives in the account, so its job goes there too (with this account's tag)
        jobMark(pj);
        if (!jobWrite(po)) return;
      }
      px.own = pj.own; // the account of this photo, and its account job when the job has one
      if (jobMine(pj) && JOB_SID.test(String(pj.sid || ""))) px.sid = pj.sid;
      qa.push(px);
      if (!phqWrite(qa)) {
        say("ที่เก็บในเครื่องนี้เต็ม ส่งรูปที่รอก่อน แล้วค่อยถ่ายรูปใหม่", true);
        return;
      }
      wk.pend = null;
      draftsDrop("f-photo");
      paint();
      // (review round 4) the panel is drawn again: the focus goes back to its first photo button (ถ่ายรูป)
      var pa = document.querySelector("#f-photo .rp-add input");
      if (pa) pa.focus({ preventScroll: true });
      say(navigator.onLine === false ? "เก็บรูปไว้ในเครื่องนี้แล้ว จะส่งเมื่อกลับมาออนไลน์" : "เก็บรูปแล้ว");
      jobSync();
      return;
    }
    if (f.id === "f-sellpay") { // บัญชีรับเงินของผู้ขาย · หลังบ้านตรวจรูปแบบเลขอีกครั้ง
      var meth = (f.querySelector("input[name=method]:checked") || {}).value || "promptpay", acc0 = v("acc").replace(/[\s-]/g,
        "");
      if (!acc0 && sellData && sellData.pay) {
        say("ใส่เลขพร้อมเพย์หรือเลขบัญชีอีกครั้งทุกครั้งที่บันทึก (หน้าเว็บไม่เก็บเลขเต็ม)", true);
        return;
      }
      if (meth === "promptpay" ? !/^(0\d{9}|\d{13})$/.test(acc0) : !/^\d{10,15}$/.test(acc0)) {
        say(meth === "promptpay" ? "พร้อมเพย์: เบอร์มือถือ 10 หลัก หรือเลขประจำตัว 13 หลัก" : "เลขบัญชีธนาคาร 10–15 หลัก",
          true);
        return;
      }
      sellAct("sellerPay", {
        mode: (f.querySelector("input[name=mode]:checked") || {}).value || "request",
        method: meth,
        bank: v("bank"),
        acc: acc0,
        name: v("name").trim()
      }, "บันทึกบัญชีรับเงินแล้ว");
      return;
    }
    if (f.dataset.sellmsg) {
      var sm = v("msg").trim();
      if (sm.length < 5) {
        say("เขียนข้อความถึงร้านอย่างน้อย 5 ตัวอักษร", true);
        return;
      }
      sellAct("sellerOffer", { id: f.dataset.sellmsg, msg: sm },
        "ส่งข้อความถึงร้านแล้ว · ร้านตอบทางอีเมลและในหน้านี้");
      return;
    }
    if (f.id === "f-reg") {
      var em1 = v("email").trim().toLowerCase();
      if (!v("name").trim()) {
        say("กรอกชื่อที่ใช้เรียก", true);
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em1)) {
        say("อีเมลไม่ถูกรูปแบบ", true);
        return;
      }
      var pe = pwOk(f, "pass", "pass2");
      if (pe) {
        say(pe, true);
        return;
      }
      if (!f.elements.consent.checked) {
        say("กดยินยอมการเก็บข้อมูลก่อนสมัคร", true);
        return;
      }
      // หลังบ้านรุ่นใหม่ตอบ verify (ต้องยืนยันอีเมล) · รุ่นเก่าตอบ token (สร้างบัญชีทันที) ใช้ได้ทั้ง 2 แบบ
      run(B.call("register", {
        name: v("name"),
        email: em1,
        pass: v("pass"),
        pass2: v("pass2"),
        line: v("line"),
        consent: true
      }).then(function (r) {
        if (r && r.token) return signedIn(r).then(function () {
          say("สมัครสมาชิกแล้ว");
        });
        regWait = { email: em1 };
        mode = "verify";
        verifyView();
        say("ส่งรหัสยืนยันไปที่อีเมลแล้ว");
      }));
      return;
    }
    if (f.id === "f-vr") {
      var cd = v("code").replace(/\D/g, "");
      if (cd.length !== 6) {
        say("ใส่รหัส 6 หลักจากอีเมล", true);
        return;
      }
      run(B.call("registerVerify", { email: regWait.email, code: cd }).then(function (r) {
        mode = "in";
        tab = "home";
        return signedIn(r);
      }), "สมัครสมาชิกแล้ว ยินดีต้อนรับ");
      return;
    }
    if (f.id === "f-in") {
      run(B.call("login", { email: v("email"), pass: v("pass") }).then(signedIn),
        "เข้าสู่ระบบแล้ว");
      return;
    }
    if (f.id === "f-pend") {
      if (!f.elements.consent.checked) {
        say("กดยินยอมการเก็บข้อมูลก่อนสมัคร", true);
        return;
      }
      pending.consentOk = true;
      var body = {
        ticket: pending.ticket || pending.pending,
        consent: true,
        email: v("email")
      };
      if (f.elements.code) body.code = v("code").replace(/\D/g, "");
      run(B.call("socialFinish", body).then(function (r) {
        if (r.verifyEmail) {
          pending.codeEmail = r.email;
          pendingView();
          say("ส่งรหัสยืนยันไปที่ " + r.email + " แล้ว");
          return;
        }
        tab = "home";
        return signedIn(r).then(function () {
          say("สมัครสมาชิกแล้ว ยินดีต้อนรับ");
        });
      }));
      return;
    }
    if (f.id === "f-fg1") {
      var em = v("email").trim().toLowerCase();
      run(B.call("resetRequest", { email: em }).then(function () {
        forgot = { step: 2, email: em };
        authView();
      }), "ถ้าอีเมลนี้เป็นสมาชิก ระบบส่งรหัสไปแล้ว");
      return;
    }
    if (f.id === "f-fg2") {
      var pe2 = pwOk(f, "newPass", "newPass2");
      if (pe2) {
        say(pe2, true);
        return;
      }
      run(B.call("resetConfirm", {
        email: forgot.email,
        code: v("code"),
        newPass: v("newPass"),
        newPass2: v("newPass2")
      }).then(function (r) {
        mode = "in";
        return signedIn(r);
      }), "ตั้งรหัสผ่านใหม่แล้ว");
      return;
    }
    if (f.id === "f-chat") {
      chatSend(f);
      return;
    }
    var saved = function (txt) {
      return function (r) {
        me.member = mergeMember(r.member);
        avDraft = null;
        draftsDrop(f.id); // ฟอร์มนี้บันทึกแล้ว แสดงค่าจากหลังบ้าน · ฟอร์มอื่นที่พิมพ์ค้างไว้ยังอยู่
        paint();
        say(txt);
      };
    };
    if (f.id === "f-avatar") {
      var pick = f.querySelector("input[name=av]:checked");
      if (avDraft) {
        run(B.call("profile", { avatar: "photo", photo: avDraft }).then(saved("บันทึกรูปโปรไฟล์แล้ว")));
        return;
      }
      if (pick) {
        run(B.call("profile", { avatar: pick.value }).then(saved("บันทึกรูปโปรไฟล์แล้ว")));
        return;
      }
      say("เลือกตัวละครหรืออัปโหลดรูปก่อน", true);
      return;
    }
    if (f.id === "f-basic") {
      if (!v("name").trim()) {
        say("กรอกชื่อที่ใช้เรียก", true);
        return;
      }
      var bb = { name: v("name"), line: v("line"), email: v("email") };
      if (f.elements.phone) bb.phone = v("phone");
      if (f.elements.occ) {
        bb.occ = v("occ");
        bb.pos = v("pos");
        bb.org = v("org");
      }
      run(B.call("profile", bb).then(saved("บันทึกข้อมูลพื้นฐานแล้ว")));
      return;
    }
    if (f.id === "f-addr") {
      var ad = {
        country: v("country") === "ไทย" ? "ไทย" : (v("ctry").trim() || "ต่างประเทศ"),
        name: v("name"),
        phone: v("phone"),
        line1: v("line1"),
        sub: v("sub"),
        dist: v("dist"),
        prov: v("prov"),
        zip: v("zip"),
        note: v("note"),
        map: v("map").trim()
      };
      if (!ad.name.trim() || !ad.line1.trim()) {
        say("กรอกชื่อผู้รับและบ้านเลขที่ ถนน", true);
        return;
      }
      if (ad.country === "ไทย" && (!ad.sub.trim() || !ad.dist.trim() || !ad.prov || !/^\d{5}$/.test(ad.zip))) {
        say("กรอกตำบลหรือแขวง อำเภอหรือเขต จังหวัด และรหัสไปรษณีย์ 5 หลัก", true);
        return;
      }
      run(B.call("profile", { addr: ad }).then(saved("บันทึกที่อยู่จัดส่งแล้ว")));
      return;
    }
    if (f.id === "f-tax") {
      var tx2 = {
        type: (f.querySelector("input[name=type]:checked") || {}).value || "person",
        name: v("name"),
        id: v("taxid").replace(/\D/g, ""),
        branch: v("branch"),
        addr: v("addr")
      };
      if (!tx2.name.trim()) {
        say("กรอกชื่อสำหรับออกเอกสาร", true);
        return;
      }
      if (tx2.id && tx2.id.length !== 13) {
        say("เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก", true);
        return;
      }
      if (tx2.type === "company" && !tx2.id) {
        say("นิติบุคคลต้องมีเลขประจำตัวผู้เสียภาษี 13 หลัก", true);
        return;
      }
      if (tx2.id && !taxOk(tx2.id) && !confirm("เลขนี้ไม่ผ่านสูตรตรวจของเลขประจำตัว 13 หลัก ยืนยันว่าพิมพ์ถูกต้อง?")) return;
      run(B.call("profile", { tax: tx2 }).then(saved("บันทึกข้อมูลออกใบเสร็จแล้ว")));
      return;
    }
    if (f.id === "f-prefs") {
      run(B.call("profile", {
        prefs: {
          newEdition: f.elements.newEdition.checked,
          news: f.elements.news.checked,
          remind: f.elements.remind ? f.elements.remind.checked : true,
          cart: f.elements.cart ? f.elements.cart.checked : false
        }
      }).then(saved("บันทึกการแจ้งเตือนแล้ว")));
      return;
    }
    if (f.id === "f-pass") {
      var pe3 = pwOk(f, "newPass", "newPass2");
      if (pe3) {
        say(pe3, true);
        return;
      }
      if (v("newPass") === v("pass")) {
        say("รหัสผ่านใหม่ต้องไม่ซ้ำรหัสผ่านเดิม", true);
        return;
      }
      run(B.call("passwd", { pass: v("pass"), newPass: v("newPass"), newPass2: v("newPass2") }).then(function (r) {
        f.reset();
        if (r && r.token) B.token.set(r.token);
      }), "เปลี่ยนรหัสผ่านแล้ว · ระบบออกจากระบบในเครื่องอื่นให้แล้ว และส่งอีเมลแจ้ง");
      return;
    }
    if (f.id === "f-order") {
      // 21 Nov 2026 (คำสั่งเจ้าของ): ทางซื้อมีทางเดียว คือ ตะกร้า แล้วหน้าชำระเงิน · แท็บนี้ใส่รายการที่เลือกลงตะกร้าแล้วพาไปหน้าชำระเงิน
      // รายการที่อยู่ในตะกร้าแล้วคงฉบับภาษาเดิม เปลี่ยนเฉพาะแบบสิทธิ์ · รายการที่อยู่ในชุดรวมในตะกร้าแล้วข้ามไป
      var upP = planOf() === "up", picks = [].map.call(f.querySelectorAll("input[name=it]:checked"),
        function (c) {
          return c.value;
        });
      if (!picks.length) {
        say("เลือกอย่างน้อย 1 รายการ", true);
        return;
      }
      var errs = picks.map(function (id) {
        if (B.cart.has(id)) {
          B.cart.setPlan(id, upP);
          return "";
        }
        return B.cart.covered(id) ? "" : B.cart.add(id, upP);
      }).filter(String);
      if (errs.length) {
        say(errs[0], true);
        return;
      }
      location.href = "checkout.html" + q;
      return;
    }
    if (f.dataset.slip) {
      var file = f.elements.slip.files[0], at = v("paidAt");
      if (!file || !at) {
        say("เลือกรูปสลิปและใส่เวลาที่โอน", true);
        return;
      }
      run(B.shrink(file).then(function (img) {
        return B.call("slip", { order: f.dataset.slip, image: img, paidAt: at });
      }).then(function () {
        return refresh(true);
      }), "ส่งสลิปแล้ว ร้านจะตรวจยอดและเปิดสิทธิ์ดาวน์โหลดให้ ผลส่งไปที่อีเมล");
    }
  });

  // ปุ่มเข้าระบบด้วยบัญชีอื่น: ขึ้นเฉพาะเมื่อหลังบ้านตั้งคีย์ไว้แล้วด้วย (กันปุ่มที่กดแล้วไม่ทำงาน)
  function applyLogin(r) {
    if (!r || !r.login || B.demo) return;
    var off = PLIST.filter(function (p) {
      return ON[p] && !r.login[p];
    });
    if (!off.length) return;
    off.forEach(function (p) {
      ON[p] = false;
    });
    var typed = [].some.call(document.querySelectorAll("#view input[type=text],#view input[type=email],#view input[type=password]"),
      function (i) {
        return i.value && !i.readOnly;
      });
    if (!busy && !typed && !regWait && !pending) {
      if (me) paint();
      else authView();
      return;
    }
    off.forEach(function (p) {
      [].forEach.call(document.querySelectorAll('[data-soc="' + p + '"]' + (p === "google" ? ",#g-btn" : "")),
        function (el) {
          el.remove();
        });
    });
    [].forEach.call(document.querySelectorAll("#view .soc"), function (s) {
      if (!s.children.length) {
        var n = s.nextElementSibling;
        if (n && n.classList.contains("note")) {
          var o = n.nextElementSibling;
          n.remove();
          if (o && o.classList.contains("or")) o.remove();
        }
        s.remove();
      }
    });
  }
  if (!B.demo && anySoc()) B.ping().then(applyLogin).catch(function () {});

  // เริ่มหน้า: กลับจากการชำระเงิน → ตรวจผล · กลับจาก LINE หรือ TikTok → ส่งรหัสไปตรวจ · ไม่งั้นโหลดบัญชี
  // ลิงก์ยืนยันอีเมลตอนสมัคร (25 พ.ย. 2026): member.html#vr=<โทเคน 64 ตัว> · ลบออกจากแถบที่อยู่ก่อนส่ง เพื่อไม่ให้ค้างในประวัติหรือถูกแชร์ต่อ
  function verifyLinkBack() {
    var m = /^#vr=([0-9a-f]{64})$/i.exec(location.hash || "");
    if (!m) return false;
    try {
      history.replaceState(null, "", HERE + (q || ""));
    } catch (e) {}
      authView();
    say("กำลังยืนยันอีเมล…");
    run(B.call("registerVerify", { link: m[1].toLowerCase() }).then(function (r) {
      mode = "in";
      tab = "home";
      return signedIn(r);
    }), "ยืนยันอีเมลแล้ว สร้างบัญชีเรียบร้อย");
    return true;
  }
  if (!payReturn() && !verifyLinkBack()) {
    var back = oauthBack();
    if (back) {
      if (back.act === "link" && B.token.get()) refresh(true).then(function () {
        if (me) soc(back.p, "link", back.data);
      });
      else {
        authView();
        soc(back.p, "login", back.data);
      }
    } else refresh(true);
  }
})();
