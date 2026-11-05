// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: materials, baseScale, P, factor, height, current, mode, eye, yaw (altera), pitch (altera),
//     floors, wallMeshes, box, frameCamera, setFloor, setMode, wallsHeight
// Usa de visual.js: surface, trimMat, addMesh
// Usa de subestacao.js: mtBlack, solidTile, perfTile, ceilingSteel, lightMat, redConduit
// Usa de circulacao.js: entranceFloor, entranceGlass, entranceFrame, entranceMetal, entranceDetails, doorwayCenter,
//     doorwayTrackZ, setDoorwaySliding, exitTexture, exitMaterial, matBlue, yardConcrete, entranceCeiling,
//     concreteEntry, entryButton
// Usa de escada.js: stairX1, extensionStart, extensionZ, extensionDoorHinge, extensionDoorPoint, extensionDoorWidth
// Usado por: sala-ups.js, areas-externas.js, cobertura-cag.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
// Corredor de vidro, porta de correr, saída junto à escada, hall, pisos dos demais pavimentos, laje, eclusa, portas da parede oeste e abertura automática das portas.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
// Corredor entre as divisórias: forro modular e luminárias embutidas da referência.
for (const child of [...entranceCeiling.children])
  if (child.material === lightMat || child.material === ceilingSteel) entranceCeiling.remove(child);
const corridorCeilingTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#d9d7cc';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8f958e';
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, w - 3, h - 3);
  },
  512,
  256
);
corridorCeilingTexture.repeat.set(((1311.7 - 531.4) * baseScale) / 1.2, ((852.297 - 791.3) * baseScale) / 0.6);
const corridorCeilingPosition = P((531.4 + 1311.7) / 2, (791.3 + 852.297) / 2);
const corridorCeilingMesh = addMesh(
  entranceCeiling,
  new THREE.PlaneGeometry((1311.7 - 531.4) * baseScale, (852.297 - 791.3) * baseScale),
  new THREE.MeshStandardMaterial({map: corridorCeilingTexture, roughness: 0.9, side: THREE.DoubleSide}),
  corridorCeilingPosition[0],
  -0.25,
  corridorCeilingPosition[1]
);
corridorCeilingMesh.rotation.x = Math.PI / 2;
for (let x = 565; x < 1290; x += 66) {
  const q = P(x, 822);
  addMesh(entranceCeiling, new THREE.BoxGeometry(1.22, 0.035, 0.34), entranceMetal, q[0], -0.26, q[1]);
  addMesh(entranceCeiling, new THREE.BoxGeometry(1.13, 0.007, 0.26), lightMat, q[0], -0.282, q[1]);
}
// Molduras e ferragens da porta de acesso à distribuição elétrica.
for (const x of [0, -extensionDoorWidth])
  addMesh(extensionDoorHinge, new THREE.BoxGeometry(0.045, 2.28, 0.05), entranceFrame, x, 1.14, 0);
addMesh(
  extensionDoorHinge,
  new THREE.BoxGeometry(0.045, 0.4, 0.055),
  entranceFrame,
  -extensionDoorWidth + 0.13,
  1.1,
  0.06
);
// Porta de correr: sem braço de dobradiça.
const doorTextTexture = surface(
  (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#64746c';
    g.textAlign = 'center';
    g.font = '30px Arial';
    g.fillText('Sala de', w / 2, 56);
    g.font = '52px Arial';
    g.fillText('Distribuição', w / 2, 117);
    g.fillText('Elétrica', w / 2, 177);
  },
  512,
  224
);
const doorTextMat = new THREE.MeshBasicMaterial({
  map: doorTextTexture,
  transparent: true,
  side: THREE.DoubleSide,
  depthWrite: false
});
addMesh(extensionDoorHinge, new THREE.PlaneGeometry(0.85, 0.37), doorTextMat, -extensionDoorWidth * 0.56, 1.43, 0.013);
const doorExit = addMesh(
  extensionDoorHinge,
  new THREE.PlaneGeometry(0.48, 0.19),
  exitMaterial,
  -extensionDoorWidth * 0.5,
  2.1,
  0.026
);
const accessPosition = P(extensionStart + 2, extensionZ + 1.5);
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(0.1, 2.32, 0.065),
  entranceFrame,
  accessPosition[0],
  1.16,
  accessPosition[1]
);
const readerShell = new THREE.MeshStandardMaterial({color: 0xd9dcd4, roughness: 0.65});
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(0.14, 0.28, 0.09),
  readerShell,
  accessPosition[0],
  1.28,
  accessPosition[1] + 0.06
);
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(0.085, 0.1, 0.012),
  mtBlack,
  accessPosition[0],
  1.3,
  accessPosition[1] + 0.112
);
const greenLED = new THREE.MeshStandardMaterial({color: 0x43ba86, emissive: 0x43ba86, emissiveIntensity: 0.7});
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(0.022, 0.008, 0.013),
  greenLED,
  accessPosition[0],
  1.385,
  accessPosition[1] + 0.113
);
const alarmTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#992735';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#eadcdb';
    g.lineWidth = 3;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = 'bold 42px Arial';
    g.fillText('FOGO', w / 2, 65);
    g.strokeRect(35, 92, w - 70, 100);
    g.font = '18px Arial';
    g.fillText('ALARME', w / 2, 230);
  },
  256,
  256
);
const alarmMaterial = new THREE.MeshStandardMaterial({map: alarmTexture, roughness: 0.6});
for (const x of [1128.91, extensionStart + 10]) {
  const q = P(x, extensionZ);
  addMesh(entranceDetails, new THREE.CylinderGeometry(0.018, 0.018, 2.35, 10), redConduit, q[0], 1.175, q[1] + 0.06);
  addMesh(entranceDetails, new THREE.BoxGeometry(0.18, 0.22, 0.1), alarmMaterial, q[0], 1.23, q[1] + 0.12);
}
// Porta de correr paralela à divisória; recolhe sobre o vidro fixo à direita.
const slidingTravel = extensionDoorWidth + 0.055;
const slidingObstacle = {x: 0, z: extensionDoorPoint[1] + 0.085, w: extensionDoorWidth, d: 0.05, a: 0};
entranceFloor.obstacles.push(slidingObstacle);
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(extensionDoorWidth * 2 + 0.14, 0.09, 0.13),
  entranceMetal,
  extensionDoorPoint[0],
  2.34,
  extensionDoorPoint[1] + 0.085
);
// t: 0 fechada, 1 aberta. Fica fechada e abre sozinha na aproximação (updateSwingDoors, no fim do arquivo).
function setSlidingDoor(t) {
  extensionDoorHinge.position.x = extensionDoorPoint[0] + t * slidingTravel;
  extensionDoorHinge.position.z = extensionDoorPoint[1] + 0.085;
  slidingObstacle.x = extensionDoorHinge.position.x - extensionDoorWidth / 2;
}
setSlidingDoor(0);
window.entranceDebug.slidingDoor = extensionDoorHinge;
window.entranceDebug.setSlidingDoor = setSlidingDoor;
const corridorView = document.createElement('button');
corridorView.id = 'inspectGlassCorridor';
corridorView.className = 'wide';
corridorView.textContent = 'Percorrer corredor de vidro';
entryButton.after(corridorView);
corridorView.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  setMode('walk');
  const q = P(1030, 805);
  eye.set(q[0] * factor, 1.65, q[1] * factor);
  yaw = -Math.PI / 2;
  pitch = -0.02;
  frameCamera();
};
window.entranceDebug.corridorCeiling = corridorCeilingMesh;
// Saída dupla no vão lateral existente junto à escada (planta civil).
const exitDoorAssembly = new THREE.Group(),
  exitDoorPoint = P(1317.8, 770);
exitDoorAssembly.position.set(exitDoorPoint[0], 0, exitDoorPoint[1]);
exitDoorAssembly.rotation.y = -Math.PI / 2;
entranceDetails.add(exitDoorAssembly);
const exitDoorWidth = 55 * baseScale,
  exitDoorHeight = 2.2;
const exitLeafMat = new THREE.MeshStandardMaterial({color: 0x353e3d, roughness: 0.7, metalness: 0.3});
// Cada folha gira na dobradiça da borda externa e abre para fora (z local negativo), com barra antipânico por
// dentro; entram no laço de abertura automática (swingDoors, mais abaixo) ao se aproximar.
const exitLeaves = [];
for (const side of [-1, 1]) {
  const pivot = new THREE.Group(),
    dir = -side,
    x = (dir * exitDoorWidth) / 4;
  pivot.position.x = (side * exitDoorWidth) / 2;
  exitDoorAssembly.add(pivot);
  addMesh(pivot, new THREE.BoxGeometry(exitDoorWidth / 2 - 0.016, exitDoorHeight, 0.045), exitLeafMat, x, exitDoorHeight / 2, 0);
  addMesh(pivot, new THREE.BoxGeometry(exitDoorWidth / 2 - 0.15, 0.035, 0.04), entranceMetal, x, 1, 0.065);
  for (const dx of [-1, 1])
    addMesh(pivot, new THREE.BoxGeometry(0.035, 0.11, 0.065), entranceMetal, x + dx * (exitDoorWidth / 4 - 0.1), 1.035, 0.05);
  exitLeaves.push({set: {group: exitDoorAssembly}, pivot, dir, w: exitDoorWidth / 2, open: 0, swing: 1});
}
for (const side of [-1, 1])
  addMesh(
    exitDoorAssembly,
    new THREE.BoxGeometry(0.055, exitDoorHeight + 0.08, 0.08),
    entranceMetal,
    side * (exitDoorWidth / 2 + 0.018),
    (exitDoorHeight + 0.08) / 2,
    0
  );
addMesh(
  exitDoorAssembly,
  new THREE.BoxGeometry(exitDoorWidth + 0.09, 0.065, 0.08),
  entranceMetal,
  0,
  exitDoorHeight + 0.045,
  0
);
// Placa só na face interna (sem texto espelhado visto de fora).
addMesh(exitDoorAssembly, new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshStandardMaterial({map: exitTexture, roughness: 0.8}), 0, 2.33, 0.055);
const exitObstacle = {x: exitDoorPoint[0], z: exitDoorPoint[1], w: exitDoorWidth, d: 0.045, a: Math.PI / 2, closedW: exitDoorWidth};
entranceFloor.obstacles.push(exitObstacle);
for (const leaf of exitLeaves) leaf.obstacle = exitObstacle;
// Tapete da saída e trecho de forro sobre a circulação junto à escada.
const priorMatPoint = P(1230, 766);
for (const child of [...entranceFloor.root.children])
  if (
    child.material === matBlue &&
    Math.abs(child.position.x - priorMatPoint[0]) < 0.02 &&
    Math.abs(child.position.z - priorMatPoint[1]) < 0.02
  )
    entranceFloor.root.remove(child);
const exitMatPoint = P(1284, 770);
addMesh(entranceFloor.root, new THREE.BoxGeometry(1.05, 0.012, 1.8), matBlue, exitMatPoint[0], 0.009, exitMatPoint[1]);
const exitCeilingPoint = P(1236, 764),
  exitTileTexture = corridorCeilingTexture.clone();
exitTileTexture.repeat.set((160 * baseScale) / 1.2, (60 * baseScale) / 0.6);
exitTileTexture.needsUpdate = true;
const exitCeiling = addMesh(
  entranceCeiling,
  new THREE.PlaneGeometry(160 * baseScale, 60 * baseScale),
  new THREE.MeshStandardMaterial({map: exitTileTexture, roughness: 0.9, side: THREE.DoubleSide}),
  exitCeilingPoint[0],
  -0.25,
  exitCeilingPoint[1]
);
exitCeiling.rotation.x = Math.PI / 2;
for (const x of [1195, 1260]) {
  const q = P(x, 763);
  addMesh(entranceCeiling, new THREE.BoxGeometry(1.22, 0.035, 0.34), entranceMetal, q[0], -0.26, q[1]);
  addMesh(entranceCeiling, new THREE.BoxGeometry(1.13, 0.007, 0.26), lightMat, q[0], -0.282, q[1]);
}
// Parede norte do hall da saída (referência fotográfica): central de alarme, quadro elétrico,
// sirene, leitor de cartão e acionador manual, com eletrodutos até o forro.
const hallWallZ = 711.5,
  hallWallFace = P(0, hallWallZ)[1];
function hallWallItem(x, w, h, d, y, material) {
  return addMesh(entranceDetails, new THREE.BoxGeometry(w, h, d), material, P(x, 0)[0], y, hallWallFace + d / 2);
}
function hallConduit(x, y1, y2, material, offset = 0.03) {
  return addMesh(
    entranceDetails,
    new THREE.CylinderGeometry(0.016, 0.016, Math.abs(y2 - y1), 10),
    material,
    P(x, 0)[0],
    (y1 + y2) / 2,
    hallWallFace + offset
  );
}
const alarmPanelFront = surface(
  (g, w, h) => {
    g.fillStyle = '#1d2022';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8e8e2';
    g.fillRect(w - 70, 12, 56, 36);
    g.fillStyle = '#9fae9b';
    g.fillRect(24, 100, 140, 40);
    g.strokeStyle = '#4a5250';
    g.lineWidth = 4;
    g.strokeRect(24, 100, 140, 40);
    g.fillStyle = '#c4323d';
    g.beginPath();
    g.arc(186, 112, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e9ecea';
    g.font = 'bold 22px Arial';
    g.fillText('NOTIFIER', 120, 175);
    g.font = '13px Arial';
    g.fillText('by Honeywell', 140, 194);
    g.strokeStyle = '#6c7472';
    g.lineWidth = 2;
    g.strokeRect(40, 200, 34, 22);
  },
  256,
  340
);
const alarmPanelMat = new THREE.MeshStandardMaterial({color: 0x1d2022, roughness: 0.55});
const alarmPanel = hallWallItem(1232, 0.42, 0.56, 0.11, 1.48, alarmPanelMat);
addMesh(
  alarmPanel,
  new THREE.PlaneGeometry(0.42, 0.56),
  new THREE.MeshStandardMaterial({map: alarmPanelFront, roughness: 0.5}),
  0,
  0,
  0.056
);
for (const dx of [-5, -2.5]) hallConduit(1232 + dx, 1.76, height, redConduit);
hallConduit(1229.5, 0, 1.2, redConduit);
const documentHolder = new THREE.MeshStandardMaterial({
  color: 0xe7ecef,
  roughness: 0.3,
  transparent: true,
  opacity: 0.85
});
hallWallItem(1239.5, 0.17, 0.24, 0.07, 1.4, documentHolder);
const electricalBox = new THREE.MeshStandardMaterial({color: 0xbcbfb4, roughness: 0.6, metalness: 0.25});
const boxPanel = hallWallItem(1266, 0.56, 0.72, 0.2, 1.55, electricalBox);
addMesh(boxPanel, new THREE.BoxGeometry(0.008, 0.68, 0.004), mtBlack, -0.27, 0, 0.101);
addMesh(boxPanel, new THREE.BoxGeometry(0.03, 0.06, 0.02), mtBlack, -0.22, 0.02, 0.11);
addMesh(boxPanel, new THREE.BoxGeometry(0.07, 0.025, 0.004), mtBlack, 0.0, 0.32, 0.101);
const whiteConduit = new THREE.MeshStandardMaterial({color: 0xeceee9, roughness: 0.5});
hallConduit(1260, 1.91, height, whiteConduit);
const bellMat = new THREE.MeshStandardMaterial({color: 0xa3242e, roughness: 0.45, metalness: 0.2});
hallWallItem(1284, 0.12, 0.16, 0.05, 2.22, bellMat);
const bell = addMesh(
  entranceDetails,
  new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20),
  bellMat,
  P(1284, 0)[0],
  2.2,
  hallWallFace + 0.08
);
bell.rotation.x = Math.PI / 2;
hallConduit(1284, 2.3, height, redConduit);
hallConduit(1306, 0, height, whiteConduit, 0.025);
const reader = hallWallItem(1306, 0.1, 0.2, 0.05, 1.42, readerShell);
addMesh(reader, new THREE.BoxGeometry(0.05, 0.09, 0.006), mtBlack, 0, 0.02, 0.027);
const pullStation = hallWallItem(1306, 0.1, 0.1, 0.06, 1.2, bellMat);
addMesh(pullStation, new THREE.BoxGeometry(0.05, 0.02, 0.03), readerShell, 0, -0.015, 0.04);
const exitViewButton = document.createElement('button');
exitViewButton.id = 'inspectStairExit';
exitViewButton.className = 'wide';
exitViewButton.textContent = 'Ver saída junto à escada';
corridorView.after(exitViewButton);
exitViewButton.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  setMode('walk');
  const q = P(1128, 768);
  eye.set(q[0] * factor, 1.65, q[1] * factor);
  yaw = -Math.PI / 2;
  pitch = -0.03;
  frameCamera();
};
window.entranceDebug.exitDoor = exitDoorAssembly;
// Fechamento em vidro da porta de correr até o começo da escada, com quina voltando à parede do núcleo.
// O hall da escada e a saída lateral ficam fora do vidro (referência fotográfica).
function glassRun(x1, z1, x2, z2) {
  const length = Math.hypot(x2 - x1, z2 - z1),
    width = length * baseScale;
  const run = box(
    entranceFloor,
    (x1 + x2) / 2,
    (z1 + z2) / 2,
    length,
    1,
    height,
    entranceGlass,
    entranceFloor.wallGroup,
    (Math.atan2(z2 - z1, x2 - x1) * 180) / Math.PI,
    0,
    true
  );
  run.castShadow = false;
  run.userData.wallBase = height;
  run.userData.fullHeight = true;
  wallMeshes.push(run);
  for (const y of [-height / 2 + 0.02, height / 2 - 0.075])
    addMesh(run, new THREE.BoxGeometry(width, y > 0 ? 0.15 : 0.04, 0.055), entranceFrame, 0, y, 0);
  const sections = Math.ceil(width / 1.2);
  for (let i = 0; i <= sections; i++)
    addMesh(run, new THREE.BoxGeometry(0.022, height, 0.028), entranceMetal, -width / 2 + (width * i) / sections, 0, 0.028);
  return run;
}
const glassCornerX = stairX1,
  glassClosure = [glassRun(1034.98, 791.3, glassCornerX, 791.3), glassRun(glassCornerX, 791.3, glassCornerX, 738.4)];
const glassCorner = P(glassCornerX, 791.3);
addMesh(entranceDetails, new THREE.BoxGeometry(0.07, height, 0.07), entranceFrame, glassCorner[0], height / 2, glassCorner[1]);
// Porta da Sala UPS: fechada; abre sozinha na aproximação (updateSwingDoors, no fim do arquivo).
setDoorwaySliding(0);
window.entranceDebug.glassClosure = glassClosure;
// Pisos dos demais pavimentos: subsolos inteiramente fechados recebem o piso elevado em toda a laje;
// na cobertura, o piso elevado fica nas salas fechadas e o restante (área externa) é concreto.
function floorTileMaterial() {
  const texture = solidTile.clone();
  texture.needsUpdate = true;
  texture.repeat.set(1 / 0.6, 1 / 0.6);
  return new THREE.MeshStandardMaterial({map: texture, roughness: 0.78, metalness: 0.12});
}
const baseFloorMesh = f => f.root.children.find(c => c.material === materials.floor && c.geometry.type === 'ShapeGeometry');
for (const id of ['s2', 's1']) {
  const mesh = baseFloorMesh(floors[id]);
  if (mesh) mesh.material = floorTileMaterial();
}
const roofFloor = baseFloorMesh(floors.cob);
if (roofFloor) roofFloor.material = yardConcrete;
for (const [x1, z1, x2, z2] of [
  [530, 563, 1061, 1165],
  [1185, 699, 1310, 1003],
  [1061, 777, 1185, 1003]
]) {
  const texture = solidTile.clone();
  texture.needsUpdate = true;
  texture.repeat.set(((x2 - x1) * baseScale) / 0.6, ((z2 - z1) * baseScale) / 0.6);
  const q = P((x1 + x2) / 2, (z1 + z2) / 2);
  const patch = addMesh(
    floors.cob.root,
    new THREE.PlaneGeometry((x2 - x1) * baseScale, (z2 - z1) * baseScale),
    new THREE.MeshStandardMaterial({map: texture, roughness: 0.78, metalness: 0.12}),
    q[0],
    -0.002,
    q[1]
  );
  patch.rotation.x = -Math.PI / 2;
  patch.receiveShadow = true;
}
// Laje aparente sobre o canto leste da subestação (parede do unifilar), completando a laje da entrada e o forro
// da subestação, com a luminária tubular junto à parede da fotografia.
for (const [x1, z1, x2, z2] of [
  [1180, 912.5, 1318.8, 1002.2],
  [1300, 852.3, 1318.8, 912.5]
]) {
  const q = P((x1 + x2) / 2, (z1 + z2) / 2);
  const slab = addMesh(
    entranceCeiling,
    new THREE.PlaneGeometry((x2 - x1) * baseScale, (z2 - z1) * baseScale),
    concreteEntry,
    q[0],
    0,
    q[1]
  );
  slab.rotation.x = Math.PI / 2;
}
const boardLight = P(1300, 927);
addMesh(entranceCeiling, new THREE.BoxGeometry(0.11, 0.08, 1.55), readerShell, boardLight[0], -0.2, boardLight[1]);
addMesh(entranceCeiling, new THREE.BoxGeometry(0.07, 0.012, 1.45), lightMat, boardLight[0], -0.246, boardLight[1]);
for (const dz of [-0.6, 0.6])
  addMesh(entranceCeiling, new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), ceilingSteel, boardLight[0], -0.08, boardLight[1] + dz);
// Eclusa de acesso em vidro no corredor (foto): cabine cilíndrica facetada, portas de correr curvas
// recolhidas para a passagem, coroa superior clara com câmeras, base metálica perfurada e adesivos.
const airlock = new THREE.Group(),
  airlockAt = P(590, (791.3 + 852.297) / 2),
  airlockR = 0.93,
  airlockH = 2.12,
  airlockSides = 16,
  airlockStep = (Math.PI * 2) / airlockSides,
  airlockChord = 2 * airlockR * Math.sin(airlockStep / 2),
  airlockInner = airlockR * Math.cos(airlockStep / 2);
airlock.position.set(airlockAt[0], 0, airlockAt[1]);
entranceDetails.add(airlock);
const airlockDots = new THREE.MeshBasicMaterial({
  map: surface((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let x = 16; x < w; x += 64) g.fillRect(x, 16, 32, 32);
  }, 512, 64),
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide
});
const airlockLogo = new THREE.MeshBasicMaterial({
  map: surface((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(245,247,247,.8)';
    for (let i = 0; i < 6; i++) g.fillRect(40 + i * 14, 30 + (i % 3) * 10, 7, 80 - (i % 3) * 20);
    g.font = 'bold 54px Arial';
    g.textBaseline = 'middle';
    g.fillText('MUNDIDATA', 150, h / 2);
  }, 512, 140),
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide
});
// Painel de vidro tangente ao círculo no ângulo a (normal para fora), com as faixas de adesivos.
function airlockPanel(a, radius, logo = false) {
  const panel = new THREE.Group();
  panel.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
  panel.rotation.y = Math.PI / 2 - a;
  airlock.add(panel);
  addMesh(panel, new THREE.PlaneGeometry(airlockChord - 0.008, airlockH), entranceGlass, 0, 0.05 + airlockH / 2, 0);
  for (const y of [0.72, 1.2]) addMesh(panel, new THREE.PlaneGeometry(airlockChord - 0.04, 0.04), airlockDots, 0, y, 0.003);
  if (logo) addMesh(panel, new THREE.PlaneGeometry(airlockChord * 0.95, airlockChord * 0.26), airlockLogo, 0, 1.68, 0.003);
  return panel;
}
const isDoorway = a => Math.min(Math.abs(Math.cos(a) - 1), Math.abs(Math.cos(a) + 1)) < 1 - Math.cos(Math.PI / 4) + 1e-6;
for (let i = 0; i < airlockSides; i++) {
  const a = (i + 0.5) * airlockStep;
  if (!isDoorway(a)) airlockPanel(a, airlockInner, i === 4 || i === 12);
}
// Portas de correr (duas folhas por vão, ao longo do corredor) recolhidas por dentro dos painéis fixos, com puxador.
for (const door of [0, Math.PI])
  for (const side of [-1, 1])
    for (let k = 0; k < 2; k++) {
      const a = door + side * (Math.PI / 4 + (k + 0.5) * airlockStep);
      airlockPanel(a, airlockInner - 0.045);
      if (k) continue;
      const ha = door + side * (Math.PI / 4 + 0.06);
      addMesh(airlock, new THREE.CylinderGeometry(0.012, 0.012, 0.45, 10), entranceMetal, Math.cos(ha) * (airlockInner - 0.09), 1.05, Math.sin(ha) * (airlockInner - 0.09));
    }
// Perfis verticais nas bordas dos vãos.
for (const a of [Math.PI / 4, -Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4])
  addMesh(airlock, new THREE.BoxGeometry(0.035, airlockH, 0.035), entranceMetal, Math.cos(a) * airlockR, 0.05 + airlockH / 2, Math.sin(a) * airlockR);
// Coroa superior clara, friso inferior e câmeras tipo domo nas duas entradas.
const crownY = 0.05 + airlockH + 0.15;
addMesh(airlock, new THREE.CylinderGeometry(airlockR + 0.1, airlockR + 0.1, 0.3, 48), new THREE.MeshStandardMaterial({color: 0xdcdedb, roughness: 0.55, metalness: 0.15}), 0, crownY, 0);
addMesh(airlock, new THREE.CylinderGeometry(airlockR + 0.112, airlockR + 0.112, 0.02, 48), new THREE.MeshStandardMaterial({color: 0x9da3a0, roughness: 0.5}), 0, crownY - 0.14, 0);
for (const a of [0, Math.PI]) {
  const ring = addMesh(airlock, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), new THREE.MeshStandardMaterial({color: 0xf2f3f1, roughness: 0.4}), Math.cos(a) * (airlockR + 0.11), crownY, 0);
  ring.rotation.z = Math.PI / 2;
  addMesh(airlock, new THREE.SphereGeometry(0.04, 16, 10), new THREE.MeshStandardMaterial({color: 0x2c3236, roughness: 0.15, metalness: 0.5}), Math.cos(a) * (airlockR + 0.12), crownY, 0);
}
// Base: anel metálico e piso de chapa perfurada.
addMesh(airlock, new THREE.CylinderGeometry(airlockR + 0.04, airlockR + 0.04, 0.05, 48), new THREE.MeshStandardMaterial({color: 0x7f8683, roughness: 0.45, metalness: 0.6}), 0, 0.025, 0);
const airlockFloorTexture = perfTile.clone();
airlockFloorTexture.needsUpdate = true;
airlockFloorTexture.repeat.set((airlockR * 2) / 0.6, (airlockR * 2) / 0.6);
const airlockFloor = addMesh(airlock, new THREE.CircleGeometry(airlockR, 48), new THREE.MeshStandardMaterial({map: airlockFloorTexture, roughness: 0.5, metalness: 0.45}), 0, 0.052, 0);
airlockFloor.rotation.x = -Math.PI / 2;
window.entranceDebug.airlock = airlock;
// Forro interno da coroa, liso e claro.
const airlockCanopy = addMesh(airlock, new THREE.CircleGeometry(airlockR + 0.09, 48), new THREE.MeshStandardMaterial({color: 0xf1f2ef, roughness: 0.7}), 0, crownY - 0.152, 0);
airlockCanopy.rotation.x = Math.PI / 2;
// Portas da parede oeste (foto), em caixilho branco com bandeira estreita de vidro escuro:
// no fim do corredor de vidro, janela escura, porta simples com adesivo Mundi Data e visor com leitor de cartão;
// no vão existente mais ao sul, porta dupla de folhas desiguais e o restante do vão fechado em parede.
const doorWhiteFrame = new THREE.MeshStandardMaterial({color: 0xe6e8e5, roughness: 0.5, metalness: 0.2}),
  doorGrey = new THREE.MeshStandardMaterial({color: 0x6e7372, roughness: 0.55, metalness: 0.35}),
  doorSeam = new THREE.MeshStandardMaterial({color: 0x3e4342, roughness: 0.6}),
  doorDarkGlass = new THREE.MeshStandardMaterial({color: 0x323b3e, roughness: 0.15, metalness: 0.4}),
  doorLowPanel = new THREE.MeshStandardMaterial({color: 0xbfc2bf, roughness: 0.6}),
  doorLeafH = 2.08,
  doorTransomY = 2.12,
  doorHeadY = 2.45;
// Conjunto centrado em (x; z) na parede oeste, de frente para fora (-x). x local cresce para o sul,
// então visto de fora o início (x negativo) fica à esquerda. depth: espessura das peças (atravessa a parede
// quando ela é cheia). Num vão aberto, o trecho acima do caixilho é fechado com parede.
function westDoorSet(z, widthUnits, depth, x = 530.5) {
  const group = new THREE.Group(),
    at = P(x, z),
    width = widthUnits * baseScale;
  group.position.set(at[0], 0, at[1]);
  group.rotation.y = -Math.PI / 2;
  entranceDetails.add(group);
  const set = {group, at, width, half: width / 2, depth, face: depth / 2 + 0.002};
  for (const y of [0.02, doorTransomY, doorHeadY])
    addMesh(group, new THREE.BoxGeometry(width, y < 0.1 ? 0.04 : 0.05, depth + 0.02), doorWhiteFrame, 0, y, 0);
  for (const xx of [-set.half + 0.03, set.half - 0.03])
    addMesh(group, new THREE.BoxGeometry(0.06, doorHeadY, depth + 0.02), doorWhiteFrame, xx, doorHeadY / 2, 0);
  addMesh(group, new THREE.BoxGeometry(width - 0.08, doorHeadY - doorTransomY - 0.05, depth > 0.1 ? depth : 0.012), doorDarkGlass, 0, (doorTransomY + doorHeadY) / 2, 0);
  if (depth < 0.1)
    addMesh(group, new THREE.BoxGeometry(width, height - doorHeadY - 0.025, 14 * baseScale), materials.wall, 0, (height + doorHeadY + 0.025) / 2, 0);
  return set;
}
// Bloqueio de passagem num trecho [x1, x2] do conjunto (x local corre ao longo da parede, para o sul).
function doorObstacle(set, x1, x2) {
  const obstacle = {x: set.at[0], z: set.at[1] + (x1 + x2) / 2, w: Math.max(set.depth, 0.1), d: x2 - x1, a: 0, closedW: Math.max(set.depth, 0.1)};
  entranceFloor.obstacles.push(obstacle);
  return obstacle;
}
function doorMullion(set, x) {
  addMesh(set.group, new THREE.BoxGeometry(0.06, doorHeadY, set.depth + 0.02), doorWhiteFrame, x, doorHeadY / 2, 0);
}
// Folha de 5 cm articulada na dobradiça (início ou fim do trecho), junto à face externa; abre para dentro.
// Os detalhes da folha (maçaneta, adesivo) são filhos do pivô, em coordenadas a partir da dobradiça.
const swingDoors = [...exitLeaves];
function doorLeaf(set, x1, x2, hingeAtStart) {
  const pivot = new THREE.Group(),
    w = x2 - x1 - 0.02,
    dir = hingeAtStart ? 1 : -1,
    z = set.depth > 0.1 ? set.face - 0.04 : 0;
  pivot.position.set(hingeAtStart ? x1 + 0.01 : x2 - 0.01, 0, z);
  set.group.add(pivot);
  addMesh(pivot, new THREE.BoxGeometry(w, doorLeafH, 0.05), doorGrey, (dir * w) / 2, 0.04 + doorLeafH / 2, 0);
  const leaf = {set, pivot, dir, w, open: 0, swing: 1};
  swingDoors.push(leaf);
  return leaf;
}
// Vão envidraçado: vidro escuro em cima e painel baixo claro até 0,70 m.
function doorGlassPanel(set, x1, x2) {
  addMesh(set.group, new THREE.BoxGeometry(x2 - x1, doorLeafH - 0.7, set.depth > 0.1 ? set.depth : 0.012), doorDarkGlass, (x1 + x2) / 2, 0.72 + (doorLeafH - 0.7) / 2, 0);
  addMesh(set.group, new THREE.BoxGeometry(x2 - x1, 0.68, set.depth), doorLowPanel, (x1 + x2) / 2, 0.38, 0);
}
// Maçaneta de alavanca nas duas faces; side = 1 alavanca para a esquerda (vista de fora), -1 para a direita.
// x: distância da dobradiça até a maçaneta, ao longo da folha.
function doorHandle(leaf, x, side) {
  for (const s of [-1, 1]) {
    addMesh(leaf.pivot, new THREE.BoxGeometry(0.05, 0.12, 0.012), entranceMetal, leaf.dir * x, 1.02, s * 0.031);
    addMesh(leaf.pivot, new THREE.BoxGeometry(0.13, 0.022, 0.022), entranceMetal, leaf.dir * x - side * 0.055, 1.05, s * 0.055);
  }
}
function doorPlate(leaf, geometry, map, x, y) {
  return addMesh(leaf.pivot, geometry, new THREE.MeshStandardMaterial({map, roughness: 0.55}), leaf.dir * x, y, 0.026);
}
// Fim do corredor de vidro (largura total do corredor): janela 0,85 m, porta 1,00 m e visor no restante.
const corridorDoors = westDoorSet((791.3 + 852.297) / 2, 852.297 - 791.3, 14 * baseScale + 0.03, 530),
  // Planta civil: vão da porta de z 811 a 848 (abre para fora, dobradiça ao norte); janela antes, visor depois.
  corridorWindowEnd = (811 - (791.3 + 852.297) / 2) * baseScale,
  corridorSplit = (848 - (791.3 + 852.297) / 2) * baseScale;
doorMullion(corridorDoors, corridorWindowEnd);
doorMullion(corridorDoors, corridorSplit);
doorGlassPanel(corridorDoors, -corridorDoors.half + 0.06, corridorWindowEnd - 0.03);
const corridorLeaf = doorLeaf(corridorDoors, corridorWindowEnd + 0.03, corridorSplit - 0.03, true);
corridorLeaf.swing = -1;
doorHandle(corridorLeaf, corridorLeaf.w - 0.1, 1);
// Janela e visor sempre bloqueiam; o vão da porta só enquanto ela estiver fechada.
doorObstacle(corridorDoors, -corridorDoors.half, corridorWindowEnd);
doorObstacle(corridorDoors, corridorSplit, corridorDoors.half);
corridorLeaf.obstacle = doorObstacle(corridorDoors, corridorWindowEnd, corridorSplit);
doorGlassPanel(corridorDoors, corridorSplit + 0.03, corridorDoors.half - 0.06);
addMesh(corridorDoors.group, new THREE.BoxGeometry(0.08, 0.13, 0.04), readerShell, corridorSplit + 0.08, 1.4, corridorDoors.face + 0.02);
addMesh(
  corridorDoors.group,
  new THREE.BoxGeometry(0.012, 0.012, 0.004),
  new THREE.MeshStandardMaterial({color: 0xe0332f, emissive: 0xe0332f, emissiveIntensity: 0.8}),
  corridorSplit + 0.08,
  1.41,
  corridorDoors.face + 0.042
);
doorPlate(
  corridorLeaf,
  new THREE.CircleGeometry(0.2, 40),
  surface((g, w, h) => {
    g.fillStyle = '#f7f8f8';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#25313b';
    for (let i = 0; i < 7; i++) g.fillRect(w * 0.33 + i * 18, h * 0.3 + (i % 3) * 8, 9, h * 0.2 - (i % 3) * 12);
    g.font = 'bold 44px Arial';
    g.textAlign = 'center';
    g.fillText('MUNDI DATA', w / 2, h * 0.64);
    g.font = '15px Arial';
    g.fillText('INFRAESTRUTURA CRÍTICA', w / 2, h * 0.72);
  }),
  corridorLeaf.w / 2,
  1.62
);
// Vão ao sul (planta civil): porta dupla em todo o vão, folhas iguais de z 877 a 917 e 917 a 957, abrindo para fora.
const westDoors = westDoorSet(917, 80, 0.05),
  doubleStart = -westDoors.half + 0.06,
  doubleSeam = 0,
  doubleEnd = westDoors.half - 0.06;
const doubleLeft = doorLeaf(westDoors, doubleStart, doubleSeam, true),
  doubleRight = doorLeaf(westDoors, doubleSeam, doubleEnd, false);
// Mata-junta na borda da folha esquerda, fechando a emenda.
addMesh(doubleLeft.pivot, new THREE.BoxGeometry(0.014, doorLeafH, 0.04), doorSeam, doubleLeft.w + 0.008, 0.04 + doorLeafH / 2, 0);
doorHandle(doubleRight, doubleRight.w - 0.1, -1);
doubleLeft.obstacle = doubleRight.obstacle = doorObstacle(westDoors, -westDoors.half, westDoors.half);
doubleLeft.swing = doubleRight.swing = -1;
doorPlate(
  doubleLeft,
  new THREE.PlaneGeometry(0.2, 0.25),
  surface((g, w, h) => {
    g.fillStyle = '#f2f3f1';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#56606a';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#3f6fa5';
    g.fillRect(w * 0.42, h * 0.14, w * 0.16, h * 0.16);
    g.fillStyle = '#44494d';
    for (let i = 0; i < 6; i++) g.fillRect(w * 0.18, h * (0.42 + i * 0.08), w * 0.64, 6);
  }),
  doubleLeft.w - 0.25,
  1.55
);
// Vão real na parede cheia do fim do corredor: a parede (530, 561 a 877) passa a ter dois trechos, sem o
// trecho do corredor, onde fica o caixilho da porta.
const corridorEndWall = entranceFloor.wallGroup.children.find(m => {
  const q = P(530, 719);
  return wallMeshes.includes(m) && Math.abs(m.position.x - q[0]) < 0.02 && Math.abs(m.position.z - q[1]) < 0.02;
});
if (corridorEndWall) {
  const h = corridorEndWall.geometry.parameters.height,
    obstacle = entranceFloor.obstacles.findIndex(
      b => Math.abs(b.x - corridorEndWall.position.x) < 0.02 && Math.abs(b.z - corridorEndWall.position.z) < 0.02
    );
  if (obstacle >= 0) entranceFloor.obstacles.splice(obstacle, 1);
  corridorEndWall.parent.remove(corridorEndWall);
  wallMeshes.splice(wallMeshes.indexOf(corridorEndWall), 1);
  for (const [z1, z2] of [
    [561, 791.3],
    [852.297, 877]
  ]) {
    const piece = box(entranceFloor, 530, (z1 + z2) / 2, 14, z2 - z1, h, corridorEndWall.material, entranceFloor.wallGroup, 0, 0, true);
    piece.userData.wallBase = corridorEndWall.userData.wallBase;
    piece.userData.fullHeight = corridorEndWall.userData.fullHeight;
    const a = piece.geometry.attributes;
    for (let i = 0; i < a.uv.count; i++)
      a.uv.setXY(
        i,
        (Math.abs(a.normal.getX(i)) > 0.5 ? a.position.getZ(i) : a.position.getX(i)) * 2,
        (Math.abs(a.normal.getY(i)) > 0.5 ? a.position.getZ(i) : a.position.getY(i)) * 2
      );
    const size = piece.geometry.parameters,
      trim = addMesh(piece, new THREE.BoxGeometry(size.width + 0.012, 0.1, size.depth + 0.012), trimMat, 0, -size.height / 2 + 0.05, 0);
    trim.receiveShadow = true;
    wallMeshes.push(piece);
  }
  wallsHeight();
}
const slidingDoors = [
  {set: setDoorwaySliding, x: doorwayCenter[0], z: doorwayTrackZ, t: 0},
  {set: setSlidingDoor, x: extensionDoorPoint[0] - extensionDoorWidth / 2, z: extensionDoorPoint[1], t: 0}
];
// Abertura automática: as folhas abrem para dentro quando quem caminha chega a menos de 2,5 m do conjunto.
function updateSwingDoors(time) {
  requestAnimationFrame(updateSwingDoors);
  const dt = Math.min(0.05, (time - (updateSwingDoors.last || time)) / 1000);
  updateSwingDoors.last = time;
  const doorCenter = new THREE.Vector3();
  // Portas de correr da subestação e da Sala UPS: deslizam abrindo com quem caminha a menos de 2,5 m.
  for (const door of slidingDoors) {
    const near = current === 'ter' && mode === 'walk' && Math.hypot(eye.x / factor - door.x, eye.z / factor - door.z) < 2.5;
    const t = THREE.MathUtils.clamp(door.t + (near ? 1 : -1) * dt * 1.2, 0, 1);
    if (t !== door.t) door.set((door.t = t));
  }
  for (const leaf of swingDoors) {
    leaf.set.group.getWorldPosition(doorCenter);
    const near = current === (leaf.set.floorId || 'ter') && mode === 'walk' && Math.hypot(eye.x - doorCenter.x, eye.z - doorCenter.z) < 2.5 * factor;
    leaf.open = THREE.MathUtils.clamp(leaf.open + (near ? 1 : -1) * dt * 1.4, 0, 1);
    // swing 1 abre para dentro (z local negativo); -1 para fora, conforme a planta.
    leaf.pivot.rotation.y = leaf.swing * leaf.dir * leaf.open * 1.55;
    // Com a porta quase toda aberta, o vão deixa de bloquear a caminhada.
    // (largura negativa anula o teste de colisão, inclusive a margem de quem caminha).
    if (leaf.obstacle) leaf.obstacle.w = leaf.open > 0.7 ? -1 : leaf.obstacle.closedW;
  }
}
requestAnimationFrame(updateSwingDoors);
window.entranceDebug.westDoors = {corridor: corridorDoors.group, double: westDoors.group, leaves: swingDoors};

