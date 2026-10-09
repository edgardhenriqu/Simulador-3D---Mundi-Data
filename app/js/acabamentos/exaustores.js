// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: height, floors
// Usa de visual.js: visualRotors, surface, randomSurface, grain, addMesh
// ----
// Exaustores do térreo: referência fotográfica. Medidas verticais estimadas.
// Posição, altura e elevacao são editáveis em edicao/terreo.js.
const exhaustFinish = surface(
  (g, w, h) => {
    g.fillStyle = '#b6bdbb';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) {
      const v = 135 + Math.floor(randomSurface() * 95);
      g.fillStyle = `rgba(${v},${v},${v},.32)`;
      g.beginPath();
      g.arc(randomSurface() * w, randomSurface() * h, 1 + randomSurface() * 3, 0, Math.PI * 2);
      g.fill();
    }
  },
  512,
  512
);
const exhaustMetal = new THREE.MeshStandardMaterial({
  color: 0xc5ccca,
  map: exhaustFinish,
  bumpMap: grain,
  bumpScale: 0.001,
  metalness: 0.65,
  roughness: 0.48
});
const exhaustTrim = new THREE.MeshStandardMaterial({color: 0xe3e1d7, metalness: 0.3, roughness: 0.45});
const exhaustBlack = new THREE.MeshStandardMaterial({color: 0x202525, metalness: 0.55, roughness: 0.56});
const exhaustMeshes = [];
for (const e of floors.ter.equipment.filter(e => ['Exaustor A', 'Exaustor B'].includes(e.name))) {
  const mesh = floors.ter.equipGroup.children.find(m => m.userData.name === e.name);
  for (let i = visualRotors.length - 1; i >= 0; i--) if (visualRotors[i].parent === mesh) visualRotors.splice(i, 1);
  mesh.clear();
  mesh.material = exhaustMetal;
  const w = mesh.geometry.parameters.width,
    d = mesh.geometry.parameters.depth,
    h = e.h,
    front = -d / 2 - 0.016;
  // Cantoneiras do gabinete, quatro parafusos e veneziana recuada na face frontal.
  for (const x of [-w / 2 + 0.025, w / 2 - 0.025])
    addMesh(mesh, new THREE.BoxGeometry(0.05, h, 0.055), exhaustTrim, x, 0, front);
  for (const y of [-h / 2 + 0.025, h / 2 - 0.025])
    addMesh(mesh, new THREE.BoxGeometry(w, 0.05, 0.055), exhaustTrim, 0, y, front);
  const gw = w * 0.6,
    gh = h * 0.62;
  addMesh(mesh, new THREE.BoxGeometry(gw, gh, 0.023), exhaustBlack, 0, -0.025, front - 0.014);
  for (const x of [-gw / 2, gw / 2])
    addMesh(mesh, new THREE.BoxGeometry(0.06, gh + 0.1, 0.065), exhaustTrim, x, -0.025, front - 0.04);
  for (const y of [-gh / 2 - 0.025, gh / 2 - 0.025])
    addMesh(mesh, new THREE.BoxGeometry(gw + 0.06, 0.055, 0.065), exhaustTrim, 0, y, front - 0.04);
  for (let i = 0; i < 12; i++) {
    const slat = addMesh(
      mesh,
      new THREE.BoxGeometry(gw - 0.03, 0.025, 0.075),
      exhaustTrim,
      0,
      -gh / 2 + 0.03 + (i * (gh - 0.06)) / 11 - 0.025,
      front - 0.042
    );
    slat.rotation.x = -0.28;
  }
  for (const x of [-w / 2 + 0.075, w / 2 - 0.075])
    for (const y of [-h / 2 + 0.075, h / 2 - 0.075]) {
      const bolt = addMesh(
        mesh,
        new THREE.CylinderGeometry(0.019, 0.019, 0.012, 12),
        exhaustBlack,
        x,
        y,
        front - 0.035
      );
      bolt.rotation.x = Math.PI / 2;
    }
  const label = surface(
    (g, w, h) => {
      g.fillStyle = '#ededeb';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#929a97';
      g.strokeRect(2, 2, w - 4, h - 4);
      g.fillStyle = '#253637';
      g.font = 'bold 34px Arial';
      g.textAlign = 'center';
      g.fillText(e.name.toUpperCase(), w / 2, 52);
      g.font = '18px Arial';
      g.fillText('EXAUSTÃO', w / 2, 84);
    },
    384,
    108
  );
  const tag = addMesh(
    mesh,
    new THREE.PlaneGeometry(w * 0.43, 0.16),
    new THREE.MeshStandardMaterial({map: label, roughness: 0.8}),
    0,
    h * 0.37,
    front - 0.04
  );
  tag.rotation.y = Math.PI;
  // Berço inferior e montantes pretos até o teto, sem apoios no piso.
  for (const x of [-w / 2 - 0.065, w / 2 + 0.065]) {
    addMesh(mesh, new THREE.BoxGeometry(0.05, 0.055, d + 0.16), exhaustBlack, x, -h / 2 - 0.065, 0);
    const top = Math.max(h / 2 + 0.1, height - mesh.position.y);
    addMesh(
      mesh,
      new THREE.BoxGeometry(0.05, top + h / 2 + 0.1, 0.05),
      exhaustBlack,
      x,
      (top - h / 2 - 0.1) / 2,
      front - 0.055
    );
  }
  for (const z of [-d / 2 - 0.065, d / 2 + 0.065])
    addMesh(mesh, new THREE.BoxGeometry(w + 0.18, 0.055, 0.05), exhaustBlack, 0, -h / 2 - 0.09, z);
  for (const x of [-w * 0.33, w * 0.33])
    addMesh(mesh, new THREE.BoxGeometry(0.12, 0.06, 0.15), exhaustBlack, x, -h / 2 - 0.027, -d * 0.3);
  exhaustMeshes.push(mesh);
}
window.exhaustDebug = {meshes: exhaustMeshes};

// Saídas externas: grades rasas na parede, sem caixas ou hélices externas.
const exhaustOutlets = [];
for (const e of floors.ter.equipment.filter(e => ['VE-A1', 'VE-A2'].includes(e.name))) {
  const mesh = floors.ter.equipGroup.children.find(m => m.userData.name === e.name);
  mesh.clear();
  mesh.material = exhaustBlack;
  const {width: w, height: h, depth: d} = mesh.geometry.parameters;
  for (const x of [-w / 2, w / 2])
    addMesh(mesh, new THREE.BoxGeometry(0.045, h + 0.055, 0.045), exhaustTrim, x, 0, d / 2 + 0.012);
  for (const y of [-h / 2, h / 2])
    addMesh(mesh, new THREE.BoxGeometry(w + 0.045, 0.045, 0.045), exhaustTrim, 0, y, d / 2 + 0.012);
  for (let n = 0; n < 12; n++) {
    const slat = addMesh(
      mesh,
      new THREE.BoxGeometry(w - 0.04, 0.025, 0.055),
      exhaustMetal,
      0,
      -h / 2 + 0.05 + (n * (h - 0.1)) / 11,
      d / 2 + 0.019
    );
    slat.rotation.x = 0.3;
  }
  exhaustOutlets.push(mesh);
}
window.exhaustDebug.outlets = exhaustOutlets;
