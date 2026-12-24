import * as ThreeNS from "./vendor/three.module.min.js";

const FLUIDS = [
  {
    id: "oil",
    name: "Engine Oil",
    short: "Oil",
    gauge: "dipstick",
    fill: 0.78,
    note: "",
    swatches: [
      { id: "honey", label: "Honey / Amber", color: "#c48a1a", verdict: "good", note: "That honey film is what healthy oil looks like. Check the level and keep driving." },
      { id: "brown", label: "Dark Brown", color: "#5a3a16", verdict: "soon", note: "Dark oil is due for a change. Look under the car for a slow seep before a long trip." },
      { id: "milky", label: "Milky / Foamy", color: "#d9c7a2", verdict: "stop", note: "Milky or foamy oil can mean coolant in the oil. Leave the engine off and call us." },
      { id: "gritty", label: "Gritty / Metallic", color: "#8a8175", verdict: "stop", note: "Grit or glitter in the oil is wear metal. Do not keep driving it." }
    ],
    steps: [
      "Park on level ground and set the parking brake.",
      "Shut the engine off and wait a few minutes so the oil can drain back.",
      "Pull the dipstick, wipe it, seat it fully, then pull it again.",
      "Read the film between ADD and FULL. The oil cap is only for adding the oil your car calls for."
    ],
    local: "Colorado Springs cold starts are hard on oil that is already low. After a freeze, give the engine a moment, then check the stick on level ground before a climb up Ute Pass.",
    cowboy: "If the stick is low, look under the car before you just keep topping it off. Every oil change at TrueFix Auto includes a complimentary 18-point digital vehicle inspection, so we can show you what we find."
  },
  {
    id: "coolant",
    name: "Coolant (Antifreeze)",
    short: "Coolant",
    gauge: "reservoir",
    fill: 0.7,
    note: "",
    swatches: [
      { id: "bright", label: "Bright matching color", color: "#2fbf71", verdict: "good", note: "Bright coolant that matches the tank is fine if the cold level sits between MIN and MAX." },
      { id: "cloudy", label: "Dull / Cloudy", color: "#8a6a32", verdict: "soon", note: "Cloudy coolant is aging. Have the freeze protection checked before the next cold snap." },
      { id: "rusty", label: "Rusty / Muddy", color: "#8a3b22", verdict: "stop", note: "Rusty coolant is eating the system. Do not open a hot cap, and do not ignore a hot engine." },
      { id: "oily", label: "Oily film", color: "#3d4a28", verdict: "stop", note: "Oil in the coolant is a stop-and-check. Keep the engine off until we pressure-test it." }
    ],
    steps: [
      "Check coolant only when the engine is cold.",
      "Look at the translucent expansion tank beside the radiator. The level should sit between MIN and MAX.",
      "Never twist off a hot radiator cap. Steam and boiling coolant can burn you.",
      "If the tank is empty or the engine is hot, leave the hood closed after it cools and have the system pressure-tested."
    ],
    local: "Colorado Springs nights need coolant freeze protection, and the altitude already lowers the boiling point. Check the cold tank before a freeze, not after the first no-start morning.",
    cowboy: "A sweet smell or a green, orange, pink, or blue puddle is a cooling leak until we prove otherwise. We pressure-test the system and show you the wet hose, tank, or radiator in the inspection photos."
  },
  {
    id: "brake",
    name: "Brake Fluid",
    short: "Brakes",
    gauge: "reservoir",
    fill: 0.74,
    note: "",
    swatches: [
      { id: "pale", label: "Clear / Pale yellow", color: "#f0e2a8", verdict: "good", note: "Clear to pale yellow is the healthy look. Still check the level before a mountain drive." },
      { id: "amber", label: "Darkening amber", color: "#b0893a", verdict: "soon", note: "Darkening brake fluid has taken on moisture. Have it tested before Ute Pass or Pikes Peak." },
      { id: "dark", label: "Very dark / muddy", color: "#4a2a12", verdict: "stop", note: "Very dark fluid or a sudden drop is a don't-drive-it brake issue. Park it and call." }
    ],
    steps: [
      "Park on level ground with the engine off.",
      "Find the small reservoir on the driver-side firewall. Wipe the cap before you look.",
      "Read MIN and MAX on the side of the tank. Do not fill it to the brim.",
      "If the level is low, look for a leak and have the brakes checked before you drive."
    ],
    local: "Check brake fluid before Ute Pass or Pikes Peak. Those grades heat the brakes, and moisture in old fluid is what makes a pedal go long on the way down.",
    cowboy: "Brake fluid that keeps dropping is a leak, not a top-off job. If the pedal feels soft, leave the car parked and call us."
  },
  {
    id: "trans",
    name: "Transmission Fluid",
    short: "Trans",
    gauge: "dipstick",
    fill: 0.72,
    note: "Many newer vehicles use a sealed transmission with no dipstick. If you cannot find a red or dark loop, do not pry covers off. We check those on a lift.",
    swatches: [
      { id: "red", label: "Bright red / pink", color: "#c4282d", verdict: "good", note: "Bright red or pink is the usual healthy look. Some units use amber fluid instead." },
      { id: "brown", label: "Brown / burnt", color: "#7a2a22", verdict: "soon", note: "Brown fluid or a burnt smell means the transmission is working too hard. Get it checked soon." },
      { id: "black", label: "Black / metallic", color: "#2a1612", verdict: "stop", note: "Black fluid or metal glitter with slipping shifts is a don't-drive-it transmission." }
    ],
    steps: [
      "Read the owner's manual first. Some cars want the engine running and warm, others want it off.",
      "Park on level ground and set the parking brake.",
      "If your car has a dipstick, it usually sits toward the rear of the engine with a red or dark loop.",
      "Wipe, reseat, and read the marks. If there is no stick, leave the sealed case alone."
    ],
    local: "Stop-and-go on Powers and long grades toward Woodland Park heat the transmission. A burnt smell after that drive is worth a look even if the car still moves.",
    cowboy: "Low or burnt fluid is a clue. We check the level the way that transmission asks, then look for a cooler line or pan leak before anyone talks about a rebuild."
  },
  {
    id: "steer",
    name: "Power Steering Fluid",
    short: "Steering",
    gauge: "reservoir",
    fill: 0.68,
    note: "Newer electric power steering vehicles have no fluid. If there is no hydraulic reservoir, there is nothing to top off.",
    swatches: [
      { id: "clear", label: "Clear / amber / red", color: "#c9a24a", verdict: "good", note: "If the color matches the cap and the level is in range, the hydraulic system looks fine." },
      { id: "dark", label: "Dark / foamy", color: "#6d4a22", verdict: "soon", note: "Dark or foamy steering fluid needs a leak check. Do not keep topping it off blindly." },
      { id: "empty", label: "Empty / burnt", color: "#2c1c12", verdict: "stop", note: "An empty tank or heavy steering is a don't-drive-it. Electric assist cars have no fluid to check." }
    ],
    steps: [
      "Confirm the car uses hydraulic steering. Electric assist has no fluid tank.",
      "Park, shut the engine off, and find the small reservoir near the pump.",
      "Read MIN and MAX. Use only the fluid listed on the cap.",
      "If the wheel is hard to turn, do not keep driving just to get it to the shop."
    ],
    local: "Cold mornings in Colorado Springs can make a tired pump groan until the fluid warms. A groan that stays, plus a dropping tank, is a leak check.",
    cowboy: "We do not guess at steering fluid. If the tank is low we find the wet hose, pump, or rack first. Topping it off without that look just hides the leak."
  },
  {
    id: "washer",
    name: "Windshield Washer Fluid",
    short: "Washer",
    gauge: "reservoir",
    fill: 0.55,
    note: "",
    swatches: [
      { id: "winter", label: "Winter blue / green", color: "#2f7dff", verdict: "good", note: "Freeze-rated washer fluid is the right mix for Colorado Springs sub-zero mornings." },
      { id: "summer", label: "Faded summer mix", color: "#8fb4e8", verdict: "soon", note: "Summer fluid can freeze in the lines. Swap to a freeze-rated bottle before the next cold night." },
      { id: "water", label: "Plain water / ice", color: "#d7e6f7", verdict: "stop", note: "Water in the tank can freeze and leave you with a dirty windshield. Do not drive with ice on the glass." }
    ],
    steps: [
      "Park and open the hood. The washer tank is usually a front-corner bottle with a blue cap.",
      "Look through the plastic or open the cap and check the level.",
      "Fill with washer fluid, not plain water, especially in winter.",
      "Spray the windshield and confirm both nozzles hit the glass."
    ],
    local: "Use freeze-rated washer fluid for Colorado Springs sub-zero mornings. Summer mix or plain water can freeze in the lines overnight.",
    cowboy: "Washer fluid is the easy one. Use the winter mix, aim the nozzles, and replace torn blades if the glass still smears. Every oil change already includes a complimentary washer top-off."
  },
  {
    id: "air",
    name: "Engine Air Filter",
    short: "Air filter",
    gauge: "filter",
    fill: 0.4,
    note: "",
    swatches: [
      { id: "clean", label: "Light dust", color: "#d9c7a0", verdict: "good", note: "Light dust on even pleats is normal. Seat the lid clips when you close the airbox." },
      { id: "dirty", label: "Gray / packed", color: "#8a7350", verdict: "soon", note: "Packed dust or leaves mean the filter is due. Colorado grit loads these faster." },
      { id: "torn", label: "Torn / oil-soaked", color: "#3d3428", verdict: "stop", note: "A torn or oil-soaked filter lets dirt into the engine. Have it replaced before more miles." }
    ],
    steps: [
      "Shut the engine off and let the bay cool enough to touch.",
      "Find the black intake airbox. Release the clips or screws that hold the lid.",
      "Lift the filter and hold it toward light. You should see light through the pleats.",
      "Seat the new filter fully and close every clip so dirty air cannot sneak past."
    ],
    local: "Dust from dry Colorado days and grit from winter roads load a filter faster than a mild climate. A packed filter shows up as lazy throttle more often than a warning light.",
    cowboy: "If the filter is dirty we show it to you. We do not sell a new one just because the lid came off."
  },
  {
    id: "cabin",
    name: "Cabin Air Filter",
    short: "Cabin",
    gauge: "filter",
    fill: 0.45,
    note: "On many cars the cabin filter sits under the passenger-side cowl or behind the glovebox, not in the open engine bay.",
    swatches: [
      { id: "clean", label: "Light dust", color: "#cfc6b4", verdict: "good", note: "Light dust with open pleats is fine. Note the airflow arrow when you slide it back in." },
      { id: "leaves", label: "Leaves / dark dust", color: "#7d7260", verdict: "soon", note: "Leaves or dark dust, plus weak vents, mean the cabin filter is due." },
      { id: "mold", label: "Wet / moldy", color: "#3a342c", verdict: "soon", note: "A wet or moldy cabin filter needs to come out. It is not a don't-drive-it, but the smell will stay." }
    ],
    steps: [
      "Check the owner's manual for the cabin filter door. It is often behind the glovebox or under the passenger cowl.",
      "Open the cover with the engine off.",
      "Slide the filter out and note which way the airflow arrow points.",
      "Drop the new filter in the same direction and close the cover fully."
    ],
    local: "Pollen, wildfire smoke, and winter grit all land in the cabin filter here. Weak dash airflow or a musty blast on the first AC day is often this filter.",
    cowboy: "If the vents smell or barely blow, we pull the cabin filter and show you. It is a short job when the cover is not buried."
  }
];

const PUDDLE_COLORS = [
  { id: "clear", label: "Clear water" },
  { id: "coolant", label: "Bright green / orange / pink / blue" },
  { id: "oil", label: "Golden / brown / black" },
  { id: "red", label: "Bright or dark red" },
  { id: "pale", label: "Clear-to-pale-yellow oily" }
];

const PUDDLE_SPOTS = [
  { id: "front", label: "Front near bumper / radiator" },
  { id: "middle", label: "Middle under engine / transmission" },
  { id: "rear", label: "Rear under the back of the car" },
  { id: "wheel", label: "Near a wheel / brakes" }
];

const LEAKS = {
  "clear|front": { fluid: "Usually air-conditioning condensation", tone: "green", next: "Water from the AC drain is common after the compressor runs. If the puddle is oily, sweet-smelling, or still growing after the car sits cold, check the coolant tank." },
  "clear|middle": { fluid: "Often condensation from the AC or exhaust", tone: "green", next: "A clear drip after a drive can be normal. If it keeps coming with the AC off, or the coolant tank is dropping, have the cooling system checked." },
  "clear|wheel": { fluid: "Usually water, not a failed part", tone: "green", next: "Rain or a wet road can sit by a tire. If one wheel stays wet and the pedal feels soft, check the brake fluid reservoir." },
  "coolant|front": { fluid: "Coolant from the radiator, cap, or a front hose", tone: "amber", next: "Let the engine cool, then look at the expansion tank. Do not open a hot radiator cap. A dropping tank needs a pressure test." },
  "coolant|middle": { fluid: "Coolant from a hose, water pump, or heater line", tone: "amber", next: "Watch the temperature gauge. If the engine runs hot or the tank is empty, stop driving and have it towed." },
  "coolant|wheel": { fluid: "Coolant that ran forward or splashed toward a wheel", tone: "amber", next: "Coolant rarely starts at the wheel. Check the overflow tank and the radiator end tanks first." },
  "oil|front": { fluid: "Engine oil from the front of the engine, filter, or cooler", tone: "amber", next: "Check the oil dipstick on level ground. If the oil light is on or the puddle is large, do not keep driving." },
  "oil|middle": { fluid: "Engine oil or dark transmission fluid", tone: "amber", next: "Check the oil stick. If your car has a transmission dipstick, read that too. Slipping or a burnt smell raises the urgency." },
  "oil|wheel": { fluid: "Gear oil, grease, or fluid that reached the wheel", tone: "amber", next: "Look at the inner tire and the CV boot. A torn boot throws grease. Brake fluid is usually clearer and belongs in the pale-yellow check." },
  "red|front": { fluid: "Power steering fluid or red transmission fluid", tone: "amber", next: "If the wheel feels heavy, check for a hydraulic steering tank. If shifting feels wrong, leave the car parked and have it checked." },
  "red|middle": { fluid: "Often transmission fluid", tone: "amber", next: "A red puddle under the middle of the car is a transmission leak until we prove otherwise. Note any slip, flare, or burnt smell." },
  "red|wheel": { fluid: "Brake fluid", tone: "red", next: "Stop driving if the pedal is soft or the brake reservoir is low. Brake fluid at a wheel is a safety leak." },
  "pale|front": { fluid: "Could be power steering fluid", tone: "amber", next: "Washer fluid is usually blue or green, not oily. If the steering tank is low or the wheel is heavy, have it checked." },
  "pale|middle": { fluid: "Could be brake fluid or power steering fluid", tone: "amber", next: "Check the brake reservoir on the firewall and the steering tank if the car has one. A dropping brake level is a stop-and-check." },
  "pale|wheel": { fluid: "Brake fluid", tone: "red", next: "Fresh brake fluid is often clear to pale yellow. If you see it at a wheel, check the pedal and the reservoir, and do not drive a soft brake." },
  "clear|rear": { fluid: "Usually water from the exhaust or a wet road", tone: "green", next: "A clear drip at the tailpipe after a cold start is common. If the puddle is oily or the tank is dropping, check coolant and oil next." },
  "coolant|rear": { fluid: "Coolant that ran back along the underside", tone: "amber", next: "Coolant rarely starts at the rear. Let the engine cool and check the expansion tank. Do not open a hot radiator cap." },
  "oil|rear": { fluid: "Could be gear oil from a rear differential or a leak that ran back", tone: "amber", next: "Look for a wet rear cover or axle seal. If the puddle is large, have it checked before a highway trip." },
  "red|rear": { fluid: "Could be transmission fluid that ran rearward", tone: "amber", next: "Red fluid at the back of the car still needs a transmission or line check. Note any slip or burnt smell." },
  "pale|rear": { fluid: "Unusual at the rear; could be brake fluid from a rear line", tone: "amber", next: "Check the brake pedal and the firewall reservoir. A soft pedal is a don't-drive-it." }
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let THREE = null;
let sceneApi = null;
let selectedId = "";
let selectedSwatch = "";
let puddleColor = "";
let puddleSpot = "";
let activeTab = "hood";

const VERDICT_LABEL = {
  good: "Looks Good",
  soon: "Service Soon",
  stop: "Don't Drive It"
};
const VERDICT_TONE = {
  good: "green",
  soon: "amber",
  stop: "red"
};

function fluidById(id) {
  return FLUIDS.find((item) => item.id === id);
}

function gaugeSvg(kind, fill) {
  const top = kind === "dipstick" ? "FULL" : kind === "filter" ? "CLEAN" : "MAX";
  const bot = kind === "dipstick" ? "ADD" : kind === "filter" ? "DIRTY" : "MIN";
  const level = Math.max(0.12, Math.min(0.92, fill));
  const y = 118 - level * 78;
  return (
    '<svg class="fc-gauge" viewBox="0 0 92 148" role="img" aria-label="' + top + " and " + bot + ' gauge">' +
    '<rect x="28" y="16" width="36" height="108" rx="8" fill="#0b0e13" stroke="#609848" stroke-width="2"/>' +
    '<rect x="32" y="' + y + '" width="28" height="' + (120 - y) + '" rx="4" fill="#F5B800"/>' +
    '<text x="46" y="14" text-anchor="middle" fill="#F5B800" font-size="11" font-family="Barlow Condensed, sans-serif">' + top + "</text>" +
    '<text x="46" y="142" text-anchor="middle" fill="#F3EBDD" font-size="11" font-family="Barlow Condensed, sans-serif">' + bot + "</text>" +
    "</svg>"
  );
}

function setQuickState(id) {
  document.querySelectorAll(".fc-quick [data-fluid]").forEach((btn) => {
    const on = btn.getAttribute("data-fluid") === id;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function renderSwatchVerdict(info, swatchId) {
  const box = document.getElementById("fc-verdict");
  if (!box) return;
  const swatch = info && info.swatches.find((item) => item.id === swatchId);
  if (!swatch) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const badge = document.getElementById("fc-verdict-badge");
  const note = document.getElementById("fc-verdict-note");
  if (badge) {
    badge.dataset.tone = VERDICT_TONE[swatch.verdict];
    badge.textContent = VERDICT_LABEL[swatch.verdict];
  }
  if (note) note.textContent = swatch.note;
}

function selectSwatch(swatchId) {
  const info = fluidById(selectedId);
  if (!info) return;
  selectedSwatch = swatchId;
  document.querySelectorAll("[data-swatch]").forEach((btn) => {
    const on = btn.getAttribute("data-swatch") === swatchId;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  renderSwatchVerdict(info, swatchId);
  const live = document.getElementById("fc-status");
  const swatch = info.swatches.find((item) => item.id === swatchId);
  if (live && swatch) live.textContent = info.name + ". " + VERDICT_LABEL[swatch.verdict] + ". " + swatch.note;
}

function renderPanel(id) {
  const info = fluidById(id);
  const idle = document.getElementById("fc-idle");
  const panel = document.getElementById("fc-panel");
  if (!info) {
    if (idle) idle.hidden = false;
    if (panel) panel.hidden = true;
    setQuickState("");
    return;
  }
  if (idle) idle.hidden = true;
  if (panel) panel.hidden = false;
  const title = document.getElementById("fc-title");
  const gauge = document.getElementById("fc-gauge");
  const swatches = document.getElementById("fc-swatches");
  const steps = document.getElementById("fc-steps");
  const note = document.getElementById("fc-note");
  const local = document.getElementById("fc-local");
  const cowboy = document.getElementById("fc-cowboy");
  const live = document.getElementById("fc-status");
  if (title) title.textContent = info.name;
  if (gauge) gauge.innerHTML = gaugeSvg(info.gauge, info.fill);
  if (swatches) {
    swatches.innerHTML = "";
    info.swatches.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fc-swatch";
      btn.setAttribute("data-swatch", item.id);
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = '<span class="fc-chip-color" style="background:' + item.color + '"></span><strong></strong>';
      btn.querySelector("strong").textContent = item.label;
      btn.addEventListener("click", () => selectSwatch(item.id));
      swatches.appendChild(btn);
    });
  }
  selectedSwatch = "";
  renderSwatchVerdict(null, "");
  if (steps) {
    steps.innerHTML = info.steps.map((text) => "<li>" + text + "</li>").join("");
  }
  if (note) {
    note.hidden = !info.note;
    note.textContent = info.note || "";
  }
  if (local) local.textContent = info.local;
  if (cowboy) cowboy.textContent = info.cowboy;
  if (live) live.textContent = info.name + " selected.";
  setQuickState(id);
}

function selectFluid(id, source) {
  if (!fluidById(id)) return;
  selectedId = id;
  renderPanel(id);
  if (sceneApi) sceneApi.highlight(id);
  if (source !== "url") {
    const panel = document.getElementById("fc-panel");
    if (panel && window.innerWidth < 980) {
      panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
}

function renderLeak() {
  const box = document.getElementById("fc-leak");
  if (!box) return;
  if (!puddleColor || !puddleSpot) {
    box.hidden = true;
    return;
  }
  const leak = LEAKS[puddleColor + "|" + puddleSpot];
  if (!leak) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const badge = document.getElementById("fc-leak-badge");
  const title = document.getElementById("fc-leak-title");
  const next = document.getElementById("fc-leak-next");
  if (badge) {
    badge.dataset.tone = leak.tone;
    badge.textContent = leak.tone === "green" ? "Looks Good" : leak.tone === "red" ? "Don't Drive It" : "Service Soon";
  }
  if (title) title.textContent = leak.fluid;
  if (next) next.textContent = leak.next;
}

function setTab(tab) {
  activeTab = tab === "puddle" ? "puddle" : "hood";
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    const on = btn.getAttribute("data-tab") === activeTab;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
  });
  const hood = document.getElementById("fc-tab-hood");
  const puddle = document.getElementById("fc-tab-puddle");
  if (hood) hood.hidden = activeTab !== "hood";
  if (puddle) puddle.hidden = activeTab !== "puddle";
  if (activeTab === "hood") {
    window.dispatchEvent(new Event("resize"));
  }
}

function bindPuddle() {
  document.querySelectorAll("[data-puddle-color]").forEach((btn) => {
    btn.addEventListener("click", () => {
      puddleColor = btn.getAttribute("data-puddle-color");
      document.querySelectorAll("[data-puddle-color]").forEach((item) => item.classList.toggle("is-on", item === btn));
      renderLeak();
    });
  });
  document.querySelectorAll("[data-puddle-spot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      puddleSpot = btn.getAttribute("data-puddle-spot");
      document.querySelectorAll("[data-puddle-spot]").forEach((item) => item.classList.toggle("is-on", item === btn));
      renderLeak();
    });
  });
}

function startUi() {
  document.querySelectorAll(".fc-quick [data-fluid]").forEach((btn) => {
    btn.addEventListener("click", () => selectFluid(btn.getAttribute("data-fluid"), "quick"));
  });
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.getAttribute("data-tab")));
  });
  bindPuddle();
  setTab("hood");
  selectFluid("oil", "url");
  selectSwatch("honey");
  const zoomIn = document.getElementById("fc-zoom-in");
  const zoomOut = document.getElementById("fc-zoom-out");
  const resetBtn = document.getElementById("fc-reset");
  if (zoomIn) zoomIn.addEventListener("click", () => sceneApi && sceneApi.zoom(1));
  if (zoomOut) zoomOut.addEventListener("click", () => sceneApi && sceneApi.zoom(-1));
  if (resetBtn) resetBtn.addEventListener("click", () => {
    if (sceneApi) sceneApi.reset();
    selectFluid("oil", "url");
    selectSwatch("honey");
  });

  window.__tfaFluids = {
    get ready() { return Boolean(sceneApi && sceneApi.ready); },
    get selected() { return selectedId; },
    get swatch() { return selectedSwatch; },
    get tab() { return activeTab; },
    get leak() { return puddleColor && puddleSpot ? LEAKS[puddleColor + "|" + puddleSpot] : null; },
    select: (id) => selectFluid(id, "api"),
    pickSwatch: (id) => selectSwatch(id),
    showTab: (tab) => setTab(tab),
    getState() {
      return sceneApi ? sceneApi.getState() : { ready: false, selected: selectedId, spots: [] };
    }
  };

  const canvas = document.getElementById("fc-canvas");
  const fallback = document.getElementById("fc-fallback");
  if (!canvas || !window.WebGLRenderingContext) {
    if (fallback) fallback.hidden = false;
    const stage = document.getElementById("fc-stage");
    if (stage) stage.classList.add("is-ready");
  } else {
    THREE = ThreeNS;
    Promise.resolve(startScene()).catch(() => {
      if (fallback) fallback.hidden = false;
      const stage = document.getElementById("fc-stage");
      if (stage) stage.classList.add("is-ready");
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startUi);
} else {
  startUi();
}

function mat(color, opts) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color,
    roughness: 0.55,
    metalness: 0.18
  }, opts || {}));
}

function phys(color, opts) {
  return new THREE.MeshPhysicalMaterial(Object.assign({
    color,
    roughness: 0.28,
    metalness: 0.08,
    transmission: 0.42,
    thickness: 0.35,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.35
  }, opts || {}));
}

function oilCapTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#d4a017";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6a10";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = "#1a1406";
  ctx.font = "700 54px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("OIL", 128, 118);
  ctx.beginPath();
  ctx.ellipse(128, 168, 28, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addBox(parent, w, h, d, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCyl(parent, rTop, rBot, h, x, y, z, material, rx) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 20), material);
  mesh.position.set(x, y, z);
  if (rx) mesh.rotation.x = rx;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function addHose(parent, points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 8, false), material);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeHotspot(id, color) {
  const group = new THREE.Group();
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 16),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.4,
      roughness: 0.3,
      metalness: 0.1
    })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 10, 24),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.1,
      roughness: 0.35
    })
  );
  ring.rotation.x = Math.PI / 2;
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData.fluidId = id;
  group.add(glow);
  group.add(ring);
  group.add(hit);
  return { group, glow, ring, hit };
}

async function startScene() {
  const canvas = document.getElementById("fc-canvas");
  const stage = document.getElementById("fc-stage");
  const hitLayer = document.getElementById("fc-hitlayer");
  const labelLayer = document.getElementById("fc-labels");
  const tip = document.getElementById("fc-tip");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x10161c, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x10161c);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  const bay = new THREE.Group();
  scene.add(bay);

  scene.add(new THREE.HemisphereLight(0xd7e4f2, 0x2c3330, 0.92));
  const key = new THREE.DirectionalLight(0xcfe4ff, 1.35);
  key.position.set(-2.8, 4.6, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9ec4ea, 0.55);
  fill.position.set(3.4, 1.6, 2.2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xe8f1ff, 0.72);
  rim.position.set(0.1, 2.2, -3.4);
  scene.add(rim);
  const shop = new THREE.SpotLight(0xffe2b0, 1.85, 12, 0.72, 0.38, 1.1);
  shop.position.set(0.15, 3.4, 0.6);
  shop.target.position.set(0, 0.3, 0);
  scene.add(shop);
  scene.add(shop.target);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x6d7c8c);
  const envLight = new THREE.HemisphereLight(0xfff4e0, 0x243040, 1.2);
  envScene.add(envLight);
  scene.environment = pmrem.fromScene(envScene, 0.06).texture;
  pmrem.dispose();

  const paintBody = mat(0x2a3138, { roughness: 0.34, metalness: 0.62 });
  const paintDark = mat(0x1c2228, { roughness: 0.4, metalness: 0.55 });
  const plastic = mat(0x1a1f26, { roughness: 0.72, metalness: 0.08 });
  const metal = mat(0x8b949e, { roughness: 0.32, metalness: 0.72 });
  const dark = mat(0x171b20, { roughness: 0.62, metalness: 0.18 });
  const rubber = mat(0x121417, { roughness: 0.86, metalness: 0.04 });
  const aluminum = mat(0xc5ced6, { roughness: 0.28, metalness: 0.78 });
  const coverMat = mat(0x0d1014, { roughness: 0.72, metalness: 0.12 });
  const chrome = mat(0xd5dde4, { roughness: 0.18, metalness: 0.9 });

  addBox(bay, 3.55, 0.07, 2.85, 0, 0.02, 0.02, dark);

  function addFender(side) {
    const group = new THREE.Group();
    const wall = addBox(group, 0.16, 0.78, 2.55, 0, 0.42, 0.02, paintBody);
    wall.rotation.z = side * 0.04;
    addBox(group, 0.42, 0.12, 2.35, side * -0.12, 0.84, 0.04, paintBody);
    addBox(group, 0.22, 0.18, 0.55, side * -0.08, 0.72, 1.12, paintDark);
    group.position.x = side * 1.68;
    bay.add(group);
  }
  addFender(-1);
  addFender(1);

  addBox(bay, 3.35, 0.16, 0.18, 0, 0.22, 1.38, paintDark);
  addBox(bay, 3.15, 0.08, 0.12, 0, 0.34, 1.28, metal);

  const hood = new THREE.Group();
  addBox(hood, 3.2, 0.045, 1.62, 0, 0, 0, paintBody);
  addBox(hood, 2.7, 0.03, 1.15, 0, -0.04, 0.02, mat(0x2c241c, { roughness: 0.9, metalness: 0.04 }));
  for (let i = 0; i < 6; i++) {
    addBox(hood, 2.85, 0.018, 0.035, 0, -0.03, -0.62 + i * 0.24, paintDark);
  }
  hood.position.set(0, 1.48, -0.38);
  hood.rotation.x = -0.98;
  bay.add(hood);
  const prop = addCyl(bay, 0.018, 0.018, 1.05, 1.28, 0.95, 0.15, chrome);
  prop.rotation.z = 0.55;
  prop.rotation.x = 0.35;

  addBox(bay, 3.25, 0.1, 0.38, 0, 0.9, -1.18, plastic);
  for (let i = 0; i < 11; i++) {
    addBox(bay, 0.08, 0.03, 0.28, -1.3 + i * 0.26, 0.96, -1.18, dark);
  }
  const wiperL = addBox(bay, 0.7, 0.02, 0.035, -0.55, 1.0, -1.08, dark);
  wiperL.rotation.y = 0.18;
  const wiperR = addBox(bay, 0.7, 0.02, 0.035, 0.55, 1.0, -1.08, dark);
  wiperR.rotation.y = -0.18;

  function addStrut(x) {
    addCyl(bay, 0.24, 0.28, 0.3, x, 0.4, -0.74, metal);
    addCyl(bay, 0.16, 0.16, 0.05, x, 0.57, -0.74, aluminum);
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      addCyl(bay, 0.018, 0.018, 0.04, x + Math.cos(ang) * 0.1, 0.61, -0.74 + Math.sin(ang) * 0.1, chrome);
    }
  }
  addStrut(-1.18);
  addStrut(1.18);

  addBox(bay, 2.2, 0.78, 0.1, 0, 0.5, 1.16, aluminum);
  for (let i = 0; i < 14; i++) {
    addBox(bay, 2.08, 0.68, 0.01, 0, 0.5, 1.1 + i * 0.01, mat(0x4e5962, { metalness: 0.7, roughness: 0.34 }));
  }
  addCyl(bay, 0.07, 0.07, 0.05, 0.72, 0.92, 1.16, chrome);
  addHose(bay, [[-0.62, 0.78, 1.08], [-0.5, 0.86, 0.78], [-0.28, 0.7, 0.46], [-0.12, 0.62, 0.28]], 0.048, rubber);
  addHose(bay, [[0.7, 0.34, 1.08], [0.58, 0.28, 0.74], [0.34, 0.26, 0.42]], 0.042, rubber);
  addCyl(bay, 0.055, 0.055, 0.03, -0.58, 0.8, 1.02, chrome, Math.PI / 2);
  addCyl(bay, 0.05, 0.05, 0.03, 0.64, 0.32, 1.0, chrome, Math.PI / 2);

  addBox(bay, 1.18, 0.5, 0.92, 0.02, 0.38, 0.02, aluminum);
  addBox(bay, 1.08, 0.14, 0.84, 0.02, 0.7, 0.02, coverMat);
  for (let i = 0; i < 5; i++) {
    addBox(bay, 0.92, 0.02, 0.04, 0.02, 0.78, -0.28 + i * 0.14, metal);
  }
  addBox(bay, 0.72, 0.012, 0.06, 0.02, 0.775, 0.02, chrome);
  for (let i = 0; i < 4; i++) {
    addHose(bay, [
      [-0.28 + i * 0.18, 0.62, 0.42],
      [-0.28 + i * 0.18, 0.78, 0.28],
      [-0.22 + i * 0.16, 0.74, 0.08]
    ], 0.035, mat(0x2a3138, { roughness: 0.45, metalness: 0.35 }));
  }

  const oilCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.045, 24),
    new THREE.MeshStandardMaterial({ map: oilCapTexture(), roughness: 0.38, metalness: 0.28 })
  );
  oilCap.position.set(0.3, 0.82, 0.2);
  oilCap.castShadow = true;
  bay.add(oilCap);

  const dipstick = addCyl(bay, 0.012, 0.012, 0.34, -0.26, 0.66, 0.3, mat(0xe0b423, { metalness: 0.45, roughness: 0.32 }));
  dipstick.rotation.z = 0.22;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 10, 20), mat(0xf0c42a, { metalness: 0.5, roughness: 0.28 }));
  loop.position.set(-0.3, 0.84, 0.32);
  bay.add(loop);

  addCyl(bay, 0.13, 0.13, 0.05, 0.52, 0.42, 0.48, aluminum, Math.PI / 2);
  addCyl(bay, 0.1, 0.1, 0.05, 0.52, 0.28, 0.48, aluminum, Math.PI / 2);
  addCyl(bay, 0.16, 0.16, 0.18, 0.62, 0.4, 0.22, metal);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 28), rubber);
  belt.position.set(0.52, 0.36, 0.5);
  belt.rotation.y = Math.PI / 2;
  bay.add(belt);
  addBox(bay, 0.08, 0.28, 0.42, -0.58, 0.34, 0.18, chrome);

  addBox(bay, 0.5, 0.3, 0.4, 0.92, 0.4, 0.38, mat(0x11151a, { roughness: 0.7 }));
  addBox(bay, 0.48, 0.035, 0.38, 0.92, 0.57, 0.38, mat(0x1c2228));
  addBox(bay, 0.07, 0.045, 0.07, 0.74, 0.59, 0.54, aluminum);
  addBox(bay, 0.07, 0.045, 0.07, 1.1, 0.59, 0.54, aluminum);
  const snorkel = addHose(bay, [[0.92, 0.5, 0.18], [0.62, 0.62, 0.08], [0.28, 0.68, 0.02]], 0.055, rubber);
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 6, 12), rubber);
    ring.position.set(0.84 - i * 0.1, 0.52 + i * 0.025, 0.16 - i * 0.025);
    ring.rotation.y = 0.6;
    bay.add(ring);
  }
  void snorkel;

  addBox(bay, 0.4, 0.28, 0.26, -1.02, 0.32, 0.72, dark);
  addCyl(bay, 0.035, 0.035, 0.05, -1.14, 0.48, 0.72, mat(0xc4282d, { roughness: 0.4 }));
  addCyl(bay, 0.035, 0.035, 0.05, -0.9, 0.48, 0.72, mat(0x1a1d22, { roughness: 0.5 }));
  addHose(bay, [[-1.14, 0.5, 0.72], [-1.05, 0.42, 0.4], [-0.7, 0.36, 0.1]], 0.016, mat(0x8b1e1e, { roughness: 0.6 }));
  addHose(bay, [[-0.9, 0.5, 0.72], [-0.82, 0.4, 0.42], [-0.4, 0.32, 0.12]], 0.016, rubber);
  addBox(bay, 0.22, 0.12, 0.18, -0.78, 0.52, 0.78, plastic);

  const booster = addCyl(bay, 0.2, 0.2, 0.16, -0.78, 0.58, -0.98, mat(0x1a1d22, { roughness: 0.55, metalness: 0.2 }), Math.PI / 2);
  void booster;
  const brakeShell = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.16), phys(0xf4f0e4, { opacity: 0.55 }));
  brakeShell.position.set(-0.78, 0.74, -0.98);
  bay.add(brakeShell);
  addBox(bay, 0.16, 0.08, 0.12, -0.78, 0.72, -0.98, mat(0xf0e2a8, { roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.85 }));
  addCyl(bay, 0.045, 0.045, 0.03, -0.78, 0.84, -0.98, dark);

  const coolantShell = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.24), phys(0xe8f6ee, { opacity: 0.5 }));
  coolantShell.position.set(0.78, 0.44, 0.92);
  bay.add(coolantShell);
  addBox(bay, 0.22, 0.2, 0.16, 0.78, 0.4, 0.92, mat(0x2fbf71, { roughness: 0.22, metalness: 0.04, transparent: true, opacity: 0.88 }));
  addCyl(bay, 0.055, 0.055, 0.04, 0.78, 0.64, 0.92, mat(0x1f8a4c));

  const washerShell = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.24), phys(0xeaf3fb, { opacity: 0.48 }));
  washerShell.position.set(1.28, 0.32, 1.12);
  bay.add(washerShell);
  addBox(bay, 0.18, 0.18, 0.16, 1.28, 0.28, 1.12, mat(0x2f7dff, { roughness: 0.25, transparent: true, opacity: 0.8 }));
  addCyl(bay, 0.05, 0.05, 0.08, 1.28, 0.52, 1.12, mat(0x1d6fe0));

  const steerShell = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 18), phys(0xf3efe4, { opacity: 0.55 }));
  steerShell.position.set(-0.58, 0.52, 0.18);
  bay.add(steerShell);
  addCyl(bay, 0.07, 0.07, 0.12, -0.58, 0.5, 0.18, mat(0xc9a24a, { transparent: true, opacity: 0.85, roughness: 0.25 }));
  addCyl(bay, 0.04, 0.04, 0.03, -0.58, 0.64, 0.18, dark);

  const transStick = addCyl(bay, 0.012, 0.012, 0.28, -0.16, 0.52, -0.46, mat(0xb4232a, { metalness: 0.35 }));
  transStick.rotation.z = -0.2;
  const transLoop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 16), mat(0xd32f2f, { roughness: 0.35 }));
  transLoop.position.set(-0.2, 0.68, -0.48);
  bay.add(transLoop);

  addBox(bay, 0.3, 0.07, 0.2, 1.08, 0.8, -0.92, plastic);
  addBox(bay, 0.22, 0.02, 0.14, 1.08, 0.85, -0.92, mat(0x3a342c, { roughness: 0.8 }));

  const spots = {
    oil: [ -0.08, 0.92, 0.26 ],
    coolant: [ 0.78, 0.74, 0.92 ],
    brake: [ -0.78, 0.92, -0.98 ],
    trans: [ -0.2, 0.78, -0.48 ],
    steer: [ -0.58, 0.74, 0.18 ],
    washer: [ 1.28, 0.64, 1.12 ],
    air: [ 0.92, 0.7, 0.38 ],
    cabin: [ 1.08, 0.94, -0.92 ]
  };
  const colors = {
    oil: 0xf5b800,
    coolant: 0x3dcc7a,
    brake: 0xf0e2a8,
    trans: 0xff5a5a,
    steer: 0xffb020,
    washer: 0x4da3ff,
    air: 0xd0d5dc,
    cabin: 0x9ad0ff
  };

  const nodes = {};
  const pickables = [];
  FLUIDS.forEach((info) => {
    const node = makeHotspot(info.id, colors[info.id]);
    const p = spots[info.id];
    node.group.position.set(p[0], p[1], p[2]);
    bay.add(node.group);
    nodes[info.id] = node;
    pickables.push(node.hit);
  });

  if (hitLayer) {
    hitLayer.innerHTML = "";
    FLUIDS.forEach((info) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fc-hit";
      btn.setAttribute("data-fluid", info.id);
      btn.setAttribute("aria-label", info.name);
      btn.addEventListener("click", () => selectFluid(info.id, "key"));
      hitLayer.appendChild(btn);
    });
  }
  if (labelLayer) {
    labelLayer.innerHTML = "";
    FLUIDS.forEach((info) => {
      const label = document.createElement("span");
      label.className = "fc-label";
      label.setAttribute("data-fluid", info.id);
      label.textContent = info.short;
      labelLayer.appendChild(label);
    });
  }

  const defaultView = {
    rotX: 0.28,
    rotY: 0.42,
    zoom: 1
  };
  let targetRotX = defaultView.rotX;
  let targetRotY = defaultView.rotY;
  let zoom = defaultView.zoom;
  bay.rotation.x = defaultView.rotX;
  bay.rotation.y = defaultView.rotY;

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
  let frameQueued = false;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clock = new THREE.Clock();

  function fitCamera() {
    const compact = stage.clientWidth < 720;
    camera.fov = compact ? 40 : 34;
    camera.updateProjectionMatrix();
    const dist = (compact ? 5.45 : 5.05) / zoom;
    camera.position.set(0.08, compact ? 2.62 : 2.42, dist);
    camera.lookAt(0, 0.46, -0.04);
  }

  function resize() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    fitCamera();
    requestRender();
  }

  function canvasPoint(world) {
    const rect = canvas.getBoundingClientRect();
    const projected = world.clone().project(camera);
    return {
      x: rect.left + (projected.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-projected.y * 0.5 + 0.5) * rect.height,
      z: projected.z
    };
  }

  function projectSpot(id) {
    const node = nodes[id];
    if (!node) return null;
    const world = new THREE.Vector3();
    node.group.getWorldPosition(world);
    return canvasPoint(world);
  }

  function projectBox(id) {
    const point = projectSpot(id);
    if (!point || point.z > 1) return null;
    const mobile = window.innerWidth <= 767;
    const size = mobile ? 44 : 36;
    return { x: point.x, y: point.y, w: size, h: size, z: point.z };
  }

  function pickAt(clientX, clientY) {
    const mobile = window.innerWidth <= 767;
    let best = "";
    let bestDist = Infinity;
    FLUIDS.forEach((info) => {
      const box = projectBox(info.id);
      if (!box) return;
      const dist = Math.hypot(clientX - box.x, clientY - box.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = info.id;
      }
    });
    const limit = mobile ? 26 : 20;
    if (best && bestDist <= limit) return best;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.fluidId || "" : "";
  }

  function syncOverlays() {
    if (!canvas || !stage) return;
    const stageRect = stage.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    if (hitLayer) {
      hitLayer.style.left = canvasRect.left - stageRect.left + "px";
      hitLayer.style.top = canvasRect.top - stageRect.top + "px";
      hitLayer.style.width = canvasRect.width + "px";
      hitLayer.style.height = canvasRect.height + "px";
    }
    FLUIDS.forEach((info) => {
      const box = projectBox(info.id);
      const btn = hitLayer ? hitLayer.querySelector('.fc-hit[data-fluid="' + info.id + '"]') : null;
      const label = labelLayer ? labelLayer.querySelector('.fc-label[data-fluid="' + info.id + '"]') : null;
      const visible = Boolean(box);
      if (btn && box) {
        btn.style.left = box.x - canvasRect.left + "px";
        btn.style.top = box.y - canvasRect.top + "px";
        btn.style.width = box.w + "px";
        btn.style.height = box.h + "px";
        btn.hidden = false;
      } else if (btn) {
        btn.hidden = true;
      }
      if (label && box) {
        let left = box.x - stageRect.left;
        let top = box.y - stageRect.top;
        left = Math.max(54, Math.min(stageRect.width - 54, left));
        top = Math.max(22, Math.min(stageRect.height - 8, top));
        label.style.left = left + "px";
        label.style.top = top + "px";
        label.hidden = false;
        label.classList.toggle("is-on", info.id === selectedId);
        label.dataset.baseTop = String(top);
      } else if (label) {
        label.hidden = true;
      }
      if (!visible && label) label.hidden = true;
    });
    if (labelLayer) {
      const labels = [...labelLayer.querySelectorAll(".fc-label")].filter((el) => !el.hidden);
      const pad = 8;
      for (let iter = 0; iter < 28; iter++) {
        let moved = false;
        for (let i = 0; i < labels.length; i++) {
          for (let j = i + 1; j < labels.length; j++) {
            const a = labels[i].getBoundingClientRect();
            const b = labels[j].getBoundingClientRect();
            const gapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const gapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (gapX > -pad && gapY > -pad) {
              const ax = parseFloat(labels[i].style.left);
              const ay = parseFloat(labels[i].style.top);
              const bx = parseFloat(labels[j].style.left);
              const by = parseFloat(labels[j].style.top);
              let dx = bx - ax;
              let dy = by - ay;
              if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
                dx = 1;
                dy = -1;
              }
              const len = Math.hypot(dx, dy) || 1;
              const push = Math.max(gapX, gapY, 0) + pad + 2;
              labels[i].style.left = Math.max(46, Math.min(stageRect.width - 46, ax - (dx / len) * push * 0.5)) + "px";
              labels[i].style.top = Math.max(20, Math.min(stageRect.height - 10, ay - (dy / len) * push * 0.5)) + "px";
              labels[j].style.left = Math.max(46, Math.min(stageRect.width - 46, bx + (dx / len) * push * 0.5)) + "px";
              labels[j].style.top = Math.max(20, Math.min(stageRect.height - 10, by + (dy / len) * push * 0.5)) + "px";
              moved = true;
            }
          }
        }
        if (!moved) break;
      }
    }
  }

  function paint(activeId) {
    FLUIDS.forEach((info) => {
      const node = nodes[info.id];
      const on = info.id === activeId;
      const hover = info.id === hoverId;
      node.glow.material.emissiveIntensity = on ? 2.2 : hover ? 1.8 : 1.25;
      node.group.scale.setScalar(on ? 1.28 : hover ? 1.12 : 1);
    });
  }

  function highlight(id) {
    paint(id);
    requestRender();
  }

  function resetView() {
    targetRotX = defaultView.rotX;
    targetRotY = defaultView.rotY;
    zoom = defaultView.zoom;
    hoverId = "";
    paint("");
    if (tip) tip.hidden = true;
    requestRender();
  }

  function zoomBy(dir) {
    zoom = THREE.MathUtils.clamp(zoom + dir * 0.16, 0.72, 1.7);
    fitCamera();
    requestRender();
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
    targetRotY += dx * 0.008;
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.12, 0.72);
    bay.rotation.y = targetRotY;
    bay.rotation.x = targetRotX;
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
      if (id) selectFluid(id, "bay");
    }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("pointermove", (event) => {
    if (dragging || event.pointerType === "touch") return;
    const id = pickAt(event.clientX, event.clientY);
    hoverId = id;
    paint(selectedId);
    if (tip) {
      const info = fluidById(id);
      if (info) {
        tip.hidden = false;
        tip.textContent = info.name;
      } else {
        tip.hidden = true;
      }
    }
    requestRender();
  });
  canvas.addEventListener("pointerleave", () => {
    hoverId = "";
    paint(selectedId);
    if (tip) tip.hidden = true;
    requestRender();
  });
  window.addEventListener("resize", resize);

  function requestRender() {
    if (frameQueued) return;
    frameQueued = true;
    requestAnimationFrame(tick);
  }

  function tick() {
    frameQueued = false;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!dragging) {
      const ease = reduceMotion ? 1 : 1 - Math.pow(0.001, dt);
      bay.rotation.x += (targetRotX - bay.rotation.x) * ease;
      bay.rotation.y += (targetRotY - bay.rotation.y) * ease;
    }
    renderer.render(scene, camera);
    syncOverlays();
    if (!ready) {
      ready = true;
      stage.classList.add("is-ready");
    }
    const moving = Math.abs(bay.rotation.x - targetRotX) > 0.002 || Math.abs(bay.rotation.y - targetRotY) > 0.002;
    if (moving || dragging) requestRender();
  }

  resize();
  if (selectedId) highlight(selectedId);
  requestRender();

  sceneApi = {
    get ready() { return ready; },
    highlight,
    reset: resetView,
    zoom: zoomBy,
    getState() {
      return {
        ready,
        selected: selectedId,
        zoom,
        rotation: { x: bay.rotation.x, y: bay.rotation.y },
        spots: FLUIDS.map((item) => {
          const p = projectSpot(item.id);
          return { id: item.id, x: p ? p.x : 0, y: p ? p.y : 0, z: p ? p.z : 1 };
        })
      };
    }
  };
}
