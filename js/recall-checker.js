(function () {
  if (!document.getElementById("rc-vin")) return;
  var VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
  var DECODE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/";
  var MAKES_URL = "https://api.nhtsa.gov/products/vehicle/makes";
  var MODELS_URL = "https://api.nhtsa.gov/products/vehicle/models";
  var RECALLS_URL = "https://api.nhtsa.gov/recalls/recallsByVehicle";
  var HIGH_RE = /\b(fire|crash|stall|airbag|brake|steering|loss of control|park outside|park it)\b/i;
  var STRONG_RE = /\b(fire|stall|airbag|brake|steering|loss of control|park outside|park it)\b/i;
  var ADMIN_RE = /\b(label|labels|manual|owner'?s manual|certification)\b/i;
  var YEAR_MAP = {
    A: 1980, B: 1981, C: 1982, D: 1983, E: 1984, F: 1985, G: 1986, H: 1987,
    J: 1988, K: 1989, L: 1990, M: 1991, N: 1992, P: 1993, R: 1994, S: 1995,
    T: 1996, V: 1997, W: 1998, X: 1999, Y: 2000, 1: 2001, 2: 2002, 3: 2003,
    4: 2004, 5: 2005, 6: 2006, 7: 2007, 8: 2008, 9: 2009
  };
  var WMI = {
    1: ["US", "USA"], 4: ["US", "USA"], 5: ["US", "USA"],
    2: ["CA", "Canada"], 3: ["MX", "Mexico"],
    J: ["JP", "Japan"], K: ["KR", "Korea"], L: ["CN", "China"],
    S: ["GB", "UK"], W: ["DE", "Germany"], Y: ["SE", "Sweden"],
    Z: ["IT", "Italy"], V: ["FR", "France"], T: ["CH", "Switzerland"]
  };
  var TRANS = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4,
    N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9
  };
  var WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  var MAKE_PAGES = {
    ACURA: "acura", AUDI: "audi", BMW: "bmw", BUICK: "buick", CADILLAC: "cadillac",
    CHEVROLET: "chevrolet", CHEVY: "chevrolet", CHRYSLER: "chrysler", DODGE: "dodge",
    FIAT: "fiat", FORD: "ford", GM: "gm", GMC: "gmc", HONDA: "honda", HUMMER: "hummer",
    HYUNDAI: "hyundai", INFINITI: "infiniti", JEEP: "jeep", KIA: "kia",
    "LAND ROVER": "land-rover", LEXUS: "lexus", LINCOLN: "lincoln", MAZDA: "mazda",
    "MERCEDES-BENZ": "mercedes-benz", "MERCEDES BENZ": "mercedes-benz", MERCEDES: "mercedes-benz",
    MERCURY: "mercury", MINI: "mini", MITSUBISHI: "mitsubishi", NISSAN: "nissan",
    PLYMOUTH: "plymouth", PONTIAC: "pontiac", RAM: "ram", SAAB: "saab", SATURN: "saturn",
    SCION: "scion", SUBARU: "subaru", SUZUKI: "suzuki", TOYOTA: "toyota",
    VOLKSWAGEN: "volkswagen", VW: "volkswagen", VOLVO: "volvo"
  };

  function makePageHref(make) {
    var key = String(make || "").trim().toUpperCase().replace(/\s+/g, " ");
    var slug = MAKE_PAGES[key];
    return slug ? "vehicles/" + slug + "-colorado-springs.html" : "";
  }

  function showMakeNext(make) {
    var box = document.getElementById("rc-make-next");
    if (!box) return;
    var href = makePageHref(make);
    if (!href) {
      box.hidden = true;
      box.textContent = "";
      return;
    }
    box.hidden = false;
    box.innerHTML = "";
    var link = document.createElement("a");
    link.href = href;
    link.textContent = String(make).trim() + " repair page";
    box.appendChild(document.createTextNode("See the "));
    box.appendChild(link);
    box.appendChild(document.createTextNode("."));
  }

  var vinInput = document.getElementById("rc-vin");
  var vinForm = document.getElementById("rc-vin-form");
  var ymmForm = document.getElementById("rc-ymm-form");
  var yearSel = document.getElementById("rc-year");
  var makeSel = document.getElementById("rc-make");
  var modelSel = document.getElementById("rc-model");
  var makeFallback = document.getElementById("rc-make-fallback");
  var modelFallback = document.getElementById("rc-model-fallback");
  var toggleYmm = document.getElementById("rc-toggle-ymm");
  var tiles = document.querySelectorAll(".rc-tile");
  var mini = document.getElementById("rc-mini");
  var statusEl = document.getElementById("rc-status");
  var results = document.getElementById("rc-results");
  var verdict = document.getElementById("rc-verdict");
  var verdictTitle = document.getElementById("rc-verdict-title");
  var verdictSub = document.getElementById("rc-verdict-sub");
  var gaugeNum = document.getElementById("rc-gauge-num");
  var gaugeLabel = document.getElementById("rc-gauge-label");
  var gaugeArc = document.getElementById("rc-gauge-arc");
  var vehicleName = document.getElementById("rc-vehicle-name");
  var vehicleVin = document.getElementById("rc-vehicle-vin");
  var copyBtn = document.getElementById("rc-copy-vin");
  var copyNote = document.getElementById("rc-copy-note");
  var decodeAcc = document.getElementById("rc-decode-acc");
  var decodeSummary = document.getElementById("rc-decode-summary");
  var specGrid = document.getElementById("rc-spec-grid");
  var list = document.getElementById("rc-list");
  var lastVin = "";
  var lastDecode = null;
  var busy = false;
  var recallSeq = 0;
  var recallAbort = null;
  var lastLookup = null;
  var retryBtn = document.getElementById("rc-retry");
  var countEl = document.getElementById("rc-count");
  var warnEl = document.getElementById("rc-char-warn");
  var savedBox = document.getElementById("rc-saved");
  var savedLabel = document.getElementById("rc-saved-label");
  var savedClear = document.getElementById("rc-saved-clear");

  function vehicleApi() {
    return window.TFAVehicle || null;
  }

  function forbiddenHits(vin) {
    var hits = [];
    for (var i = 0; i < vin.length; i++) {
      var ch = vin.charAt(i);
      if (ch === "I" || ch === "O" || ch === "Q") hits.push(i + 1);
    }
    return hits;
  }

  function renderCount(vin) {
    if (!countEl) return;
    var hits = forbiddenHits(vin);
    countEl.textContent = vin.length + " / 17";
    countEl.classList.toggle("is-full", vin.length === 17 && !hits.length && VIN_RE.test(vin));
    if (warnEl) {
      if (hits.length) {
        warnEl.hidden = false;
        warnEl.textContent = "VINs never use the letters I, O, or Q. Check character" + (hits.length > 1 ? "s " : " ") + hits.join(", ") + ".";
      } else {
        warnEl.hidden = true;
        warnEl.textContent = "";
      }
    }
  }

  function showSavedChip() {
    var api = vehicleApi();
    var data = api && api.get();
    if (!savedBox) return;
    var text = api && data ? api.label(data) : "";
    if (text) {
      savedBox.hidden = false;
      if (savedLabel) savedLabel.textContent = text;
    } else {
      savedBox.hidden = true;
    }
  }

  function rememberVehicle(vin, year, make, model) {
    var api = vehicleApi();
    if (!api) return;
    api.set({ vin: vin || "", year: year || "", make: make || "", model: model || "" });
    showSavedChip();
  }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || "";
    statusEl.className = "rc-status" + (kind ? " is-" + kind : "");
    statusEl.hidden = !msg;
  }

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
  }

  function titleCase(value) {
    return String(value || "").toLowerCase().replace(/\b([a-z])/g, function (m) {
      return m.toUpperCase();
    });
  }

  function decodeYear(ch) {
    if (!ch) return "";
    var base = YEAR_MAP[ch];
    if (!base) return "";
    var now = new Date().getFullYear();
    var next = base + 30;
    if (next <= now + 1) return String(next);
    return String(base);
  }

  function checkDigit(vin) {
    if (vin.length !== 17) return "";
    var sum = 0;
    for (var i = 0; i < 17; i++) {
      var c = vin.charAt(i);
      var n = /[0-9]/.test(c) ? Number(c) : TRANS[c];
      if (n == null) return "";
      sum += n * WEIGHTS[i];
    }
    var rem = sum % 11;
    return rem === 10 ? "X" : String(rem);
  }

  function regionOf(vin) {
    return WMI[vin.charAt(0)] || null;
  }

  function tileClass(i) {
    if (i < 3) return "is-wmi";
    if (i < 8) return "is-desc";
    if (i === 8) return "is-check";
    if (i === 9) return "is-year";
    if (i === 10) return "is-plant";
    return "is-serial";
  }

  function renderTiles(vin) {
    var expected = vin.length === 17 ? checkDigit(vin) : "";
    var valid = vin.length === 17 && expected && vin.charAt(8) === expected;
    for (var i = 0; i < 17; i++) {
      var tile = tiles[i];
      var ch = vin.charAt(i) || "";
      tile.textContent = ch || "·";
      tile.className = "rc-tile " + tileClass(i) + (ch ? " is-on" : "");
      if (i === 8 && vin.length === 17) {
        tile.classList.remove("is-on");
        tile.classList.add(valid ? "is-ok" : "is-bad");
        tile.textContent = valid ? "✓" : ch;
      }
    }
    mini.innerHTML = "";
    if (!vin) return;
    var region = regionOf(vin);
    if (region) mini.appendChild(chip(region[0], ""));
    var year = vin.length >= 10 ? decodeYear(vin.charAt(9)) : "";
    if (region || year) mini.appendChild(chip((region ? region[1] : "VIN") + (year ? " · " + year : ""), year ? "is-year" : ""));
    if (vin.length === 17) mini.appendChild(chip(valid ? "VALID VIN" : "CHECK DIGIT", valid ? "is-ok" : "is-bad"));
  }

  function chip(text, extra) {
    var el = document.createElement("span");
    el.className = "rc-chip" + (extra ? " " + extra : "");
    el.textContent = text;
    return el;
  }

  function abortRecalls() {
    recallSeq += 1;
    if (recallAbort) {
      try { recallAbort.abort(); } catch (err) {}
      recallAbort = null;
    }
  }

  function fetchJson(url, controller) {
    if (window.TFANhtsaRequest && typeof window.TFANhtsaRequest.fetchJson === "function") {
      return window.TFANhtsaRequest.fetchJson(url, { controller: controller });
    }
    var ctrl = controller || (typeof AbortController === "function" ? new AbortController() : null);
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (ctrl) ctrl.abort();
    }, 15000);
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("bad status");
        return res.text().then(function (text) {
          var data;
          try { data = JSON.parse(text); } catch (err) { throw new Error("malformed"); }
          if (!data || typeof data !== "object") throw new Error("incomplete");
          return data;
        });
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") {
          var next = new Error(timedOut ? "timeout" : "aborted");
          next.name = timedOut ? "TimeoutError" : "AbortError";
          throw next;
        }
        throw err;
      })
      .finally(function () { clearTimeout(timer); });
  }

  function isIntentionalAbort(err) {
    if (window.TFANhtsaRequest && window.TFANhtsaRequest.isIntentionalAbort) {
      return window.TFANhtsaRequest.isIntentionalAbort(err);
    }
    return !!(err && err.name === "AbortError");
  }

  function invalidateLookup() {
    abortRecalls();
    busy = false;
    results.hidden = true;
    if (retryBtn) retryBtn.hidden = true;
    if (statusEl && /Checking|Decoding|Loading/i.test(statusEl.textContent || "")) setStatus("", "");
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

  function showFallback(kind, on) {
    if (kind === "make") {
      makeSel.hidden = on;
      makeFallback.hidden = !on;
    } else {
      modelSel.hidden = on;
      modelFallback.hidden = !on;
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
        if (!makes.length) throw new Error("empty");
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
    return fetchJson(MODELS_URL + "?modelYear=" + encodeURIComponent(year) + "&make=" + encodeURIComponent(make) + "&issueType=r")
      .then(function (data) {
        var models = uniqueSorted(data.results || [], "model");
        if (!models.length) throw new Error("empty");
        fillSelect(modelSel, models, "Model");
        modelSel.disabled = false;
        setStatus("", "");
      })
      .catch(function () {
        showFallback("model", true);
        setStatus("Model list did not load. Type the model instead.", "error");
      });
  }

  function formatDate(raw) {
    var text = String(raw || "").trim();
    var m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return text || "Date not listed";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var month = Number(m[2]);
    if (month < 1 || month > 12) return text;
    return months[month - 1] + " " + Number(m[1]) + ", " + m[3];
  }

  function isHigh(item) {
    var component = String(item.Component || "");
    var blob = [item.Summary, item.Consequence, component, item.Notes].join(" ");
    if (item.parkIt || item.parkOutSide) return true;
    if (ADMIN_RE.test(component)) return STRONG_RE.test(blob);
    return HIGH_RE.test(blob);
  }

  function shortText(text, limit) {
    var body = String(text || "").trim() || "NHTSA did not list this detail.";
    if (body.length <= limit) return { short: body, full: "" };
    var cut = body.slice(0, limit).replace(/\s+\S*$/, "");
    return { short: cut + "…", full: body };
  }

  function addBlock(card, label, text) {
    var wrap = document.createElement("div");
    wrap.className = "rc-block";
    var h = document.createElement("h3");
    h.textContent = label;
    var p = document.createElement("p");
    var parts = shortText(text, 180);
    p.textContent = parts.short;
    wrap.appendChild(h);
    wrap.appendChild(p);
    if (parts.full) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rc-more";
      btn.textContent = "Show full NHTSA notice";
      btn.addEventListener("click", function () {
        p.textContent = parts.full;
        btn.hidden = true;
      });
      wrap.appendChild(btn);
    }
    card.appendChild(wrap);
  }

  function renderCard(item) {
    var high = isHigh(item);
    var card = document.createElement("article");
    card.className = "rc-card";
    var top = document.createElement("div");
    top.className = "rc-card-top";
    var sev = document.createElement("span");
    sev.className = "rc-sev " + (high ? "is-high" : "is-std");
    sev.textContent = high ? "HIGH RISK" : "SAFETY RECALL";
    var comp = document.createElement("span");
    comp.className = "rc-comp";
    var component = String(item.Component || "Recall");
    comp.textContent = component.split(":").pop();
    comp.title = component;
    var meta = document.createElement("p");
    meta.className = "rc-meta";
    meta.textContent = "NHTSA " + (item.NHTSACampaignNumber || "") + " · " + formatDate(item.ReportReceivedDate);
    top.appendChild(sev);
    top.appendChild(comp);
    top.appendChild(meta);
    card.appendChild(top);
    addBlock(card, "What's affected", item.Summary);
    addBlock(card, "Safety risk", item.Consequence);
    addBlock(card, "Free dealer fix", item.Remedy);
    return card;
  }

  function setGauge(count, tone) {
    var circ = 2 * Math.PI * 42;
    var pct = count === 0 ? 1 : Math.min(count / 8, 1);
    gaugeArc.style.strokeDasharray = String(circ);
    gaugeArc.style.strokeDashoffset = String(circ * (1 - pct));
    gaugeArc.setAttribute("stroke", tone === "none" ? "#4b5563" : tone === "action" ? "#dc2626" : "#d97706");
    gaugeNum.textContent = String(count);
    gaugeLabel.textContent = count === 0 ? "NONE RETURNED" : "CAMPAIGNS";
  }

  function fillSpecs(row) {
    specGrid.innerHTML = "";
    var engine = [row.EngineCylinders ? row.EngineCylinders + " cyl" : "", row.DisplacementL ? row.DisplacementL + "L" : "", row.EngineModel || ""]
      .filter(Boolean).join(" · ");
    var specs = [
      ["Body class", row.BodyClass],
      ["Engine", engine],
      ["Fuel type", row.FuelTypePrimary],
      ["Drive type", row.DriveType],
      ["Trim", row.Trim],
      ["Plant", [row.PlantCity, row.PlantCountry].filter(Boolean).join(", ")]
    ];
    for (var i = 0; i < specs.length; i++) {
      var box = document.createElement("div");
      box.className = "rc-spec";
      var label = document.createElement("span");
      label.textContent = specs[i][0];
      var value = document.createElement("strong");
      value.textContent = specs[i][1] || "Not listed";
      box.appendChild(label);
      box.appendChild(value);
      specGrid.appendChild(box);
    }
  }

  function showResults(year, make, model, recalls, vin, decodeRow) {
    var high = recalls.some(isHigh);
    var tone = recalls.length === 0 ? "none" : high ? "action" : "watch";
    verdict.className = "rc-verdict is-" + tone;
    verdictTitle.textContent = tone === "none"
      ? "No recall campaigns returned for this vehicle's year, make, and model."
      : tone === "action" ? "ACTION NEEDED" : "RECALL CAMPAIGNS FOUND";
    verdictSub.textContent = tone === "none"
      ? "This lookup lists NHTSA recall campaigns for the year, make, and model. It does not confirm whether this specific VIN has an unrepaired recall. Verify the exact VIN at nhtsa.gov/recalls."
      : recalls.length + " recall campaign" + (recalls.length === 1 ? "" : "s") + " returned for this year, make, and model. This is not a VIN-specific unrepaired-recall check. Confirm this exact VIN on nhtsa.gov/recalls.";
    setGauge(recalls.length, tone);
    vehicleName.textContent = [year, String(make || "").toUpperCase(), model].filter(Boolean).join(" ");
    lastVin = vin || "";
    vehicleVin.hidden = !lastVin;
    vehicleVin.textContent = lastVin;
    if (lastVin) vehicleVin.setAttribute("data-clarity-mask", "true");
    copyBtn.hidden = !lastVin;
    copyNote.hidden = true;
    decodeAcc.hidden = !(vin && decodeRow);
    if (vin && decodeRow) {
      decodeSummary.textContent = "Full VIN decode (" + vehicleName.textContent + ")";
      fillSpecs(decodeRow);
    }
    list.innerHTML = "";
    for (var i = 0; i < recalls.length; i++) list.appendChild(renderCard(recalls[i]));
    results.hidden = false;
    showMakeNext(make);
    results.scrollIntoView({ block: "start" });
  }

  function loadRecalls(year, make, model, vin, decodeRow) {
    var seq = recallSeq;
    var url = RECALLS_URL + "?make=" + encodeURIComponent(make) + "&model=" + encodeURIComponent(model) + "&modelYear=" + encodeURIComponent(year);
    return fetchJson(url, recallAbort).then(function (data) {
      if (seq !== recallSeq) return;
      if (!data || !Array.isArray(data.results)) throw new Error("incomplete");
      showResults(year, make, model, data.results, vin, decodeRow);
      setStatus("", "");
      if (retryBtn) retryBtn.hidden = true;
    });
  }

  function failNhtsa() {
    results.hidden = true;
    setStatus("Recalls temporarily unavailable. This is not a zero-recall result. Retry, or verify the VIN at nhtsa.gov/recalls.", "error");
    if (retryBtn) retryBtn.hidden = false;
  }

  function runVin(ev) {
    if (ev) ev.preventDefault();
    var vin = cleanVin(vinInput.value);
    vinInput.value = vin;
    renderTiles(vin);
    if (!VIN_RE.test(vin)) {
      setStatus("Enter a 17-character VIN. Do not use I, O, or Q.", "error");
      vinInput.focus();
      return;
    }
    var expected = checkDigit(vin);
    if (!expected || vin.charAt(8) !== expected) {
      setStatus("That VIN failed the check-digit test. Re-read the 17 characters and try again. This is not a recall result.", "error");
      vinInput.focus();
      return;
    }
    busy = true;
    abortRecalls();
    recallAbort = typeof AbortController === "function" ? new AbortController() : null;
    var seq = recallSeq;
    lastLookup = { type: "vin", vin: vin };
    results.hidden = true;
    if (retryBtn) retryBtn.hidden = true;
    setStatus("Decoding VIN and checking recalls…", "load");
    fetchJson(DECODE_URL + encodeURIComponent(vin) + "?format=json", recallAbort)
      .then(function (data) {
        if (seq !== recallSeq) return;
        var row = (data.Results && data.Results[0]) || {};
        lastDecode = row;
        var year = String(row.ModelYear || "").trim();
        var make = String(row.Make || "").trim();
        var model = String(row.Model || "").trim();
        if (!data || !Array.isArray(data.Results) || !year || !make || !model) throw new Error("decode");
        rememberVehicle(vin, year, make, model);
        return loadRecalls(year, make, model, vin, row);
      })
      .catch(function (err) {
        if (seq !== recallSeq) return;
        if (isIntentionalAbort(err)) return;
        results.hidden = true;
        if (err && err.message === "decode") setStatus("That VIN did not decode. Check the 17 characters and try again. This is not a recall result.", "error");
        else failNhtsa();
      })
      .finally(function () { if (seq === recallSeq) busy = false; });
  }

  function runYmm(ev) {
    ev.preventDefault();
    var year = yearSel.value;
    var make = (makeSel.hidden ? makeFallback.value : makeSel.value).trim();
    var model = (modelSel.hidden ? modelFallback.value : modelSel.value).trim();
    if (!year || !make || !model) {
      setStatus("Pick a year, make, and model.", "error");
      return;
    }
    busy = true;
    abortRecalls();
    recallAbort = typeof AbortController === "function" ? new AbortController() : null;
    var seq = recallSeq;
    lastLookup = { type: "ymm", year: year, make: make, model: model };
    results.hidden = true;
    if (retryBtn) retryBtn.hidden = true;
    setStatus("Checking NHTSA recalls…", "load");
    rememberVehicle("", year, make, model);
    loadRecalls(year, make, model, "", null)
      .catch(function (err) {
        if (seq !== recallSeq) return;
        if (isIntentionalAbort(err)) return;
        failNhtsa();
      })
      .finally(function () { if (seq === recallSeq) busy = false; });
  }

  vinInput.addEventListener("input", function () {
    var next = cleanVin(vinInput.value);
    vinInput.value = next;
    renderTiles(next);
    renderCount(next);
    if (next.length === 17 && VIN_RE.test(next)) rememberVehicle(next);
    if (lastLookup && lastLookup.vin && lastLookup.vin !== next) {
      abortRecalls();
      results.hidden = true;
      if (retryBtn) retryBtn.hidden = true;
    }
  });
  vinInput.addEventListener("focus", function () { renderTiles(cleanVin(vinInput.value)); });
  document.getElementById("rc-tiles").addEventListener("click", function () { vinInput.focus(); });

  toggleYmm.addEventListener("click", function () {
    var open = ymmForm.hidden;
    ymmForm.hidden = !open;
    toggleYmm.textContent = open ? "Use a VIN instead" : "No VIN handy? Check by Year, Make & Model →";
    if (open) yearSel.focus();
  });

  yearSel.addEventListener("change", function () {
    invalidateLookup();
    loadMakes();
  });
  makeSel.addEventListener("change", function () {
    invalidateLookup();
    loadModels();
  });
  modelSel.addEventListener("change", invalidateLookup);
  makeFallback.addEventListener("input", invalidateLookup);
  modelFallback.addEventListener("input", invalidateLookup);
  vinForm.addEventListener("submit", runVin);
  ymmForm.addEventListener("submit", runYmm);

  copyBtn.addEventListener("click", function () {
    if (!lastVin) return;
    var done = function () {
      copyNote.hidden = false;
      copyNote.textContent = "VIN copied.";
    };
    var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(lastVin) : (
      navigator.clipboard && navigator.clipboard.writeText
        ? navigator.clipboard.writeText(lastVin)
        : Promise.reject(new Error("copy"))
    );
    write.then(done).catch(function () {
      copyNote.hidden = false;
      copyNote.textContent = "Copy blocked. Select this VIN and copy it: " + lastVin;
    });
  });

  if (retryBtn) {
    retryBtn.addEventListener("click", function () {
      if (!lastLookup) return;
      if (lastLookup.type === "vin") runVin();
      else runYmm({ preventDefault: function () {} });
    });
  }

  fillYears();
  makeSel.disabled = true;
  modelSel.disabled = true;
  renderTiles("");
  renderCount("");
  showSavedChip();

  if (savedClear) {
    savedClear.addEventListener("click", function () {
      var api = vehicleApi();
      if (api) api.clear();
      if (api && api.stripVinFromUrl) api.stripVinFromUrl();
      showSavedChip();
      abortRecalls();
      lastLookup = null;
      lastVin = "";
      vinInput.value = "";
      renderTiles("");
      renderCount("");
      results.hidden = true;
      if (retryBtn) retryBtn.hidden = true;
      vinInput.focus();
    });
  }

  (function bootFromQuery() {
    var params = new URLSearchParams(window.location.search);
    var host = document.getElementById("tb-tool-host");
    var extra = host && host.getAttribute("data-tool-search");
    if (extra) params = new URLSearchParams(extra);
    var api = vehicleApi();
    var incoming = api && api.consumeIncomingVin ? api.consumeIncomingVin() : "";
    var vin = cleanVin(params.get("vin") || incoming || "");
    if (api && api.stripVinFromUrl) api.stripVinFromUrl();
    if (vin.length === 17) {
      vinInput.value = vin;
      renderTiles(vin);
      renderCount(vin);
      showSavedChip();
      runVin();
      return;
    }
    var saved = api && api.get();
    if (saved && saved.vin && saved.vin.length === 17) {
      vinInput.value = saved.vin;
      renderTiles(saved.vin);
      renderCount(saved.vin);
      showSavedChip();
    }
  })();
})();
