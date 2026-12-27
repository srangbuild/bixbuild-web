/* doc-record.js (24 Dec 2026): the record of a filled document, version 2. Data only. This file touches no page element.
   A value belongs to a check item ("F-05.2.2") and a field ("cr.1"), never to the number of a cell. So a left out item, an own
   item or another language never moves a value to another check item.
   The record holds no text of ours: ids, short finger prints of our text, and what the person typed or changed.
   doc-lock.js reads the page into a record and puts a record back on the page. doc.js saves the record with the job.

   { v: 2, form, kind: "P" professional | "F" free, lang: [codes], shape, edition: { lang: print }, std: { cc: [codes], used: [names], text: { lang: print } },
     items: { id: { res: "C|NC|NA", note, photo, pick, val: { field: text }, why, by, on } },   why, by, on: a stop point that is not applicable
     page: { field: text },                              values outside the check table
     hidden: [{ id, reason, by, on }],                   left out items, never a stop point
     added: [{ id: "P.1" to "P.20", p: "S|W", text, limit, how, src }],   own items
     own: [{ id, value, doc, on }],                      project value beside our limit, and its source
     text: [{ id, to, k, on }],                          changed texts (k = finger print of our text)
     keys: { id: { lang: "text.limit" } },               finger prints of each item above, to find it again
     log: [{ on, what, id, from, to }],                  it only grows
     rest: [{ id, field, value }],                       values that found no place
     old: the record of version 1, unchanged } */
(function () {
  "use strict";
  var MAX = {
    all: 200000,
    cell: 2000,
    note: 500,
    item: 200,
    name: 80,
    own: 20,
    log: 500,
    step: 80
  }; // letters and lines
  var ITEM = /^([FT]-\d\d[A-Z]?\.(?:\d+\.\d+|f\d+)|P\.\d{1,2})(?:\.(.+))?$/, NEVER = /^(__proto__|constructor|prototype)$/;

  function plain(o) {
    return !!o && typeof o === "object" && !Array.isArray(o);
  }
  function get(o, k) { // an own key only, so a changed file cannot reach a function of the browser
    return plain(o) && !NEVER.test(k) && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
  }
  function keysOf(o) {
    return plain(o) ? Object.keys(o).filter(function (k) {
      return !NEVER.test(k);
    }) : [];
  }
  function list(o, k) {
    var a = get(o, k);
    return Array.isArray(a) ? a.filter(plain) : [];
  }
  function str(v, max) {
    return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0,
      max || MAX.cell) : "";
  }
  function when(v) {
    return typeof v === "number" && isFinite(v) && v > 0 ? Math.floor(v) : 0;
  }
  function blanks(s) {
    return (String(s || "").match(/_{2,}/g) || []).length;
  }
  function finger(text) { // two FNV sums. It finds a changed text. It is no protection against a person
    var a = 0x811c9dc5, b = 0x2f0b4c47, s = String(text || "").replace(/\s+/g, " ").trim(), i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 0x01000193) >>> 0;
      b = Math.imul(b ^ (c + (i % 97)), 0x01000193) >>> 0;
    }
    return a.toString(36) + b.toString(36);
  }

  /* our limit of one item in one language, with its sources */
  function limitText(r, i) {
    var o = [(r.cr || [])[i], r.jref, r.rg];
    (r.opts || []).forEach(function (x) {
      o.push(x.cc, (x.cr || [])[i], x.ref, x.rg);
    });
    if (r.weak) o.push(r.weak.cc, (r.weak.cr || [])[i], r.weak.ref);
    return o.filter(Boolean).join("|");
  }
  /* what this document holds. d = the answer of the back end, before the English text gets another spelling */
  function content(d) {
    var cs = [d.lang1, d.lang2, d.lang3].filter(Boolean), n = 0;
    var c = {
      form: d.id,
      kind: d.owned ? "P" : "F",
      items: [],
      by: {},
      edition: {},
      std: {
        cc: (d.ccs || []).slice(),
        used: (d.used || []).slice(0, 60),
        text: {}
      }
    };
    (d.stages || []).forEach(function (st, si) {
      st.items.forEach(function (r, ii) {
        n++;
        var no = d.owned ? (si + 1) + "." + (ii + 1) : String(n), it = {
          id: d.id + "." + (d.owned ? no : "f" + n),
          no: no,
          p: r.p,
          stage: si,
          keys: {}
        };
        cs.forEach(function (l, i) {
          it.keys[l] = finger((r.it || [])[i]) + "." + finger(limitText(r, i));
        });
        it.shape = r.p + blanks((r.it || [])[0]) + "_" + blanks(limitText(r, 0));
        c.items.push(it);
        c.by[it.id] = it;
      });
    });
    c.tables = (d.recs || []).map(function (x) { // the tables of measured values, known by their name and columns
      var keys = {};
      cs.forEach(function (l, i) {
        keys[l] = finger([x.title].concat(x.cols).map(function (t) {
          return t[i];
        }).join("|")) + ".0";
      });
      return keys;
    });
    cs.forEach(function (l) {
      c.edition[l] = finger(c.items.map(function (it) {
        return it.keys[l].split(".")[0];
      }).join());
      c.std.text[l] = finger(c.items.map(function (it) {
        return it.keys[l].split(".")[1];
      }).join());
    });
    c.shape = finger(c.items.map(function (it) {
      return it.shape;
    }).join());
    return c;
  }
  function blank(c, langs) {
    return {
      v: 2,
      form: c.form,
      kind: c.kind,
      lang: (langs || []).slice(),
      shape: c.shape,
      edition: c.edition,
      std: c.std,
      items: {},
      page: {},
      hidden: [],
      added: [],
      own: [],
      text: [],
      keys: {},
      log: [],
      rest: []
    };
  }

  /* 1 = the same text in a common language · 0 = another text · -1 = no common language */
  function same(a, b, part) {
    var r = -1;
    keysOf(a).forEach(function (l) {
      var x = get(b, l);
      if (typeof x !== "string" || typeof a[l] !== "string" || r === 1) return;
      r = a[l].split(".")[part] === x.split(".")[part] ? 1 : 0;
    });
    return r;
  }
  /* The item of this document that a saved id means. The finger print of its text decides, not its number: in a new edition, or in
     the professional edition after the free one, the same item can have another number. */
  function finder(raw, c) {
    var twin = raw.kind === c.kind && raw.shape === c.shape, memo = {};
    return function (id) {
      if (memo[id] !== undefined) return memo[id];
      var k = get(get(raw, "keys"), id), it = c.by[id] || null, hit = it ? same(k, it.keys, 0) : 0;
      if (hit === 0) it = c.items.filter(function (x) {
        return same(k, x.keys, 0) === 1;
      })[0] || null;
      else if (hit < 0 && !twin) it = null; // another language and another build of the sheet: not sure
      memo[id] = it;
      return it;
    };
  }

  /* The strict reader. raw = anything: a saved job, a copy from the account, a changed file. free = { id of a text that may change: our text }.
     Only known keys are taken, each with its type and its length. A locked part has no key here, so a record cannot change it.
     Answer: null (no record of this sheet), or { rec, moved: [numbers], limit: [numbers with a new limit], refused: count } */
  function read(raw, c, free, langs) {
    var size = 0;
    try {
      size = JSON.stringify(raw).length;
    } catch (e) {
      return null;
    }
    if (!plain(raw) || get(raw, "v") !== 2 || get(raw, "form") !== c.form || size > MAX.all) return null;
    var out = blank(c, langs), find = finder(raw, c), rep = { rec: out, moved: [], limit: [],
      refused: 0 };
    function lost(id, field, value) { // never away in silence: the page shows this list
      if (value && out.rest.length < 400) out.rest.push({ id: str(id, 40), field: str(field, 40),
        value: str(value) });
    }
    function seat(id) { // the item, with its finger print for the next time
      var it = find(id), k = get(get(raw, "keys"), id);
      if (!it) return null;
      out.keys[it.id] = it.keys;
      if (it.id !== id && rep.moved.indexOf(it.no) < 0) rep.moved.push(it.no);
      if (same(k, it.keys, 1) === 0 && rep.limit.indexOf(it.no) < 0) rep.limit.push(it.no);
      return it;
    }
    var mine = {}; // the number of an own item in the record → its number here
    list(raw, "added").slice(0, MAX.own).forEach(function (a) {
      var id = str(get(a, "id"), 6), no = "P." + (out.added.length + 1);
      if (!/^P\.\d{1,2}$/.test(id) || mine[id]) return;
      mine[id] = no;
      out.added.push({
        id: no,
        p: get(a, "p") === "W" ? "W" : "S",
        text: str(get(a, "text"), MAX.item),
        limit: str(get(a, "limit"), MAX.item),
        how: str(get(a, "how"), MAX.item),
        src: get(a, "src") === "brand" ? "brand" : "own"
      });
    });
    keysOf(get(raw, "items")).slice(0, 400).forEach(function (id) {
      var x = raw.items[id], own = /^P\./.test(id), it = own ? null : seat(id), to = own ? get(mine,
        id) : it && it.id;
      if (!plain(x)) return;
      var o = {}, res = get(x, "res"), pick = get(x, "pick"), other = !!it && rep.limit.indexOf(it.no) >= 0; // the limit is another one now
      ["note", "photo"].forEach(function (f) {
        var v = str(get(x, f));
        if (v && to) o[f] = v;
        else lost(id, f, v);
      });
      keysOf(get(x, "val")).slice(0, 60).forEach(function (f) {
        var v = str(x.val[f]);
        if (v && to && /^[a-z]\w{0,3}(\.\w{1,4}){0,3}$/.test(f) && !(other && !/^it\./.test(f))) (o.val = o.val
          || {})[f] = v;
        else lost(to || id, f, v); // a box of another limit can ask for another value
      });
      if (!to) {
        if (/^(C|NC|NA)$/.test(res)) lost(id, "res", res);
        return;
      }
      if (typeof pick === "number" && pick >= 0 && pick < 9 && !other) o.pick = Math.floor(pick);
      if (/^(C|NC|NA)$/.test(res)) {
        var why = str(get(x, "why"), MAX.note), by = str(get(x, "by"), MAX.name);
        if (res !== "NA" || !it || it.p !== "H") o.res = res;
        else if (why.trim() && by.trim()) { // a stop point is "not applicable" only with a reason and a name
          o.res = res;
          o.why = why;
          o.by = by;
          o.on = when(get(x, "on"));
        } else rep.refused++;
      }
      if (keysOf(o).length) out.items[to] = o;
    });
    var seats = {};
    function table(n) { // the table of this document with the same columns
      if (seats[n] !== undefined) return seats[n];
      var k = get(get(raw, "keys"), "rec." + n), at = c.tables[n] ? same(k, c.tables[n], 0) : 0, hit = at === 1
        || (at < 0 && raw.shape === c.shape) ? +n : -1;
      c.tables.forEach(function (t, i) {
        if (hit < 0 && same(k, t, 0) === 1) hit = i;
      });
      seats[n] = hit;
      return hit;
    }
    keysOf(get(raw, "page")).slice(0, 3000).forEach(function (f) {
      var v = raw.page[f], m = /^rec\.(\d{1,2})\.(\d{1,3}\.\d{1,2})$/.exec(f);
      if (typeof v !== "string" || !/^[a-z][\w.]{0,40}$/.test(f)) return;
      if (m && table(m[1]) < 0) lost("", "rec", v);
      else out.page[m ? "rec." + table(m[1]) + "." + m[2] : f] = str(v);
    });
    c.tables.forEach(function (t, i) {
      out.keys["rec." + i] = t;
    });
    list(raw, "hidden").slice(0, 200).forEach(function (h) {
      var id = str(get(h, "id"), 40), it = seat(id), why = str(get(h, "reason"), MAX.note);
      if (!it) return; // the item is no longer in the sheet
      if (it.p === "H" || !why.trim()) rep.refused++; // a stop point stays. Another item needs a reason
      else if (!out.hidden.some(function (x) {
        return x.id === it.id;
      })) out.hidden.push({
        id: it.id,
        reason: why,
        by: str(get(h, "by"), MAX.name),
        on: when(get(h, "on"))
      });
    });
    list(raw, "own").slice(0, 200).forEach(function (w) {
      var it = seat(str(get(w, "id"), 40)), v = str(get(w, "value"), MAX.item), src = str(get(w,
        "doc"), MAX.item);
      if (!it) lost(get(w, "id"), "own", v + (src ? " · " + src : ""));
      else if (!out.own.some(function (x) {
        return x.id === it.id;
      })) out.own.push({ id: it.id, value: v, doc: src, on: when(get(w, "on")) });
    });
    list(raw, "text").slice(0, 400).forEach(function (t) {
      var id = str(get(t, "id"), 60), m = ITEM.exec(id), to = str(get(t, "to")), it = m && seat(m[1]),
        at = m ? (it ? it.id + "." + m[2] : "") : id;
      var ours = at && Object.prototype.hasOwnProperty.call(free, at) ? free[at] : null, l = /\.([a-z]{2,3})$/.exec(id);
      if (ours === null && !(m && it && it.p === "H") && l && langs.indexOf(l[1]) < 0) out.text.push({
        id: at || id,
        to: to,
        k: str(get(t, "k"), 30),
        on: when(get(t, "on"))
      }); // its language is not on the sheet now
      else if (ours === null || !to.trim() || blanks(to) !== blanks(ours)) rep.refused++;
      else if (finger(ours) !== get(t, "k")) lost(at, "text", to);
      else out.text.push({ id: at, to: to, k: finger(ours), on: when(get(t, "on")) });
    });
    list(raw, "log").slice(0, MAX.log).forEach(function (g) {
      out.log.push({
        on: when(get(g, "on")),
        what: str(get(g, "what"), 12),
        id: str(get(g, "id"), 60),
        from: str(get(g, "from"), MAX.step),
        to: str(get(g, "to"), MAX.step)
      });
    });
    list(raw, "rest").slice(0, 400).forEach(function (x) {
      lost(get(x, "id"), get(x, "field"), get(x, "value"));
    });
    if (plain(get(raw, "old"))) out.old = raw.old;
    return rep;
  }

  /* A record of version 1 holds the number of each cell. map = the ids of the cells of an unchanged sheet, in the old order.
     own = the standing own items on the sheet now.
     The same count of cells: every value goes to its id. Another count: a row of the check table was left out or added, so only
     the fields before that table are sure. The other values go to "rest", and the person puts them on the right item. */
  function fromOld(raw, c, map, langs, own) {
    if (!plain(raw) || raw.id !== c.form || !Array.isArray(raw.t)) return null;
    var out = blank(c, langs), sure = raw.n === map.t.length && raw.t.length === raw.n, ticks = 0,
      boxes = 0,
      top = map.t.length;
    map.t.some(function (id, i) {
      top = i;
      return ITEM.test(id);
    });
    out.added = (own || []).map(function (a) {
      return {
        id: a.id,
        p: a.p,
        text: a.text,
        limit: a.limit,
        how: a.how,
        src: a.src
      };
    });
    function put(id, v) {
      var m = ITEM.exec(id), it = m && (c.by[m[1]] || null), o;
      if (!m) {
        out.page[id] = v;
        return;
      }
      if (m[2] === "limit") {
        out.added[+m[1].slice(2) - 1].limit = v;
        return;
      }
      o = out.items[m[1]] = out.items[m[1]] || {};
      if (it) out.keys[it.id] = it.keys;
      if (/^(note|photo|res)$/.test(m[2])) o[m[2]] = v;
      else if (m[2] === "pick") o.pick = +v;
      else (o.val = o.val || {})[m[2]] = v;
    }
    raw.t.slice(0, 5000).forEach(function (v, i) {
      v = str(v);
      if (!v) return;
      if (sure || i < top) put(map.t[i], v);
      else out.rest.push({ id: "", field: "", value: v });
    });
    [["bx", map.bx], ["tk", map.tk], ["pk", map.pk]].forEach(function (x) {
      (Array.isArray(raw[x[0]]) ? raw[x[0]] : []).slice(0, 2000).forEach(function (i) {
        var m = x[1][i];
        if (m && (sure || /^wx\./.test(m[0]))) put(m[0], m[1]);
        else if (x[0] === "bx") ticks++; // the C / NC / NA results that are not on the sheet
        else if (x[0] === "tk") boxes++; // other marks
      });
    });
    c.items.forEach(function (it) { // version 1 had no reason for "not applicable" on a stop point: the tick needs one now
      var o = out.items[it.id];
      if (o && it.p === "H" && o.res === "NA") {
        delete o.res;
        out.rest.push({ id: it.id, field: "res", value: "NA" });
      }
    });
    out.old = raw;
    return {
      rec: out,
      old: true,
      sure: sure,
      ticks: ticks,
      boxes: boxes,
      moved: [],
      limit: [],
      refused: 0
    };
  }

  /* one line for the log. Typing in one field gives one line, not one line for each letter */
  function note(rec, what, id, from, to) {
    var last = rec.log[rec.log.length - 1], a = str(from, MAX.step), b = str(to, MAX.step);
    if (last && last.what === what && last.id === id && last.to === a && Date.now() - last.on < 60000) {
      last.to = b;
      last.on = Date.now();
    } else if (rec.log.length < MAX.log) rec.log.push({ on: Date.now(), what: what, id: id, from: a,
      to: b });
  }

  /* What a person changed in this copy against our sheet, in the order of the sheet. This list makes the printed block. */
  function changes(rec, c) {
    var out = [];
    c.items.forEach(function (it) {
      var x = rec.items[it.id] || {};
      rec.hidden.forEach(function (h) {
        if (h.id === it.id) out.push({
          kind: "left",
          id: it.id,
          no: it.no,
          p: it.p,
          why: h.reason,
          by: h.by,
          on: h.on
        });
      });
      if (it.p === "H" && x.res === "NA") out.push({
        kind: "na",
        id: it.id,
        no: it.no,
        p: it.p,
        why: x.why,
        by: x.by,
        on: x.on
      });
      rec.own.forEach(function (w) {
        if (w.id === it.id && w.value.trim()) out.push({
          kind: "value",
          id: it.id,
          no: it.no,
          p: it.p,
          value: w.value,
          doc: w.doc,
          on: w.on
        });
      });
      rec.text.forEach(function (t) {
        if (t.id.indexOf(it.id + ".") === 0) out.push({ kind: "text", id: t.id, no: it.no, p: it.p,
          on: t.on });
      });
    });
    if (rec.added.length) out.push({
      kind: "own",
      id: "P",
      no: rec.added[0].id + (rec.added.length > 1 ? "–" + rec.added[rec.added.length - 1].id : ""),
      n: rec.added.length
    });
    rec.text.forEach(function (t) {
      if (!ITEM.test(t.id)) out.push({ kind: "text", id: t.id, no: "", p: "", on: t.on });
    });
    return out;
  }

  window.DocRecord = {
    MAX: MAX,
    ITEM: ITEM,
    finger: finger,
    blanks: blanks,
    content: content,
    blank: blank,
    read: read,
    fromOld: fromOld,
    note: note,
    changes: changes
  };
})();
