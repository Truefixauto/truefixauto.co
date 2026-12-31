const TONES = {
  red: "#ff3b30",
  amber: "#ffb020",
  green: "#34c759",
  blue: "#4da3ff"
};

const COLOR_LABEL = {
  red: "Red",
  amber: "Amber or yellow",
  green: "Green",
  blue: "Blue"
};

const LIGHTS = [
  { id: "brake", name: "Brake system light", tone: "red", urgency: "STOP DRIVING", copy: "The parking brake may be on, or the brake system needs a check.", explain: "If the parking brake is off and this light stays on, brake performance may be reduced.", drive: "Only if the parking brake was on and the light goes out after you release it. Otherwise stop when it is safe.", steps: ["Make sure the parking brake is fully released.", "If the light stays on, check whether the pedal feels normal.", "If braking feels weak, pull over when it is safe and have the car checked."], causes: ["Parking brake left on", "Low brake fluid", "A brake hydraulic fault"] },
  { id: "temp", name: "Engine temperature light", tone: "red", urgency: "STOP DRIVING", copy: "The engine is running too hot. Stop as soon as it is safe.", explain: "Overheating can damage the engine. Pull over when you can do it safely, turn the engine off, and let it cool.", drive: "No. Pull over and turn the engine off as soon as it is safe.", steps: ["Pull over safely and turn the engine off.", "Let the engine cool before you check anything.", "Have the cooling system checked before you drive again."], causes: ["Low coolant", "A stuck thermostat or failed fan", "A coolant leak or water pump problem"] },
  { id: "oil", name: "Oil pressure light", tone: "red", urgency: "STOP DRIVING", copy: "Oil pressure is too low to protect the engine. Stop as soon as it is safe.", explain: "Without enough oil pressure, engine parts can wear quickly. This is not the same as a reminder to change the oil.", drive: "No. Pull over and turn the engine off as soon as it is safe.", steps: ["Pull over safely and turn the engine off.", "Wait a few minutes, then check the oil level if you can do that safely.", "If the level is fine and the light stays on, do not keep driving."], causes: ["Low oil level", "A failing oil pump or pressure switch", "An oil leak"] },
  { id: "trans", name: "Transmission temperature light", tone: "red", urgency: "STOP DRIVING", copy: "The transmission is running too hot. Stop as soon as it is safe.", explain: "Heat can damage the transmission. Pull over when you can do it safely and let it cool.", drive: "No. Pull over and let it cool as soon as it is safe.", steps: ["Pull over safely.", "Let the transmission cool.", "Have it checked before a long drive."], causes: ["Low or old transmission fluid", "Heavy load or towing heat", "A cooler or sensor fault"] },
  { id: "cel", name: "Check engine light", tone: "amber", urgency: "CHECK SOON", copy: "A steady check engine light means the engine computer stored a fault.", explain: "The car can often still run, but the fault can affect emissions, fuel use, or how the engine runs.", drive: "Usually yes for a short trip if the car runs normally. Get it checked soon.", steps: ["Watch for shaking, power loss, or a flashing light.", "If the light starts flashing, pull over when you can do it safely.", "Have the fault checked before a long trip."], causes: ["A loose or faulty gas cap", "A sensor or emissions fault", "A misfire or ignition problem"] },
  { id: "battery", name: "Battery or charging light", tone: "red", urgency: "CHECK SOON", copy: "The charging system is not keeping the battery charged.", explain: "The car may keep running for a while on battery power, then stall.", drive: "Only as far as you must. The car can stall once the battery runs down.", steps: ["Turn off extra electrical loads if you can.", "Watch for dim lights or a rough idle.", "Have the charging system checked soon."], causes: ["A failing alternator", "A loose or broken belt", "A weak battery or cable connection"] },
  { id: "airbag", name: "Airbag light", tone: "red", urgency: "CHECK SOON", copy: "The airbag system found a fault.", explain: "Some airbags may not deploy in a crash while this light is on.", drive: "The car can usually still be driven, but the airbags may not work. Have it checked soon.", steps: ["Do not ignore a light that stays on.", "Avoid tapping or covering the airbag areas.", "Have the airbag system checked soon."], causes: ["A seat sensor or connector fault", "A clock spring or wiring problem", "A stored crash sensor fault"] },
  { id: "abs", name: "ABS light", tone: "amber", urgency: "CHECK SOON", copy: "The anti-lock brake system has a fault.", explain: "Regular brakes usually still work, but the wheels can lock in a hard stop.", drive: "Yes, with extra care. Have it checked soon.", steps: ["Drive gently and leave more following distance.", "Avoid hard stops if you can.", "Have the ABS checked soon."], causes: ["A wheel speed sensor fault", "Low brake fluid", "An ABS module or wiring fault"] },
  { id: "steer", name: "Power steering light", tone: "amber", urgency: "CHECK SOON", copy: "Steering assist may be reduced, so the wheel can feel heavy.", explain: "You can usually still steer, but it may take more effort.", drive: "Only if you can steer safely. If the wheel is very hard to turn, stop when it is safe.", steps: ["Notice whether the wheel feels heavier than normal.", "Drive slowly if you continue.", "Have the steering system checked soon."], causes: ["Low power steering fluid on some cars", "An electric assist fault", "A belt or pump problem"] },
  { id: "tire", name: "Tire pressure light", tone: "amber", urgency: "CHECK SOON", copy: "One or more tires may be low on air.", explain: "Low pressure can affect handling and tire wear. Check the pressure when you can stop safely.", drive: "Yes, after you check the tires if it is safe to stop. Do not ignore a tire that keeps losing air.", steps: ["Stop when it is safe and look at the tires.", "Check pressures against the driver door sticker.", "Have a leaking tire checked."], causes: ["A slow leak or nail", "Cold weather pressure drop", "A faulty pressure sensor"] },
  { id: "pads", name: "Brake pad wear light", tone: "amber", urgency: "CHECK SOON", copy: "The brake pads may be worn.", explain: "Worn pads can reduce stopping power and damage the rotors.", drive: "Yes, gently, and have the brakes checked soon.", steps: ["Avoid hard stops if you can.", "Listen for grinding or scraping.", "Have the brakes checked soon."], causes: ["Worn brake pads", "A pad wear sensor", "Uneven pad wear"] },
  { id: "esc", name: "Traction or stability light", tone: "amber", urgency: "CHECK SOON", copy: "The light stays on when the system is off or needs a check.", explain: "A steady traction or stability light can mean the system is off or has a fault.", drive: "Yes, gently. Have the system inspected.", steps: ["Drive gently.", "Check whether the system was switched off.", "Have it inspected if the light stays on."], causes: ["The system was switched off", "A wheel speed sensor fault", "A stability control fault"] },
  { id: "bulb", name: "Bulb out light", tone: "amber", urgency: "CHECK SOON", copy: "An exterior bulb may be out.", explain: "Other drivers may not see your brake lights, turn signals, or headlights.", drive: "Yes, with care, and have the bulb checked soon.", steps: ["Check headlights, brake lights, and turn signals.", "Have a failed bulb replaced.", "If the bulbs look fine, have the circuit checked."], causes: ["A burned out bulb", "A socket or wiring fault"] },
  { id: "maint", name: "Maintenance light", tone: "amber", urgency: "CHECK SOON", copy: "A scheduled service may be due.", explain: "This light is a reminder, not a sudden failure. Book a visit when you can.", drive: "Yes. Book service when you can.", steps: ["Check the owner's manual for what this reminder means on your car.", "Book a service visit.", "Do not ignore it for a long time."], causes: ["Oil life or mileage reminder", "A scheduled inspection due"] },
  { id: "fuel", name: "Low fuel light", tone: "amber", urgency: "BEFORE YOU DRIVE", copy: "The tank is low. Refuel when you can do it safely.", explain: "This light is a reminder that fuel is low. Running very low can leave you stranded.", drive: "Yes. Refuel when you can do it safely.", steps: ["Plan a stop for fuel.", "Do not wait until the car sputters.", "If the car stalls, move it out of traffic if you can do that safely."], causes: ["Low fuel level", "A fuel gauge or sender fault if the tank is not low"] },
  { id: "belt", name: "Seat belt light", tone: "red", urgency: "BEFORE YOU DRIVE", copy: "A seat belt is not fastened. Buckle up before you drive.", explain: "This light stays on until the belts in use are fastened.", drive: "Yes, after everyone is buckled.", steps: ["Fasten the seat belts.", "Check that the light goes out.", "If it stays on with belts fastened, have the reminder checked."], causes: ["An unbuckled belt", "A seat sensor or buckle switch fault"] },
  { id: "door", name: "Door open light", tone: "red", urgency: "BEFORE YOU DRIVE", copy: "A door, hood, or trunk may be open.", explain: "Close it before you drive. Driving with a door or hood open is not safe.", drive: "No, not until the door, hood, or trunk is closed.", steps: ["Stop when it is safe.", "Close the open door, hood, or trunk.", "If the light stays on, have the switch checked."], causes: ["A door, hood, or trunk not fully closed", "A faulty latch switch"] },
  { id: "washer", name: "Washer fluid light", tone: "amber", urgency: "BEFORE YOU DRIVE", copy: "Washer fluid is low. Refill it when you can.", explain: "You may not be able to clear the windshield.", drive: "Yes. Refill when you can, especially in rain or snow.", steps: ["Refill with washer fluid.", "Check that the light goes out.", "If it stays on with a full tank, have the sensor checked."], causes: ["Low washer fluid", "A fluid level sensor fault"] },
  { id: "glow", name: "Glow plug light", tone: "amber", urgency: "SYSTEM ON", copy: "On a diesel, the glow plugs are warming the engine.", explain: "Wait for the light to go out before you start. Have it checked if it stays on or flashes while driving.", drive: "Yes, once it goes out after start up. If it flashes while driving, get it checked soon.", steps: ["Turn the key on and wait for the light to go out.", "Then start the engine.", "If it stays on or flashes while driving, have it checked."], causes: ["Normal diesel warm up", "A glow plug or relay fault", "An engine computer fault"] },
  { id: "lamps", name: "Headlights on light", tone: "green", urgency: "SYSTEM ON", copy: "The headlights or parking lights are on.", explain: "This light means the lamps are on. Turn them off when you park if the car does not do that for you.", drive: "Yes.", steps: ["Leave the lights on while driving if you need them.", "Turn them off when you park if needed.", "If the battery is weak, have the charging system checked."], causes: ["Headlights or parking lights switched on", "Automatic lights left on"] },
  { id: "highbeam", name: "High beam light", tone: "blue", urgency: "SYSTEM ON", copy: "The high beams are on. Dim them for oncoming traffic.", explain: "This light means the high beams are on. Dim them when other drivers are coming toward you.", drive: "Yes. Dim the high beams for other traffic.", steps: ["Dim the high beams for oncoming cars.", "Use high beams only when the road is clear.", "If they will not dim, have the switch checked."], causes: ["High beams switched on", "A stuck dimmer switch"] },
  { id: "cruise", name: "Cruise control light", tone: "green", urgency: "SYSTEM ON", copy: "Cruise control is on or ready.", explain: "This light means cruise control is on or ready. Turn it off if you do not want the car to hold speed.", drive: "Yes. Turn cruise off in traffic, rain, or if you want full control of speed.", steps: ["Confirm whether cruise is set.", "Turn it off if you do not want it.", "If it will not turn off, use the brake and have it checked."], causes: ["Cruise control switched on", "Cruise set to hold speed"] }
];

const MODES = {
  cel: {
    fallback: "steady",
    options: [
      { id: "steady", label: "Steady", urgency: "CHECK SOON", copy: "A steady check engine light means the engine computer stored a fault.", explain: "The car can often still run, but the fault can affect emissions, fuel use, or how the engine runs.", drive: "Usually yes for a short trip if the car runs normally. Get it checked soon.", steps: ["Watch for shaking, power loss, or a flashing light.", "If the light starts flashing, pull over when you can do it safely.", "Have the fault checked before a long trip."], causes: ["A loose or faulty gas cap", "A sensor or emissions fault", "A misfire or ignition problem"] },
      { id: "flashing", label: "Flashing", urgency: "STOP DRIVING", copy: "A flashing check engine light can mean a serious misfire.", explain: "A flash usually means the engine is misfiring badly enough to damage the catalytic converter.", drive: "No. Pull over when you can do it safely and have the car towed.", steps: ["Ease off the gas and pull over when it is safe.", "Turn the engine off.", "Have the car towed for a check."], causes: ["A failed ignition coil or spark plug", "A fuel delivery problem", "A vacuum leak or sensor fault"] }
    ]
  },
  esc: {
    fallback: "stays-on",
    options: [
      { id: "flashes", label: "Flashes briefly", urgency: "SYSTEM ON", copy: "The car is helping control a skid.", explain: "A brief flash is normal on snow, ice, or wet roads while the system helps keep control.", drive: "Yes. Ease off the gas and drive to the conditions.", steps: ["Ease off the gas.", "Steer smoothly.", "Keep extra space until the road is clear."], causes: ["Normal traction help on a slippery road", "Hard acceleration on a wet or icy surface"] },
      { id: "stays-on", label: "Stays on", urgency: "CHECK SOON", copy: "The light stays on when the system is off or needs a check.", explain: "A steady traction or stability light can mean the system is off or has a fault.", drive: "Yes, gently. Have the system inspected.", steps: ["Drive gently.", "Check whether the system was switched off.", "Have it inspected if the light stays on."], causes: ["The system was switched off", "A wheel speed sensor fault", "A stability control fault"] }
    ]
  }
};

const LOOKS = {
  brake: ["circle with exclamation", "circle with (!)", "brake circle"],
  temp: ["thermometer", "temperature gauge", "thermometer in waves"],
  oil: ["oil can", "genie lamp", "oil lamp"],
  trans: ["gear with heat symbol", "transmission heat gauge"],
  cel: ["engine", "check engine", "flashing check engine", "steady check engine", "flashing engine"],
  battery: ["box with plus minus", "battery", "plus minus"],
  airbag: ["person with ball", "person with circle", "airbag", "srs"],
  abs: ["abs circle", "circle with abs"],
  steer: ["steering wheel", "wheel with exclamation"],
  tire: ["horseshoe with exclamation point", "horseshoe", "tire exclamation", "flat tire", "tpms", "dotted circle"],
  pads: ["brake pad", "circle with dashed arcs"],
  esc: ["car with squiggly lines", "skidding car", "swerving car", "skid marks"],
  bulb: ["light bulb", "bulb with exclamation"],
  maint: ["wrench", "spanner"],
  fuel: ["gas pump", "fuel pump"],
  belt: ["seatbelt", "seat belt", "person with belt"],
  door: ["open door", "car door", "car with open doors"],
  washer: ["windshield fountain", "windshield spray", "washer"],
  glow: ["coil", "spring", "glow coil"],
  lamps: ["headlight", "green light", "lamp with rays"],
  highbeam: ["blue light", "high beam", "blue headlight"],
  cruise: ["speedometer", "cruise gauge", "gauge with arrow"]
};

const MARKS = {
  brake: { labels: ["BRAKE", "(!)", "(P)"], note: "Some cars show BRAKE or a circle with an exclamation for the brake system. A P in a circle often means the parking brake is on." },
  temp: { labels: ["thermometer", "TEMP"], note: "Most cars use a thermometer symbol. Some also show a temperature message." },
  oil: { labels: ["oil can", "OIL"], note: "The usual mark is an oil can. Some cars add the word OIL." },
  trans: { labels: ["AT", "gear"], note: "A transmission temperature warning may show a gear or the letters AT with a heat symbol." },
  cel: { labels: ["CHECK", "SERVICE ENGINE SOON", "MIL"], note: "This light may say CHECK, SERVICE ENGINE SOON, or show an engine symbol. MIL means malfunction indicator lamp." },
  battery: { labels: ["ALT", "GEN", "CHG"], note: "Charging warnings may use a battery symbol or the letters ALT, GEN, or CHG." },
  airbag: { labels: ["SRS", "AIR BAG"], note: "Airbag warnings often say SRS or AIR BAG, or show a seated person with a circle." },
  abs: { labels: ["ABS"], note: "The usual mark is the letters ABS inside or beside a circle." },
  steer: { labels: ["EPS", "steering wheel"], note: "Power steering warnings often show a steering wheel, sometimes with EPS." },
  tire: { labels: ["TPMS", "LOW TIRE"], note: "Tire pressure warnings may show a horseshoe with an exclamation, or say TPMS or LOW TIRE." },
  pads: { labels: ["BRAKE PAD"], note: "Pad wear warnings often show a circle with dashed arcs on both sides." },
  esc: { labels: ["ESC", "VSC", "TCS", "ESP", "TRAC OFF"], note: "Stability and traction warnings may say ESC, VSC, TCS, ESP, or TRAC OFF, or show a skidding car over wavy tracks." },
  bulb: { labels: ["lamp", "bulb"], note: "A bulb out warning may show a lamp symbol or a bulb message." },
  maint: { labels: ["MAINT REQD", "SERVICE DUE"], note: "Maintenance reminders may say MAINT REQD or SERVICE DUE, or show a wrench." },
  fuel: { labels: ["fuel pump"], note: "Low fuel is usually a pump symbol, sometimes with a low fuel message." },
  belt: { labels: ["seat belt"], note: "The usual mark is a person with a belt across the chest." },
  door: { labels: ["door"], note: "Door warnings often show a car with an open door." },
  washer: { labels: ["washer"], note: "Washer warnings often show a windshield with spray rising from the bottom." },
  glow: { labels: ["glow plug"], note: "Diesel glow plug warnings usually show a coil or looped line." },
  lamps: { labels: ["lights"], note: "A green lamp symbol usually means the headlights or parking lights are on." },
  highbeam: { labels: ["high beam"], note: "A blue lamp symbol usually means the high beams are on." },
  cruise: { labels: ["CRUISE"], note: "Cruise control may show a gauge symbol or the word CRUISE." }
};

const SERVICES = {
  brake: [{ href: "brake-repair-colorado-springs.html", label: "Brake repair" }, { href: "brake-fluid-colorado-springs.html", label: "Brake fluid" }, { href: "checking-brake-fluid.html", label: "Checking brake fluid" }],
  temp: [{ href: "coolant-colorado-springs.html", label: "Coolant service" }, { href: "radiator-repair-colorado-springs.html", label: "Radiator repair" }],
  oil: [{ href: "oil-change-colorado-springs.html", label: "Oil change" }],
  trans: [{ href: "transmission-repair-colorado-springs.html", label: "Transmission repair" }, { href: "transmission-fluid-colorado-springs.html", label: "Transmission fluid" }],
  cel: [{ href: "check-engine-light-colorado-springs.html", label: "Check engine light" }, { href: "computer-diagnostics-colorado-springs.html", label: "Computer diagnostics" }],
  battery: [{ href: "battery-replacement-colorado-springs.html", label: "Battery replacement" }, { href: "alternator-repair-colorado-springs.html", label: "Alternator repair" }, { href: "cleaning-battery-corrosion.html", label: "Cleaning battery corrosion" }],
  abs: [{ href: "abs-repair-colorado-springs.html", label: "ABS repair" }],
  steer: [{ href: "power-steering-repair-colorado-springs.html", label: "Power steering repair" }, { href: "steering-repair-colorado-springs.html", label: "Steering repair" }],
  pads: [{ href: "brake-pads-colorado-springs.html", label: "Brake pads" }],
  bulb: [{ href: "headlight-repair-colorado-springs.html", label: "Headlight repair" }],
  maint: [{ href: "maintenance-colorado-springs.html", label: "Maintenance" }],
  washer: [{ href: "windshield-wipers-colorado-springs.html", label: "Windshield wipers" }, { href: "topping-off-washer-fluid.html", label: "Topping off washer fluid" }],
  glow: [{ href: "computer-diagnostics-colorado-springs.html", label: "Computer diagnostics" }],
  lamps: [{ href: "headlight-repair-colorado-springs.html", label: "Headlight repair" }],
  highbeam: [{ href: "headlight-repair-colorado-springs.html", label: "Headlight repair" }]
};

const ALIASES = {
  "check-engine": "cel",
  "check-engine-flashing": "cel",
  "cel-flash": "cel",
  "oil-pressure": "oil",
  "tire-pressure": "tire",
  tpms: "tire",
  coolant: "temp",
  temperature: "temp"
};

let canvas = null;
let stage = null;
let screenOverlay = null;
let screenIdle = null;
let screenSelected = null;
let screenIconEl = null;
let screenUrgencyEl = null;
let screenNameEl = null;
let resetBtn = null;
let result = null;
let idle = null;
let resultTitle = null;
let resultCopy = null;
let resultIcon = null;
let resultUrgency = null;
let resultColor = null;
let resultMarks = null;
let resultMarkNote = null;
let resultMarksWrap = null;
let resultDrive = null;
let resultDriveBox = null;
let resultSteps = null;
let resultCauses = null;
let resultService = null;
let modeBox = null;
let modeToggle = null;
let copyBtn = null;
let copyStatus = null;
let closeBtn = null;
let sheetBack = null;
let tip = null;
let live = null;
let fallback = null;
let cardGrid = null;
let emptyBox = null;
let emptyMsg = null;
let emptyFilter = null;
let clearSearchBtn = null;
let showAllBtn = null;
let hitLayer = null;
let searchInput = null;
let searchTop = null;
let matchesBox = null;
let matchesTop = null;
let filterButtons = [];
let urgencyButtons = [];
let countEl = null;
let side = null;
let mobileSlot = null;

function bindDom() {
  liveDisposed = false;
  canvas = document.getElementById("wl-canvas");
  stage = document.getElementById("wl-stage");
  screenOverlay = document.getElementById("wl-screen-overlay");
  screenIdle = document.getElementById("wl-screen-idle");
  screenSelected = document.getElementById("wl-screen-selected");
  screenIconEl = document.getElementById("wl-screen-icon");
  screenUrgencyEl = document.getElementById("wl-screen-urgency");
  screenNameEl = document.getElementById("wl-screen-name");
  resetBtn = document.getElementById("wl-reset");
  result = document.getElementById("wl-result");
  idle = document.getElementById("wl-idle");
  resultTitle = document.getElementById("wl-title");
  resultCopy = document.getElementById("wl-copy");
  resultIcon = document.getElementById("wl-icon");
  resultUrgency = document.getElementById("wl-urgency");
  resultColor = document.getElementById("wl-color");
  resultMarks = document.getElementById("wl-marks");
  resultMarkNote = document.getElementById("wl-mark-note");
  resultMarksWrap = document.getElementById("wl-marks-wrap");
  resultDrive = document.getElementById("wl-drive");
  resultDriveBox = document.getElementById("wl-drive-box");
  resultSteps = document.getElementById("wl-steps");
  resultCauses = document.getElementById("wl-causes");
  resultService = document.getElementById("wl-service");
  modeBox = document.getElementById("wl-mode-box");
  modeToggle = document.getElementById("wl-mode-toggle");
  copyBtn = document.getElementById("wl-copy-link");
  copyStatus = document.getElementById("wl-copy-status");
  closeBtn = document.getElementById("wl-close");
  sheetBack = document.getElementById("wl-sheet-back");
  tip = document.getElementById("wl-tip");
  live = document.getElementById("wl-status");
  fallback = document.getElementById("wl-fallback");
  cardGrid = document.getElementById("wl-cards");
  emptyBox = document.getElementById("wl-empty");
  emptyMsg = document.getElementById("wl-empty-msg");
  emptyFilter = document.getElementById("wl-empty-filter");
  clearSearchBtn = document.getElementById("wl-clear-search");
  showAllBtn = document.getElementById("wl-show-all");
  hitLayer = document.getElementById("wl-hitlayer");
  searchInput = document.getElementById("wl-search");
  searchTop = document.getElementById("wl-search-top");
  matchesBox = document.getElementById("wl-matches");
  matchesTop = document.getElementById("wl-matches-top");
  filterButtons = document.querySelectorAll("[data-filter]");
  urgencyButtons = document.querySelectorAll("[data-urgency-filter]");
  countEl = document.getElementById("wl-count");
  side = document.getElementById("wl-side");
  mobileSlot = document.getElementById("wl-mobile-slot");
}

const reduceMotion = document.documentElement.classList.contains("tfa-lite") || (window.TFA_LITE && TFA_LITE.quiet && TFA_LITE.quiet()) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const iconCache = {};
let THREE = null;
let sceneApi = null;
let selectedId = "";
let selectedMode = "";
let sheetOpen = false;
let lastTrigger = null;
let lastAutoQuery = "";
let maxAnisotropy = 8;
let liveRenderer = null;
let liveDisposed = false;

function trackEvent(name, params) {
  if (typeof window.gtag === "function") {
    window.gtag("event", name, params || {});
  }
}

function isCompact() {
  return window.innerWidth < 980;
}

function lightById(id) {
  return LIGHTS.find((item) => item.id === id);
}

function resolveId(raw) {
  if (!raw) return "";
  if (lightById(raw)) return raw;
  return ALIASES[raw] || "";
}

function modePack(id, mode) {
  const pack = MODES[id];
  if (!pack) return null;
  const want = mode || pack.fallback;
  return pack.options.find((item) => item.id === want) || pack.options.find((item) => item.id === pack.fallback);
}

function viewFor(id, mode) {
  const info = lightById(id);
  if (!info) return null;
  const extra = modePack(id, mode);
  return extra ? Object.assign({}, info, extra, { id: info.id, name: info.name, tone: info.tone, mode: extra.id }) : Object.assign({}, info, { mode: "" });
}

function lightUrl(id, mode) {
  const url = new URL(window.location.href);
  if (id === "cel" && mode === "flashing") {
    url.searchParams.set("light", "check-engine-flashing");
    url.searchParams.delete("mode");
  } else if (id === "cel") {
    url.searchParams.set("light", "check-engine");
    url.searchParams.delete("mode");
  } else if (id) {
    url.searchParams.set("light", id);
    const pack = MODES[id];
    if (pack && mode && mode !== pack.fallback) url.searchParams.set("mode", mode);
    else url.searchParams.delete("mode");
  } else {
    url.searchParams.delete("light");
    url.searchParams.delete("mode");
  }
  return url.pathname + url.search + url.hash;
}

function writeLightParam(id, mode) {
  const next = lightUrl(id, mode);
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.replaceState({}, "", next);
  }
}

const ICON_SHIFT = {
  temp: [0.5, 8.5],
  oil: [-8, 2.5],
  trans: [-6, -1.5],
  airbag: [-10.5, 3.5],
  steer: [0.5, 2],
  tire: [0.5, 7.5],
  pads: [0.5, -4.5],
  esc: [-10.5, -27],
  bulb: [-11, 1],
  maint: [1.5, -2],
  fuel: [1.5, -5.5],
  door: [0.5, -3.5],
  washer: [0.5, 3.5],
  glow: [-13.5, -13.5],
  lamps: [-7.5, 0.5],
  highbeam: [-10.5, 0.5]
};

function iconUrl(id) {
  if (!iconCache[id]) iconCache[id] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(symbolSvg(lightById(id)));
  return iconCache[id];
}

function setResetVisible() {
  if (resetBtn) resetBtn.hidden = false;
}

function setCardState(id) {
  document.querySelectorAll(".wl-card").forEach((card) => {
    const on = card.getAttribute("data-light") === id;
    card.classList.toggle("is-on", on);
    card.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function fillList(el, items) {
  if (!el) return;
  el.innerHTML = "";
  items.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    el.appendChild(item);
  });
}

function placePanel(useSheet) {
  if (!result || !side || !mobileSlot) return;
  if (isCompact() && selectedId && !useSheet) {
    mobileSlot.appendChild(result);
  } else {
    side.insertBefore(result, idle);
  }
  result.classList.toggle("is-sheet", Boolean(useSheet && isCompact() && selectedId));
  if (sheetBack) {
    const on = Boolean(useSheet && isCompact() && selectedId);
    sheetBack.hidden = !on;
    sheetBack.classList.toggle("is-on", on);
  }
  sheetOpen = Boolean(useSheet && isCompact() && selectedId);
}

function showCopy(id, mode) {
  const view = viewFor(id, mode);
  setCardState(id || "");
  writeLightParam(view ? view.id : "", view ? view.mode : "");
  selectedId = view ? view.id : "";
  selectedMode = view ? view.mode : "";
  if (!view) {
    if (result) result.hidden = true;
    if (idle) idle.hidden = false;
    if (live) live.textContent = "";
    if (tip) tip.hidden = true;
    if (sceneApi && sceneApi.setScreen) sceneApi.setScreen(null);
    placePanel(false);
    return;
  }
  if (result) {
    result.hidden = false;
    result.setAttribute("data-urgency", view.urgency);
  }
  if (idle) idle.hidden = true;
  if (resultTitle) resultTitle.textContent = view.name;
  if (resultCopy) resultCopy.textContent = view.explain;
  if (resultIcon) {
    resultIcon.src = iconUrl(view.id);
    resultIcon.alt = view.name + " dashboard warning light icon";
  }
  if (resultUrgency) {
    resultUrgency.textContent = view.urgency;
    resultUrgency.setAttribute("data-urgency", view.urgency);
  }
  if (resultColor) resultColor.textContent = COLOR_LABEL[view.tone];
  if (modeBox && modeToggle) {
    const pack = MODES[view.id];
    modeBox.hidden = !pack;
    modeToggle.innerHTML = "";
    if (pack) {
      pack.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wl-mode-btn" + (opt.id === view.mode ? " is-on" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", opt.id === view.mode ? "true" : "false");
        btn.textContent = opt.label;
        btn.addEventListener("click", () => selectLight(view.id, opt.id, "mode"));
        modeToggle.appendChild(btn);
      });
    }
  }
  const marks = MARKS[view.id];
  if (resultMarksWrap) resultMarksWrap.hidden = !marks;
  if (marks && resultMarks) resultMarks.textContent = marks.labels.join(", ");
  if (marks && resultMarkNote) resultMarkNote.textContent = marks.note;
  if (resultDrive) resultDrive.textContent = view.drive;
  if (resultDriveBox) resultDriveBox.setAttribute("data-tone", view.tone);
  fillList(resultSteps, view.steps);
  fillList(resultCauses, view.causes);
  if (resultService) {
    const links = SERVICES[view.id] ? SERVICES[view.id].slice() : [];
    if (view.id === "cel" && view.mode === "flashing") {
      links.push({ href: "catalytic-converter-colorado-springs.html", label: "Catalytic converter" });
    }
    resultService.hidden = !links.length;
    resultService.innerHTML = links.length
      ? "Related service: " + links.map((item) => '<a href="' + item.href + '">' + item.label + "</a>").join(", ")
      : "";
  }
  if (copyBtn) {
    copyBtn.textContent = "Copy link";
    copyBtn.classList.remove("is-copied");
  }
  if (copyStatus) copyStatus.hidden = true;
  if (tip) tip.hidden = true;
  if (live) live.textContent = view.name + ". " + view.copy;
  if (sceneApi && sceneApi.setScreen) sceneApi.setScreen(view);
}

function clusterButton(id) {
  return hitLayer ? hitLayer.querySelector('.wl-hit[data-light="' + id + '"]') : null;
}

function rememberTrigger(source, id, trigger) {
  if (trigger && typeof trigger.focus === "function") {
    lastTrigger = trigger;
    return;
  }
  if (source === "card") lastTrigger = document.querySelector('.wl-card[data-light="' + id + '"]');
  else if (source === "cluster" || source === "key") lastTrigger = clusterButton(id);
  else if (source === "quick") lastTrigger = document.querySelector('[data-quick="' + id + '"]');
}

function selectLight(id, mode, source, trigger) {
  const resolved = resolveId(id);
  if (!resolved) return;
  const pack = MODES[resolved];
  const nextMode = pack ? (mode || pack.fallback) : "";
  if (source !== "mode" && source !== "url" && source !== "api") rememberTrigger(source, resolved, trigger);
  showCopy(resolved, nextMode);
  const useSheet = source === "card" || source === "match" || (source === "mode" && sheetOpen);
  placePanel(useSheet);
  if (sceneApi) {
    if (typeof sceneApi.resume === "function") sceneApi.resume();
    sceneApi.highlight(resolved, nextMode);
  }
  if (source !== "url" && source !== "api") {
    const view = viewFor(resolved, nextMode);
    if (view) {
      trackEvent("warning_light_select", {
        light_id: view.id,
        light_name: view.name,
        urgency: view.urgency
      });
    }
  }
  if (source !== "mode" && source !== "url" && source !== "api" && source !== "search") {
    if (useSheet && closeBtn) closeBtn.focus();
    else if (resultTitle) resultTitle.focus();
  }
  if (isCompact() && result && !useSheet) {
    window.setTimeout(() => {
      result.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }, reduceMotion ? 0 : 180);
  }
}

function stickyHeaderBottom() {
  const nav = document.querySelector(".nav");
  if (!nav) return 0;
  return Math.max(0, nav.getBoundingClientRect().bottom);
}

function clusterStageTuckedUnderHeader() {
  const el = stage || document.querySelector(".wl-stage");
  if (!el) return false;
  return el.getBoundingClientRect().top < stickyHeaderBottom();
}

function restoreClusterStageView() {
  const el = stage || document.querySelector(".wl-stage");
  if (!el) return;
  const headerBottom = stickyHeaderBottom();
  const rect = el.getBoundingClientRect();
  if (rect.top >= headerBottom) return;
  const top = Math.max(0, window.scrollY + rect.top - headerBottom);
  window.scrollTo({
    top,
    left: window.scrollX,
    behavior: reduceMotion ? "auto" : "smooth"
  });
}

function scheduleClusterStageRestore() {
  const run = () => {
    if (isCompact() || clusterStageTuckedUnderHeader()) restoreClusterStageView();
  };
  if (typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(() => window.requestAnimationFrame(run));
  } else {
    window.setTimeout(run, 0);
  }
}

function resetSelection() {
  const back = lastTrigger;
  showCopy("");
  if (sceneApi) sceneApi.clear();
  setResetVisible();
  window.setTimeout(() => {
    if (back && document.contains(back) && typeof back.focus === "function") {
      back.focus();
    }
    scheduleClusterStageRestore();
  }, 0);
}

function haystack(info) {
  const looks = (LOOKS[info.id] || []).join(" ");
  const marks = MARKS[info.id] ? MARKS[info.id].labels.join(" ") + " " + MARKS[info.id].note : "";
  const modes = MODES[info.id] ? MODES[info.id].options.map((item) => item.label + " " + item.copy + " " + item.explain).join(" ") : "";
  return (info.name + " " + info.copy + " " + info.explain + " " + info.urgency + " " + looks + " " + marks + " " + modes).toLowerCase();
}

function normalizeText(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = [];
  for (let j = 0; j <= b.length; j++) row[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = cur;
    }
  }
  return row[b.length];
}

function tokenClose(queryToken, hayToken) {
  if (!queryToken || !hayToken) return false;
  if (hayToken.indexOf(queryToken) !== -1 || (hayToken.length >= 4 && queryToken.indexOf(hayToken) !== -1)) return true;
  if (queryToken.length < 4 || hayToken.length < 4) return false;
  const limit = queryToken.length >= 8 || hayToken.length >= 8 ? 2 : 1;
  return editDistance(queryToken, hayToken) <= limit;
}

function textMatches(info, query) {
  const q = normalizeText(query);
  if (!q) return true;
  const hay = normalizeText(haystack(info));
  if (hay.indexOf(q) !== -1) return true;
  const hayTokens = hay.split(" ").filter(Boolean);
  return q.split(" ").filter(Boolean).every((token) => hayTokens.some((item) => tokenClose(token, item)));
}

function wantsFlashingCheckEngine(query) {
  const text = normalizeText(query);
  return /flash/.test(text) && /(check|engine|cel)/.test(text);
}

function queryMode(q, id) {
  const text = normalizeText(q);
  if (id === "cel" && /flash/.test(text)) return "flashing";
  if (id === "esc" && /flash/.test(text)) return "flashes";
  if (id === "esc" && /stay/.test(text)) return "stays-on";
  return "";
}

function matchingLights(q) {
  const text = (q || "").trim();
  if (!text) return [];
  return LIGHTS.filter((info) => textMatches(info, text)).map((info) => ({
    id: info.id,
    mode: queryMode(text, info.id),
    name: info.id === "cel" && /flash/.test(normalizeText(text)) ? "Flashing check engine light" : info.name,
    copy: info.id === "cel" && /flash/.test(normalizeText(text)) ? MODES.cel.options[1].copy : info.copy
  }));
}

function currentQuery() {
  return ((searchInput && searchInput.value) || (searchTop && searchTop.value) || "").trim();
}

function activeUrgencyFilter() {
  const urgencyBtn = document.querySelector("[data-urgency-filter].is-on");
  return urgencyBtn ? urgencyBtn.getAttribute("data-urgency-filter") : "all";
}

function celBrowseFlashing() {
  return activeUrgencyFilter() === "STOP DRIVING" || wantsFlashingCheckEngine(currentQuery());
}

function celCardView() {
  const info = lightById("cel");
  if (!info) return null;
  if (!celBrowseFlashing()) {
    return { name: info.name, copy: info.copy, urgency: info.urgency, mode: "" };
  }
  const flashing = modePack("cel", "flashing");
  return {
    name: "Flashing check engine light",
    copy: flashing.copy,
    urgency: flashing.urgency,
    mode: "flashing"
  };
}

function syncCelCard() {
  const card = document.querySelector('.wl-card[data-light="cel"]');
  const view = celCardView();
  if (!card || !view) return;
  const nameEl = card.querySelector(".wl-card-name");
  const copyEl = card.querySelector(".wl-card-copy");
  const badge = card.querySelector(".wl-card-urgency");
  if (nameEl) nameEl.textContent = view.name;
  if (copyEl) copyEl.textContent = view.copy;
  if (badge) {
    badge.textContent = view.urgency;
    badge.setAttribute("data-urgency", view.urgency);
  }
  card.removeAttribute("aria-label");
}

function activeFilterLabels() {
  const labels = [];
  const toneBtn = document.querySelector("[data-filter].is-on");
  const tone = toneBtn ? toneBtn.getAttribute("data-filter") : "all";
  const urgencyBtn = document.querySelector("[data-urgency-filter].is-on");
  const urgency = urgencyBtn ? urgencyBtn.getAttribute("data-urgency-filter") : "all";
  if (tone && tone !== "all") labels.push(toneBtn.textContent.trim());
  if (urgency && urgency !== "all") labels.push(urgencyBtn.textContent.trim());
  return labels;
}

function renderEmptyState(shown, query) {
  if (!emptyBox) return;
  const filters = activeFilterLabels();
  const unfiltered = query ? matchingLights(query).length : LIGHTS.length;
  const limited = filters.length > 0 && unfiltered > 0 && shown === 0;
  if (shown > 0 || (!query && !limited)) {
    emptyBox.hidden = true;
    return;
  }
  emptyBox.hidden = false;
  if (emptyMsg) {
    emptyMsg.textContent = query
      ? "No warning lights match this search."
      : "No warning lights match the current filters.";
  }
  if (emptyFilter) {
    if (limited) {
      emptyFilter.hidden = false;
      emptyFilter.textContent = "The " + filters.join(" and ") + " filter is hiding matches. Show all to see them.";
    } else if (filters.length && query && unfiltered === 0) {
      emptyFilter.hidden = false;
      emptyFilter.textContent = "The " + filters.join(" and ") + " filter is also on.";
    } else {
      emptyFilter.hidden = true;
      emptyFilter.textContent = "";
    }
  }
  if (clearSearchBtn) clearSearchBtn.hidden = !query;
  if (showAllBtn) showAllBtn.hidden = filters.length === 0;
}

function clearSearch() {
  if (searchInput) searchInput.value = "";
  if (searchTop) searchTop.value = "";
  applyFilters();
  const field = window.innerWidth < 980 ? searchTop : searchInput;
  if (field) field.focus();
}

function showAllFilters() {
  filterButtons.forEach((btn) => btn.classList.toggle("is-on", btn.getAttribute("data-filter") === "all"));
  urgencyButtons.forEach((btn) => btn.classList.toggle("is-on", btn.getAttribute("data-urgency-filter") === "all"));
  applyFilters();
}

function renderMatches(q) {
  const items = matchingLights(q);
  [matchesBox, matchesTop].forEach((box) => {
    if (!box) return;
    box.innerHTML = "";
    if (!items.length || !(q || "").trim()) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    items.slice(0, 6).forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wl-match";
      btn.innerHTML = '<img alt="" src="' + iconUrl(item.id) + '" loading="lazy" decoding="async"><span><strong></strong><span></span></span>';
      btn.querySelector("strong").textContent = item.name;
      btn.querySelector("span span").textContent = item.copy;
      btn.addEventListener("click", () => selectLight(item.id, item.mode, "match"));
      box.appendChild(btn);
    });
  });
}

function buildCards() {
  if (!cardGrid) return;
  cardGrid.innerHTML = "";
  LIGHTS.forEach((info) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wl-card";
    btn.setAttribute("data-light", info.id);
    btn.setAttribute("data-tone", info.tone);
    btn.setAttribute("aria-pressed", "false");
    btn.removeAttribute("aria-label");
    btn.innerHTML = '<img alt="" src="' + iconUrl(info.id) + '" loading="lazy" decoding="async"><span class="wl-card-name"></span><span class="wl-card-copy"></span><span class="wl-card-foot"><span class="wl-card-urgency"></span></span>';
    btn.querySelector(".wl-card-name").textContent = info.name;
    btn.querySelector(".wl-card-copy").textContent = info.copy;
    btn.querySelector(".wl-card-urgency").textContent = info.urgency;
    btn.querySelector(".wl-card-urgency").setAttribute("data-urgency", info.urgency);
    btn.addEventListener("click", () => {
      const mode = info.id === "cel" ? (celCardView() || {}).mode || "" : "";
      selectLight(info.id, mode, "card");
    });
    cardGrid.appendChild(btn);
  });
  if (countEl) countEl.textContent = LIGHTS.length + " lights";
}

function applyFilters() {
  const q = currentQuery();
  const toneBtn = document.querySelector("[data-filter].is-on");
  const tone = toneBtn ? toneBtn.getAttribute("data-filter") : "all";
  const urgency = activeUrgencyFilter();
  let shown = 0;
  syncCelCard();
  document.querySelectorAll(".wl-card").forEach((card) => {
    const info = lightById(card.getAttribute("data-light"));
    const okTone = tone === "all" || info.tone === tone;
    const okUrgency = urgency === "all" || info.urgency === urgency || (info.id === "cel" && urgency === "STOP DRIVING");
    const okText = !q || textMatches(info, q);
    const show = okTone && okUrgency && okText;
    card.hidden = !show;
    if (show) shown += 1;
  });
  if (countEl) countEl.textContent = shown + (shown === 1 ? " light" : " lights");
  renderMatches(q);
  renderEmptyState(shown, q);
  if (wantsFlashingCheckEngine(q) && q !== lastAutoQuery) {
    lastAutoQuery = q;
    selectLight("cel", "flashing", "search", window.innerWidth < 980 ? searchTop : searchInput);
  }
  if (!wantsFlashingCheckEngine(q)) lastAutoQuery = "";
}

function syncSearch(from, to) {
  if (from && to && to.value !== from.value) to.value = from.value;
  applyFilters();
}

function readStart() {
  const params = new URLSearchParams(window.location.search);
  let raw = params.get("light") || "";
  let mode = params.get("mode") || "";
  if (!raw && window.location.hash) {
    raw = decodeURIComponent(window.location.hash.replace(/^#/, "")).trim();
  }
  if (raw === "check-engine-flashing" || raw === "cel-flash") mode = "flashing";
  const id = resolveId(raw);
  if (id === "esc" && (mode === "flashing" || mode === "flashes-briefly")) mode = "flashes";
  if (id === "esc" && mode === "stays-on") mode = "stays-on";
  return { id, mode };
}

function startUi() {
bindDom();
buildCards();
if (searchInput) searchInput.addEventListener("input", () => syncSearch(searchInput, searchTop));
if (searchTop) searchTop.addEventListener("input", () => syncSearch(searchTop, searchInput));
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.toggle("is-on", item === btn));
    applyFilters();
  });
});
urgencyButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    urgencyButtons.forEach((item) => item.classList.toggle("is-on", item === btn));
    applyFilters();
    if (btn.getAttribute("data-urgency-filter") === "STOP DRIVING") {
      selectLight("cel", "flashing", "filter", btn);
    }
  });
});
if (clearSearchBtn) clearSearchBtn.addEventListener("click", clearSearch);
if (showAllBtn) showAllBtn.addEventListener("click", showAllFilters);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && selectedId) resetSelection();
});
document.querySelectorAll("[data-quick]").forEach((btn) => {
  btn.addEventListener("click", () => selectLight(btn.getAttribute("data-quick"), "", "quick"));
});
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    const href = window.location.origin + lightUrl(selectedId, selectedMode);
    let copied = false;
    try {
      if (window.TFAShare && TFAShare.copyText) {
        await TFAShare.copyText(href);
        copied = true;
      } else {
        await navigator.clipboard.writeText(href);
        copied = true;
      }
    } catch (err) {
      const area = document.createElement("textarea");
      area.value = href;
      document.body.appendChild(area);
      area.select();
      copied = document.execCommand("copy");
      area.remove();
    }
    if (!copied) {
      if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(href, copyBtn);
      else window.prompt("Copy this link", href);
      return;
    }
    copyBtn.textContent = "Link copied.";
    copyBtn.classList.add("is-copied");
    if (copyStatus) copyStatus.hidden = false;
    window.setTimeout(() => {
      copyBtn.textContent = "Copy link";
      copyBtn.classList.remove("is-copied");
      if (copyStatus) copyStatus.hidden = true;
    }, 1600);
  });
}
if (closeBtn) closeBtn.addEventListener("click", resetSelection);
if (sheetBack) sheetBack.addEventListener("click", resetSelection);
if (resetBtn) resetBtn.addEventListener("click", resetSelection);
setResetVisible();
document.querySelectorAll("#wl-result .wl-actions .btn-book").forEach((btn) => {
  btn.addEventListener("click", () => {
    const payload = { source: "warning_lights" };
    if (selectedId) payload.light_id = selectedId;
    trackEvent("tool_schedule_click", payload);
  });
});

const start = readStart();
if (start.id) selectLight(start.id, start.mode, "url");
window.addEventListener("hashchange", () => {
  const next = readStart();
  if (next.id) selectLight(next.id, next.mode, "url");
});

window.__tfaDash = {
  get ready() { return Boolean(sceneApi && sceneApi.ready); },
  get selected() { return selectedId; },
  get mode() { return selectedMode; },
  get animating() { return sceneApi ? sceneApi.animating : false; },
  get lightCount() { return LIGHTS.length; },
  getState() {
    return sceneApi ? sceneApi.getState() : { ready: false, selected: selectedId, mode: selectedMode, lightCount: LIGHTS.length, lights: [] };
  },
  select: (id, mode) => selectLight(id, mode, "api"),
  reset: resetSelection
};

window.__tfaLightsDispose = function () {
  liveDisposed = true;
  try { if (liveRenderer) liveRenderer.dispose(); } catch (err) {}
  liveRenderer = null;
  sceneApi = null;
};

function liteCluster() {
  return document.documentElement.classList.contains("tfa-lite") || !!(window.TFA_LITE && TFA_LITE.isLite && TFA_LITE.isLite());
}

function hasWebGL() {
  if (!window.WebGLRenderingContext) return false;
  try {
    const probe = document.createElement("canvas");
    return !!(probe.getContext("webgl") || probe.getContext("experimental-webgl"));
  } catch (err) {
    return false;
  }
}

function showLiteCluster() {
  if (fallback) fallback.hidden = true;
  if (stage) stage.classList.add("is-ready", "is-lite");
  const card = document.querySelector(".wl-stage-card");
  const toolbar = document.querySelector(".wl-toolbar");
  if (card) card.hidden = true;
  if (toolbar) toolbar.hidden = true;
}

function bootFullCluster() {
  const bootScene = () => {
    Promise.resolve(startScene()).catch(() => {
      if (fallback) fallback.hidden = false;
    });
  };
  if (typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(() => window.requestAnimationFrame(bootScene));
  } else {
    window.setTimeout(bootScene, 0);
  }
}

if (liteCluster() || !canvas || !hasWebGL()) {
  showLiteCluster();
} else {
  import("./vendor/three.module.min.js").then((mod) => {
    if (liveDisposed || liteCluster()) {
      showLiteCluster();
      return;
    }
    THREE = mod;
    bootFullCluster();
    if (window.TFA_LITE && typeof TFA_LITE.watchFrames === "function") TFA_LITE.watchFrames();
  }).catch(() => {
    showLiteCluster();
  });
}

window.addEventListener("tfa-lite-change", () => {
  if (!liteCluster()) return;
  if (typeof window.__tfaLightsDispose === "function") window.__tfaLightsDispose();
  showLiteCluster();
});
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startUi);
} else {
  startUi();
}

function yieldFrame() {
  return new Promise((resolve) => {
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => resolve());
    } else {
      window.setTimeout(resolve, 0);
    }
  });
}

async function startScene() {
  await yieldFrame();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x030508, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  maxAnisotropy = renderer.capabilities.getMaxAnisotropy() || 8;
  liveRenderer = renderer;
  await yieldFrame();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030508);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  const cluster = new THREE.Group();
  scene.add(cluster);

  scene.add(new THREE.HemisphereLight(0xd5e4f4, 0x121820, 0.78));
  const key = new THREE.DirectionalLight(0xfff4e4, 1.72);
  key.position.set(-2.6, 4.6, 5.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9ec4ea, 0.62);
  fill.position.set(3.6, 1.6, 3.2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xe8f1ff, 0.78);
  rim.position.set(0.2, 2.6, -3.8);
  scene.add(rim);
  const edge = new THREE.DirectionalLight(0xf5b800, 0.22);
  edge.position.set(-3.2, 0.4, -2.2);
  scene.add(edge);
  await yieldFrame();

  const housingMat = new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.5, metalness: 0.3 });
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x17202b, roughness: 0.48, metalness: 0.28 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x070b11, roughness: 0.7, metalness: 0.1 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x080d14, roughness: 0.66, metalness: 0.08 });
  const housing = new THREE.Mesh(curvedHousing(6.08, 3.5, 0.82, 0.92), housingMat);
  housing.castShadow = true;
  housing.receiveShadow = true;
  housing.position.z = -0.22;
  cluster.add(housing);

  const hood = new THREE.Mesh(smoothCowl(), hoodMat);
  hood.position.set(0, 1.48, -0.02);
  hood.rotation.x = -0.22;
  hood.castShadow = true;
  cluster.add(hood);
  await yieldFrame();

  const lip = new THREE.Mesh(curvedHousing(5.92, 0.28, 0.42, 0.18), hoodMat);
  lip.position.set(0, -1.62, 0.06);
  cluster.add(lip);

  const face = new THREE.Mesh(curvedHousing(5.42, 2.92, 0.08, 0.48), faceMat);
  face.position.z = 0.16;
  face.receiveShadow = true;
  cluster.add(face);

  const tray = new THREE.Mesh(curvedHousing(5.16, 1.24, 0.05, 0.28), trayMat);
  tray.position.set(0, -0.8, 0.24);
  cluster.add(tray);

  const screen = makeCenterScreen();
  screen.position.set(0, 0.52, 0.3);
  cluster.add(screen);
  await yieldFrame();

  const leftGauge = makeGauge({ label: "MPH", max: 140, major: 20, redFrom: null, needleT: 0 });
  leftGauge.position.set(-1.72, 0.52, 0.28);
  cluster.add(leftGauge);
  await yieldFrame();

  const rightGauge = makeGauge({ label: "RPM", max: 8, major: 1, redFrom: 6, needleT: 0.1, suffix: "x1000" });
  rightGauge.position.set(1.72, 0.52, 0.28);
  cluster.add(rightGauge);
  await yieldFrame();

  const pickables = [];
  const lightNodes = {};
  const cols = 11;
  for (let index = 0; index < LIGHTS.length; index++) {
    const info = LIGHTS[index];
    const row = index < cols ? 0 : 1;
    const col = index < cols ? index : index - cols;
    const count = row === 0 ? cols : LIGHTS.length - cols;
    const span = 5.02;
    const x = -span / 2 + (count === 1 ? span / 2 : (col * span) / (count - 1));
    const y = row === 0 ? -0.52 : -1.08;
    const node = makeTellTale(info);
    node.group.position.set(x, y, 0.32);
    cluster.add(node.group);
    lightNodes[info.id] = node;
    pickables.push(node.hit);
    if (index === 10 || index === 16) await yieldFrame();
  }
  await yieldFrame();

  const clusterBox = new THREE.Box3().setFromObject(cluster);
  const defaultView = {
    pos: new THREE.Vector3(0, 0.28, 6.4),
    look: new THREE.Vector3(0, 0.02, 0),
    rotX: 0.06,
    rotY: 0
  };
  const camPos = defaultView.pos.clone();
  const camLook = defaultView.look.clone();
  const targetPos = defaultView.pos.clone();
  const targetLook = defaultView.look.clone();
  let targetRotX = defaultView.rotX;
  let targetRotY = defaultView.rotY;
  cluster.rotation.x = defaultView.rotX;

  let animating = false;
  let dragging = false;
  let dragMoved = false;
  let scrolling = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let downX = 0;
  let downY = 0;
  let ready = false;
  let hoverId = "";
  let composer = null;
  paintLights("");
  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let bloomReady = Promise.resolve();
  function loadBloom() {
    bloomReady = Promise.all([
      import("./vendor/addons/postprocessing/EffectComposer.js"),
      import("./vendor/addons/postprocessing/RenderPass.js"),
      import("./vendor/addons/postprocessing/UnrealBloomPass.js"),
      import("./vendor/addons/postprocessing/OutputPass.js")
    ]).then(async ([{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }]) => {
      await yieldFrame();
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      await yieldFrame();
      const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.14, 0.22, 0.94);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight));
    }).catch(() => {
      composer = null;
    });
    return bloomReady;
  }

  function fitDistance(compact) {
    const size = new THREE.Vector3();
    clusterBox.getSize(size);
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const padX = compact ? 1.12 : 1.08;
    const padY = compact ? 1.14 : 1.12;
    const distH = (size.x * 0.5 * padX) / Math.tan(hFov / 2);
    const distV = (size.y * 0.5 * padY) / Math.tan(vFov / 2);
    return Math.max(distH, distV) + (compact ? 0.22 : 0.16);
  }

  function resize() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
    }
    camera.aspect = w / h;
    const compact = w < 720;
    camera.fov = compact ? 38 : 32;
    camera.updateProjectionMatrix();
    const dist = fitDistance(compact);
    defaultView.pos.set(0, compact ? 0.18 : 0.26, dist);
    if (!selectedId && !dragging) {
      targetPos.copy(defaultView.pos);
      targetLook.copy(defaultView.look);
    } else if (selectedId) {
      aimAtLight(selectedId, false);
    }
    applyCamera();
    syncScreenOverlay();
  }

  function applyCamera() {
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function aimAtLight(id, animate) {
    const node = lightNodes[id];
    if (!node) return;
    const world = new THREE.Vector3();
    node.group.getWorldPosition(world);
    const compact = stage.clientWidth < 720;
    if (compact) {
      targetPos.copy(defaultView.pos);
      targetLook.copy(defaultView.look);
      targetRotX = defaultView.rotX;
      targetRotY = defaultView.rotY;
      if (animate) animating = true;
      return;
    }
    const dist = fitDistance(false) * 0.98;
    targetLook.set(world.x * 0.18, 0.04, 0);
    targetPos.set(world.x * 0.12, 0.22, dist);
    targetRotX = 0.04;
    targetRotY = THREE.MathUtils.clamp(-world.x * 0.03, -0.08, 0.08);
    if (animate) animating = true;
    requestRender();
  }

  function paintLights(activeId) {
    Object.keys(lightNodes).forEach((key) => {
      const item = lightNodes[key];
      const on = key === activeId;
      const hover = key === hoverId;
      item.plate.material.opacity = on ? 1 : hover ? 0.82 : 0.46;
      item.glow.material.opacity = on ? 0.42 : hover ? 0.16 : 0.03;
      item.glow.scale.setScalar(on ? 1.38 : hover ? 1.16 : 1);
      if (item.halo) {
        item.halo.material.opacity = on ? 0.34 : 0;
        item.halo.visible = on;
      }
      item.group.scale.setScalar(on ? 1.12 : hover ? 1.04 : 1);
    });
  }

  function highlight(id) {
    paintLights(id);
    if (id) aimAtLight(id, true);
    const view = viewFor(id, selectedMode);
    setScreen(view);
  }

  function clearHighlight() {
    hoverId = "";
    paintLights("");
    if (tip) tip.hidden = true;
    setScreen(null);
    targetPos.copy(defaultView.pos);
    targetLook.copy(defaultView.look);
    targetRotX = defaultView.rotX;
    targetRotY = defaultView.rotY;
    animating = true;
    requestRender();
  }

  function setScreen(view) {
    if (screen && typeof screen.userData.setLabel === "function") {
      screen.userData.setLabel(view);
    } else {
      paintScreenOverlay(view);
    }
  }

  function syncScreenOverlay() {
    if (!screenOverlay || !screen || !screen.userData.plane || !stage) return;
    const plane = screen.userData.plane;
    plane.updateWorldMatrix(true, false);
    const hw = 0.69;
    const hh = 0.37;
    const corners = [
      new THREE.Vector3(-hw, hh, 0),
      new THREE.Vector3(hw, hh, 0),
      new THREE.Vector3(-hw, -hh, 0),
      new THREE.Vector3(hw, -hh, 0)
    ];
    const stageRect = stage.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let behind = false;
    corners.forEach((corner) => {
      corner.applyMatrix4(plane.matrixWorld);
      corner.project(camera);
      if (corner.z > 1) behind = true;
      const x = canvasRect.left + (corner.x * 0.5 + 0.5) * canvasRect.width - stageRect.left;
      const y = canvasRect.top + (-corner.y * 0.5 + 0.5) * canvasRect.height - stageRect.top;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });
    if (behind || !Number.isFinite(minX) || maxX - minX < 8 || maxY - minY < 8) {
      screenOverlay.hidden = true;
      return;
    }
    const width = maxX - minX;
    const height = maxY - minY;
    screenOverlay.hidden = false;
    screenOverlay.style.left = minX + "px";
    screenOverlay.style.top = minY + "px";
    screenOverlay.style.width = width + "px";
    screenOverlay.style.height = height + "px";
    screenOverlay.style.setProperty("--wl-box-w", width + "px");
    screenOverlay.style.setProperty("--wl-box-h", height + "px");
    fitOverlayText();
  }

  function fitLine(el, minSize) {
    if (!el || el.hidden) return;
    el.style.fontSize = "";
    let size = parseFloat(getComputedStyle(el).fontSize) || minSize;
    while (el.scrollWidth > el.clientWidth + 0.5 && size > minSize) {
      size -= 0.25;
      el.style.fontSize = size + "px";
    }
  }

  function fitOverlayText() {
    if (!screenOverlay || screenOverlay.hidden) return;
    if (screenIdle && !screenIdle.hidden) fitLine(screenIdle, 8);
    if (screenSelected && !screenSelected.hidden) {
      fitLine(screenUrgencyEl, 6);
      fitName();
    }
  }

  function fitName() {
    const el = screenNameEl;
    if (!el) return;
    el.style.fontSize = "";
    let size = parseFloat(getComputedStyle(el).fontSize) || 8;
    while ((el.scrollHeight > el.clientHeight + 0.5 || el.scrollWidth > el.clientWidth + 0.5) && size > 4.5) {
      size -= 0.25;
      el.style.fontSize = size + "px";
    }
  }

  function placeTip(point, snap) {
    if (!tip || !point) return;
    const rect = stage.getBoundingClientRect();
    const pad = 8;
    const gap = 10;
    const tw = Math.max(tip.offsetWidth, 1);
    const th = Math.max(tip.offsetHeight, 1);
    let left = point.x - rect.left - tw / 2;
    let top = point.y - rect.top - th - gap;
    if (left < pad) left = pad;
    if (left + tw > rect.width - pad) left = Math.max(pad, rect.width - pad - tw);
    if (top < pad) top = pad;
    if (snap || reduceMotion) {
      const prev = tip.style.transition;
      tip.style.transition = "none";
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      void tip.offsetWidth;
      tip.style.transition = prev;
    } else {
      tip.style.left = left + "px";
      tip.style.top = top + "px";
    }
  }

  function showHoverTip(id) {
    if (!tip) return;
    const info = lightById(id);
    const point = id ? projectLight(id) : null;
    if (!info || !point) {
      tip.hidden = true;
      return;
    }
    const snap = tip.hidden;
    tip.textContent = info.name;
    if (snap) {
      tip.hidden = false;
      placeTip(point, true);
    } else {
      tip.hidden = false;
      placeTip(point, false);
    }
  }

  function canvasPoint(world) {
    const rect = canvas.getBoundingClientRect();
    const projected = world.clone().project(camera);
    return {
      x: rect.left + (projected.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-projected.y * 0.5 + 0.5) * rect.height
    };
  }

  function projectLight(id) {
    const node = lightNodes[id];
    if (!node) return null;
    const world = new THREE.Vector3();
    node.group.getWorldPosition(world);
    return canvasPoint(world);
  }

  function projectLightBox(id) {
    const node = lightNodes[id];
    if (!node || !canvas) return null;
    node.group.updateWorldMatrix(true, false);
    const scale = node.group.scale.x || 1;
    const half = 0.19 * scale;
    const corners = [
      new THREE.Vector3(-half, half, 0),
      new THREE.Vector3(half, half, 0),
      new THREE.Vector3(-half, -half, 0),
      new THREE.Vector3(half, -half, 0)
    ];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    corners.forEach((corner) => {
      node.group.localToWorld(corner);
      const point = canvasPoint(corner);
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    });
    if (!Number.isFinite(minX) || maxX - minX < 4 || maxY - minY < 4) {
      const point = projectLight(id);
      if (!point) return null;
      return { x: point.x, y: point.y, w: 18, h: 18 };
    }
    const pad = 3;
    return {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      w: maxX - minX + pad * 2,
      h: maxY - minY + pad * 2
    };
  }

  function gaugeTopsVisible() {
    const tops = [leftGauge, rightGauge].map((gauge) => {
      const p = new THREE.Vector3(0, 0.96, 0.1);
      gauge.localToWorld(p);
      p.project(camera);
      return p.y < 0.96 && p.y > -0.96;
    });
    return tops.every(Boolean);
  }

  let ignitionUntil = 0;
  let ignitionStart = 0;
  let shutdownUntil = 0;
  let shutdownStart = 0;
  let sportUntil = 0;
  let sportTaps = [];
  const speedoRest = {
    glow: 0x3d8cff,
    glowI: 1.05,
    ring: 0x6eb0ff,
    lamp: 0x4aa0ff
  };

  function sportActive() {
    return sportUntil > 0 && performance.now() < sportUntil;
  }

  function projectSpeedoBox() {
    const center = new THREE.Vector3();
    leftGauge.getWorldPosition(center);
    const pt = canvasPoint(center);
    const edge = leftGauge.localToWorld(new THREE.Vector3(0.9, 0, 0.12));
    const ept = canvasPoint(edge);
    const r = Math.max(28, Math.hypot(ept.x - pt.x, ept.y - pt.y));
    return { x: pt.x - r, y: pt.y - r, w: r * 2, h: r * 2 };
  }

  function pickSpeedo(clientX, clientY) {
    const box = projectSpeedoBox();
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    return Math.hypot(clientX - cx, clientY - cy) <= box.w / 2;
  }

  function restoreSport() {
    const glow = leftGauge.userData.backGlow;
    const ring = leftGauge.userData.ring;
    const lamp = leftGauge.userData.lamp;
    const pivot = leftGauge.userData.pivot;
    if (glow) {
      glow.material.emissive.setHex(speedoRest.glow);
      glow.material.emissiveIntensity = speedoRest.glowI;
    }
    if (ring) ring.material.emissive.setHex(speedoRest.ring);
    if (lamp) lamp.color.setHex(speedoRest.lamp);
    if (pivot) pivot.rotation.z = leftGauge.userData.restZ;
  }

  function applySport() {
    const glow = leftGauge.userData.backGlow;
    const ring = leftGauge.userData.ring;
    const lamp = leftGauge.userData.lamp;
    const pivot = leftGauge.userData.pivot;
    if (glow) {
      glow.material.emissive.setHex(0xff2a2a);
      glow.material.emissiveIntensity = 1.85;
    }
    if (ring) ring.material.emissive.setHex(0xff4d4d);
    if (lamp) lamp.color.setHex(0xff3b30);
    if (pivot && !reduceMotion) {
      const span = 3200;
      const t = Math.min(1, Math.max(0, 1 - (sportUntil - performance.now()) / span));
      pivot.rotation.z = leftGauge.userData.restZ - Math.sin(t * Math.PI) * 2.15;
    }
  }

  function ignitionActive() {
    return ignitionUntil > 0 && performance.now() < ignitionUntil;
  }

  function shutdownActive() {
    return shutdownUntil > 0 && performance.now() < shutdownUntil;
  }

  function applyIgnition() {
    const t = performance.now() - ignitionStart;
    const bulb = reduceMotion ? t < 420 : t < 900;
    if (bulb) {
      Object.keys(lightNodes).forEach((key) => {
        const item = lightNodes[key];
        item.plate.material.opacity = 1;
        item.glow.material.opacity = 0.42;
        item.glow.scale.setScalar(1.38);
        if (item.halo) {
          item.halo.material.opacity = 0.28;
          item.halo.visible = true;
        }
      });
    }
    const pivot = rightGauge.userData.pivot;
    if (!pivot || reduceMotion) return;
    let needleT = 0.1;
    if (t > 700 && t < 1500) needleT = 0.1 + 0.75 * ((t - 700) / 800);
    else if (t >= 1500) needleT = 0.85 - 0.75 * Math.min(1, (t - 1500) / 700);
    pivot.rotation.z = THREE.MathUtils.degToRad(135 - needleT * 270);
  }

  function restoreIgnition() {
    const pivot = rightGauge.userData.pivot;
    if (pivot) pivot.rotation.z = rightGauge.userData.restZ;
    paintLights(selectedId);
  }

  function startIgnition() {
    shutdownUntil = 0;
    ignitionStart = performance.now();
    ignitionUntil = ignitionStart + (reduceMotion ? 500 : 2400);
    animating = true;
    requestRender();
  }

  function applyShutdown() {
    const t = performance.now() - shutdownStart;
    const span = reduceMotion ? 1 : 900;
    const p = Math.min(1, t / span);
    Object.keys(lightNodes).forEach((key) => {
      const item = lightNodes[key];
      item.plate.material.opacity = 0;
      item.glow.material.opacity = 0;
      if (item.halo) {
        item.halo.material.opacity = 0;
        item.halo.visible = false;
      }
    });
    const ease = 1 - p;
    [leftGauge, rightGauge].forEach((gauge) => {
      const pivot = gauge.userData.pivot;
      if (!pivot) return;
      const from = gauge.userData.shutdownFrom == null ? pivot.rotation.z : gauge.userData.shutdownFrom;
      pivot.rotation.z = gauge.userData.restZ + (from - gauge.userData.restZ) * ease;
    });
  }

  function startShutdown() {
    ignitionUntil = 0;
    shutdownStart = performance.now();
    shutdownUntil = shutdownStart + (reduceMotion ? 80 : 900);
    leftGauge.userData.shutdownFrom = leftGauge.userData.pivot ? leftGauge.userData.pivot.rotation.z : leftGauge.userData.restZ;
    rightGauge.userData.shutdownFrom = rightGauge.userData.pivot ? rightGauge.userData.pivot.rotation.z : rightGauge.userData.restZ;
    animating = true;
    requestRender();
  }

  function startSport() {
    sportUntil = performance.now() + (reduceMotion ? 900 : 3200);
    animating = true;
    requestRender();
    try {
      window.dispatchEvent(new CustomEvent("tfa-garage-sport"));
    } catch (err) {}
  }

  function onSpeedoTap() {
    const now = Date.now();
    sportTaps = sportTaps.filter((t) => now - t < 1500);
    sportTaps.push(now);
    if (sportTaps.length < 5) return;
    sportTaps = [];
    startSport();
  }

  function pickAt(clientX, clientY) {
    const mobile = window.innerWidth <= 767;
    let best = "";
    let bestDist = Infinity;
    let bestLimit = mobile ? 22 : 18;
    LIGHTS.forEach((info) => {
      const box = projectLightBox(info.id);
      const point = box || projectLight(info.id);
      if (!point) return;
      const dist = Math.hypot(clientX - point.x, clientY - point.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = info.id;
        const span = box ? Math.max(box.w, box.h) : 0;
        bestLimit = Math.max(mobile ? 22 : 18, span * 0.62);
      }
    });
    if (best && bestDist <= bestLimit) return best;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.lightId || "" : "";
  }

  function syncHitLayer() {
    if (!hitLayer || !canvas || !stage) return;
    const stageRect = stage.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    hitLayer.style.left = canvasRect.left - stageRect.left + "px";
    hitLayer.style.top = canvasRect.top - stageRect.top + "px";
    hitLayer.style.width = canvasRect.width + "px";
    hitLayer.style.height = canvasRect.height + "px";
    LIGHTS.forEach((info) => {
      const btn = hitLayer.querySelector('.wl-hit[data-light="' + info.id + '"]');
      const box = projectLightBox(info.id);
      if (!btn || !box) return;
      btn.style.left = box.x - canvasRect.left + "px";
      btn.style.top = box.y - canvasRect.top + "px";
      btn.style.width = box.w + "px";
      btn.style.height = box.h + "px";
    });
    const speedoBtn = hitLayer.querySelector(".tfa-gc-speedo");
    const speedoBox = projectSpeedoBox();
    if (speedoBtn && speedoBox) {
      speedoBtn.style.left = speedoBox.x + speedoBox.w / 2 - canvasRect.left + "px";
      speedoBtn.style.top = speedoBox.y + speedoBox.h / 2 - canvasRect.top + "px";
      speedoBtn.style.width = speedoBox.w + "px";
      speedoBtn.style.height = speedoBox.h + "px";
    }
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button && event.button !== 0) return;
    dragging = true;
    dragMoved = false;
    scrolling = false;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    downX = event.clientX;
    downY = event.clientY;
    if (event.pointerType !== "touch") canvas.setPointerCapture(event.pointerId);
    if (tip) tip.hidden = true;
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    const totalX = event.clientX - downX;
    const totalY = event.clientY - downY;
    if (event.pointerType === "touch" && Math.abs(totalY) > 12 && Math.abs(totalY) > Math.abs(totalX) * 1.15) {
      scrolling = true;
      dragging = false;
      return;
    }
    const threshold = event.pointerType === "touch" ? 16 : 10;
    if (Math.hypot(totalX, totalY) > threshold) dragMoved = true;
    if (!dragMoved) return;
    if (event.pointerType === "touch" && !canvas.hasPointerCapture(event.pointerId)) {
      canvas.setPointerCapture(event.pointerId);
    }
    setResetVisible();
    targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.005, -0.5, 0.5);
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.004, -0.24, 0.32);
    cluster.rotation.y = targetRotY;
    cluster.rotation.x = targetRotX;
    animating = false;
    requestRender();
  });

  function endPointer(event) {
    if (scrolling) {
      scrolling = false;
      pointerId = null;
      return;
    }
    if (!dragging || (pointerId !== null && event.pointerId !== pointerId)) return;
    dragging = false;
    pointerId = null;
    if (!dragMoved) {
      const id = pickAt(event.clientX, event.clientY);
      if (id) selectLight(id, "", "cluster", clusterButton(id));
      else if (pickSpeedo(event.clientX, event.clientY)) onSpeedoTap();
    }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("pointermove", (event) => {
    if (dragging || event.pointerType === "touch") return;
    const id = pickAt(event.clientX, event.clientY);
    if (id === hoverId) {
      if (id) showHoverTip(id);
      return;
    }
    hoverId = id;
    paintLights(selectedId);
    if (id) showHoverTip(id);
    else if (tip) tip.hidden = true;
    requestRender();
  });
  canvas.addEventListener("pointerleave", () => {
    hoverId = "";
    paintLights(selectedId);
    if (tip) tip.hidden = true;
    requestRender();
  });
  let frameQueued = false;
  let canvasVisible = true;
  function canRender() {
    return !liveDisposed && canvasVisible && document.visibilityState !== "hidden";
  }
  function requestRender() {
    if (frameQueued || !canRender()) return;
    frameQueued = true;
    requestAnimationFrame(tick);
  }
  function resumeRender() {
    canvasVisible = true;
    requestRender();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") return;
    requestRender();
  });
  if (typeof IntersectionObserver === "function") {
    const visWatch = new IntersectionObserver((entries) => {
      canvasVisible = entries.some((entry) => entry.isIntersecting);
      if (canvasVisible) requestRender();
    }, { rootMargin: "100px", threshold: 0 });
    visWatch.observe(stage || canvas);
  }

  window.addEventListener("tfa-garage-ignition", () => startIgnition());
  window.addEventListener("tfa-garage-shutdown", () => startShutdown());
  window.addEventListener("resize", () => {
    resize();
    if (selectedId) placePanel(sheetOpen);
    requestRender();
  });
  if (typeof ResizeObserver === "function" && stage) {
    let stageQueued = false;
    const stageWatch = new ResizeObserver(() => {
      if (stageQueued) return;
      stageQueued = true;
      requestAnimationFrame(() => {
        stageQueued = false;
        resize();
        if (selectedId) placePanel(sheetOpen);
        requestRender();
      });
    });
    stageWatch.observe(stage);
  }
  if (hitLayer) {
    hitLayer.innerHTML = "";
    LIGHTS.forEach((info) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wl-hit";
      btn.setAttribute("data-light", info.id);
      btn.setAttribute("aria-label", info.name);
      btn.addEventListener("click", () => selectLight(info.id, "", "key", btn));
      hitLayer.appendChild(btn);
    });
    const speedoBtn = document.createElement("button");
    speedoBtn.type = "button";
    speedoBtn.className = "wl-hit tfa-gc-speedo";
    speedoBtn.setAttribute("aria-label", "Instrument gauge");
    speedoBtn.addEventListener("click", () => onSpeedoTap());
    hitLayer.appendChild(speedoBtn);
  }
  resize();
  camPos.copy(defaultView.pos);
  camLook.copy(defaultView.look);
  applyCamera();
  if (selectedId) highlight(selectedId);

  function tick() {
    if (liveDisposed) return;
    frameQueued = false;
    if (!canRender()) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const cel = lightNodes.cel;
    const flashing = Boolean(cel && selectedId === "cel" && selectedMode === "flashing" && !reduceMotion);
    if (cel && selectedId === "cel" && selectedMode === "flashing") {
      const on = reduceMotion ? true : Math.sin(clock.elapsedTime * 8) > 0;
      cel.glow.material.opacity = on ? 0.42 : 0.1;
      cel.glow.scale.setScalar(on ? 1.38 : 1.12);
      if (cel.halo) {
        cel.halo.material.opacity = on ? 0.34 : 0.06;
        cel.halo.visible = true;
      }
      cel.group.scale.setScalar(on ? 1.12 : 1.02);
    }
    if (!dragging) {
      const ease = reduceMotion ? 1 : 1 - Math.pow(0.001, dt);
      camPos.lerp(targetPos, ease);
      camLook.lerp(targetLook, ease);
      cluster.rotation.x += (targetRotX - cluster.rotation.x) * ease;
      cluster.rotation.y += (targetRotY - cluster.rotation.y) * ease;
      const settled =
        camPos.distanceTo(targetPos) < 0.01 &&
        camLook.distanceTo(targetLook) < 0.01 &&
        Math.abs(cluster.rotation.x - targetRotX) < 0.002 &&
        Math.abs(cluster.rotation.y - targetRotY) < 0.002;
      if (settled) {
        camPos.copy(targetPos);
        camLook.copy(targetLook);
        cluster.rotation.x = targetRotX;
        cluster.rotation.y = targetRotY;
        animating = false;
      }
    }
    if (sportActive()) applySport();
    else if (sportUntil) {
      restoreSport();
      sportUntil = 0;
    }
    if (shutdownActive()) applyShutdown();
    else if (shutdownUntil) {
      restoreIgnition();
      shutdownUntil = 0;
      leftGauge.userData.shutdownFrom = null;
      rightGauge.userData.shutdownFrom = null;
    } else if (ignitionActive()) applyIgnition();
    else if (ignitionUntil) {
      restoreIgnition();
      ignitionUntil = 0;
    }
    applyCamera();
    syncScreenOverlay();
    if (hoverId && tip && !tip.hidden) {
      placeTip(projectLight(hoverId), false);
    }
    if (composer) {
      try {
        composer.render();
      } catch (err) {
        composer = null;
        renderer.render(scene, camera);
      }
    } else {
      renderer.render(scene, camera);
    }
    syncHitLayer();
    if (!ready) {
      ready = true;
      stage.classList.add("is-ready");
    }
    if (animating || dragging || flashing || sportActive() || ignitionActive() || shutdownActive()) requestRender();
  }
  await yieldFrame();
  requestRender();
  const startBloom = () => {
    loadBloom().then(() => requestRender());
  };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(startBloom, { timeout: 400 });
  } else {
    window.setTimeout(startBloom, 0);
  }

  sceneApi = {
    get ready() { return ready; },
    get animating() { return animating; },
    highlight,
    clear: clearHighlight,
    resume: resumeRender,
    setScreen,
    getState() {
      return {
        ready,
        selected: selectedId,
        mode: selectedMode,
        animating,
        lightCount: LIGHTS.length,
        gaugesFramed: gaugeTopsVisible(),
        camera: { x: camPos.x, y: camPos.y, z: camPos.z },
        look: { x: camLook.x, y: camLook.y, z: camLook.z },
        rotation: { x: cluster.rotation.x, y: cluster.rotation.y },
        lights: LIGHTS.map((item) => {
          const p = projectLight(item.id);
          return { id: item.id, x: p ? p.x : 0, y: p ? p.y : 0 };
        })
      };
    }
  };
}

function curvedHousing(width, height, depth, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.08,
    bevelSegments: 6,
    curveSegments: 18
  });
  geo.center();
  bendCluster(geo, 0.078, 0.02);
  return geo;
}

function smoothCowl() {
  const shape = new THREE.Shape();
  shape.moveTo(-3.04, -0.08);
  shape.quadraticCurveTo(-1.7, 0.34, 0, 0.4);
  shape.quadraticCurveTo(1.7, 0.34, 3.04, -0.08);
  shape.lineTo(2.82, -0.34);
  shape.quadraticCurveTo(1.55, 0.02, 0, 0.06);
  shape.quadraticCurveTo(-1.55, 0.02, -2.82, -0.34);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.78,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 6,
    curveSegments: 24
  });
  geo.center();
  bendCluster(geo, 0.055, 0.008);
  return geo;
}

function bendCluster(geo, curveX, curveY) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - curveX * px * px - curveY * py * py);
  }
  geo.computeVertexNormals();
}

function makeGauge(opts) {
  const group = new THREE.Group();
  const radius = 0.82;
  const well = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.08, radius + 0.1, 0.14, 72),
    new THREE.MeshStandardMaterial({ color: 0x04060a, roughness: 0.82, metalness: 0.08 })
  );
  well.rotation.x = Math.PI / 2;
  well.castShadow = true;
  group.add(well);
  const recess = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.07, 0.038, 18, 96),
    new THREE.MeshStandardMaterial({ color: 0x05070b, roughness: 0.78, metalness: 0.12 })
  );
  recess.position.z = 0.1;
  group.add(recess);
  const backGlow = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.045, 0.028, 18, 96),
    new THREE.MeshStandardMaterial({
      color: 0x0b1c33,
      emissive: 0x3d8cff,
      emissiveIntensity: 1.05,
      roughness: 0.55,
      metalness: 0.04
    })
  );
  backGlow.position.z = 0.11;
  group.add(backGlow);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.012, 0.007, 12, 96),
    new THREE.MeshStandardMaterial({
      color: 0x3d7ec8,
      emissive: 0x6eb0ff,
      emissiveIntensity: 1.22,
      roughness: 0.5,
      metalness: 0.04
    })
  );
  ring.position.z = 0.125;
  group.add(ring);
  const faceTex = new THREE.CanvasTexture(drawGaugeFace(opts));
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = maxAnisotropy;
  faceTex.generateMipmaps = true;
  faceTex.minFilter = THREE.LinearMipmapLinearFilter;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 72),
    new THREE.MeshBasicMaterial({ map: faceTex, toneMapped: false })
  );
  face.position.z = 0.11;
  group.add(face);
  const needleShape = new THREE.Shape();
  needleShape.moveTo(0, -0.05);
  needleShape.lineTo(0.022, 0.02);
  needleShape.lineTo(0.006, radius * 0.74);
  needleShape.lineTo(-0.006, radius * 0.74);
  needleShape.lineTo(-0.022, 0.02);
  needleShape.closePath();
  const needle = new THREE.Mesh(
    new THREE.ShapeGeometry(needleShape),
    new THREE.MeshStandardMaterial({
      color: 0xff9a2e,
      emissive: 0xff7a12,
      emissiveIntensity: 0.92,
      roughness: 0.28,
      metalness: 0.35
    })
  );
  needle.position.z = 0.145;
  const pivot = new THREE.Group();
  pivot.rotation.z = THREE.MathUtils.degToRad(135 - opts.needleT * 270);
  pivot.add(needle);
  group.add(pivot);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0x526072, roughness: 0.42, metalness: 0.72 })
  );
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.16;
  group.add(hub);
  const glassTex = new THREE.CanvasTexture(drawGlassHighlight());
  glassTex.colorSpace = THREE.SRGBColorSpace;
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.01, 72),
    new THREE.MeshBasicMaterial({
      map: glassTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      toneMapped: false
    })
  );
  glass.position.z = 0.175;
  glass.renderOrder = 3;
  group.add(glass);
  const lamp = new THREE.PointLight(0x4aa0ff, 0.26, 2.1, 2);
  lamp.position.set(0, 0, 0.4);
  group.add(lamp);
  group.userData.pivot = pivot;
  group.userData.backGlow = backGlow;
  group.userData.ring = ring;
  group.userData.lamp = lamp;
  group.userData.restZ = pivot.rotation.z;
  return group;
}

function drawGaugeFace(opts) {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const cx = 512;
  const cy = 512;
  const grd = ctx.createRadialGradient(cx, cy, 30, cx, cy, 500);
  grd.addColorStop(0, "#24344a");
  grd.addColorStop(0.55, "#121a28");
  grd.addColorStop(1, "#070b12");
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(cx, cy, 500, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(158,196,255,0.22)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 468, 0, Math.PI * 2);
  ctx.stroke();
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  const steps = Math.round(opts.max / (opts.max === 8 ? 0.25 : 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = start + t * sweep;
    const major = opts.max === 8 ? i % 4 === 0 : i % 10 === 0;
    const mid = opts.max === 8 ? i % 2 === 0 : i % 5 === 0;
    const inner = major ? 328 : mid ? 356 : 378;
    ctx.strokeStyle = major ? "#f7fbff" : mid ? "rgba(230,238,248,0.82)" : "rgba(190,206,224,0.5)";
    ctx.lineWidth = major ? 9 : mid ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
    ctx.lineTo(cx + Math.cos(ang) * 424, cy + Math.sin(ang) * 424);
    ctx.stroke();
    if (major) {
      const value = opts.max === 8 ? i / 4 : i * 2;
      if (opts.redFrom != null && value >= opts.redFrom) ctx.fillStyle = "#ff6a5a";
      else ctx.fillStyle = "#ffffff";
      ctx.font = "700 62px Barlow Condensed, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(value), cx + Math.cos(ang) * 258, cy + Math.sin(ang) * 258);
    }
  }
  if (opts.redFrom != null) {
    const t0 = opts.redFrom / opts.max;
    ctx.strokeStyle = "rgba(255,70,60,0.95)";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, 438, start + t0 * sweep, start + sweep);
    ctx.stroke();
  }
  ctx.fillStyle = "#b7d6ff";
  ctx.font = "700 54px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(opts.label, cx, 688);
  if (opts.suffix) {
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "600 30px Barlow Condensed, Arial, sans-serif";
    ctx.fillText(opts.suffix, cx, 730);
  }
  return c;
}

function drawGlassHighlight() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 512, 512);
  const g = ctx.createLinearGradient(80, 40, 280, 260);
  g.addColorStop(0, "rgba(255,255,255,0.55)");
  g.addColorStop(0.35, "rgba(255,255,255,0.08)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(190, 150, 150, 70, -0.6, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function hexToRgba(hex, alpha) {
  const raw = String(hex || "").replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((ch) => ch + ch).join("") : raw;
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return "rgba(255,255,255," + alpha + ")";
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
}

function paintScreenOverlay(view) {
  if (!screenOverlay) return;
  if (view && view.name) {
    if (screenIdle) screenIdle.hidden = true;
    if (screenSelected) screenSelected.hidden = false;
    if (screenIconEl) screenIconEl.innerHTML = symbolSvg(lightById(view.id) || view);
    if (screenUrgencyEl) {
      screenUrgencyEl.textContent = view.urgency || "";
      screenUrgencyEl.setAttribute("data-urgency", view.urgency || "");
    }
    if (screenNameEl) screenNameEl.textContent = view.name;
  } else {
    if (screenIdle) screenIdle.hidden = false;
    if (screenSelected) screenSelected.hidden = true;
    if (screenIconEl) screenIconEl.innerHTML = "";
    if (screenUrgencyEl) {
      screenUrgencyEl.textContent = "";
      screenUrgencyEl.removeAttribute("data-urgency");
    }
    if (screenNameEl) screenNameEl.textContent = "";
  }
}

function makeCenterScreen() {
  const group = new THREE.Group();
  const bezel = new THREE.Mesh(
    curvedHousing(1.56, 0.9, 0.05, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x243140, roughness: 0.32, metalness: 0.55 })
  );
  bezel.position.z = -0.03;
  group.add(bezel);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.74),
    new THREE.MeshBasicMaterial({ color: 0x071018, toneMapped: false })
  );
  screen.position.z = 0.05;
  group.add(screen);
  group.userData.plane = screen;
  group.userData.setLabel = function (view) {
    paintScreenOverlay(view);
  };
  paintScreenOverlay(null);
  return group;
}

function makeTellTale(info) {
  const group = new THREE.Group();
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = 512;
  iconCanvas.height = 512;
  const tex = new THREE.CanvasTexture(iconCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  const iconImage = new Image();
  iconImage.onload = () => {
    const iconCtx = iconCanvas.getContext("2d");
    iconCtx.clearRect(0, 0, 512, 512);
    iconCtx.drawImage(iconImage, 0, 0, 512, 512);
    tex.needsUpdate = true;
  };
  iconImage.src = iconUrl(info.id);
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.38),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })
  );
  plate.renderOrder = 2;
  group.add(plate);
  const glowTex = new THREE.CanvasTexture(drawGlow(TONES[info.tone]));
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.03,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    })
  );
  glow.position.z = -0.014;
  glow.renderOrder = 1;
  group.add(glow);
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.52),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    })
  );
  halo.position.z = -0.022;
  halo.visible = false;
  halo.renderOrder = 0;
  group.add(halo);
  const hit = new THREE.Mesh(
    new THREE.CircleGeometry(window.innerWidth <= 767 ? 0.28 : 0.2, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData.lightId = info.id;
  group.add(hit);
  return { group, plate, glow, halo, hit };
}

function drawGlow(color) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, hexToRgba(color, 0.58));
  g.addColorStop(0.28, hexToRgba(color, 0.32));
  g.addColorStop(0.58, hexToRgba(color, 0.12));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

function symbolSvg(info) {
  const color = TONES[info.tone];
  const paths = {
    brake: '<circle cx="128" cy="128" r="30"/><path d="M78 78a70 70 0 0 0 0 100"/><path d="M178 78a70 70 0 0 1 0 100"/><text x="128" y="140" text-anchor="middle" font-size="44" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    temp: '<path d="M116 46v92a30 30 0 1 0 24 0V46a12 12 0 0 0-24 0z"/><path d="M128 78v78"/><circle cx="128" cy="168" r="12" fill="' + color + '"/><path d="M73 206c18-14 37 0 55 0s37-14 55 0"/>',
    oil: '<path d="M40 118h108l20-20h40v72h-40l-20-16H40z"/><path d="M74 118V96h46v22"/><path d="M86 96V82h22v14"/><path d="M226 126c16 22 0 44-16 22 0-10 7-18 16-22z"/>',
    trans: '<circle cx="118" cy="118" r="46"/><circle cx="118" cy="118" r="16"/><path d="M118 62v16M118 158v16M62 118h16M158 118h16M80 80l12 12M144 144l12 12M80 156l12-12M144 92l12-12"/><path d="M176 86v70a22 22 0 1 0 18 0V86a9 9 0 0 0-18 0z"/><path d="M185 108v52"/>',
    cel: '<path d="M48 120h22V94h108v16h28l16 18v38h-22v18H94L72 168H48z"/><path d="M36 106v74"/><path d="M114 94V74h36v20"/>',
    battery: '<rect x="50" y="86" width="156" height="100" rx="8"/><path d="M78 68h28v18H78zM150 68h28v18h-28z" fill="' + color + '"/><path d="M84 136h28M98 122v28M148 136h28"/>',
    airbag: '<circle cx="86" cy="70" r="16"/><path d="M70 92h32v46l18 58M86 138l28 58M78 112h40"/><circle cx="176" cy="112" r="32"/><path d="M150 168c16 18 38 18 54 0"/>',
    abs: '<circle cx="128" cy="128" r="30"/><path d="M78 78a70 70 0 0 0 0 100"/><path d="M178 78a70 70 0 0 1 0 100"/><text x="128" y="138" text-anchor="middle" font-size="32" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">ABS</text>',
    steer: '<circle cx="128" cy="128" r="68"/><circle cx="128" cy="128" r="16"/><path d="M128 144v52M114 120L66 96M142 120l48-24"/><text x="198" y="74" text-anchor="middle" font-size="34" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    tire: '<path d="M70 156a70 70 0 1 1 116 0"/><path d="M70 156L58 196M186 156l12 40"/><path d="M86 92l10 8M108 74l6 12M128 68v14M148 74l-6 12M170 92l-10 8"/><text x="128" y="136" text-anchor="middle" font-size="48" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    pads: '<circle cx="128" cy="128" r="26"/><path d="M86 86a58 58 0 0 0-16 28"/><path d="M64 122a58 58 0 0 0 0 24"/><path d="M70 154a58 58 0 0 0 18 26"/><path d="M170 86a58 58 0 0 1 16 28"/><path d="M192 122a58 58 0 0 1 0 24"/><path d="M186 154a58 58 0 0 1-18 26"/>',
    esc: '<path d="M78 108h100l14 18v30H64v-30z"/><path d="M86 108l10-22h64l10 22"/><circle cx="86" cy="160" r="12"/><circle cx="170" cy="160" r="12"/><path d="M58 188c18-14 36 0 54 0s36-14 54 0 36 14 54 0"/><path d="M58 214c18-14 36 0 54 0s36-14 54 0 36 14 54 0"/>',
    bulb: '<path d="M84 112a44 44 0 1 1 88 0c0 22-16 34-22 44H106c-6-10-22-22-22-44z"/><path d="M108 156v28h40v-28"/><path d="M114 198h28"/><text x="198" y="74" text-anchor="middle" font-size="34" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    maint: '<path d="M78 178L154 86"/><path d="M166 74a24 24 0 1 0 10 34l-18-8z"/><path d="M92 164l28 26"/>',
    fuel: '<rect x="60" y="68" width="90" height="132" rx="6"/><path d="M150 94h30l14 22v62c0 12-8 20-20 20"/><path d="M76 116h58"/><path d="M76 148h58"/>',
    belt: '<circle cx="128" cy="68" r="18"/><path d="M128 88v58l-30 58M128 146l30 58"/><path d="M92 112l72 36"/><path d="M100 128h56"/>',
    door: '<path d="M78 86h100v92H78z"/><path d="M78 86L48 70v124l30-16"/><path d="M178 86l30-16v124l-30-16"/><circle cx="128" cy="132" r="8" fill="' + color + '"/>',
    washer: '<path d="M52 168c10-58 40-86 76-86s66 28 76 86"/><path d="M52 168h152"/><path d="M128 168v-26"/><path d="M128 142c-18-16-30-8-38-22"/><path d="M128 142c18-16 30-8 38-22"/><path d="M128 132c-8-18 8-18 0-30"/>',
    glow: '<path d="M46 128c16-36 32 36 48 0s32 36 48 0 32 36 48 0 32 36 48 0"/><path d="M46 156c16-36 32 36 48 0s32 36 48 0 32 36 48 0 32 36 48 0"/>',
    lamps: '<path d="M78 78c-30 50 0 100 0 100h30V78z"/><path d="M128 96l72 16M128 128l80 16M128 160l72 16"/>',
    highbeam: '<path d="M78 78c-30 50 0 100 0 100h30V78z"/><path d="M128 88h78M128 128h86M128 168h78"/>',
    cruise: '<circle cx="128" cy="128" r="70"/><path d="M128 128l48-32"/><circle cx="128" cy="128" r="10" fill="' + color + '"/><path d="M128 58v16M198 128h-16M128 198v-16M58 128h16"/>'
  };
  const body = paths[info.id] || paths.cel;
  const shift = ICON_SHIFT[info.id] || [0, 0];
  const inner = shift[0] || shift[1]
    ? '<g transform="translate(' + shift[0] + " " + shift[1] + ')">' + body + "</g>"
    : body;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none" stroke="' + color + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>";
}
