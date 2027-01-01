(function () {
  if (!document.getElementById("vv-vin")) return;
  var VIN_OK = /^[A-HJ-NPR-Z0-9]{17}$/;
  var DECODE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/";
  var TRANS = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4,
    N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9
  };
  var WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  var NA_PREFIX = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };
  var YEAR_MAP = {
    A: 1980, B: 1981, C: 1982, D: 1983, E: 1984, F: 1985, G: 1986, H: 1987,
    J: 1988, K: 1989, L: 1990, M: 1991, N: 1992, P: 1993, R: 1994, S: 1995,
    T: 1996, V: 1997, W: 1998, X: 1999, Y: 2000, 1: 2001, 2: 2002, 3: 2003,
    4: 2004, 5: 2005, 6: 2006, 7: 2007, 8: 2008, 9: 2009
  };
  var REGION = {
    1: "United States", 4: "United States", 5: "United States", 7: "United States",
    2: "Canada", 3: "Mexico", 6: "Australia", 8: "South America", 9: "Brazil",
    A: "South Africa", B: "Angola", C: "Benin", D: "Egypt", E: "Ethiopia",
    F: "Ghana", G: "Madagascar", H: "Africa",
    J: "Japan", K: "South Korea", L: "China", M: "India", N: "Turkey",
    P: "Philippines", R: "Taiwan",
    S: "United Kingdom", T: "Switzerland", U: "Romania", V: "France/Spain",
    W: "Germany", X: "Russia", Y: "Sweden/Finland", Z: "Italy"
  };

  var vinInput = document.getElementById("vv-vin");
  var tiles = document.querySelectorAll(".vv-tile");
  var legendItems = document.querySelectorAll(".vv-legend-item");
  var live = document.getElementById("vv-live");
  var builtEl = document.getElementById("vv-built");
  var yearEl = document.getElementById("vv-year");
  var serialEl = document.getElementById("vv-serial");
  var results = document.getElementById("vv-results");
  var verdict = document.getElementById("vv-verdict");
  var verdictKicker = document.getElementById("vv-verdict-kicker");
  var verdictTitle = document.getElementById("vv-verdict-title");
  var verdictNote = document.getElementById("vv-verdict-note");
  var mathBox = document.getElementById("vv-math");
  var mathBody = document.getElementById("vv-math-body");
  var mathSum = document.getElementById("vv-math-sum");
  var handoff = document.getElementById("vv-handoff");
  var decodeBtn = document.getElementById("vv-decode");
  var recallLink = document.getElementById("vv-recall");
  var statusEl = document.getElementById("vv-status");
  var specs = document.getElementById("vv-specs");
  var specsName = document.getElementById("vv-specs-name");
  var specGrid = document.getElementById("vv-spec-grid");
  var nextLinks = document.getElementById("vv-next");
  var makeLink = document.getElementById("vv-make-link");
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

  function showNextLinks(make) {
    if (!nextLinks) return;
    nextLinks.hidden = false;
    if (!makeLink) return;
    var href = makePageHref(make);
    if (href) {
      makeLink.hidden = false;
      makeLink.href = href;
      makeLink.textContent = String(make).trim() + " repair page";
      makeLink.removeAttribute("aria-label");
    } else {
      makeLink.hidden = true;
      makeLink.removeAttribute("href");
      makeLink.textContent = "";
      makeLink.setAttribute("aria-label", "Open the matching vehicle page");
    }
  }

  function hideNextLinks() {
    if (nextLinks) nextLinks.hidden = true;
    if (makeLink) {
      makeLink.hidden = true;
      makeLink.removeAttribute("href");
      makeLink.textContent = "";
      makeLink.setAttribute("aria-label", "Open the matching vehicle page");
    }
  }
  var pasteBtn = document.getElementById("vv-paste");
  var clearBtn = document.getElementById("vv-clear");
  var copyNote = document.getElementById("vv-copy-note");
  var countEl = document.getElementById("vv-count");
  var warnEl = document.getElementById("vv-char-warn");
  var savedBox = document.getElementById("vv-saved");
  var savedLabel = document.getElementById("vv-saved-label");
  var savedClear = document.getElementById("vv-saved-clear");
  var busy = false;

  function vehicleApi() {
    return window.TFAVehicle || null;
  }

  function renderCount(vin) {
    if (!countEl) return;
    var hits = forbiddenHits(vin);
    countEl.textContent = vin.length + " / 17";
    countEl.classList.toggle("is-full", vin.length === 17 && !hits.length && VIN_OK.test(vin));
    if (warnEl) {
      if (hits.length) {
        warnEl.hidden = false;
        warnEl.textContent = "VINs never use the letters I, O, or Q. Check character" + (hits.length > 1 ? "s " : " ") + hits.map(function (hit) { return hit.pos; }).join(", ") + ".";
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

  function rememberVin(vin, extra) {
    var api = vehicleApi();
    if (!api) return;
    if (!vin) return;
    api.set({
      vin: vin,
      year: extra && extra.year,
      make: extra && extra.make,
      model: extra && extra.model
    });
    showSavedChip();
  }

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
  }

  function charValue(ch) {
    if (/[0-9]/.test(ch)) return Number(ch);
    if (TRANS[ch] != null) return TRANS[ch];
    return null;
  }

  function mathRows(vin) {
    var rows = [];
    var sum = 0;
    for (var i = 0; i < 17; i++) {
      var ch = vin.charAt(i);
      var value = charValue(ch);
      var product = value == null ? null : value * WEIGHTS[i];
      if (product != null) sum += product;
      rows.push({ pos: i + 1, ch: ch, value: value, weight: WEIGHTS[i], product: product });
    }
    var rem = sum % 11;
    return { rows: rows, sum: sum, rem: rem, expected: rem === 10 ? "X" : String(rem) };
  }

  function isNorthAmerica(vin) {
    return !!NA_PREFIX[vin.charAt(0)];
  }

  function forbiddenHits(vin) {
    var hits = [];
    for (var i = 0; i < vin.length; i++) {
      var ch = vin.charAt(i);
      if (ch === "I" || ch === "O" || ch === "Q") hits.push({ pos: i + 1, ch: ch });
    }
    return hits;
  }

  function tileClass(i) {
    if (i < 3) return "is-wmi";
    if (i < 8) return "is-desc";
    if (i === 8) return "is-check";
    if (i === 9) return "is-year";
    if (i === 10) return "is-plant";
    return "is-serial";
  }

  function groupForLength(len) {
    if (len <= 0) return "";
    if (len <= 3) return "wmi";
    if (len <= 8) return "desc";
    if (len === 9) return "check";
    if (len === 10) return "year";
    if (len === 11) return "plant";
    return "serial";
  }

  function decodeYear(vin) {
    if (vin.length < 10) return "";
    var base = YEAR_MAP[vin.charAt(9)];
    if (!base) return "Not encoded";
    var pos7 = vin.charAt(6);
    if (/[A-HJ-NPR-Z]/.test(pos7)) return String(base + 30);
    if (/[0-9]/.test(pos7)) return String(base);
    return String(base);
  }

  function regionOf(vin) {
    var ch = vin.charAt(0);
    if (!ch) return "";
    return REGION[ch] || ("Region " + ch);
  }

  function renderLegend(vin) {
    var group = groupForLength(vin.length);
    for (var i = 0; i < legendItems.length; i++) {
      var item = legendItems[i];
      if (item.getAttribute("data-group") === group) item.classList.add("is-active");
      else item.classList.remove("is-active");
    }
  }

  function renderLive(vin) {
    if (!vin) {
      live.hidden = true;
      builtEl.textContent = "—";
      yearEl.textContent = "—";
      serialEl.textContent = "—";
      renderLegend("");
      return;
    }
    live.hidden = false;
    builtEl.textContent = regionOf(vin);
    yearEl.textContent = vin.length >= 10 ? decodeYear(vin) : "—";
    serialEl.textContent = vin.length >= 12 ? vin.slice(11) : "—";
    renderLegend(vin);
  }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || "";
    statusEl.className = "vv-status" + (kind ? " is-" + kind : "");
    statusEl.hidden = !msg;
  }

  function fillMath(info) {
    mathBody.innerHTML = "";
    for (var i = 0; i < info.rows.length; i++) {
      var row = info.rows[i];
      var tr = document.createElement("tr");
      [row.pos, row.ch, row.value == null ? "—" : row.value, row.weight, row.product == null ? "—" : row.product].forEach(function (value) {
        var td = document.createElement("td");
        td.textContent = String(value);
        tr.appendChild(td);
      });
      mathBody.appendChild(tr);
    }
    mathSum.textContent = "Weighted sum " + info.sum + " · " + info.sum + " % 11 = " + info.rem +
      " · check digit " + info.expected;
  }

  function renderTiles(vin, state) {
    for (var i = 0; i < 17; i++) {
      var tile = tiles[i];
      var ch = vin.charAt(i) || "";
      tile.textContent = ch || "·";
      tile.className = "vv-tile " + tileClass(i) + (ch ? " is-on" : "");
      if (ch === "I" || ch === "O" || ch === "Q") {
        tile.classList.add("is-badchar");
      }
      if (i === 8 && vin.length === 17 && state.ready) {
        tile.classList.add(state.valid ? "is-ok" : "is-bad");
      }
    }
  }

  function setHandoff(vin, ready) {
    handoff.hidden = !ready;
    if (ready) {
      recallLink.href = "recall-checker.html";
    } else {
      recallLink.href = "recall-checker.html";
    }
  }

  function renderVerdict(vin) {
    var hits = forbiddenHits(vin);
    var state = { ready: false, valid: false, expected: "" };
    verdictNote.hidden = true;
    mathBox.hidden = true;
    mathBox.open = false;
    specs.hidden = true;
    setStatus("", "");
    setHandoff(vin, false);

    renderCount(vin);

    if (!vin) {
      results.hidden = true;
      renderTiles("", state);
      renderLive("");
      return state;
    }

    results.hidden = false;
    renderLive(vin);

    if (hits.length) {
      verdict.className = "vv-verdict is-bad";
      verdictKicker.textContent = "Check digit";
      verdictTitle.textContent = "I, O, and Q are not used in VINs";
      renderTiles(vin, state);
      return state;
    }

    if (vin.length < 17) {
      verdict.className = "vv-verdict is-warn";
      verdictKicker.textContent = "Typing";
      verdictTitle.textContent = vin.length + " of 17 characters";
      renderTiles(vin, state);
      return state;
    }

    var info = mathRows(vin);
    state.ready = VIN_OK.test(vin);
    state.expected = info.expected;
    state.valid = state.ready && vin.charAt(8) === info.expected;
    fillMath(info);
    mathBox.hidden = !state.ready;

    if (state.valid) {
      verdict.className = "vv-verdict is-ok";
      verdictKicker.textContent = "Check digit";
      verdictTitle.textContent = "Valid VIN · Check digit " + vin.charAt(8) + " matches";
    } else {
      verdict.className = "vv-verdict is-bad";
      verdictKicker.textContent = "Check digit";
      verdictTitle.textContent = "Invalid VIN · Check digit " + vin.charAt(8) + " should be " + info.expected;
      if (!isNorthAmerica(vin)) {
        verdictNote.hidden = false;
        verdictNote.textContent = "This region does not always use the North American check digit.";
      }
    }

    renderTiles(vin, state);
    if (VIN_OK.test(vin)) setHandoff(vin, true);
    return state;
  }

  function applyVin(raw) {
    var vin = cleanVin(raw);
    vinInput.value = vin;
    copyNote.hidden = true;
    if (specs) specs.hidden = true;
    hideNextLinks();
    renderVerdict(vin);
    if (vin.length === 17 && VIN_OK.test(vin)) rememberVin(vin);
    return vin;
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

  function fillSpecs(row) {
    specGrid.innerHTML = "";
    var liters = row.DisplacementL ? (Math.round(Number(row.DisplacementL) * 10) / 10) + "L" : "";
    var engine = [row.EngineCylinders ? row.EngineCylinders + " cyl" : "", liters, row.EngineModel || ""]
      .filter(Boolean).join(" · ");
    var specsList = [
      ["Year", row.ModelYear],
      ["Make", row.Make],
      ["Model", row.Model],
      ["Body", row.BodyClass],
      ["Engine", engine],
      ["Plant", [row.PlantCity, row.PlantState, row.PlantCountry].filter(Boolean).join(", ")]
    ];
    for (var i = 0; i < specsList.length; i++) {
      var box = document.createElement("div");
      box.className = "vv-spec";
      var label = document.createElement("span");
      label.textContent = specsList[i][0];
      var value = document.createElement("strong");
      value.textContent = specsList[i][1] || "Not listed";
      box.appendChild(label);
      box.appendChild(value);
      specGrid.appendChild(box);
    }
  }

  vinInput.addEventListener("input", function () {
    applyVin(vinInput.value);
  });
  vinInput.addEventListener("paste", function () {
    setTimeout(function () { applyVin(vinInput.value); }, 0);
  });
  document.getElementById("vv-tiles").addEventListener("click", function () { vinInput.focus(); });
  document.getElementById("vv-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    applyVin(vinInput.value);
  });

  Array.prototype.forEach.call(document.querySelectorAll(".vv-sample"), function (btn) {
    btn.addEventListener("click", function () {
      applyVin(btn.getAttribute("data-vin"));
      vinInput.focus();
    });
  });

  pasteBtn.addEventListener("click", function () {
    var done = function (text) {
      applyVin(text);
      vinInput.focus();
    };
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(done).catch(function () {
        copyNote.hidden = false;
        copyNote.textContent = "Clipboard access was blocked. Paste into the plate instead.";
      });
    } else {
      copyNote.hidden = false;
      copyNote.textContent = "Paste into the plate with your keyboard.";
    }
  });

  function clearVinTool() {
    var api = vehicleApi();
    if (api) api.clear();
    if (api && api.stripVinFromUrl) api.stripVinFromUrl();
    showSavedChip();
    applyVin("");
    specs.hidden = true;
    vinInput.focus();
  }

  clearBtn.addEventListener("click", clearVinTool);

  if (savedClear) {
    savedClear.addEventListener("click", clearVinTool);
  }

  var copyVinBtn = document.getElementById("vv-copy-vin");
  if (copyVinBtn) {
    copyVinBtn.addEventListener("click", function () {
      var vin = cleanVin(vinInput.value);
      if (vin.length !== 17) return;
      var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(vin) : (
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(vin) : Promise.reject(new Error("copy"))
      );
      write.then(function () {
        copyNote.hidden = false;
        copyNote.textContent = "VIN copied.";
      }).catch(function () {
        copyNote.hidden = false;
        copyNote.textContent = "Copy blocked. Use Copy VIN again after allowing clipboard access.";
      });
    });
  }

  decodeBtn.addEventListener("click", function () {
    var vin = cleanVin(vinInput.value);
    if (!VIN_OK.test(vin) || busy) return;
    busy = true;
    specs.hidden = true;
    hideNextLinks();
    setStatus("Decoding VIN with NHTSA…", "load");
    fetchJson(DECODE_URL + encodeURIComponent(vin) + "?format=json")
      .then(function (data) {
        var row = (data.Results && data.Results[0]) || {};
        var year = String(row.ModelYear || "").trim();
        var make = String(row.Make || "").trim();
        var model = String(row.Model || "").trim();
        if (!year || !make || !model) throw new Error("decode");
        specsName.textContent = [year, String(make).toUpperCase(), model].filter(Boolean).join(" ");
        fillSpecs(row);
        specs.hidden = false;
        showNextLinks(make);
        rememberVin(vin, { year: year, make: make, model: model });
        setStatus("", "");
      })
      .catch(function (err) {
        if (err && err.message === "decode") setStatus("That VIN did not decode. Check the 17 characters and try again.", "error");
        else setStatus("NHTSA is temporarily unreachable. Try again in a few minutes.", "error");
      })
      .finally(function () { busy = false; });
  });

  (function bootSaved() {
    var api = vehicleApi();
    var incoming = api && api.consumeIncomingVin ? api.consumeIncomingVin() : "";
    var data = api && api.get();
    showSavedChip();
    if (incoming && incoming.length === 17) applyVin(incoming);
    else if (data && data.vin) applyVin(data.vin);
    else applyVin("");
    var copyVinBtn = document.getElementById("vv-copy-vin");
    if (copyVinBtn) copyVinBtn.hidden = cleanVin(vinInput.value).length !== 17;
    vinInput.addEventListener("input", function () {
      if (copyVinBtn) copyVinBtn.hidden = cleanVin(vinInput.value).length !== 17;
    });
  })();
})();
