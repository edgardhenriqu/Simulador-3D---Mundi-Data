// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: materials, baseScale, center, P, height, floors, wallMeshes, box
// Usa de visual.js: surface, addMesh
// Usa de circulacao.js: entranceFloor, entranceGlass, entranceFrame, entranceMetal, entranceDetails
// Usado por: corredor-e-portas.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
// Escadas de todos os pavimentos, placa de orientação e divisória até a parede lateral.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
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
