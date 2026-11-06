// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: baseScale, P, height, floors, box
// Usa de visual.js: surface, grain, cabinet, trimMat, addMesh
// Usa de subestacao.js: mtBlack, solidTile, perfTile, redConduit, columnConcrete, ceilingSteel, lightMat
// Usa de circulacao.js: entranceFloor, entranceMetal, entranceDetails, entrancePipe, greyConduit, entranceCeiling, concreteEntry
// Usa de corredor-e-portas.js: readerShell
// Usado por: subsolo2-acabamento.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
// Sala UPS: combate a incêndio, quadros, climatizadores FC-11/FC-12, extintor e piso elevado contínuo.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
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
// Laje nervurada aparente sobre a Sala UPS (mesmo acabamento da laje da entrada), com luminárias entre os ramais
// da rede de agente limpo. Fica no grupo entranceCeiling: visível na caminhada do térreo.
{
  const [x1, z1, x2, z2] = [531.4, 559.6, 1053, 791.3],
    c = P((x1 + x2) / 2, (z1 + z2) / 2),
    w = (x2 - x1) * baseScale,
    d = (z2 - z1) * baseScale;
  const upsSlab = addMesh(entranceCeiling, new THREE.PlaneGeometry(w, d), concreteEntry, c[0], 0.001, c[1]);
  upsSlab.rotation.x = Math.PI / 2;
  for (let x = x1 + 21; x < x2; x += 42) {
    const q = P(x, (z1 + z2) / 2);
    addMesh(entranceCeiling, new THREE.BoxGeometry(0.13, 0.16, d), concreteEntry, q[0], -0.08, q[1]);
  }
  for (let z = z1 + 21; z < z2; z += 42) {
    const q = P((x1 + x2) / 2, z);
    addMesh(entranceCeiling, new THREE.BoxGeometry(w, 0.16, 0.13), concreteEntry, q[0], -0.08, q[1]);
  }
  for (const z of [680])
    for (let x = 600; x <= 1000; x += 100) {
      const q = P(x, z);
      addMesh(entranceCeiling, new THREE.BoxGeometry(1.2, 0.055, 0.17), ceilingSteel, q[0], -0.29, q[1]);
      addMesh(entranceCeiling, new THREE.BoxGeometry(1.1, 0.012, 0.11), lightMat, q[0], -0.325, q[1]);
    }
}
