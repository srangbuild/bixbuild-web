/* doc-pdf.js: one button that saves the document on screen as a PDF file (23 Dec 2026, owner review slide 6).
   doc-pages.js already shows the document as real A4 sheets with the footer and the licence line.
   This file takes a picture of each sheet and puts the pictures in a PDF file. The print button stays:
   it gives a sharper file with text that can be searched.
   html2canvas 1.4.1 (MIT) and pdf-lib 1.17.1 (MIT) load from vendor/ only when the button is pressed. */
(function () {
  "use strict";
  var MM = 96 / 25.4, PAGE = 297 * MM, WIDTH = 210 * MM, GAP = 14; // the same sizes as doc-pages.js
  var A4 = [595.28, 841.89], SCALE = 2, EDGE = 5; // EDGE: a white line of 5 px at the top and the bottom
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/doc-pdf\.js.*$/,
    "");
  var $ = function (id) {
    return document.getElementById(id);
  };

  function tr(t) {
    return window.I18N_TR ? window.I18N_TR(t) : t;
  }
  function load(name, ready) {
    if (ready()) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = BASE + "vendor/" + name;
      s.onload = ok;
      s.onerror = function () {
        s.remove();
        no(new Error(name));
      };
      document.head.appendChild(s);
    });
  }

  /* one A4 sheet of the screen document as a JPEG picture */
  function sheetPicture(box, n) {
    return window.html2canvas(box, {
      scale: SCALE,
      backgroundColor: "#fff",
      logging: false,
      x: 0,
      y: n * (PAGE + GAP),
      width: Math.round(WIDTH),
      height: Math.floor(PAGE),
      ignoreElements: function (e) {
        return e.classList && e.classList.contains("noprint");
      }
    }).then(function (canvas) {
      var mark = $("docWm"), c = canvas.getContext("2d");
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0); // 27 Dec 2026: html2canvas leaves its shift on, so the watermark of page 2 and later was outside the page
      c.fillStyle = "#fff"; // the grey space between two sheets of the screen can show as a line at the edge. The margins are empty
      c.fillRect(0, 0, canvas.width, EDGE * SCALE);
      c.fillRect(0, canvas.height - EDGE * SCALE, canvas.width, EDGE * SCALE);
      if (mark && mark.classList.contains("on")) watermark(canvas, mark.textContent);
      c.restore();
      return canvas.toDataURL("image/jpeg", 0.92);
    });
  }
  function watermark(canvas, text) {
    var c = canvas.getContext("2d");
    c.save();
    c.translate(canvas.width / 2, canvas.height / 2);
    c.rotate(-32 * Math.PI / 180);
    c.font = "700 " + 72 * SCALE + 'px "Segoe UI", "Leelawadee UI", Arial, sans-serif';
    c.fillStyle = "rgba(14,30,58,.09)";
    c.textAlign = "center";
    c.fillText(text, 0, 0, canvas.width);
    c.restore();
  }

  function fileName(box) {
    var code = box.querySelector(".pgft span");
    return ((code && code.textContent) || "BIXBUILD").replace(/[^\w.-]+/g, "_") + ".pdf";
  }

  function build(box, progress) {
    var total = +box.getAttribute("data-pages"), zoom = box.style.zoom, pdf, font;
    /* html2canvas measures text with a small picture in a box directly under body: a picture shown as a block moves every line down.
       Only that picture, not the pictures of the document: they must stay as on the screen, or all rows after them move. */
    var fix = document.createElement("style");
    fix.textContent = "body>div>img{display:inline-block !important}";
    function done() {
      fix.remove();
      box.style.zoom = zoom;
    }
    document.head.appendChild(fix);
    box.style.zoom = "";
    return window.PDFLib.PDFDocument.create().then(function (d) {
      pdf = d;
      pdf.setTitle(fileName(box).replace(/\.pdf$/, ""));
      pdf.setAuthor("BIXBUILD");
      pdf.setCreator("bixbuild.com");
      return pdf.embedFont(window.PDFLib.StandardFonts.Helvetica);
    }).then(function (f) {
      font = f;
      var chain = Promise.resolve();
      for (var i = 0; i < total; i++) chain = chain.then(addSheet.bind(null, i));
      return chain;
    }).then(function () {
      return pdf.save();
    }).then(function (bytes) {
      done();
      return bytes;
    }, function (e) {
      done();
      throw e;
    });
    function addSheet(i) {
      progress(i + 1, total);
      return sheetPicture(box, i).then(function (url) {
        return pdf.embedJpg(url);
      }).then(function (img) {
        var page = pdf.addPage(A4);
        page.drawImage(img, { x: 0, y: 0, width: A4[0], height: A4[1] });
        page.drawText("bixbuild.com", {
          x: A4[0] - 31 - font.widthOfTextAtSize("bixbuild.com", 6),
          // under the footer line, not on the page number
          y: 6,
          size: 6,
          font: font,
          color: window.PDFLib.rgb(0.35, 0.4, 0.48)
        });
      });
    }
  }

  function save(name, bytes) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 60000);
  }

  function press(button, label) {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (window.DocLock) window.DocLock.ready(); // the edit mode ends, and the locked parts are ours
    var box = $(document.body.classList.contains("pp-split") ? "printParts" : "sheetOut"); // the sheets that the person sees
    if (!box || !+box.getAttribute("data-pages")) return;
    button.disabled = true;
    var old = label.textContent;
    load("html2canvas-1.4.1.min.js", function () {
      return !!window.html2canvas;
    }).then(function () {
      return load("pdf-lib-1.17.1.min.js", function () {
        return !!window.PDFLib;
      });
    }).then(function () {
      return build(box, function (n, total) {
        label.textContent = n + "/" + total;
      });
    }).then(function (bytes) {
      var name = fileName(box);
      save(name, bytes);
      button.setAttribute("data-saved", name + " " + bytes.length);
    }).catch(function (e) {
      if (window.console) console.error(e);
      window.alert(tr("สร้างไฟล์ไม่ได้ กดปุ่มพิมพ์หรือบันทึกเป็น PDF แทน"));
    }).then(function () {
      label.textContent = old;
      button.disabled = false;
    });
  }

  function addButton() {
    var print = $("printBtn");
    if (!print || $("pdfBtn")) return;
    var button = document.createElement("button"), label = document.createElement("span"),
      kind = document.createElement("span");
    button.type = "button";
    button.id = "pdfBtn";
    button.className = "b pri";
    label.textContent = "ดาวน์โหลด";
    kind.textContent = "PDF";
    kind.setAttribute("translate", "no");
    var words = document.createElement("span"); // one child, so the button gap does not split the two words
    words.appendChild(label);
    words.appendChild(document.createTextNode(" "));
    words.appendChild(kind);
    button.appendChild(words);
    button.addEventListener("click", function () {
      press(button, label);
    });
    print.parentNode.insertBefore(button, print.nextSibling);
    print.parentNode.insertBefore(document.createTextNode(" "), button);
  }
  addButton();
})();
