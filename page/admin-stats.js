/* page/admin-stats.js (11 Dec 2026, wave 3, owner D16): the statistics tab of the admin page.
   Reads Code.gs adminStats {from?, to?} (viewer and up, tab stats) and adminStatsCsv {from?, to?, table} (manager and
   up). Shows counts only, never a person: KPI cards with the period before, daily charts (SVG), the buying path (funnel),
   top items, B2C / B2B / B2G, language and country of the orders, where visitors came from, pages, all events, and a CSV
   button. Every chart has a title, a short text summary and a table with the same numbers.
   Use: BXADMINSTATS.mount(box, { call: function (action, data) { return Promise }, role: "owner", toast: fn }).
   call, role and toast may be left out: the module then calls BUILD.callAdmin with the admin pass of this tab
   (sessionStorage build_admin_tok) and reads the role from the answer. The server checks every right again.
   Items: stat.js counts views and cart adds of the item (F-05), the back end may count a sale under the code that was
   sold (F-05.TH, F-05+U). mergeItems joins them into one row per item, so "ขายได้ต่อการดู" compares the same item.
   adminStats sends at most TOP_CAP (30) item codes. When the list is cut (topTotal above the length, or 30 codes and no
   topTotal), the table says "30 อันดับแรก" and the button does not say "ทั้งหมด"; the codes at the end of a cut list may
   miss some numbers until Code.gs keys the sales by rootOf before the cut (see the report of group S).
   The funnel step "ชำระสำเร็จบนหน้าเว็บ" (pay_ok) shows only when the period has such counts; its hint says it counts
   result pages that showed a paid order (a reload is not counted, a new tab is), not orders.
   A percent cell keeps its number in data-v (42.5 for 42.5%); a cell without a number ("–") has no data-v. */
(function () {
  "use strict";
  if (window.BXADMINSTATS) return;
  var esc = window.escHtml;
  var MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.",
    "พ.ย.", "ธ.ค."];
  var RANGES = [7, 30, 90, 365], RE_DAY = /^\d{4}-\d{2}-\d{2}$/, TOP_N = 10, TOP_CAP = 30;
  var TABLES = [["daily", "รายวัน"], ["items", "สินค้า"], ["events", "เหตุการณ์ทั้งหมด"], ["country",
    "ประเทศของคำสั่งซื้อ"], ["lang", "ภาษาของผู้ซื้อ"], ["sources", "ที่มาของผู้ชม"], ["pages",
      "หน้าที่เปิด"]];
  var SRC = {
    self: "จากหน้าอื่นในเว็บนี้",
    direct: "เข้าตรงหรือไม่ทราบที่มา",
    other: "เว็บอื่น",
    google: "Google",
    facebook: "Facebook",
    line: "LINE",
    youtube: "YouTube",
    tiktok: "TikTok",
    x: "X",
    bing: "Bing"
  };
  var SEG = [["b2c", "B2C บุคคล", "#0E1E3A"], ["b2b", "B2B บริษัท", "#F0A020"], ["b2g",
    "B2G หน่วยงานรัฐ", "#1B6E40"]];
  var EVN = {
    view: "เปิดหน้าเว็บ",
    item_view: "ดูหน้าสินค้า",
    cart_add: "ใส่ตะกร้า",
    cart_remove: "เอาออกจากตะกร้า",
    checkout_start: "เริ่มชำระเงิน",
    pay_ok: "ชำระสำเร็จบนหน้าเว็บ",
    search: "ค้นหา",
    doc_open: "เปิดเอกสาร",
    doc_print: "พิมพ์เอกสาร",
    free_dl: "โหลดฉบับฟรี",
    guide_click: "กดจากหน้าแนะนำ",
    seller_view: "ดูหน้าสมัครขาย"
  };
  var FUN = [["itemViews", "ดูหน้าสินค้า"], ["cartAdds", "ใส่ตะกร้า"], ["checkouts", "เริ่มชำระเงิน"],
    ["payOk",
      "ชำระสำเร็จบนหน้าเว็บ"], ["paid", "คำสั่งซื้อที่ชำระแล้ว"]];
  var uid = 0;
  function num(x) {
    return Number(+x || 0).toLocaleString("th-TH");
  }
  function money(x) {
    return "฿" + num(Math.round(+x || 0));
  }
  // a share in percent with one decimal (42.5), or null when there is nothing to compare with
  function pctV(a, b) {
    return +b > 0 ? Math.round((+a || 0) * 1000 / +b) / 10 : null;
  }
  function pct(a, b) {
    var v = pctV(a, b);
    return v === null ? "–" : v + "%";
  }
  // the item, not the edition: F-05.TH, F-05.JP+U and F-05+U are F-05 (the same rule as rootOf of Code.gs)
  function rootId(id) {
    return String(id == null ? "" : id).trim().replace(/\+U$/, "").replace(/\.[A-Z]{2}$/, "");
  }
  // one row per item: the sums of views, adds, sold and revenue; the title of the item (pure). Order as adminStats:
  // revenue, then sold, then views, then the code.
  function mergeItems(list) {
    var by = {}, out = [];
    (Array.isArray(list) ? list : []).forEach(function (x) {
      if (!x || x.id == null) return;
      var raw = String(x.id), k = rootId(raw), t = String(x.title == null ? "" : x.title), m = by[k];
      if (!m) {
        m = by[k] = { id: k, title: "", views: 0, adds: 0, sold: 0, rev: 0 };
        out.push(m);
      }
      m.views += +x.views || 0;
      m.adds += +x.adds || 0;
      m.sold += +x.sold || 0;
      m.rev += +x.rev || 0;
      if (t && t !== raw && (!m.title || raw === k)) m.title = t;
    });
    return out.sort(function (a, b) {
      return b.rev - a.rev || b.sold - a.sold || b.views - a.views || (a.id < b.id ? -1 : a.id > b.id
        ? 1 : 0);
    });
  }
  // the list of adminStats was cut by the back end (pure): {cut, total} (total 0 = not known)
  function topCut(r) {
    var n = Array.isArray(r && r.topItems) ? r.topItems.length : 0, t = Math.max(0, Math.floor(+(r
      && r.topTotal) || 0));
    return { cut: t ? t > n : n >= TOP_CAP, total: t > n ? t : 0 };
  }
  function dayTxt(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ""));
    return m ? +m[3] + " " + MON[+m[2] - 1] + " " + m[1] : String(d || "");
  }
  function today() { // the date in Thailand, the same day as the back end (Asia/Bangkok)
    return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  }
  function addDays(d, n) {
    return new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  }
  function span(a, b) {
    return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5) + 1;
  }
  function named(type, code) {
    code = String(code || "");
    if (!code || code === "?") return "ไม่ทราบ";
    try {
      var n = new Intl.DisplayNames(["th"], { type: type }).of(type === "region" ? code.toUpperCase() : code);
      return n && n !== code ? n + " (" + code + ")" : code;
    } catch (e) {
      return code;
    }
  }
  function delta(cur, prev) {
    cur = +cur || 0;
    prev = +prev || 0;
    if (!prev) return cur ? { t: "ช่วงก่อนหน้าเป็น 0", c: "up" } : { t: "เท่ากับช่วงก่อนหน้า", c: "" };
    var p = Math.round((cur - prev) * 100 / prev);
    if (!p) return { t: "เท่ากับช่วงก่อนหน้า", c: "" };
    return {
      t: (p > 0 ? "เพิ่มขึ้น " : "ลดลง ") + Math.abs(p) + "% จากช่วงก่อนหน้า",
      c: p > 0 ? "up" : "down"
    };
  }
  function roleNow() {
    try {
      return sessionStorage.getItem("build_admin_role") || "";
    } catch (e) {
      return "";
    }
  }
  function canCsv(role) {
    return role === "owner" || role === "manager";
  }
  // the default way to the back end: BUILD.callAdmin with the admin pass of this tab
  function adminCall(action, data) {
    var B = window.BUILD, d = {}, t = "";
    if (!B || typeof B.callAdmin !== "function") return Promise.reject(new Error("หน้านี้ยังไม่พร้อม ลองโหลดหน้าใหม่"));
    try {
      t = sessionStorage.getItem("build_admin_tok") || "";
    } catch (e) {
      t = "";
    }
    Object.keys(data || {}).forEach(function (k) {
      d[k] = data[k];
    });
    if (t) d.adminToken = t;
    return B.callAdmin(action, d, "");
  }
  function save(name, text) { // a CSV file for Excel: UTF-8 with a BOM, so Thai shows right
    name = String(name || "").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120) || "bixbuild-stats";
    if (!/\.csv$/.test(name)) name += ".csv";
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob(["\uFEFF" + text], {
      type: "text/csv;charset=utf-8"
      }));
    a.href = url;
    a.download = name;
    a.hidden = true;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 4000);
    return name;
  }
  // the size of the chart text in chart units: about 12 px on screen whatever the width (the 720-unit chart is drawn at
  // about 45% on a 375 px phone, so 11 units would read as 5 px). Read once per render from the width of the box.
  function chartFont(el) {
    var w = (el && el.clientWidth) || window.innerWidth || 720;
    return Math.round(Math.max(11, Math.min(30, 12 * 720 / Math.max(200, w))));
  }
  // a bar chart: one bar a day. rows = daily rows, key = the field, fmt = how a value reads, fs = text size (chartFont).
  // Review fix (wave 3b): the svg has its own class ast-chart, not "bars": the admin.css rule .bars text {font-size:11px}
  // would win over the font-size of the text. Size, colour and font are attributes of the svg (no inline style).
  function barChart(cid, title, rows, key, fmt, fs) {
    fs = +fs || 11;
    var W = 720, ch = 140, L = 8, R = 8, T = fs + 12, Bm = fs + 12, H = T + ch + Bm, n = rows.length,
      max = 0,
      sum = 0, top = null;
    rows.forEach(function (r) {
      var v = +r[key] || 0;
      sum += v;
      if (v > max) {
        max = v;
        top = r;
      }
    });
    var bw = (W - L - R) / Math.max(1, n), bars = rows.map(function (r, i) {
      var v = +r[key] || 0, h = max ? Math.max(v ? 1 : 0, Math.round(v / max * ch)) : 0;
      return '<rect class="bar" x="' + (L + i * bw + bw * 0.12).toFixed(1) + '" y="' + (T + ch - h)
        + '" width="'
        + Math.max(1, bw * 0.76).toFixed(1) + '" height="' + h + '" fill="#0E1E3A"><title>' + esc(dayTxt(r.d)
          + ": "
          + fmt(v)) + "</title></rect>";
    }).join("");
    var ticks = n ? [[0, "start"], [Math.floor((n - 1) / 2), "middle"], [n - 1, "end"]].filter(function (t,
      i, a) {
        return i === 0 || t[0] !== a[i - 1][0];
      }).map(function (t) {
        var x = t[1] === "start" ? L : t[1] === "end" ? W - R : L + (t[0] + 0.5) * bw;
        return '<text x="' + x.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + t[1] + '">' + esc(dayTxt(rows[t[0]].d))
          + "</text>";
      }).join("") : "";
    var desc = max ? "รวม " + fmt(sum) + " · สูงสุด " + fmt(max) + " เมื่อ " + dayTxt(top.d) + " · "
      + n + " วัน"
      : "ไม่มีข้อมูลในช่วงนี้";
    return '<figure class="ast-fig"><svg class="ast-chart" width="100%" viewBox="0 0 ' + W + " " + H
      + '" font-size="' + fs + '" font-family="IBM Plex Sans Thai, sans-serif" fill="#5A6573" role="img" aria-labelledby="'
      + cid
      + "-t " + cid + '-d" data-ast-chart="' + esc(key) + '"><title id="' + cid + '-t">' + esc(title)
      + '</title><desc id="'
      + cid + '-d">' + esc(desc) + '</desc><text x="' + L + '" y="' + (fs + 2) + '">' + esc(max ? "สูงสุด "
        + fmt(max)
        : "ยังไม่มีข้อมูล")
      + '</text><line x1="' + L + '" y1="' + (T + ch) + '" x2="' + (W - R) + '" y2="' + (T + ch)
      + '" stroke="#C9D2DC" stroke-width="1"/>' + bars + ticks + "</svg><figcaption class=\"hint\">"
      + esc(title + ": "
        + desc) + "</figcaption></figure>";
  }
  function meter(p, color) { // a small bar beside a number (the number in the table is what counts)
    p = Math.max(0, Math.min(100, +p || 0));
    return '<svg class="ast-bar" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
      + '<rect x="0" y="0" width="100" height="10" fill="#E8ECF1"/><rect x="0" y="0" width="' + p.toFixed(1)
      + '" height="10" fill="' + (color || "#0E1E3A") + '"/></svg>';
  }
  function td(v, shown) {
    return '<td class="n" data-v="' + (+v || 0) + '">' + esc(shown == null ? num(v) : shown) + "</td>";
  }
  // a percent cell: data-v holds the number shown (42.5), no data-v when it shows "–"
  function tdp(a, b) {
    var v = pctV(a, b);
    return v === null ? '<td class="n">–</td>' : '<td class="n" data-v="' + v + '">' + esc(v + "%")
      + "</td>";
  }
  // the scroll box of a wide table can take the keyboard focus (arrow keys scroll the hidden columns) and is named by
  // its caption (review fix, wave 3b)
  function table(cap, head, rows, attr) {
    return '<div class="ast-tw" tabindex="0" role="region" aria-label="' + esc(cap) + '"><table' + (attr
      || "")
      + "><caption>" + esc(cap) + "</caption><thead><tr>"
      + head.map(function (h, i) {
        return '<th scope="col"' + (i ? ' class="n"' : "") + ">" + esc(h) + "</th>";
      }).join("") + "</tr></thead><tbody>" + (rows.length ? rows.join("") : '<tr><td colspan="' + head.length
        + '">ยังไม่มีข้อมูลในช่วงนี้</td></tr>') + "</tbody></table></div>";
  }
  function shell(id) {
    return '<section class="ast" id="' + id + '" aria-labelledby="' + id + '-h"><div class="card"><h2 id="'
      + id
      + '-h">สถิติร้าน</h2><p class="hint">นับจากการเปิดหน้าเว็บแบบไม่ใช้คุกกี้และจากคำสั่งซื้อจริง · ไม่มีข้อมูลที่ระบุตัวบุคคล'
      + " · ผู้ที่เปิด Do Not Track ไม่ถูกนับ · เวลาตามประเทศไทย</p>"
      + '<div class="chips" role="group" aria-label="ช่วงเวลา">' + RANGES.map(function (n) {
        return '<button type="button" class="sm" data-ast="r" data-n="' + n + '" aria-pressed="' + (n === 30)
          + '">'
          + n + " วัน</button>";
      }).join("") + '</div><div class="ast-range"><label>ตั้งแต่วันที่<input type="date" data-ast-f="from"></label>'
      + '<label>ถึงวันที่<input type="date" data-ast-f="to"></label><button type="button" data-ast="go">ดูช่วงนี้</button>'
      + '<button type="button" data-ast="reload">โหลดใหม่</button></div><p class="hint" role="status" aria-live="polite"'
      + ' data-ast-st></p><div class="ast-err" role="alert" data-ast-err hidden></div></div><div data-ast-body></div>'
      + "</section>";
  }
  function mount(box, opt) {
    opt = opt || {};
    var id = "ast" + (++uid), seq = 0, call = typeof opt.call === "function" ? opt.call : adminCall;
    var st = {
      days: 30,
      from: "",
      to: "",
      data: null,
      role: opt.role || roleNow(),
      more: false,
      focus: null
    };
    box.innerHTML = shell(id);
    function q(sel) {
      return box.querySelector(sel);
    }
    function err(t) {
      var e = q("[data-ast-err]");
      e.textContent = t || "";
      e.hidden = !t;
    }
    function status(t) {
      q("[data-ast-st]").textContent = t || "";
    }
    function say(t) {
      if (typeof opt.toast === "function") opt.toast(t);
      else status(t);
    }
    // a button that is disabled loses the keyboard focus to the page: remember the control that had it and give it back
    // when the load ends, so a keyboard or screen-reader user stays at the same place
    function refocus(el) {
      var a = document.activeElement;
      if (el && document.contains(el) && !el.disabled && (!a || a === document.body || a === el)) el.focus();
    }
    function busy(on) {
      var a = document.activeElement;
      if (on && a && box.contains(a)) st.focus = a;
      q(".ast").setAttribute("aria-busy", String(!!on));
      Array.prototype.forEach.call(box.querySelectorAll(".ast > .card button"), function (b) {
        b.disabled = !!on;
      });
      if (!on) {
        a = st.focus;
        st.focus = null;
        refocus(a);
      }
    }
    function pressed() {
      Array.prototype.forEach.call(box.querySelectorAll('[data-ast="r"]'), function (b) {
        b.setAttribute("aria-pressed", String(+b.getAttribute("data-n") === st.days));
      });
    }
    function range() {
      return st.from ? { from: st.from, to: st.to } : {};
    }
    function load() {
      var my = ++seq;
      err("");
      busy(true);
      status("กำลังโหลดสถิติ…");
      return call("adminStats", range()).then(function (r) {
        if (my !== seq) return;
        r = r || {};
        st.data = r;
        if (r.role) st.role = r.role;
        var R = r.range || {};
        if (R.from) {
          q('[data-ast-f="from"]').value = R.from;
          q('[data-ast-f="to"]').value = R.to;
        }
        render();
        busy(false);
        status(R.from ? dayTxt(R.from) + " – " + dayTxt(R.to) + " (" + R.days + " วัน) · เทียบกับ "
          + dayTxt(R.prevFrom)
          + " – " + dayTxt(R.prevTo) : "");
      }, function (e) {
        if (my !== seq) return;
        busy(false);
        status("");
        err((e && e.message) || "โหลดสถิติไม่สำเร็จ ลองใหม่อีกครั้ง");
      });
    }
    function preset(n) {
      st.days = n;
      if (n === 30) st.from = st.to = "";
      else {
        st.to = today();
        st.from = addDays(st.to, -(n - 1));
      }
      pressed();
      return load();
    }
    function custom() {
      var f = q('[data-ast-f="from"]'), t = q('[data-ast-f="to"]'), a = f.value, b = t.value, msg = "",
        bad = null;
      f.removeAttribute("aria-invalid");
      t.removeAttribute("aria-invalid");
      if (!RE_DAY.test(a)) {
        msg = "เลือกวันที่เริ่ม";
        bad = f;
      } else if (!RE_DAY.test(b)) {
        msg = "เลือกวันที่สิ้นสุด";
        bad = t;
      } else if (a > b) {
        msg = "วันที่เริ่มต้องไม่อยู่หลังวันที่สิ้นสุด";
        bad = f;
      } else if (span(a, b) > 400) {
        msg = "ดูได้ครั้งละไม่เกิน 400 วัน";
        bad = f;
      }
      if (bad) {
        bad.setAttribute("aria-invalid", "true");
        err(msg);
        bad.focus();
        return null;
      }
      st.from = a;
      st.to = b;
      st.days = 0;
      pressed();
      return load();
    }
    function csv(btn) {
      var sel = q('[data-ast-f="table"]'), d = range();
      d.table = sel ? sel.value : "daily";
      btn.disabled = true;
      err("");
      return call("adminStatsCsv", d).then(function (r) {
        btn.disabled = false;
        refocus(btn);
        say("ดาวน์โหลด " + save((r || {}).name, String((r || {}).csv || "")) + " แล้ว");
      }, function (e) {
        btn.disabled = false;
        refocus(btn);
        err((e && e.message) || "ดาวน์โหลด CSV ไม่สำเร็จ");
      });
    }
    function render() {
      var r = st.data || {}, k = r.kpi || {}, f = r.funnel || {}, daily = r.daily || [], top = mergeItems(r.topItems),
        seg = r.seg || {}, rep = r.repeat || {}, out = [];
      function card(key, label, val, shown, sub, dl) {
        return '<div class="kpi" data-ast-kpi="' + key + '"><b data-v="' + (+val || 0) + '">' + esc(shown)
          + "</b><span>"
          + esc(label) + "</span>" + (dl ? '<small class="ast-delta ' + dl.c + '">' + esc(dl.t) + "</small>" : "")
          + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>";
      }
      out.push('<div class="card"><h2>ภาพรวม</h2><div class="kpis">' + card("rev",
        "ยอดขาย (ชำระแล้ว)", k.rev, money(k.rev),
        "", delta(k.rev, k.prevRev)) + card("paid", "คำสั่งซื้อที่ชำระแล้ว", k.paid, num(k.paid), "",
          delta(k.paid,
            k.prevPaid)) + card("aov", "เฉลี่ยต่อคำสั่งซื้อ", k.aov, money(k.aov)) + card("views",
              "การเปิดหน้าเว็บ", k.views,
              num(k.views), "", delta(k.views, k.prevViews)) + card("orders",
                "คำสั่งซื้อที่สร้างในช่วงนี้", k.orders, num(k.orders),
                "รอชำระ " + num(k.unpaid) + " · คืนเงิน " + num(k.refunded) + " · ยกเลิก " + num(k.cancelled))
        + card("repeat", "ผู้ซื้อซ้ำ", rep.rate, num(rep.rate) + "%", "ซื้อซ้ำ " + num(rep.repeat) + " จากผู้ซื้อ "
          + num(rep.buyers) + " คน") + "</div></div>");
      var fs = chartFont(box);
      out.push('<div class="card"><h2>รายวัน</h2>' + barChart(id + "-cv", "การเปิดหน้าเว็บรายวัน",
        daily, "views", num, fs)
        + barChart(id + "-cr", "ยอดขายรายวัน (คำสั่งซื้อที่ชำระแล้ว)", daily, "rev", money, fs)
        + "<details><summary>ดูตัวเลขรายวันเป็นตาราง</summary>" + table("ตัวเลขรายวัน", ["วันที่",
          "เปิดหน้าเว็บ",
          "ดูหน้าสินค้า", "ใส่ตะกร้า", "เริ่มชำระเงิน", "ชำระแล้ว", "ยอดขาย"], daily.map(function (d) {
            return '<tr><th scope="row">' + esc(dayTxt(d.d)) + "</th>" + td(d.views) + td(d.items) + td(d.adds)
              + td(d.checkouts) + td(d.paid) + td(d.rev, money(d.rev)) + "</tr>";
          }), ' data-ast-t="daily"') + "</details></div>");
      // the step pay_ok shows only when the period has such counts: with 0 it would read as "nobody paid on the site"
      var steps = FUN.filter(function (x) {
        return x[0] !== "payOk" || (+f.payOk || 0) > 0;
      }), first = +f[steps[0][0]] || 0;
      out.push('<div class="card"><h2>เส้นทางการซื้อ</h2><p class="hint">นับเป็นครั้ง ไม่ใช่จำนวนคน · แถวสุดท้ายมาจากคำสั่งซื้อจริง'
        + " จึงอาจมากกว่าแถวก่อนหน้า (เช่น ชำระด้วยการโอนหรือชำระทีหลัง)"
        + (steps.length < FUN.length ? " · ขั้น ชำระสำเร็จบนหน้าเว็บ ยังไม่มีตัวเลขในช่วงนี้ จึงไม่แสดง"
          : '</p><p class="hint" data-ast-payok>ชำระสำเร็จบนหน้าเว็บ = จำนวนครั้งที่หน้าผลการชำระแสดงว่าชำระแล้ว'
          + " ไม่ใช่จำนวนคำสั่งซื้อ (โหลดหน้าซ้ำไม่นับ แต่เปิดหน้าเดิมในแท็บใหม่นับอีกครั้ง) · จำนวนคำสั่งซื้อจริงดูที่แถวสุดท้าย")
        + "</p>"
        + table("เส้นทางการซื้อในช่วงนี้", ["ขั้น", "จำนวน", "เทียบขั้นแรก", "เทียบขั้นก่อน",
          "สัดส่วน"],
          steps.map(function (x, i) {
            var v = +f[x[0]] || 0, pv = i ? +f[steps[i - 1][0]] || 0 : v;
            return '<tr data-ast-step="' + x[0] + '"><th scope="row">' + esc((i + 1) + ". " + x[1])
              + "</th>"
              + td(v) + tdp(v, first) + (i ? tdp(v, pv) : '<td class="n">–</td>') + '<td class="n">'
              + meter(first ? v * 100 / first : 0) + "</td></tr>";
          }), ' data-ast-t="funnel"') + "</div>");
      var shownTop = st.more ? top : top.slice(0, TOP_N), cut = topCut(r);
      out.push('<div class="card"><h2>สินค้า</h2>' + (cut.cut ? '<p class="hint" data-ast-cap>ระบบส่งมาเฉพาะ '
        + TOP_CAP + " อันดับแรก" + (cut.total ? " จากทั้งหมด " + num(cut.total) + " รหัส" : "")
        + " เรียงตามยอดขาย · สินค้าท้ายตารางอาจมีตัวเลขไม่ครบ</p>" : "") + table(
          "สินค้าที่ขายได้และมีคนดู (เรียงตามยอดขาย)",
          ["สินค้า", "ดูหน้าสินค้า",
            "ใส่ตะกร้า", "ขายได้", "ยอดขาย", "ขายได้ต่อการดู"], shownTop.map(function (x) {
              return '<tr data-ast-item="' + esc(x.id) + '"><th scope="row"><code>' + esc(x.id) + "</code> "
                + esc(x.title
                  && x.title !== x.id ? x.title : "") + "</th>" + td(x.views) + td(x.adds) + td(x.sold)
                + td(x.rev, money(x.rev))
                + tdp(x.sold, x.views) + "</tr>";
            }), ' data-ast-t="items"') + (top.length > TOP_N ? '<div class="tools"><button type="button" class="sm" data-ast="more"'
              + ' aria-expanded="' + st.more + '">' + esc(st.more ? "ย่อเหลือ " + TOP_N + " รายการ" : (cut.cut
                ? "ดู " + top.length + " รายการที่ได้รับ (" + TOP_CAP + " อันดับแรก)" : "ดูทั้งหมด "
                + top.length
                + " รายการ")) + "</button></div>" : "") + "</div>");
      var segRev = 0;
      SEG.forEach(function (s) {
        segRev += +(seg[s[0]] || {}).rev || 0;
      });
      var x0 = 0, stack = SEG.map(function (s) {
        var w = segRev ? (+(seg[s[0]] || {}).rev || 0) * 100 / segRev : 0, rect = '<rect x="' + x0.toFixed(2)
          + '" y="0" width="' + w.toFixed(2) + '" height="12" fill="' + s[2] + '"><title>' + esc(s[1]
            + " " + pct(w, 100))
          + "</title></rect>";
        x0 += w;
        return rect;
      }).join("");
      out.push('<div class="ast-cols"><div class="card"><h2>กลุ่มผู้ซื้อ</h2><p class="hint">B2B = ผู้ซื้อแบบบริษัทหรือที่นั่ง · B2G'
        + " = หน่วยงานรัฐ · ที่เหลือ = B2C</p>" + (segRev ? '<svg class="ast-stack" viewBox="0 0 100 12" preserveAspectRatio="none"'
          + ' role="img" aria-label="' + esc("สัดส่วนยอดขาย " + SEG.map(function (s) {
            return s[1] + " " + pct((+(seg[s[0]] || {}).rev || 0), segRev);
          }).join(" · ")) + '">' + stack + "</svg>" : "") + table("คำสั่งซื้อที่ชำระแล้วแยกตามกลุ่ม",
            ["กลุ่ม", "คำสั่งซื้อ",
              "ยอดขาย", "สัดส่วนยอดขาย"], SEG.map(function (s) {
                var g = seg[s[0]] || {};
                return '<tr data-ast-seg="' + s[0] + '"><th scope="row"><svg class="ast-sw" viewBox="0 0 10 10" aria-hidden="true"'
                  + ' focusable="false"><rect width="10" height="10" fill="' + s[2] + '"/></svg>' + esc(s[1])
                  + "</th>"
                  + td(g.n) + td(g.rev, money(g.rev)) + tdp(g.rev, segRev) + "</tr>";
              }), ' data-ast-t="seg"') + "</div>");
      function shareRows(list, label, money1) {
        var tot = 0;
        (list || []).forEach(function (x) {
          tot += +x.n || 0;
        });
        return (list || []).map(function (x) {
          return '<tr><th scope="row">' + esc(label(x.key)) + "</th>" + td(x.n) + (money1 ? td(x.rev,
            money(x.rev)) : "")
            + tdp(x.n, tot) + "</tr>";
        });
      }
      out.push('<div class="card"><h2>ภาษาและประเทศ</h2>' + table("ภาษาที่ผู้ซื้อเลือก", ["ภาษา",
        "คำสั่งซื้อ", "ยอดขาย",
        "สัดส่วน"], shareRows(r.byLang, function (c) {
          return named("language", c);
        }, true), ' data-ast-t="lang"') + table("ประเทศของคำสั่งซื้อ", ["ประเทศ", "คำสั่งซื้อ",
          "ยอดขาย", "สัดส่วน"],
          shareRows(r.byCountry, function (c) {
            return named("region", c);
          }, true), ' data-ast-t="country"') + "</div></div>");
      out.push('<div class="ast-cols"><div class="card"><h2>ผู้ชมมาจากไหน</h2>' + table("ที่มาของการเปิดหน้าเว็บ",
        ["ที่มา",
          "ครั้ง", "สัดส่วน"], shareRows(r.sources, function (c) {
            return SRC[c] || c;
          }), ' data-ast-t="sources"') + '</div><div class="card"><h2>หน้าที่เปิด</h2>' + table("หน้าที่เปิดมากที่สุด 20 หน้า",
            ["หน้า", "ครั้ง", "สัดส่วน"], shareRows(r.pages, function (c) {
              return c;
            }), ' data-ast-t="pages"') + "</div></div>");
      var evs = r.events || {};
      out.push('<div class="card"><details><summary>จำนวนเหตุการณ์ทั้งหมด</summary>' + table("เหตุการณ์ในช่วงนี้",
        ["เหตุการณ์",
          "ครั้ง"], Object.keys(evs).sort(function (a, b) {
            return (+evs[b] || 0) - (+evs[a] || 0);
          }).map(function (e) {
            return '<tr><th scope="row">' + esc((EVN[e] || e) + " (" + e + ")") + "</th>" + td(evs[e])
              + "</tr>";
          }), ' data-ast-t="events"') + "</details></div>");
      out.push('<div class="card"><h2>ไฟล์ CSV</h2>' + (canCsv(st.role) ? '<div class="ast-range"><label>ตาราง<select'
        + ' data-ast-f="table">' + TABLES.map(function (t) {
          return '<option value="' + t[0] + '">' + esc(t[1]) + "</option>";
        }).join("") + '</select></label><button type="button" data-ast="csv">ดาวน์โหลด CSV</button></div><p class="hint">'
        + "ช่วงวันที่เดียวกับที่ดูอยู่ · มีแต่ตัวเลขรวม ไม่มีข้อมูลบุคคล · เปิดด้วย Excel หรือ Google ชีตได้</p>"
        : '<p class="hint" data-ast-nocsv>ดาวน์โหลด CSV ได้เฉพาะผู้จัดการและเจ้าของร้าน</p>') + "</div>");
      q("[data-ast-body]").innerHTML = out.join("");
    }
    box.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-ast]") : null;
      if (!b || !box.contains(b) || b.disabled) return;
      var a = b.getAttribute("data-ast");
      if (a === "r") preset(+b.getAttribute("data-n"));
      else if (a === "go") custom();
      else if (a === "reload") load();
      else if (a === "csv") csv(b);
      else if (a === "more") {
        st.more = !st.more;
        render();
        var m = q('[data-ast="more"]');
        if (m) m.focus();
      }
    });
    box.addEventListener("keydown", function (ev) { // Enter in a date field = ดูช่วงนี้
      if (ev.key === "Enter" && ev.target && ev.target.matches && ev.target.matches('input[type="date"]')) {
        ev.preventDefault();
        custom();
      }
    });
    load();
    return {
      load: load,
      preset: preset,
      el: q(".ast")
      };
  }
  window.BXADMINSTATS = { mount: mount, mergeItems: mergeItems, topCut: topCut };
})();
