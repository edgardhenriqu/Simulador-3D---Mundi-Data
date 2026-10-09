// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: DATA, $, scene, building, baseScale, P, factor (altera), height (altera), cut (altera), current,
//     mode, theta (altera), phi (altera), dist (altera), target, eye, yaw (altera), pitch (altera), floors,
//     pickables, selected (altera), frameCamera, layers, status, clearSelection, setFloor, setMode, wallsHeight,
//     showObject, free, normalized
// Usado por: visual.js. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.
// ----
'use strict';
const STORE = 'mundidata-v1',
  layerIds = ['walls', 'equipment', 'labels', 'civil', 'climate', 'floorDetection', 'ceilingDetection'];
let savedViews = [],
  lastSession = null;
try {
  if (!localStorage.getItem(STORE)) {
    const oldKey = Object.keys(localStorage).find(k => k.startsWith('mundidata-') && k.endsWith('-v1') && k !== STORE);
    if (oldKey) {
      localStorage.setItem(STORE, localStorage.getItem(oldKey));
      localStorage.removeItem(oldKey);
    }
  }
} catch (e) {}
function notice(s) {
  $('saveNotice').textContent = s;
}
try {
  const data = JSON.parse(localStorage.getItem(STORE) || '{}');
  savedViews = Array.isArray(data.views)
    ? data.views.filter(v => validState(v.state) && typeof v.name === 'string').slice(0, 100)
    : [];
  lastSession = validState(data.last) ? data.last : null;
} catch (e) {
  notice('Não foi possível recuperar as preferências salvas.');
}
function validState(s) {
  return (
    !!s &&
    ['all', 's2', 's1', 'ter', 'cob'].includes(s.floor) &&
    ['orbit', 'walk', 'top'].includes(s.mode) &&
    !(s.floor === 'all' && s.mode !== 'orbit') &&
    ['theta', 'phi', 'dist', 'yaw', 'pitch', 'height', 'factor', 'cut'].every(k => Number.isFinite(s[k])) &&
    s.height >= 2.2 &&
    s.height <= 6 &&
    s.factor >= 0.25 &&
    s.factor <= 2 &&
    s.cut >= 0.15 &&
    s.cut <= 1 &&
    s.dist >= 4 &&
    s.dist <= 640 &&
    s.phi >= 0 &&
    s.phi <= Math.PI &&
    Math.abs(s.pitch) <= 1.3 &&
    ['target', 'eye'].every(
      k => Array.isArray(s[k]) && s[k].length === 3 && s[k].every(n => Number.isFinite(n) && Math.abs(n) < 2000)
    ) &&
    s.layers &&
    layerIds.every(k => typeof s.layers[k] === 'boolean')
  );
}
function capture() {
  return {
    floor: current,
    mode,
    theta,
    phi,
    dist,
    yaw,
    pitch,
    height,
    factor,
    cut,
    target: target.toArray(),
    eye: eye.toArray(),
    layers: Object.fromEntries(layerIds.map(id => [id, $(id).checked]))
  };
}
function persist() {
  try {
    localStorage.setItem(STORE, JSON.stringify({views: savedViews, last: lastSession}));
    return true;
  } catch (e) {
    notice('Armazenamento indisponível. Use Exportar backup para guardar suas vistas.');
    return false;
  }
}
function restore(s) {
  if (!validState(s)) throw new Error('Vista inválida.');
  height = s.height;
  factor = s.factor;
  cut = s.cut;
  $('height').value = height;
  $('scale').value = factor;
  $('cut').value = Math.round(cut * 100);
  $('cutValue').textContent = Math.round(cut * 100) + '%';
  building.scale.set(factor, 1, factor);
  layerIds.forEach(id => ($(id).checked = s.layers[id]));
  wallsHeight();
  setFloor(s.floor);
  setMode(s.mode);
  theta = s.theta;
  phi = s.phi;
  dist = s.dist;
  yaw = s.yaw;
  pitch = s.pitch;
  target.fromArray(s.target);
  if (s.mode !== 'walk' || free(s.eye[0], s.eye[2])) eye.fromArray(s.eye);
  clearSelection();
  layers();
  status();
  frameCamera();
}
$('resumeBtn').disabled = !lastSession;
$('resumeBtn').onclick = () => {
  if (lastSession) restore(lastSession);
};
function remember() {
  lastSession = capture();
  persist();
  $('resumeBtn').disabled = false;
}
setInterval(remember, 15000);
window.addEventListener('pagehide', remember);
function drawViews() {
  const list = $('viewsList');
  list.replaceChildren();
  if (!savedViews.length) {
    const p = document.createElement('p');
    p.className = 'small';
    p.textContent = 'Nenhuma vista salva. Escolha um enquadramento e dê um nome a ele.';
    list.append(p);
  }
  savedViews.forEach((v, i) => {
    const row = document.createElement('div');
    row.className = 'viewRow';
    const open = document.createElement('button');
    open.textContent = v.name;
    const small = document.createElement('small');
    small.textContent =
      (floors[v.state.floor]?.name || 'Todos os pavimentos') +
      ' · ' +
      (v.state.mode === 'walk' ? 'Caminhada' : 'Vista geral');
    open.append(small);
    open.onclick = () => {
      restore(v.state);
      $('viewsDialog').close();
    };
    const remove = document.createElement('button');
    remove.textContent = 'Excluir';
    remove.setAttribute('aria-label', 'Excluir vista ' + v.name);
    remove.onclick = () => {
      savedViews.splice(i, 1);
      persist();
      drawViews();
    };
    row.append(open, remove);
    list.append(row);
  });
}
$('viewsBtn').onclick = () => {
  drawViews();
  $('viewsMessage').textContent = '';
  $('viewsDialog').showModal();
};
$('saveView').onclick = () => {
  const name = $('viewName').value.trim();
  if (!name) {
    $('viewsMessage').textContent = 'Digite um nome para a vista.';
    return;
  }
  if (savedViews.length >= 100) {
    $('viewsMessage').textContent = 'Limite de 100 vistas. Exporte um backup e exclua uma vista.';
    return;
  }
  savedViews.push({name: name.slice(0, 80), state: capture()});
  lastSession = capture();
  const ok = persist();
  $('viewsMessage').textContent = ok
    ? 'Vista salva neste computador.'
    : 'Vista criada nesta sessão. Exporte um backup para guardar.';
  $('viewName').value = '';
  drawViews();
};
function download(name, body, type) {
  const u = URL.createObjectURL(new Blob([body], {type}));
  const a = document.createElement('a');
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 3000);
}
$('exportViews').onclick = () =>
  download(
    'MundiData-vistas.json',
    JSON.stringify(
      {format: 'MundiData3D', version: 1, project: 'TOTV020A02', views: savedViews, last: capture()},
      null,
      2
    ),
    'application/json'
  );
$('importViews').onclick = () => $('backupFile').click();
$('backupFile').onchange = async e => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1000000) throw new Error('Backup muito grande. O limite é 1 MB.');
    const data = JSON.parse(await file.text());
    if (
      data.format !== 'MundiData3D' ||
      data.version !== 1 ||
      data.project !== 'TOTV020A02' ||
      !Array.isArray(data.views) ||
      data.views.length > 100 ||
      data.views.some(
        v => typeof v.name !== 'string' || !v.name.trim() || v.name.length > 80 || !validState(v.state)
      ) ||
      (data.last && !validState(data.last))
    )
      throw new Error('O arquivo não é um backup válido deste projeto.');
    const add = data.views.filter(
      v => !savedViews.some(x => x.name === v.name && JSON.stringify(x.state) === JSON.stringify(v.state))
    );
    if (savedViews.length + add.length > 100) throw new Error('A importação excederia o limite de 100 vistas.');
    savedViews.push(...add);
    if (data.last) lastSession = data.last;
    const ok = persist();
    drawViews();
    $('resumeBtn').disabled = !lastSession;
    $('viewsMessage').textContent =
      add.length + ' vista(s) importada(s).' + (ok ? '' : ' Exporte o backup para guardar.');
  } catch (err) {
    $('viewsMessage').textContent = err.message;
  } finally {
    e.target.value = '';
  }
};
const assets = DATA.floors.flatMap(f => f.equipment.map((e, i) => ({...e, floor: f.id, key: f.id + '-' + i})));
function drawAssets() {
  const q = normalized($('assetQuery').value),
    f = $('assetFloor').value,
    result = assets.filter(
      e =>
        (f === 'all' || e.floor === f) &&
        normalized(e.name + ' ' + e.kind + ' ' + (e.detail || '') + ' ' + (e.docs || []).join(' ')).includes(q)
    );
  $('assetCount').textContent = result.length + ' de ' + assets.length + ' equipamentos representados';
  $('assetList').replaceChildren();
  for (const e of result) {
    const b = document.createElement('button');
    b.textContent = e.name;
    const s = document.createElement('small');
    s.textContent = floors[e.floor].name + ' · ' + (e.detail || 'Consultar referências');
    b.append(s);
    b.onclick = () => {
      setFloor(e.floor);
      $('equipment').checked = true;
      layers();
      const p = P(e.x, e.z);
      target.set(p[0] * factor, e.h / 2, p[1] * factor);
      dist = Math.max(12, Math.max(e.w, e.d) * baseScale * factor * 2.5);
      theta = e.name === 'Cubículos de MT' ? Math.PI + 0.15 : 0.4;
      phi = e.name === 'Cubículos de MT' ? 1.2 : 0.65;
      frameCamera();
      const obj = pickables.find(o => o.userData.floor === e.floor && o.userData.name === e.name);
      clearSelection();
      if (obj) {
        selected = new THREE.BoxHelper(obj, 0x0284c7);
        scene.add(selected);
        showObject(obj.userData);
      } else
        showObject({name: e.name, floor: e.floor, detail: e.detail || '', docs: e.docs || [floors[e.floor].source]});
      $('assetDialog').close();
    };
    $('assetList').append(b);
  }
}
$('assetsBtn').onclick = () => {
  $('assetFloor').value = current;
  $('assetQuery').value = '';
  drawAssets();
  $('assetDialog').showModal();
  $('assetQuery').focus();
};
$('assetQuery').oninput = drawAssets;
$('assetFloor').onchange = drawAssets;
$('exportAssets').onclick = () => {
  const cell = s =>
    '"' +
    String(s ?? '')
      .replace(/"/g, '""')
      .replace(/^[=+@-]/, "'") +
    '"';
  const rows = [
    ['Pavimento', 'Equipamento', 'Tipo', 'Referências', 'Observação'],
    ...assets.map(e => [floors[e.floor].name, e.name, e.kind, (e.docs || []).join(' | '), e.detail])
  ];
  download(
    'MundiData-equipamentos.csv',
    '\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n'),
    'text/csv;charset=utf-8'
  );
};
for (const id of ['assetDialog', 'viewsDialog'])
  document.querySelector('[data-close="' + id + '"]').onclick = () => $(id).close();
if (location.protocol === 'http:') {
  const heartbeat = () =>
    fetch('/api/heartbeat', {method: 'POST', headers: {'X-MundiData': '1'}}).catch(() =>
      notice('Aplicativo desconectado. Feche e abra pelo atalho MundiData 3D.')
    );
  heartbeat();
  setInterval(heartbeat, 15000);
}
window.mundiData = {capture, restore, validState, assets, getViews: () => savedViews};
