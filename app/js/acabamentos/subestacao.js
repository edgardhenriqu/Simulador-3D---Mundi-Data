// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, baseScale, P, factor, height, current, mode, theta (altera), phi (altera), dist (altera),
//     target, eye, yaw (altera), pitch (altera), floors, frameCamera, setFloor, setMode, button, showObject
// Usa de visual.js: surface, randomSurface, grain, steel, trimMat, addMesh
// Usado por: circulacao.js, corredor-e-portas.js, sala-ups.js, qdac-subsolo1.js, areas-externas.js, subsolo2-acabamento.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
'use strict';
// Acabamento visual da subestação inspirado na foto fornecida, sem alterar a planta.
const substationFloor = floors.ter,
  substationDecor = new THREE.Group(),
  substationOverhead = new THREE.Group();
substationFloor.root.add(substationDecor, substationOverhead);
const substationPaint = new THREE.MeshStandardMaterial({
  color: 0x343b35,
  metalness: 0.35,
  roughness: 0.62,
  bumpMap: grain,
  bumpScale: 0.0007
});
const substationDoor = surface(
  (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#333a35');
    grad.addColorStop(0.5, '#51574f');
    grad.addColorStop(1, '#2d332e');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#171c19';
    g.lineWidth = 5;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#1b211d';
    for (let y = 290; y < 430; y += 8) g.fillRect(26, y, w - 52, 3);
    g.fillStyle = '#121713';
    g.fillRect(w - 33, 218, 8, 55);
    g.fillStyle = '#9aa49b';
    g.fillRect(w - 32, 230, 5, 27);
    g.fillStyle = '#b6c2c2';
    g.fillRect(24, 155, 40, 28);
    g.fillStyle = '#447180';
    g.fillRect(28, 159, 32, 12);
    g.fillStyle = '#e3e8e4';
    g.fillRect(28, 174, 22, 3);
  },
  256,
  512
);
const substationDoorMat = new THREE.MeshStandardMaterial({map: substationDoor, metalness: 0.32, roughness: 0.58});
let substationCabinets = 0;
for (const e of substationFloor.equipment) {
  if (e.kind !== 'panel' || e.z < 850 || e.name === 'Cubículos de MT') continue;
  const mesh = substationFloor.equipGroup.children.find(o => o.userData.name === e.name);
  if (!mesh) continue;
  mesh.material = substationPaint;
  for (const child of mesh.children) if (child.geometry?.type === 'PlaneGeometry') child.material = substationDoorMat;
  const w = (e.w - 0.8) * baseScale,
    d = (e.d - 0.8) * baseScale,
    n = Math.max(1, Math.round(d / 0.75));
  for (const sign of [-1, 1])
    for (let j = 0; j < n; j++) {
      const door = addMesh(
        mesh,
        new THREE.PlaneGeometry(d / n - 0.012, e.h - 0.07),
        substationDoorMat,
        sign * (w / 2 + 0.006),
        0,
        -d / 2 + ((j + 0.5) * d) / n
      );
      door.rotation.y = (sign * Math.PI) / 2;
    }
  mesh.userData.detail +=
    ' Gabinete e portas inspirados na referência fotográfica da subestação; acabamento ilustrativo.';
  substationCabinets++;
}
// Conjunto de média tensão: quatro módulos claros com painel frontal escuro.
const mtEquipment = substationFloor.equipment.find(e => e.name === 'Cubículos de MT');
const mtMesh = substationFloor.equipGroup.children.find(o => o.userData.name === 'Cubículos de MT');
const mtWhite = new THREE.MeshStandardMaterial({
  color: 0xdadbd0,
  metalness: 0.22,
  roughness: 0.65,
  bumpMap: grain,
  bumpScale: 0.0004
});
const mtBlack = new THREE.MeshStandardMaterial({color: 0x252b2b, metalness: 0.3, roughness: 0.55});
if (mtMesh && mtEquipment) {
  mtMesh.clear();
  mtMesh.material = mtWhite;
  const w = (mtEquipment.w - 0.8) * baseScale,
    d = (mtEquipment.d - 0.8) * baseScale,
    h = mtEquipment.h,
    mw = w / 4;
  const names = ['ENTRADA', 'TRAFO 1', 'TRAFO 2', 'SECCIONAMENTO'];
  for (let j = 0; j < 4; j++) {
    const tx = surface(
      (g, cw, ch) => {
        g.fillStyle = '#d9dacf';
        g.fillRect(0, 0, cw, ch);
        g.strokeStyle = '#3e4542';
        g.lineWidth = 3;
        g.strokeRect(2, 2, cw - 4, ch - 4);
        g.fillStyle = '#555b55';
        g.fillRect(35, 25, cw - 70, 10);
        g.fillStyle = '#171e1c';
        g.fillRect(12, 98, cw - 24, 12);
        g.fillRect(cw / 2 - 5, 100, 10, 145);
        g.beginPath();
        g.moveTo(cw / 2, 118);
        g.lineTo(cw / 2 - 17, 150);
        g.lineTo(cw / 2 + 17, 150);
        g.fill();
        g.fillStyle = '#77bbae';
        g.fillRect(64, 164, cw - 128, 33);
        g.fillStyle = '#18382e';
        g.textAlign = 'center';
        g.font = 'bold 22px Arial';
        g.fillText(names[j], cw / 2, 188);
        g.fillStyle = '#252b2b';
        g.fillRect(4, 280, cw - 8, 430);
        g.strokeStyle = '#bdc3bd';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(7, 365);
        g.lineTo(cw - 7, 365);
        g.moveTo(cw / 2, 368);
        g.lineTo(cw / 2, 664);
        g.stroke();
        g.fillStyle = '#c4cbc5';
        g.font = '13px Arial';
        g.textAlign = 'left';
        g.fillText('MÉDIA TENSÃO', 18, 307);
        g.fillText('PAINEL DE MANOBRA', 18, 326);
        g.fillStyle = '#b8a449';
        g.fillRect(cw - 105, 290, 80, 58);
        g.fillStyle = '#dad9bd';
        g.fillRect(cw - 79, 305, 12, 30);
        g.fillRect(cw - 55, 305, 12, 30);
        g.fillStyle = '#d5b645';
        g.beginPath();
        g.moveTo(105, 315);
        g.lineTo(75, 359);
        g.lineTo(135, 359);
        g.fill();
        g.fillStyle = '#172018';
        g.font = 'bold 28px Arial';
        g.fillText('ϟ', 95, 350);
        g.fillStyle = '#818c84';
        g.fillRect(cw - 105, 450, 74, 215);
        g.fillStyle = '#c1c8c2';
        g.fillRect(cw - 82, 476, 14, 110);
        g.fillStyle = '#edbd42';
        g.fillRect(51, 778, cw - 102, 60);
        g.fillStyle = '#403716';
        g.textAlign = 'center';
        g.font = 'bold 18px Arial';
        g.fillText('ATENÇÃO', cw / 2, 801);
        g.font = '14px Arial';
        g.fillText('ALTA TENSÃO', cw / 2, 825);
        g.fillStyle = '#242c28';
        g.fillRect(cw / 2 - 5, 852, 10, 135);
        g.fillRect(cw / 2 + 32, 880, 38, 90);
        g.strokeStyle = '#58615a';
        g.lineWidth = 5;
        g.strokeRect(cw / 2 + 30, 878, 42, 94);
      },
      512,
      1024
    );
    const front = new THREE.MeshStandardMaterial({map: tx, roughness: 0.64, metalness: 0.18});
    const x = w / 2 - (j + 0.5) * mw;
    const door = addMesh(mtMesh, new THREE.PlaneGeometry(mw - 0.012, h - 0.025), front, x, 0, -d / 2 - 0.015);
    door.rotation.y = Math.PI;
    addMesh(mtMesh, new THREE.BoxGeometry(mw - 0.013, 0.018, d + 0.012), mtWhite, x, h / 2 - 0.11, 0);
    addMesh(mtMesh, new THREE.BoxGeometry(0.012, h, 0.012), mtBlack, w / 2 - j * mw, 0, -d / 2 - 0.024);
    const lever = addMesh(mtMesh, new THREE.CylinderGeometry(0.028, 0.028, 0.025, 12), steel, x, -0.02, -d / 2 - 0.046);
    lever.rotation.x = Math.PI / 2;
    const handle = addMesh(mtMesh, new THREE.BoxGeometry(0.075, 0.018, 0.018), steel, x, -0.02, -d / 2 - 0.068);
    handle.rotation.z = -0.6;
    if (j > 0) {
      for (let k = 0; k < 4; k++) {
        const color = [0xdb3443, 0x2b8998, 0x27b08c, 0xb8383a][k];
        const glow = j === 3 ? k === 2 : k === 0;
        const lampMaterial = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: glow ? 1.3 : 0.08,
          roughness: 0.3
        });
        const lamp = addMesh(
          mtMesh,
          new THREE.CylinderGeometry(0.025, 0.025, 0.018, 16),
          lampMaterial,
          x + (k - 1.5) * 0.061,
          h * 0.265,
          -d / 2 - 0.045
        );
        lamp.rotation.x = Math.PI / 2;
      }
    }
  }
  addMesh(mtMesh, new THREE.BoxGeometry(w + 0.01, 0.075, d + 0.01), mtBlack, 0, -h / 2 + 0.037, 0);
  mtMesh.userData.detail =
    'Conjunto de quatro cubículos de média tensão. Acabamento claro, painéis frontais e indicadores inspirados na fotografia; geometria simplificada. Luzes ilustrativas, sem telemetria.';
  substationCabinets++;
}
const solidTile = surface(
  (g, w, h) => {
    g.fillStyle = '#c7cac4';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 15000; i++) {
      g.fillStyle = randomSurface() > 0.5 ? '#c1c5bf' : '#ced0ca';
      g.fillRect(randomSurface() * w, randomSurface() * h, 1, 1);
    }
    g.strokeStyle = '#757d77';
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
  },
  256,
  256
);
const perfTile = surface(
  (g, w, h) => {
    g.fillStyle = '#b9c0b8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#727d74';
    g.lineWidth = 3;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#5b655d';
    for (let y = 12; y < h - 10; y += 9)
      for (let x = 12; x < w - 10; x += 9) {
        g.beginPath();
        g.arc(x + (y % 18 ? 0 : 3), y, 2.4, 0, Math.PI * 2);
        g.fill();
      }
  },
  256,
  256
);
// y: altura da placa; as faixas perfuradas ficam acima do piso liso para não disputarem o mesmo plano.
function substationPatch(x, z, w, d, texture, y = 0.001) {
  const tx = texture.clone();
  tx.needsUpdate = true;
  tx.repeat.set((w * baseScale) / 0.6, (d * baseScale) / 0.6);
  const material = new THREE.MeshStandardMaterial({map: tx, roughness: 0.78, metalness: 0.12});
  const mesh = addMesh(
    substationDecor,
    new THREE.PlaneGeometry(w * baseScale, d * baseScale),
    material,
    ...[P(x, z)[0], y, P(x, z)[1]]
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
}
substationPatch(860, 1077, 640, 438, solidTile);
for (const x of [730, 852]) substationPatch(x, 1003, 43, 284, perfTile, 0.006);
const ceilingSteel = new THREE.MeshStandardMaterial({color: 0x747d77, metalness: 0.55, roughness: 0.55}),
  lightMat = new THREE.MeshStandardMaterial({color: 0xf7fff1, emissive: 0xe9ffdd, emissiveIntensity: 2.2});
for (const x of [730, 852]) {
  const pos = P(x, 1003),
    length = 284 * baseScale;
  for (const offset of [-0.28, 0.28])
    addMesh(
      substationOverhead,
      new THREE.BoxGeometry(0.025, 0.12, length),
      ceilingSteel,
      pos[0] + offset,
      -0.15,
      pos[1]
    );
  for (let z = -length / 2; z < length / 2; z += 0.6)
    addMesh(substationOverhead, new THREE.BoxGeometry(0.56, 0.025, 0.025), ceilingSteel, pos[0], -0.2, pos[1] + z);
  for (let z = -length / 2 + 0.8; z < length / 2; z += 2) {
    addMesh(substationOverhead, new THREE.BoxGeometry(0.19, 0.065, 1.2), ceilingSteel, pos[0], -0.29, pos[1] + z);
    addMesh(substationOverhead, new THREE.BoxGeometry(0.13, 0.012, 1.1), lightMat, pos[0], -0.329, pos[1] + z);
  }
}
const ceilingPos = P(860, 1077);
const ceiling = addMesh(
  substationOverhead,
  new THREE.PlaneGeometry(640 * baseScale, 438 * baseScale),
  new THREE.MeshStandardMaterial({color: 0x555b55, roughness: 0.9, side: THREE.DoubleSide}),
  ceilingPos[0],
  0,
  ceilingPos[1]
);
ceiling.rotation.x = Math.PI / 2;
substationFloor.rooms.push({name: 'Corredor da subestação · referência fotográfica', x: 852, z: 1095});
const substationTools = document.createElement('section');
substationTools.innerHTML =
  '<h2>Subestação</h2><button id="enterSubstation" class="wide">Entrar no corredor</button><label class="layer">Piso da referência<input id="substationFinish" type="checkbox" checked></label><label class="layer">Iluminação e eletrocalhas<input id="substationCeiling" type="checkbox" checked></label><p class="small">Acabamentos inspirados na foto. Instalações de teto ilustrativas, visíveis durante a caminhada.</p>';
$('assetsBtn').closest('section').after(substationTools);
$('substationFinish').onchange = e => (substationDecor.visible = e.target.checked);
$('enterSubstation').onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  $('roomSelect').value = String(substationFloor.rooms.length - 1);
  setMode('walk');
  yaw = 0;
  pitch = 0.03;
  frameCamera();
};
function updateSubstation() {
  requestAnimationFrame(updateSubstation);
  substationOverhead.position.y = height;
  substationOverhead.visible = current === 'ter' && mode === 'walk' && $('substationCeiling').checked;
}
updateSubstation();
window.substationDebug = {cabinets: substationCabinets, decor: substationDecor, overhead: substationOverhead};

const inspectMT = document.createElement('button');
inspectMT.id = 'inspectMT';
inspectMT.className = 'wide';
inspectMT.textContent = 'Ver cubículos de média tensão';
$('enterSubstation').after(inspectMT);
inspectMT.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  const q = P(mtEquipment.x, mtEquipment.z);
  target.set(q[0] * factor, mtEquipment.h / 2, q[1] * factor);
  dist = 6 * Math.max(0.7, factor);
  theta = Math.PI + 0.15;
  phi = 1.42;
  frameCamera();
  showObject(mtMesh.userData);
};
// Painéis claros com sinótico frontal — referência fotográfica junto aos cubículos.
const synopticSurface = surface(
  (g, w, h) => {
    g.fillStyle = '#d9dace';
    g.fillRect(0, 0, w, h);
    for (let n = 0; n < 4; n++) {
      g.strokeStyle = '#8f978d';
      g.lineWidth = 2;
      g.strokeRect((n * w) / 4 + 2, 2, w / 4 - 4, h - 4);
      g.fillStyle = '#4e5954';
      g.fillRect(((n + 1) * w) / 4 - 18, h * 0.48, 7, 70);
      g.fillStyle = '#354344';
      g.fillRect((n * w) / 4 + 14, 15, 36, 15);
    }
    g.strokeStyle = '#b01a72';
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(w * 0.18, h * 0.1);
    g.lineTo(w * 0.92, h * 0.1);
    g.moveTo(w * 0.18, h * 0.1);
    g.lineTo(w * 0.18, h * 0.91);
    g.moveTo(w * 0.46, h * 0.1);
    g.lineTo(w * 0.46, h * 0.9);
    g.lineTo(w * 0.86, h * 0.9);
    g.lineTo(w * 0.86, h * 0.21);
    for (let k = 0; k < 3; k++) {
      const y = h * (0.25 + k * 0.18);
      g.moveTo(w * 0.46, y);
      g.lineTo(w * 0.75, y);
      g.lineTo(w * 0.75, h * 0.82);
    }
    g.stroke();
    for (const [x, y] of [
      [0.18, 0.32],
      [0.46, 0.25],
      [0.46, 0.43],
      [0.46, 0.61],
      [0.75, 0.7],
      [0.86, 0.35]
    ]) {
      g.fillStyle = '#283b4c';
      g.fillRect(w * x - 13, h * y - 22, 26, 44);
      g.fillStyle = '#718b93';
      g.fillRect(w * x - 9, h * y - 16, 18, 10);
      g.fillStyle = '#adbdaf';
      g.fillRect(w * x - 5, h * y + 6, 10, 3);
    }
    g.fillStyle = '#5a686b';
    g.fillRect(0, h - 22, w, 22);
  },
  2048,
  1024
);
const synopticMat = new THREE.MeshStandardMaterial({map: synopticSurface, roughness: 0.72, metalness: 0.12});
const synopticPlain = new THREE.MeshStandardMaterial({
  color: 0xdedfd3,
  roughness: 0.72,
  metalness: 0.13,
  bumpMap: grain,
  bumpScale: 0.0005
});
const qdnbEndMat = new THREE.MeshStandardMaterial({
  map: surface(
    (g, w, h) => {
      g.fillStyle = '#d9dace';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8f978d';
      g.lineWidth = 3;
      for (const x of [0, w / 2]) g.strokeRect(x + 2, 2, w / 2 - 4, h - 4);
      g.fillStyle = '#354344';
      g.fillRect(w * 0.08, 14, 30, 12);
    },
    256,
    512
  ),
  roughness: 0.72,
  metalness: 0.12
});
for (const name of ['QDNB-A', 'QDNB-B']) {
  const e = substationFloor.equipment.find(x => x.name === name),
    mesh = substationFloor.equipGroup.children.find(x => x.userData.name === name);
  if (!e || !mesh) continue;
  mesh.clear();
  mesh.material = synopticPlain;
  const w = (e.w - 0.8) * baseScale,
    d = (e.d - 0.8) * baseScale;
  for (const sign of [-1, 1]) {
    const front = addMesh(
      mesh,
      new THREE.PlaneGeometry(d - 0.015, e.h - 0.035),
      synopticMat,
      sign * (w / 2 + 0.007),
      0,
      0
    );
    front.rotation.y = (sign * Math.PI) / 2;
  }
  addMesh(mesh, new THREE.BoxGeometry(w + 0.01, 0.09, d + 0.01), ceilingSteel, 0, -e.h / 2 + 0.045, 0);
  // Cabeceira externa: duas portas inteiras com fechos redondos junto à emenda central (foto).
  const endSign = name === 'QDNB-A' ? -1 : 1,
    end = new THREE.Group();
  end.position.z = endSign * (d / 2 + 0.007);
  end.rotation.y = endSign > 0 ? 0 : Math.PI;
  mesh.add(end);
  addMesh(end, new THREE.PlaneGeometry(w - 0.015, e.h - 0.1), qdnbEndMat, 0, 0.05, 0);
  // Fechos aos pares na emenda central e na borda externa de cada porta (foto), de 0,28 m a 1,80 m do piso.
  for (const x of [-0.06, 0.06, -(w / 2 - 0.05), w / 2 - 0.05])
    for (const y of [-0.72, -0.15, 0.2, 0.8]) {
      const lock = addMesh(end, new THREE.CylinderGeometry(0.013, 0.013, 0.012, 14), steel, x, y, 0.006);
      lock.rotation.x = Math.PI / 2;
    }
  mesh.userData.detail +=
    ' Acabamento claro e sinótico em vinho inspirados na foto. Desenho frontal apenas ilustrativo, sem função elétrica.';
}
// Laje nervurada e instalações de teto esquemáticas, visíveis na caminhada.
ceiling.material.color.set(0x9b9c94);
const concreteMaterial = new THREE.MeshStandardMaterial({
  color: 0x92978f,
  roughness: 0.94,
  bumpMap: grain,
  bumpScale: 0.003
});
for (let x = 963; x <= 1180; x += 42) {
  const q = P(x, 1145);
  addMesh(substationOverhead, new THREE.BoxGeometry(0.13, 0.17, 290 * baseScale), concreteMaterial, q[0], -0.085, q[1]);
}
for (let z = 1000; z <= 1290; z += 42) {
  const q = P(1072, z);
  addMesh(substationOverhead, new THREE.BoxGeometry(230 * baseScale, 0.17, 0.13), concreteMaterial, q[0], -0.085, q[1]);
}
const redConduit = new THREE.MeshStandardMaterial({color: 0x9e2630, roughness: 0.58, metalness: 0.2});
function conduit(a, b, r = 0.021) {
  const direction = new THREE.Vector3().subVectors(b, a);
  const m = addMesh(
    substationOverhead,
    new THREE.CylinderGeometry(r, r, direction.length(), 10),
    redConduit,
    ...a.clone().add(b).multiplyScalar(0.5).toArray()
  );
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
}
const c1 = P(1180, 1007),
  c2 = P(1180, 1288),
  c3 = P(967, 1288);
conduit(new THREE.Vector3(c1[0], -0.22, c1[1]), new THREE.Vector3(c2[0], -0.22, c2[1]));
conduit(new THREE.Vector3(c2[0], -0.22, c2[1]), new THREE.Vector3(c3[0], -0.22, c3[1]));
conduit(new THREE.Vector3(c1[0], -0.22, c1[1]), new THREE.Vector3(c1[0], -height + 0.05, c1[1]));
const backWallZ = P(0, 1296.8)[1],
  wallBoxX = P(1090, 0)[0];
addMesh(substationDecor, new THREE.BoxGeometry(0.4, 0.5, 0.16), new THREE.MeshStandardMaterial({color: 0xc9cbc4, roughness: 0.55, metalness: 0.2}), wallBoxX, 1.75, backWallZ - 0.08);
addMesh(substationDecor, new THREE.BoxGeometry(0.06, 0.012, 0.01), mtBlack, wallBoxX + 0.13, 1.93, backWallZ - 0.162);
addMesh(substationDecor, new THREE.BoxGeometry(0.21, 0.3, 0.004), new THREE.MeshStandardMaterial({color: 0xf3f3ef, roughness: 0.8}), P(1104, 0)[0], 1.62, backWallZ - 0.002);
conduit(new THREE.Vector3(wallBoxX, -0.22, c2[1]), new THREE.Vector3(wallBoxX, -0.22, backWallZ - 0.05));
conduit(new THREE.Vector3(wallBoxX, -0.22, backWallZ - 0.05), new THREE.Vector3(wallBoxX, 2 - height, backWallZ - 0.05));
conduit(new THREE.Vector3(wallBoxX, 1.5 - height, backWallZ - 0.05), new THREE.Vector3(wallBoxX, -height + 0.05, backWallZ - 0.05));
for (let z = 1020; z < 1280; z += 65) {
  const q = P(1065, z);
  addMesh(substationOverhead, new THREE.BoxGeometry(0.2, 0.065, 1.25), ceilingSteel, q[0], -0.32, q[1]);
  addMesh(substationOverhead, new THREE.BoxGeometry(0.14, 0.015, 1.14), lightMat, q[0], -0.36, q[1]);
}
const rugPosition = P(1031, 1212);
const rug = addMesh(
  substationDecor,
  new THREE.BoxGeometry(3, 0.008, 1.15),
  new THREE.MeshStandardMaterial({color: 0x24292a, roughness: 0.98}),
  rugPosition[0],
  0.004,
  rugPosition[1]
);
rug.receiveShadow = true;
const inspectSwitchroom = document.createElement('button');
inspectSwitchroom.id = 'inspectSwitchroom';
inspectSwitchroom.className = 'wide';
inspectSwitchroom.textContent = 'Ver sala dos painéis claros';
inspectMT.after(inspectSwitchroom);
inspectSwitchroom.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  setMode('walk');
  const pos = P(1010, 995);
  eye.set(pos[0] * factor, 1.65, pos[1] * factor);
  yaw = Math.PI + 0.22;
  pitch = -0.04;
  frameCamera();
};

// QGBT REDE A — portas claras e sinótico preto conforme referência fotográfica.
// Sinótico visual simplificado; documentos técnicos permanecem vinculados ao equipamento.
const networkAEquipment = substationFloor.equipment.find(e => e.name === 'QGBT-REDE A');
const networkAMesh = substationFloor.equipGroup.children.find(m => m.userData.name === 'QGBT-REDE A');
if (networkAEquipment && networkAMesh) {
  const mesh = networkAMesh,
    e = networkAEquipment,
    {width: w, depth: d, height: h} = mesh.geometry.parameters;
  mesh.clear();
  mesh.material = synopticPlain;
  const front = new THREE.Group();
  front.position.x = -w / 2 - 0.012;
  front.rotation.y = -Math.PI / 2;
  mesh.add(front);
  const n = 12,
    mw = d / n,
    controlIndex = 10;
  const diagram = surface(
    (g, cw, ch) => {
      g.fillStyle = '#deded2';
      g.fillRect(0, 0, cw, ch);
      const unit = cw / n;
      g.strokeStyle = '#252e36';
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(0, ch * 0.13);
      g.lineTo(cw, ch * 0.13);
      g.stroke();
      function breaker(x, y) {
        g.fillStyle = '#273b4b';
        g.fillRect(x - 19, y - 30, 38, 60);
        g.fillStyle = '#829393';
        g.fillRect(x - 12, y - 23, 24, 10);
        g.fillStyle = '#31546b';
        g.fillRect(x - 10, y + 5, 20, 12);
      }
      for (let j = 0; j < n; j++) {
        const x = (j + 0.48) * unit;
        g.strokeStyle = '#8d9288';
        g.lineWidth = 2;
        g.strokeRect(j * unit + 2, 2, unit - 4, ch - 4);
        g.strokeStyle = '#252e36';
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(x, ch * 0.13);
        if (j === controlIndex) {
          g.lineTo(x, ch * 0.89);
        } else if (j > 1 && j < 5) {
          g.lineTo(x, ch * 0.88);
          for (let k = 0; k < 3; k++) {
            const y = ch * (0.35 + k * 0.21);
            g.moveTo(x, y);
            g.lineTo(x + unit * 0.27, y);
          }
        } else {
          g.lineTo(x, ch * 0.56);
          g.lineTo(x + unit * 0.25, ch * 0.56);
          g.lineTo(x + unit * 0.25, ch * 0.9);
        }
        g.stroke();
        if (j !== controlIndex) {
          breaker(x, ch * 0.34);
          breaker(x + unit * 0.25, ch * 0.74);
        }
        g.fillStyle = '#252e36';
        g.beginPath();
        g.moveTo(x - 15, ch * 0.13);
        g.lineTo(x + 6, ch * 0.13 - 12);
        g.lineTo(x + 6, ch * 0.13 + 12);
        g.fill();
      }
    },
    4096,
    1024
  );
  addMesh(
    front,
    new THREE.PlaneGeometry(d - 0.01, h - 0.025),
    new THREE.MeshStandardMaterial({map: diagram, roughness: 0.7, metalness: 0.12}),
    0,
    0,
    0.008
  );
  for (let j = 0; j < n; j++) {
    const x = -d / 2 + (j + 1) * mw - 0.075;
    addMesh(front, new THREE.BoxGeometry(0.018, 0.26, 0.025), synopticPlain, x, -h * 0.16, 0.041);
    for (const y of [-h * 0.16 - 0.11, -h * 0.16 + 0.11])
      addMesh(front, new THREE.BoxGeometry(0.025, 0.025, 0.035), synopticPlain, x, y, 0.024);
    const lock = addMesh(front, new THREE.CylinderGeometry(0.013, 0.013, 0.008, 12), steel, x, -h * 0.16 - 0.17, 0.027);
    lock.rotation.x = Math.PI / 2;
  }
  const x = -d / 2 + (controlIndex + 0.48) * mw;
  addMesh(front, new THREE.BoxGeometry(0.19, 0.23, 0.045), mtBlack, x, h * 0.17, 0.04);
  addMesh(
    front,
    new THREE.PlaneGeometry(0.15, 0.16),
    new THREE.MeshStandardMaterial({color: 0x4c625b, roughness: 0.4}),
    x,
    h * 0.18,
    0.064
  );
  for (let k = 0; k < 4; k++) {
    const c = [0xca2331, 0x1a9546, 0xe3e5df, 0xd69a1f][k];
    const m = new THREE.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: k === 2 ? 0.35 : 0.03,
      roughness: 0.4
    });
    const lamp = addMesh(
      front,
      new THREE.CylinderGeometry(0.024, 0.024, 0.02, 16),
      m,
      x + (k - 1.5) * 0.075,
      h * 0.01,
      0.05
    );
    lamp.rotation.x = Math.PI / 2;
  }
  const blue = addMesh(
    front,
    new THREE.CylinderGeometry(0.025, 0.025, 0.025, 16),
    new THREE.MeshStandardMaterial({color: 0x2449ad}),
    x,
    -0.11,
    0.05
  );
  blue.rotation.x = Math.PI / 2;
  const stop = addMesh(
    front,
    new THREE.CylinderGeometry(0.035, 0.035, 0.04, 16),
    new THREE.MeshStandardMaterial({color: 0xb8252b}),
    x,
    -0.23,
    0.065
  );
  stop.rotation.x = Math.PI / 2;
  addMesh(front, new THREE.BoxGeometry(0.17, 0.19, 0.032), mtBlack, x, -h * 0.31, 0.033);
  const label = surface(
    (g, cw, ch) => {
      g.fillStyle = '#58bda6';
      g.fillRect(0, 0, cw, ch);
      g.fillStyle = '#173e39';
      g.font = 'bold 25px Arial';
      g.textAlign = 'center';
      g.fillText('DISJ. GERAL REDE A', cw / 2, 36);
    },
    384,
    54
  );
  addMesh(
    front,
    new THREE.PlaneGeometry(0.54, 0.075),
    new THREE.MeshStandardMaterial({map: label}),
    x,
    h * 0.33,
    0.025
  );
  addMesh(mesh, new THREE.BoxGeometry(w + 0.012, 0.09, d + 0.012), ceilingSteel, 0, -h / 2 + 0.045, 0);
  mesh.userData.detail =
    'Quadro geral de baixa tensão — Rede A. Portas claras, sinótico preto, medidor e sinalizadores inspirados na fotografia. Diagrama e indicadores ilustrativos; consultar os PDFs vinculados para informações elétricas.';
  window.networkADebug = {mesh, front, modules: n};
  const button = document.createElement('button');
  button.id = 'inspectNetworkA';
  button.className = 'wide';
  button.textContent = 'Ver quadro de rede A';
  inspectSwitchroom.after(button);
  button.onclick = () => {
    if (window.multiViewDebug) multiViewDebug.leaveFour();
    setFloor('ter');
    setMode('orbit');
    const q = P(e.x, e.z);
    target.set(q[0] * factor, h / 2, q[1] * factor);
    dist = 12 * factor;
    theta = -Math.PI / 2;
    phi = 1.3;
    frameCamera();
    showObject(mesh.userData);
  };
}

// QGBT REDE B — portas claras e sinótico preto conforme referência fotográfica.
// Sinótico visual simplificado; documentos técnicos permanecem vinculados ao equipamento.
const networkBEquipment = substationFloor.equipment.find(e => e.name === 'QGBT-REDE B');
const networkBMesh = substationFloor.equipGroup.children.find(m => m.userData.name === 'QGBT-REDE B');
if (networkBEquipment && networkBMesh) {
  const mesh = networkBMesh,
    e = networkBEquipment,
    {width: w, depth: d, height: h} = mesh.geometry.parameters;
  mesh.clear();
  mesh.material = synopticPlain;
  const front = new THREE.Group();
  front.position.x = w / 2 + 0.012;
  front.rotation.y = Math.PI / 2;
  mesh.add(front);
  const n = 11,
    mw = d / n,
    controlIndices = [0, 1];
  const diagram = surface(
    (g, cw, ch) => {
      g.fillStyle = '#deded2';
      g.fillRect(0, 0, cw, ch);
      const unit = cw / n;
      g.strokeStyle = '#252e36';
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo((cw / n) * 0.48, ch * 0.13);
      g.lineTo(cw, ch * 0.13);
      g.stroke();
      function breaker(x, y) {
        g.fillStyle = '#273b4b';
        g.fillRect(x - 19, y - 30, 38, 60);
        g.fillStyle = '#829393';
        g.fillRect(x - 12, y - 23, 24, 10);
        g.fillStyle = '#31546b';
        g.fillRect(x - 10, y + 5, 20, 12);
      }
      for (let j = 0; j < n; j++) {
        const x = (j + 0.48) * unit;
        g.strokeStyle = '#8d9288';
        g.lineWidth = 2;
        g.strokeRect(j * unit + 2, 2, unit - 4, ch - 4);
        g.strokeStyle = j === 1 ? '#a73347' : '#252e36';
        g.lineWidth = 11;
        g.beginPath();
        g.moveTo(x, ch * 0.13);
        if (controlIndices.includes(j)) {
          g.lineTo(x, ch * 0.96);
        } else if (j === 2 || j === 3) {
          // Painéis logo após os de comando (foto): linha desce, desvia e segue até a base.
          const turn = j === 2 ? 0.46 : 0.62;
          g.lineTo(x, ch * turn);
          g.lineTo(x + unit * 0.22, ch * turn);
          g.lineTo(x + unit * 0.22, ch * 0.97);
        } else if (j >= 8) {
          g.lineTo(x, ch * 0.88);
          for (let k = 0; k < 3; k++) {
            const y = ch * (0.38 + k * 0.2);
            g.moveTo(x, y);
            g.lineTo(x + unit * 0.27, y);
          }
        } else {
          g.lineTo(x, ch * 0.56);
          g.lineTo(x + unit * 0.25, ch * 0.56);
          g.lineTo(x + unit * 0.25, ch * 0.9);
        }
        g.stroke();
        if (j === 2 || j === 3) {
          breaker(x, ch * (j === 2 ? 0.3 : 0.4));
          breaker(x + unit * 0.22, ch * (j === 2 ? 0.7 : 0.8));
        } else if (!controlIndices.includes(j)) {
          breaker(x, ch * 0.34);
          breaker(x + unit * 0.25, ch * 0.74);
        }
        g.fillStyle = j === 1 ? '#a73347' : '#252e36';
        if (controlIndices.includes(j)) {
          for (const yy of [0.21, 0.88]) {
            g.beginPath();
            g.moveTo(x, ch * yy - 13);
            g.lineTo(x - 11, ch * yy + 7);
            g.lineTo(x + 11, ch * yy + 7);
            g.fill();
          }
        }
        g.beginPath();
        g.moveTo(x - 15, ch * 0.13);
        g.lineTo(x + 6, ch * 0.13 - 12);
        g.lineTo(x + 6, ch * 0.13 + 12);
        g.fill();
      }
    },
    4096,
    1024
  );
  addMesh(
    front,
    new THREE.PlaneGeometry(d - 0.01, h - 0.025),
    new THREE.MeshStandardMaterial({map: diagram, roughness: 0.7, metalness: 0.12}),
    0,
    0,
    0.008
  );
  for (let j = 0; j < n; j++) {
    const x = -d / 2 + (j + 1) * mw - 0.075;
    addMesh(front, new THREE.BoxGeometry(0.018, 0.26, 0.025), synopticPlain, x, -h * 0.16, 0.041);
    for (const y of [-h * 0.16 - 0.11, -h * 0.16 + 0.11])
      addMesh(front, new THREE.BoxGeometry(0.025, 0.025, 0.035), synopticPlain, x, y, 0.024);
    const lock = addMesh(front, new THREE.CylinderGeometry(0.013, 0.013, 0.008, 12), steel, x, -h * 0.16 - 0.17, 0.027);
    lock.rotation.x = Math.PI / 2;
  }
  for (const controlIndex of controlIndices) {
    const x = -d / 2 + (controlIndex + 0.48) * mw;
    addMesh(front, new THREE.BoxGeometry(0.16, 0.19, 0.026), mtBlack, x, h * 0.17, 0.026);
    addMesh(
      front,
      new THREE.PlaneGeometry(0.12, 0.13),
      new THREE.MeshStandardMaterial({color: 0x4c625b, roughness: 0.4}),
      x,
      h * 0.18,
      0.041
    );
    for (let k = 0; k < 4; k++) {
      addMesh(front, new THREE.BoxGeometry(0.018, 0.009, 0.007), steel, x + (k - 1.5) * 0.033, h * 0.17 - 0.075, 0.042);
    }
    addMesh(front, new THREE.BoxGeometry(0.33, 0.025, 0.01), mtBlack, x, 0.068, 0.027);
    for (let k = 0; k < 4; k++) {
      const c = [0xca2331, 0x1a9546, 0xe3e5df, 0xd69a1f][k];
      const m = new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: k === 2 ? 0.35 : 0.03,
        roughness: 0.4
      });
      const lamp = addMesh(
        front,
        new THREE.CylinderGeometry(0.02, 0.02, 0.014, 16),
        m,
        x + (k - 1.5) * 0.075,
        h * 0.01,
        0.033
      );
      lamp.rotation.x = Math.PI / 2;
    }
    const blue = addMesh(
      front,
      new THREE.CylinderGeometry(0.021, 0.021, 0.014, 16),
      new THREE.MeshStandardMaterial({color: 0x2449ad}),
      x,
      -0.085,
      0.032
    );
    blue.rotation.x = Math.PI / 2;
    addMesh(front, new THREE.BoxGeometry(0.1, 0.065, 0.02), steel, x, -0.18, 0.026);
    const stop = addMesh(
      front,
      new THREE.CylinderGeometry(0.026, 0.026, 0.024, 16),
      new THREE.MeshStandardMaterial({color: 0xb8252b}),
      x,
      -0.18,
      0.046
    );
    stop.rotation.x = Math.PI / 2;
    const breakerFace = surface(
      (g, cw, ch) => {
        g.fillStyle = '#213444';
        g.fillRect(0, 0, cw, ch);
        g.strokeStyle = '#9aabae';
        g.lineWidth = 4;
        g.strokeRect(4, 4, cw - 8, ch - 8);
        g.fillStyle = '#d3d5cd';
        g.fillRect(5, ch - 24, cw - 10, 18);
        g.fillStyle = '#628090';
        g.fillRect(18, 22, cw * 0.38, 45);
        g.fillStyle = '#101e2b';
        g.fillRect(cw * 0.57, 30, cw * 0.27, ch * 0.6);
        g.fillStyle = '#427292';
        g.fillRect(cw * 0.61, ch * 0.49, cw * 0.19, 24);
      },
      128,
      160
    );
    const breakerMat = new THREE.MeshStandardMaterial({map: breakerFace, roughness: 0.6});
    addMesh(front, new THREE.BoxGeometry(0.15, 0.19, 0.016), mtBlack, x, -h * 0.29, 0.025);
    addMesh(front, new THREE.PlaneGeometry(0.145, 0.185), breakerMat, x, -h * 0.29, 0.035);
    if (controlIndex === 0) addMesh(front, new THREE.PlaneGeometry(0.145, 0.16), breakerMat, x, -h * 0.43, 0.029);
    const label = surface(
      (g, cw, ch) => {
        g.fillStyle = controlIndex === 0 ? '#58bda6' : '#e2a65c';
        g.fillRect(0, 0, cw, ch);
        g.fillStyle = '#173e39';
        g.font = 'bold 25px Arial';
        g.textAlign = 'center';
        g.fillText(controlIndex === 0 ? 'DISJ. GERAL REDE B' : 'REDE B · TRANSFERÊNCIA', cw / 2, 36);
      },
      384,
      54
    );
    addMesh(
      front,
      new THREE.PlaneGeometry(0.36, 0.045),
      new THREE.MeshStandardMaterial({map: label}),
      x,
      h * 0.33,
      0.025
    );
  }
  addMesh(mesh, new THREE.BoxGeometry(w + 0.012, 0.09, d + 0.012), ceilingSteel, 0, -h / 2 + 0.045, 0);
  mesh.userData.detail =
    'Quadro geral de baixa tensão — Rede B. Portas claras, sinótico preto e vermelho em todos os módulos, dois medidores e sinalizadores inspirados na fotografia. Diagrama e indicadores ilustrativos; consultar os PDFs vinculados para informações elétricas.';
  window.networkBDebug = {mesh, front, modules: n, controls: controlIndices.length};
  const button = document.createElement('button');
  button.id = 'inspectNetworkB';
  button.className = 'wide';
  button.textContent = 'Ver quadro de rede B';
  inspectSwitchroom.after(button);
  button.onclick = () => {
    if (window.multiViewDebug) multiViewDebug.leaveFour();
    setFloor('ter');
    setMode('walk');
    const q = P(852, 1075);
    eye.set(q[0] * factor, 1.65, q[1] * factor);
    yaw = 0.8;
    pitch = -0.06;
    frameCamera();
    showObject(mesh.userData);
  };
}

// Fundo do QGBT REDE B (lado oeste, voltado ao QGP-A e à coluna): portas modulares cinza-claro com porta
// superior e inferior, fechos redondos aos pares nas emendas e grelha no alto de portas alternadas (foto).
function cabinetDoorTexture(vent) {
  return surface(
    (g, cw, ch) => {
      g.fillStyle = '#d9dbd7';
      g.fillRect(0, 0, cw, ch);
      g.strokeStyle = '#8f9490';
      g.lineWidth = 4;
      g.strokeRect(2, 2, cw - 4, ch - 4);
      // Emenda entre porta superior e inferior a 0,75 m do piso (textura cobre 0,10 m a 2,00 m).
      const split = ch * (1 - (0.75 - 0.1) / 1.9);
      g.fillRect(0, split - 2, cw, 4);
      g.strokeRect(0, split - 2, cw, 4);
      if (!vent) return;
      g.fillStyle = '#3a403d';
      for (let col = 0; col < 4; col++)
        for (let row = 0; row < 7; row++) g.fillRect(cw * 0.2 + col * cw * 0.16, ch * 0.03 + row * 16, cw * 0.12, 6);
    },
    256,
    1024
  );
}
if (networkBMesh) {
  const {width: w, depth: d, height: h} = networkBMesh.geometry.parameters,
    back = new THREE.Group(),
    n = Math.round(d / 0.65),
    mw = d / n,
    doorMats = [false, true].map(
      vent => new THREE.MeshStandardMaterial({map: cabinetDoorTexture(vent), roughness: 0.62, metalness: 0.15})
    );
  back.position.x = -w / 2 - 0.008;
  back.rotation.y = -Math.PI / 2;
  networkBMesh.add(back);
  for (let j = 0; j < n; j++) {
    const x = -d / 2 + (j + 0.5) * mw;
    addMesh(back, new THREE.PlaneGeometry(mw - 0.006, h - 0.1), doorMats[j % 2], x, 0.05, 0);
    // Fechos na borda compartilhada com o módulo vizinho, um em cada porta.
    const edge = x + (j % 2 ? -1 : 1) * (mw / 2 - 0.045);
    for (const y of [h / 2 - 0.15, -h / 2 + 0.95, -h / 2 + 0.6, -h / 2 + 0.2]) {
      const lock = addMesh(back, new THREE.CylinderGeometry(0.014, 0.014, 0.012, 14), steel, edge, y, 0.006);
      lock.rotation.x = Math.PI / 2;
      addMesh(back, new THREE.BoxGeometry(0.004, 0.016, 0.003), mtBlack, edge, y, 0.013);
    }
  }
  networkBMesh.userData.detail += ' Fundo com portas modulares claras e fechos aos pares, conforme foto.';
}
// Colunas de concreto aparente na subestação, sem rodapé, e leitor com eletroduto na coluna junto ao QGBT REDE B.
const columnConcrete = new THREE.MeshStandardMaterial({
  map: surface((g, cw, ch) => {
    g.fillStyle = '#b3b1a9';
    g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 9000; i++) {
      const v = 140 + Math.floor(randomSurface() * 70);
      g.fillStyle = `rgba(${v},${v - 2},${v - 6},.22)`;
      const s = 1 + randomSurface() * 5;
      g.fillRect(randomSurface() * cw, randomSurface() * ch, s, s);
    }
    // Furos tênues das amarrações da fôrma.
    g.fillStyle = 'rgba(80,80,76,.35)';
    for (const [x, y] of [
      [0.25, 0.2],
      [0.75, 0.2],
      [0.25, 0.7],
      [0.75, 0.7]
    ]) {
      g.beginPath();
      g.arc(cw * x, ch * y, 5, 0, Math.PI * 2);
      g.fill();
    }
  }),
  roughness: 0.92,
  bumpMap: grain,
  bumpScale: 0.004
});
columnConcrete.map.repeat.set(0.25, 0.25);
for (const [x, z, size] of substationFloor.columns) {
  if (z < 1000 || z > 1100) continue;
  const q = P(x, z),
    column = substationFloor.wallGroup.children.find(
      m => Math.abs(m.position.x - q[0]) < 0.01 && Math.abs(m.position.z - q[1]) < 0.01
    );
  if (!column) continue;
  column.material = columnConcrete;
  for (const child of [...column.children]) if (child.material === trimMat) column.remove(child);
  if (Math.round(x) !== 750) continue;
  const face = q[1] + (size * baseScale) / 2,
    rx = q[0] + 0.12;
  addMesh(substationDecor, new THREE.BoxGeometry(0.09, 0.12, 0.05), new THREE.MeshStandardMaterial({color: 0x8e9592, roughness: 0.5}), rx, 1.45, face + 0.025);
  addMesh(substationDecor, new THREE.PlaneGeometry(0.05, 0.035), mtBlack, rx, 1.47, face + 0.051);
  addMesh(substationDecor, new THREE.CylinderGeometry(0.012, 0.012, 1.39, 10), new THREE.MeshStandardMaterial({color: 0xc6cac7, metalness: 0.4, roughness: 0.45}), rx, 0.695, face + 0.02);
}

// USCA A/B: gabinetes e comandos inspirados na fotografia, sem telemetria.
const uscaPaint = new THREE.MeshStandardMaterial({
  color: 0xe7e8e2,
  metalness: 0.18,
  roughness: 0.62,
  bumpMap: grain,
  bumpScale: 0.00035
});
const uscaControllerTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#25333e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#a3aca9';
    g.fillRect(9, 9, w - 18, h - 18);
    g.fillStyle = '#3d5261';
    g.fillRect(16, 15, w - 32, 23);
    g.fillStyle = '#e7e8df';
    g.font = 'bold 13px Arial';
    g.fillText('CONTROLE AUTOMÁTICO', 23, 31);
    g.fillStyle = '#8b9953';
    g.fillRect(25, 48, w * 0.49, h * 0.35);
    g.fillStyle = '#394b36';
    g.font = '12px monospace';
    g.fillText('MODO AUTO', 32, 69);
    g.fillText('---  ---', 32, 88);
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++) {
        g.fillStyle = ['#3a8795', '#acb6ae', '#ba454d'][col];
        g.fillRect(w * 0.64 + col * 22, 49 + row * 22, 17, 16);
      }
    for (let col = 0; col < 5; col++) {
      g.fillStyle = col === 1 ? '#55a182' : '#566d7c';
      g.fillRect(25 + col * 39, h - 49, 29, 24);
      g.fillStyle = '#d7ded6';
      g.fillRect(29 + col * 39, h - 42, 18, 3);
    }
  },
  256,
  192
);
const uscaControllerMat = new THREE.MeshStandardMaterial({map: uscaControllerTexture, roughness: 0.5, metalness: 0.15});
const uscaAnnunciator = surface(
  (g, w, h) => {
    g.fillStyle = '#273b48';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#d7d9c6';
    g.font = '12px Arial';
    g.fillText('SINALIZAÇÃO', 25, 18);
    for (let row = 0; row < 9; row++)
      for (let col = 0; col < 2; col++) {
        g.fillStyle = '#d3ccac';
        g.fillRect(20 + col * 91, 29 + row * 15, 76, 10);
      }
    g.fillStyle = '#c2cdcc';
    g.fillRect(133, 170, 25, 15);
    g.fillRect(166, 170, 25, 15);
  },
  224,
  200
);
// Laterais das USCAs (foto): rodapé cinza-azulado, juntas das portas e etiqueta com faixas coloridas.
const uscaPlinth = new THREE.MeshStandardMaterial({color: 0x5d6d76, roughness: 0.6, metalness: 0.25}),
  uscaColumnSeam = new THREE.MeshStandardMaterial({color: 0x8f958f, roughness: 0.8}),
  uscaDoorSeam = new THREE.MeshStandardMaterial({color: 0xa9aea8, roughness: 0.8}),
  uscaBrandMat = new THREE.MeshStandardMaterial({
    map: surface(
      (g, w, h) => {
        g.fillStyle = '#f4f5f1';
        g.fillRect(0, 0, w, h);
        const colors = ['#2f9e5b', '#2f9e5b', '#c8383c', '#2f9e5b', '#c8383c', '#2f9e5b'];
        colors.forEach((c, i) => {
          g.fillStyle = c;
          g.fillRect(8 + i * ((w - 16) / colors.length), 8, (w - 16) / colors.length - 3, h - 16);
        });
      },
      128,
      32
    ),
    roughness: 0.6
  });
const uscaMeshes = [];
for (const name of ['USCA A', 'USCA B']) {
  const mesh = substationFloor.equipGroup.children.find(m => m.userData.name === name);
  if (!mesh) continue;
  const {width: w, depth: d, height: h} = mesh.geometry.parameters;
  mesh.clear();
  mesh.material = uscaPaint;
  const front = new THREE.Group();
  front.position.x = w / 2 + 0.012;
  front.rotation.y = Math.PI / 2;
  mesh.add(front);
  // Porta única, junta periférica e puxador lateral.
  const seam = new THREE.MeshStandardMaterial({color: 0x7e857b, roughness: 0.8});
  for (const x of [-d / 2 + 0.025, d / 2 - 0.025])
    addMesh(front, new THREE.BoxGeometry(0.008, h - 0.045, 0.006), seam, x, 0, 0.003);
  for (const y of [-h / 2 + 0.023, h / 2 - 0.023])
    addMesh(front, new THREE.BoxGeometry(d - 0.045, 0.008, 0.006), seam, 0, y, 0.003);
  addMesh(front, new THREE.BoxGeometry(0.028, 0.23, 0.045), mtBlack, -d * 0.4, -h * 0.3, 0.032);
  const positions = [
    [0, h * 0.31],
    [-d * 0.2, h * 0.01],
    [d * 0.2, h * 0.01]
  ];
  for (const [x, y] of positions) {
    addMesh(front, new THREE.BoxGeometry(0.24, 0.18, 0.018), mtBlack, x, y, 0.018);
    addMesh(front, new THREE.PlaneGeometry(0.235, 0.175), uscaControllerMat, x, y, 0.028);
    addMesh(front, new THREE.BoxGeometry(0.18, 0.022, 0.004), mtBlack, x, y + 0.115, 0.012);
  }
  addMesh(
    front,
    new THREE.PlaneGeometry(0.22, 0.2),
    new THREE.MeshStandardMaterial({map: uscaAnnunciator, roughness: 0.65}),
    0,
    h * 0.16,
    0.023
  );
  for (const [x, y] of [
    [-d * 0.2, h * 0.16],
    [-d * 0.2, -h * 0.13],
    [d * 0.2, -h * 0.13]
  ]) {
    const bezel = addMesh(front, new THREE.CylinderGeometry(0.037, 0.037, 0.014, 20), steel, x, y, 0.025);
    bezel.rotation.x = Math.PI / 2;
    const button = addMesh(
      front,
      new THREE.CylinderGeometry(0.027, 0.027, 0.027, 20),
      new THREE.MeshStandardMaterial({color: 0xc63c3c, roughness: 0.42}),
      x,
      y,
      0.045
    );
    button.rotation.x = Math.PI / 2;
    addMesh(front, new THREE.BoxGeometry(0.115, 0.02, 0.005), mtBlack, x, y + 0.062, 0.011);
  }
  const selector = addMesh(front, new THREE.CylinderGeometry(0.033, 0.033, 0.014, 16), steel, d * 0.2, h * 0.16, 0.024);
  selector.rotation.x = Math.PI / 2;
  addMesh(front, new THREE.BoxGeometry(0.015, 0.055, 0.021), mtBlack, d * 0.2, h * 0.16, 0.04);
  for (const x of [-d * 0.2, d * 0.2])
    addMesh(
      front,
      new THREE.PlaneGeometry(0.24, 0.06),
      new THREE.MeshStandardMaterial({color: 0xe5e6e0, roughness: 0.85}),
      x,
      -h * 0.062,
      0.01
    );
  const label = surface(
    (g, w, h) => {
      g.fillStyle = '#26313a';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#eeeeeb';
      g.font = 'bold 28px Arial';
      g.textAlign = 'center';
      g.fillText(name, w / 2, 35);
    },
    256,
    48
  );
  addMesh(front, new THREE.PlaneGeometry(0.2, 0.04), new THREE.MeshStandardMaterial({map: label}), 0, h * 0.445, 0.012);
  for (const x of [-d * 0.45, d * 0.45])
    for (const y of [-h * 0.4, 0, h * 0.4]) {
      const screw = addMesh(front, new THREE.CylinderGeometry(0.008, 0.008, 0.005, 10), steel, x, y, 0.009);
      screw.rotation.x = Math.PI / 2;
    }
  for (const z of [-d * 0.33, d * 0.33]) {
    const ring = addMesh(mesh, new THREE.TorusGeometry(0.028, 0.007, 6, 16), steel, 0, h / 2 + 0.027, z);
    ring.rotation.y = Math.PI / 2;
  }
  addMesh(mesh, new THREE.BoxGeometry(w + 0.012, 0.075, d + 0.012), uscaPlinth, 0, -h / 2 + 0.037, 0);
  // Laterais (faces norte e sul, as mais largas) conforme a foto: duas colunas de portas duplas, juntas, fechos
  // cilíndricos aos pares junto à emenda central de cada coluna e etiqueta colorida no alto da coluna da direita.
  const doorBottom = -h / 2 + 0.075,
    doorTop = h / 2 - 0.03,
    doorHeight = doorTop - doorBottom,
    doorCenter = (doorTop + doorBottom) / 2;
  for (const sign of [-1, 1]) {
    const side = new THREE.Group();
    side.position.z = sign * (d / 2 + 0.004);
    side.rotation.y = sign > 0 ? 0 : Math.PI;
    mesh.add(side);
    for (let k = 0; k <= 4; k++) {
      const column = k % 2 === 0;
      addMesh(
        side,
        new THREE.BoxGeometry(column ? 0.012 : 0.006, doorHeight, 0.004),
        column ? uscaColumnSeam : uscaDoorSeam,
        -w / 2 + (k * w) / 4 + (k === 0 ? 0.006 : k === 4 ? -0.006 : 0),
        doorCenter,
        0.002
      );
    }
    for (const y of [doorBottom + 0.003, doorTop - 0.003])
      addMesh(side, new THREE.BoxGeometry(w - 0.01, 0.006, 0.004), uscaColumnSeam, 0, y, 0.002);
    for (const columnX of [-w / 4, w / 4]) {
      for (const x of [columnX - 0.035, columnX + 0.035])
        for (const y of [doorCenter + doorHeight * 0.26, doorCenter - doorHeight * 0.16]) {
          const lock = addMesh(side, new THREE.CylinderGeometry(0.013, 0.013, 0.014, 14), steel, x, y, 0.007);
          lock.rotation.x = Math.PI / 2;
          addMesh(side, new THREE.BoxGeometry(0.003, 0.014, 0.003), mtBlack, x, y, 0.015);
        }
    }
    addMesh(side, new THREE.PlaneGeometry(0.13, 0.034), uscaBrandMat, w / 4, doorTop - 0.11, 0.005);
  }
  mesh.userData.detail =
    name +
    ' — gabinete branco com portas duplas e fechos cilíndricos nas laterais, etiqueta no alto e rodapé cinza-azulado, conforme fotografia; na frente, três controladores, anunciador, botões e seletor. Instrumentos ilustrativos, sem leitura operacional real. Dimensões e posição em planta preservadas.';
  uscaMeshes.push(mesh);
}
window.uscaDebug = {meshes: uscaMeshes};
const inspectUSCA = document.createElement('button');
inspectUSCA.id = 'inspectUSCA';
inspectUSCA.className = 'wide';
inspectUSCA.textContent = 'Ver USCAs A e B';
inspectSwitchroom.after(inspectUSCA);
inspectUSCA.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  setMode('walk');
  const q = P(644, 1092);
  eye.set(q[0] * factor, 1.65, q[1] * factor);
  yaw = 0.82;
  pitch = -0.12;
  frameCamera();
};

// QGP-A: acabamento branco solicitado; mantém portas, ventilação e posição.
const qgpWhiteDoor = surface(
  (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#e8e9e5');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(1, '#e1e3de');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9fa69f';
    g.lineWidth = 5;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#7d867e';
    for (let y = 290; y < 430; y += 8) g.fillRect(26, y, w - 52, 3);
    g.fillStyle = '#121713';
    g.fillRect(w - 33, 218, 8, 55);
    g.fillStyle = '#9aa49b';
    g.fillRect(w - 32, 230, 5, 27);
    g.fillStyle = '#b6c2c2';
    g.fillRect(24, 155, 40, 28);
    g.fillStyle = '#447180';
    g.fillRect(28, 159, 32, 12);
    g.fillStyle = '#e3e8e4';
    g.fillRect(28, 174, 22, 3);
  },
  256,
  512
);
const qgpWhiteMesh = substationFloor.equipGroup.children.find(m => m.userData.name === 'QGP-A');
if (qgpWhiteMesh) {
  qgpWhiteMesh.material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.12,
    bumpMap: grain,
    bumpScale: 0.0004
  });
  const doorMat = new THREE.MeshStandardMaterial({map: qgpWhiteDoor, roughness: 0.62, metalness: 0.12});
  qgpWhiteMesh.traverse(m => {
    if (m !== qgpWhiteMesh && m.material === substationDoorMat) m.material = doorMat;
  });
  qgpWhiteMesh.userData.detail += ' Pintura branca no gabinete e nas portas.';
}

// QGP-B: mesma pintura branca do gabinete QGP-A adjacente.
const qgpBWhiteMesh = substationFloor.equipGroup.children.find(m => m.userData.name === 'QGP-B');
if (qgpBWhiteMesh) {
  qgpBWhiteMesh.material = qgpWhiteMesh.material;
  const doorMat = new THREE.MeshStandardMaterial({map: qgpWhiteDoor, roughness: 0.62, metalness: 0.12});
  qgpBWhiteMesh.traverse(m => {
    if (m !== qgpBWhiteMesh && m.material === substationDoorMat) m.material = doorMat;
  });
  qgpBWhiteMesh.userData.detail += ' Pintura branca no gabinete e nas portas.';
}

// Transformadores enclausurados conforme fotografias. Acabamentos ilustrativos.
const trafoPaint = new THREE.MeshStandardMaterial({
  color: 0xe0e1d8,
  roughness: 0.65,
  metalness: 0.22,
  bumpMap: grain,
  bumpScale: 0.0004
});
// Cantoneiras na mesma pintura clara do gabinete; emendas e parafusos discretos, sem perfis metálicos aparentes.
const trafoTrim = new THREE.MeshStandardMaterial({color: 0xd3d5cc, roughness: 0.6, metalness: 0.2}),
  trafoSeam = new THREE.MeshStandardMaterial({color: 0x8d928c, roughness: 0.7}),
  trafoBolt = new THREE.MeshStandardMaterial({color: 0x8a908b, metalness: 0.6, roughness: 0.4});
// Grelha em trama: quadrados de rasgos finos alternando horizontal e vertical, como nas chapas das fotos.
const trafoVentCell = 0.085;
const trafoVentTexture = surface(
  (g, w, h) => {
    g.fillStyle = '#d8d9d1';
    g.fillRect(0, 0, w, h);
    const cell = w / 2;
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < 2; col++)
        for (let k = 0; k < 6; k++) {
          const a = 12 + k * 19,
            x = col * cell,
            y = row * cell;
          if ((row + col) % 2) {
            g.fillStyle = '#2c3230';
            g.fillRect(x + a, y + 12, 9, 104);
            g.fillStyle = '#f1f1eb';
            g.fillRect(x + a + 9, y + 12, 2, 104);
          } else {
            g.fillStyle = '#2c3230';
            g.fillRect(x + 12, y + a, 104, 9);
            g.fillStyle = '#f1f1eb';
            g.fillRect(x + 12, y + a + 9, 104, 2);
          }
        }
  },
  256,
  256
);
const trafoVentMat = new THREE.MeshStandardMaterial({map: trafoVentTexture, roughness: 0.7, metalness: 0.2});
// Campo de grelha com células quadradas de trafoVentCell (a textura tem 2 × 2 células).
function trafoVent(parent, cols, rows, x, y) {
  const geo = new THREE.PlaneGeometry(cols * trafoVentCell, rows * trafoVentCell),
    uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * cols) / 2, (uv.getY(i) * rows) / 2);
  return addMesh(parent, geo, trafoVentMat, x, y, 0.012);
}
const trafoDisplayMat = new THREE.MeshBasicMaterial({
  map: surface(
    (g, w, h) => {
      g.fillStyle = '#1a1f21';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2a0d10';
      g.fillRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#ff3b3b';
      g.font = 'bold 40px monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('---', w / 2, h / 2 + 2);
    },
    128,
    64
  )
});
// Etiqueta da proteção frontal: símbolo de transformador (dois enrolamentos) e identificação.
function trafoLabel(name) {
  return surface(
    (g, w, h) => {
      g.fillStyle = '#f4f6f7';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3f6fa8';
      g.lineWidth = 4;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.beginPath();
      g.moveTo(27, h / 2);
      g.lineTo(58, h / 2);
      g.moveTo(106, h / 2);
      g.lineTo(137, h / 2);
      g.stroke();
      for (const [cx, r] of [
        [72, 14],
        [92, 14],
        [22, 5],
        [142, 5]
      ]) {
        g.beginPath();
        g.arc(cx, h / 2, r, 0, Math.PI * 2);
        g.stroke();
      }
      g.fillStyle = '#3f6fa8';
      g.font = 'bold 30px Arial';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(name, 158, h / 2 + 1);
    },
    320,
    72
  );
}
const trafoMeshes = [];
for (const name of ['TRAFO 1', 'TRAFO 2']) {
  const mesh = substationFloor.equipGroup.children.find(m => m.userData.name === name);
  if (!mesh) continue;
  const {width: w, depth: d, height: h} = mesh.geometry.parameters,
    floorY = -h / 2,
    side = name === 'TRAFO 1' ? 1 : -1,
    // Caixa de controle lateral: no TRAFO 1 voltada para o corredor entre os dois (foto); no TRAFO 2, na lateral externa.
    controlSide = name === 'TRAFO 1' ? 1 : -1,
    coverW = w * 0.56,
    ventY = floorY + 1.13 + 3.5 * trafoVentCell;
  mesh.clear();
  mesh.material = trafoPaint;
  function face(width, rotation, x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    mesh.add(group);
    for (const xx of [-width / 2 + 0.02, width / 2 - 0.02])
      addMesh(group, new THREE.BoxGeometry(0.04, h, 0.02), trafoTrim, xx, 0, 0.004);
    // Faixa superior e emendas das chapas a 1,10 m e 0,65 m do piso.
    for (const y of [h / 2 - 0.1, floorY + 1.1, floorY + 0.65])
      addMesh(group, new THREE.BoxGeometry(width - 0.08, 0.008, 0.004), trafoSeam, 0, y, 0.004);
    for (const xx of [-width / 2 + 0.07, width / 2 - 0.07])
      for (const y of [floorY + 0.06, floorY + 0.6, floorY + 1.05, h / 2 - 0.05]) {
        const bolt = addMesh(group, new THREE.CylinderGeometry(0.008, 0.008, 0.006, 10), trafoBolt, xx, y, 0.006);
        bolt.rotation.x = Math.PI / 2;
      }
    return group;
  }
  // Frente: colunas estreitas de grelha nos dois lados da proteção frontal.
  const front = face(w, Math.PI, 0, -d / 2 - 0.005);
  for (const s of [-1, 1]) trafoVent(front, 3, 7, s * w * 0.39, ventY);
  // Laterais: grelha alta em quase toda a largura e faixa baixa junto ao piso.
  const cols = Math.floor((d - 0.2) / trafoVentCell);
  for (const s of [1, -1]) {
    const sideFace = face(d, (s * side * Math.PI) / 2, s * side * (w / 2 + 0.005), 0);
    trafoVent(sideFace, cols, 7, 0, ventY);
    trafoVent(sideFace, cols, 3, 0, floorY + 0.08 + 1.5 * trafoVentCell);
    if (s !== controlSide) continue;
    // Caixa de controle saliente: visor vermelho, chave e eletroduto único até o piso.
    const bx = s * side * d * 0.2,
      by = floorY + 0.84,
      boxFront = 0.215;
    addMesh(sideFace, new THREE.BoxGeometry(0.36, 0.62, 0.22), trafoPaint, bx, by, boxFront - 0.11);
    addMesh(sideFace, new THREE.PlaneGeometry(0.33, 0.59), trafoSeam, bx, by, boxFront + 0.001);
    addMesh(sideFace, new THREE.PlaneGeometry(0.322, 0.582), trafoPaint, bx, by, boxFront + 0.002);
    addMesh(sideFace, new THREE.PlaneGeometry(0.12, 0.06), trafoDisplayMat, bx, by + 0.2, boxFront + 0.003);
    const knob = addMesh(sideFace, new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), mtBlack, bx - 0.05, by - 0.16, boxFront + 0.01);
    knob.rotation.x = Math.PI / 2;
    addMesh(sideFace, new THREE.BoxGeometry(0.008, 0.032, 0.01), trafoTrim, bx - 0.05, by - 0.16, boxFront + 0.022);
    const pipe = by - 0.31 - floorY;
    addMesh(sideFace, new THREE.CylinderGeometry(0.016, 0.016, pipe, 12), steel, bx, floorY + pipe / 2, 0.1);
    addMesh(sideFace, new THREE.CylinderGeometry(0.024, 0.024, 0.05, 12), steel, bx, by - 0.335, 0.1);
  }
  // Proteção frontal da ligação: caixa superior saliente com etiqueta e fechamento inferior até o piso.
  const cover = new THREE.Group();
  cover.position.set(0, 0, -d / 2);
  cover.rotation.y = Math.PI;
  mesh.add(cover);
  addMesh(cover, new THREE.BoxGeometry(w * 0.5, 1.08, 0.26), trafoPaint, 0, floorY + 0.54, 0.13);
  addMesh(cover, new THREE.BoxGeometry(coverW, 0.6, 0.4), trafoPaint, 0, floorY + 1.38, 0.2);
  // Sombra sob a caixa saliente, marcando o degrau em relação ao fechamento inferior.
  addMesh(cover, new THREE.BoxGeometry(w * 0.5, 0.014, 0.002), trafoSeam, 0, floorY + 1.072, 0.261);
  addMesh(
    cover,
    new THREE.PlaneGeometry(0.4, 0.09),
    new THREE.MeshStandardMaterial({map: trafoLabel(name), roughness: 0.5}),
    coverW / 2 - 0.3,
    floorY + 1.46,
    0.402
  );
  for (let i = 0; i < 5; i++)
    for (const yy of [floorY + 1.11, floorY + 1.65]) {
      const bolt = addMesh(cover, new THREE.CylinderGeometry(0.009, 0.009, 0.006, 10), trafoBolt, -coverW / 2 + 0.05 + (i * (coverW - 0.1)) / 4, yy, 0.402);
      bolt.rotation.x = Math.PI / 2;
    }
  for (const xx of [-w * 0.25 + 0.05, w * 0.25 - 0.05])
    for (const yy of [floorY + 0.06, floorY + 1.02]) {
      const bolt = addMesh(cover, new THREE.CylinderGeometry(0.009, 0.009, 0.006, 10), trafoBolt, xx, yy, 0.262);
      bolt.rotation.x = Math.PI / 2;
    }
  addMesh(mesh, new THREE.BoxGeometry(w + 0.01, 0.06, d + 0.01), ceilingSteel, 0, -h / 2 + 0.03, 0);
  const q = P(
    substationFloor.equipment.find(e => e.name === name).x,
    substationFloor.equipment.find(e => e.name === name).z
  );
  substationFloor.obstacles.push({x: q[0], z: q[1] - d / 2 - 0.2, w: coverW, d: 0.4, a: 0});
  substationFloor.obstacles.push({x: q[0] + controlSide * side * (w / 2 + 0.11), z: q[1] - d * 0.2, w: 0.22, d: 0.36, a: 0});
  mesh.userData.detail +=
    ' Gabinete claro fechado, ventilação em grelhas de trama, proteção frontal com etiqueta e caixa de controle lateral' +
    ' inspirados nas fotografias; sem leituras reais.';
  trafoMeshes.push(mesh);
}
// Quadro de comando na parede do fundo, entre os transformadores, com dois eletrodutos até o piso (conforme foto).
const trafoPanelMat = new THREE.MeshStandardMaterial({color: 0xcfcdbf, roughness: 0.6, metalness: 0.15}),
  trafoPanelFace = surface(
    (g, w, h) => {
      // 800 px/m: centro do quadro em (176, 192).
      g.fillStyle = '#cfcdbf';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#a9a798';
      g.lineWidth = 3;
      g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#1d1f1f';
      g.fillRect(24, 22, 64, 20);
      g.fillStyle = '#f1f1ec';
      g.fillRect(272, 22, 56, 16);
      for (const [y, n] of [
        [82, 5],
        [130, 4]
      ])
        for (let i = 0; i < n; i++) g.fillRect(176 + (i - (n - 1) / 2) * 48 - 12, y, 24, 6);
      g.fillStyle = '#16191a';
      g.fillRect(120, 176, 112, 64);
      g.fillStyle = '#ff4a3d';
      g.font = 'bold 34px monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('---', 176, 210);
    },
    352,
    384
  ),
  trafoPanel = new THREE.Group(),
  trafoPanelAt = P(662, 1296.8);
trafoPanel.position.set(trafoPanelAt[0], 0, trafoPanelAt[1]);
// Frente voltada para os transformadores (-z); a face da parede fica em z = 0 local.
trafoPanel.rotation.y = Math.PI;
substationDecor.add(trafoPanel);
addMesh(trafoPanel, new THREE.BoxGeometry(0.44, 0.48, 0.2), trafoPanelMat, 0, 1.6, 0.1);
addMesh(
  trafoPanel,
  new THREE.PlaneGeometry(0.44, 0.48),
  new THREE.MeshStandardMaterial({map: trafoPanelFace, roughness: 0.55, metalness: 0.1}),
  0,
  1.6,
  0.201
);
const lamps = [
  [0.15, [0x3fc46a, 0xf1f1ea, 0xd8433b, 0xe3c33f, 0x3fc46a]],
  [0.09, [0x3fc46a, 0xd8433b, 0x3fc46a, 0xf1f1ea]],
  [-0.15, [0x3fc46a, 0xd8433b, 0x202424]]
];
for (const [y, colors] of lamps)
  colors.forEach((color, i) => {
    const lamp = addMesh(
      trafoPanel,
      new THREE.CylinderGeometry(0.013, 0.013, 0.018, 14),
      new THREE.MeshStandardMaterial({color, emissive: color === 0x202424 ? 0 : color, emissiveIntensity: 0.45}),
      (i - (colors.length - 1) / 2) * 0.06,
      1.6 + y,
      0.209
    );
    lamp.rotation.x = Math.PI / 2;
  });
addMesh(trafoPanel, new THREE.BoxGeometry(0.014, 0.06, 0.02), mtBlack, 0.19, 1.6, 0.21);
for (const x of [-0.05, 0.05]) {
  addMesh(trafoPanel, new THREE.CylinderGeometry(0.014, 0.014, 1.36, 12), steel, x, 0.68, 0.06);
  addMesh(trafoPanel, new THREE.CylinderGeometry(0.021, 0.021, 0.04, 12), steel, x, 1.34, 0.06);
}
for (const y of [0.45, 0.95]) addMesh(trafoPanel, new THREE.BoxGeometry(0.16, 0.02, 0.06), steel, 0, y, 0.03);
// Caixa branca de parede à direita do quadro.
addMesh(
  trafoPanel,
  new THREE.BoxGeometry(0.2, 0.26, 0.04),
  new THREE.MeshStandardMaterial({color: 0xf2f2ee, roughness: 0.5}),
  0.37,
  1.38,
  0.02
);
window.trafoDebug = {meshes: trafoMeshes};
const inspectTrafos = document.createElement('button');
inspectTrafos.id = 'inspectTrafos';
inspectTrafos.className = 'wide';
inspectTrafos.textContent = 'Ver transformadores';
inspectSwitchroom.after(inspectTrafos);
inspectTrafos.onclick = () => {
  if (window.multiViewDebug) multiViewDebug.leaveFour();
  setFloor('ter');
  setMode('walk');
  const q = P(665, 1140);
  eye.set(q[0] * factor, 1.65, q[1] * factor);
  yaw = Math.PI;
  pitch = -0.1;
  frameCamera();
};
