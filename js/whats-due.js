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
    maint: "maintenance-colorado-springs.html"
  };

  /* Catalog: make, model, nhtsaMake, nhtsaModel, drive, trans, fuel, extras */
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
    ["Ford", "F-250", "FORD", "F-250", "4wd", "auto", "diesel", { drivePick: true, dieselOk: true, plugs: 100000 }],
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
    ["Ram", "2500", "RAM", "2500", "4wd", "auto", "diesel", { drivePick: true, dieselOk: true, plugs: 100000 }],
    ["Jeep", "Wrangler", "JEEP", "WRANGLER", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Jeep", "Grand Cherokee", "JEEP", "GRAND CHEROKEE", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Jeep", "Cherokee", "JEEP", "CHEROKEE", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Jeep", "Gladiator", "JEEP", "GLADIATOR", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Mazda", "CX-5", "MAZDA", "CX-5", "awd", "auto", "gas", { drivePick: true, plugs: 75000, turbo: true }],
    ["Mazda", "CX-30", "MAZDA", "CX-30", "awd", "auto", "gas", { drivePick: true, plugs: 75000 }],
    ["Mazda", "Mazda3", "MAZDA", "MAZDA3", "fwd", "auto", "gas", { plugs: 75000 }],
    ["Nissan", "Rogue", "NISSAN", "ROGUE", "awd", "cvt", "gas", { drivePick: true, plugs: 105000 }],
    ["Nissan", "Altima", "NISSAN", "ALTIMA", "fwd", "cvt", "gas", { plugs: 105000 }],
    ["Nissan", "Frontier", "NISSAN", "FRONTIER", "4wd", "auto", "gas", { drivePick: true, plugs: 105000 }],
    ["Nissan", "Pathfinder", "NISSAN", "PATHFINDER", "awd", "cvt", "gas", { drivePick: true, plugs: 105000 }],
    ["Hyundai", "Tucson", "HYUNDAI", "TUCSON", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Hyundai", "Santa Fe", "HYUNDAI", "SANTA FE", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Hyundai", "Elantra", "HYUNDAI", "ELANTRA", "fwd", "cvt", "gas", { plugs: 100000 }],
    ["Kia", "Telluride", "KIA", "TELLURIDE", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Kia", "Sportage", "KIA", "SPORTAGE", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Kia", "Sorento", "KIA", "SORENTO", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Volkswagen", "Tiguan", "VOLKSWAGEN", "TIGUAN", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Volkswagen", "Jetta", "VOLKSWAGEN", "JETTA", "fwd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Volkswagen", "Atlas", "VOLKSWAGEN", "ATLAS", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Audi", "Q5", "AUDI", "Q5", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Audi", "A4", "AUDI", "A4", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["BMW", "X3", "BMW", "X3", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["BMW", "X5", "BMW", "X5", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["BMW", "3 Series", "BMW", "3 SERIES", "rwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Mercedes-Benz", "GLC", "MERCEDES-BENZ", "GLC", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Mercedes-Benz", "GLE", "MERCEDES-BENZ", "GLE", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Mercedes-Benz", "C-Class", "MERCEDES-BENZ", "C-CLASS", "rwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }]
  ];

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
  var evBox = document.getElementById("wd-ev");
  var vehicleName = document.getElementById("wd-vehicle-name");
  var vehicleMeta = document.getElementById("wd-vehicle-meta");
  var countEl = document.getElementById("wd-count");
  var copyBtn = document.getElementById("wd-copy");
  var printBtn = document.getElementById("wd-print");
  var copyNote = document.getElementById("wd-copy-note");
  var roadStrip = document.getElementById("wd-road-strip");
  var nowList = document.getElementById("wd-now");
  var soonList = document.getElementById("wd-soon");
  var goodList = document.getElementById("wd-good");
  var doneList = document.getElementById("wd-done");
  var doneWrap = document.getElementById("wd-done-wrap");
  var recallStatus = document.getElementById("wd-recall-status");
  var recallList = document.getElementById("wd-recall-list");
  var recallLink = document.getElementById("wd-recall-link");
  var chips = document.querySelectorAll(".wd-chip");

  var state = {
    vehicle: null,
    miles: 0,
    chips: { mountain: false, short: false, tow: false, dust: false },
    done: {},
    items: [],
    recalls: []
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
    }).replace(/\bBmw\b/g, "BMW").replace(/\bGmc\b/g, "GMC").replace(/\bRam\b/g, "Ram");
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

  function makes() {
    var seen = {};
    var out = [];
    CATALOG.forEach(function (row) {
      if (!seen[row[0]]) {
        seen[row[0]] = true;
        out.push(row[0]);
      }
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
      if (rowMake === mk && (rowModel === md || nhtsaModel === md || md.indexOf(rowModel) === 0 || rowModel.indexOf(md) === 0)) {
        return row;
      }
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
    var showEngine = extras.enginePick === "honda-accord";
    var showFuel = !!extras.dieselOk;
    var showDrive = !!extras.drivePick;
    engineWrap.hidden = !showEngine;
    fuelWrap.hidden = !showFuel;
    driveWrap.hidden = !showDrive;
    extra.hidden = !(showEngine || showFuel || showDrive);
    if (showEngine) {
      fillSelect(engineSel, ["4-cylinder", "V6"], "Engine");
      engineSel.value = "4-cylinder";
    }
    if (showFuel) fuelSel.value = row[6] === "diesel" ? "diesel" : "gas";
    if (showDrive) driveSel.value = row[4] === "fwd" || row[4] === "rwd" ? "2wd" : "4wd";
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
    if (/gasoline|gas/.test(fuel)) return "gas";
    return fallback || "gas";
  }

  function euroMake(make) {
    return /volkswagen|audi|bmw|mercedes/.test(String(make || "").toLowerCase());
  }

  function usesTimingBelt(vehicle) {
    var extras = vehicle.extras || {};
    if (extras.belt) return true;
    if (extras.enginePick === "honda-accord" && vehicle.engine === "V6") return true;
    if (extras.beltUntil && vehicle.year <= extras.beltUntil) return true;
    var make = String(vehicle.make || "").toLowerCase();
    var model = String(vehicle.model || "").toLowerCase();
    var cyl = Number(vehicle.cylinders || 0);
    if (make === "honda" && (model.indexOf("pilot") >= 0 || model.indexOf("odyssey") >= 0 || model.indexOf("ridgeline") >= 0)) return true;
    if (make === "honda" && model.indexOf("accord") >= 0 && cyl >= 6) return true;
    if (make === "subaru" && vehicle.year && vehicle.year <= 2011 && /outback|forester|impreza|legacy/.test(model)) return true;
    return false;
  }

  function isAwdFamily(drive) {
    return drive === "awd" || drive === "4wd";
  }

  function hasTransferCase(vehicle) {
    if (vehicle.drive === "4wd") return true;
    var model = String(vehicle.model || "").toLowerCase();
    return /4runner|tacoma|tundra|wrangler|gladiator|bronco|silverado|sierra|f-150|f-250|ram|tahoe|yukon|colorado|frontier/.test(model) && isAwdFamily(vehicle.drive);
  }

  function intervalFor(base, vehicle, kind) {
    var miles = base;
    var moved = [];
    if (kind === "oil") {
      if (state.chips.short) { miles = Math.min(miles, Math.round(base * 0.6)); moved.push("short cold-start trips"); }
      if (state.chips.tow) { miles = Math.min(miles, Math.round(base * 0.6)); moved.push("towing / hauling"); }
      if (state.chips.dust) { miles = Math.min(miles, Math.round(base * 0.75)); moved.push("dusty / gravel roads"); }
    }
    if (kind === "filter") {
      if (state.chips.dust) { miles = Math.min(miles, Math.round(base * 0.5)); moved.push("dusty / gravel roads"); }
    }
    if (kind === "brake" || kind === "brakeFluid") {
      if (state.chips.mountain) { miles = Math.min(miles, Math.round(base * 0.67)); moved.push("mountain / highway grades"); }
      if (state.chips.tow) { miles = Math.min(miles, Math.round(base * 0.7)); moved.push("towing / hauling"); }
    }
    if (kind === "trans" || kind === "diff") {
      if (state.chips.tow) { miles = Math.min(miles, Math.round(base * 0.5)); moved.push("towing / hauling"); }
      if (state.chips.mountain) { miles = Math.min(miles, Math.round(base * 0.75)); moved.push("mountain / highway grades"); }
    }
    if (kind === "coolant") {
      if (state.chips.mountain) { miles = Math.min(miles, Math.round(base * 0.8)); moved.push("mountain / highway grades"); }
      if (state.chips.tow) { miles = Math.min(miles, Math.round(base * 0.75)); moved.push("towing / hauling"); }
    }
    miles = Math.max(3000, Math.round(miles / 500) * 500);
    return { miles: miles, moved: moved, shortened: miles < base };
  }

  function bucketFor(miles, interval) {
    if (!interval) return "good";
    var rem = miles % interval;
    var until = rem === 0 ? 0 : interval - rem;
    if (miles > 0 && (rem === 0 || rem <= 1000)) return "now";
    if (until <= Math.max(5000, Math.round(interval * 0.2))) return "soon";
    return "good";
  }

  function nextDueAt(miles, interval) {
    if (!interval) return miles;
    var rem = miles % interval;
    if (miles > 0 && (rem === 0 || rem <= 1000)) return miles - rem;
    return miles + (interval - rem);
  }

  function addItem(list, spec) {
    list.push(spec);
  }

  function buildItems(vehicle, miles) {
    var extras = vehicle.extras || {};
    var euro = !!extras.euro || euroMake(vehicle.make);
    var oilBase = euro ? 10000 : 7500;
    if (vehicle.fuel === "diesel") oilBase = 7500;
    var items = [];
    var oil = intervalFor(oilBase, vehicle, "oil");
    addItem(items, {
      id: "oil",
      name: euro ? "European synthetic oil and filter" : "Engine oil and filter",
      interval: oil.miles,
      base: oilBase,
      moved: oil.moved,
      shortened: oil.shortened,
      priority: "repair",
      why: "Old oil lets heat and grit wear the engine.",
      href: PAGES.oil
    });
    var rotate = intervalFor(7500, vehicle, "oil");
    addItem(items, {
      id: "rotate",
      name: "Tire rotation",
      interval: rotate.miles,
      base: 7500,
      moved: rotate.moved,
      shortened: rotate.shortened,
      priority: "routine",
      why: "Even wear keeps the tires gripping on Colorado roads.",
      href: PAGES.rotate
    });
    var air = intervalFor(30000, vehicle, "filter");
    addItem(items, {
      id: "air",
      name: "Engine air filter",
      interval: air.miles,
      base: 30000,
      moved: air.moved,
      shortened: air.shortened,
      priority: "routine",
      why: "A clogged filter cuts power and wastes fuel.",
      href: PAGES.air
    });
    var cabin = intervalFor(20000, vehicle, "filter");
    addItem(items, {
      id: "cabin",
      name: "Cabin air filter",
      interval: cabin.miles,
      base: 20000,
      moved: cabin.moved,
      shortened: cabin.shortened,
      priority: "routine",
      why: "Dust and pollen load the HVAC and the air you breathe.",
      href: PAGES.cabin
    });
    var brakes = intervalFor(15000, vehicle, "brake");
    addItem(items, {
      id: "brakes",
      name: "Brake inspection",
      interval: brakes.miles,
      base: 15000,
      moved: brakes.moved,
      shortened: brakes.shortened,
      priority: "safety",
      why: "Pads and rotors wear faster on grades and with a load.",
      href: PAGES.brakes
    });
    var bf = intervalFor(30000, vehicle, "brakeFluid");
    addItem(items, {
      id: "brakeFluid",
      name: "Brake fluid",
      interval: bf.miles,
      base: 30000,
      moved: bf.moved,
      shortened: bf.shortened,
      priority: "safety",
      why: "Moisture in the fluid lowers the boiling point on long descents.",
      href: PAGES.brakeFluid
    });
    addItem(items, {
      id: "coolant",
      name: "Coolant service",
      interval: intervalFor(60000, vehicle, "coolant").miles,
      base: 60000,
      moved: intervalFor(60000, vehicle, "coolant").moved,
      shortened: intervalFor(60000, vehicle, "coolant").shortened,
      priority: "repair",
      why: "Old coolant stops protecting the radiator and heater core.",
      href: PAGES.coolant
    });
    var transBase = vehicle.trans === "cvt" ? 30000 : 60000;
    var trans = intervalFor(transBase, vehicle, "trans");
    addItem(items, {
      id: "trans",
      name: vehicle.trans === "cvt" ? "CVT fluid" : "Transmission fluid",
      interval: trans.miles,
      base: transBase,
      moved: trans.moved,
      shortened: trans.shortened,
      priority: "repair",
      why: vehicle.trans === "cvt" ? "CVT fluid breaks down and the belt or chain can slip." : "Burned fluid is a common cause of hard shifts and wear.",
      href: PAGES.trans
    });
    if (vehicle.fuel !== "diesel") {
      var plugBase = extras.plugs || (extras.turbo || vehicle.turbo ? 60000 : 100000);
      if (String(vehicle.make).toLowerCase() === "subaru") plugBase = 60000;
      addItem(items, {
        id: "plugs",
        name: "Spark plugs",
        interval: plugBase,
        base: plugBase,
        moved: [],
        shortened: false,
        priority: "repair",
        why: plugBase <= 60000 ? "Turbo and Subaru plugs wear sooner and can misfire." : "Worn iridium plugs cause misfires and poor fuel economy.",
        href: PAGES.plugs
      });
    }
    addItem(items, {
      id: "serp",
      name: "Serpentine belt inspection",
      interval: 60000,
      base: 60000,
      moved: [],
      shortened: false,
      priority: "repair",
      why: "A cracked belt can leave you without charging or cooling.",
      href: PAGES.serp
    });
    if (usesTimingBelt(vehicle)) {
      addItem(items, {
        id: "timing",
        name: "Timing belt",
        interval: 105000,
        base: 105000,
        moved: [],
        shortened: false,
        priority: "repair",
        why: "This engine uses a belt. A snapped belt can bend valves.",
        href: PAGES.timing
      });
    }
    if (isAwdFamily(vehicle.drive)) {
      var diff = intervalFor(30000, vehicle, "diff");
      addItem(items, {
        id: "diff",
        name: "Front and rear differential fluid",
        interval: diff.miles,
        base: 30000,
        moved: diff.moved,
        shortened: diff.shortened,
        priority: "repair",
        why: "AWD and 4WD gears need clean fluid or they whine and wear.",
        href: PAGES.diff
      });
    }
    if (hasTransferCase(vehicle)) {
      var tc = intervalFor(30000, vehicle, "diff");
      addItem(items, {
        id: "tcase",
        name: "Transfer case fluid",
        interval: tc.miles,
        base: 30000,
        moved: tc.moved,
        shortened: tc.shortened,
        priority: "repair",
        why: "The transfer case splits power to both axles and needs fresh fluid.",
        href: PAGES.diff
      });
    }
    if (vehicle.fuel === "diesel") {
      var ff = intervalFor(15000, vehicle, "filter");
      addItem(items, {
        id: "fuelFilter",
        name: "Diesel fuel filter",
        interval: ff.miles,
        base: 15000,
        moved: ff.moved,
        shortened: ff.shortened,
        priority: "repair",
        why: "Water and dirt in diesel fuel can damage the injection pump.",
        href: PAGES.diesel
      });
      addItem(items, {
        id: "def",
        name: "DEF, glow plug, and emissions check",
        interval: 15000,
        base: 15000,
        moved: [],
        shortened: false,
        priority: "routine",
        why: "Low DEF or weak glow plugs cause hard starts and derates.",
        href: PAGES.diesel
      });
    }
    addItem(items, {
      id: "battery",
      name: "Battery test",
      interval: 30000,
      base: 30000,
      moved: state.chips.short ? ["short cold-start trips"] : [],
      shortened: !!state.chips.short,
      priority: "safety",
      why: "Colorado cold starts expose a weak battery first.",
      href: PAGES.battery
    });
    addItem(items, {
      id: "align",
      name: "Alignment check",
      interval: 15000,
      base: 15000,
      moved: state.chips.dust ? ["dusty / gravel roads"] : [],
      shortened: !!state.chips.dust,
      priority: "routine",
      why: "Potholes and gravel pull the wheels out of true.",
      href: PAGES.align
    });
    addItem(items, {
      id: "wipers",
      name: "Wiper blades",
      interval: 15000,
      base: 15000,
      moved: [],
      shortened: false,
      priority: "safety",
      why: "Streaked blades hide ice, wildlife, and brake lights.",
      href: PAGES.wipers
    });

    items.forEach(function (item) {
      item.bucket = bucketFor(miles, item.interval);
      item.nextDue = nextDueAt(miles, item.interval);
      if (item.id === "battery" && state.chips.short && item.bucket === "good") item.bucket = "soon";
    });
    return items;
  }

  function remainingItems() {
    return state.items.filter(function (item) { return !state.done[item.id] && (item.bucket === "now" || item.bucket === "soon"); });
  }

  function updateCount() {
    var left = remainingItems().length;
    countEl.textContent = left === 1 ? "1 item still needs attention" : left + " items still need attention";
  }

  function priorityLabel(priority) {
    if (priority === "safety") return "Safety";
    if (priority === "repair") return "Prevents Big Repair";
    return "Routine";
  }

  function renderItem(item) {
    var card = document.createElement("article");
    card.className = "wd-item" + (state.done[item.id] ? " is-done" : "");
    var top = document.createElement("div");
    top.className = "wd-item-top";
    var title = document.createElement("h3");
    title.textContent = item.name;
    var badge = document.createElement("span");
    badge.className = "wd-badge is-" + item.priority;
    badge.textContent = priorityLabel(item.priority);
    top.appendChild(title);
    top.appendChild(badge);
    if (item.shortened && item.moved.length) {
      var moved = document.createElement("span");
      moved.className = "wd-moved";
      moved.textContent = "Moved up for " + item.moved[0];
      top.appendChild(moved);
    }
    card.appendChild(top);
    var why = document.createElement("p");
    why.textContent = item.why;
    card.appendChild(why);
    var meta = document.createElement("p");
    meta.textContent = "Typical interval: every " + item.interval.toLocaleString() + " miles.";
    card.appendChild(meta);
    if (item.href) {
      var link = document.createElement("a");
      link.href = item.href;
      link.textContent = "See this service";
      card.appendChild(link);
    }
    if (item.bucket === "now" || item.bucket === "soon" || state.done[item.id]) {
      var label = document.createElement("label");
      label.className = "wd-check";
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!state.done[item.id];
      box.addEventListener("change", function () {
        state.done[item.id] = box.checked;
        renderPlan();
      });
      label.appendChild(box);
      label.appendChild(document.createTextNode("Already done"));
      card.appendChild(label);
    }
    return card;
  }

  function fillBucket(el, bucket) {
    el.innerHTML = "";
    var rows = state.items.filter(function (item) {
      if (state.done[item.id]) return false;
      return item.bucket === bucket;
    });
    if (!rows.length) {
      var empty = document.createElement("p");
      empty.className = "wd-empty";
      empty.textContent = bucket === "now" ? "Nothing is due right now." : bucket === "soon" ? "Nothing is coming up in the next few thousand miles." : "No later items on this list.";
      el.appendChild(empty);
      return;
    }
    rows.forEach(function (item) { el.appendChild(renderItem(item)); });
  }

  function roundMile(n) {
    return Math.round(n / 5000) * 5000;
  }

  function renderRoadmap() {
    roadStrip.innerHTML = "";
    var miles = state.miles;
    var marks = [
      { label: "Now", at: miles },
      { label: "Next 10k", at: roundMile(miles + 10000) },
      { label: "Next 20k", at: roundMile(miles + 20000) },
      { label: "Next 30k", at: roundMile(miles + 30000) }
    ];
    marks.forEach(function (mark, idx) {
      var card = document.createElement("article");
      card.className = "wd-mile";
      var kicker = document.createElement("strong");
      kicker.textContent = mark.label;
      var at = document.createElement("span");
      at.textContent = mark.at.toLocaleString() + " miles";
      var ul = document.createElement("ul");
      var names = state.items.filter(function (item) {
        if (state.done[item.id]) return false;
        if (idx === 0) return item.bucket === "now";
        var prev = idx === 1 ? miles : marks[idx - 1].at;
        return item.nextDue > prev && item.nextDue <= mark.at + 2500;
      }).slice(0, 5).map(function (item) { return item.name; });
      if (!names.length) names = ["Routine inspection"];
      names.forEach(function (name) {
        var li = document.createElement("li");
        li.textContent = name;
        ul.appendChild(li);
      });
      card.appendChild(kicker);
      card.appendChild(at);
      card.appendChild(ul);
      roadStrip.appendChild(card);
    });
  }

  function renderPlan() {
    if (!state.vehicle) return;
    state.items = buildItems(state.vehicle, state.miles);
    fillBucket(nowList, "now");
    fillBucket(soonList, "soon");
    fillBucket(goodList, "good");
    doneList.innerHTML = "";
    var doneItems = state.items.filter(function (item) { return state.done[item.id]; });
    doneWrap.hidden = !doneItems.length;
    doneItems.forEach(function (item) { doneList.appendChild(renderItem(item)); });
    renderRoadmap();
    updateCount();
  }

  function showVehicle(vehicle, miles) {
    state.vehicle = vehicle;
    state.miles = miles;
    state.done = {};
    evBox.hidden = true;
    results.hidden = false;
    vehicleName.textContent = vehicle.year + " " + vehicle.make + " " + vehicle.model;
    var bits = [
      miles.toLocaleString() + " miles",
      vehicle.drive ? vehicle.drive.toUpperCase() : "",
      vehicle.trans ? vehicle.trans.toUpperCase() : "",
      vehicle.fuel ? titleCase(vehicle.fuel) : "",
      vehicle.engine || ""
    ].filter(Boolean);
    vehicleMeta.textContent = bits.join(" · ");
    var recallHref = "recall-checker.html";
    if (vehicle.vin) recallHref += "?vin=" + encodeURIComponent(vehicle.vin);
    recallLink.href = recallHref;
    renderPlan();
    loadRecalls(vehicle);
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showEv() {
    results.hidden = true;
    evBox.hidden = false;
    setStatus("", "");
    evBox.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function loadRecalls(vehicle) {
    recallList.innerHTML = "";
    recallStatus.textContent = "Checking NHTSA…";
    var url = RECALLS_URL + "?make=" + encodeURIComponent(vehicle.nhtsaMake || vehicle.make) +
      "&model=" + encodeURIComponent(vehicle.nhtsaModel || vehicle.model) +
      "&modelYear=" + encodeURIComponent(vehicle.year);
    fetchJson(url)
      .then(function (data) {
        var rows = data.results || [];
        if (!rows.length && vehicle.nhtsaModel && /1500|2500|SERIES|CLASS|MAZDA3/.test(vehicle.nhtsaModel)) {
          var shortModel = vehicle.nhtsaModel.replace(/\s*1500|\s*2500| SERIES| CLASS/, "").replace("MAZDA3", "3");
          return fetchJson(RECALLS_URL + "?make=" + encodeURIComponent(vehicle.nhtsaMake || vehicle.make) +
            "&model=" + encodeURIComponent(shortModel) +
            "&modelYear=" + encodeURIComponent(vehicle.year)).then(function (retry) {
            return retry.results || [];
          });
        }
        return rows;
      })
      .then(function (rows) {
        state.recalls = rows;
        if (!rows.length) {
          recallStatus.textContent = "No open NHTSA campaigns came back for this year, make, and model.";
          return;
        }
        recallStatus.textContent = rows.length === 1 ? "1 NHTSA campaign found." : rows.length + " NHTSA campaigns found.";
        rows.slice(0, 8).forEach(function (item) {
          var card = document.createElement("article");
          card.className = "wd-recall-card";
          var h = document.createElement("h3");
          h.textContent = (item.Component || "Recall") + (item.NHTSACampaignNumber ? " · " + item.NHTSACampaignNumber : "");
          var p = document.createElement("p");
          var summary = String(item.Summary || "NHTSA listed this campaign without a short summary.");
          p.textContent = summary.length > 220 ? summary.slice(0, 217) + "…" : summary;
          card.appendChild(h);
          card.appendChild(p);
          recallList.appendChild(card);
        });
      })
      .catch(function () {
        recallStatus.textContent = "NHTSA recalls did not load. Open the Recall Checker to try again.";
      });
  }

  function parseMiles(input) {
    var raw = String(input.value || "").trim();
    if (!raw) return NaN;
    var n = Number(raw.replace(/[^0-9]/g, ""));
    return n;
  }

  function runYmm(ev) {
    if (ev) ev.preventDefault();
    var year = Number(yearSel.value);
    var make = makeSel.value;
    var model = modelSel.value;
    var miles = parseMiles(milesInput);
    if (!year || !make || !model) {
      setStatus("Pick a year, make, and model.", "error");
      return;
    }
    if (!(miles >= 0) || miles > 500000) {
      setStatus("Enter the current mileage.", "error");
      return;
    }
    var row = findCatalog(make, model);
    if (!row) {
      setStatus("Pick a vehicle from the list, or use a VIN.", "error");
      return;
    }
    var extras = row[7] || {};
    var drive = row[4];
    if (extras.drivePick) drive = driveSel.value === "2wd" ? (row[4] === "rwd" ? "rwd" : "fwd") : (row[4] === "awd" ? "awd" : "4wd");
    var fuel = extras.dieselOk ? fuelSel.value : row[6];
    var engine = extras.enginePick ? engineSel.value : "";
    setStatus("", "");
    showVehicle({
      year: year,
      make: row[0],
      model: row[1],
      nhtsaMake: row[2],
      nhtsaModel: row[3],
      drive: drive,
      trans: row[5],
      fuel: fuel,
      engine: engine,
      extras: extras,
      turbo: !!extras.turbo
    }, miles);
  }

  function runVin(ev) {
    if (ev) ev.preventDefault();
    var vin = cleanVin(vinInput.value);
    vinInput.value = vin;
    var miles = parseMiles(vinMiles);
    if (!VIN_RE.test(vin)) {
      setStatus("Enter a 17-character VIN. Do not use I, O, or Q.", "error");
      return;
    }
    if (!(miles >= 0) || miles > 500000) {
      setStatus("Enter the current mileage.", "error");
      return;
    }
    setStatus("Decoding VIN with NHTSA…", "load");
    results.hidden = true;
    evBox.hidden = true;
    fetchJson(DECODE_URL + encodeURIComponent(vin) + "?format=json")
      .then(function (data) {
        var row = (data.Results && data.Results[0]) || {};
        if (isFullEv(row)) {
          showEv();
          return;
        }
        var year = Number(row.ModelYear || 0);
        var make = titleCase(row.Make || "");
        var model = titleCase(row.Model || "");
        if (!year || !make || !model) throw new Error("decode");
        var catalog = findCatalog(row.Make, row.Model) || findCatalog(make, model);
        var extras = catalog ? catalog[7] || {} : {};
        var vehicle = {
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
          turbo: !!extras.turbo || /turbo/i.test(row.EngineConfiguration || "") || /turbo/i.test(row.OtherEngineInfo || ""),
          vin: vin
        };
        if (vehicle.fuel === "diesel") vehicle.extras = extras;
        setStatus("", "");
        showVehicle(vehicle, miles);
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

  function copyList() {
    if (!state.vehicle) return;
    var lines = [
      "TrueFix Auto What's Due",
      state.vehicle.year + " " + state.vehicle.make + " " + state.vehicle.model,
      state.miles.toLocaleString() + " miles"
    ];
    var cond = [];
    if (state.chips.mountain) cond.push("Mountain / Highway Grades");
    if (state.chips.short) cond.push("Short Cold-Start Trips");
    if (state.chips.tow) cond.push("Towing / Hauling");
    if (state.chips.dust) cond.push("Dusty / Gravel Roads");
    lines.push("Driving conditions: " + (cond.length ? cond.join(", ") : "Normal"));
    lines.push("Still due:");
    remainingItems().forEach(function (item) {
      lines.push("- " + item.name + " (" + priorityLabel(item.priority) + ")");
    });
    if (!remainingItems().length) lines.push("- None checked as still needed");
    var text = lines.join("\n");
    var done = function () {
      copyNote.hidden = false;
      copyNote.textContent = "Service list copied.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        copyNote.hidden = false;
        copyNote.textContent = text;
      });
    } else {
      copyNote.hidden = false;
      copyNote.textContent = "Copy is not available in this browser.";
    }
  }

  tabYmm.addEventListener("click", function () { setMode(false); });
  tabVin.addEventListener("click", function () { setMode(true); });
  yearSel.addEventListener("change", function () {
    fillSelect(makeSel, makes(), "Make");
    fillSelect(modelSel, [], "Model");
    updateExtras();
  });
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
      chip.setAttribute("aria-pressed", state.chips[key] ? "true" : "false");
      renderPlan();
    });
  });
  copyBtn.addEventListener("click", copyList);
  printBtn.addEventListener("click", function () { window.print(); });

  fillYears();
  fillSelect(makeSel, makes(), "Make");
  fillSelect(modelSel, [], "Model");
})();
