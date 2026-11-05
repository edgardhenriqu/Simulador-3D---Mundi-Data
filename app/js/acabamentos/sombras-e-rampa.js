// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: sun, baseScale, P, current
// Usa de visual.js: surface, addMesh
// Usa de circulacao.js: entranceDetails, entrancePipe
// ----
// Sombras ligadas só com um pavimento selecionado e rampa externa da saída junto à escada.
// Parte dos acabamentos fotográficos da circulação (antes um único circulacao.js); carregue na ordem do index.html.
'use strict';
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
