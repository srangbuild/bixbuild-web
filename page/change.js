/* change.js (11 Dec 2026, wave 3 group V): the material / work change request form.
   - The form is drawn in the page; every value shown again (rows, print copy, saved list) goes through esc().
   - Draft: kept in this browser (localStorage build_change_draft) after every edit, so nothing is lost offline.
   - Account: "บันทึกในบัญชี" sends the form to the saved work of the member (jobPut, data {v, doc: "change", sheet, form}).
     The answer {saved:false, conflict:true, job} opens the choice: the account copy or this copy over it.
   - Review fixes (11 Dec 2026, same day):
     · A send whose answer is lost (network error, or no answer in time) may still have reached the account. Every send
       carries the id of this draft (form.cid) and its own id (form.sid). Before any new send the page looks for that copy
       (settle): when it is there, the page takes its id and version, so a lost answer never makes a second request and
       never opens the "changed from another device" box for the user's own save.
     · A network error ("รอส่ง") is sent again when the browser is online or on the next visit, after settle. A slow
       answer is only checked (settle after 30 s, on the online event and on the next visit); it is never sent again by itself.
     · Edits typed while a save is on its way stay "เก็บในเครื่อง": the label compares the form with the copy that was sent.
     · The draft keeps a short key of the sign-in that wrote it (a hash of the token, not the token). A draft of another
       sign-in on the same browser is never sent by itself into the account now signed in, and its account link is
       checked on the server (jobGet) before it is used.
   - Fix round (11 Dec 2026, F4): settle takes a copy only when it has the cid AND the sid of a lost send; the cid is
     renewed whenever the link to the account copy is dropped; only a clear refusal (ok:false) takes a sid out of unsure;
     steps the user did not start never move the focus; the start-up check of another sign-in stores nothing before its
     answer; the storage label is written only when its text changes; the choice box stays usable when a save stops early.
   - Print: the print copy (#cr-print) is drawn from the form; print CSS shows only that copy (page/change.css).
     Dates and the sheet title are plain text there, so the site language turns them into the reader's language.
   - The shop certifies nothing: the certifier and the licence are typed by the user; the form has no standard values. */
(function () {
  "use strict";
  var B = window.BUILD, esc = B.esc, q = B.preview;
  var $ = function (id) {
    return document.getElementById(id);
  };
  $("yr").textContent = new Date().getFullYear();
  if (B.demo) $("demo").hidden = false;
  if (q) [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.href = a.getAttribute("href") + q;
  });
  var DK = "build_change_draft", PFX = "คำขอเปลี่ยนแปลง", MAXR = 12, ITEM = /^[A-Z]-[0-9A-Z]{2,4}(\.[A-Z]{2})?$/,
    JOB_ID = /^J[0-9a-f]{16}$/, DAY = /^\d{4}-\d{2}-\d{2}$/, RID = /^[0-9a-f]{16}$/, WHO = /^k[0-9a-f]{1,8}$/,
    SETTLE_MS = 30000;
  // the text fields of the form and their longest length (the same as maxlength in change.html)
  var LEN = {
    no: 30,
    date: 10,
    project: 120,
    location: 120,
    contractor: 120,
    employer: 120,
    sheet: 12,
    sheetItem: 120,
    link: 17,
    linkName: 80,
    kind: 4,
    reason: 1500,
    costEff: 6,
    costAmt: 40,
    timeEff: 6,
    timeDays: 20,
    warEff: 6,
    warNote: 300,
    attOther: 120,
    certName: 120,
    licType: 120,
    licNo: 40,
    licExp: 10,
    signContractor: 120,
    signSupervisor: 120,
    signOwner: 120
  };
  var RLEN = 300, RCOL = ["topic", "old", "neu", "note"];
  var RLAB = {
    topic: "หัวข้อ",
    old: "ตามแบบหรือข้อกำหนดเดิม",
    neu: "ที่ขอเปลี่ยนเป็น",
    note: "หมายเหตุ"
  };
  var KIND = { mat: "วัสดุ", work: "วิธีทำงาน", both: "วัสดุและวิธีทำงาน" };
  var EFF = {
    up: "เพิ่มขึ้น",
    down: "ลดลง",
    same: "ไม่เปลี่ยน",
    tbd: "ยังไม่ทราบ",
    change: "เปลี่ยน"
  };
  var ATT = [["calc", "รายการคำนวณ"], ["draw", "แบบเปรียบเทียบเดิมกับใหม่"], ["cat",
    "แคตตาล็อกหรือข้อมูลผลิตภัณฑ์"],
    ["test", "ผลทดสอบ"]];
  var SIGN = [["signContractor", "ผู้รับจ้าง (ผู้เสนอ)"], ["certName", "วิศวกรหรือสถาปนิกผู้รับรอง"],
    ["signSupervisor", "ผู้ควบคุมงาน"], ["signOwner", "เจ้าของงานหรือผู้ว่าจ้าง (ผู้อนุมัติ)"]];
  /* job = {id, ver} of the account copy · pending = false | "net" | "slow" · cid = the id of this draft · unsure = ids of
     sends whose answer was lost (they may be in the account) · who = the key of the sign-in that wrote the draft */
  var f = $("f-cr"), job = null, dirty = false, pending = false, busy = false, srv = null, mine = [],
    cid = "",
    unsure = [], who = "", tmr = 0, shown = "";
  // a random id (16 hex): no personal data in it
  function rid() {
    var a = new Uint8Array(8), s = "", i;
    try {
      window.crypto.getRandomValues(a);
    } catch (e) {
      for (i = 0; i < 8; i++) a[i] = Math.floor(Math.random() * 256);
    }
    for (i = 0; i < 8; i++) s += ("0" + a[i].toString(16)).slice(-2);
    return s;
  }
  // a short key of the sign-in token (FNV-1a 32 bit): tells which sign-in wrote the draft, without a second copy of the token
  function keyOf(t) {
    t = String(t || "");
    if (!t) return "";
    var h = 0x811c9dc5;
    for (var i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0;
    return "k" + h.toString(16);
  }
  function tokKey() {
    return keyOf(B.token.get());
  }

  /* ---------- the sheet list (check sheets on sale, no packs) ---------- */
  $("f-sheet").innerHTML += (B.sheets || []).filter(function (x) {
    return x && /^[FT]-/.test(String(x.id)) && !x.items;
  }).map(function (x) {
    return '<option value="' + esc(x.id) + '">' + esc(B.code(x) + " " + (x.title || "")) + "</option>";
  }).join("");
  function sheetOk(id) {
    return !!id && !!f.querySelector('#f-sheet option[value="' + String(id).replace(/[^\w.-]/g, "")
      + '"]');
  }
  // the saved inspection jobs of the account in #f-link (the first option "ไม่ระบุ" stays as the page drew it)
  function linkKeep(id, name) { // a linked job that is not in the list (not signed in, or the list is not loaded yet)
    var s = $("f-link");
    if (!JOB_ID.test(String(id || "")) || [].some.call(s.options, function (o) {
      return o.value === id;
    })) return;
    var op = document.createElement("option");
    op.value = id;
    op.textContent = String(name || id).slice(0, 80);
    op.setAttribute("data-noi18n", "1");
    s.appendChild(op);
  }
  function linkFill(list) {
    var s = $("f-link"), cur = s.value, op = s.options[s.selectedIndex], curName = cur && op ? op.textContent : "";
    while (s.options.length > 1) s.remove(1);
    list.forEach(function (j) {
      linkKeep(String(j.id), j.name);
    });
    linkKeep(cur, curName);
    s.value = cur;
  }

  /* ---------- rows: old against new ---------- */
  function rowHtml(r, i) {
    return '<div class="cr-row" role="group" aria-label="รายการที่ ' + (i + 1) + '" data-row="' + i
      + '"><div class="cr-rh"><b>รายการที่ ' + (i + 1)
      + '</b><button class="b line sm cr-del" type="button" data-del="' + i + '" aria-label="ลบรายการที่ '
      + (i + 1)
      + '">ลบ</button></div><div class="g2 cr-2">' + RCOL.map(function (c) {
        return "<label>" + esc(RLAB[c]) + '<input type="text" data-c="' + c + '" maxlength="' + RLEN
          + '" value="'
          + esc(r[c] || "") + '"></label>';
      }).join("") + "</div></div>";
  }
  function rowsRead() {
    return [].map.call($("cr-rows").querySelectorAll(".cr-row"), function (d) {
      var r = {};
      RCOL.forEach(function (c) {
        var x = d.querySelector('[data-c="' + c + '"]');
        r[c] = x ? String(x.value || "").slice(0, RLEN) : "";
      });
      return r;
    });
  }
  function rowsDraw(list) {
    list = list.length ? list : [{}];
    $("cr-rows").innerHTML = list.slice(0, MAXR).map(rowHtml).join("");
    $("cr-add").disabled = list.length >= MAXR;
  }

  /* ---------- read, clean and write the form ---------- */
  function str(v, n) {
    return String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0,
      n);
  }
  // any object (a draft, a saved job from the account) -> a form object with known keys and short texts only
  function clean(o) {
    o = o && typeof o === "object" && !Array.isArray(o) ? o : {};
    var out = {};
    Object.keys(LEN).forEach(function (k) {
      out[k] = str(o[k], LEN[k]).trim();
    });
    if (!KIND[out.kind]) out.kind = "mat";
    ["costEff", "timeEff", "warEff"].forEach(function (k) {
      if (!EFF[out[k]]) out[k] = "";
    });
    ["date", "licExp"].forEach(function (k) {
      if (!DAY.test(out[k])) out[k] = "";
    });
    if (!ITEM.test(out.sheet)) out.sheet = "";
    if (!JOB_ID.test(out.link)) out.link = out.linkName = "";
    out.rows = (Array.isArray(o.rows) ? o.rows : []).slice(0, MAXR).map(function (r) {
      var x = {};
      RCOL.forEach(function (c) {
        x[c] = str(r && r[c], RLEN).trim();
      });
      return x;
    });
    out.att = (Array.isArray(o.att) ? o.att : []).filter(function (a, i, arr) {
      return ATT.some(function (t) {
        return t[0] === a;
      }) && arr.indexOf(a) === i;
    });
    return out;
  }
  function read() {
    var o = {};
    Object.keys(LEN).forEach(function (k) {
      var x = f.elements[k];
      if (k === "kind") {
        var r = f.querySelector("input[name=kind]:checked");
        o.kind = r ? r.value : "mat";
      } else if (k === "linkName") {
        var s = $("f-link"), op = s.options[s.selectedIndex];
        o.linkName = s.value && op ? op.textContent : "";
      } else if (x) o[k] = x.value;
    });
    o.rows = rowsRead();
    o.att = [].filter.call(f.querySelectorAll("input[name=att]"), function (x) {
      return x.checked;
    }).map(function (x) {
      return x.value;
    });
    return clean(o);
  }
  function write(o) {
    o = clean(o);
    linkKeep(o.link, o.linkName);
    Object.keys(LEN).forEach(function (k) {
      if (k === "kind") {
        [].forEach.call(f.querySelectorAll("input[name=kind]"), function (r) {
          r.checked = r.value === o.kind;
        });
      } else if (f.elements[k]) f.elements[k].value = k === "sheet" && !sheetOk(o.sheet) ? "" : o[k];
    });
    [].forEach.call(f.querySelectorAll("input[name=att]"), function (x) {
      x.checked = o.att.indexOf(x.value) >= 0;
    });
    rowsDraw(o.rows);
    licCheck();
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function blank() {
    return clean({ date: today() });
  }
  function hasText(o) {
    return !!(o.project || o.reason || o.rows.some(function (r) {
      return r.topic || r.old || r.neu;
    }));
  }
  // the licence end date before the date of the request: a hint only (the shop does not check licences)
  function licCheck() {
    var d = f.elements.date.value, e = f.elements.licExp.value;
    $("w-lic").hidden = !(DAY.test(d) && DAY.test(e) && e < d);
  }

  /* ---------- messages and the storage label ---------- */
  // quiet = a message of a step the user did not start (timer, online event, start-up): the focus stays where it is
  // t = a text, or a list of parts (11 Dec 2026, wave 3 review): each part in its own <span> joined by " · ", so a message of
  // the server and the fixed words each have their own key in the English list (i18n matches whole text nodes)
  function say(t, bad, quiet) {
    var m = $("msg"), parts = Array.isArray(t) ? t.filter(Boolean) : null;
    if (parts) {
      m.textContent = "";
      parts.forEach(function (p, i) {
        if (i) m.appendChild(document.createTextNode(" · "));
        var s = document.createElement("span");
        s.textContent = p;
        m.appendChild(s);
      });
      t = parts.join(" · ");
    } else m.textContent = t || "";
    m.className = "msg cr-scr" + (t ? bad ? " bad" : " ok" : "");
    m.hidden = !t;
    if (t && bad && !quiet) m.focus();
  }
  // #cr-state is a live region (role=status): it is written only when its text changes, not on every key press
  function stateShow() {
    var s = $("cr-state"), t = pending ? "รอส่ง" : job && !dirty ? "เก็บในบัญชีแล้ว" : "เก็บในเครื่อง";
    if (t === shown) return;
    shown = t;
    s.textContent = t;
    s.className = "pill" + (pending ? "" : job && !dirty ? " ok" : " gray");
  }
  function store() {
    try {
      localStorage.setItem(DK, JSON.stringify({
        v: 1,
        at: Date.now(),
        job: job,
        dirty: dirty,
        pending: pending,
        cid: cid,
        unsure: unsure,
        who: who,
        form: read()
      }));
    } catch (e) {}
      stateShow();
  }
  function draftGet() {
    try {
      var d = JSON.parse(localStorage.getItem(DK) || "null");
      return d && typeof d === "object" && d.v === 1 ? d : null;
    } catch (e) {
      return null;
    }
  }
  function jobOk(j) {
    return j && typeof j === "object" && JOB_ID.test(String(j.id)) ? {
      id: String(j.id),
      ver: Math.max(1, Math.floor(+j.ver) || 1)
      } : null;
  }

  /* ---------- the account: list, open, save, delete ---------- */
  function signed() {
    return !!B.token.get();
  }
  function nameOf(o) {
    return (PFX + " · " + (o.project || o.no || "ไม่มีชื่อโครงการ") + (o.sheet ? " · " + o.sheet : "")).slice(0,
      80);
  }
  function acctDraw(note) {
    var box = $("cr-acct");
    if (!signed()) {
      box.innerHTML = '<p class="cr-m0">บันทึกในบัญชีได้เมื่อเข้าสู่ระบบ · <a href="member.html' + q
        + '">เข้าสู่ระบบหรือสมัครสมาชิก</a></p>';
      return;
    }
    if (note) {
      box.innerHTML = '<p class="cr-m0">' + esc(note) + "</p>";
      return;
    }
    if (!mine.length) {
      box.innerHTML = '<p class="cr-m0">ยังไม่มีคำขอที่บันทึกในบัญชี</p>';
      return;
    }
    box.innerHTML = '<ul class="cr-list">' + mine.map(function (j) {
      var on = job && job.id === j.id, t = String(j.name || "").slice(PFX.length + 3);
      return '<li><span><b data-noi18n="1">' + esc(t) + "</b>" + (on ? ' <span class="pill">เปิดอยู่</span>' : "")
        + "<small>" + (j.updated ? "<span>บันทึกเมื่อ</span> " + esc(B.when(j.updated)) : "")
        + '</small></span><span class="cr-nav"><button class="b line sm" type="button" data-open="'
        + esc(j.id)
        + '">เปิด</button><button class="b line sm danger" type="button" data-deljob="' + esc(j.id)
        + '">ลบ</button></span></li>';
    }).join("") + "</ul>";
  }
  function acctLoad() {
    if (!signed()) {
      mine = [];
      acctDraw();
      return Promise.resolve();
    }
    acctDraw("กำลังโหลด…");
    return B.call("jobList", {}).then(function (r) {
      var all = (r.jobs || []).filter(function (j) {
        return j && JOB_ID.test(String(j.id));
      });
      mine = all.filter(function (j) {
        return String(j.name || "").indexOf(PFX + " · ") === 0;
      });
      linkFill(all.filter(function (j) {
        return String(j.name || "").indexOf(PFX + " · ") !== 0;
      }));
      acctDraw();
    }, function (e) {
      acctDraw("โหลดรายการในบัญชีไม่สำเร็จ · " + ((e && e.message) || ""));
    });
  }
  function errs(list) { // [[field, error id, text]] · the first bad field gets the focus
    ["e-project", "e-rows"].forEach(function (id) {
      $(id).hidden = true;
      $(id).textContent = "";
    });
    [].forEach.call(f.querySelectorAll("[aria-invalid]"), function (x) {
      x.removeAttribute("aria-invalid");
    });
    [].forEach.call($("cr-rows").querySelectorAll('[aria-describedby="e-rows"]'), function (x) {
      x.removeAttribute("aria-describedby");
    });
    list.forEach(function (e) {
      $(e[1]).textContent = e[2];
      $(e[1]).hidden = false;
      if (e[0]) e[0].setAttribute("aria-invalid", "true");
    });
    if (list.length && list[0][0]) list[0][0].focus();
    return !list.length;
  }
  function check(o) {
    var bad = [], r0 = $("cr-rows").querySelector("input");
    if (!o.project) bad.push([f.elements.project, "e-project", "ใส่ชื่อโครงการหรืองานก่อนบันทึก"]);
    if (!o.rows.some(function (r) {
      return r.old || r.neu;
    })) bad.push([r0, "e-rows", "ใส่รายการที่ขอเปลี่ยนอย่างน้อย 1 รายการ"]);
    var ok = errs(bad);
    if (r0 && !$("e-rows").hidden) r0.setAttribute("aria-describedby", "e-rows"); // the error text is read with the field
    return ok;
  }
  // the form is sent with the id of this draft (cid) and the id of this send (sid); the page shows neither
  function put(o, sid, ver) {
    var fm = {};
    Object.keys(o).forEach(function (k) {
      fm[k] = o[k];
    });
    fm.cid = cid;
    fm.sid = sid;
    var body = {
      name: nameOf(o),
      data: { v: 1, doc: "change", sheet: o.sheet, form: fm }
    };
    if (ITEM.test(o.sheet)) body.item = o.sheet;
    if (job) {
      body.id = job.id;
      body.ver = ver;
    }
    return B.call("jobPut", body);
  }
  function btnBusy(on, t) {
    busy = on;
    $("cr-save").disabled = on;
    $("cr-save").textContent = on ? t || "กำลังบันทึก…" : "บันทึกในบัญชี";
  }
  /* ---------- a send whose answer was lost ---------- */
  // the form of account copy j when it is a lost send of this draft (its sid is one this browser sent), or null
  function landed(j) {
    var fm = j && j.data && j.data.form;
    return fm && typeof fm === "object" && fm.cid === cid && RID.test(String(fm.sid)) && unsure.indexOf(fm.sid) >= 0
      ? fm : null;
  }
  // take the account copy j (a send of this draft) as the saved copy; dirty = the form has changed since that send
  function adopt(j, fm) {
    job = jobOk(j);
    unsure = [];
    pending = false;
    who = tokKey();
    dirty = JSON.stringify(read()) !== JSON.stringify(clean(fm));
  }
  /* before a new send: is a lost send already in the account? Reads only (jobGet, jobList). Answer true = found and taken.
     With a job: its copy carries the sid of a lost send. Without a job (a new request): a change request of this member
     carries the cid of this draft and the sid of a lost send (the 5 newest change requests are read; a lost send is the
     newest one). The cid alone is not enough: a copy of a request (the member page, another device) keeps the cid. */
  function settle() {
    if (!unsure.length || !signed()) return Promise.resolve(false);
    if (job) return B.call("jobGet", { id: job.id }).then(function (r) {
      var fm = landed(r && r.job);
      if (fm) {
        adopt(r.job, fm);
        store();
      }
      return !!fm;
    });
    return B.call("jobList", {}).then(function (r) {
      var c = (r && r.jobs || []).filter(function (j) {
        return j && JOB_ID.test(String(j.id)) && String(j.name || "").indexOf(PFX + " · ") === 0;
      }).slice(0, 5);
      function next(i) {
        if (i >= c.length) return false;
        return B.call("jobGet", { id: c[i].id }).then(function (g) {
          var j = g && g.job, fm = landed(j); // the cid of this draft AND the sid of a lost send (never a copy of it)
          if (fm) {
            adopt(j, fm);
            store();
            return true;
          }
          return next(i + 1);
        });
      }
      return next(0);
    });
  }
  function savedSay() {
    say(dirty ? "บันทึกในบัญชีแล้ว · ข้อมูลที่แก้ระหว่างบันทึกยังเก็บในเครื่องนี้ กด บันทึกในบัญชี อีกครั้งเพื่อส่ง"
      : "บันทึกในบัญชีแล้ว เปิดได้จากทุกเครื่องที่เข้าสู่ระบบ");
  }
  // after a slow answer: look for the copy later (reads only, never a new send)
  function later() {
    clearTimeout(tmr);
    tmr = setTimeout(recheck, SETTLE_MS);
  }
  function recheck() {
    clearTimeout(tmr);
    if (busy || pending !== "slow" || !signed()) return Promise.resolve();
    btnBusy(true, "กำลังตรวจในบัญชี…");
    return settle().then(function (hit) {
      btnBusy(false);
      if (hit) savedSay();
      else say("ยังไม่พบคำขอนี้ในบัญชี · กด บันทึกในบัญชี เพื่อส่งอีกครั้ง · ฉบับนี้ยังเก็บในเครื่องนี้",
        true, true);
      return acctLoad();
    }, function (e) {
      btnBusy(false);
      say("ตรวจรายการในบัญชีไม่สำเร็จ · " + ((e && e.message) || "") + " · ฉบับนี้ยังเก็บในเครื่องนี้",
        true, true);
    });
  }
  /* true = the back end clearly refused this send (its answer had ok:false), so it was not written. A reply that came
     back but was not complete (app.js "ระบบตอบกลับไม่ครบ"), an HTTP error ("ติดต่อระบบไม่ได้" + status), a reply that is not JSON or an error of the page
     itself may come after the write ran: the sid stays in unsure, so settle and landed can still find the copy. */
  function refused(e) {
    if (!e || e.net || e.slow) return false;
    if (e.refused === true) return true;
    var m = String(e.message || "");
    return e.name === "Error" && !!m && m.indexOf("ระบบตอบกลับไม่ครบ") < 0 && m.indexOf("ติดต่อระบบไม่ได้") !== 0;
  }
  // auto = a resend of a form that waits (no field errors shown, no focus moved) · ver = the version to write over
  function save(auto, ver) {
    if (busy) return Promise.resolve();
    if (!signed()) {
      if (!auto) say("เข้าสู่ระบบก่อน แล้วกด บันทึกในบัญชี อีกครั้ง · ฉบับนี้ยังเก็บในเครื่องนี้",
        true);
      return Promise.resolve();
    }
    if (!auto && !check(read())) return Promise.resolve();
    btnBusy(true);
    clearTimeout(tmr);
    // the choice box closes only here, after the checks: a save that stops early leaves it and its two buttons usable
    srv = null;
    $("cr-conf").hidden = true;
    var sent = "", sid = "";
    return settle().then(function (hit) {
      if (hit && !dirty) return { done: true }; // the lost send is in the account and nothing changed since
      var o = read();
      sent = JSON.stringify(o); // the copy that goes: edits typed after this point are not in it
      sid = rid();
      unsure = unsure.concat(sid).slice(-8); // kept before the send, so a closed page still knows about it
      store();
      return put(o, sid, hit || !ver ? job ? job.ver : 0 : ver);
    }).then(function (r) {
      btnBusy(false);
      if (r && r.done) {
        savedSay();
        return acctLoad();
      }
      if (r && r.conflict) {
        var fm = landed(r.job);
        if (fm) { // the newer copy in the account is a lost send of this browser, not another device
          adopt(r.job, fm);
          store();
          if (!dirty) {
            savedSay();
            return acctLoad();
          }
          return save(true);
        }
        unsure = unsure.filter(function (x) {
          return x !== sid;
        });
        srv = r.job || null;
        dirty = true;
        pending = false;
        store();
        $("cr-conf").hidden = false;
        if (!auto) $("cr-conf-h").focus();
        else say("คำขอนี้ถูกแก้จากที่อื่น · เลือกฉบับที่จะใช้ในกล่องด้านบน", true, true);
        return;
      }
      job = jobOk(r && r.job);
      unsure = [];
      pending = false;
      who = tokKey();
      dirty = JSON.stringify(read()) !== sent; // edits typed while the save was on its way stay local
      store();
      savedSay();
      return acctLoad();
    }, function (e) {
      btnBusy(false);
      if (e && (e.net || e.slow)) {
        // no sid = the check before the send failed and nothing was sent: it may be sent again
        pending = e.slow && sid ? "slow" : "net";
        store();
        if (pending === "slow") {
          say("ระบบตอบช้า ยังไม่ทราบว่าคำขอนี้เข้าบัญชีแล้วหรือยัง · ฉบับนี้ยังเก็บในเครื่องนี้ · ระบบตรวจรายการในบัญชีให้อีกครั้งในอีกครู่ ถ้ายังไม่มี กด บันทึกในบัญชี อีกครั้ง",
            true, auto);
          later();
        } else say("ส่งเข้าบัญชีไม่สำเร็จ ฉบับนี้รอส่ง และยังเก็บในเครื่องนี้ · ระบบส่งให้อีกครั้งเมื่อกลับมาออนไลน์",
          true, auto);
        return;
      }
      if (!refused(e)) { // an answer that does not say "not written": the next save looks for this send first (settle)
        store();
        say([(e && e.message) || "บันทึกไม่สำเร็จ", "ฉบับนี้ยังเก็บในเครื่องนี้"], true, auto);
        return;
      }
      // the back end refused: this send was not written
      unsure = unsure.filter(function (x) {
        return x !== sid;
      });
      if (e.message === "ไม่พบงานนี้") { // deleted from another device: the next save makes a new job
        job = null;
        unsure = [];
        cid = rid(); // a new draft id: a copy that keeps the old one is never taken as a send of this draft
        dirty = true;
        pending = false;
        store();
        say("ไม่พบคำขอนี้ในบัญชีแล้ว · กด บันทึกในบัญชี อีกครั้ง เพื่อบันทึกเป็นคำขอใหม่", true,
          auto);
        return;
      }
      store();
      say(e.message || "บันทึกไม่สำเร็จ", true, auto);
    });
  }
  // the form of an account copy becomes the form of this draft
  function take(j) {
    var fm = j && j.data && j.data.form;
    write(fm);
    job = jobOk(j);
    cid = fm && RID.test(String(fm.cid)) ? fm.cid : rid();
    unsure = [];
    dirty = false;
    pending = false;
    who = tokKey();
    clearTimeout(tmr);
  }
  // quiet = opened by ?job= at start-up (not a button): an error does not move the focus
  function openJob(id, quiet) {
    if (!JOB_ID.test(String(id))) return Promise.resolve();
    say("กำลังเปิด…");
    return B.call("jobGet", { id: id }).then(function (r) {
      var j = r && r.job, d = j && j.data;
      // doc "change", or the name of a change request (the member page keeps data.form when it copies a job)
      if (!d || !d.form || d.doc !== "change" && String(j.name || "").indexOf(PFX + " · ") !== 0) {
        say("งานนี้ไม่ใช่คำขอเปลี่ยนแปลง", true, quiet);
        return;
      }
      take(j);
      srv = null;
      $("cr-conf").hidden = true;
      store();
      acctDraw();
      say("เปิดคำขอจากบัญชีแล้ว");
    }, function (e) {
      say((e && e.message) || "เปิดไม่สำเร็จ", true, quiet);
    });
  }
  function delJob(id) {
    if (!JOB_ID.test(String(id)) || !window.confirm("ลบคำขอนี้ออกจากบัญชี? ลบแล้วเรียกคืนไม่ได้")) return Promise.resolve();
    return B.call("jobDel", { id: id }).then(function () {
      if (job && job.id === id) {
        job = null;
        unsure = [];
        cid = rid(); // the link is dropped: a new draft id, so a copy of the deleted request is never taken as ours
        dirty = true;
        pending = false;
        clearTimeout(tmr);
        store();
      }
      say("ลบคำขอออกจากบัญชีแล้ว · ข้อมูลในฟอร์มยังอยู่ในเครื่องนี้");
      return acctLoad();
    }, function (e) {
      say((e && e.message) || "ลบไม่สำเร็จ", true);
    });
  }

  /* ---------- the print copy ---------- */
  function day(s) {
    if (!DAY.test(s)) return "";
    var d = new Date(s + "T00:00:00");
    try {
      return d.toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
      return s;
    }
  }
  function val(t) { // a value the user typed (never translated), or a line to write on by hand
    return t ? '<span data-noi18n="1">' + esc(t) + "</span>" : '<span class="cr-ln"></span>';
  }
  // a text of the site (a date, a sheet title): no data-noi18n, so the site language changes it like the rest of the page
  function txt(t) {
    return t ? "<span>" + esc(t) + "</span>" : '<span class="cr-ln"></span>';
  }
  function box(on) {
    return '<span class="cr-bx">' + (on ? "☑" : "☐") + "</span>";
  }
  function render(o) {
    var x = o.sheet ? B.find(o.sheet) : null, rows = o.rows.filter(function (r) {
      return r.topic || r.old || r.neu || r.note;
    }), kv = function (k, v) {
      return "<tr><th>" + esc(k) + "</th><td>" + v + "</td></tr>";
    };
    while (rows.length < 4) rows.push({});
    var eff = function (k, extra) {
      return (o[k] ? esc(EFF[o[k]]) : box(false) + " เพิ่มขึ้น " + box(false) + " ลดลง " + box(false)
        + " ไม่เปลี่ยน") + (extra ? " · " + '<span data-noi18n="1">' + esc(extra) + "</span>" : "");
    };
    return '<div class="cr-ph"><img src="img/logo-wordmark.png" alt="BIXBUILD" style="height:18px;width:auto"><span>แบบฟอร์มคำขอเปลี่ยนวัสดุหรือวิธีทำงาน</span></div>'
      + '<h2 class="kn">คำขอเปลี่ยน' + esc(KIND[o.kind]) + "</h2>"
      + '<table class="cr-kv"><tbody>' + kv("เลขที่คำขอ", val(o.no)) + kv("วันที่", txt(day(o.date)))
      + kv("โครงการหรืองาน", val(o.project)) + kv("สถานที่", val(o.location)) + kv("ผู้รับจ้าง", val(o.contractor))
      + kv("เจ้าของงานหรือผู้ว่าจ้าง", val(o.employer)) + kv("ใบตรวจงานที่ใช้คู่กัน", x ? txt(B.code(x)
        + " " + (x.title || "")) + (o.sheetItem ? " · " + val(o.sheetItem) : "")
        : val(o.sheetItem)) + (o.linkName ? kv("งานตรวจที่อ้างถึง", val(o.linkName)) : "") + "</tbody></table>"
      + '<h3 class="kn">1. รายการที่ขอเปลี่ยน</h3><table class="cr-tb"><thead><tr><th>ที่</th>' + RCOL.map(function (c) {
        return "<th>" + esc(RLAB[c]) + "</th>";
      }).join("") + "</tr></thead><tbody>" + rows.map(function (r, i) {
        return "<tr><td>" + (i + 1) + "</td>" + RCOL.map(function (c) {
          return '<td data-noi18n="1">' + esc(r[c] || "") + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>"
      + '<h3 class="kn">2. เหตุผล</h3><div class="cr-txt">' + (o.reason ? '<span data-noi18n="1">' + esc(o.reason)
        + "</span>" : '<span class="cr-ln"></span><span class="cr-ln"></span>') + "</div>"
      + '<h3 class="kn">3. ผลกระทบ</h3><table class="cr-kv"><tbody>' + kv("ราคา", eff("costEff", o.costAmt))
      + kv("ระยะเวลาทำงาน", eff("timeEff", o.timeDays))
      + kv("การรับประกัน", (o.warEff ? esc(EFF[o.warEff]) : box(false) + " ไม่เปลี่ยน " + box(false)
        + " เปลี่ยน")
        + (o.warNote ? " · " + val(o.warNote) : "")) + "</tbody></table>"
      + '<h3 class="kn">4. เอกสารแนบ</h3><ul class="cr-al">' + ATT.map(function (a) {
        return "<li>" + box(o.att.indexOf(a[0]) >= 0) + " " + esc(a[1]) + "</li>";
      }).join("") + "<li>" + box(!!o.attOther) + " <span>เอกสารอื่น</span> " + val(o.attOther) + "</li></ul>"
      + '<h3 class="kn">5. ผู้รับรองการเปลี่ยนแปลง</h3><table class="cr-kv"><tbody>' + kv("ชื่อผู้รับรอง",
        val(o.certName)) + kv("ประเภทใบอนุญาต", val(o.licType)) + kv("เลขที่ใบอนุญาต", val(o.licNo))
      + kv("ใช้ได้ถึงวันที่", txt(day(o.licExp))) + "</tbody></table>"
      + '<p class="cr-sm">ผู้รับรองตรวจข้อมูลและเอกสารแนบ แล้วลงนามเอง</p>'
      + '<h3 class="kn">6. ลงนามตามลำดับ</h3><table class="cr-tb cr-sg"><thead><tr><th>ลำดับ</th><th>ผู้ลงนาม</th><th>ความเห็น</th><th>ลายมือชื่อและวันที่</th></tr></thead><tbody>'
      + SIGN.map(function (s, i) {
        return "<tr><td>" + (i + 1) + "</td><td><b>" + esc(s[1]) + "</b><br>" + val(o[s[0]])
          + "</td><td>" + box(false) + " เห็นชอบ<br>" + box(false) + " เห็นชอบโดยมีเงื่อนไข<br>" + box(false)
          + ' ไม่เห็นชอบ</td><td><span class="cr-ln"></span><br><span>วันที่</span> <span class="cr-ln cr-s"></span></td></tr>';
      }).join("") + "</tbody></table>"
      + '<p class="cr-sm">เริ่มทำตามที่ขอเปลี่ยนเมื่อผู้ลงนามครบทุกคนแล้วเท่านั้น · BIXBUILD ให้แบบฟอร์มสำหรับบันทึกคำขอเท่านั้น ไม่ตรวจ ไม่รับรอง และไม่อนุมัติการเปลี่ยนแปลง</p>';
  }
  function view(on) {
    var p = $("cr-print");
    if (on) p.innerHTML = render(read());
    p.hidden = !on;
    $("cr-view").setAttribute("aria-expanded", on ? "true" : "false");
    $("cr-view").textContent = on ? "ซ่อนฉบับพิมพ์" : "ดูฉบับพิมพ์";
  }

  /* ---------- events ---------- */
  function edited() {
    dirty = true;
    licCheck();
    store();
    if (!$("cr-print").hidden) view(true);
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
  });
  f.addEventListener("input", edited);
  f.addEventListener("change", edited);
  $("cr-add").addEventListener("click", function () {
    var list = rowsRead();
    if (list.length >= MAXR) return;
    list.push({});
    rowsDraw(list);
    var all = $("cr-rows").querySelectorAll(".cr-row");
    all[all.length - 1].querySelector("input").focus();
    edited();
  });
  $("cr-rows").addEventListener("click", function (e) {
    var b = e.target.closest("[data-del]");
    if (!b) return;
    var k = +b.getAttribute("data-del"), list = rowsRead();
    list.splice(k, 1);
    rowsDraw(list);
    // the rows are drawn again: the focus goes to the delete button now at the same place (or the last one)
    var bs = $("cr-rows").querySelectorAll("[data-del]");
    (bs[Math.min(k, bs.length - 1)] || $("cr-add")).focus();
    edited();
  });
  $("cr-save").addEventListener("click", function () {
    save(false);
  });
  $("cr-view").addEventListener("click", function () {
    view($("cr-print").hidden);
  });
  $("cr-pdf").addEventListener("click", function () {
    view(true);
    window.print();
  });
  $("cr-new").addEventListener("click", function () {
    if (!window.confirm("ล้างข้อมูลในฟอร์มนี้? คำขอที่บันทึกในบัญชีแล้วไม่ถูกลบ")) return;
    job = null;
    dirty = false;
    pending = false;
    srv = null;
    cid = rid();
    unsure = [];
    who = tokKey();
    clearTimeout(tmr);
    $("cr-conf").hidden = true;
    write(blank());
    errs([]);
    view(false);
    try {
      localStorage.removeItem(DK);
    } catch (e) {}
      stateShow();
    acctDraw();
    say("ล้างฟอร์มแล้ว");
  });
  $("cr-acct").addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]"), d = e.target.closest("[data-deljob]");
    if (o) {
      var id = o.getAttribute("data-open");
      // also for the request that is open now: the account copy replaces the edits of this browser
      if (dirty && hasText(read()) && !window.confirm(job && job.id === id
        ? "ฟอร์มนี้มีข้อมูลที่แก้ในเครื่องนี้และยังไม่ได้บันทึกในบัญชี เปิดฉบับในบัญชีแทนหรือไม่? ข้อมูลที่แก้ในเครื่องนี้จะถูกแทนที่และหายไป"
        : "ฟอร์มนี้มีข้อมูลที่ยังไม่ได้บันทึกในบัญชี เปิดคำขออื่นแทนหรือไม่? ข้อมูลที่ยังไม่บันทึกจะหายจากเครื่องนี้")) return;
      openJob(id);
    }
    if (d) delJob(d.getAttribute("data-deljob"));
  });
  $("cr-use").addEventListener("click", function () {
    if (!srv) return;
    take(srv);
    srv = null;
    $("cr-conf").hidden = true;
    store();
    acctDraw();
    say("ใช้ฉบับในบัญชีแล้ว");
  });
  $("cr-over").addEventListener("click", function () {
    if (!srv) return;
    var v = jobOk(srv);
    save(false, v ? v.ver : 0); // save clears srv and closes the box only after its checks pass
  });
  window.addEventListener("beforeprint", function () { // the browser's own print command also gets the print copy
    if ($("cr-print").hidden) view(true);
  });
  // back online: a network error is sent again (after settle), a slow answer is only checked · never for another sign-in
  window.addEventListener("online", function () {
    if (busy || !signed() || who !== tokKey()) return;
    if (pending === "net") save(true);
    else if (pending === "slow") recheck();
  });

  /* ---------- a draft of another sign-in (a shared browser) ---------- */
  // the draft was written under another sign-in: its waiting send is never made by itself, and its account link is used
  // only when the server says the job belongs to the member signed in now (jobGet answers only for the owner)
  function ownCheck() {
    var tk = tokKey(), p0 = who, other = "ฉบับร่างในเครื่องนี้บันทึกไว้ตอนเข้าสู่ระบบครั้งก่อนหรือด้วยบัญชีอื่น · เก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งเข้าบัญชีเอง · ตรวจข้อมูลก่อนกด บันทึกในบัญชี หรือกด ล้างฟอร์ม";
    if (!tk || who === tk) return Promise.resolve();
    if (!job && !pending && !unsure.length) { // nothing of the account in the draft: only its text, kept in this browser
      if (who && hasText(read())) say(other); // who "" = written while signed out: the text of this browser user
      who = tk;
      store();
      return Promise.resolve();
    }
    clearTimeout(tmr);
    if (!job) {
      pending = false;
      who = tk;
      dirty = true;
      store();
      if (hasText(read())) say(other);
      return Promise.resolve();
    }
    /* the job is checked before anything changes: pending is not cleared and nothing is stored until the answer, so a
       failed check keeps the waiting send for the next visit. Nothing is sent meanwhile: who still differs from tk, and
       the online event and the start-up resend both stop on that. */
    var id0 = job.id;
    return B.call("jobGet", { id: id0 }).then(function () { // the same member signed in again
      who = tk;
      store();
    }, function (e) {
      if (!(e && e.message === "ไม่พบงานนี้")) { // no network, busy: checked again on the next visit (who stays)
        store();
        say("ตรวจไม่ได้ว่าฉบับร่างในเครื่องนี้เป็นของบัญชีที่เข้าสู่ระบบอยู่หรือไม่ · เก็บไว้ในเครื่องนี้ ไม่ส่งเข้าบัญชีเอง · ตรวจอีกครั้งเมื่อเปิดหน้านี้ครั้งหน้า",
          true, true);
        return;
      }
      if (job && job.id === id0 && who === p0) { // not this member's job (or gone): the link is dropped
        job = null;
        unsure = [];
        cid = rid(); // a new draft id: the draft no longer belongs to that request
        pending = false;
        dirty = true;
        who = tk;
        store();
      }
      say(other);
    });
  }

  /* ---------- start: the draft of this browser, then ?job= or ?item= ---------- */
  var P = new URLSearchParams(location.search), d0 = draftGet(), want = String(P.get("job") || ""),
    item = String(P.get("item") || "").replace(/[^\w.-]/g, "").slice(0, 12);
  if (d0) {
    write(d0.form);
    job = jobOk(d0.job);
    dirty = !!d0.dirty || !job;
    pending = d0.pending === "slow" ? "slow" : d0.pending ? "net" : false; // true = a draft of the first version
    cid = RID.test(String(d0.cid)) ? d0.cid : rid();
    unsure = (Array.isArray(d0.unsure) ? d0.unsure : []).filter(function (x, i, a) {
      return RID.test(String(x)) && a.indexOf(x) === i;
    }).slice(-8);
    who = WHO.test(String(d0.who || "")) ? d0.who : "";
  } else {
    write(blank());
    cid = rid();
    who = tokKey();
  }
  if (!f.elements.date.value) f.elements.date.value = today();
  var unsaved = dirty && hasText(read());
  if (item && sheetOk(item)) {
    if (!f.elements.sheet.value && !unsaved) f.elements.sheet.value = item;
    else if (f.elements.sheet.value !== item) say("ฟอร์มนี้มีฉบับร่างของงานอื่นค้างอยู่ · กด ล้างฟอร์ม เพื่อเริ่มคำขอใหม่");
  }
  stateShow();
  ownCheck().then(acctLoad).then(function () {
    if (!signed()) {
      if (JOB_ID.test(want)) say("เข้าสู่ระบบก่อน เพื่อเปิดคำขอที่บันทึกในบัญชี");
      return;
    }
    unsaved = dirty && hasText(read()); // ownCheck may have changed it
    // ?job= opens the account copy, unless this browser has edits that are not in the account yet
    if (JOB_ID.test(want) && !unsaved) return openJob(want, true);
    if (JOB_ID.test(want)) say(job && job.id === want ? "ฉบับในเครื่องนี้ยังไม่ได้ส่งเข้าบัญชี · กด บันทึกในบัญชี เพื่อส่ง"
      : "ฟอร์มนี้มีข้อมูลที่ยังไม่ได้บันทึกในบัญชี · กด เปิด ในรายการด้านบน เพื่อเปิดคำขอจากบัญชีแทน");
    if (who !== tokKey()) return; // a draft of another sign-in that could not be checked: nothing is sent
    if (pending === "net" && navigator.onLine !== false) return save(true);
    if (pending === "slow") return recheck();
  });
})();
