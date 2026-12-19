import * as THREE from "./vendor/three.module.min.js";

const LIGHTS = [
  {
    id: "cel",
    name: "Check engine light",
    color: "#F5B800",
    copy: "A steady check engine light means the engine computer stored a fault. Have it checked soon, and call us if the car shakes, loses power, or runs rough."
  },
  {
    id: "cel-flash",
    name: "Flashing check engine light",
    color: "#F5B800",
    copy: "A flashing check engine light can mean a serious misfire. Pull over when you can do it safely, and have the car towed."
  },
  {
    id: "oil",
    name: "Oil pressure light",
    color: "#ff3b30",
    copy: "This light means oil pressure is too low to protect the engine. Pull over when you can do it safely and turn the engine off."
  },
  {
    id: "battery",
    name: "Battery or charging light",
    color: "#ff3b30",
    copy: "This light means the charging system is not keeping the battery charged. Have it checked soon, and call us if the lights dim or the car stalls."
  },
  {
    id: "temp",
    name: "Engine temperature light",
    color: "#ff3b30",
    copy: "This light means the engine is running too hot. Pull over when you can do it safely, turn the engine off, and let it cool."
  },
  {
    id: "brake",
    name: "Brake system light",
    color: "#ff3b30",
    copy: "This light can mean the parking brake is on, or the brake system needs a check. If the pedal feels soft or the car is hard to stop, pull over when you can do it safely."
  },
  {
    id: "abs",
    name: "ABS light",
    color: "#F5B800",
    copy: "This light means the anti-lock brake system has a fault. Regular brakes usually still work, but the wheels can lock in a hard stop, so have it checked soon."
  },
  {
    id: "airbag",
    name: "Airbag light",
    color: "#ff3b30",
    copy: "This light means the airbag system found a fault. Some airbags may not deploy in a crash, so have it checked soon."
  },
  {
    id: "tire",
    name: "Tire pressure light",
    color: "#F5B800",
    copy: "This light means one or more tires may be low on air. Check the pressure when you can stop safely, and have a tire that keeps losing air checked."
  }
];

const LIGHT_LAYOUT = [
  { id: "cel", x: -1.52, y: -0.48 },
  { id: "cel-flash", x: -0.76, y: -0.48 },
  { id: "oil", x: 0, y: -0.48 },
  { id: "battery", x: 0.76, y: -0.48 },
  { id: "temp", x: 1.52, y: -0.48 },
  { id: "brake", x: -1.14, y: -0.92 },
  { id: "abs", x: -0.38, y: -0.92 },
  { id: "airbag", x: 0.38, y: -0.92 },
  { id: "tire", x: 1.14, y: -0.92 }
];

const canvas = document.getElementById("wl-canvas");
const stage = document.getElementById("wl-stage");
const resetBtn = document.getElementById("wl-reset");
const result = document.getElementById("wl-result");
const resultTitle = document.getElementById("wl-title");
const resultCopy = document.getElementById("wl-copy");
const hint = document.getElementById("wl-hint");
const live = document.getElementById("wl-status");
const fallback = document.getElementById("wl-fallback");
const chips = document.querySelectorAll("[data-light]");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function lightById(id) {
  return LIGHTS.find((item) => item.id === id);
}

function setChipState(id) {
  chips.forEach((chip) => {
    const on = chip.getAttribute("data-light") === id;
    chip.classList.toggle("is-on", on);
    chip.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function showCopy(id) {
  const info = lightById(id);
  setChipState(id || "");
  if (!info) {
    if (result) result.hidden = true;
    if (hint) hint.hidden = false;
    if (live) live.textContent = "";
    return;
  }
  if (hint) hint.hidden = false;
  if (result) result.hidden = false;
  if (resultTitle) resultTitle.textContent = info.name;
  if (resultCopy) resultCopy.textContent = info.copy;
  if (live) live.textContent = info.name + ". " + info.copy;
}

if (!canvas || !window.WebGLRenderingContext) {
  if (fallback) fallback.hidden = false;
  chips.forEach((chip) => {
    chip.addEventListener("click", () => showCopy(chip.getAttribute("data-light")));
  });
  if (resetBtn) {
    resetBtn.addEventListener("click", () => showCopy(""));
  }
} else {
  startScene();
}

function startScene() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x10151b, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x10151b, 8, 16);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  const cluster = new THREE.Group();
  scene.add(cluster);

  const hemi = new THREE.HemisphereLight(0xc9d2dc, 0x1a140c, 0.72);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff4dc, 1.35);
  key.position.set(-2.4, 3.4, 4.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9eb4c8, 0.45);
  fill.position.set(3.2, 1.2, 2.4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xf5b800, 0.28);
  rim.position.set(0.2, 2.6, -3.2);
  scene.add(rim);
  const glow = new THREE.PointLight(0xf5b800, 0.55, 8, 2);
  glow.position.set(0, 0.4, 2.2);
  scene.add(glow);

  const mats = {
    housing: new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.48, metalness: 0.38 }),
    hood: new THREE.MeshStandardMaterial({ color: 0x1c2025, roughness: 0.42, metalness: 0.46 }),
    face: new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.62, metalness: 0.18 }),
    tray: new THREE.MeshStandardMaterial({ color: 0x0d1014, roughness: 0.7, metalness: 0.12 }),
    bezel: new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.28, metalness: 0.82 }),
    well: new THREE.MeshStandardMaterial({ color: 0x0a0c0f, roughness: 0.55, metalness: 0.3 }),
    needle: new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.35, metalness: 0.4, emissive: 0x6a4e00, emissiveIntensity: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.12,
      transmission: 0.35,
      thickness: 0.2
    }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.22, metalness: 0.9 })
  };

  const housing = new THREE.Mesh(roundedBox(4.55, 2.42, 0.42, 0.22), mats.housing);
  housing.position.z = -0.08;
  cluster.add(housing);

  const hood = new THREE.Mesh(roundedBox(4.72, 0.38, 0.72, 0.16), mats.hood);
  hood.position.set(0, 1.22, 0.08);
  hood.rotation.x = -0.42;
  cluster.add(hood);

  const lip = new THREE.Mesh(roundedBox(4.62, 0.16, 0.5, 0.08), mats.hood);
  lip.position.set(0, -1.22, 0.1);
  cluster.add(lip);

  const face = new THREE.Mesh(roundedBox(4.22, 2.12, 0.08, 0.16), mats.face);
  face.position.z = 0.16;
  cluster.add(face);

  const tray = new THREE.Mesh(roundedBox(3.92, 0.92, 0.05, 0.1), mats.tray);
  tray.position.set(0, -0.7, 0.22);
  cluster.add(tray);

  const screen = makeCenterScreen();
  screen.position.set(0, 0.42, 0.26);
  cluster.add(screen);

  const leftGauge = makeGauge("MPH", 140, 0.62, 0.38);
  leftGauge.group.position.set(-1.48, 0.42, 0.22);
  cluster.add(leftGauge.group);

  const rightGauge = makeGauge("RPM", 8, 0.62, 0.22);
  rightGauge.group.position.set(1.48, 0.42, 0.22);
  cluster.add(rightGauge.group);

  const pickables = [];
  const lightNodes = {};

  LIGHT_LAYOUT.forEach((slot) => {
    const info = lightById(slot.id);
    const node = makeTellTale(info);
    node.group.position.set(slot.x, slot.y, 0.28);
    cluster.add(node.group);
    lightNodes[slot.id] = node;
    pickables.push(node.hit);
  });

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x0c1014, roughness: 0.92, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.55;
  scene.add(floor);

  const defaultView = {
    pos: new THREE.Vector3(0, 0.42, 5.15),
    look: new THREE.Vector3(0, 0.02, 0),
    rotX: 0.08,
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
  let flashOn = true;
  let ready = false;
  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function resize() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const compact = w < 720 || w / h < 0.95;
    camera.fov = compact ? 42 : 36;
    camera.updateProjectionMatrix();
    defaultView.pos.set(0, compact ? 0.16 : 0.38, compact ? 6.15 : 5.15);
    if (!selected && !dragging) {
      targetPos.copy(defaultView.pos);
      targetLook.copy(defaultView.look);
    }
  }

  function applyCamera() {
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function selectLight(id, fromUser) {
    const node = lightNodes[id];
    const info = lightById(id);
    if (!node || !info) return;
    selected = id;
    showCopy(id);
    Object.keys(lightNodes).forEach((key) => {
      const item = lightNodes[key];
      const on = key === id;
      item.glow.material.opacity = on ? 0.62 : 0.16;
      item.plate.material.opacity = 1;
      item.group.scale.setScalar(on ? 1.14 : 1);
    });
    screen.userData.setLabel(info.name);
    const world = new THREE.Vector3();
    node.group.getWorldPosition(world);
    const zoomZ = (camera.aspect < 1.15 || window.innerWidth < 720) ? 4.05 : 3.45;
    targetLook.set(world.x * 0.55, world.y + 0.12, world.z);
    targetPos.set(world.x * 0.28, world.y + 0.28, world.z + zoomZ);
    targetRotX = 0.04;
    targetRotY = THREE.MathUtils.clamp(-world.x * 0.05, -0.12, 0.12);
    animating = true;
  }

  function resetView() {
    selected = "";
    showCopy("");
    Object.keys(lightNodes).forEach((key) => {
      const item = lightNodes[key];
      item.glow.material.opacity = 0.22;
      item.plate.material.opacity = 1;
      item.group.scale.setScalar(1);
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

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    if (!hits.length) return "";
    return hits[0].object.userData.lightId || "";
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
    targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.0055, -0.55, 0.55);
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.0042, -0.28, 0.38);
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
      if (id) selectLight(id, true);
    }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  chips.forEach((chip) => {
    chip.addEventListener("click", () => selectLight(chip.getAttribute("data-light"), true));
  });
  if (resetBtn) resetBtn.addEventListener("click", resetView);

  window.addEventListener("resize", resize);
  resize();
  applyCamera();
  resetView();
  animating = false;
  camPos.copy(defaultView.pos);
  camLook.copy(defaultView.look);
  applyCamera();

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const flash = lightNodes["cel-flash"];
    if (flash) {
      flashOn = reduceMotion ? true : Math.sin(clock.elapsedTime * 8) > 0;
      flash.plate.material.opacity = 1;
      flash.glow.material.opacity = flashOn ? (selected === "cel-flash" ? 0.78 : 0.42) : 0.12;
      flash.group.scale.setScalar((selected === "cel-flash" ? 1.14 : 1) * (flashOn ? 1.04 : 0.98));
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
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      screen.userData.setLabel(selected ? lightById(selected).name : "Tap a light");
    });
  }
  requestAnimationFrame(tick);

  window.__tfaDash = {
    get ready() {
      return ready;
    },
    get selected() {
      return selected;
    },
    get animating() {
      return animating;
    },
    getState() {
      return {
        ready,
        selected,
        animating,
        camera: { x: camPos.x, y: camPos.y, z: camPos.z },
        look: { x: camLook.x, y: camLook.y, z: camLook.z },
        rotation: { x: cluster.rotation.x, y: cluster.rotation.y },
        lights: LIGHTS.map((item) => {
          const p = projectLight(item.id);
          return { id: item.id, x: p ? p.x : 0, y: p ? p.y : 0 };
        })
      };
    },
    select: (id) => selectLight(id, true),
    reset: resetView
  };
}

function roundedBox(width, height, depth, radius) {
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
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 8
  });
  geo.center();
  return geo;
}

function makeGauge(label, max, radius, needleT) {
  const group = new THREE.Group();
  const well = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.06, radius + 0.06, 0.08, 48), new THREE.MeshStandardMaterial({
    color: 0x0a0c0f,
    roughness: 0.55,
    metalness: 0.3
  }));
  well.rotation.x = Math.PI / 2;
  group.add(well);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.05, 0.035, 12, 48), new THREE.MeshStandardMaterial({
    color: 0xc9a227,
    roughness: 0.28,
    metalness: 0.82
  }));
  bezel.position.z = 0.05;
  group.add(bezel);

  const faceTex = new THREE.CanvasTexture(drawGaugeFace(label, max));
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 4;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.45, metalness: 0.12 })
  );
  face.position.z = 0.045;
  group.add(face);

  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.028, radius * 0.72, 0.02), new THREE.MeshStandardMaterial({
    color: 0xf5b800,
    roughness: 0.35,
    metalness: 0.4,
    emissive: 0x6a4e00,
    emissiveIntensity: 0.35
  }));
  needle.position.set(0, radius * 0.22, 0.07);
  const pivot = new THREE.Group();
  pivot.rotation.z = THREE.MathUtils.degToRad(-130 + needleT * 260);
  pivot.add(needle);
  group.add(pivot);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20), new THREE.MeshStandardMaterial({
    color: 0xb8bec6,
    roughness: 0.22,
    metalness: 0.9
  }));
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.08;
  group.add(hub);

  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.01, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.12
    })
  );
  glass.position.z = 0.09;
  group.add(glass);

  return { group };
}

function drawGaugeFace(label, max) {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#12161b";
  ctx.beginPath();
  ctx.arc(256, 256, 250, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(245,184,0,0.22)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 214, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();

  const steps = max === 8 ? 8 : 7;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = Math.PI * 0.75 + t * Math.PI * 1.5;
    const inner = i % 1 === 0 ? 168 : 184;
    ctx.strokeStyle = "#f4f1ea";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * inner, 256 + Math.sin(ang) * inner);
    ctx.lineTo(256 + Math.cos(ang) * 206, 256 + Math.sin(ang) * 206);
    ctx.stroke();
    const value = Math.round((max / steps) * i);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 36px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(value), 256 + Math.cos(ang) * 132, 256 + Math.sin(ang) * 132);
  }

  ctx.fillStyle = "#F5B800";
  ctx.font = "700 34px Barlow Condensed, Arial, sans-serif";
  ctx.fillText(label, 256, 338);
  return c;
}

function makeCenterScreen() {
  const group = new THREE.Group();
  const bezel = new THREE.Mesh(roundedBox(1.22, 0.74, 0.04, 0.08), new THREE.MeshStandardMaterial({
    color: 0x2c3138,
    roughness: 0.4,
    metalness: 0.5
  }));
  bezel.position.z = -0.03;
  group.add(bezel);
  const canvasEl = document.createElement("canvas");
  canvasEl.width = 512;
  canvasEl.height = 256;
  const tex = new THREE.CanvasTexture(canvasEl);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.58),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
  screen.position.z = 0.06;
  group.add(screen);

  function setLabel(text) {
    const ctx = canvasEl.getContext("2d");
    ctx.fillStyle = "#141a20";
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "#F5B800";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = "#F5B800";
    ctx.font = "700 36px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRUEFIX AUTO", 256, 86);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 44px Barlow Condensed, Arial, sans-serif";
    wrapCenter(ctx, text, 256, 164, 450, 46);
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
  const texCanvas = drawSymbol(info.id, info.color);
  const tex = new THREE.CanvasTexture(texCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const plate = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 32),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      toneMapped: false
    })
  );
  plate.material.emissiveIntensity = 0.55;
  plate.renderOrder = 2;
  group.add(plate);

  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 32),
    new THREE.MeshBasicMaterial({
      color: info.color,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      toneMapped: false
    })
  );
  glow.position.z = -0.012;
  glow.renderOrder = 1;
  group.add(glow);

  const hit = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 20),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData.lightId = info.id;
  group.add(hit);

  return { group, plate, glow, hit };
}

function drawSymbol(id, color) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#0b0e12";
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 12;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (id === "cel" || id === "cel-flash") drawEngine(ctx);
  else if (id === "oil") drawOil(ctx);
  else if (id === "battery") drawBattery(ctx);
  else if (id === "temp") drawTemp(ctx);
  else if (id === "brake") drawBrake(ctx);
  else if (id === "abs") drawAbs(ctx);
  else if (id === "airbag") drawAirbag(ctx);
  else if (id === "tire") drawTire(ctx);

  if (id === "cel-flash") {
    ctx.strokeStyle = "#fff4c2";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();
  }
  return c;
}

function drawEngine(ctx) {
  ctx.beginPath();
  ctx.moveTo(58, 118);
  ctx.lineTo(78, 118);
  ctx.lineTo(78, 96);
  ctx.lineTo(168, 96);
  ctx.lineTo(168, 112);
  ctx.lineTo(196, 112);
  ctx.lineTo(208, 128);
  ctx.lineTo(208, 164);
  ctx.lineTo(188, 164);
  ctx.lineTo(188, 180);
  ctx.lineTo(96, 180);
  ctx.lineTo(78, 164);
  ctx.lineTo(58, 164);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(48, 108);
  ctx.lineTo(48, 174);
  ctx.moveTo(118, 96);
  ctx.lineTo(118, 78);
  ctx.lineTo(150, 78);
  ctx.stroke();
}

function drawOil(ctx) {
  ctx.beginPath();
  ctx.moveTo(52, 112);
  ctx.lineTo(142, 112);
  ctx.lineTo(162, 92);
  ctx.lineTo(196, 92);
  ctx.lineTo(196, 112);
  ctx.lineTo(196, 164);
  ctx.lineTo(162, 164);
  ctx.lineTo(142, 150);
  ctx.lineTo(52, 150);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(84, 112);
  ctx.lineTo(84, 94);
  ctx.lineTo(122, 94);
  ctx.lineTo(122, 112);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(214, 128);
  ctx.quadraticCurveTo(230, 150, 214, 172);
  ctx.quadraticCurveTo(198, 150, 214, 128);
  ctx.stroke();
}

function drawBattery(ctx) {
  ctx.strokeRect(62, 92, 132, 84);
  ctx.fillRect(86, 76, 22, 16);
  ctx.fillRect(148, 76, 22, 16);
  ctx.beginPath();
  ctx.moveTo(92, 134);
  ctx.lineTo(116, 134);
  ctx.moveTo(104, 122);
  ctx.lineTo(104, 146);
  ctx.moveTo(142, 134);
  ctx.lineTo(166, 134);
  ctx.stroke();
}

function drawTemp(ctx) {
  ctx.beginPath();
  ctx.moveTo(118, 54);
  ctx.lineTo(118, 132);
  ctx.arc(128, 158, 26, Math.PI, 0, true);
  ctx.lineTo(138, 54);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 78);
  ctx.lineTo(128, 150);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 160, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(74, 198);
  ctx.quadraticCurveTo(94, 182, 114, 198);
  ctx.quadraticCurveTo(134, 214, 154, 198);
  ctx.quadraticCurveTo(174, 182, 194, 198);
  ctx.stroke();
}

function drawBrake(ctx) {
  ctx.beginPath();
  ctx.arc(128, 128, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 62, Math.PI * 0.7, Math.PI * 1.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 62, -Math.PI * 0.3, Math.PI * 0.3);
  ctx.stroke();
  ctx.font = "700 42px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 128, 130);
}

function drawAbs(ctx) {
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "800 52px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ABS", 128, 132);
}

function drawAirbag(ctx) {
  ctx.beginPath();
  ctx.arc(96, 86, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(96, 104);
  ctx.lineTo(96, 150);
  ctx.lineTo(78, 188);
  ctx.moveTo(96, 150);
  ctx.lineTo(118, 188);
  ctx.moveTo(96, 122);
  ctx.lineTo(132, 138);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(158, 128, 28, 0, Math.PI * 2);
  ctx.stroke();
}

function drawTire(ctx) {
  ctx.beginPath();
  ctx.arc(128, 132, 62, Math.PI * 0.15, Math.PI * 0.85, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(78, 168);
  ctx.lineTo(70, 196);
  ctx.moveTo(178, 168);
  ctx.lineTo(186, 196);
  ctx.stroke();
  ctx.font = "700 48px Barlow Condensed, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 128, 128);
}
