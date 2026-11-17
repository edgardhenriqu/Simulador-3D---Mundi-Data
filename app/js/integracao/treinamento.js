// ---- Dependências (os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $
// Usa de interface.js: window.coreUI.focusEquipment
// Usa de cenario.js: window.cenario
// Usado por: interface.js (window.treinamentoUI, pelo menu lateral)
// ----
'use strict';
// Janela Treinamentos (cenários e histórico de relatórios) e a folha do cenário em telas estreitas, que reúne
// o cenário, o estado dos sistemas e o Copilot.
(() => {
  const body = document.body;
  const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props || {});
    node.append(...children);
    return node;
  };
  const empty = text => el('p', {className: 'small', textContent: text});
  const minutes = s => (s >= 60 ? Math.round(s / 60) + ' min' : s + ' s');

  // ---- Folha do cenário ----
  // "phone" é a mesma consulta de modelo.js: ali a barra do cenário também vai para a folha.
  // Até 1000 px de largura o painel direito não cabe ao lado da vista e passa a abrir na folha.
  const phone = matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)');
  const narrow = matchMedia('(max-width: 1000px), (max-height: 500px) and (pointer: coarse)');
  const sheet = $('mobileSheet'),
    sheetBody = $('mobileSheetBody'),
    scenarioBar = $('scenarioBar'),
    panel = document.querySelector('.corePanel'),
    main = document.querySelector('.coreMain'),
    layout = document.querySelector('.layout');
  function setSheet(open) {
    sheet.hidden = !open;
    body.classList.toggle('sheet-open', open);
    $('sheetBtn').setAttribute('aria-expanded', String(open));
  }
  // Só move o que estiver no lugar errado; chamada a cada mudança de tamanho da janela.
  function placePanels() {
    const barHome = phone.matches ? sheetBody : main,
      panelHome = narrow.matches ? sheetBody : layout;
    if (scenarioBar.parentElement !== barHome) phone.matches ? sheetBody.prepend(scenarioBar) : main.append(scenarioBar);
    if (panel.parentElement !== panelHome) panelHome.append(panel);
    if (!narrow.matches && !sheet.hidden) setSheet(false);
  }
  phone.addEventListener('change', placePanels);
  narrow.addEventListener('change', placePanels);
  window.addEventListener('resize', placePanels);
  placePanels();
  $('sheetBtn').onclick = () => setSheet(sheet.hidden);
  $('sheetClose').onclick = () => setSheet(false);
  // Ao levar a vista a um equipamento, a folha sai da frente.
  window.addEventListener('cenario-foco', () => setSheet(false));
  // No celular o menu lateral não aparece: Treinamentos fica no topo da folha.
  const sheetLinks = el(
    'div',
    {className: 'sheetLinks'},
    el('button', {textContent: 'Treinamentos', onclick: () => openTraining()})
  );
  sheetBody.before(sheetLinks);

  // ---- Treinamentos ----
  function drawTraining() {
    const api = window.cenario;
    if (!api) {
      $('trainingList').replaceChildren(empty('Nenhum cenário configurado em edicao/cenarios.js.'));
      $('historyList').replaceChildren();
      return;
    }
    $('trainingList').replaceChildren(
      ...api.lista.map(s =>
        el(
          'button',
          {
            onclick: () => {
              $('trainingDialog').close();
              api.iniciar(s.id);
              if (narrow.matches) setSheet(true);
            }
          },
          s.nome,
          el('small', {textContent: [s.descricao, minutes(s.duracao || 0), s.acoes + ' decisões'].filter(Boolean).join(' · ')})
        )
      )
    );
    const history = api.historico();
    $('historyClear').disabled = !history.length;
    $('historyList').replaceChildren(
      ...(history.length
        ? history.map(r =>
            el(
              'div',
              {className: 'viewRow'},
              el('button', {onclick: () => api.mostrarRelatorio(r)}, r.nome, el('small', {textContent: api.textoData(r.data) + ' · ' + api.textoResultado(r)})),
              el('button', {textContent: 'Exportar', onclick: () => api.exportarRelatorio(r)})
            )
          )
        : [empty('Nenhum relatório ainda. Conclua um cenário para guardar o primeiro.')])
    );
  }
  function openTraining() {
    drawTraining();
    if (!$('trainingDialog').open) $('trainingDialog').showModal();
  }
  $('historyClear').onclick = () => window.cenario?.limparHistorico();
  window.addEventListener('cenario-historico', drawTraining);

  window.treinamentoUI = {abrirTreinamentos: openTraining};
})();
