// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, stage, cv, renderer, scene, camera, center, P, factor, height, current, mode, floors,
//     clearSelection, setFloor, resize, button
// ----
'use strict';
let fourFloors = false,
  expandedView = false;
const tileOrder = ['cob', 'ter', 's1', 's2'];
const tileViews = tileOrder.map(() => ({
  theta: Math.atan2(0.23, 0.44),
  phi: Math.acos(0.87 / Math.hypot(0.23, 0.87, 0.44)),
  zoom: 1,
  pan: new THREE.Vector3(),
  move: false
}));
const tileCameras = tileOrder.map(() => new THREE.PerspectiveCamera(48, 1, 0.04, 600));
const toolbar = document.createElement('div');
toolbar.id = 'viewToolbar';
toolbar.innerHTML =
  '<strong>Virtual Simulator</strong><button id="switchFour">4 pavimentos</button><button id="switchStack">Vista conjunta</button><button id="exitExpanded">Sair da tela cheia</button>';
stage.append(toolbar);
const tiles = document.createElement('div');
tiles.id = 'floorTiles';
for (const [i, id] of tileOrder.entries()) {
  const tile = document.createElement('div');
  tile.className = 'floorTile';
  tile.innerHTML =
    '<button class="openFloor">' +
    floors[id].name +
    ' ↗</button><small>Arraste para girar · Rolagem para zoom</small><div class="tileControls"><button data-action="in" title="Aproximar" aria-label="Aproximar ' +
    floors[id].name +
    '">+</button><button data-action="out" title="Afastar" aria-label="Afastar ' +
    floors[id].name +
    '">−</button><button data-action="move" title="Arrastar para deslocar" aria-label="Deslocar ' +
    floors[id].name +
    '" aria-pressed="false">Mover</button><button data-action="reset" title="Reenquadrar este pavimento" aria-label="Reenquadrar ' +
    floors[id].name +
    '">↺</button></div>';
  tile.querySelector('.openFloor').onclick = () => {
    leaveFour();
    setFloor(id);
  };
  tile.querySelectorAll('[data-action]').forEach(
    button =>
      (button.onclick = () => {
        const state = tileViews[i];
        switch (button.dataset.action) {
          case 'in':
            state.zoom = Math.max(0.25, state.zoom / 1.2);
            break;
          case 'out':
            state.zoom = Math.min(4, state.zoom * 1.2);
            break;
          case 'move':
            state.move = !state.move;
            button.classList.toggle('active', state.move);
            button.setAttribute('aria-pressed', String(state.move));
            break;
          case 'reset':
            state.theta = Math.atan2(0.23, 0.44);
            state.phi = Math.acos(0.87 / Math.hypot(0.23, 0.87, 0.44));
            state.zoom = 1;
            state.pan.set(0, 0, 0);
            break;
        }
      })
  );
  tiles.append(tile);
}
stage.append(tiles);
function setFour() {
  setFloor('all');
  fourFloors = true;
  document.body.classList.add('four-floors');
  document.body.classList.remove('menu');
  clearSelection();
}
function leaveFour() {
  fourFloors = false;
  document.body.classList.remove('four-floors');
}
$('fourFloorsBtn').onclick = $('switchFour').onclick = setFour;
$('switchStack').onclick = () => {
  leaveFour();
  setFloor('all');
};
$('floorSelect').addEventListener('change', leaveFour);
$('walkBtn').addEventListener('click', leaveFour);
$('orbitBtn').addEventListener('click', leaveFour);
$('resetBtn').addEventListener('click', leaveFour);
function setExpanded(value) {
  expandedView = value;
  document.body.classList.toggle('expanded-view', value);
  document.body.classList.remove('menu');
  requestAnimationFrame(resize);
}
async function toggleExpanded() {
  if (expandedView) {
    setExpanded(false);
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
  } else {
    setExpanded(true);
    try {
      await document.documentElement.requestFullscreen();
    } catch (e) {
      /* A área da janela continua expandida quando a API não está disponível. */
    }
  }
}
$('fullBtn').onclick = $('expandViewBtn').onclick = $('exitExpanded').onclick = toggleExpanded;
document.addEventListener('fullscreenchange', () => {
  // Na tela cheia do navegador a barra superior some (sai-se com Esc); sem a API ela continua visível.
  document.body.classList.toggle('native-fullscreen', !!document.fullscreenElement);
  if (!document.fullscreenElement && expandedView) setExpanded(false);
  else requestAnimationFrame(resize);
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && expandedView && !document.fullscreenElement) setExpanded(false);
});
function cameraForFloor(cam, id, aspect) {
  const f = floors[id];
  const bounds = new THREE.Box3();
  for (const pt of f.footprint) {
    const p = P(...pt);
    bounds.expandByPoint(new THREE.Vector3(p[0] * factor, 0, p[1] * factor));
    bounds.expandByPoint(new THREE.Vector3(p[0] * factor, height + 1, p[1] * factor));
  }
  const center = bounds.getCenter(new THREE.Vector3());
  const state = tileViews[tileOrder.indexOf(id)];
  const direction = new THREE.Vector3(
    Math.sin(state.phi) * Math.sin(state.theta),
    Math.cos(state.phi),
    Math.sin(state.phi) * Math.cos(state.theta)
  );
  cam.aspect = aspect;
  cam.position.copy(center).add(direction);
  cam.lookAt(center);
  cam.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0),
    up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
  const ty = Math.tan((cam.fov * Math.PI) / 360),
    tx = ty * aspect;
  let distance = 1;
  for (const x of [bounds.min.x, bounds.max.x])
    for (const y of [bounds.min.y, bounds.max.y])
      for (const z of [bounds.min.z, bounds.max.z]) {
        const v = new THREE.Vector3(x, y, z).sub(center),
          depth = v.dot(direction);
        distance = Math.max(distance, depth + Math.abs(v.dot(right)) / tx, depth + Math.abs(v.dot(up)) / ty);
      }
  center.add(state.pan);
  cam.position.copy(center).addScaledVector(direction, distance * 1.15 * state.zoom);
  cam.lookAt(center);
  cam.updateProjectionMatrix();
}
window.renderModel = () => {
  if (fourFloors && (current !== 'all' || mode !== 'orbit')) leaveFour();
  if (!fourFloors) {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, stage.clientWidth, stage.clientHeight);
    renderer.render(scene, camera);
    return;
  }
  const w = stage.clientWidth,
    h = stage.clientHeight,
    top = tiles.offsetTop,
    tileW = (w - 28) / 2,
    tileH = (h - top - 18) / 2;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, w, h);
  renderer.clear();
  renderer.setScissorTest(true);
  const states = Object.values(floors).map(f => ({
    f,
    visible: f.root.visible,
    y: f.root.position.y,
    labels: f.labelGroup.visible
  }));
  for (let i = 0; i < 4; i++) {
    const id = tileOrder[i];
    for (const f of Object.values(floors)) {
      f.root.visible = f.id === id;
      f.root.position.y = 0;
      f.labelGroup.visible = false;
    }
    const x = 10 + (i % 2) * (tileW + 8),
      y = h - top - (Math.floor(i / 2) + 1) * tileH - Math.floor(i / 2) * 8;
    renderer.setViewport(x, y, tileW, tileH);
    renderer.setScissor(x, y, tileW, tileH);
    cameraForFloor(tileCameras[i], id, tileW / tileH);
    renderer.render(scene, tileCameras[i]);
  }
  for (const s of states) {
    s.f.root.visible = s.visible;
    s.f.root.position.y = s.y;
    s.f.labelGroup.visible = s.labels;
  }
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, w, h);
};
let tileDrag = null;
function tileAt(e) {
  const elements = [...tiles.children];
  return elements.findIndex(tile => {
    const r = tile.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  });
}
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture', 'wheel'])
  cv.addEventListener(
    type,
    e => {
      if (!fourFloors) {
        tileDrag = null;
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (type === 'wheel') {
        const i = tileAt(e);
        if (i >= 0) tileViews[i].zoom = THREE.MathUtils.clamp(tileViews[i].zoom * Math.exp(e.deltaY * 0.001), 0.25, 4);
        return;
      }
      if (type === 'pointerdown') {
        if (tileDrag) return;
        const i = tileAt(e);
        if (i < 0) return;
        tileDrag = {
          i,
          x: e.clientX,
          y: e.clientY,
          id: e.pointerId,
          pan: e.button === 2 || e.shiftKey || tileViews[i].move
        };
        cv.setPointerCapture(e.pointerId);
        return;
      }
      if (type === 'pointermove' && tileDrag && tileDrag.id === e.pointerId) {
        const d = tileDrag,
          v = tileViews[d.i],
          dx = e.clientX - d.x,
          dy = e.clientY - d.y;
        d.x = e.clientX;
        d.y = e.clientY;
        if (d.pan) {
          const cam = tileCameras[d.i],
            size = tiles.children[d.i].getBoundingClientRect();
          cam.updateMatrixWorld();
          const k =
            (cam.position.distanceTo(v.pan) * 2 * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, size.height);
          const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0),
            up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
          v.pan.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
        } else {
          v.theta -= dx * 0.006;
          v.phi = THREE.MathUtils.clamp(v.phi + dy * 0.005, 0.08, 1.5);
        }
        return;
      }
      if (
        tileDrag &&
        e.pointerId === tileDrag.id &&
        ['pointerup', 'pointercancel', 'lostpointercapture'].includes(type)
      ) {
        tileDrag = null;
        if (cv.hasPointerCapture(e.pointerId)) cv.releasePointerCapture(e.pointerId);
      }
    },
    {capture: true, passive: false}
  );
window.addEventListener('blur', () => (tileDrag = null));
window.multiViewDebug = {
  setFour,
  leaveFour,
  getFour: () => fourFloors,
  getExpanded: () => expandedView,
  cameras: tileCameras,
  views: tileViews
};
