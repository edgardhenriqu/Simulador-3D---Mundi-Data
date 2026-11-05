// Teste rápido do simulador: sobe o servidor em modo --web (porta 5000), abre a página no Microsoft Edge sem janela
// e confere carregamento, busca, caminhada nos pavimentos, vista de 4 pavimentos e o bloqueio dos documentos.
// Uso (na pasta MundiData3D, com o aplicativo de qualquer modo fechado ou aberto):  runtime\node.exe ferramentas\testar.cjs
// Termina com código 0 quando tudo passa e 1 quando algo falha. Não precisa de internet nem de bibliotecas extras.
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http'),
  {spawn, spawnSync} = require('child_process');

const ROOT = path.join(__dirname, '..');
const BASE = 'http://127.0.0.1:5000';
const DEBUG_PORT = 9400 + Math.floor(Math.random() * 400);
const results = [];
const wait = ms => new Promise(r => setTimeout(r, ms));
function check(name, ok, detail = '') {
  results.push({name, ok: !!ok});
  console.log((ok ? '  ok    ' : '  FALHA ') + name + (detail ? ' — ' + detail : ''));
}
function get(url) {
  return new Promise(resolve => {
    http
      .get(url, res => {
        let body = '';
        res.on('data', x => (body += x));
        res.on('end', () => resolve({status: res.statusCode, body}));
      })
      .on('error', e => resolve({status: 0, body: e.message}));
  });
}
function findEdge() {
  const candidates = [
    path.join(process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(process.env.ProgramFiles || 'C:/Program Files', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Microsoft/Edge/Application/msedge.exe')
  ];
  return candidates.find(p => fs.existsSync(p));
}

// Conexão mínima com o protocolo de depuração do Edge (Chrome DevTools Protocol).
async function openPage(edge, profile) {
  const browser = spawn(
    edge,
    [
      '--headless=new',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--no-first-run',
      '--remote-debugging-port=' + DEBUG_PORT,
      '--user-data-dir=' + profile,
      'about:blank'
    ],
    {stdio: 'ignore'}
  );
  let targets;
  for (let i = 0; i < 30 && !targets; i++) {
    await wait(1000);
    try {
      targets = JSON.parse((await get(`http://127.0.0.1:${DEBUG_PORT}/json`)).body);
    } catch {}
  }
  if (!targets) throw new Error('o Edge não abriu a porta de depuração');
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const pending = {},
    problems = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending[m.id]) {
      pending[m.id](m);
      delete pending[m.id];
    }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      problems.push('exceção: ' + (d.exception?.description || d.text).split('\n')[0]);
    }
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type))
      problems.push('console: ' + m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      const url = m.params.entry.url || '';
      // Esperados no modo --web: documentos confidenciais bloqueados e ícone inexistente.
      if (!/\/MundiData-arquivos\/|\/favicon\.ico$/.test(url)) problems.push('erro: ' + m.params.entry.text + ' ' + url);
    }
  };
  // O Edge sem janela desenha por software (SwiftShader); cada quadro do modelo leva segundos e a compilação inicial
  // dos sombreadores pode passar de 30 s. O limite é folgado e as respostas lentas aparecem como aviso.
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id,
        started = Date.now();
      pending[n] = m => {
        const seconds = (Date.now() - started) / 1000;
        if (seconds > 20) console.log('  aviso resposta lenta do Edge: ' + method + ' em ' + seconds.toFixed(0) + ' s');
        m.error ? reject(new Error(m.error.message)) : resolve(m.result);
      };
      ws.send(JSON.stringify({id: n, method, params}));
      setTimeout(() => pending[n] && (delete pending[n], reject(new Error('sem resposta: ' + method))), 120000);
    });
  const evaluate = async expression => {
    const r = await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 1400, height: 900, deviceScaleFactor: 1, mobile: false});
  const close = () => {
    try {
      ws.close();
    } catch {}
    browser.kill();
  };
  return {send, evaluate, problems, close};
}

async function main() {
  console.log('MundiData 3D · teste rápido');
  if ((await get(BASE + '/api/health')).status) {
    console.log('A porta 5000 já está em uso. Feche o outro servidor e rode o teste de novo.');
    process.exit(1);
  }
  const node = process.execPath;
  const server = spawn(node, [path.join(ROOT, 'server.cjs'), '--web'], {cwd: ROOT, stdio: 'ignore'});
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mundidata-teste-'));
  let page;
  try {
    let health;
    for (let i = 0; i < 20 && !health?.status; i++) {
      await wait(500);
      health = await get(BASE + '/api/health');
    }
    console.log('Servidor (modo web)');
    check('responde em /api/health', health.status === 200 && JSON.parse(health.body).app === 'MundiData3D');
    check('entrega a página inicial', (await get(BASE + '/')).status === 200);
    for (const p of ['/MundiData-arquivos/plantas/D01.pdf', '/MundiData-arquivos/inventario.json', '/mundidata-ARQUIVOS/previas/D12.jpg'])
      check('bloqueia ' + p, (await get(BASE + p)).status === 404);
    for (const p of ['/../server.cjs', '/.git/config', '/%2e%2e/server.cjs'])
      check('recusa ' + p, [400, 403, 404].includes((await get(BASE + p)).status));

    console.log('Página (Edge sem janela)');
    const edge = findEdge();
    if (!edge) throw new Error('Microsoft Edge não encontrado');
    page = await openPage(edge, profile);
    await page.send('Page.navigate', {url: BASE + '/'});
    let ready = false;
    const start = Date.now();
    while (!ready && Date.now() - start < 90000) {
      await wait(1000);
      ready = await page
        .evaluate(
          `(() => { try { return getComputedStyle(document.getElementById('loading')).display === 'none' && typeof floors === 'object'; } catch { return false; } })()`
        )
        .catch(() => false);
    }
    check('carrega o modelo', ready, ((Date.now() - start) / 1000).toFixed(1) + ' s');
    if (!ready) throw new Error('a página não terminou de carregar');
    await wait(1500);
    check('sem aviso vermelho de erro', !(await page.evaluate(`!!document.getElementById('erroEdicao')`)));
    const revision = await page.evaluate(`typeof THREE === 'object' ? THREE.REVISION : null`);
    check('Three.js carregado', revision, 'r' + revision);
    const counts = await page.evaluate(`(() => {
      document.getElementById('assetsBtn').click();
      return new Promise(r => setTimeout(() => {
        const text = document.getElementById('assetCount').textContent;
        document.querySelector('dialog[open]')?.close();
        r({text, total: DATA.floors.reduce((s, f) => s + f.equipment.length, 0), docs: DATA.catalog.length});
      }, 800));
    })()`);
    check('busca lista todos os equipamentos', counts.text.startsWith(counts.total + ' de ' + counts.total), counts.text);
    check('catálogo de documentos carregado', counts.docs > 0, counts.docs + ' documentos');
    const names = {s2: '2º subsolo', s1: '1º subsolo', ter: 'Térreo', cob: 'Cobertura'};
    for (const [id, name] of Object.entries(names)) {
      const status = await page.evaluate(`(() => {
        const s = document.getElementById('floorSelect'); s.value = '${id}'; s.dispatchEvent(new Event('change'));
        document.getElementById('walkBtn').click();
        return new Promise(r => setTimeout(() => r(document.getElementById('status').textContent), 1500));
      })()`);
      check('caminhada: ' + name, status.includes(name) && status.includes('Caminhar'), status);
      await page.evaluate(`document.getElementById('orbitBtn').click()`);
    }
    const four = await page.evaluate(`(() => {
      const s = document.getElementById('floorSelect'); s.value = 'all'; s.dispatchEvent(new Event('change'));
      document.getElementById('fourFloorsBtn').click();
      return new Promise(r => setTimeout(() => r(document.body.classList.contains('four-floors')), 2000));
    })()`);
    check('vista de 4 pavimentos', four);

    console.log('Layout Conatus Core');
    const core = await page.evaluate(`(() => {
      const s = document.getElementById('floorSelect'); s.value = 'ter'; s.dispatchEvent(new Event('change'));
      return new Promise(r => setTimeout(() => {
        const api = document.getElementById('apiStatus').textContent.trim();
        const floorCopy = document.getElementById('coreFloor').value;
        document.querySelector('[data-nav=explorar]').click();
        const panel = document.body.classList.contains('panel-open');
        document.querySelector('.panelClose').click();
        document.getElementById('measureTool').click();
        const b = cv.getBoundingClientRect();
        pick({clientX: b.left + b.width * 0.42, clientY: b.top + b.height * 0.55});
        pick({clientX: b.left + b.width * 0.62, clientY: b.top + b.height * 0.5});
        const measure = document.getElementById('measureReadout').textContent;
        document.getElementById('measureTool').click();
        document.getElementById('scnPlay').click();
        setTimeout(() => {
          document.getElementById('scnPlay').click();
          r({api, floorCopy, panel, measure, elapsed: document.getElementById('scnElapsed').textContent,
             state: document.getElementById('scnState').textContent.trim(), layers: document.querySelectorAll('#layersPopover input').length});
        }, 2300);
      }, 2000));
    })()`);
    check('indicador de conexão com o servidor', core.api === 'API conectada', core.api);
    check('pavimento sincronizado na barra da vista', core.floorCopy === 'ter');
    check('menu Explorar abre os controles', core.panel);
    check('camadas no menu suspenso', core.layers >= 7, core.layers + ' opções');
    check('ferramenta Medir', /^Distância \d/.test(core.measure), core.measure.split(' (')[0]);
    check('cenário avança e pausa', core.elapsed !== '00:00:00' && core.state === 'Pausado', core.elapsed + ' · ' + core.state);
    await wait(500);
    check('sem exceções nem erros no console', page.problems.length === 0, page.problems.slice(0, 5).join(' | '));
  } catch (e) {
    check('execução do teste', false, e.message);
  } finally {
    page?.close();
    server.kill();
    // O Edge leva alguns segundos para liberar o perfil temporário; se ainda estiver preso, fica para o Windows limpar.
    for (let i = 0; i < 10; i++) {
      await wait(1000);
      try {
        fs.rmSync(profile, {recursive: true, force: true});
        break;
      } catch {}
    }
  }

  console.log('Geometria (fora do navegador)');
  const attenuators = spawnSync(node, [path.join(__dirname, 'verificar-atenuadores.cjs')], {cwd: ROOT, encoding: 'utf8'});
  check('atenuadores e portas da cobertura', attenuators.status === 0, attenuators.status ? attenuators.stderr.split('\n')[0] : '');

  const failed = results.filter(r => !r.ok).length;
  console.log(failed ? `\n${failed} de ${results.length} verificações falharam.` : `\nTodas as ${results.length} verificações passaram.`);
  process.exit(failed ? 1 : 0);
}
main();
