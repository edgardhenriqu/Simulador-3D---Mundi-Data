// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: P, factor, target, floors
// Usa de visual.js: surface, addMesh
// Usa de subestacao.js: ceiling
// ----
'use strict';
// Junta as peças fixas de um gabinete em uma malha por material. Sem isso, cada junta, puxador e eletroduto vira
// uma chamada de desenho separada e a vista fica lenta em máquinas sem aceleração gráfica.
function mergeStaticParts(parent) {
  parent.updateMatrixWorld(true);
  const toParent = new THREE.Matrix4().copy(parent.matrixWorld).invert(),
    byMaterial = new Map();
  parent.traverse(o => {
    if (o === parent || !o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toParent, o.matrixWorld));
    if (!byMaterial.has(o.material)) byMaterial.set(o.material, []);
    byMaterial.get(o.material).push(g);
    o.geometry.dispose();
  });
  parent.clear();
  for (const [material, parts] of byMaterial) {
    const merged = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'uv']) {
      const size = parts[0].attributes[name].itemSize,
        data = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].array.length, 0));
      let offset = 0;
      for (const g of parts) {
        data.set(g.attributes[name].array, offset);
        offset += g.attributes[name].array.length;
      }
      merged.setAttribute(name, new THREE.BufferAttribute(data, size));
    }
    for (const g of parts) g.dispose();
    parent.add(new THREE.Mesh(merged, material));
  }
}

// QDAC do 1º subsolo (foto): gabinetes creme altos, portas duplas lisas com puxador vertical, plaqueta preta no
// alto da primeira porta, tampa superior e rodapé cinza. Sem grelhas nem sinalização. Posição em planta preservada.
(() => {
  const s1 = floors.s1;
  if (!s1) return;
  const paint = new THREE.MeshStandardMaterial({color: 0xe9e2cf, roughness: 0.55, metalness: 0.08}),
    seamMat = new THREE.MeshStandardMaterial({color: 0xb7b09e, roughness: 0.8}),
    plinthMat = new THREE.MeshStandardMaterial({color: 0x69737a, roughness: 0.6, metalness: 0.25}),
    handleMat = new THREE.MeshStandardMaterial({color: 0xd9d2bf, roughness: 0.45}),
    tagMat = new THREE.MeshStandardMaterial({color: 0x1d2226, roughness: 0.5}),
    plinthH = 0.1;
  for (const mesh of s1.equipGroup.children) {
    if (!/^QDAC-/.test(mesh.userData.name || '')) continue;
    const {width: w, depth: d, height: h} = mesh.geometry.parameters;
    mesh.clear();
    mesh.material = paint;
    // Rodapé e tampa um pouco maiores que o corpo, para não coincidirem com as faces do gabinete.
    addMesh(mesh, new THREE.BoxGeometry(w + 0.014, plinthH, d + 0.014), plinthMat, 0, -h / 2 + plinthH / 2, 0);
    addMesh(mesh, new THREE.BoxGeometry(w + 0.02, 0.035, d + 0.02), paint, 0, h / 2 - 0.0175, 0);
    // Portas nas duas faces longas: pares de folhas com junta central, puxador e plaqueta preta.
    const long = Math.max(w, d),
      alongX = w >= d,
      depth = Math.min(w, d),
      doorH = h - plinthH - 0.06,
      doorY = -h / 2 + plinthH + 0.01 + doorH / 2,
      pairs = Math.max(1, Math.round(long / 1.1)),
      pairW = long / pairs;
    for (const side of [-1, 1]) {
      const face = new THREE.Group();
      if (alongX) {
        face.position.z = side * (depth / 2 + 0.003);
        face.rotation.y = side > 0 ? 0 : Math.PI;
      } else {
        face.position.x = side * (depth / 2 + 0.003);
        face.rotation.y = side * (Math.PI / 2);
      }
      mesh.add(face);
      for (let p = 0; p < pairs; p++) {
        const cx = -long / 2 + (p + 0.5) * pairW;
        // Juntas: bordas do par (mais largas) e emenda central.
        for (const x of [cx - pairW / 2 + 0.01, cx + pairW / 2 - 0.01])
          addMesh(face, new THREE.BoxGeometry(0.012, doorH, 0.004), seamMat, x, doorY, 0);
        addMesh(face, new THREE.BoxGeometry(0.006, doorH, 0.004), seamMat, cx, doorY, 0);
        for (const y of [doorY - doorH / 2, doorY + doorH / 2])
          addMesh(face, new THREE.BoxGeometry(pairW - 0.02, 0.008, 0.004), seamMat, cx, y, 0);
        for (const s of [-1, 1])
          addMesh(face, new THREE.BoxGeometry(0.02, 0.16, 0.025), handleMat, cx + s * 0.05, doorY - 0.05, 0.012);
        addMesh(face, new THREE.BoxGeometry(0.12, 0.035, 0.004), tagMat, cx - pairW / 2 + 0.12, doorY + doorH / 2 - 0.06, 0.003);
      }
    }
    mergeStaticParts(mesh);
    mesh.userData.detail =
      'Gabinete creme com portas duplas lisas, puxadores verticais, plaqueta no alto e rodapé cinza, conforme fotografia. Altura aproximada de 2,10 m a partir da foto; posição em planta conforme layout civil.';
  }
})();

// ATS de climatização na Área IBM (foto): caixas cinza presas na parede com o topo a 1,74 m (alinhado aos QCTE),
// etiquetas no alto, visor com luzes vermelha e verde, plaqueta preta embaixo; dois eletrodutos grossos e juntos
// descem ao piso presos por braçadeiras curtas e um eletroduto sobe ao forro.
(() => {
  const s1 = floors.s1;
  if (!s1) return;
  const boxMat = new THREE.MeshStandardMaterial({color: 0x868c8f, roughness: 0.5, metalness: 0.35}),
    conduitMat = new THREE.MeshStandardMaterial({color: 0x9a9fa1, roughness: 0.45, metalness: 0.4}),
    strapMat = new THREE.MeshStandardMaterial({color: 0x7b8083, roughness: 0.5, metalness: 0.4}),
    northWall = [[1370, 487], [1704, 581]],
    // Metros por unidade da planta.
    planUnit = Math.hypot(P(1, 0)[0] - P(0, 0)[0], P(1, 0)[1] - P(0, 0)[1]),
    boxH = 0.68,
    boxBottom = 1.06,
    atsWidth = 0.56,
    atsDepth = 0.24,
    // Tampa frontal desenhada: etiquetas, visor com luzes e plaqueta preta (foto).
    atsFaceMat = new THREE.MeshStandardMaterial({
      map: surface(
        (g, cw, ch) => {
          g.fillStyle = '#868c8f';
          g.fillRect(0, 0, cw, ch);
          g.fillStyle = '#f1f2ef';
          g.fillRect(12, 12, 46, 24);
          g.fillRect(cw - 34, 10, 20, 20);
          // Visor: painel branco com luzes vermelha e verde e texto.
          const px = cw * 0.5,
            py = ch * 0.1;
          g.fillRect(px, py, cw * 0.3, ch * 0.2);
          g.fillStyle = '#e0393b';
          g.beginPath();
          g.arc(px + 18, py + 12, 6, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#3fbf5a';
          g.beginPath();
          g.arc(px + 36, py + 12, 6, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#c62f2f';
          g.fillRect(px + 8, py + 24, cw * 0.3 - 16, 6);
          g.fillStyle = '#3a3f43';
          for (let i = 0; i < 3; i++) g.fillRect(px + 8, py + 36 + i * 8, cw * 0.3 - 22 - i * 8, 3);
          // Plaqueta preta com logotipo.
          g.fillStyle = '#1f2326';
          g.fillRect(cw * 0.33, ch * 0.78, cw * 0.36, ch * 0.075);
          g.fillStyle = '#e8e8e8';
          g.beginPath();
          g.arc(cw * 0.38, ch * 0.818, 6, 0, Math.PI * 2);
          g.fill();
          g.fillRect(cw * 0.44, ch * 0.805, cw * 0.18, 4);
        },
        256,
        320
      ),
      roughness: 0.5,
      metalness: 0.3
    }),
    ceiling = 2.7,
    target = new THREE.Vector3(),
    normal = new THREE.Vector3();
  // Detalhes de uma caixa ATS em coordenadas da parede: x ao longo da parede, y = altura do piso, z saindo da face.
  function atsDetails(group) {
    const top = boxBottom + boxH;
    addMesh(group, new THREE.PlaneGeometry(atsWidth - 0.004, boxH - 0.004), atsFaceMat, 0, boxBottom + boxH / 2, atsDepth + 0.002);
    for (const x of [-0.085, 0.065]) addMesh(group, new THREE.CylinderGeometry(0.035, 0.035, boxBottom, 16), conduitMat, x, boxBottom / 2, 0.06);
    for (const y of [0.22, 0.97]) {
      addMesh(group, new THREE.BoxGeometry(0.27, 0.035, 0.1), strapMat, -0.01, y, 0.06);
      for (const x of [-0.085, 0.065]) addMesh(group, new THREE.CylinderGeometry(0.041, 0.041, 0.05, 16), strapMat, x, y, 0.06);
    }
    addMesh(group, new THREE.CylinderGeometry(0.032, 0.032, ceiling - top, 16), conduitMat, -0.05, (ceiling + top) / 2, 0.08);
    addMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 0.07, 16), strapMat, -0.05, top + 0.12, 0.08);
  }
  for (const mesh of s1.equipGroup.children) {
    if (!/^ATS · climatização/.test(mesh.userData.name || '')) continue;
    const {width: w, depth: d} = mesh.geometry.parameters,
      bw = atsWidth,
      bd = atsDepth;
    // Lado voltado para dentro da sala (a parede fica do outro lado).
    const room = P(1490, 704);
    target.set(room[0] * factor, 0, room[1] * factor).sub(mesh.position);
    normal.set(0, 0, 1).applyQuaternion(mesh.quaternion);
    const out = normal.dot(target) >= 0 ? 1 : -1;
    // Encosta a caixa na face interna da parede norte (eixo de 1370,487 a 1704,581; 10 unidades de espessura),
    // calculada pela distância em planta do centro do equipamento até o eixo da parede.
    const e = s1.equipment.find(q => q.name === mesh.userData.name),
      [x1, z1] = northWall[0],
      [x2, z2] = northWall[1],
      planDistance = Math.abs((x2 - x1) * (e.z - z1) - (z2 - z1) * (e.x - x1)) / Math.hypot(x2 - x1, z2 - z1),
      wallDistance = (planDistance - 5) * planUnit,
      back = -out * (wallDistance - bd / 2 - 0.005);
    mesh.clear();
    mesh.geometry.dispose();
    mesh.geometry = new THREE.BoxGeometry(bw, boxH, bd);
    mesh.material = boxMat;
    mesh.position.y = boxBottom + boxH / 2;
    mesh.geometry.translate(0, 0, back);
    // Grupo nas coordenadas da parede: origem no piso, na face da parede, com z apontando para a sala.
    const wallSide = new THREE.Group();
    wallSide.position.set(0, -mesh.position.y, back - (out * bd) / 2);
    wallSide.rotation.y = out > 0 ? 0 : Math.PI;
    mesh.add(wallSide);
    atsDetails(wallSide);
    mergeStaticParts(mesh);
    mesh.userData.detail =
      'Caixa de transferência (ATS) da climatização presa na parede, com visor, plaqueta e eletrodutos ao piso e ao forro, conforme fotografia. Dimensões aproximadas; posição em planta conforme layout civil.';
  }
  // Quadros da foto que não constam do layout: um quadro liso maior no fim da parede norte e, na parede leste,
  // outro quadro liso e duas caixas iguais aos ATS. Elementos ilustrativos, fora da lista de equipamentos.
  const extras = new THREE.Group();
  s1.root.add(extras);
  const plateMat = new THREE.MeshStandardMaterial({
      map: surface(
        (g, cw, ch) => {
          g.fillStyle = '#f3f4f2';
          g.fillRect(0, 0, cw, ch);
          g.fillStyle = '#2f7fd1';
          g.fillRect(0, 0, cw * 0.55, ch);
        },
        64,
        32
      ),
      roughness: 0.5
    }),
    darkTagMat = new THREE.MeshStandardMaterial({color: 0x24292d, roughness: 0.5}),
    lockMat = new THREE.MeshStandardMaterial({color: 0xc9cdcf, roughness: 0.35, metalness: 0.6});
  function wallBox([x1, z1], [x2, z2], t, inward, {bw, bh, bd, bottom, ats}) {
    // Ponto no eixo da parede (fração t do trecho) deslocado até a face interna (parede com 10 unidades de espessura).
    const ux = x2 - x1,
      uz = z2 - z1,
      len = Math.hypot(ux, uz),
      nx = (-uz / len) * inward,
      nz = (ux / len) * inward,
      at = P(x1 + ux * t + nx * 5, z1 + uz * t + nz * 5),
      ref = P(x1 + ux * t + nx * 6, z1 + uz * t + nz * 6),
      dx = ref[0] - at[0],
      dz = ref[1] - at[1],
      k = Math.hypot(dx, dz),
      g = new THREE.Group();
    g.position.set(at[0] + (dx / k) * 0.005, 0, at[1] + (dz / k) * 0.005);
    g.rotation.y = Math.atan2(dx, dz);
    extras.add(g);
    const top = bottom + bh,
      face = bd + 0.003;
    addMesh(g, new THREE.BoxGeometry(bw, bh, bd), boxMat, 0, bottom + bh / 2, bd / 2);
    if (ats) {
      atsDetails(g);
      return;
    }
    // Quadro QCTE (foto): plaqueta azul e branca no alto à esquerda, etiqueta escura à direita, dois fechos na borda
    // direita; embaixo, eletroduto fino à esquerda e eletrocalha grossa à direita com derivação lateral; nada sobe ao forro.
    addMesh(g, new THREE.PlaneGeometry(0.09, 0.045), plateMat, -bw / 2 + 0.1, top - 0.07, face);
    addMesh(g, new THREE.PlaneGeometry(0.035, 0.035), darkTagMat, bw / 2 - 0.06, top - 0.06, face);
    for (const y of [top - 0.27, bottom + 0.27]) {
      const lock = addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.012, 14), lockMat, bw / 2 - 0.05, y, face + 0.004);
      lock.rotation.x = Math.PI / 2;
    }
    addMesh(g, new THREE.CylinderGeometry(0.016, 0.016, bottom, 12), conduitMat, -bw * 0.3, bottom / 2, 0.06);
    addMesh(g, new THREE.BoxGeometry(0.1, bottom, 0.08), conduitMat, bw * 0.22, bottom / 2, 0.07);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.035, 0.035), conduitMat, bw * 0.22 - 0.075, bottom * 0.35, 0.07);
  }
  const north = northWall,
    east = [[1704, 581], [1425, 1368]],
    small = {bw: atsWidth, bh: boxH, bd: atsDepth, bottom: boxBottom, ats: true},
    large = {bw: 0.7, bh: 1.2, bd: 0.28, bottom: 0.55, ats: false};
  // Posições lidas das marcações da planta civil: QCTE-03 depois do ATS-FC-10 na parede norte; na leste, o QCTE junto
  // ao canto, seguido do ATS-08 e do ATS-09.
  wallBox(...north, 0.79, 1, large);
  wallBox(...east, 0.042, 1, large);
  wallBox(...east, 0.092, 1, small);
  wallBox(...east, 0.127, 1, small);
  mergeStaticParts(extras);
})();
