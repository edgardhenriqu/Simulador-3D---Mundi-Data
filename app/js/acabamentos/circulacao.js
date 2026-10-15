// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, mat, baseScale, center, P, factor, height, current, mode, eye, yaw (altera), pitch (altera),
//     floors, wallMeshes, materials, box, frameCamera, setFloor, setMode, objectMeta, docById, renderer
// Usa de visual.js: surface, grain, addMesh
// Usa de subestacao.js: mtBlack, solidTile, substationPatch, substationDecor, ceilingSteel, lightMat, redConduit, inspectSwitchroom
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
// Porta da Sala UPS: mesmo modelo da porta de correr da subestação; recolhe sobre o vidro fixo a oeste.
const doorwayWidth = (1034.98 - 965.04) * baseScale,
  doorwayCenter = P((965.04 + 1034.98) / 2, 791.3),
  doorwayTrackZ = doorwayCenter[1] + 0.085,
  doorwayLeafWidth = doorwayWidth - 0.045;
const upsDoor = new THREE.Group();
entranceDetails.add(upsDoor);
addMesh(upsDoor, new THREE.BoxGeometry(doorwayLeafWidth, 2.25, 0.014), entranceGlass, 0, 1.125, 0);
for (const y of [0.02, 2.23])
  addMesh(upsDoor, new THREE.BoxGeometry(doorwayLeafWidth, 0.03, 0.035), entranceFrame, 0, y, 0);
for (const x of [-doorwayLeafWidth / 2, doorwayLeafWidth / 2])
  addMesh(upsDoor, new THREE.BoxGeometry(0.045, 2.28, 0.05), entranceFrame, x, 1.14, 0);
const upsHandleX = doorwayLeafWidth / 2 - 0.15;
addMesh(upsDoor, new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10), entranceMetal, upsHandleX, 1.1, 0.05);
addMesh(upsDoor, new THREE.BoxGeometry(0.045, 0.4, 0.055), entranceFrame, upsHandleX + 0.02, 1.1, 0.06);
const upsDoorText = surface(
  (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#64746c';
    g.textAlign = 'center';
    g.font = '30px Arial';
    g.fillText('Sala de', w / 2, 56);
    g.font = '52px Arial';
    g.fillText('UPS', w / 2, 117);
  },
  512,
  224
);
addMesh(
  upsDoor,
  new THREE.PlaneGeometry(0.85, 0.37),
  new THREE.MeshBasicMaterial({map: upsDoorText, transparent: true, side: THREE.DoubleSide, depthWrite: false}),
  0,
  1.43,
  0.013
);
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(doorwayWidth * 2 + 0.14, 0.09, 0.13),
  entranceMetal,
  doorwayCenter[0] - doorwayWidth / 2,
  2.34,
  doorwayTrackZ
);
for (const x of [965.04, 1034.98]) {
  const q = P(x, 791.3);
  addMesh(entranceDetails, new THREE.BoxGeometry(0.05, 2.3, 0.06), entranceFrame, q[0], 1.15, q[1]);
}
const upsReader = P(1034.98 + 2, 791.3 + 1.5);
addMesh(entranceDetails, new THREE.BoxGeometry(0.1, 2.32, 0.065), entranceFrame, upsReader[0], 1.16, upsReader[1]);
addMesh(
  entranceDetails,
  new THREE.BoxGeometry(0.14, 0.28, 0.09),
  new THREE.MeshStandardMaterial({color: 0xd9dcd4, roughness: 0.65}),
  upsReader[0],
  1.28,
  upsReader[1] + 0.06
);
const upsDoorObstacle = {x: 0, z: doorwayTrackZ, w: doorwayLeafWidth, d: 0.05, a: 0};
entranceFloor.obstacles.push(upsDoorObstacle);
function setDoorwaySliding(open) {
  upsDoor.position.set(doorwayCenter[0] - (open ? doorwayWidth + 0.01 : 0), 0, doorwayTrackZ);
  upsDoorObstacle.x = upsDoor.position.x;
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
addMesh(
  entranceDetails,
  new THREE.PlaneGeometry(0.62, 0.24),
  exitMaterial,
  doorwayCenter[0],
  2.29,
  doorwayTrackZ + 0.075
);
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
// Piso elevado em todos os ambientes internos (Sala UPS, circulação, hall da escada e subestação);
// fica 3 mm abaixo dos trechos já detalhados para não disputar a mesma profundidade. O núcleo da escada fica de fora.
for (const [x1, z1, x2, z2] of [
  [531.4, 559.6, 1053, 1303.9],
  [1053, 726, 1318.8, 1303.9],
  [1190.9, 704.5, 1318.8, 726]
])
  substationPatch((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1, solidTile).position.y = -0.002;
// Áreas externas cercadas por mureta (geradores e tanques de diesel): piso de concreto.
const yardConcrete = new THREE.MeshStandardMaterial({color: 0xa3a69f, roughness: 0.95, bumpMap: grain, bumpScale: 0.002});
for (const [x1, z1, x2, z2] of [
  [344.5, 234.7, 713.2, 531.4],
  [742.2, 422.6, 1001, 538.6]
]) {
  const q = P((x1 + x2) / 2, (z1 + z2) / 2);
  const yard = addMesh(
    substationDecor,
    new THREE.PlaneGeometry((x2 - x1) * baseScale, (z2 - z1) * baseScale),
    yardConcrete,
    q[0],
    -0.002,
    q[1]
  );
  yard.rotation.x = -Math.PI / 2;
  yard.receiveShadow = true;
}
// Quadro com o diagrama unifilar geral (D12) na parede leste da subestação, junto ao vidro da circulação.
// Usa a prévia do documento quando ela existe no computador; na versão web fica um desenho neutro no lugar.
const boardTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#f1f3f1';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8f9a9f';
    g.lineWidth = 2;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.strokeStyle = '#5b6fb8';
    for (let n = 0; n < 6; n++) {
      g.strokeRect(30 + (n % 3) * 160, 40 + Math.floor(n / 3) * 150, 130, 90);
      for (let k = 0; k < 10; k++) {
        g.beginPath();
        g.moveTo(40 + (n % 3) * 160 + k * 12, 100 + Math.floor(n / 3) * 150);
        g.lineTo(40 + (n % 3) * 160 + k * 12, 122 + Math.floor(n / 3) * 150);
        g.stroke();
      }
    }
  },
  512,
  362
);
const boardWidth = 1.2,
  boardHeight = boardWidth / (1300 / 920),
  boardPoint = P(1311.8, 927);
const boardGroup = new THREE.Group();
boardGroup.position.set(boardPoint[0], 1.5, boardPoint[1]);
boardGroup.rotation.y = -Math.PI / 2;
entranceDetails.add(boardGroup);
const boardMaterial = new THREE.MeshStandardMaterial({map: boardTexture, roughness: 0.55});
const boardSheet = addMesh(boardGroup, new THREE.BoxGeometry(boardWidth, boardHeight, 0.012), boardMaterial, 0, 0, 0.006);
objectMeta(
  boardSheet,
  entranceFloor,
  'Diagrama unifilar geral',
  'Quadro com o diagrama unifilar geral (A0) fixado na parede da subestação, conforme fotografia. Clique para abrir o documento.',
  ['D12']
);
addMesh(
  boardGroup,
  new THREE.PlaneGeometry(boardWidth, boardHeight),
  new THREE.MeshPhysicalMaterial({color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.05, depthWrite: false}),
  0,
  0,
  0.016
);
const boardFrame = new THREE.MeshStandardMaterial({color: 0xb8bdbe, roughness: 0.35, metalness: 0.7});
for (const y of [-1, 1])
  addMesh(boardGroup, new THREE.BoxGeometry(boardWidth + 0.05, 0.025, 0.025), boardFrame, 0, (y * (boardHeight + 0.025)) / 2, 0.012);
for (const x of [-1, 1])
  addMesh(boardGroup, new THREE.BoxGeometry(0.025, boardHeight, 0.025), boardFrame, (x * (boardWidth + 0.025)) / 2, 0, 0.012);
const boardPreview = docById.D12?.preview;
if (boardPreview)
  new THREE.TextureLoader().load(boardPreview, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    boardMaterial.map = texture;
    boardMaterial.needsUpdate = true;
  });
// Face norte da coluna junto aos painéis (foto): caixa de controle com visor, caixa escura, placa,
// eletrodutos vermelhos do forro ao piso (um faz a volta até a parede) e eletroduto cinza com prensa-cabo.
function entrancePipe(a, b, material = redConduit, r = 0.018) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = addMesh(entranceDetails, new THREE.CylinderGeometry(r, r, dir.length(), 10), material, ...a.clone().lerp(b, 0.5).toArray());
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}
const greyConduit = new THREE.MeshStandardMaterial({color: 0xaab0ae, metalness: 0.45, roughness: 0.45}),
  colFace = P(0, 989.5)[1],
  colX = x => P(x, 0)[0],
  // Pontos diante da face norte da coluna (out em metros à frente da face, x em unidades da planta).
  onColumn = (out, y, x) => new THREE.Vector3(colX(x), y, colFace - out);
function columnPlane(w, h, material, x, y, z) {
  const m = addMesh(entranceDetails, new THREE.PlaneGeometry(w, h), material, colX(x), y, z);
  m.rotation.y = Math.PI;
  return m;
}
// Caixa de controle na face oeste da coluna (voltada aos QDNB), com visor e botão.
const westFace = colX(1177.5),
  onWest = (out, y, z) => new THREE.Vector3(westFace - out, y, P(0, z)[1]);
entranceBox(1177.5 - 2.3, 1006, 4.6, 10, 0.37, ceilingSteel, 1.21);
const controlFace = addMesh(
  entranceDetails,
  new THREE.PlaneGeometry(10 * baseScale - 0.02, 0.35),
  new THREE.MeshStandardMaterial({
    map: surface(
      (g, w, h) => {
        g.fillStyle = '#b9bfbd';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#1c2224';
        g.fillRect(w * 0.18, h * 0.1, w * 0.64, h * 0.3);
        g.fillStyle = '#5fd18a';
        for (let i = 0; i < 4; i++) g.fillRect(w * 0.26 + i * w * 0.13, h * 0.2, w * 0.06, h * 0.05);
        g.fillStyle = '#8e2b2f';
        g.fillRect(w * 0.42, h * 0.72, w * 0.16, h * 0.12);
      },
      128,
      176
    ),
    roughness: 0.5
  }),
  westFace - 4.6 * baseScale - 0.002,
  1.395,
  P(0, 1006)[1]
);
controlFace.rotation.y = -Math.PI / 2;
// Caixa escura estreita à esquerda e placa no alto.
entranceBox(1196.4, 989.5 - 1, 4.5, 2, 0.3, mtBlack, 1.18);
columnPlane(
  0.16,
  0.25,
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#f2f3f1';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#4a6fa5';
      g.lineWidth = 8;
      g.strokeRect(20, 20, w - 40, h - 40);
      g.beginPath();
      g.arc(w / 2, h * 0.45, w * 0.2, 0, Math.PI * 2);
      g.stroke();
    }),
    roughness: 0.6
  }),
  1196,
  1.75,
  colFace - 0.003
);
// Eletrodutos vermelhos: um em cada lado da face norte; o da caixa desce, faz a volta e sobe na face oeste.
entrancePipe(onColumn(0.03, 0, 1199.5), onColumn(0.03, height, 1199.5));
entrancePipe(onColumn(0.03, 0, 1183.5), onColumn(0.03, height, 1183.5));
// Na face oeste: um eletroduto passa por trás da caixa do forro ao piso, com derivação logo abaixo dela;
// outro sai da caixa, desce, faz a volta até a parede branca ao lado da coluna e sobe ao forro (foto).
// A volta segue rente à face oeste até passar a quina sul da coluna e só então entra até a parede.
const wallStrip = new THREE.Vector3(P(1183, 0)[0] - 0.03, 0.71, P(0, 1014.2)[1]);
entrancePipe(onWest(0.03, 0, 1003.3), onWest(0.03, height, 1003.3));
entrancePipe(onWest(0.03, 1.1, 1003.3), onWest(0.06, 1.1, 1006.5));
entrancePipe(onWest(0.06, 1.21, 1006.5), onWest(0.06, 0.71, 1006.5));
entrancePipe(onWest(0.06, 0.71, 1006.5), onWest(0.06, 0.71, 1014.2));
entrancePipe(onWest(0.06, 0.71, 1014.2), wallStrip);
entrancePipe(wallStrip, new THREE.Vector3(wallStrip.x, height, wallStrip.z));
// Eletroduto cinza pela face norte, contornando a quina até a lateral da caixa, com prensa-cabo.
entrancePipe(onColumn(0.05, 1.5, 1200.5), new THREE.Vector3(westFace - 0.05, 1.5, colFace - 0.05), greyConduit, 0.013);
entrancePipe(new THREE.Vector3(westFace - 0.05, 1.5, colFace - 0.05), onWest(0.05, 1.5, 1000.2), greyConduit, 0.013);
entrancePipe(onWest(0.05, 1.5, 999.8), onWest(0.05, 1.5, 1001.1), greyConduit, 0.022);
// Placas na parede norte da subestação, à esquerda da coluna, e eletroduto cinza vertical na mesma parede.
const sideWallFace = P(0, 1002 - 7)[1];
for (const [x, y, w, h] of [
  [1275.4, 1.59, 0.38, 0.46],
  [1257.4, 1.56, 0.25, 0.34]
])
  columnPlane(
    w,
    h,
    new THREE.MeshStandardMaterial({
      map: surface((g, cw, ch) => {
        g.fillStyle = '#c9cdcf';
        g.fillRect(0, 0, cw, ch);
        g.fillStyle = '#eef0f0';
        g.fillRect(24, 24, cw - 48, ch - 48);
        g.strokeStyle = '#4a6fa5';
        g.lineWidth = 6;
        g.strokeRect(70, 90, cw - 140, ch * 0.35);
      }),
      roughness: 0.5,
      metalness: 0.2
    }),
    x,
    y,
    sideWallFace - 0.003
  );
entrancePipe(new THREE.Vector3(colX(1286), 0.15, sideWallFace - 0.03), new THREE.Vector3(colX(1286), height, sideWallFace - 0.03), greyConduit, 0.013);
entrancePipe(new THREE.Vector3(colX(1286), 0.11, sideWallFace - 0.03), new THREE.Vector3(colX(1286), 0.17, sideWallFace - 0.03), greyConduit, 0.02);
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

// Vão da escada: o fechamento diante dela fica só nos encontros com as paredes do núcleo.
const stairX1 = 1068,
  stairX2 = 1178.8;
function stairWallStub(mesh, x1, x2) {
  const g = mesh.geometry.parameters,
    w = (x2 - x1) * baseScale;
  mesh.geometry.dispose();
  mesh.geometry = new THREE.BoxGeometry(w, g.height, g.depth);
  const a = mesh.geometry.attributes;
  for (let i = 0; i < a.uv.count; i++)
    a.uv.setXY(
      i,
      (Math.abs(a.normal.getX(i)) > 0.5 ? a.position.getZ(i) : a.position.getX(i)) * 2,
      (Math.abs(a.normal.getY(i)) > 0.5 ? a.position.getZ(i) : a.position.getY(i)) * 2
    );
  for (const child of mesh.children) child.geometry = new THREE.BoxGeometry(w + 0.012, 0.1, g.depth + 0.012);
  mesh.position.x = P((x1 + x2) / 2, 0)[0];
}
for (const mesh of [...wallMeshes]) {
  if (mesh.parent !== entranceFloor.wallGroup) continue;
  const z = mesh.position.z / baseScale + center[1],
    x = mesh.position.x / baseScale + center[0];
  if (Math.abs(z - 731.41) < 1 && x > 1090 && x < 1150) {
    const obstacle = entranceFloor.obstacles.find(
      b => Math.abs(b.x - mesh.position.x) < 0.01 && Math.abs(b.z - mesh.position.z) < 0.01
    );
    const right = mesh.clone();
    mesh.parent.add(right);
    wallMeshes.push(right);
    stairWallStub(mesh, 1052.965, stairX1);
    stairWallStub(right, stairX2, 1190.854);
    if (obstacle) {
      const rightObstacle = {...obstacle, x: right.position.x, w: right.geometry.parameters.width};
      obstacle.x = mesh.position.x;
      obstacle.w = mesh.geometry.parameters.width;
      entranceFloor.obstacles.push(rightObstacle);
    }
  }
}
function stairRail(a, b, group = entranceDetails) {
  const direction = new THREE.Vector3().subVectors(b, a);
  const m = addMesh(
    group,
    new THREE.CylinderGeometry(0.023, 0.023, direction.length(), 10),
    entranceMetal,
    ...a.clone().add(b).multiplyScalar(0.5).toArray()
  );
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
}
// Escada conforme as fotos: lance que sobe (leste) e lance que desce (oeste), lado a lado no núcleo.
// Degraus em granito preto, corrimãos de inox nas paredes e guarda-corpo com montantes entre os lances.
// O mesmo modelo se repete em todos os pavimentos; só mudam as faces internas do núcleo e os lances existentes.
const granite = new THREE.MeshStandardMaterial({color: 0x16191b, roughness: 0.22, metalness: 0.08});
const stairRisers = 16,
  stairRise = height / stairRisers,
  stairTread = 8.2,
  stairSplit = 1121,
  upStart = 724.4,
  downStart = 726;
const stairPoint = (x, z, y) => {
  const q = P(x, z);
  return new THREE.Vector3(q[0], y, q[1]);
};
function buildStair(f, {x1, x2, north, up, down}) {
  for (const child of [...f.root.children]) {
    const g = child.geometry?.parameters;
    if (child.material === materials.column && g && Math.abs(g.depth - 9 * baseScale) < 1e-6) f.root.remove(child);
  }
  // Medidas lidas pelo modo Caminhar (modelo.js) para andar nos degraus; o bloqueio do núcleo inteiro sai.
  f.stair = {x1, x2, north, up, down, split: stairSplit, upStart, downStart, tread: stairTread, risers: stairRisers, rise: stairRise};
  const core = P(1117, 666),
    coreObstacle = f.obstacles.findIndex(b => b.x === core[0] && b.z === core[1]);
  if (coreObstacle >= 0) f.obstacles.splice(coreObstacle, 1);
  const rails = new THREE.Group();
  f.wallGroup.add(rails);
  const rail = (a, b) => stairRail(a, b, rails);
  const stairBox = (bx1, bx2, z1, z2, h, material, y = 0) =>
    box(f, (bx1 + bx2) / 2, (z1 + z2) / 2, bx2 - bx1, Math.abs(z2 - z1), h, material, f.root, 0, y);
  // Corrimão de parede: segue os focinhos a 0,90 m e tem suportes curtos até a parede.
  function wallHandrail(x, wallX, start, rise, steps, leadIn) {
    const nosing = i => stairPoint(x, start - i * stairTread, rise(i) + 0.9);
    const first = nosing(0);
    if (leadIn) rail(stairPoint(x, start + leadIn, first.y), first);
    rail(first, nosing(steps));
    for (let i = 0; i <= steps; i += 3) {
      const p = nosing(i);
      rail(stairPoint(wallX, start - i * stairTread, p.y - 0.05), new THREE.Vector3(p.x, p.y - 0.02, p.z));
    }
  }
  if (up) {
    for (let i = 0; i < stairRisers; i++) {
      const z = upStart - i * stairTread;
      stairBox(stairSplit, x2, z, z - stairTread, (i + 1) * stairRise, granite);
    }
    wallHandrail(x2 - 2, x2, upStart, i => (i + 1) * stairRise, 9, 8);
  }
  if (!down) return;
  // Abertura do lance que desce: recorta o piso base do pavimento.
  const floorMesh = f.root.children.find(c => c.material === materials.floor && c.geometry.type === 'ShapeGeometry');
  if (floorMesh) {
    const shape = new THREE.Shape();
    f.footprint.forEach((v, i) => {
      const p = P(...v);
      i ? shape.lineTo(p[0], -p[1]) : shape.moveTo(p[0], -p[1]);
    });
    shape.closePath();
    const hole = new THREE.Path();
    [
      [x1, downStart],
      [x1, north],
      [stairSplit, north],
      [stairSplit, downStart]
    ].forEach(([x, z], i) => {
      const p = P(x, z);
      i ? hole.lineTo(p[0], -p[1]) : hole.moveTo(p[0], -p[1]);
    });
    hole.closePath();
    shape.holes.push(hole);
    floorMesh.geometry.dispose();
    floorMesh.geometry = new THREE.ShapeGeometry(shape);
    floorMesh.geometry.rotateX(-Math.PI / 2);
  }
  for (let i = 0; i < stairRisers - 1; i++)
    stairBox(x1, stairSplit, downStart - i * stairTread, downStart - (i + 1) * stairTread, height - (i + 1) * stairRise, granite, -height);
  stairBox(x1, stairSplit, north, downStart, 0.05, granite, -height - 0.05);
  for (const [bx1, bx2, z1, z2] of [
    [x1 - 2, x1, north, downStart],
    [stairSplit, stairSplit + 2, north, downStart],
    [x1, stairSplit, downStart, downStart + 2],
    [x1, stairSplit, north - 2, north]
  ])
    stairBox(bx1, bx2, z1, z2, height, materials.wall, -height);
  wallHandrail(x1 + 2, x1, downStart, i => -(i + 1) * stairRise, 14, 10);
  wallHandrail(stairSplit - 2, stairSplit, downStart, i => -(i + 1) * stairRise, 14, 0);
  // Guarda-corpo voltado ao vão do lance que desce: acompanha o lance que sobe ou, sem ele, fica no nível do piso.
  const guardX = stairSplit + 1.5,
    guardSteps = up ? 8 : 0,
    guardEnd = up ? upStart - guardSteps * stairTread : north;
  const guardY = i => (up ? (i + 1) * stairRise : 0);
  const guardAt = (i, dy) => stairPoint(guardX, up ? upStart - i * stairTread : guardEnd, guardY(i) + dy);
  const guardMid = P(guardX, (downStart + 4 + guardEnd) / 2);
  f.obstacles.push({x: guardMid[0], z: guardMid[1], w: 0.05, d: (downStart + 4 - guardEnd) * baseScale, a: 0});
  rail(stairPoint(guardX, downStart + 4, 1.0), guardAt(0, 1.0));
  if (up) rail(guardAt(0, 1.0), guardAt(guardSteps, 1.0));
  rail(stairPoint(guardX, downStart + 4, 0.5), guardAt(guardSteps, 0.5));
  rail(stairPoint(guardX, downStart + 4, 0), stairPoint(guardX, downStart + 4, 1.0));
  const posts = up ? [0, 4, 8].map(i => guardAt(i, 1.0)) : [guardAt(0, 1.0)];
  if (!up)
    for (let z = downStart - 40; z > north + 10; z -= 40) posts.push(stairPoint(guardX, z, 1.0));
  for (const top of posts) rail(new THREE.Vector3(top.x, up ? top.y - 1.0 : 0, top.z), top);
}
buildStair(floors.s2, {x1: 1065.5, x2: 1180.5, north: 573.6, up: true, down: false});
buildStair(floors.s1, {x1: 1066, x2: 1179, north: 573, up: true, down: true});
buildStair(entranceFloor, {x1: stairX1, x2: stairX2, north: 564.6, up: true, down: true});
buildStair(floors.cob, {x1: 1065.3, x2: 1177.6, north: 569.8, up: false, down: true});
// Placa de orientação suspensa na entrada da escada.
const stairSignTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#f4f5f2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2f2e';
    g.textAlign = 'right';
    g.font = '22px Arial';
    g.fillText('Equipamentos de Refrigeração', w - 70, 38);
    g.fillText('Sala de Baterias', w - 70, 64);
    g.fillText('Sala de Telecomunicações', w - 70, 112);
    g.fillText('Sala de Rede / Sala de Servidores', w - 70, 138);
    g.strokeStyle = '#2b2f2e';
    g.lineWidth = 6;
    const arrow = (x1, y1, x2, y2) => {
      const a = Math.atan2(y2 - y1, x2 - x1);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.moveTo(x2 - 13 * Math.cos(a - 0.6), y2 - 13 * Math.sin(a - 0.6));
      g.lineTo(x2, y2);
      g.lineTo(x2 - 13 * Math.cos(a + 0.6), y2 - 13 * Math.sin(a + 0.6));
      g.stroke();
    };
    arrow(w - 50, 66, w - 26, 36);
    arrow(w - 38, 98, w - 38, 138);
  },
  512,
  160
);
const stairSign = stairPoint((stairX1 + stairSplit) / 2, 740, 2.2);
addMesh(
  entranceDetails,
  new THREE.PlaneGeometry(1.1, 0.34),
  new THREE.MeshStandardMaterial({map: stairSignTexture, roughness: 0.5, side: THREE.DoubleSide}),
  stairSign.x,
  stairSign.y,
  stairSign.z
);
for (const dx of [-0.45, 0.45])
  stairRail(
    new THREE.Vector3(stairSign.x + dx, stairSign.y + 0.17, stairSign.z),
    new THREE.Vector3(stairSign.x + dx, height, stairSign.z)
  );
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
const doorwaySlidingButton = document.createElement('button');
doorwaySlidingButton.id = 'toggleUpsSlidingDoor';
doorwaySlidingButton.className = 'wide';
exitViewButton.after(doorwaySlidingButton);
function toggleDoorwaySliding(open) {
  setDoorwaySliding(open);
  doorwaySlidingButton.textContent = open ? 'Fechar porta da Sala UPS' : 'Abrir porta da Sala UPS';
  doorwaySlidingButton.setAttribute('aria-expanded', String(open));
  window.entranceDebug.upsDoorOpen = open;
}
doorwaySlidingButton.onclick = () => toggleDoorwaySliding(!window.entranceDebug.upsDoorOpen);
toggleDoorwaySliding(true);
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
