/* doc-brand.js (30 Nov 2026): the yearly plans can put their own logo, company name, watermark and own check items on a document.
   Everything stays in this browser (localStorage). Nothing is sent to the server. The licence line at the foot of each page stays.
   doc.js calls DocBrand.apply(box, doc) after each draw. A document of a time plan has doc.until. */
(function () {
  "use strict";
  var KEY = "build_doc_brand", esc = window.escHtml, MAX = 5, cur = null, doc0 = null, $ = function (id) {
    return document.getElementById(id);
  };
  function blank() {
    return { on: false, i: 0, list: [], items: {} };
  }
  function get() {
    try {
      var j = JSON.parse(localStorage.getItem(KEY) || "null");
      return j && Array.isArray(j.list) && j.items ? j : blank();
    } catch (e) {
      return blank();
    }
  }
  function put(j) {
    try {
      localStorage.setItem(KEY, JSON.stringify(j));
      return true;
    } catch (e) {
      return false;
    }
  }
  function clean(s, n) {
    return String(s == null ? "" : s).replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n);
  }
  function plan(d) {
    return !!(d && d.owned && d.until);
  }
  function picture(s) { // a logo is a picture that this file made (PNG or JPEG data), nothing else
    return /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s || "") ? s : "";
  }
  function header(box, b) {
    [].forEach.call(box.querySelectorAll(".hd .lg"), function (el) {
      if (!el.bOrig) el.bOrig = el.innerHTML;
      var name = b && clean(b.name, 60), logo = b && picture(b.logo);
      el.classList.toggle("own", !!(name || logo));
      el.innerHTML = name || logo ? (logo ? '<img src="' + logo + '" alt="">' : "") + "<div>" + (name
        ? "<b>" + esc(name)
        + "</b>" : "") + (b.line ? "<span>" + esc(clean(b.line, 90)) + "</span>" : "")
        + '<span class="bf">Form © BUILD TH · srangbuild.com</span></div>' : el.bOrig;
    });
  }
  function ownItems(box, d, list) { // the own check items of this sheet, after the last stage
    [].forEach.call(box.querySelectorAll("tbody[data-own]"), function (t) {
      t.remove();
    });
    var tb = box.querySelector("table.chk");
    if (!tb || !list.length) return;
    var like = box.querySelector("td.w[contenteditable]"), ce = like ? ' contenteditable="' + esc(like.getAttribute("contenteditable"))
      + '"' : "", th = "ข้อเพิ่มของโครงการ", en = "Project items", name = d.lang1 === "th" ? th + (d.lang2
        ? " / " + en : "")
      : en + (d.lang2 === "th" ? " / " + th : ""), h = '<tr class="st"><td colspan="9">' + esc(name)
      + "</td></tr>";
    list.forEach(function (t, i) {
      h += '<tr><td class="n">P.' + (i + 1) + '</td><td class="pt"><b class="S">S</b></td><td class="it">'
        + esc(t)
        + '</td><td class="w"' + ce + '></td><td class="hw"></td><td class="bx"></td><td class="bx"></td><td class="bx"></td><td class="w"'
        + ce + "></td></tr>";
    });
    var body = document.createElement("tbody");
    body.className = "sg";
    body.setAttribute("data-own", "1");
    body.innerHTML = h;
    tb.appendChild(body);
  }
  function mark(text) { // the watermark: one fixed line that the browser repeats on each printed page
    var el = $("docWm");
    if (!el) {
      el = document.createElement("div");
      el.id = "docWm";
      el.setAttribute("aria-hidden", "true");
      ($("result") || document.body).appendChild(el); // inside main: the print rules hide everything else
    }
    el.textContent = text;
    el.className = text ? "on" : "";
  }
  function apply(box, d) {
    cur = box;
    doc0 = d;
    var j = get(), b = plan(d) && j.on ? j.list[j.i] : null;
    header(box, b);
    ownItems(box, d, plan(d) ? (j.items[d.id] || []).slice(0, 20) : []);
    mark(b ? clean(b.wm, 24) : "");
    panel();
  }
  function again() {
    apply(cur, doc0);
    cur.dispatchEvent(new Event("input", { bubbles: true })); // doc.js cuts the pages again
  }
  function panel() {
    var host = $("brandBox"), d = doc0, j = get(), b = j.list[j.i] || {}, open = host && host.querySelector("details");
    if (!host) return;
    if (!d.owned) {
      host.innerHTML = "";
      return;
    }
    var was = open && open.open, h = '<details class="pparts bbox"' + (was ? " open" : "") + "><summary>โลโก้บริษัท ลายน้ำ และข้อของโครงการ</summary>";
    if (!plan(d)) h += '<p class="note">สิทธิ์นี้อยู่ในแผนรายปีและแผนบริษัท ใส่โลโก้และชื่อบริษัทบนหัวเอกสาร ใส่ลายน้ำ และจำข้อตรวจของโครงการไว้ใช้ทุกครั้ง</p><p><a class="b line sm" href="packages.html#plan">ดูแผนรายปี</a></p>';
    else h += '<p class="note">เก็บในเครื่องนี้เท่านั้น ระบบไม่ส่งขึ้นเซิร์ฟเวอร์ · บรรทัดสิทธิ์ท้ายทุกหน้ายังอยู่เสมอ</p><label class="bb-on"><input type="checkbox" id="bbOn"'
      + (j.on ? " checked" : "") + "> <span>ใช้หัวเอกสารของบริษัท</span></label>"
      + '<div class="bb-g"><label><span>ชุดที่ใช้</span><select id="bbPick">' + j.list.map(function (x,
        i) {
          return '<option value="' + i + '" data-noi18n="1"' + (i === j.i ? " selected" : "") + ">"
            + esc(x.name || "–") + "</option>";
        }).join("") + (j.list.length < MAX ? '<option value="new"' + (j.list.length && j.i < j.list.length
          ? "" : " selected") + ">เพิ่มชุดใหม่</option>" : "")
      + '</select></label><label><span>ชื่อบริษัทหรือหน่วยงาน</span><input id="bbName" maxlength="60" value="'
      + esc(b.name || "")
      + '"></label><label><span>บรรทัดที่ 2 เช่น ที่อยู่หรือโทรศัพท์</span><input id="bbLine" maxlength="90" value="'
      + esc(b.line || "")
      + '"></label><label><span>ลายน้ำ เช่น สำเนาควบคุม</span><input id="bbWm" maxlength="24" value="'
      + esc(b.wm || "")
      + '"></label><label><span>โลโก้ (PNG หรือ JPG)</span><input id="bbFile" type="file" accept="image/png,image/jpeg,image/webp"></label>'
      + '<div class="bb-p">' + (picture(b.logo) ? '<img src="' + picture(b.logo) + '" alt="โลโก้ที่บันทึกไว้"><button type="button" class="b line sm" id="bbNoLogo">เอาโลโก้ออก</button>' : '<span class="note">ยังไม่มีโลโก้</span>')
      + '</div></div><label class="bb-t"><span>ข้อตรวจของโครงการสำหรับใบนี้ บรรทัดละ 1 ข้อ ไม่เกิน 20 ข้อ</span><textarea id="bbItems" rows="4" maxlength="3600">'
      + esc((j.items[d.id] || []).join("\n")) + '</textarea></label><p><button type="button" class="b pri sm" id="bbSave">บันทึกและใช้กับเอกสารนี้</button> <button type="button" class="b line sm" id="bbDel">ลบชุดนี้</button> <span class="note" id="bbSay" role="status"></span></p>';
    host.innerHTML = h + "</details>";
  }
  function sayIt(t) {
    var s = $("bbSay");
    if (s) s.textContent = t;
  }
  function readLogo(file, done) { // any picture becomes a small PNG made here, so no code can hide in the file
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 4 * 1024 * 1024) return done("");
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var z = Math.min(1, 420 / im.naturalWidth, 150 / im.naturalHeight), c = document.createElement("canvas"),
        x;
      c.width = Math.max(1, Math.round(im.naturalWidth * z));
      c.height = Math.max(1, Math.round(im.naturalHeight * z));
      x = c.getContext("2d");
      x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      done(picture(c.toDataURL("image/png")));
    };
    im.onerror = function () {
      URL.revokeObjectURL(url);
      done("");
    };
    im.src = url;
  }
  function save(logo) {
    var j = get(), p = $("bbPick").value, i = p === "new" ? j.list.length : +p || 0, old = j.list[i]
      || {};
    j.list[i] = {
      name: clean($("bbName").value, 60),
      line: clean($("bbLine").value, 90),
      wm: clean($("bbWm").value, 24),
      logo: logo === null ? old.logo || "" : logo
    };
    j.i = i;
    j.on = $("bbOn").checked || !old.name;
    j.items[doc0.id] = $("bbItems").value.split(/\r?\n/).map(function (s) {
      return clean(s, 160);
    }).filter(Boolean).slice(0, 20);
    if (!put(j)) return sayIt("พื้นที่เก็บของเบราว์เซอร์เต็ม ใช้โลโก้ที่เล็กลง");
    again();
    sayIt("บันทึกแล้ว");
  }
  document.addEventListener("click", function (ev) {
    var id = ev.target.id, j;
    if (id === "bbSave") {
      var f = $("bbFile").files[0];
      if (!f) return save(null);
      return readLogo(f, function (d) {
        if (!d) return sayIt("ใช้รูปนี้ไม่ได้ เลือกไฟล์ PNG หรือ JPG ไม่เกิน 4 MB");
        save(d);
      });
    }
    if (id === "bbNoLogo") return save("");
    if (id === "bbDel") {
      j = get();
      if (!j.list[j.i] || !window.confirm("ลบหัวเอกสารชุดนี้ออกจากเครื่องนี้")) return;
      j.list.splice(j.i, 1);
      j.i = 0;
      if (!j.list.length) j.on = false;
      put(j);
      again();
    }
  });
  document.addEventListener("change", function (ev) {
    var j = get();
    if (ev.target.id === "bbOn") {
      j.on = ev.target.checked && j.list.length > 0;
      put(j);
      if (j.list.length) again();
    }
    if (ev.target.id === "bbPick") {
      if (ev.target.value === "new") {
        ["bbName", "bbLine", "bbWm"].forEach(function (k) {
          $(k).value = "";
        });
        return;
      }
      j.i = +ev.target.value || 0;
      put(j);
      again();
    }
  });
  window.DocBrand = { apply: apply, get: get, key: KEY };
})();
