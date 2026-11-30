/* find.js (30 Nov 2026): search words. It understands the words people use and common spelling mistakes, and it finds the
   knowledge topics that match. Used by sheets.html and the knowledge pages. Nothing is stored or sent. */
(function () {
  "use strict";
  var B = window.BUILD = window.BUILD || {}, esc = window.escHtml;
  // [pattern of the spellings, the one spelling used to compare]
  var SAME = [[/ขอ?อ[ณน]ุญาต?ิ?/g, "ขออนุญาต"], [/อ[ณน]ุญาต?ิ?/g, "อนุญาต"], [/โซล(?:่าร์|าร์|่าห์|่า)(?:เซลล์|เซล)?/g,
    "โซลาร์"],
    [/ลิ(?:ฟท์|ฟท|ฟ)(?!ต)/g, "ลิฟต์"], [/เบร(?:คเกอร์|กเกอร์|กเก้อ|คเก้อ)/g, "เบรกเกอร์"], [/กระเบื่อง/g,
      "กระเบื้อง"],
    [/อลูมิเน(?:ียม|ี่ยม|ี้ยม)/g, "อะลูมิเนียม"], [/แอร(?!์)/g, "แอร์"], [/คอนกรีท/g, "คอนกรีต"], [/น็อต|น้อต|นัต/g,
      "นอต"],
    [/ระยะล่น/g, "ระยะร่น"], [/ที่จอดรด/g, "ที่จอดรถ"], [/ทาวน์?(?:เฮ้าส์|เฮาส์|โฮม)/g, "ทาวน์โฮม"],
    [/ออฟฟิต|อ็อฟฟิศ/g, "ออฟฟิศ"],
    [/เมทัลชีท|เมทัลชี้ท/g, "เมทัลชีต"]];
  // extra words of each sheet: what people call the work or the problem
  var WORDS = {
    "F-01A": "เข็มตอก ตอกเข็ม เสาเข็ม",
    "F-01B": "เข็มเจาะ เจาะเข็ม เสาเข็ม",
    "F-02": "ฟุตติ้ง ฐานราก ตอม่อ คานคอดิน บ้านทรุด",
    "F-03": "ผูกเหล็ก เหล็กเส้น เหล็กข้ออ้อย ระยะหุ้ม",
    "F-04": "แบบหล่อ ไม้แบบ ค้ำยัน ถอดแบบ",
    "F-05": "เทปูน เทคอนกรีต คอนกรีต บ่ม ปูนแตก พื้นร้าว",
    "F-06": "ก่ออิฐ ฉาบปูน อิฐมวลเบา ผนังร้าว ปูนฉาบแตก",
    "F-07": "หลังคารั่ว มุงหลังคา เมทัลชีต กระเบื้องหลังคา",
    "F-08": "กันซึม รั่วซึม น้ำรั่ว ห้องน้ำรั่ว ดาดฟ้ารั่ว",
    "F-09": "กระเบื้อง ปูกระเบื้อง กระเบื้องโก่ง กระเบื้องร่อน",
    "F-10": "ไฟฟ้า เดินสายไฟ ปลั๊ก เบรกเกอร์ ไฟรั่ว สายดิน ไฟช็อต",
    "F-11": "ประปา ท่อน้ำ ท่อตัน ส้วม สุขภัณฑ์ น้ำไม่ไหล",
    "F-12": "แอร์ ล้างแอร์ ติดแอร์ น้ำยาแอร์",
    "F-13": "ฝ้า ยิปซัม ผนังเบา ฝ้าร้าว",
    "F-14": "ทาสี สีลอก สีร่อน สีพอง",
    "F-15": "ประตู หน้าต่าง อะลูมิเนียม กระจก น้ำเข้าขอบหน้าต่าง",
    "F-16": "โซลาร์ แผงโซลาร์ ติดโซลาร์ solar",
    "F-17": "ชาร์จรถ รถไฟฟ้า ev charger เครื่องชาร์จ",
    "F-18": "ตรวจบ้าน รับบ้าน โอนบ้าน ตรวจคอนโด ตรวจรับ ดีเฟค defect",
    "F-19": "โครงเหล็ก เหล็กรูปพรรณ โกดัง",
    "F-20": "เชื่อมเหล็ก รอยเชื่อม นอต โบลต์",
    "F-21": "เครื่องจักร แท่นเครื่อง โรงงาน",
    "F-22": "นั่งร้าน ค้ำยัน",
    "F-23": "รายการคำนวณ แบบโครงสร้าง ตรวจแบบ",
    "F-24": "ป้าย ป้ายโฆษณา เสาป้าย",
    "T-01": "ค่ายุบตัว สลัมป์ ลูกปูน ปูนผสมเสร็จ",
    "T-02": "กำลังอัด ลูกปูน ผลทดสอบ",
    "T-03": "ทดสอบเหล็ก เก็บตัวอย่างเหล็ก",
    "T-04": "ทะเบียนตัวอย่าง ผลทดสอบ"
  };
  B.findNorm = function (s) {
    s = String(s || "").toLowerCase().replace(/[\s\-_.,?!()"'“”]/g, "");
    SAME.forEach(function (r) {
      s = s.replace(r[0], r[1]);
    });
    return s;
  };
  B.findSheet = function (x, term) { // true when a sheet matches the words
    var t = B.findNorm(term);
    if (!t) return true;
    if ([x.id, x.title, x.titleEn, x.group, x.sum, WORDS[x.id]].some(function (v) {
      return B.findNorm(v).indexOf(t) >= 0;
    })) return true;
    return String(WORDS[x.id] || "").split(" ").some(function (w) { // a long question that holds a word of the sheet
      w = B.findNorm(w);
      return w.length > 3 && t.indexOf(w) >= 0;
    });
  };
  function points(k, t) { // how well a topic matches: 0 = no match
    var n = 0, title = B.findNorm(k.title), all = title + B.findNorm(k.tags);
    if (title.indexOf(t) >= 0) n += 50;
    else if (all.indexOf(t) >= 0) n += 30;
    (k.faq || []).forEach(function (f) {
      var q = B.findNorm(f[0]);
      if (q.indexOf(t) >= 0 || (q.length > 6 && t.indexOf(q) >= 0)) n += 40;
    });
    String(k.tags || "").split(/\s+/).forEach(function (w) {
      w = B.findNorm(w);
      if (w.length > 2 && t.indexOf(w) >= 0) n += 4 + w.length;
    });
    return n;
  }
  B.findTopics = function (term, max) { // the knowledge topics that match, best first
    var t = B.findNorm(term);
    if (t.length < 2) return [];
    return (window.K_INDEX || []).map(function (k) {
      return { k: k, n: points(k, t) };
    }).filter(function (x) {
      return x.n > 7;
    }).sort(function (a, b) {
      return b.n - a.n;
    }).slice(0, max || 3).map(function (x) {
      return x.k;
    });
  };
  B.findLoad = function (done) { // the list of topics, loaded at the first search only
    if (window.K_INDEX) return done();
    var s = document.createElement("script");
    s.src = "knowledge-index.js";
    s.onload = s.onerror = done;
    document.head.appendChild(s);
  };
  B.findBox = function (term) { // the box of matching topics
    var list = B.findTopics(term, 3);
    return list.length ? '<b>ความรู้ที่ตรงกับคำนี้</b><ul>' + list.map(function (k) {
      return '<li><a href="k-' + esc(k.id) + '.html">' + esc(k.title) + "</a><span>" + esc(k.short)
        + "</span></li>";
    }).join("") + "</ul>" : "";
  };
})();
