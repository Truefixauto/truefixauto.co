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
  var EMPTY_SPECS = [
    ["Year", "—"], ["Make", "—"], ["Model", "—"],
    ["Body", "—"], ["Engine", "—"], ["Plant", "—"]
  ];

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
  var decodeBtn = document.getElementById("vv-decode");
  var recallLink = document.getElementById("vv-recall");
  var statusEl = document.getElementById("vv-status");
  var specsName = document.getElementById("vv-specs-name");
  var specGrid = document.getElementById("vv-spec-grid");
  var pasteBtn = document.getElementById("vv-paste");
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
        tile.classList.add(state.valid ? "is-ok" : "is-bad");
      }
    }
  }

  function renderSpecPlaceholders() {
    specGrid.innerHTML = "";
    for (var i = 0; i < EMPTY_SPECS.length; i++) {
      var box = document.createElement("div");
      box.className = "vv-spec";
      var label = document.createElement("span");
      label.textContent = EMPTY_SPECS[i][0];
      var value = document.createElement("strong");
      value.textContent = EMPTY_SPECS[i][1];
      box.appendChild(label);
      box.appendChild(value);
      specGrid.appendChild(box);
    }
    specsName.textContent = "Year, make, model, body, engine, and plant appear here after a decode.";
  }

  function setHandoff(vin, ready) {
    decodeBtn.disabled = !ready;
    if (ready) {
      recallLink.href = "recall-checker.html?vin=" + encodeURIComponent(vin);
      recallLink.classList.remove("is-disabled");
      recallLink.removeAttribute("aria-disabled");
    } else {
      recallLink.href = "recall-checker.html";
      recallLink.classList.add("is-disabled");
      recallLink.setAttribute("aria-disabled", "true");
    }
  }

  function renderVerdict(vin) {
    var hits = forbiddenHits(vin);
    var state = { ready: false, valid: false, expected: "" };
    verdictNote.hidden = true;
    mathBox.hidden = true;
    mathBox.open = false;
    setStatus("", "");
    renderSpecPlaceholders();
    setHandoff(vin, false);

    if (!vin) {
      verdict.className = "vv-verdict is-idle";
      verdictKicker.textContent = "Check digit";
      verdictTitle.textContent = "Waiting for 17 characters";
      verdictSub.textContent = "Type or paste a VIN. The ISO 3779 badge updates as soon as the 17th character lands.";
      renderTiles("", state);
      return state;
    }

    if (hits.length) {
      var labels = hits.map(function (hit) { return hit.ch + " at position " + hit.pos; }).join(", ");
      verdict.className = "vv-verdict is-bad";
      verdictKicker.textContent = "Forbidden letters";
      verdictTitle.textContent = "I, O, and Q never appear in a VIN";
      verdictSub.textContent = "Found " + labels + ". Those letters are never used in VINs, to avoid confusion with 1 and 0.";
      renderTiles(vin, state);
      return state;
    }

    if (vin.length < 17) {
      verdict.className = "vv-verdict is-warn";
      verdictKicker.textContent = "Need more characters";
      verdictTitle.textContent = vin.length + " of 17 characters";
      verdictSub.textContent = "A modern VIN is 17 characters. Keep typing or paste the full stamp.";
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
      verdictKicker.textContent = "Check digit passed";
      verdictTitle.textContent = "ISO 3779 match · Position 9 is " + vin.charAt(8);
      verdictSub.textContent = "The weighted sum mod 11 equals the check digit. Decode the VIN next to confirm the vehicle.";
    } else {
      verdict.className = "vv-verdict is-bad";
      verdictKicker.textContent = "Check digit failed";
      verdictTitle.textContent = "Position 9 is " + vin.charAt(8) + " · expected " + info.expected;
      verdictSub.textContent = "The other 16 characters produce check digit " + info.expected + ". Re-read the stamp before you trust this VIN.";
      if (!isNorthAmerica(vin)) {
        verdictNote.hidden = false;
        verdictNote.textContent = "Position 1 is " + vin.charAt(0) + ", a region where the ISO 3779 check digit is optional.";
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

  clearBtn.addEventListener("click", function () {
    applyVin("");
    vinInput.focus();
  });

  decodeBtn.addEventListener("click", function () {
    var vin = cleanVin(vinInput.value);
    if (!VIN_OK.test(vin) || busy) return;
    busy = true;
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
        setStatus("", "");
      })
      .catch(function (err) {
        if (err && err.message === "decode") setStatus("That VIN did not decode. Check the 17 characters and try again.", "error");
        else setStatus("NHTSA is temporarily unreachable. Try again in a few minutes.", "error");
      })
      .finally(function () { busy = false; });
  });

  var params = new URLSearchParams(window.location.search);
  applyVin(params.get("vin") || vinInput.value);
})();
