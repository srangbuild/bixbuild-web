(function () {
  "use strict";
  // 7 Dec 2026 (SL-12): the refund scan from Stripe (adminRefundScan) and the list of rights that stay after a refund
  // (still) need 2026-12-07a
  var NEED_API = "2026-12-07a"; // รุ่นล่าสุดของ รายได้\หลังบ้านสมาชิก\Code.gs (แก้ทุกครั้งที่เปลี่ยน VERSION ในไฟล์นั้น) · 6 Dec 2026 (S2c): service 'BIXBUILD member', sender name BIXBUILD and new receipts named BIXBUILD need 2026-12-06a · 6 Dec 2026 (BX): new order numbers BX-yyMMdd-nnn need 2026-12-06b
  // 21 Nov 2026 (R3): the working copy of this device has its own key · build_site_draft now belongs to mode.js (preview) and the local test pages
  var KEY = "build_admin_work";
  try {
    if (!localStorage.getItem(KEY)) {
      var w0 = JSON.parse(localStorage.getItem("build_site_draft") || "null");
      if (w0 && !w0.pv && w0.base && w0.data && String((w0.data.member || {}).api || "").indexOf("/EMULATOR/") < 0) {
        localStorage.setItem(KEY, JSON.stringify(w0));
        localStorage.removeItem("build_site_draft");
      }
    }
  } catch (e) {}
    var ORIG = JSON.stringify(window.SITE || {});
  var S = JSON.parse(ORIG), dirty = false, staleNote = "";
  var SAVED = ORIG, DR = null; // SAVED = last saved state (the server draft, or data.js) · DR = draft, restore copy, maintenance (adminDraft)
  // draft safety (18 Oct 2026): an old draft once replaced the whole data.js (links, tribute, schedule were lost).
  // A draft is used only when it was made on the same data.js that is loaded now; any other draft is kept aside, not used.
  function hashOf(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    }
    return String(h >>> 0) + ":" + s.length;
  }
  var BASE = hashOf(ORIG);
  try {
    var dr = localStorage.getItem(KEY), dj = dr ? JSON.parse(dr) : null;
    if (dj && dj.base === BASE && dj.data) {
      S = dj.data;
      dirty = JSON.stringify(S) !== ORIG;
    }
    else if (dj) {
      localStorage.setItem(KEY + "_old", dr);
      localStorage.removeItem(KEY);
      staleNote = "พบร่างเก่าที่แก้บนข้อมูลรุ่นก่อน จึงไม่นำมาใช้ (กันข้อมูลใหม่หาย) · ใช้ค่าจากไฟล์ data.js แทน";
    }
  } catch (e) {}
    function shape() {
      ["brand", "site", "links", "linksEn", "announce", "posts", "member", "pay"].forEach(function (k) {
        if (!S[k] || typeof S[k] !== "object") S[k] = {};
      });
      ["episodes", "freebies", "products", "services", "shop", "music", "faq", "botfaq", "notices",
        "sheets", "bundles", "sheetsNext", "market"].forEach(function (k) {
          if (!Array.isArray(S[k])) S[k] = [];
        });
      if (!Array.isArray(S.member.perks)) S.member.perks = [];
    }
  shape();

  var $ = function (id) {
    return document.getElementById(id);
  };
  var esc = window.escHtml;
  var ok = function (u) {
    return /^https?:\/\//i.test(u || "");
  };
  function get(o, p) {
    return p.split(".").reduce(function (a, k) {
      return a == null ? undefined : a[k];
    }, o);
  }
  function set(o, p, v) {
    var ks = p.split("."), last = ks.pop();
    var t = ks.reduce(function (a, k) {
      if (a[k] == null || typeof a[k] !== "object") a[k] = {};
      return a[k];
    }, o);
    t[last] = v;
  }
  function toast(t) {
    var e = $("toast");
    e.textContent = t;
    e.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(function () {
      e.classList.remove("show");
    }, 2200);
  }
  function pending() {
    var d = DR && DR.draft;
    return !!(d && (!d.pubAt || d.at > d.pubAt));
  }
  function touch() {
    dirty = JSON.stringify(S) !== SAVED;
    try {
      if (dirty) localStorage.setItem(KEY, JSON.stringify({ base: BASE, at: Date.now(), data: S }));
      else localStorage.removeItem(KEY);
    } catch (e) {} var st = $("state");
    st.textContent = dirty ? "มีการแก้ที่ยังไม่บันทึก" : (GH && GH.on === true ? (pending() ? "ร่างยังไม่เผยแพร่" : "ตรงกับบนเว็บ") : "ตรงกับไฟล์");
    st.classList.toggle("dirty", dirty);
  }
  var PL = [["tiktok", "TikTok"], ["youtube", "YouTube"], ["facebook", "Facebook"], ["instagram",
    "Instagram"]];

  // ----- แบบฟอร์ม -----
  var OBJ = {
    brand: [["name", "ชื่อช่อง"], ["show", "ชื่อรายการ"], ["tagline", "สโลแกน"], ["schedule",
      "ตารางลงคลิป (เวลาไทย · หน้าเว็บแปลงเป็นเวลาของผู้ชมเอง)"], ["about", "แนะนำช่อง 1–2 บรรทัด",
        "long"]],
    links: [["tiktok", "TikTok", "url"], ["youtube", "YouTube", "url"], ["facebook", "Facebook",
      "url"], ["instagram", "Instagram", "url"], ["x", "X", "url"], ["spotify",
        "Spotify (เพลงของช่อง)", "url"], ["line",
          "LINE: ลิงก์เพิ่มเพื่อน (ขึ้นต้น https://lin.ee/ หรือ https://line.me/)", "url"], ["lineId",
            "LINE ID ที่ขึ้นต้นด้วย @"], ["email", "อีเมลติดต่องานและสปอนเซอร์"]],
    // 11 Dec 2026 (wave 3): channels for visitors outside Thailand (English pages read linksEn)
    linksEn: [["tiktok", "TikTok", "url"], ["youtube", "YouTube", "url"], ["facebook", "Facebook",
      "url"], ["instagram", "Instagram", "url"], ["x", "X", "url"], ["spotify", "Spotify", "url"], ["line",
        "LINE: ลิงก์เพิ่มเพื่อน", "url"], ["lineId", "LINE ID ที่ขึ้นต้นด้วย @"], ["email",
          "อีเมลติดต่อ (ภาษาอังกฤษ)"]],
    site: [["url", "ที่อยู่เว็บหลังเผยแพร่ (https://…)", "url"], ["ga4",
      "รหัส Google Analytics 4 (รูปแบบ G-XXXXXXX) ถ้าต้องการสถิติ"]],
    announce: [["on", "เปิดแถบประกาศบนสุดของเว็บ", "bool"], ["text", "ข้อความประกาศ"], ["url",
      "ลิงก์ของประกาศ", "url"]],
    member: [["on", "เปิดระบบสมาชิกบนเว็บ", "bool"], ["api",
      "ที่อยู่หลังบ้านสมาชิก (ลงท้ายด้วย /exec) เว้นว่าง = โหมดทดลอง", "url", "full"], ["googleClientId",
        "รหัส Google Client ID สำหรับปุ่มเข้าสู่ระบบด้วย Google (ลงท้ายด้วย .apps.googleusercontent.com · เว้นว่าง = ไม่แสดงปุ่ม)",
        "", "full"], ["lineChannelId",
          "LINE Login Channel ID (ตัวเลข 10 หลักจาก LINE Developers · เว้นว่าง = ไม่แสดงปุ่ม LINE)"],
      ["facebookAppId",
        "Facebook App ID (ตัวเลขจาก Meta for Developers · เว้นว่าง = ไม่แสดงปุ่ม Facebook)"], ["tiktokClientKey",
          "TikTok Client Key (จาก TikTok for Developers · เว้นว่าง = ไม่แสดงปุ่ม TikTok · Client Secret ใส่ใน Script properties ของหลังบ้านเท่านั้น)"],
      ["fbVersion", "รุ่น Facebook Graph API (ค่าเริ่มต้น v26.0)"], ["lineBotPrompt",
        "ชวนเพิ่มเพื่อน LINE OA ตอนเข้าสู่ระบบด้วย LINE (พิมพ์ normal หรือ aggressive · เว้นว่าง = ไม่ชวน · ต้องผูก LINE OA กับ Login channel ก่อน)"],
      ["perks", "สิทธิ์สมาชิก (บรรทัดละ 1 ข้อ ใส่เฉพาะสิ่งที่ให้ได้จริง)", "lines"], ["consent",
        "ข้อความขอความยินยอมตอนสมัคร", "long"]],
    // 7 Dec 2026 (SL-11): the two labels below no longer say that slip payment is the fallback (it is off now)
    pay: [["on", "เปิดรับชำระเงิน (ทุกช่องทางที่เปิดไว้ในช่องด้านล่าง)", "bool"], ["transfer",
      "แสดงช่องทาง โอนเงินแล้วแนบสลิป ให้ลูกค้า (ไม่ติ๊ก = ซ่อนจากลูกค้า · แอดมินยังเห็นและทดสอบได้ในโหมดดูตัวอย่าง)",
      "bool"], ["opnKey",
        "Opn Payments public key ขึ้นต้น pkey_ (ชำระด้วยบัตร พร้อมเพย์ ทรูมันนี่ ระบบตรวจยอดเอง · เว้นว่าง = ไม่ใช้ Opn · ห้ามใส่คีย์ลับ skey_ ที่นี่)",
        "", "full"], ["methods",
          "ช่องทางชำระออนไลน์ที่แสดงบนเว็บ บรรทัดละ 1 · เว็บแสดงเฉพาะช่องทางที่บัญชี Opn เปิดอยู่จริงให้เอง (promptpay พร้อมเพย์ · card บัตร · googlepay · alipay · stripe · paypal · wechat_pay · alipay_hk · kakaopay · touch_n_go · installment ผ่อนชำระ · mobile_banking_kbank / _scb / _bbl / _bay / _ktb แอปธนาคาร · truemoney_jumpapp · rabbit_linepay · shopeepay · grabpay)",
          "lines", "full"], ["bankMin",
            "ยอดขั้นต่ำที่แสดงแอปธนาคาร (บาท) เพราะ Opn คิด 10 บาทต่อรายการ · ยอดต่ำกว่านี้ลูกค้าใช้พร้อมเพย์แทน · ใส่ 0 = แสดงทุกยอด"],
      ["qrBase",
        "ข้อความในคิวอาร์พร้อมเพย์ของร้าน ระบบใช้สร้างคิวอาร์ที่ใส่ยอดให้เอง · ถ้าเปลี่ยนบัญชีรับเงิน ต้องเปลี่ยนรูปคิวอาร์และช่องนี้พร้อมกัน · เว้นว่าง = ใช้รูปคิวอาร์เดิม",
        "", "full"], ["currencies",
          "สกุลเงินที่ให้ลูกค้าเลือก บรรทัดละ 1 (THB USD EUR GBP JPY SGD AUD HKD CNY CHF DKK NOK SEK) · เว้นว่าง = ทั้งหมด · เว็บแสดงเฉพาะสกุลที่บัญชี Opn หรือ PayPal รับได้จริง",
          "lines", "full"], ["usdRate",
            "อัตราเงินบาทเป็นดอลลาร์ สำหรับแสดงราคาโดยประมาณในโหมดภาษาอังกฤษ เช่น 0.0296"], ["googlePayId",
              "Google Pay merchant ID (ใช้กับคีย์จริงเท่านั้น · เว้นว่างในโหมดทดสอบ)"], ["bank",
                "ธนาคาร (ใส่ 4 ช่องนี้เฉพาะตอนเปิดช่องทาง โอนเงินแล้วแนบสลิป · ข้อมูลอยู่ในไฟล์ข้อมูลของเว็บที่ทุกคนเปิดอ่านได้)"],
      ["name", "ชื่อบัญชี"], ["acc",
        "เลขบัญชี (เว้นว่างได้ ถ้าใช้คิวอาร์อย่างเดียว)"], ["qr",
          "รูปคิวอาร์รับเงิน: วางรูปที่ เว็บ\\pay\\qr.jpg แล้วพิมพ์ pay/qr.jpg ในช่องนี้"],
      ["hours", "ตรวจยอดภายในกี่ชั่วโมง"], ["note", "ข้อความใต้ข้อมูลรับเงิน", "long", "full"]]
  };
  var W = PL.map(function (p) {
    return ["watch." + p[0], "ลิงก์คลิปเวอร์ชันเล่า · " + p[1], "url"];
  }), SG = PL.map(function (p) {
    return ["song." + p[0], "ลิงก์เวอร์ชันเพลง · " + p[1], "url"];
  });
  var LIST = {
    episodes: {
      name: "ตอน",
      label: function (e) {
        return (e.date ? e.date + " " + (e.time || "18:00") : "ยังไม่กำหนดวัน") + " · " + (e.title
          || "");
      },
      flag: function (e) {
        return PL.some(function (p) {
          return ok((e.watch || {})[p[0]]);
        }) ? ["ok", "มีลิงก์คลิป"] : ["no", "ยังไม่มีลิงก์"];
      },
      blank: function () {
        var n = S.episodes.length + 1, no = (n < 10 ? "0" : "") + n;
        return {
          id: "E" + no,
          no: no,
          title: "",
          topic: "",
          date: "",
          time: "18:00",
          cover: "img/E" + no + ".jpg",
          songTitle: "",
          songDate: "",
          watch: {},
          song: {}
        };
      },
      fields: [["id", "รหัสผลิต (E01)"], ["no", "เลขภายใน (ไม่แสดงบนเว็บและแคปชัน)"], ["title",
        "ชื่อตอน", "", "full"],
        ["topic", "หัวข้อ (ใช้กรองบนเว็บ)"], ["date", "วันปล่อย", "date"], ["time",
          "เวลาปล่อย เวลาไทย (เช่น 18:00)"], ["cover",
            "ไฟล์ปก (img/E01.jpg)"]].concat(W, [["songTitle", "ชื่อเพลง"], ["songDate",
              "วันปล่อยเวอร์ชันเพลง", "date"]], SG)
    },
    freebies: {
      name: "เช็กลิสต์",
      label: function (f) {
        return f.title || "(ยังไม่ตั้งชื่อ)";
      },
      flag: function (f) {
        return f.keyword ? ["", "LINE: " + f.keyword] : ["no", "ไม่มีคำสั่ง LINE"];
      },
      blank: function () {
        return {
          id: "free" + (S.freebies.length + 1),
          title: "",
          from: "",
          keyword: "",
          items: [],
          note: ""
        };
      },
      fields: [["title", "ชื่อเช็กลิสต์", "", "full"], ["id", "รหัส (อังกฤษ ไม่เว้นวรรค ใช้ในลิงก์)"],
        ["from", "จากตอน (E02)"], ["keyword", "คำที่ให้คนพิมพ์ใน LINE เพื่อรับไฟล์"], ["items",
          "รายการ (บรรทัดละ 1 ข้อ)", "lines", "full"], ["note", "หมายเหตุท้ายแผ่น", "long", "full"]]
    },
    products: {
      name: "ของแนะนำ",
      label: function (p) {
        return p.name || "(ยังไม่ตั้งชื่อ)";
      },
      flag: function (p) {
        return ok(p.url) ? (p.on === false ? ["", "ซ่อนอยู่"] : ["ok", p.network || "มีลิงก์"]) : ["no",
          "ยังไม่ใส่ลิงก์"];
      },
      blank: function () {
        return {
          id: "p" + Date.now(),
          name: "",
          why: "",
          ep: "",
          cat: "",
          network: "Shopee",
          url: "",
          on: true
        };
      },
      fields: [["name", "ชื่อของ"], ["cat", "หมวด"], ["why", "ใช้ทำอะไร (1 บรรทัด)", "", "full"], ["ep",
        "พูดถึงในตอน (E03)"], ["network", "ร้านหรือเครือข่าย", ["Shopee", "Lazada", "TikTok Shop",
          "ร้านอื่น"]], ["url", "ลิงก์แอฟฟิลิเอตของคุณ", "url", "full"], ["on", "แสดงบนเว็บ", "bool"]]
    },
    services: {
      name: "บริการ",
      label: function (x) {
        return x.title || "(ยังไม่ตั้งชื่อ)";
      },
      flag: function (x) {
        return ok(x.url) ? ["ok", "เปิดแล้ว"] : ["", x.status || "ยังไม่เปิด"];
      },
      blank: function () {
        return { title: "", text: "", status: "ยังไม่เปิดรับ", price: "", url: "" };
      },
      /* 27 Nov 2026: every field here is saved in data.js, a public file. The page hides a service that is not open,
         but the file does not. The internal to-do field left this form. Fill text and price only near the opening date. */
      fields: [["title", "ชื่อบริการ"], ["status", "สถานะ (ไม่แสดงบนหน้าเว็บ)"], ["text",
        "รายละเอียด (ใส่เมื่อใกล้เปิดรับ · ช่องนี้อยู่ในไฟล์ข้อมูลของเว็บที่ทุกคนเปิดอ่านได้ แม้หน้าเว็บยังไม่แสดง)",
        "long", "full"], ["price", "ราคา (ใส่เมื่อใกล้เปิดรับ · อยู่ในไฟล์ข้อมูลของเว็บเช่นกัน)"], ["url",
          "ลิงก์จอง (ใส่แล้ว = เปิดรับ)", "url"]]
    },
    shop: {
      name: "สินค้าของช่อง",
      label: function (x) {
        return x.title || "(ยังไม่ตั้งชื่อ)";
      },
      flag: function (x) {
        return ok(x.url) ? ["ok", "เปิดขาย"] : ["", x.status || "ยังไม่เปิด"];
      },
      blank: function () {
        return {
          title: "",
          text: "",
          status: "กำลังทำ",
          price: "",
          url: "",
          page: "",
          cta: ""
        };
      },
      fields: [["title", "ชื่อสินค้า"], ["status", "ป้ายเมื่อยังไม่เปิดขาย"], ["page",
        "หน้าในเว็บนี้ที่มีรายละเอียด (เช่น sheets.html)"], ["cta", "ข้อความบนปุ่มไปหน้านั้น"], ["text",
          "รายละเอียดสั้น", "long", "full"], ["price", "ราคา (แสดงเมื่อเปิดขาย)"], ["url",
            "ลิงก์หน้าขาย (ใส่แล้ว = เปิดขาย)", "url"]]
    },
    music: {
      name: "เพลง",
      label: function (x) {
        return x.title || "(ยังไม่ตั้งชื่อ)";
      },
      flag: function (x) {
        return ok(x.url) ? ["ok", "มีลิงก์"] : ["no", "ยังไม่มีลิงก์"];
      },
      blank: function () {
        return { title: "", text: "", url: "" };
      },
      fields: [["title", "ชื่อ"], ["text", "คำอธิบายสั้น"], ["url", "ลิงก์", "url", "full"]]
    },
    faq: {
      name: "คำถาม",
      label: function (x) {
        return x.q || "(ยังไม่ตั้งคำถาม)";
      },
      blank: function () {
        return { q: "", a: "" };
      },
      fields: [["q", "คำถาม", "", "full"], ["a", "คำตอบ", "long", "full"]]
    },
    // ผู้ช่วยตอบคำถามและแถบประกาศ (30 ต.ค. 2026): แก้ที่นี่แล้วกดบันทึกขึ้นเว็บ
    botfaq: {
      name: "คำตอบของผู้ช่วย",
      label: function (x) {
        return x.q || "(ยังไม่ตั้งคำถาม)";
      },
      flag: function (x) {
        return x.top ? ["ok", "แสดงเป็นปุ่มแรก"] : null;
      },
      blank: function () {
        return {
          id: "q" + Date.now().toString(36),
          q: "",
          qEn: "",
          k: "",
          a: "",
          aEn: "",
          href: ""
        };
      },
      fields: [["q", "คำถาม", "", "full"], ["k", "คำที่คนมักพิมพ์ (เว้นวรรคระหว่างคำ)", "", "full"],
        ["a", "คำตอบ", "long", "full"], ["href", "ลิงก์อ่านต่อ เช่น sheets.html#packs", "", "full"],
        ["qEn", "คำถามภาษาอังกฤษ", "", "full"], ["aEn", "คำตอบภาษาอังกฤษ", "long", "full"]]
    },
    notices: {
      name: "ประกาศ",
      label: function (x) {
        return x.text || "(ยังไม่มีข้อความ)";
      },
      flag: function (x) {
        var d = new Date().toISOString().slice(0, 10);
        return (x.from && x.from > d) ? ["", "รอวันเริ่ม"] : (x.to && x.to < d) ? ["", "หมดเวลาแล้ว"] : ["ok",
          "กำลังแสดง"];
      },
      blank: function () {
        return {
          id: "n" + Date.now().toString(36),
          text: "",
          textEn: "",
          href: "",
          label: "",
          from: "",
          to: "",
          level: ""
        };
      },
      fields: [["text", "ข้อความประกาศ", "long", "full"], ["textEn", "ข้อความภาษาอังกฤษ", "long",
        "full"], ["href", "ลิงก์ เช่น sheets.html", "", "full"], ["label", "คำบนลิงก์"], ["from",
          "เริ่มวันที่ เช่น 2026-11-01"], ["to", "ถึงวันที่ เช่น 2026-11-30"], ["level",
            "ใส่ warn ถ้าเป็นเรื่องสำคัญ"]]
    },
    // สินค้าฝากขาย (26 ต.ค. 2026): ขายผ่านตะกร้าเดียวกับใบตรวจงาน · ส่วนแบ่งผู้ขายเก็บในชีตของร้าน ไม่ใส่ในเว็บ
    market: {
      name: "สินค้าฝากขาย",
      label: function (x) {
        return (x.id || "M-?") + " " + (x.title || "(ยังไม่ตั้งชื่อ)");
      },
      flag: function (x) {
        return x.sale === true && x.ok === true && +x.price > 0 ? ["ok", "วางขาย"] : x.ok === true ? ["",
          "ตรวจแล้ว ยังไม่เปิดขาย"] : ["no", "ยังไม่ตรวจสินค้า"];
      },
      blank: function () {
        var n = (S.market || []).length + 1, id = "M-" + ("00" + n).slice(-3);
        return {
          id: id,
          kind: "อีบุ๊ก",
          title: "",
          seller: "",
          sum: "",
          desc: "",
          price: "",
          img: "",
          delivery: "file",
          file: "MKT_" + id + ".pdf",
          format: "",
          consign: "",
          ok: false,
          sale: false
        };
      },
      fields: [["id", "รหัส (M-001 ห้ามซ้ำ)"], ["kind", "ประเภท", ["โปรแกรม", "หนังสือ", "อีบุ๊ก",
        "เทมเพลตหรือไฟล์", "คอร์สหรือคลิปสอน", "อื่น ๆ"]], ["title", "ชื่อสินค้า", "", "full"], ["seller",
          "ชื่อผู้ขาย (แสดงบนเว็บ)"], ["consign", "เลขใบสมัครฝากขาย (CS-…)"], ["sum",
            "สรุป 1 บรรทัด", "", "full"], ["desc", "รายละเอียด (ย่อหน้าละบรรทัด)", "long", "full"],
        ["format", "รูปแบบ เช่น PDF 120 หน้า · Windows 10 ขึ้นไป · ปกอ่อน A5"], ["price",
          "ราคา (บาท)"], ["img", "รูปสินค้า (img/market/M-001.jpg หรือ https://)"], ["delivery",
            "การส่งมอบ", ["file", "ship", "manual"]], ["file",
              "ชื่อไฟล์ในโฟลเดอร์ไดรฟ์ (เมื่อส่งมอบแบบ file เช่น MKT_M-001.pdf)"], ["ok",
                "ร้านตรวจสินค้าแล้ว", "bool"], ["sale", "เปิดขาย", "bool"]]
    }
  };
  function field(base, f) {
    var p = base + "." + f[0], v = get(S, p), ty = f[2] || "", cls = f[3] === "full" || ty === "long"
      || ty === "lines" ? ' class="full"' : "";
    if (ty === "bool") return '<label class="chk"><input type="checkbox" data-p="' + p + '" data-t="bool"'
      + (v !== false && v ? " checked" : "") + "> " + esc(f[1]) + "</label>";
    if (Array.isArray(ty)) return "<label" + cls + ">" + esc(f[1]) + '<select data-p="' + p + '">' + ty.map(function (o) {
      return "<option" + (o === v ? " selected" : "") + ">" + esc(o) + "</option>";
    }).join("") + "</select></label>";
    if (ty === "long") return "<label" + cls + ">" + esc(f[1]) + '<textarea data-p="' + p + '">' + esc(v)
      + "</textarea></label>";
    if (ty === "lines") return "<label" + cls + ">" + esc(f[1]) + '<textarea data-p="' + p + '" data-t="lines" rows="6">'
      + esc((v || []).join("\n")) + "</textarea></label>";
    return "<label" + cls + ">" + esc(f[1]) + '<input type="' + (ty === "date" ? "date" : ty === "url"
      ? "url" : "text") + '" data-p="' + p + '"' + (ty === "url" ? ' data-t="url" inputmode="url" placeholder="https://"' : "")
      + ' value="' + esc(v) + '"' + (ty === "url" && v && !ok(v) ? ' class="bad"' : "") + "></label>";
  }
  function objCard(key, title, hint) {
    return '<div class="card"><h2>' + title + "</h2>" + (hint ? '<p class="hint">' + hint + "</p>" : "")
      + '<div class="grid">' + OBJ[key].map(function (f) {
        return field(key, f);
      }).join("") + "</div></div>";
  }
  var openAt = {};
  function listCard(key, title, hint) {
    var L = LIST[key];
    return '<div class="card"><h2>' + title + ' <span class="tag">' + S[key].length + " รายการ</span></h2>"
      + (hint ? '<p class="hint">' + hint + "</p>" : "") + S[key].map(function (it, i) {
        var fl = L.flag ? L.flag(it) : null;
        return '<details class="it" data-list="' + key + '" data-i="' + i + '"' + (openAt[key] === i
          ? " open" : "") + '><summary><span class="t">' + esc(L.label(it)) + "</span>" + (fl ? '<span class="tag '
            + fl[0] + '">' + esc(fl[1]) + "</span>" : "") + '</summary><div class="bd"><div class="grid">'
          + L.fields.map(function (f) {
            return field(key + "." + i, f);
          }).join("") + '</div><div class="tools"><button class="sm" type="button" data-act="up" data-list="'
          + key + '" data-i="' + i + '">↑ เลื่อนขึ้น</button><button class="sm" type="button" data-act="down" data-list="'
          + key + '" data-i="' + i + '">↓ เลื่อนลง</button><button class="sm del" type="button" data-act="del" data-list="'
          + key + '" data-i="' + i + '">ลบรายการนี้</button></div></div></details>';
      }).join("") + '<div class="tools"><button type="button" data-act="add" data-list="' + key + '">+ เพิ่ม'
      + L.name + "</button></div></div>";
  }

  // ----- ภาพรวม -----
  function overview() {
    var L = S.links, rows = [], add = function (cls, t, d) {
      rows.push('<li><span class="' + cls + '">' + (cls === "ok" ? "✓" : cls === "no" ? "✗" : "!")
        + "</span><span>" + t + (d ? "<small>" + d + "</small>" : "") + "</span></li>");
    };
    var ch = ["tiktok", "youtube", "facebook", "instagram", "x"].filter(function (k) {
      return ok(L[k]);
    });
    add(ch.length >= 3 ? "ok" : ch.length ? "wa" : "no", "ช่องทาง " + ch.length + " จาก 5", ch.length < 5
      ? "ช่องที่ยังว่างจะขึ้นว่า “เร็ว ๆ นี้” บนเว็บ" : "");
    add(ok(L.line) ? "ok" : "no", "ลิงก์เพิ่มเพื่อน LINE", ok(L.line) ? "ปุ่มรับเช็กลิสต์ทาง LINE ทำงานแล้ว" : "ยังไม่ใส่ → เว็บจะให้เปิดฉบับพิมพ์เองแทน (ยังใช้ได้ แต่ไม่ได้รายชื่อผู้ติดตาม)");
    add(ok(S.site.url) ? "ok" : "wa", "ที่อยู่เว็บ", ok(S.site.url) ? esc(S.site.url) : "ใส่หลังเผยแพร่ เพื่อให้ชุดโพสต์สร้างลิงก์ติดตามผลได้");
    add(S.links.email ? "ok" : "wa", "อีเมลติดต่องาน", S.links.email ? "" : "สปอนเซอร์ติดต่อทางนี้");
    var withLink = S.episodes.filter(function (e) {
      return PL.some(function (p) {
        return ok((e.watch || {})[p[0]]);
      });
    });
    var late = S.episodes.filter(function (e) {
      return e.date && new Date(e.date + "T" + (/^\d\d:\d\d$/.test(e.time || "") ? e.time : "18:00")
        + ":00+07:00") <= new Date()
        && withLink.indexOf(e) < 0;
    });
    add(late.length ? "no" : "ok", "ตอนที่มีลิงก์คลิป " + withLink.length + " จาก " + S.episodes.length,
      late.length ? "ถึงวันปล่อยแล้วแต่ยังไม่ใส่ลิงก์: " + late.map(function (e) {
        return esc(e.title);
      }).join(" · ") : "ตอนที่ยังไม่ถึงวันปล่อยจะแสดงวันที่อัตโนมัติ");
    var ids = {}, dup = [];
    S.freebies.forEach(function (f) {
      if (ids[f.id]) dup.push(f.id);
      ids[f.id] = 1;
    });
    var kws = {}, dk = [];
    S.freebies.forEach(function (f) {
      if (f.keyword) {
        if (kws[f.keyword]) dk.push(f.keyword);
        kws[f.keyword] = 1;
      }
    });
    add(dup.length || dk.length ? "no" : "ok", "เช็กลิสต์ " + S.freebies.length + " ชุด", dup.length
      ? "รหัสซ้ำ: " + esc(dup.join(", ")) : dk.length ? "คำสั่ง LINE ซ้ำ: " + esc(dk.join(", ")) : "รหัสและคำสั่ง LINE ไม่ซ้ำกัน");
    var act = S.products.filter(function (p) {
      return p.on !== false && ok(p.url);
    }), nets = {};
    act.forEach(function (p) {
      nets[p.network] = 1;
    });
    add(act.length ? "ok" : "wa", "ของแนะนำที่ใส่ลิงก์แล้ว " + act.length + " จาก " + S.products.length,
      act.length ? "หมวด “ของที่ใช้ในคลิป” แสดงบนเว็บพร้อมข้อความเปิดเผยแอฟฟิลิเอต" : "ยังไม่ใส่ลิงก์ → หมวดนี้ถูกซ่อนจากเว็บ");
    if (Object.keys(nets).length > 1 && nets.Shopee) add("no",
      "มีลิงก์ Shopee ปนกับร้านอื่นในหน้าเดียวกัน",
      "ข้อกำหนด Shopee Affiliate ห้ามเนื้อหาที่มีลิงก์ Shopee มีลิงก์ไปแพลตฟอร์มซื้อขายอื่น ให้เลือกร้านเดียวต่อหนึ่งหน้า");
    var bad = [];
    (function walk(o, p) {
      if (o && typeof o === "object") Object.keys(o).forEach(function (k) {
        walk(o[k], p + "." + k);
      });
      else if (typeof o === "string" && /(^|\.)(url|tiktok|youtube|facebook|instagram|x|line|spotify)$/.test(p)
        && o && !ok(o)) bad.push(p.slice(1));
    })(S, "");
    add(bad.length ? "no" : "ok", "รูปแบบลิงก์", bad.length ? "ลิงก์ที่ไม่ได้ขึ้นต้นด้วย https:// : "
      + esc(bad.join(", ")) : "ทุกลิงก์ขึ้นต้นด้วย http(s)");
    var sh = S.sheets, rv = sh.filter(function (x) {
      return x.ok === true;
    }).length, sl = sh.filter(function (x) {
      return x.sale === true;
    }).length, apiOk = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(S.member.api
      || "");
    if (sh.length) {
      add(rv === sh.length ? "ok" : rv ? "wa" : "no", "ใบตรวจงาน " + sh.length + " งาน · ตรวจรายการแล้ว "
        + rv, rv < sh.length ? "ใบที่ยังไม่ตรวจจะขึ้นว่า “กำลังตรวจรายการ” และยังดาวน์โหลดไม่ได้ · ตรวจแล้วพิมพ์ ใช่ ในไฟล์ สินค้า\\เช็กชีต\\00_สถานะเช็กชีต.csv แล้วสั่งสร้างใบตรวจงานใหม่" : "ฉบับฟรีเปิดให้ดาวน์โหลดครบ");
      add(S.member.on === false ? "wa" : apiOk ? "ok" : "no", "ระบบสมาชิก", S.member.on === false
        ? "ปิดอยู่" : apiOk ? "ต่อกับหลังบ้านแล้ว" : (S.member.api ? "ที่อยู่หลังบ้านไม่ถูกรูปแบบ ต้องเป็น https://script.google.com/macros/s/…/exec" : "ยังเป็นโหมดทดลอง (ข้อมูลอยู่ในเบราว์เซอร์ของผู้ใช้เท่านั้น) · ทำตามไฟล์ รายได้\\หลังบ้านสมาชิก\\ติดตั้งหลังบ้านสมาชิก.md"));
      var lo = ["googleClientId", "lineChannelId", "facebookAppId", "tiktokClientKey"].filter(function (k) {
        return S.member[k];
      });
      // 7 Dec 2026 (SL-11): the Opn row shows only while an Opn channel is on; a secret key in the file always shows
      var skey = /^skey_/.test(String(S.pay.opnKey || ""));
      if (skey || opnOn()) add(skey ? "no" : /^pkey_/.test(String(S.pay.opnKey || ""))
        ? "ok" : "wa", "ชำระออนไลน์ (Opn Payments)", skey ? "ช่องนี้มีคีย์ลับ skey_ ลบออกทันที ห้ามขึ้นเว็บ · คีย์ลับใส่ใน Script properties ชื่อ OPN_SKEY เท่านั้น" : /^pkey_/.test(String(S.pay.opnKey
          || "")) ? (/^pkey_test_/.test(S.pay.opnKey) ? "คีย์ทดสอบ ยังไม่ตัดเงินจริง" : "คีย์จริง")
        + " · ต้องใส่ OPN_SKEY ใน Script properties ด้วย" : "ยังไม่ใส่คีย์ · สมัคร Opn Payments ตามคู่มือ");
      add(payNames().length ? "ok" : "wa", "ช่องทางชำระที่ลูกค้าเห็น", payNames().length ? esc(payNames().join(" · "))
        : "ยังไม่เปิดช่องทางใด · ตั้งในแท็บ สมาชิกและชำระเงิน");
      add(lo.length ? "ok" : "wa", "เข้าสู่ระบบด้วย Google LINE Facebook TikTok: เปิด " + lo.length
        + " จาก 4", lo.length < 4 ? "ทำตามคู่มือ รายได้\\หลังบ้านสมาชิก\\ติดตั้งหลังบ้านสมาชิก.md ส่วนที่ 2 · ปุ่มที่ยังไม่ตั้งจะไม่แสดง สมัครด้วยอีเมลได้เสมอ" : "");
      /* 27 Nov 2026: the transfer channel is hidden (pay.transfer false), so the bank data left data.js (a public file).
         No bank data is then the correct state, not a warning. A transfer channel that is open still needs it. */
      var tfOff = S.pay.transfer === false, accSet = !!(S.pay.name && (S.pay.acc || S.pay.qr)),
        accIn = !!(S.pay.bank || S.pay.name || S.pay.acc || S.pay.qr || S.pay.qrBase);
      add(tfOff ? (accIn ? "wa" : "ok") : S.pay.qr ? "ok" : "wa",
        "ข้อมูลบัญชีรับเงิน (โอนแล้วแนบสลิป)", tfOff ? (accIn
          ? "ปิดช่องทางโอนแล้ว แต่ยังมีข้อมูลบัญชีในไฟล์ข้อมูลของเว็บ ซึ่งทุกคนเปิดอ่านได้ · ลบ 5 ช่อง (ธนาคาร ชื่อบัญชี เลขบัญชี รูปคิวอาร์ ข้อความในคิวอาร์) ในแท็บ สมาชิกและชำระเงิน"
          : "ปิดช่องทางโอนแล้ว และไม่มีข้อมูลบัญชีในไฟล์ข้อมูลของเว็บ") : S.pay.qr ? esc(S.pay.qr)
        + " · ลูกค้าเห็นตอนชำระเงินเท่านั้น" : "วางรูปที่ เว็บ\\pay\\qr.jpg แล้วพิมพ์ pay/qr.jpg ในแท็บ สมาชิกและชำระเงิน");
      add(S.pay.on === true && apiOk && sl && (tfOff || accSet) ? "ok" : "wa", "รับชำระเงิน: " + (S.pay.on === true
        ? "เปิด" : "ปิด") + " · เปิดขาย " + sl + " ใบ", S.pay.on === true ? (!apiOk
          ? "เปิดรับเงินแต่ยังไม่ต่อหลังบ้าน ลูกค้าจะชำระเงินไม่ได้" : !tfOff && !accSet
          ? "เปิดช่องทางโอนเงิน แต่ยังไม่ใส่ชื่อบัญชี หรือยังไม่มีเลขบัญชีและรูปคิวอาร์" : sl
          ? "พร้อมขาย" : "ยังไม่เปิดขายใบใด") : "ใบที่เปิดขายได้ต้องตรวจรายการแล้วเท่านั้น");
    }
    return ccLinkCard() + todayCard() + siteCard() + linksCard() + '<div class="card"><h2>ความพร้อมของเว็บ</h2><p class="hint">ตรวจจากข้อมูลที่กรอกไว้ตอนนี้</p><ul class="chk">'
      + rows.join("") + "</ul></div>" +
      '<div class="card"><h2>วิธีใช้ 4 ขั้น</h2><ul class="chk"><li><span>1</span><span>แก้ข้อมูลในแท็บด้านบน<small>ระบบจำร่างไว้ในเครื่องนี้ให้เอง ปิดหน้าแล้วเปิดใหม่ยังอยู่</small></span></li><li><span>2</span><span>กด “บันทึกร่าง” แล้ว “ดูตัวอย่าง”<small>ร่างอยู่บนหลังบ้าน ลูกค้ายังไม่เห็น · แท็บตัวอย่างมีแถบสีเขียว “โหมดพรีวิว” · ทดลองซื้อ X-05 ในแท็บนั้นได้</small></span></li><li><span>3</span><span>กด “เผยแพร่”<small>ยืนยัน 2 ครั้ง · ฉบับเดิมถูกเก็บไว้ กด “ย้อนกลับ” ได้ทันทีถ้าพบปัญหา · ต้องใส่ GITHUB_TOKEN ใน Script properties (ข้อ D15) · ถ้ายังไม่ใส่ ให้กด “ดาวน์โหลด data.js” แล้วอัปโหลดเอง</small></span></li><li><span>4</span><span>รอราว 1–2 นาที แล้วเปิดเว็บดู<small>ปิดปรับปรุงได้ที่การ์ด “ร่าง · เผยแพร่ · ปิดปรับปรุง” ด้านบน · ประวัติการแก้ทุกครั้งอยู่ใน GitHub</small></span></li></ul></div>';
  }

  // ----- ชุดโพสต์ -----
  var kitEp = ((S.episodes.filter(function (e) { // the next clip by its release day, else the first one
    return e.date && new Date(e.date + "T23:59:59+07:00") > new Date();
  }).sort(function (a, b) {
    return a.date < b.date ? -1 : 1;
  })[0]) || S.episodes[0] || {}).id, kitVer = "voice";
  var AI = "ภาพและเพลงเป็นภาพจำลองเพื่ออธิบายหลักการ ไม่ใช่โครงการจริง · บทและข้อเท็จจริงเขียนและตรวจโดยคน"; // 7 พ.ย. 2026 กฎข้อ 32: ไม่เขียนว่าทำโดย AI ในข้อความสาธารณะ · ป้ายเนื้อหาสังเคราะห์กดที่แพลตฟอร์มตอนอัปโหลดตามเดิม
  function utm(src, med, camp) {
    var u = (S.site.url || "").replace(/\/+$/, "");
    return ok(u) ? u + "/?utm_source=" + src + "&utm_medium=" + med + "&utm_campaign=" + camp : "";
  }
  function cut(s, n) {
    return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
  }
  function kit() {
    var e = S.episodes.filter(function (x) {
      return x.id === kitEp;
    })[0];
    if (!e) return "";
    if (!S.posts[e.id]) S.posts[e.id] = { caption: "", tags: "", question: "", free: "" };
    var P = S.posts[e.id], song = kitVer === "song", L = S.links, show = S.brand.show || "", f = S.freebies.filter(function (x) {
      return x.id === P.free;
    })[0];
    var camp = e.id + (song ? "s" : ""), cap = song ? "เวอร์ชันเพลงของ " + e.title
      + " · เพลง “" + (e.songTitle || "") + "” เนื้อร้องมาจากบทของตอน" : (P.caption || e.title);
    var tags = (P.tags || "") + (song ? " #เวอร์ชันเพลง" : ""), q = P.question || "";
    var lineKw = f && f.keyword && (L.lineId || ok(L.line)) ? "อยากได้เช็กลิสต์ของตอนนี้ พิมพ์คำว่า “"
      + f.keyword + "” ใน LINE" + (L.lineId ? " " + L.lineId : "") : "";
    var out = [], add = function (t, v, tip) {
      v = v.trim();
      out.push('<div class="kit"><div class="top"><b>' + t + '</b><span class="tag">' + v.length + ' ตัวอักษร</span><button class="sm" type="button" data-act="copy">คัดลอก</button></div><textarea readonly rows="'
        + Math.min(9, Math.max(2, Math.ceil(v.length / 60) + (v.match(/\n/g) || []).length)) + '">'
        + esc(v) + "</textarea>" + (tip ? "<small>" + tip + "</small>" : "") + "</div>");
    };
    var ytT = cut(song ? "เพลง “" + (e.songTitle || "") + "” | " + show + " เวอร์ชันเพลง" : e.title
      + " | " + show, 100);
    add("YouTube Shorts · ชื่อคลิป", ytT, "ไม่เกิน 100 ตัวอักษร คำสำคัญอยู่ต้นชื่อ");
    add("YouTube Shorts · คำอธิบาย", cap + (q && !song ? "\n\n" + q : "") + "\n\n" + (f ? "เช็กลิสต์ฟรีของตอนนี้อยู่ที่ลิงก์หน้าช่อง" : "ดูทุกตอนและเช็กลิสต์ฟรีที่ลิงก์หน้าช่อง")
      + "\n" + AI + "\n" + tags + " #Shorts",
      "ลิงก์ในคำอธิบายและคอมเมนต์ของ Shorts กดไม่ได้ ให้ใส่ลิงก์เว็บไว้ที่หน้าช่อง · ตอนอัปโหลดตอบ “ใช่” ที่ข้อเนื้อหาดัดแปลงหรือสังเคราะห์ · อัปโหลดปก "
      + e.id + (song ? "_ปก_เพลง.jpg" : "_ปก.jpg") + " ที่ YouTube Studio บนคอมพิวเตอร์");
    add("TikTok · แคปชัน", cap + (q && !song ? " " + q : "") + "\n" + tags,
      "เปิดป้าย “สร้างโดย AI” · เลือกปกจากไฟล์ปก · ลิงก์เว็บใส่ที่โปรไฟล์ (ต้องมีผู้ติดตาม 1,000 คน หรือเป็นบัญชีธุรกิจ) · ถ้าคลิปพูดถึงสินค้าหรือมีลิงก์ขาย ให้เปิด “เปิดเผยเนื้อหาเชิงพาณิชย์”");
    add("Facebook และ Instagram Reels · แคปชัน", cap + (q && !song ? "\n" + q : "") + "\n" + AI + "\n"
      + tags, "อัปโหลดปกเดียวกัน · เปิดป้าย AI · ไม่ใส่ลิงก์ในตัวโพสต์");
    var fb = utm("facebook", "comment", camp);
    add("Facebook · คอมเมนต์แรก (ปักหมุด)", (q && !song ? q + "\n" : "") + (lineKw ? lineKw + "\n" : "")
      + (fb ? (f ? "อ่านเช็กลิสต์บนเว็บ: " : "ดูทุกตอน: ") + fb : ""),
      "วางลิงก์ในคอมเมนต์แทนตัวโพสต์ เพราะเพจที่ไม่ได้สมัครสมาชิกยืนยันตัวตนอาจถูกจำกัดโพสต์ที่มีลิงก์เหลือเดือนละ 2 โพสต์");
    var xl = utm("x", "post", camp);
    add("X · โพสต์", cut(cap, 280 - (xl ? xl.length + 1 : 0) - 1) + (xl ? "\n" + xl : ""),
      "ไม่เกิน 280 ตัวอักษรรวมลิงก์ · แนบคลิปหรือปก");
    add("TikTok และ YouTube · คอมเมนต์ปักหมุด", (song ? "ฟังแล้วท่อนไหนติดหูที่สุด?" : q) + (lineKw
      ? "\n" + lineKw : ""), "ถามคำถามที่ตอบได้จริง ไม่ใช้ประโยคล่อให้พิมพ์คำเดียวเพื่อแลกของ");
    var w = "";
    ["tiktok", "youtube", "facebook", "instagram"].some(function (k) {
      var u = ((song ? e.song : e.watch) || {})[k];
      if (ok(u)) {
        w = u;
        return true;
      }
      return false;
    });
    add("LINE · ข้อความบรอดแคสต์", (song ? "เวอร์ชันเพลงมาแล้ว: “" + (e.songTitle || "") + "” จาก "
      + e.title : "คลิปใหม่: " + e.title) + (w ? "\n" + w : "") + (f && f.keyword && !song
        ? "\nอยากได้เช็กลิสต์ของตอนนี้ พิมพ์ “" + f.keyword + "” ได้เลย" : ""),
      "บรอดแคสต์ 1 ครั้งใช้โควตาเท่าจำนวนเพื่อนที่ได้รับ (แพ็กเกจฟรี 300 ข้อความต่อเดือน) · ถ้ายังไม่มีลิงก์คลิป ให้ใส่ลิงก์ในแท็บ ตอน ก่อน");
    return out.join("");
  }
  function kitTab() {
    var e = S.episodes.filter(function (x) {
      return x.id === kitEp;
    })[0] || {};
    if (!S.posts[kitEp]) S.posts[kitEp] = { caption: "", tags: "", question: "", free: "" };
    var base = "posts." + kitEp;
    return '<div class="card"><h2>ชุดโพสต์พร้อมคัดลอก</h2><p class="hint">เลือกตอนและเวอร์ชัน ระบบประกอบข้อความของทุกแพลตฟอร์มให้ ตามกฎของแต่ละที่</p><div class="grid"><label>ตอน<select id="kit-ep">'
      + S.episodes.map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (x.id === kitEp ? " selected" : "") + ">" + esc((x.date
          ? x.date + " · " : "") + x.title) + "</option>";
      }).join("") + '</select></label><label>เวอร์ชัน<select id="kit-ver"><option value="voice"' + (kitVer === "voice"
        ? " selected" : "") + '>เวอร์ชันเล่า (พากย์)</option><option value="song"' + (kitVer === "song"
          ? " selected" : "") + ">เวอร์ชันเพลง</option></select></label></div></div>" +
      '<div class="card"><h2>ข้อความต้นทางของ ' + esc(e.title) + '</h2><p class="hint">แก้ตรงนี้แล้วข้อความด้านล่างเปลี่ยนตาม</p><div class="grid">'
      + field(base, ["caption", "แคปชันหลัก", "long", "full"]) + field(base, ["question",
        "คำถามท้ายคลิป"]) + field(base, ["tags", "แฮชแท็ก 5 ตัว"]) + "<label>เช็กลิสต์ของตอนนี้<select data-p=\""
      + base + '.free" data-re="1"><option value="">ไม่มี</option>' + S.freebies.map(function (f) {
        return '<option value="' + esc(f.id) + '"' + (f.id === S.posts[kitEp].free ? " selected" : "")
          + ">" + esc(f.title) + "</option>";
      }).join("") + '</select></label></div></div><div class="card" id="kit-out">' + kit() + "</div>";
  }

  // ----- ลิงก์สั้นและติดตามผล -----
  function linksTab() {
    var u = (S.site.url || "").replace(/\/+$/, ""), base = ok(u) ? u : "https://เว็บของคุณ";
    var rows = [["line", "เพิ่มเพื่อน LINE"], ["tiktok", "ช่อง TikTok"], ["youtube",
      "ช่อง YouTube"], ["facebook", "เพจ Facebook"]].concat(S.episodes.slice(0, 2).map(function (e) {
        return [e.id, "คลิป " + e.title + " (ใส่ s ต่อท้าย = เวอร์ชันเพลง)"];
      }), S.freebies.slice(0, 2).map(function (f) {
        return ["free-" + f.id, "เช็กลิสต์: " + f.title];
      }), [["shop-1", "สินค้าของช่องลำดับที่ 1"]]);
    return '<div class="card"><h2>ลิงก์สั้นของช่อง</h2><p class="hint">ใช้หน้า go.html เป็นตัวกลาง: แปะลิงก์นี้ในโปรไฟล์ คำอธิบายคลิป หรือคิวอาร์ แล้วเปลี่ยนปลายทางได้จากหลังบ้านโดยไม่ต้องไล่แก้ทุกโพสต์ · ใช้กับลิงก์ของช่องเอง ส่วนลิงก์แอฟฟิลิเอตให้ใช้ลิงก์ตรงจากโปรแกรม</p><table><thead><tr><th>ปลายทาง</th><th>ลิงก์ที่ใช้แปะ</th></tr></thead><tbody>'
      + rows.map(function (r) {
        return "<tr><td>" + esc(r[1]) + "</td><td><code>" + esc(base + "/go.html?to=" + r[0] + "&from=tiktok")
          + "</code></td></tr>";
      }).join("") + '</tbody></table><p class="hint" style="margin-top:10px">ค่า from = ที่มา เช่น tiktok, youtube, facebook, x, line, qr · ถ้าใส่รหัส GA4 ไว้ ระบบจะนับการกดแยกตามที่มาให้</p></div>'
      +
      '<div class="card"><h2>ตัวสร้างลิงก์ติดตามผล (UTM)</h2><p class="hint">ต่อท้ายลิงก์เว็บ เพื่อดูใน Google Analytics ว่าคนมาจากช่องไหน โพสต์ไหน</p><div class="grid"><label>ลิงก์ปลายทาง<input type="url" id="u-base" value="'
      + esc(ok(u) ? u + "/" : "") + '" placeholder="https://"></label><label>ที่มา (source)<select id="u-src"><option>tiktok</option><option>youtube</option><option>facebook</option><option>instagram</option><option>x</option><option>line</option><option>qr</option></select></label><label>ตำแหน่ง (medium)<select id="u-med"><option>bio</option><option>comment</option><option>description</option><option>post</option><option>broadcast</option><option>richmenu</option></select></label><label>แคมเปญ (เช่น E03)<input type="text" id="u-camp" value="'
      + esc(kitEp || "") + '"></label><label class="full">ผลลัพธ์<input type="text" id="u-out" readonly></label></div><div class="tools"><button type="button" data-act="copyutm">คัดลอกลิงก์</button></div></div>'
      +
      '<div class="card"><h2>ตั้งชื่อรหัสติดตามของโปรแกรมแอฟฟิลิเอต</h2><p class="hint">ตอนสร้างลิงก์ในหน้าโปรแกรม ให้ใส่รหัสย่อยแบบเดียวกันทุกครั้ง จะรู้ว่ารายได้มาจากช่องไหน ตอนไหน</p><table><thead><tr><th>ช่อง</th><th>รหัสย่อยที่ 1 (ช่อง)</th><th>รหัสย่อยที่ 2 (ตอน)</th><th>ตัวอย่าง</th></tr></thead><tbody><tr><td>เว็บ</td><td>web</td><td>E03</td><td><code>web-E03</code></td></tr><tr><td>YouTube</td><td>yt</td><td>E03</td><td><code>yt-E03</code></td></tr><tr><td>Facebook</td><td>fb</td><td>E03</td><td><code>fb-E03</code></td></tr><tr><td>X</td><td>x</td><td>E03</td><td><code>x-E03</code></td></tr><tr><td>LINE</td><td>line</td><td>E03</td><td><code>line-E03</code></td></tr></tbody></table></div>';
  }
  function drawUtm() {
    var b = $("u-base");
    if (!b) return;
    var v = b.value.trim();
    $("u-out").value = ok(v) ? v + (v.indexOf("?") < 0 ? "?" : "&") + "utm_source=" + $("u-src").value
      + "&utm_medium=" + $("u-med").value + "&utm_campaign=" + encodeURIComponent($("u-camp").value.trim()) : "";
  }

  // ----- ใบตรวจงาน (รายการสร้างจากไฟล์ต้นทางด้วย gen_sheets.ps1 · ที่นี่แก้ได้เฉพาะราคาและการเปิดขาย) -----
  function sheetTab() {
    var row = function (key, x, i, sub, flag) {
      return '<details class="it"' + (openAt[key] === i ? " open" : "") + ' data-list="' + key + '" data-i="'
        + i + '"><summary><span class="t">' + esc(x.id + " " + x.title) + '</span><span class="tag '
        + flag[0] + '">' + esc(flag[1]) + '</span></summary><div class="bd"><p class="hint">' + esc(sub)
        + '</p><div class="grid">' + field(key + "." + i, ["price",
          "ราคาแบบซื้อฉบับนี้ เก็บได้ตลอด (บาท)"]) + field(key + "." + i, ["priceU",
            "ราคาแบบรับฉบับใหม่ตลอด (บาท · ว่าง = ไม่ขายแบบนี้)"]) + field(key + "." + i, ["sale",
              "เปิดขาย", "bool"]) + "</div></div></details>";
    };
    var pr = function (x) {
      return "฿" + x.price + (+x.priceU > 0 ? " / รับฉบับใหม่ ฿" + x.priceU : "");
    };
    var a = S.sheets.map(function (x, i) {
      return row("sheets", x, i, (x.hidden === true ? "รายการทดสอบของร้าน ซ่อนจากหน้าร้าน · ซื้อได้เฉพาะอีเมลใน ADMIN_EMAILS หรือ TEST_BUYERS · ไฟล์ที่ส่ง = ไฟล์ของ "
        + (x.of || "-") + " · ลิงก์ซื้อ member.html?buy=" + x.id : x.group + " · ฟรี " + x.nFree + " จุด · มืออาชีพ "
        + x.nPro + " ข้อ " + x.pages + " หน้า"), x.hidden === true ? ["", "ทดสอบ (ซ่อน) " + pr(x)] : x.ok === true
        ? (x.sale === true ? ["ok", "เปิดขาย " + pr(x)] : ["", "ตรวจแล้ว ยังไม่เปิดขาย"]) : ["no",
          "ร่าง รอตรวจรายการ"]);
    }).join("");
    var b = S.bundles.map(function (x, i) {
      return row("bundles", x, i, (x.items || []).join(" · "), x.sale === true ? ["ok", "เปิดขาย "
        + pr(x)] : ["", "ยังไม่เปิดขาย " + pr(x)]);
    }).join("");
    return '<div class="card"><h2>ใบตรวจงาน <span class="tag">' + S.sheets.filter(function (x) {
      return x.hidden !== true;
    }).length + ' งาน</span></h2><p class="hint">เนื้อหาแก้ที่ไฟล์ สินค้า\\เช็กชีต\\ต้นทาง แล้วสั่งสร้างใบตรวจงานใหม่ · ใบที่เป็นร่างจะไม่ถูกขายแม้ติ๊กเปิดขาย · ราคาที่ตั้งไว้ตอนนี้เป็นราคาเสนอ</p>'
      + (a || '<p class="hint">ยังไม่มีใบตรวจงาน</p>') + "</div>" + '<div class="card"><h2>ชุดรวม <span class="tag">'
      + S.bundles.length + ' ชุด</span></h2><p class="hint">ชุดรวมขายได้เมื่อทุกใบในชุดตรวจรายการแล้ว</p>'
      + b + "</div>" +
      '<div class="card"><h2>ใบที่กำลังทำ</h2><p class="hint">แสดงในหน้าใบตรวจงาน เพื่อบอกว่าจะมีอะไรเพิ่ม</p><label class="full">รายการ (บรรทัดละ 1 งาน)<textarea data-p="sheetsNext" data-t="lines" rows="6">'
      + esc(S.sheetsNext.join("\n")) + "</textarea></label></div>";
  }

  // ----- ร้าน: คำสั่งซื้อ ยอดขาย สมาชิก คำถาม สต็อก (ต่อหลังบ้าน Code.gs ด้วยรหัสหลังบ้าน) -----
  var SHOP = null, shopErr = "", shopBusy = false, shopFilter = "ต้องทำ", shopQ = "", AK = "build_admin_key";
  var shopGrp = ""; // 11 Dec 2026 (wave 3): order group chip (" = all)
  var STN = {
    "รอชำระ": "wait",
    "รอตรวจ": "check",
    "ชำระแล้ว": "paid",
    "สลิปไม่ผ่าน": "reject",
    "ยกเลิก": "cancel",
    "คืนเงิน": "cancel" // 4 Dec 2026 (S1): refunded order, same look as a cancelled order
  };
  // 7 Dec 2026 (SL-11): the payment flags of data.js (S = the copy being edited). Texts about slip payment and Opn
  // show only while these flags say the channel is on (now: pay.transfer false, methods ["stripe"]).
  var NOT_OPN = ["stripe", "paypal", "lemon"];
  function payMethods() {
    return S.pay && Array.isArray(S.pay.methods) ? S.pay.methods : [];
  }
  function slipOn() {
    return !(S.pay && S.pay.transfer === false);
  }
  function opnOn() {
    return payMethods().some(function (m) {
      return NOT_OPN.indexOf(String(m)) < 0;
    });
  }
  // the channels a customer sees, in plain words
  function payNames() {
    var nm = { stripe: "บัตรผ่าน Stripe", paypal: "PayPal", lemon: "Lemon Squeezy" }, out = payMethods().map(function (m) {
      return nm[m] || String(m) + " (Opn)";
    });
    if (slipOn()) out.unshift("โอนเงินแล้วแนบสลิป");
    return out;
  }
  // หลังบ้านออนไลน์ (27 ต.ค. 2026): ไม่จำรหัสหลังบ้านในเครื่องแล้ว · เข้าระบบครั้งเดียวได้บัตรผ่านชั่วคราว เก็บในแท็บนี้เท่านั้น (ปิดแท็บ = ออกจากระบบ)
  try {
    localStorage.removeItem(AK);
  } catch (e) {}
    var TK = "build_admin_tok", TW = "build_admin_who", loginErr = "", loginBusy = false, GH = { sha: "",
      on: null, at: "", err: "" };
  function tokGet() {
    try {
      return sessionStorage.getItem(TK) || "";
    } catch (e) {
      return "";
    }
  }
  function tokWho() {
    try {
      return sessionStorage.getItem(TW) || "";
    } catch (e) {
      return "";
    }
  }
  // 4 Dec 2026 (S1): the role of this login (owner, staff, viewer) from the back end. The page only hides buttons;
  // the back end checks the role on every admin action.
  var TR = "build_admin_role";
  function tokRole() {
    try {
      return sessionStorage.getItem(TR) || "";
    } catch (e) {
      return "";
    }
  }
  // 11 Dec 2026 (wave 3, owner D17): 4 roles; manager added
  var ROLE_TH = {
    owner: "เจ้าของร้าน",
    manager: "ผู้จัดการ",
    staff: "พนักงาน",
    viewer: "ดูอย่างเดียว"
  },
    ROLE_RANK = { viewer: 1, staff: 2, manager: 3, owner: 4 };
  function roleTh(r) {
    return ROLE_TH[r] || "";
  }
  function curRole() {
    return SHOP && SHOP.role ? SHOP.role : tokRole();
  }
  function isOwner() {
    var r = curRole();
    return r ? r === "owner" : !live();
  }
  // manager or owner (coupon changes, full customer e-mails); the demo page has no role and acts as the owner
  function isMgr() {
    var r = curRole();
    return r ? (ROLE_RANK[r] || 0) >= 3 : !live();
  }
  // 11 Dec 2026 (wave 3): the tabs of this login from the back end (login answer, then adminSummary) · null = not
  // known (demo page or an older back end): then only the owner rule hides tabs
  // The stored list is bound to its token ({k: hash of the token, t: tabs}), so a list of an earlier login is never used.
  var TT = "build_admin_tabs";
  function srvTabs() {
    if (SHOP && SHOP.tabs instanceof Array) return SHOP.tabs;
    try {
      var j = JSON.parse(sessionStorage.getItem(TT) || "null"), t = tokGet();
      return t && j && j.k === hashOf(t) && j.t instanceof Array ? j.t : null;
    } catch (e) {
      return null;
    }
  }
  function tokSet(t, who, role, tabs) {
    try {
      if (t) {
        sessionStorage.setItem(TK, t);
        sessionStorage.setItem(TW, who || "");
        sessionStorage.setItem(TR, role || "");
        if (tabs instanceof Array) sessionStorage.setItem(TT, JSON.stringify({ k: hashOf(t), t: tabs.slice(0,
          20).map(String) }));
        else if (tabs !== undefined) sessionStorage.removeItem(TT);
      } else {
        sessionStorage.removeItem(TK);
        sessionStorage.removeItem(TW);
        sessionStorage.removeItem(TR);
        sessionStorage.removeItem(TT);
      }
    } catch (e) {}
  }
  function akGet() {
    return tokGet();
  }
  function live() {
    return !!(BB() && !BB().demo);
  }
  function gated() {
    return (live() || /[?&]gate=1/.test(location.search)) && !tokGet();
  }
  // ทุกคำสั่งหลังบ้านผ่านทางนี้: แนบบัตรผ่าน · บัตรหมดอายุ = กลับไปหน้าเข้าสู่ระบบ
  function adm(action, data) {
    var d = {};
    Object.keys(data || {}).forEach(function (k) {
      d[k] = data[k];
    });
    if (tokGet()) d.adminToken = tokGet();
    return BB().callAdmin(action, d, "").catch(function (e) {
      if (/หมดเวลาเข้าหลังบ้าน|ครบเวลาเข้าหลังบ้าน/.test(e.message || "")) { // 11 Dec 2026 (wave 3): 12-hour limit and sign out everywhere
        tokSet("");
        SHOP = null;
        refundNote = []; // 7 Dec 2026 (SL-12): the last refund result is owner data too
        ccReset(); // 6 Dec 2026 (OWN-15): owner data does not stay in memory after the session ends
        w3Reset();
        loginErr = e.message;
        render();
      }
      throw e;
    });
  }
  function BB() {
    return window.BUILD;
  }
  function money(n) {
    return "฿" + Number(n || 0).toLocaleString("th-TH");
  }
  function wh(iso) {
    return BB() && iso ? BB().when(iso) : "";
  }
  function stTag(s) {
    return '<span class="st ' + (STN[s] || "") + '">' + esc(s) + "</span>";
  }
  function sheetTitle(id) {
    var b = BB(), x = b ? b.find(id) : null, up = b && b.isUpd && b.isUpd(id);
    return (x ? b.baseOf(id) + " " + x.title : id) + (up ? " · แบบรับฉบับใหม่ตลอด" : "");
  }
  function shopLoad() {
    if (!BB()) {
      shopErr = "โหลด app.js ไม่ได้";
      render();
      return;
    }
    shopBusy = true;
    shopErr = "";
    if (SHOPTABS.indexOf(tab) >= 0) render();
    adm("adminSummary", {}).then(function (r) {
      SHOP = r;
      SHOP._at = new Date().toISOString();
      CR = r.chats || null;
      shopBusy = false;
      // 7 Dec 2026 (SL-11 / D13): on another tab only the tab bar is drawn again (to-do counts, role),
      // so text typed in the command center stays. A role that is not owner leaves the command center at once.
      if (SHOPTABS.indexOf(tab) >= 0 || tab === "cc" && !isOwner()) render();
      else navDraw();
    })
      .catch(function (e) {
        shopErr = e.message || "โหลดไม่สำเร็จ";
        shopBusy = false;
        if (SHOPTABS.indexOf(tab) >= 0) render();
      });
  }
  // 7 Dec 2026 (SL-12): result of the last refund action, shown above the order list until the next refund action.
  // A toast is gone in 2 seconds, too short to read a list of orders. Plain text only; drawn through esc().
  var REFUND_API = "2026-12-07a", refundNote = [];
  function refundApiOk() {
    return !!(SHOP && SHOP.setup && String(SHOP.setup.version || "") >= REFUND_API);
  }
  // 7 Dec 2026 (SL-14 / D3): an order that is a company seat (method seat; the 07a summary also gives kind ที่นั่ง)
  function isSeat(o) {
    return !!o && (o.method === "seat" || o.kind === "ที่นั่ง");
  }
  function textList(a) { // an answer field that should be a list of short texts
    return (a instanceof Array ? a : []).map(function (x) {
      return String(x && typeof x === "object" ? x.id || x.order || "" : x == null ? "" : x);
    }).filter(String).slice(0, 40);
  }
  function refundNoteHtml() {
    return refundNote.length ? '<div class="hint" role="status" style="margin:0 0 10px">' + refundNote.map(function (t,
      i) {
        return (i ? "" : "<b>") + esc(t) + (i ? "" : "</b>");
      }).join("<br>") + "</div>" : "";
  }
  // the sheets of a refunded order that the buyer still holds from another paid order or a plan (back end: still)
  function refundStillNote(id, r) {
    var still = textList(r && r.still);
    refundNote = still.length ? ["คืนเงิน " + id + " แล้ว · ลูกค้ายังมีสิทธิ์ใบเดียวกันจากคำสั่งซื้ออื่นหรือแผนที่ชำระแล้ว "
      + still.length + " รายการ (ถ้าต้องถอนด้วย ให้คืนเงินคำสั่งซื้อนั้น)"].concat(still) : [];
    return still.length;
  }
  // owner asks the back end to look for refunds made in Stripe that the 10-minute check did not see (old refunds)
  function refundScan() {
    if (shopBusy) return;
    if (!refundApiOk()) {
      toast("หลังบ้านรุ่น " + ((SHOP && SHOP.setup && SHOP.setup.version) || "เก่า") + " ยังตรวจการคืนเงินย้อนหลังไม่ได้ · วาง Code.gs รุ่น "
        + REFUND_API + " แล้ว Deploy เป็น New version");
      return;
    }
    if (!confirm("ตรวจการคืนเงินที่ทำใน Stripe ย้อนหลัง 60 วัน?\n\nคำสั่งซื้อที่คืนเงินแล้ว (เต็มจำนวนหรือบางส่วน) ระบบถอนสิทธิ์เอกสารและส่งอีเมลแจ้งลูกค้าตามปกติ · ย้อนกลับจากหน้านี้ไม่ได้")) return;
    shopBusy = true;
    toast("กำลังตรวจการคืนเงินจาก Stripe…");
    adm("adminRefundScan", {}).then(function (r) {
      r = r || {};
      shopBusy = false;
      var ids = textList(r.orders || r.ids || (r.removed instanceof Array ? r.removed : [])), n = function (v) {
        return v instanceof Array ? v.length : +v || 0;
      };
      // 11 Dec 2026 (D1): a part refund now removes the rights too; the back end counts it in removed and in partial
      refundNote = ["ตรวจการคืนเงินจาก Stripe แล้ว · พบ " + n(r.found) + " รายการ · ถอนสิทธิ์ " + n(r.removed)
        + " คำสั่งซื้อ (ในนั้นคืนบางส่วน " + n(r.partial) + ") · ข้าม " + n(r.skipped)].concat(ids.length
          ? ["คำสั่งซื้อที่ถอนสิทธิ์: " + ids.join(" ")] : []);
      // 7 Dec 2026 (SL-12): the back end says when the scan is not complete (more = older refunds not read,
      // error = Stripe stopped part way). Say so, or the owner believes every old refund was handled.
      if (r.more) refundNote.push("ยังมีรายการคืนเงินที่เก่ากว่านี้ที่ยังไม่ได้อ่าน · กดตรวจอีกครั้ง");
      if (r.error) refundNote.push("อ่านจาก Stripe ไม่ครบ: " + String(r.error).slice(0, 80) + " · กดตรวจอีกครั้ง");
      toast((r.more || r.error ? "ตรวจแล้ว (ยังไม่ครบ)" : "ตรวจแล้ว") + " · ถอนสิทธิ์ " + n(r.removed)
        + " คำสั่งซื้อ");
      shopLoad();
    }).catch(function (e) {
      shopBusy = false;
      var m = String((e && e.message) || "");
      // an older back end does not know the action
      toast(/ไม่รู้จัก|unknown|not found|ไม่พบคำสั่ง/i.test(m) ? "หลังบ้านยังไม่มีคำสั่งนี้ · วาง Code.gs รุ่น "
        + REFUND_API
        + " แล้ว Deploy เป็น New version" : m || "ตรวจไม่สำเร็จ");
    });
  }
  function shopAct(action, data, okText) {
    if (shopBusy) return;
    shopBusy = true;
    adm(action, data).then(function (r) {
      shopBusy = false;
      // 11 Dec 2026 (wave 3): okText may be a function of the answer (the request toast reads mailed)
      if (typeof okText === "function") okText = okText(r || {});
      // 7 Dec 2026 (SL-12): after a refund, say when the buyer keeps the same sheets from another order
      if (data && data.status === "คืนเงิน" && refundStillNote(data.order, r)) okText += " · ลูกค้ายังมีสิทธิ์จากคำสั่งซื้ออื่น ดูรายการเหนือตาราง";
      toast(okText + (r && r.mailed === false && /ชำระแล้ว|ไม่ผ่าน/.test(okText) ? " (ส่งอีเมลไม่สำเร็จ ดูชีต)" : ""));
      shopLoad();
    })
      .catch(function (e) {
        shopBusy = false;
        toast(e.message || "ทำรายการไม่สำเร็จ");
      });
  }
  function chart(days) { // ยอดชำระแล้วรายวัน 30 วัน · แท่งเดียว สีเดียว ชี้ที่แท่งเพื่อดูค่า
    var W = 600, H = 150, pad = 22, max = Math.max.apply(null, days.map(function (d) {
      return d.rev;
    }).concat([1])), bw = (W - pad) / days.length;
    var bars = days.map(function (d, i) {
      var h = d.rev ? Math.max(3, (H - 30) * d.rev / max) : 0, x = pad + i * bw + 1, y = H - 18 - h;
      return '<rect class="bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(1,
        bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3"><title>' + esc(d.d) + " · ยอดชำระแล้ว "
        + money(d.rev) + " · คำสั่งซื้อใหม่ " + d.n + "</title></rect>";
    }).join("");
    var lab = [0, Math.floor(days.length / 2), days.length - 1].map(function (i) {
      return '<text x="' + (pad + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">'
        + esc(days[i].d.slice(5)) + "</text>";
    }).join("");
    return '<svg class="bars" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="ยอดขายที่ชำระแล้วรายวัน 30 วัน สูงสุด '
      + money(max) + '"><line x1="' + pad + '" x2="' + W + '" y1="' + (H - 18) + '" y2="' + (H - 18)
      + '" stroke="#D8DEE6"/><text x="0" y="12">' + esc(money(max)) + "</text>" + bars + lab + "</svg>";
  }
  // 30 พ.ย. 2026: คำยืนยันซื้อในไทย และประเทศของผู้จ่ายที่ Stripe รายงาน (หลังบ้าน 30a) · ประเทศอื่นแสดงตัวหนา ร้านตัดสินเอง
  function thLine(o) {
    var c = o.cty, far = !!(c && ((c.card && c.card !== "TH") || (c.bill && c.bill !== "TH"))), t = c
      ? "ประเทศที่ออกบัตร " + esc(c.card || (c.kind === "promptpay" ? "พร้อมเพย์" : "ไม่มีข้อมูล"))
      + " · ที่อยู่เรียกเก็บเงิน " + esc(c.bill
        || "ไม่มีข้อมูล") : "";
    return (o.thAt ? "ผู้ซื้อยืนยันว่าซื้อในไทย " + esc(wh(o.thAt)) + "<br>" : "") + (t ? (far ? "<b>"
      + t + " (ตรวจ)</b>"
      : t) + "<br>" : "");
  }
  function orderRowHtml(o) {
    var acts = o.status === "รอตรวจ" ? '<button class="sm" type="button" data-sh="slip" data-id="'
      + esc(o.id) + '">ดูสลิป</button>' + (SHOP && SHOP.setup && SHOP.setup.slipAuto ? '<button class="sm" type="button" data-sh="autochk" data-id="'
        + esc(o.id) + '" title="ระบบตรวจซ้ำเองทุก 1 นาทีอยู่แล้ว ปุ่มนี้สั่งตรวจทันที">ตรวจอัตโนมัติตอนนี้</button>' : "")
      + '<button class="sm pri" type="button" data-sh="ok" data-id="'
      + esc(o.id) + '" data-amt="' + o.amount + '">ยืนยันชำระแล้ว</button><button class="sm del" type="button" data-sh="no" data-id="'
      + esc(o.id) + '">สลิปไม่ผ่าน</button>'
      : o.status === "รอชำระ" ? '<button class="sm" type="button" data-sh="cancel" data-id="' + esc(o.id)
      + '">ยกเลิก</button>'
      : o.status === "สลิปไม่ผ่าน" ? '<button class="sm" type="button" data-sh="back" data-id="' + esc(o.id)
      + '">ย้อนเป็นรอตรวจ</button>'
      : o.status === "ชำระแล้ว" && (o.shipTo || o.items.some(function (id) {
        return !(BB() && BB().find(id));
      })) ? '<button class="sm" type="button" data-sh="ship" data-id="' + esc(o.id) + '">' + (o.ship
        ? "แก้เลขพัสดุ" : "ใส่เลขพัสดุ") + "</button>" : ""; // เลขพัสดุเฉพาะสินค้าจริง · เอกสารส่งมอบแบบดิจิทัล
    // 4 Dec 2026 (S1 OWN-14): refund of a paid order, owner only (the back end checks the role again)
    // 7 Dec 2026 (SL-14 / D3): a company seat (0 baht, no payment to give back) gets "ปิดที่นั่ง" instead, owner only,
    // and only when the back end knows adminSeatClose (07a)
    var seat = isSeat(o);
    if (o.status === "ชำระแล้ว" && isOwner() && !seat) acts += '<button class="sm del" type="button" data-sh="refund" data-id="'
      + esc(o.id) + '" data-amt="' + o.amount + '">คืนเงิน</button>';
    if (o.status === "ชำระแล้ว" && isOwner() && seat && refundApiOk()) acts += '<button class="sm del" type="button" data-sh="seatclose" data-id="'
      + esc(o.id) + '">ปิดที่นั่ง</button>';
    if (o.receiptUrl && /\/receipt\.html\?/.test(o.receiptUrl)) acts += '<a class="btn sm" href="'
      + esc(o.receiptUrl) + '" target="_blank" rel="noopener">ใบเสร็จ' + (o.receipt ? " " + esc(o.receipt) : "")
      + "</a>";
    if (o.trackUrl) acts += '<button class="sm" type="button" data-sh="trk" data-url="' + esc(o.trackUrl)
      + '">คัดลอกลิงก์ติดตาม</button>';
    return "<tr><td><b>" + esc(o.id) + "</b><br><small>" + esc(wh(o.created)) + "</small></td><td>"
      + esc(o.email || "(ลบบัญชีแล้ว)") + "</td><td>" + o.items.map(function (id) {
        return esc(id);
      }).join(" ") + "</td><td>" + money(o.amount) + "</td><td>" + stTag(o.status) + (o.note ? "<br><small>"
        + esc(o.note) + "</small>" : "") + "</td><td><small>" + (o.method ? "ชำระด้วย " + esc(o.method)
          + (o.payState && o.status !== "ชำระแล้ว" ? " (" + esc({
            pending: "รอผล",
            failed: "ไม่สำเร็จ",
            expired: "หมดอายุ",
            successful: "สำเร็จ",
            partial_refund: "คืนเงินบางส่วน ถอนสิทธิ์แล้ว"
          }[o.payState] || o.payState) + ")" : "") + "<br>" : "")
      + (o.okAt ? "ยืนยัน " + esc(wh(o.okAt)) + (o.okBy ? " โดย " + esc(o.okBy) : "") + "<br>" : "")
      + thLine(o)
      + (o.dl1 ? "เปิดไฟล์ " + o.dlN + " ครั้ง ครั้งแรก " + esc(wh(o.dl1)) : o.status === "ชำระแล้ว"
        ? "ยังไม่เปิดไฟล์" : "") + (o.ship ? "<br>ส่งพัสดุ " + esc(o.ship.carrier) + " " + esc(o.ship.no)
          + " · " + esc(o.ship.at) : "") + (o.shipTo ? "<br><b>ส่งถึง</b> " + esc(o.shipTo) : "")
      + "</small></td><td><div class=\"tools\" style=\"margin:0\">" + acts + "</div></td></tr>";
  }
  function shopTab() {
    var b = BB(), demo = !b || b.demo;
    var conn = '<div class="card"><h2>ร้าน · คำสั่งซื้อ ยอดขาย สมาชิก</h2>' + (demo ? '<p class="hint">โหมดทดลอง: ยังไม่ได้ใส่ที่อยู่หลังบ้านในแท็บ สมาชิกและชำระเงิน · ข้อมูลด้านล่างมาจากโหมดทดลองในเบราว์เซอร์เครื่องนี้ (สร้างข้อมูลทดลองได้ที่หน้า member.html ที่อยู่เดียวกัน)</p>' : '<p class="hint">ต่อกับหลังบ้านจริง · เข้าระบบในชื่อ <b>'
      + esc(tokWho() || "ร้าน") + "</b>" + (roleTh(SHOP && SHOP.role || tokRole()) ? " · สิทธิ์ <b>"
        + esc(roleTh(SHOP && SHOP.role || tokRole())) + "</b>" : "")
      + ' · ออกจากระบบเองเมื่อปิดแท็บ หรือไม่ได้ใช้ 6 ชั่วโมง</p>')
      +
      '<div class="tools"><button type="button" class="pri" data-sh="load">' + (SHOP ? "โหลดข้อมูลใหม่" : "เชื่อมต่อและโหลดข้อมูล")
      + "</button>" + (SHOP ? '<button type="button" data-sh="csv">ส่งออกคำสั่งซื้อ (CSV)</button>' : "")
      // 7 Dec 2026 (SL-14 / D3): opening and closing seats is for the owner only (the back end checks again)
      + (SHOP && isOwner() ? '<button type="button" data-sh="seat">ให้สิทธิ์ใช้งานแก่บริษัทหรือหน่วยงาน (ที่นั่ง)</button>' : "")
      + (SHOP ? '<span class="hint" style="margin:0;align-self:center">โหลดเมื่อ ' + esc(wh(SHOP._at))
        + " · หลังบ้านรุ่น " + esc(SHOP.setup.version) + "</span>" : "") + "</div>"
      // 7 Dec 2026 (SL-14): one help line for the seat button (same action as before, new wording)
      + (SHOP && isOwner() ? '<p class="hint" style="margin:8px 0 0">ที่นั่ง = สิทธิ์ใช้แผนรายปีของสมาชิก 1 คน · ใช้หลังบริษัทหรือหน่วยงานตกลงใบเสนอราคาและชำระกับร้านแล้ว · คนที่ได้สิทธิ์คืออีเมลสมาชิกที่ใส่ในขั้นตอนถัดไป · ปุ่มนี้ไม่เก็บเงินและไม่ออกใบเสร็จ</p>'
        // 11 Dec 2026 (SL2 review): who issues the receipt of a seat order
        + '<p class="hint" id="seat-rc" style="margin:4px 0 0">' + esc(SEAT_RC) + "</p>" : "") + (shopBusy
          ? '<p class="hint" style="margin:8px 0 0">กำลังโหลด…</p>' : "")
      + (shopErr ? '<p class="hint" style="color:var(--bad);margin:8px 0 0">' + esc(shopErr) + "</p>" : "")
      + "</div>";
    if (!SHOP) return conn;
    var k = SHOP.kpi, todoO = SHOP.orders.filter(function (o) {
      return o.status === "รอตรวจ";
    }), todoQ = (SHOP.chats || []).filter(function (c) {
      return c.unread;
    });
    var kp = [["ยอดขายเดือนนี้", money(k.revenueMonth)], ["30 วันล่าสุด", money(k.revenue30)], ["ยอดขายทั้งหมด",
      money(k.revenue), k.paid + " คำสั่งซื้อ · เฉลี่ย " + money(k.aov)], ["รอตรวจสลิป", k.check,
        k.check ? "ต้องทำ" : "", k.check > 0], ["รอลูกค้าชำระ", k.wait], ["แชตรอตอบ", k.asksOpen,
          k.asksOpen ? "ต้องทำ" : "", k.asksOpen > 0], ["สมาชิก", k.members, "ใหม่ 30 วัน " + k.members30],
      ["ลูกค้าเปิดไฟล์แล้ว", k.downloaded + " / " + k.paid, "คำสั่งซื้อที่ชำระแล้ว"]].filter(function (x) {
        return x[0] !== "รอตรวจสลิป" || slipOn() || k.check > 0; // 7 Dec 2026 (SL-11): no slip box while slips are off
      });
    var kpis = '<div class="card"><div class="kpis">' + kp.map(function (x) {
      return '<div class="kpi' + (x[3] ? " todo" : "") + '"><span>' + esc(x[0]) + "</span><b>" + esc(x[1])
        + "</b>" + (x[2] ? "<small>" + esc(x[2]) + "</small>" : "") + "</div>";
    }).join("") + "</div></div>";
    var todo = '<div class="card"><h2>ต้องทำตอนนี้ <span class="tag ' + (todoO.length + todoQ.length
      ? "no" : "ok") + '">' + (todoO.length + todoQ.length) + " งาน</span></h2>" + (todoO.length + todoQ.length
        ? "" : '<p class="hint" style="margin:0">' + (slipOn() ? "ไม่มีสลิปรอตรวจ และไม่มีแชตรอตอบ"
          : "ไม่มีคำสั่งซื้อรอตรวจ และไม่มีแชตรอตอบ") + "</p>") + // 7 Dec 2026 (SL-11)
      todoO.map(function (o) {
        return '<div class="todo-it"><b>' + esc(o.id) + "</b> " + stTag(o.status) + " · " + money(o.amount)
          + " · " + esc(o.email) + "<br><small>แนบสลิป " + esc(wh(o.slipAt)) + (o.paidAt ? " · ลูกค้าแจ้งโอน "
            + esc(o.paidAt.replace("T", " ")) : "") + " · " + o.items.map(function (id) {
              return esc(sheetTitle(id));
            }).join(" · ") + '</small><div class="tools"><button class="sm" type="button" data-sh="slip" data-id="'
          + esc(o.id) + '">ดูสลิป</button><button class="sm pri" type="button" data-sh="ok" data-id="'
          + esc(o.id) + '" data-amt="' + o.amount + '">ยืนยันชำระแล้ว</button><button class="sm del" type="button" data-sh="no" data-id="'
          + esc(o.id) + '">สลิปไม่ผ่าน</button></div><small>เปิดแอปธนาคารดูว่ายอด ' + money(o.amount)
          + " เข้าจริงก่อนกดยืนยัน (รูปสลิปปลอมได้)</small></div>";
      }).join("") +
      todoQ.map(function (c) {
        return '<div class="todo-it"><b>แชต</b> · ' + esc(c.name || c.email || c.member) + " · " + esc(c.email)
          + " · " + esc(wh(c.at))
          + ' · <span class="tag no">ยังไม่อ่าน ' + c.unread + '</span><p style="margin:6px 0;white-space:pre-wrap">'
          + esc(c.last)
          + '</p><div class="tools"><button class="sm pri" type="button" data-go="chat" data-crm="'
          + esc(c.member) + '">เปิดห้องแชตและตอบ</button></div></div>';
      }).join("") + "</div>";
    var sales = '<div class="card"><h2>ยอดขายที่ชำระแล้ว 30 วัน</h2><p class="hint">ชี้ที่แท่งเพื่อดูยอดของวันนั้น · ตารางรายสินค้าอยู่ด้านล่าง</p>'
      + chart(SHOP.days) +
      '<div class="tbl" style="margin-top:12px"><table><thead><tr><th>สินค้า</th><th>ขายได้ (คำสั่งซื้อ)</th><th>ยอดขาย</th></tr></thead><tbody>'
      + (SHOP.items.length ? SHOP.items.map(function (x) {
        return "<tr><td>" + esc(x.id + " " + x.title) + "</td><td>" + x.n + "</td><td>" + money(x.rev)
          + "</td></tr>";
      }).join("") : '<tr><td colspan="3">ยังไม่มียอดขาย</td></tr>') + "</tbody></table></div></div>";
    // 7 Dec 2026 (SL-12): chip "คืนเงิน" added (refunded orders could only be found through "ทั้งหมด")
    var FL = ["ต้องทำ", "ทั้งหมด", "รอชำระ", "รอตรวจ", "ชำระแล้ว", "คืนเงิน", "สลิปไม่ผ่าน",
      "ยกเลิก"];
    // 11 Dec 2026 (wave 3): a second chip row by the order group from the back end (group); "" = every group
    var hasGrp = SHOP.orders.some(function (o) {
      return !!o.group;
    });
    var list = SHOP.orders.filter(function (o) {
      return shopFilter === "ทั้งหมด" ? true : shopFilter === "ต้องทำ" ? (o.status === "รอตรวจ" || o.status === "รอชำระ") : o.status === shopFilter;
    }).filter(function (o) {
      return !shopGrp || o.group === shopGrp;
    }).filter(function (o) {
      var t = shopQ.toLowerCase();
      return !t || (o.id + " " + o.email + " " + o.items.join(" ")).toLowerCase().indexOf(t) >= 0;
    });
    var orders = '<div class="card"><h2>คำสั่งซื้อ <span class="tag">' + SHOP.orders.length + " รายการ</span></h2>"
      + '<div class="chips">' + FL.map(function (f) {
        return '<button class="sm" type="button" data-sh="f" data-v="' + f + '" aria-pressed="' + (f === shopFilter)
          + '">' + f + "</button>";
      }).join("") + "</div>"
      + (hasGrp ? '<div class="chips" role="group" aria-label="กลุ่มคำสั่งซื้อ"><span class="hint inl" aria-hidden="true">กลุ่ม</span>'
        + [""].concat(OGRP.map(function (g) {
          return g[0];
        })).map(function (g) {
          var n = SHOP.orders.filter(function (o) {
            return !g || o.group === g;
          }).length;
          return '<button class="sm" type="button" data-sh="og" data-v="' + g + '" aria-pressed="' + (g === shopGrp)
            + '">' + esc(g ? grpTh(g) : "ทุกกลุ่ม") + " " + n + "</button>";
        }).join("") + "</div>" : "")
      + (SHOP.masked ? '<p class="hint w3-note">บัญชีนี้เห็นอีเมลและเบอร์โทรของลูกค้าแบบซ่อนบางส่วน และไม่มีลิงก์ใบเสร็จ (สิทธิ์ต่ำกว่าผู้จัดการ)</p>' : "")
      // 7 Dec 2026 (SL-12): owner-only check for refunds made in Stripe that the 10-minute check missed
      + (isOwner() ? '<div class="tools" style="margin:8px 0"><button class="sm" type="button" data-sh="rfscan" title="ตรวจย้อนหลัง 60 วัน · ปกติระบบตรวจเองทุก 10 นาที">ตรวจการคืนเงินจาก Stripe</button></div>'
        : "") + refundNoteHtml()
      + '<label>ค้นหาเลขคำสั่งซื้อ อีเมล หรือรหัสใบ<input type="text" id="shq" value="'
      + esc(shopQ) + '"></label>' +
      '<div class="tbl" style="margin-top:10px"><table><thead><tr><th>เลขที่</th><th>อีเมล</th><th>รายการ</th><th>ยอด</th><th>สถานะ</th><th>ยืนยัน · การส่งไฟล์</th><th></th></tr></thead><tbody>'
      + (list.length ? list.map(orderRowHtml).join("") : '<tr><td colspan="7">ไม่มีรายการในตัวกรองนี้</td></tr>')
      + "</tbody></table></div></div>";
    var mem = '<div class="card"><h2>สมาชิกล่าสุด <span class="tag">' + k.members + " คน</span></h2><div class=\"tbl\"><table><thead><tr><th>ชื่อ</th><th>อีเมล</th><th>สมัครด้วย</th><th>เชื่อมไว้</th><th>สมัครเมื่อ</th><th>เข้าล่าสุด</th></tr></thead><tbody>"
      + (SHOP.members.length ? SHOP.members.map(function (m) {
        return "<tr><td>" + esc(m.name) + "</td><td>" + esc(m.email || "-") + "</td><td>" + esc({ email: "อีเมล",
          google: "Google", line: "LINE", facebook: "Facebook" }[m.via] || m.via) + "</td><td>" + esc(m.linked.join(" ")
            || "-") + "</td><td>" + esc(wh(m.created)) + "</td><td>" + esc(wh(m.last)) + "</td></tr>";
      }).join("") : '<tr><td colspan="6">ยังไม่มีสมาชิก</td></tr>') + "</tbody></table></div></div>";
    var stock = '<div class="card"><h2>สินค้าและสต็อก</h2><p class="hint">ใบตรวจงานเป็นไฟล์ดิจิทัล ไม่มีสต็อก · สินค้าจริง (เช่นสินค้าด้อม) เพิ่มทีละแถวในแผ่น stock ของชีต แล้วกดโหลดข้อมูลใหม่ · แถวที่คงเหลือถึงจุดสั่งซื้อเพิ่มจะขึ้นป้าย สั่งเพิ่ม</p>'
      + (SHOP.stock.length ? '<div class="tbl"><table><thead><tr><th>รหัส</th><th>ชื่อ</th><th>ประเภท</th><th>ราคาขาย</th><th>ต้นทุน</th><th>กำไรต่อชิ้น</th><th>คงเหลือ</th><th>ผู้จำหน่าย</th></tr></thead><tbody>'
        + SHOP.stock.map(function (s) {
          var low = s.qty != null && s.reorder != null && s.qty <= s.reorder;
          return "<tr><td>" + esc(s.sku) + "</td><td>" + esc(s.name) + "</td><td>" + esc(s.kind) + "</td><td>"
            + money(s.price) + "</td><td>" + money(s.cost) + "</td><td>" + money(s.price - s.cost)
            + "</td><td>" + (s.qty == null ? "-" : s.qty) + (low ? ' <span class="tag no">สั่งเพิ่ม</span>' : "")
            + "</td><td>" + esc(s.supplier) + (s.lead ? "<br><small>ส่งของ " + esc(s.lead) + " วัน</small>" : "")
            + "</td></tr>";
        }).join("") + "</tbody></table></div>" : '<p class="hint" style="margin:0">ยังไม่มีสินค้าจริงในแผ่น stock</p>')
      + "</div>";
    var su = SHOP.setup, rows = [], add = function (cls, t, d) {
      rows.push('<li><span class="' + cls + '">' + (cls === "ok" ? "✓" : cls === "no" ? "✗" : "!")
        + "</span><span>" + t + (d ? "<small>" + d + "</small>" : "") + "</span></li>");
    };
    // รุ่นหลังบ้าน (23 ต.ค. 2026): เทียบรุ่นที่ทำงานอยู่จริงกับรุ่นล่าสุดในเครื่อง · ไม่ตรง = ต้องวาง Code.gs ใหม่แล้ว Deploy แบบ New version
    // 30 พ.ย. 2026: หลังบ้านรุ่นที่ใหม่กว่า NEED_API ก็ถือว่าล่าสุด (รหัสรุ่นเรียงตามตัวอักษรได้)
    var apiOk = String(su.version || "") >= NEED_API;
    add(apiOk ? "ok" : "no", "รุ่นหลังบ้าน " + esc(su.version || "เก่ากว่า 2026-10-19"),
      apiOk ? "ล่าสุดแล้ว" : "รุ่นล่าสุดคือ " + NEED_API + " · วางไฟล์ รายได้\\หลังบ้านสมาชิก\\Code.gs ทับในโปรเจกต์ Apps Script → บันทึก → รัน setup → Deploy → Manage deployments → New version");
    add(su.site ? "ok" : "no", "SITE_URL ของหลังบ้าน", su.site ? esc(su.site) : "ตั้งใน Script properties ให้ตรงกับที่อยู่เว็บ");
    // 6 ธ.ค. 2026 (S2b): เว็บที่หลังบ้านรับ = SITE_URL + ค่าที่ถูกรูปแบบใน ALLOWED_SITES (หลังบ้าน 2026-12-05a ขึ้นไป) · ต่ำกว่า 2 เว็บ = เว็บสำรองยังรับลิงก์อีเมลและที่อยู่กลับไม่ได้
    if (Array.isArray(su.sites)) add(su.sites.length >= 2 ? "ok" : "wa", "เว็บที่หลังบ้านรับ " + su.sites.length
      + " เว็บ",
      esc(su.sites.join(" · ")) + (su.sites.length >= 2 ? "" : " · ตั้ง ALLOWED_SITES ใน Script properties เป็น https://bixbuild.com (ค่าที่มี http:// หรือมีเส้นทาง ระบบข้าม)"));
    add(su.payOn ? "ok" : "wa", "เปิดรับชำระเงินในเว็บ", su.payOn ? "" : "ติ๊กในแท็บ สมาชิกและชำระเงิน แล้วบันทึกและอัปโหลด data.js");
    add(su.sellable.length ? "ok" : "wa", "ใบที่ขายได้ตอนนี้ " + su.sellable.length + " ใบ", su.sellable.length
      ? esc(su.sellable.join(" ")) : "ขายได้เมื่อตรวจรายการแล้ว + ติ๊กเปิดขาย + เปิดรับชำระ");
    add(su.missingFiles.length ? "no" : "ok", "ไฟล์ฉบับมืออาชีพในโฟลเดอร์ไดรฟ์", su.missingFiles.length
      ? "ยังไม่มีไฟล์ของ: " + esc(su.missingFiles.join(" ")) + " · อัปโหลดจาก สินค้า\\เช็กชีต\\pro" : "ครบทุกใบที่เปิดขาย");
    add(su.login.google || su.login.line || su.login.facebook || su.login.tiktok ? "ok" : "wa",
      "เข้าสู่ระบบด้วยบริการภายนอก", "Google " + (su.login.google ? "เปิด" : "ปิด") + " · LINE " + (su.login.line
        ? "เปิด" : "ปิด") + " · Facebook " + (su.login.facebook ? "เปิด" : "ปิด") + " · TikTok " + (su.login.tiktok
          ? "เปิด" : "ปิด") + " (ตั้งคีย์ใน Script properties ตามคู่มือ)");
    // 7 Dec 2026 (SL-11): the Opn and EasySlip rows show only while that channel is on (data.js flags) or has a key
    if (su.pay && (su.pay.opn || opnOn())) add(su.pay.opn ? "ok" : "wa",
      "ชำระออนไลน์ (Opn) ฝั่งหลังบ้าน", su.pay.opn
      ? (su.pay.test ? "คีย์ทดสอบ ยังไม่ตัดเงินจริง" : "คีย์จริง ตัดเงินจริง") : "ยังไม่ใส่ OPN_SKEY ใน Script properties");
    if (slipOn() || su.slipAuto) add(su.slipAuto ? "ok" : "wa", "ตรวจสลิปอัตโนมัติ (EasySlip)", su.slipAuto
      ? "เปิดแล้ว ร้านไม่ต้องตรวจสลิปเอง · สลิปที่ระบบตรวจไม่ได้ จะมีอีเมลแจ้งร้าน" : "ยังไม่ใส่ EASYSLIP_KEY ใน Script properties · ตอนนี้ร้านตรวจสลิปเอง (ดูขั้นตอนใน 00_สิ่งที่คุณต้องทำ.md ข้อ D13)");
    if (su.receipt) add(su.receipt.ready ? "ok" : "wa", "ใบเสร็จรับเงินอัตโนมัติ" + (su.receipt.vat
      ? " + ใบกำกับภาษี (VAT " + su.receipt.rate + "%)" : ""), su.receipt.ready ? "ออกเลขที่ใบเสร็จทุกคำสั่งซื้อที่ชำระแล้ว ลูกค้าเปิดและพิมพ์ได้จากหน้าสมาชิก อีเมล และหน้าติดตาม" : "ระบบออกเลขที่ใบเสร็จแล้ว แต่ยังขาดข้อมูลผู้ออก · ใส่ SHOP_LEGAL_NAME SHOP_TAX_ID SHOP_ADDRESS ใน Script properties (ข้อ D16)");
    add(su.github ? "ok" : "wa", "แก้เว็บจากหลังบ้านออนไลน์ (GitHub)", su.github ? "เปิดแล้ว · กด บันทึกขึ้นเว็บ ได้จากทุกเครื่อง · ประวัติการแก้อยู่ใน GitHub" : "ยังไม่ใส่ GITHUB_TOKEN ใน Script properties · ตอนนี้แก้เนื้อหาแล้วต้องดาวน์โหลด data.js ไปอัปโหลดเอง (ข้อ D15)");
    add(Array.isArray(S.pay.methods) && S.pay.methods.length ? "ok" : "wa",
      "ช่องทางชำระออนไลน์ที่แสดงบนเว็บ " + ((S.pay.methods || []).length) + " ช่องทาง",
      opnOn() ? "เว็บแสดงเฉพาะช่องทางที่บัญชี Opn เปิดอยู่จริง · ขอเปิดช่องทางเพิ่มที่ support@omise.co"
      : "ลูกค้าเห็น: " + esc(payNames().join(" · ") || "ยังไม่มี")); // 7 Dec 2026 (SL-11)
    add(su.shopMail ? "ok" : "wa", "อีเมลแจ้งเตือนของร้าน", esc(su.shopMail || ""));
    if (su.mailLeft !== undefined) add(su.mailLeft < 0 ? "wa" : su.mailLeft <= 30 ? "no" : "ok",
      "โควตาอีเมลวันนี้" + (su.mailLeft < 0 ? "" : " เหลือ " + su.mailLeft + " จาก " + (su.mailMax
        || 100) + " ผู้รับ"),
      "บัญชี Gmail ทั่วไปส่งได้ 100 ผู้รับต่อวัน รีเซ็ตทุกวัน · เหลือ 30 ระบบส่งเตือนร้าน 1 ครั้ง · เหลือ 5 งดอีเมลแจ้งร้าน ลูกค้ายังได้ครบ · ยอดขายราว 20 ใบต่อวันคือจุดที่ต้องขยาย ดูแผนขยายระบบ (3_แผนและเอกสาร\\1_แผนธุรกิจ)");
    if (su.dataFiles) add(su.dataFiles.err ? "wa" : su.dataFiles.doc && su.dataFiles.std ? "ok" : "no",
      "ไฟล์ข้อมูลเอกสารที่หลังบ้านใช้อยู่", su.dataFiles.err ? "อ่านโฟลเดอร์ไดรฟ์ไม่ได้: " + esc(su.dataFiles.err) : "เนื้อหาใบ: "
      + esc(su.dataFiles.doc || "ไม่พบไฟล์ BUILD_smartdoc") + " · ค่ามาตรฐาน: " + esc(su.dataFiles.std
        || "ไม่พบไฟล์ BUILD_smartstd") + " · หลังบ้านใช้ไฟล์ที่ชื่อเรียงท้ายสุด (วันที่ใหม่สุด) · ลากไฟล์ใหม่ขึ้นไดรฟ์แล้วรอ 5 นาที ชื่อตรงนี้จะเปลี่ยนเอง");
    if (su.pay && su.pay.repeatOff) add(su.pay.promoOn ? "ok" : "wa", "โค้ดส่วนลด" + (su.pay.promoOn
      ? " เปิดใช้อยู่" : " ยังไม่ได้ตั้ง (ไม่บังคับ)"),
      "ตั้งที่ Apps Script → Project Settings → Script properties → เพิ่ม PROMO_CODES เป็นข้อความ JSON เช่น {\"BUILD10\":{\"off\":10,\"until\":\"2026-12-31\",\"min\":0}} · off = ลดกี่เปอร์เซ็นต์ (1–90) · until = วันสุดท้ายที่ใช้ได้ · min = ยอดขั้นต่ำ (บาท) · บันทึกแล้วใช้ได้ทันที ไม่ต้อง Deploy · ลูกค้าพิมพ์โค้ดในหน้าชำระเงิน · ผู้ซื้อเดิมของใบเดียวกันได้ลด "
      + su.pay.repeatOff + "% อัตโนมัติอยู่แล้ว");
    var setup = '<div class="card"><h2>ความพร้อมของหลังบ้าน</h2><ul class="chk">' + rows.join("")
      + "</ul></div>";
    return conn + kpis + todo + sales + orders + mem + stock + setup;
  }
  // ----- ลูกค้า (26 ต.ค. 2026): สถานะลูกค้าทุกคนในหน้าเดียว · ข้อมูลจากหลังบ้านรุ่น 2026-10-26 -----
  var custQ = "", custSeg = "ทั้งหมด", custSort = "new";
  var SEG = [["ทั้งหมด", function () {
    return true;
  }], ["ซื้อแล้ว", function (m) {
    return m.paid > 0;
  }], ["ลูกค้าประจำ (ซื้อ 2 ครั้งขึ้นไป)", function (m) {
    return m.paid >= 2;
  }], ["ค้างชำระ", function (m) {
    return m.open > 0;
  }], ["รอตรวจสลิป", function (m) {
    return m.check > 0;
  }], ["สมัครแล้วยังไม่ซื้อ", function (m) {
    return !m.orders;
  }], ["นิติบุคคล", function (m) {
    return !!m.company;
  }], ["มีคำถามรอตอบ", function (m) {
    return m.asksOpen > 0;
  }], ["รับข่าวสาร", function (m) {
    return m.news;
  }]];
  function needShop(title) {
    return '<div class="card"><h2>' + title + '</h2><p class="hint">ข้อมูลมาจากหลังบ้านสมาชิก · กดโหลดครั้งเดียว ระบบใช้ข้อมูลชุดเดียวกับแท็บ ร้าน</p><div class="tools"><button type="button" class="pri" data-sh="load">เชื่อมต่อและโหลดข้อมูล</button></div>'
      + (shopBusy ? '<p class="hint">กำลังโหลด…</p>' : "") + (shopErr ? '<p class="hint" style="color:var(--bad)">'
        + esc(shopErr) + "</p>" : "") + "</div>";
  }
  // 11 Dec 2026 (SL2 review): the slip chip and box show only while slips are on or a member still has a slip to check (as in shopTab)
  function slipSeen(all) {
    return slipOn() || (all || []).some(function (m) {
      return m.check > 0;
    });
  }
  function segList(all) {
    var on = slipSeen(all);
    return SEG.filter(function (s) {
      return s[0] !== "รอตรวจสลิป" || on;
    });
  }
  function custTab() {
    return custSrvCard() + custTab0(); // 11 Dec 2026 (wave 3): the full list from the back end first
  }
  function custTab0() {
    if (!SHOP) return needShop("ลูกค้า");
    var all = SHOP.members || [], hasStats = all.length && "orders" in all[0];
    if (!hasStats) return '<div class="card"><h2>ลูกค้า</h2><p class="hint">หลังบ้านรุ่น ' + esc(SHOP.setup.version)
      + ' ยังไม่ส่งข้อมูลยอดซื้อรายคน · วาง Code.gs รุ่น ' + NEED_API + " แล้ว Deploy เป็น New version</p></div>";
    var segs = segList(all), seg = segs.filter(function (s) {
      return s[0] === custSeg;
    })[0] || SEG[0], t = custQ.toLowerCase();
    var list = all.filter(seg[1]).filter(function (m) {
      return !t || [m.name, m.email, m.company, m.org, m.occ, m.pos, m.province, m.phone, m.line,
        m.id].join(" ").toLowerCase().indexOf(t) >= 0;
    });
    list.sort(custSort === "spent" ? function (a, b) {
      return b.spent - a.spent;
    } : custSort === "last" ? function (a, b) {
      return String(b.last) < String(a.last) ? -1 : 1;
    } : custSort === "order" ? function (a, b) {
      return String(b.lastOrder) < String(a.lastOrder) ? -1 : 1;
    } : function (a, b) {
      return String(b.created) < String(a.created) ? -1 : 1;
    });
    var buyers = all.filter(function (m) {
      return m.paid > 0;
    }), spent = buyers.reduce(function (s, m) {
      return s + m.spent;
    }, 0);
    var kp = [["ลูกค้าทั้งหมด", all.length], ["ซื้อแล้ว", buyers.length, all.length ? Math.round(buyers.length * 100 / all.length)
      + "% ของสมาชิก" : ""], ["ลูกค้าประจำ", all.filter(function (m) {
        return m.paid >= 2;
      }).length, "ซื้อ 2 ครั้งขึ้นไป"], ["ยอดซื้อเฉลี่ยต่อคน", money(buyers.length ? Math.round(spent / buyers.length) : 0)],
      ["ค้างชำระ", all.filter(function (m) {
        return m.open > 0;
      }).length, "ส่งข้อความตามได้", false], ["รอตรวจสลิป", all.filter(function (m) {
        return m.check > 0;
      }).length, "", all.some(function (m) {
        return m.check > 0;
      })], ["สมัครแล้วยังไม่ซื้อ", all.filter(function (m) {
        return !m.orders;
      }).length], ["มีคำถามรอตอบ", all.filter(function (m) {
        return m.asksOpen > 0;
      }).length, "", all.some(function (m) {
        return m.asksOpen > 0;
      })]].filter(function (x) {
        return x[0] !== "รอตรวจสลิป" || slipSeen(all);
      });
    var st = function (m) {
      var s = [];
      if (m.check) s.push('<span class="tag no">รอตรวจ ' + m.check + "</span>");
      if (m.open) s.push('<span class="tag">ค้างชำระ ' + m.open + "</span>");
      if (m.paid >= 2) s.push('<span class="tag ok">ประจำ</span>');
      else if (m.paid) s.push('<span class="tag ok">ซื้อแล้ว</span>');
      if (!m.orders) s.push('<span class="tag">ยังไม่ซื้อ</span>');
      if (m.asksOpen) s.push('<span class="tag no">คำถาม ' + m.asksOpen + "</span>");
      return s.join(" ");
    };
    var rows = list.slice(0, 300).map(function (m) {
      return "<tr><td><b>" + esc(m.name || "-") + "</b>" + (m.company ? "<br><small>" + esc(m.company)
        + "</small>" : "") + (m.occ || m.pos || m.org ? "<br><small>" + esc([m.occ, m.pos, m.org].filter(Boolean).join(" · "))
          + "</small>" : "") + (m.province ? "<br><small>" + esc(m.province) + "</small>" : "") + "</td><td><small>"
        + esc(m.email || "-") + (m.phone ? "<br>" + esc(m.phone) : "") + (m.line ? "<br>LINE " + esc(m.line) : "")
        + (m.linked.length ? "<br>เชื่อม " + esc(m.linked.join(" ")) : "") + "</small></td><td><small>สมัคร "
        + esc(wh(m.created)) + "<br>เข้าล่าสุด " + esc(wh(m.last) || "-") + "</small></td><td>" + m.orders
        + (m.paid ? " (ชำระ " + m.paid + ")" : "") + (m.lastOrder ? "<br><small>ล่าสุด " + esc(wh(m.lastOrder))
          + "</small>" : "") + "</td><td>" + money(m.spent) + "</td><td>" + m.docs + "</td><td>" + st(m)
        + '</td><td><div class="tools" style="margin:0">' + (m.email ? '<button class="sm" type="button" data-sh="cord" data-v="'
          + esc(m.email) + '">คำสั่งซื้อ</button><button class="sm" type="button" data-sh="cmail" data-v="'
          + esc(m.email) + '">คัดลอกอีเมล</button>' : "") + "</div></td></tr>";
    }).join("");
    return '<div class="card"><h2>ลูกค้า <span class="tag">' + all.length + ' คน</span></h2><p class="hint">ข้อมูลส่วนบุคคล ใช้เพื่อดูแลคำสั่งซื้อเท่านั้น · ส่งข่าวสารได้เฉพาะคนที่ติ๊กรับข่าวสาร</p><div class="kpis">'
      + kp.map(function (x) {
        return '<div class="kpi' + (x[3] ? " todo" : "") + '"><span>' + esc(x[0]) + "</span><b>" + esc(x[1])
          + "</b>" + (x[2] ? "<small>" + esc(x[2]) + "</small>" : "") + "</div>";
      }).join("") + "</div></div>" +
      '<div class="card"><div class="chips">' + segs.map(function (s) {
        var n = all.filter(s[1]).length;
        return '<button class="sm" type="button" data-sh="cseg" data-v="' + esc(s[0]) + '" aria-pressed="'
          + (s[0] === seg[0]) + '">' + esc(s[0]) + " " + n + "</button>";
      }).join("") + '</div><div class="grid"><label>ค้นหา ชื่อ อีเมล บริษัท จังหวัด โทรศัพท์<input type="text" id="cq" value="'
      + esc(custQ) + '"></label><label>เรียงตาม<select id="csort"><option value="new"' + (custSort === "new"
        ? " selected" : "") + '>สมัครล่าสุด</option><option value="spent"' + (custSort === "spent"
          ? " selected" : "") + '>ยอดซื้อมากที่สุด</option><option value="order"' + (custSort === "order"
            ? " selected" : "") + '>สั่งซื้อล่าสุด</option><option value="last"' + (custSort === "last"
              ? " selected" : "") + ">เข้าระบบล่าสุด</option></select></label></div>" +
      '<div class="tools"><button type="button" data-sh="ccsv">ส่งออกรายชื่อในตัวกรองนี้ (CSV)</button></div><div class="tbl"><table><thead><tr><th>ลูกค้า</th><th>ติดต่อ</th><th>บัญชี</th><th>คำสั่งซื้อ</th><th>ยอดซื้อ</th><th>เอกสาร</th><th>สถานะ</th><th></th></tr></thead><tbody>'
      + (rows || '<tr><td colspan="8">ไม่มีลูกค้าในตัวกรองนี้</td></tr>') + "</tbody></table></div>"
      + (list.length > 300 ? '<p class="hint">แสดง 300 คนแรก · ใช้ค้นหาหรือส่งออก CSV เพื่อดูทั้งหมด</p>' : "")
      + "</div>";
  }
  function custCsv() {
    var seg = segList(SHOP && SHOP.members).filter(function (s) {
      return s[0] === custSeg;
    })[0] || SEG[0], t = custQ.toLowerCase(), q = function (v) {
      v = String(v == null ? "" : v);
      if (/^[\s]*[=+\-@]|^[\t\r]/.test(v)) v = "'" + v; // กันสูตรในไฟล์ CSV (รวมกรณีขึ้นต้นด้วยช่องว่าง แท็บ หรือขึ้นบรรทัด)
      return '"' + v.replace(/"/g, '""') + '"';
    };
    var list = (SHOP.members || []).filter(seg[1]).filter(function (m) {
      return !t || [m.name, m.email, m.company, m.org, m.occ, m.pos, m.province, m.phone, m.line].join(" ").toLowerCase().indexOf(t) >= 0;
    });
    var head = ["รหัสสมาชิก", "ชื่อ", "อาชีพ", "ตำแหน่ง", "หน่วยงาน", "บริษัท", "อีเมล",
      "โทรศัพท์", "LINE", "จังหวัด", "สมัครเมื่อ", "เข้าล่าสุด", "คำสั่งซื้อ", "ชำระแล้ว",
      "ยอดซื้อ (บาท)", "ค้างชำระ", "รอตรวจ", "เอกสารที่มีสิทธิ์", "คำถามรอตอบ", "รับข่าวสาร"];
    var lines = [head.map(q).join(",")].concat(list.map(function (m) {
      return [m.id, m.name, m.occ || "", m.pos || "", m.org || "", m.company, m.email, m.phone, m.line,
        m.province, m.created, m.last, m.orders, m.paid, m.spent, m.open, m.check, m.docs, m.asksOpen,
        m.news ? "ใช่" : ""].map(q).join(",");
    }));
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = "BUILD_ลูกค้า_" + custSeg + "_" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  // 22 Nov 2026 (owner order): EasySlip status card · quota and the receiving accounts registered for matchAccount · the key never reaches the page
  function slipCard(su, hl) {
    if (!SHOP) return '<div class="card"><h2>ตรวจสลิปอัตโนมัติ (EasySlip) <span class="tag">' + (shopErr
      ? "โหลดข้อมูลไม่ได้" : "กำลังโหลด…") + "</span></h2><p class=\"hint\">รอข้อมูลจากหลังบ้าน</p></div>"; // 24 Nov 2026: no shop data yet = unknown, not "off"
    if (!su || !su.slipAuto) return '<div class="card"><h2>ตรวจสลิปอัตโนมัติ (EasySlip) <span class="tag no">ปิด</span></h2><p class="hint">ยังไม่ใส่ EASYSLIP_KEY ใน Script properties · ร้านตรวจสลิปเองในแท็บ ร้าน</p></div>';
    if (hl.slip === false) return '<div class="card"><h2>ตรวจสลิปอัตโนมัติ (EasySlip) <span class="tag no">คีย์ใช้ไม่ได้</span></h2><p class="hint">EasySlip ตอบรหัส '
      + esc(hl.slipCode || "-") + " · ตรวจคีย์ใน EasySlip แล้วใส่ EASYSLIP_KEY ใหม่ใน Script properties · ระหว่างนี้สลิปทุกใบส่งให้ร้านตรวจเอง</p></div>";
    if (hl.slip !== true) return '<div class="card"><h2>ตรวจสลิปอัตโนมัติ (EasySlip)</h2><p class="hint">กำลังอ่านสถานะ…</p></div>';
    var left = hl.slipLeft, low = typeof left === "number" && left < 50, acc = hl.slipAccounts;
    var quota = (left === null || left === undefined ? "ไม่จำกัด" : esc(left) + " สลิป") + (hl.slipUsed !== undefined
      && hl.slipUsed !== null ? " · ใช้แล้ว " + esc(hl.slipUsed) : "")
      + (hl.slipMax ? " จาก " + esc(hl.slipMax) : "");
    var rows = acc === null || acc === undefined ? '<tr><td colspan="4">อ่านรายการบัญชีไม่ได้ · ดูในหน้า EasySlip</td></tr>' : !acc.length
      ? '<tr><td colspan="4"><b>ยังไม่มีบัญชีรับเงิน</b> · สลิปทุกใบจะไม่ผ่าน (บัญชีผู้รับไม่ใช่บัญชีของร้าน) · เพิ่มบัญชีในหน้า EasySlip ให้ผูกกับสาขาของคีย์นี้</td></tr>'
      : acc.map(function (a) {
        return "<tr><td>" + esc(a.bank) + "</td><td data-noi18n=\"1\">" + esc(a.acc) + "</td><td data-noi18n=\"1\">"
          + esc(a.name) + "</td><td>" + esc(a.type)
          + (a.extra ? " · " + esc(a.extra) : "") + "</td></tr>";
      }).join("");
    return '<div class="card"><h2>ตรวจสลิปอัตโนมัติ (EasySlip) ' + (acc && !acc.length ? '<span class="tag no">ยังไม่มีบัญชีรับเงิน</span>' : low
      ? '<span class="tag no">โควตาใกล้หมด</span>' : '<span class="tag ok">พร้อมใช้</span>') + "</h2>"
      + '<p class="hint">' + (hl.slipApp ? "แอป " + esc(hl.slipApp) + " · " : "") + (hl.slipBranch ? "สาขา "
        + esc(hl.slipBranch) + " · " : "")
      + "โควตาเหลือ " + quota + " · ระบบตรวจสลิปที่ลูกค้าแนบทันที ผ่าน = ชำระแล้ว เปิดดาวน์โหลดเอง · ไม่ผ่าน = แจ้งเหตุผลให้ลูกค้าแนบใหม่ · โควตาหมด = อีเมลเตือนร้าน แล้วร้านตรวจเอง</p>"
      + '<div class="tbl"><table><thead><tr><th>ธนาคาร</th><th>เลขบัญชี</th><th>ชื่อบัญชี</th><th>ประเภท</th></tr></thead><tbody>'
      + rows + "</tbody></table></div>"
      + '<p class="hint">บัญชีที่ลูกค้าโอนเข้าต้องอยู่ในรายการนี้ ระบบจึงยืนยันว่าผู้รับเป็นร้าน · เพิ่มหรือแก้บัญชีที่ <a href="https://easyslip.com" target="_blank" rel="noopener">easyslip.com</a> (เข้าสู่ระบบด้วยบัญชีของร้าน)</p></div>';
  }
  // ----- ฝากขาย (26 ต.ค. 2026): ใบสมัครจากหน้า market.html + รายการสินค้าฝากขายที่วางขาย -----
  var csSeg = "ใหม่";
  // 21 Nov 2026: seller balances and withdrawals · the shop transfers by itself, then records the bank reference here
  function payoutCard() {
    var P = SHOP.payouts;
    if (!P) return "";
    var m2 = function (n) {
      return "฿" + (+n || 0).toLocaleString("th-TH", { minimumFractionDigits: 2,
        maximumFractionDigits: 2 });
    }, wait = P.list.filter(function (p) {
      return p.status === "รอโอน";
    });
    return '<div class="card"><h2>ถอนเงินของผู้ขาย <span class="tag ' + (wait.length ? "no" : "ok")
      + '">รอโอน ' + wait.length + "</span></h2>"
      + '<p class="hint">โอนเงินเองจากบัญชีร้านตามยอดโอน แล้วใส่เลขอ้างอิงจากสลิปธนาคาร ระบบส่งใบสรุปรายได้ให้ผู้ขายทางอีเมล · ยกเลิกได้เมื่อมีเหตุผล ยอดกลับเข้ายอดถอนได้</p>'
      + (wait.length ? wait.map(function (p) {
        return '<div class="todo-it"><b>' + esc(p.id) + "</b> · " + esc(p.email) + " · ขอเมื่อ " + esc(wh(p.created))
          + " · " + esc(p.src)
          + "<br>ยอดก่อนหัก " + m2(p.gross) + " · หักภาษี " + m2(p.wht) + " · <b>ยอดโอน " + m2(p.net)
          + "</b><br>" + esc(p.method) + " <b>"
          + esc(p.acc) + "</b> · " + esc(p.accName) + '<div class="grid"><label>เลขอ้างอิงการโอน<input id="po-ref-'
          + esc(p.id)
          + '" maxlength="60" autocomplete="off"></label><label class="full">หมายเหตุ (ต้องใส่เมื่อยกเลิก)<input id="po-nt-'
          + esc(p.id)
          + '" maxlength="500"></label></div><div class="tools"><button class="sm pri" type="button" data-sh="popaid" data-id="'
          + esc(p.id)
          + '">โอนแล้ว</button><button class="sm" type="button" data-sh="pocancel" data-id="' + esc(p.id)
          + '">ยกเลิกรายการ</button></div></div>';
      }).join("") : '<p class="hint" style="margin:0">ไม่มีรายการรอโอน</p>')
      + (P.sellers.length ? '<h3>ยอดของผู้ขาย</h3><div class="tbl"><table><thead><tr><th>ผู้ขาย</th><th>ถอนได้</th><th>รอพ้นช่วงคืนเงิน</th><th>รอโอน</th><th>โอนแล้ว</th><th>รอบ</th></tr></thead><tbody>'
        + P.sellers.map(function (s) {
          return "<tr><td>" + esc(s.name || s.email) + "<br><small>" + esc(s.email) + "</small></td><td>"
            + m2(s.balance.free) + "</td><td>"
            + m2(s.balance.hold) + "</td><td>" + m2(s.balance.wait) + "</td><td>" + m2(s.balance.paid)
            + "</td><td>"
            + (s.mode === "monthly" ? "รายเดือน" : s.mode ? "ขอเอง" : "ยังไม่ตั้งบัญชี") + "</td></tr>";
        }).join("") + "</tbody></table></div>" : "")
      + (P.list.length > wait.length ? '<details><summary>รายการที่ปิดแล้ว ' + (P.list.length - wait.length)
        + "</summary>" + P.list.filter(function (p) {
          return p.status !== "รอโอน";
        }).map(function (p) {
          return '<div class="todo-it"><b>' + esc(p.id) + "</b> · " + esc(p.status) + " · " + esc(p.email)
            + " · " + m2(p.net)
            + (p.ref ? " · อ้างอิง " + esc(p.ref) : "") + (p.note ? " · " + esc(p.note) : "") + " · "
            + esc(wh(p.paidAt || p.created)) + "</div>";
        }).join("") + "</details>" : "") + "</div>";
  }
  function consignTab() {
    var top = "";
    if (!SHOP) top = needShop("ใบสมัครฝากขาย");
    else if (!SHOP.consigns) top = '<div class="card"><h2>ใบสมัครฝากขาย</h2><p class="hint">หลังบ้านรุ่น '
      + esc(SHOP.setup.version) + " ยังไม่รับใบสมัคร · วาง Code.gs รุ่น " + NEED_API + " แล้ว Deploy เป็น New version</p></div>";
    else {
      var CSS = ["ใหม่", "กำลังคุย", "อนุมัติ", "วางขายแล้ว", "ไม่รับ", "ทั้งหมด"], list = SHOP.consigns.filter(function (c) {
        return csSeg === "ทั้งหมด" || c.status === csSeg;
      });
      top = '<div class="card"><h2>ใบสมัครฝากขาย <span class="tag ' + (SHOP.consigns.some(function (c) {
        return c.status === "ใหม่";
      }) ? "no" : "ok") + '">ใหม่ ' + SHOP.consigns.filter(function (c) {
        return c.status === "ใหม่";
      }).length + '</span></h2><p class="hint">ขั้นตอน: อ่านใบสมัคร → คุยรายละเอียดและส่วนแบ่ง (ตอบอีเมลผู้สมัครได้จากปุ่มด้านล่าง) → ตรวจสินค้าและลิขสิทธิ์ → อนุมัติ → เพิ่มสินค้าในรายการด้านล่าง + อัปโหลดไฟล์เข้าโฟลเดอร์ไดรฟ์ → บันทึก data.js และอัปโหลดเว็บ → ตั้งสถานะ วางขายแล้ว</p><div class="chips">'
        + CSS.map(function (s) {
          return '<button class="sm" type="button" data-sh="csseg" data-v="' + s + '" aria-pressed="'
            + (s === csSeg) + '">' + s + " " + (s === "ทั้งหมด" ? SHOP.consigns.length : SHOP.consigns.filter(function (c) {
              return c.status === s;
            }).length) + "</button>";
        }).join("") + "</div>" +
        (list.length ? list.map(function (c) {
          return '<div class="todo-it"><b>' + esc(c.id) + "</b> " + esc(c.kind) + " · " + esc(c.title)
            + " · ราคาที่เสนอ " + money(c.price) + '<br><small>' + esc(c.name) + " · " + esc(c.email)
            + (c.contact ? " · " + esc(c.contact) : "") + " · ส่งเมื่อ " + esc(wh(c.created)) + (c.url
              ? ' · <a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">ลิงก์ตัวอย่าง</a>' : "")
            + " · " + esc(c.own) + '</small><p style="margin:6px 0;white-space:pre-wrap">' + esc(c.desc)
            + "</p>" + (c.sellerMsg ? '<p class="hint" style="margin:0 0 6px;white-space:pre-wrap"><b>ข้อความจากผู้ขาย:</b> '
              + esc(c.sellerMsg) + "</p>" : "")
            + '<p style="margin:0 0 6px">' + (c.share != null ? '<span class="tag ok">ส่วนแบ่งตกลงแล้ว ร้าน '
              + c.share + "% · ผู้ขาย " + (100 - c.share)
              + "% · ล็อก" + (c.agreedAt ? " " + esc(wh(c.agreedAt)) : "") + "</span>" : c.offer != null
              ? '<span class="tag">เสนอแล้ว ร้าน ' + c.offer
              + "% · รอผู้ขายตอบ</span>" : '<span class="tag no">ยังไม่เสนอส่วนแบ่ง</span>') + (c.linked
                ? "" : ' <small>ผู้สมัครยังไม่ได้ผูกบัญชีสมาชิก (ระบบผูกเองเมื่อเข้าสู่ระบบด้วยอีเมลนี้)</small>')
            + '</p><div class="grid"><label>สถานะ<select id="cs-st-' + esc(c.id) + '">' + CSS.slice(0,
              5).map(function (s) {
                return "<option" + (s === c.status ? " selected" : "") + ">" + s + "</option>";
              }).join("") + "</select></label>" + (c.share == null ? '<label>เสนอส่วนแบ่งร้าน (%)<input id="cs-of-'
                + esc(c.id)
                + '" type="number" min="0" max="90" step="1" inputmode="numeric" value="' + (c.offer != null
                  ? c.offer : "")
                + '" placeholder="เช่น 30"></label>' : "") + '<label class="full">ข้อความถึงผู้สมัคร หรือบันทึกของร้าน<textarea id="cs-nt-'
            + esc(c.id) + '" rows="2">' + esc(c.note) + '</textarea></label><label class="chk"><input type="checkbox" id="cs-tell-'
            + esc(c.id) + '"> ส่งอีเมลแจ้งผู้สมัคร</label></div><div class="tools"><button class="sm pri" type="button" data-sh="cssave" data-id="'
            + esc(c.id) + '">บันทึกสถานะ</button></div></div>';
        }).join("") : '<p class="hint" style="margin:0">ไม่มีใบสมัครในตัวกรองนี้</p>') + "</div>" + payoutCard();
    }
    return top + listCard("market", "สินค้าฝากขายบนเว็บ (หน้า market.html)",
      "เพิ่ม 1 รายการต่อ 1 สินค้า · ส่งมอบแบบ file = ลูกค้าดาวน์โหลดจากหน้าสมาชิก (อัปโหลดไฟล์ชื่อตามช่อง ชื่อไฟล์ เข้าโฟลเดอร์ไฟล์ฉบับมืออาชีพของร้านใน Google Drive) · ship = ส่งพัสดุ ใส่เลขพัสดุในแท็บ ร้าน · manual = ร้านส่งลิงก์หรือคีย์ทางอีเมล · ติ๊ก ตรวจสินค้าแล้ว + เปิดขาย แล้วบันทึกและอัปโหลด data.js");
  }
  // คำขอสั่งทำ (27 ต.ค. 2026): ลูกค้าส่งจาก request.html → ร้านประเมิน เสนอราคา ตอบอีเมล และติดตามสถานะในแท็บนี้
  var rqSeg = "ใหม่";
  // ช่องทางชำระเงิน (30 ต.ค. 2026): ดูในหน้าเดียวว่าช่องทางไหนเปิดอยู่จริง · ค่าธรรมเนียมจาก omise.co/en/pricing/thailand (อ่าน 30 ต.ค. 2026 ยังไม่รวม VAT 7%)
  var PAY_ROWS = [["promptpay", "พร้อมเพย์", "1.65%"], ["card", "บัตรเครดิต เดบิต", "3.65%"], ["googlepay",
    "Google Pay", "3.65%"], ["mobile_banking_kbank", "K PLUS", "10 บาท/รายการ"], ["mobile_banking_scb",
      "SCB EASY", "10 บาท/รายการ"], ["mobile_banking_bbl", "Bualuang mBanking", "10 บาท/รายการ"], ["mobile_banking_bay",
        "KMA กรุงศรี", "10 บาท/รายการ"], ["mobile_banking_ktb", "Krungthai NEXT", "10 บาท/รายการ"],
    ["truemoney_jumpapp", "ทรูมันนี่", "2.65% · ถ้า Opn จัดเป็นสินค้าดิจิทัล 8%"], ["rabbit_linepay",
      "Rabbit LINE Pay", "3.65% · ถ้า Opn จัดเป็นสินค้าดิจิทัล 10%"], ["shopeepay", "ShopeePay",
        "2.65%"], ["grabpay", "GrabPay", "ดูในสัญญา Opn"], ["alipay", "Alipay", "3.65%"], ["wechat_pay",
          "WeChat Pay", "1.65%"], ["alipay_hk", "AlipayHK", "3.65%"], ["kakaopay", "KakaoPay",
            "3.65%"], ["touch_n_go", "Touch 'n Go", "3.65%"], ["installment", "ผ่อนชำระผ่านบัตร",
              "ร้าน 3.65% · ลูกค้าจ่ายดอกเบี้ย 0.64–1.30% ต่อเดือน (ต้องตั้งใน Opn Dashboard ให้ลูกค้าจ่าย)"]];
  var capData = null;
  function capLoad() {
    if (capData !== null) return;
    capData = false;
    var k = String((S.pay && S.pay.opnKey) || "");
    if (!/^pkey_/.test(k)) return;
    fetch("https://api.omise.co/capability", { headers: { Authorization: "Basic " + btoa(k + ":") } }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (c) {
      if (c && Array.isArray(c.payment_methods)) {
        capData = c;
        if (tab === "pay") render();
      }
    }).catch(function () {});
  }
  function payTab() {
    capLoad();
    var su = (SHOP && SHOP.setup) || {}, f = su.pay || {}, hl = su.health || {}, want = Array.isArray(S.pay
      && S.pay.methods) ? S.pay.methods : [], key = String((S.pay && S.pay.opnKey) || ""), names = capData
      ? capData.payment_methods.map(function (m) {
        return m.name;
      }) : null;
    var has = function (k) {
      if (!names) return null;
      if (k === "card") return names.indexOf("card") >= 0;
      if (k === "googlepay") return (capData.tokenization_methods || []).indexOf("googlepay") >= 0;
      if (k === "truemoney_jumpapp") return names.indexOf("truemoney_jumpapp") >= 0 || names.indexOf("truemoney") >= 0;
      if (k === "installment") return names.some(function (n) {
        return /^installment_/.test(n);
      });
      return names.indexOf(k) >= 0;
    };
    // 24 Nov 2026 (owner saw "no key" while the back end had the keys): until the shop data arrives, key states are unknown
    var NA = SHOP ? "" : '<span class="tag">' + (shopErr ? "โหลดข้อมูลไม่ได้" : "กำลังโหลด…") + "</span>";
    var wait = SHOP ? "" : '<div class="card" role="status"><h2>' + (shopErr ? "โหลดข้อมูลจากหลังบ้านไม่ได้" : "กำลังโหลดข้อมูลจากหลังบ้าน…")
      + '</h2><p class="hint">' + (shopErr ? esc(shopErr) + " · " : "") + "สถานะคีย์ EasySlip PayPal Stripe และ Lemon Squeezy แสดงหลังโหลดเสร็จ (ราว 10–40 วินาที เพราะหลังบ้านตรวจกับผู้ให้บริการทุกเจ้า)</p>"
      + (shopBusy ? "" : '<div class="tools"><button type="button" class="pri" data-sh="load">โหลดใหม่</button></div>')
      + "</div>";
    var live = /^pkey_(?!test_)/.test(key), mode = !key ? '<span class="tag no">ยังไม่ใส่คีย์</span>' : live
      ? '<span class="tag ok">คีย์จริง รับเงินจริง</span>' : '<span class="tag">โหมดทดสอบ ยังไม่รับเงินจริง</span>';
    var rows = PAY_ROWS.map(function (r) {
      var h = has(r[0]), w = want.indexOf(r[0]) >= 0;
      return "<tr><td>" + esc(r[1]) + "</td><td>" + (h === null ? "กำลังอ่าน…" : h ? '<span class="tag ok">เปิด</span>' : '<span class="tag no">รอ Opn เปิด</span>')
        + "</td><td>" + (w ? "แสดง" : "ไม่แสดง") + "</td><td>" + esc(r[2]) + "</td></tr>";
    }).join("");
    var opnCard = !key ? '<div class="card"><h2>Opn Payments <span class="tag no">ปิด</span></h2><p class="hint">ซ่อนช่องทางของ Opn จากลูกค้าแล้ว (ไม่มี opnKey ในข้อมูลเว็บ) · ลูกค้าเห็น: '
      + esc(payNames().join(" · ") || "ยังไม่มี")
      + ' · ถ้าจะเปิด Opn ภายหลัง ใส่ opnKey และเลือกช่องทางในแท็บ สมาชิกและชำระเงิน</p></div>' : null; // 24 Nov 2026: Opn application not approved, hidden by owner · 7 Dec 2026 (SL-11): channels from the data.js flags
    return wait + (opnCard !== null ? opnCard + "<div hidden>" : "") + '<div class="card"><h2>ช่องทางชำระเงิน '
      + mode + '</h2><p class="hint">ลูกค้าเห็นเฉพาะช่องทางที่ เปิดในบัญชี + แสดงบนเว็บ · โหมดทดสอบของ Opn ลูกค้าทั่วไปไม่เห็นช่องทางของ Opn · ร้านไม่เก็บค่าธรรมเนียมเพิ่มจากลูกค้า หน้าชำระเงินบอกค่าใช้จ่ายของแต่ละวิธีตอนเลือก · เลือกช่องทางที่แสดงได้ในแท็บ สมาชิกและชำระเงิน ช่อง ช่องทางชำระออนไลน์</p>'
      +
      '<div class="tbl"><table><thead><tr><th>ผ่าน Opn Payments</th><th>ในบัญชี</th><th>บนเว็บ</th><th>ค่าธรรมเนียม</th></tr></thead><tbody>'
      + rows + "</tbody></table></div></div>" + (opnCard !== null ? "</div>" : "")
      + (slipOn() || su.slipAuto ? slipCard(su, hl) : "") // 7 Dec 2026 (SL-11): the EasySlip card only while slips are on
      +
      '<div class="card"><h2>ช่องทางอื่น</h2><div class="tbl"><table><tbody>' +
      "<tr><td>โอนเงินหรือพร้อมเพย์ แล้วแนบสลิป</td><td>" + (S.pay && S.pay.on ? (S.pay.transfer === false
        ? '<span class="tag no">ซ่อนจากลูกค้า</span>' : '<span class="tag ok">เปิด</span>') : '<span class="tag no">ปิด</span>')
      + "</td><td>ไม่มีค่าธรรมเนียม · " + (!SHOP ? "สถานะการตรวจสลิปอัตโนมัติแสดงหลังโหลดข้อมูล" : su.slipAuto
        ? (hl.slip === false ? "คีย์ EasySlip ใช้ไม่ได้ ระบบส่งให้ร้านตรวจเอง" : "ระบบตรวจสลิปเอง (EasySlip)"
          + (hl.slipLeft !== undefined && hl.slipLeft !== null ? " เหลือ " + hl.slipLeft + " สลิป" : "")) : "ร้านตรวจสลิปเอง · ตั้ง EASYSLIP_KEY เพื่อให้ระบบตรวจ")
      + " · " + (S.pay && S.pay.transfer === false ? "ลูกค้าไม่เห็นช่องทางนี้" : S.pay && S.pay.qrBase
        ? "คิวอาร์ใส่ยอดให้เองแล้ว" : "คิวอาร์แบบลูกค้าพิมพ์ยอดเอง")
      + "</td></tr>" +
      "<tr><td>จ่ายหลายสกุลเงิน</td><td>" + (capData ? esc(((capData.payment_methods.filter(function (m) {
        return m.name === "card";
      })[0] || {}).currencies || []).join(" ")) : "กำลังอ่าน…") + "</td><td>บัตรผ่าน Opn จ่ายได้ตามสกุลนี้ · PayPal จ่ายได้ทุกสกุลในรายการ ยกเว้น CNY · ช่องทางอื่นเป็นบาท · ร้านได้รับเป็นบาท · ใช้อัตราของ Opn บวกส่วนเผื่อ FX_MARGIN 1% และ PP_MARGIN 4% (ปรับได้ใน Script properties)</td></tr>"
      +
      "<tr><td>PayPal</td><td>" + (NA ? NA : f.paypal ? (hl.paypal === false ? '<span class="tag no">คีย์ใช้ไม่ได้ ตรวจอีกครั้ง</span>' : f.ppSandbox
        ? '<span class="tag">sandbox ทดสอบ</span>' : '<span class="tag ok">เปิด เชื่อมต่อได้</span>') : '<span class="tag no">ยังไม่ตั้งคีย์</span>')
      + "</td><td>ลูกค้าในไทย 3.90% + 11 บาท · ต่างประเทศ 4.40% + 11 บาท · แปลงสกุลเงิน 4% · ไม่รวมภาษี (paypal.com/th อ่าน 31 ต.ค. 2026) · ใบละ 99 บาท PayPal หักราว 15 บาท</td></tr>"
      +
      "<tr><td>Stripe</td><td>" + (NA ? NA : f.stripe ? (hl.stripe === false ? '<span class="tag no">คีย์ใช้ไม่ได้ ตรวจอีกครั้ง</span>' : f.stTest
        ? '<span class="tag">คีย์ทดสอบ</span>' : hl.stripeCharges === false ? '<span class="tag no">บัญชียังรับเงินไม่ได้</span>' : '<span class="tag ok">เปิด เชื่อมต่อได้</span>') : '<span class="tag no">ยังไม่ตั้งคีย์</span>')
      + "</td><td>บัตรในไทย 3.65% + 10 บาท · บัตรต่างประเทศ 4.75% + 10 บาท + 2% ถ้าแปลงเงิน · พร้อมเพย์ 1.65% (stripe.com อ่าน 30 ต.ค. 2026) · ตั้ง STRIPE_SECRET ใน Script properties</td></tr>"
      +
      "<tr><td>Lemon Squeezy</td><td>" + (NA ? NA : f.lemon ? (hl.lemon === false ? '<span class="tag no">คีย์ใช้ไม่ได้ ตรวจอีกครั้ง</span>' : hl.lemonVariant === false
        ? '<span class="tag no">ไม่พบสินค้า ตรวจ LEMON_VARIANT_ID</span>' : f.lsTest ? '<span class="tag">โหมดทดสอบ</span>' : '<span class="tag ok">เปิด เชื่อมต่อได้</span>') : '<span class="tag no">ยังไม่ตั้งคีย์</span>')
      + "</td><td>" + (hl.lemonStore ? "ร้าน " + esc(hl.lemonStore) + " · สินค้า " + esc(hl.lemonProduct
        || "") + (hl.lemonTest ? " (โหมดทดสอบ)" : "") + " · " : "") + "5% + 0.50 ดอลลาร์ต่อรายการ · +1.5% บัตรนอกสหรัฐ · +1.5% ถ้าลูกค้าจ่ายด้วย PayPal (lemonsqueezy.com/pricing อ่าน 5 พ.ย. 2026) · Lemon Squeezy เป็นผู้ขายตามกฎหมาย เก็บภาษีของประเทศลูกค้าให้ · ร้านได้รับเป็นดอลลาร์ ถอนเข้าธนาคารไทยหรือ PayPal · ยอดต่ำสุดของช่องทางนี้ "
      + (f.lemonMin ? f.lemonMin + " บาท" : "ตามขั้นต่ำร้าน") + " (LS_MIN_THB) · ตั้งแค่ LEMON_API_KEY ใน Script properties ระบบหาร้าน สินค้า และโหมดทดสอบเอง (ตั้ง LEMON_STORE_ID LEMON_VARIANT_ID LEMON_TEST เองได้ถ้าต้องการบังคับ) · LEMON_WEBHOOK_TOKEN เพื่อรู้ผลทันที · LS_MIN_THB ยอดต่ำสุด</td></tr>"
      +
      "<tr><td>จ่ายที่เคาน์เตอร์ Lotus's</td><td><span class=\"tag no\">Opn ปิดแล้ว</span></td><td>Opn แจ้งว่าช่องทางนี้ไม่มีให้ใช้แล้ว (ทดสอบ 30 ต.ค. 2026)</td></tr>"
      +
      "<tr><td>Apple Pay</td><td><span class=\"tag no\">ยังไม่รองรับ</span></td><td>ฟอร์มของ Opn รองรับเฉพาะบัญชีสิงคโปร์ (อ่าน 30 ต.ค. 2026) · ลูกค้า iPhone จ่ายด้วยบัตรหรือแอปธนาคารได้</td></tr>"
      +
      "</tbody></table></div></div>";
  }
  // คำถามจากกล่องผู้ช่วย (30 ต.ค. 2026 · Phase 1 ข้อ 35): ดูว่าคนถามอะไร ตอบคนที่ขอ และนำคำถามซ้ำไปเพิ่มเป็นคำตอบ
  var botSeg = "รอจัดการ";
  // ของที่รอเปิดตัว: ข้อมูลมาจากหลังบ้านหลังเข้าสู่ระบบเท่านั้น ไม่อยู่ในไฟล์เว็บ
  function soonTab() {
    if (!SHOP) return needShop("ของที่รอเปิดตัว");
    var P = SHOP.pipeline;
    if (!P) return '<div class="card"><h2>ของที่รอเปิดตัว</h2><p class="hint">หลังบ้านรุ่น ' + esc(SHOP.setup.version)
      + " ยังไม่มีรายการนี้ · วาง Code.gs รุ่นล่าสุดก่อน</p></div>";
    return '<div class="card"><h2>ของที่รอเปิดตัว <span class="tag no">ผู้ใช้ไม่เห็น</span></h2><p class="hint">'
      + esc(P.note) + "</p></div>" + (P.groups || []).map(function (g) {
        return '<div class="card"><h2>' + esc(g.title) + '</h2><p class="hint"><b>เงื่อนไขเปิด:</b> '
          + esc(g.gate) + "<br><b>ไฟล์:</b> " + esc(g.doc) + '</p><div style="overflow:auto"><table class="soon-tb"><thead><tr>'
          + g.head.map(function (h) {
            return '<th scope="col">' + esc(h) + "</th>";
          }).join("") + "</tr></thead><tbody>" + g.rows.map(function (r) {
            return "<tr>" + r.map(function (c) {
              return "<td>" + esc(c) + "</td>";
            }).join("") + "</tr>";
          }).join("") + "</tbody></table></div></div>";
      }).join("");
  }
  function botTab() {
    if (!SHOP) return needShop("คำถามจากผู้ช่วย");
    if (!SHOP.bot) return '<div class="card"><h2>คำถามจากผู้ช่วย</h2><p class="hint">หลังบ้านรุ่น '
      + esc(SHOP.setup.version) + " ยังไม่เก็บคำถาม · วาง Code.gs รุ่นล่าสุดก่อน</p></div>";
    var all = SHOP.bot, open = function (c) {
      return c.status === "ใหม่";
    };
    var list = botSeg === "รอจัดการ" ? all.filter(open) : botSeg === "ไม่พบคำตอบ" ? all.filter(function (c) {
      return c.res === "ไม่พบคำตอบ" || c.res === "ไม่ตรงคำถาม";
    }) : all;
    var count = {};
    all.forEach(function (c) {
      var k = String(c.q || "").trim().toLowerCase();
      if (k) count[k] = (count[k] || 0) + 1;
    });
    var top = Object.keys(count).sort(function (a, b) {
      return count[b] - count[a];
    }).slice(0, 10);
    var okN = all.filter(function (c) {
      return c.res === "ตรงคำถาม";
    }).length, noN = all.filter(function (c) {
      return c.res === "ไม่ตรงคำถาม" || c.res === "ไม่พบคำตอบ";
    }).length;
    return '<div class="card"><h2>คำถามจากผู้ช่วย <span class="tag ' + (all.filter(open).length ? "no" : "ok")
      + '">รอจัดการ ' + all.filter(open).length + '</span></h2><p class="hint">ขั้นตอน: อ่านคำถาม → ตอบคนที่ฝากช่องทางไว้ → ถ้าถามซ้ำ ให้เพิ่มในแท็บ ประกาศและคำตอบ → เปลี่ยนสถานะ · ระบบซ่อนอีเมลและเบอร์โทรที่คนพิมพ์ในคำถาม</p><p class="hint">ทั้งหมด '
      + all.length + " คำถาม · ตรงคำถาม " + okN + " · ไม่ตรงหรือไม่พบ " + noN + '</p><div class="tools">'
      +
      ["รอจัดการ", "ไม่พบคำตอบ", "ทั้งหมด"].map(function (s) {
        return '<button class="sm" type="button" data-sh="botseg" data-v="' + s + '" aria-pressed="'
          + (s === botSeg) + '">' + s + "</button>";
      }).join("") + "</div>" +
      (list.length ? list.slice(0, 80).map(function (c) {
        return '<div class="todo-it"><b>' + esc(c.q) + "</b> <small>" + esc(c.res) + (c.hit ? " · "
          + esc(c.hit) : "") + " · หน้า " + esc(c.page) + " · " + esc(wh(c.at)) + "</small>" + (c.contact
            ? "<br><b>ติดต่อกลับ: " + esc(c.contact) + "</b>" : "") +
          '<div class="grid"><label>สถานะ<select id="bq-st-' + esc(c.id) + '">' + ["ใหม่",
            "ตอบแล้ว", "เพิ่มในคำตอบแล้ว", "ไม่ต้องทำ"].map(function (s) {
              return "<option" + (s === c.status ? " selected" : "") + ">" + s + "</option>";
            }).join("") + '</select></label><label>บันทึกของร้าน<input id="bq-nt-' + esc(c.id) + '" value="'
          + esc(c.note) + '"></label></div><div class="tools"><button class="sm" type="button" data-sh="botsave" data-id="'
          + esc(c.id) + '">บันทึก</button></div></div>';
      }).join("") : '<p class="hint" style="margin:0">ไม่มีคำถามในกลุ่มนี้</p>') + "</div>" +
      '<div class="card"><h2>คำถามที่พบบ่อย 10 อันดับ</h2>' + (top.length ? "<ol>" + top.map(function (k) {
        return "<li>" + esc(k) + " <small>(" + count[k] + " ครั้ง)</small></li>";
      }).join("") + "</ol>" : '<p class="hint" style="margin:0">ยังไม่มีข้อมูล</p>') + "</div>";
  }
  function requestTab() {
    if (!SHOP) return needShop("คำขอสั่งทำ");
    if (!SHOP.requests) return '<div class="card"><h2>คำขอสั่งทำ</h2><p class="hint">หลังบ้านรุ่น '
      + esc(SHOP.setup.version) + " ยังไม่รับคำขอสั่งทำ · วาง Code.gs รุ่น " + NEED_API + " แล้ว Deploy เป็น New version</p></div>";
    var RS = ["ใหม่", "กำลังประเมิน", "ส่งใบเสนอราคาแล้ว", "ลูกค้าตกลง", "กำลังทำ", "ส่งมอบแล้ว",
      "ไม่รับ", "ทั้งหมด"], all = SHOP.requests, list = all.filter(function (c) {
        return rqSeg === "ทั้งหมด" || c.status === rqSeg;
      });
    var nNew = all.filter(function (c) {
      return c.status === "ใหม่";
    }).length;
    return '<div class="card"><h2>คำขอสั่งทำ <span class="tag ' + (nNew ? "no" : "ok") + '">ใหม่ '
      + nNew + '</span></h2><p class="hint">ขั้นตอน: อ่านคำขอ → ประเมินงาน (ภาษา มาตรฐานของประเทศ ต้องอ่านเล่มทางการก่อน) → ใส่ราคาที่เสนอ + ข้อความ แล้วติ๊กส่งอีเมล → ลูกค้าตกลง → ทำงาน → ส่งมอบ · ห้ามรับงานที่ต้องลงนามรับรองแทนผู้มีใบอนุญาต</p><div class="chips">'
      +
      RS.map(function (s) {
        return '<button class="sm" type="button" data-sh="rqseg" data-v="' + s + '" aria-pressed="'
          + (s === rqSeg) + '">' + s + " " + (s === "ทั้งหมด" ? all.length : all.filter(function (c) {
            return c.status === s;
          }).length) + "</button>";
      }).join("") + "</div>" +
      (list.length ? list.map(function (c) {
        return '<div class="todo-it"><b>' + esc(c.id) + "</b> " + esc(c.kind) + (c.items ? " · " + esc(c.items) : "")
          // 7 Dec 2026 (plan 2.8): languages are asked for check sheets only, so other kinds may have none
          + (c.lang1 ? " · ภาษา " + esc(c.lang1) + (c.lang2 ? " + " + esc(c.lang2) : " (1 ภาษา)") : "")
          + (c.std ? " · มาตรฐาน "
            + esc(c.std) : "") + " · จำนวน " + esc(c.qty) + (c.due ? " · ต้องการภายใน " + esc(c.due) : "")
          +
          "<br><small>" + esc(c.name) + (c.org ? " · " + esc(c.org) : "") + " · " + esc(c.email) + (c.contact
            ? " · " + esc(c.contact) : "") + " · ส่งเมื่อ " + esc(wh(c.created)) + (c.updated && c.updated !== c.created
              ? " · แก้ล่าสุด " + esc(wh(c.updated)) : "") + '</small><p style="margin:6px 0;white-space:pre-wrap">'
          + esc(c.desc) + "</p>" +
          '<div class="grid"><label>สถานะ<select id="rq-st-' + esc(c.id) + '">' + RS.slice(0, 7).map(function (s) {
            return "<option" + (s === c.status ? " selected" : "") + ">" + s + "</option>";
          }).join("") + '</select></label><label>ราคาที่เสนอ (บาท)<input type="text" inputmode="numeric" id="rq-q-'
          + esc(c.id) + '" value="' + esc(c.quote || "") + '"></label>'
          // 7 Dec 2026 (plan 2.8): with back end 07a the message to the customer has its own box; the shop's note is never mailed
          + (refundApiOk() ? '<label class="full">ข้อความถึงลูกค้า (ส่งในอีเมลเมื่อติ๊กด้านล่าง: ขอบเขต ระยะเวลา เงื่อนไข)<textarea id="rq-msg-'
            + esc(c.id) + '" rows="3">' + esc(c.msg || "") + '</textarea></label><label class="full">บันทึกของร้าน (ลูกค้าไม่เห็น)<textarea id="rq-nt-'
            : '<label class="full">ข้อความถึงลูกค้า หรือบันทึกของร้าน (ขอบเขต ระยะเวลา เงื่อนไข)<textarea id="rq-nt-')
          + esc(c.id) + '" rows="3">' + esc(c.note) + '</textarea></label><label class="chk"><input type="checkbox" id="rq-tell-'
          + esc(c.id) + '"> ส่งอีเมลแจ้งลูกค้า</label></div><div class="tools"><button class="sm pri" type="button" data-sh="rqsave" data-id="'
          + esc(c.id) + '">บันทึก</button><button class="sm" type="button" data-sh="cmail" data-v="'
          + esc(c.email) + '">คัดลอกอีเมล</button></div></div>';
      }).join("") : '<p class="hint" style="margin:0">ไม่มีคำขอในสถานะนี้</p>') + "</div>";
  }
  // 7 Dec 2026 (SL-14): lab = id of the heading that names the window; Escape closes it; the first field gets the focus;
  // the window is returned so a form can add its own buttons (data-form, not data-sh: a data-sh button closes the window)
  function modal(html, lab) {
    var d = document.createElement("div"), back = document.activeElement;
    d.className = "modal";
    d.innerHTML = '<div class="box" role="dialog" aria-modal="true"' + (lab ? ' aria-labelledby="' + esc(lab)
      + '"'
      : "") + ">" + html + '<div class="tools"><button type="button" data-close="1">ปิด</button></div></div>';
    var shut = function () {
      d.remove();
      if (back && back.focus && document.body.contains(back)) back.focus();
    };
    d.addEventListener("click", function (ev) {
      if (ev.target === d || ev.target.closest("[data-close]")) shut();
      var b = ev.target.closest("[data-sh]");
      if (b) {
        d.remove();
        shopClick(b);
      }
    });
    d.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") shut();
    });
    document.body.appendChild(d);
    var f = d.querySelector("input, textarea, select, button");
    if (f) f.focus();
    d.shut = shut;
    return d;
  }
  // 7 Dec 2026 (SL-14 / D3): the seat form in one window (before: 4 prompts in a row). Owner only; the back end checks again.
  // Same back end action and fields as before (adminPlanGrant: plan, org, ref, emails, replace).
  var SEAT_MAX = 100, MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // 11 Dec 2026 (SL2 review): one plain line on who issues the receipt (the system issues none for seats)
  var SEAT_RC = "คำสั่งซื้อที่นั่งของบริษัทและหน่วยงานรัฐ: ร้านออกใบเสร็จให้เอง ระบบไม่ออกใบเสร็จให้ที่นั่ง";
  // 11 Dec 2026 (SL2 review): lower case and no repeats, as the back end counts them (adminPlanGrant)
  function seatMails(t) {
    return String(t || "").toLowerCase().split(/[\s,;]+/).filter(function (x, i, a) {
      return x && a.indexOf(x) === i;
    });
  }
  // pure: the first problem of the seat form, "" = ready to send
  function seatErr(f) {
    var m = seatMails(f.emails), bad = m.filter(function (x) {
      return !MAIL_RE.test(x);
    });
    if (!String(f.org || "").trim()) return "ใส่ชื่อบริษัทหรือหน่วยงาน";
    if (!String(f.ref || "").trim()) return "ใส่เลขที่ใบเสนอราคาหรือใบสั่งซื้อ";
    if (!m.length) return "ใส่อีเมลสมาชิกอย่างน้อย 1 คน";
    if (bad.length) return "อีเมลไม่ถูกต้อง: " + bad.slice(0, 3).join(", ");
    if (m.length > SEAT_MAX) return "ครั้งละไม่เกิน " + SEAT_MAX + " คน (ตอนนี้ " + m.length + " คน)";
    if (String(f.replace || "").trim() && m.length !== 1) return "เปลี่ยนคนได้ครั้งละ 1 ที่นั่ง"; // same rule as the back end
    return "";
  }
  function seatForm() {
    if (!isOwner()) {
      toast("เปิดที่นั่งได้เฉพาะเจ้าของร้าน");
      return;
    }
    var d = modal('<h2 id="st-h" style="font-size:19px;color:var(--navy)">ให้สิทธิ์ใช้งานแก่บริษัทหรือหน่วยงาน (ที่นั่ง)</h2>'
      + '<p class="hint">ที่นั่ง = สิทธิ์ใช้แผนรายปีของสมาชิก 1 คน · ใช้หลังบริษัทหรือหน่วยงานตกลงใบเสนอราคาและชำระกับร้านแล้ว · ปุ่มนี้ไม่เก็บเงินและไม่ออกใบเสร็จ</p>'
      + '<p class="hint st-rc">' + esc(SEAT_RC) + "</p>"
      + '<div class="grid"><label class="full">ชื่อบริษัทหรือหน่วยงาน<input type="text" id="st-org" maxlength="120" autocomplete="organization"><small>พิมพ์ในอีเมลแจ้งผู้ใช้ และบันทึกในคำสั่งซื้อ</small></label>'
      + '<label class="full">เลขที่ใบเสนอราคาหรือใบสั่งซื้อ<input type="text" id="st-ref" maxlength="60" spellcheck="false"></label>'
      + '<label class="full">อีเมลสมาชิกของผู้ใช้ทุกคน<textarea id="st-mails" rows="4" spellcheck="false"></textarea><small>คั่นด้วยเว้นวรรค จุลภาค หรือขึ้นบรรทัดใหม่ · ครั้งละไม่เกิน '
      + SEAT_MAX + ' คน · ทุกคนต้องสมัครสมาชิกแล้ว</small></label>'
      + '<label class="full">เปลี่ยนคน: เลขคำสั่งซื้อที่นั่งเดิม (ไม่บังคับ)<input type="text" id="st-rep" maxlength="40" spellcheck="false"><small>เว้นว่าง = เปิดที่นั่งใหม่ · ใส่เลข = ปิดที่นั่งเดิม คนใหม่ได้วันหมดอายุเดิม</small></label></div>'
      + '<p class="hint" id="st-err" role="alert" style="color:var(--bad);margin:8px 0 0"></p><div class="tools"><button type="button" class="pri" data-form="seatgo">เปิดที่นั่ง</button></div>',
      "st-h");
    d.addEventListener("click", function (ev) {
      var b = ev.target.closest('[data-form="seatgo"]');
      if (!b || b.disabled) return;
      var f = {
        plan: "P-12",
        org: $("st-org").value.trim(),
        ref: $("st-ref").value.trim(),
        emails: seatMails($("st-mails").value).join(" "),
        replace: $("st-rep").value.trim()
      }, err = seatErr(f);
      $("st-err").textContent = err;
      if (err) return;
      if (!confirm("เปิดแผนรายปีให้ " + seatMails(f.emails).length + " คน ของ " + f.org + " ?")) return;
      b.disabled = true;
      b.textContent = "กำลังเปิด…";
      adm("adminPlanGrant", f).then(function (r) {
        var got = (r && r.granted) || [], miss = (r && r.missing) || [];
        d.shut();
        toast("เปิดที่นั่งแล้ว " + got.length + " คน" + (miss.length ? " · ยังไม่เป็นสมาชิก: " + miss.join(", ") : ""));
        shopLoad();
      }).catch(function (e) {
        if (!tokGet()) return d.shut(); // the session ended: the sign-in card is drawn, the window goes
        b.disabled = false;
        b.textContent = "เปิดที่นั่ง";
        $("st-err").textContent = e.message || "ทำรายการไม่สำเร็จ";
      });
    });
  }
  // 7 Dec 2026 (D3): close a company seat (back end adminSeatClose, owner only): a reason is required, the mail is optional
  function seatCloseForm(id) {
    if (!isOwner()) {
      toast("ปิดที่นั่งได้เฉพาะเจ้าของร้าน");
      return;
    }
    var d = modal('<h2 id="sc-h" style="font-size:19px;color:var(--navy)">ปิดที่นั่ง ' + esc(id) + "</h2>"
      + '<p class="hint">สมาชิกคนนี้สร้างเอกสารใหม่จากที่นั่งนี้ไม่ได้อีก · เอกสารที่กรอกแล้วยังเก็บไว้ได้ · ไม่มีการคืนเงิน</p>'
      + '<div class="grid"><label class="full">เหตุผล (บันทึกในคำสั่งซื้อ อย่างน้อย 3 ตัวอักษร)<textarea id="sc-note" rows="3" maxlength="300"></textarea></label>'
      // 11 Dec 2026 (wave 3): the reason above stays in the shop; only this optional text goes into the mail (msg)
      + '<label class="full">ข้อความถึงสมาชิก (ไม่บังคับ)<textarea id="sc-msg" rows="2" maxlength="300"></textarea><small>ส่งในอีเมลแจ้งสมาชิก · เหตุผลด้านบนไม่ส่งถึงสมาชิก</small></label>'
      + '<label class="chk"><input type="checkbox" id="sc-tell" checked> ส่งอีเมลแจ้งสมาชิก</label></div>'
      + '<p class="hint" id="sc-err" role="alert" style="color:var(--bad);margin:8px 0 0"></p><div class="tools"><button type="button" class="del" data-form="scgo">ปิดที่นั่ง</button></div>',
      "sc-h");
    d.addEventListener("click", function (ev) {
      var b = ev.target.closest('[data-form="scgo"]');
      if (!b || b.disabled) return;
      var note = $("sc-note").value.trim();
      if (note.length < 3) {
        $("sc-err").textContent = "ใส่เหตุผลอย่างน้อย 3 ตัวอักษร";
        return;
      }
      b.disabled = true;
      var tell = !!$("sc-tell").checked;
      adm("adminSeatClose", {
        order: id,
        note: note,
        msg: $("sc-msg").value.trim().slice(0, 300),
        tell: tell
      }).then(function (r) {
        d.shut();
        // 11 Dec 2026 (wave 3 fix): like the request toast, say so when the mail was asked for and not sent
        toast("ปิดที่นั่งแล้ว " + id + (r && r.mailed === true ? " · ส่งอีเมลแจ้งสมาชิกแล้ว" : tell
          ? " · ส่งอีเมลแจ้งสมาชิกไม่สำเร็จ ติดต่อสมาชิกเอง" : ""));
        shopLoad();
      }).catch(function (e) {
        if (!tokGet()) return d.shut();
        b.disabled = false;
        $("sc-err").textContent = e.message || "ทำรายการไม่สำเร็จ";
      });
    });
  }
  function csv() {
    var head = ["เลขคำสั่งซื้อ", "สร้างเมื่อ", "อีเมล", "รายการ", "ยอด (บาท)", "สถานะ", "หมายเหตุ",
      "แนบสลิปเมื่อ", "ลูกค้าแจ้งโอน", "ยืนยันเมื่อ", "ยืนยันโดย", "เปิดไฟล์ครั้งแรก",
      "เปิดไฟล์ (ครั้ง)", "ช่องทางชำระ", "รหัสรายการชำระ (Opn)", "ขนส่ง", "เลขพัสดุ",
      "ลิงก์ติดตามคำสั่งซื้อ", "เลขที่ใบเสร็จ", "ยืนยันซื้อในไทยเมื่อ", "ประเทศที่ออกบัตร",
      "ประเทศที่อยู่เรียกเก็บเงิน"];
    var q = function (v) {
      v = String(v == null ? "" : v);
      if (/^[\s]*[=+\-@]|^[\t\r]/.test(v)) v = "'" + v; // กันสูตรในไฟล์ CSV (รวมกรณีขึ้นต้นด้วยช่องว่าง แท็บ หรือขึ้นบรรทัด)
      return '"' + v.replace(/"/g, '""') + '"';
    };
    var lines = [head.map(q).join(",")].concat(SHOP.orders.map(function (o) {
      return [o.id, o.created, o.email, o.items.join(" "), o.amount, o.status, o.note, o.slipAt, o.paidAt,
        o.okAt, o.okBy, o.dl1, o.dlN, o.method || "", o.charge || "", o.ship ? o.ship.carrier : "",
        o.ship ? o.ship.no : "", o.trackUrl || "", o.receipt || "", o.thAt || "", o.cty ? o.cty.card : "",
        o.cty ? o.cty.bill : ""].map(q).join(",");
    }));
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = "BIXBUILD_คำสั่งซื้อ_" + new Date().toISOString().slice(0, 10) + ".csv"; // 7 Dec 2026: shop name
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function shopClick(b) {
    var sh = b.dataset.sh, id = b.dataset.id;
    if (sh === "load") {
      shopLoad();
      return;
    }
    if (sh === "login") {
      doLogin({ adminKey: ($("ak") || {}).value || "" });
      return;
    }
    if (sh === "rqseg") {
      rqSeg = b.dataset.v;
      render();
      return;
    }
    if (sh === "botseg") {
      botSeg = b.dataset.v;
      render();
      return;
    }
    if (sh === "botsave") {
      shopAct("adminBot", {
        id: id,
        status: $("bq-st-" + id).value,
        note: $("bq-nt-" + id).value.trim()
      }, "บันทึกคำถาม " + id);
      return;
    }
    if (sh === "rpseg") {
      rpSeg = b.dataset.v;
      render();
      return;
    }
    if (sh === "fxseg") {
      fxSeg = b.dataset.v;
      render();
      return;
    }
    if (sh === "fxjson") {
      fixJson();
      return;
    }
    if (sh === "fxnew" || sh === "fxadd") { // the report is right: it goes to the fix queue, the customer is told
      var fan = (($("rp-an-" + id) || {}).value || "").trim(), fpk = ($("fx-pick-" + id) || {}).value
        || "";
      if (sh === "fxadd" && !fpk) return;
      if (!confirm("ยืนยันว่าเรื่อง " + id + " ผิดจริง และส่งเข้างานแก้" + (sh === "fxadd" ? " " + fpk : "ใหม่")
        + "?\nลูกค้าได้ข้อความว่า ยืนยันแล้ว รอแก้ไข")) return;
      shopAct("adminFix", sh === "fxnew" ? { op: "create", reports: [id], answer: fan } : { op: "add",
        fix: fpk, report: id,
        answer: fan }, "ส่งเรื่อง " + id + " เข้างานแก้แล้ว และแจ้งลูกค้าแล้ว");
      return;
    }
    if (sh === "fxsave") { // a fix: status, date of the correction, shop note · แก้ในระบบแล้ว closes every report of the fix
      var fst = $("fx-st-" + id).value, fdt = (($("fx-fx-" + id) || {}).value || "").trim();
      if (fdt && !/^\d{4}-\d\d-\d\d$/.test(fdt)) {
        toast("วันที่แก้ ใช้รูปแบบ ปี-เดือน-วัน");
        return;
      }
      if (fst === "แก้ในระบบแล้ว" && !fdt) {
        toast("ใส่วันที่แก้ก่อน");
        return;
      }
      if (fst === "แก้ในระบบแล้ว" && !confirm("แก้ในระบบแล้ว: ทุกเรื่องในงาน " + id
        + " เปลี่ยนเป็น แก้แล้ว และระบบแจ้งลูกค้าทุกคน?")) return;
      shopAct("adminFix", {
        op: "status",
        fix: id,
        status: fst,
        fixedIn: fdt,
        note: $("fx-nt-" + id).value.trim()
      },
        "บันทึกงานแก้ " + id + (fst === "แก้ในระบบแล้ว" ? " · แจ้งลูกค้าทุกคนในงานนี้แล้ว" : ""));
      return;
    }
    if (sh === "rpsave") { // report a problem in a document: status, answer, edition date of the fix
      var rpf = (($("rp-fx-" + id) || {}).value || "").trim();
      if (rpf && !/^\d{4}-\d\d-\d\d$/.test(rpf)) {
        toast("วันที่แก้ ใช้รูปแบบ ปี-เดือน-วัน");
        return;
      }
      shopAct("adminReport", {
        id: id,
        status: $("rp-st-" + id).value,
        answer: $("rp-an-" + id).value.trim(),
        fixedIn: rpf
      }, "บันทึกเรื่อง " + id + " และแจ้งลูกค้าแล้ว");
      return;
    }
    if (sh === "rpchat") { // the photos of a report are in the customer's chat room
      crSel = b.dataset.v;
      crMsgs = null;
      crSig = "";
      crDraft = "";
      crPend = null;
      tab = "chat";
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (sh === "rqsave") {
      var rst = $("rq-st-" + id), rnt = $("rq-nt-" + id), rtl = $("rq-tell-" + id), rqv = (($("rq-q-"
        + id) || {}).value || "").replace(/[^\d]/g, ""), rqm = $("rq-msg-" + id), rqd = {
          id: id,
          status: rst.value,
          note: rnt.value.trim(),
          quote: +rqv || 0,
          tell: !!(rtl && rtl.checked)
        };
      if (rqm) rqd.msg = rqm.value.trim(); // 7 Dec 2026 (plan 2.8): only this text is mailed (back end 07a)
      if (rqm && rqd.tell && !rqd.msg && !confirm("ยังไม่มีข้อความถึงลูกค้า อีเมลจะมีแค่สถานะและราคา ส่งต่อไหม?")) return;
      // 11 Dec 2026 (wave 3): say the mail went out only when the back end answers mailed: true
      shopAct("adminRequest", rqd, function (r) {
        return "บันทึกคำขอ " + id + (r.mailed === true ? " และส่งอีเมลแจ้งลูกค้าแล้ว" : rqd.tell
          ? " · ส่งอีเมลแจ้งลูกค้าไม่สำเร็จ ลองอีกครั้งหรือติดต่อลูกค้าเอง" : "");
      });
      return;
    }
    if (sh === "ghreload") {
      siteLoad(true);
      return;
    }
    if (sh === "up") {
      upImg();
      return;
    }
    if (sh === "csv") {
      csv();
      return;
    }
    if (sh === "rfscan") { // 7 Dec 2026 (SL-12)
      refundScan();
      return;
    }
    if (sh === "f") {
      shopFilter = b.dataset.v;
      render();
      return;
    }
    if (sh === "og") { // 11 Dec 2026 (wave 3): order group chip; a group shows all its orders (status chip ทั้งหมด)
      shopGrp = OGRP.some(function (g) {
        return g[0] === b.dataset.v;
      }) ? b.dataset.v : "";
      if (shopGrp) shopFilter = "ทั้งหมด";
      render();
      return;
    }
    if (wave3Click(sh, b)) return;
    if (sh === "cseg") {
      custSeg = b.dataset.v;
      render();
      return;
    }
    if (sh === "ccsv") {
      custCsv();
      return;
    }
    if (sh === "cmail") {
      copy(b.dataset.v);
      return;
    }
    if (sh === "cord") {
      shopFilter = "ทั้งหมด";
      shopGrp = "";
      shopQ = b.dataset.v;
      tab = "shop";
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (sh === "csseg") {
      csSeg = b.dataset.v;
      render();
      return;
    }
    if (sh === "cssave") {
      var cst = $("cs-st-" + id), cnt = $("cs-nt-" + id), ctl = $("cs-tell-" + id), cof = $("cs-of-"
        + id),
        ofv = cof && cof.value.trim() !== "" ? +cof.value : null;
      if (ofv !== null && !(ofv >= 0 && ofv <= 90 && ofv === Math.round(ofv))) {
        toast("ส่วนแบ่งร้านต้องเป็นจำนวนเต็ม 0–90");
        return;
      }
      var csd = {
        id: id,
        status: cst.value,
        note: cnt.value.trim(),
        tell: !!(ctl && ctl.checked)
      };
      if (ofv !== null) csd.offer = ofv;
      shopAct("adminConsign", csd, "บันทึกใบสมัคร " + id + (ofv !== null ? " · ข้อเสนอส่วนแบ่งส่งถึงผู้สมัครทางอีเมลเมื่อเปลี่ยนตัวเลข" : "")
        + (ctl && ctl.checked ? " และแจ้งผู้สมัครแล้ว" : ""));
      return;
    }
    if (sh === "popaid" || sh === "pocancel") {
      var pref = $("po-ref-" + id), pnt = $("po-nt-" + id);
      if (sh === "popaid" && pref.value.trim().length < 3) {
        toast("ใส่เลขอ้างอิงการโอนจากสลิปธนาคาร");
        return;
      }
      if (sh === "pocancel" && pnt.value.trim().length < 3) {
        toast("ใส่เหตุผลที่ยกเลิกในช่องหมายเหตุ");
        return;
      }
      if (!confirm(sh === "popaid" ? "ยืนยันว่าโอนเงินรายการ " + id + " แล้ว? ระบบส่งอีเมลแจ้งผู้ขาย" : "ยกเลิกรายการถอน "
        + id + "?")) return;
      shopAct("adminPayout", {
        id: id,
        status: sh === "popaid" ? "โอนแล้ว" : "ยกเลิก",
        ref: pref.value.trim(),
        note: pnt.value.trim()
      },
        sh === "popaid" ? "บันทึกโอนแล้ว " + id + " · ส่งอีเมลแจ้งผู้ขายแล้ว" : "ยกเลิกรายการ " + id
        + " แล้ว");
      return;
    }
    if (sh === "ok") {
      if (!confirm("ตรวจในแอปธนาคารแล้วว่ายอด " + money(b.dataset.amt) + " ของ " + id + " เข้าบัญชีจริง?\nกดตกลง = เปิดสิทธิ์ดาวน์โหลด และส่งอีเมลแจ้งลูกค้า")) return;
      if (shopBusy) return;
      shopBusy = true;
      // 22 Nov 2026: the back end refuses a slip that is the same as the slip of another paid or waiting order;
      // the shop may still approve after it checks in the bank app that these are 2 different transfers
      adm("adminOrder", { order: id, status: "ชำระแล้ว" }).then(function () {
        shopBusy = false;
        toast("ยืนยันชำระแล้ว " + id);
        shopLoad();
      }).catch(function (e) {
        shopBusy = false;
        var m = String((e && e.message) || "");
        if (/ซ้ำกับคำสั่งซื้อ/.test(m) && confirm(m + "\n\nยืนยันว่าเป็นการโอนคนละครั้งจริง (ตรวจในแอปธนาคารแล้ว)?")) shopAct("adminOrder",
          { order: id, status: "ชำระแล้ว", dupOk: true }, "ยืนยันชำระแล้ว " + id);
        else toast(m || "ทำรายการไม่สำเร็จ");
      });
      return;
    }
    if (sh === "no") {
      var why = prompt("เหตุผลที่สลิปของ " + id + " ไม่ผ่าน (ส่งถึงลูกค้า เช่น ยอดไม่ตรง ไม่พบยอดเข้า):",
        "ยอดโอนไม่ตรงกับคำสั่งซื้อ");
      if (why && why.trim()) shopAct("adminOrder", { order: id, status: "สลิปไม่ผ่าน", note: why.trim() },
        "แจ้งสลิปไม่ผ่าน " + id);
      return;
    }
    if (sh === "autochk") { // 22 Nov 2026: run the EasySlip check now for one waiting order (the 1-minute timer does it anyway)
      if (shopBusy) return;
      shopBusy = true;
      toast("กำลังตรวจสลิป " + id + " กับธนาคาร…");
      adm("adminSlipCheck", { order: id }).then(function (r) {
        shopBusy = false;
        var x = (r.checked || [])[0] || {};
        toast(x.state === "ok" ? "ตรวจผ่าน " + id + " เปิดสิทธิ์ดาวน์โหลดแล้ว" : x.state === "fail"
          ? "สลิปไม่ผ่าน " + id + ": " + (x.why || "")
          : "ยังตรวจไม่ได้ " + id + (x.why ? ": " + x.why : "") + " · ระบบตรวจซ้ำให้เองทุก 1 นาที");
        shopLoad();
      }).catch(function (e) {
        shopBusy = false;
        toast(e.message || "ตรวจไม่สำเร็จ");
      });
      return;
    }
    if (sh === "cancel") {
      if (confirm("ยกเลิกคำสั่งซื้อ " + id + " ที่ยังไม่ชำระ?")) shopAct("adminOrder", { order: id,
        status: "ยกเลิก", note: "ร้านยกเลิก" }, "ยกเลิกแล้ว " + id);
      return;
    }
    // 4 Dec 2026 (S1 OWN-14): the owner records a refund made by hand. Refunds made in Stripe or Lemon Squeezy
    // are found by the back end within 10 minutes, so this button is for PayPal, Opn and bank transfers.
    if (sh === "refund") {
      var rwhy = prompt("เหตุผลที่คืนเงิน " + id + " (ส่งถึงลูกค้า และบันทึกในคำสั่งซื้อ):", "");
      if (!rwhy || rwhy.trim().length < 3) return;
      if (!confirm("คืนเงิน " + money(b.dataset.amt) + " ของ " + id
        + " ในระบบรับเงินแล้วใช่ไหม (PayPal " + (opnOn() ? "Opn " : "") + "หรือโอนคืน)?\nคืนที่ Stripe หรือ Lemon Squeezy ระบบเห็นเองภายใน 10 นาที"
        + "\n\nกดตกลง = ถอนสิทธิ์เอกสารของคำสั่งซื้อนี้ทันที และส่งอีเมลแจ้งลูกค้า · ย้อนกลับจากหน้านี้ไม่ได้")) return;
      shopAct("adminOrder", { order: id, status: "คืนเงิน", note: rwhy.trim(), moneyBack: true },
        "บันทึกคืนเงินแล้ว "
        + id);
      return;
    }
    if (sh === "back") {
      shopAct("adminOrder", { order: id, status: "รอตรวจ" }, "ย้อนเป็นรอตรวจแล้ว " + id);
      return;
    }
    // 28 Nov 2026 (28c): open plan seats after a company or agency quote is accepted (back end adminPlanGrant).
    // Each e-mail must be a member already. "replace" = the seat order of a person who left: that seat closes and the new person keeps its end date.
    // 7 Dec 2026 (SL-14 / D3): one window for the whole seat form (seatForm), and the seat close window (seatCloseForm)
    if (sh === "seat") {
      seatForm();
      return;
    }
    if (sh === "seatclose") {
      seatCloseForm(id);
      return;
    }
    // ส่งพัสดุ (สินค้าจริง เช่น สินค้าด้อม): ใส่บริษัทขนส่ง เลขพัสดุ และลิงก์ติดตามของบริษัท (ไม่บังคับ) · ระบบแสดงในหน้าติดตามและส่งอีเมลแจ้งลูกค้า
    if (sh === "ship") {
      var carrier = prompt("บริษัทขนส่งของ " + id + " (เช่น ไปรษณีย์ไทย, Flash Express, Kerry Express, J&T Express):",
        "ไปรษณีย์ไทย");
      if (!carrier || !carrier.trim()) return;
      var no = prompt("เลขพัสดุ (ตัวอักษรอังกฤษและตัวเลข 6–40 ตัว):", "");
      if (!no || !no.trim()) return;
      var lk = prompt("ลิงก์ติดตามของบริษัทขนส่ง (ไม่บังคับ ต้องขึ้นต้นด้วย https://):", "") || "";
      shopAct("adminShip", {
        order: id,
        carrier: carrier.trim(),
        no: no.trim().replace(/\s+/g, ""),
        link: lk.trim()
      }, "บันทึกเลขพัสดุและแจ้งลูกค้าแล้ว " + id);
      return;
    }
    if (sh === "trk") {
      var u = b.dataset.url;
      try {
        navigator.clipboard.writeText(u).then(function () {
          toast("คัดลอกลิงก์ติดตามแล้ว");
        }, function () {
          prompt("คัดลอกลิงก์นี้:", u);
        });
      } catch (e) {
        prompt("คัดลอกลิงก์นี้:", u);
      }
      return;
    }

    if (sh === "slip") {
      adm("adminSlip", { order: id }).then(function (r) {
        var o = SHOP.orders.filter(function (x) {
          return x.id === id;
        })[0] || {};
        modal("<h2 style=\"font-size:19px;color:var(--navy)\">สลิปของ " + esc(id) + "</h2><p class=\"hint\" style=\"margin:4px 0 0\">ยอดที่ต้องได้ <b>"
          + money(r.amount) + "</b> · ลูกค้าแจ้งโอน " + esc((r.paidAt || "").replace("T", " "))
          + " · แนบเมื่อ " + esc(wh(r.at)) + '</p><img src="data:' + esc(r.type) + ";base64," + r.b64
          + '" alt="รูปสลิป"><p class="hint">ตรวจยอดในแอปธนาคารก่อนทุกครั้ง</p><div class="tools"><button class="pri" type="button" data-sh="ok" data-id="'
          + esc(id) + '" data-amt="' + (o.amount || r.amount) + '">ยืนยันชำระแล้ว</button><button class="del" type="button" data-sh="no" data-id="'
          + esc(id) + '">สลิปไม่ผ่าน</button></div>');
      }).catch(function (e) {
        toast(e.message || "เปิดสลิปไม่สำเร็จ");
      });
    }
  }

  // ----- หลังบ้านออนไลน์ (27 ต.ค. 2026): เข้าระบบ · โหลดข้อมูลล่าสุดจากเว็บ · บันทึกขึ้นเว็บ · อัปโหลดรูป · งานวันนี้ · ทางลัดทุกระบบ -----
  function loginCard() {
    var gid = (S.member || {}).googleClientId;
    return '<div class="card login"><h2>เข้าสู่ระบบหลังบ้าน</h2><p class="hint">ร้าน ลูกค้า ฝากขาย และเนื้อหาเว็บอยู่ในหน้านี้ · เปิดได้ทุกเครื่อง · ข้อมูลร้านมาจากหลังบ้านหลังเข้าระบบเท่านั้น</p>'
      +
      (gid && live() ? '<div id="g-btn" style="min-height:44px"></div><p class="hint" style="margin:6px 0 0">ใช้บัญชี Google ของอีเมลที่เจ้าของร้านอนุญาต</p>' : "")
      + (live() && !gid ? '<p class="hint" style="color:var(--bad)">ยังไม่ได้ตั้ง Google Client ID ของเว็บ จึงเข้าด้วย Google ไม่ได้</p>' : "")
      // 4 Dec 2026 (S1, decision D2): the key box shows only in the test mode
      // 7 Dec 2026 (SL-11): never on the live site, also not with ?key=1. Only the test pages on this computer draw it.
      + (keyBox() ? '<label>รหัสหลังบ้าน<input type="password" id="ak" autocomplete="current-password" spellcheck="false"></label><div class="tools"><button type="button" class="pri" data-sh="login"'
        + (loginBusy ? " disabled" : "") + ">" + (loginBusy ? "กำลังเข้า…" : "เข้าสู่ระบบ") + "</button></div>" : "")
      +
      (loginErr ? '<p class="hint" style="color:var(--bad);margin:8px 0 0" role="alert">' + esc(loginErr)
        + "</p>" : "") +
      // 7 Dec 2026 (SL-11): say how staff get access (the owner adds them inside this page, then they use Google)
      // 11 Dec 2026 (wave 3, owner D17): 4 roles, the owner adds people in the tab ผู้ดูแล, 6 hours idle / 12 hours at most
      '<p class="hint" style="margin:12px 0 0">ผู้ดูแลคนอื่นเข้าได้เมื่อเจ้าของร้านเพิ่มอีเมลในแท็บ ผู้ดูแล แล้วเข้าด้วยบัญชี Google นั้น · สิทธิ์มี 4 แบบ (เจ้าของร้าน ผู้จัดการ พนักงาน ดูอย่างเดียว) · ปิดแท็บ = ออกจากระบบ · ไม่ได้ใช้ 6 ชั่วโมง หรือครบ 12 ชั่วโมงหลังเข้า ต้องเข้าใหม่ · อย่าเข้าหลังบ้านจากเครื่องสาธารณะ</p></div>';
  }
  // 7 Dec 2026 (SL-11): the key box is for the test pages only: this computer (localhost, a file opened from disk)
  // and the test mode with no real back end. On any other host it is never drawn, whatever the address says.
  function localHost() {
    var h = String(location.hostname || "").toLowerCase();
    return location.protocol === "file:" || h === "localhost" || h === "127.0.0.1" || h === "[::1]"
      || h === "::1"
      || /\.localhost$/.test(h);
  }
  function keyBox() {
    return localHost() && !live();
  }
  var gReady = false;
  function gDraw() {
    var el = $("g-btn"), gid = (S.member || {}).googleClientId;
    if (!el || !gid) return;
    if (!gReady) {
      if (!document.getElementById("gsi")) {
        var sc = document.createElement("script");
        sc.id = "gsi";
        sc.src = "https://accounts.google.com/gsi/client";
        sc.async = true;
        sc.onload = function () {
          gReady = true;
          google.accounts.id.initialize({
            client_id: gid,
            callback: function (r) {
              doLogin({ credential: r.credential });
            },
            ux_mode: "popup"
          });
          gDraw();
        };
        document.head.appendChild(sc);
      }
      return;
    }
    google.accounts.id.renderButton(el, {
      theme: "outline",
      size: "large",
      width: Math.min(360, el.clientWidth || 320),
      text: "signin_with",
      locale: "th",
      shape: "rectangular"
    });
  }
  function doLogin(cred) {
    if (loginBusy || !BB()) return;
    var key = String(cred.adminKey || "").trim();
    if (!cred.credential && !key) {
      loginErr = "ใส่รหัสหลังบ้าน หรือเข้าด้วย Google";
      render();
      return;
    }
    loginBusy = true;
    loginErr = "";
    render();
    BB().callAdmin("adminLogin", cred.credential ? { credential: cred.credential } : {}, key)
      .then(function (r) {
        loginBusy = false;
        tokSet(r.adminToken, r.who, r.role, r.tabs instanceof Array ? r.tabs : null); // 11 Dec 2026 (wave 3): tabs
        GH.on = r.github ? null : false;
        refundNote = []; // 7 Dec 2026 (SL-12): a new sign-in starts without the last refund result
        ccReset();
        w3Reset();
        tab = ""; // 7 Dec 2026 (SL-11 / D13): render() opens the home tab (command center for the owner)
        render();
        siteLoad(false);
      })
      .catch(function (e) {
        loginBusy = false;
        loginErr = e.message || "เข้าสู่ระบบไม่สำเร็จ";
        render();
      });
  }
  // ข้อมูลเว็บล่าสุดจาก GitHub (data.js บนเว็บอาจค้างในแคชของเบราว์เซอร์ราว 10 นาที จึงไม่แก้บนข้อมูลเก่า)
  function siteLoad(force) {
    if (!BB() || (!tokGet() && !BB().demo)) return;
    adm("adminSiteGet", {}).then(function (r) {
      if (r.off) {
        GH.on = false;
        render();
        if (force) toast("ยังไม่ได้ใส่ GITHUB_TOKEN จึงโหลดจากเว็บไม่ได้");
        return;
      }
      var o = JSON.parse(String(r.text || "").replace(/^﻿/, "").trim().replace(/^window\.SITE\s*=\s*/,
        "").replace(/;\s*$/, "")), fresh = JSON.stringify(o);
      GH.sha = r.sha;
      GH.on = true;
      GH.err = "";
      if (fresh !== ORIG) {
        var useFresh = !dirty || confirm("ข้อมูลเว็บบน GitHub ใหม่กว่าข้อมูลที่หน้านี้โหลด\n\nตกลง = ใช้ข้อมูลล่าสุดบนเว็บ (ร่างที่แก้ในเครื่องนี้เก็บสำรองไว้)\nยกเลิก = ใช้ร่างในเครื่องนี้ต่อ และเมื่อบันทึกจะทับข้อมูลบนเว็บ");
        if (useFresh) {
          if (dirty) {
            try {
              localStorage.setItem(KEY + "_old", localStorage.getItem(KEY) || "");
            } catch (e) {}
          }
          window.SITE = o;
          ORIG = fresh;
          SAVED = fresh;
          BASE = hashOf(ORIG);
          S = JSON.parse(fresh);
          shape();
          dirty = false;
        }
        else {
          window.SITE = o;
          ORIG = fresh;
          SAVED = fresh;
          BASE = hashOf(ORIG);
        }
      }
      draftLoad();
      render();
      if (force) toast("โหลดข้อมูลล่าสุดจากเว็บแล้ว");
    }).catch(function (e) {
      GH.on = false;
      GH.err = e.message || "";
      render();
      bar("โหลดข้อมูลเว็บจาก GitHub ไม่ได้: " + (e.message || "") + " · ใช้ปุ่มดาวน์โหลด data.js ได้",
        true);
    });
  }
  // 21 Nov 2026 (R3): the server draft · a draft saved after the last publish is loaded to keep editing (only when it was made on the data.js that is live now)
  function draftLoad() {
    adm("adminDraft", { text: 1 }).then(function (r) {
      DR = r;
      var txt = r.text;
      delete DR.text;
      if (pending() && txt && !dirty) {
        if (r.draft.base === GH.sha) {
          S = JSON.parse(String(txt).replace(/^﻿/, "").trim().replace(/^window\.SITE\s*=\s*/, "").replace(/;\s*$/,
            ""));
          shape();
          SAVED = JSON.stringify(S);
          bar("เปิดร่างที่ยังไม่เผยแพร่ (บันทึก " + wh(r.draft.at) + " โดย " + (r.draft.who || "") + ") มาแก้ต่อ · ลูกค้ายังเห็นฉบับบนเว็บ",
            false);
        }
        else bar("ร่างบนหลังบ้านแก้จาก data.js รุ่นก่อน จึงไม่เปิดมาแก้ และเผยแพร่ไม่ได้ · แก้ในหน้านี้แล้วกด บันทึกร่าง ใหม่",
          true);
      }
      render();
    }).catch(function (e) {
      DR = { err: e.message || "" };
      render();
    });
  }
  function siteCard() {
    if (!DR) return "";
    if (DR.err) return '<div class="card"><h2>ร่าง · เผยแพร่ · ปิดปรับปรุง</h2><p class="hint" style="color:var(--bad)">'
      + esc(DR.err)
      + " · ต้องใช้หลังบ้านรุ่น " + NEED_API + "</p></div>";
    var d = DR.draft, p = DR.prev, m = DR.maint || {}, li = function (cls, t, x) {
      return '<li><span class="' + cls + '">' + (cls === "ok" ? "✓" : "!") + "</span><span>" + t + "<small>"
        + x + "</small></span></li>";
    };
    return '<div class="card"><h2>ร่าง · เผยแพร่ · ปิดปรับปรุง</h2><p class="hint">บันทึกร่าง = ลูกค้ายังไม่เห็น · ดูตัวอย่าง = เปิดเว็บด้วยร่างในแท็บใหม่ (หลังบ้านตรวจสิทธิ์ก่อนส่งร่าง) · เผยแพร่ = ขึ้นเว็บจริง และเก็บฉบับเดิมไว้ย้อนกลับ</p><ul class="chk">'
      + li(pending() ? "wa" : "ok", "ร่าง", d ? "บันทึก " + esc(wh(d.at)) + " โดย " + esc(d.who || "")
        + (pending() ? " · ยังไม่เผยแพร่" : " · เผยแพร่แล้ว " + esc(wh(d.pubAt))) : "ยังไม่มีร่าง")
      + li(p ? "ok" : "wa", "ฉบับย้อนกลับ", p ? (p.kind === "restore" ? "ฉบับก่อนย้อนกลับ" : "ฉบับก่อนเผยแพร่")
        + " เก็บ " + esc(wh(p.at)) + " โดย " + esc(p.who || "") : "ยังไม่มี (มีหลังเผยแพร่ครั้งแรก)")
      + li(m.on ? "wa" : "ok", "ปิดปรับปรุง", m.on ? "ปิดอยู่ · ลูกค้าเห็นป้าย กลับมา " + esc(m.back)
        + " · สั่งซื้อและชำระเงินไม่ได้ · ลูกค้าเดิมยังเข้าระบบและดาวน์โหลดได้" : "เว็บเปิดตามปกติ")
      + '</ul><div class="grid"><label>เวลาที่เว็บกลับมา (แสดงบนป้าย)<input type="text" id="mt-back" value="'
      + esc(m.back || "") + '" placeholder="29 พ.ย. 09:00 น."></label><label>ข้อความเพิ่ม (ไม่บังคับ)<input type="text" id="mt-msg" value="'
      + esc(m.msg || "") + '"></label></div><div class="tools">'
      + '<button type="button" class="del" data-st="mt-on">ปิดปรับปรุงตอนนี้</button><button type="button" class="pri" data-st="mt-off">เปิดเว็บตามปกติ</button></div></div>';
  }
  function stClick(act) {
    if (act === "mt-on" || act === "mt-off") {
      var on = act === "mt-on", back = (($("mt-back") || {}).value || "").trim();
      if (on && !back) return toast("ใส่เวลาที่เว็บจะกลับมาก่อน");
      if (on && !confirm("ปิดปรับปรุงตอนนี้?\n\nลูกค้าเห็นป้าย กลับมา " + back + "\nสั่งซื้อและชำระเงินไม่ได้จนกว่าจะกด เปิดเว็บตามปกติ\nลูกค้าเดิมยังเข้าระบบ ดูคำสั่งซื้อ และดาวน์โหลดได้ · ข้อมูลไม่หาย")) return;
      adm("adminMaint", { on: on, back: back, msg: (($("mt-msg") || {}).value || "").trim() }).then(function (r) {
        DR = DR || {};
        DR.maint = r.maint;
        render();
        toast(on ? "ปิดปรับปรุงแล้ว" : "เปิดเว็บตามปกติแล้ว");
      }).catch(function (e) {
        bar(e.message || "ทำรายการไม่สำเร็จ", true);
      });
    }
  }
  function bar(msg, err) {
    var b = $("pubbar");
    if (!b) {
      b = document.createElement("div");
      b.id = "pubbar";
      b.setAttribute("role", "status");
      document.querySelector(".stick").appendChild(b);
    }
    b.className = "pubbar" + (err ? " err" : "");
    b.innerHTML = esc(msg) + (err && /โหลดใหม่/.test(msg) ? ' <button type="button" class="sm" data-gh="reload">โหลดใหม่</button>' : "")
      + ' <button type="button" class="sm" data-gh="x" aria-label="ปิดข้อความ">✕</button>';
  }
  document.addEventListener("click", function (ev) {
    var g = ev.target.closest("[data-gh]");
    if (!g) return;
    if (g.dataset.gh === "reload") siteLoad(true);
    var b = $("pubbar");
    if (b) b.remove();
  });
  function upCard(hint) {
    if (GH.on !== true) return "";
    return '<div class="card"><h2>อัปโหลดรูปขึ้นเว็บ</h2><p class="hint">' + esc(hint) + ' · JPG PNG WEBP ไม่เกิน 2 MB · ชื่อไฟล์เดิมจะถูกแทนที่ (GitHub เก็บรุ่นเก่าไว้ในประวัติ)</p><div class="grid"><label>เลือกรูป<input type="file" id="up-f" accept="image/jpeg,image/png,image/webp"></label><label>บันทึกเป็น (โฟลเดอร์/ชื่อไฟล์ ตัวอังกฤษเล็ก ตัวเลข - _)<input type="text" id="up-p" placeholder="img/up/e01-cover.jpg" spellcheck="false"></label></div><div class="tools"><button type="button" class="pri" data-sh="up">อัปโหลด</button><span class="hint" id="up-r" style="margin:0;align-self:center"></span></div></div>';
  }
  function upImg() {
    var f = ($("up-f") || {}).files, p = (($("up-p") || {}).value || "").trim().toLowerCase();
    if (!f || !f[0]) {
      toast("เลือกรูปก่อน");
      return;
    }
    var ext = f[0].type === "image/png" ? "png" : f[0].type === "image/webp" ? "webp" : "jpg";
    if (!p) {
      var nm = f[0].name.toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g,
        "").slice(0, 40);
      p = "img/up/" + (nm || "img-" + Date.now()) + "." + ext;
    }
    if (f[0].size > 2 * 1024 * 1024) {
      toast("รูปใหญ่เกิน 2 MB ย่อรูปก่อน");
      return;
    }
    var rd = new FileReader();
    rd.onload = function () {
      $("up-r").textContent = "กำลังอัปโหลด…";
      adm("adminUpload", { path: p, data: String(rd.result) }).then(function (r) {
        $("up-r").innerHTML = "ขึ้นเว็บแล้ว · ใส่ในช่องรูปว่า <code>" + esc(r.path) + "</code>";
        toast("อัปโหลดแล้ว");
      }).catch(function (e) {
        $("up-r").textContent = e.message || "อัปโหลดไม่สำเร็จ";
      });
    };
    rd.readAsDataURL(f[0]);
  }
  function todayCard() {
    if (!SHOP) return BB() && (BB().demo || tokGet()) ? '<div class="card"><h2>ต้องทำวันนี้</h2><p class="hint" style="margin:0">'
      + (shopErr ? '<span style="color:var(--bad)">' + esc(shopErr) + "</span>" : "กำลังโหลดข้อมูลร้าน…")
      + "</p></div>" : "";
    var k = SHOP.kpi, csNew = (SHOP.consigns || []).filter(function (c) {
      return c.status === "ใหม่";
    }).length, ship = SHOP.orders.filter(function (o) {
      return o.status === "ชำระแล้ว" && o.shipTo && !o.ship;
    }).length;
    var it = [["shop", "สลิปรอตรวจ", k.check, true], ["chat", "แชตรอตอบ", k.asksOpen, true], ["rep",
      "แจ้งปัญหาเอกสาร รอตรวจ", k.reportsOpen || 0, true], ["rep", "งานแก้เอกสาร", k.fixesOpen || 0,
        true], ["shop",
          "รอส่งพัสดุ", ship, true], ["cons", "ใบสมัครฝากขายใหม่", csNew, true], ["req",
            "คำขอสั่งทำใหม่", (SHOP.requests || []).filter(function (c) {
              return c.status === "ใหม่";
            }).length, true], ["shop", "รอลูกค้าชำระ", k.wait, false], ["cust", "สมาชิกใหม่ 30 วัน",
              k.members30,
              false]].filter(function (x) {
                return x[1] !== "สลิปรอตรวจ" || slipOn() || k.check > 0; // 7 Dec 2026 (SL-11)
              });
    return '<div class="card"><h2>ต้องทำวันนี้</h2><div class="kpis">' + it.map(function (x) {
      return '<button type="button" class="kpi' + (x[2] && x[3] ? " todo" : "") + '" data-go="' + x[0]
        + '" style="text-align:left;display:block;min-height:0;font:inherit;cursor:pointer"><span>'
        + esc(x[1]) + "</span><b>" + x[2] + "</b></button>";
    }).join("") +
      '</div><p class="hint" style="margin:8px 0 0">ยอดขายเดือนนี้ ' + money(k.revenueMonth) + " · ทั้งหมด "
      + money(k.revenue) + " · สมาชิก " + k.members + " คน · ข้อมูลเมื่อ " + esc(wh(SHOP._at))
      + (slipOn() ? " · ตรวจสลิป: " + (SHOP.setup.slipAuto ? "อัตโนมัติ" : "ร้านตรวจเอง") : "") + ' <button type="button" class="sm" data-sh="load">โหลดใหม่</button></p></div>';
  }
  function linksCard() {
    var L = (SHOP && SHOP.setup && SHOP.setup.links) || {}, site = (S.site || {}).url || "";
    var items = [[site, "เว็บไซต์", "หน้าร้านที่ลูกค้าเห็น"], [L.sheet, "ชีตข้อมูลร้าน",
      "คำสั่งซื้อ สมาชิก ทะเบียนสิทธิ์"], [L.files, "ไฟล์ฉบับมืออาชีพ",
        "โฟลเดอร์ไดรฟ์ที่ระบบส่งให้ผู้ซื้อ"], [L.slips, "สลิปลูกค้า", "โฟลเดอร์ไดรฟ์"],
      [L.script, "โค้ดหลังบ้าน", "Apps Script · Script properties · Deploy"], [L.repo || "https://github.com/srangbuild/srang-build",
        "ที่เก็บเว็บ (GitHub)", "ไฟล์เว็บ และประวัติการแก้ทุกครั้ง"],
      // 11 Dec 2026 (SL2 review): payment links follow the live flags (now Stripe only)
      payMethods().indexOf("stripe") >= 0 || !payMethods().length ? ["https://dashboard.stripe.com/",
        "Stripe",
        "ยอดเงินเข้า การคืนเงิน"] : null, opnOn() ? ["https://dashboard.omise.co/", "Opn Payments",
          "บัตร พร้อมเพย์ ยอดเงินเข้า"] : null, slipOn() || (SHOP && SHOP.setup && SHOP.setup.slipAuto)
      ? ["https://easyslip.com/", "EasySlip", "ตรวจสลิปอัตโนมัติ และโควตา"] : null, ["https://analytics.google.com/",
        "Google Analytics", "สถิติคนเข้าเว็บ"], ["https://search.google.com/search-console",
          "Search Console", "การค้นหาใน Google"],
      ["https://manager.line.biz/", "LINE Official Account", "ข้อความและผู้ติดตาม"], ["https://studio.youtube.com/",
        "YouTube Studio", "คลิปและสถิติ"], ["https://www.tiktok.com/tiktokstudio", "TikTok Studio",
          "คลิปและสถิติ"], ["https://business.facebook.com/", "Meta Business Suite",
            "Facebook และ Instagram"]].filter(Boolean);
    return '<div class="card"><h2>ทางลัดทุกระบบ</h2><p class="hint">ระบบหลังร้านทั้งหมดในที่เดียว · ชีตและไดรฟ์เปิดได้เฉพาะบัญชี Google ของร้าน'
      + (SHOP ? "" : " · ลิงก์ชีต ไดรฟ์ และโค้ดหลังบ้าน แสดงหลังโหลดข้อมูลร้าน") + '</p><div class="links">'
      +
      items.map(function (x) {
        var u = /^https:\/\//.test(x[0] || "") ? x[0] : "";
        return "<a" + (u ? ' href="' + esc(u) + '" target="_blank" rel="noopener"' : ' class="off" aria-disabled="true"')
          + "><b>" + esc(x[1]) + "</b><small>" + esc(x[2]) + "</small></a>";
      }).join("") + "</div></div>";
  }

  // ----- ห้องแชตกับลูกค้า (22 พ.ย. 2026): รายชื่อห้อง (ห้องที่รอตอบอยู่บนสุด) · ข้อความ · ตอบพร้อมแนบรูป ไฟล์ หรือคลิป -----
  // ข้อมูลอยู่ที่หลังบ้านแผ่น chat ที่เดียว · ไฟล์แนบดึงผ่านหลังบ้านด้วยรหัสหลังบ้าน (ไม่มีลิงก์สาธารณะ) · หน้านี้ดึงข้อความใหม่เองขณะเปิดแท็บนี้
  var CR = null, crSel = "", crMsgs = null, crBusy = false, crTimer = 0, crUrl = {}, crGet = {},
    crPend = null, crDraft = "", crQ = "", crSig = "";
  var CR_MAX = { image: 8, video: 20, file: 15 };
  function crSize(n) {
    return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  }
  function crText(s) {
    return esc(s).replace(/https?:\/\/[^\s<>"']+/g, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener noreferrer nofollow">' + u + "</a>";
    });
  }
  function crRoom() {
    return (CR || []).filter(function (c) {
      return c.member === crSel;
    })[0] || null;
  }
  function crLog() {
    if (!crSel) return '<p class="chat-empty">เลือกห้องแชตทางซ้าย</p>';
    if (!crMsgs) return '<p class="chat-empty">กำลังโหลดข้อความ…</p>';
    if (!crMsgs.length) return '<p class="chat-empty">ยังไม่มีข้อความ</p>';
    var day = "";
    return crMsgs.map(function (x) {
      var d = String(wh(x.at)).replace(/,?\s*\d{1,2}:\d{2}.*$/, ""), head = d !== day ? '<div class="chat-day">'
        + esc(d) + "</div>" : "";
      day = d;
      var shop = x.from === "shop", f = x.file, u = crUrl[x.id], tm = new Date(x.at);
      var fh = !f ? "" : f.kind === "image" && u ? '<img class="chat-img" src="' + u + '" alt="' + esc(f.name)
        + '" data-crv="' + esc(x.id) + '">'
        : f.kind === "video" && u ? '<video class="chat-vid" src="' + u + '" controls playsinline preload="metadata"></video>'
        : '<button type="button" class="chat-file" data-crf="' + esc(x.id) + '"><span aria-hidden="true">'
        + (f.kind === "image" ? "🖼️"
          : f.kind === "video" ? "🎬" : "📄") + "</span><b>" + esc(f.name) + "</b><small>" + crSize(f.size)
        + "</small></button>";
      return head + '<div class="chat-row ' + (shop ? "me" : "shop") + '"><div class="chat-bub">' + fh
        + (x.text ? crText(x.text) : "")
        + (x.old ? '<span class="chat-old">คำถามจากระบบเดิม</span>' : "") + '</div><div class="chat-meta">'
        + (shop ? (x.read ? "ลูกค้าอ่านแล้ว<br>" : "")
          + (x.by ? esc(x.by) + "<br>" : "") : "") + (isNaN(tm) ? "" : ("0" + tm.getHours()).slice(-2)
            + ":" + ("0" + tm.getMinutes()).slice(-2))
        + "</div></div>";
    }).join("");
  }
  function crPendHtml() {
    return crPend ? '<div class="chat-pend">' + (crPend.kind === "image" ? '<img src="' + crPend.data
      + '" alt="">' : "<b>"
      + (crPend.kind === "video" ? "🎬" : "📄") + "</b>") + "<span>" + esc(crPend.name) + " · " + crSize(crPend.size)
      + '</span><button type="button" class="sm" data-crx="1">เอาออก</button></div>' : "";
  }
  function chatTab() {
    if (!SHOP) return needShop("แชตกับลูกค้า");
    if (!SHOP.chats) return '<div class="card"><h2>แชตกับลูกค้า</h2><p class="hint">หลังบ้านรุ่น ' + esc(SHOP.setup.version)
      + " ยังไม่มีห้องแชต · วาง Code.gs รุ่น " + NEED_API + " แล้ว Deploy เป็น New version</p></div>";
    if (!CR) CR = SHOP.chats;
    var q = crQ.toLowerCase(), list = CR.filter(function (c) {
      return !q || (c.name + " " + c.email + " " + c.last).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) {
      return (b.unread ? 1 : 0) - (a.unread ? 1 : 0) || (a.at < b.at ? 1 : -1);
    }), r = crRoom();
    return '<div class="card"><h2>แชตกับลูกค้า <span class="tag ' + (CR.filter(function (c) {
      return c.unread;
    }).length ? "no" : "ok") + '">รอตอบ ' + CR.filter(function (c) {
      return c.unread;
    }).length + ' ห้อง</span></h2><p class="hint">ลูกค้าได้อีเมลแจ้งเมื่อร้านตอบ (ไม่เกิน 1 ฉบับต่อ 10 นาที) · ไฟล์แนบเก็บในโฟลเดอร์ไดรฟ์ของร้าน ไม่มีลิงก์สาธารณะ · ตอบเรื่องงานก่อสร้างเป็นความรู้ทั่วไป ไม่รับรองงานของลูกค้า</p>'
      + '<div class="cr"><div class="cr-list"><input type="search" id="crq" placeholder="ค้นหาชื่อ อีเมล ข้อความ" value="'
      + esc(crQ) + '" aria-label="ค้นหาห้องแชต">'
      + (list.length ? list.map(function (c) {
        return '<button type="button" class="cr-it" data-crm="' + esc(c.member) + '" aria-pressed="'
          + (c.member === crSel) + '"><b>'
          + esc(c.name || c.email || c.member) + (c.unread ? " <i>" + c.unread + "</i>" : "") + "</b><small>"
          + (c.lastFrom === "shop" ? "ร้าน: " : "")
          + esc(c.last || "") + "</small><small>" + esc(wh(c.at)) + "</small></button>";
      }).join("") : '<p class="hint">ยังไม่มีห้องแชต</p>') + "</div>"
      + '<div class="chat cr-room">' + (r ? '<div class="cr-head"><b>' + esc(r.name || "-") + "</b> <small>"
        + esc(r.email || "") + " · " + esc(r.member)
        + "</small></div>" : "") + '<div class="chat-log" id="crlog" role="log" aria-live="polite">'
      + crLog() + "</div>"
      + (crSel ? '<div id="crpend">' + crPendHtml() + '</div><form class="chat-bar" id="f-cr" novalidate><label class="chat-att" title="แนบรูป ไฟล์ หรือคลิป"><span aria-hidden="true">📎</span><input type="file" id="crfile" accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm,.pdf,.docx,.xlsx,.pptx,.zip" aria-label="แนบรูป ไฟล์ หรือคลิป"></label><textarea id="crtext" rows="1" maxlength="2000" placeholder="พิมพ์คำตอบ (Enter ส่ง · Shift+Enter ขึ้นบรรทัดใหม่)">'
        + esc(crDraft) + '</textarea><button class="pri" type="submit" id="crsend">ส่ง</button></form>' : "")
      + "</div></div></div>";
  }
  function crDraw(stick) {
    var lg = $("crlog");
    if (!lg) return;
    var end = stick || lg.scrollHeight - lg.scrollTop - lg.clientHeight < 80;
    lg.innerHTML = crLog();
    if (end) {
      lg.scrollTop = lg.scrollHeight;
      [].forEach.call(lg.querySelectorAll("img.chat-img,video.chat-vid"), function (m) { // รูปโหลดเสร็จทีหลัง: เลื่อนตามให้อยู่ข้อความล่าสุด
        m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", function () {
          lg.scrollTop = lg.scrollHeight;
        });
      });
    }
    (crMsgs || []).filter(function (x) {
      return x.file && x.file.kind === "image" && !crUrl[x.id] && x.file.size <= 4194304;
    }).slice(-6).forEach(function (x) {
      crOpen(x.id, true);
    });
  }
  function crSet(r) {
    var list = (r && r.chat) || [], sig = list.map(function (x) {
      return x.id + (x.read ? "r" : "");
    }).join(","), grew = !crMsgs || list.length !== crMsgs.length;
    crMsgs = list;
    (CR || []).forEach(function (c) {
      if (c.member === crSel) c.unread = 0;
    });
    if (sig !== crSig) {
      crSig = sig;
      crDraw(grew);
    }
  }
  function crLoad() { // ห้องที่เปิดอยู่ + รายชื่อห้อง (ห้องใหม่ ข้อความใหม่)
    if (crBusy || !SHOP) return;
    crBusy = true;
    var a = crSel ? adm("adminChat", { member: crSel }) : Promise.resolve(null);
    a.then(function (r) {
      if (r && r.member === crSel) crSet(r);
      return adm("adminChats", {});
    }).then(function (r) {
      crBusy = false;

      CR = r.chats || [];
      SHOP.chats = CR;
      SHOP.kpi.asksOpen = CR.filter(function (c) {
        return c.unread;
      }).length;
      if (tab === "chat") crList(); // วาดรายชื่อห้องใหม่ทุกครั้ง (ตัวเลขยังไม่อ่านเปลี่ยนตามจริง)
      crPoll();
    }).catch(function (e) {
      crBusy = false;
      toast((e && e.message) || "โหลดแชตไม่สำเร็จ");
      crPoll();
    });
  }
  function crList() { // วาดเฉพาะรายชื่อห้อง ไม่ล้างช่องพิมพ์
    var box = document.querySelector(".cr-list");
    if (!box) return;
    var keep = document.activeElement && document.activeElement.id === "crq";
    var tmp = document.createElement("div");
    tmp.innerHTML = chatTab();
    var nl = tmp.querySelector(".cr-list"), h2 = tmp.querySelector("h2"), oh = document.querySelector("#main .card h2");
    if (nl && !keep) box.innerHTML = nl.innerHTML;
    if (h2 && oh) oh.innerHTML = h2.innerHTML;
    var tb = document.querySelector('#tabs [data-tab="chat"]'), tt = document.querySelector('#tabs [data-tab="chat"] i');
    if (tb) {
      var n = SHOP.kpi.asksOpen;
      if (tt) tt.textContent = n;
      if (tt && !n) tt.remove();
      if (!tt && n) tb.insertAdjacentHTML("beforeend", "<i>" + n + "</i>");
    }
  }
  function crPoll() {
    clearTimeout(crTimer);
    if (tab !== "chat") return;
    crTimer = setTimeout(function () {
      if (tab !== "chat") return;
      if (document.hidden) return crPoll();
      crLoad();
    }, crSel ? 8000 : 20000);
  }
  function crOpen(id, quiet) {
    if (crGet[id] || !crSel) return;
    var x = (crMsgs || []).filter(function (y) {
      return y.id === id;
    })[0];
    if (!x || !x.file) return;
    var save = function (nm) {
      var a = document.createElement("a");
      a.href = crUrl[id];
      a.download = nm || "file";
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    if (crUrl[id]) {
      if (x.file.kind === "file") save(x.file.name);
      else if (x.file.kind === "image") window.open(crUrl[id], "_blank", "noopener");
      return;
    }
    crGet[id] = 1;
    adm("adminChatFile", { member: crSel, id: id }).then(function (r) {
      delete crGet[id];
      var bin = atob(r.b64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      crUrl[id] = URL.createObjectURL(new Blob([arr], { type: r.type || "application/octet-stream" }));
      if (x.file.kind === "file") save(r.name || x.file.name);
      crDraw(false);
    }).catch(function (e) {
      delete crGet[id];
      if (!quiet) toast((e && e.message) || "เปิดไฟล์ไม่สำเร็จ");
    });
  }
  function crPick(file) {
    return new Promise(function (res, rej) {
      if (!file || !/\.(jpe?g|png|gif|webp|mp4|mov|webm|pdf|docx|xlsx|pptx|zip)$/i.test(file.name || "")) return rej(new Error("แนบได้เฉพาะรูป คลิป และไฟล์ PDF DOCX XLSX PPTX ZIP"));
      var k = /\.(jpe?g|png|gif|webp)$/i.test(file.name) ? "image" : /\.(mp4|mov|webm)$/i.test(file.name)
        ? "video" : "file";
      if (file.size > CR_MAX[k] * 1048576) return rej(new Error((k === "image" ? "รูป" : k === "video"
        ? "คลิป" : "ไฟล์") + "ใหญ่เกิน " + CR_MAX[k] + " MB"));
      var fr = new FileReader();
      fr.onerror = function () {
        rej(new Error("อ่านไฟล์ไม่ได้"));
      };
      fr.onload = function () {
        res({
          name: file.name,
          data: String(fr.result || ""),
          kind: k,
          size: file.size
        });
      };
      fr.readAsDataURL(file);
    });
  }
  function crSend() {
    var ta = $("crtext"), btn = $("crsend"), text = ta ? ta.value.trim() : "";
    if (!crSel || (!text && !crPend)) return ta && ta.focus();
    if (crBusy) return toast("รอสักครู่ กำลังโหลดข้อความ");
    crBusy = true;
    btn.disabled = true;
    btn.textContent = crPend ? "กำลังส่งไฟล์…" : "กำลังส่ง…";
    adm("adminChatSend", {
      member: crSel,
      text: text,
      file: crPend ? { name: crPend.name, data: crPend.data } : null
    }).then(function (r) {
      crBusy = false;
      if (crPend && crPend.kind !== "file") { // รูปหรือคลิปที่เพิ่งส่ง: ใช้ไฟล์ในเครื่องแสดงทันที
        var mine = ((r && r.chat) || []).filter(function (x) {
          return x.from === "shop" && x.file;
        }).pop();
        if (mine && !crUrl[mine.id]) crUrl[mine.id] = crPend.data;
      }
      crPend = null;
      crDraft = "";
      ta.value = "";
      ta.style.height = "";
      var pe = $("crpend");
      if (pe) pe.innerHTML = "";
      btn.disabled = false;
      btn.textContent = "ส่ง";
      crSet(r);
      crDraw(true);
      toast("ส่งแล้ว");
      ta.focus();
      crPoll();
    }).catch(function (e) {
      crBusy = false;
      btn.disabled = false;
      btn.textContent = "ส่ง";
      toast((e && e.message) || "ส่งไม่สำเร็จ");
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && tab === "chat" && SHOP) crLoad();
  });
  $("main").addEventListener("click", function (ev) {
    var m = ev.target.closest("[data-crm]");
    if (m) {
      if (crSel !== m.dataset.crm) {
        crSel = m.dataset.crm;
        crMsgs = null;
        crSig = "";
        crPend = null;
        crDraft = "";
        render();
      }
      return;
    }
    var f = ev.target.closest("[data-crf],[data-crv]");
    if (f) {
      crOpen(f.dataset.crf || f.dataset.crv, false);
      return;
    }
    if (ev.target.closest("[data-crx]")) {
      crPend = null;
      var pe = $("crpend");
      if (pe) pe.innerHTML = "";
    }
  });
  $("main").addEventListener("change", function (ev) {
    if (ev.target.id !== "crfile" || !ev.target.files || !ev.target.files[0]) return;
    crPick(ev.target.files[0]).then(function (d) {
      crPend = d;
      var pe = $("crpend");
      if (pe) pe.innerHTML = crPendHtml();
    }).catch(function (e) {
      toast(e.message);
    });
    ev.target.value = "";
  });
  $("main").addEventListener("input", function (ev) {
    if (ev.target.id === "crtext") {
      crDraft = ev.target.value;
      ev.target.style.height = "";
      ev.target.style.height = Math.min(160, ev.target.scrollHeight + 2) + "px";
    }
    if (ev.target.id === "crq") {
      crQ = ev.target.value;
      var box = document.querySelector(".cr-list"), tmp = document.createElement("div");
      tmp.innerHTML = chatTab();
      var nl = tmp.querySelector(".cr-list");
      if (!box || !nl) return;
      [].slice.call(box.children, 1).forEach(function (n) { // เก็บช่องค้นหา (ลูกตัวแรก) ไว้ ไม่ให้เสียตำแหน่งที่พิมพ์
        n.remove();
      });
      [].slice.call(nl.children, 1).forEach(function (n) {
        box.appendChild(n);
      });
    }
  });
  $("main").addEventListener("submit", function (ev) {
    if (ev.target.id !== "f-cr") return;
    ev.preventDefault();
    crSend();
  });
  $("main").addEventListener("keydown", function (ev) {
    if (ev.target.id === "crtext" && ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) {
      ev.preventDefault();
      crSend();
    }
  });

  // ----- แจ้งปัญหาในเอกสาร (28 Nov 2026, owner's order): 1 report = 1 record with a number and a status -----
  // The back end adds the purchase data (order, licence, plan, edition used, purchase date). Photos stay in the customer's chat room.
  // Save = the customer gets a message in the chat room and an email.
  // Fix queue (งานแก้เอกสาร, FX-): the shop checks a report against the official source. When the report is right, the shop
  // sends it to the fix queue (a new fix, or an open fix of the same document when two customers report the same error).
  // When the data is corrected in the document system, the shop sets the fix to แก้ในระบบแล้ว with the date: every report of that fix
  // becomes แก้แล้ว and each customer gets a message. The JSON file of the open fixes is the work list for the document files.
  var rpSeg = "รอตรวจ", fxSeg = "เปิดอยู่", RP_ST = ["รับเรื่องแล้ว", "กำลังตรวจ",
    "ยืนยันแล้ว รอแก้ไข", "แก้แล้ว",
    "ไม่ใช่ข้อผิดพลาด"], FX_ST = ["รอแก้", "กำลังแก้", "แก้ในระบบแล้ว", "ยกเลิก"];
  function rpToCheck(c) { // the shop has not decided yet
    return (c.status === RP_ST[0] || c.status === RP_ST[1]) && !c.fix;
  }
  function fxOpen(f) {
    return f.status === FX_ST[0] || f.status === FX_ST[1];
  }
  function fixCard() {
    var all = SHOP.fixes || [], open = all.filter(fxOpen), list = fxSeg === "ทั้งหมด" ? all : open;
    return '<div class="card"><h2>งานแก้เอกสาร <span class="tag ' + (open.length ? "no" : "ok") + '">เปิดอยู่ '
      + open.length + '</span></h2><p class="hint">เรื่องที่ร้านตรวจแล้วว่าผิดจริง รวมเป็นงานแก้ (1 งาน = 1 จุดที่ต้องแก้ในเอกสาร) · ไฟล์รายการงานแก้ไม่มีข้อมูลลูกค้า ใช้ส่งให้ระบบแก้ไฟล์เอกสาร · แก้เสร็จแล้ว: เลือกสถานะ แก้ในระบบแล้ว ใส่วันที่แก้ แล้วกดบันทึก ลูกค้าทุกคนในงานนั้นได้รับแจ้งเอง และได้ข้อมูลที่แก้แล้วในระบบเอกสารทันที</p><div class="chips">'
      + ["เปิดอยู่", "ทั้งหมด"].map(function (s) {
        return '<button class="sm" type="button" data-sh="fxseg" data-v="' + s + '" aria-pressed="'
          + (s === fxSeg)
          + '">' + s + " " + (s === "ทั้งหมด" ? all.length : open.length) + "</button>";
      }).join("") + '<button class="sm" type="button" data-sh="fxjson"' + (open.length ? "" : " disabled")
      + '>ดาวน์โหลดรายการงานแก้ที่เปิดอยู่ (JSON)</button></div>' + (list.length ? list.map(function (f) {
        return '<div class="todo-it"><b>' + esc(f.id) + '</b> <span class="tag ' + (fxOpen(f) ? "no" : "ok")
          + '">'
          + esc(f.status) + "</span> " + esc(sheetTitle(f.sheet)) + (f.page ? " · หน้า " + esc(f.page) : "")
          + (f.item ? " · ข้อ " + esc(f.item) : "") + "<br><small>สร้างเมื่อ " + esc(wh(f.at)) + " โดย "
          + esc(f.by)
          + " · เรื่องที่แจ้ง " + f.reports.length + " เรื่อง: " + esc(f.reports.join(" ")) + (f.fixedIn
            ? " · แก้เมื่อ " + esc(f.fixedIn) : "") + '</small><p style="margin:6px 0;white-space:pre-wrap"><b>สิ่งที่ต้องแก้:</b> '
          + esc(f.what) + "</p>" + (f.should ? '<p style="margin:6px 0;white-space:pre-wrap"><b>ค่าที่ลูกค้าเสนอ:</b> '
            + esc(f.should) + "</p>" : "") + '<div class="grid"><label>สถานะงาน<select id="fx-st-' + esc(f.id)
          + '">'
          + FX_ST.map(function (s) {
            return "<option" + (s === f.status ? " selected" : "") + ">" + s + "</option>";
          }).join("") + '</select></label><label>วันที่แก้ในระบบ<input type="date" id="fx-fx-' + esc(f.id)
          + '" value="'
          + esc(f.fixedIn) + '"></label><label class="full">บันทึกของร้าน (ค่าที่ถูกต้อง และแหล่งอ้างอิงทางการที่ตรวจแล้ว)<textarea id="fx-nt-'
          + esc(f.id) + '" rows="2" maxlength="1000">' + esc(f.note) + '</textarea></label></div><div class="tools"><button class="sm pri" type="button" data-sh="fxsave" data-id="'
          + esc(f.id) + '">บันทึกงานแก้</button></div></div>';
      }).join("") : '<p class="hint" style="margin:0">ไม่มีงานแก้ในกลุ่มนี้</p>') + "</div>";
  }
  function reportTab() {
    if (!SHOP) return needShop("แจ้งปัญหาเอกสาร");
    if (!SHOP.reports) return '<div class="card"><h2>แจ้งปัญหาเอกสาร</h2><p class="hint">หลังบ้านรุ่น '
      + esc(SHOP.setup.version)
      + " ยังไม่มีระบบแจ้งปัญหาเอกสาร · วาง Code.gs รุ่น 2026-11-28b แล้ว Deploy เป็น New version</p></div>";
    var SEG = ["รอตรวจ"].concat(RP_ST, ["ทั้งหมด"]), all = SHOP.reports, fixes = SHOP.fixes || [],
      list = all.filter(function (c) {
        return rpSeg === "ทั้งหมด" || (rpSeg === "รอตรวจ" ? rpToCheck(c) : c.status === rpSeg);
      }), n = all.filter(rpToCheck).length;
    return '<div class="card"><h2>แจ้งปัญหาเอกสาร <span class="tag ' + (n ? "no" : "ok") + '">รอตรวจ '
      + n
      + '</span></h2><p class="hint">ลูกค้าแจ้งจากปุ่มในเอกสาร หรือในคำสั่งซื้อ ระบบแนบข้อมูลการซื้อให้เอง · ขั้นตอน: เปลี่ยนเป็น กำลังตรวจ → ตรวจกับเล่มมาตรฐานหรือกฎหมายฉบับทางการ → ผิดจริง: กด ผิดจริง สร้างงานแก้ใหม่ (หรือเพิ่มเข้างานแก้ที่มีอยู่ของใบเดียวกัน) · ไม่ผิด: เลือก ไม่ใช่ข้อผิดพลาด เขียนเหตุผล แล้วกดบันทึก · ทุกการบันทึก ลูกค้าได้ข้อความในห้องแชตและอีเมล · รูปที่ลูกค้าแนบอยู่ในห้องแชตของลูกค้า</p><div class="chips">'
      + SEG.map(function (s) {
        return '<button class="sm" type="button" data-sh="rpseg" data-v="' + s + '" aria-pressed="'
          + (s === rpSeg)
          + '">' + s + " " + (s === "ทั้งหมด" ? all.length : s === "รอตรวจ" ? n : all.filter(function (c) {
            return c.status === s;
          }).length) + "</button>";
      }).join("") + "</div>" + (list.length ? list.map(function (c) {
        var same = fixes.filter(function (f) { // open fixes of the same document: the same error may be reported twice
          return fxOpen(f) && f.sheet === c.sheet;
        }), canFix = !c.fix && (c.status === RP_ST[0] || c.status === RP_ST[1]);
        return '<div class="todo-it"><b>' + esc(c.id) + '</b> <span class="tag ' + (rpToCheck(c) ? "no" : "ok")
          + '">'
          + esc(c.status) + "</span> " + esc(sheetTitle(c.sheet)) + (c.page ? " · หน้า " + esc(c.page) : "")
          + (c.item ? " · ข้อ " + esc(c.item) : "") + (c.fix ? ' · <span class="tag">งานแก้ ' + esc(c.fix)
            + "</span>" : "")
          + "<br><small>" + esc(c.email || c.member) + " · แจ้งเมื่อ " + esc(wh(c.at)) + " · " + (c.order
            ? "คำสั่งซื้อ " + esc(c.order) + " · เลขสิทธิ์ " + esc(c.lic) + " · " : "") + esc(c.plan)
          + " · ฉบับที่ลูกค้าใช้ " + esc(c.rev || "-") + (c.buy ? " · ซื้อเมื่อ " + esc(c.buy) : "")
          + " · รูป "
          + (c.pics || []).length + " รูป" + (c.by ? " · ตอบล่าสุดโดย " + esc(c.by) + " " + esc(wh(c.upd)) : "")
          + '</small><p style="margin:6px 0;white-space:pre-wrap"><b>สิ่งที่ผิด:</b> ' + esc(c.what)
          + "</p>"
          + (c.should ? '<p style="margin:6px 0;white-space:pre-wrap"><b>ที่ควรเป็น:</b> ' + esc(c.should)
            + "</p>" : "")
          + '<div class="grid"><label>สถานะ<select id="rp-st-' + esc(c.id) + '">' + RP_ST.map(function (s) {
            return "<option" + (s === c.status ? " selected" : "") + ">" + s + "</option>";
          }).join("") + '</select></label><label>วันที่แก้ในระบบ<input type="date" id="rp-fx-' + esc(c.id)
          + '" value="'
          + esc(c.fixedIn || "") + '"></label><label class="full">ข้อความถึงลูกค้า (ส่งในห้องแชตและอีเมล · เว้นว่างตอนส่งเข้างานแก้ = ใช้ข้อความมาตรฐาน)<textarea id="rp-an-'
          + esc(c.id) + '" rows="3" maxlength="1000">' + esc(c.answer) + '</textarea></label></div><div class="tools">'
          + (canFix ? '<button class="sm pri" type="button" data-sh="fxnew" data-id="' + esc(c.id)
            + '">ผิดจริง สร้างงานแก้ใหม่</button>' + (same.length ? '<label style="display:inline-flex;gap:6px;align-items:center">หรือเพิ่มเข้างาน <select id="fx-pick-'
              + esc(c.id) + '">' + same.map(function (f) {
                return '<option value="' + esc(f.id) + '">' + esc(f.id + " · " + (f.page ? "หน้า " + f.page
                  + " " : "")
                  + String(f.what).slice(0, 40)) + "</option>";
              }).join("") + '</select></label><button class="sm" type="button" data-sh="fxadd" data-id="'
              + esc(c.id)
              + '">ผิดจริง เพิ่มเข้างานนี้</button>' : "") : "") + '<button class="sm' + (canFix ? "" : " pri")
          + '" type="button" data-sh="rpsave" data-id="' + esc(c.id) + '">บันทึกสถานะและแจ้งลูกค้า</button>'
          + (c.member && c.member !== "บัญชีถูกลบ" ? '<button class="sm" type="button" data-sh="rpchat" data-v="'
            + esc(c.member) + '">เปิดห้องแชตของลูกค้า (ดูรูป)</button>' : "") + (c.email
              ? '<button class="sm" type="button" data-sh="cmail" data-v="' + esc(c.email) + '">คัดลอกอีเมล</button>' : "")
          + "</div></div>";
      }).join("") : '<p class="hint" style="margin:0">ไม่มีเรื่องในกลุ่มนี้</p>') + "</div>" + (SHOP.fixes
        ? fixCard() : "");
  }
  function fixJson() { // the work list for the document files: open fixes only, no customer data
    var open = (SHOP.fixes || []).filter(fxOpen).map(function (f) {
      return {
        fix: f.id,
        sheet: f.sheet,
        lang: f.lang,
        page: f.page,
        item: f.item,
        wrong: f.what,
        proposed: f.should,
        shopNote: f.note,
        status: f.status,
        reports: f.reports.length,
        created: f.at
      };
    });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({
      about: "BIXBUILD: open document fixes (no customer data)",
      made: new Date().toISOString(),
      fixes: open
    }, null, 2)], { type: "application/json" }));
    a.download = "BUILD_งานแก้เอกสาร_" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ----- ศูนย์บัญชาการ (เจ้าของร้านเท่านั้น) -----
  // 6 Dec 2026 (OWN-15): owner-only command center. Every item comes from the back end after login (adminCcGet);
  // this public file holds labels and layout only. Ticks, answers and notes save at once (adminCcSet); the owner
  // uploads the data file made by the private tool (adminCcPut). Never put data-p on these inputs (data.js is public).
  var CC = null, ccBusy = false, ccErr = "", ccOld = false, ccGen = 0, ccSeg = "open", ccQ = "",
    ccDraft = {},
    ccOpen = {}, ccSec = { today: true }, ccSaving = {}, ccUp = false;
  var CC_ID = /^[A-Za-z0-9][A-Za-z0-9._:\-]{0,39}$/;
  // status word -> [Thai label, look]: ok = done, wa = in work, no = waits for the owner
  var CC_ST = {
    not_started: ["ยังไม่เริ่ม", ""],
    todo: ["ยังไม่ทำ", ""],
    planned: ["วางแผนแล้ว", ""],
    paused: ["พักไว้", ""],
    hold: ["พักไว้", ""],
    preparing: ["เตรียมการ", "wa"],
    in_progress: ["กำลังทำ", "wa"],
    doing: ["กำลังทำ", "wa"],
    partial: ["บางส่วน", "wa"],
    local: ["ทำในเครื่องแล้ว", "wa"],
    check: ["ต้องตรวจ", "wa"],
    open: ["เปิดอยู่", "wa"],
    wait_ai: ["รอ Claude", "wa"],
    wait_owner: ["รอคุณ", "no"],
    owner: ["รอคุณ", "no"],
    blocked: ["ติดขัด", "no"],
    done: ["เสร็จแล้ว", "ok"],
    closed: ["ปิดแล้ว", "ok"],
    launched: ["เปิดใช้แล้ว", "ok"],
    live: ["ขึ้นจริงแล้ว", "ok"],
    paid: ["จ่ายแล้ว", "ok"],
    answered: ["ตอบแล้ว", "ok"],
    // 6 Dec 2026 (OWN-15 review): the words the tool writes today
    waitOwner: ["รอคุณ", "no"],
    waitClaude: ["รอ Claude", "wa"],
    cancelled: ["ยกเลิกแล้ว", "ok"],
    rule: ["กฎที่ใช้อยู่", ""],
    later: ["ทำทีหลัง", ""],
    defaultUsed: ["ใช้ตามที่เสนอ", "ok"],
    parked: ["พักไว้", ""]
  };
  var CC_F = [["text", "คำสั่ง / คำถาม"], ["proposal", "ข้อเสนอ"], ["want", "ที่ต้องการ"], ["goal",
    "เป้าหมาย"],
    ["gate", "ผ่านเมื่อ"], ["ownerNeeds", "ต้องการจากคุณ"], ["advice", "คำแนะนำของ Claude"], ["claudeDid",
      "Claude ทำแล้ว"],
    ["result", "ผล"], ["statusNote", "หมายเหตุสถานะ"],
    ["detail", "รายละเอียด"], ["summary", "สรุป"], ["how", "วิธีทำ"], ["message", "ข้อความ"],
    ["recommend", "คำแนะนำ"], ["aiResult", "ผลจาก Claude"], ["currentState", "ตอนนี้"], ["blocker",
      "ติดที่"],
    ["gap", "ที่ยังขาด"], ["evidence", "หลักฐาน"], ["outcome", "ผลที่ได้"], ["answer",
      "คำตอบ / ข้อสรุป"],
    ["ownerReply", "คำตอบเดิมของคุณ"], ["reply", "คำตอบเดิม"], ["note", "หมายเหตุ"], ["kpi",
      "ตัวชี้วัด"],
    ["timeline", "ช่วงเวลา"]];
  var CC_M = [["family", "กลุ่ม"], ["source", "ที่มา"], ["owner", "ผู้ทำ"], ["from", "เริ่ม"], ["to",
    "ถึง"],
    ["date", "วันที่"], ["due", "กำหนด"], ["weight", "น้ำหนัก"], ["ref", "อ้างอิง"], ["category",
      "หมวด"],
    ["level", "ระดับ"], ["sprint", "สปรินต์"], ["who", "ผู้ทำ"], ["needBy", "ตอบภายใน"], ["days",
      "ช่วงวัน"],
    ["window", "ช่วงเวลา"]];
  function ccReset() {
    ccGen++;
    CC = null;
    ccBusy = false;
    ccErr = "";
    ccOld = false;
    ccSeg = "open";
    ccQ = "";
    ccDraft = {};
    ccOpen = {};
    ccSaving = {};
    ccUp = false;
  }
  function ccArr(x) {
    if (Array.isArray(x)) return x;
    if (!x || typeof x !== "object") return [];
    var ks = ["items", "list", "rows", "roots", "tree", "children"];
    for (var i = 0; i < ks.length; i++) if (Array.isArray(x[ks[i]])) return x[ks[i]];
    // a map of objects keyed by id ({ S0: {...}, S1: {...} }): the key becomes the id when the value has none
    return Object.keys(x).filter(function (k) {
      return x[k] && typeof x[k] === "object" && !Array.isArray(x[k]);
    }).map(function (k) {
      var o = x[k];
      if (o.id != null) return o;
      var c = { id: k };
      Object.keys(o).forEach(function (j) {
        c[j] = o[j];
      });
      return c;
    });
  }
  function ccObj(o) {
    return o && typeof o === "object" && !Array.isArray(o) ? o : { title: String(o == null ? "" : o) };
  }
  function ccTxt(v) {
    if (v == null || typeof v === "object" && !Array.isArray(v)) return "";
    return Array.isArray(v) ? v.filter(function (x) {
      return x != null && typeof x !== "object";
    }).join(", ") : String(v);
  }
  function ccTitle(o) {
    var t = ccTxt(o.title) || ccTxt(o.task) || ccTxt(o.item) || ccTxt(o.topic) || ccTxt(o.question)
      || ccTxt(o.name)
      || (Array.isArray(o.label) ? o.label.join(" ") : ccTxt(o.label)) || ccTxt(o.text) || ccTxt(o.what);
    return t || ccTxt(o.message) || ccTxt(o.id);
  }
  function ccItem(id) {
    var s = CC && CC.state && CC.state.items;
    return s && typeof s === "object" && s[id] && typeof s[id] === "object" ? s[id] : null;
  }
  function ccSt(o) {
    var raw = ccTxt(o.status) || ccTxt(o.state) || ccTxt(o.statusText), m = CC_ST[raw];
    if (m) return { label: m[0], cls: m[1] };
    return {
      label: raw,
      cls: /^(จบ|ทำแล้ว|เสร็จ|ขึ้นจริง|ตอบแล้ว|ปิดแล้ว)/.test(raw) ? "ok" : /รอคุณ|รอผม|ติด/.test(raw)
        ? "no"
        : raw ? "wa" : ""
    };
  }
  function ccIsDone(o) {
    var it = ccItem(ccTxt(o.id));
    if (it && typeof it.done === "boolean") return it.done;
    return ccSt(o).cls === "ok" || o.done === true;
  }
  function ccColor(cls) {
    return cls === "ok" ? "var(--ok)" : cls === "no" ? "var(--bad)" : cls === "wa" ? "var(--orange)" : "#BFC8D3";
  }
  function ccTag(o) {
    var s = ccSt(o), done = ccIsDone(o), it = ccItem(ccTxt(o.id));
    if (done && s.cls !== "ok") s = { label: "ติ๊กว่าทำแล้ว", cls: "ok" };
    else if (!done && it && it.done === false && s.cls === "ok") s = { label: "เปิดอีกครั้ง", cls: "wa" };
    if (!s.label) return "";
    return '<span class="tag' + (s.cls === "ok" ? " ok" : s.cls === "wa" ? " no" : "") + '"'
      + (s.cls === "no" ? ' style="background:#FBE4E2;color:#B42318"' : "") + ">" + esc(s.label) + "</span>";
  }
  function ccBar(p, cls) {
    var n = Math.max(0, Math.min(100, Math.round(Number(p) || 0)));
    return '<div role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + n
      + '" style="height:8px;background:#E8ECF1;border-radius:4px;overflow:hidden;margin:6px 0 2px"><div style="height:100%;width:'
      + n + "%;background:" + ccColor(cls || (n >= 100 ? "ok" : n > 0 ? "wa" : "")) + '"></div></div>';
  }
  function ccNum(v) {
    return typeof v === "number" && isFinite(v) ? v : typeof v === "string" && /^\d+(\.\d+)?$/.test(v)
      ? +v : null;
  }
  // one item: id, title, status, owner tick, saved answer / note, and a fold-open box to write
  function ccRow(o0, pct) {
    var o = ccObj(o0), id = ccTxt(o.id), okId = CC_ID.test(id), title = ccTitle(o), it = ccItem(id)
      || {},
      done = ccIsDone(o), p = ccNum(pct != null ? pct : o.progress != null ? o.progress : o.pct), h = "";
    h += '<div class="todo-it" style="overflow-wrap:anywhere">';
    if (okId) h += '<label class="chk" style="display:inline-flex;min-height:0;margin:0 6px 0 0;vertical-align:middle"><input type="checkbox" data-cc="tick" data-id="'
      + esc(id) + '"' + (done ? " checked" : "") + (ccSaving[id + "|done"] ? " disabled" : "") + ' aria-label="ทำแล้ว '
      + esc(id) + '"></label>';
    h += (id ? "<code>" + esc(id) + "</code> " : "") + "<b>" + esc(title) + "</b> " + ccTag(o);
    if (p != null) h += ccBar(p) + "<small>" + esc(String(Math.round(p))) + "%</small>";
    var meta = CC_M.map(function (m) {
      var v = ccTxt(o[m[0]]);
      return v ? m[1] + " " + v : "";
    }).filter(Boolean);
    if (meta.length) h += '<br><small style="color:var(--mute)">' + esc(meta.join(" · ")) + "</small>";
    CC_F.forEach(function (f) {
      var v = ccTxt(o[f[0]]);
      if (v && v !== title) h += '<div style="white-space:pre-wrap;font-size:14px;margin-top:4px"><b>'
        + f[1] + ":</b> "
        + esc(v) + "</div>";
    });
    if (it.answer) h += '<div style="white-space:pre-wrap;margin-top:6px;padding:6px 10px;background:#FFF7E6;border-radius:8px"><b>คำตอบของคุณ:</b> '
      + esc(it.answer) + "</div>";
    if (it.note) h += '<div style="white-space:pre-wrap;margin-top:6px;padding:6px 10px;background:#EEF2F6;border-radius:8px"><b>โน้ตของคุณ:</b> '
      + esc(it.note) + "</div>";
    if (it.at) h += '<small style="color:var(--mute);display:block;margin-top:4px">บันทึกล่าสุด ' + esc(wh(it.at))
      + (it.by ? " · " + esc(it.by) : "") + "</small>";
    if (okId) {
      h += '<details data-cc-open="' + esc(id) + '"' + (ccOpen[id] ? " open" : "") + ' style="margin-top:6px"><summary style="cursor:pointer;font-size:14px;color:var(--navy)">ตอบ / เขียนโน้ต</summary><div data-cc-box="1">'
        + ["answer", "note"].map(function (k) {
          var dk = id + "|" + k, v = Object.prototype.hasOwnProperty.call(ccDraft, dk) ? ccDraft[dk] : it[k]
            || "";
          return '<label style="margin-top:6px">' + (k === "answer" ? "คำตอบถึง Claude" : "โน้ตของคุณ")
            + '<textarea rows="3" maxlength="2000" data-cc-txt="' + k + '" data-id="' + esc(id) + '">'
            + esc(v)
            + '</textarea></label><div class="tools" style="margin-top:6px"><button class="sm" type="button" data-cc="save" data-kind="'
            + k + '" data-id="' + esc(id) + '"' + (ccSaving[dk] ? " disabled" : "") + ">"
            + (k === "answer" ? "บันทึกคำตอบ" : "บันทึกโน้ต") + "</button></div>";
        }).join("") + "</div></details>";
    }
    return h + "</div>";
  }
  // open items first; done items fold into one box so a phone screen stays short
  function ccList(list, doneLabel, pctKey) {
    var a = ccArr(list).map(ccObj), open = a.filter(function (o) {
      return !ccIsDone(o);
    }), done = a.filter(ccIsDone), row = function (o) {
      return ccRow(o, pctKey ? o[pctKey] : null);
    };
    if (!a.length) return '<p class="hint" style="margin:0">ไม่มีรายการ</p>';
    return (open.length ? open.map(row).join("") : '<p class="hint">ไม่มีรายการที่ค้างอยู่</p>') + (done.length
      ? '<details data-cc-open="~d:' + esc(doneLabel) + '"' + (ccOpen["~d:" + doneLabel] ? " open" : "")
      + '><summary style="cursor:pointer;font-size:14px;color:var(--mute);margin:6px 0">' + esc(doneLabel)
      + " "
      + done.length + " รายการ</summary>" + done.map(row).join("") + "</details>" : "");
  }
  // plain values of an object (state of web and back end, today's facts): key -> value, nested lists one level deeper
  var CC_K = {
    web: "เว็บ",
    backend: "หลังบ้าน",
    version: "รุ่น",
    live: "ใช้จริง",
    local: "ในเครื่อง",
    files: "ไฟล์",
    domain: "โดเมน",
    launch: "วันเปิดตัว",
    pay: "ชำระเงิน",
    tests: "ผลทดสอบ",
    date: "วันที่",
    daysLeft: "เหลืออีก (วัน)",
    status: "สถานะ",
    note: "หมายเหตุ",
    shop: "ชื่อร้าน",
    at: "เวลา",
    updated: "อัปเดต",
    focus: "เน้นวันนี้"
  };
  function ccKV(v, d) {
    if (d > 4) return "";
    if (Array.isArray(v)) return v.length ? '<ul style="margin:2px 0 6px 18px;padding:0">' + v.map(function (x) {
      return "<li>" + (x && typeof x === "object" ? (ccTitle(x) && (x.status || x.title) ? esc(ccTitle(x))
        + " "
        + ccTag(x) : ccKV(x, d + 1)) : esc(x)) + "</li>";
    }).join("") + "</ul>" : "";
    if (v && typeof v === "object") return '<ul style="list-style:none;margin:0;padding:0">' + Object.keys(v).map(function (k) {
      var x = v[k];
      return '<li style="padding:3px 0;border-bottom:1px solid #EEF1F4"><b>' + esc(Object.prototype.hasOwnProperty.call(CC_K,
        k) ? CC_K[k] : k) + ":</b> "
        + (x && typeof x === "object" ? ccKV(x, d + 1) : typeof x === "boolean" ? (x ? "ใช่" : "ไม่") : k === "status"
          ? ccTag({ status: x }) : esc(x)) + "</li>";
    }).join("") + "</ul>";
    return esc(v);
  }
  function ccSecBox(key, title, count, body) {
    return '<details class="it" data-cc-sec="' + key + '"' + (ccSec[key] ? " open" : "") + '><summary><span class="t">'
      + title + "</span>" + (count != null ? '<span class="tag">' + esc(count) + "</span>" : "")
      + '</summary><div class="bd">' + body + "</div></details>";
  }
  function ccReady(R) {
    var a = ccArr(R).map(ccObj), sw = 0, ss = 0;
    a.forEach(function (o) {
      var w = ccNum(o.weight), s = ccNum(o.score);
      w = w == null ? 1 : w;
      if (s != null) {
        sw += w;
        ss += w * s;
      }
    });
    var given = R && !Array.isArray(R) && typeof R === "object" ? ccNum(R.percent != null ? R.percent : R.pct) : null;
    return { list: a, pct: given != null ? given : sw ? ss / sw : null };
  }
  // flowchart: cards in the order of the data's y then x, colour by status, a medal when done
  function ccFlow(nodes) {
    var a = ccArr(nodes).map(ccObj).slice();
    a.sort(function (p, q) {
      var py = ccNum(p.y), qy = ccNum(q.y), px = ccNum(p.x), qx = ccNum(q.x);
      if (py == null || qy == null) return 0;
      return Math.round(py / 40) - Math.round(qy / 40) || (px || 0) - (qx || 0);
    });
    if (!a.length) return '<p class="hint" style="margin:0">ไม่มีข้อมูลผังงาน</p>';
    return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px">'
      + a.map(function (o) {
        var s = ccSt(o), done = ccIsDone(o), id = ccTxt(o.id), med = Array.isArray(o.medals) ? o.medals.map(ccTxt).join("")
          : ccTxt(o.medal);
        if (done && !med) med = "🏅";
        var links = (Array.isArray(o.links) ? o.links : []).map(ccTxt).filter(Boolean);
        return '<div style="border:1px solid var(--line);border-left:6px solid ' + ccColor(done ? "ok" : s.cls)
          + ';border-radius:12px;padding:10px 12px;background:#fff;overflow-wrap:anywhere"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b style="color:var(--navy)">'
          + esc(ccTitle(o)) + '</b><span aria-label="เหรียญ">' + esc(med) + "</span></div><small>"
          + (id ? "<code>" + esc(id) + "</code> " : "") + ccTag(o) + "</small>" + (ccNum(o.progress) != null
            ? ccBar(o.progress, done ? "ok" : s.cls) + "<small>" + esc(String(Math.round(ccNum(o.progress))))
            + "%</small>" : "")
          + (links.length ? '<small style="display:block;color:var(--mute)">ต่อกับ: ' + links.map(function (l) {
            return /^https:\/\//.test(l) ? '<a href="' + esc(l) + '" target="_blank" rel="noopener">ลิงก์</a>' : esc(l);
          }).join(", ") + "</small>" : "") + '<details data-cc-open="~n:' + esc(id) + '"' + (ccOpen["~n:"
            + id] ? " open" : "")
          + '><summary style="cursor:pointer;font-size:13.5px;color:var(--mute)">รายละเอียดและติ๊ก</summary>'
          + ccRow(o)
          + "</details></div>";
      }).join("") + "</div>";
  }
  // WBS: nested lists (branches / children / leaves)
  function ccTree(list, d) {
    var a = ccArr(list);
    if (!a.length || d > 6) return "";
    return '<ul style="margin:2px 0 4px 18px;padding:0">' + a.map(function (o0) {
      var o = ccObj(o0), kids = o.branches || o.children || o.leaves || o.items;
      return "<li>" + (o.icon ? esc(ccTxt(o.icon)) + " " : "") + (o.id && d === 0 ? "<code>" + esc(ccTxt(o.id))
        + "</code> " : "") + (d === 0 ? "<b>" + esc(ccTitle(o)) + "</b>" : esc(ccTitle(o))) + (o.tag
          ? ' <span class="tag">'
          + esc(ccTxt(o.tag)) + "</span>" : "") + " " + ccTag(o) + (o.summary && d === 0 ? '<br><small style="color:var(--mute)">'
            + esc(ccTxt(o.summary)) + "</small>" : "") + ccTree(kids, d + 1) + "</li>";
    }).join("") + "</ul>";
  }
  function ccFam(o) {
    var f = ccTxt(o.family) || ccTxt(o.group) || ccTxt(o.kind), m = ccTxt(o.id).match(/^[A-Za-z]+/);
    return f || (m ? m[0] : "อื่น ๆ");
  }
  function ccWork(W) {
    var fams = {}, order = [], q = ccQ.trim().toLowerCase();
    var add = function (f, o) {
      if (!fams[f]) {
        fams[f] = [];
        order.push(f);
      }
      fams[f].push(o);
    };
    if (Array.isArray(W)) W.forEach(function (o) {
      o = ccObj(o);
      add(ccFam(o), o);
    });
    else if (W && typeof W === "object") Object.keys(W).forEach(function (f) {
      ccArr(W[f]).forEach(function (o) {
        add(f, ccObj(o));
      });
    });
    var keep = function (o) {
      var d = ccIsDone(o);
      if (ccSeg === "open" && d || ccSeg === "done" && !d) return false;
      if (!q) return true;
      return (ccTxt(o.id) + " " + ccTitle(o) + " " + CC_F.map(function (f) {
        return ccTxt(o[f[0]]);
      }).join(" ")).toLowerCase().indexOf(q) >= 0;
    };
    var h = '<label>ค้นหารหัสหรือชื่องาน<input type="text" id="ccq" value="' + esc(ccQ)
      + '" placeholder="เช่น ชื่อกลุ่มรหัส หรือคำในชื่องาน" autocomplete="off"></label><div class="chips" style="margin-top:8px">'
      + [["open", "ยังไม่เสร็จ"], ["done", "เสร็จแล้ว"], ["all", "ทั้งหมด"]].map(function (c) {
        return '<button class="sm" type="button" data-cc="seg" data-v="' + c[0] + '" aria-pressed="'
          + (ccSeg === c[0])
          + '">' + c[1] + "</button>";
      }).join("") + "</div>", shown = 0;
    h += order.map(function (f) {
      var all = fams[f], list = all.filter(keep), dn = all.filter(ccIsDone).length;
      shown += list.length;
      if (!list.length) return "";
      return '<details class="it" data-cc-open="~f:' + esc(f) + '"' + (ccOpen["~f:" + f] || q ? " open" : "")
        + '><summary><span class="t">' + esc(f) + '</span><span class="tag' + (dn === all.length ? " ok" : "")
        + '">'
        + dn + "/" + all.length + '</span></summary><div class="bd">' + list.map(function (o) {
          return ccRow(o);
        }).join("") + "</div></details>";
    }).join("");
    return h + (shown ? "" : '<p class="hint" style="margin:0">ไม่พบรายการตามที่เลือก</p>');
  }
  function ccLoad() {
    if (!BB()) {
      ccErr = "โหลด app.js ไม่ได้";
      return;
    }
    var g = ++ccGen;
    ccBusy = true;
    ccErr = "";
    ccOld = false;
    adm("adminCcGet", {}).then(function (r) {
      if (g !== ccGen) return;
      ccBusy = false;
      var st = r && r.state && typeof r.state === "object" ? r.state : {};
      if (!st.items || typeof st.items !== "object") st.items = {};
      CC = {
        cc: r && r.cc && typeof r.cc === "object" ? r.cc : null,
        state: st,
        file: r && r.file || null,
        rev: r && r.rev != null ? r.rev : st.rev
      };
      if (tab === "cc") render();
      else navDraw(); // 7 Dec 2026 (SL-11): the to-do count on the ภาพรวม group
    }).catch(function (e) {
      if (g !== ccGen) return;
      ccBusy = false;
      ccErr = e.message || "โหลดไม่สำเร็จ";
      ccOld = /ไม่รู้จักคำสั่ง/.test(ccErr);
      if (tab === "cc") render();
    });
  }
  function ccApply(id, kind, value, r) {
    if (!CC) return;
    if (!CC.state || typeof CC.state !== "object") CC.state = {};
    if (!CC.state.items || typeof CC.state.items !== "object") CC.state.items = {};
    if (r && r.state && typeof r.state === "object" && r.state.items && typeof r.state.items === "object") CC.state = r.state;
    else if (r && r.item && typeof r.item === "object") CC.state.items[id] = r.item;
    else {
      var it = CC.state.items[id] || {};
      it[kind] = value;
      it.at = new Date().toISOString();
      CC.state.items[id] = it;
    }
    if (r && r.rev != null) {
      CC.rev = r.rev;
      CC.state.rev = r.rev;
    }
  }
  // save one field of one item; the tick shows as saved only after the back end answers
  function ccSet(id, kind, value, el) {
    var k = id + "|" + kind, g = ccGen;
    if (ccSaving[k]) return;
    ccSaving[k] = true;
    if (el) el.disabled = true;
    adm("adminCcSet", { id: id, kind: kind, value: value }).then(function (r) {
      if (g !== ccGen) return;
      delete ccSaving[k];
      ccApply(id, kind, value, r);
      if (kind !== "done") delete ccDraft[k];
      toast(kind === "done" ? value ? "ติ๊กว่าทำแล้ว บันทึกแล้ว" : "เอาติ๊กออกแล้ว บันทึกแล้ว" : kind === "answer"
        ? "บันทึกคำตอบแล้ว" : "บันทึกโน้ตแล้ว");
      if (tab === "cc") render();
    }).catch(function (e) {
      if (g !== ccGen) return;
      delete ccSaving[k];
      if (el && el.isConnected) {
        el.disabled = false;
        if (kind === "done") el.checked = !value;
      } else if (tab === "cc") render();
      bar("บันทึกในศูนย์บัญชาการไม่สำเร็จ (" + id + "): " + (e.message || "ลองใหม่อีกครั้ง"), true);
    });
  }
  // the owner picks the data file the tool built; the browser reads it and sends the text (the back end checks it again)
  function ccFile(input) {
    var f = input.files && input.files[0];
    input.value = "";
    if (!f || ccUp) return;
    // bytes: a Thai letter is 3 bytes in the file, so the byte cap is loose; the 1.5M letter check is after reading
    if (f.size > 6000000) return toast("ไฟล์ใหญ่เกินไป (เกิน 1.5 ล้านตัวอักษร)");
    var rd = new FileReader();
    rd.onload = function () {
      var t = String(rd.result || "").replace(/^\uFEFF/, ""), o = null;
      try {
        o = JSON.parse(t);
      } catch (e) {
        o = null;
      }
      if (!o || o.schema !== "bix-cc/1") return toast("ไฟล์นี้ไม่ใช่ไฟล์ข้อมูลศูนย์บัญชาการ");
      if (t.length > 1500000) return toast("ไฟล์ใหญ่เกินไป (เกิน 1.5 ล้านตัวอักษร)");
      ccUp = true;
      if (tab === "cc") render();
      var g = ccGen;
      adm("adminCcPut", { text: t }).then(function () {
        if (g !== ccGen) return;
        ccUp = false;
        toast("รับไฟล์ข้อมูลแล้ว · ติ๊กและคำตอบเดิมยังอยู่");
        ccLoad();
        if (tab === "cc") render();
      }).catch(function (e) {
        if (g !== ccGen) return;
        ccUp = false;
        if (tab === "cc") render();
        bar("อัปโหลดไฟล์ศูนย์บัญชาการไม่สำเร็จ: " + (e.message || "ลองใหม่อีกครั้ง"), true);
      });
    };
    rd.onerror = function () {
      toast("อ่านไฟล์ไม่ได้");
    };
    rd.readAsText(f, "utf-8");
  }
  function ccDirty() {
    return Object.keys(ccDraft).some(function (k) {
      var p = k.split("|"), it = ccItem(p[0]);
      return ccDraft[k] !== (it && it[p[1]] || "");
    });
  }
  // 7 Dec 2026 (SL-11 / D13): the number alone, so the group button can add it to the other to-do counts
  function ccCount() {
    if (!CC || !CC.cc) return 0;
    return ccArr(CC.cc.ownerTasks).map(ccObj).filter(function (o) {
      return !ccIsDone(o);
    }).length;
  }
  function ccTab() {
    var head = '<div class="card"><h2>ศูนย์บัญชาการ <span class="tag no">เฉพาะเจ้าของร้าน</span></h2>';
    if (!isOwner()) return head + '<p class="hint" style="margin:0">แท็บนี้สำหรับเจ้าของร้านเท่านั้น</p></div>';
    if (!CC && !ccBusy && !ccErr) ccLoad();
    var tools = '<div class="tools"><button class="sm" type="button" data-cc="reload"' + (ccBusy ? " disabled" : "")
      + ">" + (ccBusy ? "กำลังโหลด…" : "โหลดใหม่") + '</button><button class="sm" type="button" data-cc="upload"'
      + (ccUp ? " disabled" : "") + ">" + (ccUp ? "กำลังอัปโหลด…" : "อัปโหลดไฟล์ข้อมูลใหม่")
      + '</button><input type="file" id="cc-file" accept=".json,application/json" hidden></div>';
    if (ccOld) return head + '<p class="hint">หลังบ้านรุ่นที่ใช้อยู่ยังไม่มีศูนย์บัญชาการ · วาง Code.gs รุ่น '
      + esc(NEED_API) + " แล้วกด โหลดใหม่</p>" + tools + "</div>";
    if (!CC) return head + (ccErr ? '<p class="hint" style="color:var(--bad)">' + esc(ccErr) + "</p>"
      : '<p class="hint">กำลังโหลดข้อมูลจากหลังบ้าน…</p>') + tools + "</div>";
    var D = CC.cc, F = CC.file || {};
    head += '<p class="hint">ข้อมูลมาจากหลังบ้านหลังเข้าสู่ระบบเท่านั้น ไม่อยู่ในไฟล์เว็บ · ติ๊ก คำตอบ และโน้ต บันทึกทันทีเมื่อกดที่รายการนั้น (ไม่ต้องกด บันทึกร่าง หรือ เผยแพร่ ด้านบน) · สมุดงานหลักยังเป็นช่องทางหลักในรอบนี้</p>';
    if (!D) return head + '<p class="hint">ยังไม่มีไฟล์ข้อมูล · กด อัปโหลดไฟล์ข้อมูลใหม่ แล้วเลือกไฟล์ .json ล่าสุดที่เครื่องมือสร้างไว้</p>'
      + (ccErr ? '<p class="hint" style="color:var(--bad)">' + esc(ccErr) + "</p>" : "") + tools + "</div>";
    var items = CC.state.items, ids = Object.keys(items), built = F.built || D.built || "", after = ids.filter(function (k) {
      return items[k] && items[k].at && built && String(items[k].at) > String(built);
    }).length;
    head += '<p class="hint" style="margin:0 0 6px">ไฟล์ข้อมูล: ' + esc(F.name || "-") + (built ? " · สร้าง "
      + esc(wh(built)) : "")
      + (F.size ? " · " + esc(Number(F.size).toLocaleString("th-TH")) + " ตัวอักษร" : "") + (CC.rev != null
        ? " · บันทึกของคุณ รุ่น "
        + esc(CC.rev) : "") + "</p>" + (after ? '<p class="hint" style="margin:0 0 6px;color:var(--warn)">หลังสร้างไฟล์นี้ คุณบันทึกเพิ่ม '
          + after + " รายการ · Claude จะนำไปลงสมุดงานในรอบถัดไป</p>" : "") + (ccErr ? '<p class="hint" style="color:var(--bad)">'
            + esc(ccErr) + "</p>" : "");
    var own = ccArr(D.ownerTasks).map(ccObj), ord = ccArr(D.orders).map(ccObj), R = ccReady(D.readiness),
      nodes = ccArr(D.nodes),
      dec = ccArr(D.decisions), sp = ccArr(D.sprints), hist = ccArr(D.history), wN = 0, wD = 0;
    (Array.isArray(D.workItems) ? D.workItems : D.workItems && typeof D.workItems === "object" ? Object.keys(D.workItems).reduce(function (x,
      k) {
        return x.concat(ccArr(D.workItems[k]));
      }, []) : []).forEach(function (o) {
        wN++;
        if (ccIsDone(ccObj(o))) wD++;
      });
    var openN = function (a) {
      return a.filter(function (o) {
        return !ccIsDone(o);
      }).length;
    };
    var kpi = function (sec, n, label, todo) {
      return '<button type="button" class="kpi' + (todo ? " todo" : "") + '" data-cc="jump" data-v="'
        + sec
        + '" style="text-align:left;display:block;min-height:0;font-weight:400"><b>' + esc(n) + "</b><span>"
        + label
        + "</span></button>";
    };
    head += '<div class="kpis" style="margin-top:10px">' + kpi("today", openN(own),
      "งานที่คุณต้องทำ", openN(own) > 0)
      + kpi("orders", openN(ord), "คำสั่ง/คำถามที่เปิดอยู่", false) + kpi("ready", R.pct == null ? "-" : Math.round(R.pct)
        + "%", "ความพร้อมเปิดตัว", false) + kpi("work", wD + "/" + wN, "งานที่เสร็จแล้ว", false) + "</div>"
      + tools + "</div>";
    // sections
    var today = D.today, tHtml = "";
    if (typeof today === "string" || typeof today === "number") tHtml = '<p style="margin:0 0 8px">'
      + esc(today) + "</p>";
    else if (today && typeof today === "object") tHtml = '<div style="margin:0 0 10px">' + ccKV(today,
      0) + "</div>";
    var s = ccSecBox("today", "วันนี้คุณต้องทำ", openN(own), tHtml + ccList(own, "ทำแล้ว"))
      + ccSecBox("orders", "คำสั่ง/คำถามที่เปิดอยู่", openN(ord), ccList(ord, "ปิดแล้ว (ล่าสุด)"))
      + ccSecBox("ready", "ความพร้อมเปิดตัว", R.pct == null ? null : Math.round(R.pct) + "%", (R.pct == null
        ? ""
        : '<p style="margin:0"><b>รวมแบบถ่วงน้ำหนัก ' + esc(String(Math.round(R.pct * 10) / 10)) + "%</b></p>"
        + ccBar(R.pct) + '<div style="height:8px"></div>') + (R.list.length ? R.list.map(function (o) {
          return ccRow(o, o.score != null ? o.score : o.progress);
        }).join("") : '<p class="hint" style="margin:0">ไม่มีรายการ</p>'))
      + ccSecBox("sprints", "สปรินต์ S0–S4", sp.length, sp.length ? sp.map(function (o0) {
        var o = ccObj(o0), kids = ccArr(o.items || o.tasks);
        return ccRow(o) + (kids.length ? '<div style="margin:-4px 0 10px 18px">' + kids.map(function (k) {
          return ccRow(k);
        }).join("") + "</div>" : "");
      }).join("") : '<p class="hint" style="margin:0">ไม่มีรายการ</p>')
      + ccSecBox("flow", "ผังงาน " + nodes.length + " จุด", null, ccFlow(nodes))
      + ccSecBox("work", "งานทั้งหมดตามกลุ่มรหัส", wD + "/" + wN, ccWork(D.workItems))
      + ccSecBox("dec", "การตัดสินใจ D1–D21", dec.length, dec.length ? dec.map(function (o) {
        return ccRow(o);
      }).join("") : '<p class="hint" style="margin:0">ไม่มีรายการ</p>')
      + ccSecBox("sys", "สถานะเว็บและหลังบ้าน", null, D.system && typeof D.system === "object" ? ccKV(D.system,
        0)
        : '<p class="hint" style="margin:0">ไม่มีข้อมูล</p>')
      + ccSecBox("wbs", "WBS (โครงสร้างงาน)", null, ccTree(D.wbs, 0) || '<p class="hint" style="margin:0">ไม่มีข้อมูล</p>')
      + ccSecBox("hist", "ประวัติ", hist.length, hist.length ? '<ul style="margin:0;padding:0 0 0 18px">'
        + hist.map(function (o0) {
          var o = ccObj(o0), at = ccTxt(o.at) || ccTxt(o.date);
          return '<li style="margin:0 0 6px">' + (at ? "<small style=\"color:var(--mute)\">" + esc(/T\d\d:/.test(at)
            ? wh(at) : at)
            + "</small> " : "") + (o.id ? "<code>" + esc(ccTxt(o.id)) + "</code> " : "") + esc(ccTitle(o))
            + (ccTxt(o.detail) ? '<br><small style="white-space:pre-wrap">' + esc(ccTxt(o.detail)) + "</small>" : "")
            + "</li>";
        }).join("") + "</ul>" : '<p class="hint" style="margin:0">ไม่มีรายการ</p>');
    return head + s;
  }
  $("main").addEventListener("click", function (ev) {
    if (tab !== "cc") return;
    var b = ev.target.closest("[data-cc]");
    if (!b || b.tagName === "INPUT") return;
    var k = b.dataset.cc;
    if (k === "reload") {
      if (ccBusy) return;
      ccErr = "";
      ccOld = false;
      ccLoad();
      render();
    } else if (k === "upload") {
      var f = $("cc-file");
      if (f && !ccUp) f.click();
    } else if (k === "seg") {
      ccSeg = { open: "open", done: "done", all: "all" }[b.dataset.v] || "open";
      render();
    } else if (k === "jump") {
      var sec = b.dataset.v;
      ccSec[sec] = true;
      render();
      var el = document.querySelector('[data-cc-sec="' + sec.replace(/[^a-z]/g, "") + '"]');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" });
    } else if (k === "save") {
      var id = b.dataset.id, kind = b.dataset.kind;
      if (!CC_ID.test(id || "") || (kind !== "answer" && kind !== "note")) return;
      var box = b.closest("[data-cc-box]"), ta = box ? box.querySelector('textarea[data-cc-txt="' + kind
        + '"]') : null;
      if (!ta) return;
      ccDraft[id + "|" + kind] = ta.value;
      ccSet(id, kind, ta.value, b);
    }
  });
  $("main").addEventListener("change", function (ev) {
    var el = ev.target;
    if (tab !== "cc" || !el.dataset) return;
    if (el.dataset.cc === "tick") {
      if (CC_ID.test(el.dataset.id || "")) ccSet(el.dataset.id, "done", !!el.checked, el);
    } else if (el.id === "cc-file") ccFile(el);
  });
  $("main").addEventListener("input", function (ev) {
    var el = ev.target;
    if (tab !== "cc" || !el.dataset) return;
    if (el.dataset.ccTxt) ccDraft[el.dataset.id + "|" + el.dataset.ccTxt] = el.value;
    else if (el.id === "ccq") {
      ccQ = el.value;
      clearTimeout(window.__ccq);
      window.__ccq = setTimeout(function () {
        render();
        var s = $("ccq");
        if (s) {
          s.focus();
          s.setSelectionRange(s.value.length, s.value.length);
        }
      }, 350);
    }
  });
  $("main").addEventListener("toggle", function (ev) {
    var d = ev.target;
    if (tab !== "cc" || !d.dataset) return;
    if (d.dataset.ccOpen) ccOpen[d.dataset.ccOpen] = d.open;
    else if (d.dataset.ccSec) ccSec[d.dataset.ccSec] = d.open;
  }, true);
  window.addEventListener("beforeunload", function (ev) {
    if (ccDirty()) {
      ev.preventDefault();
      ev.returnValue = "";
    }
  });

  // ----- 11 Dec 2026 (wave 3, back end 2026-12-07a): statistics, coupons, customers, admins, activity log -----
  // Actions: adminStats / adminStatsCsv (page/admin-stats.js), adminCoupons / adminCouponSet, adminCustomers,
  // adminAdmins / adminAdminSet / adminSignOutAll and adminLog (owner only). The back end checks the role and the tab of
  // every call again; this page only hides what the login cannot use. Every value is drawn through esc().
  var OGRP = [["unpaid", "รอชำระ"], ["paid", "ชำระแล้ว"], ["part_refund", "คืนเงินบางส่วน"], ["refunded",
    "คืนเงินแล้ว"], ["cancelled", "ยกเลิก"], ["seat", "ที่นั่งองค์กร"], ["quote", "ใบเสนอราคา"]];
  function grpTh(g) {
    var x = OGRP.filter(function (o) {
      return o[0] === g;
    })[0];
    return x ? x[1] : String(g || "");
  }
  // page tab -> back end tab (ADM_TABS of Code.gs). A page tab not in this list is web content or settings: shown for
  // manager and owner (the back end lets manager save a draft only; publish stays with the owner), or for the tab site.
  var TAB_SRV = {
    cc: "cc",
    ov: "overview",
    stat: "stats",
    coup: "orders",
    adm: "admins",
    log: "admins",
    shop: "orders",
    chat: "chats",
    rep: "reports",
    cust: "customers",
    cons: "consign",
    req: "requests",
    bot: "chats",
    soon: "overview"
  };
  var OWN_TABS = ["cc", "adm", "log"];
  var TAB_TH = {
    overview: "ภาพรวม",
    orders: "คำสั่งซื้อและคูปอง",
    customers: "ลูกค้า",
    chats: "แชตและผู้ช่วย",
    requests: "สั่งทำ",
    reports: "แจ้งปัญหาเอกสาร",
    stats: "สถิติ",
    consign: "ฝากขาย",
    payouts: "จ่ายเงินผู้ขาย",
    site: "เนื้อหาเว็บ",
    cc: "ศูนย์บัญชาการ",
    admins: "ผู้ดูแล"
  };
  // may this login open the page tab id? null tabs (demo page, older back end) = the old rule (owner tabs only)
  function tabOk(id, own) {
    if (OWN_TABS.indexOf(id) >= 0 && !own) return false;
    var T = srvTabs();
    if (!T) return true;
    if (TAB_SRV[id]) return T.indexOf(TAB_SRV[id]) >= 0;
    return T.indexOf("site") >= 0 || isMgr();
  }
  var W3 = null;
  function w3Reset() { // also on sign-out and session end: no customer, coupon or admin data stays in memory
    W3 = {
      cust: null,
      custQ: "",
      custOff: 0,
      custBusy: false,
      custErr: "",
      coup: null,
      coupBusy: false,
      coupErr: "",
      adm: null,
      admBusy: false,
      admErr: "",
      admRole: "staff",
      log: null,
      logBusy: false,
      logErr: "",
      logQ: "",
      logN: 200,
      statBox: null
    };
  }
  w3Reset();
  function w3Can() {
    return !!BB() && (BB().demo || !!tokGet());
  }
  function w3Err(m) {
    return '<p class="w3-err" role="alert">' + esc(m) + "</p>";
  }
  function w3Busy(on) {
    return on ? '<p class="hint w3-busy" role="status">กำลังโหลด…</p>' : "";
  }
  function bkkDay() { // today in Thailand (the back end works in Asia/Bangkok)
    return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  }
  function w3Load(key, action, data, done) {
    W3[key + "Busy"] = true;
    W3[key + "Err"] = "";
    // 11 Dec 2026 (wave 3 fix): a request counter per tab; an older answer that arrives late is dropped
    // (two fast page clicks, or a search and then a page click, must not show the wrong page)
    var n = W3[key + "Seq"] = (W3[key + "Seq"] || 0) + 1, w0 = W3;
    var t0 = tab, box = $("main");
    if (box && !box.querySelector('[role="status"].w3-busy')) box.insertAdjacentHTML("beforeend",
      '<p class="hint w3-busy" role="status">กำลังโหลด…</p>'); // shown until the answer draws the tab again
    adm(action, data).then(function (r) {
      if (W3 !== w0 || W3[key + "Seq"] !== n) return;
      W3[key + "Busy"] = false;
      done(r || {});
      if (tab === t0) render();
    }).catch(function (e) {
      if (W3 !== w0 || W3[key + "Seq"] !== n) return;
      W3[key + "Busy"] = false;
      W3[key + "Err"] = (e && e.message) || "โหลดไม่สำเร็จ ลองใหม่อีกครั้ง";
      if (tab === t0) render();
    });
  }
  // after a tab is drawn: mount the statistics, or load the data of a new tab once
  function w3After() {
    if (tab === "stat") statMount();
    if (!w3Can()) return;
    if (tab === "cust" && !W3.cust && !W3.custBusy && !W3.custErr) custLoad();
    else if (tab === "coup" && !W3.coup && !W3.coupBusy && !W3.coupErr) coupLoad();
    else if (tab === "adm" && !W3.adm && !W3.admBusy && !W3.admErr) admLoad();
    else if (tab === "log" && !W3.log && !W3.logBusy && !W3.logErr) logLoad();
  }

  // overview: a card that opens the command center (owner)
  function ccLinkCard() {
    if (!tabList().some(function (t) {
      return t[0] === "cc";
    })) return "";
    var n = ccCount();
    return '<div class="card"><h2>ศูนย์บัญชาการ' + (n ? ' <span class="tag no">รอคุณ ' + n + " งาน</span>" : "")
      + '</h2><p class="hint">งานที่คุณต้องทำ คำสั่งงาน และความพร้อมของงานทั้งหมด อยู่ในแท็บนี้ (เห็นเฉพาะเจ้าของร้าน)</p><div class="tools"><button type="button" class="pri" data-go="cc">เปิดศูนย์บัญชาการ</button></div></div>';
  }

  // statistics: the body comes from page/admin-stats.js; mounted once and moved back into each new drawing of the tab
  function statTab() {
    if (!window.BXADMINSTATS) return '<div class="card"><h2>สถิติ</h2>' + w3Err("โหลดไฟล์ page/admin-stats.js ไม่ได้ · โหลดหน้านี้ใหม่อีกครั้ง")
      + "</div>";
    return '<div id="w3-stat"></div>';
  }
  function statMount() {
    var slot = $("w3-stat");
    if (!slot || !window.BXADMINSTATS) return;
    if (W3.statBox) {
      slot.appendChild(W3.statBox);
      return;
    }
    W3.statBox = document.createElement("div");
    slot.appendChild(W3.statBox);
    try {
      window.BXADMINSTATS.mount(W3.statBox, { call: adm, role: curRole() || (live() ? "" : "owner"),
        toast: toast });
    } catch (e) {
      W3.statBox.innerHTML = '<div class="card">' + w3Err("แสดงสถิติไม่ได้ · โหลดหน้านี้ใหม่อีกครั้ง")
        + "</div>";
    }
  }

  // customers from the back end (adminCustomers): every member, paged; e-mails masked below manager
  var CUST_N = 50, SEG_TH = { b2c: "B2C บุคคล", b2b: "B2B บริษัท", b2g: "B2G หน่วยงานรัฐ" };
  function custLoad() {
    w3Load("cust", "adminCustomers", { q: W3.custQ, limit: CUST_N, offset: W3.custOff }, function (r) {
      W3.cust = {
        total: +r.total || 0,
        offset: +r.offset || 0,
        limit: +r.limit || CUST_N,
        masked: r.masked === true,
        list: r.customers instanceof Array ? r.customers : []
      };
    });
  }
  function custSrvCard() {
    var C = W3.cust, mg = C ? !C.masked : isMgr();
    var rows = C ? C.list.map(function (c) {
      var fl = [c.news ? "รับข่าวสาร" : "", c.cart ? "เตือนตะกร้า" : "", c.remind === false ? "ปิดเตือนชำระ" : ""]
        .filter(String);
      return "<tr><td><b>" + esc(c.name || "-") + "</b><br><small>" + esc(c.id) + "</small></td><td><small>"
        + esc(c.email || "-") + "</small></td><td>" + esc(SEG_TH[c.seg] || c.seg || "-") + "</td><td>"
        + esc(c.orders)
        + (c.paid ? " (ชำระ " + esc(c.paid) + ")" : "") + "</td><td>" + money(c.spent) + "</td><td><small>"
        + esc(wh(c.lastOrder) || "-") + "<br>สมัคร " + esc(wh(c.created) || "-") + "</small></td><td>"
        + esc(c.lang || "-")
        + "</td><td><small>" + esc(fl.join(" · ") || "-") + "</small></td></tr>";
    }).join("") : "";
    var from = C && C.total ? C.offset + 1 : 0, to = C ? Math.min(C.total, C.offset + C.list.length) : 0;
    return '<div class="card" id="w3-cust"><h2>รายชื่อลูกค้าทั้งหมด' + (C ? ' <span class="tag">' + esc(C.total)
      + " คน</span>" : "")
      + '</h2><p class="hint">ข้อมูลจากหลังบ้านโดยตรง เรียงตามคำสั่งซื้อล่าสุด · ใช้เพื่อดูแลคำสั่งซื้อเท่านั้น</p>'
      + '<div class="grid"><label>ค้นหาเลขสมาชิกหรือชื่อ' + (mg ? " หรืออีเมล" : "")
      + '<input type="text" id="w3-cq" maxlength="60" autocomplete="off" value="' + esc(W3.custQ)
      + '"></label></div><div class="tools"><button class="sm pri" type="button" data-sh="w3cq">ค้นหา</button><button class="sm" type="button" data-sh="w3cload">โหลดใหม่</button></div>'
      + (C && C.masked ? '<p class="hint w3-note">บัญชีนี้เห็นอีเมลแบบซ่อนบางส่วน และค้นหาด้วยอีเมลไม่ได้ (สิทธิ์ต่ำกว่าผู้จัดการ)</p>' : "")
      + w3Busy(W3.custBusy) + (W3.custErr ? w3Err(W3.custErr) : "")
      + (C ? '<div class="tbl"><table><thead><tr><th>ลูกค้า</th><th>อีเมล</th><th>กลุ่ม</th><th>คำสั่งซื้อ</th><th>ยอดซื้อ</th><th>ล่าสุด</th><th>ภาษา</th><th>การแจ้งเตือน</th></tr></thead><tbody>'
        + (rows || '<tr><td colspan="8">ไม่พบลูกค้า</td></tr>') + "</tbody></table></div>"
        + '<div class="w3-pager"><span class="hint inl" role="status">แสดง ' + from + "–" + to + " จาก "
        + esc(C.total)
        + '</span><button class="sm" type="button" data-sh="w3cpg" data-v="' + Math.max(0, C.offset - C.limit)
        + '"'
        + (C.offset > 0 ? "" : " disabled") + '>ก่อนหน้า</button><button class="sm" type="button" data-sh="w3cpg" data-v="'
        + (C.offset + C.limit) + '"' + (C.offset + C.limit < C.total ? "" : " disabled") + ">ถัดไป</button></div>"
        : "") + "</div>";
  }

  // coupons (adminCoupons for viewer and up, adminCouponSet for manager and up; both need the tab orders)
  var CP_RE = /^[A-Z0-9][A-Z0-9_-]{2,23}$/, DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  function coupLoad() {
    w3Load("coup", "adminCoupons", {}, function (r) {
      W3.coup = {
        list: r.coupons instanceof Array ? r.coupons : [],
        inv: r.invite && typeof r.invite === "object" ? r.invite : null
      };
    });
  }
  function cpState(c) {
    if (!c.active) return ["no", "ปิดอยู่"];
    if (c.end && c.end < bkkDay()) return ["no", "หมดอายุ"];
    if (c.start && c.start > bkkDay()) return ["", "ยังไม่ถึงวันเริ่ม"];
    if (c.maxUses && c.used >= c.maxUses) return ["no", "ใช้ครบแล้ว"];
    return ["ok", "ใช้ได้"];
  }
  function coupTab() {
    var K = W3.coup, mg = isMgr(), I = K && K.inv;
    var inv = I ? '<div class="card"><h2>ชวนเพื่อน</h2><p class="hint">เพื่อนได้ส่วนลด ' + esc(I.off)
      + "% ในคำสั่งซื้อแรกที่ยอดตั้งแต่ " + money(I.min) + " · ผู้ชวนได้โค้ดส่วนลด " + esc(I.reward)
      + "% เมื่อคำสั่งซื้อของเพื่อนชำระแล้วและผ่านไป " + esc(I.days)
      + ' วันโดยไม่มีการคืนเงิน</p><div class="kpis"><div class="kpi"><span>รอครบกำหนด</span><b>' + esc(I.wait
        || 0)
      + '</b></div><div class="kpi"><span>ให้โค้ดรางวัลแล้ว</span><b>' + esc(I.done || 0)
      + '</b></div><div class="kpi"><span>ยกเลิก (คืนเงินหรือชวนตัวเอง)</span><b>' + esc(I.cancel || 0)
      + "</b></div></div></div>" : "";
    var list = K ? K.list.slice().sort(function (a, b) {
      return (b.active ? 1 : 0) - (a.active ? 1 : 0) || (String(b.created) < String(a.created) ? -1 : 1);
    }).slice(0, 300) : [];
    var rows = list.map(function (c) {
      var s = cpState(c);
      return '<tr data-code="' + esc(c.code) + '"><td><code>' + esc(c.code) + "</code>" + (c.oneMember
        ? "<br><small>รางวัลชวนเพื่อน (สมาชิก 1 คน)</small>" : "") + "</td><td>" + (c.kind === "pct"
          ? esc(c.value) + "%"
          : money(c.value)) + (c.plans ? "<br><small>ใช้กับแผนรายปีได้</small>" : "") + "</td><td>"
        + (c.minTotal
          ? money(c.minTotal) : "-") + "</td><td><small>" + esc(c.start || "-") + " ถึง " + esc(c.end
            || "ไม่กำหนด")
        + "</small></td><td>" + esc(c.used || 0) + " / " + (c.maxUses ? esc(c.maxUses) : "ไม่จำกัด")
        + "</td><td>"
        + (c.perMember ? esc(c.perMember) : "ไม่จำกัด") + '</td><td><span class="tag ' + s[0] + '">'
        + esc(s[1])
        + "</span></td><td><small>" + esc(c.note || "") + "</small></td><td>" + (mg ? '<button class="sm'
          + (c.active ? " del" : "") + '" type="button" data-sh="w3ktog" data-id="' + esc(c.code) + '" data-v="'
          + (c.active ? "0" : "1") + '">' + (c.active ? "ปิดใช้" : "เปิดใช้") + "</button>" : "") + "</td></tr>";
    }).join("");
    var form = !mg ? '<p class="hint w3-note">ผู้จัดการและเจ้าของร้านเพิ่มหรือปิดโค้ดได้ · บัญชีนี้ดูรายการได้อย่างเดียว</p>'
      : '<div class="card" id="w3-kform"><h2>เพิ่มโค้ดส่วนลด</h2><p class="hint">ระบบคิดราคาและส่วนลดที่หลังบ้านเสมอ · คำสั่งซื้อหนึ่งใช้ได้ 1 โค้ด · สร้างแล้วเปลี่ยนได้เฉพาะเปิดหรือปิดใช้ ถ้าต้องการค่าใหม่ ให้ปิดโค้ดเดิมแล้วสร้างโค้ดใหม่</p><div class="grid">'
      + '<label>โค้ด (A-Z 0-9 _ - ยาว 3–24 ตัว)<input type="text" id="w3k-code" maxlength="24" autocomplete="off" spellcheck="false" aria-describedby="w3k-err"></label>'
      + '<label>ชนิดส่วนลด<select id="w3k-kind"><option value="pct">เปอร์เซ็นต์ (%)</option><option value="amt">บาท (฿)</option></select></label>'
      + '<label>ส่วนลด (% 1–90 หรือ บาท 1–100000)<input type="text" id="w3k-val" inputmode="numeric" maxlength="6"></label>'
      + '<label>ยอดขั้นต่ำ (บาท · ว่าง = ไม่มี)<input type="text" id="w3k-min" inputmode="numeric" maxlength="7"></label>'
      + '<label>เริ่มใช้ (ว่าง = วันนี้)<input type="date" id="w3k-start"></label>'
      + '<label>ใช้ได้ถึง (ว่าง = ไม่กำหนด)<input type="date" id="w3k-end"></label>'
      + '<label>ใช้ได้ทั้งหมดกี่ครั้ง (0 = ไม่จำกัด)<input type="text" id="w3k-max" inputmode="numeric" maxlength="6" value="0"></label>'
      + '<label>ต่อสมาชิกกี่ครั้ง (0 = ไม่จำกัด)<input type="text" id="w3k-per" inputmode="numeric" maxlength="3" value="1"></label>'
      + '<label class="full">หมายเหตุ (เห็นเฉพาะหลังบ้าน)<input type="text" id="w3k-note" maxlength="200"></label>'
      + '<label class="chk full"><input type="checkbox" id="w3k-plans"> ใช้กับแผนรายปี (P-xx) ได้ด้วย</label></div>'
      + '<p class="w3-err" id="w3k-err" role="alert"></p><div class="tools"><button class="pri" type="button" data-sh="w3kadd">เพิ่มโค้ด</button></div></div>';
    return '<div class="card"><h2>คูปองและโค้ดส่วนลด' + (K ? ' <span class="tag">' + K.list.length + " โค้ด</span>" : "")
      + '</h2><p class="hint">โค้ดไม่ใช้กับคำสั่งซื้อที่นั่งองค์กรและใบเสนอราคา · ยอดที่ลูกค้าจ่ายคิดใหม่ที่หลังบ้านทุกครั้ง</p><div class="tools"><button class="sm" type="button" data-sh="w3kload">โหลดใหม่</button></div>'
      + w3Busy(W3.coupBusy) + (W3.coupErr ? w3Err(W3.coupErr) : "")
      + (K ? '<div class="tbl"><table><thead><tr><th>โค้ด</th><th>ส่วนลด</th><th>ขั้นต่ำ</th><th>ช่วงวันที่</th><th>ใช้แล้ว</th><th>ต่อสมาชิก</th><th>สถานะ</th><th>หมายเหตุ</th><th></th></tr></thead><tbody>'
        + (rows || '<tr><td colspan="9">ยังไม่มีโค้ด</td></tr>') + "</tbody></table></div>" : "") + "</div>"
      + form
      + inv;
  }
  function intIn(v, lo, hi) { // a whole number in [lo, hi] from a text box, or NaN
    v = String(v == null ? "" : v).trim().replace(/,/g, "");
    if (!/^\d{1,7}$/.test(v)) return NaN;
    var n = +v;
    return n >= lo && n <= hi ? n : NaN;
  }
  function formErr(errId, m, el) {
    Array.prototype.forEach.call(document.querySelectorAll("#main [aria-invalid]"), function (x) {
      x.removeAttribute("aria-invalid");
    });
    $(errId).textContent = m || "";
    if (el) {
      el.setAttribute("aria-invalid", "true");
      el.focus();
    }
    return !m;
  }
  // 11 Dec 2026 (wave 3 fix): the field a back-end error is about, from its text ([pattern, field id] pairs);
  // null for errors about no one field (network, rate limit, permission), so no field is marked wrong
  function errField(m, pairs) {
    m = String(m || "");
    for (var i = 0; i < pairs.length; i++) if (pairs[i][0].test(m)) return $(pairs[i][1]);
    return null;
  }
  var COUP_ERR = [[/^โค้ด|\bcode\b/, "w3k-code"], [/ชนิดส่วนลด|\bkind\b/, "w3k-kind"], [/^ส่วนลดเป็น|\bvalue\b/,
    "w3k-val"],
    [/ยอดขั้นต่ำ|\bminTotal\b/, "w3k-min"], [/วันสิ้นสุด|\bend\b/, "w3k-end"], [/วันที่ใช้รูปแบบ|\bstart\b/,
      "w3k-start"],
    [/จำนวนครั้ง|\bmaxUses\b/, "w3k-max"], [/\bperMember\b/, "w3k-per"], [/^หมายเหตุ|\bnote\b/,
      "w3k-note"]];
  var ADM_ERR = [[/^อีเมล|\bemail\b|^บัญชีเจ้าของร้าน|บัญชีตัวเอง|^ไม่พบผู้ดูแล/, "w3a-mail"], [/^เลือกสิทธิ์|\brole\b/,
    "w3a-role"], [/^หมายเหตุ|\bnote\b/,
      "w3a-note"]];
  function coupAdd(btn) {
    var g = function (id) {
      return $("w3k-" + id);
    }, code = g("code").value.trim().toUpperCase(), kind = g("kind").value, pct = kind === "pct";
    var val = intIn(g("val").value, 1, pct ? 90 : 100000), min = g("min").value.trim() ? intIn(g("min").value,
      0,
      1000000) : 0, st = g("start").value, en = g("end").value, max = intIn(g("max").value || "0", 0,
        100000),
      per = intIn(g("per").value || "0", 0, 100);
    if (!CP_RE.test(code)) return formErr("w3k-err",
      "โค้ดใช้ A-Z 0-9 _ หรือ - ยาว 3 ถึง 24 ตัว ขึ้นต้นด้วยตัวอักษรหรือตัวเลข", g("code"));
    if (isNaN(val)) return formErr("w3k-err", pct ? "ส่วนลดเป็นเปอร์เซ็นต์ 1 ถึง 90" : "ส่วนลดเป็นบาท 1 ถึง 100000",
      g("val"));
    if (isNaN(min)) return formErr("w3k-err", "ยอดขั้นต่ำ 0 ถึง 1000000 บาท", g("min"));
    if (st && !DAY_RE.test(st)) return formErr("w3k-err", "วันที่ใช้รูปแบบ ปปปป-ดด-วว", g("start"));
    if (en && !DAY_RE.test(en)) return formErr("w3k-err", "วันที่ใช้รูปแบบ ปปปป-ดด-วว", g("end"));
    if (en && en < (st || bkkDay())) return formErr("w3k-err", "วันสิ้นสุดต้องไม่ก่อนวันเริ่ม", g("end"));
    if (isNaN(max)) return formErr("w3k-err", "จำนวนครั้งทั้งหมด 0 ถึง 100000", g("max"));
    if (isNaN(per)) return formErr("w3k-err", "จำนวนครั้งต่อสมาชิก 0 ถึง 100", g("per"));
    if (W3.coup && W3.coup.list.some(function (c) {
      return String(c.code).toUpperCase() === code;
    })) return formErr("w3k-err",
      "มีโค้ดนี้แล้ว · เปลี่ยนได้เฉพาะเปิดหรือปิดใช้ ถ้าต้องการค่าใหม่ ให้ปิดโค้ดนี้แล้วสร้างโค้ดใหม่",
      g("code"));
    formErr("w3k-err", "");
    var d = {
      code: code,
      kind: kind,
      value: val,
      minTotal: min,
      end: en,
      maxUses: max,
      perMember: per,
      plans: g("plans").checked,
      note: g("note").value.trim().slice(0, 200)
    };
    if (st) d.start = st;
    btn.disabled = true;
    adm("adminCouponSet", d).then(function (r) {
      btn.disabled = false;
      toast(r && r.created === false ? "มีโค้ด " + code + " อยู่แล้ว · บันทึกหมายเหตุแล้ว" : "เพิ่มโค้ด "
        + code + " แล้ว");
      W3.coup = null;
      coupLoad();
    }).catch(function (e) {
      btn.disabled = false;
      var m = (e && e.message) || "เพิ่มโค้ดไม่สำเร็จ";
      formErr("w3k-err", m, errField(m, COUP_ERR));
    });
  }
  function coupToggle(btn) {
    var code = btn.dataset.id, on = btn.dataset.v === "1";
    if (!on && !confirm("ปิดโค้ด " + code + "? ลูกค้าจะใช้โค้ดนี้ไม่ได้ตั้งแต่ตอนนี้ (เปิดใหม่ได้ภายหลัง)")) return;
    btn.disabled = true;
    adm("adminCouponSet", { code: code, active: on }).then(function () {
      toast((on ? "เปิดใช้โค้ด " : "ปิดโค้ด ") + code + " แล้ว");
      W3.coup = null;
      coupLoad();
    }).catch(function (e) {
      btn.disabled = false;
      toast((e && e.message) || "ทำรายการไม่สำเร็จ");
    });
  }

  // admins (owner only): add, change, close; sign out one admin or everyone
  var ADM_MAIL = /^[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9.-]{1,180}\.[a-z]{2,24}$/;
  var ROLE_HELP = {
    manager: "งานร้าน คูปอง ลูกค้า ฝากขาย สั่งทำ ส่งออกสถิติ และแก้เนื้อหาเว็บเป็นร่าง (เผยแพร่ คืนเงิน จ่ายเงินผู้ขาย ศูนย์บัญชาการ และรายชื่อผู้ดูแล เป็นของเจ้าของร้าน)",
    staff: "ดูข้อมูล ทำงานคำสั่งซื้อ ส่งของ และตอบแชต · เห็นอีเมลและเบอร์ลูกค้าแบบซ่อนบางส่วน",
    viewer: "ดูข้อมูลอย่างเดียว ไม่แก้ไขอะไร · เห็นอีเมลและเบอร์ลูกค้าแบบซ่อนบางส่วน"
  };
  var SRC_TH = {
    owner: "เจ้าของบัญชีร้าน",
    sheet: "เพิ่มในหน้านี้",
    ADMIN_ROLES: "ตั้งค่าเดิม (ADMIN_ROLES)",
    ADMIN_EMAILS: "ตั้งค่าเดิม (ADMIN_EMAILS)"
  };
  // 11 Dec 2026 (wave 3 fix): no role chosen yet ("") when an account is opened again whose earlier role was not kept
  var ROLE_ASK = "ระบบไม่ได้เก็บสิทธิ์เดิมของบัญชีนี้ · เลือกสิทธิ์ก่อนบันทึก";
  function roleHelp(role) {
    return role ? ROLE_HELP[role] || "" : ROLE_ASK;
  }
  function admLoad() {
    w3Load("adm", "adminAdmins", {}, admSetData);
  }
  function admSetData(r) {
    W3.adm = {
      list: r.admins instanceof Array ? r.admins : [],
      setRoles: r.setRoles instanceof Array ? r.setRoles : ["manager", "staff", "viewer"],
      roleTabs: r.roleTabs && typeof r.roleTabs === "object" ? r.roleTabs : {},
      maxHours: +r.maxHours || 12,
      idleHours: +r.idleHours || 6
    };
  }
  function tabsTh(list) {
    return (list instanceof Array ? list : []).map(function (t) {
      return TAB_TH[t] || t;
    }).join(" · ");
  }
  function admTabBoxes(role) {
    var all = (W3.adm && W3.adm.roleTabs[role]) || [];
    return '<legend>แท็บที่เปิดให้ (ติ๊กออกเพื่อปิดบางแท็บ)</legend>' + all.map(function (t) {
      return '<label class="chk"><input type="checkbox" name="w3a-tab" value="' + esc(t) + '" checked> '
        + esc(TAB_TH[t] || t) + "</label>";
    }).join("");
  }
  function admTab() {
    var A = W3.adm, me = tokWho().toLowerCase();
    var rows = A ? A.list.map(function (x) {
      var mine = x.fixed || String(x.email).toLowerCase() === me, on = x.status !== "ปิด";
      return '<tr data-mail="' + esc(x.email) + '"><td>' + esc(x.email) + (x.note ? "<br><small>" + esc(x.note)
        + "</small>" : "") + "</td><td>" + esc(roleTh(x.role) || x.role) + "</td><td><small>" + esc(tabsTh(x.tabs))
        + '</small></td><td><span class="tag ' + (on ? "ok" : "no") + '">' + esc(on ? "ใช้งาน" : "ปิด")
        + "</span></td><td><small>" + esc(SRC_TH[x.source] || x.source || "") + (x.lastLogin ? "<br>เข้าล่าสุด "
          + esc(wh(x.lastLogin)) : "") + '</small></td><td><div class="tools w3-row">' + (mine ? "" : '<button class="sm" type="button" data-sh="w3aedit" data-id="'
            + esc(x.email) + '">' + (on ? "แก้สิทธิ์" : "เปิดสิทธิ์อีกครั้ง") + "</button>" + (on
              ? '<button class="sm del" type="button" data-sh="w3aoff" data-id="' + esc(x.email)
              + '">ปิดสิทธิ์</button><button class="sm" type="button" data-sh="w3aout1" data-id="' + esc(x.email)
              + '">ให้ออกจากระบบ</button>' : "")) + "</div></td></tr>";
    }).join("") : "";
    var role = W3.admRole;
    var form = A ? '<div class="card" id="w3-aform"><h2>เพิ่มหรือแก้ผู้ดูแล</h2><p class="hint">ผู้ดูแลเข้าหลังบ้านด้วยบัญชี Google ของอีเมลนี้ · เพิ่มอีเมลเดิมซ้ำ = เปลี่ยนสิทธิ์ · บัญชีเจ้าของร้านและบัญชีของคุณเองแก้ในหน้านี้ไม่ได้</p><div class="grid">'
      + '<label>อีเมล Google ของผู้ดูแล<input type="email" id="w3a-mail" maxlength="120" autocomplete="off" spellcheck="false" aria-describedby="w3a-err"></label>'
      + '<label>สิทธิ์<select id="w3a-role">' + (role ? "" : '<option value="" selected>เลือกสิทธิ์</option>')
      + A.setRoles.map(function (r) {
        return '<option value="' + esc(r) + '"' + (r === role ? " selected" : "") + ">" + esc(roleTh(r)
          || r)
          + "</option>";
      }).join("") + '</select><small id="w3a-help">' + esc(roleHelp(role)) + "</small></label>"
      + '<fieldset class="w3-tabs full" id="w3a-tabs">' + admTabBoxes(role) + "</fieldset>"
      + '<label class="full">หมายเหตุ (ไม่บังคับ เช่น ชื่อหรือหน้าที่)<input type="text" id="w3a-note" maxlength="100"></label>'
      + '<label class="chk full"><input type="checkbox" id="w3a-test"> บัญชีทดสอบ (ใส่คำว่า บัญชีทดสอบ ในหมายเหตุ)</label></div>'
      + '<p class="w3-err" id="w3a-err" role="alert"></p><div class="tools"><button class="pri" type="button" data-sh="w3aset">บันทึกผู้ดูแล</button></div></div>'
      : "";
    return '<div class="card"><h2>ผู้ดูแลหลังบ้าน' + (A ? ' <span class="tag">' + A.list.length + " บัญชี</span>" : "")
      + ' <span class="tag no">เฉพาะเจ้าของร้าน</span></h2><p class="hint">สิทธิ์มี 4 แบบ: เจ้าของร้าน ผู้จัดการ พนักงาน ดูอย่างเดียว · หลังบ้านตรวจสิทธิ์ทุกครั้งที่กด'
      + (A ? " · ออกจากระบบเองเมื่อไม่ได้ใช้ " + esc(A.idleHours) + " ชั่วโมง หรือครบ " + esc(A.maxHours)
        + " ชั่วโมงหลังเข้า" : "")
      + '</p><div class="tools"><button class="sm" type="button" data-sh="w3aload">โหลดใหม่</button><button class="sm del" type="button" data-sh="w3aoutall">ให้ผู้ดูแลทุกคนออกจากระบบทุกเครื่อง</button></div>'
      + w3Busy(W3.admBusy) + (W3.admErr ? w3Err(W3.admErr) : "")
      + (A ? '<div class="tbl"><table><thead><tr><th>อีเมล</th><th>สิทธิ์</th><th>แท็บ</th><th>สถานะ</th><th>ที่มา</th><th></th></tr></thead><tbody>'
        + (rows || '<tr><td colspan="6">ยังไม่มีผู้ดูแล</td></tr>') + "</tbody></table></div>" : "")
      + "</div>" + form;
  }
  function admSave(btn) {
    var mail = $("w3a-mail"), e = mail.value.trim().toLowerCase(), role = $("w3a-role").value,
      box = Array.prototype.slice.call(document.querySelectorAll('#w3a-tabs input[name="w3a-tab"]')),
      on = box.filter(function (x) {
        return x.checked;
      }).map(function (x) {
        return x.value;
      });
    if (e.length > 120 || !ADM_MAIL.test(e)) return formErr("w3a-err", "อีเมลไม่ถูกต้อง", mail);
    if (e === tokWho().toLowerCase()) return formErr("w3a-err", "แก้สิทธิ์ของบัญชีตัวเองไม่ได้",
      mail);
    if (!role) return formErr("w3a-err", "เลือกสิทธิ์ก่อนบันทึก", $("w3a-role"));
    if (!on.length) return formErr("w3a-err", "เลือกแท็บอย่างน้อย 1 แท็บ", box[0] || null);
    formErr("w3a-err", "");
    var d = {
      email: e,
      role: role,
      note: $("w3a-note").value.trim().slice(0, 100),
      test: $("w3a-test").checked
    };
    if (on.length < box.length) d.tabs = on;
    btn.disabled = true;
    adm("adminAdminSet", d).then(function (r) {
      btn.disabled = false;
      admSetData(r || {});
      toast("บันทึกสิทธิ์ของ " + e + " แล้ว · มีผลตั้งแต่การกดครั้งถัดไปของบัญชีนั้น");
      render();
    }).catch(function (x) {
      btn.disabled = false;
      var m = (x && x.message) || "บันทึกไม่สำเร็จ";
      formErr("w3a-err", m, errField(m, ADM_ERR));
    });
  }
  function admEdit(email) {
    var x = W3.adm && W3.adm.list.filter(function (a) {
      return a.email === email;
    })[0];
    if (!x) return;
    // 11 Dec 2026 (wave 3 fix): closing an admin of the old settings (ADMIN_ROLES / ADMIN_EMAILS) writes a new row
    // with role viewer and the note ปิดสิทธิ์, so the earlier role is lost: the owner must choose a role again.
    // A closed row of this page keeps its role. The closing note is never offered as the new note.
    var shut = x.status === "ปิด", note = String(x.note || "").replace(/^บัญชีทดสอบ · ?/, "");
    if (shut && note === "ปิดสิทธิ์") note = "";
    W3.admRole = shut && x.role === "viewer" && note === "" && /ปิดสิทธิ์$/.test(String(x.note || ""))
      ? ""
      : W3.adm.setRoles.indexOf(x.role) >= 0 ? x.role : "staff";
    render();
    $("w3a-mail").value = x.email;
    $("w3a-note").value = note;
    $("w3a-test").checked = /^บัญชีทดสอบ/.test(String(x.note || ""));
    var want = x.tabs instanceof Array ? x.tabs : [];
    Array.prototype.forEach.call(document.querySelectorAll('#w3a-tabs input[name="w3a-tab"]'),
      function (b) {
        b.checked = !want.length || want.indexOf(b.value) >= 0;
      });
    var f = $("w3-aform");
    if (f && f.scrollIntoView) f.scrollIntoView({ block: "start" });
    $("w3a-mail").focus();
  }
  function admOff(email, btn) {
    if (!confirm("ปิดสิทธิ์ของ " + email + "? บัญชีนี้จะออกจากระบบทุกเครื่องและเข้าหลังบ้านไม่ได้จนกว่าจะเปิดสิทธิ์อีกครั้ง")) return;
    btn.disabled = true;
    adm("adminAdminSet", { email: email, remove: true }).then(function (r) {
      admSetData(r || {});
      toast("ปิดสิทธิ์ของ " + email + " แล้ว");
      render();
    }).catch(function (e) {
      btn.disabled = false;
      toast((e && e.message) || "ปิดสิทธิ์ไม่สำเร็จ");
    });
  }
  function admOut(email, btn) {
    if (!confirm(email ? "ให้ " + email + " ออกจากระบบทุกเครื่องตอนนี้? (เข้าใหม่ได้ด้วยบัญชี Google เดิม)"
      : "ให้ผู้ดูแลทุกคนออกจากระบบทุกเครื่องตอนนี้? คุณยังอยู่ในระบบต่อ ส่วนคนอื่นต้องเข้าใหม่")) return;
    btn.disabled = true;
    var keep = srvTabs();
    adm("adminSignOutAll", email ? { email: email } : {}).then(function (r) {
      btn.disabled = false;
      if (r && r.adminToken) tokSet(r.adminToken, tokWho(), tokRole(), keep || undefined); // the owner stays signed in
      toast(email ? email + " ออกจากระบบทุกเครื่องแล้ว" : "ผู้ดูแลทุกคนออกจากระบบทุกเครื่องแล้ว");
    }).catch(function (e) {
      btn.disabled = false;
      toast((e && e.message) || "ทำรายการไม่สำเร็จ");
    });
  }

  // activity log (owner only): the newest rows first; the filter only hides rows on this page
  var ACT_TH = {
    adminLogin: "เข้าหลังบ้าน",
    adminLogout: "ออกจากระบบ",
    adminOrder: "แก้คำสั่งซื้อ",
    adminSlipCheck: "ตรวจสลิป",
    adminShip: "บันทึกการส่งของ",
    adminReceipt: "เปิดใบเสร็จ",
    adminRequest: "แก้คำขอสั่งทำ",
    adminConsign: "แก้คำขอฝากขาย",
    adminCouponSet: "เพิ่มหรือปิดโค้ดส่วนลด",
    adminAdminSet: "แก้ผู้ดูแล",
    adminSignOutAll: "ให้ออกจากระบบทุกเครื่อง",
    adminDraftSave: "บันทึกร่างเว็บ",
    adminStatsCsv: "ส่งออกสถิติ",
    adminSeatClose: "ปิดที่นั่ง",
    adminPlanGrant: "เปิดที่นั่ง",
    adminRefundScan: "ตรวจการคืนเงิน",
    adminChatSend: "ตอบแชต"
  };
  function logLoad() {
    w3Load("log", "adminLog", { limit: W3.logN }, function (r) {
      W3.log = r.log instanceof Array ? r.log : [];
    });
  }
  function logRows() {
    var q = W3.logQ.toLowerCase(), list = (W3.log || []).filter(function (x) {
      return !q || [x.who, x.role, x.action, ACT_TH[x.action] || "", x.ref, x.result].join(" ").toLowerCase()
        .indexOf(q) >= 0;
    });
    return list.map(function (x) {
      return "<tr><td><small>" + esc(wh(x.at) || x.at) + "</small></td><td><small>" + esc(x.who) + "</small></td><td>"
        + esc(roleTh(x.role) || x.role || "-") + "</td><td>" + (ACT_TH[x.action] ? esc(ACT_TH[x.action])
          + "<br>"
          : "") + "<code>" + esc(x.action) + "</code></td><td><small>" + esc(x.ref || "") + "</small></td><td>"
        + esc(x.result || "") + "</td></tr>";
    }).join("") || '<tr><td colspan="6">ไม่มีรายการ</td></tr>';
  }
  function logTab() {
    return '<div class="card"><h2>บันทึกการใช้งานหลังบ้าน' + (W3.log ? ' <span class="tag">' + W3.log.length
      + " รายการ</span>" : "")
      + ' <span class="tag no">เฉพาะเจ้าของร้าน</span></h2><p class="hint">ทุกคำสั่งของผู้ดูแล ทั้งที่ทำได้และที่ถูกปฏิเสธ · ใหม่สุดอยู่บน</p><div class="chips" role="group" aria-label="จำนวนรายการ">'
      + [100, 200, 500].map(function (n) {
        return '<button class="sm" type="button" data-sh="w3lim" data-v="' + n + '" aria-pressed="'
          + (n === W3.logN)
          + '">ล่าสุด ' + n + "</button>";
      }).join("") + '<button class="sm" type="button" data-sh="w3lload">โหลดใหม่</button></div>'
      + '<label>กรองตามอีเมล คำสั่ง หรือเลขอ้างอิง<input type="text" id="w3-lq" maxlength="60" autocomplete="off" value="'
      + esc(W3.logQ) + '"></label>' + w3Busy(W3.logBusy) + (W3.logErr ? w3Err(W3.logErr) : "")
      + (W3.log ? '<div class="tbl"><table><thead><tr><th>เวลา</th><th>ผู้ดูแล</th><th>สิทธิ์</th><th>คำสั่ง</th><th>อ้างอิง</th><th>ผล</th></tr></thead><tbody id="w3-lbody">'
        + logRows() + "</tbody></table></div>" : "") + "</div>";
  }

  // the buttons of the wave 3 tabs (called from shopClick); true = handled
  function wave3Click(sh, b) {
    if (!/^w3/.test(sh)) return false;
    if (sh === "w3cq") {
      W3.custQ = (($("w3-cq") || {}).value || "").trim().slice(0, 60);
      W3.custOff = 0;
      custLoad();
    } else if (sh === "w3cload") {
      W3.cust = null;
      custLoad();
    } else if (sh === "w3cpg") {
      W3.custOff = Math.max(0, +b.dataset.v || 0);
      custLoad();
    } else if (sh === "w3kload") {
      W3.coup = null;
      coupLoad();
    } else if (sh === "w3kadd") coupAdd(b);
    else if (sh === "w3ktog") coupToggle(b);
    else if (sh === "w3aload") {
      W3.adm = null;
      admLoad();
    } else if (sh === "w3aset") admSave(b);
    else if (sh === "w3aedit") admEdit(b.dataset.id);
    else if (sh === "w3aoff") admOff(b.dataset.id, b);
    else if (sh === "w3aout1") admOut(b.dataset.id, b);
    else if (sh === "w3aoutall") admOut("", b);
    else if (sh === "w3lload") {
      W3.log = null;
      logLoad();
    } else if (sh === "w3lim") {
      W3.logN = [100, 200, 500].indexOf(+b.dataset.v) >= 0 ? +b.dataset.v : 200;
      W3.log = null;
      logLoad();
    }
    return true;
  }
  $("main").addEventListener("input", function (ev) {
    var el = ev.target;
    if (el.id === "w3-lq") {
      W3.logQ = el.value.slice(0, 60);
      var tb = $("w3-lbody");
      if (tb) tb.innerHTML = logRows();
    }
  });
  $("main").addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.id === "w3a-role") { // a new role: its own help line and the tick boxes of its tabs (all ticked)
      W3.admRole = el.value;
      var bx = $("w3a-tabs"), hp = $("w3a-help");
      if (bx) bx.innerHTML = admTabBoxes(el.value);
      if (hp) hp.textContent = roleHelp(el.value);
    }
  });
  $("main").addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && ev.target.id === "w3-cq") {
      ev.preventDefault();
      wave3Click("w3cq", ev.target);
    }
  });

  // ----- แท็บ -----
  var TABS = [
    ["cc", "ศูนย์บัญชาการ", ccTab],
    ["ov", "ภาพรวม", overview],
    ["stat", "สถิติ", statTab], // 11 Dec 2026 (wave 3): the tab body comes from page/admin-stats.js
    ["coup", "คูปอง", coupTab],
    ["adm", "ผู้ดูแล", admTab], // owner only
    ["log", "บันทึกการใช้งาน", logTab], // owner only
    ["shop", "ร้าน (คำสั่งซื้อ)", shopTab],
    ["chat", "แชตกับลูกค้า", chatTab],
    ["rep", "แจ้งปัญหาเอกสาร", reportTab],
    ["cust", "ลูกค้า", custTab],
    ["cons", "ฝากขาย", consignTab],
    ["req", "สั่งทำ", requestTab],
    ["pay", "ช่องทางชำระเงิน", payTab],
    ["bot", "ผู้ช่วย", botTab],
    ["soon", "รอเปิดตัว", soonTab],
    ["brand", "แบรนด์และลิงก์", function () {
      // 11 Dec 2026 (wave 3): Thai channels (links) and channels for visitors outside Thailand (linksEn)
      return objCard("links", "ลิงก์ช่องทาง (หน้าภาษาไทย)",
        "เว้นว่าง = ปุ่มบนเว็บขึ้นว่า “เร็ว ๆ นี้”")
        + objCard("linksEn", "ลิงก์ช่องทาง (หน้าภาษาอื่น)",
          "หน้าภาษาอังกฤษและภาษาอื่นใช้ลิงก์ชุดนี้ทั้งชุด · ช่องที่เว้นว่างจะไม่แสดงในหน้าเหล่านั้น")
        + objCard("brand",
          "แบรนด์") + objCard("site", "เว็บและสถิติ") + objCard("announce", "แถบประกาศ",
            "ใช้ตอนเปิดขาย เปิดรับงาน หรือปล่อยอัลบั้ม") + upCard("ปกตอน รูปสินค้า หรือรูปประกอบหน้าเว็บ · แล้วนำที่อยู่ไปใส่ในช่องรูปของรายการนั้น");
    }],
    ["ep", "ตอน", function () {
      return listCard("episodes", "ตอนทั้งหมด",
        "ปล่อยคลิปแล้วนำลิงก์มาใส่ที่นี่ ตอนที่ยังไม่มีลิงก์จะแสดงวันปล่อยแทน");
    }],
    ["free", "ของแจก", function () {
      return listCard("freebies", "เช็กลิสต์แจกฟรี",
        "เนื้อหาต้องมาจากบทของตอนนั้น · 1 ชุด = 1 แผ่น A4 (หน้า free.html พิมพ์หรือบันทึกเป็น PDF ได้) · คำสั่ง LINE ต้องตรงกับที่ตั้งไว้ในข้อความตอบกลับอัตโนมัติ");
    }],
    ["prod", "ของแนะนำ", function () {
      return '<div class="card"><h2>ข้อความเปิดเผยแอฟฟิลิเอต</h2><p class="hint">แสดงเหนือรายการของแนะนำและท้ายเว็บเสมอ</p><label class="full">ข้อความ<textarea data-p="disclosure">'
        + esc(S.disclosure) + "</textarea></label></div>" + listCard("products",
          "ของที่ใช้ในคลิป (ลิงก์แอฟฟิลิเอต)",
          "รายการที่ยังไม่ใส่ลิงก์จะไม่แสดงบนเว็บ · แนะนำเฉพาะของที่ใช้จริงหรือพูดถึงในคลิป · ใช้ร้านเดียวต่อหนึ่งหน้า");
    }],
    ["biz", "บริการ ร้าน เพลง", function () {
      return listCard("shop", "สินค้าของช่อง",
        "ใส่ลิงก์หน้าขายเมื่อพร้อม ป้ายจะเปลี่ยนเป็นเปิดขายเอง") + listCard("services", "บริการ")
        + listCard("music", "เพลง") + listCard("faq", "คำถามที่พบบ่อย");
    }],
    ["sheet", "ใบตรวจงาน", sheetTab],
    ["mem", "สมาชิกและชำระเงิน", function () {
      return objCard("member", "ระบบสมาชิก",
        "สมัครฟรีด้วยอีเมล · ข้อมูลสมาชิกอยู่ในไฟล์ชีตของบัญชี Google ร้าน ไม่อยู่ในเว็บนี้") + objCard("pay",
          // 7 Dec 2026 (SL-11): while slip payment is off, the card and its steps do not talk about slips
          slipOn() ? "รับชำระเงินด้วยการโอนและแนบสลิป" : "การรับชำระเงิน", slipOn()
          ? "ลูกค้าโอนตามยอด แนบรูปสลิปในหน้าสมาชิก ร้านตรวจยอดเข้าบัญชีจริงแล้วเปลี่ยนสถานะในไฟล์ชีต · ข้อมูลในช่องนี้แสดงต่อสาธารณะ ใส่เฉพาะที่ลูกค้าต้องใช้โอน"
          : "ตอนนี้ลูกค้าเห็น: " + esc(payNames().join(" · ") || "ยังไม่มี")
          + " · ช่องทางโอนแล้วแนบสลิปปิดอยู่ · ข้อมูลในช่องนี้แสดงต่อสาธารณะ")
        + (!slipOn() ? "" : '<div class="card"><h2>ขั้นตอนของร้าน</h2><ul class="chk"><li><span>1</span><span>ติดตั้งหลังบ้านตามไฟล์ รายได้\\หลังบ้านสมาชิก\\ติดตั้งหลังบ้านสมาชิก.md<small>ทำครั้งเดียว ใช้บัญชี Google ของร้าน</small></span></li><li><span>2</span><span>มีอีเมล “มีสลิปรอตรวจ” → เปิดแอปธนาคารดูว่ายอดเข้าจริง<small>อย่าเชื่อรูปสลิปอย่างเดียว</small></span></li><li><span>3</span><span>เปลี่ยนสถานะในแผ่น orders เป็น ชำระแล้ว<small>ลูกค้าได้อีเมลและดาวน์โหลดได้ทันที</small></span></li></ul></div>'
          + upCard("รูปคิวอาร์รับเงิน: บันทึกเป็น pay/qr.jpg แล้วพิมพ์ pay/qr.jpg ในช่อง รูปคิวอาร์รับเงิน ด้านบน"));
    }],
    ["ann", "ประกาศและคำตอบ", function () {
      return listCard("notices", "แถบประกาศบนเว็บ",
        "ข้อความแสดงบนทุกหน้า เช่น โปรโมชัน วันหยุด ระบบปิดปรับปรุง · ถ้าเว้นวันที่ จะแสดงจนกว่าจะลบ · ลบหรือแก้แล้วกดบันทึกขึ้นเว็บ")
        + listCard("botfaq", "คำตอบของผู้ช่วย",
          "ผู้ช่วยตอบจากรายการนี้ และจากคำถามในหน้าความรู้ · เพิ่มคำที่คนมักพิมพ์ เพื่อให้ระบบหาเจอ");
    }],
    ["kit", "ชุดโพสต์", kitTab],
    ["lnk", "ลิงก์และติดตามผล", linksTab]
  ];
  // 7 Dec 2026 (SL-11 / D13): the tabs in 6 groups. Row 1 = the groups, row 2 = the tabs of the open group.
  // Every tab button stays in #tabs (the tabs of other groups are hidden), so [data-tab] still finds each tab.
  // The command center is the owner's first screen. The paused media tabs sit in one folded group at the end.
  // The orange number = work that waits (a group shows the sum of its tabs).
  var TGRP = [
    ["home", "ภาพรวม", ["cc", "ov", "stat"]],
    ["sale", "ร้านและคำสั่งซื้อ", ["shop", "coup", "req", "cons", "soon"]],
    ["care", "ลูกค้าและสมาชิก", ["cust", "chat", "rep", "bot"]],
    ["web", "เนื้อหาเว็บ", ["sheet", "brand", "ann", "lnk"]],
    ["sys", "ระบบ", ["pay", "mem", "adm", "log"]],
    ["media", "งานสื่อ (พักไว้)", ["ep", "free", "prod", "biz", "kit"], 1]
  ];
  var tab = "", grpLast = {}, grpWired = false, SHOPTABS = ["ov", "shop", "chat", "rep", "cust",
    "cons", "req",
    "pay", "bot", "soon"];
  function grpOf(id) {
    for (var i = 0; i < TGRP.length; i++) if (TGRP[i][2].indexOf(id) >= 0) return TGRP[i];
    return TGRP[0];
  }
  // the first screen: the command center for a signed-in owner, else ภาพรวม (no command center call in the demo)
  // 11 Dec 2026 (wave 3): a login limited to some tabs opens its first tab ("" = no tab at all)
  function tabHome() {
    var ids = tabList().map(function (t) {
      return t[0];
    }), want = isOwner() && tokGet() ? "cc" : "ov";
    return ids.indexOf(want) >= 0 ? want : ids[0] || "";
  }
  // the tabs this login may open, in group order
  function tabList() {
    var own = isOwner(), all = {}, out = [];
    // 11 Dec 2026 (wave 3): also the tabs the back end opened for this login (tabOk)
    TABS.forEach(function (t) {
      all[t[0]] = t;
    });
    TGRP.forEach(function (g) {
      g[2].forEach(function (id) {
        if (all[id] && tabOk(id, own)) out.push(all[id]);
      });
    });
    return out;
  }
  function badge(id) {
    var n = badgeN(id);
    return n ? "<i>" + n + "</i>" : "";
  }
  function badgeN(id) {
    if (id === "cc") return isOwner() ? ccCount() : 0;
    if (!SHOP) return 0;
    var n = id === "shop" ? SHOP.kpi.check || 0 : id === "chat" ? SHOP.kpi.asksOpen || 0 : id === "rep"
      ? (SHOP.kpi.reportsOpen || 0) + (SHOP.kpi.fixesOpen || 0) : id === "cons"
      ? (SHOP.consigns
        || []).filter(function (c) {
          return c.status === "ใหม่";
        }).length : id === "req" ? (SHOP.requests || []).filter(function (c) {
          return c.status === "ใหม่";
        }).length : id === "bot" ? (SHOP.bot || []).filter(function (c) {
          return c.status === "ใหม่";
        }).length : 0;
    return n || 0;
  }
  // the group bar: in admin.html; made here when a page has only #tabs (the _dev copy of the page)
  function grpBar() {
    var b = $("grps"), t = $("tabs");
    if (!b) {
      b = document.createElement("div");
      b.className = "tabs grps";
      b.id = "grps";
      b.setAttribute("role", "tablist");
      b.setAttribute("aria-label", "หมวดของหลังบ้าน");
      t.parentNode.insertBefore(b, t);
    }
    if (!grpWired) {
      grpWired = true;
      b.addEventListener("click", function (ev) {
        var x = ev.target.closest("[data-grp]");
        if (x) grpOpen(x.dataset.grp, false);
      });
      b.addEventListener("keydown", navKey);
      t.addEventListener("keydown", navKey);
    }
    return b;
  }
  // open a group: the tab used last in it, else its first tab this login may open
  function grpOpen(id, focus) {
    var ids = tabList().map(function (t) {
      return t[0];
    }), g = TGRP.filter(function (x) {
      return x[0] === id;
    })[0];
    if (!g) return;
    var pick = grpLast[id] && ids.indexOf(grpLast[id]) >= 0 ? grpLast[id] : g[2].filter(function (x) {
      return ids.indexOf(x) >= 0;
    })[0];
    if (!pick) return;
    tab = pick;
    render();
    window.scrollTo(0, 0);
    var f = $(focus ? "g-" + id : "");
    if (f) f.focus();
  }
  // arrow keys, Home and End move along one tab row and open the tab (WAI-ARIA tabs, automatic activation)
  function navKey(ev) {
    var k = ev.key, row = ev.currentTarget, cur = ev.target.closest("[role=tab]");
    if (!cur || ["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(k) < 0) return;
    var all = Array.prototype.filter.call(row.querySelectorAll("[role=tab]"), function (b) {
      return !b.hidden;
    }), i = all.indexOf(cur), n = all.length;
    if (!n) return;
    ev.preventDefault();
    var j = k === "Home" ? 0 : k === "End" ? n - 1 : (i + (k === "ArrowRight" ? 1 : -1) + n) % n, nx = all[j];
    if (nx.dataset.grp) grpOpen(nx.dataset.grp, true);
    else {
      tab = nx.dataset.tab;
      render();
      var f = $("t-" + tab);
      if (f) f.focus();
    }
  }
  // draw the group row and the tab row (no panel); also called when to-do counts arrive
  function navDraw() {
    if (gated()) return;
    // 11 Dec 2026 (SL2 review): keep the keyboard focus on the same group or tab button when the rows are drawn again
    var tabs = tabList(), gb = grpBar(), g0 = grpOf(tab)[0], ae = document.activeElement;
    var fid = ae && ae.closest && ae.closest("#grps, #tabs") ? ae.id || "" : "";
    gb.innerHTML = TGRP.filter(function (g) {
      return tabs.some(function (t) {
        return g[2].indexOf(t[0]) >= 0;
      });
    }).map(function (g) {
      var on = g[0] === g0, n = 0;
      g[2].forEach(function (id) {
        n += badgeN(id);
      });
      return '<button type="button" role="tab" id="g-' + g[0] + '" data-grp="' + g[0] + '" aria-selected="'
        + on
        + '" aria-controls="tabs" tabindex="' + (on ? 0 : -1) + '"' + (g[3] ? ' class="fold" data-fold="1" title="งานที่พักไว้ ยังเปิดดูและแก้ได้"' : "")
        + ">" + esc(g[1]) + (n ? "<i>" + n + "</i>" : "") + "</button>";
    }).join("");
    $("tabs").setAttribute("aria-labelledby", "g-" + g0);
    $("tabs").innerHTML = tabs.map(function (t) {
      var on = t[0] === tab;
      return '<button type="button" role="tab" id="t-' + t[0] + '" data-tab="' + t[0] + '" aria-selected="'
        + on
        + '" aria-controls="main" tabindex="' + (on ? 0 : -1) + '"' + (grpOf(t[0])[0] === g0 ? "" : " hidden")
        + ">"
        + esc(t[1]) + badge(t[0]) + "</button>";
    }).join("");
    var m = $("main");
    m.setAttribute("role", "tabpanel");
    m.setAttribute("aria-labelledby", "t-" + tab);
    if (/^[gt]-/.test(fid) && $(fid) && document.activeElement !== $(fid)) $(fid).focus();
  }
  function render() {
    var g = gated(), on1 = !!tokGet();
    $("tabs").parentNode.hidden = g;
    ["b-prev", "b-imp", "b-reset", "b-save", "state"].forEach(function (id) {
      $(id).hidden = g;
    });
    $("b-pub").hidden = g || GH.on !== true;
    $("b-go").hidden = g || GH.on !== true;
    $("b-back").hidden = g || GH.on !== true || !(DR && DR.prev);
    $("b-out").hidden = !on1;
    $("who").hidden = !on1;
    $("who").textContent = on1 ? tokWho() + (roleTh(tokRole()) ? " · " + roleTh(tokRole()) : "") : "";
    $("b-save").className = GH.on === true ? "dark" : "pri";
    if (g) {
      $("main").removeAttribute("role");
      $("main").removeAttribute("aria-labelledby");
      $("main").innerHTML = loginCard();
      gDraw();
      var k0 = $("ak");
      if (k0 && !loginBusy) k0.focus();
      return;
    }
    // 6 Dec 2026 (OWN-15): a non-owner never sees the command center tab (the back end refuses its actions anyway)
    var tabs = tabList();
    if (!tabs.some(function (t) {
      return t[0] === tab;
    })) tab = tabHome();
    if (!tab) { // 11 Dec 2026 (wave 3): the back end opened no tab of this page for this login
      navDraw();
      $("main").innerHTML = '<div class="card"><h2>ยังไม่มีแท็บที่เปิดให้บัญชีนี้</h2><p class="hint">ติดต่อเจ้าของร้านเพื่อเปิดแท็บที่ต้องใช้ แล้วออกจากระบบและเข้าใหม่</p></div>';
      touch();
      return;
    }
    grpLast[grpOf(tab)[0]] = tab;
    navDraw();
    $("main").innerHTML = tabs.filter(function (t) {
      return t[0] === tab;
    })[0][2]();
    w3After(); // 11 Dec 2026 (wave 3): statistics mount and first loads of the new tabs
    drawUtm();
    touch();
    // 7 Dec 2026 (SL-11): on the command center the shop summary loads too, for the to-do counts on the groups
    if ((SHOPTABS.indexOf(tab) >= 0 || tab === "cc") && !SHOP && !shopBusy && !shopErr && BB() && (BB().demo
      || tokGet())) shopLoad();
    var on = $("tabs").querySelector("[aria-selected=true]");
    if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest", inline: "center" });
    if (tab === "chat" && SHOP) { // แชต: เลื่อนไปข้อความล่าสุด แล้วดึงข้อความใหม่
      crDraw(true);
      crLoad();
    } else clearTimeout(crTimer);
  }
  $("tabs").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-tab]");
    if (b) {
      tab = b.dataset.tab;
      render();
      window.scrollTo(0, 0);
    }
  });

  // ----- การแก้ไข -----
  $("main").addEventListener("input", function (ev) {
    var el = ev.target, p = el.dataset.p;
    if (el.id && el.id.indexOf("u-") === 0) {
      drawUtm();
      return;
    }
    if (el.id === "cq") {
      custQ = el.value;
      clearTimeout(window.__cq);
      window.__cq = setTimeout(function () {
        render();
        var s = $("cq");
        if (s) {
          s.focus();
          s.setSelectionRange(s.value.length, s.value.length);
        }
      }, 350);
      return;
    }
    if (el.id === "shq") {
      shopQ = el.value;
      clearTimeout(window.__shq);
      window.__shq = setTimeout(function () {
        render();
        var s = $("shq");
        if (s) {
          s.focus();
          s.setSelectionRange(s.value.length, s.value.length);
        }
      }, 350);
      return;
    }
    if (el.id === "ak") return;
    if (!p) return;
    var v = el.dataset.t === "bool" ? el.checked : el.dataset.t === "lines" ? el.value.split("\n").map(function (x) {
      return x.trim();
    }).filter(Boolean) : el.value.trim();
    set(S, p, v);
    if (el.dataset.t === "url") el.classList.toggle("bad", !!v && !ok(v));
    touch();
    if (p.indexOf("posts.") === 0) {
      var o = $("kit-out");
      if (o) o.innerHTML = kit();
    }
  });
  $("main").addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.id === "csort") {
      custSort = el.value;
      render();
      return;
    }
    if (el.id === "kit-ep") {
      kitEp = el.value;
      render();
    } else if (el.id === "kit-ver") {
      kitVer = el.value;
      render();
    }
    else if (el.dataset.re) {
      var o = $("kit-out");
      if (o) o.innerHTML = kit();
    }
  });
  $("main").addEventListener("toggle", function (ev) {
    var d = ev.target;
    if (d.dataset && d.dataset.list && d.open) openAt[d.dataset.list] = +d.dataset.i;
  }, true);
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () {
      toast("คัดลอกแล้ว");
    }, function () {
      toast("คัดลอกไม่สำเร็จ ให้เลือกข้อความแล้วกด Ctrl+C");
    });
    else toast("เลือกข้อความแล้วกด Ctrl+C");
  }
  $("main").addEventListener("click", function (ev) {
    var go = ev.target.closest("[data-go]");
    if (go) {
      tab = go.dataset.go;
      render();
      window.scrollTo(0, 0);
      return;
    }
    var stb = ev.target.closest("[data-st]");
    if (stb) {
      stClick(stb.dataset.st);
      return;
    }
    var sb = ev.target.closest("[data-sh]");
    if (sb) {
      shopClick(sb);
      return;
    }
    var b = ev.target.closest("[data-act]");
    if (!b) return;
    var act = b.dataset.act, key = b.dataset.list, i = +b.dataset.i, A = key ? S[key] : null;
    if (act === "copy") {
      copy(b.closest(".kit").querySelector("textarea").value);
      return;
    }
    if (act === "copyutm") {
      var v = $("u-out").value;
      if (v) copy(v);
      else toast("ใส่ลิงก์ปลายทางก่อน");
      return;
    }
    if (act === "add") {
      A.push(LIST[key].blank());
      openAt[key] = A.length - 1;
    }
    else if (act === "del") {
      if (!confirm("ลบ “" + LIST[key].label(A[i]) + "” ?")) return;
      A.splice(i, 1);
      openAt[key] = -1;
    }
    else if (act === "up" && i > 0) {
      A.splice(i - 1, 0, A.splice(i, 1)[0]);
      openAt[key] = i - 1;
    }
    else if (act === "down" && i < A.length - 1) {
      A.splice(i + 1, 0, A.splice(i, 1)[0]);
      openAt[key] = i + 1;
    }
    render();
  });

  // ----- บันทึก นำเข้า ดูตัวอย่าง -----
  // never drop a part of the data: sections or fields that exist in the loaded data.js but not in the edited copy are put back before saving
  function keepAll(dst, src) {
    if (!src || typeof src !== "object" || Array.isArray(src)) return;
    Object.keys(src).forEach(function (k) {
      if (!(k in dst)) dst[k] = JSON.parse(JSON.stringify(src[k]));
      else if (dst[k] && typeof dst[k] === "object" && !Array.isArray(dst[k])) keepAll(dst[k], src[k]);
    });
  }
  function fileText() {
    keepAll(S, window.SITE || {});
    S.version = new Date().toISOString().slice(0, 10);
    return "window.SITE = " + JSON.stringify(S, null, 2) + ";\n";
  }
  function saved() {
    ORIG = JSON.stringify(S);
    BASE = hashOf(ORIG);
    touch();
  }
  $("b-save").addEventListener("click", function () {
    var text = fileText();
    if (window.showSaveFilePicker) {
      window.showSaveFilePicker({
        suggestedName: "data.js",
        types: [{ description: "data.js", accept: { "text/javascript": [".js"] } }]
      }).then(function (h) {
        return h.createWritable().then(function (w) {
          return w.write(text).then(function () {
            return w.close();
          });
        });
      }).then(function () {
        saved();
        toast("บันทึกแล้ว อย่าลืมอัปโหลดขึ้นโฮสต์");
      }).catch(function (e) {
        if (e && e.name !== "AbortError") dl(text);
      });
    } else dl(text);
  });
  function dl(text) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    saved();
    toast("ดาวน์โหลด data.js แล้ว นำไปวางทับไฟล์เดิมในโฟลเดอร์ เว็บ");
  }
  // 21 Nov 2026 (R3): the preview tab gets a copy of this tab's admin pass (sessionStorage) and asks the back end for the saved draft
  $("b-prev").addEventListener("click", function () {
    touch();
    try {
      sessionStorage.removeItem("build_pv_site");
    } catch (e) {}
      if (dirty && tokGet()) toast("ตัวอย่างแสดงร่างที่บันทึกแล้ว · กด บันทึกร่าง ก่อนเพื่อดูสิ่งที่เพิ่งแก้");
    window.open("index.html?preview=1", "_blank");
  });
  $("b-imp").addEventListener("click", function () {
    $("file").click();
  });
  $("file").addEventListener("change", function () {
    var f = this.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var t = String(r.result).replace(/^﻿/, "").trim().replace(/^window\.SITE\s*=\s*/, "").replace(/;\s*$/,
          "");
        var o = JSON.parse(t);
        if (!o || !Array.isArray(o.episodes)) throw 0;
        S = o;
        shape();
        render();
        toast("นำเข้าแล้ว ตรวจแล้วกดบันทึก");
      } catch (e) {
        toast("ไฟล์นี้ไม่ใช่ data.js ของเว็บ");
      }
    };
    r.readAsText(f, "utf-8");
    this.value = "";
  });
  $("b-reset").addEventListener("click", function () {
    if (!dirty || confirm("ทิ้งทุกอย่างที่แก้ แล้วกลับไปใช้ฉบับที่บันทึกล่าสุด (ร่าง หรือ data.js) ?")) {
      S = JSON.parse(SAVED);
      shape();
      try {
        localStorage.removeItem(KEY);
      } catch (e) {} render();
    }
  });
  window.addEventListener("beforeunload", function (ev) {
    if (dirty) {
      ev.preventDefault();
      ev.returnValue = "";
    }
  });
  // 21 Nov 2026 (R3): save = the draft on the back end (customers do not see it) · publish = live, the old live copy is kept for one-step restore
  function busy(btn, on, label) {
    btn.disabled = on;
    btn.textContent = label;
  }
  $("b-pub").addEventListener("click", function () {
    var btn = this;
    if (btn.disabled) return;
    if (!GH.sha) {
      toast("กำลังโหลดข้อมูลล่าสุดจากเว็บ ลองกดอีกครั้ง");
      siteLoad(true);
      return;
    }
    if (!dirty && !confirm("ไม่มีการแก้ใหม่ บันทึกร่างซ้ำหรือไม่?")) return;
    busy(btn, true, "กำลังบันทึก…");
    adm("adminDraftSave", { text: fileText(), sha: GH.sha }).then(function (r) {
      SAVED = JSON.stringify(S);
      DR = DR || {};
      DR.draft = { at: r.at, who: tokWho(), base: r.base, size: r.size, pubAt: "" };
      busy(btn, false, "บันทึกร่าง");
      touch();
      render();
      bar("บันทึกร่างแล้ว " + new Date().toLocaleTimeString("th-TH") + " · ลูกค้ายังเห็นฉบับเดิม · กด ดูตัวอย่าง หรือ เผยแพร่",
        false);
    }).catch(function (e) {
      busy(btn, false, "บันทึกร่าง");
      bar(e.message || "บันทึกไม่สำเร็จ", true);
    });
  });
  $("b-go").addEventListener("click", function () {
    var btn = this, d = DR && DR.draft;
    if (btn.disabled) return;
    if (dirty) return toast("มีการแก้ที่ยังไม่บันทึก · กด บันทึกร่าง ก่อนเผยแพร่");
    if (!d) return toast("ยังไม่มีร่าง · กด บันทึกร่าง ก่อน");
    if (!pending() && !confirm("ร่างนี้เผยแพร่ไปแล้ว เผยแพร่ซ้ำหรือไม่?")) return;
    if (!confirm("เผยแพร่ร่างขึ้นเว็บจริง?\n\nร่างบันทึก " + wh(d.at) + " โดย " + (d.who || "") + "\nลูกค้าเห็นภายในราว 1–2 นาที\nฉบับที่อยู่บนเว็บตอนนี้ถูกเก็บไว้ กด ย้อนกลับ ได้")) return;
    if (!confirm("ยืนยันอีกครั้ง: เผยแพร่ตอนนี้")) return;
    busy(btn, true, "กำลังเผยแพร่…");
    adm("adminPublish", { confirm: "PUBLISH" }).then(function (r) {
      GH.sha = r.sha;
      window.SITE = JSON.parse(JSON.stringify(S));
      ORIG = JSON.stringify(window.SITE);
      SAVED = ORIG;
      BASE = hashOf(ORIG);
      busy(btn, false, "เผยแพร่");
      bar("เผยแพร่แล้ว " + new Date().toLocaleTimeString("th-TH") + " · หน้าเว็บอัปเดตภายในราว 1–2 นาที · ถ้าพบปัญหา กด ย้อนกลับ",
        false);
      draftLoad();
    }).catch(function (e) {
      busy(btn, false, "เผยแพร่");
      bar(e.message || "เผยแพร่ไม่สำเร็จ", true);
    });
  });
  $("b-back").addEventListener("click", function () {
    var btn = this, p = DR && DR.prev;
    if (btn.disabled || !p) return;
    if (dirty) return toast("มีการแก้ที่ยังไม่บันทึก · บันทึกร่างหรือทิ้งที่แก้ก่อน");
    if (!confirm("ย้อนกลับ data.js บนเว็บเป็น" + (p.kind === "restore" ? "ฉบับก่อนย้อนกลับ" : "ฉบับก่อนเผยแพร่")
      + " (เก็บ " + wh(p.at) + ")?\n\nลูกค้าเห็นภายในราว 1–2 นาที\nกด ย้อนกลับ อีกครั้งจะกลับมาฉบับปัจจุบัน · ร่างไม่หาย")) return;
    busy(btn, true, "กำลังย้อนกลับ…");
    adm("adminRestore", { confirm: "RESTORE" }).then(function () {
      busy(btn, false, "ย้อนกลับ");
      bar("ย้อนกลับแล้ว " + new Date().toLocaleTimeString("th-TH") + " · หน้าเว็บอัปเดตภายในราว 1–2 นาที",
        false);
      siteLoad(true);
    }).catch(function (e) {
      busy(btn, false, "ย้อนกลับ");
      bar(e.message || "ย้อนกลับไม่สำเร็จ", true);
    });
  });
  $("b-out").addEventListener("click", function () {
    if (dirty && !confirm("ยังมีการแก้ที่ยังไม่บันทึกขึ้นเว็บ (ร่างยังเก็บในเครื่องนี้) ออกจากระบบหรือไม่?")) return;
    if (ccDirty() && !confirm("มีคำตอบหรือโน้ตในศูนย์บัญชาการที่ยังไม่กดบันทึก ข้อความนี้จะหาย ออกจากระบบหรือไม่?")) return;
    var t = tokGet();
    if (t && BB()) BB().callAdmin("adminLogout", { adminToken: t }, "").catch(function () {});
    tokSet("");
    SHOP = null;
    shopErr = "";
    refundNote = []; // 7 Dec 2026 (SL-12): the next person on this tab must not see the last refund result
    ccReset(); // 6 Dec 2026 (OWN-15): clear the command center data and typed drafts
    w3Reset();
    GH = { sha: "", on: null, at: "", err: "" };
    loginErr = "";
    var pb = $("pubbar");
    if (pb) pb.remove();
    render();
    toast("ออกจากระบบแล้ว");
  });
  $("main").addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && ev.target.id === "ak") {
      ev.preventDefault();
      doLogin({ adminKey: ev.target.value });
    }
  });
  render();
  if (tokGet() || (BB() && BB().demo)) siteLoad(false);
  if (staleNote) {
    var bn = document.createElement("div");
    bn.id = "stale-note";
    bn.setAttribute("role", "status");
    bn.style.cssText = "background:#fff3cd;color:#664d03;border-bottom:1px solid #e6c56f;padding:10px 16px;font-size:14px";
    bn.textContent = staleNote;
    document.body.insertBefore(bn, document.body.firstChild);
  }
})();
