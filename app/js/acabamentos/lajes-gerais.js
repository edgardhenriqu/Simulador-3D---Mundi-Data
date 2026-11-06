// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: baseScale, P, height, floors, current, mode
// Usa de visual.js: grain, addMesh
// Usa de subestacao.js: ceilingSteel, lightMat
// ----
// Laje de concreto aparente sobre os ambientes internos que ainda não tinham teto (térreo, 1º subsolo e sala de
// baterias da cobertura). Fica 4 mm acima das lajes/forros já detalhados, que continuam aparecendo por baixo.
// Visível só na caminhada do pavimento, com a opção "Iluminação e eletrocalhas", como os demais tetos.
'use strict';
{
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x93988f,
    roughness: 0.94,
    bumpMap: grain,
    bumpScale: 0.002,
    side: THREE.DoubleSide
  });
  // Vão do núcleo da escada (não pode ser fechado no teto).
  const stairHole = [1060, 560, 1186, 732];
  const toShapePts = pts => pts.map(v => P(...v)).map(p => new THREE.Vector2(p[0], -p[1]));
  const rect = (x1, z1, x2, z2) => [
    [x1, z1],
    [x2, z1],
    [x2, z2],
    [x1, z2]
  ];
  function inside(pts, x, z) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, zi] = pts[i],
        [xj, zj] = pts[j];
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  }
  const inHole = (x, z) => x > stairHole[0] - 30 && x < stairHole[2] + 30 && z > stairHole[1] - 30 && z < stairHole[3] + 30;
  // regions: polígonos em coordenadas da planta; hole: recorta o vão da escada; lights: luminárias em grade.
  const plan = {
    ter: {
      regions: [rect(531.4, 559.6, 1053, 1303.9), rect(1053, 726, 1318.8, 1303.9), rect(1190.9, 704.5, 1318.8, 726)],
      lights: false
    },
    s1: {regions: [floors.s1.footprint], hole: true, lights: true},
    // Sala de baterias e sala da CAG / chillers.
    cob: {regions: [rect(529.6, 562.7, 1061.3, 740.3), rect(529.6, 740.3, 1061.3, 1164.6)], lights: true}
  };
  for (const [id, cfg] of Object.entries(plan)) {
    const f = floors[id];
    if (!f) continue;
    const group = new THREE.Group();
    f.root.add(group);
    for (const poly of cfg.regions) {
      const shape = new THREE.Shape(toShapePts(poly));
      if (cfg.hole) shape.holes.push(new THREE.Path(toShapePts(rect(...stairHole))));
      const slab = new THREE.Mesh(new THREE.ShapeGeometry(shape), slabMat);
      slab.geometry.rotateX(-Math.PI / 2);
      slab.position.y = 0.004;
      group.add(slab);
      if (!cfg.lights) continue;
      let xs = poly.map(v => v[0]),
        zs = poly.map(v => v[1]);
      for (let x = Math.min(...xs) + 50; x < Math.max(...xs) - 30; x += 100)
        for (let z = Math.min(...zs) + 50; z < Math.max(...zs) - 30; z += 100) {
          if (!inside(poly, x, z) || (cfg.hole && inHole(x, z))) continue;
          const q = P(x, z);
          addMesh(group, new THREE.BoxGeometry(1.2, 0.055, 0.17), ceilingSteel, q[0], -0.03, q[1]);
          addMesh(group, new THREE.BoxGeometry(1.1, 0.012, 0.11), lightMat, q[0], -0.06, q[1]);
        }
    }
    (function update() {
      requestAnimationFrame(update);
      group.position.y = height;
      group.visible = current === id && mode === 'walk' && $('substationCeiling').checked;
    })();
  }
}
