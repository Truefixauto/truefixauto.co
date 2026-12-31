(function () {
const FLUIDS = [
  {
    id: "oil",
    name: "Engine Oil",
    short: "Oil",
    when: "Engine off, parked level",
    where: "Yellow dipstick loop and the oil fill cap on the engine cover",
    gauge: "dipstick",
    fill: 0.78,
    note: "On most vehicles the gap from ADD to FULL is about 1 quart. Use the oil grade printed on the fill cap or in the owner's manual, and add a little at a time. Overfilling can harm the engine too.",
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
      "Read the film between ADD and FULL. That span is roughly 1 quart on most vehicles.",
      "If the stick is low, add the grade on the fill cap or in the owner's manual, a little at a time. Too much oil can harm the engine too."
    ],
    local: "Colorado Springs cold starts are hard on oil that is already low. After a freeze, give the engine a moment, then check the stick on level ground before a climb up Ute Pass.",
    cowboy: "If the stick is low, look under the car before you just keep topping it off. Every oil change at TrueFix Auto includes a complimentary 18-point digital vehicle inspection, so we can show you what we find.",
    serviceHref: "/oil-change-colorado-springs.html",
    serviceLabel: "Oil change at TrueFix Auto",
    guideHref: "/checking-engine-oil.html",
    guideLabel: "Checking Engine Oil"
  },
  {
    id: "coolant",
    name: "Coolant (Antifreeze)",
    short: "Coolant",
    when: "Engine completely cold — never open hot",
    where: "Translucent expansion tank beside the radiator",
    gauge: "reservoir",
    fill: 0.7,
    note: "Coolant is toxic and tastes sweet to pets. Wipe or rinse a spill right away.",
    swatches: [
      { id: "bright", label: "Green, orange, pink/red, or blue", color: "#2fbf71", verdict: "good", note: "Healthy coolant is a bright factory color: green, orange, pink/red, or blue. Match your vehicle's spec and do not mix types." },
      { id: "cloudy", label: "Dull / Cloudy", color: "#8a6a32", verdict: "soon", note: "Cloudy coolant is aging. Have the freeze protection checked before the next cold snap." },
      { id: "rusty", label: "Rusty / Muddy", color: "#8a3b22", verdict: "stop", note: "Rusty coolant is eating the system. Do not open a hot cap, and do not ignore a hot engine." },
      { id: "oily", label: "Oily film", color: "#3d4a28", verdict: "stop", note: "Oil in the coolant is a stop-and-check. Keep the engine off until we pressure-test it." }
    ],
    steps: [
      "Check coolant only when the engine is cold.",
      "Look at the translucent expansion tank beside the radiator. The level should sit between MIN and MAX.",
      "Never twist off a hot radiator cap. Steam and boiling coolant can burn you.",
      "If the tank is empty or the engine is hot, leave the hood closed after it cools and have the system pressure-tested.",
      "Top off only with the coolant your car calls for. Mix it 50/50 with distilled water unless the bottle is already pre-mixed."
    ],
    local: "Colorado Springs nights need coolant freeze protection, and the altitude already lowers the boiling point. Check the cold tank before a freeze, not after the first no-start morning.",
    cowboy: "A sweet smell or a green, orange, pink, or blue puddle is a cooling leak until we prove otherwise. We pressure-test the system and show you the wet hose, tank, or radiator in the inspection photos.",
    serviceHref: "/coolant-colorado-springs.html",
    serviceLabel: "Coolant service at TrueFix Auto",
    guideHref: "/checking-coolant.html",
    guideLabel: "Checking Coolant"
  },
  {
    id: "brake",
    name: "Brake Fluid",
    short: "Brakes",
    when: "Engine off",
    where: "Small reservoir on the driver-side firewall",
    gauge: "reservoir",
    fill: 0.74,
    note: "The level eases down as brake pads wear. A sudden drop means a leak — don't drive it. Brake fluid damages paint, so wipe any drip off right away.",
    swatches: [
      { id: "pale", label: "Clear / Pale yellow", color: "#f0e2a8", verdict: "good", note: "Clear to pale yellow is the healthy look. Still check the level before a mountain drive." },
      { id: "amber", label: "Darkening amber", color: "#b0893a", verdict: "soon", note: "Darkening brake fluid has taken on moisture. Have it tested before Ute Pass or Pikes Peak." },
      { id: "dark", label: "Very dark / muddy", color: "#4a2a12", verdict: "stop", note: "Very dark fluid or a sudden drop is a don't-drive-it brake issue. Park it and call." }
    ],
    steps: [
      "Park on level ground with the engine off.",
      "Find the small reservoir on the driver-side firewall. Wipe the cap before you look.",
      "Read MIN and MAX on the side of the tank. Do not fill it to the brim.",
      "A slow drop can follow pad wear. A sudden drop means a leak — don't drive it.",
      "If you top it off, use only the DOT spec printed on the cap, usually DOT 3 or DOT 4, from a fresh sealed bottle.",
      "Wipe any drip off the paint right away. Brake fluid damages paint."
    ],
    local: "Check brake fluid before Ute Pass or Pikes Peak. Those grades heat the brakes, and moisture in old fluid is what makes a pedal go long on the way down.",
    cowboy: "Brake fluid that keeps dropping is a leak, not a top-off job. If the pedal feels soft, leave the car parked and call us.",
    serviceHref: "/brake-fluid-colorado-springs.html",
    serviceLabel: "Brake fluid service at TrueFix Auto",
    guideHref: "/checking-brake-fluid.html",
    guideLabel: "Checking Brake Fluid"
  },
  {
    id: "trans",
    name: "Automatic Transmission Fluid",
    short: "Trans",
    when: "Usually engine warm and idling in Park (check manual)",
    where: "Red dipstick loop toward the rear of the engine, if your car has one",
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
      "If the manual says to check it warm, leave the engine idling in Park and read the HOT marks.",
      "Wipe the stick on a paper towel and smell it. A burnt smell means the fluid is cooked.",
      "If there is no stick, leave the sealed case alone."
    ],
    local: "Stop-and-go on Powers and long grades toward Woodland Park heat the transmission. A burnt smell after that drive is worth a look even if the car still moves.",
    cowboy: "Low or burnt fluid is a clue. We check the level the way that transmission asks, then look for a cooler line or pan leak before anyone talks about a rebuild.",
    serviceHref: "/transmission-fluid-colorado-springs.html",
    serviceLabel: "Transmission fluid at TrueFix Auto"
  },
  {
    id: "steer",
    name: "Power Steering Fluid",
    short: "Steering",
    when: "Engine off (check HOT/COLD marks)",
    where: "Small reservoir near the pump, often with a steering-wheel icon and HOT/COLD marks on the cap or tank",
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
      "Read the HOT or COLD marks that match the engine temperature. Use only the fluid listed on the cap.",
      "If the wheel is hard to turn, do not keep driving just to get it to the shop."
    ],
    local: "Cold mornings in Colorado Springs can make a tired pump groan until the fluid warms. A groan that stays, plus a dropping tank, is a leak check.",
    cowboy: "We do not guess at steering fluid. If the tank is low we find the wet hose, pump, or rack first. Topping it off without that look just hides the leak.",
    serviceHref: "/power-steering-repair-colorado-springs.html",
    serviceLabel: "Power steering repair at TrueFix Auto"
  },
  {
    id: "washer",
    name: "Windshield Washer Fluid",
    short: "Washer",
    when: "Any time",
    where: "Front-corner tank with the blue snap cap",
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
    cowboy: "Washer fluid is the easy one. Use the winter mix, aim the nozzles, and replace torn blades if the glass still smears. Every oil change already includes a complimentary washer top-off.",
    serviceHref: "/oil-change-colorado-springs.html",
    serviceLabel: "Oil change at TrueFix Auto",
    guideHref: "/topping-off-washer-fluid.html",
    guideLabel: "Topping Off Windshield Washer Fluid"
  },
  {
    id: "air",
    name: "Engine Air Filter",
    short: "Air filter",
    when: "Engine off",
    where: "Black intake airbox with clips, usually off to one side of the engine",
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
      "Wipe loose leaves and grit out of the bottom of the airbox.",
      "Drop the filter back in the same direction, seat it fully, and close every clip so dirty air cannot sneak past."
    ],
    local: "Dust from dry Colorado days and grit from winter roads load a filter faster than a mild climate. A packed filter shows up as lazy throttle more often than a warning light.",
    cowboy: "If the filter is dirty we show it to you. We do not sell a new one just because the lid came off.",
    serviceHref: "/air-filter-colorado-springs.html",
    serviceLabel: "Engine air filter at TrueFix Auto",
    guideHref: "/replacing-engine-air-filter.html",
    guideLabel: "Replacing an Engine Air Filter"
  },
  {
    id: "cabin",
    name: "Cabin Air Filter",
    short: "Cabin",
    when: "Any time",
    where: "Behind the glovebox on most vehicles, or under the passenger-side cowl",
    gauge: "filter",
    fill: 0.45,
    note: "On many cars the cabin filter sits under the passenger-side cowl or behind the glovebox, not in the open engine bay.",
    swatches: [
      { id: "clean", label: "Light dust", color: "#cfc6b4", verdict: "good", note: "Light dust with open pleats is fine. Note the airflow arrow when you slide it back in." },
      { id: "leaves", label: "Leaves / dark dust", color: "#7d7260", verdict: "soon", note: "Leaves or dark dust, plus weak vents, mean the cabin filter is due." },
      { id: "mold", label: "Wet / moldy", color: "#3a342c", verdict: "soon", note: "A wet or moldy cabin filter needs to come out. It is not a don't-drive-it, but the smell will stay." }
    ],
    steps: [
      "On most vehicles, empty the glovebox and unclip it so the filter door behind it is reachable.",
      "If the door is not there, check the owner's manual for a cover under the passenger cowl.",
      "Open the cover with the engine off.",
      "Slide the filter out and note which way the airflow arrow points.",
      "Drop the new filter in the same direction and close the cover fully."
    ],
    local: "Pollen, wildfire smoke, and winter grit all land in the cabin filter here. Weak dash airflow or a musty blast on the first AC day is often this filter.",
    cowboy: "If the vents smell or barely blow, we pull the cabin filter and show you. It is a short job when the cover is not buried.",
    guideHref: "/replacing-cabin-air-filter.html",
    guideLabel: "Replacing a Cabin Air Filter",
    serviceHref: "/cabin-air-filter-colorado-springs.html",
    serviceLabel: "Cabin air filter at TrueFix Auto"
  }
];

const PINS = {
  brake: { x: 26.5, y: 21.0, side: "below", label: "Brake Fluid" },
  air: { x: 14.5, y: 57.0, side: "right", label: "Engine<br>Air Filter" },
  oil: { x: 62.5, y: 41.5, side: "left", label: "Engine Oil" },
  trans: { x: 62.0, y: 20.5, side: "above", label: "Automatic<br>Transmission Fluid" },
  cabin: { x: 45.0, y: 8.0, side: "below", label: "Cabin Air Filter" },
  coolant: { x: 76.5, y: 22.0, side: "below", label: "Coolant<br>(Antifreeze)" },
  steer: { x: 84.5, y: 48.5, side: "left", label: "Power Steering<br>Fluid" },
  washer: { x: 89.0, y: 68.0, side: "left", label: "Windshield<br>Washer Fluid" }
};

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
let selectedId = "";
let selectedSwatch = "";
let puddleColor = "";
let puddleSpot = "";
let selectedSmell = "";
let activeTab = "hood";
let pinsReady = false;

const PAGE_URL = "https://truefixauto.co/fluid-check-guide.html";
const PUDDLE_COLOR_LABEL = {
  clear: "Clear water",
  coolant: "Bright green / orange / pink / blue",
  oil: "Golden / brown / black",
  red: "Bright or dark red",
  pale: "Clear-to-pale-yellow oily"
};
const PUDDLE_SPOT_LABEL = {
  front: "Front",
  middle: "Middle",
  rear: "Rear",
  wheel: "Wheel / brakes"
};
const SMELLS = {
  sweet: {
    label: "Sweet / syrupy",
    title: "Likely Coolant (Antifreeze) leak",
    tone: "amber",
    next: "A sweet smell usually means coolant is landing on hot parts. Check the cold tank, and have the system pressure-tested. If the temperature climbs or steam shows up, park it and call — that is a don't-drive-it."
  },
  burnt: {
    label: "Burnt toast / hot oil",
    title: "Likely Engine Oil or Automatic Transmission Fluid on hot exhaust",
    tone: "amber",
    next: "Hot oil or transmission fluid on the exhaust smells like burnt toast. Check both levels on level ground. If smoke appears, pull over when it is safe and call."
  },
  eggs: {
    label: "Rotten eggs / sulfur",
    title: "Likely Catalytic Converter or Fuel System issue",
    tone: "amber",
    next: "A sulfur smell often means the engine is running rich or the catalytic converter is failing. Book a diagnostic before that heat damages the rest of the exhaust."
  },
  acrid: {
    label: "Sharp burning / acrid",
    title: "Likely Brakes or Clutch overheating",
    tone: "red",
    next: "A sharp burning smell after a grade can be hot brakes or a slipping clutch. If the brake pedal feels soft or a wheel is smoking, do not keep driving — especially after Ute Pass or Pikes Peak."
  }
};

const VERDICT_LABEL = { good: "Looks Good", soon: "Service Soon", stop: "Don't Drive It" };
const VERDICT_TONE = { good: "green", soon: "amber", stop: "red" };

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
    '<rect x="28" y="16" width="36" height="108" rx="8" fill="#0b0e13" stroke="#438B35" stroke-width="2"/>' +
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
  document.querySelectorAll(".fc-pin").forEach((pin) => {
    const on = pin.getAttribute("data-fluid") === id;
    pin.classList.toggle("is-on", on);
    pin.setAttribute("aria-pressed", on ? "true" : "false");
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
  const whenEl = document.getElementById("fc-when");
  const whereEl = document.getElementById("fc-where");
  if (whenEl) whenEl.textContent = info.when || "";
  if (whereEl) whereEl.textContent = info.where || "";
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
  if (steps) steps.innerHTML = info.steps.map((text) => "<li>" + text + "</li>").join("");
  if (note) {
    note.hidden = !info.note;
    note.textContent = info.note || "";
  }
  if (local) local.textContent = info.local;
  if (cowboy) cowboy.textContent = info.cowboy;
  const serviceLink = document.getElementById("fc-service-link");
  if (serviceLink) {
    if (info.serviceHref) {
      serviceLink.href = info.serviceHref;
      serviceLink.textContent = info.serviceLabel || "Service at TrueFix Auto";
      const wrap = serviceLink.parentElement;
      if (wrap) wrap.hidden = false;
    } else if (serviceLink.parentElement) {
      serviceLink.parentElement.hidden = true;
    }
  }
  let guideLink = document.getElementById("fc-guide-link");
  if (!guideLink && serviceLink && serviceLink.parentElement) {
    guideLink = document.createElement("a");
    guideLink.id = "fc-guide-link";
    serviceLink.parentElement.appendChild(document.createTextNode(" · "));
    serviceLink.parentElement.appendChild(guideLink);
  }
  if (guideLink) {
    if (info.guideHref) {
      guideLink.href = info.guideHref;
      guideLink.textContent = info.guideLabel || "Open the how-to guide";
      guideLink.hidden = false;
    } else {
      guideLink.hidden = true;
    }
  }
  if (live) live.textContent = info.name + " selected.";
  setQuickState(id);
}

const FLUID_ALIASES = {
  oil: "oil",
  "engine-oil": "oil",
  coolant: "coolant",
  antifreeze: "coolant",
  brake: "brake",
  "brake-fluid": "brake",
  trans: "trans",
  transmission: "trans",
  "transmission-fluid": "trans",
  "automatic-transmission-fluid": "trans",
  steer: "steer",
  "power-steering": "steer",
  "power-steering-fluid": "steer",
  washer: "washer",
  "washer-fluid": "washer",
  "windshield-washer-fluid": "washer",
  air: "air",
  "air-filter": "air",
  "engine-air-filter": "air",
  cabin: "cabin",
  "cabin-filter": "cabin",
  "cabin-air-filter": "cabin"
};

function resolveFluid(raw) {
  if (!raw) return "";
  const key = String(raw).trim().toLowerCase();
  if (fluidById(key)) return key;
  return FLUID_ALIASES[key] || "";
}

function readFluidStart() {
  const params = new URLSearchParams(window.location.search);
  let raw = params.get("fluid") || "";
  if (!raw && window.location.hash) {
    raw = decodeURIComponent(window.location.hash.replace(/^#/, "")).trim();
  }
  return resolveFluid(raw);
}

function writeFluidParam(id) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("fluid", id);
  else url.searchParams.delete("fluid");
  const next = url.pathname + url.search + url.hash;
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.replaceState({}, "", next);
  }
}

function selectFluid(id, source) {
  const resolved = resolveFluid(id);
  if (!resolved) return;
  selectedId = resolved;
  renderPanel(resolved);
  writeFluidParam(resolved);
  if (source !== "url") {
    const panel = document.getElementById("fc-panel");
    if (panel && window.innerWidth < 980) {
      panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
}

function toneLabel(tone) {
  return tone === "green" ? "Looks Good" : tone === "red" ? "Don't Drive It" : "Service Soon";
}

function shareUrl() {
  if (window.TFAShare && TFAShare.pageUrl) return TFAShare.pageUrl();
  return PAGE_URL + window.location.search;
}

function packNote(summary) {
  if (window.TFAShare && TFAShare.pack) return TFAShare.pack(summary, shareUrl());
  return summary + "\n" + shareUrl() + "\nTrueFix Auto — (719) 877-3191";
}

function hoodNote() {
  const info = fluidById(selectedId);
  if (!info) return "";
  const swatch = info.swatches.find((item) => item.id === selectedSwatch);
  const detail = swatch ? info.name + " — " + swatch.label + " (" + VERDICT_LABEL[swatch.verdict] + ")" : info.name;
  return packNote("TrueFix Fluid Check: " + detail + ".");
}

function puddleNote() {
  const leak = puddleColor && puddleSpot ? LEAKS[puddleColor + "|" + puddleSpot] : null;
  if (!leak) return "";
  return packNote("TrueFix Puddle Check: " + PUDDLE_COLOR_LABEL[puddleColor] + " puddle near " + PUDDLE_SPOT_LABEL[puddleSpot] + " — Likely " + leak.fluid + " (" + toneLabel(leak.tone) + ").");
}

function smellNote() {
  const smell = SMELLS[selectedSmell];
  if (!smell) return "";
  return packNote("TrueFix Smell Check: " + smell.label + " — " + smell.title + " (" + toneLabel(smell.tone) + ").");
}

function noteFor(kind) {
  if (kind === "puddle") return puddleNote();
  if (kind === "smell") return smellNote();
  return hoodNote();
}

function flashCopied(btn, label) {
  if (!btn) return;
  const original = btn.getAttribute("data-label") || btn.textContent;
  btn.setAttribute("data-label", original);
  btn.textContent = label || "Copied!";
  btn.classList.add("is-copied");
  window.setTimeout(() => {
    btn.textContent = original;
    btn.classList.remove("is-copied");
  }, 1600);
}

async function copyNote(text, btn, copiedLabel) {
  if (!text) return false;
  try {
    if (window.TFAShare && TFAShare.copyText) {
      await TFAShare.copyText(text);
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      if (!ok) throw new Error("copy");
    }
    flashCopied(btn, copiedLabel || "Copied!");
    const live = document.getElementById("fc-status");
    if (live) live.textContent = copiedLabel === "Copied to share!" ? "Copied to share!" : "Check note copied.";
    return true;
  } catch (err) {
    if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, btn);
    return false;
  }
}

async function shareNote(text, btn) {
  if (!text) return;
  if (navigator.share) {
    try {
      await navigator.share({ title: "TrueFix Fluid Check Guide", text: text, url: shareUrl() });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  await copyNote(text, btn, "Copied to share!");
}

function bindShare() {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyNote(noteFor(btn.getAttribute("data-copy")), btn));
  });
  document.querySelectorAll("[data-share]").forEach((btn) => {
    btn.addEventListener("click", () => shareNote(noteFor(btn.getAttribute("data-share")), btn));
  });
}

function renderSmell() {
  const box = document.getElementById("fc-smell-result");
  const smell = SMELLS[selectedSmell];
  if (!box) return;
  if (!smell) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const badge = document.getElementById("fc-smell-badge");
  const title = document.getElementById("fc-smell-title");
  const next = document.getElementById("fc-smell-next");
  if (badge) {
    badge.dataset.tone = smell.tone;
    badge.textContent = toneLabel(smell.tone);
  }
  if (title) title.textContent = smell.title;
  if (next) next.textContent = smell.next;
  const live = document.getElementById("fc-status");
  if (live) live.textContent = smell.title + ". " + toneLabel(smell.tone) + ". " + smell.next;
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
    badge.textContent = toneLabel(leak.tone);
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
  document.querySelectorAll("[data-smell]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSmell = btn.getAttribute("data-smell");
      document.querySelectorAll("[data-smell]").forEach((item) => item.classList.toggle("is-on", item === btn));
      renderSmell();
    });
  });
}

function buildPins() {
  const layer = document.getElementById("fc-pins");
  if (!layer) return;
  layer.innerHTML = "";
  FLUIDS.forEach((info) => {
    const pin = PINS[info.id];
    if (!pin) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fc-pin";
    btn.setAttribute("data-fluid", info.id);
    btn.setAttribute("data-side", pin.side);
    btn.setAttribute("aria-label", info.name);
    btn.setAttribute("aria-pressed", "false");
    btn.style.left = pin.x + "%";
    btn.style.top = pin.y + "%";
    btn.innerHTML = '<span class="fc-pin-dot" aria-hidden="true"></span><span class="fc-pin-label">' + (pin.label || info.name) + "</span>";
    btn.addEventListener("click", () => selectFluid(info.id, "pin"));
    layer.appendChild(btn);
  });
  pinsReady = true;
  const stage = document.getElementById("fc-stage");
  if (stage) stage.classList.add("is-ready");
}

function pinState() {
  return FLUIDS.map((info) => {
    const btn = document.querySelector('.fc-pin[data-fluid="' + info.id + '"]');
    const dot = btn ? btn.querySelector(".fc-pin-dot") : null;
    const label = btn ? btn.querySelector(".fc-pin-label") : null;
    const dotBox = dot ? dot.getBoundingClientRect() : null;
    const labelBox = label ? label.getBoundingClientRect() : null;
    return {
      id: info.id,
      x: dotBox ? dotBox.left + dotBox.width / 2 : 0,
      y: dotBox ? dotBox.top + dotBox.height / 2 : 0,
      label: labelBox ? { left: labelBox.left, top: labelBox.top, right: labelBox.right, bottom: labelBox.bottom } : null
    };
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
  bindShare();
  buildPins();
  setTab("hood");
  const startId = readFluidStart() || "oil";
  selectFluid(startId, "url");
  if (startId === "oil") selectSwatch("honey");
  window.addEventListener("hashchange", () => {
    const nextId = readFluidStart();
    if (nextId) selectFluid(nextId, "url");
  });

  window.__tfaFluids = {
    get ready() { return pinsReady; },
    get selected() { return selectedId; },
    get swatch() { return selectedSwatch; },
    get tab() { return activeTab; },
    get leak() { return puddleColor && puddleSpot ? LEAKS[puddleColor + "|" + puddleSpot] : null; },
    get smell() { return selectedSmell; },
    note: (kind) => noteFor(kind),
    select: (id) => selectFluid(id, "api"),
    pickSwatch: (id) => selectSwatch(id),
    showTab: (tab) => setTab(tab),
    getState() {
      return { ready: pinsReady, selected: selectedId, spots: pinState() };
    }
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startUi);
} else {
  startUi();
}

})();
