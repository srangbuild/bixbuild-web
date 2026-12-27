/* doc-lock.js (24 Dec 2026, owner order): what a person can change in a document, and what is locked.
   Locked: a stop point H (its mark, its text, its row), our limit with its source, the warnings, the key of the marks, the standards
   and laws, the licence line. Free: all other texts, the job data, the notes, own items. Another item can be left out with a reason.
   A value of the project stands beside our limit, never in its place. The print lists each change before the signatures.
   doc.js draws the sheet and then calls: set, put, take, edit, tick, add, seal. doc-brand.js calls brand. The record is in doc-record.js. */
(function () {
  "use strict";
  var R = window.DocRecord, esc = window.escHtml, ROW = "tr[data-i]", RES = ["C", "NC", "NA"];
  var box = null, d = null, c = null, opt = null; // the sheet, the document, the index of its content, the functions of doc.js
  var S = null, src = {}, units = {}, locks = [], map = null; // the changes that are more than typed text · our items · texts that can change · locked parts
  var start = {}, before = {}; // the text of each field at the start, now and in the document before it
  var editing = false, who = "", told = "", drawn = ""; // the name in the last question · what a person must know about the opened job · the printed list

  /* the words on paper are Thai and English. A document in another language shows the English words */
  var TXT = {
    th: {
      title: "การเปลี่ยนแปลงในชุดนี้",
      none: "ไม่มีการเปลี่ยนแปลง",
      no: "ข้อ",
      what: "สิ่งที่เปลี่ยน",
      info: "รายละเอียด",
      by: "ผู้แก้ / วันที่",
      left: "ซ่อนข้อนี้",
      na: "ไม่เกี่ยวข้อง (N/A)",
      value: "ค่าของโครงการ",
      text: "แก้ข้อความ",
      own: "ข้อที่ผู้ใช้เพิ่ม",
      where: "อยู่ท้ายตารางข้อตรวจ",
      why: "เหตุผล",
      from: "ที่มา",
      noFrom: "ไม่ได้ใส่ที่มา",
      was: "ข้อความเดิม"
    },
    en: {
      title: "CHANGES IN THIS COPY", // capitals like the other headings of the English sheet
      none: "No change",
      no: "Item",
      what: "Change",
      info: "Details",
      by: "Changed by / date",
      left: "Left out",
      na: "Not applicable (N/A)",
      value: "Project value",
      text: "Text changed",
      own: "Items added by the user",
      where: "at the end of the check table",
      why: "Reason",
      from: "Source",
      noFrom: "no source given",
      was: "Original text"
    }
  };
  /* one short sentence for each lock, on the screen */
  var WHY = {
    h: "จุดหยุดรอตรวจ (H) แก้หรือซ่อนไม่ได้ ถ้างานนี้ไม่มี ให้ติ๊ก N/A แล้วใส่เหตุผล",
    free: "จุดหยุดรอตรวจ (H) แก้หรือซ่อนไม่ได้ ถ้างานนี้ไม่มี ให้เขียนเหตุผลในช่องหมายเหตุ",
    // the free sheet has no N/A column
    limit: "ค่าเกณฑ์และที่มาแก้ไม่ได้ ถ้าโครงการใช้ค่าอื่น ให้กด ค่าของโครงการ",
    warn: "คำเตือนและคำอธิบายเครื่องหมายแก้ไม่ได้ เพื่อให้ทุกคนอ่านใบนี้ตรงกัน",
    law: "ชื่อมาตรฐานและกฎหมายแก้ไม่ได้ เพื่อให้ตรวจที่มาของค่าได้",
    lic: "บรรทัดสิทธิ์และคำอธิบายของใบแก้ไม่ได้",
    box: "ข้อความนี้ต้องมีตัวหนังสือ และมีช่องกรอกเท่าเดิม",
    n500: "ช่องนี้พิมพ์ได้ไม่เกิน 500 ตัวอักษร",
    n200: "ช่องนี้พิมพ์ได้ไม่เกิน 200 ตัวอักษร"
  };
  var LOCKED = {
    warn: ".warn,.sh1,.lgd,.use li:nth-child(2),.cmpb",
    law: ".annex > h3,.refs,.stdc,.lawc",
    lic: ".lic,.fine,.up"
  };
  /* the texts that can change, outside the check items. The key is the start of the id of the text */
  var FREE = {
    ti: ".ti h1,.ti h2",
    kd: ".ti small",
    th: ".chk thead",
    st: "tr.st td",
    h3: "h3:not(.annex > h3)",
    rh: ".rec thead",
    rs: ".res",
    s2: ".sh2",
    sg: ".sig h4",
    us: ".use li:not(:nth-child(2))",
    nt: ".nt > b",
    rp: ".rp > b",
    ad: ".addn",
    or: ".ordb"
  };

  function $(id) {
    return document.getElementById(id);
  }
  function all(root, sel) {
    return [].slice.call(root.querySelectorAll(sel));
  }
  function gone(e) {
    if (e && e.parentNode) e.parentNode.removeChild(e);
  }
  function tr(t) {
    return window.I18N_TR ? window.I18N_TR(t) : t;
  }
  function langs() {
    return [d.lang1, d.lang2, d.lang3].filter(Boolean);
  }
  function langOf(e) {
    var x = e.closest("[lang]");
    return x ? x.getAttribute("lang") : "";
  }
  function row(id) {
    return box.querySelector('tr[data-i="' + id + '"]');
  }
  function idOf(e) { // the item of a row, or of something in it
    return e.closest(ROW).getAttribute("data-i");
  }
  function isStop(id) {
    return !!c.by[id] && c.by[id].p === "H";
  }
  function words(k) { // one of our words in the languages of the document
    var ks = [];
    langs().forEach(function (l) {
      var x = l === "th" ? "th" : "en";
      if (ks.indexOf(x) < 0) ks.push(x);
    });
    return ks.map(function (x, i) {
      return "<span" + (i ? ' class="l2"' : "") + ' lang="' + x + '">' + esc(TXT[x][k]) + "</span>";
    }).join(" ");
  }

  /* ---------- a text with boxes: "____" stands for a box ---------- */
  function plainOf(e) { // our buttons and the project value do not belong to the text
    var x = e.cloneNode(true);
    all(x, ".noprint,.pv,.fb > .bn").forEach(gone);
    all(x, ".bl,.bn,.w").forEach(function (b) {
      b.textContent = "____";
    });
    return x.textContent.replace(/\s+/g, " ").trim();
  }
  function fill(u, text) { // the boxes stay, with their values
    u.e.textContent = "";
    text.split(/_{2,}/).forEach(function (part, i) {
      var slot = u.slots[i - 1], unit = slot && slot.lastChild && slot.lastChild.nodeType === 3 && slot.classList.contains("fb")
        ? slot.lastChild.nodeValue : "";
      if (slot) u.e.appendChild(slot);
      if (unit && part.indexOf(unit) === 0) part = part.slice(unit.length); // "mm" after a box belongs to the box
      if (part) u.e.appendChild(document.createTextNode(part));
    });
  }

  /* ---------- every field gets its id: sheet, item, field ---------- */
  function boxes(holder, id) { // the boxes of one text. When the languages do not have the same boxes, each language has its own
    var list = all(holder, ".bl").filter(function (e) {
      return e.closest(".weak,.ptx,td") === holder;
    }), n = {}, own = list.some(function (e) {
      return !!e.closest(".l2");
    });
    list.forEach(function (e) {
      var k = own ? "." + langOf(e) : "";
      n[k] = (n[k] || 0) + 1;
      e.setAttribute("data-f", id + k + "." + n[k]);
    });
  }
  function nameRow(t) {
    var id = idOf(t), cr = t.querySelector("td.cr"), weak = cr.querySelector(".weak"), note = t.querySelector("td.w,.ph .w");
    boxes(t.querySelector("td.it"), id + ".it");
    boxes(cr, id + ".cr");
    if (weak) boxes(weak, id + ".wk");
    all(cr, ".pick").forEach(function (p, i) {
      boxes(p.querySelector(".ptx"), id + ".cr.o" + (i + 1));
      p.querySelector("input").setAttribute("data-f", id + ".pick");
      p.querySelector("input").setAttribute("data-n", String(i));
    });
    all(t, "td.bx").forEach(function (e, i) {
      e.setAttribute("data-f", id + ".res");
      e.setAttribute("data-r", RES[i]);
    });
    if (note) note.setAttribute("data-f", id + (note.tagName === "TD" ? ".note" : ".photo"));
  }
  function nameBlock(b) { // data-k = the name of a block of fields (doc.js). In a table the id holds the line and the column
    var k = b.getAttribute("data-k"), list = all(b, ".w,.iv,.bl");
    list.forEach(function (e, i) {
      e.setAttribute("data-f", k + (e.tagName === "TD" ? "." + e.parentNode.rowIndex + "." + (e.cellIndex
        + 1)
        : list.length > 1 ? "." + (i + 1) : ""));
    });
    all(b, ".tick").forEach(function (e, i) {
      e.setAttribute("data-f", k + ".t" + (i + 1));
    });
  }
  function isText(e) {
    return !e.matches(".bx,.tick,input");
  }
  function findUnits() {
    units = {};
    function add(id, e) {
      units[id] = {
        e: e,
        ours: plainOf(e),
        on: 0,
        slots: all(e, ".fb,.bn").filter(function (x) {
          return !x.parentNode.closest(".fb");
        })
      };
    }
    Object.keys(FREE).forEach(function (k) {
      var n = {};
      all(box, FREE[k]).forEach(function (area) {
        (area.matches("[lang]") ? [area] : all(area, "[lang]")).forEach(function (e) {
          var l = langOf(e);
          n[l] = (n[l] || 0) + 1;
          add(k + "." + n[l] + "." + l, e);
        });
      });
    });
    c.items.forEach(function (it) {
      if (it.p !== "H") ["it", "hw"].forEach(function (k) {
        all(row(it.id), "td." + k + " [lang]").forEach(function (e) {
          add(it.id + "." + k + "." + langOf(e), e);
        });
      });
    });
  }
  function findLocks() {
    locks = all(box, Object.keys(LOCKED).map(function (k) {
      return LOCKED[k];
    }).join()).filter(function (e) {
      return !e.closest(".chg");
    });
    c.items.forEach(function (it) {
      locks = locks.concat(all(row(it.id), "td.n,td.pt,td.cr" + (it.p === "H" ? ",td.it" : "")));
    });
    locks = locks.map(function (e) {
      return [e, plainOf(e)];
    });
  }
  function relock() { // the names of the laws came in the language of the sheet
    Object.keys(units).forEach(function (id) {
      if (!units[id].on) units[id].ours = plainOf(units[id].e);
    });
    findLocks();
  }
  function cells() { // the ids of the fields in the order of a record of version 1, without the parts that version 1 did not know
    var mine = S.added.filter(function (a) {
      return a.src !== "brand";
    }).map(function (a) {
      return a.id;
    });
    function ids(sel, attr) {
      return all(box, sel).filter(function (e) {
        return !e.closest(".pv") && !(e.closest(ROW) && mine.indexOf(idOf(e)) >= 0);
      }).map(function (e) {
        var id = e.getAttribute("data-f");
        return attr ? [id, attr === 1 ? "1" : e.getAttribute(attr)] : id;
      });
    }
    return {
      t: ids(".w,.iv,.bl"),
      bx: ids("td.bx", "data-r"),
      tk: ids(".tick", 1),
      pk: ids(".pick input", "data-n")
    };
  }

  /* doc.js drew a new sheet */
  function set(sheet, doc, index, functions) {
    var n = 0;
    box = sheet;
    d = doc;
    if (index !== c) told = ""; // another document. The same one can be drawn again (doc.js redraw)
    c = index;
    opt = functions;
    editing = false;
    src = {};
    d.stages.forEach(function (st) {
      st.items.forEach(function (r) {
        src[c.items[n++].id] = r;
      });
    });
    all(box, "[data-k]").forEach(nameBlock);
    all(box, ROW).forEach(nameRow);
    findUnits();
    findLocks();
    before = start;
    start = {};
    all(box, "[data-f]").filter(isText).forEach(function (e) {
      start[e.getAttribute("data-f")] = e.textContent;
    });
    S = state(R.blank(c, langs()));
    map = cells();
    refresh(true);
  }
  function state(rec) {
    var s = {
      hidden: rec.hidden.slice(),
      added: rec.added.slice(),
      own: {},
      na: {},
      far: [],
      log: rec.log.slice(),
      rest: rec.rest.slice(),
      old: rec.old
    };
    rec.own.forEach(function (w) {
      s.own[w.id] = { value: w.value, doc: w.doc, on: w.on };
    });
    Object.keys(rec.items).forEach(function (id) {
      var x = rec.items[id], own = s.added.filter(function (a) {
        return a.id === id;
      })[0];
      if (x.res === "NA" && isStop(id)) s.na[id] = { why: x.why, by: x.by, on: x.on };
      if (own) {
        own.res = x.res || "";
        own.note = x.note || "";
      }
    });
    return s;
  }

  /* ---------- own items (P.1 to P.20): the standing items of a yearly plan, and the items that a person adds here ---------- */
  function readOwn() { // what stands on the page now
    S.added.forEach(function (a) {
      var t = a.id && row(a.id);
      if (!t) return;
      ["text", "limit", "how", "note"].forEach(function (k) {
        var e = t.querySelector('[data-f="' + a.id + "." + k + '"]');
        if (e) a[k] = e.textContent.trim();
      });
      a.res = resOf(t);
    });
    Object.keys(S.own).forEach(function (id) {
      var v = box.querySelector('[data-f="' + id + '.own.value"]'), f = box.querySelector('[data-f="'
        + id + '.own.doc"]');
      if (!v) return;
      S.own[id].value = v.textContent.trim();
      S.own[id].doc = f.textContent.trim();
    });
  }
  function ownRow(a) {
    function td(cls, k, on) {
      return '<td class="' + cls + '"' + (on ? ' data-f="' + a.id + "." + k + '"' + opt.ce : "") + ">"
        + esc(a[k] || "") + "</td>";
    }
    function mark(r) {
      return '<td class="bx' + (a.res === r ? " on" : "") + '" data-f="' + a.id + '.res" data-r="' + r
        + '"></td>';
    }
    var mine = a.src !== "brand";
    return '<tr data-i="' + a.id + '"><td class="n">' + a.id + "</td>" + (d.owned ? '<td class="pt"><b class="'
      + a.p + '">' + a.p
      + "</b></td>" : "") + td("it", "text", mine) + td("w", "limit", true) + (d.owned ? td("hw",
        "how", mine) : "")
      + (d.owned ? RES : RES.slice(0, 2)).map(mark).join("") + td("w", "note", true) + "</tr>";
  }
  function drawOwn() {
    var table = box.querySelector("table.chk"), sg = ' data-own="1" data-sg="' + d.stages.length + '">';
    all(table, "tbody[data-own]").forEach(gone);
    S.added.forEach(function (a, i) {
      a.id = "P." + (i + 1);
    });
    // the same form as a stage: the name stays with the first row, so a long list can go on the next page
    if (S.added.length) table.insertAdjacentHTML("beforeend", '<tbody class="sg"' + sg + '<tr class="st"><td colspan="'
      + (d.owned ? 9 : 6) + '">' + words("own") + "</td></tr>" + ownRow(S.added[0]) + "</tbody>" + (S.added.length > 1
        ? "<tbody" + sg + S.added.slice(1).map(ownRow).join("") + "</tbody>" : ""));
    if (editing) edit(true);
  }
  function add() { // an empty own item
    readOwn();
    if (S.added.length >= R.MAX.own) {
      tip($("addRow"), tr("เพิ่มได้ไม่เกิน 20 ข้อ"));
      return;
    }
    S.added.push({ p: "S", text: "", limit: "", how: "", src: "own", res: "", note: "" });
    drawOwn();
    R.note(S, "add", "P." + S.added.length, "", "");
    refresh();
    row("P." + S.added.length).querySelector(".it").focus();
  }
  function brand(list) { // the standing items of a yearly plan. An item that left the list stays when it has a value
    readOwn();
    S.added = S.added.filter(function (a) {
      if (a.src === "brand" && list.indexOf(a.text) < 0) a.src = a.limit || a.note || a.res ? "own" : "";
      return !!a.src;
    });
    list.forEach(function (t) {
      if (S.added.length < R.MAX.own && !S.added.some(function (a) {
        return a.text === t;
      })) S.added.push({ p: "S", text: t, limit: "", how: "", src: "brand", res: "", note: "" });
    });
    drawOwn();
    map = cells();
    refresh(true);
  }

  /* ---------- the value of the project, beside our limit ---------- */
  function valueBox(id) {
    var cr = row(id).querySelector("td.cr"), o = S.own[id], e = document.createElement("div");
    function line(k, f, v) {
      return "<div><b>" + words(k) + '</b> <span class="w" data-f="' + id + ".own." + f + '"' + opt.ce
        + ">" + esc(v) + "</span></div>";
    }
    if (cr.querySelector(".pv")) return;
    e.className = "pv";
    e.innerHTML = line("value", "value", o.value) + line("from", "doc", o.doc);
    cr.insertBefore(e, cr.querySelector(".noprint"));
  }
  function dropEmpty() { // a project value without text is not printed
    readOwn();
    Object.keys(S.own).forEach(function (id) {
      if (S.own[id].value || S.own[id].doc) return;
      delete S.own[id];
      gone(row(id).querySelector(".pv"));
    });
  }

  /* ---------- results and left out items ---------- */
  function resOf(t) {
    var on = t.querySelector("td.bx.on");
    return on ? on.getAttribute("data-r") : "";
  }
  function setRes(t, res) {
    var id = idOf(t), from = resOf(t), listed = S.na[id];
    all(t, "td.bx").forEach(function (e) {
      e.classList.toggle("on", e.getAttribute("data-r") === res);
    });
    if (from) R.note(S, "res", id, from, res);
    if (res !== "NA") delete S.na[id];
    if (listed || S.na[id]) refresh();
  }
  function tick(cell) { // one result in each row. A stop point needs a reason and a name for "not applicable"
    var t = cell.closest("tr"), id = idOf(t), res = cell.getAttribute("data-r");
    if (cell.classList.contains("on")) setRes(t, "");
    else if (res !== "NA" || !isStop(id)) setRes(t, res);
    else ask(id, {
      title: "ข้อนี้เป็นจุดหยุดรอตรวจ (H)",
      info: "ถ้างานนี้ไม่มีข้อนี้จริง ให้ใส่เหตุผลและชื่อ ข้อนี้ยังอยู่ในใบ และเหตุผลจะพิมพ์ก่อนช่องลงชื่อ",
      ok: "ตั้งเป็นไม่เกี่ยวข้อง (N/A)",
      name: true
    }, function (why, by) {
      S.na[id] = { why: why, by: by, on: Date.now() };
      R.note(S, "na", id, "", why);
      setRes(t, "NA");
    });
  }
  function leaveOut(t) {
    var id = idOf(t), at = +id.slice(2) - 1, a, all3 = all(box, ".rm"), next = all3[all3.indexOf(t.querySelector(".rm"))
      + 1];
    if (isStop(id)) return;
    if (/^P\./.test(id)) {
      readOwn();
      a = S.added[at];
      if ((a.text || a.limit || a.note || a.res) && !window.confirm(tr("ลบข้อนี้พร้อมค่าที่กรอกหรือไม่"))) return;
      R.note(S, "drop", id, a.text, "");
      S.added.splice(at, 1);
      drawOwn();
      refresh();
    } else ask(id, {
      title: "ซ่อนข้อนี้จากใบ",
      info: "ข้อที่ซ่อนจะไม่อยู่ในตาราง แต่ชื่อข้อและเหตุผลจะพิมพ์ก่อนช่องลงชื่อ ใส่กลับได้ทุกเวลา",
      ok: "ซ่อนข้อนี้"
    }, function (why, by) {
      S.hidden.push({ id: id, reason: why, by: by, on: Date.now() });
      R.note(S, "left", id, "", why);
      refresh();
      if (next && next.isConnected) next.focus(); // a person with a keyboard goes on from here
    });
  }
  function putBack(id) {
    S.hidden = S.hidden.filter(function (h) {
      return h.id !== id;
    });
    R.note(S, "back", id, "", "");
    refresh();
  }
  function isLeft(id) {
    return S.hidden.some(function (h) {
      return h.id === id;
    });
  }
  function showRows() { // a stage without a row has no name on the sheet
    all(box, ROW).forEach(function (t) {
      t.hidden = isLeft(idOf(t));
    });
    all(box, "table.chk tbody.sg").forEach(function (b) {
      b.rows[0].hidden = !all(box, 'table.chk tbody[data-sg="' + b.getAttribute("data-sg") + '"] ' + ROW).some(function (t) {
        return !t.hidden;
      });
    });
  }

  /* a question with a reason. o.name: the name is necessary too */
  function ask(id, o, done) {
    var g = document.createElement("dialog"), from = document.activeElement, f;
    g.className = "fpdlg dlk";
    g.setAttribute("aria-labelledby", "dlkT");
    g.innerHTML = '<form class="fpin" novalidate><h2 id="dlkT">' + esc(o.title) + '</h2><p class="lki" data-noi18n="1"><b>'
      + esc(c.by[id].no) + "</b> " + esc(src[id].it[0].replace(/_{2,}/g, "…")) + "</p><p>" + esc(o.info)
      + '</p><label><span>เหตุผล</span><textarea name="why" rows="3" maxlength="' + R.MAX.note + '"></textarea></label><label><span>'
      + (o.name ? "ชื่อผู้ตัดสินใจ" : "ชื่อผู้แก้ (ไม่บังคับ)") + '</span><input type="text" name="by" maxlength="'
      + R.MAX.name
      + '" autocomplete="name"></label><p class="msg bad" role="alert" hidden>' + (o.name ? "ใส่เหตุผลและชื่อก่อน" : "ใส่เหตุผลก่อน")
      + '</p><p class="row"><button class="b pri sm" type="submit">' + esc(o.ok) + '</button> <button class="b line sm" type="button" data-close="1">ปิด</button></p></form>';
    document.body.appendChild(g);
    f = g.querySelector("form");
    f.elements.by.value = who;
    f.addEventListener("submit", function (ev) {
      var why = f.elements.why.value.trim(), by = f.elements.by.value.trim();
      ev.preventDefault();
      if (!why || (o.name && !by)) {
        f.querySelector(".msg").hidden = false;
        f.elements[why ? "by" : "why"].focus();
        return;
      }
      who = by;
      g.close();
      done(why, by);
    });
    g.addEventListener("click", function (ev) {
      if (ev.target === g || ev.target.closest("[data-close]")) g.close();
    });
    g.addEventListener("close", function () {
      gone(g);
      if (from && from.isConnected && from.focus) from.focus();
    });
    g.showModal();
  }

  /* ---------- the printed list of changes, before the signatures ---------- */
  function day(on) {
    return on ? new Date(on).toLocaleDateString("en-GB") : "";
  }
  function info(x) {
    var l = langs()[0], r = src[x.id];
    function part(k, text, lang) {
      return "<div>" + (k ? "<b>" + words(k) + ":</b> " : "") + "<span" + (lang ? ' lang="' + lang + '"' : "")
        + ">" + esc(text) + "</span></div>";
    }
    if (x.kind === "left" || x.kind === "na") return part("", r.it[0], l) + part("why", x.why);
    if (x.kind === "value") return part("", x.value) + (x.doc ? part("from", x.doc) : "<div>" + words("noFrom")
      + "</div>");
    if (x.kind === "text") return part("was", units[x.id].ours, langOf(units[x.id].e));
    return "<div>" + words("where") + "</div>";
  }
  function changes() {
    return R.changes(take(), c).filter(function (x) {
      return x.kind !== "text" || units[x.id];
    });
  }
  function block() {
    var sig = box.querySelector(".sig"), at = sig && (sig.closest('[data-part="sign"]') || sig.closest(".keep")),
      e, list = changes();
    drawn = JSON.stringify(list);
    all(box, ".chg").forEach(gone);
    if (!at || (!list.length && !d.owned)) return;
    e = document.createElement(list.length ? "div" : "p");
    e.className = "chg" + (list.length ? "" : " chg0");
    e.setAttribute("data-n", String(list.length));
    e.innerHTML = list.length ? "<h3>" + words("title") + '</h3><table class="rec"><thead><tr><th style="width:15mm">'
      + words("no")
      + '</th><th style="width:33mm">' + words("what") + "</th><th>" + words("info") + '</th><th style="width:33mm">'
      + words("by")
      + "</th></tr></thead><tbody>" + list.map(function (x) {
        return "<tr><td>" + esc(x.no) + (x.p === "H" ? " H" : "") + "</td><td>" + words(x.kind) + "</td><td>"
          + info(x) + "</td><td>"
          + [x.by ? esc(x.by) : "", day(x.on)].filter(Boolean).join("<br>") + "</td></tr>";
      }).join("") + '</tbody></table><p class="chgn">' + (d.lab.edited || []).map(function (t, i) {
        return "<span" + (i ? ' class="l2"' : "") + ' lang="' + langs()[i] + '">' + esc(t) + "</span>";
      }).join(" ") + "</p>" : "<b>" + words("title") + ":</b> " + words("none");
    at.parentNode.insertBefore(e, at);
  }

  /* above the sheet: what a person must know after a saved job came back, the left out items, the values that found no item */
  function panel() {
    var host = $("lockBox"), h = told ? '<p class="dn lkl" data-noi18n="1">' + esc(told) + "</p>" : "";
    if (!host) return;
    if (S.hidden.length) h += '<div class="dn lkl"><b>ข้อที่ซ่อนจากใบนี้</b><ul>' + S.hidden.map(function (x) {
      return '<li><span data-noi18n="1"><b>' + esc(c.by[x.id].no) + "</b> " + esc(src[x.id].it[0].replace(/_{2,}/g,
        "…"))
        + '</span><br><span>เหตุผล</span>: <span data-noi18n="1">' + esc(x.reason) + '</span> <button type="button" class="b line sm" data-back="'
        + esc(x.id) + '">ใส่กลับ</button></li>';
    }).join("") + "</ul></div>";
    if (S.rest.length) h += '<div class="dn lkl"><b>ค่าจากงานเดิมที่ยังไม่ได้ใส่ในใบ</b><p>ระบบไม่แน่ใจว่าค่าเหล่านี้เป็นของข้อไหน ดูแล้วพิมพ์ลงข้อที่ถูกต้อง</p><ul>'
      + S.rest.map(function (x) {
        var no = c.by[x.id] ? c.by[x.id].no : /^P\./.test(x.id) ? x.id : "";
        return "<li>" + (no ? '<span>ข้อที่</span> <b data-noi18n="1">' + esc(no) + "</b>: " : "") + '<span data-noi18n="1">'
          + esc(x.value)
          + "</span></li>";
      }).join("") + '</ul><button type="button" class="b line sm" data-rest="1">ใส่ครบแล้ว ลบรายการนี้</button></div>';
    host.innerHTML = h;
  }
  function refresh(quiet, typing) { // quiet: doc.js cuts the pages by itself · typing: a pause in the typing (soon)
    clearTimeout(wait);
    wait = 0;
    showRows();
    block();
    panel();
    opt.parts();
    if (!quiet) opt.changed(typing);
  }
  /* 27 Dec 2026: the list of changes is drawn in a pause, not while the person goes to the next field. The save, the print and
     the PDF file call seal(), so the list is always complete there. */
  var wait = 0;
  function soon() {
    clearTimeout(wait);
    wait = setTimeout(function () {
      if (box && d) refresh(false, true);
    }, 700);
  }
  function fresh(typing) { // the browser does not always say that the typing ended, for example when another window comes to the front
    dropEmpty();
    if (JSON.stringify(changes()) !== drawn) refresh(false, typing);
  }

  /* ---------- the page as a record, and a record on the page ---------- */
  function take() {
    var rec = R.blank(c, langs());
    function item(id) {
      if (c.by[id]) rec.keys[id] = c.by[id].keys;
      return rec.items[id] || (rec.items[id] = {});
    }
    readOwn();
    all(box, "[data-f]").forEach(function (e) {
      var id = e.getAttribute("data-f"), m = R.ITEM.exec(id), v, it;
      if (!isText(e)) {
        if (!(e.tagName === "INPUT" ? e.checked : e.classList.contains("on"))) return;
        if (!m) rec.page[id] = "1";
        else if (m[2] === "pick") item(m[1]).pick = +e.getAttribute("data-n");
        else item(m[1]).res = e.getAttribute("data-r");
        return;
      }
      v = e.textContent;
      if (v === (start[id] || "") || (m && /^(text|limit|how|own\.\w+)$/.test(m[2]))) return; // nothing typed, or it is in S
      if (!m) rec.page[id] = v;
      else if (/^(note|photo)$/.test(m[2])) item(m[1])[m[2]] = v;
      else {
        it = item(m[1]);
        (it.val = it.val || {})[m[2]] = v;
      }
    });
    Object.keys(S.na).forEach(function (id) {
      var it = rec.items[id];
      if (!it || it.res !== "NA") return;
      it.why = S.na[id].why;
      it.by = S.na[id].by;
      it.on = S.na[id].on;
    });
    rec.hidden = S.hidden.slice();
    rec.added = S.added.map(function (a) {
      return {
        id: a.id,
        p: a.p,
        text: a.text,
        limit: a.limit,
        how: a.how,
        src: a.src
      };
    });
    Object.keys(S.own).forEach(function (id) {
      if (S.own[id].value || S.own[id].doc) rec.own.push({
        id: id,
        value: S.own[id].value,
        doc: S.own[id].doc,
        on: S.own[id].on
      });
    });
    Object.keys(units).forEach(function (id) {
      var u = units[id], t = plainOf(u.e);
      if (t === u.ours) return;
      u.on = u.on || Date.now();
      rec.text.push({ id: id, to: t, k: R.finger(u.ours), on: u.on });
    });
    rec.text = rec.text.concat(S.far);
    rec.hidden.concat(rec.own, rec.text).forEach(function (x) {
      var m = R.ITEM.exec(x.id);
      if (m && c.by[m[1]]) rec.keys[m[1]] = c.by[m[1]].keys;
    });
    c.tables.forEach(function (k, i) {
      rec.keys["rec." + i] = k;
    });
    rec.log = S.log;
    rec.rest = S.rest;
    if (S.old) rec.old = S.old;
    return rec;
  }
  /* raw = a saved job of version 2 or 1. doc.js draws a new sheet before it calls put or open.
     form = true: a text that the person just typed in the form above goes before the text on the old sheet */
  function put(raw, form) {
    var free = {}, rep;
    Object.keys(units).forEach(function (id) {
      free[id] = units[id].ours;
    });
    readOwn();
    rep = raw && raw.v === 2 ? R.read(raw, c, free, langs()) : R.fromOld(raw, c, map, langs(), S.added);
    if (rep) apply(rep.rec, form);
    return rep;
  }
  function apply(rec, form) {
    var used = {}, standing = S.added.filter(function (a) {
      return a.src === "brand";
    });
    S = state(rec);
    S.added.forEach(function (a) { // the saved items stay. A new standing item of the plan comes after them
      var i = standing.map(function (b) {
        return b.text;
      }).indexOf(a.text);
      if (a.src === "brand" && i < 0) a.src = "own";
      if (i >= 0) standing.splice(i, 1);
    });
    S.added = S.added.concat(standing).slice(0, R.MAX.own);
    drawOwn();
    Object.keys(S.own).forEach(valueBox);
    rec.text.forEach(function (t) {
      if (!units[t.id]) return S.far.push(t);
      fill(units[t.id], t.to);
      units[t.id].on = t.on;
    });
    all(box, "[data-f]").forEach(function (e) {
      var id = e.getAttribute("data-f"), m = R.ITEM.exec(id), it = m && rec.items[m[1]], v = !m ? rec.page[id] : !it
        ? undefined
        : /^(res|note|photo|pick)$/.test(m[2]) ? it[m[2]] : it.val && it.val[m[2]];
      used[id] = 1;
      if (v === undefined) return;
      if (e.matches(".bx")) e.classList.toggle("on", e.getAttribute("data-r") === v);
      else if (e.matches(".tick")) e.classList.toggle("on", v === "1");
      else if (e.tagName === "INPUT") {
        if (e.getAttribute("data-n") === String(v)) opt.pick(e);
      } else if (!(form && start[id] && start[id] !== before[id])) e.textContent = v;
    });
    function lost(id, field, v) { // a field that this document does not have
      if (v && !used[(id ? id + "." : "") + field]) S.rest.push({ id: id, field: field, value: v });
    }
    Object.keys(rec.page).forEach(function (f) {
      if (!/\.t\d+$/.test(f)) lost("", f, rec.page[f]);
    });
    Object.keys(rec.items).forEach(function (id) {
      var it = rec.items[id];
      lost(id, "note", it.note);
      lost(id, "photo", it.photo);
      Object.keys(it.val || {}).forEach(function (f) {
        lost(id, f, it.val[f]);
      });
    });
    refresh(true);
  }
  /* the same for a job that a person opens. Answer: true = the text above the sheet says what to look at */
  function open(raw, form) {
    var rep = put(raw, form), t = [];
    function nos(a) {
      return " " + a.slice(0, 12).join(", ") + (a.length > 12 ? " …" : "");
    }
    if (!rep) t.push(tr("เปิดงานนี้ไม่ได้ ข้อมูลที่บันทึกไว้ไม่ใช่ของใบนี้ หรือไม่ครบ"));
    else {
      if (rep.old) t.push(tr(rep.sure ? "เปิดงานที่บันทึกไว้แบบเดิมแล้ว ถ้างานนี้เคยซ่อนหรือเพิ่มข้อ ให้เทียบค่าทุกข้ออีกครั้ง"
        : "งานนี้บันทึกไว้แบบเดิม และเคยซ่อนหรือเพิ่มข้อ จึงใส่ให้เฉพาะข้อมูลงาน ค่าอื่นอยู่ในรายการด้านล่าง"));
      // 27 Dec 2026: the results of such a job were lost without a word (24 boxes in a real job)
      if (rep.ticks) t.push(tr("ผลตรวจ C / NC / NA จากงานเดิมยังไม่ได้ใส่ในใบ ตรวจและติ๊กใหม่ จำนวนช่อง:")
        + " " + rep.ticks);
      if (rep.boxes) t.push(tr("ช่องติ๊กอื่นจากงานเดิมที่ยังไม่ได้ใส่ในใบ จำนวนช่อง:") + " " + rep.boxes);
      if (rep.limit.length) t.push(tr("ค่าเกณฑ์เปลี่ยนจากตอนที่บันทึก ตรวจข้อเหล่านี้อีกครั้ง:") + nos(rep.limit));
      if (rep.moved.length) t.push(tr("ข้อเหล่านี้มีเลขใหม่ ค่าที่กรอกย้ายตามไปแล้ว:") + nos(rep.moved));
      if (rep.refused) t.push(tr("ข้อมูลที่ผิดรูปแบบ หรือเป็นส่วนที่ล็อกไว้ ไม่ถูกนำมาใช้"));
    }
    told = t.join(" · ");
    panel();
    return !!told || S.rest.length > 0;
  }

  /* before the print, the file and the save: the locked parts must be ours. A changed page is drawn again from our content.
     save = true: the record is complete, the sheets are cut in the next pause */
  function seal(save) {
    var ok = locks.every(function (x) {
      return box.contains(x[0]) && plainOf(x[0]) === x[1];
    }) && all(box, "table.chk tbody:not([data-own]) " + ROW).map(idOf).join() === c.items.map(function (it) {
      return it.id;
    }).join() && c.items.every(function (it) {
      return row(it.id).hidden === isLeft(it.id) && !(it.p === "H" && row(it.id).hidden);
    });
    if (!ok) opt.redraw();
    fresh(save);
    return ok;
  }

  /* ---------- edit mode ---------- */
  function button(cls, label, name, why) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls + " noprint";
    b.innerHTML = label;
    b.title = tr(name);
    b.setAttribute("aria-label", tr(name));
    b.setAttribute("contenteditable", "false");
    if (why) b.setAttribute("data-why", why);
    return b;
  }
  function lockButton(why) {
    return button("lkb",
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
      WHY[why], why);
  }
  function edit(on) {
    editing = on;
    box.classList.toggle("editing", on);
    all(box, "button.noprint").forEach(gone);
    Object.keys(units).forEach(function (id) {
      var u = units[id];
      if (on) u.e.setAttribute("contenteditable", opt.mode);
      else u.e.removeAttribute("contenteditable");
      u.e.setAttribute("data-u", id);
      u.e.classList.toggle("eu", on);
      u.slots.forEach(function (x) {
        if (on) x.setAttribute("contenteditable", "false");
        else x.removeAttribute("contenteditable");
      });
    });
    if (!on) {
      fresh();
      return;
    }
    all(box, ROW).forEach(function (t) {
      var id = idOf(t), cr = t.querySelector("td.cr"), n = t.querySelector("td.n");
      n.appendChild(isStop(id) ? lockButton(d.owned ? "h" : "free") : button("rm", "×", cr ? "ซ่อนข้อนี้" : "ลบข้อนี้"));
      if (!cr) {
        if (d.owned) t.querySelector("td.pt").appendChild(button("ptb", "S/W",
          "เปลี่ยนชนิดของข้อนี้ เป็น S หรือ W"));
        return;
      }
      if (!cr.querySelector(".pv")) cr.appendChild(button("pvb", "+ " + esc(tr("ค่าของโครงการ")),
        "ค่าของโครงการ"));
      cr.appendChild(lockButton("limit"));
    });
    Object.keys(LOCKED).forEach(function (k) {
      all(box, LOCKED[k]).forEach(function (e) {
        if (!e.closest(".chg")) e.insertBefore(lockButton(k), e.firstChild); // at the end of the first line (doc-form.css)
      });
    });
  }

  /* a short text beside the button that a person pressed */
  function tip(from, text) {
    var t = $("lockTip"), r = from.getBoundingClientRect();
    if (!t) {
      t = document.createElement("div");
      t.id = "lockTip";
      t.className = "noprint";
      t.setAttribute("role", "status");
      t.setAttribute("data-noi18n", "1");
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.hidden = false;
    t.style.left = Math.max(8, Math.min(r.left, window.innerWidth - t.offsetWidth - 8)) + "px";
    t.style.top = (r.bottom + 6 + t.offsetHeight > window.innerHeight ? Math.max(8, r.top - t.offsetHeight - 6) : r.bottom
      + 6) + "px";
  }
  function noTip() {
    if ($("lockTip")) $("lockTip").hidden = true;
  }

  function endText(e, to) { // a person finished one of our texts. to = where the person goes now
    var id = e.getAttribute("data-u"), u = units[id], t = plainOf(e), was = u.seen === undefined ? u.ours : u.seen;
    var bad = !t || R.blanks(t) !== R.blanks(u.ours);
    if (t === was) return;
    fill(u, bad ? was : t);
    if (to && e.contains(to)) setTimeout(function () { // a box in this text: it stood at another place for a moment
      to.focus();
    }, 0);
    if (bad) {
      tip(e, tr(WHY.box));
      return;
    }
    u.on = Date.now();
    R.note(S, "text", id, was, t);
    soon();
  }
  function endOwn(e) { // a person finished an own item or a project value
    var id = e.getAttribute("data-f"), m = /^(.+)\.own\.\w+$/.exec(id), v = e.textContent.trim(),
      was = e.getAttribute("data-was") || "";
    if (v === was) return;
    if (m && S.own[m[1]]) S.own[m[1]].on = Date.now();
    R.note(S, m ? "value" : "own", id, was, v);
    soon();
  }
  function bind(sheet) {
    sheet.addEventListener("click", function (ev) {
      var b = ev.target.closest("button.noprint"), id, p;
      if (!b) return;
      if (b.classList.contains("lkb")) return tip(b, tr(WHY[b.getAttribute("data-why")]));
      if (b.classList.contains("rm")) return leaveOut(b.closest("tr"));
      id = idOf(b);
      if (b.classList.contains("pvb")) {
        S.own[id] = { value: "", doc: "", on: Date.now() };
        valueBox(id);
        gone(b);
        opt.changed();
        row(id).querySelector(".pv .w").focus();
      } else if (b.classList.contains("ptb")) {
        p = S.added[+id.slice(2) - 1];
        p.p = p.p === "S" ? "W" : "S";
        b.previousElementSibling.className = b.previousElementSibling.textContent = p.p;
      }
    });
    sheet.addEventListener("focusin", function (ev) {
      if (wait) soon(); // the person goes on
      var e = ev.target, u = e.getAttribute && units[e.getAttribute("data-u")];
      if (u && u.e === e) u.seen = plainOf(e);
      else if (e.matches && e.matches("[data-f]")) e.setAttribute("data-was", e.textContent.trim());
    });
    sheet.addEventListener("focusout", function (ev) {
      var e = ev.target, id = e.getAttribute && e.getAttribute("data-f");
      if (e.classList && e.classList.contains("eu")) endText(e, ev.relatedTarget);
      else if (id && /^P\.\d+\.(text|limit|how)$|\.own\./.test(id)) endOwn(e);
    });
    sheet.addEventListener("input", function (ev) {
      if (wait) soon();
      var e = ev.target, id = e.getAttribute && e.getAttribute("data-f"), max = id && /^P\.\d+\.(text|limit)$|\.own\./.test(id)
        ? R.MAX.item : R.MAX.note;
      if (!id || e.textContent.length <= max) return;
      e.textContent = e.textContent.slice(0, max);
      tip(e, tr(max === R.MAX.note ? WHY.n500 : WHY.n200));
      window.getSelection().selectAllChildren(e);
      window.getSelection().collapseToEnd();
    });
    sheet.addEventListener("keydown", function (ev) { // one of our texts stays one line of text
      if (ev.key !== "Enter" || !ev.target.classList || !ev.target.classList.contains("eu")) return;
      ev.preventDefault();
      ev.target.blur();
    });
    document.addEventListener("click", function (ev) {
      var back = ev.target.closest && ev.target.closest("[data-back]");
      if (!ev.target.closest || !ev.target.closest(".lkb,#addRow")) noTip();
      if (back) putBack(back.getAttribute("data-back"));
      if (ev.target.closest && ev.target.closest("[data-rest]")) {
        S.rest = [];
        told = "";
        panel();
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") noTip();
    });
    window.addEventListener("scroll", noTip, { passive: true });
  }
  if ($("sheetOut")) bind($("sheetOut"));

  function ready() { // doc-pdf.js calls this before it makes a file
    if (box) opt.ready();
  }
  window.DocLock = {
    set: set,
    relock: relock,
    put: put,
    open: open,
    take: take,
    edit: edit,
    tick: tick,
    add: add,
    brand: brand,
    seal: seal,
    ready: ready
  };
})();
