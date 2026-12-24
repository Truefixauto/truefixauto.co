(function () {
  var VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
  var DECODE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/";
  var RECALLS_URL = "https://api.nhtsa.gov/recalls/recallsByVehicle";
  var BOOK = "https://booking.tekmetric.com/?shop=3cb3215a-6490-4fc7-a79a-b58e09e67d48";
  var PAGES = {
    oil: "oil-change-colorado-springs.html",
    rotate: "tire-rotation-colorado-springs.html",
    air: "air-filter-colorado-springs.html",
    cabin: "cabin-air-filter-colorado-springs.html",
    brakes: "brake-pads-colorado-springs.html",
    brakeFluid: "brake-fluid-colorado-springs.html",
    coolant: "coolant-colorado-springs.html",
    trans: "transmission-fluid-colorado-springs.html",
    plugs: "spark-plug-replacement-colorado-springs.html",
    serp: "serpentine-belt-colorado-springs.html",
    timing: "timing-belt-replacement-colorado-springs.html",
    diff: "differential-repair-colorado-springs.html",
    battery: "battery-replacement-colorado-springs.html",
    wipers: "windshield-wipers-colorado-springs.html",
    align: "alignment-colorado-springs.html",
    diesel: "diesel/",
    emissions: "emissions-test-colorado-springs.html",
    cooling: "water-pump-colorado-springs.html",
    suspension: "suspension-repair-colorado-springs.html",
    engine: "engine-repair-colorado-springs.html",
    injectors: "injector-services-colorado-springs.html"
  };

  var CATALOG = [
    ["Subaru", "Outback", "SUBARU", "OUTBACK", "awd", "cvt", "gas", { plugs: 60000, beltUntil: 2012 }],
    ["Subaru", "Forester", "SUBARU", "FORESTER", "awd", "cvt", "gas", { plugs: 60000, beltUntil: 2010 }],
    ["Subaru", "Crosstrek", "SUBARU", "CROSSTREK", "awd", "cvt", "gas", { plugs: 60000 }],
    ["Subaru", "Impreza", "SUBARU", "IMPREZA", "awd", "cvt", "gas", { plugs: 60000, beltUntil: 2011 }],
    ["Subaru", "Ascent", "SUBARU", "ASCENT", "awd", "cvt", "gas", { plugs: 60000, turbo: true }],
    ["Toyota", "4Runner", "TOYOTA", "4RUNNER", "4wd", "auto", "gas", { drivePick: true, plugs: 120000, beltUntil: 2002 }],
    ["Toyota", "Tacoma", "TOYOTA", "TACOMA", "4wd", "auto", "gas", { drivePick: true, plugs: 120000 }],
    ["Toyota", "RAV4", "TOYOTA", "RAV4", "awd", "auto", "gas", { drivePick: true, plugs: 120000 }],
    ["Toyota", "Camry", "TOYOTA", "CAMRY", "fwd", "auto", "gas", { plugs: 120000 }],
    ["Toyota", "Corolla", "TOYOTA", "COROLLA", "fwd", "cvt", "gas", { plugs: 120000 }],
    ["Toyota", "Highlander", "TOYOTA", "HIGHLANDER", "awd", "auto", "gas", { drivePick: true, plugs: 120000 }],
    ["Toyota", "Tundra", "TOYOTA", "TUNDRA", "4wd", "auto", "gas", { drivePick: true, plugs: 120000, beltUntil: 2009 }],
    ["Toyota", "Prius", "TOYOTA", "PRIUS", "fwd", "cvt", "hybrid", { plugs: 120000 }],
    ["Honda", "CR-V", "HONDA", "CR-V", "awd", "cvt", "gas", { drivePick: true, plugs: 100000 }],
    ["Honda", "Civic", "HONDA", "CIVIC", "fwd", "cvt", "gas", { plugs: 100000 }],
    ["Honda", "Accord", "HONDA", "ACCORD", "fwd", "cvt", "gas", { plugs: 105000, enginePick: "honda-accord" }],
    ["Honda", "Pilot", "HONDA", "PILOT", "awd", "auto", "gas", { drivePick: true, plugs: 105000, belt: true }],
    ["Honda", "Odyssey", "HONDA", "ODYSSEY", "fwd", "auto", "gas", { plugs: 105000, belt: true }],
    ["Honda", "HR-V", "HONDA", "HR-V", "awd", "cvt", "gas", { drivePick: true, plugs: 100000 }],
    ["Ford", "F-150", "FORD", "F-150", "4wd", "auto", "gas", { drivePick: true, dieselOk: true, plugs: 100000, turbo: true }],
    ["Ford", "Escape", "FORD", "ESCAPE", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Ford", "Explorer", "FORD", "EXPLORER", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Ford", "Bronco", "FORD", "BRONCO", "4wd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Ford", "Edge", "FORD", "EDGE", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Ford", "Ranger", "FORD", "RANGER", "4wd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Ford", "F-250", "FORD", "F-250", "4wd", "auto", "diesel", { drivePick: true, dieselOk: true }],
    ["Chevrolet", "Silverado 1500", "CHEVROLET", "SILVERADO 1500", "4wd", "auto", "gas", { drivePick: true, dieselOk: true, plugs: 100000 }],
    ["Chevrolet", "Equinox", "CHEVROLET", "EQUINOX", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Chevrolet", "Tahoe", "CHEVROLET", "TAHOE", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Chevrolet", "Traverse", "CHEVROLET", "TRAVERSE", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Chevrolet", "Colorado", "CHEVROLET", "COLORADO", "4wd", "auto", "gas", { drivePick: true, dieselOk: true, plugs: 100000 }],
    ["Chevrolet", "Malibu", "CHEVROLET", "MALIBU", "fwd", "auto", "gas", { plugs: 100000, turbo: true }],
    ["GMC", "Sierra 1500", "GMC", "SIERRA 1500", "4wd", "auto", "gas", { drivePick: true, dieselOk: true, plugs: 100000 }],
    ["GMC", "Acadia", "GMC", "ACADIA", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["GMC", "Yukon", "GMC", "YUKON", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Ram", "1500", "RAM", "1500", "4wd", "auto", "gas", { drivePick: true, dieselOk: true, plugs: 100000 }],
    ["Ram", "2500", "RAM", "2500", "4wd", "auto", "diesel", { drivePick: true, dieselOk: true }],
    ["Jeep", "Wrangler", "JEEP", "WRANGLER", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Jeep", "Grand Cherokee", "JEEP", "GRAND CHEROKEE", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Jeep", "Cherokee", "JEEP", "CHEROKEE", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Jeep", "Gladiator", "JEEP", "GLADIATOR", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Mazda", "CX-5", "MAZDA", "CX-5", "awd", "auto", "gas", { drivePick: true, plugs: 75000 }],
    ["Mazda", "CX-30", "MAZDA", "CX-30", "awd", "auto", "gas", { drivePick: true, plugs: 75000 }],
    ["Mazda", "Mazda3", "MAZDA", "MAZDA3", "fwd", "auto", "gas", { plugs: 75000 }],
    ["Nissan", "Rogue", "NISSAN", "ROGUE", "awd", "cvt", "gas", { drivePick: true, plugs: 105000 }],
    ["Nissan", "Altima", "NISSAN", "ALTIMA", "fwd", "cvt", "gas", { plugs: 105000 }],
    ["Nissan", "Frontier", "NISSAN", "FRONTIER", "4wd", "auto", "gas", { drivePick: true, plugs: 105000 }],
    ["Nissan", "Pathfinder", "NISSAN", "PATHFINDER", "awd", "cvt", "gas", { drivePick: true, plugs: 105000 }],
    ["Hyundai", "Tucson", "HYUNDAI", "TUCSON", "awd", "auto", "gas", { drivePick: true, plugs: 97500, turbo: true }],
    ["Hyundai", "Santa Fe", "HYUNDAI", "SANTA FE", "awd", "auto", "gas", { drivePick: true, plugs: 97500 }],
    ["Hyundai", "Elantra", "HYUNDAI", "ELANTRA", "fwd", "cvt", "gas", { plugs: 97500 }],
    ["Kia", "Telluride", "KIA", "TELLURIDE", "awd", "auto", "gas", { drivePick: true, plugs: 97500 }],
    ["Kia", "Sportage", "KIA", "SPORTAGE", "awd", "auto", "gas", { drivePick: true, plugs: 97500, turbo: true }],
    ["Kia", "Sorento", "KIA", "SORENTO", "awd", "auto", "gas", { drivePick: true, plugs: 97500 }],
    ["Volkswagen", "Tiguan", "VOLKSWAGEN", "TIGUAN", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Volkswagen", "Jetta", "VOLKSWAGEN", "JETTA", "fwd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Volkswagen", "Atlas", "VOLKSWAGEN", "ATLAS", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Audi", "Q5", "AUDI", "Q5", "awd", "auto", "gas", { plugs: 55000, turbo: true, euro: true }],
    ["Audi", "A4", "AUDI", "A4", "awd", "auto", "gas", { plugs: 55000, turbo: true, euro: true }],
    ["BMW", "X3", "BMW", "X3", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["BMW", "X5", "BMW", "X5", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["BMW", "3 Series", "BMW", "3 SERIES", "rwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Mercedes-Benz", "GLC", "MERCEDES-BENZ", "GLC", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Mercedes-Benz", "GLE", "MERCEDES-BENZ", "GLE", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Mercedes-Benz", "C-Class", "MERCEDES-BENZ", "C-CLASS", "rwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }]
  ];

  var MAKE_SPEC = {
    Mazda: {
      oil: "Full synthetic 0W-20 on most non-turbo Skyactiv engines (turbo trims may use 5W-30 — verified by VIN).",
      oilMi: 7500, oilSevere: 5000,
      trans: "Mazda FZ fluid — replace ~60k under mountain/severe service.",
      transMi: 60000,
      coolant: "Mazda FL22 (green) coolant. First at 120,000 mi, then every 60,000 mi.",
      coolFirst: 120000, coolThen: 60000,
      plugs: "Iridium spark plugs around 75,000 mi on most non-turbo models (sooner on turbo trims).",
      diff: "Mazda AWD rear differential / PTU gear oil, verified by VIN."
    },
    Subaru: {
      oil: "Full synthetic 0W-20 on most Subaru Boxer engines (some turbo or older trims differ — verified by VIN).",
      oilMi: 6000, oilSevere: 3750,
      trans: "Subaru Lineartronic CVT fluid.",
      transMi: 30000,
      coolant: "Subaru Super Coolant (blue). First at 137,500 mi, then every 75,000 mi.",
      coolFirst: 137500, coolThen: 75000,
      plugs: "Iridium spark plugs around 60,000 mi on most Subaru models (confirm by VIN).",
      diff: "Subaru front and rear differential gear oil."
    },
    Toyota: {
      oil: "Full synthetic 0W-20 on most late Toyota gas engines (some trucks and older trims differ — verified by VIN).",
      oilMi: 10000, oilSevere: 5000,
      trans: "Toyota WS automatic transmission fluid.",
      cvt: "Toyota CVT / hybrid transaxle fluid.",
      transMi: 60000,
      coolant: "Toyota Super Long Life Coolant (pink). First at 100,000 mi, then every 50,000 mi.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Iridium spark plugs around 120,000 mi on most Toyota models (sooner on some turbo or older engines).",
      diff: "Toyota hypoid gear oil for differentials and transfer units."
    },
    Honda: {
      oil: "Full synthetic 0W-20 on most late Honda gas engines (some turbo or older trims differ — verified by VIN).",
      oilMi: 7500, oilSevere: 5000,
      trans: "Honda ATF DW-1.",
      cvt: "Honda HCF-2 CVT fluid.",
      transMi: 30000,
      coolant: "Honda Type 2 coolant (blue). First at 120,000 mi, then every 60,000 mi.",
      coolFirst: 120000, coolThen: 60000,
      plugs: "Iridium spark plugs around 100,000–105,000 mi on most Honda models (confirm by VIN).",
      diff: "Honda AWD rear differential / transfer unit fluid, verified by VIN."
    },
    Ford: {
      oil: "Full synthetic 5W-30 on most EcoBoost engines; 5W-20 on some older or non-turbo gas engines — verified by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Ford Mercon ULV or Mercon LV, depending on the transmission.",
      transMi: 60000,
      coolant: "Motorcraft Orange or Yellow coolant, per the under-hood cap.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most late Ford gas engines (sooner on some turbo trims).",
      diff: "Ford hypoid gear oil for axles, PTU, and transfer case."
    },
    Chevrolet: {
      oil: "dexos full synthetic 0W-20 on most late Chevy gas engines (some turbo or truck trims differ — verified by VIN).",
      oilMi: 7500, oilSevere: 5000,
      trans: "DEXRON HP or DEXRON VI, depending on the transmission.",
      transMi: 45000,
      coolant: "DEX-COOL (orange).",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most GM gas engines (confirm by VIN).",
      diff: "GM hypoid gear oil for axles, PTU, and transfer case."
    },
    GMC: {
      oil: "dexos full synthetic 0W-20 on most late GMC gas engines (some turbo or truck trims differ — verified by VIN).",
      oilMi: 7500, oilSevere: 5000,
      trans: "DEXRON HP or DEXRON VI, depending on the transmission.",
      transMi: 45000,
      coolant: "DEX-COOL (orange).",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most GM gas engines (confirm by VIN).",
      diff: "GM hypoid gear oil for axles, PTU, and transfer case."
    },
    Ram: {
      oil: "Full synthetic 0W-20 or 5W-20 on most gas Rams; 5W-40 on many Cummins diesels — verified by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Mopar ATF+4 or the specified 8-speed fluid.",
      transMi: 60000,
      coolant: "Mopar OAT coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most gas Rams (confirm by VIN).",
      diff: "Mopar hypoid gear oil for axles and transfer case."
    },
    Jeep: {
      oil: "Full synthetic 0W-20 on most late Jeep gas engines (some turbo or older trims differ — verified by VIN).",
      oilMi: 10000, oilSevere: 5000,
      trans: "Mopar ATF or the specified 8/9-speed fluid.",
      transMi: 60000,
      coolant: "Mopar OAT coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most Jeep models (confirm by VIN).",
      diff: "Mopar hypoid gear oil for axles and transfer case."
    },
    Nissan: {
      oil: "Full synthetic 0W-20 on most late Nissan gas engines (some turbo or older trims differ — verified by VIN).",
      oilMi: 7500, oilSevere: 5000,
      trans: "Nissan Matic S or Matic K automatic fluid.",
      cvt: "Nissan NS-3 CVT fluid.",
      transMi: 30000,
      coolant: "Nissan blue long-life coolant.",
      coolFirst: 105000, coolThen: 75000,
      plugs: "Iridium spark plugs around 105,000 mi on most Nissan models (confirm by VIN).",
      diff: "Nissan gear oil for the rear differential / transfer unit."
    },
    Hyundai: {
      oil: "Full synthetic 0W-20 or 5W-30, per the oil cap. Turbo and non-turbo trims can differ — verified by VIN.",
      oilMi: 7500, oilSevere: 5000,
      trans: "Hyundai SP-IV automatic fluid.",
      cvt: "Hyundai CVT fluid.",
      transMi: 60000,
      coolant: "Hyundai long-life coolant.",
      coolFirst: 120000, coolThen: 30000,
      plugs: "Iridium spark plugs around 97,500 mi on most Hyundai models (sooner on some turbo trims).",
      diff: "Hyundai gear oil for the rear differential / transfer unit."
    },
    Kia: {
      oil: "Full synthetic 0W-20 or 5W-30, per the oil cap. Turbo and non-turbo trims can differ — verified by VIN.",
      oilMi: 7500, oilSevere: 5000,
      trans: "Kia SP-IV automatic fluid.",
      transMi: 60000,
      coolant: "Kia long-life coolant.",
      coolFirst: 120000, coolThen: 30000,
      plugs: "Iridium spark plugs around 97,500 mi on most Kia models (sooner on some turbo trims).",
      diff: "Kia gear oil for the rear differential / transfer unit."
    },
    Volkswagen: {
      oil: "VW 508 00 / 509 00 0W-20 or the viscosity on the oil cap. Turbo and non-turbo trims can differ — verified by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "VW automatic or DSG fluid, per the transmission code.",
      transMi: 40000,
      coolant: "VW G13 coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plugs around 60,000 mi on most turbo VW engines (confirm by VIN).",
      diff: "VW gear oil for the rear differential / transfer unit."
    },
    Audi: {
      oil: "Audi / VW 508 00 0W-20 or the viscosity on the oil cap. Turbo trims can differ — verified by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Audi automatic or S tronic fluid, per the transmission code.",
      transMi: 40000,
      coolant: "Audi G13 coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plugs around 55,000 mi on most turbo Audi engines (confirm by VIN).",
      diff: "Audi gear oil for the rear differential / transfer unit."
    },
    BMW: {
      oil: "BMW Longlife-01 or Longlife-17 FE, per the oil cap. Engine trims can differ — verified by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "BMW automatic transmission fluid.",
      transMi: 50000,
      coolant: "BMW coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plugs around 60,000 mi on most turbo BMW engines (confirm by VIN).",
      diff: "BMW gear oil for the rear differential / transfer unit."
    },
    "Mercedes-Benz": {
      oil: "Mercedes 229.5 / 229.51 or 229.71, per the oil cap. Engine trims can differ — verified by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Mercedes automatic transmission fluid.",
      transMi: 60000,
      coolant: "Mercedes coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plugs around 60,000 mi on most turbo Mercedes engines (confirm by VIN).",
      diff: "Mercedes gear oil for the rear differential / transfer unit."
    }
  };

  var yearSel = document.getElementById("wd-year");
  var makeSel = document.getElementById("wd-make");
  var modelSel = document.getElementById("wd-model");
  var milesInput = document.getElementById("wd-miles");
  var extra = document.getElementById("wd-extra");
  var engineWrap = document.getElementById("wd-engine-wrap");
  var engineSel = document.getElementById("wd-engine");
  var fuelWrap = document.getElementById("wd-fuel-wrap");
  var fuelSel = document.getElementById("wd-fuel");
  var driveWrap = document.getElementById("wd-drive-wrap");
  var driveSel = document.getElementById("wd-drive");
  var ymmForm = document.getElementById("wd-panel-ymm");
  var vinForm = document.getElementById("wd-panel-vin");
  var vinInput = document.getElementById("wd-vin");
  var vinMiles = document.getElementById("wd-vin-miles");
  var tabYmm = document.getElementById("wd-tab-ymm");
  var tabVin = document.getElementById("wd-tab-vin");
  var statusEl = document.getElementById("wd-status");
  var results = document.getElementById("wd-results");
  var empty = document.getElementById("wd-empty");
  var evBox = document.getElementById("wd-ev");
  var vehicleName = document.getElementById("wd-vehicle-name");
  var countEl = document.getElementById("wd-count");
  var copyFullBtn = document.getElementById("wd-copy-full");
  var printBtn = document.getElementById("wd-print");
  var scheduleBtn = document.getElementById("wd-schedule");
  var funnelStatus = document.getElementById("wd-funnel-status");
  var copyStatus = document.getElementById("wd-copy-status");
  var rowsEl = document.getElementById("wd-rows");
  var roadEl = document.getElementById("wd-road");
  var recallPill = document.getElementById("wd-recall-pill");
  var chips = document.querySelectorAll(".wd-chip");
  var chipsWrap = document.getElementById("wd-chips");
  var views = document.querySelectorAll(".wd-view");
  var exampleBtn = document.getElementById("wd-example");
  var exampleEmptyBtn = document.getElementById("wd-example-empty");
  var clearExampleBtn = document.getElementById("wd-clear-example");
  var driveNormal = document.getElementById("wd-drive-normal");
  var driveSevere = document.getElementById("wd-drive-severe");
  var notOn = document.getElementById("wd-not-on");
  var notOnList = document.getElementById("wd-not-on-list");
  var EXAMPLE = { make: "Subaru", model: "Outback", year: "2018", miles: "60000" };

  var state = {
    vehicle: null,
    miles: 0,
    chips: { mountain: false, short: false, tow: false, dust: false },
    done: {},
    items: [],
    view: "all",
    example: false
  };

  function setStatus(msg, kind) {
    statusEl.textContent = msg || "";
    statusEl.className = "wd-status" + (kind ? " is-" + kind : "");
    statusEl.hidden = !msg;
  }

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
  }

  function titleCase(value) {
    return String(value || "").toLowerCase().replace(/\b([a-z0-9])/g, function (m) {
      return m.toUpperCase();
    }).replace(/\bBmw\b/g, "BMW").replace(/\bGmc\b/g, "GMC");
  }

  function fetchJson(url, allowEmpty) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: { Accept: "application/json" } })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok && !(allowEmpty && data && (data.Count === 0 || (data.results && !data.results.length)))) {
            throw new Error("bad status");
          }
          return data;
        });
      })
      .finally(function () { clearTimeout(timer); });
  }

  function makes() {
    var seen = {};
    var out = [];
    CATALOG.forEach(function (row) {
      if (!seen[row[0]]) { seen[row[0]] = true; out.push(row[0]); }
    });
    return out;
  }

  function modelsFor(make) {
    return CATALOG.filter(function (row) { return row[0] === make; }).map(function (row) { return row[1]; });
  }

  function findCatalog(make, model) {
    var mk = String(make || "").toLowerCase();
    var md = String(model || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    for (var i = 0; i < CATALOG.length; i++) {
      var row = CATALOG[i];
      var rowMake = row[0].toLowerCase();
      var rowModel = row[1].toLowerCase().replace(/[^a-z0-9]+/g, "");
      var nhtsaModel = row[3].toLowerCase().replace(/[^a-z0-9]+/g, "");
      if (rowMake === mk && (rowModel === md || nhtsaModel === md || md.indexOf(rowModel) === 0 || rowModel.indexOf(md) === 0)) return row;
    }
    return null;
  }

  function fillSelect(sel, values, placeholder) {
    sel.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    sel.appendChild(first);
    values.forEach(function (value) {
      var opt = document.createElement("option");
      opt.value = value;
      opt.textContent = value;
      sel.appendChild(opt);
    });
  }

  function fillYears() {
    yearSel.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = "Year";
    yearSel.appendChild(first);
    for (var y = 2027; y >= 1998; y--) {
      var opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      yearSel.appendChild(opt);
    }
  }

  function updateExtras() {
    var row = findCatalog(makeSel.value, modelSel.value);
    var extras = row ? row[7] || {} : {};
    engineWrap.hidden = extras.enginePick !== "honda-accord";
    fuelWrap.hidden = !extras.dieselOk;
    driveWrap.hidden = !extras.drivePick;
    extra.hidden = engineWrap.hidden && fuelWrap.hidden && driveWrap.hidden;
    if (!engineWrap.hidden) {
      fillSelect(engineSel, ["4-cylinder", "V6"], "Engine");
      engineSel.value = "4-cylinder";
    }
    if (!fuelWrap.hidden) fuelSel.value = row[6] === "diesel" ? "diesel" : "gas";
    if (!driveWrap.hidden) driveSel.value = row[4] === "fwd" || row[4] === "rwd" ? "2wd" : "4wd";
  }

  function specFor(vehicle) {
    return MAKE_SPEC[vehicle.make] || {
      oil: "Full synthetic oil matched to the oil-cap viscosity.",
      oilMi: 7500, oilSevere: 5000,
      trans: vehicle.trans === "cvt" ? "OEM CVT fluid." : "OEM automatic transmission fluid.",
      transMi: vehicle.trans === "cvt" ? 30000 : 60000,
      coolant: "OEM long-life coolant.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Iridium spark plugs at the factory interval.",
      diff: "OEM differential gear oil."
    };
  }

  function severeOn() {
    return state.chips.mountain || state.chips.short || state.chips.tow || state.chips.dust;
  }

  function syncDriveUi() {
    var severe = severeOn();
    if (driveNormal) {
      driveNormal.classList.toggle("is-on", !severe);
      driveNormal.setAttribute("aria-pressed", severe ? "false" : "true");
    }
    if (driveSevere) {
      driveSevere.classList.toggle("is-on", severe);
      driveSevere.setAttribute("aria-pressed", severe ? "true" : "false");
    }
    if (chipsWrap) chipsWrap.hidden = !severe;
    chips.forEach(function (chip) {
      var key = chip.getAttribute("data-chip");
      chip.setAttribute("aria-pressed", state.chips[key] ? "true" : "false");
    });
  }

  function setDriveMode(severe) {
    state.chips.mountain = !!severe;
    state.chips.short = !!severe;
    state.chips.tow = !!severe;
    state.chips.dust = !!severe;
    syncDriveUi();
    if (state.vehicle) renderPlan();
  }

  function catalogKnown(vehicle) {
    return !!findCatalog(vehicle.make, vehicle.model);
  }

  function notOnThisCar(vehicle) {
    var items = [];
    if (catalogKnown(vehicle) && !usesTimingBelt(vehicle)) {
      items.push({
        name: "Timing belt",
        why: "This engine uses a timing chain, so there's no scheduled timing belt replacement."
      });
    }
    if (vehicle.fuel === "diesel") {
      items.push({ name: "Spark plugs", why: "Diesel engine, so there is no spark plug interval." });
    } else if (vehicle.fuel === "hybrid") {
      items.push({ name: "Diesel fuel filter / DEF", why: "Hybrid engine." });
    } else {
      items.push({ name: "Diesel fuel filter / DEF", why: "Gas engine." });
    }
    if (!isAwdFamily(vehicle.drive)) {
      items.push({ name: "AWD/4WD differential fluid", why: "Not applicable on 2WD models." });
      if (items.length < 3) {
        items.push({ name: "Transfer case fluid", why: "Not applicable on 2WD models." });
      }
    }
    return items.slice(0, 3);
  }

  function renderNotOn() {
    if (!notOn || !notOnList) return;
    notOnList.innerHTML = "";
    if (!state.vehicle) {
      notOn.hidden = true;
      return;
    }
    var items = notOnThisCar(state.vehicle);
    if (!items.length) {
      notOn.hidden = true;
      return;
    }
    items.forEach(function (item) {
      var li = document.createElement("li");
      var strong = document.createElement("strong");
      strong.textContent = item.name;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(" — " + item.why));
      notOnList.appendChild(li);
    });
    notOn.hidden = false;
  }

  function isFullEv(row) {
    var fuel = String(row.FuelTypePrimary || "").toLowerCase();
    var fuel2 = String(row.FuelTypeSecondary || "").toLowerCase();
    var elec = String(row.ElectrificationLevel || "").toLowerCase();
    if (/phev|hev|hybrid|mild/.test(elec) || /hybrid/.test(fuel) || /hybrid/.test(fuel2)) return false;
    if (/bev|battery electric|\belectric\b/.test(elec) && !/hybrid/.test(elec)) return true;
    if (fuel === "electric" && (!fuel2 || fuel2 === "electric" || /not applicable|inapplicable/.test(fuel2))) return true;
    return false;
  }

  function driveFromDecode(row, fallback) {
    var drive = String(row.DriveType || "").toLowerCase();
    if (/4wd|4x4|4-wheel|four/.test(drive)) return "4wd";
    if (/awd|all-wheel|all wheel/.test(drive)) return "awd";
    if (/fwd|front/.test(drive)) return "fwd";
    if (/rwd|rear/.test(drive)) return "rwd";
    return fallback || "fwd";
  }

  function transFromDecode(row, fallback) {
    var style = String(row.TransmissionStyle || "").toLowerCase();
    if (/cvt|continuously/.test(style)) return "cvt";
    if (/manual/.test(style)) return "manual";
    return fallback || "auto";
  }

  function fuelFromDecode(row, fallback) {
    var fuel = String(row.FuelTypePrimary || "").toLowerCase();
    var elec = String(row.ElectrificationLevel || "").toLowerCase();
    if (/diesel/.test(fuel)) return "diesel";
    if (/hybrid/.test(fuel) || /hev|hybrid/.test(elec)) return "hybrid";
    return fallback || "gas";
  }

  function usesTimingBelt(vehicle) {
    var extras = vehicle.extras || {};
    if (extras.belt) return true;
    if (extras.enginePick === "honda-accord" && vehicle.engine === "V6") return true;
    if (extras.beltUntil && vehicle.year <= extras.beltUntil) return true;
    var make = String(vehicle.make || "").toLowerCase();
    var model = String(vehicle.model || "").toLowerCase();
    var cyl = Number(vehicle.cylinders || 0);
    if (make === "honda" && /pilot|odyssey|ridgeline/.test(model)) return true;
    if (make === "honda" && model.indexOf("accord") >= 0 && cyl >= 6) return true;
    if (make === "subaru" && vehicle.year && vehicle.year <= 2011 && /outback|forester|impreza|legacy/.test(model)) return true;
    return false;
  }

  function isAwdFamily(drive) { return drive === "awd" || drive === "4wd"; }

  function hasTransferCase(vehicle) {
    if (vehicle.drive === "4wd") return true;
    var model = String(vehicle.model || "").toLowerCase();
    return /4runner|tacoma|tundra|wrangler|gladiator|bronco|silverado|sierra|f-150|f-250|1500|2500|tahoe|yukon|colorado|frontier/.test(model) && isAwdFamily(vehicle.drive);
  }

  function fmt(n) { return Number(n).toLocaleString(); }

  function nextMileage(miles, interval, first, then) {
    if (first) {
      if (miles < first) return first;
      var step = then || interval;
      var past = miles - first;
      var rem = past % step;
      if (miles > 0 && (miles === first || rem === 0 || rem <= 1000)) return miles - (miles === first ? 0 : rem);
      return miles + (step - rem);
    }
    var rem2 = miles % interval;
    if (miles > 0 && (rem2 === 0 || rem2 <= 1000)) return miles - rem2;
    return miles + (interval - rem2);
  }

  function statusFor(miles, next, interval) {
    var toGo = next - miles;
    if (toGo <= 1000) return "now";
    if (toGo <= Math.max(5000, Math.round((interval || 30000) * 0.25))) return "soon";
    return "ok";
  }

  function firstThenNext(miles, first, then) {
    if (miles < first) return first;
    var last = first + Math.floor((miles - first) / then) * then;
    if (miles - last <= 15000) return last;
    return last + then;
  }

  function firstThenStatus(miles, next, then) {
    if (next <= miles) return "now";
    if (next - miles <= 10000) return "soon";
    return statusFor(miles, next, then);
  }

  function mathLine(item, miles) {
    if (item.kind === "time") return item.timeLabel;
    if (item.first) {
      var next = item.next;
      var toGo = Math.max(0, next - miles);
      var head = "First " + fmt(item.first) + " mi, then every " + fmt(item.then) + " mi";
      if (item.status === "now") return head + " · Due now · " + fmt(next) + " mi milestone";
      return head + " · Next at " + fmt(next) + " mi · " + fmt(toGo) + " mi to go";
    }
    var line = "Every " + fmt(item.interval) + " mi";
    if (item.status === "now") return line + " · Due now · " + fmt(item.next) + " mi service";
    if (item.status === "soon") return line + " · Due in about " + fmt(item.next - miles) + " mi (at " + fmt(item.next) + " mi)";
    return line + " · Next at " + fmt(item.next) + " mi · " + fmt(item.next - miles) + " mi to go";
  }

  function addItem(list, spec) { list.push(spec); }

  function buildItems(vehicle, miles) {
    var spec = specFor(vehicle);
    var extras = vehicle.extras || {};
    var items = [];
    var oilBase = spec.oilMi;
    var oilInt = severeOn() ? spec.oilSevere : oilBase;
    var oilNext = nextMileage(miles, oilInt);
    addItem(items, {
      id: "oil", name: "Engine oil and filter", kind: "mile", interval: oilInt, next: oilNext,
      status: statusFor(miles, oilNext, oilInt), moved: severeOn() && oilInt < oilBase,
      priority: "repair", spec: vehicle.fuel === "diesel" ? "Diesel oil matched to the oil-cap viscosity. Severe Colorado miles shorten the interval." : spec.oil,
      href: PAGES.oil
    });
    var rotInt = severeOn() ? 5000 : 7500;
    var rotNext = nextMileage(miles, rotInt);
    addItem(items, {
      id: "rotate", name: "Tire rotation", kind: "mile", interval: rotInt, next: rotNext,
      status: statusFor(miles, rotNext, rotInt), moved: rotInt < 7500,
      priority: "routine", spec: "Rotate with the oil service so wear stays even on Colorado roads.",
      href: PAGES.rotate
    });
    var airInt = state.chips.dust ? 15000 : 30000;
    var airNext = nextMileage(miles, airInt);
    addItem(items, {
      id: "air", name: "Engine air filter", kind: "mile", interval: airInt, next: airNext,
      status: statusFor(miles, airNext, airInt), moved: airInt < 30000,
      priority: "routine", spec: "Dusty or gravel roads load the filter sooner.",
      href: PAGES.air
    });
    var cabInt = state.chips.dust ? 10000 : 20000;
    var cabNext = nextMileage(miles, cabInt);
    addItem(items, {
      id: "cabin", name: "Cabin air filter", kind: "mile", interval: cabInt, next: cabNext,
      status: statusFor(miles, cabNext, cabInt), moved: cabInt < 20000,
      priority: "routine", spec: "Pollen and road dust fill the cabin filter.",
      href: PAGES.cabin
    });
    var brInt = (state.chips.mountain || state.chips.tow) ? 7500 : 15000;
    var brNext = nextMileage(miles, brInt);
    addItem(items, {
      id: "brakes", name: "Brake inspection", kind: "mile", interval: brInt, next: brNext,
      status: statusFor(miles, brNext, brInt), moved: brInt < 15000,
      priority: "safety", spec: "Pads and rotors wear faster on grades and with a load.",
      href: PAGES.brakes
    });
    var bfInt = (state.chips.mountain || state.chips.tow) ? 20000 : 30000;
    var bfNext = nextMileage(miles, bfInt);
    addItem(items, {
      id: "brakeFluid", name: "Brake fluid", kind: "mile", interval: bfInt, next: bfNext,
      status: statusFor(miles, bfNext, bfInt), moved: bfInt < 30000,
      priority: "safety", spec: "Moisture in the fluid lowers the boiling point on long descents.",
      href: PAGES.brakeFluid
    });
    var coolNext = nextMileage(miles, spec.coolThen, spec.coolFirst, spec.coolThen);
    addItem(items, {
      id: "coolant", name: "Coolant service", kind: "mile", first: spec.coolFirst, then: spec.coolThen,
      interval: spec.coolThen, next: coolNext, status: statusFor(miles, coolNext, spec.coolThen),
      moved: false, priority: "repair", spec: spec.coolant, href: PAGES.coolant
    });
    var transInt = spec.transMi;
    if (state.chips.mountain || state.chips.tow) transInt = Math.min(transInt, vehicle.make === "Mazda" ? 60000 : Math.round(transInt * 0.75));
    var transNext = nextMileage(miles, transInt);
    addItem(items, {
      id: "trans", name: vehicle.trans === "cvt" ? "CVT fluid" : "Transmission fluid",
      kind: "mile", interval: transInt, next: transNext, status: statusFor(miles, transNext, transInt),
      moved: transInt < spec.transMi, priority: "repair",
      spec: vehicle.trans === "cvt" ? (spec.cvt || spec.trans) : spec.trans, href: PAGES.trans
    });
    if (vehicle.fuel !== "diesel") {
      var plugInt = extras.plugs || (vehicle.make === "Subaru" ? 60000 : 100000);
      var plugNext = nextMileage(miles, plugInt);
      addItem(items, {
        id: "plugs", name: "Spark plugs", kind: "mile", interval: plugInt, next: plugNext,
        status: statusFor(miles, plugNext, plugInt), moved: false, priority: "repair",
        spec: spec.plugs, href: PAGES.plugs
      });
    }
    var serpNext = firstThenNext(miles, 100000, 60000);
    addItem(items, {
      id: "serp", name: "Serpentine belt, tensioner and pulleys", kind: "mile",
      first: 100000, then: 60000, interval: 60000, next: serpNext,
      status: firstThenStatus(miles, serpNext, 60000), moved: false, priority: "repair",
      spec: "Inspect at 60,000 mi. Replace the belt, tensioner, and pulleys around 90,000–100,000 mi.",
      href: PAGES.serp
    });
    if (usesTimingBelt(vehicle)) {
      var beltNext = firstThenNext(miles, 105000, 105000);
      addItem(items, {
        id: "timing", name: "Timing belt replacement", kind: "mile",
        first: 105000, then: 105000, interval: 105000, next: beltNext,
        status: firstThenStatus(miles, beltNext, 105000), moved: false, priority: "repair",
        spec: "This engine uses a timing belt. Replace it around 90,000–105,000 mi before it can snap and bend valves.",
        href: PAGES.timing
      });
    } else {
      var chainNext = firstThenNext(miles, 120000, 30000);
      addItem(items, {
        id: "chain", name: "Timing chain, guides and tensioner check", kind: "mile",
        first: 120000, then: 30000, interval: 30000, next: chainNext,
        status: firstThenStatus(miles, chainNext, 30000), moved: false, priority: "repair",
        spec: "Check cold-start rattle, VVT and oil-control health, and front-cover seepage. Exact belt vs. chain configuration is verified by VIN.",
        href: PAGES.engine
      });
    }
    var coolInspectNext = firstThenNext(miles, 100000, 30000);
    addItem(items, {
      id: "coolInspect", name: "Radiator hoses, water pump and thermostat inspection", kind: "mile",
      first: 100000, then: 30000, interval: 30000, next: coolInspectNext,
      status: firstThenStatus(miles, coolInspectNext, 30000), moved: false, priority: "repair",
      spec: "At 100,000 mi and up, check hose swelling, pump seepage, and a sticking thermostat before a roadside overheat.",
      href: PAGES.cooling
    });
    var suspNext = firstThenNext(miles, 100000, 30000);
    addItem(items, {
      id: "suspension", name: "Suspension, steering and wheel bearing inspection", kind: "mile",
      first: 100000, then: 30000, interval: 30000, next: suspNext,
      status: firstThenStatus(miles, suspNext, 30000), moved: false, priority: "safety",
      spec: "Colorado potholes and mountain miles wear struts, shocks, ball joints, control-arm bushings, and tie rods.",
      href: PAGES.suspension
    });
    if (vehicle.fuel !== "diesel") {
      var fuelNext = firstThenNext(miles, 100000, 30000);
      addItem(items, {
        id: "fuel", name: "Fuel injection, throttle body and PCV check", kind: "mile",
        first: 100000, then: 30000, interval: 30000, next: fuelNext,
        status: firstThenStatus(miles, fuelNext, 30000), moved: false, priority: "repair",
        spec: "Carboned injectors, a dirty throttle body, or a stuck PCV valve show up as rough idle and oil use after 90,000–100,000 mi.",
        href: PAGES.injectors
      });
    }
    if (isAwdFamily(vehicle.drive)) {
      var diffInt = (state.chips.tow || state.chips.mountain) ? 30000 : 30000;
      var diffNext = nextMileage(miles, diffInt);
      addItem(items, {
        id: "diff", name: "Differential & transfer unit fluid", kind: "mile", interval: diffInt, next: diffNext,
        status: statusFor(miles, diffNext, diffInt), moved: false, priority: "repair",
        spec: spec.diff, href: PAGES.diff
      });
    }
    if (hasTransferCase(vehicle)) {
      var tcNext = nextMileage(miles, 30000);
      addItem(items, {
        id: "tcase", name: "Transfer case fluid", kind: "mile", interval: 30000, next: tcNext,
        status: statusFor(miles, tcNext, 30000), moved: false, priority: "repair",
        spec: "The transfer case splits power to both axles and needs fresh fluid.", href: PAGES.diff
      });
    }
    if (vehicle.fuel === "diesel") {
      var ffInt = state.chips.dust ? 10000 : 15000;
      var ffNext = nextMileage(miles, ffInt);
      addItem(items, {
        id: "fuelFilter", name: "Diesel fuel filter", kind: "mile", interval: ffInt, next: ffNext,
        status: statusFor(miles, ffNext, ffInt), moved: ffInt < 15000, priority: "repair",
        spec: "Water and dirt in diesel fuel can damage the injection pump.", href: PAGES.diesel
      });
    }
    addItem(items, {
      id: "battery", name: "Battery and charging test", kind: "time", status: "time",
      timeLabel: "Every 6–12 months", moved: !!state.chips.short, priority: "safety",
      spec: "Colorado cold starts expose a weak battery first.", href: PAGES.battery
    });
    addItem(items, {
      id: "wipers", name: "Wiper blades", kind: "time", status: "time",
      timeLabel: "Every 6–12 months", moved: false, priority: "safety",
      spec: "Streaked blades hide ice, wildlife, and brake lights.", href: PAGES.wipers
    });
    addItem(items, {
      id: "winter", name: "Pre-winter & antifreeze / battery check", kind: "time", status: "time",
      timeLabel: "Every 12 months, before freeze season", moved: false, priority: "safety",
      spec: "Colorado Springs does not require annual gas emissions testing. Check freeze protection, battery cold-cranking amps, and heater/defrost readiness.",
      href: PAGES.battery
    });
    var alignInt = state.chips.dust ? 10000 : 15000;
    var alignNext = nextMileage(miles, alignInt);
    addItem(items, {
      id: "align", name: "Alignment check", kind: "mile", interval: alignInt, next: alignNext,
      status: statusFor(miles, alignNext, alignInt), moved: alignInt < 15000, priority: "routine",
      spec: "Potholes and gravel pull the wheels out of true.", href: PAGES.align
    });
    return items;
  }

  function remainingCount() {
    return state.items.filter(function (item) {
      return !state.done[item.id] && (item.status === "now" || item.status === "soon");
    }).length;
  }

  function statusRank(status) {
    if (status === "now") return 0;
    if (status === "soon") return 1;
    if (status === "time") return 2;
    return 3;
  }

  function priorityRank(priority) {
    if (priority === "safety") return 0;
    if (priority === "repair") return 1;
    return 2;
  }

  function sortItems(items) {
    return items.slice().sort(function (a, b) {
      var statusDiff = statusRank(a.status) - statusRank(b.status);
      if (statusDiff) return statusDiff;
      return priorityRank(a.priority) - priorityRank(b.priority);
    });
  }

  function visibleItems() {
    return sortItems(state.items.filter(function (item) {
      if (state.view === "all") return true;
      if (state.view === "now") return item.status === "now";
      if (state.view === "soon") return item.status === "soon";
      if (state.view === "time") return item.status === "time";
      if (state.view === "ok") return item.status === "ok";
      return true;
    }));
  }

  function setView(view) {
    state.view = view;
    views.forEach(function (btn) { btn.classList.toggle("is-on", btn.getAttribute("data-view") === view); });
    renderPlan();
  }

  function pillLabel(status) {
    if (status === "now") return "● Due now";
    if (status === "soon") return "● Due soon";
    if (status === "time") return "● Time-based";
    return "● OK";
  }

  function renderRow(item) {
    var row = document.createElement("article");
    row.className = "wd-row" + (state.done[item.id] ? " is-done" : "");
    var left = document.createElement("div");
    var line1 = document.createElement("div");
    line1.className = "wd-line1";
    var pill = document.createElement("span");
    pill.className = "wd-pill is-" + item.status;
    pill.textContent = pillLabel(item.status);
    var name = document.createElement(item.href ? "a" : "span");
    name.className = "wd-name";
    name.textContent = item.name;
    if (item.href) name.href = item.href;
    line1.appendChild(pill);
    line1.appendChild(name);
    if (item.priority === "safety" || item.priority === "repair") {
      var tag = document.createElement("span");
      tag.className = "wd-tag";
      tag.textContent = item.priority === "safety" ? "Safety" : "Prevents Big Repair";
      line1.appendChild(tag);
    }
    if (item.moved) {
      var moved = document.createElement("span");
      moved.className = "wd-moved";
      moved.textContent = "Moved up";
      line1.appendChild(moved);
    }
    var math = document.createElement("p");
    math.className = "wd-math";
    math.textContent = mathLine(item, state.miles);
    var spec = document.createElement("p");
    spec.className = "wd-spec";
    spec.textContent = item.spec;
    left.appendChild(line1);
    left.appendChild(math);
    left.appendChild(spec);
    var right = document.createElement("div");
    right.className = "wd-row-actions";
    var label = document.createElement("label");
    label.className = "wd-done";
    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = !!state.done[item.id];
    box.addEventListener("change", function () {
      state.done[item.id] = box.checked;
      renderPlan();
    });
    label.appendChild(box);
    label.appendChild(document.createTextNode("Done"));
    var book = document.createElement("a");
    book.className = "wd-book " + (item.status === "now" || item.status === "soon" ? "is-hot" : "is-quiet");
    book.href = BOOK;
    book.textContent = "Schedule Service";
    book.addEventListener("click", function (ev) {
      if (typeof onShowBooking === "function") {
        ev.preventDefault();
        onShowBooking("3cb3215a-6490-4fc7-a79a-b58e09e67d48");
      }
    });
    right.appendChild(label);
    right.appendChild(book);
    row.appendChild(left);
    row.appendChild(right);
    return row;
  }

  function roundMile(n) { return Math.round(n / 5000) * 5000; }

  function landsOn(item, mark) {
    if (item.kind === "time") return false;
    if (item.first) {
      if (mark === item.first) return true;
      return mark > item.first && item.then && (mark - item.first) % item.then === 0;
    }
    return item.interval && mark % item.interval === 0;
  }

  function itemsAt(mark, prev) {
    return state.items.filter(function (item) {
      if (item.kind === "time" || state.done[item.id]) return false;
      if (prev == null) return item.status === "now";
      return landsOn(item, mark) || (item.next > prev && item.next <= mark);
    }).map(function (item) { return item.name; });
  }

  function renderRoadmap() {
    roadEl.innerHTML = "";
    var miles = state.miles;
    var marks = [
      { label: "Now", at: miles, prev: null },
      { label: "Next 10k", at: roundMile(miles + 10000), prev: miles },
      { label: "Next 20k", at: roundMile(miles + 20000), prev: roundMile(miles + 10000) },
      { label: "Next 30k", at: roundMile(miles + 30000), prev: roundMile(miles + 20000) }
    ];
    marks.forEach(function (mark) {
      var card = document.createElement("article");
      card.className = "wd-mile";
      var kicker = document.createElement("strong");
      kicker.textContent = mark.label;
      var at = document.createElement("p");
      at.textContent = fmt(mark.at) + " miles";
      var ul = document.createElement("ul");
      var names = itemsAt(mark.at, mark.prev);
      names.slice(0, 6).forEach(function (name) {
        var li = document.createElement("li");
        li.textContent = name;
        ul.appendChild(li);
      });
      card.appendChild(kicker);
      card.appendChild(at);
      card.appendChild(ul);
      roadEl.appendChild(card);
    });
  }

  function renderPlan() {
    if (!state.vehicle) return;
    state.items = buildItems(state.vehicle, state.miles);
    var nowN = state.items.filter(function (i) { return i.status === "now" && !state.done[i.id]; }).length;
    var soonN = state.items.filter(function (i) { return i.status === "soon" && !state.done[i.id]; }).length;
    document.getElementById("wd-n-now").textContent = String(nowN);
    document.getElementById("wd-n-soon").textContent = String(soonN);
    document.getElementById("wd-tele-now").textContent = String(nowN);
    document.getElementById("wd-tele-soon").textContent = String(soonN);
    countEl.textContent = remainingCount() + " remaining";
    var road = state.view === "road";
    rowsEl.hidden = road;
    roadEl.hidden = !road;
    renderNotOn();
    if (road) {
      renderRoadmap();
      return;
    }
    rowsEl.innerHTML = "";
    visibleItems().forEach(function (item) { rowsEl.appendChild(renderRow(item)); });
  }

  function showVehicle(vehicle, miles) {
    state.vehicle = vehicle;
    rememberDueVehicle(vehicle);
    state.miles = miles;
    state.done = {};
    state.view = "all";
    views.forEach(function (btn) { btn.classList.toggle("is-on", btn.getAttribute("data-view") === "all"); });
    empty.hidden = true;
    evBox.hidden = true;
    results.hidden = false;
    vehicleName.textContent = vehicle.year + " " + vehicle.make + " " + vehicle.model + " · " + fmt(miles) + " mi";
    var href = "recall-checker.html";
    if (vehicle.vin) href += "?vin=" + encodeURIComponent(vehicle.vin);
    else href += "?year=" + encodeURIComponent(vehicle.year);
    recallPill.href = href;
    document.getElementById("wd-tele-recall").href = href;
    document.getElementById("wd-tele-recalls").textContent = "—";
    document.getElementById("wd-tele-recall").className = "wd-tele is-recall is-idle";
    renderPlan();
    loadRecalls(vehicle);
    if (clearExampleBtn) clearExampleBtn.hidden = !state.example;
    if (results && typeof results.scrollIntoView === "function") {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function showEv() {
    results.hidden = true;
    empty.hidden = true;
    evBox.hidden = false;
    setStatus("", "");
  }

  function loadExample() {
    setMode(false);
    makeSel.value = EXAMPLE.make;
    fillSelect(modelSel, modelsFor(EXAMPLE.make), "Model");
    modelSel.value = EXAMPLE.model;
    yearSel.value = EXAMPLE.year;
    milesInput.value = EXAMPLE.miles;
    updateExtras();
    state.example = true;
    runYmm();
    if (clearExampleBtn) clearExampleBtn.hidden = false;
  }

  function clearExample() {
    state.example = false;
    state.vehicle = null;
    state.miles = 0;
    state.done = {};
    state.items = [];
    makeSel.value = "";
    fillSelect(modelSel, [], "Model");
    yearSel.value = "";
    milesInput.value = "";
    vinInput.value = "";
    vinMiles.value = "";
    extra.hidden = true;
    engineWrap.hidden = true;
    fuelWrap.hidden = true;
    driveWrap.hidden = true;
    results.hidden = true;
    evBox.hidden = true;
    empty.hidden = false;
    if (notOn) notOn.hidden = true;
    if (clearExampleBtn) clearExampleBtn.hidden = true;
    if (funnelStatus) {
      funnelStatus.hidden = true;
      funnelStatus.textContent = "";
    }
    if (copyStatus) {
      copyStatus.hidden = true;
      copyStatus.textContent = "";
    }
    recallPill.className = "wd-recall-pill is-idle";
    recallPill.href = "recall-checker.html";
    recallPill.textContent = "Live NHTSA recalls · run a lookup";
    setStatus("", "");
  }

  function loadRecalls(vehicle) {
    recallPill.className = "wd-recall-pill is-idle";
    recallPill.textContent = "Checking live NHTSA recalls…";
    var url = RECALLS_URL + "?make=" + encodeURIComponent(vehicle.nhtsaMake || vehicle.make) +
      "&model=" + encodeURIComponent(vehicle.nhtsaModel || vehicle.model) +
      "&modelYear=" + encodeURIComponent(vehicle.year);
    fetchJson(url, true)
      .then(function (data) {
        var rows = data.results || [];
        if (!rows.length && vehicle.nhtsaModel && /1500|2500|SERIES|CLASS|MAZDA3/.test(vehicle.nhtsaModel)) {
          var shortModel = vehicle.nhtsaModel.replace(/\s*1500|\s*2500| SERIES| CLASS/, "").replace("MAZDA3", "3");
          return fetchJson(RECALLS_URL + "?make=" + encodeURIComponent(vehicle.nhtsaMake || vehicle.make) +
            "&model=" + encodeURIComponent(shortModel) +
            "&modelYear=" + encodeURIComponent(vehicle.year), true).then(function (retry) { return retry.results || []; });
        }
        return rows;
      })
      .then(function (rows) {
        var tele = document.getElementById("wd-tele-recall");
        var teleCount = document.getElementById("wd-tele-recalls");
        if (!rows.length) {
          recallPill.className = "wd-recall-pill is-clear";
          recallPill.textContent = "0 open recalls";
          tele.className = "wd-tele is-recall is-clear";
          teleCount.textContent = "0";
          return;
        }
        recallPill.className = "wd-recall-pill is-open";
        recallPill.textContent = rows.length + " open recalls → View details";
        tele.className = "wd-tele is-recall is-open";
        teleCount.textContent = String(rows.length);
      })
      .catch(function () {
        recallPill.className = "wd-recall-pill is-idle";
        recallPill.textContent = "NHTSA recalls did not load → View details";
        document.getElementById("wd-tele-recall").className = "wd-tele is-recall is-idle";
        document.getElementById("wd-tele-recalls").textContent = "—";
      });
  }

  function parseMiles(input) {
    var raw = String(input.value || "").trim();
    if (!raw) return NaN;
    return Number(raw.replace(/[^0-9]/g, ""));
  }

  function runYmm(ev) {
    if (ev) ev.preventDefault();
    var year = Number(yearSel.value);
    var make = makeSel.value;
    var model = modelSel.value;
    var miles = parseMiles(milesInput);
    if (!make || !model || !year) { setStatus("Pick a make, model, and year.", "error"); return; }
    if (!(miles >= 0) || miles > 500000) { setStatus("Enter the current mileage.", "error"); return; }
    var row = findCatalog(make, model);
    if (!row) { setStatus("Pick a vehicle from the list, or use a VIN.", "error"); return; }
    var extras = row[7] || {};
    var drive = row[4];
    if (extras.drivePick) drive = driveSel.value === "2wd" ? (row[4] === "rwd" ? "rwd" : "fwd") : (row[4] === "awd" ? "awd" : "4wd");
    setStatus("", "");
    if (!(state.example && make === EXAMPLE.make && model === EXAMPLE.model && String(year) === EXAMPLE.year && String(miles) === EXAMPLE.miles)) {
      state.example = false;
    }
    showVehicle({
      year: year, make: row[0], model: row[1], nhtsaMake: row[2], nhtsaModel: row[3],
      drive: drive, trans: row[5], fuel: extras.dieselOk ? fuelSel.value : row[6],
      engine: extras.enginePick ? engineSel.value : "", extras: extras
    }, miles);
  }

  function runVin(ev) {
    if (ev) ev.preventDefault();
    var vin = cleanVin(vinInput.value);
    vinInput.value = vin;
    var miles = parseMiles(vinMiles);
    if (!VIN_RE.test(vin)) { setStatus("Enter a 17-character VIN. Do not use I, O, or Q.", "error"); return; }
    if (!(miles >= 0) || miles > 500000) { setStatus("Enter the current mileage.", "error"); return; }
    setStatus("Decoding VIN with NHTSA…", "load");
    fetchJson(DECODE_URL + encodeURIComponent(vin) + "?format=json")
      .then(function (data) {
        var row = (data.Results && data.Results[0]) || {};
        if (isFullEv(row)) { showEv(); return; }
        var year = Number(row.ModelYear || 0);
        var make = titleCase(row.Make || "");
        var model = titleCase(row.Model || "");
        if (!year || !make || !model) throw new Error("decode");
        var catalog = findCatalog(row.Make, row.Model) || findCatalog(make, model);
        var extras = catalog ? catalog[7] || {} : {};
        setStatus("", "");
        showVehicle({
          year: year,
          make: catalog ? catalog[0] : make,
          model: catalog ? catalog[1] : model,
          nhtsaMake: String(row.Make || make).toUpperCase(),
          nhtsaModel: String(row.Model || model).toUpperCase(),
          drive: driveFromDecode(row, catalog ? catalog[4] : "fwd"),
          trans: transFromDecode(row, catalog ? catalog[5] : "auto"),
          fuel: fuelFromDecode(row, catalog ? catalog[6] : "gas"),
          engine: row.EngineCylinders ? row.EngineCylinders + "-cyl" : "",
          cylinders: row.EngineCylinders,
          extras: extras,
          vin: vin
        }, miles);
      })
      .catch(function (err) {
        if (err && err.message === "decode") setStatus("That VIN did not decode. Check the 17 characters and try again.", "error");
        else setStatus("NHTSA did not answer. Try again in a moment.", "error");
      });
  }

  function setMode(vinMode) {
    tabYmm.classList.toggle("is-on", !vinMode);
    tabVin.classList.toggle("is-on", vinMode);
    tabYmm.setAttribute("aria-selected", vinMode ? "false" : "true");
    tabVin.setAttribute("aria-selected", vinMode ? "true" : "false");
    ymmForm.hidden = vinMode;
    vinForm.hidden = !vinMode;
    setStatus("", "");
  }

  function drivingModeLabel() {
    if (!severeOn()) return "Normal";
    var cond = [];
    if (state.chips.mountain) cond.push("Mountain Grades");
    if (state.chips.short) cond.push("Short Cold Trips");
    if (state.chips.tow) cond.push("Towing / Hauling");
    if (state.chips.dust) cond.push("Dusty / Gravel");
    return "Severe / Colorado Springs" + (cond.length ? " (" + cond.join(", ") + ")" : "");
  }

  function checklistText() {
    if (!state.vehicle) return "";
    var lines = [
      "TrueFix Auto What's Due",
      "Vehicle: " + state.vehicle.year + " " + state.vehicle.make + " " + state.vehicle.model
    ];
    if (state.vehicle.vin) lines.push("VIN: " + state.vehicle.vin);
    lines.push("Mileage: " + fmt(state.miles) + " mi");
    lines.push("Driving: " + drivingModeLabel());
    var nowItems = state.items.filter(function (item) {
      return !state.done[item.id] && item.status === "now";
    });
    var soonItems = state.items.filter(function (item) {
      return !state.done[item.id] && item.status === "soon";
    });
    lines.push("Due Now:");
    if (nowItems.length) {
      nowItems.forEach(function (item) {
        lines.push("- " + item.name + " · " + mathLine(item, state.miles));
      });
    } else {
      lines.push("- None");
    }
    lines.push("Coming Up Soon:");
    if (soonItems.length) {
      soonItems.forEach(function (item) {
        lines.push("- " + item.name + " · " + mathLine(item, state.miles));
      });
    } else {
      lines.push("- None");
    }
    return lines.join("\n");
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.focus();
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  function copyChecklist() {
    var text = checklistText();
    if (!text) return Promise.reject(new Error("empty"));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!fallbackCopy(text)) throw new Error("copy");
      });
    }
    return fallbackCopy(text) ? Promise.resolve() : Promise.reject(new Error("copy"));
  }

  function showStatus(el, msg) {
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || "";
  }

  tabYmm.addEventListener("click", function () { setMode(false); });
  tabVin.addEventListener("click", function () { setMode(true); });
  makeSel.addEventListener("change", function () {
    fillSelect(modelSel, modelsFor(makeSel.value), "Model");
    updateExtras();
  });
  modelSel.addEventListener("change", updateExtras);
  ymmForm.addEventListener("submit", runYmm);
  vinForm.addEventListener("submit", runVin);
  vinInput.addEventListener("input", function () { vinInput.value = cleanVin(vinInput.value); });
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var key = chip.getAttribute("data-chip");
      state.chips[key] = !state.chips[key];
      syncDriveUi();
      if (state.vehicle) renderPlan();
    });
  });
  if (driveNormal) driveNormal.addEventListener("click", function () { setDriveMode(false); });
  if (driveSevere) driveSevere.addEventListener("click", function () { setDriveMode(true); });
  if (exampleBtn) exampleBtn.addEventListener("click", loadExample);
  if (exampleEmptyBtn) exampleEmptyBtn.addEventListener("click", loadExample);
  if (clearExampleBtn) clearExampleBtn.addEventListener("click", clearExample);
  views.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setView(btn.getAttribute("data-view"));
    });
  });
  document.querySelectorAll(".wd-tele[data-view]").forEach(function (card) {
    card.addEventListener("click", function () {
      setView(card.getAttribute("data-view"));
    });
  });
  if (copyFullBtn) {
    copyFullBtn.addEventListener("click", function () {
      copyChecklist().then(function () {
        showStatus(copyStatus, "Copied!");
      }).catch(function () {
        showStatus(copyStatus, checklistText() || "Copy is not available in this browser.");
      });
    });
  }
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
  if (scheduleBtn) {
    scheduleBtn.addEventListener("click", function () {
      copyChecklist().then(function () {
        showStatus(funnelStatus, "Checklist copied — paste it into the notes box when booking.");
      }).catch(function () {
        showStatus(funnelStatus, "");
      });
    });
  }

  function vehicleApi() {
    return window.TFAVehicle || null;
  }

  function showSavedChip() {
    var api = vehicleApi();
    var data = api && api.get();
    var box = document.getElementById("wd-saved");
    var label = document.getElementById("wd-saved-label");
    if (!box) return;
    var text = api && data ? api.label(data) : "";
    if (text) {
      box.hidden = false;
      if (label) label.textContent = text;
    } else {
      box.hidden = true;
    }
  }

  function applySavedVehicle() {
    var api = vehicleApi();
    var data = api && api.get();
    showSavedChip();
    if (!data) return;
    if (data.vin && vinInput) vinInput.value = data.vin;
    if (data.make && data.model) {
      var row = findCatalog(data.make, data.model);
      if (row) {
        makeSel.value = row[0];
        fillSelect(modelSel, modelsFor(row[0]), "Model");
        modelSel.value = row[1];
        if (data.year) yearSel.value = data.year;
        updateExtras();
        setMode(false);
        return;
      }
    }
    if (data.vin) setMode(true);
  }

  function rememberDueVehicle(vehicle) {
    var api = vehicleApi();
    if (!api || !vehicle) return;
    api.set({
      vin: vehicle.vin || "",
      year: vehicle.year || "",
      make: vehicle.make || "",
      model: vehicle.model || ""
    });
    showSavedChip();
  }

  var savedClear = document.getElementById("wd-saved-clear");
  if (savedClear) {
    savedClear.addEventListener("click", function () {
      var api = vehicleApi();
      if (api) api.clear();
      showSavedChip();
    });
  }

  fillSelect(makeSel, makes(), "Make");
  fillSelect(modelSel, [], "Model");
  fillYears();
  applySavedVehicle();
  window.TFAWhatsDueRemember = rememberDueVehicle;
})();
