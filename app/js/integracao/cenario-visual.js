// ---- Dependências (os scripts compartilham variáveis globais) ----
// Usa de modelo.js: floors, labelSprites, visible, scene, sun
// Usa de visual.js: visualVibrations (retira e devolve itens)
// Usado por: cenario.js (window.cenarioVisual.update)
// ----
'use strict';
// Reflexo do cenário DEMONSTRATIVO na vista 3D: cor do ponto das etiquetas de ambiente, sinalizador luminoso sobre os
// equipamentos de cada sistema, brilho pulsante em falha, motores parados, iluminação reduzida e caminho da energia.
// Sem ligação com sensores reais.
(() => {
  const colors = {
    normal: {dot: '#22c55e', border: 'rgba(148,163,184,.35)', hex: 0x22c55e},
    alerta: {dot: '#f59e0b', border: 'rgba(245,158,11,.75)', hex: 0xf59e0b},
    falha: {dot: '#ef4444', border: 'rgba(239,68,68,.9)', hex: 0xef4444}
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byPrefix = (name, prefixes) => (prefixes || []).some(p => name.startsWith(p));

  // Brilho do sinalizador: gradiente radial branco, tingido pela cor do material.
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 64;
  const g = glowCanvas.getContext('2d'),
    radial = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  radial.addColorStop(0, 'rgba(255,255,255,1)');
  radial.addColorStop(0.25, 'rgba(255,255,255,.65)');
  radial.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = radial;
  g.fillRect(0, 0, 64, 64);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  const lampGeometry = new THREE.CylinderGeometry(0.13, 0.16, 0.24, 16);

  // ---- Equipamentos de cada sistema ----
  function findMesh(name) {
    for (const f of Object.values(floors)) {
      const i = f.equipment.findIndex(e => e.name === name);
      if (i >= 0 && f.equipGroup.children[i]) return {mesh: f.equipGroup.children[i], floor: f};
    }
    return null;
  }
  function equipmentFor(system) {
    if (!system._meshes) {
      system._meshes = [];
      for (const f of Object.values(floors))
        f.equipment.forEach((e, i) => {
          const mesh = f.equipGroup.children[i];
          if (mesh && byPrefix(e.name, system.equipamentos)) system._meshes.push(mesh);
        });
    }
    return system._meshes;
  }
  const entries = new Map(); // mesh -> {mesh, original, beacon?, lamp?, glow?, level}
  function entryFor(mesh, withBeacon) {
    let entry = entries.get(mesh);
    if (!entry) {
      entry = {mesh, original: mesh.material, level: 'normal'};
      entries.set(mesh, entry);
    }
    if (withBeacon && !entry.beacon) {
      // Topo real do equipamento, incluindo acabamentos acrescentados por outros scripts (ex.: cobertura dos geradores).
      mesh.updateWorldMatrix(true, true);
      const top = new THREE.Box3().setFromObject(mesh).max.y,
        center = new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld).y;
      entry.beacon = new THREE.Group();
      entry.beacon.position.set(0, top - center + 0.16, 0);
      entry.lamp = new THREE.Mesh(
        lampGeometry,
        new THREE.MeshStandardMaterial({color: 0x111827, emissive: 0x22c55e, emissiveIntensity: 2, roughness: 0.3})
      );
      entry.glow = new THREE.Sprite(
        new THREE.SpriteMaterial({map: glowTexture, color: 0x22c55e, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})
      );
      entry.glow.position.y = 0.04;
      entry.glow.raycast = () => {}; // não interfere no clique sobre o equipamento
      entry.lamp.raycast = () => {};
      entry.beacon.add(entry.lamp, entry.glow);
      entry.beacon.visible = false;
      mesh.add(entry.beacon);
    }
    return entry;
  }
  // Brilho no corpo: um material tingido por (material original, sistema), compartilhado por todos os equipamentos
  // do grupo — os 97 racks usam um só.
  const tints = new Map();
  function tintFor(original, key) {
    const id = original.uuid + '|' + key;
    if (!tints.has(id)) {
      const tinted = original.clone();
      tinted.emissive = new THREE.Color(0x000000);
      tints.set(id, {material: tinted, level: 'normal', used: false});
    }
    return tints.get(id);
  }

  // Vibração dos geradores: retirada da animação enquanto o sistema está no nível "parados".
  const pausedVibrations = [];
  function resumeVibrations() {
    if (typeof visualVibrations === 'undefined') return;
    visualVibrations.push(...pausedVibrations.splice(0));
  }
  function stopVibrations(meshes) {
    if (typeof visualVibrations === 'undefined') return;
    for (let i = visualVibrations.length - 1; i >= 0; i--) {
      const v = visualVibrations[i];
      if (meshes.includes(v.mesh.parent) || meshes.includes(v.mesh)) {
        v.mesh.position.y = v.y;
        pausedVibrations.push(...visualVibrations.splice(i, 1));
      }
    }
  }

  // ---- Iluminação: cai com a rede e volta com os geradores (fator de 0.3 a 1) ----
  const hemisphere = scene.children.find(o => o.isHemisphereLight);
  let lightBase = null,
    lightTarget = 1,
    lightNow = 1;
  function applyLight() {
    if (!lightBase) lightBase = {sun: sun.intensity, hemisphere: hemisphere ? hemisphere.intensity : 0};
    sun.intensity = lightBase.sun * lightNow;
    if (hemisphere) hemisphere.intensity = lightBase.hemisphere * (0.25 + 0.75 * lightNow);
    if ('environmentIntensity' in scene) scene.environmentIntensity = lightNow;
  }

  // ---- Caminho da energia: linha entre equipamentos com pontos correndo; a cor segue o estado do sistema ----
  const pathY = 2.4;
  let paths = [],
    pathsKey = '';
  const dotGeometry = new THREE.SphereGeometry(0.11, 10, 8);
  function clearPaths() {
    for (const p of paths) {
      p.group.parent?.remove(p.group);
      p.group.traverse(o => o.geometry && o.geometry !== dotGeometry && o.geometry.dispose());
      p.material.dispose();
      p.dotMaterial.dispose();
    }
    paths = [];
  }
  function buildPaths(definitions) {
    clearPaths();
    for (const def of definitions) {
      const found = (def.pontos || []).map(findMesh).filter(Boolean);
      // Só liga equipamentos do mesmo pavimento do primeiro ponto.
      const points = found.filter(x => x.floor === found[0].floor).map(x => new THREE.Vector3(x.mesh.position.x, pathY, x.mesh.position.z));
      if (points.length < 2) continue;
      const material = new THREE.MeshBasicMaterial({color: 0x22c55e, transparent: true, opacity: 0.55, depthTest: false});
      const dotMaterial = new THREE.MeshBasicMaterial({color: 0x22c55e, transparent: true, depthTest: false});
      const group = new THREE.Group();
      group.renderOrder = 15;
      const lengths = [];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i],
          length = a.distanceTo(b);
        lengths.push(length);
        const segment = new THREE.Mesh(new THREE.BoxGeometry(length, 0.07, 0.07), material);
        segment.position.copy(a).add(b).multiplyScalar(0.5);
        segment.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
        segment.renderOrder = 15;
        segment.raycast = () => {};
        group.add(segment);
      }
      const totalLength = lengths.reduce((s, l) => s + l, 0);
      const dots = [];
      for (let i = 0; i < Math.max(3, Math.round(totalLength / 1.4)); i++) {
        const dot = new THREE.Mesh(dotGeometry, dotMaterial);
        dot.renderOrder = 16;
        dot.raycast = () => {};
        group.add(dot);
        dots.push(dot);
      }
      group.visible = false;
      found[0].floor.equipGroup.add(group);
      paths.push({system: def.sistema, group, material, dotMaterial, points, lengths, totalLength, dots, level: 'normal'});
    }
  }
  function placeDot(path, dot, distance) {
    let d = distance;
    for (let i = 0; i < path.lengths.length; i++) {
      if (d <= path.lengths[i] || i === path.lengths.length - 1) {
        dot.position.lerpVectors(path.points[i], path.points[i + 1], Math.min(1, d / path.lengths[i]));
        return;
      }
      d -= path.lengths[i];
    }
  }

  // ---- Atualização a cada mudança de estado ----
  let labelStates = new Map(); // etiqueta -> nível
  function update(states, started, extra = {}) {
    // Volta tudo ao normal antes de aplicar: o cenário pode ter sido trocado.
    for (const entry of entries.values()) {
      if (entry.beacon) entry.beacon.visible = false;
      entry.mesh.material = entry.original;
      entry.level = 'normal';
    }
    for (const t of tints.values()) t.used = false;
    resumeVibrations();
    labelStates = new Map();

    for (const st of states) {
      const system = st.system,
        withBeacon = system.sinalizadores !== false,
        hex = colors[st.nivel].hex;
      for (const text of system.rotulos || []) labelStates.set(text, st.nivel);
      const meshes = equipmentFor(system);
      for (const mesh of meshes) {
        const entry = entryFor(mesh, withBeacon);
        entry.level = st.nivel;
        if (entry.beacon) {
          entry.beacon.visible = started;
          entry.lamp.material.emissive.setHex(hex);
          entry.glow.material.color.setHex(hex);
        }
        // Brilho no corpo só em alerta ou falha; em normal fica o material original.
        if (started && st.nivel !== 'normal' && !Array.isArray(entry.original)) {
          const tint = tintFor(entry.original, system.nome);
          tint.level = st.nivel;
          tint.used = true;
          tint.material.emissive.setHex(hex);
          tint.material.emissiveIntensity = st.nivel === 'falha' ? 0.35 : 0.18;
          mesh.material = tint.material;
        }
      }
      if (started && system.parados === st.nivel) stopVibrations(meshes);
    }
    paintLabels();

    lightTarget = started ? (extra.luz ?? 1) : 1;
    const key = JSON.stringify(extra.caminhos || []);
    if (key !== pathsKey) {
      pathsKey = key;
      buildPaths(extra.caminhos || []);
    }
    for (const p of paths) {
      p.level = states.find(s => s.system.nome === p.system)?.nivel || 'normal';
      p.group.visible = started;
      p.material.color.setHex(colors[p.level].hex);
      p.dotMaterial.color.setHex(colors[p.level].hex);
      for (const dot of p.dots) dot.visible = p.level !== 'falha';
    }
  }

  // Etiquetas: em falha o ponto pisca (duas vezes por segundo); com movimento reduzido fica vermelho fixo.
  let blinkOn = true;
  function paintLabels() {
    for (const sp of labelSprites) {
      if (sp.userData.floorLabel || !sp.userData.setDot) continue;
      const level = labelStates.get(sp.userData.text) || 'normal';
      const c = colors[level];
      sp.userData.setDot(level === 'falha' && !blinkOn ? '#7f1d1d' : c.dot, c.border);
    }
  }
  setInterval(() => {
    if (reduceMotion) return;
    blinkOn = !blinkOn;
    if ([...labelStates.values()].includes('falha')) paintLabels();
  }, 500);

  // ---- Animação: pulso em falha, pontos do caminho e transição da luz ----
  let previous = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    if (document.hidden) return;
    const pulse = reduceMotion ? 1 : 0.5 + 0.5 * Math.sin(now / 160);
    for (const e of entries.values()) {
      if (!e.beacon || !e.beacon.visible || !visible(e.beacon)) continue;
      if (e.level === 'falha') {
        e.lamp.material.emissiveIntensity = 1 + 3 * pulse;
        e.glow.material.opacity = 0.35 + 0.65 * pulse;
        e.glow.scale.setScalar(1 + 0.9 * pulse);
      } else {
        e.lamp.material.emissiveIntensity = 2.2;
        e.glow.material.opacity = e.level === 'alerta' ? 0.8 : 0.55;
        e.glow.scale.setScalar(e.level === 'alerta' ? 1.3 : 1);
      }
    }
    for (const t of tints.values()) if (t.used && t.level === 'falha') t.material.emissiveIntensity = 0.12 + 0.4 * pulse;
    for (const p of paths) {
      if (!p.group.visible) continue;
      if (p.level === 'falha') {
        p.material.opacity = 0.25 + 0.45 * pulse;
        continue;
      }
      p.material.opacity = 0.55;
      const flow = reduceMotion ? 0 : (now / 1000) * (p.level === 'alerta' ? 0.6 : 1.6);
      p.dots.forEach((dot, i) => placeDot(p, dot, (((i / p.dots.length) * p.totalLength + flow) % p.totalLength + p.totalLength) % p.totalLength));
    }
    if (Math.abs(lightNow - lightTarget) > 0.002) {
      lightNow = reduceMotion ? lightTarget : lightNow + (lightTarget - lightNow) * Math.min(1, dt * 3);
      applyLight();
    } else if (lightNow !== lightTarget) {
      lightNow = lightTarget;
      applyLight();
    }
  }
  requestAnimationFrame(animate);

  window.cenarioVisual = {update};
})();
