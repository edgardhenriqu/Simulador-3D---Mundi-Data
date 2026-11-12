// ---- Dependências (os scripts compartilham variáveis globais) ----
// Usa de modelo.js: floors, labelSprites, visible
// Usa de visual.js: visualVibrations (retira e devolve itens)
// Usado por: cenario.js (window.cenarioVisual.update)
// ----
'use strict';
// Reflexo do cenário DEMONSTRATIVO na vista 3D: cor do ponto das etiquetas de ambiente, sinalizador luminoso sobre os
// equipamentos de cada sistema, brilho pulsante em falha e motores parados. Sem ligação com sensores reais.
(() => {
  const colors = {
    normal: {dot: '#22c55e', border: 'rgba(148,163,184,.35)', hex: 0x22c55e},
    alerta: {dot: '#f59e0b', border: 'rgba(245,158,11,.75)', hex: 0xf59e0b},
    falha: {dot: '#ef4444', border: 'rgba(239,68,68,.9)', hex: 0xef4444}
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const equipmentEntries = []; // {mesh, beacon, lamp, glow, original, tinted}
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
  function entryFor(mesh) {
    let entry = equipmentEntries.find(x => x.mesh === mesh);
    if (entry) return entry;
    // Topo real do equipamento, incluindo acabamentos acrescentados por outros scripts (ex.: cobertura dos geradores).
    mesh.updateWorldMatrix(true, true);
    const top = new THREE.Box3().setFromObject(mesh).max.y,
      center = new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld).y;
    const beacon = new THREE.Group();
    beacon.position.set(0, top - center + 0.16, 0);
    const lamp = new THREE.Mesh(
      lampGeometry,
      new THREE.MeshStandardMaterial({color: 0x111827, emissive: 0x22c55e, emissiveIntensity: 2, roughness: 0.3})
    );
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({map: glowTexture, color: 0x22c55e, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})
    );
    glow.scale.set(0.9, 0.9, 1);
    glow.position.y = 0.04;
    glow.raycast = () => {}; // não interfere no clique sobre o equipamento
    lamp.raycast = () => {};
    beacon.add(lamp, glow);
    beacon.visible = false;
    mesh.add(beacon);
    entry = {mesh, beacon, lamp, glow, original: mesh.material, tinted: null, level: 'normal'};
    equipmentEntries.push(entry);
    return entry;
  }

  // Vibração dos geradores: retirada da animação enquanto o sistema está no nível "parados".
  const pausedVibrations = [];
  function setStopped(meshes, stopped) {
    if (typeof visualVibrations === 'undefined') return;
    if (stopped) {
      for (let i = visualVibrations.length - 1; i >= 0; i--) {
        const v = visualVibrations[i];
        if (meshes.includes(v.mesh.parent) || meshes.includes(v.mesh)) {
          v.mesh.position.y = v.y;
          pausedVibrations.push(...visualVibrations.splice(i, 1));
        }
      }
    } else {
      for (let i = pausedVibrations.length - 1; i >= 0; i--) {
        const v = pausedVibrations[i];
        if (meshes.includes(v.mesh.parent) || meshes.includes(v.mesh)) visualVibrations.push(...pausedVibrations.splice(i, 1));
      }
    }
  }

  let labelStates = new Map(); // etiqueta -> nível
  function update(states, started) {
    labelStates = new Map();
    for (const st of states) {
      for (const text of st.system.rotulos || []) labelStates.set(text, st.nivel);
      const meshes = equipmentFor(st.system);
      for (const mesh of meshes) {
        const entry = entryFor(mesh);
        entry.level = st.nivel;
        entry.beacon.visible = started;
        const hex = colors[st.nivel].hex;
        entry.lamp.material.emissive.setHex(hex);
        entry.glow.material.color.setHex(hex);
        // Brilho no corpo do equipamento só em alerta/falha; em normal volta o material original (compartilhado).
        if (started && st.nivel !== 'normal') {
          if (!entry.tinted) {
            entry.tinted = entry.original.clone();
            entry.tinted.emissive = new THREE.Color(0x000000);
          }
          entry.tinted.emissive.setHex(hex);
          entry.tinted.emissiveIntensity = st.nivel === 'falha' ? 0.35 : 0.18;
          mesh.material = entry.tinted;
        } else mesh.material = entry.original;
      }
      setStopped(meshes, started && st.system.parados === st.nivel);
    }
    paintLabels();
  }

  // Etiquetas: em falha o ponto pisca (duas vezes por segundo); com movimento reduzido fica vermelho fixo.
  let blinkOn = true;
  function paintLabels() {
    for (const sp of labelSprites) {
      if (sp.userData.floorLabel || !sp.userData.setDot) continue;
      const level = labelStates.get(sp.userData.text) || 'normal';
      const c = colors[level];
      const dot = level === 'falha' && !blinkOn ? '#7f1d1d' : c.dot;
      sp.userData.setDot(dot, c.border);
    }
  }
  setInterval(() => {
    if (reduceMotion) return;
    blinkOn = !blinkOn;
    if ([...labelStates.values()].includes('falha')) paintLabels();
  }, 500);

  // Pulso do sinalizador e do brilho em falha.
  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden) return;
    const pulse = reduceMotion ? 1 : 0.5 + 0.5 * Math.sin(now / 160);
    for (const e of equipmentEntries) {
      if (!e.beacon.visible || !visible(e.beacon)) continue;
      if (e.level === 'falha') {
        e.lamp.material.emissiveIntensity = 1 + 3 * pulse;
        e.glow.material.opacity = 0.35 + 0.65 * pulse;
        e.glow.scale.setScalar(1 + 0.9 * pulse);
        if (e.tinted && e.mesh.material === e.tinted) e.tinted.emissiveIntensity = 0.12 + 0.4 * pulse;
      } else {
        e.lamp.material.emissiveIntensity = 2.2;
        e.glow.material.opacity = e.level === 'alerta' ? 0.8 : 0.55;
        e.glow.scale.setScalar(e.level === 'alerta' ? 1.3 : 1);
      }
    }
  }
  requestAnimationFrame(animate);

  window.cenarioVisual = {update};
})();
