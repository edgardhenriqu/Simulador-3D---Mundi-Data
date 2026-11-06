// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, baseScale, P, height, current, mode, floors
// Usa de visual.js: surface, grain, trimMat, addMesh
// Usa de subestacao.js: mtBlack, ceilingSteel, lightMat, columnConcrete
// Usa de sala-ups.js: agentRed
// ----
// Acabamento do 2º subsolo: piso, pilares, laje aparente, tubulações e barrilete.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
// 2º subsolo (fotos): piso de concreto liso com ralos, pilares de concreto com placa de identificação, laje aparente
// com vigas e nervuras metálicas, tubulações isoladas e luminárias, barrilete e tubulações isoladas na parede oeste,
// e extintor junto a um pilar.
const s2 = floors.s2,
  s2Root = s2.root,
  // O piso-base já recebeu o material de placas (floorTileMaterial); localiza pela geometria.
  s2Floor = s2Root.children.find(c => c.geometry?.type === 'ShapeGeometry' && c.position.y < 0);
if (s2Floor)
  s2Floor.material = new THREE.MeshStandardMaterial({color: 0x8c8f8a, roughness: 0.9, bumpMap: grain, bumpScale: 0.002});
// Ralos no piso.
for (const [x, z] of [
  [640, 760],
  [860, 900],
  [700, 1150],
  [1000, 1200]
]) {
  const q = P(x, z);
  addMesh(s2Root, new THREE.BoxGeometry(0.3, 0.006, 0.3), new THREE.MeshStandardMaterial({color: 0x2a2f30, roughness: 0.7}), q[0], 0.003, q[1]);
}
// Pilares em concreto aparente, sem rodapé, com placa branca de identificação.
const s2ColumnPlate = new THREE.MeshStandardMaterial({
  map: surface(
    (g, w, h) => {
      g.fillStyle = '#f2f3f1';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2c3135';
      g.font = 'bold 34px Arial';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('2SS', w / 2, h / 2);
    },
    128,
    56
  ),
  roughness: 0.5
});
for (const [x, z, size] of s2.columns) {
  const q = P(x, z),
    column = s2.wallGroup.children.find(m => Math.abs(m.position.x - q[0]) < 0.01 && Math.abs(m.position.z - q[1]) < 0.01);
  if (!column) continue;
  column.material = columnConcrete;
  for (const child of [...column.children]) if (child.material === trimMat) column.remove(child);
  addMesh(s2Root, new THREE.PlaneGeometry(0.26, 0.11), s2ColumnPlate, q[0], 1.8, q[1] + (size * baseScale) / 2 + 0.004);
}
// Laje aparente: vigas principais nas linhas de pilares, nervuras metálicas, tubos isolados e luminárias.
// Visíveis só ao caminhar no 2º subsolo (como o forro dos demais trechos).
const s2Ceiling = new THREE.Group(),
  beamSteel = new THREE.MeshStandardMaterial({color: 0x3f4648, roughness: 0.6, metalness: 0.4}),
  insulatedPipe = new THREE.MeshStandardMaterial({color: 0xc9cdcc, roughness: 0.35, metalness: 0.55});
s2Root.add(s2Ceiling);
// Laje de concreto aparente sobre todo o pavimento.
const s2SlabShape = new THREE.Shape();
s2.footprint.forEach((v, i) => {
  const p = P(...v);
  i ? s2SlabShape.lineTo(p[0], -p[1]) : s2SlabShape.moveTo(p[0], -p[1]);
});
// Vão da escada (x 1060–1186, z 560–732): fica aberto para a escada subir ao 1º subsolo.
const s2StairHole = [1060, 560, 1186, 732];
s2SlabShape.holes.push(
  new THREE.Path(
    [
      [s2StairHole[0], s2StairHole[1]],
      [s2StairHole[2], s2StairHole[1]],
      [s2StairHole[2], s2StairHole[3]],
      [s2StairHole[0], s2StairHole[3]]
    ].map(v => {
      const p = P(...v);
      return new THREE.Vector2(p[0], -p[1]);
    })
  )
);
const s2Slab = new THREE.Mesh(new THREE.ShapeGeometry(s2SlabShape), new THREE.MeshStandardMaterial({color: 0xb4b7b2, roughness: 0.95, side: THREE.DoubleSide, bumpMap: grain, bumpScale: 0.002}));
s2Slab.geometry.rotateX(-Math.PI / 2);
s2Slab.position.y = 0.002;
s2Ceiling.add(s2Slab);
const s2X1 = 400,
  s2X2 = 1180,
  s2Z1 = 585,
  s2Z2 = 1590;
for (const z of [698, 1002, 1304]) {
  const a = P(s2X1, z),
    b = P(z < s2StairHole[3] ? s2StairHole[0] : s2X2, z);
  addMesh(s2Ceiling, new THREE.BoxGeometry(b[0] - a[0], 0.4, 0.18), beamSteel, (a[0] + b[0]) / 2, -0.2, a[1]);
}
for (const x of [532, 750, 970]) {
  const a = P(x, s2Z1),
    b = P(x, s2Z2);
  addMesh(s2Ceiling, new THREE.BoxGeometry(0.18, 0.4, b[1] - a[1]), beamSteel, a[0], -0.2, (a[1] + b[1]) / 2);
}
for (let x = s2X1 + 20; x < s2X2; x += 36) {
  const a = P(x, x > s2StairHole[0] - 5 ? s2StairHole[3] : s2Z1),
    b = P(x, s2Z2);
  addMesh(s2Ceiling, new THREE.BoxGeometry(0.07, 0.18, b[1] - a[1]), beamSteel, a[0], -0.09, (a[1] + b[1]) / 2);
}
for (const [z, y] of [
  [640, -0.55],
  [652, -0.55],
  [900, -0.5],
  [1180, -0.5]
]) {
  const a = P(s2X1, z),
    b = P(z < s2StairHole[3] ? s2StairHole[0] : s2X2, z),
    pipe = addMesh(s2Ceiling, new THREE.CylinderGeometry(0.08, 0.08, b[0] - a[0], 14), insulatedPipe, (a[0] + b[0]) / 2, y, a[1]);
  pipe.rotation.z = Math.PI / 2;
}
for (let x = 470; x < 1160; x += 110)
  for (const z of [780, 1080, 1420]) {
    const q = P(x, z);
    addMesh(s2Ceiling, new THREE.BoxGeometry(1.25, 0.05, 0.16), ceilingSteel, q[0], -0.62, q[1]);
    addMesh(s2Ceiling, new THREE.BoxGeometry(1.15, 0.012, 0.1), lightMat, q[0], -0.65, q[1]);
  }
function updateS2Ceiling() {
  requestAnimationFrame(updateS2Ceiling);
  s2Ceiling.position.y = height;
  s2Ceiling.visible = current === 's2' && mode === 'walk' && $('substationCeiling').checked;
}
updateS2Ceiling();
// Tubulações isoladas presas na parede oeste (divisa de 298,102 a 389,1610), em três alturas, com abraçadeiras,
// seguindo do barrilete até perto da parede sul.
const westWallX = z => 298 + ((389 - 298) * (z - 102)) / (1610 - 102) + 15,
  pipeZ1 = 620,
  pipeZ2 = 1560,
  wpA = P(westWallX(pipeZ1), pipeZ1),
  wpB = P(westWallX(pipeZ2), pipeZ2),
  wpLen = Math.hypot(wpB[0] - wpA[0], wpB[1] - wpA[1]),
  wpAngle = Math.atan2(wpB[0] - wpA[0], wpB[1] - wpA[1]);
for (const y of [0.45, 0.85, 1.25, 2.1]) {
  const pipe = addMesh(s2Root, new THREE.CylinderGeometry(0.1, 0.1, wpLen, 14), insulatedPipe, (wpA[0] + wpB[0]) / 2, y, (wpA[1] + wpB[1]) / 2);
  pipe.rotation.set(Math.PI / 2, 0, 0);
  pipe.rotation.y = wpAngle;
  pipe.rotation.order = 'YXZ';
}
for (let i = 0; i <= Math.round(wpLen / 1.5); i++) {
  const t = i / Math.round(wpLen / 1.5),
    bracket = addMesh(s2Root, new THREE.BoxGeometry(0.4, 2.2, 0.05), beamSteel, wpA[0] + (wpB[0] - wpA[0]) * t - 0.1, 1.1, wpA[1] + (wpB[1] - wpA[1]) * t);
  bracket.rotation.y = wpAngle;
}
s2.obstacles.push({x: (wpA[0] + wpB[0]) / 2, z: (wpA[1] + wpB[1]) / 2, w: 0.5, d: wpLen, a: -wpAngle});
// Barrilete de tubulações isoladas junto à parede interna (trecho oeste): três coletores horizontais sobre cavaletes,
// prumadas com registros subindo até a laje e etiquetas coloridas.
const manifoldX1 = 360,
  manifoldX2 = 545,
  manifoldZ = 600,
  mA = P(manifoldX1, manifoldZ),
  mB = P(manifoldX2, manifoldZ),
  mLen = mB[0] - mA[0];
for (const y of [0.45, 0.85, 1.25]) {
  const header = addMesh(s2Root, new THREE.CylinderGeometry(0.11, 0.11, mLen, 16), insulatedPipe, (mA[0] + mB[0]) / 2, y, mA[1]);
  header.rotation.z = Math.PI / 2;
}
for (let i = 0; i <= Math.round(mLen / 1.2); i++) {
  const x = mA[0] + (mLen * i) / Math.round(mLen / 1.2);
  addMesh(s2Root, new THREE.BoxGeometry(0.06, 1.45, 0.5), beamSteel, x, 0.725, mA[1]);
}
const labelColors = [0x2f7fd0, 0xd23b2f, 0x2e9d57, 0xe0b21b];
for (let i = 0; i < 6; i++) {
  const x = mA[0] + 0.4 + i * ((mLen - 0.8) / 5),
    riser = addMesh(s2Root, new THREE.CylinderGeometry(0.09, 0.09, height - 1.25, 14), insulatedPipe, x, 1.25 + (height - 1.25) / 2, mA[1] + 0.12);
  riser.castShadow = true;
  addMesh(s2Root, new THREE.CylinderGeometry(0.13, 0.13, 0.16, 16), beamSteel, x, 1.7, mA[1] + 0.12);
  const wheel = addMesh(s2Root, new THREE.TorusGeometry(0.1, 0.012, 6, 18), new THREE.MeshStandardMaterial({color: 0x2b3a6b, roughness: 0.5}), x, 1.7, mA[1] + 0.3);
  wheel.rotation.y = 0;
  addMesh(s2Root, new THREE.CylinderGeometry(0.0915, 0.0915, 0.12, 14, 1, true), new THREE.MeshStandardMaterial({color: labelColors[i % 4], side: THREE.DoubleSide}), x, 2.1, mA[1] + 0.12);
}
s2.obstacles.push({x: (mA[0] + mB[0]) / 2, z: mA[1], w: mLen + 0.2, d: 0.7, a: 0});
// Extintor no piso junto ao pilar (750, 1002), com mangueira em laço.
const s2Ext = P(737, 1016);
addMesh(s2Root, new THREE.CylinderGeometry(0.085, 0.085, 0.55, 20), agentRed, s2Ext[0], 0.3, s2Ext[1]);
addMesh(s2Root, new THREE.SphereGeometry(0.085, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), agentRed, s2Ext[0], 0.575, s2Ext[1]);
addMesh(s2Root, new THREE.CylinderGeometry(0.02, 0.025, 0.08, 10), mtBlack, s2Ext[0], 0.68, s2Ext[1]);
const s2Hose = addMesh(s2Root, new THREE.TorusGeometry(0.12, 0.012, 6, 20), mtBlack, s2Ext[0] + 0.05, 0.78, s2Ext[1]);
s2Hose.rotation.y = Math.PI / 2;
s2.obstacles.push({x: s2Ext[0], z: s2Ext[1], w: 0.22, d: 0.22, a: 0});
window.entranceDebug.secondBasement = {ceiling: s2Ceiling};
// Mais tubulações isoladas na parede sul do 2º subsolo, acompanhando o trecho reto e o começo da curva.
function s2WallPipes(x1, z1, x2, z2) {
  // Desloca 15 unidades para dentro (em direção ao centro do pavimento).
  const dx = x2 - x1,
    dz = z2 - z1,
    len0 = Math.hypot(dx, dz);
  let nx = -dz / len0,
    nz = dx / len0;
  if ((860 - x1) * nx + (1000 - z1) * nz < 0) {
    nx = -nx;
    nz = -nz;
  }
  const a = P(x1 + nx * 15, z1 + nz * 15),
    b = P(x2 + nx * 15, z2 + nz * 15),
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    angle = Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (const y of [0.45, 0.85, 1.25, 2.1]) {
    const pipe = addMesh(s2Root, new THREE.CylinderGeometry(0.1, 0.1, len + 0.05, 14), insulatedPipe, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
    pipe.rotation.order = 'YXZ';
    pipe.rotation.set(Math.PI / 2, angle, 0);
  }
  const n = Math.max(1, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      bracket = addMesh(s2Root, new THREE.BoxGeometry(0.4, 2.2, 0.05), beamSteel, a[0] + (b[0] - a[0]) * t - nx * 0.1, 1.1, a[1] + (b[1] - a[1]) * t - nz * 0.1);
    bracket.rotation.y = angle;
  }
  s2.obstacles.push({x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: 0.5, d: len, a: -angle});
}
const s2SouthWall = [
  [405, 1610],
  [1117, 1604],
  [1140, 1604],
  [1161, 1602],
  [1182, 1600],
  [1203, 1596],
  [1222, 1590],
  [1241, 1584],
  [1259, 1576],
  [1276, 1566],
  [1292, 1556],
  [1308, 1545]
];
for (let i = 0; i < s2SouthWall.length - 1; i++) s2WallPipes(...s2SouthWall[i], ...s2SouthWall[i + 1]);
