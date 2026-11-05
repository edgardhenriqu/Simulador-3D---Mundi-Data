// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: materials, baseScale, P, height, pitch, floors, objectMeta, box
// Usa de visual.js: surface, addMesh
// Usa de circulacao.js: entranceMetal
// Usa de corredor-e-portas.js: doorWhiteFrame, doorLeafH, doorLeaf, doorHandle
// ----
// Cobertura (CAG): bombas e tubulações de água gelada, atenuadores e portas dos vãos.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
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
