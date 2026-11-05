// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, renderer, scene, sun, materials, baseScale, floors, wallMeshes, rackTex, rackFace, visible
// Usa de ferramentas.js: notice
// Usado por: exaustores.js, subestacao.js, circulacao.js, escada.js, corredor-e-portas.js, sala-ups.js, qdac-subsolo1.js, areas-externas.js, subsolo2-acabamento.js, cobertura-cag.js, sombras-e-rampa.js, patio-diesel.js, personalizar.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
'use strict';
// Acabamentos e movimentos ilustrativos, sem conexão com telemetria.
const visualRotors = [],
  visualLights = [],
  visualVibrations = [];
let visualTime = 0,
  visualRunning = true;
function surface(draw, w = 512, h = 512, color = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
let noiseSeed = 173;
function randomSurface() {
  noiseSeed = (noiseSeed * 1664525 + 1013904223) >>> 0;
  return noiseSeed / 4294967296;
}
const plaster = surface((g, w, h) => {
  g.fillStyle = '#eeeae1';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) {
    const v = 180 + Math.floor(randomSurface() * 65);
    g.fillStyle = `rgba(${v},${v},${v},.15)`;
    g.fillRect(randomSurface() * w, randomSurface() * h, 1, 1);
  }
});
const grain = surface(
  (g, w, h) => {
    g.fillStyle = '#999999';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30000; i++) {
      const v = 90 + Math.floor(randomSurface() * 100);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(randomSurface() * w, randomSurface() * h, 1, 1);
    }
  },
  256,
  256,
  false
);
materials.wall.color.set('#f5f2ea');
materials.wall.map = plaster;
materials.wall.bumpMap = grain;
materials.wall.bumpScale = 0.002;
materials.wall.roughness = 0.92;
materials.column.color.set('#d6d4ce');
materials.column.bumpMap = grain;
materials.column.bumpScale = 0.003;
materials.column.roughness = 0.86;
const paintColors = {
  rack: '#27313b',
  ups: '#3e4952',
  battery: '#40474b',
  cool: '#c2cbd0',
  panel: '#c7c9c6',
  transformer: '#697b85',
  tank: '#c9cbd0',
  chiller: '#b0c3c4',
  pump: '#326d80',
  generator: '#476d64',
  fan: '#a0afb1',
  louver: '#9cabad'
};
for (const [kind, color] of Object.entries(paintColors)) {
  const m = materials[kind];
  m.color.set(color);
  m.metalness = kind === 'tank' ? 0.65 : 0.32;
  m.roughness = kind === 'tank' ? 0.28 : 0.48;
  m.bumpMap = grain;
  m.bumpScale = 0.0006;
}
const rackPanel = surface(
  (g, w, h) => {
    g.fillStyle = '#111b24';
    g.fillRect(0, 0, w, h);
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#43515d');
    grad.addColorStop(0.1, '#1c2731');
    grad.addColorStop(0.85, '#273640');
    grad.addColorStop(1, '#51616b');
    g.fillStyle = grad;
    g.fillRect(8, 5, w - 16, h - 10);
    for (let row = 0; row < 22; row++) {
      const y = 15 + row * 22;
      g.fillStyle = '#0a1016';
      g.fillRect(20, y, w - 40, 20);
      g.fillStyle = '#35414a';
      g.fillRect(24, y + 2, w - 48, 16);
      g.fillStyle = '#0c1319';
      for (let x = 35; x < w - 55; x += 8) for (let k = 0; k < 2; k++) g.fillRect(x, y + 5 + k * 5, 4, 2);
      g.fillStyle = '#91a0a8';
      g.fillRect(26, y + 5, 3, 9);
      g.fillRect(w - 30, y + 5, 3, 9);
      g.fillStyle = '#151f29';
      g.fillRect(w - 54, y + 5, 16, 8);
      g.fillStyle = '#9ba9b0';
      g.font = '5px monospace';
      g.fillText(String(row + 1).padStart(2, '0'), w - 49, y + 11);
    }
    g.strokeStyle = '#63717a';
    g.strokeRect(8.5, 5.5, w - 17, h - 11);
  },
  256,
  512
);
rackFace.map = rackPanel;
rackFace.metalness = 0.45;
rackFace.roughness = 0.48;
rackFace.needsUpdate = true;
const cabinet = surface((g, w, h) => {
  let d = g.createLinearGradient(0, 0, w, h);
  d.addColorStop(0, '#dfe3e3');
  d.addColorStop(1, '#a2adb3');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6c7e87';
  g.lineWidth = 2;
  g.strokeRect(10, 10, w - 20, h - 20);
  g.beginPath();
  g.moveTo(w / 2, 12);
  g.lineTo(w / 2, h - 12);
  g.stroke();
  g.fillStyle = '#1c2e36';
  g.fillRect(32, 38, 104, 65);
  g.fillStyle = '#598c93';
  g.fillRect(39, 45, 90, 43);
  g.fillStyle = '#a4d4c4';
  g.font = '12px monospace';
  g.fillText('VISUAL', 48, 70);
  g.fillStyle = '#4a555b';
  g.fillRect(w / 2 - 18, h * 0.5, 7, 48);
  for (let y = h - 100; y < h - 30; y += 9) g.fillRect(25, y, w - 50, 3);
  g.fillStyle = '#d5b451';
  g.beginPath();
  g.moveTo(w - 60, 48);
  g.lineTo(w - 38, 85);
  g.lineTo(w - 82, 85);
  g.fill();
  g.fillStyle = '#363b36';
  g.font = 'bold 22px sans-serif';
  g.fillText('!', w - 63, 80);
});
const cabinetMat = new THREE.MeshStandardMaterial({map: cabinet, metalness: 0.35, roughness: 0.5});
const grille = surface((g, w, h) => {
  g.fillStyle = '#37434a';
  g.fillRect(0, 0, w, h);
  for (let y = 5; y < h; y += 10) {
    g.fillStyle = '#17242b';
    g.fillRect(5, y, w - 10, 5);
    g.fillStyle = '#87949a';
    g.fillRect(5, y + 5, w - 10, 1);
  }
});
const grilleMat = new THREE.MeshStandardMaterial({map: grille, metalness: 0.6, roughness: 0.45});
const steel = new THREE.MeshStandardMaterial({color: 0x9ba8ad, metalness: 0.72, roughness: 0.3}),
  darkSteel = new THREE.MeshStandardMaterial({color: 0x29373e, metalness: 0.65, roughness: 0.45}),
  trimMat = new THREE.MeshStandardMaterial({color: 0x8b9494, metalness: 0.18, roughness: 0.65});
for (const m of wallMeshes) {
  const a = m.geometry.attributes,
    normal = a.normal,
    uv = a.uv,
    pos = a.position;
  for (let i = 0; i < uv.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    uv.setXY(i, (Math.abs(normal.getX(i)) > 0.5 ? z : x) * 2, (Math.abs(normal.getY(i)) > 0.5 ? z : y) * 2);
  }
  uv.needsUpdate = true;
  const size = m.geometry.parameters;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(size.width + 0.012, 0.1, size.depth + 0.012), trimMat);
  trim.position.y = -size.height / 2 + 0.05;
  trim.receiveShadow = true;
  m.add(trim);
}
function addMesh(parent, geo, material, x, y, z) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const glowMaterials = Array.from(
  {length: 6},
  (_, i) =>
    new THREE.MeshStandardMaterial({
      color: 0x183c32,
      emissive: i === 5 ? 0xffb347 : 0x65edbd,
      emissiveIntensity: 1.4,
      roughness: 0.35
    })
);
const ledBatches = new Map();
function led(parent, x, y, z, i, side = false) {
  const group = parent.parent;
  if (!ledBatches.has(group))
    ledBatches.set(
      group,
      Array.from({length: 6}, () => [])
    );
  const transform = new THREE.Object3D();
  transform.position.set(x, y, z);
  if (side) transform.rotation.y = Math.PI / 2;
  transform.updateMatrix();
  parent.updateMatrix();
  ledBatches.get(group)[i % 6].push(new THREE.Matrix4().multiplyMatrices(parent.matrix, transform.matrix));
}

function rotor(parent, x, y, z, r) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  const blades = new THREE.InstancedMesh(new THREE.BoxGeometry(r * 0.82, 0.018, r * 0.24), steel, 5);
  const transform = new THREE.Object3D();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    transform.position.set(Math.cos(a) * r * 0.49, 0, Math.sin(a) * r * 0.49);
    transform.rotation.set(0.12, -a, 0.22);
    transform.updateMatrix();
    blades.setMatrixAt(i, transform.matrix);
  }
  group.add(blades);
  addMesh(group, new THREE.CylinderGeometry(r * 0.18, r * 0.18, 0.07, 12), darkSteel, 0, 0.01, 0);
  const ring = addMesh(parent, new THREE.TorusGeometry(r, 0.025, 6, 32), steel, x, y + 0.025, z);
  ring.rotation.x = Math.PI / 2;
  visualRotors.push(group);
}
let equipmentIndex = 0;
for (const f of Object.values(floors)) {
  for (let i = 0; i < f.equipment.length; i++) {
    const e = f.equipment[i],
      mesh = f.equipGroup.children[i];
    if (!mesh) continue;
    const w = (e.w - 0.8) * baseScale,
      d = (e.d - 0.8) * baseScale,
      h = e.h;
    const phase = equipmentIndex++ % 6;
    if (['panel', 'cool', 'louver'].includes(e.kind)) {
      for (const c of mesh.children)
        if (c.geometry?.type === 'PlaneGeometry') c.material = e.kind === 'panel' ? cabinetMat : grilleMat;
    }
    if (['rack', 'ups', 'battery'].includes(e.kind)) {
      for (let j = 0; j < 12; j++) led(mesh, w / 2 + 0.006, -h * 0.39 + j * h * 0.069, d * 0.31, (j + phase) % 6, true);
    }
    // USCAs (subestacao.js), QDAC e ATS do 1º subsolo (qdac-subsolo1.js) têm acabamento próprio conforme fotografia,
    // sem as três luzes genéricas.
    const ownFinish = ['USCA A', 'USCA B'].includes(e.name) || /^(QDAC-|ATS · climatização)/.test(e.name);
    if (['panel', 'cool', 'generator', 'pump', 'chiller', 'ups'].includes(e.kind) && !ownFinish) {
      for (let j = 0; j < 3; j++) led(mesh, -w * 0.28 + j * 0.045, h * 0.3, d / 2 + 0.012, j + phase);
    }
    if (['chiller', 'fan'].includes(e.kind)) {
      const n = e.kind === 'chiller' ? 5 : 1;
      for (let j = 0; j < n; j++) {
        const r = Math.min(e.d, e.w / n) * baseScale * 0.3;
        rotor(mesh, ((j - (n - 1) / 2) * e.w * baseScale) / n, h / 2 + 0.08, 0, r);
      }
    }
    if (['chiller', 'generator'].includes(e.kind)) {
      for (const sign of [-1, 1]) {
        const face = addMesh(
          mesh,
          new THREE.PlaneGeometry(w * 0.94, h * 0.62),
          grilleMat,
          0,
          0,
          sign * (d / 2 + 0.005)
        );
        if (sign < 0) face.rotation.y = Math.PI;
      }
      for (let j = 1; j < 4; j++)
        addMesh(mesh, new THREE.BoxGeometry(0.025, h * 0.92, d + 0.02), steel, -w / 2 + (w * j) / 4, 0, 0);
    }
    if (e.kind === 'pump') {
      const r = Math.min(w, d) * 0.25;
      rotor(mesh, 0, h / 2 + 0.075, 0, r);
    }
    if (e.kind === 'generator') {
      const cap = addMesh(
        mesh,
        new THREE.CylinderGeometry(0.085, 0.085, 0.38, 16),
        darkSteel,
        w * 0.28,
        h / 2 + 0.18,
        0
      );
      const block = mesh.children.find(c => c.geometry?.type === 'BoxGeometry');
      if (block) visualVibrations.push({mesh: block, y: block.position.y, phase});
    }
    if (e.kind === 'tank') {
      for (const y of [-h * 0.3, h * 0.3]) {
        const ring = addMesh(
          mesh,
          new THREE.TorusGeometry((e.w * baseScale) / 2 + 0.008, 0.025, 6, 48),
          steel,
          0,
          y,
          0
        );
        ring.rotation.x = Math.PI / 2;
      }
      addMesh(mesh, new THREE.CylinderGeometry(0.12, 0.12, 0.15, 16), darkSteel, 0, h / 2 + 0.075, 0);
    }
    if (['panel', 'ups', 'cool', 'generator', 'chiller'].includes(e.kind)) {
      const plinth = addMesh(mesh, new THREE.BoxGeometry(w + 0.025, 0.09, d + 0.025), darkSteel, 0, -h / 2 + 0.045, 0);
      plinth.receiveShadow = true;
    }
  }
}
for (const [group, batches] of ledBatches)
  for (let i = 0; i < 6; i++) {
    const matrices = batches[i];
    if (!matrices.length) continue;
    const batch = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.025, 0.014), glowMaterials[i], matrices.length);
    matrices.forEach((m, j) => batch.setMatrixAt(j, m));
    group.add(batch);
  }
// Um ambiente de luz suave, gerado localmente, fornece reflexos nos metais.
const studio = surface(
  (g, w, h) => {
    const a = g.createLinearGradient(0, 0, 0, h);
    a.addColorStop(0, '#a2b3c5');
    a.addColorStop(0.45, '#e0e4e3');
    a.addColorStop(0.52, '#9da9ae');
    a.addColorStop(1, '#556574');
    g.fillStyle = a;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.fillRect(120, 100, 110, 170);
    g.fillRect(650, 130, 220, 95);
  },
  1024,
  512
);
studio.mapping = THREE.EquirectangularReflectionMapping;
const pmrem = new THREE.PMREMGenerator(renderer);
const env = pmrem.fromEquirectangular(studio);
scene.environment = env.texture;
studio.dispose();
pmrem.dispose();
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
sun.intensity = 1.8;
scene.children.find(o => o.isHemisphereLight).intensity = 1.6;
const controls = document.createElement('section');
controls.innerHTML =
  '<h2>Funcionamento ilustrativo</h2><label class="layer">Animar equipamentos<input id="animateEquipment" type="checkbox" checked></label><label class="layer">Detalhes de acabamento<input id="finishEquipment" type="checkbox" checked></label><p class="small">Ventoinhas, luzes e vibração representam uma simulação visual. Sem dados de operação real.</p>';
$('assetsBtn').closest('section').after(controls);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduceMotion) {
  visualRunning = false;
  $('animateEquipment').checked = false;
}
$('animateEquipment').onchange = e => (visualRunning = e.target.checked);
$('finishEquipment').onchange = e => {
  const on = e.target.checked;
  materials.wall.map = on ? plaster : null;
  materials.wall.bumpMap = on ? grain : null;
  materials.wall.needsUpdate = true;
  scene.environment = on ? env.texture : null;
  for (const k of Object.keys(paintColors)) {
    materials[k].bumpMap = on ? grain : null;
    materials[k].needsUpdate = true;
  }
  rackFace.map = on ? rackPanel : rackTex;
  rackFace.needsUpdate = true;
};
let visualPrevious = performance.now();
function animateVisual(now) {
  requestAnimationFrame(animateVisual);
  const dt = Math.min((now - visualPrevious) / 1000, 0.05);
  visualPrevious = now;
  if (!visualRunning || document.hidden) return;
  visualTime += dt;
  for (const r of visualRotors) if (visible(r)) r.rotation.y += dt * 6;
  for (let i = 0; i < glowMaterials.length; i++)
    glowMaterials[i].emissiveIntensity = 0.65 + (Math.sin(visualTime * (2 + i * 0.27) + i * 1.8) > 0.2 ? 1.3 : 0.1);
  for (const v of visualVibrations)
    if (visible(v.mesh)) v.mesh.position.y = v.y + Math.sin(visualTime * 38 + v.phase) * 0.0015;
}
requestAnimationFrame(animateVisual);
window.visualDebug = {
  rotors: visualRotors,
  lights: glowMaterials,
  vibrations: visualVibrations,
  getTime: () => visualTime
};

// Preferência do fundo, independente dos materiais e da iluminação da planta.
const surroundStorageKey = 'mundidata-viewport-theme';
// Fundo escuro em degradê diagonal (cantos escuros, faixa azul-marinho ao centro), também usado na tela de carregamento.
const darkGradientStops = window.CONFIGURACAO_3D.fundoEscuroGradiente;
let darkGradient = null;
if (Array.isArray(darkGradientStops) && darkGradientStops.length > 1) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d'),
    gradient = g.createLinearGradient(0, 0, c.width, c.height);
  darkGradientStops.forEach((color, i) => gradient.addColorStop(i / (darkGradientStops.length - 1), color));
  g.fillStyle = gradient;
  g.fillRect(0, 0, c.width, c.height);
  darkGradient = new THREE.CanvasTexture(c);
  darkGradient.colorSpace = THREE.SRGBColorSpace;
  document.documentElement.style.setProperty(
    '--dark-stage-gradient',
    `linear-gradient(to bottom right, ${darkGradientStops.join(', ')})`
  );
}
function applySurroundings(dark) {
  document.body.classList.toggle('dark-surroundings', dark);
  $('darkSurroundings').checked = dark;
  renderer.setClearColor(dark ? window.CONFIGURACAO_3D.fundoEscuro : window.CONFIGURACAO_3D.fundoClaro);
  scene.background = dark ? darkGradient : null;
  renderer.toneMappingExposure = dark ? 0.94 : 0.96;
}
// Sem preferência salva, vale modoEscuroPadrao de edicao/configuracoes.js.
let storedSurroundings = !!window.CONFIGURACAO_3D.modoEscuroPadrao;
try {
  const saved = localStorage.getItem(surroundStorageKey);
  if (saved) storedSurroundings = saved === 'dark';
} catch (e) {}
applySurroundings(storedSurroundings);
$('darkSurroundings').addEventListener('change', e => {
  applySurroundings(e.target.checked);
  try {
    localStorage.setItem(surroundStorageKey, e.target.checked ? 'dark' : 'light');
  } catch (err) {
    notice('Modo aplicado nesta sessão. Não foi possível salvar a preferência.');
  }
});
