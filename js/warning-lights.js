import * as THREE from "./vendor/three.module.min.js";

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
  { id: "brake", name: "Brake system light", tone: "red", urgency: "STOP DRIVING", copy: "The parking brake may be on, or the brake system needs a check.", explain: "If the parking brake is off and this light stays on, brake performance may be reduced. If the pedal feels soft or the car is hard to stop, pull over when you can do it safely.", drive: "Only if the parking brake was on and the light goes out after you release it. Otherwise stop when it is safe.", steps: ["Make sure the parking brake is fully released.", "If the light stays on, check whether the pedal feels normal.", "If braking feels weak, pull over when it is safe and have the car checked."], causes: ["Parking brake left on", "Low brake fluid", "A brake hydraulic fault"] },
  { id: "temp", name: "Engine temperature light", tone: "red", urgency: "STOP DRIVING", copy: "The engine is running too hot. Stop as soon as it is safe.", explain: "Overheating can damage the engine. Pull over when you can do it safely, turn the engine off, and let it cool. Do not open a hot cooling system.", drive: "No. Pull over and turn the engine off as soon as it is safe.", steps: ["Pull over safely and turn the engine off.", "Let the engine cool before you check anything.", "Have the cooling system checked before you drive again."], causes: ["Low coolant", "A stuck thermostat or failed fan", "A coolant leak or water pump problem"] },
  { id: "oil", name: "Oil pressure light", tone: "red", urgency: "STOP DRIVING", copy: "Oil pressure is too low to protect the engine. Stop as soon as it is safe.", explain: "Without enough oil pressure, engine parts can wear quickly. This is not the same as a reminder to change the oil. Pull over when you can do it safely and turn the engine off.", drive: "No. Pull over and turn the engine off as soon as it is safe.", steps: ["Pull over safely and turn the engine off.", "Wait a few minutes, then check the oil level if you can do that safely.", "If the level is fine and the light stays on, do not keep driving. Have it checked."], causes: ["Low oil level", "A failing oil pump or pressure switch", "An oil leak"] },
  { id: "trans", name: "Transmission temperature light", tone: "red", urgency: "STOP DRIVING", copy: "The transmission is running too hot. Stop as soon as it is safe.", explain: "Heat can damage the transmission. Pull over when you can do it safely and let it cool.", drive: "No. Pull over and let it cool as soon as it is safe.", steps: ["Pull over safely.", "Let the transmission cool.", "Have it checked before a long drive."], causes: ["Low or old transmission fluid", "Heavy load or towing heat", "A cooler or sensor fault"] },
  { id: "cel-flash", name: "Flashing check engine light", tone: "amber", urgency: "STOP DRIVING", copy: "A flashing check engine light can mean a serious misfire.", explain: "A flash usually means the engine is misfiring badly enough to damage the catalytic converter. Pull over when you can do it safely and have the car towed.", drive: "No. Pull over when you can do it safely and have the car towed.", steps: ["Ease off the gas and pull over when it is safe.", "Turn the engine off.", "Have the car towed for a check."], causes: ["A failed ignition coil or spark plug", "A fuel delivery problem", "A vacuum leak or sensor fault"] },
  { id: "cel", name: "Check engine light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "A steady check engine light means the engine computer stored a fault.", explain: "The car can often still run, but the fault can affect emissions, fuel use, or how the engine runs. Have it checked soon, especially if the car shakes, loses power, or runs rough.", drive: "Usually yes for a short trip if the car runs normally. Get it checked soon.", steps: ["Watch for shaking, power loss, or a flashing light.", "If the light starts flashing, pull over when you can do it safely.", "Have the fault checked before a long trip."], causes: ["A loose or faulty gas cap", "A sensor or emissions fault", "A misfire or ignition problem"] },
  { id: "battery", name: "Battery or charging light", tone: "red", urgency: "GET IT CHECKED SOON", copy: "The charging system is not keeping the battery charged.", explain: "The car may keep running for a while on battery power, then stall. Have it checked soon, and call us if the lights dim or the car stalls.", drive: "Only as far as you must. The car can stall once the battery runs down.", steps: ["Turn off extra electrical loads if you can.", "Watch for dim lights or a rough idle.", "Have the charging system checked soon."], causes: ["A failing alternator", "A loose or broken belt", "A weak battery or cable connection"] },
  { id: "airbag", name: "Airbag light", tone: "red", urgency: "GET IT CHECKED SOON", copy: "The airbag system found a fault.", explain: "Some airbags may not deploy in a crash while this light is on. Have it checked soon.", drive: "The car can usually still be driven, but the airbags may not work. Have it checked soon.", steps: ["Do not ignore a light that stays on.", "Avoid tapping or covering the airbag areas.", "Have the airbag system checked soon."], causes: ["A seat sensor or connector fault", "A clock spring or wiring problem", "A stored crash sensor fault"] },
  { id: "abs", name: "ABS light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "The anti-lock brake system has a fault.", explain: "Regular brakes usually still work, but the wheels can lock in a hard stop. Have it checked soon, and leave extra room.", drive: "Yes, with extra care. Have it checked soon.", steps: ["Drive gently and leave more following distance.", "Avoid hard stops if you can.", "Have the ABS checked soon."], causes: ["A wheel speed sensor fault", "Low brake fluid", "An ABS module or wiring fault"] },
  { id: "steer", name: "Power steering light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "Steering assist may be reduced, so the wheel can feel heavy.", explain: "You can usually still steer, but it may take more effort. Have it checked soon, and call us if the car is hard to control.", drive: "Only if you can steer safely. If the wheel is very hard to turn, stop when it is safe.", steps: ["Notice whether the wheel feels heavier than normal.", "Drive slowly if you continue.", "Have the steering system checked soon."], causes: ["Low power steering fluid on some cars", "An electric assist fault", "A belt or pump problem"] },
  { id: "tire", name: "Tire pressure light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "One or more tires may be low on air.", explain: "Low pressure can affect handling and tire wear. Check the pressure when you can stop safely, and have a tire that keeps losing air checked.", drive: "Yes, after you check the tires if it is safe to stop. Do not ignore a tire that keeps losing air.", steps: ["Stop when it is safe and look at the tires.", "Check pressures against the driver door sticker.", "Have a leaking tire checked."], causes: ["A slow leak or nail", "Cold weather pressure drop", "A faulty pressure sensor"] },
  { id: "pads", name: "Brake pad wear light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "The brake pads may be worn.", explain: "Worn pads can reduce stopping power and damage the rotors. Have the brakes checked soon.", drive: "Yes, gently, and have the brakes checked soon.", steps: ["Avoid hard stops if you can.", "Listen for grinding or scraping.", "Have the brakes checked soon."], causes: ["Worn brake pads", "A pad wear sensor", "Uneven pad wear"] },
  { id: "esc", name: "Traction or stability light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "The car is helping control a skid, or the system needs a check.", explain: "If this light flashes, the car is working to keep control. If it stays on, the system may be off or need a check. Drive gently and have it looked at soon.", drive: "Yes, gently, if the light is steady. If it flashes, ease off and drive to the conditions.", steps: ["Slow down if the light is flashing.", "If the light stays on, drive gently.", "Have the system checked soon."], causes: ["The system was switched off", "A wheel speed sensor fault", "A stability control fault"] },
  { id: "bulb", name: "Bulb out light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "An exterior bulb may be out.", explain: "Other drivers may not see your brake lights, turn signals, or headlights. Have it checked soon.", drive: "Yes, with care, and have the bulb checked soon.", steps: ["Check headlights, brake lights, and turn signals.", "Have a failed bulb replaced.", "If the bulbs look fine, have the circuit checked."], causes: ["A burned out bulb", "A socket or wiring fault"] },
  { id: "maint", name: "Maintenance light", tone: "amber", urgency: "GET IT CHECKED SOON", copy: "A scheduled service may be due.", explain: "This light is a reminder, not a sudden failure. Book a visit when you can so oil and other service items are not overdue.", drive: "Yes. Book service when you can.", steps: ["Check the owner manual for what this reminder means on your car.", "Book a service visit.", "Do not ignore it for a long time."], causes: ["Oil life or mileage reminder", "A scheduled inspection due"] },
  { id: "fuel", name: "Low fuel light", tone: "amber", urgency: "INFORMATIONAL", copy: "The tank is low. Refuel when you can do it safely.", explain: "This light is a reminder that fuel is low. Running very low can leave you stranded and can draw debris from the bottom of the tank.", drive: "Yes. Refuel when you can do it safely.", steps: ["Plan a stop for fuel.", "Do not wait until the car sputters.", "If the car stalls, move it out of traffic if you can do that safely."], causes: ["Low fuel level", "A fuel gauge or sender fault if the tank is not low"] },
  { id: "belt", name: "Seat belt light", tone: "red", urgency: "INFORMATIONAL", copy: "A seat belt is not fastened. Buckle up before you drive.", explain: "This light stays on until the belts in use are fastened. Buckle up before you drive.", drive: "Yes, after everyone is buckled.", steps: ["Fasten the seat belts.", "Check that the light goes out.", "If it stays on with belts fastened, have the reminder checked."], causes: ["An unbuckled belt", "A seat sensor or buckle switch fault"] },
  { id: "door", name: "Door open light", tone: "red", urgency: "INFORMATIONAL", copy: "A door, hood, or trunk may be open.", explain: "Stop when you can do it safely and close it. Driving with a door or hood open is not safe.", drive: "No, not until the door, hood, or trunk is closed.", steps: ["Stop when it is safe.", "Close the open door, hood, or trunk.", "If the light stays on, have the switch checked."], causes: ["A door, hood, or trunk not fully closed", "A faulty latch switch"] },
  { id: "washer", name: "Washer fluid light", tone: "amber", urgency: "INFORMATIONAL", copy: "Washer fluid is low. Refill it when you can.", explain: "You may not be able to clear the windshield. Refill the washer fluid when you can.", drive: "Yes. Refill when you can, especially in rain or snow.", steps: ["Refill with washer fluid.", "Check that the light goes out.", "If it stays on with a full tank, have the sensor checked."], causes: ["Low washer fluid", "A fluid level sensor fault"] },
  { id: "glow", name: "Glow plug light", tone: "amber", urgency: "INFORMATIONAL", copy: "On a diesel, the glow plugs are warming the engine.", explain: "Wait for the light to go out before you start. Have it checked if it stays on or flashes while driving.", drive: "Yes, once it goes out after start up. If it flashes while driving, get it checked soon.", steps: ["Turn the key on and wait for the light to go out.", "Then start the engine.", "If it stays on or flashes while driving, have it checked."], causes: ["Normal diesel warm up", "A glow plug or relay fault", "An engine computer fault"] },
  { id: "lamps", name: "Headlights on light", tone: "green", urgency: "INFORMATIONAL", copy: "The headlights or parking lights are on.", explain: "This light means the lamps are on. Turn them off when you park if the car does not do that for you.", drive: "Yes.", steps: ["Leave the lights on while driving if you need them.", "Turn them off when you park if needed.", "If the battery is weak, have the charging system checked."], causes: ["Headlights or parking lights switched on", "Automatic lights left on"] },
  { id: "highbeam", name: "High beam light", tone: "blue", urgency: "INFORMATIONAL", copy: "The high beams are on. Dim them for oncoming traffic.", explain: "This light means the high beams are on. Dim them when other drivers are coming toward you.", drive: "Yes. Dim the high beams for other traffic.", steps: ["Dim the high beams for oncoming cars.", "Use high beams only when the road is clear.", "If they will not dim, have the switch checked."], causes: ["High beams switched on", "A stuck dimmer switch"] },
  { id: "cruise", name: "Cruise control light", tone: "green", urgency: "INFORMATIONAL", copy: "Cruise control is on or ready.", explain: "This light means cruise control is on or ready. Turn it off if you do not want the car to hold speed.", drive: "Yes. Turn cruise off in traffic, rain, or if you want full control of speed.", steps: ["Confirm whether cruise is set.", "Turn it off if you do not want it.", "If it will not turn off, use the brake and have it checked."], causes: ["Cruise control switched on", "Cruise set to hold speed"] }
];

const LOOKS = {
  brake: ["circle with exclamation", "circle with (!)", "brake circle"],
  temp: ["thermometer", "temperature gauge"],
  oil: ["oil can", "genie lamp", "oil lamp"],
  trans: ["gear with heat symbol", "transmission heat gauge"],
  "cel-flash": ["engine", "check engine", "flashing engine"],
  cel: ["engine", "check engine"],
  battery: ["box with plus minus", "battery", "plus minus"],
  airbag: ["person with ball", "person with circle", "airbag"],
  abs: ["abs circle", "circle with abs"],
  steer: ["steering wheel", "wheel with exclamation"],
  tire: ["horseshoe with exclamation point", "horseshoe", "flat tire", "dotted circle"],
  pads: ["brake pad", "horseshoe brake"],
  esc: ["car with squiggly lines", "swerving car", "skid marks"],
  bulb: ["light bulb", "bulb with exclamation"],
  maint: ["wrench", "spanner"],
  fuel: ["gas pump", "fuel pump"],
  belt: ["seatbelt", "seat belt", "person with belt"],
  door: ["open door", "car door"],
  washer: ["windshield fountain", "washer bottle", "faucet"],
  glow: ["coil", "spring", "jellyfish", "glow coil"],
  lamps: ["headlight", "green light", "lamp with rays"],
  highbeam: ["blue light", "high beam", "blue headlight"],
  cruise: ["speedometer", "cruise gauge", "gauge with arrow"]
};

const MARKS = {
  brake: { labels: ["BRAKE", "(!)", "(P)"], note: "Some cars show BRAKE or a circle with an exclamation for the brake system. A P in a circle often means the parking brake is on. The exact mark varies by make." },
  temp: { labels: ["thermometer", "TEMP"], note: "Most cars use a thermometer symbol. Some also show a temperature message." },
  oil: { labels: ["oil can", "OIL"], note: "The usual mark is an oil can. Some cars add the word OIL." },
  trans: { labels: ["AT", "gear"], note: "A transmission temperature warning may show a gear or the letters AT with a heat symbol." },
  "cel-flash": { labels: ["CHECK", "SERVICE ENGINE SOON", "MIL"], note: "A flashing engine symbol is the same family of marks as CHECK, SERVICE ENGINE SOON, or MIL." },
  cel: { labels: ["CHECK", "SERVICE ENGINE SOON", "MIL"], note: "This light may say CHECK, SERVICE ENGINE SOON, or show an engine symbol. MIL means malfunction indicator lamp." },
  battery: { labels: ["ALT", "GEN", "CHG"], note: "Charging warnings may use a battery symbol or the letters ALT, GEN, or CHG." },
  airbag: { labels: ["SRS", "AIR BAG"], note: "Airbag warnings often say SRS or AIR BAG, or show a seated person with a circle." },
  abs: { labels: ["ABS"], note: "The usual mark is the letters ABS inside or beside a circle." },
  steer: { labels: ["EPS", "steering wheel"], note: "Power steering warnings often show a steering wheel, sometimes with EPS." },
  tire: { labels: ["TPMS", "LOW TIRE"], note: "Tire pressure warnings may show a horseshoe with an exclamation, or say TPMS or LOW TIRE." },
  pads: { labels: ["BRAKE PAD"], note: "Pad wear warnings vary. Some cars use a pad symbol and some show a brake message." },
  esc: { labels: ["ESC", "VSC", "TCS", "ESP", "TRAC OFF"], note: "Stability and traction warnings may say ESC, VSC, TCS, ESP, or TRAC OFF, or show a car with skid marks." },
  bulb: { labels: ["lamp", "bulb"], note: "A bulb out warning may show a lamp symbol or a bulb message." },
  maint: { labels: ["MAINT REQD", "SERVICE DUE"], note: "Maintenance reminders may say MAINT REQD or SERVICE DUE, or show a wrench." },
  fuel: { labels: ["fuel pump"], note: "Low fuel is usually a pump symbol, sometimes with a low fuel message." },
  belt: { labels: ["seat belt"], note: "The usual mark is a person with a belt across the chest." },
  door: { labels: ["door"], note: "Door warnings often show a car with an open door." },
  washer: { labels: ["washer"], note: "Washer warnings often show a windshield with spray or a fluid bottle." },
  glow: { labels: ["glow plug"], note: "Diesel glow plug warnings usually show a coil or looped line." },
  lamps: { labels: ["lights"], note: "A green lamp symbol usually means the headlights or parking lights are on." },
  highbeam: { labels: ["high beam"], note: "A blue lamp symbol usually means the high beams are on." },
  cruise: { labels: ["CRUISE"], note: "Cruise control may show a gauge symbol or the word CRUISE." }
};

const canvas = document.getElementById("wl-canvas");
const stage = document.getElementById("wl-stage");
const resetBtn = document.getElementById("wl-reset");
const result = document.getElementById("wl-result");
const resultTitle = document.getElementById("wl-title");
const resultCopy = document.getElementById("wl-copy");
const resultIcon = document.getElementById("wl-icon");
const resultUrgency = document.getElementById("wl-urgency");
const resultMode = document.getElementById("wl-mode");
const resultColor = document.getElementById("wl-color");
const resultMarks = document.getElementById("wl-marks");
const resultMarkNote = document.getElementById("wl-mark-note");
const resultMarksWrap = document.getElementById("wl-marks-wrap");
const resultDrive = document.getElementById("wl-drive");
const resultDriveBox = document.getElementById("wl-drive-box");
const resultSteps = document.getElementById("wl-steps");
const resultCauses = document.getElementById("wl-causes");
const shareLink = document.getElementById("wl-share");
const tip = document.getElementById("wl-tip");
const live = document.getElementById("wl-status");
const fallback = document.getElementById("wl-fallback");
const cardGrid = document.getElementById("wl-cards");
const searchInput = document.getElementById("wl-search");
const searchTop = document.getElementById("wl-search-top");
const filterButtons = document.querySelectorAll("[data-filter]");
const urgencyButtons = document.querySelectorAll("[data-urgency-filter]");
const countEl = document.getElementById("wl-count");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const iconCache = {};

function lightById(id) {
  return LIGHTS.find((item) => item.id === id);
}

function lightUrl(id) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("light", id);
  else url.searchParams.delete("light");
  return url.pathname + url.search + url.hash;
}

function writeLightParam(id) {
  const next = lightUrl(id);
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.replaceState({}, "", next);
  }
}

function iconUrl(id) {
  if (!iconCache[id]) iconCache[id] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(symbolSvg(lightById(id)));
  return iconCache[id];
}

function modeLabel(info) {
  if (!info) return "";
  if (info.id === "cel") return "Steady";
  if (info.id === "cel-flash") return "Flashing";
  return "";
}

function setResetVisible(on) {
  if (resetBtn) resetBtn.hidden = !on;
}

function setCardState(id) {
  document.querySelectorAll(".wl-card").forEach((card) => {
    const on = card.getAttribute("data-light") === id;
    card.classList.toggle("is-on", on);
    card.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function showCopy(id) {
  const info = lightById(id);
  setCardState(id || "");
  writeLightParam(info ? info.id : "");
  if (!info) {
    if (result) result.hidden = true;
    if (live) live.textContent = "";
    if (tip) tip.hidden = true;
    return;
  }
  if (result) result.hidden = false;
  if (resultTitle) resultTitle.textContent = info.name;
  if (resultCopy) resultCopy.textContent = info.explain;
  if (resultIcon) resultIcon.src = iconUrl(info.id);
  if (resultUrgency) {
    resultUrgency.textContent = info.urgency;
    resultUrgency.setAttribute("data-urgency", info.urgency);
  }
  if (resultMode) {
    const mode = modeLabel(info);
    resultMode.hidden = !mode;
    resultMode.textContent = mode;
  }
  if (resultColor) resultColor.textContent = COLOR_LABEL[info.tone];
  const marks = MARKS[info.id];
  if (resultMarksWrap) resultMarksWrap.hidden = !marks;
  if (marks && resultMarks) resultMarks.textContent = marks.labels.join(", ");
  if (marks && resultMarkNote) resultMarkNote.textContent = marks.note;
  if (resultDrive) resultDrive.textContent = info.drive;
  if (resultDriveBox) resultDriveBox.setAttribute("data-tone", info.tone);
  if (resultSteps) {
    resultSteps.innerHTML = "";
    info.steps.forEach((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      resultSteps.appendChild(item);
    });
  }
  if (resultCauses) {
    resultCauses.innerHTML = "";
    info.causes.forEach((cause) => {
      const item = document.createElement("li");
      item.textContent = cause;
      resultCauses.appendChild(item);
    });
  }
  if (shareLink) shareLink.href = lightUrl(info.id);
  if (tip) {
    tip.hidden = false;
    tip.textContent = modeLabel(info) ? info.name + " (" + modeLabel(info) + ")" : info.name;
  }
  if (live) live.textContent = info.name + ". " + info.copy;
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
    btn.innerHTML = '<img alt="" src="' + iconUrl(info.id) + '"><span class="wl-card-name"></span><span class="wl-card-copy"></span><span class="wl-card-foot"><span class="wl-card-urgency"></span><span class="wl-card-details">Details</span></span>';
    btn.querySelector(".wl-card-name").textContent = info.name;
    btn.querySelector(".wl-card-copy").textContent = info.copy;
    btn.querySelector(".wl-card-urgency").textContent = info.urgency;
    btn.querySelector(".wl-card-urgency").setAttribute("data-urgency", info.urgency);
    cardGrid.appendChild(btn);
  });
  if (countEl) countEl.textContent = LIGHTS.length + " lights";
}

function applyFilters() {
  const q = (searchInput && searchInput.value || "").trim().toLowerCase();
  const toneBtn = document.querySelector("[data-filter].is-on");
  const tone = toneBtn ? toneBtn.getAttribute("data-filter") : "all";
  let shown = 0;
  document.querySelectorAll(".wl-card").forEach((card) => {
    const info = lightById(card.getAttribute("data-light"));
    const urgencyBtn = document.querySelector("[data-urgency-filter].is-on");
    const urgency = urgencyBtn ? urgencyBtn.getAttribute("data-urgency-filter") : "all";
    const looks = (LOOKS[info.id] || []).join(" ");
    const marks = MARKS[info.id] ? MARKS[info.id].labels.join(" ") + " " + MARKS[info.id].note : "";
    const hay = (info.name + " " + info.copy + " " + info.explain + " " + info.urgency + " " + looks + " " + marks).toLowerCase();
    const okTone = tone === "all" || info.tone === tone;
    const okUrgency = urgency === "all" || info.urgency === urgency;
    const okText = !q || hay.indexOf(q) !== -1;
    const show = okTone && okUrgency && okText;
    card.hidden = !show;
    if (show) shown += 1;
  });
  if (countEl) countEl.textContent = shown + " lights";
}

buildCards();
function syncSearch(from, to) {
  if (from && to && to.value !== from.value) to.value = from.value;
  applyFilters();
}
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
  });
});

if (!canvas || !window.WebGLRenderingContext) {
  if (fallback) fallback.hidden = false;
  document.querySelectorAll(".wl-card").forEach((card) => {
    card.addEventListener("click", () => showCopy(card.getAttribute("data-light")));
  });
  if (resetBtn) resetBtn.addEventListener("click", () => showCopy(""));
  const startId = new URLSearchParams(window.location.search).get("light");
  if (startId && lightById(startId)) showCopy(startId);
} else {
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startScene).catch(startScene);
  } else {
    startScene();
  }
}

function startScene() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x05070b, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x05070b, 11, 22);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  const cluster = new THREE.Group();
  scene.add(cluster);

  scene.add(new THREE.HemisphereLight(0xd5e4f4, 0x1a140c, 0.72));
  const key = new THREE.DirectionalLight(0xfff4e4, 1.85);
  key.position.set(-2.6, 4.6, 5.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 16;
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.bias = -0.0008;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9ec4ea, 0.55);
  fill.position.set(3.6, 1.6, 3.2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xf5b800, 0.28);
  rim.position.set(0.2, 2.4, -3.6);
  scene.add(rim);
  const under = new THREE.PointLight(0x4aa0ff, 0.7, 6, 2);
  under.position.set(0, -0.4, 1.4);
  scene.add(under);

  const housingMat = new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.7, metalness: 0.12 });
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x080b10, roughness: 0.68, metalness: 0.1 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x05080d, roughness: 0.74, metalness: 0.08 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x04070b, roughness: 0.72, metalness: 0.06 });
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

  const leftGauge = makeGauge({ label: "MPH", max: 140, major: 20, redFrom: null, needleT: 0 });
  leftGauge.position.set(-1.72, 0.52, 0.28);
  cluster.add(leftGauge);

  const rightGauge = makeGauge({ label: "RPM", max: 8, major: 1, redFrom: 6, needleT: 0.1, suffix: "x1000" });
  rightGauge.position.set(1.72, 0.52, 0.28);
  cluster.add(rightGauge);

  const pickables = [];
  const lightNodes = {};
  const cols = 12;
  LIGHTS.forEach((info, index) => {
    const row = index < cols ? 0 : 1;
    const col = index < cols ? index : index - cols;
    const count = row === 0 ? cols : LIGHTS.length - cols;
    const span = 4.7;
    const x = -span / 2 + (count === 1 ? span / 2 : (col * span) / (count - 1));
    const y = row === 0 ? -0.52 : -1.08;
    const node = makeTellTale(info);
    node.group.position.set(x, y, 0.32);
    cluster.add(node.group);
    lightNodes[info.id] = node;
    pickables.push(node.hit);
  });

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(8, 48),
    new THREE.MeshStandardMaterial({ color: 0x090c10, roughness: 0.94, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.85;
  floor.receiveShadow = true;
  scene.add(floor);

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

  let selected = "";
  let animating = false;
  let dragging = false;
  let dragMoved = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let downX = 0;
  let downY = 0;
  let ready = false;
  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function fitDistance(compact) {
    const size = new THREE.Vector3();
    clusterBox.getSize(size);
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const distH = (size.x * (compact ? 0.48 : 0.54)) / Math.tan(hFov / 2);
    const distV = (size.y * (compact ? 0.52 : 0.56)) / Math.tan(vFov / 2);
    return Math.max(distH, distV) + (compact ? 0.06 : 0.16);
  }

  function resize() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const compact = w < 720;
    camera.fov = compact ? 38 : 32;
    camera.updateProjectionMatrix();
    const dist = fitDistance(compact);
    defaultView.pos.set(0, compact ? 0.18 : 0.26, dist);
    if (!selected && !dragging) {
      targetPos.copy(defaultView.pos);
      targetLook.copy(defaultView.look);
    } else if (selected) {
      aimAtLight(selected, false);
    }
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
    const dist = fitDistance(compact) * 0.98;
    targetLook.set(world.x * 0.18, 0.04, 0);
    targetPos.set(world.x * 0.12, compact ? 0.16 : 0.22, dist);
    targetRotX = 0.04;
    targetRotY = THREE.MathUtils.clamp(-world.x * 0.03, -0.08, 0.08);
    if (animate) animating = true;
  }

  function selectLight(id) {
    const node = lightNodes[id];
    const info = lightById(id);
    if (!node || !info) return;
    selected = id;
    showCopy(id);
    Object.keys(lightNodes).forEach((key) => {
      const item = lightNodes[key];
      const on = key === id;
      item.glow.material.opacity = on ? 0.28 : 0.06;
      item.ring.visible = on;
      item.group.scale.setScalar(on ? 1.08 : 1);
    });
    screen.userData.setLabel(info.name, info.urgency, modeLabel(info));
    aimAtLight(id, true);
    if (stage.clientWidth < 720 && result) {
      window.setTimeout(() => {
        result.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      }, reduceMotion ? 0 : 280);
    } else {
      const card = document.querySelector('.wl-card[data-light="' + id + '"]');
      if (card && card.getBoundingClientRect().bottom > window.innerHeight - 8) {
        card.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      }
    }
  }

  function resetView() {
    selected = "";
    showCopy("");
    Object.keys(lightNodes).forEach((key) => {
      lightNodes[key].glow.material.opacity = 0.06;
      lightNodes[key].ring.visible = false;
      lightNodes[key].group.scale.setScalar(1);
    });
    screen.userData.setLabel("Tap a light");
    if (tip) tip.hidden = true;
    targetPos.copy(defaultView.pos);
    targetLook.copy(defaultView.look);
    targetRotX = defaultView.rotX;
    targetRotY = defaultView.rotY;
    animating = true;
    setResetVisible(false);
  }

  function projectLight(id) {
    const node = lightNodes[id];
    if (!node) return null;
    const world = new THREE.Vector3();
    node.group.getWorldPosition(world);
    world.project(camera);
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + (world.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-world.y * 0.5 + 0.5) * rect.height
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

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.lightId || "" : "";
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button && event.button !== 0) return;
    dragging = true;
    dragMoved = false;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    downX = event.clientX;
    downY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    const threshold = event.pointerType === "touch" ? 16 : 10;
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > threshold) dragMoved = true;
    if (!dragMoved) return;
    setResetVisible(true);
    targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.005, -0.5, 0.5);
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.004, -0.24, 0.32);
    cluster.rotation.y = targetRotY;
    cluster.rotation.x = targetRotX;
    animating = false;
  });

  function endPointer(event) {
    if (!dragging || (pointerId !== null && event.pointerId !== pointerId)) return;
    dragging = false;
    pointerId = null;
    if (!dragMoved) {
      const id = pickAt(event.clientX, event.clientY);
      if (id) selectLight(id);
    }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  document.querySelectorAll(".wl-card").forEach((card) => {
    card.addEventListener("click", () => selectLight(card.getAttribute("data-light")));
  });
  if (resetBtn) resetBtn.addEventListener("click", resetView);

  window.addEventListener("resize", resize);
  resize();
  const startId = new URLSearchParams(window.location.search).get("light");
  resetView();
  animating = false;
  camPos.copy(defaultView.pos);
  camLook.copy(defaultView.look);
  applyCamera();
  if (startId && lightById(startId)) selectLight(startId);

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const flash = lightNodes["cel-flash"];
    if (flash) {
      const on = reduceMotion ? true : Math.sin(clock.elapsedTime * 8) > 0;
      flash.glow.material.opacity = on ? (selected === "cel-flash" ? 0.34 : 0.1) : 0.04;
      flash.group.scale.setScalar((selected === "cel-flash" ? 1.18 : 1) * (on ? 1.03 : 0.98));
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

    applyCamera();
    if (selected && tip && !tip.hidden) {
      const point = projectLight(selected);
      if (point) {
        const rect = stage.getBoundingClientRect();
        tip.style.left = point.x - rect.left + "px";
        tip.style.top = point.y - rect.top - 18 + "px";
      }
    }
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      stage.classList.add("is-ready");
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  window.__tfaDash = {
    get ready() { return ready; },
    get selected() { return selected; },
    get animating() { return animating; },
    get lightCount() { return LIGHTS.length; },
    getState() {
      return {
        ready,
        selected,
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
    },
    select: (id) => selectLight(id),
    reset: resetView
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
      emissive: 0x2f78d8,
      emissiveIntensity: 0.55,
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
      emissive: 0x3d8cff,
      emissiveIntensity: 0.48,
      roughness: 0.5,
      metalness: 0.04
    })
  );
  ring.position.z = 0.125;
  group.add(ring);

  const faceTex = new THREE.CanvasTexture(drawGaugeFace(opts));
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 16;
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
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.35
    })
  );
  needle.position.z = 0.145;
  const pivot = new THREE.Group();
  // Face ticks start at 7:30 and sweep 270 deg clockwise. Needle mesh points +Y at rest.
  pivot.rotation.z = THREE.MathUtils.degToRad(135 - opts.needleT * 270);
  pivot.add(needle);
  group.add(pivot);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0xd5dbe3, roughness: 0.18, metalness: 0.92 })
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

  const lamp = new THREE.PointLight(0x4aa0ff, 0.42, 2.1, 2);
  lamp.position.set(0, 0, 0.4);
  group.add(lamp);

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

function makeCenterScreen() {
  const group = new THREE.Group();
  const bezel = new THREE.Mesh(
    curvedHousing(1.28, 0.78, 0.05, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.35, metalness: 0.55 })
  );
  bezel.position.z = -0.03;
  group.add(bezel);
  const canvasEl = document.createElement("canvas");
  canvasEl.width = 512;
  canvasEl.height = 288;
  const tex = new THREE.CanvasTexture(canvasEl);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.62),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
  screen.position.z = 0.05;
  group.add(screen);

  function setLabel(text, urgency, mode) {
    const ctx = canvasEl.getContext("2d");
    ctx.fillStyle = "#071018";
    ctx.fillRect(0, 0, 512, 288);
    ctx.strokeStyle = "#4aa0ff";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 264);
    ctx.fillStyle = "#F5B800";
    ctx.font = "700 30px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRUEFIX AUTO", 256, 68);
    if (urgency) {
      ctx.fillStyle = urgency === "STOP DRIVING" ? "#ff6b5a" : urgency === "INFORMATIONAL" ? "#7dcea0" : "#ffb020";
      ctx.font = "700 26px Barlow Condensed, Arial, sans-serif";
      ctx.fillText(mode ? urgency + "  " + mode.toUpperCase() : urgency, 256, 112);
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 36px Barlow Condensed, Arial, sans-serif";
    wrapCenter(ctx, text, 256, urgency ? 176 : 168, 450, 40);
    tex.needsUpdate = true;
  }
  setLabel("Tap a light");
  group.userData.setLabel = setLabel;
  return group;
}

function wrapCenter(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let line = "";
  const lines = [];
  words.forEach((word) => {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  const start = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((item, i) => ctx.fillText(item, x, start + i * lineHeight));
}

function makeTellTale(info) {
  const group = new THREE.Group();
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = 512;
  iconCanvas.height = 512;
  const tex = new THREE.CanvasTexture(iconCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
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
      opacity: 0.06,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    })
  );
  glow.position.z = -0.014;
  glow.renderOrder = 1;
  group.add(glow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.245, 40),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false })
  );
  ring.position.z = 0.01;
  ring.visible = false;
  ring.renderOrder = 3;
  group.add(ring);

  const hit = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData.lightId = info.id;
  group.add(hit);
  return { group, plate, glow, ring, hit };
}

function drawGlow(color) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, color);
  g.addColorStop(0.28, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

function symbolSvg(info) {
  const color = TONES[info.tone];
  const paths = {
    brake: '<circle cx="128" cy="128" r="34"/><path d="M78 78a70 70 0 0 0 0 100"/><path d="M178 78a70 70 0 0 1 0 100"/><text x="128" y="140" text-anchor="middle" font-size="46" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    temp: '<path d="M116 48v90a30 30 0 1 0 24 0V48a12 12 0 0 0-24 0z"/><path d="M128 78v80"/><circle cx="128" cy="168" r="12" fill="' + color + '"/><path d="M70 206c22-18 44 0 66 0s44-18 66 0"/>',
    oil: '<path d="M42 112h104l22-22h38v78h-38l-22-16H42z"/><path d="M78 112V92h42v20"/><path d="M224 128c18 24 0 48-18 24 0-12 8-20 18-24z"/>',
    trans: '<rect x="78" y="58" width="100" height="120" rx="8"/><path d="M128 78v72"/><circle cx="128" cy="168" r="14" fill="' + color + '"/><text x="128" y="214" text-anchor="middle" font-size="28" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">AT</text>',
    "cel-flash": '<path d="M46 118h24V92h106v18h30l14 18v40h-24v18H92L70 168H46z"/><path d="M34 104v76"/><path d="M112 92V70h38v22"/><circle cx="128" cy="128" r="112" fill="none" stroke="#ffe08a" stroke-width="10"/>',
    cel: '<path d="M46 118h24V92h106v18h30l14 18v40h-24v18H92L70 168H46z"/><path d="M34 104v76"/><path d="M112 92V70h38v22"/>',
    battery: '<rect x="52" y="88" width="152" height="96" rx="8"/><path d="M80 70h26v18H80zM150 70h26v18h-26z" fill="' + color + '"/><path d="M84 136h28M98 122v28M144 136h28"/>',
    airbag: '<circle cx="86" cy="72" r="16"/><path d="M86 90v52l-24 54M86 142l26 54M86 112l42 16"/><circle cx="176" cy="118" r="34"/><path d="M148 168c18 20 40 20 58 0"/>',
    abs: '<circle cx="128" cy="128" r="34"/><path d="M78 78a70 70 0 0 0 0 100"/><path d="M178 78a70 70 0 0 1 0 100"/><text x="128" y="138" text-anchor="middle" font-size="36" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">ABS</text>',
    steer: '<circle cx="128" cy="128" r="70"/><circle cx="128" cy="128" r="18"/><path d="M128 146v52M112 120L64 96M144 120l48-24"/><text x="196" y="78" text-anchor="middle" font-size="34" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    tire: '<path d="M74 168a68 68 0 1 1 108 0"/><path d="M74 168L64 202M182 168l10 34"/><text x="128" y="132" text-anchor="middle" font-size="48" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    pads: '<path d="M66 118a62 62 0 0 1 124 0"/><path d="M66 118v50h124v-50"/><path d="M92 168v28M164 168v28"/>',
    esc: '<path d="M128 46l40 32h-18v40h-44V78H88z"/><path d="M70 168c28-20 58 0 86 0s30-20 30-20"/><path d="M70 198c28-20 58 0 86 0"/>',
    bulb: '<path d="M82 112a46 46 0 1 1 92 0c0 22-16 34-22 44H104c-6-10-22-22-22-44z"/><path d="M108 156v30h40v-30"/><path d="M112 200h32"/><text x="196" y="78" text-anchor="middle" font-size="34" font-family="Arial" font-weight="700" fill="' + color + '" stroke="none">!</text>',
    maint: '<path d="M70 186L150 78"/><path d="M168 70a22 22 0 1 0 8 30"/><path d="M86 168l32 28"/>',
    fuel: '<rect x="62" y="70" width="92" height="130" rx="6"/><path d="M154 96h32l12 22v58c0 12-8 20-20 20"/><path d="M78 118h60"/>',
    belt: '<circle cx="128" cy="70" r="18"/><path d="M128 90v60l-32 56M128 150l32 56M96 118l64 32"/>',
    door: '<rect x="78" y="52" width="100" height="156" rx="4"/><circle cx="158" cy="132" r="8" fill="' + color + '"/><path d="M78 52L58 72v136h20"/>',
    washer: '<path d="M78 96h100l-12 100H90z"/><path d="M108 96V74h40v22"/><path d="M96 150c22-18 42 0 64 0"/>',
    glow: '<path d="M48 150c20-60 40 60 60 0s40 60 60 0 40 60 40 0"/>',
    lamps: '<path d="M78 78c-30 50 0 100 0 100h30V78z"/><path d="M128 96l72 16M128 128l80 16M128 160l72 16"/>',
    highbeam: '<path d="M78 78c-30 50 0 100 0 100h30V78z"/><path d="M128 88h78M128 128h86M128 168h78"/>',
    cruise: '<circle cx="128" cy="128" r="70"/><path d="M128 128l48-32"/><circle cx="128" cy="128" r="10" fill="' + color + '"/>'
  };
  const body = paths[info.id] || paths.cel;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none" stroke="' + color + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
}

function drawSymbol(info) {
  const sharp = document.createElement("canvas");
  sharp.width = 1024;
  sharp.height = 1024;
  const ctx = sharp.getContext("2d");
  const color = TONES[info.tone];
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.save();
  ctx.scale(4, 4);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 12;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const id = info.id;
  if (id === "cel" || id === "cel-flash") drawEngine(ctx);
  else if (id === "oil") drawOil(ctx);
  else if (id === "battery") drawBattery(ctx);
  else if (id === "temp") drawTemp(ctx);
  else if (id === "brake") drawBrake(ctx, "!");
  else if (id === "abs") drawBrake(ctx, "ABS");
  else if (id === "airbag") drawAirbag(ctx);
  else if (id === "tire") drawTire(ctx);
  else if (id === "esc") drawEsc(ctx);
  else if (id === "steer") drawSteer(ctx);
  else if (id === "fuel") drawFuel(ctx);
  else if (id === "pads") drawPads(ctx);
  else if (id === "trans") drawTrans(ctx);
  else if (id === "glow") drawGlowPlug(ctx);
  else if (id === "maint") drawMaint(ctx);
  else if (id === "belt") drawBelt(ctx);
  else if (id === "door") drawDoor(ctx);
  else if (id === "washer") drawWasher(ctx);
  else if (id === "bulb") drawBulb(ctx);
  else if (id === "highbeam") drawLamp(ctx, true);
  else if (id === "lamps") drawLamp(ctx, false);
  else if (id === "cruise") drawCruise(ctx);
  ctx.restore();
  if (id === "cel-flash") {
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(512, 512, 456, 0, Math.PI * 2);
    ctx.stroke();
  }

  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const out = c.getContext("2d");
  out.clearRect(0, 0, 1024, 1024);
  out.drawImage(sharp, 0, 0);
  return c;
}

function drawEngine(ctx) {
  ctx.beginPath();
  ctx.moveTo(46, 118);
  ctx.lineTo(70, 118);
  ctx.lineTo(70, 92);
  ctx.lineTo(176, 92);
  ctx.lineTo(176, 110);
  ctx.lineTo(206, 110);
  ctx.lineTo(220, 128);
  ctx.lineTo(220, 168);
  ctx.lineTo(196, 168);
  ctx.lineTo(196, 186);
  ctx.lineTo(92, 186);
  ctx.lineTo(70, 168);
  ctx.lineTo(46, 168);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(34, 104);
  ctx.lineTo(34, 180);
  ctx.moveTo(112, 92);
  ctx.lineTo(112, 70);
  ctx.lineTo(150, 70);
  ctx.stroke();
}

function drawOil(ctx) {
  ctx.beginPath();
  ctx.moveTo(42, 112);
  ctx.lineTo(146, 112);
  ctx.lineTo(168, 90);
  ctx.lineTo(206, 90);
  ctx.lineTo(206, 112);
  ctx.lineTo(206, 168);
  ctx.lineTo(168, 168);
  ctx.lineTo(146, 152);
  ctx.lineTo(42, 152);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(78, 112);
  ctx.lineTo(78, 92);
  ctx.lineTo(120, 92);
  ctx.lineTo(120, 112);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(224, 128);
  ctx.quadraticCurveTo(242, 152, 224, 176);
  ctx.quadraticCurveTo(206, 152, 224, 128);
  ctx.stroke();
}

function drawBattery(ctx) {
  ctx.strokeRect(52, 88, 152, 96);
  ctx.fillRect(80, 70, 26, 18);
  ctx.fillRect(150, 70, 26, 18);
  ctx.beginPath();
  ctx.moveTo(84, 136);
  ctx.lineTo(112, 136);
  ctx.moveTo(98, 122);
  ctx.lineTo(98, 150);
  ctx.moveTo(144, 136);
  ctx.lineTo(172, 136);
  ctx.stroke();
}

function drawTemp(ctx) {
  ctx.beginPath();
  ctx.moveTo(116, 48);
  ctx.lineTo(116, 138);
  ctx.arc(128, 166, 30, Math.PI, 0, true);
  ctx.lineTo(140, 48);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 78);
  ctx.lineTo(128, 158);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 168, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(70, 206);
  ctx.quadraticCurveTo(92, 188, 114, 206);
  ctx.quadraticCurveTo(136, 224, 158, 206);
  ctx.quadraticCurveTo(180, 188, 202, 206);
  ctx.stroke();
}

function drawBrake(ctx, label) {
  ctx.beginPath();
  ctx.arc(128, 128, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 70, Math.PI * 0.68, Math.PI * 1.32);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 70, -Math.PI * 0.32, Math.PI * 0.32);
  ctx.stroke();
  ctx.font = label === "ABS" ? "800 44px Barlow Condensed, Arial, sans-serif" : "800 50px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 132);
}

function drawAirbag(ctx) {
  ctx.beginPath();
  ctx.arc(86, 72, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(86, 90);
  ctx.lineTo(86, 142);
  ctx.lineTo(62, 196);
  ctx.moveTo(86, 142);
  ctx.lineTo(112, 196);
  ctx.moveTo(86, 112);
  ctx.lineTo(128, 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(176, 118, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(148, 168);
  ctx.quadraticCurveTo(176, 188, 206, 168);
  ctx.stroke();
}

function drawTire(ctx) {
  ctx.beginPath();
  ctx.arc(128, 128, 68, Math.PI * 0.12, Math.PI * 0.88, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(74, 168);
  ctx.lineTo(64, 202);
  ctx.moveTo(182, 168);
  ctx.lineTo(192, 202);
  ctx.stroke();
  ctx.font = "800 54px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 128, 124);
}

function drawEsc(ctx) {
  ctx.beginPath();
  ctx.moveTo(128, 46);
  ctx.lineTo(168, 78);
  ctx.lineTo(150, 78);
  ctx.lineTo(150, 118);
  ctx.lineTo(106, 118);
  ctx.lineTo(106, 78);
  ctx.lineTo(88, 78);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(70, 168);
  ctx.quadraticCurveTo(98, 148, 128, 168);
  ctx.quadraticCurveTo(158, 188, 186, 168);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(70, 198);
  ctx.quadraticCurveTo(98, 178, 128, 198);
  ctx.quadraticCurveTo(158, 218, 186, 198);
  ctx.stroke();
}

function drawSteer(ctx) {
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 146);
  ctx.lineTo(128, 198);
  ctx.moveTo(112, 120);
  ctx.lineTo(64, 96);
  ctx.moveTo(144, 120);
  ctx.lineTo(192, 96);
  ctx.stroke();
  ctx.font = "800 36px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("!", 196, 78);
}

function drawFuel(ctx) {
  ctx.strokeRect(62, 70, 92, 130);
  ctx.beginPath();
  ctx.moveTo(154, 96);
  ctx.lineTo(186, 96);
  ctx.lineTo(198, 118);
  ctx.lineTo(198, 176);
  ctx.quadraticCurveTo(198, 196, 178, 196);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(78, 118);
  ctx.lineTo(138, 118);
  ctx.stroke();
}

function drawPads(ctx) {
  ctx.beginPath();
  ctx.arc(128, 118, 62, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(66, 118);
  ctx.lineTo(66, 168);
  ctx.lineTo(190, 168);
  ctx.lineTo(190, 118);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(92, 168);
  ctx.lineTo(92, 196);
  ctx.moveTo(164, 168);
  ctx.lineTo(164, 196);
  ctx.stroke();
}

function drawTrans(ctx) {
  ctx.strokeRect(78, 58, 100, 120);
  ctx.beginPath();
  ctx.moveTo(128, 78);
  ctx.lineTo(128, 150);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 168, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "800 28px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("AT", 128, 214);
}

function drawGlowPlug(ctx) {
  ctx.beginPath();
  ctx.moveTo(48, 150);
  ctx.quadraticCurveTo(68, 90, 88, 150);
  ctx.quadraticCurveTo(108, 210, 128, 150);
  ctx.quadraticCurveTo(148, 90, 168, 150);
  ctx.quadraticCurveTo(188, 210, 208, 150);
  ctx.stroke();
}

function drawMaint(ctx) {
  ctx.beginPath();
  ctx.moveTo(70, 186);
  ctx.lineTo(150, 78);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(168, 70, 22, 0.2, Math.PI * 1.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(86, 168);
  ctx.lineTo(118, 196);
  ctx.stroke();
}

function drawBelt(ctx) {
  ctx.beginPath();
  ctx.arc(128, 70, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 90);
  ctx.lineTo(128, 150);
  ctx.lineTo(96, 206);
  ctx.moveTo(128, 150);
  ctx.lineTo(160, 206);
  ctx.moveTo(96, 118);
  ctx.lineTo(160, 150);
  ctx.stroke();
}

function drawDoor(ctx) {
  ctx.strokeRect(78, 52, 100, 156);
  ctx.beginPath();
  ctx.arc(158, 132, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(78, 52);
  ctx.lineTo(58, 72);
  ctx.lineTo(58, 208);
  ctx.lineTo(78, 208);
  ctx.stroke();
}

function drawWasher(ctx) {
  ctx.beginPath();
  ctx.moveTo(78, 96);
  ctx.lineTo(178, 96);
  ctx.lineTo(166, 196);
  ctx.lineTo(90, 196);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(108, 96);
  ctx.lineTo(108, 74);
  ctx.lineTo(148, 74);
  ctx.lineTo(148, 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(96, 150);
  ctx.quadraticCurveTo(128, 132, 160, 150);
  ctx.stroke();
}

function drawBulb(ctx) {
  ctx.beginPath();
  ctx.arc(128, 112, 46, Math.PI * 0.15, Math.PI * 0.85, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(108, 156);
  ctx.lineTo(108, 186);
  ctx.lineTo(148, 186);
  ctx.lineTo(148, 156);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(112, 200);
  ctx.lineTo(144, 200);
  ctx.stroke();
  ctx.font = "800 36px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("!", 196, 78);
}

function drawLamp(ctx, high) {
  ctx.beginPath();
  ctx.moveTo(78, 78);
  ctx.quadraticCurveTo(48, 128, 78, 178);
  ctx.lineTo(108, 178);
  ctx.lineTo(108, 78);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  if (high) {
    ctx.moveTo(128, 88);
    ctx.lineTo(206, 88);
    ctx.moveTo(128, 128);
    ctx.lineTo(214, 128);
    ctx.moveTo(128, 168);
    ctx.lineTo(206, 168);
  } else {
    ctx.moveTo(128, 96);
    ctx.lineTo(200, 112);
    ctx.moveTo(128, 128);
    ctx.lineTo(208, 144);
    ctx.moveTo(128, 160);
    ctx.lineTo(200, 176);
  }
  ctx.stroke();
}

function drawCruise(ctx) {
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 10, 0, Math.PI * 2);
  ctx.fill();
}
