(function () {
  "use strict";

  var DATA = window.TFA_CODE_DATA || {};
  var CODE_RE = /^[PBCU][0-3][0-9A-F]{3}$/;
  var URGENCY_RANK = { low: 1, soon: 2, stop: 3 };
  var URGENCY_LABEL = { low: "Low", soon: "Check Soon", stop: "Stop / Urgent" };
  var URGENCY_BANNER = { low: "Green · Low Urgency", soon: "Amber · Check Soon", stop: "Red · Stop / Urgent" };
  var DRIVE_COPY = {
    stop: "Safe to drive? No. Pull over when it is safe and get it checked now.",
    soon: "Safe to drive? Usually yes for a short, gentle trip if the car runs normally. Get it checked soon.",
    low: "Safe to drive? Usually yes. Still get it checked so a small leak or sensor fault does not linger."
  };
  var SYSTEM_LABEL = {
    emissions: "Emissions",
    misfire: "Misfires",
    fuel: "Fuel & Air",
    evap: "EVAP / Gas Cap",
    cooling: "Cooling",
    o2: "O2 Sensors",
    trans: "Transmission",
    abs: "ABS & Network"
  };
  var SAE_LETTER = {
    P: "Powertrain — engine, transmission, and related controls",
    B: "Body — cabin electronics, airbags, and similar modules",
    C: "Chassis — ABS, steering, and related chassis controls",
    U: "Network — modules that talk to each other"
  };
  var LETTER_SHORT = { P: "Powertrain", B: "Body", C: "Chassis", U: "Network" };
  var SAE_DIGIT = {
    "0": "Generic SAE code used across many makes",
    "1": "Manufacturer-specific code",
    "2": "Generic SAE code used across many makes",
    "3": "Manufacturer-specific code"
  };
  var DIGIT_SHORT = {
    "0": "Generic SAE",
    "1": "Maker code",
    "2": "Generic SAE",
    "3": "Maker code"
  };
  var SAE_SUB = {
    P: {
      "0": "Fuel and air metering, plus extra emissions controls",
      "1": "Fuel and air metering",
      "2": "Fuel and air metering, injector circuit",
      "3": "Ignition or misfire",
      "4": "Auxiliary emissions",
      "5": "Idle, speed, or auxiliary inputs",
      "6": "Computer and output circuits",
      "7": "Transmission",
      "8": "Transmission",
      "9": "Transmission or hybrid-related controls",
      A: "Hybrid or manufacturer-specific powertrain",
      B: "Manufacturer-specific powertrain",
      C: "Manufacturer-specific powertrain"
    },
    B: { "0": "Body electrical", "1": "Body electrical", "2": "Body electrical", "3": "Body electrical" },
    C: { "0": "Chassis / ABS", "1": "Chassis", "2": "Chassis", "3": "Chassis" },
    U: { "0": "Network communication", "1": "Network communication", "2": "Network communication", "3": "Network communication" }
  };
  var SUB_SHORT = {
    P: {
      "0": "Fuel & Air",
      "1": "Fuel & Air",
      "2": "Fuel & Air",
      "3": "Ignition / Misfire",
      "4": "Emissions",
      "5": "Speed / Idle",
      "6": "Computer",
      "7": "Transmission",
      "8": "Transmission",
      "9": "Transmission",
      A: "Hybrid",
      B: "Powertrain",
      C: "Powertrain"
    },
    B: { "0": "Body", "1": "Body", "2": "Body", "3": "Body" },
    C: { "0": "Chassis / ABS", "1": "Chassis", "2": "Chassis", "3": "Chassis" },
    U: { "0": "Network", "1": "Network", "2": "Network", "3": "Network" }
  };

  var SYMPTOMS = {
    idle: { label: "Rough idle", codes: ["P0300", "P0171", "P0505", "P0507"] },
    smell: { label: "Gas smell", codes: ["P0455", "P0442", "P0172", "P0457"] },
    stall: { label: "Stalling", codes: ["P0335", "P0506", "P0171", "P0300"] },
    mpg: { label: "Poor gas mileage", codes: ["P0420", "P0171", "P0133", "P0128"] },
    start: { label: "Hard start", codes: ["P0335", "P0340", "P0171", "P0562"] },
    power: { label: "Losing power", codes: ["P0300", "P0299", "P0171", "P0101"] },
    heat: { label: "Overheating", codes: ["P0217", "P0480", "P0115"] },
    flash: { label: "Light is flashing", codes: ["P0300", "P0301", "P0351"] }
  };

  var COMMON_FIRST = [
    "P0420", "P0300", "P0171", "P0442", "P0455", "P0128", "P0301", "P0174", "P0401",
    "P0430", "P0440", "P0172", "P0133", "P0507", "P0335", "P0340", "P0456", "P0700",
    "P0302", "P0303", "P0304", "U0100", "P0562", "P0402", "P0441"
  ];
  var PAGE_SIZE = 12;
  var STATUS_TIPS = {
    steady: "A steady check engine light means a fault is stored. If the car drives normally, keep trips gentle and get it checked soon. A code is a starting point, not a full diagnosis.",
    flash: "A flashing light usually means an active heavy misfire that can overheat and ruin the catalytic converter. Ease off, pull over safely, and shut the engine off."
  };

  var state = {
    codes: [],
    urgency: "all",
    system: "all",
    symptom: "",
    shown: PAGE_SIZE,
    tab: "code"
  };

  function $(id) { return document.getElementById(id); }

  function normalizeToken(raw) {
    var t = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (/^[0-9]{4}$/.test(t)) t = "P" + t;
    if (/^[0-9][0-9A-F]{3}$/.test(t)) t = "P" + t;
    return t;
  }

  function parseCodes(text) {
    var parts = String(text || "").split(/[\s,;+/]+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var code = normalizeToken(parts[i]);
      if (!code) continue;
      if (out.indexOf(code) === -1) out.push(code);
    }
    return out.slice(0, 3);
  }

  function isMisfire(code) { return /^P030[0-8]$/.test(code); }
  function isO2(code) { return /^P01(3[0-9A-F]|4[0-9A-F]|5[0-9A-F]|6[01])$/.test(code); }
  function isEvap(code) { return ["P0440", "P0442", "P0455", "P0456"].indexOf(code) !== -1; }
  function isLean(code) { return code === "P0171" || code === "P0174"; }
  function isRich(code) { return code === "P0172" || code === "P0175"; }
  function isCat(code) { return code === "P0420" || code === "P0430"; }
  function isNet(code) { return /^U0/.test(code); }
  function isTransDetail(code) { return /^P07[0-9A-F]{2}$/.test(code) && code !== "P0700"; }

  function lookup(code) {
    if (DATA[code]) {
      var rec = DATA[code];
      return {
        code: code,
        known: true,
        title: rec.title,
        urgency: rec.urgency,
        system: rec.system,
        systemLabel: SYSTEM_LABEL[rec.system] || rec.system,
        means: rec.means,
        causes: rec.causes,
        notice: rec.notice,
        reality: rec.reality,
        href: rec.href,
        label: rec.label
      };
    }
    if (!CODE_RE.test(code)) return null;
    var letter = code.charAt(0);
    var gen = code.charAt(1);
    var sub = code.charAt(2);
    var sys = letter === "P" ? (sub === "7" || sub === "8" ? "trans" : sub === "3" ? "misfire" : sub === "4" ? "emissions" : "fuel")
      : "abs";
    return {
      code: code,
      known: false,
      title: "Valid " + letter + "-code, not in the TrueFix short list",
      urgency: "soon",
      system: sys,
      systemLabel: SYSTEM_LABEL[sys],
      means: SAE_LETTER[letter] + ". " + SAE_DIGIT[gen] + ". Subsystem: " + ((SAE_SUB[letter] && SAE_SUB[letter][sub]) || "See the third character") + ".",
      causes: [
        "A sensor, circuit, or mechanical fault in that subsystem",
        "A wiring or connector problem",
        "A related fault that set this code as a side effect"
      ],
      notice: [
        "A warning light may be on",
        "The car may drive normally or feel different, depending on the fault"
      ],
      reality: "A decoded structure is a map, not a diagnosis. A shop scan still has to confirm the cause.",
      href: "computer-diagnostics-colorado-springs.html",
      label: "Computer diagnostics",
      sae: {
        letter: SAE_LETTER[letter],
        generic: SAE_DIGIT[gen],
        subsystem: (SAE_SUB[letter] && SAE_SUB[letter][sub]) || "Subsystem digit " + sub
      }
    };
  }

  function strictest(items) {
    var best = "low";
    items.forEach(function (item) {
      if (URGENCY_RANK[item.urgency] > URGENCY_RANK[best]) best = item.urgency;
    });
    return best;
  }

  function comboFor(codes) {
    var set = {};
    codes.forEach(function (c) { set[c] = true; });
    var hasMisfire = codes.some(isMisfire);
    var hasLean = codes.some(isLean);
    var hasRich = codes.some(isRich);
    var hasCat = codes.some(isCat);
    var hasO2 = codes.some(isO2);
    var evapHits = codes.filter(isEvap);
    var misfireHits = codes.filter(isMisfire);
    var items = codes.map(lookup).filter(Boolean);

    if (hasLean && hasMisfire) {
      return {
        title: "Lean mixture plus a misfire",
        urgency: strictest(items),
        why: "A lean engine can starve a cylinder of fuel and make it misfire. The extra codes are often one air leak or one fuel-delivery problem, not two separate repairs.",
        checks: ["Fuel trims and a smoke test for unmetered air", "Fuel pressure under load", "Spark and injector pulse on the missing cylinder"]
      };
    }
    if (set.P0171 && set.P0174) {
      return {
        title: "Both banks running lean",
        urgency: strictest(items),
        why: "When Bank 1 and Bank 2 both run lean, the shared cause is usually one leak or one weak fuel supply. Two oxygen sensors rarely fail together.",
        checks: ["Intake and vacuum leaks that feed both banks", "Mass air-flow reading vs. engine load", "Fuel pressure"]
      };
    }
    if (set.P0172 && set.P0175) {
      return {
        title: "Both banks running rich",
        urgency: strictest(items),
        why: "Dual-bank rich codes often share one fuel-pressure or air-metering problem. It is less often two unrelated sensor failures.",
        checks: ["Fuel pressure", "Air-flow and intake-air readings", "Injector leak-down"]
      };
    }
    if (hasCat && hasO2) {
      return {
        title: "Catalyst code with an oxygen-sensor code",
        urgency: strictest(items),
        why: "The converter is judged by the oxygen sensors. A lazy sensor, a leak, or a mixture fault can make a healthy converter look weak.",
        checks: ["Live oxygen-sensor switching", "Exhaust leaks ahead of the sensors", "Fuel trims and misfire history"]
      };
    }
    if (evapHits.length >= 2) {
      return {
        title: "More than one vapor-leak code",
        urgency: strictest(items),
        why: "Small-leak and large-leak codes often come from the same vapor path. A loose cap or one cracked hose can trip more than one EVAP test.",
        checks: ["Gas cap seal and filler neck", "Vapor hoses and the charcoal canister", "Purge and vent valves"]
      };
    }
    if (hasMisfire && hasCat) {
      return {
        title: "Misfire plus a catalyst code",
        urgency: strictest(items),
        why: "A misfire dumps unburned fuel into the converter and can overheat it. The catalyst code is often the aftermath of the miss, not a second mystery.",
        checks: ["Which cylinder is missing", "Plug, coil, and injector on that cylinder", "Converter temperature and sensor data after the miss is fixed"]
      };
    }
    if (misfireHits.length >= 2) {
      return {
        title: "More than one cylinder misfiring",
        urgency: strictest(items),
        why: "Several misfire codes together often share one cause: fuel pressure, a vacuum leak, or a batch of worn plugs. It is not always one coil per code.",
        checks: ["Fuel pressure and a leak test", "Plug and coil condition across the named cylinders", "Compression if spark and fuel look good"]
      };
    }
    if (set.P0562 && codes.some(isNet)) {
      return {
        title: "Low voltage with a network code",
        urgency: strictest(items),
        why: "Modules drop off the network when voltage sags. The U-code is often the battery or charging system talking, not a failed computer.",
        checks: ["Battery and cable condition", "Charging voltage with loads on", "Which modules actually lost communication"]
      };
    }
    if (set.P0700 && codes.some(isTransDetail)) {
      return {
        title: "Transmission messenger plus a specific shift code",
        urgency: strictest(items),
        why: "P0700 only means the transmission asked for the light. The companion P07xx code is the useful one, and both usually describe one transmission fault.",
        checks: ["The specific P07xx code and freeze-frame", "Fluid level and condition", "Speed sensors and shift-solenoid data"]
      };
    }
    if (set.P0128 && (hasLean || hasRich)) {
      return {
        title: "Slow warm-up with a fuel-trim code",
        urgency: strictest(items),
        why: "An engine that stays cold runs richer or leaner than normal and can set a fuel-trim code. One thermostat or coolant issue can explain both.",
        checks: ["Coolant level and warm-up time", "Thermostat opening", "Fuel trims after the engine is fully warm"]
      };
    }
    return {
      title: "These codes may share one cause",
      urgency: strictest(items),
      why: "Two or three codes can still be one fault that tripped more than one test. A shop scan looks at them together before naming parts.",
      checks: ["Freeze-frame data from when the light came on", "Live sensor readings, not just the code list", "The strictest drivability symptom first"]
    };
  }

  function shareUrl(codes) {
    var url = new URL(window.location.href);
    url.search = "";
    if (codes.length === 1) url.searchParams.set("code", codes[0]);
    else if (codes.length > 1) url.searchParams.set("codes", codes.join(","));
    return url.toString();
  }

  function setQuery(codes) {
    var next = shareUrl(codes);
    if (window.history && history.replaceState) history.replaceState({}, "", next);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function anatomyHtml(item) {
    var code = item.code;
    var letter = code.charAt(0);
    var digit = code.charAt(1);
    var sub = code.charAt(2);
    var fault = code.slice(3);
    var subLabel = (SUB_SHORT[letter] && SUB_SHORT[letter][sub]) || "Subsystem";
    return (
      '<div class="cl-anatomy" aria-label="Code breakdown for ' + escapeHtml(code) + '">' +
        '<div class="cl-ana is-letter"><span class="cl-ana-k">' + escapeHtml(letter) + '</span><span class="cl-ana-l">' + escapeHtml(LETTER_SHORT[letter] || "System") + "</span></div>" +
        '<div class="cl-ana is-digit"><span class="cl-ana-k">' + escapeHtml(digit) + '</span><span class="cl-ana-l">' + escapeHtml(DIGIT_SHORT[digit] || "Code type") + "</span></div>" +
        '<div class="cl-ana is-sub"><span class="cl-ana-k">' + escapeHtml(sub) + '</span><span class="cl-ana-l">' + escapeHtml(subLabel) + "</span></div>" +
        '<div class="cl-ana is-fault is-' + item.urgency + '"><span class="cl-ana-k">' + escapeHtml(fault) + '</span><span class="cl-ana-l">Specific fault</span></div>' +
      "</div>" +
      '<div class="cl-urgency-banner is-' + item.urgency + '">' + URGENCY_BANNER[item.urgency] + "</div>"
    );
  }

  function lightLink(item) {
    var href = "";
    var label = "";
    if (item.code === "P0217" || (item.system === "cooling" && /overheat|too hot/i.test(item.title))) {
      href = "warning-lights.html?light=temp";
      label = "See the engine temperature light";
    } else if (item.code === "P0562" || item.code === "P0563" || item.code === "P0620" || item.code === "P0622") {
      href = "warning-lights.html?light=battery";
      label = "See the battery or charging light";
    } else if (item.code.charAt(0) === "B") {
      href = "warning-lights.html?light=airbag";
      label = "See the airbag light";
    } else if (item.code.charAt(0) === "C") {
      href = "warning-lights.html?light=abs";
      label = "See the ABS light";
    } else if (isMisfire(item.code) && item.urgency === "stop") {
      href = "warning-lights.html?light=check-engine-flashing";
      label = "See the flashing check engine light";
    } else if (item.code.charAt(0) === "P" || item.code.charAt(0) === "U") {
      href = "warning-lights.html?light=check-engine";
      label = "See the check engine light";
    }
    if (!href) return "";
    return '<a class="cl-light-link" href="' + href + '">' + label + " →</a>";
  }

  function actionRow(item) {
    return (
      '<div class="cl-actions">' +
        '<a class="cl-service" href="' + escapeHtml(item.href) + '">' + escapeHtml(item.label) + "</a>" +
        '<button class="btn btn-book" type="button" onclick="if (typeof onShowBooking===\'function\'){onShowBooking(\'3cb3215a-6490-4fc7-a79a-b58e09e67d48\')} else {if(window.TFABooking&&typeof TFABooking.showFallback===\'function\'){TFABooking.showFallback();}}">Schedule Service</button>' +
        '<a class="btn btn-call" href="tel:+17198773191">Call (719) 877-3191</a>' +
        '<button class="tfa-share-btn" type="button" data-tfa-copy="result">Copy Results</button>' +
        '<button class="tfa-share-btn tfa-share-btn-share" type="button" data-tfa-share="result">Share</button>' +
      "</div>"
    );
  }

  function cardHtml(item, compact) {
    if (!item) return "";
    if (compact) {
      return (
        '<button type="button" data-open-code="' + item.code + '">' +
          '<span class="cl-badge">' + item.code + "</span>" +
          "<span>" + escapeHtml(item.title) + "</span>" +
          '<span class="cl-pill" data-urgency="' + item.urgency + '">' + URGENCY_LABEL[item.urgency] + "</span>" +
        "</button>"
      );
    }
    var causes = item.causes.map(function (c) { return "<li>" + escapeHtml(c) + "</li>"; }).join("");
    var notice = item.notice.map(function (c) { return "<li>" + escapeHtml(c) + "</li>"; }).join("");
    var sae = "";
    if (item.sae) {
      sae = "<h4>How this code is built</h4><ul><li>" + escapeHtml(item.sae.letter) + "</li><li>" +
        escapeHtml(item.sae.generic) + "</li><li>" + escapeHtml(item.sae.subsystem) + "</li></ul>";
    }
    return (
      '<article class="cl-card" id="cl-card">' +
        anatomyHtml(item) +
        '<div class="cl-card-top">' +
          '<span class="cl-badge">' + item.code + "</span>" +
          '<span class="cl-pill" data-urgency="' + item.urgency + '">' + URGENCY_LABEL[item.urgency] + "</span>" +
          '<span class="cl-sys">' + escapeHtml(item.systemLabel) + "</span>" +
        "</div>" +
        "<h3>" + escapeHtml(item.title) + "</h3>" +
        "<h4>What it means</h4><p>" + escapeHtml(item.means) + "</p>" +
        "<h4>Likely causes</h4><ul>" + causes + "</ul>" +
        "<h4>What you might notice</h4><ul>" + notice + "</ul>" +
        sae +
        '<div class="cl-drive is-' + item.urgency + '">' + DRIVE_COPY[item.urgency] + "</div>" +
        '<p class="cl-reality">' + escapeHtml(item.reality) + "</p>" +
        lightLink(item) +
        actionRow(item) +
      "</article>"
    );
  }

  function setTab(name) {
    state.tab = name;
    document.querySelectorAll("[data-cl-tab]").forEach(function (btn) {
      var on = btn.getAttribute("data-cl-tab") === name;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    var codePanel = $("cl-panel-code");
    var symptomPanel = $("cl-panel-symptom");
    if (codePanel) codePanel.hidden = name !== "code";
    if (symptomPanel) symptomPanel.hidden = name !== "symptom";
  }

  function renderResults(codes) {
    var box = $("cl-result");
    var status = $("cl-status");
    status.hidden = true;
    status.textContent = "";
    if (!codes.length) {
      box.hidden = true;
      box.innerHTML = "";
      if ($("cl-price")) $("cl-price").hidden = true;
      return;
    }
    var items = [];
    for (var i = 0; i < codes.length; i++) {
      var item = lookup(codes[i]);
      if (!item) {
        status.hidden = false;
        status.textContent = codes[i] + " is not a 5-character OBD-II code. Use a letter P, B, C, or U plus four characters, such as P0420.";
        box.hidden = true;
        box.innerHTML = "";
        if ($("cl-price")) $("cl-price").hidden = true;
        return;
      }
      items.push(item);
    }
    var html = "";
    if (items.length > 1) {
      var combo = comboFor(codes);
      var checks = combo.checks.map(function (c) { return "<li>" + escapeHtml(c) + "</li>"; }).join("");
      html +=
        '<article class="cl-combo" id="cl-combo">' +
          '<div class="cl-urgency-banner is-' + combo.urgency + '">' + URGENCY_BANNER[combo.urgency] + "</div>" +
          '<div class="cl-card-top">' +
            '<span class="cl-pill" data-urgency="' + combo.urgency + '">' + URGENCY_LABEL[combo.urgency] + "</span>" +
            '<span class="cl-sys">Combined readout</span>' +
          "</div>" +
          "<h3>" + escapeHtml(combo.title) + "</h3>" +
          "<p>" + escapeHtml(combo.why) + "</p>" +
          "<h4>What a tech checks first</h4><ul>" + checks + "</ul>" +
          '<div class="cl-drive is-' + combo.urgency + '">' + DRIVE_COPY[combo.urgency] + "</div>" +
          lightLink(items[0]) +
          actionRow(items[0]) +
        "</article>" +
        items.map(function (it) {
          return '<article class="cl-card">' + anatomyHtml(it) +
            '<div class="cl-card-top"><span class="cl-badge">' + it.code + "</span>" +
            '<span class="cl-pill" data-urgency="' + it.urgency + '">' + URGENCY_LABEL[it.urgency] + "</span>" +
            '<span class="cl-sys">' + escapeHtml(it.systemLabel) + "</span></div>" +
            "<h3>" + escapeHtml(it.title) + "</h3>" +
            "<p>" + escapeHtml(it.means) + "</p>" +
            '<button class="cl-chip" type="button" data-open-code="' + it.code + '">Open ' + it.code + "</button></article>";
        }).join("");
    } else {
      html += cardHtml(items[0], false);
    }
    box.hidden = false;
    box.innerHTML = html;
    var price = $("cl-price");
    if (price) {
      var urgent = items.some(function (item) { return item.urgency === "stop"; });
      price.hidden = urgent;
    }
    setQuery(codes);
    box.scrollIntoView({ block: "start" });
  }

  function currentInputCodes() {
    return parseCodes($("cl-input").value);
  }

  function runLookup(codes) {
    setTab("code");
    state.codes = codes;
    $("cl-input").value = codes.join(" ");
    renderResults(codes);
    hideSuggest();
  }

  function hideSuggest() {
    var list = $("cl-suggest-list");
    if (!list) return;
    list.hidden = true;
    list.innerHTML = "";
  }

  function showSuggest(q) {
    var list = $("cl-suggest-list");
    var query = String(q || "").trim().toUpperCase();
    if (query.length < 1) { hideSuggest(); return; }
    var hits = [];
    Object.keys(DATA).forEach(function (code) {
      var rec = DATA[code];
      var hay = (code + " " + rec.title + " " + (rec.keys || []).join(" ")).toUpperCase();
      if (hay.indexOf(query) !== -1) hits.push(code);
    });
    hits = hits.slice(0, 8);
    if (!hits.length) { hideSuggest(); return; }
    list.hidden = false;
    list.innerHTML = hits.map(function (code) {
      return '<li><button type="button" data-pick="' + code + '"><strong>' + code + "</strong> — " + escapeHtml(DATA[code].title) + "</button></li>";
    }).join("");
  }

  function libraryCodes() {
    var commonRank = {};
    COMMON_FIRST.forEach(function (code, i) { commonRank[code] = i; });
    return Object.keys(DATA).sort(function (a, b) {
      var aCommon = Object.prototype.hasOwnProperty.call(commonRank, a);
      var bCommon = Object.prototype.hasOwnProperty.call(commonRank, b);
      if (aCommon && bCommon) return commonRank[a] - commonRank[b];
      if (aCommon) return -1;
      if (bCommon) return 1;
      return a < b ? -1 : a > b ? 1 : 0;
    }).filter(function (code) {
      var rec = DATA[code];
      if (state.urgency !== "all" && rec.urgency !== state.urgency) return false;
      if (state.system !== "all" && rec.system !== state.system) return false;
      return true;
    });
  }

  function renderLibrary() {
    var grid = $("cl-grid");
    var more = $("cl-more");
    var codes = libraryCodes();
    var visible = codes.slice(0, state.shown);
    var html = "";
    visible.forEach(function (code) {
      var rec = DATA[code];
      html +=
        '<button class="cl-lib is-' + rec.urgency + '" type="button" data-open-code="' + code + '">' +
          "<strong>" + code + "</strong>" +
          '<span class="cl-lib-title">' + escapeHtml(rec.title) + "</span>" +
          '<span class="cl-lib-meta">' +
            '<span class="cl-pill" data-urgency="' + rec.urgency + '">' + URGENCY_LABEL[rec.urgency] + "</span>" +
            '<span class="cl-sys">' + escapeHtml(SYSTEM_LABEL[rec.system] || rec.system) + "</span>" +
          "</span>" +
        "</button>";
    });
    grid.innerHTML = html || "<p class=\"cl-help\">No codes match those filters.</p>";
    if (more) {
      more.hidden = codes.length <= state.shown;
      more.textContent = "Show more codes (" + Math.max(0, codes.length - state.shown) + " left)";
    }
  }

  function showSymptom(id) {
    state.symptom = id;
    var info = SYMPTOMS[id];
    var box = $("cl-symptom-hit");
    if (!info) { box.hidden = true; return; }
    document.querySelectorAll("[data-symptom]").forEach(function (btn) {
      btn.classList.toggle("is-on", btn.getAttribute("data-symptom") === id);
    });
    box.hidden = false;
    box.innerHTML =
      "<p>These codes show up often with <strong>" + escapeHtml(info.label.toLowerCase()) + "</strong>. Tap one to open it.</p>" +
      '<div class="cl-tools">' + info.codes.map(function (code) {
        return '<button class="cl-chip" type="button" data-open-code="' + code + '">' + code + "</button>";
      }).join("") + "</div>" +
      '<a class="cl-safe-link" href="is-it-safe-to-drive.html">Is it safe to drive?</a>';
  }

  function copyLink() {
    var url = shareUrl(state.codes.length ? state.codes : currentInputCodes());
    var note = $("cl-copy-note");
    function done() {
      note.hidden = false;
      note.textContent = "Link copied.";
    }
    var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(url) : (
      navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(url) : Promise.reject(new Error("copy"))
    );
    write.then(done).catch(function () {
      if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(url);
      else window.prompt("Copy this link", url);
    });
  }

  function bootFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get("codes") || params.get("code") || "";
    var codes = parseCodes(raw);
    if (codes.length) runLookup(codes);
  }

  function tidyCodeInput(value) {
    return String(value || "").toUpperCase().replace(/[^A-Z0-9\s,;+/]/g, "").replace(/\s+/g, " ");
  }

  function bind() {
    var form = $("cl-form");
    if (!form || form.getAttribute("data-bound") === "1") return;
    form.setAttribute("data-bound", "1");
    window.__tfaCodeLookupGen = (window.__tfaCodeLookupGen || 0) + 1;
    var gen = window.__tfaCodeLookupGen;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      runLookup(currentInputCodes());
    });
    $("cl-input").addEventListener("input", function () {
      this.value = tidyCodeInput(this.value);
      showSuggest(this.value);
    });
    $("cl-input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        runLookup(currentInputCodes());
      }
    });
    $("cl-clear").addEventListener("click", function () {
      $("cl-input").value = "";
      state.codes = [];
      $("cl-result").hidden = true;
      if ($("cl-price")) $("cl-price").hidden = true;
      $("cl-status").hidden = true;
      hideSuggest();
      setQuery([]);
    });
    var comboToggle = $("cl-combo-toggle");
    if (comboToggle) {
      comboToggle.addEventListener("click", function () {
        var box = $("cl-combos");
        var open = box.hidden;
        box.hidden = !open;
        comboToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    var more = $("cl-more");
    if (more) {
      more.addEventListener("click", function () {
        state.shown += PAGE_SIZE;
        renderLibrary();
      });
    }
    var system = $("cl-system");
    if (system) {
      system.addEventListener("change", function () {
        state.system = system.value || "all";
        state.shown = PAGE_SIZE;
        renderLibrary();
      });
    }
    document.addEventListener("click", function (e) {
      if (gen !== window.__tfaCodeLookupGen) return;
      if (!document.getElementById("cl-form")) return;
      var t = e.target.closest("[data-open-code], [data-pick], [data-combo], [data-copy-link], [data-symptom], [data-urgency-filter], [data-cl-tab], [data-status-tip]");
      if (!t) {
        if (!e.target.closest(".cl-suggest")) hideSuggest();
        return;
      }
      if (t.hasAttribute("data-copy-link")) { copyLink(); return; }
      if (t.hasAttribute("data-cl-tab")) {
        setTab(t.getAttribute("data-cl-tab"));
        return;
      }
      if (t.hasAttribute("data-status-tip")) {
        var moreBox = $("cl-status-more");
        var key = t.getAttribute("data-status-tip");
        var open = t.getAttribute("aria-expanded") !== "true";
        document.querySelectorAll("[data-status-tip]").forEach(function (btn) {
          btn.setAttribute("aria-expanded", "false");
        });
        t.setAttribute("aria-expanded", open ? "true" : "false");
        moreBox.hidden = !open;
        moreBox.textContent = open ? STATUS_TIPS[key] : "";
        return;
      }
      if (t.hasAttribute("data-open-code") || t.hasAttribute("data-pick")) {
        runLookup([t.getAttribute("data-open-code") || t.getAttribute("data-pick")]);
        return;
      }
      if (t.hasAttribute("data-combo")) {
        runLookup(parseCodes(t.getAttribute("data-combo")));
        return;
      }
      if (t.hasAttribute("data-symptom")) {
        showSymptom(t.getAttribute("data-symptom"));
        return;
      }
      if (t.hasAttribute("data-urgency-filter")) {
        state.urgency = t.getAttribute("data-urgency-filter");
        state.shown = PAGE_SIZE;
        document.querySelectorAll("[data-urgency-filter]").forEach(function (btn) {
          btn.classList.toggle("is-on", btn === t);
        });
        renderLibrary();
      }
    });
    var copyBtn = $("cl-copy");
    if (copyBtn) copyBtn.addEventListener("click", copyLink);
    renderLibrary();
    bootFromUrl();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
