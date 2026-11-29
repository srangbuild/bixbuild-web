/* doc-pages.js: the document on screen is shown as real A4 sheets, the same sheets as the PDF (29 Nov 2026, owner order).
   1. It measures every block that must stay together (a row, a table of records, a signature block, the drawing).
   2. It finds where each A4 sheet ends, and puts a gap there on screen: rest of the sheet, footer, page number, next sheet, table head.
   3. It marks the first block of each sheet, so the print starts a new page at the same place (doc-form.css, class brk).
   The gaps are never printed and never saved. doc.js calls DocPages.layout after every change of the document. */
(function () {
  "use strict";
  var MM = 96 / 25.4, PAGE = 297 * MM, TOP = 12 * MM, BOTTOM = 15 * MM, GAP = 14, SAFE = 10; // the same sizes as @page in doc.js pageCss
  var ROOM = PAGE - TOP - BOTTOM - SAFE; // SAFE: a printed line can be a little taller than on screen
  var HEADING = "h3,.sh1,.sh2", BOXES = "[data-part],.pb,section.annex";

  function all(root, sel) {
    return [].slice.call(root.querySelectorAll(sel));
  }
  function shown(e) {
    return e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0;
  }
  function clear(box) {
    all(box, ".pgap,.pghd,.pgend").forEach(function (e) {
      e.parentNode.removeChild(e);
    });
    all(box, ".brk").forEach(function (e) {
      e.classList.remove("brk");
    });
    box.removeAttribute("data-pages");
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
            start: start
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
        if (e.classList.contains("pb")) force = out.length > 0;
        if (e.tagName === "TABLE") rows(e);
        else if (e.matches(BOXES) || (e.getBoundingClientRect().height > ROOM && e.children.length > 1)) walk(e);
        else add({ el: e, mark: e, first: e, last: e });
      });
    }
    walk(box);
    return out;
  }

  /* blocks that may not be parted: a heading goes with the next block, the key under a table goes with the last row */
  function groupsOf(list) {
    var out = [];
    list.forEach(function (b) {
      var g = out[out.length - 1], prev = g && g.items[g.items.length - 1];
      var join = prev && !b.force && (prev.last.matches(HEADING) || b.first.matches(".lgd"));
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
        force: a.force,
        top: a.first.getBoundingClientRect().top - (parseFloat(getComputedStyle(a.first).marginTop)
          || 0),
        bottom: z.last.getBoundingClientRect().bottom
      };
    });
  }

  function breaksOf(groups, y0) {
    var out = [], head = 0, first = true;
    groups.forEach(function (g) {
      if (!first && (g.force || g.bottom - y0 + head > ROOM)) {
        out.push(g);
        y0 = g.top;
        head = g.table && !g.start && g.table.tHead ? g.table.tHead.getBoundingClientRect().height : 0;
      }
      first = false;
    });
    return out;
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
    var hold;
    if (g.table && !g.start) {
      var cols = 0, tr = document.createElement("tr"), td = document.createElement("td"), ref = g.el;
      [].forEach.call(g.table.tHead ? g.table.tHead.rows[0].cells : [], function (c) {
        cols += c.colSpan || 1;
      });
      tr.className = "pgap";
      tr.setAttribute("aria-hidden", "true");
      td.colSpan = cols || 1;
      fill(td, foot, n, total);
      tr.appendChild(td);
      ref.parentNode.insertBefore(tr, ref);
      if (g.table.tHead) {
        var hd = g.table.tHead.rows[0].cloneNode(true);
        hd.className = "pghd";
        hd.setAttribute("aria-hidden", "true");
        all(hd, "[contenteditable]").concat(all(hd, "[data-e]")).forEach(function (c) {
          c.removeAttribute("contenteditable");
          c.removeAttribute("data-e");
        });
        ref.parentNode.insertBefore(hd, ref);
      }
      hold = td;
    } else {
      hold = document.createElement("div");
      hold.className = "pgap";
      hold.setAttribute("aria-hidden", "true");
      fill(hold, foot, n, total);
      g.el.parentNode.insertBefore(hold, g.el);
    }
    if (!g.force) g.mark.classList.add("brk"); // a forced block already has its own print rule
    return hold;
  }

  function layout(box, foot) {
    clear(box);
    if (!shown(box)) return 0;
    var zoom = box.style.zoom;
    box.style.zoom = ""; // measure at full size, also on a phone
    box.classList.add("pgm"); // measure a little on the safe side (doc-form.css)
    var edge = box.getBoundingClientRect().top, breaks = breaksOf(groupsOf(blocksOf(box)), edge + TOP),
      total = breaks.length + 1;
    box.classList.remove("pgm");
    breaks.forEach(function (g, i) {
      var hold = gapBefore(g, foot, i + 1, total), target = box.getBoundingClientRect().top + (i + 1) * (PAGE
        + GAP) + TOP;
      var r = hold.getBoundingClientRect(), h = Math.max(0, target - r.top);
      hold.style.height = h + "px";
      h += target - hold.getBoundingClientRect().bottom; // table cells round their height: correct once
      hold.style.height = Math.max(0, h) + "px";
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
