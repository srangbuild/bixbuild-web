/*! (c) 2026 BIXBUILD - bixbuild.com - All rights reserved. No copying, scraping, redistribution, model training or reuse in another product or data set without written permission. BTH-OWN-2026 */
/* page/jobpics.js - made by tools_v10\gen_job_pics.ps1 (7 Dec 2026, SL-01 SL-02 / D9 option C). Do not edit: change the script and run it again.
   The one map of the job pictures: every check sheet (sheet), the audience packs (pack) and the home shop cards (shop, by the page field),
   with the alt text of each picture. Read by page/sheets.js, page/index.js, page/product.js and page/guide.js.
   11 Dec 2026 (SL2 review): strip() is the one copy of the strip logic (before, sheets.js and index.js each had their own). */
window.BUILD_JOBPIC = {
  dir: "img/ui/",
  alt: {
    "job-pile-driven": "ภาพงานตอกเสาเข็ม",
    "job-pile-bored": "ภาพงานเจาะเสาเข็ม",
    "job-footing": "ภาพงานฐานรากและคานคอดิน",
    "job-rebar": "ภาพงานเหล็กเสริม",
    "job-formwork": "ภาพงานไม้แบบและค้ำยัน",
    "job-concrete": "ภาพงานเทคอนกรีต",
    "job-masonry": "ภาพงานก่ออิฐฉาบปูน",
    "job-roof": "ภาพงานหลังคา",
    "job-waterproof": "ภาพงานกันซึม",
    "job-tile": "ภาพงานปูกระเบื้อง",
    "job-electric": "ภาพงานไฟฟ้าในบ้าน",
    "job-plumbing": "ภาพงานประปาและสุขาภิบาล",
    "job-aircon": "ภาพงานติดตั้งแอร์",
    "job-ceiling": "ภาพงานฝ้าเพดานและผนังเบา",
    "job-paint": "ภาพงานทาสี",
    "job-window": "ภาพงานประตูหน้าต่าง",
    "job-solar": "ภาพงานโซลาร์รูฟท็อป",
    "job-ev": "ภาพงานเครื่องชาร์จรถไฟฟ้า",
    "job-handover": "ภาพงานตรวจรับบ้าน",
    "job-steel": "ภาพงานโครงสร้างเหล็ก",
    "job-weld": "ภาพงานเชื่อมและสลักเกลียว",
    "job-machine": "ภาพงานฐานรากเครื่องจักร",
    "job-scaffold": "ภาพงานนั่งร้าน",
    "job-drawing": "ภาพงานตรวจแบบและรายการคำนวณ",
    "job-sign": "ภาพงานป้ายและโครงสร้างรับป้าย",
    "job-slump": "ภาพงานรับคอนกรีตและวัดค่ายุบตัว",
    "job-test": "ภาพงานทดสอบกำลังอัดคอนกรีต",
    "job-sample": "ภาพงานเก็บตัวอย่างเหล็กเสริม",
    "job-register": "ภาพทะเบียนตัวอย่างและผลทดสอบ",
    "job-newhouse": "ภาพงานสร้างบ้านใหม่",
    "job-renovate": "ภาพงานต่อเติมบ้าน",
    "job-condo": "ภาพงานตกแต่งห้องชุด",
    "job-building": "ภาพงานอาคารพาณิชย์",
    "job-factory": "ภาพงานโรงงานและโกดัง",
    "shop-single": "ภาพเลือกซื้อทีละใบ",
    "shop-pack": "ภาพแพ็กเกจตามงาน",
    "shop-yearly": "ภาพแผนรายปี"
  },
  sheet: {
    "F-01A": "job-pile-driven",
    "F-01B": "job-pile-bored",
    "F-02": "job-footing",
    "F-03": "job-rebar",
    "F-04": "job-formwork",
    "F-05": "job-concrete",
    "F-06": "job-masonry",
    "F-07": "job-roof",
    "F-08": "job-waterproof",
    "F-09": "job-tile",
    "F-10": "job-electric",
    "F-11": "job-plumbing",
    "F-12": "job-aircon",
    "F-13": "job-ceiling",
    "F-14": "job-paint",
    "F-15": "job-window",
    "F-16": "job-solar",
    "F-17": "job-ev",
    "F-18": "job-handover",
    "F-19": "job-steel",
    "F-20": "job-weld",
    "F-21": "job-machine",
    "F-22": "job-scaffold",
    "F-23": "job-drawing",
    "F-24": "job-sign",
    "T-01": "job-slump",
    "T-02": "job-test",
    "T-03": "job-sample",
    "T-04": "job-register"
  },
  pack: {
    "B-HO": "job-handover",
    "B-HN": "job-newhouse",
    "B-RN": "job-renovate",
    "B-CD": "job-condo",
    "B-BL": "job-building",
    "B-FT": "job-factory"
  },
  shop: {
    "sheets.html#list": "shop-single",
    "sheets.html#packs": "shop-pack",
    "packages.html": "shop-yearly"
  },
  of: function (name) { // { src, alt } of one picture name, or null
    return this.alt[name] ? { src: this.dir + name + ".svg", alt: this.alt[name] } : null;
  },
  forItem: function (id) { // the picture of a sheet or a pack id
    return this.of(this.sheet[id] || this.pack[id] || "");
  },
  strip: function (ids, n) { // up to n different pictures of a list of sheet ids, spread over the list
    var seen = {}, list = [], out = [], i, p, k;
    for (i = 0; i < (ids || []).length; i++) {
      p = this.forItem(ids[i]);
      if (p && !seen[p.src]) {
        seen[p.src] = 1;
        list.push(p);
      }
    }
    k = Math.min(n, list.length);
    for (i = 0; i < k; i++) out.push(list[k < 2 ? 0 : Math.round(i * (list.length - 1) / (k - 1))]);
    return out;
  }
};
