/* doc-pages.js: the document on screen is shown as real A4 sheets, the same sheets as the PDF (29 Nov 2026, owner order).
   1. It measures every block that must stay together (a row, a table of records, a signature block, the drawing).
   2. It finds where each A4 sheet ends, and puts a gap there on screen: rest of the sheet, footer, page number, next sheet, table head.
   3. It marks the first block of each sheet, so the print starts a new page at the same place (doc-form.css, class brk).
   24 Dec 2026: a table that goes on starts the next sheet with its name and the word "(continued)". The box for notes gives
   or takes empty lines, so no sheet holds only a few lines.
   Nothing that this file adds is saved with the document. doc.js calls DocPages.layout after every change of the document. */
(function () {
  "use strict";
  var MM = 96 / 25.4, PAGE = 297 * MM, TOP = 12 * MM, BOTTOM = 15 * MM, GAP = 14, SAFE = 10; // the same sizes as @page in doc.js pageCss
  var ROOM = PAGE - TOP - BOTTOM - SAFE; // SAFE: a printed line can be a little taller than on screen
  var LOW = 0.35, HALF = 0.5, FEW = 0.15, NOTE_MIN = 2; // a sheet with less than LOW looks empty · the box for notes keeps at least 2 lines
  var HEADING = "h3,.sh1,.sh2", BOXES = "[data-part],.pb,.ppart,section.annex,div.chg";
  var ADDED = ".pgap,.pghd,.pgct,.pgend,.nx", MARKS = ["brk", "pgcut", "pgto", "pgopen", "pg3",
    "nx0", "pgfx"];

  function all(root, sel) {
    return [].slice.call(root.querySelectorAll(sel));
  }
  function height(e) {
    return e.getBoundingClientRect().height;
  }
  /* The space above a block on a new sheet. The margin of a heading that comes first in a box counts too: the box itself has none. */
  function above(e) {
    var s = getComputedStyle(e), m = parseFloat(s.marginTop) || 0, a = e.firstElementChild;
    if (!a || e.tagName === "TABLE" || parseFloat(s.borderTopWidth) || parseFloat(s.paddingTop) || s.display !== "block") return m;
    return Math.max(m, above(a));
  }
  function shown(e) {
    return e.getClientRects().length > 0 && height(e) > 0;
  }
  function clear(box) {
    all(box, ADDED).forEach(function (e) {
      e.parentNode.removeChild(e);
    });
    MARKS.forEach(function (c) {
      all(box, "." + c).forEach(function (e) {
        e.classList.remove(c);
      });
    });
    box.removeAttribute("data-pages");
    box.removeAttribute("data-low");
    box.classList.remove("pgtight");
  }

  /* The document as a list of blocks in reading order. A block: el = where the gap goes, first/last = what is measured,
     table = the table of a row, start = first row of that table, force = the block starts a new sheet in any case. */
  function blocksOf(box) {
    var out = [], force = false;
    function add(b) {
      b.force = force;
      force = false;
      out.push(b);
    }
    function rows(table) {
      var start = true;
      [].forEach.call(table.tBodies, function (tb) {
        if (!shown(tb)) return;
        if (tb.classList.contains("sg")) { // the stage name stays with its first row
          add({
            el: start ? table : tb.rows[0],
            mark: start ? table : tb,
            first: start ? table : tb,
            last: tb,
            table: table,
            start: start,
            stage: true,
            open: !!tb.querySelector("tr[data-i][hidden]") // that row is left out: the name stays with the next row
          });
          start = false;
          return;
        }
        [].forEach.call(tb.rows, function (tr) {
          if (!shown(tr)) return;
          add({
            el: start ? table : tr,
            mark: start ? table : tr,
            first: start ? table : tr,
            last: tr,
            table: table,
            start: start
          });
          start = false;
        });
      });
    }
    function walk(parent) {
      [].forEach.call(parent.children, function (e) {
        if (!shown(e)) return;
        if (e.matches(".pb,.ppart") && !(e.classList.contains("pb") && e.closest(".ppart"))) force = out.length > 0;
        var at = out.length;
        if (e.tagName === "TABLE") rows(e);
        else if (e.matches(BOXES) || e.classList.contains("pgopen") || (height(e) > ROOM && e.children.length > 1)) {
          walk(e);
          // a frame goes to the next sheet with its first line, so no empty strip of it stays behind
          if (out[at] && parseFloat(getComputedStyle(e).borderTopWidth)) out[at].el = out[at].mark = e;
        } else add({ el: e, mark: e, first: e, last: e });
      });
    }
    walk(box);
    return out;
  }

  /* blocks that may not be parted: a heading goes with the next block, the lines under a table and the licence line go with the block before */
  function groupsOf(list) {
    var out = [];
    list.forEach(function (b) {
      var g = out[out.length - 1], prev = g && g.items[g.items.length - 1];
      var join = prev && !b.force && (prev.last.matches(HEADING) || prev.open || b.first.matches(".lgd,.chgn,.lic"));
      if (join) g.items.push(b);
      else out.push({ items: [b] });
    });
    return out.map(function (g) {
      var a = g.items[0], z = g.items[g.items.length - 1];
      return {
        el: a.el,
        mark: a.mark,
        table: a.table,
        start: a.start,
        stage: a.stage,
        force: a.force,
        push: a.first.classList.contains("pgto"),
        blocks: g.items.map(function (b) {
          return b.first;
        }),
        top: a.el.getBoundingClientRect().top - (a.el === a.first ? above(a.el) : 0),
        // a frame has no space above it on a new sheet
        bottom: z.last.getBoundingClientRect().bottom
      };
    });
  }

  /* the row "2. During the pour (continued)" · more = the word in the languages of the document · null: the table has no name */
  function goesOn(g, more) {
    if (!g.table || g.start || g.stage || !more) return null;
    var body = g.el.closest("tbody"), no = body && body.getAttribute("data-sg"),
      name = no === null || !body ? g.table.previousElementSibling
      : g.table.querySelector('tbody.sg[data-sg="' + no + '"] tr.st td');
    if (!name || !name.matches("h3,td")) return null;
    var copy = name.cloneNode(true), tr = document.createElement("tr"), td = document.createElement("td"),
      second = copy.querySelector(".l2");
    all(copy, "small,.noprint").forEach(function (e) {
      e.parentNode.removeChild(e);
    });
    all(copy, "[contenteditable]").forEach(function (e) {
      e.removeAttribute("contenteditable");
      e.classList.remove("eu");
    });
    if (second) {
      second.parentNode.insertBefore(document.createTextNode(" " + more[0]), second);
      second.appendChild(document.createTextNode(" " + (more[1] || more[0])));
    } else copy.appendChild(document.createTextNode(" " + more[0]));
    while (copy.firstChild) td.appendChild(copy.firstChild);
    td.colSpan = columns(g.table);
    tr.className = "pgct" + (name.tagName === "TD" ? " st" : "");
    tr.setAttribute("aria-hidden", "true");
    tr.appendChild(td);
    return tr;
  }
  function columns(table) {
    var n = 0;
    [].forEach.call(table.tHead ? table.tHead.rows[0].cells : [], function (c) {
      n += c.colSpan || 1;
    });
    return n || 1;
  }
  /* the height that a table needs again on a new sheet: its head, and its name */
  function headOf(g, more) {
    if (!g.table || g.start) return 0;
    var h = g.table.tHead ? height(g.table.tHead) : 0, row = goesOn(g, more);
    if (row) {
      g.el.parentNode.insertBefore(row, g.el);
      h += height(row);
      row.parentNode.removeChild(row);
    }
    return h;
  }

  /* the sheets: g = the group that starts the sheet, used = filled height, n = A4 pages that it needs (1, or more for a giant row) */
  function sheetsOf(groups, y0, more) {
    var cur = { g: null, y: y0, head: 0, used: 0, blocks: [] }, out = [cur];
    groups.forEach(function (g, i) {
      if (i && (g.force || g.push || g.bottom - cur.y + cur.head > ROOM)) {
        cur = { g: g, y: g.top, head: headOf(g, more), used: 0, blocks: [] };
        out.push(cur);
      }
      cur.used = g.bottom - cur.y + cur.head;
      cur.blocks = cur.blocks.concat(g.blocks);
    });
    out.forEach(function (s) {
      s.n = Math.max(1, Math.ceil((s.used - 1) / (ROOM + SAFE)));
    });
    return out;
  }
  /* a sheet that exists only because a few lines did not fit, and that the next part does not fill */
  function isLow(sheets, i, part) {
    var next = sheets[i + 1];
    return i > 0 && !sheets[i].g.force && (!next || next.g.force) && sheets[i].used < part * ROOM;
  }

  /* The box for notes is elastic. When its last sheet is almost empty: first take away empty lines, so the sheet is not needed.
     When that is not enough: add empty lines, so the sheet is a useful page for notes. */
  function fitNotes(box, read) {
    var sheets = read(), note = all(box, ".nt").filter(shown)[0];
    box.setAttribute("data-low", String(sheets.filter(function (s, i) { // doc.js placeFig: the drawing fills such a sheet
      return isLow(sheets, i, HALF);
    }).length));
    if (!note) return sheets;
    function where() { // [sheet of the notes, last sheet of the same part]
      var at = 0;
      sheets.forEach(function (s, i) {
        if (s.blocks.indexOf(note) >= 0) at = i;
      });
      var end = at;
      while (sheets[end + 1] && !sheets[end + 1].g.force) end++;
      return [at, end];
    }
    var w = where(), before = sheets.length;
    if (!isLow(sheets, w[1], LOW) || w[1] - w[0] > 1) return sheets;
    var lines = all(note, ".w"), empty = lines.filter(function (e) {
      return !e.textContent.trim() && e !== document.activeElement;
    }), hidden = 0;
    while (empty.length && lines.length - hidden > NOTE_MIN) {
      empty.pop().classList.add("nx0");
      hidden++;
      sheets = read();
      if (sheets.length < before) return sheets;
    }
    all(note, ".nx0").forEach(function (e) {
      e.classList.remove("nx0");
    });
    if (w[0] < w[1]) note.classList.add("pgto"); // only the lines after the notes came on this sheet: the notes come too
    sheets = read();
    if (sheets.length > before) {
      note.classList.remove("pgto");
      return read();
    }
    var line = height(lines[0]) || 25, free = ROOM - sheets[where()[1]].used - 4;
    for (var i = Math.floor(free / line); i > 0; i--) {
      var x = document.createElement("span");
      x.className = "nx";
      x.setAttribute("aria-hidden", "true");
      note.appendChild(x);
    }
    return read();
  }

  /* Only a few lines of the annexes came on a new sheet: tighter lines in the annexes keep them on the sheet before (doc-form.css). */
  function fitAnnex(box, sheets, read) {
    var few = sheets.some(function (s, i) {
      return isLow(sheets, i, FEW) && s.blocks[0].closest(".annex");
    });
    if (!few) return sheets;
    box.classList.add("pgtight");
    var tight = read();
    if (tight.length < sheets.length) return tight;
    box.classList.remove("pgtight");
    return read();
  }

  /* 25 Dec 2026: a long table must not leave the header of the record page alone on a sheet: the table starts under it and goes on. */
  function fitHeader(box, sheets, read) {
    var full = sheets.reduce(function (n, s) {
      return n + s.n;
    }, 0), open = [];
    sheets.forEach(function (s, i) {
      var next = sheets[i + 1], b = next && !next.g.force && next.blocks[0];
      if (s.g && s.g.force && s.used < FEW * ROOM && b && b.matches(".keep") && b.querySelector("table")) {
        b.classList.add("pgopen");
        open.push(b);
      }
    });
    if (!open.length) return sheets;
    var now = read();
    if (now.reduce(function (n, s) {
      return n + s.n;
    }, 0) <= full) return now;
    open.forEach(function (b) {
      b.classList.remove("pgopen");
    });
    return read();
  }

  function footer(foot, n, total) {
    var f = document.createElement("div");
    f.className = "pgft";
    [foot.left, foot.mid, foot.page + " " + n + " / " + total].forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = t;
      f.appendChild(s);
    });
    return f;
  }
  function fill(holder, foot, n, total) {
    var strip = document.createElement("div");
    strip.className = "pgsp";
    holder.appendChild(footer(foot, n, total));
    holder.appendChild(strip);
  }

  /* one gap before g · returns the element whose height is set */
  function gapBefore(g, foot, n, total) {
    var hold, mark = g.mark;
    if (g.table && !g.start) {
      var tr = document.createElement("tr"), td = document.createElement("td"), ref = g.el, name = goesOn(g,
        foot.more);
      tr.className = "pgap";
      tr.setAttribute("aria-hidden", "true");
      td.colSpan = columns(g.table);
      fill(td, foot, n, total);
      tr.appendChild(td);
      ref.parentNode.insertBefore(tr, ref);
      if (g.table.tHead) {
        var hd = g.table.tHead.rows[0].cloneNode(true);
        hd.className = "pghd";
        hd.setAttribute("aria-hidden", "true");
        all(hd, "[contenteditable]").forEach(function (c) {
          c.removeAttribute("contenteditable");
          c.classList.remove("eu");
        });
        ref.parentNode.insertBefore(hd, ref);
      }
      if (name) {
        ref.parentNode.insertBefore(name, ref);
        mark = name; // on paper the new page starts with the name of the table
      }
      hold = td;
    } else {
      hold = document.createElement("div");
      hold.className = "pgap";
      hold.setAttribute("aria-hidden", "true");
      fill(hold, foot, n, total);
      g.el.parentNode.insertBefore(hold, g.el);
    }
    if (!g.force) mark.classList.add("brk"); // a forced block already has its own print rule
    return hold;
  }
  /* a block that is taller than a sheet is cut on screen, so the print may cut it too */
  function openBoxes(box, g) {
    for (var e = g.mark.parentElement; e && e !== box; e = e.parentElement) {
      if (/avoid/.test(getComputedStyle(e).breakInside)) e.classList.add("pgcut");
    }
  }

  /* 25 Dec 2026: one long word without a space (a link, a file name) in a typed cell made a table of records wider than
     the sheet. The browser then printed the whole document smaller, and no page started where the screen showed it.
     A table that is too wide gets fixed columns and its words can break at any letter (doc-form.css, class pgfx).
     A table that fits is not changed. */
  function fitWide(box) {
    all(box, "table.rec").filter(shown).forEach(function (t) {
      if (t.getBoundingClientRect().width > t.parentNode.getBoundingClientRect().width + 1) t.classList.add("pgfx");
    });
  }

  function layout(box, foot) {
    clear(box);
    if (!shown(box)) return 0;
    var zoom = box.style.zoom;
    box.style.zoom = ""; // measure at full size, also on a phone
    box.classList.add("pgm"); // measure a little on the safe side (doc-form.css)
    fitWide(box);
    all(box, ".fig.big").forEach(function (e) { // large pictures that need more than one sheet: 3 in a row, not 2
      if (height(e) > ROOM) e.classList.add("pg3");
    });
    var read = function () {
      return sheetsOf(groupsOf(blocksOf(box)), box.getBoundingClientRect().top + TOP, foot.more);
    }, sheets = fitAnnex(box, fitHeader(box, fitNotes(box, read), read), read), total = sheets.reduce(function (sum,
      s) {
        return sum + s.n;
      }, 0), done = sheets[0].n;
    box.classList.remove("pgm");
    sheets.slice(1).forEach(function (s) {
      openBoxes(box, s.g);
      var hold = gapBefore(s.g, foot, done, total), target = box.getBoundingClientRect().top + done * (PAGE
        + GAP) + TOP;
      var h = Math.max(0, target - hold.getBoundingClientRect().top);
      hold.style.height = h + "px";
      h += target - hold.getBoundingClientRect().bottom; // table cells round their height: correct once
      hold.style.height = Math.max(0, h) + "px";
      done += s.n;
    });
    var end = document.createElement("div");
    end.className = "pgend";
    end.setAttribute("aria-hidden", "true");
    end.appendChild(footer(foot, total, total));
    box.appendChild(end);
    var full = box.getBoundingClientRect().top + total * PAGE + (total - 1) * GAP - TOP;
    end.style.height = Math.max(0, full - end.getBoundingClientRect().top) + "px";
    box.setAttribute("data-pages", String(total));
    box.style.zoom = zoom;
    return total;
  }

  /* only these browsers follow @page size and margins, so only there the print takes the page starts of the screen */
  if (/Chrom(e|ium)\//.test(navigator.userAgent)) document.documentElement.classList.add("pg-force");
  window.DocPages = { layout: layout, clear: clear };
})();
