// ---- Dependências (os scripts compartilham variáveis globais) ----
// Usa de modelo.js: $
// Usa de interface.js: window.coreUI.focusEquipment
// Usa de cenario-visual.js: window.cenarioVisual.update
// Usado por: treinamento.js (window.cenario)
// ----
'use strict';
// Cenários de treinamento DEMONSTRATIVOS (dados em edicao/cenarios.js): relógio com velocidade, linha do tempo,
// estado dos sistemas, alertas, assistente, decisões com consequência e relatório final.
// Nada aqui lê sensores ou sistemas reais; o tempo corre só dentro do simulador.
(() => {
  const body = document.body;
  const scenarios = (Array.isArray(window.CENARIOS_EDITAVEIS) ? window.CENARIOS_EDITAVEIS : []).filter(
    s => s && Array.isArray(s.eventos) && s.eventos.length
  );
  if (!scenarios.length) {
    body.classList.add('no-scenario');
    return;
  }
  const two = n => String(Math.floor(n)).padStart(2, '0');
  const clock = s => two(s / 3600) + ':' + two((s % 3600) / 60) + ':' + two(s % 60);
  const minSec = s => two(s / 60) + ':' + two(s % 60);
  const offset = s => 'T+' + minSec(s);
  const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props || {});
    node.append(...children);
    return node;
  };
  const levelNames = {normal: 'Normal', alerta: 'Alerta', falha: 'Falha'};
  const answerNames = {aprovado: 'Aprovada', recusado: 'Recusada', expirado: 'Sem resposta', pendente: 'Pendente'};
  const speeds = [1, 2, 5];
  const lastScenarioKey = 'mundidata-cenario-atual',
    historyKey = 'mundidata-relatorios';

  // ---- Estado da execução ----
  let scenario, events, insights, actions, systems;
  let elapsed = 0,
    running = false,
    lastTick = 0,
    speed = 1,
    reported = false; // relatório desta execução já guardado no histórico
  const decisions = new Map(); // índice da ação -> {tipo: 'aprovado' | 'recusado' | 'expirado', at: segundos}
  const started = () => running || elapsed > 0;

  // ---- Decisões: efeito e atrasos ----
  function effectOf(index) {
    const d = decisions.get(index),
      a = actions[index];
    if (!d) return null;
    return (d.tipo === 'aprovado' ? a.seAprovar : d.tipo === 'recusado' ? a.seRecusar : a.seIgnorar || a.seRecusar) || null;
  }
  function delays() {
    const list = [];
    for (const [index, d] of decisions) {
      const seconds = Number(effectOf(index)?.atraso) || 0;
      if (seconds > 0) list.push({at: d.at, seconds});
    }
    return list.sort((a, b) => a.at - b.at);
  }
  // Momento efetivo de um item da linha do tempo: cada atraso empurra o que ainda não tinha acontecido.
  function effective(t, list = delays()) {
    let result = t;
    for (const d of list) if (result > d.at) result += d.seconds;
    return result;
  }
  // Insights e ações acompanham o evento anterior a eles: só mudam de horário se esse evento atrasar.
  function anchored(t, list = delays()) {
    let anchor = null;
    for (const ev of events) if (ev.t <= t) anchor = ev;
    return anchor ? t + effective(anchor.t, list) - anchor.t : t;
  }
  const total = () => Math.max(scenario.duracao || 0, effective(events[events.length - 1].t) + 10, 1);

  // ---- Linha do tempo resolvida até o instante atual ----
  function resolve() {
    const list = delays();
    const entries = [];
    for (const ev of events) {
      const t = effective(ev.t, list);
      if (t <= elapsed) entries.push({t, estados: ev.estados, luz: ev.luz, alerta: ev.alerta, order: 0});
    }
    for (const [index, d] of decisions) {
      const effect = effectOf(index);
      if (effect && d.at <= elapsed)
        entries.push({t: d.at, estados: effect.estados, alerta: effect.alerta, insight: effect.insight, order: 1});
    }
    entries.sort((a, b) => a.t - b.t || a.order - b.order);

    const current = new Map(systems.map(s => [s.nome, {nivel: 'normal', texto: 'Operação normal'}]));
    const alerts = [],
      extraInsights = [];
    let luz = 1;
    const apply = (estados, t) => {
      for (const s of systems) {
        const change = estados?.[s.nome];
        if (!change) continue;
        const c = typeof change === 'string' ? {nivel: change} : change;
        const nivel = levelNames[c.nivel] ? c.nivel : 'normal';
        current.set(s.nome, {
          nivel,
          texto: c.texto || levelNames[nivel],
          autonomia: Number(c.autonomia) > 0 ? Number(c.autonomia) : 0,
          aoEsgotar: c.aoEsgotar,
          since: t
        });
      }
    };
    // Autonomias que chegam a zero antes do instante T aplicam o efeito "aoEsgotar", na ordem em que vencem.
    const expireUntil = T => {
      for (;;) {
        let next = null;
        for (const [nome, st] of current)
          if (st.autonomia && st.since + st.autonomia <= T && (!next || st.since + st.autonomia < next.t))
            next = {nome, st, t: st.since + st.autonomia};
        if (!next) return;
        next.st.autonomia = 0;
        const effect = next.st.aoEsgotar;
        if (effect) {
          apply(effect.estados, next.t);
          if (effect.alerta) alerts.push({t: next.t, texto: effect.alerta});
        }
      }
    };
    if (started()) {
      for (const e of entries) {
        expireUntil(e.t);
        apply(e.estados, e.t);
        if (e.luz != null) luz = Math.min(1, Math.max(0.3, Number(e.luz) || 1));
        if (e.alerta) alerts.push({t: e.t, texto: e.alerta});
        if (e.insight) extraInsights.push({t: e.t, texto: e.insight});
      }
      expireUntil(elapsed);
    }
    const states = systems.map(s => {
      const st = current.get(s.nome);
      const restante = st.autonomia ? Math.max(0, st.since + st.autonomia - elapsed) : null;
      return {system: s, nivel: st.nivel, texto: st.texto, restante, fracao: restante == null ? null : restante / st.autonomia};
    });
    const shownInsights = [
      ...insights.map(x => ({t: anchored(x.t, list), texto: x.texto})).filter(x => x.t <= elapsed && started()),
      ...extraInsights
    ].sort((a, b) => a.t - b.t);
    const shownActions = actions
      .map((a, index) => ({a, index, t: anchored(a.t, list)}))
      .filter(x => x.t <= elapsed && started());
    return {list, states, alerts: alerts.sort((a, b) => a.t - b.t), luz, shownInsights, shownActions};
  }

  // ---- Carregar um cenário ----
  function load(id) {
    scenario = scenarios.find(s => s.id === id) || scenarios[0];
    events = [...scenario.eventos].sort((a, b) => a.t - b.t);
    insights = scenario.insights || [];
    actions = scenario.acoes || [];
    systems = Array.isArray(scenario.sistemas) ? scenario.sistemas : [];
    $('scnSelect').value = scenario.id;
    $('scnDesc').textContent = scenario.descricao || '';
    $('systemsCard').hidden = !systems.length;
    $('scnEvents').replaceChildren(
      ...events.map((ev, i) => {
        const li = el('li', {tabIndex: 0, title: 'Ir para este momento'}, el('i'), el('strong'), el('span', {textContent: ev.titulo}));
        li.setAttribute('role', 'button');
        if (ev.detalhe) li.append(el('small', {textContent: '(' + ev.detalhe + ')'}));
        const go = () => jump(effective(events[i].t));
        li.onclick = go;
        li.onkeydown = e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            go();
          }
        };
        return li;
      })
    );
    try {
      localStorage.setItem(lastScenarioKey, scenario.id);
    } catch {}
    restart();
  }
  $('scnSelect').replaceChildren(...scenarios.map(s => new Option(s.nome || s.id, s.id)));
  $('scnSelect').onchange = e => load(e.target.value);
  $('scnSelect').disabled = scenarios.length < 2; // com um só cenário não há o que escolher

  // ---- Desenho ----
  let keys = {};
  const changed = (name, value) => {
    const text = JSON.stringify(value);
    if (keys[name] === text) return false;
    keys[name] = text;
    return true;
  };
  const emptyItem = (tag, text) => el(tag, {className: 'empty', textContent: text});

  function drawSystems(r) {
    if (changed('visual', [started(), r.luz, r.states.map(s => s.nivel)]))
      window.cenarioVisual?.update(r.states, started(), {luz: r.luz, caminhos: scenario.caminhos || []});
    if (!changed('systems', r.states.map(s => [s.nivel, s.texto, s.restante == null ? null : Math.ceil(s.restante)]))) return;
    $('systemList').replaceChildren(
      ...r.states.map(st => {
        const info = el('div', null, el('strong', {textContent: st.system.nome}), el('small', {textContent: st.texto}));
        if (st.restante != null) {
          const bar = el('div', {className: 'coreBar autonomy'}, el('i'));
          bar.firstChild.style.width = 100 * st.fracao + '%';
          info.append(el('small', {className: 'autonomyText', textContent: 'Autonomia das baterias: ' + minSec(Math.ceil(st.restante))}), bar);
        }
        return el('li', {className: st.nivel}, el('i'), info, el('span', {textContent: levelNames[st.nivel]}));
      })
    );
  }
  function drawLists(r) {
    if (changed('alerts', [started(), r.alerts])) {
      $('alertsCount').textContent = r.alerts.length;
      $('alertsCount').hidden = !r.alerts.length;
      $('alertsList').replaceChildren(
        ...(r.alerts.length
          ? r.alerts.map(a => el('li', {textContent: offset(a.t) + ' · ' + a.texto}))
          : [emptyItem('li', 'Nenhum alerta até o momento.')])
      );
      $('copilotMsg').textContent = r.alerts.length
        ? r.alerts[r.alerts.length - 1].texto
        : started()
          ? 'Acompanhando o cenário. Nenhum alerta até o momento.'
          : 'Inicie o cenário para acompanhar os eventos.';
    }
    if (changed('insights', r.shownInsights))
      $('copilotInsights').replaceChildren(
        ...(r.shownInsights.length
          ? r.shownInsights.map(x => el('li', {textContent: x.texto}))
          : [emptyItem('li', 'Nenhum insight até o momento.')])
      );
    const actionKey = r.shownActions.map(x => {
      const d = decisions.get(x.index);
      const left = !d && x.a.prazo ? Math.ceil(x.t + x.a.prazo - elapsed) : null;
      return [x.index, d?.tipo, left];
    });
    if (changed('actions', actionKey)) drawActions(r.shownActions);
  }
  function decide(index, tipo) {
    if (tipo) decisions.set(index, {tipo, at: elapsed});
    else decisions.delete(index);
    const a = actions[index];
    if (tipo === 'aprovado' && a.equipamento) {
      window.dispatchEvent(new CustomEvent('cenario-foco'));
      window.coreUI?.focusEquipment(a.equipamento);
    }
    draw();
  }
  function drawActions(shown) {
    if (!shown.length) {
      $('copilotActions').replaceChildren(emptyItem('p', 'Nenhuma ação sugerida até o momento.'));
      return;
    }
    const button = (label, className, onclick) => el('button', {type: 'button', textContent: label, className, onclick});
    $('copilotActions').replaceChildren(
      ...shown.map(({a, index, t}) => {
        const d = decisions.get(index);
        const text = el('div', null, el('strong', {textContent: a.titulo}), el('small', {textContent: a.detalhe || ''}));
        const footer = el('div', {className: 'actionButtons'});
        if (d) {
          const label = d.tipo === 'aprovado' ? '✓ Aprovado' : d.tipo === 'recusado' ? '✕ Recusado' : '⏱ Sem resposta';
          footer.append(el('span', {className: 'decision', textContent: label}));
          if (d.tipo !== 'expirado') footer.append(button('Desfazer', 'undo', () => decide(index, null)));
        } else {
          if (a.prazo) footer.append(el('span', {className: 'deadline', textContent: 'Responder em ' + minSec(Math.max(0, Math.ceil(t + a.prazo - elapsed)))}));
          footer.append(button('Recusar', 'reject', () => decide(index, 'recusado')), button('Aprovar', 'approve', () => decide(index, 'aprovado')));
        }
        return el('div', {className: 'actionCard' + (d ? ' ' + d.tipo : '')}, text, footer);
      })
    );
  }
  function draw() {
    const r = resolve(),
      end = total();
    $('scnElapsed').textContent = clock(elapsed);
    $('scnTotal').textContent = '/ ' + clock(end);
    $('scnProgress').style.width = (100 * Math.min(elapsed, end)) / end + '%';
    drawSystems(r);
    // Linha do tempo: marcos igualmente espaçados; o preenchimento avança entre um marco e o seguinte.
    const times = events.map(ev => effective(ev.t, r.list));
    const items = [...$('scnEvents').children];
    let index = -1;
    times.forEach((t, i) => {
      if (started() && t <= elapsed) index = i;
    });
    items.forEach((li, i) => {
      li.children[1].textContent = offset(times[i]);
      li.classList.toggle('delayed', times[i] > events[i].t);
      li.classList.toggle('done', i < index || (i === index && index === events.length - 1));
      li.classList.toggle('current', i === index && index < events.length - 1);
    });
    let fill = 0;
    if (index >= events.length - 1) fill = 1;
    else if (index >= 0) fill = (index + (elapsed - times[index]) / Math.max(times[index + 1] - times[index], 1)) / (events.length - 1);
    $('scnRailFill').style.width = 100 * fill + '%';
    const state =
      elapsed >= end ? ['done', 'Concluído'] : running ? ['running', 'Em andamento'] : elapsed > 0 ? ['paused', 'Pausado'] : ['ready', 'Pronto'];
    $('scnState').className = state[0];
    $('scnState').lastElementChild.textContent = state[1];
    $('scnStateDetail').textContent = !started() ? 'Pressione iniciar para começar.' : index >= 0 ? events[index].titulo : '';
    const icon = running ? 'pause' : elapsed >= end ? 'restart' : 'play';
    if (changed('play', icon)) {
      $('scnPlay').innerHTML = `<svg><use href="#i-${icon}"/></svg>`;
      $('scnPlay').setAttribute('aria-label', running ? 'Pausar simulação' : elapsed >= end ? 'Reiniciar simulação' : 'Iniciar simulação');
    }
    $('scnReport').disabled = !started();
    $('sheetBtn').className = 'sheetBtn ' + state[0] + (r.states.some(s => s.nivel === 'falha') ? ' falha' : '');
    $('sheetBtnText').textContent = started() ? minSec(elapsed) : 'Cenário'; // a cor do ponto mostra o estado
    $('sheetBtn').title = state[1];
    drawLists(r);
  }

  // ---- Relógio ----
  function tick() {
    if (!running) return;
    const now = performance.now();
    elapsed = Math.min(total(), elapsed + ((now - lastTick) / 1000) * speed);
    lastTick = now;
    // Ações com prazo vencido contam como "sem resposta" (e aplicam o efeito correspondente).
    const list = delays();
    actions.forEach((a, index) => {
      if (!a.prazo || decisions.has(index)) return;
      const limit = anchored(a.t, list) + a.prazo;
      if (limit <= elapsed) decisions.set(index, {tipo: 'expirado', at: limit});
    });
    if (elapsed >= total()) finish();
    draw();
  }
  function finish() {
    running = false;
    if (reported) return;
    reported = true;
    const report = buildReport();
    saveHistory(report);
    draw();
    showReport(report);
  }
  function restart() {
    running = false;
    elapsed = 0;
    reported = false;
    decisions.clear();
    keys = {};
    draw();
  }
  function play() {
    if (elapsed >= total()) restart();
    running = !running;
    lastTick = performance.now();
    draw();
  }
  // Salto pela linha do tempo: decisões tomadas depois do novo instante deixam de valer.
  function jump(t) {
    elapsed = Math.max(0.01, Math.min(t, total()));
    for (const [index, d] of [...decisions]) if (d.at > elapsed) decisions.delete(index);
    reported = false;
    lastTick = performance.now();
    draw();
  }
  $('scnPlay').onclick = play;
  $('scnRestart').onclick = restart;
  $('scnSpeed').onclick = () => {
    speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    $('scnSpeed').textContent = speed + '×';
    $('scnSpeed').classList.toggle('active', speed > 1);
    $('scnSpeed').setAttribute('aria-label', 'Velocidade da simulação: ' + speed + (speed > 1 ? ' vezes' : ' vez'));
  };

  // ---- Relatório ----
  function buildReport() {
    const r = resolve(),
      concluido = elapsed >= total();
    const decisoes = r.shownActions.map(({a, index, t}) => {
      const d = decisions.get(index);
      const resposta = d ? d.tipo : 'pendente';
      const esperado = a.recomendado === 'recusar' ? 'recusado' : a.recomendado === 'aprovar' ? 'aprovado' : null;
      return {
        titulo: a.titulo,
        apareceu: t,
        resposta,
        recomendado: a.recomendado || '',
        tempo: d && d.tipo !== 'expirado' ? Math.max(0, d.at - t) : null,
        // Ação ainda pendente num relatório parcial não é avaliada; com o cenário concluído, conta como erro.
        correta: esperado && (d || concluido) ? resposta === esperado : null
      };
    });
    const avaliadas = decisoes.filter(d => d.correta !== null);
    const tempos = decisoes.filter(d => d.tempo !== null).map(d => d.tempo);
    return {
      cenario: scenario.id,
      nome: scenario.nome,
      data: new Date().toISOString(),
      simulado: elapsed,
      concluido,
      decisoes,
      acertos: avaliadas.filter(d => d.correta).length,
      avaliadas: avaliadas.length,
      tempoMedio: tempos.length ? tempos.reduce((a, b) => a + b, 0) / tempos.length : null,
      alertas: r.alerts.map(a => ({t: a.t, texto: a.texto})),
      estados: r.states.map(s => ({nome: s.system.nome, nivel: s.nivel, texto: s.texto}))
    };
  }
  const dateText = iso => new Date(iso).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'});
  const scoreText = r => (r.avaliadas ? r.acertos + ' de ' + r.avaliadas + ' decisões corretas' : 'Nenhuma decisão avaliada');
  let shownReport = null;
  function showReport(report) {
    shownReport = report;
    const rows = report.decisoes.map(d =>
      el(
        'tr',
        {className: d.correta === true ? 'ok' : d.correta === false ? 'bad' : ''},
        el('td', {textContent: offset(d.apareceu)}),
        el('td', {textContent: d.titulo}),
        el('td', {textContent: answerNames[d.resposta]}),
        el('td', {textContent: d.recomendado ? (d.recomendado === 'recusar' ? 'Recusar' : 'Aprovar') : '—'}),
        el('td', {textContent: d.tempo === null ? '—' : Math.round(d.tempo) + ' s'}),
        el('td', {textContent: d.correta === null ? '—' : d.correta ? '✓' : '✕'})
      )
    );
    const table = el(
      'table',
      {className: 'reportTable'},
      el('thead', null, el('tr', null, ...['Momento', 'Ação sugerida', 'Resposta', 'Esperado', 'Tempo', ''].map(h => el('th', {textContent: h})))),
      el('tbody', null, ...(rows.length ? rows : [el('tr', null, el('td', {colSpan: 6, textContent: 'Nenhuma ação sugerida até este momento.'}))]))
    );
    const percent = report.avaliadas ? Math.round((100 * report.acertos) / report.avaliadas) : null;
    $('reportBody').replaceChildren(
      el(
        'div',
        {className: 'reportSummary'},
        el('div', null, el('small', {textContent: 'Cenário'}), el('strong', {textContent: report.nome})),
        el('div', null, el('small', {textContent: 'Data'}), el('strong', {textContent: dateText(report.data)})),
        el('div', null, el('small', {textContent: 'Tempo simulado'}), el('strong', {textContent: minSec(report.simulado) + (report.concluido ? '' : ' (parcial)')})),
        el('div', {className: percent === null ? '' : percent >= 75 ? 'ok' : percent >= 50 ? 'warn' : 'bad'}, el('small', {textContent: 'Resultado'}), el('strong', {textContent: percent === null ? '—' : percent + '%'}), el('small', {textContent: scoreText(report)})),
        el('div', null, el('small', {textContent: 'Tempo médio de resposta'}), el('strong', {textContent: report.tempoMedio === null ? '—' : Math.round(report.tempoMedio) + ' s'}))
      ),
      el('h3', {className: 'dialogSub', textContent: 'Decisões'}),
      table,
      el('h3', {className: 'dialogSub', textContent: 'Alertas e consequências'}),
      el('ul', {className: 'reportList'}, ...(report.alertas.length ? report.alertas.map(a => el('li', {textContent: offset(a.t) + ' · ' + a.texto})) : [emptyItem('li', 'Nenhum alerta.')])),
      el('h3', {className: 'dialogSub', textContent: 'Estado dos sistemas ao final'}),
      el('ul', {className: 'systemList'}, ...report.estados.map(s => el('li', {className: s.nivel}, el('i'), el('div', null, el('strong', {textContent: s.nome}), el('small', {textContent: s.texto})), el('span', {textContent: levelNames[s.nivel]}))))
    );
    if (!$('reportDialog').open) $('reportDialog').showModal();
  }
  function exportReport(report) {
    const cell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const lines = [
      ['Relatório de cenário (simulação demonstrativa)'],
      ['Cenário', report.nome],
      ['Data', dateText(report.data)],
      ['Tempo simulado', minSec(report.simulado) + (report.concluido ? '' : ' (parcial)')],
      ['Resultado', scoreText(report)],
      ['Tempo médio de resposta (s)', report.tempoMedio === null ? '' : Math.round(report.tempoMedio)],
      [],
      ['Momento', 'Ação sugerida', 'Resposta', 'Esperado', 'Tempo de resposta (s)', 'Correta'],
      ...report.decisoes.map(d => [offset(d.apareceu), d.titulo, answerNames[d.resposta], d.recomendado, d.tempo === null ? '' : Math.round(d.tempo), d.correta === null ? '' : d.correta ? 'sim' : 'não']),
      [],
      ['Alertas e consequências'],
      ...report.alertas.map(a => [offset(a.t), a.texto]),
      [],
      ['Estado dos sistemas ao final'],
      ...report.estados.map(s => [s.nome, levelNames[s.nivel], s.texto])
    ];
    const blob = new Blob(['﻿' + lines.map(l => l.map(cell).join(';')).join('\r\n')], {type: 'text/csv;charset=utf-8'});
    const a = el('a', {download: 'relatorio-' + report.cenario + '-' + report.data.slice(0, 16).replace(/[:T]/g, '') + '.csv', href: URL.createObjectURL(blob)});
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function history() {
    try {
      const list = JSON.parse(localStorage.getItem(historyKey) || '[]');
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }
  function saveHistory(report) {
    try {
      localStorage.setItem(historyKey, JSON.stringify([report, ...history()].slice(0, 30)));
    } catch {}
    window.dispatchEvent(new CustomEvent('cenario-historico'));
  }
  $('scnReport').onclick = () => showReport(buildReport());
  $('reportExport').onclick = () => shownReport && exportReport(shownReport);

  // Usado por treinamento.js (janela Treinamentos).
  window.cenario = {
    lista: scenarios.map(s => ({id: s.id, nome: s.nome, descricao: s.descricao, duracao: s.duracao, acoes: (s.acoes || []).length})),
    atual: () => scenario.id,
    iniciar(id) {
      load(id);
      play();
    },
    historico: history,
    limparHistorico() {
      try {
        localStorage.removeItem(historyKey);
      } catch {}
      window.dispatchEvent(new CustomEvent('cenario-historico'));
    },
    mostrarRelatorio: showReport,
    exportarRelatorio: exportReport,
    textoResultado: scoreText,
    textoData: dateText
  };

  let initial = null;
  try {
    initial = localStorage.getItem(lastScenarioKey);
  } catch {}
  load(initial);
  setInterval(tick, 250);
})();
