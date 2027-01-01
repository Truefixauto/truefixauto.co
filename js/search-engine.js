/* TrueFix Auto local search engine. No network calls. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TFASearchEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VIN_RE = /\b[A-HJ-NPR-Z0-9]{17}\b/i;
  var EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  var PHONE_RE = /(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/;
  var OBD_RE = /\b([PCBU][0-9][0-9A-F]{3})\b/i;

  var SYNONYMS = {
    chevy: "chevrolet",
    chev: "chevrolet",
    vw: "volkswagen",
    benz: "mercedes",
    mercedesbenz: "mercedes",
    ac: "air conditioning",
    "a/c": "air conditioning",
    "a-c": "air conditioning",
    alineamiento: "alignment",
    frenos: "brakes",
    aceite: "oil",
    llantas: "tires",
    bateria: "battery",
    cel: "check engine",
    mil: "check engine",
    ses: "check engine",
    tpms: "tire pressure",
    srs: "airbag",
    obd: "code lookup",
    obd2: "code lookup",
    obdii: "code lookup",
    dtc: "code lookup",
    vin: "vin decoder",
    rotors: "brake rotors",
    pads: "brake pads",
    shocks: "shocks and struts",
    struts: "shocks and struts",
    cat: "catalytic converter",
    trans: "transmission",
    tranny: "transmission",
    coolant: "coolant",
    antifreeze: "coolant",
    heater: "heater",
    heat: "heater",
    alignment: "alignment",
    allignment: "alignment",
    alignement: "alignment",
    alingment: "alignment",
    alignmnet: "alignment",
    alignmant: "alignment",
    maintanance: "maintenance",
    maintainance: "maintenance",
    diagnostc: "diagnostics",
    diag: "diagnostics",
    braks: "brakes",
    brak: "brake",
    breake: "brake",
    breakes: "brakes",
    breaks: "brakes",
    break: "brake",
    chnage: "change",
    chek: "check",
    engin: "engine",
    emmisions: "emissions",
    emmision: "emissions",
    emission: "emissions",
    tyre: "tire",
    tyres: "tires",
    battary: "battery",
    batery: "battery",
    deisel: "diesel",
    diesal: "diesel",
    transmision: "transmission",
    transmisson: "transmission"
  };

  var PHRASES = [
    ["oil chnage", "oil change"],
    ["oil chage", "oil change"],
    ["check engin", "check engine"],
    ["chek engine", "check engine"],
    ["air conditioning", "air conditioning"],
    ["a c", "air conditioning"]
  ];

  var MAKE_ALIASES = {
    chevy: "chevrolet",
    chevrolet: "chevrolet",
    silverado: "chevrolet",
    tahoe: "chevrolet",
    suburban: "chevrolet",
    equinox: "chevrolet",
    malibu: "chevrolet",
    camaro: "chevrolet",
    gmc: "gmc",
    sierra: "gmc",
    yukon: "gmc",
    canyon: "gmc",
    ford: "ford",
    f150: "ford",
    "f-150": "ford",
    mustang: "ford",
    explorer: "ford",
    toyota: "toyota",
    camry: "toyota",
    corolla: "toyota",
    tacoma: "toyota",
    tundra: "toyota",
    rav4: "toyota",
    honda: "honda",
    civic: "honda",
    accord: "honda",
    crv: "honda",
    "cr-v": "honda",
    nissan: "nissan",
    altima: "nissan",
    rogue: "nissan",
    hyundai: "hyundai",
    kia: "kia",
    subaru: "subaru",
    outback: "subaru",
    jeep: "jeep",
    wrangler: "jeep",
    dodge: "dodge",
    ram: "ram",
    chrysler: "chrysler",
    bmw: "bmw",
    audi: "audi",
    volkswagen: "volkswagen",
    vw: "volkswagen",
    mercedes: "mercedes-benz",
    lexus: "lexus",
    mazda: "mazda",
    buick: "buick",
    cadillac: "cadillac"
  };

  var LIGHTS = [
    { id: "tire", keys: ["yellow horseshoe", "horseshoe light", "horseshoe", "tpms", "tire pressure light", "low tire", "tire light"] },
    { id: "cel", keys: ["check engine", "check engine light", "engine light", "service engine", "mil light"] },
    { id: "brake", keys: ["brake light", "brake warning", "red brake light"] },
    { id: "abs", keys: ["abs light", "abs warning"] },
    { id: "oil", keys: ["oil pressure light", "oil light", "oil can light"] },
    { id: "battery", keys: ["battery light", "charging light", "alternator light"] },
    { id: "temp", keys: ["temperature light", "temp light", "overheat light"] },
    { id: "airbag", keys: ["airbag light", "srs light"] },
    { id: "steer", keys: ["power steering light", "eps light"] },
    { id: "esc", keys: ["traction light", "stability light", "esc light"] },
    { id: "pads", keys: ["brake pad light", "pad wear light"] },
    { id: "maint", keys: ["maintenance light", "maint reqd"] }
  ];

  var SYMPTOMS = [
    { keys: ["shakes when braking", "shake when braking", "shaking when braking", "vibrat", "steering wheel shakes when braking", "car shakes when i brake", "pulsing brake"], service: "/brake-repair-colorado-springs.html", title: "Brake Repair", desc: "Start with an inspection to find the cause.", badge: "Free brake inspection available", tools: ["/is-it-safe-to-drive.html", "/warning-lights.html"], guides: ["/car-shaking-when-braking-colorado-springs.html", "/blog/signs-your-brakes-need-attention.html"] },
    { keys: ["squeal", "squeak", "grind", "grinding brakes", "brakes squeak", "metal on metal", "brakes", "brake", "brake repair", "braks", "breaks", "breakes"], service: "/brake-repair-colorado-springs.html", title: "Brake Repair", desc: "Start with an inspection to find the cause.", badge: "Free brake inspection available", tools: ["/is-it-safe-to-drive.html"], guides: ["/blog/signs-your-brakes-need-attention.html"] },
    { keys: ["soft pedal", "spongy brake", "brake pedal to the floor", "low brake fluid"], service: "/brake-repair-colorado-springs.html", title: "Brake Repair", desc: "A soft pedal needs a brake check before more driving.", badge: "Free brake inspection available", tools: ["/is-it-safe-to-drive.html", "/fluid-check-guide.html?fluid=brake", "/checking-brake-fluid.html"], guides: ["/blog/signs-your-brakes-need-attention.html"] },
    { keys: ["pulls to the right", "pulls to the left", "pulls right", "pulls left", "car pulls", "steering wheel off center", "off-center steering", "vehicle pulls"], service: "/alignment-colorado-springs.html", title: "Wheel Alignment", desc: "Alignment is for a pull, an off-center wheel, or uneven tire wear.", tools: ["/is-it-safe-to-drive.html"], guides: [] },
    { keys: ["heater blowing cold", "heater blows cold", "no heat", "heater not working", "heat not working", "cold air from heater", "heater blowing cool"], service: "/car-heater-repair-colorado-springs.html", title: "Car Heater Repair", desc: "No heat can be low coolant, a thermostat, a blend door, or a heater core.", tools: ["/checking-coolant.html", "/fluid-check-guide.html?fluid=coolant"], guides: [] },
    { keys: ["ac blowing warm", "a/c blowing warm", "ac blowing hot", "a/c blowing hot", "ac not cold", "no cold air", "air conditioning not working", "ac not working"], service: "/air-conditioning-repair-colorado-springs.html", title: "Air Conditioning Repair", desc: "Warm air from the vents is a common A/C check.", tools: [], guides: [] },
    { keys: ["clicking when turning", "click when turning", "clicking while turning", "clicking noise when turning", "cv axle", "cv joint"], service: "/cv-axle-repair-colorado-springs.html", title: "CV Axle Repair", desc: "Clicking on turns is a common CV axle check.", tools: ["/is-it-safe-to-drive.html"], guides: ["/blog/clicking-when-you-turn-bad-cv-axle.html"] },
    { keys: ["won't start", "wont start", "will not start", "car wont start", "no crank", "clicking when starting", "click click start"], service: "/battery-replacement-colorado-springs.html", title: "Battery Replacement", desc: "Starting trouble often begins with the battery and charging system.", tools: ["/jump-start-a-car.html", "/is-it-safe-to-drive.html", "/cleaning-battery-corrosion.html"], guides: ["/car-wont-start-colorado-springs.html", "/blog/battery-or-alternator-how-to-tell-which-one-failed.html"] },
    { keys: ["overheating", "engine overheating", "temp gauge high", "steam from hood", "running hot"], service: "/radiator-repair-colorado-springs.html", title: "Radiator Repair", desc: "An overheating engine needs a cooling-system check.", tools: ["/is-it-safe-to-drive.html", "/checking-coolant.html", "/warning-lights.html?light=temp"], guides: ["/car-overheating-colorado-springs.html"] },
    { keys: ["check engine", "engine light on", "service engine soon"], service: "/check-engine-light-colorado-springs.html", title: "Check Engine Light", desc: "A stored code is a starting point, not a diagnosis.", tools: ["/code-lookup.html", "/warning-lights.html?light=cel"], guides: ["/blog/what-your-check-engine-light-is-telling-you.html"] },
    { keys: ["oil change", "how much for an oil change", "oil change price", "oil change cost", "synthetic oil"], service: "/oil-change-colorado-springs.html", title: "Oil Change", desc: "Full synthetic oil change with the current shop price.", priceKey: "oil", tools: ["/checking-engine-oil.html", "/whats-due.html"], guides: ["/blog/why-full-synthetic-oil-matters.html"] },
    { keys: ["alignment", "wheel alignment", "need an alignment"], service: "/alignment-colorado-springs.html", title: "Wheel Alignment", desc: "Alignment pricing is listed on the service page.", priceKey: "alignment", tools: [], guides: [] },
    { keys: ["battery died", "dead battery", "battery replacement", "needs a battery", "battery corrosion", "corroded battery"], service: "/battery-replacement-colorado-springs.html", title: "Battery Replacement", desc: "We check the battery and connections before replacing it.", tools: ["/jump-start-a-car.html", "/cleaning-battery-corrosion.html"], guides: ["/blog/car-batteries-in-colorado-springs-winters.html"] },
    { keys: ["alternator", "battery light on", "not charging"], service: "/alternator-repair-colorado-springs.html", title: "Alternator Repair", desc: "Charging-system checks start with the battery and alternator.", tools: ["/warning-lights.html?light=battery"], guides: ["/blog/battery-or-alternator-how-to-tell-which-one-failed.html"] },
    { keys: ["transmission slip", "slipping transmission", "hard shift", "won't shift", "transmission repair"], service: "/transmission-repair-colorado-springs.html", title: "Transmission Repair", desc: "Shift problems need a transmission check.", tools: ["/fluid-check-guide.html?fluid=trans"], guides: [] },
    { keys: ["abs light", "abs warning"], service: "/abs-repair-colorado-springs.html", title: "ABS Repair", desc: "An ABS light is a starting point for a brake-system check.", tools: ["/warning-lights.html?light=abs"], guides: [] },
    { keys: ["steering wheel heavy", "hard to steer", "power steering leak"], service: "/power-steering-repair-colorado-springs.html", title: "Power Steering Repair", desc: "Heavy steering or a leak needs a steering check.", tools: ["/warning-lights.html?light=steer"], guides: [] },
    { keys: ["clunk", "clunking", "bouncy ride", "worn shocks", "blown strut"], service: "/shocks-and-struts-colorado-springs.html", title: "Shocks and Struts", desc: "Clunks and a bouncy ride are common suspension checks.", tools: [], guides: [] },
    { keys: ["humming noise", "wheel bearing", "growling wheel"], service: "/wheel-bearing-repair-colorado-springs.html", title: "Wheel Bearing Replacement", desc: "A humming wheel noise is a common bearing check.", tools: [], guides: [] },
    { keys: ["coolant leak", "low coolant", "sweet smell"], service: "/coolant-colorado-springs.html", title: "Coolant", desc: "Coolant level and leak checks.", tools: ["/checking-coolant.html", "/fluid-check-guide.html?fluid=coolant"], guides: [] },
    { keys: ["water pump", "coolant pump"], service: "/water-pump-colorado-springs.html", title: "Water Pump", desc: "A cooling-system leak or noise can involve the water pump.", tools: ["/checking-coolant.html"], guides: [] },
    { keys: ["exhaust leak", "loud muffler", "exhaust noise"], service: "/exhaust-repair-colorado-springs.html", title: "Mufflers and Exhaust", desc: "Exhaust leaks and muffler noise.", tools: [], guides: [] },
    { keys: ["catalytic converter", "rotten egg smell"], service: "/catalytic-converter-colorado-springs.html", title: "Catalytic Converter", desc: "Converter checks after a diagnosis.", tools: ["/code-lookup.html"], guides: [] },
    { keys: ["timing belt"], service: "/timing-belt-replacement-colorado-springs.html", title: "Timing Belt Replacement", desc: "Timing belt service for vehicles that use one.", tools: ["/whats-due.html"], guides: [] },
    { keys: ["serpentine belt", "squealing belt"], service: "/serpentine-belt-colorado-springs.html", title: "Serpentine Belt", desc: "Belt noise and visible wear.", tools: [], guides: [] },
    { keys: ["cabin filter", "musty vents", "cabin air filter"], service: "/cabin-air-filter-colorado-springs.html", title: "Cabin Air Filter", desc: "Cabin filter replacement.", tools: ["/replacing-cabin-air-filter.html"], guides: [] },
    { keys: ["engine air filter", "dirty air filter"], service: "/air-filter-colorado-springs.html", title: "Engine Air Filter", desc: "Engine air filter replacement.", tools: ["/replacing-engine-air-filter.html"], guides: [] },
    { keys: ["tire rotation", "rotate tires"], service: "/tire-rotation-colorado-springs.html", title: "Tire Rotation", desc: "Free tire rotation with every oil change.", tools: ["/checking-tire-pressure.html"], guides: [] },
    { keys: ["wiper", "streaking windshield"], service: "/windshield-wipers-colorado-springs.html", title: "Windshield Wipers", desc: "Wiper blade replacement.", tools: ["/replacing-wiper-blades.html", "/topping-off-washer-fluid.html"], guides: [] },
    { keys: ["washer fluid", "windshield washer", "washer fluid empty", "fill washer fluid"], service: "/windshield-wipers-colorado-springs.html", title: "Windshield Wipers", desc: "Washer fluid and wiper checks.", tools: ["/topping-off-washer-fluid.html", "/fluid-check-guide.html?fluid=washer"], guides: [] },
    { keys: ["check brake fluid", "brake fluid level", "brake fluid reservoir"], service: "/brake-fluid-colorado-springs.html", title: "Brake Fluid", desc: "Brake fluid level and condition checks.", tools: ["/checking-brake-fluid.html", "/fluid-check-guide.html?fluid=brake"], guides: [] },
    { keys: ["pre purchase", "prepurchase", "used car inspection"], service: "/pre-purchase-inspection-colorado-springs.html", title: "Pre-Purchase Inspection", desc: "Inspection before you buy a used vehicle.", priceKey: "prepurchase", tools: ["/sample-inspection.html"], guides: [] },
    { keys: ["rideshare inspection", "uber inspection", "lyft inspection"], service: "/rideshare-inspection-colorado-springs.html", title: "Rideshare Inspections", desc: "Rideshare inspection at the shop.", priceKey: "rideshare", tools: [], guides: [] },
    { keys: ["diagnostic", "need a diagnosis", "check engine diagnostic"], service: "/computer-diagnostics-colorado-springs.html", title: "Computer Diagnostics", desc: "Diagnostic testing to find the cause.", priceKey: "diagnostic", tools: ["/code-lookup.html"], guides: [] },
    { keys: ["yellow horseshoe", "horseshoe light", "tpms", "tire pressure light"], service: "/warning-lights.html?light=tire", title: "Tire pressure light", desc: "Open the warning-light guide for this dash symbol.", kind: "tool", tools: ["/checking-tire-pressure.html", "/warning-lights.html?light=tire"], guides: [] },
    { keys: ["warning light", "dash light", "dashboard light"], service: "/warning-lights.html", title: "Warning Lights", desc: "Match the dash symbol and next steps.", kind: "tool", tools: ["/warning-lights.html"], guides: [] },
    { keys: ["check engine code", "obd code", "p0", "code lookup"], service: "/code-lookup.html", title: "Code Lookup", desc: "Look up an OBD-II code.", kind: "tool", tools: ["/code-lookup.html"], guides: [] },
    { keys: ["vin decoder", "decode vin", "vin check"], service: "/vin-validator.html", title: "VIN Decoder", desc: "Check a 17-character VIN.", kind: "tool", tools: ["/vin-validator.html"], guides: [] },
    { keys: ["recall"], service: "/recall-checker.html", title: "Recall Checker", desc: "Look up recall campaigns by year, make, and model.", kind: "tool", tools: ["/recall-checker.html"], guides: [] },
    { keys: ["safe to drive", "is it safe"], service: "/is-it-safe-to-drive.html", title: "Is It Safe to Drive?", desc: "Check symptoms and next steps.", kind: "tool", tools: ["/is-it-safe-to-drive.html"], guides: [] }
  ];

  var BLOCKED_OFFERS = [
    "porsche", "jaguar", "tire sales", "new tires", "mount tires", "tire mounting",
    "tire balancing", "balance tires", "emissions test", "emissions testing",
    "dmv vin", "vin inspection dmv", "cv boot",
    "we come to you", "electric vehicle repair", "ev repair", "tesla repair"
  ];

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9/+.-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokens(value) {
    return normalize(value).split(" ").filter(Boolean);
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = [];
    var i;
    var j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i];
      for (j = 1; j <= b.length; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function fuzzyToken(queryToken, candidate) {
    if (!queryToken || !candidate) return 0;
    if (candidate === queryToken) return 1;
    if (candidate.indexOf(queryToken) === 0 && queryToken.length >= 3) return 0.86;
    if (queryToken.length >= 4 && candidate.length >= 4) {
      var dist = levenshtein(queryToken, candidate);
      var limit = queryToken.length >= 7 ? 2 : 1;
      if (dist <= limit) return 0.78 - dist * 0.08;
    }
    return 0;
  }

  function decodePercentEncoded(raw) {
    var text = String(raw || "");
    var i;
    for (i = 0; i < 3; i++) {
      if (!/%[0-9A-Fa-f]{2}/.test(text)) break;
      try {
        var next = decodeURIComponent(text.replace(/\+/g, "%20"));
        if (next === text) break;
        text = next;
      } catch (err) {
        break;
      }
    }
    return text;
  }

  function inspectPrivacy(raw) {
    var text = decodePercentEncoded(raw);
    if (EMAIL_RE.test(text)) return { blocked: true, kind: "email" };
    if (PHONE_RE.test(text) && text.replace(/\D/g, "").length >= 10) return { blocked: true, kind: "phone" };
    var compact = text.replace(/[\s-]/g, "").toUpperCase();
    if (VIN_RE.test(text) || (/^[A-HJ-NPR-Z0-9]{17}$/.test(compact) && /[A-HJ-NPR-Z]/.test(compact) && /\d/.test(compact))) {
      return { blocked: true, kind: "vin" };
    }
    return { blocked: false, kind: "" };
  }

  function sanitizeForAnalytics(raw) {
    var text = decodePercentEncoded(raw).trim();
    if (!text) return "";
    if (inspectPrivacy(text).blocked) return "";
    text = text.replace(EMAIL_RE, "[redacted]").replace(PHONE_RE, "[redacted]").replace(VIN_RE, "[redacted]");
    return text.slice(0, 80);
  }

  function expandQuery(raw) {
    var q = normalize(raw);
    PHRASES.forEach(function (pair) {
      if (q.indexOf(pair[0]) !== -1) q = normalize(q + " " + pair[1]);
    });
    var parts = tokens(q);
    var extra = [];
    parts.forEach(function (part) {
      if (SYNONYMS[part]) extra.push(SYNONYMS[part]);
      if (MAKE_ALIASES[part]) extra.push(MAKE_ALIASES[part]);
    });
    if (SYNONYMS[q]) extra.push(SYNONYMS[q]);
    if (MAKE_ALIASES[q]) extra.push(MAKE_ALIASES[q]);
    return normalize(q + " " + extra.join(" "));
  }

  function pageKind(page) {
    var url = String(page.url || "");
    if (/\/(code-lookup|warning-lights|vin-validator|recall-checker|whats-due|is-it-safe-to-drive|toolbox|fluid-check-guide|fluid-color-checker|sample-inspection|jump-start-a-car|changing-a-flat-tire|checking-|replacing-|topping-off-|cleaning-battery|first-car)/.test(url)) return "tool";
    if (/\/vehicles\//.test(url) || /\/diesel\//.test(url) || /vehicles\.html$/.test(url)) return "vehicle";
    if (/\/blog\//.test(url) || /car-shaking|car-overheating|car-wont-start|car-heater|emissions-test|checking-/.test(url)) return "guide";
    if (/-colorado-springs\.html$/.test(url) && !/auto-repair-/.test(url) && !/discount|financing|fleet|referral|maintenance-schedule/.test(url)) return "service";
    return "page";
  }

  function decodeEntities(value) {
    return String(value == null ? "" : value)
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&amp;/g, "&");
  }

  function displayTitle(page) {
    var title = decodeEntities(page.heading || page.title || "").replace(/\s*[|,].*$/, "").replace(/\s+in Colorado Springs.*$/i, "").trim();
    if (/vin decoder/i.test(page.title || "") || /vin-validator/.test(page.url || "")) return "VIN Decoder";
    return title || decodeEntities(page.title || "") || page.url;
  }

  function pageByUrl(index, url) {
    var path = String(url || "").split("?")[0];
    var pages = (index && index.pages) || [];
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].url === path) return pages[i];
    }
    return null;
  }

  var STOPWORDS = {
    a: 1, an: 1, the: 1, and: 1, or: 1, for: 1, to: 1, of: 1, in: 1, on: 1,
    my: 1, me: 1, is: 1, it: 1, car: 1, auto: 1, when: 1, with: 1, from: 1,
    blowing: 1, hot: 1, warm: 1, cold: 1, all: 1, near: 1
  };

  var HUBS = [
    { keys: ["services", "service list", "all services"], url: "/services.html", title: "Services", desc: "See the repair and maintenance services." },
    { keys: ["prices", "price", "pricing", "cost", "costs"], url: "/pricing.html", title: "Prices", desc: "See listed prices for common services." },
    { keys: ["contact", "contact us", "call"], url: "/contact.html", title: "Contact", desc: "Phone, address, and shop contact details." },
    { keys: ["hours", "open", "opening hours", "shop hours"], url: "/contact.html", title: "Contact", desc: "Shop hours are listed with the contact details." },
    { keys: ["location", "address", "directions", "map"], url: "/contact.html", title: "Contact", desc: "Shop address and directions." },
    { keys: ["reviews", "review", "google reviews"], url: "/reviews.html", title: "Reviews", desc: "Read customer reviews." },
    { keys: ["coupons", "coupon", "discounts", "discount", "specials"], url: "/coupons.html", title: "Coupons", desc: "See current coupons and discounts." },
    { keys: ["financing", "finance"], url: "/financing-colorado-springs.html", title: "Financing", desc: "See repair financing options." },
    { keys: ["vehicles", "makes", "vehicle makes"], url: "/vehicles.html", title: "Vehicles", desc: "See the makes the shop works on." },
    { keys: ["tools", "toolbox", "tool"], url: "/toolbox.html", title: "Toolbox", desc: "Open the free TrueFix Toolbox." },
    { keys: ["warranty"], url: "/warranty-and-repair-terms.html", title: "Warranty", desc: "Read the warranty and repair terms." },
    { keys: ["about", "about us"], url: "/about.html", title: "About", desc: "About TrueFix Auto." },
    { keys: ["mechanic", "mechanic near me", "near me", "auto repair", "repair shop"], url: "/", title: "TrueFix Auto", desc: "Auto repair in Colorado Springs." }
  ];

  var PLACE_WORDS = {
    colorado: 1, springs: 1, fountain: 1, monument: 1, pueblo: 1, falcon: 1,
    peyton: 1, fountain: 1, woodland: 1, park: 1, manitou: 1, divide: 1,
    florissant: 1, penrose: 1, security: 1, widefield: 1
  };

  function distinctiveTokens(query) {
    return tokens(query).filter(function (tok) {
      return tok.length > 1 && !STOPWORDS[tok] && !PLACE_WORDS[tok];
    });
  }

  function wordHit(token, words) {
    for (var i = 0; i < words.length; i++) {
      if (words[i] === token) return 1;
      if (token.length >= 4 && fuzzyToken(token, words[i]) >= 0.78) return 0.8;
    }
    return 0;
  }

  function scorePage(page, query, expanded) {
    var title = normalize(decodeEntities(page.heading || page.title || ""));
    var url = normalize(String(page.url || "").replace(/[\/.-]/g, " "));
    var desc = normalize(decodeEntities(page.description || ""));
    var hay = normalize(decodeEntities([page.title, page.heading, page.description, page.text, page.url].join(" ")));
    var qTokens = distinctiveTokens(expanded).filter(function (tok) { return !SYNONYMS[tok] || SYNONYMS[tok] === tok; });
    if (!qTokens.length) qTokens = tokens(expanded).filter(function (tok) { return tok.length > 1 && (!SYNONYMS[tok] || SYNONYMS[tok] === tok); });
    if (!qTokens.length) qTokens = tokens(query).filter(function (tok) { return tok.length > 1; });
    if (!qTokens.length) return 0;
    var titleWords = tokens(title + " " + url);
    var descWords = tokens(desc);
    var hayWords = tokens(hay);
    var score = 0;
    var matched = 0;
    if (title === query || title.indexOf(query) !== -1) score += 40;
    qTokens.forEach(function (tok) {
      var titleHit = wordHit(tok, titleWords);
      var descHit = wordHit(tok, descWords);
      var hayHit = wordHit(tok, hayWords);
      if (titleHit) {
        score += 18 * titleHit;
        matched += 1;
      } else if (descHit) {
        score += 8 * descHit;
        matched += 1;
      } else if (hayHit && tok.length >= 5) {
        score += 4 * hayHit;
        matched += 0.5;
      }
    });
    if (matched < Math.min(qTokens.length, qTokens.length > 1 ? 1 : 1)) return 0;
    if (qTokens.length >= 2 && matched < 1.5) return 0;
    var kind = pageKind(page);
    if (kind === "service") score += 3;
    if (kind === "tool") score += 2;
    if (/\/services\.html$/.test(page.url || "") && qTokens.indexOf("services") !== -1) score += 24;
    return score;
  }

  function matchSymptom(query) {
    var q = normalize(query);
    var best = null;
    var bestLen = 0;
    SYMPTOMS.forEach(function (item) {
      item.keys.forEach(function (key) {
        var nk = normalize(key);
        if (!nk) return;
        if (q.indexOf(nk) !== -1 || (nk.indexOf(q) !== -1 && q.length >= 6)) {
          if (nk.length > bestLen) {
            best = item;
            bestLen = nk.length;
          }
        } else {
          var qTokens = tokens(q);
          var kTokens = tokens(nk);
          var hits = 0;
          kTokens.forEach(function (kt) {
            if (kt.length < 4) return;
            qTokens.forEach(function (qt) {
              if (fuzzyToken(qt, kt) >= 0.78) hits += 1;
            });
          });
          if (hits >= Math.min(2, kTokens.length) && nk.length > bestLen && q.length >= 6) {
            best = item;
            bestLen = nk.length;
          }
        }
      });
    });
    return best;
  }

  function matchLight(query) {
    var q = normalize(query);
    for (var i = 0; i < LIGHTS.length; i++) {
      for (var j = 0; j < LIGHTS[i].keys.length; j++) {
        if (q.indexOf(normalize(LIGHTS[i].keys[j])) !== -1) return LIGHTS[i];
      }
    }
    return null;
  }

  function serviceName(page) {
    return normalize(decodeEntities(page.heading || displayTitle(page) || page.title || ""))
      .replace(/\s+in colorado springs.*$/, "")
      .replace(/\s*[|,].*$/, "")
      .trim();
  }

  function matchExactService(query, index) {
    var q = normalize(query);
    var stripped = tokens(q).filter(function (tok) { return !STOPWORDS[tok] && !PLACE_WORDS[tok]; }).join(" ");
    if (!stripped) return null;
    var pages = (index && index.pages) || [];
    var i;
    for (i = 0; i < pages.length; i++) {
      var page = pages[i];
      if (pageKind(page) !== "service") continue;
      var name = serviceName(page);
      if (name && (stripped === name || q === name)) return page;
    }
    return null;
  }

  function matchHub(query) {
    var q = normalize(query);
    var stripped = tokens(q).filter(function (tok) { return !STOPWORDS[tok] && !PLACE_WORDS[tok]; }).join(" ");
    for (var i = 0; i < HUBS.length; i++) {
      for (var j = 0; j < HUBS[i].keys.length; j++) {
        var key = normalize(HUBS[i].keys[j]);
        if (q === key || stripped === key) return HUBS[i];
      }
    }
    var placeOnly = tokens(q).length > 0 && tokens(q).every(function (tok) { return PLACE_WORDS[tok] || STOPWORDS[tok]; });
    if (placeOnly) return HUBS[HUBS.length - 1];
    return null;
  }

  function matchMake(query) {
    var parts = tokens(query);
    var meaningful = parts.filter(function (part) { return !STOPWORDS[part]; });
    if (meaningful.length && meaningful.every(function (part) { return PLACE_WORDS[part]; })) return "";
    var hasMakeWord = parts.some(function (part) { return part === "chevy" || part === "chevrolet" || part === "truck"; });
    for (var i = 0; i < parts.length; i++) {
      if (parts[i] === "colorado" && !hasMakeWord) continue;
      if (MAKE_ALIASES[parts[i]]) return MAKE_ALIASES[parts[i]];
    }
    var q = normalize(query);
    if (q === "colorado" || q === "colorado springs") return "";
    if (MAKE_ALIASES[q]) return MAKE_ALIASES[q];
    return "";
  }

  function extractObd(raw) {
    var text = String(raw || "").toUpperCase();
    var match = text.match(OBD_RE);
    if (match) return match[1].toUpperCase();
    var compact = text.replace(/[^A-Z0-9]/g, "");
    if (/^[PCBU][0-9][0-9A-F]{3}$/.test(compact)) return compact;
    if (/^[0-9]{4}$/.test(compact) && /code|obd|p0/.test(normalize(raw))) return "P" + compact;
    return "";
  }

  function blockedOffer(query) {
    var q = normalize(query);
    for (var i = 0; i < BLOCKED_OFFERS.length; i++) {
      if (q.indexOf(BLOCKED_OFFERS[i]) !== -1) return true;
    }
    return false;
  }

  function mobileMaintenanceQuery(query) {
    var q = normalize(query);
    if (q === "mobile") return true;
    return /\bmobile (service|mechanic|maintenance)\b/.test(q);
  }

  function mobileMaintenanceResult() {
    return {
      url: "/mobile-service-colorado-springs.html",
      title: "Limited mobile maintenance, call to book",
      desc: "",
      kind: "service",
      price: "",
      badge: "",
      score: 100,
      compact: true,
      callHref: "tel:+17198773191",
      callLabel: "Call (719) 877-3191"
    };
  }

  function shortDesc(text) {
    var value = String(text || "").replace(/\s+/g, " ").trim();
    if (value.length <= 92) return value;
    return value.slice(0, 89).replace(/\s+\S*$/, "") + "…";
  }

  function resultFromPage(page, extra) {
    extra = extra || {};
    return {
      url: extra.url || page.url,
      title: extra.title || displayTitle(page),
      desc: shortDesc(decodeEntities(extra.desc || page.description || "")),
      kind: extra.kind || pageKind(page),
      price: extra.price || "",
      badge: extra.badge || "",
      score: extra.score || 0
    };
  }

  function uniquePush(list, item) {
    if (!item || !item.url) return;
    for (var i = 0; i < list.length; i++) {
      if (list[i].url === item.url) return;
    }
    list.push(item);
  }

  function priceFor(index, key) {
    if (!key || !index || !index.prices) return "";
    return index.prices[key] || "";
  }

  function commonSearches(index) {
    var oil = priceFor(index, "oil");
    return [
      { url: "/oil-change-colorado-springs.html", title: "Oil change", price: oil, kind: "service" },
      { url: "/brake-repair-colorado-springs.html", title: "Brakes", kind: "service" },
      { url: "/alignment-colorado-springs.html", title: "Alignment", kind: "service" },
      { url: "/warning-lights.html", title: "Warning lights", kind: "tool" },
      { url: "/code-lookup.html", title: "Check engine codes", kind: "tool" }
    ];
  }

  function search(raw, index) {
    var privacy = inspectPrivacy(raw);
    if (privacy.blocked) {
      return {
        query: "",
        privacy: privacy,
        empty: false,
        noResults: false,
        recommended: null,
        tools: [],
        guides: [],
        vehicles: [],
        pages: [],
        note: privacy.kind === "vin"
          ? "For privacy, search does not look up a VIN. Open VIN Decoder to check a VIN on that page."
          : "For privacy, search does not use phone numbers or email addresses."
      };
    }

    raw = decodePercentEncoded(raw);
    var query = normalize(raw);
    if (!query) {
      return { query: "", privacy: privacy, empty: true, noResults: false, recommended: null, tools: [], guides: [], vehicles: [], pages: [], common: commonSearches(index) };
    }

    if (mobileMaintenanceQuery(query)) {
      return {
        query: query,
        privacy: privacy,
        empty: false,
        noResults: false,
        recommended: mobileMaintenanceResult(),
        tools: [],
        guides: [],
        vehicles: [],
        pages: [],
        note: ""
      };
    }

    if (blockedOffer(query)) {
      return {
        query: query,
        privacy: privacy,
        empty: false,
        noResults: true,
        recommended: null,
        tools: [],
        guides: [],
        vehicles: [],
        pages: [],
        note: "That request is not a TrueFix Auto service. Call the shop if you want to confirm what we can do."
      };
    }

    var expanded = expandQuery(raw);
    var matchText = expanded || raw;
    var pages = ((index && index.pages) || []).map(function (page) {
      return Object.assign({}, page, { kind: pageKind(page) });
    });
    var scored = pages.map(function (page) {
      return { page: page, score: scorePage(page, query, expanded) };
    }).filter(function (row) { return row.score >= 16; }).sort(function (a, b) { return b.score - a.score; });
    if (scored.length) {
      var floor = Math.max(16, scored[0].score * 0.45);
      scored = scored.filter(function (row) { return row.score >= floor; });
    }

    var recommended = null;
    var tools = [];
    var guides = [];
    var vehicles = [];
    var others = [];
    var note = "";

    var obd = extractObd(raw);
    if (obd) {
      var lookup = pageByUrl(index, "/code-lookup.html") || { url: "/code-lookup.html", title: "Code Lookup", description: "Look up an OBD-II code." };
      recommended = resultFromPage(lookup, {
        url: "/code-lookup.html?code=" + encodeURIComponent(obd),
        title: "Code Lookup",
        desc: "Open code " + obd + " in Code Lookup.",
        kind: "tool",
        score: 100
      });
      uniquePush(tools, resultFromPage(pageByUrl(index, "/check-engine-light-colorado-springs.html") || { url: "/check-engine-light-colorado-springs.html", title: "Check Engine Light" }, { kind: "service", desc: "A code is a starting point, not a diagnosis." }));
    }

    var light = matchLight(matchText);
    if (!recommended && light) {
      var lightsPage = pageByUrl(index, "/warning-lights.html") || { url: "/warning-lights.html", title: "Warning Lights" };
      recommended = resultFromPage(lightsPage, {
        url: "/warning-lights.html?light=" + encodeURIComponent(light.id),
        title: light.id === "tire" ? "Tire pressure light" : displayTitle(lightsPage),
        desc: "Open this dash light in Warning Lights.",
        kind: "tool",
        score: 90
      });
    }

    var hub = matchHub(raw) || matchHub(matchText);
    if (!recommended && hub) {
      var hubPage = pageByUrl(index, hub.url) || { url: hub.url, title: hub.title, description: hub.desc };
      recommended = resultFromPage(hubPage, {
        url: hub.url,
        title: hub.title,
        desc: hub.desc,
        kind: hub.url === "/toolbox.html" ? "tool" : "page",
        score: 96
      });
    }

    var symptom = matchSymptom(matchText);
    if (!recommended && symptom) {
      var servicePage = pageByUrl(index, symptom.service.split("?")[0]);
      if (servicePage || symptom.kind === "tool") {
        recommended = {
          url: symptom.service,
          title: symptom.title,
          desc: symptom.desc,
          kind: symptom.kind || "service",
          price: priceFor(index, symptom.priceKey),
          badge: symptom.badge || "",
          score: 95
        };
        note = symptom.kind === "tool" ? "" : "This suggestion matches your search and is not a diagnosis.";
        (symptom.tools || []).forEach(function (url) {
          var base = url.split("?")[0];
          var page = pageByUrl(index, base);
          if (page) uniquePush(tools, resultFromPage(page, { url: url, kind: "tool" }));
        });
        (symptom.guides || []).forEach(function (url) {
          var page = pageByUrl(index, url);
          if (page) uniquePush(guides, resultFromPage(page, { kind: "guide" }));
        });
      }
    }

    var exact = matchExactService(raw, index) || matchExactService(matchText, index);
    if (exact) {
      var previous = recommended;
      var sameSymptom = symptom && symptom.service.split("?")[0] === exact.url;
      recommended = resultFromPage(exact, {
        kind: "service",
        score: 98,
        desc: sameSymptom ? symptom.desc : "",
        badge: sameSymptom ? symptom.badge : "",
        price: sameSymptom ? priceFor(index, symptom.priceKey) : ""
      });
      if (sameSymptom) note = "This suggestion matches your search and is not a diagnosis.";
      if (previous && previous.url.split("?")[0] !== exact.url) {
        if (previous.kind === "tool") uniquePush(tools, previous);
        else uniquePush(others, previous);
      }
      if (/\/(brake-pads|brake-rotors|brake-calipers|drum-brakes)-colorado-springs\.html$/.test(exact.url)) {
        var repairPage = pageByUrl(index, "/brake-repair-colorado-springs.html");
        if (repairPage) uniquePush(others, resultFromPage(repairPage, { kind: "service", desc: "Start with an inspection to find the cause." }));
        var safePage = pageByUrl(index, "/is-it-safe-to-drive.html");
        if (safePage) uniquePush(tools, resultFromPage(safePage, { kind: "tool" }));
        var brakeGuide = pageByUrl(index, "/blog/signs-your-brakes-need-attention.html");
        if (brakeGuide) uniquePush(guides, resultFromPage(brakeGuide, { kind: "guide" }));
      }
    }

    var make = matchMake(raw);
    if (make) {
      var vehicleUrl = "/vehicles/" + make + "-colorado-springs.html";
      if (make === "mercedes-benz") vehicleUrl = "/vehicles/mercedes-benz-colorado-springs.html";
      var vehiclePage = pageByUrl(index, vehicleUrl);
      if (vehiclePage) {
        var vehicleResult = resultFromPage(vehiclePage, { kind: "vehicle", title: displayTitle(vehiclePage) });
        if (!recommended && /^(chevrolet|ford|toyota|honda|gmc|nissan|jeep|ram|dodge|subaru|hyundai|kia|bmw|audi|volkswagen|lexus|mazda)$/.test(make) && tokens(query).length <= 3) {
          recommended = vehicleResult;
        } else {
          uniquePush(vehicles, vehicleResult);
        }
      }
    }

    scored.forEach(function (row) {
      var item = resultFromPage(row.page, { score: row.score });
      if (recommended && (item.url === recommended.url.split("?")[0] || item.url === recommended.url)) return;
      if (symptom && (row.page.kind === "tool" || row.page.kind === "guide")) return;
      if (row.page.kind === "tool") uniquePush(tools, item);
      else if (row.page.kind === "guide") uniquePush(guides, item);
      else if (row.page.kind === "vehicle") uniquePush(vehicles, item);
      else if (row.page.kind === "service") {
        if (!recommended) recommended = item;
        else uniquePush(others, item);
      } else uniquePush(others, item);
    });

    if (exact && /\/(brake-pads|brake-rotors|brake-calipers|drum-brakes)-colorado-springs\.html$/.test(exact.url)) {
      others = others.filter(function (item) { return item.url !== "/brake-repair-colorado-springs.html"; }).slice(0, 2);
      var repairKeep = pageByUrl(index, "/brake-repair-colorado-springs.html");
      if (repairKeep) others.unshift(resultFromPage(repairKeep, { kind: "service", desc: "Start with an inspection to find the cause." }));
    }
    tools = tools.slice(0, 3);
    guides = guides.slice(0, 3);
    vehicles = vehicles.slice(0, 3);
    others = others.slice(0, 3);

    var noResults = !recommended && !tools.length && !guides.length && !vehicles.length && !others.length;
    return {
      query: query,
      privacy: privacy,
      empty: false,
      noResults: noResults,
      recommended: recommended,
      tools: tools,
      guides: guides,
      vehicles: vehicles,
      pages: others,
      note: note,
      obd: obd
    };
  }

  return {
    search: search,
    inspectPrivacy: inspectPrivacy,
    sanitizeForAnalytics: sanitizeForAnalytics,
    escapeHtml: escapeHtml,
    commonSearches: commonSearches,
    extractObd: extractObd,
    normalize: normalize,
    pageKind: pageKind
  };
});
