(function () {
  var VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
  var DECODE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/";
  var MAKES_URL = "https://api.nhtsa.gov/products/vehicle/makes";
  var MODELS_URL = "https://api.nhtsa.gov/products/vehicle/models";
  var RECALLS_URL = "https://api.nhtsa.gov/recalls/recallsByVehicle";
  var LONG = 170;

  var vinTab = document.getElementById("rc-tab-vin");
  var ymmTab = document.getElementById("rc-tab-ymm");
  var vinPanel = document.getElementById("rc-panel-vin");
  var ymmPanel = document.getElementById("rc-panel-ymm");
  var vinForm = document.getElementById("rc-vin-form");
  var ymmForm = document.getElementById("rc-ymm-form");
  var vinInput = document.getElementById("rc-vin");
  var yearSel = document.getElementById("rc-year");
  var makeSel = document.getElementById("rc-make");
  var modelSel = document.getElementById("rc-model");
  var makeFallback = document.getElementById("rc-make-fallback");
  var modelFallback = document.getElementById("rc-model-fallback");
  var statusEl = document.getElementById("rc-status");
  var results = document.getElementById("rc-results");
  var summary = document.getElementById("rc-summary");
  var list = document.getElementById("rc-list");
  var vinCallout = document.getElementById("rc-vin-callout");
  var copyBtn = document.getElementById("rc-copy-vin");
  var copyNote = document.getElementById("rc-copy-note");
  var lastVin = "";
  var busy = false;

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg || "";
    statusEl.className = "rc-status" + (kind ? " is-" + kind : "");
    statusEl.hidden = !msg;
  }

  function titleCase(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\b([a-z])/g, function (m) { return m.toUpperCase(); });
  }

  function vehicleLabel(year, make, model) {
    return [year, titleCase(make), titleCase(model)].filter(Boolean).join(" ");
  }

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function formatDate(raw) {
    var text = String(raw || "").trim();
    var m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return text || "Date not listed";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var day = Number(m[1]);
    var month = Number(m[2]);
    var year = m[3];
    if (month < 1 || month > 12) return text;
    return months[month - 1] + " " + day + ", " + year;
  }

  function fetchJson(url) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("bad status");
        return res.json();
      })
      .finally(function () { clearTimeout(timer); });
  }

  function uniqueSorted(items, key) {
    var seen = {};
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var raw = String(items[i][key] || "").trim();
      if (!raw) continue;
      var id = raw.toUpperCase();
      if (seen[id]) continue;
      seen[id] = true;
      out.push(raw);
    }
    out.sort(function (a, b) { return a.localeCompare(b); });
    return out;
  }

  function fillSelect(sel, values, placeholder) {
    sel.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    sel.appendChild(first);
    for (var i = 0; i < values.length; i++) {
      var opt = document.createElement("option");
      opt.value = values[i];
      opt.textContent = titleCase(values[i]);
      sel.appendChild(opt);
    }
  }

  function showFallback(kind, on) {
    if (kind === "make") {
      makeSel.hidden = on;
      makeSel.required = !on;
      makeFallback.hidden = !on;
      makeFallback.required = on;
    } else {
      modelSel.hidden = on;
      modelSel.required = !on;
      modelFallback.hidden = !on;
      modelFallback.required = on;
    }
  }

  function setMode(mode) {
    var vinOn = mode === "vin";
    vinTab.setAttribute("aria-selected", vinOn ? "true" : "false");
    ymmTab.setAttribute("aria-selected", vinOn ? "false" : "true");
    vinTab.tabIndex = vinOn ? 0 : -1;
    ymmTab.tabIndex = vinOn ? -1 : 0;
    vinPanel.hidden = !vinOn;
    ymmPanel.hidden = vinOn;
    vinForm.hidden = !vinOn;
    ymmForm.hidden = vinOn;
  }

  function fillYears() {
    yearSel.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = "Year";
    yearSel.appendChild(first);
    for (var y = 2027; y >= 1995; y--) {
      var opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      yearSel.appendChild(opt);
    }
  }

  function loadMakes() {
    var year = yearSel.value;
    fillSelect(makeSel, [], "Make");
    fillSelect(modelSel, [], "Model");
    showFallback("make", false);
    showFallback("model", false);
    makeSel.disabled = true;
    modelSel.disabled = true;
    if (!year) return Promise.resolve();
    setStatus("Loading makes for " + year + "…", "load");
    return fetchJson(MAKES_URL + "?modelYear=" + encodeURIComponent(year) + "&issueType=r")
      .then(function (data) {
        var makes = uniqueSorted(data.results || [], "make");
        if (!makes.length) throw new Error("empty makes");
        fillSelect(makeSel, makes, "Make");
        makeSel.disabled = false;
        setStatus("", "");
      })
      .catch(function () {
        showFallback("make", true);
        showFallback("model", true);
        setStatus("Make list did not load. Type the make and model instead.", "error");
      });
  }

  function loadModels() {
    var year = yearSel.value;
    var make = makeSel.hidden ? makeFallback.value.trim() : makeSel.value;
    fillSelect(modelSel, [], "Model");
    showFallback("model", false);
    modelSel.disabled = true;
    if (!year || !make) return Promise.resolve();
    setStatus("Loading models…", "load");
    return fetchJson(
      MODELS_URL +
        "?modelYear=" + encodeURIComponent(year) +
        "&make=" + encodeURIComponent(make) +
        "&issueType=r"
    )
      .then(function (data) {
        var models = uniqueSorted(data.results || [], "model");
        if (!models.length) throw new Error("empty models");
        fillSelect(modelSel, models, "Model");
        modelSel.disabled = false;
        setStatus("", "");
      })
      .catch(function () {
        showFallback("model", true);
        setStatus("Model list did not load. Type the model instead.", "error");
      });
  }

  function clipBlock(label, text) {
    var wrap = document.createElement("div");
    wrap.className = "rc-block";
    var h = document.createElement("h3");
    h.textContent = label;
    wrap.appendChild(h);
    var body = String(text || "").trim() || "NHTSA did not list this detail.";
    if (body.length <= LONG) {
      var p = document.createElement("p");
      p.textContent = body;
      wrap.appendChild(p);
      return wrap;
    }
    var details = document.createElement("details");
    var sum = document.createElement("summary");
    sum.textContent = body.slice(0, LONG).replace(/\s+\S*$/, "") + "…";
    var full = document.createElement("p");
    full.textContent = body;
    details.appendChild(sum);
    details.appendChild(full);
    wrap.appendChild(details);
    return wrap;
  }

  function renderCard(item) {
    var card = document.createElement("article");
    card.className = "rc-card";
    var top = document.createElement("div");
    top.className = "rc-card-top";
    var badge = document.createElement("span");
    badge.className = "rc-badge";
    var component = String(item.Component || "Recall").trim();
    var shortName = component.split(":").pop().trim() || component;
    badge.textContent = shortName;
    badge.title = component;
    var meta = document.createElement("p");
    meta.className = "rc-meta";
    meta.textContent =
      "NHTSA " + (item.NHTSACampaignNumber || "campaign") +
      " · " + formatDate(item.ReportReceivedDate);
    top.appendChild(badge);
    top.appendChild(meta);
    card.appendChild(top);
    card.appendChild(clipBlock("What's affected", item.Summary));
    card.appendChild(clipBlock("Safety risk", item.Consequence));
    card.appendChild(clipBlock("Dealer fix", item.Remedy));
    return card;
  }

  function showResults(year, make, model, recalls, vin) {
    var label = vehicleLabel(year, make, model);
    var count = recalls.length;
    summary.textContent = count
      ? label + " — " + count + " Safety Recall" + (count === 1 ? "" : "s") + " Found"
      : "No safety recalls found for " + label;
    summary.className = "rc-summary" + (count ? " is-hit" : " is-clear");
    list.innerHTML = "";
    for (var i = 0; i < recalls.length; i++) list.appendChild(renderCard(recalls[i]));
    lastVin = vin || "";
    vinCallout.hidden = false;
    copyBtn.hidden = !lastVin;
    copyNote.hidden = true;
    results.hidden = false;
    results.scrollIntoView({ block: "start" });
  }

  function loadRecalls(year, make, model, vin) {
    var url =
      RECALLS_URL +
      "?make=" + encodeURIComponent(make) +
      "&model=" + encodeURIComponent(model) +
      "&modelYear=" + encodeURIComponent(year);
    return fetchJson(url).then(function (data) {
      var recalls = Array.isArray(data.results) ? data.results : [];
      showResults(year, make, model, recalls, vin);
      setStatus("", "");
    });
  }

  function failNhtsa() {
    setStatus("NHTSA is temporarily unreachable. Try again in a few minutes, or check recalls at nhtsa.gov.", "error");
  }

  function runVin(ev) {
    ev.preventDefault();
    if (busy) return;
    var vin = cleanVin(vinInput.value);
    vinInput.value = vin;
    if (!VIN_RE.test(vin)) {
      setStatus("Enter a 17-character VIN. Do not use I, O, or Q.", "error");
      vinInput.focus();
      return;
    }
    busy = true;
    results.hidden = true;
    setStatus("Decoding VIN and checking recalls…", "load");
    fetchJson(DECODE_URL + encodeURIComponent(vin) + "?format=json")
      .then(function (data) {
        var row = (data.Results && data.Results[0]) || {};
        var year = String(row.ModelYear || "").trim();
        var make = String(row.Make || "").trim();
        var model = String(row.Model || "").trim();
        if (!year || !make || !model) {
          throw new Error("decode");
        }
        return loadRecalls(year, make, model, vin);
      })
      .catch(function (err) {
        if (err && err.message === "decode") {
          setStatus("That VIN did not decode. Check the 17 characters and try again.", "error");
        } else {
          failNhtsa();
        }
      })
      .finally(function () { busy = false; });
  }

  function runYmm(ev) {
    ev.preventDefault();
    if (busy) return;
    var year = yearSel.value;
    var make = (makeSel.hidden ? makeFallback.value : makeSel.value).trim();
    var model = (modelSel.hidden ? modelFallback.value : modelSel.value).trim();
    if (!year || !make || !model) {
      setStatus("Pick a year, make, and model.", "error");
      return;
    }
    busy = true;
    results.hidden = true;
    setStatus("Checking NHTSA recalls…", "load");
    loadRecalls(year, make, model, "")
      .catch(failNhtsa)
      .finally(function () { busy = false; });
  }

  vinInput.addEventListener("input", function () {
    var start = vinInput.selectionStart;
    var next = cleanVin(vinInput.value).slice(0, 17);
    if (vinInput.value !== next) {
      vinInput.value = next;
      try { vinInput.setSelectionRange(next.length, next.length); } catch (e) {}
    } else if (typeof start === "number") {
      vinInput.setSelectionRange(start, start);
    }
  });

  vinTab.addEventListener("click", function () { setMode("vin"); });
  ymmTab.addEventListener("click", function () { setMode("ymm"); });
  vinTab.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setMode("ymm"); ymmTab.focus(); }
  });
  ymmTab.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setMode("vin"); vinTab.focus(); }
  });

  yearSel.addEventListener("change", loadMakes);
  makeSel.addEventListener("change", loadModels);
  vinForm.addEventListener("submit", runVin);
  ymmForm.addEventListener("submit", runYmm);

  copyBtn.addEventListener("click", function () {
    if (!lastVin) return;
    var done = function () {
      copyNote.hidden = false;
      copyNote.textContent = "VIN copied.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastVin).then(done).catch(function () {
        copyNote.hidden = false;
        copyNote.textContent = lastVin;
      });
    } else {
      copyNote.hidden = false;
      copyNote.textContent = lastVin;
    }
  });

  fillYears();
  setMode("vin");
  makeSel.disabled = true;
  modelSel.disabled = true;
})();
