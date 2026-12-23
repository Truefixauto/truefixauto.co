(function () {
  var VIN_OK = /^[A-HJ-NPR-Z0-9]{17}$/;
  var DECODE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/";
  var YEAR_MAP = {
    A: 1980, B: 1981, C: 1982, D: 1983, E: 1984, F: 1985, G: 1986, H: 1987,
    J: 1988, K: 1989, L: 1990, M: 1991, N: 1992, P: 1993, R: 1994, S: 1995,
    T: 1996, V: 1997, W: 1998, X: 1999, Y: 2000, 1: 2001, 2: 2002, 3: 2003,
    4: 2004, 5: 2005, 6: 2006, 7: 2007, 8: 2008, 9: 2009
  };
  var WMI = {
    1: ["USA", "United States"], 4: ["USA", "United States"], 5: ["USA", "United States"],
    2: ["Canada", "Canada"], 3: ["Mexico", "Mexico"],
    6: ["Australia", "Australia"], 7: ["New Zealand", "New Zealand"],
    8: ["South America", "South America"], 9: ["Brazil", "Brazil"],
    J: ["Japan", "Japan"], K: ["South Korea", "South Korea"], L: ["China", "China"],
    M: ["India", "India"], S: ["UK", "United Kingdom"], W: ["Germany", "Germany"],
    Y: ["Sweden", "Sweden"], Z: ["Italy", "Italy"], V: ["France", "France"],
    T: ["Switzerland", "Switzerland"], N: ["Turkey", "Turkey"],
    R: ["Taiwan", "Taiwan"], P: ["Philippines", "Philippines"]
  };
  var TRANS = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4,
    N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9
  };
  var WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  var NA_PREFIX = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };

  var vinInput = document.getElementById("vv-vin");
  var tiles = document.querySelectorAll(".vv-tile");
  var verdict = document.getElementById("vv-verdict");
  var verdictKicker = document.getElementById("vv-verdict-kicker");
  var verdictTitle = document.getElementById("vv-verdict-title");
  var verdictSub = document.getElementById("vv-verdict-sub");
  var verdictNote = document.getElementById("vv-verdict-note");
  var mathBox = document.getElementById("vv-math");
  var mathBody = document.getElementById("vv-math-body");
  var mathSum = document.getElementById("vv-math-sum");
  var breaks = document.getElementById("vv-breaks");
  var builtEl = document.getElementById("vv-built");
  var builtSub = document.getElementById("vv-built-sub");
  var yearEl = document.getElementById("vv-year");
  var yearSub = document.getElementById("vv-year-sub");
  var checkEl = document.getElementById("vv-check");
  var checkSub = document.getElementById("vv-check-sub");
  var serialEl = document.getElementById("vv-serial");
  var serialSub = document.getElementById("vv-serial-sub");
  var actions = document.getElementById("vv-actions");
  var decodeBtn = document.getElementById("vv-decode");
  var recallLink = document.getElementById("vv-recall");
  var statusEl = document.getElementById("vv-status");
  var specs = document.getElementById("vv-specs");
  var specsName = document.getElementById("vv-specs-name");
  var specGrid = document.getElementById("vv-spec-grid");
  var copyBtn = document.getElementById("vv-copy");
  var clearBtn = document.getElementById("vv-clear");
  var copyNote = document.getElementById("vv-copy-note");
  var busy = false;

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

  function decodeYear(ch) {
    if (!ch) return "";
    var base = YEAR_MAP[ch];
    if (!base) return "";
    var now = new Date().getFullYear();
    var next = base + 30;
    if (next <= now + 1) return String(next);
    return String(base);
  }

  function regionOf(vin) {
    return WMI[vin.charAt(0)] || null;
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
      tr.innerHTML = "<td>" + row.pos + "</td><td>" + row.ch + "</td><td>" +
        (row.value == null ? "—" : row.value) + "</td><td>" + row.weight + "</td><td>" +
        (row.product == null ? "—" : row.product) + "</td>";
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
        tile.classList.remove("is-on");
        tile.classList.add(state.valid ? "is-ok" : "is-bad");
        tile.textContent = state.valid ? "✓" : "✗";
      }
    }
  }

  function renderBreaks(vin, state) {
    if (!vin) {
      breaks.hidden = true;
      return;
    }
    breaks.hidden = false;
    var region = regionOf(vin);
    var wmi = vin.slice(0, 3);
    builtEl.textContent = region ? region[1] : (vin.charAt(0) ? "Region " + vin.charAt(0) : "—");
    builtSub.textContent = wmi ? "WMI " + wmi + (region ? " · " + region[0] : "") : "Position 1 country / region + WMI";
    var year = vin.length >= 10 ? decodeYear(vin.charAt(9)) : "";
    yearEl.textContent = year || (vin.length >= 10 ? "Not encoded" : "—");
    yearSub.textContent = vin.length >= 10
      ? "Position 10 is " + vin.charAt(9) + (isNorthAmerica(vin) ? " · 30-year cycle" : " · optional outside North America")
      : "Position 10 · 30-year cycle";
    if (vin.length === 17 && state.expected) {
      checkEl.textContent = state.valid ? "Pass · " + vin.charAt(8) : "Fail · " + vin.charAt(8);
      checkSub.textContent = state.valid
        ? "Calculated " + state.expected
        : "Position 9 is " + vin.charAt(8) + " · calculated " + state.expected;
    } else {
      checkEl.textContent = vin.length >= 9 ? vin.charAt(8) : "—";
      checkSub.textContent = "Position 9 · ISO 3779";
    }
    serialEl.textContent = vin.length >= 12 ? vin.slice(11) : "—";
    serialSub.textContent = "Positions 12–17";
  }

  function renderVerdict(vin) {
    var hits = forbiddenHits(vin);
    var state = { ready: false, valid: false, expected: "" };
    verdictNote.hidden = true;
    mathBox.hidden = true;
    mathBox.open = false;
    actions.hidden = true;
    specs.hidden = true;
    setStatus("", "");

    if (!vin) {
      verdict.hidden = true;
      breaks.hidden = true;
      renderTiles("", state);
      return state;
    }

    verdict.hidden = false;
    if (hits.length) {
      var labels = hits.map(function (hit) { return hit.ch + " at position " + hit.pos; }).join(", ");
      verdict.className = "vv-verdict is-bad";
      verdictKicker.textContent = "Forbidden letters";
      verdictTitle.textContent = "I, O, and Q never appear in a VIN";
      verdictSub.textContent = "Found " + labels + ". Those letters are never used in VINs, to avoid confusion with 1 and 0.";
      renderTiles(vin, state);
      renderBreaks(vin, state);
      return state;
    }

    if (vin.length < 17) {
      verdict.className = "vv-verdict is-warn";
      verdictKicker.textContent = "Wrong length";
      verdictTitle.textContent = vin.length + " of 17 characters";
      verdictSub.textContent = "A modern VIN is 17 characters. Vehicles built before 1981 used shorter VINs with no check digit.";
      renderTiles(vin, state);
      renderBreaks(vin, state);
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
      verdictKicker.textContent = "VALID VIN";
      verdictTitle.textContent = "Check digit verified · Position 9 matches ISO 3779 checksum";
      verdictSub.textContent = "Position 9 is " + vin.charAt(8) + ". The weighted sum mod 11 matches.";
    } else {
      verdict.className = "vv-verdict is-bad";
      verdictKicker.textContent = "INVALID CHECK DIGIT";
      verdictTitle.textContent = "Position 9 is " + vin.charAt(8) + " — ISO 3779 checksum expects " + info.expected;
      verdictSub.textContent = "The other 16 characters produce check digit " + info.expected + ".";
      if (!isNorthAmerica(vin)) {
        verdictNote.hidden = false;
        verdictNote.textContent = "Position 1 is " + vin.charAt(0) + ", a European / non-North America region where the ISO 3779 check digit is optional.";
      }
    }

    renderTiles(vin, state);
    renderBreaks(vin, state);
    if (VIN_OK.test(vin)) {
      actions.hidden = false;
      recallLink.href = "recall-checker.html?vin=" + encodeURIComponent(vin);
    }
    return state;
  }

  function applyVin(raw) {
    var vin = cleanVin(raw);
    vinInput.value = vin;
    copyNote.hidden = true;
    renderVerdict(vin);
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
    var engine = [row.EngineCylinders ? row.EngineCylinders + " cyl" : "", row.DisplacementL ? row.DisplacementL + "L" : "", row.EngineModel || ""]
      .filter(Boolean).join(" · ");
    var specsList = [
      ["Year", row.ModelYear],
      ["Make", row.Make],
      ["Model", row.Model],
      ["Trim", row.Trim],
      ["Body", row.BodyClass],
      ["Engine", engine],
      ["Fuel", row.FuelTypePrimary],
      ["Drive", row.DriveType],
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

  copyBtn.addEventListener("click", function () {
    var vin = cleanVin(vinInput.value);
    if (!vin) return;
    var done = function () {
      copyNote.hidden = false;
      copyNote.textContent = "VIN copied.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(vin).then(done).catch(function () {
        copyNote.hidden = false;
        copyNote.textContent = vin;
      });
    } else {
      copyNote.hidden = false;
      copyNote.textContent = vin;
    }
  });

  clearBtn.addEventListener("click", function () {
    applyVin("");
    vinInput.focus();
  });

  decodeBtn.addEventListener("click", function () {
    var vin = cleanVin(vinInput.value);
    if (!VIN_OK.test(vin) || busy) return;
    busy = true;
    specs.hidden = true;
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
        setStatus("", "");
      })
      .catch(function (err) {
        if (err && err.message === "decode") setStatus("That VIN did not decode. Check the 17 characters and try again.", "error");
        else setStatus("NHTSA is temporarily unreachable. Try again in a few minutes.", "error");
      })
      .finally(function () { busy = false; });
  });

  applyVin(vinInput.value);
})();
