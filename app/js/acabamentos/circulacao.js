// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, docById, renderer, mat, baseScale, center, P, factor, height, current, mode, eye,
//     yaw (altera), pitch (altera), floors, wallMeshes, objectMeta, box, frameCamera, fit, setFloor, setMode
// Usa de visual.js: surface, grain, addMesh
// Usa de subestacao.js: substationDecor, mtBlack, solidTile, substationPatch, ceilingSteel, lightMat, redConduit,
//     inspectSwitchroom
// Usado por: escada.js, corredor-e-portas.js, sala-ups.js, areas-externas.js, cobertura-cag.js, sombras-e-rampa.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
// Circulação do térreo: entrada, porta da Sala UPS, pisos, quadro do unifilar, coluna e placas da subestação.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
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
// Carimbo do quadro, conforme a fotografia do quadro instalado: a célula de logos (TOTVS e green4T) passa a ter só
// o logotipo circular da Mundi Data, o primeiro campo mostra "MUNDIDATA" e a célula de código, no canto superior
// direito, fica vazia. Só a textura do quadro 3D muda; a prévia e o PDF do documento continuam como foram recebidos.
// Coordenadas em pixels da prévia de 1300×920. O logotipo circular foi recortado da fotografia do quadro.
const boardStamp = {
  logoCell: {x: 1099, y: 855, w: 58, h: 46},
  firstField: {x: 1165, y: 856, w: 85, h: 8},
  codeCell: {x: 1254, y: 856, w: 27, h: 7},
  name: {text: 'MUNDIDATA', x: 1172, y: 860.5, font: '400 6.5px Arial', color: '#5a5f63'}
};
function loadBoardImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}
if (boardPreview)
  Promise.all([loadBoardImage(boardPreview), loadBoardImage('img/mundidata-logo-circular.png')])
    .then(([sheet, logo]) => {
      const canvas = document.createElement('canvas');
      canvas.width = sheet.naturalWidth;
      canvas.height = sheet.naturalHeight;
      const g = canvas.getContext('2d');
      g.drawImage(sheet, 0, 0);
      g.scale(canvas.width / 1300, canvas.height / 920);
      g.fillStyle = '#ffffff';
      for (const r of [boardStamp.logoCell, boardStamp.firstField, boardStamp.codeCell]) g.fillRect(r.x, r.y, r.w, r.h);
      const cell = boardStamp.logoCell,
        fit = Math.min(cell.w / logo.naturalWidth, cell.h / logo.naturalHeight),
        w = logo.naturalWidth * fit,
        h = logo.naturalHeight * fit;
      g.imageSmoothingQuality = 'high';
      g.drawImage(logo, cell.x + (cell.w - w) / 2, cell.y + (cell.h - h) / 2, w, h);
      const name = boardStamp.name;
      g.fillStyle = name.color;
      g.font = name.font;
      g.textBaseline = 'middle';
      g.fillText(name.text, name.x, name.y);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      boardMaterial.map = texture;
      boardMaterial.needsUpdate = true;
    })
    .catch(() => {}); // Sem a prévia (versão web), o quadro fica liso, como antes.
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

