import * as THREE from "./vendor/three.module.min.js";

export const TOOLS = [
  {
    id: "code-lookup",
    label: "Code Lookup",
    href: "code-lookup.html",
    soon: true
  },
  {
    id: "warning-lights",
    label: "Warning Lights",
    href: "warning-lights.html",
    soon: false
  },
  {
    id: "sample-inspection",
    label: "Sample Inspection",
    href: "sample-inspection.html",
    soon: true
  },
  {
    id: "maintenance-schedule",
    label: "Maintenance Schedule",
    href: "maintenance-schedule-colorado-springs.html",
    soon: false
  },
  {
    id: "whats-due",
    label: "What's Due",
    href: "whats-due.html",
    soon: true
  },
  {
    id: "recall-checker",
    label: "Recall Checker",
    href: "recall-checker.html",
    soon: true
  },
  {
    id: "safe-to-drive",
    label: "Safe to Drive",
    href: "is-it-safe-to-drive.html",
    soon: false
  }
];

const GREEN = 0x3aa336;
const GREEN_DEEP = 0x2f8a2c;
const BLACK = 0x141414;
const STEEL = 0xc5c9ce;
const PEG = 0xb7bcc2;

function canvasTexture(draw, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function badgeTexture(text) {
  return canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    roundRect(ctx, 4, 4, w - 8, h - 8, 10);
    ctx.fillStyle = "#f4f4f4";
    ctx.fill();
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#111";
    ctx.font = "700 42px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 2);
  }, 512, 128);
}

function labelTexture(text) {
  return canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    roundRect(ctx, 6, 10, w - 12, h - 20, 12);
    ctx.fillStyle = "#f7f7f7";
    ctx.fill();
    ctx.strokeStyle = "#d0d0d0";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#111";
    ctx.font = "700 36px Barlow, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines = text.split("\n");
    lines.forEach((line, i) => {
      ctx.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 38);
    });
  }, 512, text.indexOf("\n") >= 0 ? 160 : 112);
}

function pegboardTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#c5c9ce";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#8d939a";
    const step = 28;
    for (let y = 18; y < h; y += step) {
      for (let x = 18; x < w; x += step) {
        ctx.beginPath();
        ctx.ellipse(x, y, 3.2, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const glow = ctx.createLinearGradient(0, 0, 0, 90);
    glow.addColorStop(0, "rgba(255,255,255,0.55)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, 90);
  }, 1024, 512);
}

function scannerScreen() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#0b3d91";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d6e8ff";
    ctx.font = "700 28px Barlow, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Read Codes", w / 2, 48);
    ctx.fillText("Live Data", w / 2, 92);
    ctx.strokeStyle = "#9ec4ff";
    ctx.strokeRect(18, 18, w - 36, h - 36);
  }, 256, 160);
}

function clusterTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#0a0d12";
    ctx.fillRect(0, 0, w, h);
    function gauge(cx, cy, r, label) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#11161d";
      ctx.fill();
      ctx.strokeStyle = "#d8dde4";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = "#f2f2f2";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
        ctx.lineTo(cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22));
        ctx.stroke();
      }
      ctx.strokeStyle = "#f5f5f5";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * 0.45, cy - r * 0.2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "700 22px Barlow Condensed, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, cx, cy + 28);
    }
    gauge(150, 150, 108, "MPH");
    gauge(490, 150, 108, "RPM");
    ctx.fillStyle = "#ffb020";
    ctx.beginPath();
    ctx.arc(300, 78, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff3b30";
    ctx.beginPath();
    ctx.arc(340, 78, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#34c759";
    ctx.font = "700 20px Barlow, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRUEFIX", 320, 250);
  }, 640, 300);
}

function tabletTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#10151c";
    ctx.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 6;
    const colors = ["#1f7a32", "#3aa336", "#c6d62e", "#f0c020", "#e07020", "#d03020"];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        ctx.fillStyle = colors[(x + y * 2) % colors.length];
        ctx.fillRect(24 + x * 48, 36 + y * 40, 44, 36);
      }
    }
    ctx.fillStyle = "#fff";
    ctx.font = "700 22px Barlow, Arial, sans-serif";
    ctx.fillText("INSPECTION", 28, 26);
  }, 420, 300);
}

function clipboardTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#f4efe4";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#111";
    ctx.font = "700 28px Barlow Condensed, Arial, sans-serif";
    ctx.fillText("TRUEFIX", 24, 40);
    ctx.strokeStyle = "#888";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(24, 70 + i * 28);
      ctx.lineTo(w - 24, 70 + i * 28);
      ctx.stroke();
    }
    ctx.fillStyle = "#3F7A32";
    ctx.fillRect(24, 78, 18, 18);
    ctx.fillRect(24, 134, 18, 18);
    ctx.fillRect(24, 190, 18, 18);
  }, 320, 420);
}

function gaugeTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#f3f3f3";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 0.75 + (i / 12) * Math.PI * 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(a) * 92, h / 2 + Math.sin(a) * 92);
      ctx.lineTo(w / 2 + Math.cos(a) * 112, h / 2 + Math.sin(a) * 112);
      ctx.stroke();
    }
    ctx.fillStyle = "#111";
    ctx.font = "700 28px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MILES", w / 2, h / 2 + 36);
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2, h / 2);
    ctx.lineTo(w / 2 + 70, h / 2 - 40);
    ctx.stroke();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 8, 0, Math.PI * 2);
    ctx.fill();
  }, 256, 256);
}

function recallTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#111";
    ctx.font = "800 42px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RECALL", w / 2, 58);
    ctx.font = "600 20px Barlow, Arial, sans-serif";
    ctx.fillText("Check your vehicle", w / 2, 92);
    ctx.textAlign = "left";
    ctx.font = "400 18px Barlow, Arial, sans-serif";
    ["Look up open recalls", "See if parts are covered", "Ask the shop to confirm"].forEach((line, i) => {
      ctx.fillText((i + 1) + ". " + line, 28, 140 + i * 36);
    });
    ctx.beginPath();
    ctx.arc(w / 2, 300, 28, 0, Math.PI * 2);
    ctx.fillStyle = "#111";
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "800 28px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", w / 2, 310);
  }, 320, 420);
}

function keyTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#2a2a2a";
    roundRect(ctx, 18, 18, w - 36, h - 36, 28);
    ctx.fill();
    ctx.fillStyle = "#d0d0d0";
    ctx.beginPath();
    ctx.arc(w / 2, 70, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w / 2 - 10, 92, 20, 18);
    ctx.fillStyle = "#609848";
    ctx.font = "700 22px Barlow Condensed, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRUEFIX", w / 2, 160);
  }, 160, 220);
}

function makeMat(color, extras) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color,
    roughness: 0.48,
    metalness: 0.12
  }, extras || {}));
}

function box(w, h, d, mat, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  return mesh;
}

function addHandle(parent, x, y, z, width) {
  const handle = box(width, 0.035, 0.03, makeMat(0x1b1b1b, { metalness: 0.55, roughness: 0.32 }), x, y, z);
  parent.add(handle);
}

function makeCaster(x, z) {
  const group = new THREE.Group();
  const rubber = makeMat(0x1a1a1a, { roughness: 0.7, metalness: 0.05 });
  const metal = makeMat(0x8a9096, { roughness: 0.35, metalness: 0.7 });
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16), rubber);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.y = 0.11;
  group.add(wheel);
  const fork = box(0.04, 0.12, 0.08, metal, 0, 0.2, 0);
  group.add(fork);
  const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), metal);
  spring.position.y = 0.28;
  group.add(spring);
  group.position.set(x, 0, z);
  return group;
}

function makeScanner() {
  const g = new THREE.Group();
  g.add(box(0.22, 0.4, 0.07, makeMat(0x1c1c1c, { roughness: 0.42 }), 0, 0.24, 0));
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.1),
    new THREE.MeshBasicMaterial({ map: scannerScreen() })
  );
  screen.position.set(0, 0.33, 0.037);
  g.add(screen);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      g.add(box(0.038, 0.028, 0.01, makeMat(0x2c2c2c), -0.05 + c * 0.05, 0.22 - r * 0.04, 0.04));
    }
  }
  const cable = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.01, 6, 12, Math.PI),
    makeMat(0x222222)
  );
  cable.position.set(-0.03, 0.46, -0.02);
  cable.rotation.x = Math.PI / 2;
  g.add(cable);
  return g;
}

function makeCluster() {
  const g = new THREE.Group();
  g.add(box(0.62, 0.34, 0.08, makeMat(0x1a1f27, { roughness: 0.4, metalness: 0.25 }), 0, 0.22, 0));
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.28),
    new THREE.MeshBasicMaterial({ map: clusterTexture() })
  );
  face.position.set(0, 0.22, 0.042);
  g.add(face);
  return g;
}

function makeTablet() {
  const g = new THREE.Group();
  g.add(box(0.46, 0.34, 0.045, makeMat(0x2a2e33, { roughness: 0.5 }), 0, 0.2, 0));
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.26),
    new THREE.MeshBasicMaterial({ map: tabletTexture() })
  );
  screen.position.set(0, 0.2, 0.024);
  g.add(screen);
  return g;
}

function makeClipboard() {
  const g = new THREE.Group();
  g.add(box(0.3, 0.42, 0.022, makeMat(0xb08958, { roughness: 0.62 }), 0, 0.24, 0));
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.25, 0.34),
    new THREE.MeshBasicMaterial({ map: clipboardTexture() })
  );
  paper.position.set(0, 0.22, 0.013);
  g.add(paper);
  g.add(box(0.12, 0.04, 0.026, makeMat(0x888888, { metalness: 0.6, roughness: 0.3 }), 0, 0.44, 0.01));
  return g;
}

function makeGauge() {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24),
    makeMat(0x222222, { metalness: 0.45, roughness: 0.35 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.2;
  g.add(rim);
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.14, 24),
    new THREE.MeshBasicMaterial({ map: gaugeTexture() })
  );
  face.position.set(0, 0.2, 0.027);
  g.add(face);
  g.add(box(0.06, 0.05, 0.06, makeMat(0x333333), 0, 0.03, 0));
  return g;
}

function makeRecall() {
  const g = new THREE.Group();
  g.add(box(0.28, 0.4, 0.012, makeMat(0xf2f2f2, { roughness: 0.8 }), 0, 0.24, -0.006));
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.38),
    new THREE.MeshBasicMaterial({ map: recallTexture(), side: THREE.DoubleSide })
  );
  paper.position.set(0, 0.24, 0.002);
  g.add(paper);
  return g;
}

function makeKey() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.22, 0.035),
    new THREE.MeshStandardMaterial({ map: keyTexture(), roughness: 0.45, metalness: 0.1 })
  );
  body.position.y = 0.16;
  g.add(body);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.007, 8, 16),
    makeMat(0xb0b4b8, { metalness: 0.7, roughness: 0.28 })
  );
  ring.position.set(0, 0.29, 0);
  g.add(ring);
  return g;
}

function makeLabel(text) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(text.indexOf("\n") >= 0 ? 0.36 : 0.34, text.indexOf("\n") >= 0 ? 0.12 : 0.09),
    new THREE.MeshBasicMaterial({ map: labelTexture(text), transparent: true })
  );
  return mesh;
}

function addDrawer(chest, greenDeep, black, x, y, w, h, z) {
  chest.add(box(w, h, 0.045, greenDeep, x, y, z));
  addHandle(chest, x, y + h * 0.28, z + 0.03, Math.min(0.42, w * 0.38));
}

function buildChest() {
  const chest = new THREE.Group();
  const green = makeMat(GREEN, { roughness: 0.38, metalness: 0.18 });
  const greenDeep = makeMat(GREEN_DEEP, { roughness: 0.4, metalness: 0.16 });
  const black = makeMat(BLACK, { roughness: 0.42, metalness: 0.28 });
  const steel = makeMat(STEEL, { roughness: 0.28, metalness: 0.82 });
  const peg = new THREE.MeshStandardMaterial({ map: pegboardTexture(), roughness: 0.55, metalness: 0.35 });

  const width = 4.15;
  const depth = 1.02;
  const bodyBottom = 0.24;
  const bodyTop = 1.34;
  const bodyH = bodyTop - bodyBottom;
  const bodyY = (bodyTop + bodyBottom) / 2;
  const frontZ = depth / 2 + 0.012;

  chest.add(box(width, bodyH, depth, black, 0, bodyY, 0));
  chest.add(box(0.1, bodyH + 0.02, depth + 0.04, black, -width / 2 + 0.03, bodyY, 0));
  chest.add(box(0.1, bodyH + 0.02, depth + 0.04, black, width / 2 - 0.03, bodyY, 0));

  const innerW = width - 0.22;
  const leftW = 1.08;
  const rightW = innerW - leftW - 0.04;
  const leftX = -width / 2 + 0.12 + leftW / 2;
  const rightX = width / 2 - 0.12 - rightW / 2;
  const rows = [
    { y: 1.24, h: 0.14, split: "top" },
    { y: 1.07, h: 0.12, split: false },
    { y: 0.93, h: 0.1, split: false },
    { y: 0.81, h: 0.1, split: false },
    { y: 0.69, h: 0.1, split: false },
    { y: 0.54, h: 0.16, split: true },
    { y: 0.35, h: 0.18, split: true }
  ];
  rows.forEach((row) => {
    if (row.split === "top") {
      addDrawer(chest, greenDeep, black, leftX, row.y, leftW, row.h, frontZ);
      addDrawer(chest, greenDeep, black, rightX, row.y, rightW, row.h, frontZ);
    } else if (row.split) {
      addDrawer(chest, greenDeep, black, leftX, row.y, leftW, row.h, frontZ);
      addDrawer(chest, greenDeep, black, rightX, row.y, rightW, row.h, frontZ);
    } else {
      addDrawer(chest, greenDeep, black, 0, row.y, innerW, row.h, frontZ);
    }
  });

  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.1),
    new THREE.MeshBasicMaterial({ map: badgeTexture("TrueFix Auto"), transparent: true })
  );
  badge.position.set(leftX, 1.24, frontZ + 0.03);
  chest.add(badge);
  chest.add(box(0.07, 0.07, 0.03, makeMat(0xb0b4b8, { metalness: 0.7 }), rightX + 0.55, 1.24, frontZ + 0.03));
  chest.add(box(0.14, 0.045, 0.02, makeMat(0x111111), rightX + 0.78, 1.24, frontZ + 0.03));

  const topY = 1.38;
  chest.add(box(width + 0.06, 0.05, depth + 0.06, steel, 0, topY, 0.01));

  const hutchH = 1.02;
  const hutchY = topY + hutchH / 2 + 0.025;
  chest.add(box(0.1, hutchH, depth, green, -width / 2 + 0.03, hutchY, 0));
  chest.add(box(0.1, hutchH, depth, green, width / 2 - 0.03, hutchY, 0));
  chest.add(box(width, 0.08, depth, green, 0, topY + hutchH + 0.04, 0));
  chest.add(box(width - 0.12, hutchH - 0.04, 0.04, peg, 0, hutchY, -depth / 2 + 0.04));
  chest.add(box(width - 0.2, 0.025, 0.04, new THREE.MeshStandardMaterial({
    color: 0xf4f7ff,
    emissive: 0xdde7ff,
    emissiveIntensity: 0.95,
    roughness: 0.3
  }), 0, topY + hutchH - 0.03, -depth / 2 + 0.12));

  const lidBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.1),
    new THREE.MeshBasicMaterial({ map: badgeTexture("TrueFix Auto"), transparent: true })
  );
  lidBadge.position.set(-1.45, topY + hutchH + 0.04, depth / 2 + 0.01);
  chest.add(lidBadge);

  chest.add(makeCaster(-1.62, 0.32));
  chest.add(makeCaster(1.62, 0.32));
  chest.add(makeCaster(-1.62, -0.32));
  chest.add(makeCaster(1.62, -0.32));

  const makers = [makeScanner, makeCluster, makeTablet, makeClipboard, makeGauge, makeRecall, makeKey];
  const xs = [-1.68, -1.12, -0.52, 0.08, 0.58, 1.08, 1.58];
  const tools = [];
  TOOLS.forEach((tool, i) => {
    const group = makers[i]();
    group.position.set(xs[i], topY + 0.025, 0.12);
    group.userData.toolId = tool.id;
    group.traverse((child) => {
      child.userData.toolId = tool.id;
    });
    chest.add(group);
    const plaque = makeLabel(tool.label === "Maintenance Schedule" ? "Maintenance\nSchedule" : tool.label === "Recall Checker" ? "Recall\nChecker" : tool.label === "Safe to Drive" ? "Safe to\nDrive" : tool.label);
    plaque.position.set(xs[i], topY + 0.055, 0.46);
    plaque.userData.toolId = tool.id;
    chest.add(plaque);
    tools.push({ tool, group, plaque });
  });

  return { chest, tools, topY };
}

function fitCamera(camera, chest, stage) {
  const box3 = new THREE.Box3().setFromObject(chest);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box3.getSize(size);
  box3.getCenter(center);
  const compact = stage.clientWidth < 720;
  camera.fov = compact ? 32 : 26;
  camera.aspect = Math.max(1, stage.clientWidth) / Math.max(1, stage.clientHeight);
  camera.updateProjectionMatrix();
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  const pad = compact ? 0.54 : 0.62;
  const distH = (size.x * pad) / Math.tan(hFov / 2);
  const distV = (size.y * pad) / Math.tan(vFov / 2);
  const dist = Math.max(distH, distV) + (compact ? 0.22 : 0.42);
  // Front-facing, eye level with the hutch and worktop.
  const lookY = compact ? 1.18 : 1.22;
  camera.position.set(0, lookY, dist);
  camera.lookAt(0, lookY, 0.02);
  return { dist, lookY };
}

export async function mountToolbox(options) {
  const canvas = options.canvas;
  const stage = options.stage;
  const mode = options.mode || "hub";
  const hitLayer = options.hitLayer;
  const fallback = options.fallback;
  if (!canvas || !stage || !window.WebGLRenderingContext) {
    if (fallback) fallback.hidden = false;
    return null;
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: window.innerWidth >= 720,
    alpha: false,
    powerPreference: "low-power"
  });
  renderer.setClearColor(0x0b0e13, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e13);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);

  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x1a1f18, 0.92));
  const key = new THREE.DirectionalLight(0xfff6ea, 1.35);
  key.position.set(-1.4, 3.2, 4.4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0.45);
  fill.position.set(2.6, 1.8, 2.8);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.35);
  rim.position.set(0, 2.4, -2.6);
  scene.add(rim);
  const hutchLight = new THREE.PointLight(0xf2f6ff, 0.55, 3.4, 1.8);
  hutchLight.position.set(0, 2.05, 0.05);
  scene.add(hutchLight);

  const built = buildChest();
  scene.add(built.chest);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.001;
  scene.add(floor);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pickables = [];
  built.tools.forEach((entry) => {
    entry.group.traverse((child) => {
      if (child.isMesh) pickables.push(child);
    });
    pickables.push(entry.plaque);
  });

  let hoverId = "";
  let ready = false;
  let frame = 0;
  let running = false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function toolById(id) {
    return TOOLS.find((item) => item.id === id);
  }

  function destination(id) {
    if (mode === "home") return "/toolbox.html";
    const tool = toolById(id);
    return tool ? tool.href : "/toolbox.html";
  }

  function setHover(id) {
    if (hoverId === id) return;
    hoverId = id;
    built.tools.forEach((entry) => {
      const on = entry.tool.id === id;
      entry.group.position.y = built.topY + 0.03 + (on && !reduceMotion ? 0.03 : 0);
      entry.plaque.scale.setScalar(on ? 1.06 : 1);
    });
    canvas.style.cursor = id ? "pointer" : "default";
    if (hitLayer) {
      hitLayer.querySelectorAll("[data-tool]").forEach((btn) => {
        btn.classList.toggle("is-hot", btn.getAttribute("data-tool") === id);
      });
    }
    requestDraw();
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    if (!hits.length) return "";
    let node = hits[0].object;
    while (node && !node.userData.toolId) node = node.parent;
    return node && node.userData.toolId ? node.userData.toolId : "";
  }

  function placeHits() {
    if (!hitLayer) return;
    const rect = canvas.getBoundingClientRect();
    built.tools.forEach((entry) => {
      const btn = hitLayer.querySelector('[data-tool="' + entry.tool.id + '"]');
      if (!btn) return;
      const box3 = new THREE.Box3().setFromObject(entry.group);
      const pts = [
        new THREE.Vector3(box3.min.x, box3.min.y, box3.max.z),
        new THREE.Vector3(box3.max.x, box3.max.y, box3.max.z)
      ];
      pts.forEach((p) => p.project(camera));
      const left = ((pts[0].x + 1) / 2) * rect.width;
      const right = ((pts[1].x + 1) / 2) * rect.width;
      const top = ((-pts[1].y + 1) / 2) * rect.height;
      const bottom = ((-pts[0].y + 1) / 2) * rect.height;
      const pad = 8;
      btn.style.left = Math.min(left, right) - pad + "px";
      btn.style.top = Math.min(top, bottom) - pad + "px";
      btn.style.width = Math.max(44, Math.abs(right - left) + pad * 2) + "px";
      btn.style.height = Math.max(44, Math.abs(bottom - top) + pad * 2) + "px";
    });
  }

  function resize() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    const mobile = w < 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.6));
    renderer.setSize(w, h, false);
    fitCamera(camera, built.chest, stage);
    placeHits();
    requestDraw();
  }

  function draw() {
    running = false;
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      stage.classList.add("is-ready");
      if (typeof options.onReady === "function") options.onReady();
    }
  }

  function requestDraw() {
    if (running) return;
    running = true;
    frame = window.requestAnimationFrame(draw);
  }

  canvas.addEventListener("pointermove", (event) => {
    setHover(pick(event));
  });
  canvas.addEventListener("pointerleave", () => setHover(""));
  canvas.addEventListener("click", (event) => {
    const id = pick(event);
    if (mode === "home") {
      window.location.href = "/toolbox.html";
      return;
    }
    if (id) window.location.href = destination(id);
  });

  if (hitLayer) {
    TOOLS.forEach((tool) => {
      const btn = document.createElement("a");
      btn.className = "tb-hit";
      btn.href = mode === "home" ? "/toolbox.html" : tool.href;
      btn.setAttribute("data-tool", tool.id);
      btn.setAttribute("aria-label", tool.label);
      hitLayer.appendChild(btn);
    });
  }

  window.addEventListener("resize", resize);
  resize();
  requestDraw();

  const api = {
    get ready() { return ready; },
    tools: TOOLS,
    destroy() {
      window.cancelAnimationFrame(frame);
      renderer.dispose();
    }
  };
  window.__tfaToolbox = api;
  return api;
}

function bootFromDom() {
  const canvas = document.getElementById("tb-canvas");
  const stage = document.getElementById("tb-stage");
  if (!canvas || !stage) return;
  const mode = stage.getAttribute("data-mode") || "hub";
  const start = () => {
    mountToolbox({
      canvas,
      stage,
      mode,
      hitLayer: document.getElementById("tb-hitlayer"),
      fallback: document.getElementById("tb-fallback")
    }).catch(() => {
      const fallback = document.getElementById("tb-fallback");
      if (fallback) fallback.hidden = false;
    });
  };
  if (stage.getAttribute("data-lazy") === "true" && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        io.disconnect();
        start();
      }
    }, { rootMargin: "280px 0px" });
    io.observe(stage);
    return;
  }
  start();
}

if (document.getElementById("tb-canvas")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootFromDom);
  else bootFromDom();
}
