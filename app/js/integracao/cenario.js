// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $
// ----
'use strict';
// Cenário de treinamento DEMONSTRATIVO (dados em edicao/cenarios.js): relógio, linha do tempo, estado dos sistemas,
// alertas e assistente. Nada aqui lê sensores ou sistemas reais; o tempo corre só dentro do simulador.
(() => {
  const body = document.body;
  const scenario = Array.isArray(window.CENARIOS_EDITAVEIS) ? window.CENARIOS_EDITAVEIS[0] : null;
  if (!scenario || !Array.isArray(scenario.eventos) || !scenario.eventos.length) {
    body.classList.add('no-scenario');
    return;
  }
  const events = [...scenario.eventos].sort((a, b) => a.t - b.t),
    insights = scenario.insights || [],
    actions = scenario.acoes || [],
    total = Math.max(scenario.duracao || 0, events[events.length - 1].t, 1);
  const two = n => String(Math.floor(n)).padStart(2, '0');
  const clock = s => two(s / 3600) + ':' + two((s % 3600) / 60) + ':' + two(s % 60);
  const offset = s => 'T+' + two(s / 60) + ':' + two(s % 60);

  $('scnName').textContent = scenario.nome || 'Cenário';
  $('scnDesc').textContent = scenario.descricao || '';
  $('scnTotal').textContent = '/ ' + clock(total);
  $('scnEvents').replaceChildren(
    ...events.map(ev => {
      const li = document.createElement('li');
      const time = document.createElement('strong');
      time.textContent = offset(ev.t);
      const title = document.createElement('span');
      title.textContent = ev.titulo;
      li.append(document.createElement('i'), time, title);
      if (ev.detalhe) {
        const detail = document.createElement('small');
        detail.textContent = '(' + ev.detalhe + ')';
        li.append(detail);
      }
      return li;
    })
  );

  // ---- Relógio ----
  let elapsed = 0,
    running = false,
    lastTick = 0;
  const decisions = new Map(); // título da ação -> 'aprovado' | 'recusado'
  const shown = {insights: -1, actions: -1, alerts: -1};
  function reached(list) {
    return list.filter(x => x.t <= elapsed);
  }
  function drawLists() {
    const alerts = reached(events).filter(ev => ev.alerta);
    if (alerts.length !== shown.alerts) {
      shown.alerts = alerts.length;
      $('alertsCount').textContent = alerts.length;
      $('alertsCount').hidden = !alerts.length;
      $('alertsList').replaceChildren(
        ...(alerts.length
          ? alerts.map(ev => {
              const li = document.createElement('li');
              li.textContent = offset(ev.t) + ' · ' + ev.alerta;
              return li;
            })
          : [Object.assign(document.createElement('li'), {className: 'empty', textContent: 'Nenhum alerta até o momento.'})])
      );
      $('copilotMsg').textContent = alerts.length
        ? alerts[alerts.length - 1].alerta
        : elapsed > 0
          ? 'Acompanhando o cenário. Nenhum alerta até o momento.'
          : 'Inicie o cenário para acompanhar os eventos.';
    }
    const ins = reached(insights);
    if (ins.length !== shown.insights) {
      shown.insights = ins.length;
      $('copilotInsights').replaceChildren(
        ...(ins.length
          ? ins.map(x => Object.assign(document.createElement('li'), {textContent: x.texto}))
          : [Object.assign(document.createElement('li'), {className: 'empty', textContent: 'Nenhum insight até o momento.'})])
      );
    }
    const acts = reached(actions);
    if (acts.length !== shown.actions) {
      shown.actions = acts.length;
      drawActions(acts);
    }
  }
  function drawActions(acts) {
    if (!acts.length) {
      $('copilotActions').replaceChildren(
        Object.assign(document.createElement('p'), {className: 'empty', textContent: 'Nenhuma ação sugerida até o momento.'})
      );
      return;
    }
    // Cada ação sugerida pode ser aprovada ou recusada; a decisão pode ser desfeita enquanto o cenário corre.
    const button = (label, className, onclick) => Object.assign(document.createElement('button'), {type: 'button', textContent: label, className, onclick});
    const decide = (a, decision) => {
      if (decision) decisions.set(a.titulo, decision);
      else decisions.delete(a.titulo);
      if (decision === 'aprovado' && a.equipamento) window.coreUI?.focusEquipment(a.equipamento);
      drawActions(reached(actions));
    };
    $('copilotActions').replaceChildren(
      ...acts.map(a => {
        const card = document.createElement('div'),
          text = document.createElement('div'),
          title = document.createElement('strong'),
          detail = document.createElement('small'),
          footer = document.createElement('div');
        const decision = decisions.get(a.titulo);
        card.className = 'actionCard' + (decision ? ' ' + decision : '');
        title.textContent = a.titulo;
        detail.textContent = a.detalhe || '';
        text.append(title, detail);
        footer.className = 'actionButtons';
        if (decision) {
          const status = document.createElement('span');
          status.className = 'decision';
          status.textContent = decision === 'aprovado' ? '✓ Aprovado' : '✕ Recusado';
          footer.append(status, button('Desfazer', 'undo', () => decide(a, null)));
        } else
          footer.append(
            button('Recusar', 'reject', () => decide(a, 'recusado')),
            button('Aprovar', 'approve', () => decide(a, 'aprovado'))
          );
        card.append(text, footer);
        return card;
      })
    );
  }
  // ---- Estado dos sistemas: cada evento pode mudar o nível de um sistema; vale o último evento já alcançado ----
  const systems = Array.isArray(scenario.sistemas) ? scenario.sistemas : [];
  const levelNames = {normal: 'Normal', alerta: 'Alerta', falha: 'Falha'};
  $('systemsCard').hidden = !systems.length;
  let lastStateKey = '';
  function currentStates() {
    const started = running || elapsed > 0;
    const states = systems.map(s => ({system: s, nivel: 'normal', texto: 'Operação normal'}));
    if (started)
      for (const ev of reached(events))
        for (const st of states) {
          const change = ev.estados?.[st.system.nome];
          if (!change) continue;
          const c = typeof change === 'string' ? {nivel: change} : change;
          st.nivel = levelNames[c.nivel] ? c.nivel : 'normal';
          st.texto = c.texto || levelNames[st.nivel];
        }
    return states;
  }
  function drawSystems() {
    const states = currentStates(),
      started = running || elapsed > 0;
    const key = JSON.stringify([started, states.map(s => [s.nivel, s.texto])]);
    if (key === lastStateKey) return;
    lastStateKey = key;
    $('systemList').replaceChildren(
      ...states.map(st => {
        const li = document.createElement('li'),
          info = document.createElement('div'),
          name = document.createElement('strong'),
          text = document.createElement('small'),
          tag = document.createElement('span');
        li.className = st.nivel;
        name.textContent = st.system.nome;
        text.textContent = st.texto;
        tag.textContent = levelNames[st.nivel];
        info.append(name, text);
        li.append(document.createElement('i'), info, tag);
        return li;
      })
    );
    // Vista 3D (integracao/cenario-visual.js): pontos das etiquetas, sinalizadores e brilho dos equipamentos.
    window.cenarioVisual?.update(states, started);
  }
  function draw() {
    $('scnElapsed').textContent = clock(elapsed);
    drawSystems();
    $('scnProgress').style.width = (100 * elapsed) / total + '%';
    // Linha do tempo: marcos igualmente espaçados; o preenchimento avança entre um marco e o seguinte.
    const items = [...$('scnEvents').children];
    let index = -1;
    events.forEach((ev, i) => {
      if (ev.t <= elapsed) index = i;
    });
    items.forEach((li, i) => {
      li.classList.toggle('done', i < index || (i === index && index === events.length - 1));
      li.classList.toggle('current', i === index && (running || elapsed > 0) && index < events.length - 1);
    });
    let fill = 0;
    if (index >= events.length - 1) fill = 1;
    else if (index >= 0) {
      const a = events[index].t,
        b = events[index + 1].t;
      fill = (index + (elapsed - a) / Math.max(b - a, 1)) / (events.length - 1);
    }
    $('scnRailFill').style.width = 100 * fill + '%';
    const state =
      elapsed >= total ? ['done', 'Concluído'] : running ? ['running', 'Em andamento'] : elapsed > 0 ? ['paused', 'Pausado'] : ['ready', 'Pronto'];
    $('scnState').className = state[0];
    $('scnState').lastElementChild.textContent = state[1];
    $('scnStateDetail').textContent =
      elapsed === 0 && !running ? 'Pressione iniciar para começar.' : index >= 0 ? events[index].titulo : '';
    $('scnPlay').innerHTML = `<svg><use href="#i-${running ? 'pause' : elapsed >= total ? 'restart' : 'play'}"/></svg>`;
    $('scnPlay').setAttribute('aria-label', running ? 'Pausar simulação' : elapsed >= total ? 'Reiniciar simulação' : 'Iniciar simulação');
    drawLists();
  }
  function tick() {
    if (!running) return;
    const now = performance.now();
    elapsed = Math.min(total, elapsed + (now - lastTick) / 1000);
    lastTick = now;
    if (elapsed >= total) running = false;
    draw();
  }
  function restart() {
    running = false;
    elapsed = 0;
    decisions.clear();
    shown.insights = shown.actions = shown.alerts = -1;
    lastStateKey = '';
    draw();
  }
  $('scnPlay').onclick = () => {
    if (elapsed >= total) restart();
    running = !running;
    lastTick = performance.now();
    draw();
  };
  $('scnRestart').onclick = restart;
  setInterval(tick, 250);
  draw();
})();
