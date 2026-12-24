(function () {
  "use strict";

  var STORE_KEY = "tfaToolboxVehicle";
  var VIN_OK = /^[A-HJ-NPR-Z0-9]{17}$/;
  var TOOL_HREF = /(?:^|\/)(code-lookup|warning-lights|vin-validator|sample-inspection|fluid-check-guide|whats-due|recall-checker|is-it-safe-to-drive)\.html(?:[?#]|$)/i;
  var prefetched = {};
  var nhtsaBusy = 0;
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function readVehicle() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      return {
        vin: String(data.vin || "").toUpperCase(),
        year: String(data.year || "").trim(),
        make: String(data.make || "").trim(),
        model: String(data.model || "").trim()
      };
    } catch (err) {
      return null;
    }
  }

  function writeVehicle(next) {
    var current = readVehicle() || { vin: "", year: "", make: "", model: "" };
    var merged = {
      vin: next.vin != null ? String(next.vin || "").toUpperCase() : current.vin,
      year: next.year != null ? String(next.year || "").trim() : current.year,
      make: next.make != null ? String(next.make || "").trim() : current.make,
      model: next.model != null ? String(next.model || "").trim() : current.model
    };
    if (!merged.vin && !merged.year && !merged.make && !merged.model) {
      clearVehicle();
      return;
    }
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(merged)); } catch (err) {}
  }

  function clearVehicle() {
    try { sessionStorage.removeItem(STORE_KEY); } catch (err) {}
  }

  function titleCase(value) {
    return String(value || "").toLowerCase().replace(/\b([a-z])/g, function (m) {
      return m.toUpperCase();
    });
  }

  function vehicleLabel(data) {
    if (data && data.year && data.make && data.model) {
      return "Saved vehicle: " + data.year + " " + titleCase(data.make) + " " + titleCase(data.model);
    }
    if (data && data.vin) return "Saved VIN: " + data.vin;
    return "";
  }

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
  }

  function hasBadVinLetter(raw) {
    return /[IOQ]/i.test(String(raw || ""));
  }

  function optionMatch(sel, wanted) {
    if (!sel || !wanted) return "";
    var target = String(wanted).toLowerCase().replace(/[^a-z0-9]+/g, "");
    var options = sel.options || [];
    for (var i = 0; i < options.length; i++) {
      var value = options[i].value;
      if (!value) continue;
      var norm = String(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
      var text = String(options[i].textContent || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
      if (norm === target || text === target) return value;
    }
    return "";
  }

  function fire(el, type) {
    if (!el) return;
    el.dispatchEvent(new Event(type, { bubbles: true }));
  }

  function saveDataOn() {
    try {
      return !!(navigator.connection && navigator.connection.saveData);
    } catch (err) {
      return false;
    }
  }

  function prefetchUrl(href) {
    if (!href || saveDataOn()) return;
    var url;
    try { url = new URL(href, window.location.href); } catch (err) { return; }
    if (url.origin !== window.location.origin) return;
    if (!TOOL_HREF.test(url.pathname)) return;
    var key = url.pathname;
    if (prefetched[key]) return;
    if (qs('link[rel="prefetch"][href="' + key + '"]')) {
      prefetched[key] = true;
      return;
    }
    prefetched[key] = true;
    var link = document.createElement("link");
    link.rel = "prefetch";
    link.href = key;
    document.head.appendChild(link);
  }

  function toolLinkFromEvent(event) {
    var node = event.target;
    if (!node || !node.closest) return null;
    var link = node.closest("a[href]");
    if (!link) return null;
    if (!link.closest(".tb-stage, .tb-tools, .tb-switcher, .tb-next")) return null;
    return link;
  }

  function bindPrefetch() {
    function onHint(event) {
      var link = toolLinkFromEvent(event);
      if (link) prefetchUrl(link.getAttribute("href"));
    }
    document.addEventListener("pointerenter", onHint, true);
    document.addEventListener("touchstart", onHint, { capture: true, passive: true });
    document.addEventListener("focusin", onHint, true);
  }

  function scrollActivePill() {
    var track = qs("[data-tb-switcher-track]");
    var active = track && track.querySelector('[aria-current="page"]');
    if (!track || !active) return;
    var left = active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? "auto" : "smooth" });
  }

  function ensureMeter(input) {
    if (!input || input.getAttribute("data-tb-vin-meter") === "1") return qs("#" + input.id + "-meter");
    input.setAttribute("data-tb-vin-meter", "1");
    var meter = document.createElement("p");
    meter.className = "tb-vin-meter";
    meter.id = input.id + "-meter";
    meter.innerHTML = '<span class="tb-vin-count">0 / 17</span><span class="tb-vin-warn" hidden></span>';
    var anchor = input.closest("form") || input;
    if (anchor.parentNode) anchor.parentNode.insertBefore(meter, anchor.nextSibling);
    return meter;
  }

  function updateMeter(input) {
    var meter = ensureMeter(input);
    if (!meter) return;
    var vin = cleanVin(input.value);
    var count = meter.querySelector(".tb-vin-count");
    var warn = meter.querySelector(".tb-vin-warn");
    if (count) {
      count.textContent = vin.length + " / 17";
      count.classList.toggle("is-ready", VIN_OK.test(vin));
    }
    if (warn) {
      if (hasBadVinLetter(input.value) || /[IOQ]/.test(vin)) {
        warn.hidden = false;
        warn.textContent = "VIN letters I, O, and Q are not used. Check that character and try again.";
      } else {
        warn.hidden = true;
        warn.textContent = "";
      }
    }
  }

  function bindVinField(input) {
    if (!input) return;
    ensureMeter(input);
    function sync() {
      var start = input.selectionStart;
      var before = input.value;
      var next = cleanVin(before);
      if (before !== next) {
        input.value = next;
        if (typeof start === "number") {
          try { input.setSelectionRange(next.length, next.length); } catch (err) {}
        }
      }
      updateMeter(input);
    }
    input.addEventListener("input", sync);
    input.addEventListener("paste", function () { setTimeout(sync, 0); });
    sync();
  }

  function bindCodeField(input) {
    if (!input) return;
    function sync() {
      var next = String(input.value || "").toUpperCase().replace(/\s+/g, "");
      if (input.value !== next) input.value = next;
    }
    input.addEventListener("input", sync);
    input.addEventListener("paste", function () { setTimeout(sync, 0); });
    sync();
  }

  function chipHost() {
    return qs("#vv-form") || qs("#rc-vin-form") || qs("#wd-panel-ymm") || qs(".wd-step");
  }

  function renderChip() {
    var host = chipHost();
    if (!host) return;
    var chip = qs("#tb-saved-chip");
    var data = readVehicle();
    var label = vehicleLabel(data);
    if (!label) {
      if (chip) chip.hidden = true;
      return;
    }
    if (!chip) {
      chip = document.createElement("p");
      chip.id = "tb-saved-chip";
      chip.className = "tb-saved-chip";
      chip.innerHTML = '<span class="tb-saved-chip-text"></span><button type="button" class="tb-saved-clear">Clear</button>';
      host.parentNode.insertBefore(chip, host);
      chip.querySelector(".tb-saved-clear").addEventListener("click", function () {
        clearVehicle();
        chip.hidden = true;
        var vinInput = qs("#vv-vin") || qs("#rc-vin") || qs("#wd-vin");
        if (vinInput && vinInput.value) {
          vinInput.value = "";
          fire(vinInput, "input");
        }
        var makeSel = qs("#wd-make");
        var modelSel = qs("#wd-model");
        var yearSel = qs("#wd-year");
        if (makeSel) { makeSel.value = ""; fire(makeSel, "change"); }
        if (modelSel) modelSel.value = "";
        if (yearSel) yearSel.value = "";
      });
    }
    chip.hidden = false;
    var text = chip.querySelector(".tb-saved-chip-text");
    if (text) text.textContent = label + " · ";
  }

  function prefillVin(input, vin) {
    if (!input || !vin) return;
    if (cleanVin(input.value)) return;
    input.value = vin;
    fire(input, "input");
  }

  function prefillWhatsDue(data) {
    if (!data) return;
    if (data.vin) {
      var tabVin = qs("#wd-tab-vin");
      if (tabVin) tabVin.click();
      prefillVin(qs("#wd-vin"), data.vin);
    }
    var makeSel = qs("#wd-make");
    var modelSel = qs("#wd-model");
    var yearSel = qs("#wd-year");
    if (!makeSel || !modelSel || !yearSel) return;
    var make = optionMatch(makeSel, data.make);
    if (!make) return;
    makeSel.value = make;
    fire(makeSel, "change");
    var model = optionMatch(modelSel, data.model);
    if (model) {
      modelSel.value = model;
      fire(modelSel, "change");
    }
    if (data.year && optionMatch(yearSel, data.year)) yearSel.value = data.year;
  }

  function prefillRecallYmm(data) {
    if (!data || !data.year || !data.make || !data.model) return;
    var yearSel = qs("#rc-year");
    var makeSel = qs("#rc-make");
    var modelSel = qs("#rc-model");
    var toggle = qs("#rc-toggle-ymm");
    var form = qs("#rc-ymm-form");
    if (!yearSel || !makeSel || !modelSel) return;
    if (form && form.hidden && toggle) toggle.click();
    if (!optionMatch(yearSel, data.year) && yearSel.querySelector('option[value="' + data.year + '"]') == null) return;
    yearSel.value = data.year;
    fire(yearSel, "change");
    var tries = 0;
    (function waitMakes() {
      tries += 1;
      var make = optionMatch(makeSel, data.make);
      if (make) {
        makeSel.value = make;
        fire(makeSel, "change");
        var modelTries = 0;
        (function waitModels() {
          modelTries += 1;
          var model = optionMatch(modelSel, data.model);
          if (model) modelSel.value = model;
          else if (modelTries < 25) setTimeout(waitModels, 120);
        })();
        return;
      }
      if (tries < 25) setTimeout(waitMakes, 120);
    })();
  }

  function restoreVehicle() {
    var data = readVehicle();
    if (!data) return;
    if (qs("#vv-vin") && data.vin) prefillVin(qs("#vv-vin"), data.vin);
    if (qs("#rc-vin")) {
      if (data.vin) prefillVin(qs("#rc-vin"), data.vin);
      else prefillRecallYmm(data);
    }
    if (qs("#wd-make")) prefillWhatsDue(data);
    renderChip();
  }

  function busyButtons() {
    return qsa("#vv-decode, #rc-vin-form .rc-go, #rc-ymm-form .rc-go, #wd-panel-vin .wd-go");
  }

  function setBusy(on) {
    busyButtons().forEach(function (btn) {
      btn.classList.toggle("tb-busy", on);
      btn.setAttribute("aria-busy", on ? "true" : "false");
    });
  }

  function maybeSaveDecode(url, payload) {
    var match = String(url || "").match(/DecodeVinValues(?:Extended)?\/([A-HJ-NPR-Z0-9]{17})/i);
    if (!match || !payload) return;
    var row = (payload.Results && payload.Results[0]) || {};
    var year = String(row.ModelYear || "").trim();
    var make = String(row.Make || "").trim();
    var model = String(row.Model || "").trim();
    writeVehicle({
      vin: match[1].toUpperCase(),
      year: year,
      make: make,
      model: model
    });
    renderChip();
  }

  function wrapFetch() {
    if (!window.fetch || window.fetch.__tbUx) return;
    var orig = window.fetch;
    function wrapped(input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      var nhtsa = /nhtsa\.gov|nhtsa\.dot\.gov/i.test(url);
      if (nhtsa) {
        nhtsaBusy += 1;
        setBusy(true);
      }
      return orig.call(this, input, init).then(function (res) {
        if (/DecodeVinValues/i.test(url) && res && res.ok) {
          res.clone().json().then(function (data) { maybeSaveDecode(url, data); }).catch(function () {});
        }
        return res;
      }).finally(function () {
        if (!nhtsa) return;
        nhtsaBusy = Math.max(0, nhtsaBusy - 1);
        if (!nhtsaBusy) setBusy(false);
      });
    }
    wrapped.__tbUx = true;
    window.fetch = wrapped;
  }

  function bindWhatsDueSave() {
    var form = qs("#wd-panel-ymm");
    if (!form) return;
    form.addEventListener("submit", function () {
      var year = qs("#wd-year");
      var make = qs("#wd-make");
      var model = qs("#wd-model");
      if (!year || !make || !model) return;
      if (!year.value || !make.value || !model.value) return;
      writeVehicle({ vin: "", year: year.value, make: make.value, model: model.value });
      renderChip();
    });
  }

  function boot() {
    bindPrefetch();
    scrollActivePill();
    bindCodeField(qs("#cl-input"));
    bindVinField(qs("#vv-vin"));
    bindVinField(qs("#rc-vin"));
    bindWhatsDueSave();
    restoreVehicle();
  }

  wrapFetch();

  window.TFAToolboxUX = {
    saveVehicle: writeVehicle,
    readVehicle: readVehicle,
    clearVehicle: clearVehicle
  };

  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
