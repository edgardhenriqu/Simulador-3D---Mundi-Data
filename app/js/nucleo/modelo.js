// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usado por: ferramentas.js, visual.js, exaustores.js, multivista.js, subestacao.js, circulacao.js, personalizar.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
'use strict';
const DATA = window.PROJECT_DATA;
const $ = id => document.getElementById(id),
  stage = $('stage'),
  cv = $('view');
const docById = Object.fromEntries(DATA.catalog.map(d => [d.id, d]));
let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, preserveDrawingBuffer: true});
} catch (e) {
  $('loading').style.display = 'none';
  $('error').style.display = 'block';
  $('error').textContent =
    'O navegador não conseguiu iniciar o 3D. Abra no Edge ou Chrome com aceleração gráfica ativada.';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0xe2e8f0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(48, 1, 0.04, 600);
scene.add(new THREE.HemisphereLight(0xffffff, 0x6b8494, 2.5));
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-45, 110, 40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -80, right: 80, top: 80, bottom: -80, near: 1, far: 220});
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.05;
scene.add(sun);
const building = new THREE.Group();
scene.add(building);
const mat = (color, roughness = 0.8) => new THREE.MeshStandardMaterial({color, roughness});
const materials = {
  wall: mat(0xe7e9e4),
  column: mat(0xb8c1be),
  rack: mat(0x304a5d),
  ups: mat(0x304a5d),
  cool: mat(0x83beb0),
  panel: mat(0xd1af7a),
  transformer: mat(0x8b999c),
  tank: mat(0xb2a388),
  chiller: mat(0x83beb0),
  pump: mat(0x518c92),
  generator: mat(0x739381),
  fan: mat(0x7d969f),
  battery: mat(0x647884),
  louver: mat(0xadc5c4),
  floor: mat(0xdde5e6)
};
const baseScale = DATA.scale,
  center = [1000, 850],
  P = (x, z) => [(x - center[0]) * baseScale, (z - center[1]) * baseScale];
let factor = window.CONFIGURACAO_3D.escalaHorizontal,
  height = window.CONFIGURACAO_3D.peDireito,
  cut = 1,
  current = 'all',
  mode = 'orbit',
  theta = 0.32,
  phi = 1.02,
  dist = 135;
let target = new THREE.Vector3(0, 21, 0),
  eye = new THREE.Vector3(),
  yaw = Math.PI,
  pitch = 0;
const floors = {},
  pickables = [],
  labelSprites = [],
  wallMeshes = [],
  sensorMeshes = [];
let selected = null;
const rackCanvas = document.createElement('canvas');
rackCanvas.width = 256;
rackCanvas.height = 512;
let rc = rackCanvas.getContext('2d');
rc.fillStyle = '#152b39';
rc.fillRect(0, 0, 256, 512);
rc.fillStyle = '#5d7786';
rc.fillRect(8, 8, 240, 496);
rc.fillStyle = '#1e3544';
rc.fillRect(18, 18, 220, 476);
for (let i = 0; i < 21; i++) {
  let y = 25 + i * 22;
  rc.fillStyle = i % 4 === 0 ? '#496370' : '#304c5c';
  rc.fillRect(27, y, 196, 17);
  rc.fillStyle = '#152b37';
  for (let k = 0; k < 17; k++) rc.fillRect(40 + k * 9, y + 5, 4, 7);
  rc.fillStyle = '#a1dfc7';
  rc.fillRect(211, y + 7, 4, 3);
}
const rackTex = new THREE.CanvasTexture(rackCanvas);
rackTex.colorSpace = THREE.SRGBColorSpace;
const rackFace = new THREE.MeshStandardMaterial({map: rackTex, roughness: 0.8});
const ventMat = mat(0x304c5b),
  rimMat = mat(0xb0c7c7);
const gc = document.createElement('canvas');
gc.width = gc.height = 128;
let gx = gc.getContext('2d');
gx.fillStyle = '#dde5e6';
gx.fillRect(0, 0, 128, 128);
gx.strokeStyle = '#c7d2d4';
gx.strokeRect(0, 0, 128, 128);
const gt = new THREE.CanvasTexture(gc);
gt.wrapS = gt.wrapT = THREE.RepeatWrapping;
gt.repeat.set(1 / 0.6, 1 / 0.6);
gt.colorSpace = THREE.SRGBColorSpace;
materials.floor.map = gt;
function objectMeta(mesh, f, name, detail, docs) {
  mesh.userData = {floor: f.id, name, detail, docs: docs || [f.source]};
  pickables.push(mesh);
  return mesh;
}
function box(f, x, z, w, d, h, material, group, a = 0, y = 0, solid = false) {
  const p = P(x, z),
    m = new THREE.Mesh(new THREE.BoxGeometry(w * baseScale, h, d * baseScale), material);
  m.position.set(p[0], y + h / 2, p[1]);
  m.rotation.y = (-a * Math.PI) / 180;
  m.castShadow = true;
  m.receiveShadow = true;
  group.add(m);
  if (solid) f.obstacles.push({x: p[0], z: p[1], w: w * baseScale, d: d * baseScale, a: (a * Math.PI) / 180});
  return m;
}
function addLabel(f, text, x, z, isFloor = false) {
  const c = document.createElement('canvas');
  let g = c.getContext('2d');
  g.font = '500 28px Segoe UI,Arial';
  c.width = Math.ceil(g.measureText(text).width + 34);
  c.height = 62;
  g = c.getContext('2d');
  g.fillStyle = isFloor ? '#0f172a' : 'rgba(247,251,250,.96)';
  g.beginPath();
  g.roundRect(1, 1, c.width - 2, 60, 9);
  g.fill();
  g.fillStyle = isFloor ? '#eef9f9' : '#284755';
  g.font = '500 28px Segoe UI,Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, 31);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: tx, depthTest: false}));
  const p = P(x, z);
  sp.position.set(p[0], 3.3, p[1]);
  sp.userData = {ratio: c.width / 62, floorLabel: isFloor, floor: f.id};
  sp.renderOrder = 20;
  f.labelGroup.add(sp);
  labelSprites.push(sp);
}
function texturePlane(f, ref, group, y, opacity = 1) {
  const positions = [],
    uv = [0, 1, 1, 1, 1, 0, 0, 0];
  for (const p of ref.corners) {
    let q = P(...p);
    positions.push(q[0], y, q[1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([0, 2, 1, 0, 3, 2]);
  geo.computeVertexNormals();
  const im = new Image();
  im.onload = () => {
    const tx = new THREE.Texture(im);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.needsUpdate = true;
    const mm = new THREE.MeshBasicMaterial({
      map: tx,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    let mesh = new THREE.Mesh(geo, mm);
    mesh.renderOrder = 3;
    group.add(mesh);
  };
  im.src = ref.image;
}
for (let index = 0; index < DATA.floors.length; index++) {
  const data = DATA.floors[index],
    f = {
      ...data,
      index,
      root: new THREE.Group(),
      wallGroup: new THREE.Group(),
      equipGroup: new THREE.Group(),
      labelGroup: new THREE.Group(),
      civilGroup: new THREE.Group(),
      climateGroup: new THREE.Group(),
      floorSensors: new THREE.Group(),
      ceilingSensors: new THREE.Group(),
      obstacles: []
    };
  floors[f.id] = f;
  f.root.userData.floorId = f.id;
  f.root.add(f.wallGroup, f.equipGroup, f.labelGroup, f.civilGroup, f.climateGroup, f.floorSensors, f.ceilingSensors);
  building.add(f.root);
  const shape = new THREE.Shape();
  f.footprint.forEach((v, i) => {
    let p = P(...v);
    i ? shape.lineTo(p[0], -p[1]) : shape.moveTo(p[0], -p[1]);
  });
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(geo, materials.floor);
  floor.position.y = -0.025;
  floor.receiveShadow = true;
  f.root.add(floor);
  for (const [x, z, u, v, t, h] of f.walls) {
    const hh = h || height,
      m = box(
        f,
        (x + u) / 2,
        (z + v) / 2,
        Math.hypot(u - x, v - z),
        t,
        hh,
        materials.wall,
        f.wallGroup,
        (Math.atan2(v - z, u - x) * 180) / Math.PI,
        0,
        true
      );
    m.userData.wallBase = hh;
    m.userData.fullHeight = !h;
    wallMeshes.push(m);
  }
  for (const [x, z, w] of f.columns) {
    let m = box(f, x, z, w, w, height, materials.column, f.wallGroup, 0, 0, true);
    m.userData.wallBase = height;
    m.userData.fullHeight = true;
    wallMeshes.push(m);
  }
  for (const e of f.equipment) {
    let mesh;
    if (e.kind === 'tank') {
      const p = P(e.x, e.z);
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry((e.w * baseScale) / 2, (e.w * baseScale) / 2, e.h, 32),
        materials.tank
      );
      mesh.position.set(p[0], e.h / 2, p[1]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      f.equipGroup.add(mesh);
      f.obstacles.push({x: p[0], z: p[1], w: e.w * baseScale, d: e.d * baseScale, a: 0});
    } else
      mesh = box(
        f,
        e.x,
        e.z,
        e.w - 0.8,
        e.d - 0.8,
        e.h,
        materials[e.kind] || materials.panel,
        f.equipGroup,
        e.a,
        e.elevacao || 0,
        true
      );
    objectMeta(mesh, f, e.name, e.detail, e.docs);
    if (['rack', 'ups', 'battery'].includes(e.kind)) {
      for (const sign of [-1, 1]) {
        const face = new THREE.Mesh(new THREE.PlaneGeometry((e.d - 2) * baseScale, e.h - 0.07), rackFace);
        face.rotation.y = (sign * Math.PI) / 2;
        face.position.x = (sign * (e.w - 0.8) * baseScale) / 2 + sign * 0.002;
        mesh.add(face);
      }
    }
    if (['cool', 'panel', 'louver'].includes(e.kind)) {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry((e.w - 2) * baseScale, e.h * 0.68),
        e.kind === 'panel' ? rimMat : rackFace
      );
      plane.position.z = (e.d * baseScale) / 2 + 0.003;
      mesh.add(plane);
    }
    if (['chiller', 'fan'].includes(e.kind)) {
      const n = e.kind === 'chiller' ? 5 : 1;
      for (let i = 0; i < n; i++) {
        const rr = Math.min(e.d, e.w / n) * baseScale * 0.33;
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.05, 24), ventMat);
        fan.position.set(((i - (n - 1) / 2) * e.w * baseScale) / n, e.h / 2 + 0.025, 0);
        mesh.add(fan);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.22, rr * 0.22, 0.06, 12), rimMat);
        hub.position.copy(fan.position);
        hub.position.y += 0.015;
        mesh.add(hub);
      }
    }
    if (e.kind === 'generator') {
      const block = new THREE.Mesh(new THREE.BoxGeometry(e.w * baseScale * 0.65, 0.4, e.d * baseScale * 0.6), ventMat);
      block.position.y = e.h / 2 + 0.2;
      mesh.add(block);
    }
    if (e.kind === 'transformer') {
      for (let i = 0; i < 3; i++) {
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 12), ventMat);
        coil.position.set((i - 1) * 0.6, e.h / 2 + 0.17, 0);
        mesh.add(coil);
      }
    }
  }
  for (const s of f.sensors) {
    const yy = s.type === 'piso' ? 0.11 : height - 0.13,
      mm = mat(s.type === 'piso' ? 0x257be3 : 0x8a54d7);
    let mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.11, 16), mm);
    let p = P(s.x, s.z);
    mesh.position.set(p[0], yy, p[1]);
    objectMeta(
      mesh,
      f,
      s.name,
      'Símbolo extraído da planta de ' +
        s.type +
        '. Altura ilustrativa; consultar o desenho para ambiente/entre-forro.',
      [s.doc]
    );
    (s.type === 'piso' ? f.floorSensors : f.ceilingSensors).add(mesh);
    mesh.userData.sensorType = s.type;
    sensorMeshes.push(mesh);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.018, 6, 24), mm);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.07;
    mesh.add(ring);
  }
  for (let i = 0; i < 12; i++) box(f, 1117, 720 - i * 9, 106, 9, (i + 1) * 0.15, materials.column, f.root, 0, 0, false);
  const st = P(1117, 666);
  f.obstacles.push({x: st[0], z: st[1], w: 108 * baseScale, d: 128 * baseScale, a: 0});
  f.labels.forEach(v => addLabel(f, ...v));
  addLabel(f, f.name, 1765, 1270, true);
  f.refs.forEach(r => texturePlane(f, r, f.civilGroup, 0.012, 0.88));
  f.climate.forEach(r => texturePlane(f, r, f.climateGroup, 0.035, 1));
}
function frameCamera() {
  if (mode === 'walk') {
    camera.position.copy(eye);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
    camera.rotation.z = 0;
  } else {
    camera.position.set(
      target.x + dist * Math.sin(phi) * Math.sin(theta),
      target.y + dist * Math.cos(phi),
      target.z + dist * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(target);
  }
}
function fit() {
  theta = current === 'all' ? 0.4 : 0.19;
  phi = current === 'all' ? 1.1 : 0.58;
  target.set(0, current === 'all' ? 21 : 0, 0);
  dist = Math.max(current === 'all' ? 144 : 90, (current === 'all' ? 90 : 74) / camera.aspect) * Math.max(0.8, factor);
  frameCamera();
}
function layers() {
  Object.values(floors).forEach(f => {
    f.wallGroup.visible = $('walls').checked;
    f.equipGroup.visible = $('equipment').checked;
    f.labelGroup.visible = $('labels').checked && mode !== 'walk';
    f.civilGroup.visible = $('civil').checked;
    f.climateGroup.visible = $('climate').checked;
    f.floorSensors.visible = $('floorDetection').checked;
    f.ceilingSensors.visible = $('ceilingDetection').checked;
    f.labelGroup.children.forEach(
      s => (s.visible = current === 'all' ? s.userData.floorLabel : !s.userData.floorLabel)
    );
  });
  $('layerNote').hidden = !$('climate').checked;
  $('layerNote').textContent =
    'Traçados do PDF alinhados em planta. Alturas e diâmetros de tubulação não foram modelados.';
}
const touchUI = matchMedia('(pointer: coarse)');
function status() {
  const f = floors[current];
  $('status').textContent =
    current === 'all'
      ? '4 pavimentos · Separação vertical esquemática'
      : f.name +
        ' · ' +
        (mode === 'walk' ? 'Caminhar' : mode === 'top' ? 'Vista superior' : 'Visão geral') +
        ' · Pé-direito ' +
        height.toFixed(2).replace('.', ',') +
        ' m';
  const touch = touchUI.matches,
    tip =
      mode === 'walk'
        ? touch
          ? 'Arraste o controle para andar e virar · Arraste a tela para olhar · Use as escadas para trocar de pavimento'
          : 'W/A/S/D ou setas para caminhar · Arraste para olhar · Shift acelera · Use as escadas para trocar de pavimento · Esc volta à visão geral'
        : current === 'all'
          ? touch
            ? 'Toque no nome de um pavimento para entrar · Arraste para girar · Pinça para aproximar'
            : 'Clique no nome de um pavimento para entrar · Arraste para girar · Rolagem para aproximar · Botão direito para deslocar'
          : (mode === 'top'
              ? touch
                ? 'Arraste para deslocar · Pinça para aproximar'
                : 'Arraste para deslocar · Rolagem para aproximar'
              : touch
                ? 'Arraste para girar · Pinça para aproximar · Dois dedos para deslocar'
                : 'Arraste para girar · Rolagem para aproximar · Botão direito para deslocar') +
            (touch
              ? ' · Toque nos equipamentos · Toque duas vezes no piso para caminhar ali'
              : ' · Clique nos equipamentos · Duplo clique no piso para caminhar ali');
  // No celular a dica some no primeiro toque e volta quando o modo de navegação muda.
  if ($('tip').textContent !== tip) {
    $('tip').textContent = tip;
    document.body.classList.remove('tipSeen');
  }
  $('orbitBtn').classList.toggle('active', mode === 'orbit');
  $('walkBtn').classList.toggle('active', mode === 'walk');
  $('topBtn').classList.toggle('active', mode === 'top');
  document.body.classList.toggle('walk', mode === 'walk');
  $('minimap').style.display = current === 'all' ? 'none' : 'block';
  $('overviewHint').style.display = current === 'all' ? 'block' : 'none';
}
function clearSelection() {
  if (selected) {
    scene.remove(selected);
    selected.geometry.dispose();
    selected.material.dispose();
    selected = null;
  }
  $('selection').style.display = 'none';
}
function setFloor(id) {
  current = id;
  $('floorSelect').value = id;
  mode = 'orbit';
  Object.values(floors).forEach(f => {
    f.root.visible = id === 'all' || id === f.id;
    f.root.position.y = id === 'all' ? f.index * 14 : 0;
  });
  const f = floors[id];
  $('roomSelect').replaceChildren();
  let o = new Option('Enquadrar pavimento', 'all');
  $('roomSelect').add(o);
  if (f) f.rooms.forEach((r, i) => $('roomSelect').add(new Option(r.name, '' + i)));
  $('roomSelect').disabled = !f;
  $('floorSummary').textContent = f
    ? f.equipment.length + ' equipamentos representados · ' + f.sensors.length + ' símbolos de detecção'
    : '2º SS, 1º SS, térreo e cobertura. Selecione um pavimento para explorar.';
  $('topBtn').disabled = !f;
  clearSelection();
  layers();
  status();
  fit();
  document.body.classList.remove('menu');
}
function setMode(m) {
  if (m === 'walk' && current === 'all') setFloor('s1');
  mode = m;
  if (m === 'walk') {
    let f = floors[current],
      i = $('roomSelect').value;
    let r = i === 'all' ? f.rooms[0] : f.rooms[+i];
    let p = P(r.x, r.z);
    eye.set(p[0] * factor, 1.65, p[1] * factor);
    yaw = Math.PI;
    pitch = 0;
  } else if (m === 'top') {
    phi = 0.001;
    theta = 0;
  } else if (phi < 0.03) phi = 0.6;
  layers();
  status();
  frameCamera();
  document.body.classList.remove('menu');
}
$('floorSelect').onchange = e => setFloor(e.target.value);
$('orbitBtn').onclick = () => setMode('orbit');
$('walkBtn').onclick = () => setMode('walk');
$('topBtn').onclick = () => setMode('top');
$('resetBtn').onclick = () => {
  setMode('orbit');
  fit();
  $('roomSelect').value = 'all';
};
$('roomSelect').onchange = () => {
  const i = $('roomSelect').value;
  if (i === 'all') {
    setMode('orbit');
    fit();
    return;
  }
  let r = floors[current].rooms[+i],
    p = P(r.x, r.z);
  if (mode === 'walk') {
    eye.set(p[0] * factor, 1.65, p[1] * factor);
    yaw = Math.PI;
    pitch = 0;
  } else {
    target.set(p[0] * factor, 0, p[1] * factor);
    dist = 34 * Math.max(0.7, factor);
  }
  frameCamera();
  document.body.classList.remove('menu');
};
for (const id of ['walls', 'equipment', 'labels', 'civil', 'climate', 'floorDetection', 'ceilingDetection'])
  $(id).onchange = layers;
function wallsHeight() {
  for (const m of wallMeshes) {
    const hh = m.userData.fullHeight ? height : m.userData.wallBase;
    m.scale.y = (hh / m.userData.wallBase) * cut;
    m.position.y = (hh * cut) / 2;
  }
  sensorMeshes.forEach(m => {
    if (m.userData.sensorType === 'forro') m.position.y = height - 0.13;
  });
  status();
}
$('cut').oninput = e => {
  cut = +e.target.value / 100;
  $('cutValue').textContent = e.target.value + '%';
  wallsHeight();
};
$('height').onchange = e => {
  let v = +e.target.value;
  if (!Number.isFinite(v) || v < 2.2 || v > 6) {
    e.target.value = height;
    return;
  }
  height = v;
  wallsHeight();
};
$('scale').onchange = e => {
  let v = +e.target.value;
  if (!Number.isFinite(v) || v < 0.25 || v > 2) {
    e.target.value = factor;
    return;
  }
  factor = v;
  building.scale.set(factor, 1, factor);
  setMode('orbit');
  fit();
  clearSelection();
};
function resize() {
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
  if (mode !== 'walk' && $('roomSelect').value === 'all') fit();
}
new ResizeObserver(resize).observe(stage);
let dragging = false,
  lx = 0,
  ly = 0,
  button = 0,
  moved = 0;
cv.oncontextmenu = e => e.preventDefault();
// Toque: um dedo gira a vista (ou olha, ao caminhar); dois dedos aproximam em pinça e deslocam juntos.
const touches = new Map();
let pinch = null,
  lastTap = null;
function pinchState() {
  const [a, b] = [...touches.values()];
  return {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
}
function panBy(dx, dy) {
  const k = dist * 0.0012;
  target.x -= dx * Math.cos(theta) * k + dy * Math.sin(theta) * k;
  target.z += dx * Math.sin(theta) * k - dy * Math.cos(theta) * k;
}
function releasePointer(e) {
  touches.delete(e.pointerId);
  if (touches.size < 2) pinch = null;
}
cv.onpointerdown = e => {
  cv.focus();
  if (e.isPrimary) touches.clear();
  touches.set(e.pointerId, {x: e.clientX, y: e.clientY});
  cv.setPointerCapture(e.pointerId);
  document.body.classList.add('tipSeen');
  if (touches.size > 1) {
    pinch = touches.size === 2 ? pinchState() : null;
    dragging = false;
    return;
  }
  dragging = true;
  lx = e.clientX;
  ly = e.clientY;
  moved = 0;
  button = e.button;
};
cv.onpointermove = e => {
  const t = touches.get(e.pointerId);
  if (t) Object.assign(t, {x: e.clientX, y: e.clientY});
  if (pinch) {
    const p = pinchState();
    if (mode !== 'walk') {
      dist = THREE.MathUtils.clamp((dist * pinch.d) / p.d, 4, 320);
      panBy(p.x - pinch.x, p.y - pinch.y);
      frameCamera();
    }
    pinch = p;
    return;
  }
  if (!dragging) return;
  let dx = e.clientX - lx,
    dy = e.clientY - ly;
  lx = e.clientX;
  ly = e.clientY;
  moved += Math.abs(dx) + Math.abs(dy);
  if (mode === 'walk') {
    yaw -= dx * 0.004;
    pitch = THREE.MathUtils.clamp(pitch - dy * 0.003, -1.25, 1.25);
  } else if (button === 2 || e.shiftKey || mode === 'top') panBy(dx, dy);
  else {
    theta -= dx * 0.005;
    phi = THREE.MathUtils.clamp(phi + dy * 0.004, 0.07, 1.5);
  }
  frameCamera();
};
cv.onpointerup = e => {
  releasePointer(e);
  if (!dragging) return;
  dragging = false;
  if (moved < 5 && button === 0) tap(e);
};
cv.onpointercancel = e => {
  releasePointer(e);
  dragging = false;
};
// Toque (ou clique) seleciona; dois seguidos no piso entram no modo Caminhar naquele ponto.
function tap(e) {
  const now = performance.now(),
    double = lastTap && now - lastTap.t < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30;
  lastTap = double ? null : {t: now, x: e.clientX, y: e.clientY};
  if (double && mode !== 'walk') walkTo(e);
  else pick(e);
}
cv.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    if (mode !== 'walk') {
      dist = THREE.MathUtils.clamp(dist * Math.exp(e.deltaY * 0.001), 4, 320);
      frameCamera();
    }
  },
  {passive: false}
);
function visible(o) {
  while (o) {
    if (!o.visible) return false;
    o = o.parent;
  }
  return true;
}
const ray = new THREE.Raycaster();
function aim(e) {
  const b = cv.getBoundingClientRect();
  ray.setFromCamera(
    new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, (-(e.clientY - b.top) / b.height) * 2 + 1),
    camera
  );
}
function floorOf(o) {
  while (o && !o.userData.floorId) o = o.parent;
  return o?.userData.floorId;
}
function walkTo(e) {
  aim(e);
  const hit = ray
    .intersectObjects(current === 'all' ? building.children : [floors[current].root], true)
    .find(h => h.object.isMesh && !h.object.material.transparent && visible(h.object));
  // Na vista dos 4 pavimentos, o toque duplo só abre o pavimento tocado.
  if (current === 'all') {
    if (hit) setFloor(floorOf(hit.object));
    return;
  }
  if (!hit || !free(hit.point.x, hit.point.z) || stairAt(hit.point.x, hit.point.z)) {
    $('status').textContent = (touchUI.matches ? 'Toque duas vezes' : 'Dê um duplo clique') + ' em um ponto livre do piso para caminhar ali.';
    return;
  }
  const look = theta;
  setMode('walk');
  eye.set(hit.point.x, 1.65, hit.point.z);
  yaw = look;
  pitch = 0;
  frameCamera();
}
function pick(e) {
  aim(e);
  if (current === 'all') {
    const label = ray.intersectObjects(labelSprites, false).find(h => h.object.userData.floorLabel && visible(h.object));
    if (label) {
      lastTap = null;
      return setFloor(label.object.userData.floor);
    }
  }
  const hit = ray.intersectObjects(pickables, false).find(h => visible(h.object));
  clearSelection();
  if (!hit) return;
  const o = hit.object;
  selected = new THREE.BoxHelper(o, 0x0284c7);
  scene.add(selected);
  showObject(o.userData);
}
function showObject(d) {
  $('selection').style.display = 'block';
  $('objectName').textContent = d.name;
  $('objectDetail').textContent = floors[d.floor].name + ' · ' + d.detail;
  $('objectDocs').replaceChildren();
  for (const id of d.docs) {
    const doc = docById[id];
    if (!doc) continue;
    const b = document.createElement('button');
    b.className = 'doc';
    b.textContent = shortTitle(doc) + (doc.status === 'Sem desenho visível' ? ' · sem desenho visível' : '');
    b.onclick = () => openDoc(id);
    $('objectDocs').append(b);
  }
}
$('clearSelection').onclick = clearSelection;
const keys = {};
window.addEventListener('keydown', e => {
  if (
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName) ||
    document.querySelector('dialog[open]')
  )
    return;
  if (e.key === 'Escape') {
    Object.keys(keys).forEach(k => (keys[k] = false));
    if (mode === 'walk') setMode('orbit');
    else clearSelection();
  }
  if (
    mode === 'walk' &&
    ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(e.key.toLowerCase())
  ) {
    keys[e.key.toLowerCase()] = true;
    e.preventDefault();
  }
});
window.onkeyup = e => (keys[e.key.toLowerCase()] = false);
window.onblur = () => Object.keys(keys).forEach(k => (keys[k] = false));
// Controle de caminhada na tela: para frente/trás anda, para os lados vira (com zona morta no centro).
const joy = {x: 0, y: 0},
  stick = $('joystick');
function moveStick(e) {
  const b = stick.getBoundingClientRect(),
    r = b.width / 2,
    dead = v => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
  let x = (e.clientX - b.left - r) / r,
    y = (e.clientY - b.top - r) / r;
  const m = Math.hypot(x, y);
  if (m > 1) {
    x /= m;
    y /= m;
  }
  joy.x = dead(x);
  joy.y = dead(y);
  stick.firstElementChild.style.transform = `translate(${x * r * 0.62}px, ${y * r * 0.62}px)`;
}
function releaseStick() {
  joy.x = joy.y = 0;
  stick.classList.remove('held');
  stick.firstElementChild.style.transform = '';
}
stick.onpointerdown = e => {
  stick.setPointerCapture(e.pointerId);
  stick.classList.add('held');
  moveStick(e);
};
stick.onpointermove = e => {
  if (stick.hasPointerCapture(e.pointerId)) moveStick(e);
};
stick.onpointerup = stick.onpointercancel = releaseStick;
// Celular: pavimento, ambiente e modos de navegação ficam numa barra sobre a vista (os mesmos controles do menu).
const phone = matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)'),
  docked = [$('floorSelect'), $('roomSelect'), $('navButtons')].map(el => ({el, parent: el.parentNode, next: el.nextSibling}));
function placeControls() {
  for (const d of docked) phone.matches ? $('mobileDock').append(d.el) : d.parent.insertBefore(d.el, d.next);
  status();
}
phone.addEventListener('change', placeControls);
placeControls();
touchUI.addEventListener('change', status);
document.querySelector('.layout').addEventListener('click', e => {
  if (e.target === e.currentTarget) document.body.classList.remove('menu');
});
function inside(x, z, f) {
  const pts = f.footprint.map(v => P(...v));
  let yes = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    if (
      pts[i][1] > z !== pts[j][1] > z &&
      x < ((pts[j][0] - pts[i][0]) * (z - pts[i][1])) / (pts[j][1] - pts[i][1]) + pts[i][0]
    )
      yes = !yes;
  }
  return yes;
}
function free(x, z, id = current) {
  const f = floors[id];
  if (!f) return false;
  x /= factor;
  z /= factor;
  if (!inside(x, z, f)) return false;
  const margin = 0.16 / factor;
  for (const b of f.obstacles) {
    let dx = x - b.x,
      dz = z - b.z,
      u = dx * Math.cos(b.a) + dz * Math.sin(b.a),
      v = -dx * Math.sin(b.a) + dz * Math.cos(b.a);
    if (Math.abs(u) < b.w / 2 + margin && Math.abs(v) < b.d / 2 + margin) return false;
  }
  return true;
}
// Escadas no modo Caminhar (medidas em f.stair, definidas em circulacao.js). A altura dos olhos acompanha os degraus.
// Cada pavimento mostra o lance que sobe (leste) e o que desce (oeste); ao passar do 6º degrau subindo, ou do 10º
// descendo, a vista passa ao pavimento vizinho e continua no lance dele, como na volta do patamar de uma escada em U.
const stairSwitch = 5,
  stairFade = document.createElement('div');
stairFade.id = 'stairFade';
stage.append(stairFade);
function stairAt(x, z) {
  const s = floors[current]?.stair;
  if (!s) return null;
  const mx = x / factor / baseScale + center[0],
    mz = z / factor / baseScale + center[1];
  if (s.up && mx > s.split && mx < s.x2 && mz < s.upStart && mz > s.upStart - s.risers * s.tread)
    return {s, flight: 'up', mx, d: s.upStart - mz, y: (Math.floor((s.upStart - mz) / s.tread) + 1) * s.rise};
  if (s.down && mx > s.x1 && mx < s.split && mz < s.downStart && mz > s.north)
    return {s, flight: 'down', mx, d: s.downStart - mz, y: -Math.min(Math.floor((s.downStart - mz) / s.tread) + 1, s.risers) * s.rise};
  return null;
}
function groundAt(x, z) {
  return stairAt(x, z)?.y || 0;
}
function stairFloor(st) {
  const dir = st.flight === 'up' ? 1 : -1,
    s = st.s,
    next = Object.values(floors).find(g => g.index === floors[current].index + dir),
    t = next?.stair;
  if (!t || !(dir > 0 ? t.down : t.up)) return;
  // Mesmo ponto da subida no lance do outro pavimento, espelhado em relação ao eixo entre os lances.
  const d = Math.min((s.risers - 1) * s.tread - st.d, (dir > 0 ? s.risers - 1 - stairSwitch : stairSwitch) * s.tread - 0.01),
    mx = dir > 0 ? THREE.MathUtils.clamp(t.split - (st.mx - s.split), t.x1 + 6, t.split - 6) : THREE.MathUtils.clamp(t.split + (s.split - st.mx), t.split + 6, t.x2 - 6),
    mz = (dir > 0 ? t.downStart : t.upStart) - d,
    to = new THREE.Vector3((mx - center[0]) * baseScale * factor, eye.y - dir * s.risers * s.rise, (mz - center[1]) * baseScale * factor),
    look = [yaw + Math.PI, pitch];
  setFloor(next.id);
  mode = 'walk';
  eye.copy(to);
  [yaw, pitch] = look;
  layers();
  status();
  frameCamera();
  stairFade.classList.add('show');
  void stairFade.offsetWidth;
  stairFade.classList.remove('show');
}
const mini = $('minimap'),
  mg = mini.getContext('2d'),
  miniP = (x, z) => [((x - 230) / 1550) * 340 + 20, ((z - 20) / 1640) * 340 + 12];
function drawMini() {
  if (current === 'all') return;
  const f = floors[current];
  mg.clearRect(0, 0, 380, 380);
  mg.fillStyle = '#e0e9eb';
  mg.beginPath();
  f.footprint.forEach((p, i) => {
    let q = miniP(...p);
    i ? mg.lineTo(...q) : mg.moveTo(...q);
  });
  mg.closePath();
  mg.fill();
  mg.strokeStyle = '#7c919b';
  mg.lineWidth = 1.6;
  for (const [x, z, u, v] of f.walls) {
    mg.beginPath();
    mg.moveTo(...miniP(x, z));
    mg.lineTo(...miniP(u, v));
    mg.stroke();
  }
  for (const e of f.equipment) {
    let p = miniP(e.x, e.z);
    mg.save();
    mg.translate(...p);
    mg.rotate((e.a * Math.PI) / 180);
    mg.fillStyle = ['cool', 'chiller', 'pump'].includes(e.kind)
      ? '#76a89f'
      : e.kind === 'panel'
        ? '#b8a172'
        : '#5b7481';
    mg.fillRect((-e.w / 1550) * 170, (-e.d / 1640) * 170, (e.w / 1550) * 340, (e.d / 1640) * 340);
    mg.restore();
  }
  const v = mode === 'walk' ? eye : target,
    p = miniP(v.x / factor / baseScale + center[0], v.z / factor / baseScale + center[1]);
  mg.strokeStyle = '#0284c7';
  mg.fillStyle = '#0284c7';
  mg.lineWidth = 3;
  mg.beginPath();
  mg.arc(...p, 7, 0, Math.PI * 2);
  mode === 'walk' ? mg.fill() : mg.stroke();
  if (mode === 'walk') {
    mg.beginPath();
    mg.moveTo(...p);
    mg.lineTo(p[0] - Math.sin(yaw) * 22, p[1] - Math.cos(yaw) * 22);
    mg.stroke();
  }
  mg.fillStyle = '#3c5967';
  mg.font = '17px Segoe UI';
  mg.fillText(f.name.toUpperCase(), 20, 373);
}
mini.onclick = e => {
  let b = mini.getBoundingClientRect(),
    x = ((((e.clientX - b.left) / b.width) * 380 - 20) / 340) * 1550 + 230,
    z = ((((e.clientY - b.top) / b.height) * 380 - 12) / 340) * 1640 + 20,
    p = P(x, z);
  if (mode === 'walk') {
    if (free(p[0] * factor, p[1] * factor) && !stairAt(p[0] * factor, p[1] * factor)) {
      eye.set(p[0] * factor, 1.65, p[1] * factor);
      status();
    } else $('status').textContent = 'Escolha um corredor livre no minimapa.';
  } else target.set(p[0] * factor, 0, p[1] * factor);
  frameCamera();
};
function shortTitle(d) {
  return d.name
    .replace('ON-', '')
    .replace('TOTV020A02-', '')
    .replace('-PRI-', ' · ')
    .replace('-F01-R00-', ' · ')
    .replace('-F01-R02-', ' · ')
    .replace('.pdf', '');
}
function normalized(v) {
  return v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
function renderLibrary() {
  const q = normalized($('search').value),
    cat = $('docCategory').value,
    fl = $('docFloor').value;
  const docs = DATA.catalog.filter(
    d =>
      (cat === 'all' || d.category === cat) &&
      (fl === 'all' || d.floor === fl || (d.floor === 'geral' && fl !== 'geral')) &&
      normalized(d.name + ' ' + d.category + ' ' + d.status + ' ' + d.note).includes(q)
  );
  $('docList').replaceChildren();
  for (const d of docs) {
    const b = document.createElement('button');
    b.className = 'docCard';
    const t = document.createElement('strong');
    t.textContent = shortTitle(d);
    const meta = document.createElement('small');
    meta.textContent =
      d.category + ' · ' + (floors[d.floor]?.name || 'Geral') + ' · ' + d.pages + ' página' + (d.pages > 1 ? 's' : '');
    const st = document.createElement('small');
    st.textContent = d.status;
    if (d.status === 'Sem desenho visível') st.className = 'warn';
    b.append(t, meta, st);
    b.onclick = () => openDoc(d.id);
    $('docList').append(b);
  }
  $('libraryCount').textContent =
    docs.length + ' de 50 documentos · 155 páginas no conjunto · 11 arquivos sem desenho visível';
}
function library(f = 'all') {
  $('docFloor').value = f;
  $('search').value = '';
  $('docCategory').value = 'all';
  renderLibrary();
  $('library').showModal();
}
let activeDoc = null;
function openDoc(id) {
  const d = docById[id];
  if (!d) return;
  activeDoc = d;
  $('docTitle').textContent = d.name;
  // Na versão web os documentos confidenciais não são publicados: sem url/preview, só os dados descritivos aparecem.
  $('docPreview').hidden = !d.preview;
  if (d.preview) $('docPreview').src = d.preview;
  else $('docPreview').removeAttribute('src');
  $('pdfLink').hidden = !d.url;
  if (d.url) {
    $('pdfLink').href = d.url + '#page=' + d.page;
    $('pdfLink').textContent = 'Abrir PDF completo · ' + d.pages + ' páginas';
  }
  $('docNote').textContent =
    d.status +
    ' · ' +
    d.note +
    (d.preview ? ' Prévia: página ' + d.page + '.' : ' Documento disponível somente no aplicativo instalado.');
  $('locateDoc').disabled = !floors[d.floor];
  if (!$('documentDialog').open) $('documentDialog').showModal();
}
$('locateDoc').onclick = () => {
  if (!activeDoc || !floors[activeDoc.floor]) return;
  $('documentDialog').close();
  $('library').close();
  setFloor(activeDoc.floor);
};
for (const id of ['search', 'docCategory', 'docFloor'])
  $(id).addEventListener(id === 'search' ? 'input' : 'change', renderLibrary);
$('aboutBtn').onclick = $('aboutSide').onclick = () => $('aboutDialog').showModal();
document.querySelectorAll('[data-close]').forEach(b => (b.onclick = () => $(b.dataset.close).close()));
$('mobileBtn').onclick = () => document.body.classList.toggle('menu');
new MutationObserver(() => $('mobileBtn').setAttribute('aria-expanded', document.body.classList.contains('menu'))).observe(
  document.body,
  {attributeFilter: ['class']}
);
$('fullBtn').onclick = async () => {
  try {
    document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen();
  } catch (e) {
    $('status').textContent = 'Use F11 para tela cheia.';
  }
};
$('shotBtn').onclick = () => {
  if (window.renderModel) window.renderModel();
  else renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = 'MundiData-integrado-' + current + '.png';
  a.href = cv.toDataURL('image/png');
  a.click();
};
function labelSizes() {
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  for (const s of labelSprites) {
    const p = new THREE.Vector3();
    s.getWorldPosition(p);
    let depth = -p.applyMatrix4(camera.matrixWorldInverse).z;
    const h =
      ((Math.abs(depth) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / stage.clientHeight) *
      (s.userData.floorLabel ? 31 : 25) *
      (stage.clientWidth < 600 ? 0.8 : 1);
    s.scale.set((h * s.userData.ratio) / factor, h, 1);
  }
}
let last = performance.now(),
  frames = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (mode === 'walk' && !document.querySelector('dialog[open]')) {
    let f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - joy.y,
      r = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),
      m = Math.hypot(f, r),
      speed = ((keys.shift ? 5 : 2.2) * dt * Math.min(1, m)) / (m || 1);
    yaw -= joy.x * 1.8 * dt;
    let dx = (-Math.sin(yaw) * f + Math.cos(yaw) * r) * speed,
      dz = (-Math.cos(yaw) * f - Math.sin(yaw) * r) * speed;
    // Só passa para onde o piso muda no máximo um degrau (não cai no vão nem sobe pela lateral do lance).
    const step = (x, z) => free(x, z) && Math.abs(groundAt(x, z) - groundAt(eye.x, eye.z)) < 0.3;
    if (step(eye.x + dx, eye.z)) eye.x += dx;
    if (step(eye.x, eye.z + dz)) eye.z += dz;
    const st = stairAt(eye.x, eye.z);
    if (st && (st.flight === 'up' ? st.d > stairSwitch * st.s.tread : st.d >= (st.s.risers - 1 - stairSwitch) * st.s.tread))
      stairFloor(st);
    eye.y += (groundAt(eye.x, eye.z) + 1.65 - eye.y) * Math.min(1, dt * 12);
    frameCamera();
  }
  labelSizes();
  if (window.renderModel) window.renderModel();
  else renderer.render(scene, camera);
  if (frames++ % 4 === 0) drawMini();
}
resize();
setFloor('all');
$('loading').style.display = 'none';
animate(performance.now());
window.modelDebug = {
  DATA,
  floors,
  scene,
  camera,
  P,
  free,
  setFloor,
  setMode,
  openDoc,
  showObject,
  frameCamera,
  getCurrent: () => current,
  getEye: () => eye.clone(),
  getFactor: () => factor
};
