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
// t: 0 fechada, 1 aberta (recolhida sobre o vidro fixo).
function setDoorwaySliding(t) {
  upsDoor.position.set(doorwayCenter[0] - t * (doorwayWidth + 0.01), 0, doorwayTrackZ);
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
// O tapete da Sala UPS fica do lado de dentro, junto ao vidro da porta (foto).
for (const [x, z] of [
  [1000, 781],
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

// Sala UPS (foto): colunas em concreto aparente, cilindro do sistema de combate (agente limpo) junto à coluna leste,
// rede vermelha do agente sob a laje com bicos, e dispositivos na parede leste junto ao vidro: central de
// detecção com visor, acionador "agent release", teclado de acesso e caixa de comando da iluminação.
for (const [x, z, size] of entranceFloor.columns) {
  if (z > 791 || x > 1060) continue;
  const q = P(x, z),
    column = entranceFloor.wallGroup.children.find(m => Math.abs(m.position.x - q[0]) < 0.01 && Math.abs(m.position.z - q[1]) < 0.01);
  if (!column) continue;
  column.material = columnConcrete;
  for (const child of [...column.children]) if (child.material === trimMat) column.remove(child);
}
const agentRed = new THREE.MeshStandardMaterial({color: 0xb5121b, roughness: 0.35, metalness: 0.3}),
  brass = new THREE.MeshStandardMaterial({color: 0xb08d3c, roughness: 0.35, metalness: 0.8}),
  // Junto à face oeste da coluna (970, 698), ao lado do QD-ITS-1P.
  cylinderAt = P(951.5, 698),
  cylinderR = 0.2,
  agentY = height - 0.32;
addMesh(entranceDetails, new THREE.CylinderGeometry(cylinderR, cylinderR, 0.95, 32), agentRed, cylinderAt[0], 0.5, cylinderAt[1]);
const cylinderDome = addMesh(entranceDetails, new THREE.SphereGeometry(cylinderR, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), agentRed, cylinderAt[0], 0.975, cylinderAt[1]);
cylinderDome.scale.y = 0.55;
addMesh(entranceDetails, new THREE.CylinderGeometry(0.19, 0.19, 0.03, 32), mtBlack, cylinderAt[0], 0.04, cylinderAt[1]);
// Etiqueta branca, válvula de latão e mangueira preta até a tubulação.
const cylinderLabel = addMesh(
  entranceDetails,
  new THREE.CylinderGeometry(cylinderR + 0.002, cylinderR + 0.002, 0.22, 32, 1, true, -0.6, 1.2),
  new THREE.MeshStandardMaterial({color: 0xf1f1ee, roughness: 0.6, side: THREE.DoubleSide}),
  cylinderAt[0],
  0.55,
  cylinderAt[1]
);
cylinderLabel.rotation.y = Math.PI;
addMesh(entranceDetails, new THREE.CylinderGeometry(0.045, 0.06, 0.16, 16), brass, cylinderAt[0], 1.16, cylinderAt[1]);
addMesh(entranceDetails, new THREE.BoxGeometry(0.1, 0.08, 0.08), brass, cylinderAt[0], 1.26, cylinderAt[1]);
const hoseTop = new THREE.Vector3(cylinderAt[0], 1.3, cylinderAt[1]),
  pipeFoot = new THREE.Vector3(cylinderAt[0] - 0.25, 1.45, cylinderAt[1]);
entrancePipe(hoseTop, new THREE.Vector3(cylinderAt[0] - 0.15, 1.38, cylinderAt[1]), mtBlack, 0.014);
entrancePipe(new THREE.Vector3(cylinderAt[0] - 0.15, 1.38, cylinderAt[1]), pipeFoot, mtBlack, 0.014);
entrancePipe(pipeFoot, new THREE.Vector3(pipeFoot.x, agentY, pipeFoot.z), agentRed, 0.024);
addMesh(entranceDetails, new THREE.BoxGeometry(0.07, 0.09, 0.07), agentRed, pipeFoot.x, 1.5, pipeFoot.z);
// Rede vermelha sob a laje: tronco ao longo da sala e dois ramais, com bicos difusores voltados para baixo.
const agentNode = (x, z) => new THREE.Vector3(P(x, 0)[0], agentY, P(0, z)[1]);
entrancePipe(agentNode(944.4, 620), agentNode(944.4, 740), agentRed, 0.024);
for (const z of [620, 740]) {
  entrancePipe(agentNode(580, z), agentNode(1030, z), agentRed, 0.02);
  for (let x = 600; x <= 1010; x += 82) {
    addMesh(entranceDetails, new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), agentRed, P(x, 0)[0], agentY - 0.07, P(0, z)[1]);
    addMesh(entranceDetails, new THREE.CylinderGeometry(0.03, 0.018, 0.04, 12), entranceMetal, P(x, 0)[0], agentY - 0.15, P(0, z)[1]);
  }
}
entranceFloor.obstacles.push({x: cylinderAt[0], z: cylinderAt[1], w: cylinderR * 2 + 0.05, d: cylinderR * 2 + 0.05, a: 0});
// Dispositivos na face oeste da parede do núcleo (x = 1046), voltados para dentro da sala.
const deviceWall = P(1053 - 7, 0)[0];
function wallDevice(z, y, w, h, d, material) {
  return addMesh(entranceDetails, new THREE.BoxGeometry(d, h, w), material, deviceWall - d / 2, y, P(0, z)[1]);
}
function wallFace(z, y, w, h, d, map) {
  const m = addMesh(entranceDetails, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map, roughness: 0.5}), deviceWall - d - 0.002, y, P(0, z)[1]);
  m.rotation.y = -Math.PI / 2;
  return m;
}
const deviceGrey = new THREE.MeshStandardMaterial({color: 0xb5b9b7, roughness: 0.5, metalness: 0.3});
// Central de detecção com visor, eletroduto vermelho até a laje.
wallDevice(716, 1.75, 0.34, 0.42, 0.12, deviceGrey);
wallFace(
  716,
  1.75,
  0.32,
  0.4,
  0.12,
  surface((g, w, h) => {
    g.fillStyle = '#b9bdbb';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#20282b';
    g.fillRect(w * 0.15, h * 0.12, w * 0.7, h * 0.24);
    g.fillStyle = '#7fd6a3';
    g.fillRect(w * 0.2, h * 0.2, w * 0.35, h * 0.06);
    g.fillStyle = '#e2e4e2';
    g.fillRect(w * 0.12, h * 0.62, w * 0.28, h * 0.12);
    g.fillStyle = '#c9312f';
    g.fillRect(w * 0.18, h * 0.65, w * 0.06, h * 0.06);
  }, 128, 160)
);
entrancePipe(new THREE.Vector3(deviceWall - 0.04, 1.96, P(0, 711)[1]), new THREE.Vector3(deviceWall - 0.04, height, P(0, 711)[1]), redConduit, 0.016);
// Acionador manual "agent release" (vermelho sobre placa branca) e teclado de acesso com led.
wallDevice(724, 1.2, 0.16, 0.2, 0.07, agentRed);
wallFace(
  724,
  1.2,
  0.15,
  0.19,
  0.07,
  surface((g, w, h) => {
    g.fillStyle = '#b5121b';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f2f0';
    g.fillRect(w * 0.12, h * 0.48, w * 0.76, h * 0.4);
    g.fillStyle = '#b5121b';
    g.font = 'bold 15px Arial';
    g.textAlign = 'center';
    g.fillText('AGENT', w / 2, h * 0.64);
    g.fillText('RELEASE', w / 2, h * 0.8);
    g.fillStyle = '#e9e9e6';
    g.beginPath();
    g.arc(w / 2, h * 0.24, w * 0.12, 0, Math.PI * 2);
    g.fill();
  }, 128, 160)
);
wallDevice(730.5, 1.2, 0.11, 0.17, 0.04, readerShell);
wallFace(
  730.5,
  1.2,
  0.1,
  0.16,
  0.04,
  surface((g, w, h) => {
    g.fillStyle = '#e6e7e3';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e0332f';
    g.fillRect(w * 0.15, h * 0.08, w * 0.12, h * 0.05);
    g.fillStyle = '#9aa0a2';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.fillRect(w * (0.18 + c * 0.24), h * (0.3 + r * 0.15), w * 0.16, h * 0.09);
  }, 96, 144)
);
// Caixa de comando da iluminação (botão giratório preto).
wallDevice(724, 0.95, 0.14, 0.14, 0.08, readerShell);
const lightKnob = addMesh(entranceDetails, new THREE.CylinderGeometry(0.025, 0.025, 0.03, 16), mtBlack, deviceWall - 0.095, 0.95, P(0, 724)[1]);
lightKnob.rotation.z = Math.PI / 2;
// Aviso do sistema de acesso no vidro da circulação, junto à porta.
const accessNotice = addMesh(
  entranceDetails,
  new THREE.PlaneGeometry(0.42, 0.24),
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#f4f5f3';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2f5d93';
      g.fillRect(0, 0, w, h * 0.18);
      g.fillStyle = '#ffffff';
      g.font = 'bold 15px Arial';
      g.textAlign = 'center';
      g.fillText('SISTEMA DE ACESSO / CHAVE DE MANUTENÇÃO', w / 2, h * 0.12);
      g.fillStyle = '#33393d';
      for (let i = 0; i < 7; i++) g.fillRect(w * 0.08, h * (0.3 + i * 0.09), w * (i % 3 ? 0.84 : 0.7), 4);
    }, 512, 292),
    roughness: 0.6,
    side: THREE.DoubleSide
  }),
  P(1044, 0)[0],
  1.15,
  P(0, 791.3)[1] - 0.02
);
window.entranceDebug.upsRoom = {cylinderAt, deviceWall};
// QD-ITS-1P (foto): quadro branco de sobrepor na face leste da coluna (970, 698), voltada à parede do núcleo,
// em vez do gabinete de piso que envolvia a coluna.
const qdIts = entranceFloor.equipGroup.children.find(m => m.userData.name === 'QD-ITS-1P');
if (qdIts) {
  const old = entranceFloor.obstacles.findIndex(b => Math.abs(b.x - qdIts.position.x) < 0.01 && Math.abs(b.z - qdIts.position.z) < 0.01);
  if (old >= 0) entranceFloor.obstacles.splice(old, 1);
  qdIts.clear();
  qdIts.geometry.dispose();
  const w = 0.55,
    h = 0.75,
    d = 0.22,
    face = P(970 + 11.5, 0)[0];
  qdIts.geometry = new THREE.BoxGeometry(w, h, d);
  qdIts.material = new THREE.MeshStandardMaterial({color: 0xf0f1ee, roughness: 0.45, metalness: 0.15});
  qdIts.position.set(face + d / 2, 1.45, P(0, 698)[1]);
  qdIts.rotation.y = Math.PI / 2;
  // Porta com friso, fechadura e plaqueta.
  addMesh(qdIts, new THREE.BoxGeometry(w - 0.03, h - 0.03, 0.004), new THREE.MeshStandardMaterial({color: 0xc9ccc9, roughness: 0.5}), 0, 0, d / 2 + 0.001);
  addMesh(qdIts, new THREE.BoxGeometry(w - 0.045, h - 0.045, 0.006), qdIts.material, 0, 0, d / 2 + 0.004);
  const lock = addMesh(qdIts, new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), entranceMetal, w / 2 - 0.05, 0, d / 2 + 0.012);
  lock.rotation.x = Math.PI / 2;
  addMesh(qdIts, new THREE.BoxGeometry(0.1, 0.03, 0.003), mtBlack, -w / 2 + 0.09, h / 2 - 0.06, d / 2 + 0.008);
  qdIts.userData.detail += ' Quadro de sobrepor branco na coluna, conforme foto.';
}
// Parede oeste da Sala UPS (foto): ao sul da coluna (531, 699), quadro de sobrepor em inox, largo, com etiqueta
// azul; ao norte dela, quadro estreito cinza-claro; com eletrodutos descendo ao piso e cabo subindo à laje.
// Planta civil: QCTE-01 ao sul e PC-AUT-01 ao norte da coluna (531, 699), na parede (x 537), sem invadir a
// coluna (z 687,3 a 710,7).
const upsWestFace = P(530 + 7, 0)[0],
  steelBox = new THREE.MeshStandardMaterial({color: 0xa7aeb0, roughness: 0.32, metalness: 0.75}),
  lightBox = new THREE.MeshStandardMaterial({color: 0xc5cac9, roughness: 0.45, metalness: 0.35});
function westCabinet(z1, z2, y1, y2, depth, material) {
  const w = (z2 - z1) * baseScale,
    h = y2 - y1,
    zc = P(0, (z1 + z2) / 2)[1],
    cabinet = addMesh(entranceDetails, new THREE.BoxGeometry(depth, h, w), material, upsWestFace + depth / 2, (y1 + y2) / 2, zc);
  // Friso da porta na face voltada para a sala.
  addMesh(cabinet, new THREE.BoxGeometry(0.004, h - 0.04, w - 0.04), new THREE.MeshStandardMaterial({color: 0x7f8789, roughness: 0.4}), depth / 2 + 0.001, 0, 0);
  addMesh(cabinet, new THREE.BoxGeometry(0.006, h - 0.055, w - 0.055), material, depth / 2 + 0.004, 0, 0);
  entranceFloor.obstacles.push({x: upsWestFace + depth / 2, z: zc, w: depth, d: w, a: 0});
  return {cabinet, w, h, zc, depth};
}
const wideBox = westCabinet(711.5, 745.5, 0.45, 2.0, 0.3, steelBox),
  // QCTE-01 (largo, inox) e PC-AUT-01 (estreito, cinza-claro).
  narrowBox = westCabinet(669.5, 686.5, 0.6, 1.95, 0.25, lightBox);
// Etiqueta azul no alto do quadro largo, fechadura e sinalizador.
const wideLabel = addMesh(
  wideBox.cabinet,
  new THREE.PlaneGeometry(0.16, 0.07),
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#2f7fd0';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) g.fillRect(w * 0.42, h * (0.25 + i * 0.2), w * 0.5, h * 0.08);
      g.fillRect(w * 0.1, h * 0.25, w * 0.22, h * 0.5);
    }, 128, 56),
    roughness: 0.5
  }),
  wideBox.depth / 2 + 0.008,
  wideBox.h / 2 - 0.12,
  wideBox.w / 2 - 0.2
);
wideLabel.rotation.y = Math.PI / 2;
const wideLock = addMesh(wideBox.cabinet, new THREE.CylinderGeometry(0.016, 0.016, 0.02, 14), mtBlack, wideBox.depth / 2 + 0.012, wideBox.h * 0.1, -wideBox.w / 2 + 0.07);
wideLock.rotation.z = Math.PI / 2;
addMesh(wideBox.cabinet, new THREE.BoxGeometry(0.004, 0.012, 0.03), new THREE.MeshStandardMaterial({color: 0xe23b3b, emissive: 0xe23b3b, emissiveIntensity: 0.6}), wideBox.depth / 2 + 0.009, -0.05, 0.05);
addMesh(narrowBox.cabinet, new THREE.BoxGeometry(0.004, 0.08, 0.02), steelBox, narrowBox.depth / 2 + 0.008, 0.1, -narrowBox.w / 2 + 0.05);
// Eletrodutos cinza sob os quadros até o piso e cabo preto subindo do quadro largo.
for (const [box, y1, offsets] of [
  [wideBox, 0.45, [-0.35, -0.1, 0.25]],
  [narrowBox, 0.6, [-0.08, 0.1]]
])
  for (const dz of offsets)
    entrancePipe(
      new THREE.Vector3(upsWestFace + 0.08, 0, box.zc + dz),
      new THREE.Vector3(upsWestFace + 0.08, y1, box.zc + dz),
      greyConduit,
      0.016
    );
entrancePipe(
  new THREE.Vector3(upsWestFace + 0.12, 2.0, wideBox.zc + 0.3),
  new THREE.Vector3(upsWestFace + 0.05, height, wideBox.zc + 0.42),
  mtBlack,
  0.008
);
// Climatizadores de precisão FC-11 e FC-12 (foto): gabinetes cinza-escuros lisos em módulos de porta, com
// etiqueta branca no alto, visor com painel no FC-12 e rodapé escuro; extintor portátil junto à coluna (750, 698).
const acPaint = new THREE.MeshStandardMaterial({color: 0x4b5454, roughness: 0.55, metalness: 0.25, bumpMap: grain, bumpScale: 0.0003}),
  acSeam = new THREE.MeshStandardMaterial({color: 0x2c3333, roughness: 0.6}),
  acLabel = surface((g, w, h) => {
    g.fillStyle = '#f2f3f1';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#3c4a57';
    g.fillRect(w * 0.08, h * 0.3, w * 0.5, h * 0.14);
    g.fillRect(w * 0.08, h * 0.56, w * 0.74, h * 0.1);
  }, 128, 48),
  acDisplay = surface((g, w, h) => {
    g.fillStyle = '#e9ebe8';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c4312f';
    g.fillRect(w * 0.12, h * 0.08, w * 0.76, h * 0.12);
    g.fillStyle = '#1d2427';
    g.fillRect(w * 0.12, h * 0.28, w * 0.76, h * 0.34);
    g.fillStyle = '#6fc9e0';
    g.fillRect(w * 0.18, h * 0.34, w * 0.4, h * 0.06);
    g.fillStyle = '#9aa1a3';
    for (let i = 0; i < 4; i++) g.fillRect(w * (0.14 + i * 0.19), h * 0.72, w * 0.13, h * 0.1);
  }, 96, 128);
for (const name of ['FC-12', 'FC-11']) {
  const mesh = entranceFloor.equipGroup.children.find(m => m.userData.name === name);
  if (!mesh) continue;
  const {width: w, height: h, depth: d} = mesh.geometry.parameters,
    n = Math.max(2, Math.round(w / 0.6));
  mesh.clear();
  mesh.material = acPaint;
  for (let i = 1; i < n; i++) addMesh(mesh, new THREE.BoxGeometry(0.008, h - 0.12, 0.004), acSeam, -w / 2 + (w * i) / n, 0.04, d / 2 + 0.002);
  addMesh(mesh, new THREE.BoxGeometry(w - 0.02, 0.008, 0.004), acSeam, 0, h / 2 - 0.1, d / 2 + 0.002);
  addMesh(mesh, new THREE.BoxGeometry(w + 0.01, 0.08, d + 0.01), mtBlack, 0, -h / 2 + 0.04, 0);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n;
    const lock = addMesh(mesh, new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), acSeam, x + w / n / 2 - 0.05, 0.05, d / 2 + 0.008);
    lock.rotation.x = Math.PI / 2;
  }
  addMesh(mesh, new THREE.PlaneGeometry(0.2, 0.075), new THREE.MeshStandardMaterial({map: acLabel, roughness: 0.5}), -w / 2 + 0.25, h / 2 - 0.05, d / 2 + 0.003);
  if (name === 'FC-12')
    addMesh(mesh, new THREE.PlaneGeometry(0.18, 0.24), new THREE.MeshStandardMaterial({map: acDisplay, roughness: 0.4}), w / 2 - (w / n) * 1.5, h * 0.22, d / 2 + 0.003);
  mesh.userData.detail += ' Gabinete cinza-escuro de climatizador de precisão, conforme foto.';
}
// Extintor portátil no piso, à direita na face leste da coluna (750, 698), com placas acima (foto).
const extinguisherAt = P(765.5, 691),
  exX = extinguisherAt[0],
  exZ = extinguisherAt[1],
  exBase = 0.12;
// Suporte de piso em arame: aro sob o cilindro e três pernas.
const standWire = new THREE.MeshStandardMaterial({color: 0xb9c0c2, roughness: 0.35, metalness: 0.8});
const standRing = addMesh(entranceDetails, new THREE.TorusGeometry(0.095, 0.006, 6, 28), standWire, exX, exBase, exZ);
standRing.rotation.x = Math.PI / 2;
for (let i = 0; i < 3; i++) {
  const a = (i * Math.PI * 2) / 3 + 0.4;
  entrancePipe(new THREE.Vector3(exX + Math.cos(a) * 0.095, exBase, exZ + Math.sin(a) * 0.095), new THREE.Vector3(exX + Math.cos(a) * 0.15, 0.005, exZ + Math.sin(a) * 0.15), standWire, 0.005);
}
// Cilindro vermelho com rótulo branco grande e faixas azuis, válvula, alça e mangueira (foto).
addMesh(entranceDetails, new THREE.CylinderGeometry(0.085, 0.085, 0.5, 24), agentRed, exX, exBase + 0.25, exZ);
addMesh(entranceDetails, new THREE.SphereGeometry(0.085, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), agentRed, exX, exBase + 0.5, exZ);
addMesh(
  entranceDetails,
  new THREE.CylinderGeometry(0.0865, 0.0865, 0.3, 24, 1, true, Math.PI / 2 - 1.3, 2.6),
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#f2f3f1';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2f6bb5';
      g.fillRect(0, h * 0.72, w, h * 0.12);
      g.fillRect(w * 0.2, h * 0.08, w * 0.6, h * 0.1);
      g.fillStyle = '#5a6670';
      for (let i = 0; i < 6; i++) g.fillRect(w * 0.15, h * (0.26 + i * 0.07), w * 0.7, 3);
    }, 128, 160),
    roughness: 0.6,
    side: THREE.DoubleSide
  }),
  exX,
  exBase + 0.2,
  exZ
);
addMesh(entranceDetails, new THREE.CylinderGeometry(0.02, 0.026, 0.07, 12), brass, exX, exBase + 0.6, exZ);
addMesh(entranceDetails, new THREE.BoxGeometry(0.13, 0.018, 0.03), mtBlack, exX + 0.035, exBase + 0.66, exZ);
entrancePipe(new THREE.Vector3(exX + 0.02, exBase + 0.62, exZ + 0.03), new THREE.Vector3(exX + 0.06, exBase + 0.35, exZ + 0.08), mtBlack, 0.009);
const extinguisherSign = addMesh(
  entranceDetails,
  new THREE.PlaneGeometry(0.2, 0.3),
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#c9221f';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff';
      g.fillRect(w * 0.38, h * 0.2, w * 0.24, h * 0.5);
      g.fillRect(w * 0.3, h * 0.12, w * 0.4, h * 0.08);
      g.font = 'bold 22px Arial';
      g.textAlign = 'center';
      g.fillText('EXTINTOR', w / 2, h * 0.88);
    }, 128, 192),
    roughness: 0.5
  }),
  P(750 + 11.7, 0)[0] + 0.004,
  2.0,
  P(0, 701)[1]
);
extinguisherSign.rotation.y = Math.PI / 2;
// Aviso branco com faixa vermelha logo abaixo da placa do extintor.
const extinguisherNotice = addMesh(
  entranceDetails,
  new THREE.PlaneGeometry(0.2, 0.26),
  new THREE.MeshStandardMaterial({
    map: surface((g, w, h) => {
      g.fillStyle = '#f3f3f1';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#c9221f';
      g.fillRect(0, h * 0.62, w, h * 0.22);
      g.fillStyle = '#3a3f44';
      for (let i = 0; i < 5; i++) g.fillRect(w * 0.12, h * (0.12 + i * 0.09), w * 0.76, 5);
    }, 128, 166),
    roughness: 0.55
  }),
  P(750 + 11.7, 0)[0] + 0.004,
  1.68,
  P(0, 701)[1]
);
extinguisherNotice.rotation.y = Math.PI / 2;
entranceFloor.obstacles.push({x: extinguisherAt[0], z: extinguisherAt[1], w: 0.2, d: 0.2, a: 0});
// Piso elevado contínuo: todas as superfícies de piso com placas (lisas ou perfuradas) passam a usar a mesma
// grade de 0,60 m presa às coordenadas do pavimento, igual ao piso-base; assim as emendas entre trechos somem.
const floorTileSources = new Set([solidTile.source, perfTile.source]);
for (const f of Object.values(floors)) {
  f.root.updateMatrixWorld(true);
  const toRoot = new THREE.Matrix4(),
    rootInverse = new THREE.Matrix4().copy(f.root.matrixWorld).invert(),
    v = new THREE.Vector3();
  f.root.traverse(m => {
    if (!m.isMesh || !m.material?.map || !floorTileSources.has(m.material.map.source)) return;
    const pos = m.geometry.attributes.position,
      normal = m.geometry.attributes.normal,
      uv = m.geometry.attributes.uv;
    if (!uv || !normal) return;
    toRoot.multiplyMatrices(rootInverse, m.matrixWorld);
    // Só superfícies horizontais (piso).
    if (Math.abs(v.fromBufferAttribute(normal, 0).transformDirection(toRoot).y) < 0.9) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(toRoot);
      uv.setXY(i, v.x, -v.z);
    }
    uv.needsUpdate = true;
    m.material.map.repeat.set(1 / 0.6, 1 / 0.6);
    m.material.map.offset.set(0, 0);
  });
}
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
    b = P(s2X2, z);
  addMesh(s2Ceiling, new THREE.BoxGeometry(b[0] - a[0], 0.4, 0.18), beamSteel, (a[0] + b[0]) / 2, -0.2, a[1]);
}
for (const x of [532, 750, 970]) {
  const a = P(x, s2Z1),
    b = P(x, s2Z2);
  addMesh(s2Ceiling, new THREE.BoxGeometry(0.18, 0.4, b[1] - a[1]), beamSteel, a[0], -0.2, (a[1] + b[1]) / 2);
}
for (let x = s2X1 + 20; x < s2X2; x += 36) {
  const a = P(x, s2Z1),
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
    b = P(s2X2, z),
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
// Bombas de água gelada da cobertura (fotos): bombas verticais em linha (motor preto com tampa de ventilação, voluta
// e base metálica) e, no corredor do BAG-CH-02, tubulações com isolamento revestido em alumínio: coletor comum,
// curvas, tê com separador de ar e válvulas de alavanca vermelha, seguindo para o chiller.
const cob = floors.cob,
  cobRoot = cob.root,
  cladding = new THREE.MeshStandardMaterial({color: 0xc6cacb, roughness: 0.32, metalness: 0.65}),
  pumpBlack = new THREE.MeshStandardMaterial({color: 0x1f2324, roughness: 0.55, metalness: 0.35}),
  pumpGrey = new THREE.MeshStandardMaterial({color: 0x4a5153, roughness: 0.5, metalness: 0.45}),
  leverRed = new THREE.MeshStandardMaterial({color: 0xc9221f, roughness: 0.45});
for (const mesh of cob.equipGroup.children) {
  if (!/^BAG-CH-/.test(mesh.userData.name || '')) continue;
  const h = mesh.geometry.parameters.height,
    y0 = -h / 2;
  mesh.clear();
  // A caixa original fica invisível, só para clique e colisão.
  mesh.material = new THREE.MeshBasicMaterial({visible: false});
  addMesh(mesh, new THREE.BoxGeometry(0.55, 0.06, 0.55), pumpGrey, 0, y0 + 0.03, 0);
  for (const s of [-1, 1]) addMesh(mesh, new THREE.BoxGeometry(0.06, 0.12, 0.5), pumpGrey, s * 0.22, y0 + 0.12, 0);
  addMesh(mesh, new THREE.CylinderGeometry(0.21, 0.23, 0.26, 20), pumpBlack, 0, y0 + 0.31, 0);
  for (const s of [-1, 1]) {
    const flange = addMesh(mesh, new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), pumpGrey, s * 0.26, y0 + 0.3, 0);
    flange.rotation.z = Math.PI / 2;
  }
  addMesh(mesh, new THREE.CylinderGeometry(0.11, 0.14, 0.18, 16), pumpGrey, 0, y0 + 0.53, 0);
  addMesh(mesh, new THREE.CylinderGeometry(0.19, 0.19, 0.5, 24), pumpBlack, 0, y0 + 0.87, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    addMesh(mesh, new THREE.BoxGeometry(0.02, 0.42, 0.03), pumpBlack, Math.cos(a) * 0.195, y0 + 0.87, Math.sin(a) * 0.195).rotation.y = -a;
  }
  addMesh(mesh, new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), pumpBlack, 0, y0 + 1.19, 0);
  addMesh(mesh, new THREE.BoxGeometry(0.16, 0.16, 0.12), pumpBlack, 0, y0 + 0.8, 0.23);
  mesh.userData.detail += ' Bomba vertical em linha com motor preto, conforme fotos.';
}
function cobPipe(a, b, r = 0.17, material = cladding) {
  const dir = new THREE.Vector3().subVectors(b, a),
    m = addMesh(cobRoot, new THREE.CylinderGeometry(r, r, dir.length(), 18), material, ...a.clone().lerp(b, 0.5).toArray());
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}
// Junta (curva/tê) esférica revestida para esconder as emendas.
function cobJoint(p, r = 0.19) {
  return addMesh(cobRoot, new THREE.SphereGeometry(r, 16, 12), cladding, p.x, p.y, p.z);
}
function cobValve(p, axis) {
  addMesh(cobRoot, new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), pumpGrey, p.x, p.y + 0.21, p.z);
  const lever = addMesh(cobRoot, new THREE.BoxGeometry(axis === 'x' ? 0.04 : 0.32, 0.03, axis === 'x' ? 0.32 : 0.04), leverRed, p.x, p.y + 0.26, p.z);
  lever.castShadow = true;
}
const cobPt = (x, z, y) => {
  const q = P(x, z);
  return new THREE.Vector3(q[0], y, q[1]);
};
// Corredor do BAG-CH-02: bombas em (798, 1075) e (798, 1110), entre o chiller 2 (face sul em z ~1052) e a parede
// (z 1165). Tubulação principal ao longo do corredor passando entre as bombas, travessa no fim do corredor (oeste) e
// dois ramais entrando no chiller depois das bombas.
const pipeY = 0.42,
  mainZ = 1092,
  mainX1 = 612,
  mainX2 = 862;
cobPipe(cobPt(mainX1, mainZ, pipeY), cobPt(mainX2, mainZ, pipeY));
cobJoint(cobPt(mainX2, mainZ, pipeY), 0.2);
// Travessa no fim do corredor, da parede ao chiller.
cobPipe(cobPt(mainX1, 1158, pipeY), cobPt(mainX1, 1052, pipeY));
cobJoint(cobPt(mainX1, mainZ, pipeY), 0.2);
for (const z of [1052, 1158]) {
  const fl = addMesh(cobRoot, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 18), pumpGrey, cobPt(mainX1, z, 0).x, pipeY, cobPt(mainX1, z, 0).z);
  fl.rotation.x = Math.PI / 2;
}
// Ramais para o chiller depois das bombas, com flange na face dele.
for (const x of [836, mainX2]) {
  cobPipe(cobPt(x, mainZ, pipeY), cobPt(x, 1052, pipeY), 0.15);
  cobJoint(cobPt(x, mainZ, pipeY), 0.19);
  const fl = addMesh(cobRoot, new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), pumpGrey, cobPt(x, 1053, 0).x, pipeY, cobPt(x, 1053, 0).z);
  fl.rotation.x = Math.PI / 2;
}
cobValve(cobPt(836, 1070, pipeY), 'z');
// Bombas: saída para oeste e curva até a principal, com válvula de alavanca.
for (const z of [1075, 1110]) {
  cobPipe(cobPt(790, z, pipeY), cobPt(778, z, pipeY), 0.12);
  cobJoint(cobPt(778, z, pipeY), 0.14);
  cobPipe(cobPt(778, z, pipeY), cobPt(778, mainZ, pipeY), 0.12);
  cobValve(cobPt(778, z + (z < mainZ ? 6 : -6), pipeY), 'z');
  const a = cobPt(798, z, 1.0),
    m = cobPt(788, (z + mainZ) / 2, 0.75),
    b = cobPt(782, mainZ, pipeY + 0.15);
  cobPipe(a, m, 0.015, pumpBlack);
  cobPipe(m, b, 0.015, pumpBlack);
}
// Separador de ar sobre a principal, válvula e faixa verde de sentido de fluxo.
const separator = cobPt(705, mainZ, pipeY);
addMesh(cobRoot, new THREE.CylinderGeometry(0.22, 0.22, 0.42, 22), cladding, separator.x, pipeY + 0.3, separator.z);
addMesh(cobRoot, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 12), cladding, separator.x, pipeY + 0.6, separator.z);
cobValve(cobPt(660, mainZ, pipeY), 'x');
const flowBand = addMesh(cobRoot, new THREE.CylinderGeometry(0.175, 0.175, 0.1, 18, 1, true), new THREE.MeshStandardMaterial({color: 0x2e9d57, side: THREE.DoubleSide}), cobPt(745, mainZ, 0).x, pipeY, cobPt(745, mainZ, 0).z);
flowBand.rotation.z = Math.PI / 2;
const prumada = addMesh(
  cobRoot,
  new THREE.PlaneGeometry(0.16, 0.26),
  new THREE.MeshStandardMaterial({
    map: surface(
      (g, w, h) => {
        g.fillStyle = '#1f4f9a';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#ffffff';
        g.font = 'bold 20px Arial';
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(-Math.PI / 2);
        g.textAlign = 'center';
        g.fillText('PRUMADA', 0, 7);
        g.restore();
      },
      64,
      104
    ),
    roughness: 0.5
  }),
  cobPt(640, mainZ, 0).x,
  pipeY,
  cobPt(640, mainZ, 0).z + 0.175
);
// Suportes no piso e bloqueio de passagem da principal e da travessa.
for (const x of [640, 690, 740, 830]) addMesh(cobRoot, new THREE.BoxGeometry(0.3, pipeY - 0.17, 0.08), pumpGrey, cobPt(x, mainZ, 0).x, (pipeY - 0.17) / 2, cobPt(x, mainZ, 0).z);
const bagA = cobPt(mainX1, mainZ, 0),
  bagB = cobPt(mainX2, mainZ, 0),
  bagC = cobPt(mainX1, 1052, 0),
  bagD = cobPt(mainX1, 1158, 0);
cob.obstacles.push({x: (bagA.x + bagB.x) / 2, z: bagA.z, w: bagB.x - bagA.x, d: 0.45, a: 0});
cob.obstacles.push({x: bagC.x, z: (bagC.z + bagD.z) / 2, w: 0.45, d: bagD.z - bagC.z, a: 0});
// Corredor do meio (BAG-CH-01, bombas em z 910 e 945, entre o chiller 1 ao norte, face em z ~886, e o chiller 2 ao
// sul, face em z ~972): mesmo arranjo do BAG-CH-02, com a travessa ligando os dois chillers.
{
  const mz = 927.5,
    x1 = 612,
    x2 = 862,
    north = 886,
    south = 972;
  cobPipe(cobPt(x1, mz, pipeY), cobPt(x2, mz, pipeY));
  cobJoint(cobPt(x2, mz, pipeY), 0.2);
  cobPipe(cobPt(x1, north, pipeY), cobPt(x1, south, pipeY));
  cobJoint(cobPt(x1, mz, pipeY), 0.2);
  for (const z of [north + 1, south - 1]) {
    const fl = addMesh(cobRoot, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 18), pumpGrey, cobPt(x1, z, 0).x, pipeY, cobPt(x1, z, 0).z);
    fl.rotation.x = Math.PI / 2;
  }
  for (const x of [836, x2]) {
    cobPipe(cobPt(x, mz, pipeY), cobPt(x, north, pipeY), 0.15);
    cobJoint(cobPt(x, mz, pipeY), 0.19);
    const fl = addMesh(cobRoot, new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), pumpGrey, cobPt(x, north + 1, 0).x, pipeY, cobPt(x, north + 1, 0).z);
    fl.rotation.x = Math.PI / 2;
  }
  cobValve(cobPt(836, 905, pipeY), 'z');
  for (const z of [910, 945]) {
    cobPipe(cobPt(790, z, pipeY), cobPt(778, z, pipeY), 0.12);
    cobJoint(cobPt(778, z, pipeY), 0.14);
    cobPipe(cobPt(778, z, pipeY), cobPt(778, mz, pipeY), 0.12);
    cobValve(cobPt(778, z + (z < mz ? 6 : -6), pipeY), 'z');
    const m = cobPt(788, (z + mz) / 2, 0.75);
    cobPipe(cobPt(798, z, 1.0), m, 0.015, pumpBlack);
    cobPipe(m, cobPt(782, mz, pipeY + 0.15), 0.015, pumpBlack);
  }
  const sep = cobPt(705, mz, pipeY);
  addMesh(cobRoot, new THREE.CylinderGeometry(0.22, 0.22, 0.42, 22), cladding, sep.x, pipeY + 0.3, sep.z);
  addMesh(cobRoot, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 12), cladding, sep.x, pipeY + 0.6, sep.z);
  cobValve(cobPt(660, mz, pipeY), 'x');
  const band = addMesh(cobRoot, new THREE.CylinderGeometry(0.175, 0.175, 0.1, 18, 1, true), flowBand.material, cobPt(745, mz, 0).x, pipeY, cobPt(745, mz, 0).z);
  band.rotation.z = Math.PI / 2;
  const label = prumada.clone();
  label.position.set(cobPt(640, mz, 0).x, pipeY, cobPt(640, mz, 0).z + 0.175);
  cobRoot.add(label);
  for (const x of [640, 690, 740, 830]) addMesh(cobRoot, new THREE.BoxGeometry(0.3, pipeY - 0.17, 0.08), pumpGrey, cobPt(x, mz, 0).x, (pipeY - 0.17) / 2, cobPt(x, mz, 0).z);
  const a = cobPt(x1, mz, 0),
    b = cobPt(x2, mz, 0),
    c = cobPt(x1, north, 0),
    d = cobPt(x1, south, 0);
  cob.obstacles.push({x: (a.x + b.x) / 2, z: a.z, w: b.x - a.x, d: 0.45, a: 0});
  cob.obstacles.push({x: c.x, z: (c.z + d.z) / 2, w: 0.45, d: d.z - c.z, a: 0});
}
// Atenuadores da cobertura: moldura clara e aletas verticais profundas, conforme referência fotográfica.
// Cotas explícitas da D03 prevalecem sobre a escala aproximada da imagem registrada.
// Mantém o eixo de cada abertura; a caixa avança para o exterior da CAG.
const attenuatorOpenings = {
  'Atenuador frontal': {x: 800, z: 1164.57, span: 410, alongX: true, size: '6,47 × 2,30 × 1,20 m'},
  'Atenuador lateral': {x: 529.65, z: 975, span: 366, alongX: false, size: '8,70 × 1,00 × 1,00 m'},
  'Atenuador CH1': {x: 1061.3, z: 868, span: 68, alongX: false, size: '1,43 × 2,40 × 1,50 m'},
  'Atenuador CH2': {x: 1061.3, z: 1043, span: 108, alongX: false, size: '2,30 × 2,40 × 1,50 m'}
};
const attenuatorFrame = new THREE.MeshStandardMaterial({color: 0xd5d8d5, roughness: 0.75, metalness: 0.15}),
  attenuatorBlade = new THREE.MeshStandardMaterial({color: 0xc8cecb, roughness: 0.72, metalness: 0.15}),
  attenuatorBack = new THREE.MeshStandardMaterial({color: 0x252d30, roughness: 0.95});
for (const mesh of cob.equipGroup.children) {
  if (!/^Atenuador /.test(mesh.userData.name || '')) continue;
  const p = mesh.geometry.parameters,
    h = p.height,
    // Normaliza os painéis para distribuir as aletas ao longo do eixo local z.
    alongX = attenuatorOpenings[mesh.userData.name]?.alongX ?? (p.width > p.depth),
    w = alongX ? p.depth : p.width,
    d = alongX ? p.width : p.depth;
  mesh.clear();
  mesh.material = attenuatorBack;
  // Fundo recuado: as aletas e o caixilho ocupam a profundidade cotada, sem aumentá-la.
  mesh.geometry = new THREE.BoxGeometry(alongX ? d : 0.025, h - 0.24, alongX ? 0.025 : d);
  const holder = new THREE.Group();
  if (alongX) holder.rotation.y = Math.PI / 2;
  mesh.add(holder);
  const rim = Math.min(0.12, d * 0.08, h * 0.08),
    clearWidth = d - 2 * rim,
    bladeCount = Math.max(2, Math.round(clearWidth / 0.32)),
    pitch = clearWidth / bladeCount,
    bladeThickness = Math.min(0.12, pitch * 0.38),
    projection = w;
  const bladeGeometry = new THREE.BoxGeometry(projection, h - 2 * rim, bladeThickness);
  {
    const faceX = 0;
    for (let i = 0; i < bladeCount; i++) {
      addMesh(holder, bladeGeometry, attenuatorBlade, faceX, 0, -clearWidth / 2 + (i + 0.5) * pitch);
    }
    for (const z of [-d / 2 + rim / 2, d / 2 - rim / 2])
      addMesh(holder, new THREE.BoxGeometry(projection, h, rim), attenuatorFrame, faceX, 0, z);
    for (const y of [-h / 2 + rim / 2, h / 2 - rim / 2])
      addMesh(holder, new THREE.BoxGeometry(projection, rim, clearWidth), attenuatorFrame, faceX, y, 0);
  }
  const opening = attenuatorOpenings[mesh.userData.name];
  if (opening) {
    const spanUnits = d / baseScale,
      remaining = (opening.span - spanUnits) / 2;
    // Fecha as sobras do antigo vão superdimensionado, mantendo os encontros com as paredes existentes.
    for (const sign of [-1, 1]) {
      const offset = sign * (spanUnits + remaining) / 2;
      box(cob, opening.x + (alongX ? offset : 0), opening.z + (alongX ? 0 : offset),
        alongX ? remaining : 8, alongX ? 8 : remaining, height, materials.wall, cob.wallGroup, 0, 0, true);
    }
    if (height > h)
      box(cob, opening.x, opening.z, alongX ? spanUnits : 8, alongX ? 8 : spanUnits,
        height - h, materials.wall, cob.wallGroup, 0, h, true);
    mesh.userData.detail = `Atenuador ${opening.size} (largura × altura × profundidade), conforme cota da planta D03. Eixo da abertura preservado. Moldura e aletas inspiradas na foto; espaçamento das aletas ilustrativo.`;
  }
}
// Portas da cobertura nos vãos da D03: dupla entre CH1/CH2 e simples na saída da escada.
// As folhas abrem para o pátio, como os arcos de abertura desenhados na planta.
function roofDoorSet(name, x, z, span, alongX, double) {
  const group = new THREE.Group(),
    at = P(x, z),
    width = span * baseScale,
    depth = (alongX ? 14 : 8) * baseScale,
    frameHeight = doorLeafH + 0.07;
  group.position.set(at[0], 0, at[1]);
  group.rotation.y = alongX ? 0 : -Math.PI / 2;
  cob.wallGroup.add(group);
  const set = {group, at, width, half: width / 2, depth, face: depth / 2, floorId: 'cob'};
  for (const side of [-1, 1])
    addMesh(group, new THREE.BoxGeometry(0.06, frameHeight, depth + 0.02), doorWhiteFrame,
      side * (width / 2 - 0.03), frameHeight / 2, 0);
  addMesh(group, new THREE.BoxGeometry(width, 0.06, depth + 0.02), doorWhiteFrame, 0, frameHeight, 0);
  const headerHeight = Math.max(0, height - frameHeight - 0.03);
  if (headerHeight > 0)
    addMesh(group, new THREE.BoxGeometry(width, headerHeight, depth), materials.wall,
      0, frameHeight + 0.03 + headerHeight / 2, 0);
  const intervals = double ? [[-set.half + 0.06, 0, true], [0, set.half - 0.06, false]]
    : [[-set.half + 0.06, set.half - 0.06, true]];
  for (const [start, end, hingeAtStart] of intervals) {
    const leaf = doorLeaf(set, start, end, hingeAtStart);
    leaf.swing = -1;
    doorHandle(leaf, leaf.w - 0.12, hingeAtStart ? 1 : -1);
    for (const y of [0.25, 1.05, 1.85])
      addMesh(leaf.pivot, new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), entranceMetal, 0, y, 0);
    const mid = (start + end) / 2;
    leaf.obstacle = {
      x: at[0] + (alongX ? mid : 0), z: at[1] + (alongX ? 0 : mid),
      w: alongX ? end - start : depth, d: alongX ? depth : end - start,
      a: 0, closedW: alongX ? end - start : depth
    };
    cob.obstacles.push(leaf.obstacle);
    objectMeta(leaf.pivot.children[0], cob, name,
      'Porta posicionada no vão da planta D03. Abre automaticamente ao se aproximar no modo Caminhar. Altura e acabamento ilustrativos.', ['D03']);
  }
  return set;
}
const roofCagDoors = roofDoorSet('Porta dupla da CAG', 1061.29, (902 + 989) / 2, 989 - 902, false, true),
  roofStairDoor = roofDoorSet('Porta de acesso à escada', (1061.273 + 1124.471) / 2, 777.425,
    1124.471 - 1061.273, true, false);
// Na vista com os pavimentos empilhados, um andar projetava sombra sobre o de baixo: as sombras do sol só ficam
// ligadas quando um único pavimento está selecionado.
function updateFloorShadows() {
  requestAnimationFrame(updateFloorShadows);
  const single = current !== 'all' && !document.body.classList.contains('four-floors');
  if (sun.castShadow !== single) sun.castShadow = single;
}
updateFloorShadows();
// Lado de fora da saída junto à escada (foto): patamar e rampa em chapa xadrez escura descendo para leste, com
// guarda-corpo de tubo cinza nos dois lados, afastado das folhas da porta.
const rampPlate = surface(
    (g, w, h) => {
      g.fillStyle = '#3a3f41';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#4f5557';
      for (let y = 0; y < h; y += 16)
        for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) {
          g.save();
          g.translate(x + 4, y + 4);
          g.rotate(((y / 16) % 2 ? 1 : -1) * 0.7);
          g.fillRect(-5, -1.5, 10, 3);
          g.restore();
        }
    },
    128,
    128
  ),
  rampMat = new THREE.MeshStandardMaterial({map: rampPlate, roughness: 0.55, metalness: 0.5}),
  rampZ1 = 736,
  rampZ2 = 804,
  rampX0 = 1326,
  rampLanding = 1360,
  rampX1 = 1406,
  rampTop = 0.12,
  rampWidth = (rampZ2 - rampZ1) * baseScale,
  rampMidZ = P(0, (rampZ1 + rampZ2) / 2)[1];
rampPlate.repeat.set(rampWidth / 0.4, rampWidth / 0.4);
const landingLen = (rampLanding - rampX0) * baseScale,
  slopeLen = (rampX1 - rampLanding) * baseScale,
  slopeAngle = Math.atan2(rampTop, slopeLen);
addMesh(entranceDetails, new THREE.BoxGeometry(landingLen, rampTop, rampWidth), rampMat, P(rampX0, 0)[0] + landingLen / 2, rampTop / 2, rampMidZ);
const slope = addMesh(
  entranceDetails,
  new THREE.BoxGeometry(Math.hypot(slopeLen, rampTop), 0.03, rampWidth),
  rampMat,
  P(rampLanding, 0)[0] + slopeLen / 2,
  rampTop / 2 - 0.01,
  rampMidZ
);
slope.rotation.z = -slopeAngle;
// Guarda-corpo: corrimão a 0,95 m e barra intermediária, com montantes, nas laterais da rampa.
const railGrey = new THREE.MeshStandardMaterial({color: 0x7d8486, roughness: 0.4, metalness: 0.6}),
  railY = (x, base) => base + (x <= rampLanding ? rampTop : rampTop * (1 - (x - rampLanding) / (rampX1 - rampLanding)));
for (const z of [rampZ1 + 1.5, rampZ2 - 1.5]) {
  const at = x => {
    const q = P(x, z);
    return [q[0], q[1]];
  };
  for (const h of [0.95, 0.5]) {
    const pts = [rampX0 + 2, rampLanding, rampX1 - 2].map(x => new THREE.Vector3(at(x)[0], railY(x, h), at(x)[1]));
    for (let i = 0; i < pts.length - 1; i++) entrancePipe(pts[i], pts[i + 1], railGrey, 0.022);
  }
  for (const x of [rampX0 + 2, rampLanding, rampX1 - 2]) {
    const q = at(x);
    entrancePipe(new THREE.Vector3(q[0], railY(x, 0), q[1]), new THREE.Vector3(q[0], railY(x, 0.95), q[1]), railGrey, 0.022);
  }
}
