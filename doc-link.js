/* doc-link.js (24 Dec 2026): the project card that BIXBUILD, BIXBIM and BIXBOOK share on this device (localStorage "bix_project_v1").
   A person makes the card with a button in one of the services. This page only offers the name of the project, with a button, and a button
   that deletes the card. It writes no card and sends nothing. A card with a wrong part is ignored without an error. */
(function () {
  "use strict";
  var KEY = "bix_project_v1", MAX = 2000, FROM = { bixbim: "BIXBIM", bixbuild: "BIXBUILD", bixbook: "BIXBOOK" };
  var KINDS = "house town shop office apartment school clinic warehouse carpark other".split(" ");
  var STAGES = "ground piles foundation columns beams slabs steel roof walls plumbing electrical finishes handover".split(" ");
  var host = document.getElementById("linkCard"), form = document.getElementById("f-doc");

  function text(v, min) { // one line of 80 letters at most
    return typeof v === "string" && v.length <= 80 && v.trim().length >= min && !/[\u0000-\u001F\u007F]/.test(v);
  }
  function day(v) {
    var t = typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + "T00:00:00Z") : null;
    return v === "" || (!!t && !isNaN(t) && t.toISOString().slice(0, 10) === v);
  }
  function read(raw) { // the card, or null
    var c;
    if (typeof raw !== "string" || raw.length > MAX) return null;
    try {
      c = JSON.parse(raw);
    } catch (e) {
      return null;
    }
    var ok = !!c && typeof c === "object" && !Array.isArray(c) && c.v === 1 && text(c.name, 1) && text(c.place,
      0) && KINDS.indexOf(c.kind) >= 0
      && typeof c.storeys === "number" && c.storeys > 0 && c.storeys % 1 === 0 && day(c.start)
      && Array.isArray(c.stages) && c.stages.every(function (s) {
        return STAGES.indexOf(s) >= 0;
      })
      && Object.prototype.hasOwnProperty.call(FROM, c.from) && typeof c.at === "number" && c.at > 0
      && isFinite(c.at);
    return ok ? c : null;
  }
  function stored() {
    try {
      return read(localStorage.getItem(KEY));
    } catch (e) { // the browser keeps no data
      return null;
    }
  }
  function draw() {
    var c = stored();
    host.hidden = !c;
    if (!c) return;
    host.querySelector("[data-from]").textContent = FROM[c.from];
    host.querySelector("[data-name]").textContent = c.name.trim();
  }

  if (host && form) {
    host.addEventListener("click", function (ev) {
      var c = stored();
      if (ev.target.closest("#linkUse") && c) {
        form.elements.project.value = c.name.trim();
        form.elements.project.focus();
      }
      if (ev.target.closest("#linkDel")) {
        try {
          localStorage.removeItem(KEY);
        } catch (e) {}
          draw();
        form.elements.project.focus();
      }
    });
    window.addEventListener("storage", function (ev) { // another tab made or deleted the card
      if (!ev.key || ev.key === KEY) draw();
    });
    draw();
  }
  window.DocLink = { KEY: KEY, read: read, draw: draw };
})();
