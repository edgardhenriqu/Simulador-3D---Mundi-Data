// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: baseScale, P, height, objectMeta
// Usa de visual.js: surface, randomSurface, grain, addMesh
// Usa de subestacao.js: mtBlack
// Usa de circulacao.js: entranceFloor, entranceMetal, entranceDetails, yardConcrete
// Usa de corredor-e-portas.js: doorLeafH, swingDoors, doorLeaf
// ----
// Áreas externas do térreo: entrada dos geradores, pátio leste com cabine de medição e fachada da subestação.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
// Entrada da área dos geradores (foto e planta civil): antecâmara diante do vão do muro sul dos geradores (elevado a
// 2,50 m em edicao/terreo.js), com porta dupla em gabinete metálico cinza-claro na frente. Abre para fora ao se aproximar.
const generatorGrey = new THREE.MeshStandardMaterial({color: 0xbdbeb5, roughness: 0.55, metalness: 0.3}),
  generatorDoorH = 2.3,
  generatorGroup = new THREE.Group(),
  // Planta civil: frente da antecâmara em z 631, de x 372 a 514 (paredes laterais em edicao/terreo.js).
  generatorAt = P(443, 631),
  generatorWidth = 142 * baseScale;
generatorGroup.position.set(generatorAt[0], 0, generatorAt[1]);
entranceDetails.add(generatorGroup);
const generatorSet = {group: generatorGroup, at: generatorAt, width: generatorWidth, half: generatorWidth / 2, depth: 0.05, face: 0.027};
// Gabinete: montantes, travessa superior com cobertura saliente.
for (const x of [-generatorSet.half + 0.04, generatorSet.half - 0.04])
  addMesh(generatorGroup, new THREE.BoxGeometry(0.08, generatorDoorH + 0.1, 0.12), generatorGrey, x, (generatorDoorH + 0.1) / 2, 0);
addMesh(generatorGroup, new THREE.BoxGeometry(generatorWidth + 0.08, 0.2, 0.2), generatorGrey, 0, generatorDoorH + 0.1, 0.01);
addMesh(generatorGroup, new THREE.BoxGeometry(generatorWidth + 0.12, 0.025, 0.28), new THREE.MeshStandardMaterial({color: 0x8d918c, roughness: 0.6}), 0, generatorDoorH + 0.2, 0.06);
const generatorLeft = doorLeaf(generatorSet, -generatorSet.half + 0.08, 0, true),
  generatorRight = doorLeaf(generatorSet, 0, generatorSet.half - 0.08, false);
generatorLeft.swing = generatorRight.swing = -1;
for (const leaf of [generatorLeft, generatorRight]) {
  leaf.pivot.children[0].material = generatorGrey;
  leaf.pivot.children[0].scale.y = (generatorDoorH - 0.06) / doorLeafH;
  leaf.pivot.children[0].position.y = 0.04 + (generatorDoorH - 0.06) / 2;
  // Dobradiças nas bordas externas e travas de alavanca.
  for (const y of [0.4, 1.95]) addMesh(leaf.pivot, new THREE.BoxGeometry(0.12, 0.03, 0.012), mtBlack, leaf.dir * 0.08, y, 0.03);
}
// Ferrolho na borda da folha direita junto à emenda.
addMesh(generatorRight.pivot, new THREE.BoxGeometry(0.03, 0.4, 0.012), mtBlack, -(generatorRight.w - 0.025), 1.15, 0.03);
addMesh(generatorRight.pivot, new THREE.BoxGeometry(0.14, 0.03, 0.02), entranceMetal, -(generatorRight.w - 0.08), 1.15, 0.045);
for (const y of [0.3, 2.0]) addMesh(generatorLeft.pivot, new THREE.BoxGeometry(0.03, 0.08, 0.02), entranceMetal, generatorLeft.w - 0.03, y, 0.035);
// Placas: "AVISO" e "OBRIGATÓRIO O USO DE EPI" na folha esquerda; aviso de área elétrica na direita.
function generatorSign(leaf, x, y, w, h, draw) {
  return addMesh(leaf.pivot, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: surface(draw, 256, Math.round((256 * h) / w)), roughness: 0.55}), leaf.dir * x, y, 0.027);
}
generatorSign(generatorLeft, generatorLeft.w * 0.55, 1.55, 0.22, 0.14, (g, w, h) => {
  g.fillStyle = '#f4f5f3';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1f4f9a';
  g.fillRect(0, 0, w, h * 0.32);
  g.fillStyle = '#ffffff';
  g.font = 'bold 50px Arial';
  g.textAlign = 'center';
  g.fillText('AVISO', w / 2, h * 0.27);
  g.fillStyle = '#3a3f44';
  for (let i = 0; i < 4; i++) g.fillRect(w * 0.08, h * (0.45 + i * 0.12), w * 0.6, 6);
});
generatorSign(generatorLeft, generatorLeft.w * 0.55, 1.36, 0.16, 0.1, (g, w, h) => {
  g.fillStyle = '#f1cf1f';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d1d1b';
  g.font = 'bold 30px Arial';
  g.textAlign = 'center';
  g.fillText('OBRIGATÓRIO', w / 2, h * 0.32);
  g.font = 'bold 54px Arial';
  g.fillText('E.P.I.', w / 2, h * 0.82);
});
generatorSign(generatorRight, generatorRight.w * 0.55, 1.6, 0.2, 0.24, (g, w, h) => {
  g.fillStyle = '#f2f3f1';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2f5d93';
  g.lineWidth = 6;
  g.strokeRect(w * 0.32, h * 0.08, w * 0.36, h * 0.3);
  g.fillStyle = '#3a3f44';
  for (let i = 0; i < 5; i++) g.fillRect(w * 0.12, h * (0.5 + i * 0.09), w * 0.76, 5);
});
// Este conjunto não é girado: o vão corre ao longo de x (doorObstacle pressupõe a parede oeste, ao longo de z).
const generatorObstacle = {x: generatorAt[0], z: generatorAt[1], w: generatorWidth, d: 0.1, a: 0, closedW: generatorWidth};
entranceFloor.obstacles.push(generatorObstacle);
generatorLeft.obstacle = generatorRight.obstacle = generatorObstacle;
window.entranceDebug.generatorEntrance = generatorGroup;
// Área externa a leste da subestação (planta civil e fotos): piso de concreto, cabine metálica (posto de medição)
// cercada por mureta com gradil de barras, portão com placa "Perigo de morte", extintor com capa vermelha,
// caixa cinza junto à parede e tapume de ripas escuras na divisa leste.
const eastYard = entranceFloor.root;
function eastYardFloor() {
  const shape = new THREE.Shape();
  [
    [1197, 1009],
    [1553, 1009],
    [1449, 1300],
    [1197, 1300]
  ].forEach(([x, z], i) => {
    const p = P(x, z);
    i ? shape.lineTo(p[0], -p[1]) : shape.moveTo(p[0], -p[1]);
  });
  const floor = new THREE.Mesh(new THREE.ShapeGeometry(shape), yardConcrete);
  floor.geometry.rotateX(-Math.PI / 2);
  floor.position.y = 0.004;
  floor.receiveShadow = true;
  eastYard.add(floor);
}
eastYardFloor();
const yardWallMat = new THREE.MeshStandardMaterial({color: 0xd3d4ce, roughness: 0.9, bumpMap: grain, bumpScale: 0.002}),
  fenceSteel = new THREE.MeshStandardMaterial({color: 0x4b5050, roughness: 0.55, metalness: 0.45}),
  gratingTexture = surface(
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#ffffff';
      // Tela soldada das fotos: barras verticais a cada ~6 cm e fios horizontais a cada ~9 cm.
      for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 5, h);
      for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 3);
    },
    256,
    256
  ),
  mureteH = 0.6,
  gratingH = 1.6;
// Material do gradil (textura com 0,70 m de lado).
function gratingMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x454a4a,
    map: gratingTexture,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.55,
    metalness: 0.4
  });
}
function gratingGeometry(len, h) {
  const geo = new THREE.PlaneGeometry(len, h),
    uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * len) / 0.7, (uv.getY(i) * h) / 0.7);
  return geo;
}
// Painel de gradil com travessa superior e montantes a cada ~2 m, entre dois pontos da planta.
function gratingPanel(x1, z1, x2, z2, y0) {
  const a = P(x1, z1),
    b = P(x2, z2),
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    angle = -Math.atan2(b[1] - a[1], b[0] - a[0]),
    mesh = addMesh(eastYard, gratingGeometry(len, gratingH), gratingMaterial(), (a[0] + b[0]) / 2, y0 + gratingH / 2, (a[1] + b[1]) / 2);
  mesh.rotation.y = angle;
  const top = addMesh(eastYard, new THREE.BoxGeometry(len, 0.04, 0.04), fenceSteel, (a[0] + b[0]) / 2, y0 + gratingH, (a[1] + b[1]) / 2);
  top.rotation.y = angle;
  const n = Math.max(1, Math.round(len / 2));
  for (let i = 0; i <= n; i++)
    addMesh(eastYard, new THREE.BoxGeometry(0.06, gratingH, 0.06), fenceSteel, a[0] + ((b[0] - a[0]) * i) / n, y0 + gratingH / 2, a[1] + ((b[1] - a[1]) * i) / n);
}
// Mureta de concreto com gradil por cima; bloqueia a passagem.
function fencedWall(x1, z1, x2, z2) {
  const a = P(x1, z1),
    b = P(x2, z2),
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    angle = -Math.atan2(b[1] - a[1], b[0] - a[0]),
    wall = addMesh(eastYard, new THREE.BoxGeometry(len, mureteH, 0.18), yardWallMat, (a[0] + b[0]) / 2, mureteH / 2, (a[1] + b[1]) / 2);
  wall.rotation.y = angle;
  wall.castShadow = wall.receiveShadow = true;
  const cap = addMesh(eastYard, new THREE.BoxGeometry(len + 0.02, 0.03, 0.22), yardWallMat, (a[0] + b[0]) / 2, mureteH + 0.015, (a[1] + b[1]) / 2);
  cap.rotation.y = angle;
  gratingPanel(x1, z1, x2, z2, mureteH + 0.03);
  entranceFloor.obstacles.push({x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: len, d: 0.2, a: -angle});
}
// Pilar branco com capitel nos cantos do cercado.
const pillarWhite = new THREE.MeshStandardMaterial({color: 0xeeeeea, roughness: 0.7});
function yardPillar(x, z) {
  const p = P(x, z),
    h = mureteH + gratingH + 0.1;
  addMesh(eastYard, new THREE.BoxGeometry(0.3, h, 0.3), pillarWhite, p[0], h / 2, p[1]);
  addMesh(eastYard, new THREE.BoxGeometry(0.36, 0.08, 0.36), pillarWhite, p[0], h + 0.04, p[1]);
  entranceFloor.obstacles.push({x: p[0], z: p[1], w: 0.32, d: 0.32, a: 0});
}
// Pátio cercado: parede da subestação a oeste, tapume de ripas na divisa a leste, mureta da planta ao sul (z 1300)
// e, ao norte, mureta com gradil entre o fim da parede norte (x 1326) e a divisa, com o portão junto à divisa
// (foto do corredor lateral). Na divisa, em z 1009, a face interna fica em x ~1544.
const yardFront = 1009,
  yardEast = 1544,
  gateX1 = 1512,
  gateX2 = 1540;
fencedWall(1197, 1300, 1449, 1300);
fencedWall(1326, yardFront, gateX1, yardFront);
yardPillar(yardEast, yardFront);
// Portão de gradil com placa "Perigo de morte - alta tensão"; abre para fora (norte) ao se aproximar.
const gateHinge = P(gateX2, yardFront),
  gateWidth = (gateX2 - gateX1) * baseScale,
  gateHeight = mureteH + gratingH,
  gateGroup = new THREE.Group(),
  gatePivot = new THREE.Group();
gateGroup.position.set(gateHinge[0], 0, gateHinge[1]);
eastYard.add(gateGroup);
gateGroup.add(gatePivot);
// A folha vai da dobradiça (leste) para oeste: x local negativo.
addMesh(gatePivot, gratingGeometry(gateWidth, gateHeight - 0.05), gratingMaterial(), -gateWidth / 2, 0.05 + (gateHeight - 0.05) / 2, 0);
for (const y of [0.06, gateHeight - 0.02]) addMesh(gatePivot, new THREE.BoxGeometry(gateWidth, 0.05, 0.05), fenceSteel, -gateWidth / 2, y, 0);
for (const x of [-0.03, -gateWidth + 0.03]) addMesh(gatePivot, new THREE.BoxGeometry(0.05, gateHeight, 0.05), fenceSteel, x, gateHeight / 2, 0);
addMesh(gatePivot, new THREE.BoxGeometry(0.05, 0.12, 0.08), mtBlack, -gateWidth + 0.06, 1.05, 0);
const gateSign = addMesh(
  gatePivot,
  new THREE.PlaneGeometry(0.3, 0.4),
  new THREE.MeshStandardMaterial({
    map: surface(
      (g, w, h) => {
        g.fillStyle = '#1b1b1b';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#ffffff';
        g.font = 'bold 26px Arial';
        g.textAlign = 'center';
        g.fillText('PERIGO DE MORTE', w / 2, h * 0.09);
        g.fillText('ALTA TENSÃO', w / 2, h * 0.17);
        g.fillStyle = '#d4231f';
        g.fillRect(w * 0.06, h * 0.22, w * 0.88, h * 0.72);
        g.fillStyle = '#f4f4f2';
        g.beginPath();
        g.arc(w / 2, h * 0.5, w * 0.24, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#d4231f';
        g.beginPath();
        g.arc(w * 0.41, h * 0.48, w * 0.06, 0, Math.PI * 2);
        g.arc(w * 0.59, h * 0.48, w * 0.06, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#f4f4f2';
        g.fillRect(w * 0.38, h * 0.62, w * 0.24, h * 0.12);
      },
      256,
      342
    ),
    roughness: 0.5,
    side: THREE.DoubleSide
  }),
  -gateWidth / 2,
  1.45,
  -0.03
);
gateSign.rotation.y = Math.PI;
const gateObstacle = {x: gateHinge[0] - gateWidth / 2, z: gateHinge[1], w: gateWidth, d: 0.1, a: 0, closedW: gateWidth};
entranceFloor.obstacles.push(gateObstacle);
// Entra no mesmo laço das demais portas (dir -1: folha para x negativo; swing 1 abre para o norte, para fora).
swingDoors.push({set: {group: gateGroup}, pivot: gatePivot, dir: -1, w: gateWidth, open: 0, swing: 1, obstacle: gateObstacle});
// Cabine metálica (posto de medição) no fundo do cercado, junto à parede norte, portas voltadas para o sul.
const kioskGrey = new THREE.MeshStandardMaterial({color: 0xb8bab4, roughness: 0.55, metalness: 0.3, bumpMap: grain, bumpScale: 0.0004}),
  // Centro em (1256, 1145), 6,7 m de comprimento; medidas montadas ao longo de x e giradas para ficar paralela à
  // parede da subestação.
  kioskA = P(1161.5, 1124),
  kioskB = P(1350.5, 1166),
  kioskW = kioskB[0] - kioskA[0],
  kioskD = kioskB[1] - kioskA[1],
  kioskH = 2.3,
  kiosk = addMesh(eastYard, new THREE.BoxGeometry(kioskW, kioskH, kioskD), kioskGrey, (kioskA[0] + kioskB[0]) / 2, kioskH / 2, (kioskA[1] + kioskB[1]) / 2);
kiosk.castShadow = kiosk.receiveShadow = true;
// Girada um quarto de volta: comprida ao longo da parede da subestação, frente (z local negativo) para o leste.
kiosk.rotation.y = -Math.PI / 2;
objectMeta(kiosk, entranceFloor, 'Cabine de medição (PMT)', 'Cabine metálica externa cercada por gradil, conforme fotos. Acabamento ilustrativo.', [entranceFloor.source]);
const kioskFront = -kioskD / 2 - 0.002,
  louverMat = new THREE.MeshStandardMaterial({
    map: surface(
      (g, w, h) => {
        g.fillStyle = '#b8bab4';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#5c6260';
        for (let y = 6; y < h - 4; y += 12) g.fillRect(6, y, w - 12, 6);
      },
      128,
      64
    ),
    roughness: 0.6
  }),
  kioskDoors = Math.round(kioskW / 0.9);
for (let i = 0; i < kioskDoors; i++) {
  const x = -kioskW / 2 + (kioskW * (i + 0.5)) / kioskDoors;
  if (i) addMesh(kiosk, new THREE.BoxGeometry(0.01, kioskH - 0.2, 0.006), fenceSteel, -kioskW / 2 + (kioskW * i) / kioskDoors, -0.05, kioskFront);
  for (const y of [kioskH * 0.3, -kioskH * 0.38]) {
    const vent = addMesh(kiosk, new THREE.PlaneGeometry(0.28, 0.14), louverMat, x, y, kioskFront - 0.002);
    vent.rotation.y = Math.PI;
  }
  if (i % 2) addMesh(kiosk, new THREE.BoxGeometry(0.04, 0.16, 0.03), mtBlack, -kioskW / 2 + (kioskW * i) / kioskDoors + 0.06, -0.15, kioskFront - 0.015);
}
// Placas da cabine: aviso, triângulo de alerta e "perigo de morte".
function kioskSign(x, y, w, h, draw) {
  const s = addMesh(kiosk, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: surface(draw, 192, Math.round((192 * h) / w)), roughness: 0.55}), x, y, kioskFront - 0.004);
  s.rotation.y = Math.PI;
}
kioskSign(kioskW / 2 - kioskW * 0.125, 0.15, 0.24, 0.24, (g, w, h) => {
  g.fillStyle = '#f2f3f1';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3f6fa5';
  g.lineWidth = 6;
  g.strokeRect(w * 0.3, h * 0.08, w * 0.4, h * 0.3);
  g.fillStyle = '#3a3f44';
  for (let i = 0; i < 4; i++) g.fillRect(w * 0.12, h * (0.5 + i * 0.1), w * 0.76, 5);
});
kioskSign(kioskW / 2 - kioskW * 0.375, 0.2, 0.26, 0.24, (g, w, h) => {
  g.fillStyle = '#f2f3f1';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d1d1b';
  g.beginPath();
  g.moveTo(w / 2, h * 0.08);
  g.lineTo(w * 0.7, h * 0.42);
  g.lineTo(w * 0.3, h * 0.42);
  g.closePath();
  g.fill();
  for (let i = 0; i < 3; i++) g.fillRect(w * 0.1, h * (0.55 + i * 0.12), w * 0.8, 5);
});
kioskSign(kioskW / 2 - kioskW * 0.375, -0.12, 0.15, 0.2, (g, w, h) => {
  g.fillStyle = '#c9221f';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#f2f2f0';
  g.beginPath();
  g.arc(w / 2, h * 0.55, w * 0.25, 0, Math.PI * 2);
  g.fill();
});
// Cobertura branca saliente com vigotas na frente.
const kioskRoof = new THREE.MeshStandardMaterial({color: 0xededea, roughness: 0.7});
addMesh(kiosk, new THREE.BoxGeometry(kioskW + 0.3, 0.12, kioskD + 0.45), kioskRoof, 0, kioskH / 2 + 0.06, -0.1);
for (let i = 0; i < kioskDoors * 2; i++)
  addMesh(kiosk, new THREE.BoxGeometry(0.1, 0.12, 0.18), kioskRoof, -kioskW / 2 + 0.1 + (i * (kioskW - 0.2)) / (kioskDoors * 2 - 1), kioskH / 2 + 0.18, -kioskD / 2 - 0.2);
entranceFloor.obstacles.push({x: kiosk.position.x, z: kiosk.position.z, w: kioskD + 0.1, d: kioskW + 0.1, a: 0});
// Extintor com capa vermelha diante da cabine e caixa cinza fora do portão, junto à quina da parede norte.
const coverAt = P(1300, 1104),
  coverRed = new THREE.MeshStandardMaterial({color: 0xd2321f, roughness: 0.75});
// Capa de tecido: corpo alto com dobras verticais e topo arredondado.
const coverBody = addMesh(eastYard, new THREE.CylinderGeometry(0.15, 0.18, 0.8, 12), coverRed, coverAt[0], 0.45, coverAt[1]);
coverBody.material.flatShading = true;
addMesh(eastYard, new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), coverRed, coverAt[0], 0.85, coverAt[1]);
addMesh(eastYard, new THREE.CylinderGeometry(0.2, 0.2, 0.05, 18), mtBlack, coverAt[0], 0.025, coverAt[1]);
entranceFloor.obstacles.push({x: coverAt[0], z: coverAt[1], w: 0.4, d: 0.4, a: 0});
const binAt = P(1338, 998);
addMesh(eastYard, new THREE.BoxGeometry(0.5, 0.72, 0.42), new THREE.MeshStandardMaterial({color: 0x9da29f, roughness: 0.6}), binAt[0], 0.36, binAt[1]);
addMesh(eastYard, new THREE.BoxGeometry(0.56, 0.06, 0.48), new THREE.MeshStandardMaterial({color: 0xa9adaa, roughness: 0.55}), binAt[0], 0.75, binAt[1]);
entranceFloor.obstacles.push({x: binAt[0], z: binAt[1], w: 0.56, d: 0.48, a: 0});
// Tapume de ripas cinza-escuras na face interna da divisa leste (parede de 1704,581 a 1425,1368).
const slatA = P(1551.9 - 7.6, 1010 - 2.7),
  slatB = P(1449.1 - 7.6, 1300 - 2.7),
  slatLen = Math.hypot(slatB[0] - slatA[0], slatB[1] - slatA[1]),
  slatTexture = surface(
    (g, w, h) => {
      g.fillStyle = '#3d4242';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#545a5a';
      for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 9, h);
    },
    256,
    32
  );
slatTexture.repeat.set(slatLen / 1.6, 1);
const slatFence = addMesh(
  eastYard,
  new THREE.PlaneGeometry(slatLen, 2.6),
  new THREE.MeshStandardMaterial({map: slatTexture, roughness: 0.7, side: THREE.DoubleSide}),
  (slatA[0] + slatB[0]) / 2,
  1.7,
  (slatA[1] + slatB[1]) / 2
);
slatFence.rotation.y = -Math.atan2(slatB[1] - slatA[1], slatB[0] - slatA[0]);
const slatBase = addMesh(eastYard, new THREE.BoxGeometry(slatLen, 0.4, 0.25), yardWallMat, (slatA[0] + slatB[0]) / 2, 0.2, (slatA[1] + slatB[1]) / 2);
slatBase.rotation.y = slatFence.rotation.y;
window.entranceDebug.eastYard = {kiosk, gate: gateGroup};
// Fachada externa da subestação voltada para o pátio (fotos): placas de concreto cinza com juntas, aviso junto
// à caixa cinza, porta inferior na caixa e balizador listrado preto e amarelo na quina.
const facadeA = P(1197, 1009),
  facadeB = P(1197, 1300),
  facadeLen = facadeB[1] - facadeA[1],
  facadeTexture = surface(
    (g, w, h) => {
      g.fillStyle = '#868b89';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = randomSurface() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';
        g.fillRect(randomSurface() * w, randomSurface() * h, 2, 2);
      }
      g.fillStyle = '#6c716f';
      g.fillRect(0, h * 0.11, w, 3);
      g.fillRect(w - 3, 0, 3, h);
    },
    256,
    256
  );
facadeTexture.repeat.set(facadeLen / 2.5, 1);
const facade = addMesh(
  eastYard,
  new THREE.PlaneGeometry(facadeLen, height),
  new THREE.MeshStandardMaterial({map: facadeTexture, roughness: 0.85}),
  facadeA[0] + 0.004,
  height / 2,
  (facadeA[1] + facadeB[1]) / 2
);
facade.rotation.y = Math.PI / 2;
const facadeNotice = addMesh(
  eastYard,
  new THREE.PlaneGeometry(0.22, 0.24),
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#f2f3f1';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#2f5d93';
      g.lineWidth = 5;
      g.strokeRect(w * 0.36, h * 0.1, w * 0.28, h * 0.32);
      g.fillStyle = '#3a3f44';
      for (let i = 0; i < 4; i++) g.fillRect(w * 0.14, h * (0.55 + i * 0.1), w * 0.72, 5);
    }),
    roughness: 0.5
  }),
  P(1326, 0)[0] + 0.008,
  1.5,
  binAt[1] - 0.35
);
facadeNotice.rotation.y = Math.PI / 2;
// Porta de inspeção na frente da caixa cinza.
addMesh(eastYard, new THREE.BoxGeometry(0.004, 0.12, 0.16), new THREE.MeshStandardMaterial({color: 0x6f7472, roughness: 0.6}), binAt[0] + 0.252, 0.12, binAt[1]);
// Balizador listrado preto e amarelo.
const bollardAt = P(1331, 984),
  bollardTexture = surface(
    (g, w, h) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#1c1c1c' : '#f2c20f';
        g.fillRect(0, (i * h) / 8, w, h / 8);
      }
    },
    32,
    128
  );
addMesh(eastYard, new THREE.CylinderGeometry(0.035, 0.035, 1.1, 14), new THREE.MeshStandardMaterial({map: bollardTexture, roughness: 0.5}), bollardAt[0], 0.55, bollardAt[1]);
entranceFloor.obstacles.push({x: bollardAt[0], z: bollardAt[1], w: 0.1, d: 0.1, a: 0});
