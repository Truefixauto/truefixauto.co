(function () {
  var VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
  var DECODE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/";
  var RECALLS_URL = "https://api.nhtsa.gov/recalls/recallsByVehicle";
  var BOOK = "https://booking.tekmetric.com/?shop=3cb3215a-6490-4fc7-a79a-b58e09e67d48";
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
    var box = document.getElementById("wd-make-next");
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
    ["Mercedes-Benz", "C-Class", "MERCEDES-BENZ", "C-CLASS", "rwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Acura", "MDX", "ACURA", "MDX", "awd", "auto", "gas", { drivePick: true, plugs: 105000, belt: true }],
    ["Acura", "RDX", "ACURA", "RDX", "awd", "auto", "gas", { drivePick: true, plugs: 105000, turbo: true }],
    ["Acura", "TLX", "ACURA", "TLX", "fwd", "auto", "gas", { drivePick: true, plugs: 105000 }],
    ["Acura", "Integra", "ACURA", "INTEGRA", "fwd", "cvt", "gas", { plugs: 100000 }],
    ["Buick", "Enclave", "BUICK", "ENCLAVE", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Buick", "Encore", "BUICK", "ENCORE", "fwd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Buick", "Envision", "BUICK", "ENVISION", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Cadillac", "Escalade", "CADILLAC", "ESCALADE", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Cadillac", "XT5", "CADILLAC", "XT5", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Cadillac", "CT5", "CADILLAC", "CT5", "rwd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Chrysler", "Pacifica", "CHRYSLER", "PACIFICA", "fwd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Chrysler", "300", "CHRYSLER", "300", "rwd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Chrysler", "Voyager", "CHRYSLER", "VOYAGER", "fwd", "auto", "gas", { plugs: 100000 }],
    ["Dodge", "Charger", "DODGE", "CHARGER", "rwd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Dodge", "Durango", "DODGE", "DURANGO", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Dodge", "Challenger", "DODGE", "CHALLENGER", "rwd", "auto", "gas", { plugs: 100000 }],
    ["Fiat", "500", "FIAT", "500", "fwd", "auto", "gas", { plugs: 30000, turbo: true, euro: true }],
    ["Fiat", "500X", "FIAT", "500X", "awd", "auto", "gas", { drivePick: true, plugs: 30000, turbo: true, euro: true }],
    ["Fiat", "124 Spider", "FIAT", "124 SPIDER", "rwd", "auto", "gas", { plugs: 30000, turbo: true, euro: true }],
    ["Hummer", "H2", "HUMMER", "H2", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Hummer", "H3", "HUMMER", "H3", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Hummer", "H3T", "HUMMER", "H3T", "4wd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Infiniti", "QX60", "INFINITI", "QX60", "awd", "cvt", "gas", { drivePick: true, plugs: 105000 }],
    ["Infiniti", "Q50", "INFINITI", "Q50", "rwd", "auto", "gas", { drivePick: true, plugs: 105000, turbo: true }],
    ["Infiniti", "QX50", "INFINITI", "QX50", "awd", "cvt", "gas", { drivePick: true, plugs: 105000, turbo: true }],
    ["Land Rover", "Range Rover", "LAND ROVER", "RANGE ROVER", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Land Rover", "Discovery", "LAND ROVER", "DISCOVERY", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true, dieselOk: true }],
    ["Land Rover", "Defender", "LAND ROVER", "DEFENDER", "awd", "auto", "gas", { plugs: 60000, turbo: true, euro: true, dieselOk: true }],
    ["Lexus", "RX", "LEXUS", "RX", "awd", "auto", "gas", { drivePick: true, plugs: 120000 }],
    ["Lexus", "ES", "LEXUS", "ES", "fwd", "auto", "gas", { drivePick: true, plugs: 120000 }],
    ["Lexus", "NX", "LEXUS", "NX", "awd", "auto", "gas", { drivePick: true, plugs: 120000, turbo: true }],
    ["Lincoln", "Navigator", "LINCOLN", "NAVIGATOR", "4wd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Lincoln", "Aviator", "LINCOLN", "AVIATOR", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Lincoln", "Corsair", "LINCOLN", "CORSAIR", "awd", "auto", "gas", { drivePick: true, plugs: 100000, turbo: true }],
    ["Mercury", "Grand Marquis", "MERCURY", "GRAND MARQUIS", "rwd", "auto", "gas", { plugs: 100000 }],
    ["Mercury", "Milan", "MERCURY", "MILAN", "fwd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Mercury", "Mariner", "MERCURY", "MARINER", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Mini", "Cooper", "MINI", "COOPER", "fwd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Mini", "Countryman", "MINI", "COUNTRYMAN", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Mini", "Clubman", "MINI", "CLUBMAN", "fwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Mitsubishi", "Outlander", "MITSUBISHI", "OUTLANDER", "awd", "cvt", "gas", { drivePick: true, plugs: 60000, beltUntil: 2006 }],
    ["Mitsubishi", "Outlander Sport", "MITSUBISHI", "OUTLANDER SPORT", "awd", "cvt", "gas", { drivePick: true, plugs: 60000 }],
    ["Mitsubishi", "Eclipse Cross", "MITSUBISHI", "ECLIPSE CROSS", "awd", "cvt", "gas", { drivePick: true, plugs: 60000, turbo: true }],
    ["Plymouth", "Neon", "PLYMOUTH", "NEON", "fwd", "auto", "gas", { plugs: 30000, belt: true }],
    ["Plymouth", "Breeze", "PLYMOUTH", "BREEZE", "fwd", "auto", "gas", { plugs: 30000 }],
    ["Plymouth", "Voyager", "PLYMOUTH", "VOYAGER", "fwd", "auto", "gas", { plugs: 30000 }],
    ["Pontiac", "G6", "PONTIAC", "G6", "fwd", "auto", "gas", { plugs: 100000 }],
    ["Pontiac", "G8", "PONTIAC", "G8", "rwd", "auto", "gas", { plugs: 100000 }],
    ["Pontiac", "Vibe", "PONTIAC", "VIBE", "fwd", "auto", "gas", { drivePick: true, plugs: 120000 }],
    ["Saab", "9-3", "SAAB", "9-3", "fwd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Saab", "9-5", "SAAB", "9-5", "fwd", "auto", "gas", { plugs: 60000, turbo: true, euro: true }],
    ["Saab", "9-4X", "SAAB", "9-4X", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Saturn", "Aura", "SATURN", "AURA", "fwd", "auto", "gas", { plugs: 100000 }],
    ["Saturn", "Vue", "SATURN", "VUE", "fwd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Saturn", "Outlook", "SATURN", "OUTLOOK", "awd", "auto", "gas", { drivePick: true, plugs: 100000 }],
    ["Scion", "tC", "SCION", "TC", "fwd", "auto", "gas", { plugs: 120000 }],
    ["Scion", "xB", "SCION", "XB", "fwd", "auto", "gas", { plugs: 120000 }],
    ["Scion", "FR-S", "SCION", "FR-S", "rwd", "auto", "gas", { plugs: 60000 }],
    ["Suzuki", "SX4", "SUZUKI", "SX4", "awd", "cvt", "gas", { drivePick: true, plugs: 60000 }],
    ["Suzuki", "Grand Vitara", "SUZUKI", "GRAND VITARA", "4wd", "auto", "gas", { drivePick: true, plugs: 60000 }],
    ["Suzuki", "Kizashi", "SUZUKI", "KIZASHI", "fwd", "cvt", "gas", { drivePick: true, plugs: 60000 }],
    ["Volvo", "XC60", "VOLVO", "XC60", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Volvo", "XC90", "VOLVO", "XC90", "awd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }],
    ["Volvo", "S60", "VOLVO", "S60", "fwd", "auto", "gas", { drivePick: true, plugs: 60000, turbo: true, euro: true }]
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
    },
    Acura: {
      oil: "Acura 0W-20 on most late gas engines. Maintenance Minder sets the oil interval, and it can run sooner than 12 months. Confirm the viscosity on the oil cap and in the owner's manual.",
      oilMi: 7500, oilSevere: 5000,
      trans: "Acura automatic fluid specified for that transmission. ATF type varies by model and year — confirm in the owner's manual.",
      cvt: "Acura CVT fluid specified for that Integra or other CVT model — confirm in the owner's manual.",
      transMi: 30000,
      coolant: "Acura Long Life Coolant Type 2. Maintenance Minder calls for coolant service; many manuals also use a first interval near 120,000 mi, then later services. Confirm by model year.",
      coolFirst: 120000, coolThen: 60000,
      plugs: "Spark plugs and, on belt-driven engines, the timing belt follow Maintenance Minder. Intervals vary by engine — confirm in the owner's manual.",
      diff: "Acura SH-AWD rear differential fluid where fitted. Mountain driving and towing call for more frequent changes — confirm in the owner's manual."
    },
    Buick: {
      oil: "dexos full synthetic, viscosity on the oil cap. The GM oil life monitor sets the interval, capped near 7,500 mi or 12 months on most late gas engines — confirm by VIN.",
      oilMi: 7500, oilSevere: 5000,
      trans: "DEXRON HP or DEXRON VI, depending on the transmission.",
      transMi: 45000,
      coolant: "DEX-COOL. Many GM manuals list about 150,000 mi or 5 years for the first coolant service.",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most GM gas engines (confirm by VIN).",
      diff: "GM gear oil for axles, PTU, and transfer case where fitted."
    },
    Cadillac: {
      oil: "dexos full synthetic, viscosity on the oil cap. Some Cadillac engines specify dexosR. The GM oil life monitor sets the interval — confirm by VIN and the owner's manual.",
      oilMi: 7500, oilSevere: 5000,
      trans: "DEXRON HP or DEXRON VI, depending on the transmission.",
      transMi: 45000,
      coolant: "DEX-COOL. Many GM manuals list about 150,000 mi or 5 years for the first coolant service.",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Iridium spark plugs around 100,000 mi on most Cadillac gas engines (confirm by VIN).",
      diff: "GM gear oil for axles, PTU, and transfer case where fitted."
    },
    Chrysler: {
      oil: "Full synthetic oil matched to the oil-cap viscosity. The oil-change indicator sets the interval, and the cap varies by engine and year — confirm in the owner's manual.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Mopar ATF+4 or the specified later automatic fluid, per the transmission.",
      transMi: 60000,
      coolant: "Mopar OAT coolant. The first coolant interval varies by model year — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Chrysler engine — confirm in the owner's manual.",
      diff: "Mopar gear oil for axles and the transfer case where fitted."
    },
    Dodge: {
      oil: "Full synthetic oil matched to the oil-cap viscosity. The oil-change indicator sets the interval, and the cap varies by engine and year — confirm in the owner's manual.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Mopar ATF+4 or the specified 8-speed fluid, per the transmission.",
      transMi: 60000,
      coolant: "Mopar OAT coolant. The first coolant interval varies by model year — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Dodge engine. Belt versus chain also depends on the engine — confirm in the owner's manual.",
      diff: "Mopar gear oil for axles and the transfer case where fitted."
    },
    Fiat: {
      oil: "Fiat oil spec depends on the engine: many 1.4 MultiAir cars use 5W-30, turbo MultiAir cars often use 5W-40, and later 500X engines differ. Use the oil cap and owner's manual. The oil indicator governs, and Fiat caps many US intervals at 10,000 mi or 12 months.",
      oilMi: 10000, oilSevere: 4000,
      trans: "Fiat automatic or automated-manual fluid specified for that transmission — confirm in the owner's manual.",
      transMi: 60000,
      coolant: "Mopar OAT coolant on most US Fiats. The first coolant interval varies by model — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug and timing-belt intervals vary by Fiat engine. Some engines use a belt and some use a chain — confirm in the owner's manual.",
      diff: "Fiat gear oil for the rear drive unit on AWD 500X models — confirm by VIN."
    },
    Hummer: {
      oil: "GM oil for that H2, H3, or H3T engine, matched to the oil cap. The oil life monitor sets the interval — confirm in the owner's manual for that year.",
      oilMi: 7500, oilSevere: 5000,
      trans: "GM automatic fluid specified for that Hummer transmission.",
      transMi: 45000,
      coolant: "DEX-COOL on these GM-based Hummers. Confirm the coolant interval in the owner's manual for that year.",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Spark plug interval varies by Hummer engine and year — confirm in the owner's manual.",
      diff: "GM gear oil for axles and the transfer case."
    },
    Infiniti: {
      oil: "Genuine Nissan / Infiniti 0W-20 on most late gas engines. Oil interval varies by engine, often 7,500 or 10,000 mi — confirm in the owner's manual.",
      oilMi: 7500, oilSevere: 5000,
      trans: "Infiniti automatic fluid specified for that transmission. Q50 and some other models are not CVTs — confirm by VIN.",
      cvt: "Nissan / Infiniti CVT fluid NS-3 on CVT models. Replacement interval varies; some guides list 60,000 mi, and severe use can be sooner.",
      transMi: 60000,
      coolant: "Nissan Long Life Coolant (blue). Many Infiniti manuals list a first coolant change near 105,000 mi, then every 75,000 mi.",
      coolFirst: 105000, coolThen: 75000,
      plugs: "Spark plug interval varies by Infiniti engine — confirm in the owner's manual.",
      diff: "Infiniti gear oil for the rear differential / transfer unit on AWD models."
    },
    "Land Rover": {
      oil: "Land Rover petrol engines commonly specify 0W-20 to the Jaguar Land Rover spec; diesels differ. Oil interval varies by engine, often by time as well as miles — confirm in the owner's manual.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Land Rover / ZF automatic fluid specified for that transmission. Some manuals call the fill long-life under normal use and list a change for severe use — confirm in the owner's manual.",
      transMi: 60000,
      coolant: "Land Rover coolant meeting the Jaguar Land Rover spec, commonly a Havoline XLC mix. Coolant interval varies by model — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Land Rover engine — confirm in the owner's manual.",
      diff: "Land Rover axle and transfer-case oil specified for that model. Confirm the fluid and interval by VIN."
    },
    Lexus: {
      oil: "Lexus / Toyota 0W-20 or 0W-16, per the oil cap. Many Lexus guides list oil and filter every 10,000 mi or 12 months, or 5,000 mi / 6 months under special operating conditions.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Toyota WS automatic transmission fluid on most Lexus automatics — confirm by VIN.",
      transMi: 60000,
      coolant: "Toyota Super Long Life Coolant (pink). First at 100,000 mi or 120 months, then every 50,000 mi or 60 months on the Lexus maintenance guides.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Iridium spark plugs around 120,000 mi on most Lexus models (sooner on some turbo engines — confirm by VIN).",
      diff: "Toyota hypoid gear oil for differentials and transfer units."
    },
    Lincoln: {
      oil: "Motorcraft oil matched to the oil cap. The Intelligent Oil-Life Monitor sets the interval, often up to about 10,000 mi or 12 months — confirm by VIN.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Ford Mercon ULV or Mercon LV, depending on the transmission.",
      transMi: 60000,
      coolant: "Motorcraft coolant specified for that Lincoln. The first coolant interval varies by model year — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Lincoln engine — confirm in the owner's manual.",
      diff: "Ford gear oil for axles, PTU, and transfer case where fitted."
    },
    Mercury: {
      oil: "Motorcraft oil matched to the oil cap for that Mercury year. Oil interval depends on the model year and any oil-life monitor — confirm in the owner's manual.",
      oilMi: 7500, oilSevere: 5000,
      trans: "Motorcraft automatic fluid specified for that Mercury transmission.",
      transMi: 60000,
      coolant: "Motorcraft coolant specified for that Mercury year. Confirm the coolant type and interval in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Mercury engine and year — confirm in the owner's manual.",
      diff: "Ford gear oil for axles and the transfer case on AWD Mariners."
    },
    Mini: {
      oil: "MINI / BMW Longlife oil, viscosity on the cap. Condition Based Service sets the oil interval, often near 10,000 mi or 12 months — confirm by year.",
      oilMi: 10000, oilSevere: 5000,
      trans: "MINI automatic or manual fluid specified for that transmission. Many MINI manuals treat the fill as long-term unless the car or the manual calls for a change.",
      transMi: 60000,
      coolant: "MINI coolant. Many MINI manuals list coolant as a long-term fill and ask for a level check rather than a routine mileage change — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "MINI ties spark plugs to the Condition Based Service count. The mileage varies by engine — confirm in the owner's manual.",
      diff: "MINI ALL4 rear drive and transfer oil where fitted — confirm by VIN."
    },
    Mitsubishi: {
      oil: "Mitsubishi oil matched to the oil cap. Normal oil interval varies by model and year, often 7,500 or 10,000 mi — confirm in the owner's manual.",
      oilMi: 7500, oilSevere: 3750,
      trans: "Mitsubishi automatic fluid specified for that transmission.",
      cvt: "Mitsubishi CVT fluid, CVTF-J4 on many late CVTs. Severe use, including towing and rough roads, can require an earlier inspection or change — confirm in the owner's manual.",
      transMi: 30000,
      coolant: "Mitsubishi Super Long Life Coolant. First coolant interval varies by model, often near 105,000 or 120,000 mi — confirm in the owner's manual.",
      coolFirst: 105000, coolThen: 75000,
      plugs: "Spark plug interval varies by Mitsubishi engine. Timing belt versus chain also depends on the engine and year — confirm in the owner's manual.",
      diff: "Mitsubishi gear oil for the rear differential / transfer unit on AWD models."
    },
    Plymouth: {
      oil: "Oil grade and interval are the ones in that Plymouth year's owner's manual. These cars share Chrysler or Dodge running gear, and the spec changed across years.",
      oilMi: 5000, oilSevere: 3000,
      trans: "Mopar automatic fluid specified for that Plymouth transmission and year.",
      transMi: 30000,
      coolant: "Coolant type and interval are the ones in that Plymouth year's owner's manual.",
      coolFirst: 60000, coolThen: 30000,
      plugs: "Spark plug and timing-belt intervals vary by Plymouth engine and year — confirm in the owner's manual.",
      diff: "Gear oil specified for that Plymouth drivetrain, if the model has a separate differential."
    },
    Pontiac: {
      oil: "Most Pontiacs use GM dexos-era or earlier GM oil matched to the cap. The Vibe follows Toyota oil guidance. Confirm by model and the owner's manual.",
      oilMi: 7500, oilSevere: 5000,
      trans: "GM automatic fluid on most Pontiacs. The Vibe uses the Toyota fluid specified for that year — confirm by VIN.",
      transMi: 45000,
      coolant: "DEX-COOL on most Pontiacs. The Vibe uses Toyota coolant. Confirm by model and year.",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Spark plug interval varies. Many GM Pontiac engines are near 100,000 mi; the Vibe follows the Toyota interval — confirm in the owner's manual.",
      diff: "Gear oil specified for that Pontiac drivetrain. The Vibe AWD rear unit uses the Toyota fluid for that year."
    },
    Saab: {
      oil: "Saab oil spec varies by model and year. Many turbo cars require a Saab / GM long-life oil, and the 9-4X follows GM dexos guidance. Confirm in the owner's manual.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Automatic fluid specified for that Saab transmission and year — confirm in the owner's manual.",
      transMi: 60000,
      coolant: "Coolant type and interval vary by Saab model and year — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Saab engine. Many 9-3 and 9-5 engines use a timing chain — confirm in the owner's manual.",
      diff: "Gear oil specified for that Saab drivetrain. The 9-4X AWD unit follows the GM fluid for that year."
    },
    Saturn: {
      oil: "GM oil matched to the oil cap for that Saturn year. Later Saturns use the GM oil life monitor — confirm in the owner's manual.",
      oilMi: 7500, oilSevere: 5000,
      trans: "GM automatic fluid specified for that Saturn transmission.",
      transMi: 45000,
      coolant: "DEX-COOL on most Saturns. Confirm the coolant interval in the owner's manual for that year.",
      coolFirst: 150000, coolThen: 50000,
      plugs: "Spark plug interval varies by Saturn engine and year — confirm in the owner's manual.",
      diff: "GM gear oil for the rear drive unit on AWD Vue and Outlook models."
    },
    Scion: {
      oil: "Most Scions use Toyota 0W-20 and Toyota oil intervals. The FR-S uses the Subaru boxer oil spec — confirm by model and the owner's manual.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Toyota automatic fluid on most Scions. Confirm the FR-S transmission fluid in the owner's manual.",
      transMi: 60000,
      coolant: "Toyota Super Long Life Coolant on most Scions. The FR-S uses Subaru coolant — confirm by model.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Most Scions follow the Toyota spark plug interval. The FR-S follows the Subaru interval — confirm in the owner's manual.",
      diff: "Toyota gear oil on Scion models with a separate differential. The FR-S uses the fluid specified for that car."
    },
    Suzuki: {
      oil: "Suzuki oil matched to the oil cap. Oil interval varies by model and market schedule — confirm in the owner's manual for that year.",
      oilMi: 7500, oilSevere: 3750,
      trans: "Suzuki automatic fluid specified for that transmission.",
      cvt: "Suzuki CVT fluid specified for that SX4 or Kizashi — confirm in the owner's manual.",
      transMi: 30000,
      coolant: "Suzuki coolant. Green and blue Suzuki coolants have different intervals — confirm which coolant is in the car and follow the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Suzuki engine and year — confirm in the owner's manual.",
      diff: "Suzuki gear oil for differentials and the transfer case on 4WD and i-AWD models. Severe use can shorten the interval."
    },
    Volvo: {
      oil: "Volvo oil meeting the spec for that engine and year. Many US Volvo schedules list oil and filter every 10,000 mi or 12 months — confirm in the owner's manual.",
      oilMi: 10000, oilSevere: 5000,
      trans: "Volvo automatic fluid specified for that transmission, often AW-1 or AW-2. Many Volvo manuals say normal driving does not require a fluid change; adverse use can. Confirm in the owner's manual.",
      transMi: 60000,
      coolant: "Volvo-approved coolant. Coolant interval varies by model year — confirm in the owner's manual.",
      coolFirst: 100000, coolThen: 50000,
      plugs: "Spark plug interval varies by Volvo engine — confirm in the owner's manual.",
      diff: "Volvo gear oil for the rear drive unit on AWD models — confirm by VIN."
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
  var resultsHead = document.getElementById("wd-results-head");
  var evBox = document.getElementById("wd-ev");
  var vehicleName = document.getElementById("wd-vehicle-name");
  var countEl = document.getElementById("wd-count");
  var printBtn = document.getElementById("wd-print");
  var scheduleBtn = document.getElementById("wd-schedule");
  var funnelStatus = document.getElementById("wd-funnel-status");
  var copyStatus = document.getElementById("wd-copy-status");
  var rowsEl = document.getElementById("wd-rows");
  var roadEl = document.getElementById("wd-road");
  var recallPill = document.getElementById("wd-recall-pill");
  var chips = document.querySelectorAll("[data-chip]");
  var chipsWrap = document.getElementById("wd-chips");
  var mileChips = document.querySelectorAll("[data-miles]");
  var exampleBtn = document.getElementById("wd-example");
  var clearExampleBtn = document.getElementById("wd-clear-example");
  var driveNormal = document.getElementById("wd-drive-normal");
  var driveSevere = document.getElementById("wd-drive-severe");
  var lift = document.getElementById("wd-lift");
  var EXAMPLE = { make: "Subaru", model: "Outback", year: "2018", miles: "60000" };
  var vinMode = false;
  var Logic = window.TFAWhatsDueLogic;
  var recallSeq = 0;
  var recallAbort = null;
  var lastRecallVehicle = null;
  var historyErrors = document.getElementById("wd-history-errors");
  var recallRetry = document.getElementById("wd-recall-retry");

  var state = {
    vehicle: null,
    miles: 0,
    chips: { mountain: false, short: false, tow: false, dust: false },
    done: {},
    items: [],
    view: "all",
    example: false,
    historyUnknown: true,
    history: {}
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

  function fetchJson(url, options) {
    if (window.TFANhtsaRequest && typeof window.TFANhtsaRequest.fetchJson === "function") {
      return window.TFANhtsaRequest.fetchJson(url, options);
    }
    var opts = options || {};
    var ctrl = opts.controller || (typeof AbortController === "function" ? new AbortController() : null);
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

  function makes() {
    var seen = {};
    var out = [];
    CATALOG.forEach(function (row) {
      if (!seen[row[0]]) { seen[row[0]] = true; out.push(row[0]); }
    });
    out.sort(function (a, b) { return a.localeCompare(b); });
    return out;
  }

  function modelsFor(make) {
    return CATALOG.filter(function (row) { return row[0] === make; }).map(function (row) { return row[1]; });
  }

  function findCatalog(make, model) {
    var mk = String(make || "").toLowerCase();
    var md = String(model || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    var prefix = null;
    var prefixLen = -1;
    for (var i = 0; i < CATALOG.length; i++) {
      var row = CATALOG[i];
      var rowMake = row[0].toLowerCase();
      var rowModel = row[1].toLowerCase().replace(/[^a-z0-9]+/g, "");
      var nhtsaModel = row[3].toLowerCase().replace(/[^a-z0-9]+/g, "");
      if (rowMake !== mk) continue;
      if (rowModel === md || nhtsaModel === md) return row;
      if (md.indexOf(rowModel) === 0 || rowModel.indexOf(md) === 0 || md.indexOf(nhtsaModel) === 0 || nhtsaModel.indexOf(md) === 0) {
        var len = Math.max(rowModel.length, nhtsaModel.length);
        if (len > prefixLen) {
          prefix = row;
          prefixLen = len;
        }
      }
    }
    return prefix;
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
    if (state.vehicle) recalculatePlan();
  }

  function recalculatePlan() {
    if (!state.vehicle) return;
    if (!state.historyUnknown && !applyValidatedHistory(state.miles)) return;
    renderPlan();
  }

  function canHoverFine() {
    if (!window.matchMedia) return false;
    if (window.matchMedia("(pointer: coarse)").matches) return false;
    if (window.matchMedia("(hover: none)").matches) return false;
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }

  function detailsPrompt() {
    return canHoverFine() ? "Hover for details ▾" : "Tap for details ▾";
  }

  function refreshDetailPrompts() {
    document.querySelectorAll("#wd-rows .wd-row").forEach(function (row) {
      var more = row.querySelector(".wd-more");
      if (!more) return;
      var open = row.classList.contains("is-open");
      more.textContent = open ? "Hide details ▴" : detailsPrompt();
    });
  }

  function activeMilesInput() {
    return vinMode ? vinMiles : milesInput;
  }

  function setQuickMiles(value) {
    var input = activeMilesInput();
    if (input) input.value = String(value);
    mileChips.forEach(function (chip) {
      chip.classList.toggle("is-on", chip.getAttribute("data-miles") === String(value));
    });
  }

  function stickyOffset() {
    var nav = document.querySelector(".nav");
    if (!nav) return 10;
    var pos = window.getComputedStyle(nav).position;
    if (pos !== "sticky" && pos !== "fixed") return 10;
    return Math.round(nav.getBoundingClientRect().height + 10);
  }

  function scrollToTarget(target) {
    if (!target) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var top = target.getBoundingClientRect().top + window.pageYOffset - stickyOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }

  function scrollToResults() {
    scrollToTarget(resultsHead || results);
  }

  function watchLift() {
    if (!lift) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    function setPaused(paused) {
      lift.classList.toggle("is-paused", !!paused);
    }
    if (reduce && reduce.matches) setPaused(true);
    if (reduce && typeof reduce.addEventListener === "function") {
      reduce.addEventListener("change", function () {
        if (reduce.matches) setPaused(true);
      });
    }
    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        setPaused(!entry.isIntersecting || (reduce && reduce.matches));
      });
    }, { threshold: 0.05 });
    observer.observe(lift);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) setPaused(true);
    });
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

  function notOnGroup() {
    if (!state.vehicle) return null;
    var items = notOnThisCar(state.vehicle);
    if (!items.length) return null;
    var group = document.createElement("details");
    group.className = "wd-group is-na";
    group.id = "wd-group-na";
    var summary = document.createElement("summary");
    summary.innerHTML = "<span>Not on This Car</span>";
    var badge = document.createElement("span");
    badge.className = "wd-badge";
    badge.textContent = String(items.length);
    summary.appendChild(badge);
    var list = document.createElement("ul");
    list.className = "wd-na-list";
    items.forEach(function (item) {
      var li = document.createElement("li");
      var strong = document.createElement("strong");
      strong.textContent = item.name;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(" — " + item.why));
      list.appendChild(li);
    });
    group.appendChild(summary);
    group.appendChild(list);
    return group;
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

  function applyHistory(item, miles) {
    if (Logic && typeof Logic.applyHistory === "function") {
      return Logic.applyHistory(item, miles, state.history, state.historyUnknown);
    }
    return item;
  }

  function mathLine(item, miles) {
    var prefix = item.unknownHistory ? "Next scheduled milestone · " : "";
    var reason = Logic && Logic.dueReasonText ? Logic.dueReasonText(item) : "";
    if (item.kind === "time") {
      return prefix + item.timeLabel + (item.historyNote ? " · " + item.historyNote : "") + (reason ? " · " + reason : (item.timeDue ? " · Due by time" : ""));
    }
    if (item.first) {
      var next = item.next;
      var toGo = Math.max(0, next - miles);
      var head = "First " + fmt(item.first) + " mi, then every " + fmt(item.then) + " mi";
      if (item.status === "now") return prefix + head + (reason ? " · " + reason : "") + " · Due now · " + fmt(next) + " mi milestone";
      return prefix + head + " · Next at " + fmt(next) + " mi · " + fmt(toGo) + " mi to go";
    }
    var line = "Every " + fmt(item.interval) + " mi";
    if (item.timeHint) line += " · " + item.timeHint;
    if (item.historyNote) line += " · " + item.historyNote;
    if (reason) line += " · " + reason;
    if (item.status === "now") return prefix + line + " · Due now · " + fmt(item.next) + " mi service";
    if (item.status === "soon") return prefix + line + " · Due in about " + fmt(item.next - miles) + " mi (at " + fmt(item.next) + " mi)";
    return prefix + line + " · Next at " + fmt(item.next) + " mi · " + fmt(item.next - miles) + " mi to go";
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
      priority: "repair", action: "replace", timeMonths: 12,
      spec: vehicle.fuel === "diesel" ? "Diesel oil matched to the oil-cap viscosity. Severe Colorado miles shorten the interval. Also due by time, often 12 months, whichever comes first." : spec.oil + " Also due by time, often 12 months, whichever comes first.",
      href: PAGES.oil
    });
    var rotInt = severeOn() ? 5000 : 7500;
    var rotNext = nextMileage(miles, rotInt);
    addItem(items, {
      id: "rotate", name: "Tire rotation", kind: "mile", interval: rotInt, next: rotNext,
      status: statusFor(miles, rotNext, rotInt), moved: rotInt < 7500,
      priority: "routine", action: "routine", spec: "Rotate with the oil service so wear stays even on Colorado roads.",
      href: PAGES.rotate
    });
    var airInt = state.chips.dust ? 15000 : 30000;
    var airNext = nextMileage(miles, airInt);
    addItem(items, {
      id: "air", name: "Engine air filter", kind: "mile", interval: airInt, next: airNext,
      status: statusFor(miles, airNext, airInt), moved: airInt < 30000,
      priority: "routine", action: "replace", spec: "Dusty or gravel roads load the filter sooner.",
      href: PAGES.air
    });
    var cabInt = state.chips.dust ? 10000 : 20000;
    var cabNext = nextMileage(miles, cabInt);
    addItem(items, {
      id: "cabin", name: "Cabin air filter", kind: "mile", interval: cabInt, next: cabNext,
      status: statusFor(miles, cabNext, cabInt), moved: cabInt < 20000,
      priority: "routine", action: "replace", spec: "Pollen and road dust fill the cabin filter.",
      href: PAGES.cabin
    });
    var brInt = (state.chips.mountain || state.chips.tow) ? 7500 : 15000;
    var brNext = nextMileage(miles, brInt);
    addItem(items, {
      id: "brakes", name: "Brake inspection", kind: "mile", interval: brInt, next: brNext,
      status: statusFor(miles, brNext, brInt), moved: brInt < 15000,
      priority: "safety", action: "inspect", spec: "Pads and rotors wear faster on grades and with a load.",
      href: PAGES.brakes
    });
    var bfInt = (state.chips.mountain || state.chips.tow) ? 20000 : 30000;
    var bfNext = nextMileage(miles, bfInt);
    addItem(items, {
      id: "brakeFluid", name: "Brake fluid", kind: "mile", interval: bfInt, next: bfNext,
      status: statusFor(miles, bfNext, bfInt), moved: bfInt < 30000,
      priority: "safety", action: "replace", timeMonths: 36, spec: "Moisture in the fluid lowers the boiling point on long descents. Many makers also use a time interval, often about 2–3 years.",
      href: PAGES.brakeFluid
    });
    var coolNext = nextMileage(miles, spec.coolThen, spec.coolFirst, spec.coolThen);
    addItem(items, {
      id: "coolant", name: "Coolant service", kind: "mile", first: spec.coolFirst, then: spec.coolThen,
      interval: spec.coolThen, next: coolNext, status: statusFor(miles, coolNext, spec.coolThen),
      moved: false, priority: "repair", action: "replace", timeMonths: 60, spec: spec.coolant + " Many makers also use a time interval.", href: PAGES.coolant
    });
    var transInt = spec.transMi;
    if (state.chips.mountain || state.chips.tow) transInt = Math.min(transInt, vehicle.make === "Mazda" ? 60000 : Math.round(transInt * 0.75));
    var transNext = nextMileage(miles, transInt);
    addItem(items, {
      id: "trans", name: vehicle.trans === "cvt" ? "CVT fluid" : "Transmission fluid",
      kind: "mile", interval: transInt, next: transNext, status: statusFor(miles, transNext, transInt),
      moved: transInt < spec.transMi, priority: "repair", action: "replace",
      spec: vehicle.trans === "cvt" ? (spec.cvt || spec.trans) : spec.trans, href: PAGES.trans
    });
    if (vehicle.fuel !== "diesel") {
      var plugInt = extras.plugs || (vehicle.make === "Subaru" ? 60000 : 100000);
      var plugNext = nextMileage(miles, plugInt);
      addItem(items, {
        id: "plugs", name: "Spark plugs", kind: "mile", interval: plugInt, next: plugNext,
        status: statusFor(miles, plugNext, plugInt), moved: false, priority: "repair", action: "replace",
        spec: spec.plugs, href: PAGES.plugs
      });
    }
    var serpNext = firstThenNext(miles, 100000, 60000);
    addItem(items, {
      id: "serp", name: "Serpentine belt, tensioner and pulleys", kind: "mile",
      first: 100000, then: 60000, interval: 60000, next: serpNext,
      status: firstThenStatus(miles, serpNext, 60000), moved: false, priority: "repair", action: "inspect",
      spec: "Inspect at 60,000 mi. Replace the belt, tensioner, and pulleys around 90,000–100,000 mi.",
      href: PAGES.serp
    });
    if (usesTimingBelt(vehicle)) {
      var beltNext = firstThenNext(miles, 105000, 105000);
      addItem(items, {
        id: "timing", name: "Timing belt replacement", kind: "mile",
        first: 105000, then: 105000, interval: 105000, next: beltNext,
        status: firstThenStatus(miles, beltNext, 105000), moved: false, priority: "repair", action: "replace",
        spec: "This engine uses a timing belt. Replace it around 90,000–105,000 mi before it can snap and bend valves.",
        href: PAGES.timing
      });
    } else {
      var chainNext = firstThenNext(miles, 120000, 30000);
      addItem(items, {
        id: "chain", name: "Timing chain, guides and tensioner check", kind: "mile",
        first: 120000, then: 30000, interval: 30000, next: chainNext,
        status: firstThenStatus(miles, chainNext, 30000), moved: false, priority: "repair", action: "inspect",
        spec: "Check cold-start rattle, VVT and oil-control health, and front-cover seepage. Exact belt vs. chain configuration is verified by VIN.",
        href: PAGES.engine
      });
    }
    var coolInspectNext = firstThenNext(miles, 100000, 30000);
    addItem(items, {
      id: "coolInspect", name: "Radiator hoses, water pump and thermostat inspection", kind: "mile",
      first: 100000, then: 30000, interval: 30000, next: coolInspectNext,
      status: firstThenStatus(miles, coolInspectNext, 30000), moved: false, priority: "repair", action: "inspect",
      spec: "At 100,000 mi and up, check hose swelling, pump seepage, and a sticking thermostat before a roadside overheat.",
      href: PAGES.cooling
    });
    var suspNext = firstThenNext(miles, 100000, 30000);
    addItem(items, {
      id: "suspension", name: "Suspension, steering and wheel bearing inspection", kind: "mile",
      first: 100000, then: 30000, interval: 30000, next: suspNext,
      status: firstThenStatus(miles, suspNext, 30000), moved: false, priority: "safety", action: "inspect",
      spec: "Colorado potholes and mountain miles wear struts, shocks, ball joints, control-arm bushings, and tie rods.",
      href: PAGES.suspension
    });
    if (vehicle.fuel !== "diesel") {
      var fuelNext = firstThenNext(miles, 100000, 30000);
      addItem(items, {
        id: "fuel", name: "Fuel injection, throttle body and PCV check", kind: "mile",
        first: 100000, then: 30000, interval: 30000, next: fuelNext,
        status: firstThenStatus(miles, fuelNext, 30000), moved: false, priority: "repair", action: "inspect",
        spec: "Carboned injectors, a dirty throttle body, or a stuck PCV valve show up as rough idle and oil use after 90,000–100,000 mi.",
        href: PAGES.injectors
      });
    }
    if (isAwdFamily(vehicle.drive)) {
      var diffInt = (state.chips.tow || state.chips.mountain) ? 30000 : 30000;
      var diffNext = nextMileage(miles, diffInt);
      addItem(items, {
        id: "diff", name: "Differential & transfer unit fluid", kind: "mile", interval: diffInt, next: diffNext,
        status: statusFor(miles, diffNext, diffInt), moved: false, priority: "repair", action: "replace",
        spec: spec.diff, href: PAGES.diff
      });
    }
    if (hasTransferCase(vehicle)) {
      var tcNext = nextMileage(miles, 30000);
      addItem(items, {
        id: "tcase", name: "Transfer case fluid", kind: "mile", interval: 30000, next: tcNext,
        status: statusFor(miles, tcNext, 30000), moved: false, priority: "repair", action: "replace",
        spec: "The transfer case splits power to both axles and needs fresh fluid.", href: PAGES.diff
      });
    }
    if (vehicle.fuel === "diesel") {
      var ffInt = state.chips.dust ? 10000 : 15000;
      var ffNext = nextMileage(miles, ffInt);
      addItem(items, {
        id: "fuelFilter", name: "Diesel fuel filter", kind: "mile", interval: ffInt, next: ffNext,
        status: statusFor(miles, ffNext, ffInt), moved: ffInt < 15000, priority: "repair", action: "replace",
        spec: "Water and dirt in diesel fuel can damage the injection pump.", href: PAGES.diesel
      });
    }
    addItem(items, {
      id: "battery", name: "Battery and charging test", kind: "time", status: "time",
      timeLabel: "Every 6–12 months", moved: !!state.chips.short, priority: "safety", action: "inspect", timeMonths: 12,
      spec: "Colorado cold starts expose a weak battery first.", href: PAGES.battery
    });
    addItem(items, {
      id: "wipers", name: "Wiper blades", kind: "time", status: "time",
      timeLabel: "Every 6–12 months", moved: false, priority: "safety", action: "replace",
      spec: "Streaked blades hide ice, wildlife, and brake lights.", href: PAGES.wipers
    });
    addItem(items, {
      id: "winter", name: "Pre-winter & antifreeze / battery check", kind: "time", status: "time",
      timeLabel: "Every 12 months, before freeze season", moved: false, priority: "safety", action: "inspect", timeMonths: 12,
      spec: "Colorado Springs does not require annual gas emissions testing. Check freeze protection, battery cold-cranking amps, and heater/defrost readiness.",
      href: PAGES.battery
    });
    var alignInt = state.chips.dust ? 10000 : 15000;
    var alignNext = nextMileage(miles, alignInt);
    addItem(items, {
      id: "align", name: "Alignment check", kind: "mile", interval: alignInt, next: alignNext,
      status: statusFor(miles, alignNext, alignInt), moved: alignInt < 15000, priority: "routine", action: "inspect",
      spec: "Potholes and gravel pull the wheels out of true.", href: PAGES.align
    });
    items.forEach(function (item) {
      if (Logic && Logic.classifyItem) Logic.classifyItem(item);
      applyHistory(item, miles);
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

  function pillLabel(status) {
    if (status === "now") return "Due now";
    if (status === "soon") return "Due soon";
    if (status === "time") return "Time-based";
    return "Next milestone";
  }

  function renderRow(item) {
    var row = document.createElement("article");
    row.className = "wd-row is-" + item.status + (state.done[item.id] ? " is-done" : "");
    var accent = document.createElement("span");
    accent.className = "wd-accent";
    accent.setAttribute("aria-hidden", "true");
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
    var kind = document.createElement("span");
    kind.className = "wd-kind " + (item.action === "inspect" ? "is-inspect" : "is-replace");
    kind.textContent = Logic && Logic.actionLabel ? Logic.actionLabel(item) : (item.action === "inspect" ? "Inspection" : item.action === "routine" ? "Routine maintenance" : "Recommended replacement");
    if (item.action === "routine") kind.className = "wd-kind is-routine";
    line1.appendChild(kind);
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
    var more = document.createElement("button");
    more.className = "wd-more";
    more.type = "button";
    more.setAttribute("aria-expanded", "false");
    more.textContent = detailsPrompt();
    var spec = document.createElement("p");
    spec.className = "wd-spec";
    spec.textContent = item.spec;
    more.addEventListener("click", function () {
      var open = !row.classList.contains("is-open");
      row.classList.toggle("is-open", open);
      more.setAttribute("aria-expanded", open ? "true" : "false");
      more.textContent = open ? "Hide details ▴" : detailsPrompt();
    });
    left.appendChild(line1);
    left.appendChild(math);
    left.appendChild(more);
    left.appendChild(spec);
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
    row.appendChild(accent);
    row.appendChild(left);
    row.appendChild(label);
    return row;
  }

  function upcomingDueMiles(item, miles, end) {
    var dues = [];
    if (item.kind === "time") return dues;
    var step = item.then || item.interval;
    if (!step) return dues;
    var next = item.next;
    if (item.status === "now" && next <= miles) {
      next += step;
    }
    var guard = 0;
    while (next <= end && guard < 20) {
      if (next > miles) dues.push(next);
      next += step;
      guard += 1;
    }
    return dues;
  }

  function namesInWindow(start, end, isNow) {
    return state.items.filter(function (item) {
      if (item.kind === "time" || state.done[item.id]) return false;
      if (isNow) return item.status === "now";
      return upcomingDueMiles(item, state.miles, end).some(function (due) {
        return due > start && due <= end;
      });
    }).map(function (item) { return item.name; });
  }

  function renderRoadmap() {
    roadEl.innerHTML = "";
    var miles = state.miles;
    var marks = [
      { label: "Now", at: miles, start: miles, end: miles, now: true },
      { label: "Next 10k", at: miles + 10000, start: miles, end: miles + 10000 },
      { label: "Next 20k", at: miles + 20000, start: miles + 10000, end: miles + 20000 },
      { label: "Next 30k", at: miles + 30000, start: miles + 20000, end: miles + 30000 }
    ];
    marks.forEach(function (mark) {
      var names = namesInWindow(mark.start, mark.end, mark.now);
      if (!names.length) return;
      var card = document.createElement("article");
      card.className = "wd-mile";
      var kicker = document.createElement("strong");
      kicker.textContent = mark.label;
      var at = document.createElement("p");
      at.textContent = fmt(mark.at) + " miles";
      var ul = document.createElement("ul");
      names.slice(0, 8).forEach(function (name) {
        var li = document.createElement("li");
        li.textContent = name;
        ul.appendChild(li);
      });
      card.appendChild(kicker);
      card.appendChild(at);
      card.appendChild(ul);
      roadEl.appendChild(card);
    });
    if (!roadEl.children.length) {
      var empty = document.createElement("p");
      empty.className = "wd-empty-group";
      empty.textContent = "No mileage services land in the next 30,000 miles.";
      roadEl.appendChild(empty);
    }
  }

  function itemsFor(status) {
    return sortItems(state.items.filter(function (item) { return item.status === status; }));
  }

  function renderOpenGroup(status, title, emptyCopy) {
    var items = itemsFor(status);
    var group = document.createElement("section");
    group.className = "wd-group is-" + status;
    group.id = "wd-group-" + status;
    var head = document.createElement("div");
    head.className = "wd-group-head";
    head.innerHTML = "<span>" + title + "</span>";
    var badge = document.createElement("span");
    badge.className = "wd-badge";
    badge.textContent = String(items.filter(function (item) { return !state.done[item.id]; }).length);
    head.appendChild(badge);
    var body = document.createElement("div");
    body.className = "wd-group-body";
    if (!items.length) {
      var empty = document.createElement("p");
      empty.className = "wd-empty-group";
      empty.textContent = emptyCopy;
      body.appendChild(empty);
    } else {
      items.forEach(function (item) { body.appendChild(renderRow(item)); });
    }
    group.appendChild(head);
    group.appendChild(body);
    return group;
  }

  function renderCollapsedGroup(status, title) {
    var items = itemsFor(status);
    if (!items.length) return null;
    var group = document.createElement("details");
    group.className = "wd-group is-" + status;
    group.id = "wd-group-" + status;
    var summary = document.createElement("summary");
    summary.innerHTML = "<span>" + title + "</span>";
    var badge = document.createElement("span");
    badge.className = "wd-badge";
    badge.textContent = String(items.filter(function (item) { return !state.done[item.id]; }).length);
    summary.appendChild(badge);
    var body = document.createElement("div");
    body.className = "wd-group-body";
    items.forEach(function (item) { body.appendChild(renderRow(item)); });
    group.appendChild(summary);
    group.appendChild(body);
    return group;
  }

  function jumpToGroup(status) {
    var group = document.getElementById("wd-group-" + status);
    if (!group) return;
    if (group.tagName === "DETAILS") group.open = true;
    scrollToTarget(group);
  }

  function renderPlan() {
    if (!state.vehicle) return;
    state.items = buildItems(state.vehicle, state.miles);
    var nowN = state.items.filter(function (i) { return i.status === "now" && !state.done[i.id]; }).length;
    var soonN = state.items.filter(function (i) { return i.status === "soon" && !state.done[i.id]; }).length;
    var okN = state.items.filter(function (i) { return i.status === "ok" && !state.done[i.id]; }).length;
    document.getElementById("wd-n-now").textContent = String(nowN);
    document.getElementById("wd-n-soon").textContent = String(soonN);
    document.getElementById("wd-tele-now").textContent = String(nowN);
    document.getElementById("wd-tele-soon").textContent = String(soonN);
    document.getElementById("wd-tele-ok").textContent = String(okN);
    countEl.textContent = remainingCount() + " remaining";
    rowsEl.innerHTML = "";
    rowsEl.appendChild(renderOpenGroup("now", "Due Now", "Nothing is due right now."));
    if (itemsFor("soon").length) rowsEl.appendChild(renderOpenGroup("soon", "Coming Up Soon", "Nothing is coming up in the next stretch."));
    if (itemsFor("time").length) rowsEl.appendChild(renderOpenGroup("time", "Time-Based", "No time-based checks on this list."));
    var note = document.getElementById("wd-history-note");
    if (note) {
      note.textContent = state.historyUnknown
        ? "Unknown maintenance history: these are next scheduled milestones from typical intervals. They do not mean earlier services were completed. Your vehicle's manufacturer maintenance schedule takes precedence."
        : "Using the service history you entered. Your vehicle's manufacturer maintenance schedule takes precedence.";
    }
    var okGroup = renderCollapsedGroup("ok", "Next Milestone");
    if (okGroup) rowsEl.appendChild(okGroup);
    var naGroup = notOnGroup();
    if (naGroup) rowsEl.appendChild(naGroup);
    renderRoadmap();
  }

  function vehicleKey(vehicle) {
    if (!vehicle) return "";
    return [vehicle.vin || "", vehicle.year || "", vehicle.make || "", vehicle.model || ""].join("|");
  }

  function abortRecalls() {
    recallSeq += 1;
    if (recallAbort) {
      try { recallAbort.abort(); } catch (err) {}
      recallAbort = null;
    }
  }

  function clearMileageFields() {
    state.miles = 0;
    if (milesInput) milesInput.value = "";
    if (vinMiles) vinMiles.value = "";
    mileChips.forEach(function (chip) { chip.classList.remove("is-on"); });
  }

  function resetHistoryFields() {
    state.history = Logic && Logic.emptyHistory ? Logic.emptyHistory() : {};
    state.historyUnknown = true;
    ["wd-last-oil-mi", "wd-last-oil-date", "wd-last-brake-mi", "wd-last-brake-date", "wd-last-cool-mi", "wd-last-cool-date", "wd-last-batt-date", "wd-last-plugs-mi"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = "";
    });
    if (historyErrors) {
      historyErrors.hidden = true;
      historyErrors.textContent = "";
    }
    var unknownBtn = document.getElementById("wd-hist-unknown");
    var knownBtn = document.getElementById("wd-hist-known");
    var fields = document.getElementById("wd-history-fields");
    if (unknownBtn) {
      unknownBtn.classList.add("is-on");
      unknownBtn.setAttribute("aria-pressed", "true");
    }
    if (knownBtn) {
      knownBtn.classList.remove("is-on");
      knownBtn.setAttribute("aria-pressed", "false");
    }
    if (fields) fields.hidden = true;
  }

  function showVehicle(vehicle, miles) {
    state.vehicle = vehicle;
    rememberDueVehicle(vehicle);
    state.miles = miles;
    state.done = {};
    evBox.hidden = true;
    results.hidden = false;
    vehicleName.textContent = vehicle.year + " " + vehicle.make + " " + vehicle.model + " · " + fmt(miles) + " mi";
    var href = "recall-checker.html";
    href += "?year=" + encodeURIComponent(vehicle.year) + "&make=" + encodeURIComponent(vehicle.make) + "&model=" + encodeURIComponent(vehicle.model);
    recallPill.href = href;
    recallPill.hidden = true;
    recallPill.textContent = "Safety Recalls";
    if (recallRetry) recallRetry.hidden = true;
    showMakeNext(vehicle.make);
    renderPlan();
    loadRecalls(vehicle);
    if (clearExampleBtn) clearExampleBtn.hidden = !state.example;
    scrollToResults();
  }

  function showEv() {
    results.hidden = true;
    evBox.hidden = false;
    setStatus("", "");
  }

  function loadExample() {
    resetHistoryFields();
    setMode(false);
    makeSel.value = EXAMPLE.make;
    fillSelect(modelSel, modelsFor(EXAMPLE.make), "Model");
    modelSel.value = EXAMPLE.model;
    yearSel.value = EXAMPLE.year;
    milesInput.value = EXAMPLE.miles;
    setQuickMiles(EXAMPLE.miles);
    updateExtras();
    state.example = true;
    runYmm();
    if (clearExampleBtn) clearExampleBtn.hidden = false;
  }

  function clearExample() {
    abortRecalls();
    resetHistoryFields();
    state.example = false;
    state.vehicle = null;
    state.miles = 0;
    state.done = {};
    state.items = [];
    lastRecallVehicle = null;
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
    if (clearExampleBtn) clearExampleBtn.hidden = true;
    mileChips.forEach(function (chip) { chip.classList.remove("is-on"); });
    if (funnelStatus) {
      funnelStatus.hidden = true;
      funnelStatus.textContent = "";
    }
    if (copyStatus) {
      copyStatus.hidden = true;
      copyStatus.textContent = "";
    }
    recallPill.hidden = true;
    recallPill.href = "recall-checker.html";
    recallPill.textContent = "Safety Recalls";
    if (recallRetry) recallRetry.hidden = true;
    setStatus("", "");
  }

  function loadRecalls(vehicle) {
    lastRecallVehicle = vehicle;
    abortRecalls();
    var seq = recallSeq;
    recallAbort = typeof AbortController === "function" ? new AbortController() : null;
    recallPill.hidden = true;
    if (recallRetry) recallRetry.hidden = true;
    var url = RECALLS_URL + "?make=" + encodeURIComponent(vehicle.nhtsaMake || vehicle.make) +
      "&model=" + encodeURIComponent(vehicle.nhtsaModel || vehicle.model) +
      "&modelYear=" + encodeURIComponent(vehicle.year);
    fetchJson(url, { controller: recallAbort })
      .then(function (data) {
        if (seq !== recallSeq) return null;
        if (!data || !Array.isArray(data.results)) throw new Error("incomplete");
        var rows = data.results;
        if (!rows.length && vehicle.nhtsaModel && /1500|2500|SERIES|CLASS|MAZDA3/.test(vehicle.nhtsaModel)) {
          var shortModel = vehicle.nhtsaModel.replace(/\s*1500|\s*2500| SERIES| CLASS/, "").replace("MAZDA3", "3");
          return fetchJson(RECALLS_URL + "?make=" + encodeURIComponent(vehicle.nhtsaMake || vehicle.make) +
            "&model=" + encodeURIComponent(shortModel) +
            "&modelYear=" + encodeURIComponent(vehicle.year), { controller: recallAbort }).then(function (retry) {
              if (seq !== recallSeq) return null;
              if (!retry || !Array.isArray(retry.results)) throw new Error("incomplete");
              return retry.results;
            });
        }
        return rows;
      })
      .then(function (rows) {
        if (seq !== recallSeq || rows == null) return;
        recallPill.hidden = false;
        if (recallRetry) recallRetry.hidden = true;
        var href = "recall-checker.html";
        if (vehicle.year && vehicle.make && vehicle.model) {
          href += "?year=" + encodeURIComponent(vehicle.year) + "&make=" + encodeURIComponent(vehicle.make) + "&model=" + encodeURIComponent(vehicle.model);
        }
        recallPill.href = href;
        if (!rows.length) {
          recallPill.textContent = "No year/make/model recall campaigns returned. This is not a VIN-specific unrepaired-recall check → Confirm VIN on NHTSA";
          return;
        }
        recallPill.textContent = "Year/make/model recall campaigns · " + rows.length + " (not a VIN-specific unrepaired-recall check) → View details";
      })
      .catch(function (err) {
        if (seq !== recallSeq) return;
        if (isIntentionalAbort(err)) return;
        recallPill.hidden = false;
        recallPill.textContent = "Recalls temporarily unavailable. This is not a zero-recall result → Confirm VIN on NHTSA";
        recallPill.href = "https://www.nhtsa.gov/recalls";
        if (recallRetry) recallRetry.hidden = false;
      });
  }

  function parseMiles(input) {
    if (Logic && Logic.parseMileage) {
      var parsed = Logic.parseMileage(input && input.value);
      return parsed.ok ? parsed.value : NaN;
    }
    var raw = String(input.value || "").trim();
    if (!raw) return NaN;
    if (!/^[0-9]+$/.test(raw.replace(/,/g, ""))) return NaN;
    return Number(raw.replace(/,/g, ""));
  }

  function milesError(input) {
    if (Logic && Logic.parseMileage) {
      var parsed = Logic.parseMileage(input && input.value);
      return parsed.ok ? "" : parsed.error;
    }
    return "Enter the current mileage.";
  }

  function runYmm(ev) {
    if (ev) ev.preventDefault();
    var year = Number(yearSel.value);
    var make = makeSel.value;
    var model = modelSel.value;
    var miles = parseMiles(milesInput);
    if (!make || !model || !year) { setStatus("Pick a make, model, and year.", "error"); return; }
    if (!(miles >= 0) || miles > 2000000) { setStatus(milesError(milesInput) || "Enter the current mileage.", "error"); return; }
    if (!state.historyUnknown && !applyValidatedHistory(miles)) return;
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
    if (!(miles >= 0) || miles > 2000000) { setStatus(milesError(vinMiles) || "Enter the current mileage.", "error"); return; }
    if (!state.historyUnknown && !applyValidatedHistory(miles)) return;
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

  function setMode(nextVinMode) {
    vinMode = !!nextVinMode;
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
    if (state.vehicle.vin) {
      var vin = String(state.vehicle.vin);
      lines.push("VIN: " + vin.slice(0, 3) + "••••••••••" + vin.slice(-4));
    }
    lines.push(state.historyUnknown ? "History: unknown — next scheduled milestones only" : "History: customer-entered");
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
    if (window.TFAShare && typeof window.TFAShare.copyText === "function") {
      return window.TFAShare.copyText(text);
    }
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

  tabYmm.addEventListener("click", function () {
    if (vinMode) {
      resetHistoryFields();
      abortRecalls();
    }
    setMode(false);
  });
  tabVin.addEventListener("click", function () {
    if (!vinMode) {
      resetHistoryFields();
      abortRecalls();
    }
    setMode(true);
  });
  function onVehicleIdentityChange() {
    var hadVehicle = !!state.vehicle;
    resetHistoryFields();
    abortRecalls();
    if (hadVehicle) {
      clearMileageFields();
      state.vehicle = null;
      state.items = [];
      results.hidden = true;
      recallPill.hidden = true;
      showMakeNext("");
      if (recallRetry) recallRetry.hidden = true;
    }
  }
  makeSel.addEventListener("change", function () {
    fillSelect(modelSel, modelsFor(makeSel.value), "Model");
    updateExtras();
    onVehicleIdentityChange();
  });
  modelSel.addEventListener("change", function () {
    updateExtras();
    onVehicleIdentityChange();
  });
  yearSel.addEventListener("change", onVehicleIdentityChange);
  ymmForm.addEventListener("submit", runYmm);
  vinForm.addEventListener("submit", runVin);
  vinInput.addEventListener("input", function () {
    vinInput.value = cleanVin(vinInput.value);
    if (state.vehicle && (!state.vehicle.vin || state.vehicle.vin !== vinInput.value)) onVehicleIdentityChange();
  });
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var key = chip.getAttribute("data-chip");
      state.chips[key] = !state.chips[key];
      syncDriveUi();
      if (state.vehicle) recalculatePlan();
    });
  });
  if (driveNormal) driveNormal.addEventListener("click", function () { setDriveMode(false); });
  if (driveSevere) driveSevere.addEventListener("click", function () { setDriveMode(true); });

  var histUnknown = document.getElementById("wd-hist-unknown");
  var histKnown = document.getElementById("wd-hist-known");
  var histFields = document.getElementById("wd-history-fields");
  function readHistoryFields() {
    return {
      oilMi: (document.getElementById("wd-last-oil-mi") || {}).value || "",
      oilDate: (document.getElementById("wd-last-oil-date") || {}).value || "",
      brakeMi: (document.getElementById("wd-last-brake-mi") || {}).value || "",
      brakeDate: (document.getElementById("wd-last-brake-date") || {}).value || "",
      coolMi: (document.getElementById("wd-last-cool-mi") || {}).value || "",
      coolDate: (document.getElementById("wd-last-cool-date") || {}).value || "",
      battDate: (document.getElementById("wd-last-batt-date") || {}).value || "",
      plugsMi: (document.getElementById("wd-last-plugs-mi") || {}).value || ""
    };
  }
  function showHistoryErrors(errors) {
    if (!historyErrors) return;
    if (!errors || !errors.length) {
      historyErrors.hidden = true;
      historyErrors.textContent = "";
      return;
    }
    historyErrors.hidden = false;
    var seen = {};
    historyErrors.textContent = errors.map(function (item) { return item.error; }).filter(function (text) {
      if (!text || seen[text]) return false;
      seen[text] = true;
      return true;
    }).join(" ");
  }
  function applyValidatedHistory(currentMiles) {
    var draft = readHistoryFields();
    if (!Logic || !Logic.validateHistory) {
      state.history = draft;
      return true;
    }
    var checked = Logic.validateHistory(draft, currentMiles);
    if (!checked.ok) {
      var historyBox = document.getElementById("wd-history");
      if (historyBox) historyBox.open = true;
      showHistoryErrors(checked.errors);
      setStatus("", "");
      if (historyErrors && historyErrors.scrollIntoView) {
        historyErrors.scrollIntoView({ block: "nearest" });
      }
      return false;
    }
    state.history = checked.history;
    showHistoryErrors([]);
    if (statusEl && /cannot be higher|future|whole number|negative|calendar date|current mileage/i.test(statusEl.textContent || "")) {
      setStatus("", "");
    }
    return true;
  }
  function setHistoryMode(unknown) {
    state.historyUnknown = !!unknown;
    if (histUnknown) {
      histUnknown.classList.toggle("is-on", state.historyUnknown);
      histUnknown.setAttribute("aria-pressed", state.historyUnknown ? "true" : "false");
    }
    if (histKnown) {
      histKnown.classList.toggle("is-on", !state.historyUnknown);
      histKnown.setAttribute("aria-pressed", state.historyUnknown ? "false" : "true");
    }
    if (histFields) histFields.hidden = state.historyUnknown;
    if (state.vehicle && (state.historyUnknown || applyValidatedHistory(state.miles))) renderPlan();
  }
  if (histUnknown) histUnknown.addEventListener("click", function () { setHistoryMode(true); });
  if (histKnown) histKnown.addEventListener("click", function () { setHistoryMode(false); });
  if (histFields) {
    histFields.addEventListener("change", function () {
      if (!state.vehicle) return;
      if (applyValidatedHistory(state.miles)) renderPlan();
    });
    histFields.addEventListener("input", function () {
      if (!state.vehicle || state.historyUnknown) return;
      var draft = readHistoryFields();
      if (!Logic || !Logic.validateHistory) return;
      var checked = Logic.validateHistory(draft, state.miles);
      if (checked.ok) {
        showHistoryErrors([]);
        if (statusEl && /cannot be higher|future|whole number|negative|calendar date/i.test(statusEl.textContent || "")) {
          setStatus("", "");
        }
      }
    });
  }
  if (recallRetry) {
    recallRetry.addEventListener("click", function () {
      if (lastRecallVehicle) loadRecalls(lastRecallVehicle);
    });
  }
  if (exampleBtn) exampleBtn.addEventListener("click", loadExample);
  if (clearExampleBtn) clearExampleBtn.addEventListener("click", clearExample);
  mileChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setQuickMiles(chip.getAttribute("data-miles"));
    });
  });
  document.querySelectorAll("[data-jump]").forEach(function (tile) {
    tile.addEventListener("click", function () {
      jumpToGroup(tile.getAttribute("data-jump"));
    });
  });
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      document.querySelectorAll("#wd-results details").forEach(function (box) { box.open = true; });
      window.print();
    });
  }
  watchLift();
  if (scheduleBtn) {
    scheduleBtn.addEventListener("click", function () {
      copyChecklist().then(function () {
        showStatus(funnelStatus, "Checklist copied — paste it into the notes box when booking.");
      }).catch(function () {
        var text = checklistText();
        if (window.TFAShare && typeof window.TFAShare.showManualCopy === "function") {
          window.TFAShare.showManualCopy(text, scheduleBtn);
        }
        showStatus(funnelStatus, "Copy blocked. Select the checklist text and copy it yourself.");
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
      if (api && api.stripVinFromUrl) api.stripVinFromUrl();
      showSavedChip();
      abortRecalls();
      resetHistoryFields();
      clearMileageFields();
      state.vehicle = null;
      state.items = [];
      if (vinInput) vinInput.value = "";
      if (makeSel) makeSel.value = "";
      fillSelect(modelSel, [], "Model");
      if (yearSel) yearSel.value = "";
      extra.hidden = true;
      engineWrap.hidden = true;
      fuelWrap.hidden = true;
      driveWrap.hidden = true;
      results.hidden = true;
      recallPill.hidden = true;
      showMakeNext("");
      if (recallRetry) recallRetry.hidden = true;
    });
  }

  fillSelect(makeSel, makes(), "Make");
  fillSelect(modelSel, [], "Model");
  fillYears();
  (function consumeDueVin() {
    var api = vehicleApi();
    if (api && api.consumeIncomingVin) api.consumeIncomingVin();
  })();
  applySavedVehicle();
  if (window.matchMedia) {
    ["(hover: hover)", "(pointer: fine)", "(pointer: coarse)", "(hover: none)"].forEach(function (query) {
      var mq = window.matchMedia(query);
      if (mq && typeof mq.addEventListener === "function") mq.addEventListener("change", refreshDetailPrompts);
      else if (mq && typeof mq.addListener === "function") mq.addListener(refreshDetailPrompts);
    });
  }
  window.TFAWhatsDueRemember = rememberDueVehicle;
})();
