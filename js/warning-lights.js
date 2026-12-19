import * as THREE from "./vendor/three.module.min.js";

const TONES = {
  red: "#ff3b30",
  amber: "#ffb020",
  green: "#34c759",
  blue: "#4da3ff"
};

const LIGHTS = [
  { id: "cel", name: "Check engine light", tone: "amber", copy: "A steady check engine light means the engine computer stored a fault. Have it checked soon, and call us if the car shakes, loses power, or runs rough." },
  { id: "cel-flash", name: "Flashing check engine light", tone: "amber", copy: "A flashing check engine light can mean a serious misfire. Pull over when you can do it safely, and have the car towed." },
  { id: "oil", name: "Oil pressure light", tone: "red", copy: "This light means oil pressure is too low to protect the engine. Pull over when you can do it safely and turn the engine off." },
  { id: "battery", name: "Battery or charging light", tone: "red", copy: "This light means the charging system is not keeping the battery charged. Have it checked soon, and call us if the lights dim or the car stalls." },
  { id: "temp", name: "Engine temperature light", tone: "red", copy: "This light means the engine is running too hot. Pull over when you can do it safely, turn the engine off, and let it cool." },
  { id: "brake", name: "Brake system light", tone: "red", copy: "This light can mean the parking brake is on, or the brake system needs a check. If the pedal feels soft or the car is hard to stop, pull over when you can do it safely." },
  { id: "abs", name: "ABS light", tone: "amber", copy: "This light means the anti-lock brake system has a fault. Regular brakes usually still work, but the wheels can lock in a hard stop, so have it checked soon." },
  { id: "airbag", name: "Airbag light", tone: "red", copy: "This light means the airbag system found a fault. Some airbags may not deploy in a crash, so have it checked soon." },
  { id: "tire", name: "Tire pressure light", tone: "amber", copy: "This light means one or more tires may be low on air. Check the pressure when you can stop safely, and have a tire that keeps losing air checked." },
  { id: "esc", name: "Traction or stability light", tone: "amber", copy: "If this light flashes, the car is helping control a skid. If it stays on, the system may be off or need a check, so drive gently and have it looked at soon." },
  { id: "steer", name: "Power steering light", tone: "amber", copy: "This light means steering assist may be reduced, so the wheel can feel heavy. Have it checked soon, and call us if the car is hard to control." },
  { id: "fuel", name: "Low fuel light", tone: "amber", copy: "This light means the tank is low. Refuel when you can do it safely." },
  { id: "pads", name: "Brake pad wear light", tone: "amber", copy: "This light means the brake pads may be worn. Have the brakes checked soon." },
  { id: "trans", name: "Transmission temperature light", tone: "red", copy: "This light means the transmission is running too hot. Pull over when you can do it safely and let it cool." },
  { id: "glow", name: "Glow plug light", tone: "amber", copy: "On a diesel, this light means the glow plugs are warming the engine. Wait for it to go out before you start, and have it checked if it stays on or flashes while driving." },
  { id: "maint", name: "Maintenance light", tone: "amber", copy: "This light means a scheduled service may be due. Book a visit when you can." },
  { id: "belt", name: "Seat belt light", tone: "red", copy: "This light means a seat belt is not fastened. Buckle up before you drive." },
  { id: "door", name: "Door open light", tone: "red", copy: "This light means a door, hood, or trunk may be open. Stop when you can do it safely and close it." },
  { id: "washer", name: "Washer fluid light", tone: "amber", copy: "This light means washer fluid is low. Refill it when you can." },
  { id: "bulb", name: "Bulb out light", tone: "amber", copy: "This light means an exterior bulb may be out. Have it checked soon so other drivers can see you." },
  { id: "highbeam", name: "High beam light", tone: "blue", copy: "This light means the high beams are on. Dim them for oncoming traffic." },
  { id: "lamps", name: "Headlights on light", tone: "green", copy: "This light means the headlights or parking lights are on. Turn them off when you park if the car does not do that for you." },
  { id: "cruise", name: "Cruise control light", tone: "green", copy: "This light means cruise control is on or ready. Turn it off if you do not want the car to hold speed." }
];

const canvas = document.getElementById("wl-canvas");
const stage = document.getElementById("wl-stage");
const resetBtn = document.getElementById("wl-reset");
const result = document.getElementById("wl-result");
const resultTitle = document.getElementById("wl-title");
const resultCopy = document.getElementById("wl-copy");
const live = document.getElementById("wl-status");
const fallback = document.getElementById("wl-fallback");
const cardGrid = document.getElementById("wl-cards");
const searchInput = document.getElementById("wl-search");
const filterButtons = document.querySelectorAll("[data-filter]");
const countEl = document.getElementById("wl-count");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const iconCache = {};

function lightById(id) {
  return LIGHTS.find((item) => item.id === id);
}

function firstSentence(text) {
  const cut = text.indexOf(". ");
  return cut === -1 ? text : text.slice(0, cut + 1);
}

function iconUrl(id) {
  if (!iconCache[id]) iconCache[id] = drawSymbol(lightById(id)).toDataURL("image/png");
  return iconCache[id];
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
  if (!info) {
    if (result) result.hidden = true;
    if (live) live.textContent = "";
    return;
  }
  if (result) result.hidden = false;
  if (resultTitle) resultTitle.textContent = info.name;
  if (resultCopy) resultCopy.textContent = info.copy;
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
    btn.innerHTML = '<img alt="" src="' + iconUrl(info.id) + '"><span class="wl-card-name"></span><span class="wl-card-copy"></span>';
    btn.querySelector(".wl-card-name").textContent = info.name;
    btn.querySelector(".wl-card-copy").textContent = firstSentence(info.copy);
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
    const hay = (info.name + " " + info.copy).toLowerCase();
    const okTone = tone === "all" || info.tone === tone;
    const okText = !q || hay.indexOf(q) !== -1;
    const show = okTone && okText;
    card.hidden = !show;
    if (show) shown += 1;
  });
  if (countEl) countEl.textContent = shown + " lights";
}

buildCards();
if (searchInput) searchInput.addEventListener("input", applyFilters);
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.toggle("is-on", item === btn));
    applyFilters();
  });
});

if (!canvas || !window.WebGLRenderingContext) {
  if (fallback) fallback.hidden = false;
  document.querySelectorAll(".wl-card").forEach((card) => {
    card.addEventListener("click", () => showCopy(card.getAttribute("data-light")));
  });
  if (resetBtn) resetBtn.addEventListener("click", () => showCopy(""));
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

  const housingMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.28, metalness: 0.62 });
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x10141b, roughness: 0.38, metalness: 0.48 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x070b11, roughness: 0.48, metalness: 0.28 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x05080d, roughness: 0.55, metalness: 0.22 });
  const housing = new THREE.Mesh(curvedHousing(5.85, 3.28, 0.62, 0.34), housingMat);
  housing.castShadow = true;
  housing.receiveShadow = true;
  housing.position.z = -0.16;
  cluster.add(housing);

  const hood = new THREE.Mesh(curvedHousing(6.12, 0.5, 0.92, 0.2), hoodMat);
  hood.position.set(0, 1.64, 0.18);
  hood.rotation.x = -0.58;
  hood.castShadow = true;
  cluster.add(hood);

  const lip = new THREE.Mesh(curvedHousing(5.95, 0.22, 0.62, 0.12), hoodMat);
  lip.position.set(0, -1.62, 0.12);
  cluster.add(lip);

  const face = new THREE.Mesh(curvedHousing(5.38, 2.88, 0.1, 0.22), faceMat);
  face.position.z = 0.2;
  face.receiveShadow = true;
  cluster.add(face);

  const tray = new THREE.Mesh(curvedHousing(5.12, 1.22, 0.06, 0.14), trayMat);
  tray.position.set(0, -0.8, 0.28);
  cluster.add(tray);

  const screen = makeCenterScreen();
  screen.position.set(0, 0.52, 0.3);
  cluster.add(screen);

  const leftGauge = makeGauge({ label: "MPH", max: 140, major: 20, redFrom: null, needleT: 0.42 });
  leftGauge.position.set(-1.72, 0.52, 0.28);
  cluster.add(leftGauge);

  const rightGauge = makeGauge({ label: "RPM", max: 8, major: 1, redFrom: 6, needleT: 0.28, suffix: "x1000" });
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
      item.glow.material.opacity = on ? 0.95 : 0.42;
      item.group.scale.setScalar(on ? 1.16 : 1);
    });
    screen.userData.setLabel(info.name);
    aimAtLight(id, true);
    if (stage.clientWidth < 720 && result) {
      window.setTimeout(() => {
        result.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      }, reduceMotion ? 0 : 280);
    }
  }

  function resetView() {
    selected = "";
    showCopy("");
    Object.keys(lightNodes).forEach((key) => {
      lightNodes[key].glow.material.opacity = 0.55;
      lightNodes[key].group.scale.setScalar(1);
    });
    screen.userData.setLabel("Tap a light");
    targetPos.copy(defaultView.pos);
    targetLook.copy(defaultView.look);
    targetRotX = defaultView.rotX;
    targetRotY = defaultView.rotY;
    animating = true;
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
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > 7) dragMoved = true;
    if (!dragMoved) return;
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
  resetView();
  animating = false;
  camPos.copy(defaultView.pos);
  camLook.copy(defaultView.look);
  applyCamera();

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const flash = lightNodes["cel-flash"];
    if (flash) {
      const on = reduceMotion ? true : Math.sin(clock.elapsedTime * 8) > 0;
      flash.glow.material.opacity = on ? (selected === "cel-flash" ? 1 : 0.7) : 0.16;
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
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3,
    curveSegments: 10
  });
  geo.center();
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - 0.062 * px * px - 0.012 * py * py);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeGauge(opts) {
  const group = new THREE.Group();
  const radius = 0.82;

  const well = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.14, radius + 0.16, 0.16, 72),
    new THREE.MeshStandardMaterial({ color: 0x05070b, roughness: 0.42, metalness: 0.45 })
  );
  well.rotation.x = Math.PI / 2;
  well.castShadow = true;
  group.add(well);

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.1, 0.022, 18, 96),
    new THREE.MeshStandardMaterial({
      color: 0x8eb6e8,
      emissive: 0x2f78d8,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.72
    })
  );
  bezel.position.z = 0.12;
  group.add(bezel);

  const backGlow = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.055, 0.046, 18, 96),
    new THREE.MeshStandardMaterial({
      color: 0x163868,
      emissive: 0x3d8cff,
      emissiveIntensity: 1.7,
      roughness: 0.22,
      metalness: 0.18
    })
  );
  backGlow.position.z = 0.1;
  group.add(backGlow);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.012, 0.024, 18, 96),
    new THREE.MeshStandardMaterial({
      color: 0xb7d6ff,
      emissive: 0x5aafff,
      emissiveIntensity: 1.15,
      roughness: 0.14,
      metalness: 0.48
    })
  );
  ring.position.z = 0.13;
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
  pivot.rotation.z = THREE.MathUtils.degToRad(-128 + opts.needleT * 256);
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

  const lamp = new THREE.PointLight(0x4aa0ff, 0.85, 2.4, 2);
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

  function setLabel(text) {
    const ctx = canvasEl.getContext("2d");
    ctx.fillStyle = "#071018";
    ctx.fillRect(0, 0, 512, 288);
    ctx.strokeStyle = "#4aa0ff";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 264);
    ctx.fillStyle = "#F5B800";
    ctx.font = "700 34px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRUEFIX AUTO", 256, 92);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 40px Barlow Condensed, Arial, sans-serif";
    wrapCenter(ctx, text, 256, 176, 450, 44);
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
  const tex = new THREE.CanvasTexture(drawSymbol(info));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.36),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })
  );
  plate.renderOrder = 2;
  group.add(plate);

  const glowTex = new THREE.CanvasTexture(drawGlow(TONES[info.tone]));
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    })
  );
  glow.position.z = -0.014;
  glow.renderOrder = 1;
  group.add(glow);

  const hit = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData.lightId = info.id;
  group.add(hit);
  return { group, plate, glow, hit };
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

function drawSymbol(info) {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const color = TONES[info.tone];
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.scale(2, 2);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 11;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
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
    ctx.lineWidth = 16;
    ctx.shadowColor = "#ffe08a";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(256, 256, 228, 0, Math.PI * 2);
    ctx.stroke();
  }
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
  ctx.arc(128, 128, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 68, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 68, -Math.PI * 0.28, Math.PI * 0.28);
  ctx.stroke();
  ctx.font = label === "ABS" ? "800 48px Barlow Condensed, Arial, sans-serif" : "800 52px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 132);
}

function drawAirbag(ctx) {
  ctx.beginPath();
  ctx.arc(92, 78, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(92, 98);
  ctx.lineTo(92, 150);
  ctx.lineTo(70, 196);
  ctx.moveTo(92, 150);
  ctx.lineTo(118, 196);
  ctx.moveTo(92, 120);
  ctx.lineTo(132, 138);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(168, 128, 32, 0, Math.PI * 2);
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
