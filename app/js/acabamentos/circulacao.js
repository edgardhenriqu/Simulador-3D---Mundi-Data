// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, mat, baseScale, center, P, factor, height, current, mode, eye, yaw (altera), pitch (altera),
//     floors, wallMeshes, box, frameCamera, setFloor, setMode
// Usa de visual.js: surface, grain, addMesh
// Usa de subestacao.js: mtBlack, solidTile, substationPatch, ceilingSteel, lightMat, redConduit, inspectSwitchroom
// ----
'use strict';
// Referência fotográfica da circulação. Posições mantidas a partir dos fechamentos existentes.
const entranceFloor = floors.ter;
const entranceGlass = new THREE.MeshPhysicalMaterial({
  color: 0xb2d5ce,
  transparent: true,
  opacity: 0.18,
  roughness: 0.12,
  metalness: 0.08,
  depthWrite: false,
  side: THREE.DoubleSide
});
const entranceFrame = new THREE.MeshStandardMaterial({color: 0x202927, roughness: 0.55, metalness: 0.45});
const entranceMetal = new THREE.MeshStandardMaterial({color: 0xb9c5bf, roughness: 0.25, metalness: 0.75});
const entranceDetails = new THREE.Group();
entranceFloor.wallGroup.add(entranceDetails);
const glassWalls = [];
for (const mesh of wallMeshes) {
  if (mesh.parent !== entranceFloor.wallGroup) continue;
  const z = mesh.position.z / baseScale + center[1];
  if (Math.abs(z - 791.3) > 2 && Math.abs(z - 852.2) > 2) continue;
  mesh.material = entranceGlass;
  mesh.castShadow = false;
  glassWalls.push(mesh);
  const g = mesh.geometry.parameters,
    w = g.width,
    h = g.height,
    d = g.depth;
  for (const child of mesh.children) child.material = entranceFrame;
  for (const y of [-h / 2 + 0.017, h / 2 - 0.075])
    addMesh(mesh, new THREE.BoxGeometry(w, 0.034 + (y > 0 ? 0.115 : 0), d + 0.016), entranceFrame, 0, y, 0);
  const divisions = Math.max(1, Math.round(w / 1.2));
  for (let i = 0; i <= divisions; i++)
    addMesh(mesh, new THREE.BoxGeometry(0.022, h, 0.028), entranceMetal, -w / 2 + (w * i) / divisions, 0, d / 2 + 0.01);
}
function entranceBox(x, z, w, d, h, material, y = 0) {
  return box(entranceFloor, x, z, w, d, h, material, entranceDetails, 0, y, false);
}
// Folhas abertas junto ao vão: mantêm livre a passagem da planta.
const doorwayWidth = (1034.98 - 965.04) * baseScale;
for (const side of [-1, 1]) {
  const hinge = new THREE.Group(),
    q = P(side < 0 ? 966 : 1034, 791.3);
  hinge.position.set(q[0], 0, q[1]);
  hinge.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  entranceDetails.add(hinge);
  const leafWidth = doorwayWidth * 0.44;
  const pane = addMesh(
    hinge,
    new THREE.BoxGeometry(leafWidth, 2.25, 0.014),
    entranceGlass,
    side < 0 ? leafWidth / 2 : -leafWidth / 2,
    1.125,
    0
  );
  for (const y of [0.02, 2.23])
    addMesh(hinge, new THREE.BoxGeometry(leafWidth, 0.03, 0.035), entranceFrame, pane.position.x, y, 0);
  const handleX = side < 0 ? leafWidth - 0.15 : -leafWidth + 0.15;
  addMesh(hinge, new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10), entranceMetal, handleX, 1.1, 0.05);
}
const exitTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#f3f3e9';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9ba49b';
    g.lineWidth = 4;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#ad2638';
    g.font = 'bold 65px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SAÍDA', w / 2, h / 2);
  },
  256,
  100
);
const exitMaterial = new THREE.MeshStandardMaterial({map: exitTexture, roughness: 0.8, side: THREE.DoubleSide});
for (const x of [999, 1230]) {
  const q = P(x, 790);
  addMesh(entranceDetails, new THREE.PlaneGeometry(0.62, 0.24), exitMaterial, q[0], 2.28, q[1] + 0.14);
}
const matBlue = new THREE.MeshStandardMaterial({color: 0x234675, roughness: 0.96});
for (const [x, z] of [
  [1000, 813],
  [1170, 879],
  [1230, 766]
]) {
  const q = P(x, z);
  const mat = addMesh(entranceFloor.root, new THREE.BoxGeometry(1.2, 0.012, 0.65), matBlue, q[0], 0.009, q[1]);
  mat.receiveShadow = true;
}
// Complemento do piso entre a sala, o corredor e a escada.
substationPatch(1070, 807, 475, 102, solidTile);
const boardTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#e4e9e2';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#acb6b0';
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#697b75';
    g.font = '17px Arial';
    g.fillText('SUBESTAÇÃO · REFERÊNCIA VISUAL', 25, 34);
    g.strokeStyle = '#b2bdb6';
    for (let n = 0; n < 8; n++) {
      g.beginPath();
      g.moveTo(25, 65 + n * 23);
      g.lineTo(w - 25, 65 + n * 23);
      g.stroke();
    }
  },
  512,
  300
);
const board = entranceBox(
  1263,
  996,
  49,
  1,
  1,
  new THREE.MeshStandardMaterial({map: boardTexture, roughness: 0.4}),
  0.85
);
// Caixa de controle e conduíte na coluna junto aos painéis.
entranceBox(1181, 1008, 9, 4, 0.3, ceilingSteel, 1.3);
entranceBox(1181, 1005.7, 5, 0.5, 0.12, mtBlack, 1.39);
const entranceCeiling = new THREE.Group();
entranceFloor.root.add(entranceCeiling);
const concreteEntry = new THREE.MeshStandardMaterial({
  color: 0x93988f,
  roughness: 0.94,
  bumpMap: grain,
  bumpScale: 0.002
});
const eCenter = P(1120, 835);
const eTop = addMesh(
  entranceCeiling,
  new THREE.PlaneGeometry(360 * baseScale, 155 * baseScale),
  concreteEntry,
  eCenter[0],
  0,
  eCenter[1]
);
eTop.rotation.x = Math.PI / 2;
eTop.material.side = THREE.DoubleSide;
for (let x = 950; x < 1300; x += 42) {
  const q = P(x, 835);
  addMesh(entranceCeiling, new THREE.BoxGeometry(0.13, 0.16, 155 * baseScale), concreteEntry, q[0], -0.08, q[1]);
}
for (let z = 760; z < 913; z += 42) {
  const q = P(1120, z);
  addMesh(entranceCeiling, new THREE.BoxGeometry(360 * baseScale, 0.16, 0.13), concreteEntry, q[0], -0.08, q[1]);
}
for (const x of [1000, 1110, 1230]) {
  const q = P(x, 822);
  addMesh(entranceCeiling, new THREE.BoxGeometry(1.2, 0.055, 0.17), ceilingSteel, q[0], -0.29, q[1]);
  addMesh(entranceCeiling, new THREE.BoxGeometry(1.1, 0.012, 0.11), lightMat, q[0], -0.325, q[1]);
}
const eConduitPoint = P(1181, 1006);
const ePipe = addMesh(
  entranceDetails,
  new THREE.CylinderGeometry(0.022, 0.022, 2.5, 10),
  redConduit,
  eConduitPoint[0],
  1.25,
  eConduitPoint[1]
);
const entryButton = document.createElement('button');
entryButton.id = 'inspectEntrance';
entryButton.className = 'wide';
entryButton.textContent = 'Ver acesso envidraçado';
inspectSwitchroom.after(entryButton);
entryButton.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  setMode('walk');
  const q = P(1128, 964);
  eye.set(q[0] * factor, 1.65, q[1] * factor);
  yaw = 0.3;
  pitch = 0.02;
  frameCamera();
};
function updateEntrance() {
  requestAnimationFrame(updateEntrance);
  entranceCeiling.position.y = height;
  entranceCeiling.visible = current === 'ter' && mode === 'walk' && $('substationCeiling').checked;
}
updateEntrance();
window.entranceDebug = {glassWalls: glassWalls.length};

// O fechamento diante da escada é representado como mureta baixa na referência visual.
for (const mesh of wallMeshes) {
  if (mesh.parent !== entranceFloor.wallGroup) continue;
  const z = mesh.position.z / baseScale + center[1],
    x = mesh.position.x / baseScale + center[0];
  if (Math.abs(z - 731.41) < 1 && x > 1090 && x < 1150) {
    const g = mesh.geometry.parameters;
    mesh.geometry.dispose();
    mesh.geometry = new THREE.BoxGeometry(g.width, 0.9, g.depth);
    mesh.userData.wallBase = 0.9;
    mesh.userData.fullHeight = false;
    mesh.position.y = 0.45;
    mesh.scale.y = 1;
    for (const child of mesh.children) child.position.y = -0.4;
  }
}
function stairRail(a, b) {
  const direction = new THREE.Vector3().subVectors(b, a);
  const m = addMesh(
    entranceDetails,
    new THREE.CylinderGeometry(0.023, 0.023, direction.length(), 10),
    entranceMetal,
    ...a.clone().add(b).multiplyScalar(0.5).toArray()
  );
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
}
for (const x of [1067, 1167]) {
  const a = P(x, 718),
    b = P(x, 626);
  stairRail(new THREE.Vector3(a[0], 1.08, a[1]), new THREE.Vector3(b[0], 2.64, b[1]));
  for (let i = 0; i < 4; i++) {
    const q = P(x, 718 - i * 30.5);
    stairRail(new THREE.Vector3(q[0], 0.16 + i * 0.52, q[1]), new THREE.Vector3(q[0], 1.08 + i * 0.52, q[1]));
  }
}
// Continuação da divisória até a parede lateral, com vão de porta preservado.
const extensionStart = 1176,
  extensionEnd = 1311.7,
  extensionZ = 852.297;
const glassExtension = box(
  entranceFloor,
  (extensionStart + extensionEnd) / 2,
  extensionZ,
  extensionEnd - extensionStart,
  1,
  height,
  entranceGlass,
  entranceFloor.wallGroup,
  0,
  0,
  true
);
glassExtension.castShadow = false;
glassExtension.userData.wallBase = height;
glassExtension.userData.fullHeight = true;
wallMeshes.push(glassExtension);
const extensionWidth = (extensionEnd - extensionStart) * baseScale;
for (const y of [-height / 2 + 0.02, height / 2 - 0.075])
  addMesh(glassExtension, new THREE.BoxGeometry(extensionWidth, y > 0 ? 0.15 : 0.04, 0.055), entranceFrame, 0, y, 0);
const extensionSections = Math.ceil(extensionWidth / 1.2);
for (let i = 0; i <= extensionSections; i++)
  addMesh(
    glassExtension,
    new THREE.BoxGeometry(0.022, height, 0.028),
    entranceMetal,
    -extensionWidth / 2 + (extensionWidth * i) / extensionSections,
    0,
    0.028
  );
const doorHeaderPosition = P((1128.91 + extensionStart) / 2, extensionZ);
addMesh(
  entranceDetails,
  new THREE.BoxGeometry((extensionStart - 1128.91) * baseScale, 0.15, 0.055),
  entranceFrame,
  doorHeaderPosition[0],
  height - 0.075,
  doorHeaderPosition[1]
);
const extensionDoorHinge = new THREE.Group(),
  extensionDoorPoint = P(extensionStart, extensionZ);
extensionDoorHinge.position.set(extensionDoorPoint[0], 0, extensionDoorPoint[1]);
extensionDoorHinge.rotation.y = 0;
entranceDetails.add(extensionDoorHinge);
const extensionDoorWidth = (extensionStart - 1128.91) * baseScale - 0.045;
addMesh(
  extensionDoorHinge,
  new THREE.BoxGeometry(extensionDoorWidth, 2.25, 0.014),
  entranceGlass,
  -extensionDoorWidth / 2,
  1.125,
  0
);
for (const y of [0.02, 2.23])
  addMesh(
    extensionDoorHinge,
    new THREE.BoxGeometry(extensionDoorWidth, 0.03, 0.035),
    entranceFrame,
    -extensionDoorWidth / 2,
    y,
    0
  );
addMesh(
  extensionDoorHinge,
  new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10),
  entranceMetal,
  -extensionDoorWidth + 0.15,
  1.1,
  0.05
);
window.entranceDebug.extension = {start: extensionStart, end: extensionEnd, z: extensionZ, doorStart: 1128.91};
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
const slidingButton = document.createElement('button');
slidingButton.id = 'toggleSlidingDoor';
slidingButton.className = 'wide';
entryButton.after(slidingButton);
function setSlidingDoor(open) {
  extensionDoorHinge.position.x = extensionDoorPoint[0] + (open ? slidingTravel : 0);
  extensionDoorHinge.position.z = extensionDoorPoint[1] + 0.085;
  slidingObstacle.x = extensionDoorHinge.position.x - extensionDoorWidth / 2;
  slidingButton.textContent = open ? 'Fechar porta de correr' : 'Abrir porta de correr';
  slidingButton.setAttribute('aria-expanded', String(open));
  window.entranceDebug.slidingDoorOpen = open;
}
slidingButton.onclick = () => setSlidingDoor(!window.entranceDebug.slidingDoorOpen);
setSlidingDoor(true);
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
for (const side of [-1, 1]) {
  const x = (side * exitDoorWidth) / 4;
  addMesh(
    exitDoorAssembly,
    new THREE.BoxGeometry(exitDoorWidth / 2 - 0.016, exitDoorHeight, 0.045),
    exitLeafMat,
    x,
    exitDoorHeight / 2,
    0
  );
  addMesh(exitDoorAssembly, new THREE.BoxGeometry(exitDoorWidth / 2 - 0.15, 0.035, 0.04), entranceMetal, x, 1, 0.065);
  for (const dx of [-1, 1])
    addMesh(
      exitDoorAssembly,
      new THREE.BoxGeometry(0.035, 0.11, 0.065),
      entranceMetal,
      x + dx * (exitDoorWidth / 4 - 0.1),
      1.035,
      0.05
    );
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
addMesh(exitDoorAssembly, new THREE.PlaneGeometry(0.5, 0.2), exitMaterial, 0, 2.33, 0.055);
entranceFloor.obstacles.push({x: exitDoorPoint[0], z: exitDoorPoint[1], w: exitDoorWidth, d: 0.045, a: Math.PI / 2});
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
// Reforço dos perfis e ferragens nas folhas abertas próximas à escada.
for (const group of entranceDetails.children) {
  if (!group.isGroup || group === extensionDoorHinge || group === exitDoorAssembly) continue;
  const pane = group.children.find(c => c.material === entranceGlass && c.geometry?.type === 'BoxGeometry');
  if (!pane) continue;
  const w = pane.geometry.parameters.width;
  for (const x of [pane.position.x - w / 2, pane.position.x + w / 2])
    addMesh(group, new THREE.BoxGeometry(0.04, 2.28, 0.045), entranceFrame, x, 1.14, 0);
  addMesh(group, new THREE.BoxGeometry(0.25, 0.06, 0.07), entranceMetal, pane.position.x * 0.25, 2.23, 0.025);
}
// Corrimão horizontal no patamar: duas travessas metálicas junto ao vão da escada.
for (const y of [0.55, 0.95]) {
  const a = P(1167, 718),
    b = P(1167, 749),
    c = P(1124, 749);
  stairRail(new THREE.Vector3(a[0], y, a[1]), new THREE.Vector3(b[0], y, b[1]));
  stairRail(new THREE.Vector3(b[0], y, b[1]), new THREE.Vector3(c[0], y, c[1]));
}
const landingPostA = P(1167, 749),
  landingPostB = P(1124, 749);
for (const q of [landingPostA, landingPostB])
  stairRail(new THREE.Vector3(q[0], 0.02, q[1]), new THREE.Vector3(q[0], 0.96, q[1]));
const exitWallPanel = entranceBox(1270, 735.5, 13, 3, 0.46, readerShell, 1.25);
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
