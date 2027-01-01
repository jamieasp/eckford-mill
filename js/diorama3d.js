/**
 * Interactive 3D Architectural Diorama — Eckford Mill & Mill Cottage (TD5 8EB)
 * Modeled from the public July 2018 aerial drone top-down layout (55.5359887, -2.4496595).
 * Stylized architectural massing (not a photogrammetry scan).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function createSlateTexture(baseHex, altHex, lineHex) {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const cols = 10;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = Math.random();
        ctx.fillStyle = shade > 0.5 ? baseHex : altHex;
        ctx.globalAlpha = 0.28 + Math.random() * 0.25;
        ctx.fillRect(c * cw + offset, r * rh, cw - 1, rh - 1);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = lineHex;
        ctx.lineWidth = 1;
        ctx.strokeRect(c * cw + offset, r * rh, cw, rh);
      }
    }
  }, 2.5, 2.5);
}

function createStoneTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8bfb0';
    ctx.fillRect(0, 0, w, h);
    const colors = ['#b9ae9c', '#d1c7b8', '#aba08e', '#c2b6a4', '#9e9588'];
    for (let y = 0; y < h; y += 16) {
      let x = (Math.floor(y / 16) % 2) * -14;
      while (x < w) {
        const bw = 22 + Math.floor(Math.random() * 26);
        const bh = 15;
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
        x += bw;
      }
    }
    ctx.strokeStyle = 'rgba(85,78,68,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(70,64,56,${(Math.random() * 0.08).toFixed(3)})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 6, 4);
    }
  }, 2, 1.5);
}

function createGrassTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6f8e52';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      const g = Math.random();
      ctx.fillStyle = g > 0.65 ? '#7ea05d' : g > 0.3 ? '#618046' : '#56733d';
      ctx.globalAlpha = 0.35;
      ctx.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 3 + Math.random() * 6);
    }
    ctx.globalAlpha = 1;
  }, 6, 6);
}

function createGravelTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ccbba5';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const shade = Math.random();
      ctx.fillStyle = shade > 0.66 ? '#d9cab6' : shade > 0.33 ? '#bfa991' : '#a8927a';
      ctx.globalAlpha = 0.45;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 2, 2 + Math.random() * 2);
    }
    ctx.globalAlpha = 1;
  }, 4, 4);
}

function createGableRoof(width, length, ridgeHeight, material) {
  const hw = width / 2;
  const hl = length / 2;
  const geo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    // South / front slope
    -hw, 0, hl,   hw, 0, hl,   hw, ridgeHeight, 0,
    -hw, 0, hl,   hw, ridgeHeight, 0,  -hw, ridgeHeight, 0,
    // North / back slope
    hw, 0, -hl,  -hw, 0, -hl,  -hw, ridgeHeight, 0,
    hw, 0, -hl,  -hw, ridgeHeight, 0,   hw, ridgeHeight, 0,
    // West gable triangle
    -hw, 0, -hl,  -hw, 0, hl,  -hw, ridgeHeight, 0,
    // East gable triangle
    hw, 0, hl,    hw, 0, -hl,   hw, ridgeHeight, 0
  ]);
  const uvs = new Float32Array([
    0, 0, 1, 0, 1, 1,
    0, 0, 1, 1, 0, 1,
    0, 0, 1, 0, 1, 1,
    0, 0, 1, 1, 0, 1,
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createGableWalls(width, height, depth, ridgeHeight, wallMat, roofMat, overhang = 0.28) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Gable triangles matching wall material
  const hw = width / 2;
  const hd = depth / 2;
  const gableGeo = new THREE.BufferGeometry();
  gableGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -hw, height, -hd,  -hw, height, hd,  -hw, height + ridgeHeight, 0,
    hw, height, hd,    hw, height, -hd,   hw, height + ridgeHeight, 0
  ]), 3));
  gableGeo.computeVertexNormals();
  const gables = new THREE.Mesh(gableGeo, wallMat);
  gables.castShadow = true;
  gables.receiveShadow = true;
  g.add(gables);

  const roof = createGableRoof(width + overhang * 2, depth + overhang * 2, ridgeHeight + 0.08, roofMat);
  roof.position.y = height - 0.04;
  g.add(roof);

  // Ridge cap
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(width + overhang * 2 + 0.05, 0.14, 0.22),
    roofMat
  );
  ridge.position.set(0, height + ridgeHeight + 0.06, 0);
  ridge.castShadow = true;
  g.add(ridge);

  return g;
}

function addWindow(parent, x, y, z, w, h, rotY = 0, glassMat) {
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.6 });
  const win = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.08), frameMat);
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), glassMat);
  win.add(frame, pane);
  // Subtle mullions
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.11), frameMat);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.11), frameMat);
  win.add(vBar, hBar);
  win.position.set(x, y, z);
  win.rotation.y = rotY;
  parent.add(win);
}

function addTree(parent, x, z, scale = 1, seed = 0) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.92 });
  const trunkH = (2.1 + (seed % 3) * 0.45) * scale;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.26 * scale, trunkH, 7), trunkMat);
  trunk.position.y = trunkH / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const greens = [0x4c6b36, 0x5b7c3f, 0x3f5e2e, 0x678648, 0x506e38];
  const puffs = 4 + (seed % 3);
  for (let i = 0; i < puffs; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: greens[(seed + i) % greens.length],
      roughness: 0.88
    });
    const r = (1.15 + ((seed + i * 7) % 10) * 0.08) * scale;
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
    const angle = (i / puffs) * Math.PI * 2 + seed * 0.7;
    const dist = i === 0 ? 0 : (0.55 + (i % 2) * 0.28) * scale;
    puff.position.set(
      Math.cos(angle) * dist,
      trunkH + (i === 0 ? 0.9 : 0.2 + (i % 2) * 0.45) * scale,
      Math.sin(angle) * dist
    );
    puff.scale.y = 0.82 + (i % 2) * 0.1;
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  }
  tree.position.set(x, 0, z);
  parent.add(tree);
}

export function initDiorama3D(container) {
  if (!container || container.dataset.initialized === 'true') return;
  container.dataset.initialized = 'true';

  const stage = container.querySelector('.diorama-canvas-wrap');
  const labelsLayer = container.querySelector('.diorama-labels');

  // Scene & Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc8dcf0);
  scene.fog = new THREE.FogExp2(0xc8dcf0, 0.0042);

  const width = stage.clientWidth || 800;
  const height = stage.clientHeight || 520;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 450);
  camera.position.set(28, 26, 38);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  stage.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.475;
  controls.minDistance = 12;
  controls.maxDistance = 120;
  controls.target.set(0, 2.2, 0);
  controls.update();

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xdceeff, 0x5c6e46, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4de, 2.1);
  sunLight.position.set(36, 48, 28);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 150;
  const d = 52;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xbdd7ff, 0.45);
  fillLight.position.set(-30, 20, -25);
  scene.add(fillLight);

  // Materials & Textures
  const grassTex = createGrassTexture();
  const gravelTex = createGravelTexture();
  const stoneTex = createStoneTexture();
  const slateDarkTex = createSlateTexture('#525861', '#636972', 'rgba(30,33,38,0.45)');
  const slateBlueTex = createSlateTexture('#5b6f84', '#6d8298', 'rgba(36,48,60,0.4)');
  const slateGreenTex = createSlateTexture('#526466', '#617577', 'rgba(30,40,42,0.4)');

  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.96, metalness: 0.0 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x76994d, roughness: 0.94 });
  const gravelMat = new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.95 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 });
  const harlMat = new THREE.MeshStandardMaterial({ color: 0xddd4c4, roughness: 0.88 });
  const slateDarkMat = new THREE.MeshStandardMaterial({ map: slateDarkTex, roughness: 0.72, metalness: 0.08 });
  const slateBlueMat = new THREE.MeshStandardMaterial({ map: slateBlueTex, roughness: 0.66, metalness: 0.14 });
  const slateGreenMat = new THREE.MeshStandardMaterial({ map: slateGreenTex, roughness: 0.7, metalness: 0.12 });
  const whiteRoofMat = new THREE.MeshStandardMaterial({ color: 0xe6e7e3, roughness: 0.68, metalness: 0.08 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x456630, roughness: 0.92 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5d4937, roughness: 0.98 });
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x626569, roughness: 0.95 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a5c43, roughness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x4f7894,
    roughness: 0.18,
    metalness: 0.55,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const conservatoryGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8bb6cf,
    roughness: 0.12,
    metalness: 0.4,
    transparent: true,
    opacity: 0.72
  });

  // Base terrain diorama slab
  const ground = new THREE.Mesh(new THREE.BoxGeometry(118, 2.2, 92), grassMat);
  ground.position.y = -1.1;
  ground.receiveShadow = true;
  scene.add(ground);

  const earthSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(118.2, 2.2, 92.2),
    new THREE.MeshStandardMaterial({ color: 0x665646, roughness: 1 })
  );
  earthSkirt.position.y = -2.8;
  scene.add(earthSkirt);

  // Subtle rolling Scottish Borders hills on the distant northern edge
  const hillConfigs = [
    { x: -38, z: -41, rx: 24, ry: 7.5, rz: 10, color: 0x638249 },
    { x: 0, z: -43, rx: 32, ry: 6.2, rz: 10, color: 0x5a7942 },
    { x: 38, z: -40, rx: 26, ry: 8.5, rz: 11, color: 0x6b8b50 }
  ];
  hillConfigs.forEach(h => {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 14),
      new THREE.MeshStandardMaterial({ color: h.color, roughness: 0.96 })
    );
    hill.scale.set(h.rx, h.ry, h.rz);
    hill.position.set(h.x, -1.8, h.z);
    hill.receiveShadow = true;
    scene.add(hill);
  });

  // Kale Water curved channel along the north-west / north valley edge
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-58, 0.04, -14),
    new THREE.Vector3(-34, 0.04, -22),
    new THREE.Vector3(-8, 0.04, -26),
    new THREE.Vector3(20, 0.04, -24),
    new THREE.Vector3(44, 0.04, -19),
    new THREE.Vector3(58, 0.04, -16)
  ]);
  const riverPts = riverCurve.getPoints(64);
  const riverVerts = [];
  const riverIndices = [];
  const riverUvs = [];
  const halfRiverW = 3.2;
  for (let i = 0; i < riverPts.length; i++) {
    const p = riverPts[i];
    const t = riverCurve.getTangent(i / (riverPts.length - 1));
    const n = new THREE.Vector3(-t.z, 0, t.x).normalize();
    const l = p.clone().addScaledVector(n, halfRiverW);
    const r = p.clone().addScaledVector(n, -halfRiverW);
    riverVerts.push(l.x, 0.07, l.z, r.x, 0.07, r.z);
    riverUvs.push(i / 8, 0, i / 8, 1);
    if (i < riverPts.length - 1) {
      const a = i * 2;
      riverIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const riverGeo = new THREE.BufferGeometry();
  riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(riverVerts, 3));
  riverGeo.setAttribute('uv', new THREE.Float32BufferAttribute(riverUvs, 2));
  riverGeo.setIndex(riverIndices);
  riverGeo.computeVertexNormals();
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e82,
    roughness: 0.2,
    metalness: 0.45,
    transparent: true,
    opacity: 0.9
  });
  const riverMesh = new THREE.Mesh(riverGeo, riverMat);
  riverMesh.receiveShadow = true;
  scene.add(riverMesh);

  // Subtle pebbles/bank edging
  const bankCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-58, 0.02, -14),
    new THREE.Vector3(-34, 0.02, -22),
    new THREE.Vector3(-8, 0.02, -26),
    new THREE.Vector3(20, 0.02, -24),
    new THREE.Vector3(44, 0.02, -19),
    new THREE.Vector3(58, 0.02, -16)
  ]);
  const bankMesh = new THREE.Mesh(
    new THREE.TubeGeometry(bankCurve, 48, 3.85, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x8c8270, roughness: 0.95 })
  );
  bankMesh.scale.y = 0.02;
  bankMesh.position.y = 0.02;
  bankMesh.receiveShadow = true;
  scene.add(bankMesh);

  // Minor country lane sweeping across the south side
  const laneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-58, 0.08, 31),
    new THREE.Vector3(-25, 0.08, 28),
    new THREE.Vector3(6, 0.08, 27),
    new THREE.Vector3(34, 0.08, 30),
    new THREE.Vector3(58, 0.08, 34)
  ]);
  const lanePts = laneCurve.getPoints(48);
  const laneVerts = [];
  const laneIdx = [];
  for (let i = 0; i < lanePts.length; i++) {
    const p = lanePts[i];
    const t = laneCurve.getTangent(i / (lanePts.length - 1));
    const n = new THREE.Vector3(-t.z, 0, t.x).normalize();
    const l = p.clone().addScaledVector(n, 2.1);
    const r = p.clone().addScaledVector(n, -2.1);
    laneVerts.push(l.x, 0.09, l.z, r.x, 0.09, r.z);
    if (i < lanePts.length - 1) {
      const a = i * 2;
      laneIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const laneGeo = new THREE.BufferGeometry();
  laneGeo.setAttribute('position', new THREE.Float32BufferAttribute(laneVerts, 3));
  laneGeo.setIndex(laneIdx);
  laneGeo.computeVertexNormals();
  const laneMesh = new THREE.Mesh(laneGeo, roadMat);
  laneMesh.receiveShadow = true;
  scene.add(laneMesh);

  // Sweeping gravel courtyard & driveway (north/east curving into south yard)
  const yardMain = new THREE.Mesh(new THREE.BoxGeometry(24, 0.12, 16), gravelMat);
  yardMain.position.set(6, 0.06, 4.5);
  yardMain.receiveShadow = true;
  scene.add(yardMain);

  const yardNorthCurve = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 0.12, 28), gravelMat);
  yardNorthCurve.scale.set(1.15, 1, 0.85);
  yardNorthCurve.position.set(10.5, 0.06, -5.5);
  yardNorthCurve.receiveShadow = true;
  scene.add(yardNorthCurve);

  // Driveway apron curving from lane up to courtyard
  const driveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(16, 0.07, 27.5),
    new THREE.Vector3(16, 0.07, 19),
    new THREE.Vector3(12, 0.07, 11)
  ]);
  const drivePts = driveCurve.getPoints(20);
  const dVerts = [];
  const dIdx = [];
  for (let i = 0; i < drivePts.length; i++) {
    const p = drivePts[i];
    const t = driveCurve.getTangent(i / (drivePts.length - 1));
    const n = new THREE.Vector3(-t.z, 0, t.x).normalize();
    const l = p.clone().addScaledVector(n, 2.3);
    const r = p.clone().addScaledVector(n, -2.3);
    dVerts.push(l.x, 0.08, l.z, r.x, 0.08, r.z);
    if (i < drivePts.length - 1) {
      const a = i * 2;
      dIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const driveGeo = new THREE.BufferGeometry();
  driveGeo.setAttribute('position', new THREE.Float32BufferAttribute(dVerts, 3));
  driveGeo.setIndex(dIdx);
  driveGeo.computeVertexNormals();
  const driveMesh = new THREE.Mesh(driveGeo, gravelMat);
  driveMesh.receiveShadow = true;
  scene.add(driveMesh);

  // Neat mown lawns: North formal garden & South garden patch
  const northLawn = new THREE.Mesh(new THREE.BoxGeometry(20, 0.11, 14), lawnMat);
  northLawn.position.set(-4.5, 0.055, -8.5);
  northLawn.receiveShadow = true;
  scene.add(northLawn);

  const southLawn = new THREE.Mesh(new THREE.BoxGeometry(15, 0.11, 8.5), lawnMat);
  southLawn.position.set(-7.5, 0.055, 8.5);
  southLawn.receiveShadow = true;
  scene.add(southLawn);

  // Circular patio in north-east corner of north garden (visible in drone top-down)
  const patio = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.7, 0.15, 20),
    new THREE.MeshStandardMaterial({ color: 0xb9aea0, roughness: 0.9 })
  );
  patio.position.set(2.2, 0.08, -7.2);
  patio.receiveShadow = true;
  scene.add(patio);

  // Small garden paths & planting beds in north garden
  const path1 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.13, 1.1), gravelMat);
  path1.position.set(-5.5, 0.065, -8.4);
  path1.receiveShadow = true;
  scene.add(path1);

  const bedPositions = [[-9.5, -11.5], [-4.5, -11.5], [-9.2, -5.8], [-2.5, -12.6]];
  bedPositions.forEach(([bx, bz]) => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 1.6), soilMat);
    bed.position.set(bx, 0.125, bz);
    bed.receiveShadow = true;
    scene.add(bed);
    for (let k = -1; k <= 1; k++) {
      const shrub = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45 + Math.abs(k) * 0.08, 0),
        new THREE.MeshStandardMaterial({ color: k === 0 ? 0x5c7d3c : 0x48692f, roughness: 0.9 })
      );
      shrub.position.set(bx + k * 0.95, 0.42, bz + (k === 0 ? 0.15 : -0.1));
      shrub.castShadow = true;
      scene.add(shrub);
    }
  });

  // Boundary clipped hedges enclosing the west & north plot
  const hedgeWest = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 29), hedgeMat);
  hedgeWest.position.set(-15.2, 1.1, -0.5);
  hedgeWest.castShadow = true;
  hedgeWest.receiveShadow = true;
  scene.add(hedgeWest);

  const hedgeNorth = new THREE.Mesh(new THREE.BoxGeometry(20, 2.0, 1.3), hedgeMat);
  hedgeNorth.position.set(-5.8, 1.0, -14.8);
  hedgeNorth.castShadow = true;
  hedgeNorth.receiveShadow = true;
  scene.add(hedgeNorth);

  const hedgeSouth = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.6, 1.1), hedgeMat);
  hedgeSouth.position.set(-10.2, 0.8, 13.5);
  hedgeSouth.castShadow = true;
  hedgeSouth.receiveShadow = true;
  scene.add(hedgeSouth);

  // Vegetable garden / raised beds west of the main hedge (matching drone mosaic)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const vx = -24.5 + c * 3.1;
      const vz = -10.5 + r * 3.2;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.28, 2.1), woodMat);
      frame.position.set(vx, 0.14, vz);
      frame.castShadow = true;
      frame.receiveShadow = true;
      scene.add(frame);

      const soil = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 1.9), soilMat);
      soil.position.set(vx, 0.15, vz);
      soil.receiveShadow = true;
      scene.add(soil);

      // Tiny crop rows
      for (let line = -1; line <= 1; line++) {
        const crop = new THREE.Mesh(
          new THREE.BoxGeometry(2.0, 0.16, 0.32),
          new THREE.MeshStandardMaterial({ color: (r + c) % 2 === 0 ? 0x628c41 : 0x739c4c, roughness: 0.9 })
        );
        crop.position.set(vx, 0.34, vz + line * 0.56);
        scene.add(crop);
      }
    }
  }

  // =============================================
  // MAIN COMPLEX: ECKFORD MILL & MILL COTTAGE
  // =============================================
  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  // 1. Main East–West Cottage / Mill Range (dark grey slate roof)
  const mainRange = createGableWalls(14.6, 4.4, 6.2, 3.2, stoneMat, slateDarkMat, 0.32);
  mainRange.position.set(-4.2, 0, 0);
  houseGroup.add(mainRange);

  // 2. North projecting gable wing (cross-gable visible top-down)
  const northWing = createGableWalls(5.6, 4.2, 5.2, 2.7, stoneMat, slateDarkMat, 0.26);
  northWing.rotation.y = Math.PI / 2;
  northWing.position.set(-1.5, 0, -2.5);
  houseGroup.add(northWing);

  // 3. West gable bay slight projection
  const westBay = createGableWalls(5.0, 4.3, 5.4, 2.6, stoneMat, slateDarkMat, 0.26);
  westBay.position.set(-9.0, 0, 0.2);
  houseGroup.add(westBay);

  // 4. Glazed Sunroom / Conservatory on the SW corner
  const sunroomFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 4.6), harlMat);
  sunroomFrame.position.set(-10.1, 1.2, 4.2);
  sunroomFrame.castShadow = true;
  sunroomFrame.receiveShadow = true;
  houseGroup.add(sunroomFrame);

  const sunroomGlass = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 4.4), conservatoryGlassMat);
  sunroomGlass.position.set(-10.1, 1.4, 4.25);
  houseGroup.add(sunroomGlass);

  const sunroomRoof = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.12, 4.8), conservatoryGlassMat);
  sunroomRoof.position.set(-10.1, 2.62, 4.2);
  sunroomRoof.rotation.x = 0.18;
  houseGroup.add(sunroomRoof);

  // 5. East Extension / Former Mill Wing (broader blue-grey slate roof)
  const eastWing = createGableWalls(6.4, 4.9, 6.8, 3.3, stoneMat, slateBlueMat, 0.34);
  eastWing.position.set(5.4, 0, 0.2);
  houseGroup.add(eastWing);

  // Chimneys
  const chimneyPositions = [
    [-11.3, 7.6, 0],
    [-4.6, 7.9, -0.3],
    [2.1, 8.0, 0]
  ];
  chimneyPositions.forEach(([cx, cy, cz]) => {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 1.15), stoneMat);
    stack.position.set(cx, cy - 0.5, cz);
    stack.castShadow = true;
    houseGroup.add(stack);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.2, 1.32),
      new THREE.MeshStandardMaterial({ color: 0x8e867a, roughness: 0.85 })
    );
    cap.position.set(cx, cy + 0.85, cz);
    houseGroup.add(cap);
    for (const potZ of [-0.28, 0.28]) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: 0xa65f44, roughness: 0.8 })
      );
      pot.position.set(cx, cy + 1.2, cz + potZ);
      houseGroup.add(pot);
    }
  });

  // Dormer windows & skylights on south slope (matching aerial photos)
  [-6.8, -1.6].forEach(dx => {
    const dormer = createGableWalls(1.7, 1.35, 2.0, 0.72, harlMat, slateDarkMat, 0.14);
    dormer.position.set(dx, 4.95, 1.85);
    houseGroup.add(dormer);
    addWindow(houseGroup, dx, 5.65, 2.86, 0.9, 0.9, 0, glassMat);
  });

  // Roof skylights
  [-4.2, 0.6].forEach(sx => {
    const sky = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.25), glassMat);
    sky.position.set(sx, 6.05, 1.48);
    sky.rotation.x = 0.78;
    houseGroup.add(sky);
  });

  // Ground-floor windows & front door
  [-7.2, -4.6, -2.0, 0.4, 3.8, 6.6].forEach(wx => {
    addWindow(houseGroup, wx, 2.0, wx > 2.2 ? 3.61 : 3.12, 1.15, 1.45, 0, glassMat);
  });
  [-8.0, -5.0, 4.6, 6.9].forEach(wx => {
    addWindow(houseGroup, wx, 2.0, wx > 2.2 ? -3.22 : -3.12, 1.15, 1.4, Math.PI, glassMat);
  });
  // East gable window
  addWindow(houseGroup, 8.62, 2.2, 0.2, 1.2, 1.5, Math.PI / 2, glassMat);
  addWindow(houseGroup, 8.62, 4.8, 0.2, 0.95, 1.1, Math.PI / 2, glassMat);

  // Courtyard front door
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.2, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x3f5e48, roughness: 0.7 })
  );
  door.position.set(-0.6, 1.1, 3.12);
  houseGroup.add(door);

  // =============================================
  // OUTBUILDINGS & GARAGES (South & East of Yard)
  // =============================================
  // Small courtyard garage/carport directly south of main house
  const smallGarage = createGableWalls(4.6, 2.4, 3.8, 1.15, woodMat, slateGreenMat, 0.18);
  smallGarage.position.set(-2.5, 0, 7.6);
  scene.add(smallGarage);

  // Larger rectangular garage/workshop south-east of courtyard
  const largeGarage = createGableWalls(4.8, 2.6, 7.8, 1.4, stoneMat, slateGreenMat, 0.22);
  largeGarage.position.set(6.8, 0, 9.6);
  scene.add(largeGarage);

  // White-roofed long barn / shed further east (clearly visible in drone shots)
  const eastBarn = createGableWalls(4.2, 2.8, 8.8, 1.35, stoneMat, whiteRoofMat, 0.2);
  eastBarn.position.set(17.5, 0, 3.8);
  scene.add(eastBarn);

  // Subtle parked cars in the courtyard for scale (matching drone photo!)
  function addCar(x, z, rotY, color) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.68, 3.6),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.45 })
    );
    body.position.y = 0.52;
    body.castShadow = true;
    car.add(body);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.55, 1.8),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.45 })
    );
    cabin.position.set(0, 1.05, -0.15);
    cabin.castShadow = true;
    car.add(cabin);
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.42, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x222c36, roughness: 0.15, metalness: 0.7 })
    );
    windshield.position.set(0, 1.03, -0.15);
    car.add(windshield);
    car.position.set(x, 0.08, z);
    car.rotation.y = rotY;
    scene.add(car);
  }
  addCar(1.5, 5.2, Math.PI / 2, 0x5c758a);
  addCar(2.2, 9.6, 0, 0x2f68a6);
  addCar(-0.1, 9.6, 0, 0x7b8894);

  // =============================================
  // TREES ALONG KALE WATER & BOUNDARIES
  // =============================================
  const riverTrees = [
    [-46, -18, 1.25], [-38, -24, 1.4], [-28, -26, 1.15], [-20, -29, 1.35],
    [-11, -30, 1.2], [-2, -31, 1.45], [8, -29, 1.3], [17, -28, 1.18],
    [26, -26, 1.35], [35, -24, 1.25], [44, -22, 1.4], [52, -19, 1.2],
    [-33, -15, 0.95], [-19, -20, 1.1], [15, -18, 1.15], [26, -14, 1.3]
  ];
  riverTrees.forEach(([tx, tz, sc], i) => addTree(scene, tx, tz, sc, i + 1));

  // Flanking garden & lane trees
  const gardenTrees = [
    [22, -10, 1.35], [26, -4, 1.25], [24, 4, 1.2], [28, 11, 1.3],
    [-18, 14, 1.2], [-14, 19, 1.0], [1, 17, 1.15], [22, 22, 1.2],
    [-32, 6, 1.3], [-36, 15, 1.15], [40, -6, 1.35], [45, 6, 1.2]
  ];
  gardenTrees.forEach(([tx, tz, sc], i) => addTree(scene, tx, tz, sc, i + 21));

  // =============================================
  // ANNOTATIONS (3D-Projected HTML Pins)
  // =============================================
  const pinSpecs = [
    { pos: [-4.2, 9.6, 0], text: 'Eckford Mill Cottage', sub: 'Main slate range & dormers' },
    { pos: [5.6, 9.8, 0.2], text: 'East Wing', sub: 'Blue-grey pitched slate roof' },
    { pos: [-10.2, 3.8, 4.4], text: 'Sunroom / West Wing', sub: 'Glazed south extension' },
    { pos: [-4.5, 2.0, -9.2], text: 'Hedged North Garden', sub: 'Formal lawns & circular patio' },
    { pos: [-21.5, 1.8, -7.2], text: 'Vegetable Plot', sub: 'Raised beds west of hedge' },
    { pos: [6.8, 5.2, 9.6], text: 'Courtyard Garages', sub: 'Outbuildings & parking yard' },
    { pos: [17.5, 5.4, 3.8], text: 'East Outbuilding', sub: 'White-roofed barn/shed' },
    { pos: [-4.0, 2.2, -26.0], text: 'Kale Water', sub: 'River bend & wooded bank' }
  ];

  const pinEls = pinSpecs.map(spec => {
    const el = document.createElement('div');
    el.className = 'diorama-pin';
    el.innerHTML = `<span class="pin-dot"></span><span class="pin-text"><strong>${spec.text}</strong><small>${spec.sub}</small></span>`;
    labelsLayer.appendChild(el);
    return { el, pos: new THREE.Vector3(...spec.pos) };
  });

  // =============================================
  // CAMERA PRESETS & MOODS
  // =============================================
  const presets = {
    overview: { pos: [28, 25, 36], target: [0, 2, 0] },
    topdown: { pos: [0.1, 48, 0.5], target: [0, 0, 0] },
    courtyard: { pos: [-16, 10, 21], target: [-1, 2.8, 1] },
    river: { pos: [-28, 12, -32], target: [0, 2.5, -2] }
  };

  let animGoal = null;
  function flyTo(presetKey) {
    const p = presets[presetKey];
    if (!p) return;
    animGoal = {
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
      progress: 0,
      startPos: camera.position.clone(),
      startTarget: controls.target.clone()
    };
  }

  function applyMood(mood) {
    if (mood === 'golden') {
      scene.background.setHex(0xf2cfb0);
      scene.fog.color.setHex(0xf2cfb0);
      sunLight.color.setHex(0xffbe7a);
      sunLight.intensity = 2.4;
      sunLight.position.set(-46, 18, 28);
      hemiLight.color.setHex(0xffe1c2);
      hemiLight.groundColor.setHex(0x524634);
      hemiLight.intensity = 0.72;
      glassMat.emissive.setHex(0x3a240e);
      glassMat.emissiveIntensity = 0.35;
      renderer.toneMappingExposure = 1.05;
    } else if (mood === 'dusk') {
      scene.background.setHex(0x1b273b);
      scene.fog.color.setHex(0x1b273b);
      sunLight.color.setHex(0x9bb8eb);
      sunLight.intensity = 0.65;
      sunLight.position.set(22, 34, -26);
      hemiLight.color.setHex(0x4b638a);
      hemiLight.groundColor.setHex(0x1e241b);
      hemiLight.intensity = 0.5;
      glassMat.emissive.setHex(0xffcb78);
      glassMat.emissiveIntensity = 1.65;
      renderer.toneMappingExposure = 0.95;
    } else {
      scene.background.setHex(0xc8dcf0);
      scene.fog.color.setHex(0xc8dcf0);
      sunLight.color.setHex(0xfff4de);
      sunLight.intensity = 2.1;
      sunLight.position.set(36, 48, 28);
      hemiLight.color.setHex(0xdceeff);
      hemiLight.groundColor.setHex(0x5c6e46);
      hemiLight.intensity = 0.85;
      glassMat.emissive.setHex(0x000000);
      glassMat.emissiveIntensity = 0;
      renderer.toneMappingExposure = 1.08;
    }
  }

  // Initial mood respects current page theme
  applyMood(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dusk' : 'day');

  // Wire controls
  container.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b === btn));
      flyTo(btn.dataset.preset);
    });
  });

  container.querySelectorAll('[data-mood]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-mood]').forEach(b => b.classList.toggle('active', b === btn));
      applyMood(btn.dataset.mood);
    });
  });

  const labelsToggle = container.querySelector('#toggle-3d-labels');
  let showLabels = true;
  if (labelsToggle) {
    labelsToggle.addEventListener('click', () => {
      showLabels = !showLabels;
      labelsToggle.classList.toggle('active', showLabels);
      labelsLayer.style.display = showLabels ? 'block' : 'none';
    });
  }

  const rotateToggle = container.querySelector('#toggle-3d-rotate');
  if (rotateToggle) {
    rotateToggle.addEventListener('click', () => {
      controls.autoRotate = !controls.autoRotate;
      controls.autoRotateSpeed = 0.55;
      rotateToggle.classList.toggle('active', controls.autoRotate);
    });
  }

  controls.addEventListener('start', () => { animGoal = null; });

  // Resize observer
  function onResize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  const ro = new ResizeObserver(onResize);
  ro.observe(stage);

  // Animation loop
  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const elapsed = clock.elapsedTime;

    if (animGoal) {
      animGoal.progress = Math.min(1, animGoal.progress + dt * 1.6);
      const t = 1 - Math.pow(1 - animGoal.progress, 3);
      camera.position.lerpVectors(animGoal.startPos, animGoal.pos, t);
      controls.target.lerpVectors(animGoal.startTarget, animGoal.target, t);
      if (animGoal.progress >= 1) animGoal = null;
    }

    // Subtle shimmer on Kale Water
    riverMat.color.setHSL(0.54, 0.38, 0.36 + Math.sin(elapsed * 1.4) * 0.02);

    controls.update();
    renderer.render(scene, camera);

    if (showLabels) {
      const cw = stage.clientWidth;
      const ch = stage.clientHeight;
      pinEls.forEach(item => {
        projVec.copy(item.pos).project(camera);
        const visible = projVec.z > -1 && projVec.z < 1 && projVec.x > -1.05 && projVec.x < 1.05 && projVec.y > -1.05 && projVec.y < 1.05;
        if (visible) {
          item.el.style.display = 'flex';
          item.el.style.transform = `translate(-50%, -100%) translate(${((projVec.x * 0.5 + 0.5) * cw).toFixed(1)}px, ${((-projVec.y * 0.5 + 0.5) * ch).toFixed(1)}px)`;
        } else {
          item.el.style.display = 'none';
        }
      });
    }
  }
  animate();
}
