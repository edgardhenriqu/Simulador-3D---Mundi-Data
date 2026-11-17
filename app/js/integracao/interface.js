// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $, cv, scene, factor, current, floors, visible, ray, aim, walkTo (altera), pick (altera)
// Usa de ferramentas.js: drawAssets
// ----
'use strict';
// Layout Conatus Core: cabeçalho, menu lateral, barra da vista (Navegar, Camadas, Medir, Expandir) e painel Explorar.
// Os controles originais continuam no menu Explorar (aside); a barra da vista usa cópias sincronizadas, porque o
// modelo.js move pavimento, ambiente e navegação para a barra do celular e os devolve ao lugar de origem.
(() => {
  const config = window.CONFIGURACAO_3D;
  const body = document.body;

  // ---- Textos configuráveis (edicao/configuracoes.js) ----
  // Nome da marca: a última palavra fica em destaque azul (ex.: "Conatus" + "Core").
  const brandWords = (config.marca || 'Conatus Core').trim().split(/\s+/);
  const brandAccent = brandWords.length > 1 ? brandWords.pop() : '';
  $('coreBrandName').replaceChildren(
    brandWords.join(' ') + (brandAccent ? ' ' : ''),
    ...(brandAccent ? [Object.assign(document.createElement('span'), {textContent: brandAccent})] : [])
  );
  for (const id of ['coreSiteName', 'stageSiteName']) $(id).textContent = config.local || '';
  $('coreSiteName').parentElement.hidden = !config.local;
  const user = config.usuario || {};
  $('coreUserName').textContent = user.nome || 'Operador';
  $('coreUserRole').textContent = user.funcao || '';
  // Iniciais: primeira letra de cada uma das duas primeiras palavras; com uma palavra só, as duas primeiras letras.
  const words = (user.nome || 'Operador').trim().split(/\s+/);
  $('coreUserInitials').textContent = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
  // Botão sempre visível; enquanto "voltarAoCore" estiver vazio em configuracoes.js, o clique não faz nada.
  if (config.voltarAoCore) $('backToCore').href = config.voltarAoCore;
  else $('backToCore').addEventListener('click', e => e.preventDefault());

  // ---- Pavimento e ambiente na barra da vista (cópias sincronizadas dos seletores originais) ----
  function mirrorSelect(from, to) {
    const signature = [...from.options].map(o => o.value + '|' + o.text).join(';');
    if (to.dataset.signature !== signature) {
      to.replaceChildren(...[...from.options].map(o => new Option(o.text, o.value)));
      to.dataset.signature = signature;
    }
    to.value = from.value;
    to.disabled = from.disabled;
  }
  function syncControls() {
    mirrorSelect($('floorSelect'), $('coreFloor'));
    mirrorSelect($('roomSelect'), $('coreRoom'));
    for (const b of document.querySelectorAll('[data-proxy]')) {
      const original = $(b.dataset.proxy);
      b.classList.toggle('active', original.classList.contains('active'));
      b.disabled = original.disabled;
    }
  }
  for (const [copy, original] of [
    ['coreFloor', 'floorSelect'],
    ['coreRoom', 'roomSelect']
  ])
    $(copy).onchange = e => {
      $(original).value = e.target.value;
      $(original).dispatchEvent(new Event('change'));
      syncControls();
    };
  for (const b of document.querySelectorAll('[data-proxy]'))
    b.onclick = () => {
      $(b.dataset.proxy).click();
      syncControls();
    };
  // O texto de status muda a cada troca de pavimento ou de modo; as opções de ambiente são refeitas a cada pavimento.
  const watch = new MutationObserver(syncControls);
  watch.observe($('status'), {childList: true, characterData: true, subtree: true});
  watch.observe($('roomSelect'), {childList: true});
  for (const id of ['orbitBtn', 'walkBtn', 'topBtn', 'resetBtn'])
    watch.observe($(id), {attributes: true, attributeFilter: ['class', 'disabled']});
  syncControls();

  // ---- Camadas: o grupo do menu passa para o menu suspenso da barra da vista ----
  const layerGroup = [...document.querySelectorAll('.controlGroup')].find(d =>
    d.querySelector('summary')?.textContent.trim().startsWith('Camadas')
  );
  if (layerGroup) {
    const content = layerGroup.querySelector('.controlGroupContent');
    while (content.firstChild) $('layersPopover').append(content.firstChild);
    layerGroup.closest('section').remove();
  }
  // Grupos ocultos no painel Explorar. Os botões continuam no documento porque o menu lateral (Equipamentos,
  // Histórico) e as vistas guiadas os acionam.
  for (const group of document.querySelectorAll('.layout > aside .controlGroup')) {
    const title = group.querySelector('summary')?.textContent.trim() || '';
    if (['Ferramentas do projeto', 'Subestação'].some(t => title.startsWith(t))) (group.closest('section') || group).hidden = true;
  }

  // ---- Menus suspensos (Navegar, Camadas, Alertas) ----
  const popButtons = [...document.querySelectorAll('[aria-haspopup="true"]')];
  function closePopovers(except) {
    for (const b of popButtons) {
      if (b === except) continue;
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.hidden = true;
    }
  }
  for (const b of popButtons)
    b.addEventListener('click', e => {
      e.stopPropagation();
      const pop = b.nextElementSibling,
        open = pop.hidden;
      closePopovers(b);
      pop.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
    });
  document.addEventListener('click', e => {
    if (!e.target.closest('.corePopover')) closePopovers();
  });

  // ---- Menu lateral ----
  const aside = document.querySelector('.layout > aside');
  const closePanel = document.createElement('button');
  closePanel.className = 'panelClose iconBtn';
  closePanel.setAttribute('aria-label', 'Fechar controles');
  closePanel.innerHTML = '<svg><use href="#i-close"/></svg>';
  aside.prepend(closePanel);
  function setPanel(open) {
    body.classList.toggle('panel-open', open);
    if (!open) body.classList.remove('menu');
    for (const b of document.querySelectorAll('.coreMenu [data-nav]'))
      b.classList.toggle('active', b.dataset.nav === (open ? 'explorar' : 'cenarios'));
  }
  closePanel.onclick = () => setPanel(false);
  const navActions = {
    cenarios: () => {
      setPanel(false);
      body.classList.remove('scenario-hidden');
      $('scenarioBar').scrollIntoView({block: 'nearest'});
    },
    explorar: () => setPanel(!body.classList.contains('panel-open')),
    treinamentos: () => window.treinamentoUI?.abrirTreinamentos(), // treinamento.js
    equipamentos: () => openSearch(''),
    historico: () => $('viewsBtn').click(),
    sobre: () => $('aboutBtn').click()
  };
  for (const b of document.querySelectorAll('.coreMenu [data-nav]')) b.onclick = () => navActions[b.dataset.nav]();
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && body.classList.contains('panel-open') && !document.querySelector('dialog[open]')) setPanel(false);
    if (e.key === 'Escape') closePopovers();
  });
  $('expandTool').onclick = () => $('expandViewBtn').click();

  // ---- Busca do cabeçalho: abre a busca de equipamentos já filtrada ----
  function openSearch(text) {
    $('assetsBtn').click();
    $('assetFloor').value = 'all';
    $('assetQuery').value = text;
    drawAssets();
  }
  $('coreSearch').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    openSearch(e.target.value.trim());
  });
  // Leva a câmera até um equipamento pelo nome exato (usado pelas ações do cenário).
  function focusEquipment(name) {
    openSearch(name);
    const buttons = [...$('assetList').querySelectorAll('button')];
    const match = buttons.find(b => b.firstChild.textContent === name) || buttons[0];
    if (match) match.click();
    else $('assetDialog').close();
    return !!match;
  }
  window.coreUI = {openSearch, focusEquipment};

  // ---- Conexão com o servidor do simulador ----
  async function checkApi() {
    let ok = false;
    try {
      const control = new AbortController(),
        timeout = setTimeout(() => control.abort(), 5000);
      const r = await fetch('/api/health', {cache: 'no-store', signal: control.signal});
      clearTimeout(timeout);
      ok = r.ok && (await r.json()).app === 'MundiData3D';
    } catch {}
    $('apiStatus').classList.toggle('offline', !ok);
    $('apiStatus').lastElementChild.textContent = ok ? 'API conectada' : 'API indisponível';
  }
  checkApi();
  setInterval(checkApi, 30000);

  // ---- Miniatura do modelo no card do menu lateral ----
  setTimeout(() => {
    try {
      const c = document.createElement('canvas'),
        w = 360;
      c.width = w;
      c.height = Math.round((w * cv.height) / cv.width) || 200;
      // Desenha o quadro na hora: fora de um quadro recém-desenhado, a cópia da vista 3D sai preta.
      window.renderModel?.();
      c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
      $('coreSnapshot').src = c.toDataURL('image/jpeg', 0.82);
      $('coreSnapshot').hidden = false;
    } catch {}
  }, 3500);

  // ---- Medir: dois cliques em superfícies do pavimento mostram a distância ----
  let measuring = false;
  const points = [],
    measureGroup = new THREE.Group(),
    measureColor = 0x22d3ee,
    lineMaterial = new THREE.LineBasicMaterial({color: measureColor, depthTest: false, transparent: true}),
    pointMaterial = new THREE.MeshBasicMaterial({color: measureColor, depthTest: false, transparent: true}),
    pointGeometry = new THREE.SphereGeometry(0.09, 16, 10);
  measureGroup.renderOrder = 40;
  scene.add(measureGroup);
  const readout = text => {
    $('measureReadout').textContent = text;
    $('measureReadout').hidden = !text;
  };
  const meters = v => v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' m';
  function drawMeasure() {
    for (const o of [...measureGroup.children]) {
      if (o.isLine) o.geometry.dispose();
      measureGroup.remove(o);
    }
    for (const p of points) {
      const dot = new THREE.Mesh(pointGeometry, pointMaterial);
      dot.position.copy(p);
      dot.renderOrder = 40;
      measureGroup.add(dot);
    }
    if (points.length < 2) {
      readout(points.length ? 'Clique no segundo ponto.' : 'Clique em dois pontos do pavimento para medir.');
      return;
    }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), lineMaterial);
    line.renderOrder = 40;
    measureGroup.add(line);
    // A escala horizontal da vista (fator) não entra na medida: o resultado fica na escala nominal da planta.
    const dx = (points[1].x - points[0].x) / factor,
      dz = (points[1].z - points[0].z) / factor,
      dy = points[1].y - points[0].y,
      horizontal = Math.hypot(dx, dz);
    readout(
      `Distância ${meters(Math.hypot(horizontal, dy))} · horizontal ${meters(horizontal)} · vertical ${meters(Math.abs(dy))}` +
        ' (escala nominal da planta, aproximada). Clique de novo para outra medição.'
    );
  }
  function measureAt(e) {
    if (current === 'all') return readout('Selecione um pavimento para medir.');
    aim(e);
    const hit = ray
      .intersectObjects([floors[current].root], true)
      .find(h => h.object.isMesh && !h.object.material.transparent && visible(h.object));
    if (!hit) return;
    if (points.length === 2) points.length = 0;
    points.push(hit.point.clone());
    drawMeasure();
  }
  function setMeasuring(on) {
    measuring = on;
    points.length = 0;
    drawMeasure();
    if (!on) readout('');
    body.classList.toggle('measuring', on);
    $('measureTool').classList.toggle('active', on);
    $('measureTool').setAttribute('aria-pressed', String(on));
  }
  $('measureTool').onclick = () => setMeasuring(!measuring);
  // pick e walkTo (modelo.js) tratam o clique e o duplo clique na vista; durante a medição, os cliques marcam pontos.
  const basePick = pick,
    baseWalkTo = walkTo;
  pick = e => (measuring ? measureAt(e) : basePick(e));
  walkTo = e => (measuring ? measureAt(e) : baseWalkTo(e));
  // Ao trocar de pavimento, a medição anterior deixa de valer.
  let lastFloor = current;
  new MutationObserver(() => {
    if (current === lastFloor) return;
    lastFloor = current;
    if (measuring) {
      points.length = 0;
      drawMeasure();
    }
  }).observe($('status'), {childList: true, characterData: true, subtree: true});
})();
