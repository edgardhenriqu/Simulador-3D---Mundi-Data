'use strict';
// Servidor local do MundiData 3D: entrega a pasta app em http://127.0.0.1:18743 e abre o Edge em modo aplicativo.
// Versão do aplicativo. Ao publicar uma nova versão, atualize também AssemblyVersion em fontes/Launcher.cs e o LEIA-ME.txt.
const VERSION = '1.0.0';
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  {spawn} = require('child_process');
// --web mantém o servidor ativo e permite acesso pelo proxy do Replit.
const WEB = process.argv.includes('--web');
const PORT = WEB ? 5000 : 18743,
  HOST = WEB ? '0.0.0.0' : '127.0.0.1',
  ORIGIN = `http://${HOST}:${PORT}`,
  ROOT = path.join(__dirname, 'app');
// Pasta com PDFs, prévias e inventário confidenciais: nunca é servida no modo --web (publicação).
const PRIVATE_DIR = 'mundidata-arquivos';
const profile = path.join(process.env.LOCALAPPDATA || __dirname, 'MundiData3D', 'perfil');
const logDir = path.join(process.env.LOCALAPPDATA || __dirname, 'MundiData3D');
fs.mkdirSync(logDir, {recursive: true});
const logFile = path.join(logDir, 'aplicativo.log');
// Rotação simples: acima de 1 MB, o registro atual passa a aplicativo.log.1 (substituindo o anterior).
try {
  if (fs.statSync(logFile).size > 1024 * 1024) fs.renameSync(logFile, logFile + '.1');
} catch {}
function log(s) {
  fs.appendFileSync(logFile, new Date().toISOString() + ' ' + s + '\n');
}
function openApp() {
  if (WEB || process.argv.includes('--no-open')) return;
  const candidates = [
    path.join(process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(process.env.ProgramFiles || 'C:/Program Files', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Microsoft/Edge/Application/msedge.exe')
  ];
  const edge = candidates.find(p => fs.existsSync(p));
  if (!edge) {
    log('Microsoft Edge não localizado.');
    process.stderr.write('Microsoft Edge nao localizado. Abra ' + ORIGIN + ' no navegador.\n');
    return;
  }
  const p = spawn(
    edge,
    [`--app=${ORIGIN}/`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check'],
    {detached: true, stdio: 'ignore', windowsHide: true}
  );
  p.on('error', e => log(e.message));
  p.unref();
}
let lastHeartbeat = Date.now();
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};
const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (!WEB) res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Cache-Control', 'no-cache');
  if (!WEB && req.headers.host !== `${HOST}:${PORT}`) {
    res.writeHead(403);
    res.end('Host inválido');
    return;
  }
  if (req.url === '/api/health') {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({app: 'MundiData3D', version: VERSION}));
    return;
  }
  if (req.url === '/api/heartbeat') {
    if (req.method !== 'POST' || req.headers['x-mundidata'] !== '1' || (!WEB && req.headers.origin !== ORIGIN)) {
      res.writeHead(403);
      res.end();
      return;
    }
    lastHeartbeat = Date.now();
    res.writeHead(204);
    res.end();
    return;
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405);
    res.end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }
  if (
    pathname.includes('\0') ||
    pathname.includes('\\') ||
    pathname.split('/').some(x => x === '..' || x.startsWith('.'))
  ) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (WEB && pathname.split('/').some(x => x.toLowerCase() === PRIVATE_DIR)) {
    res.writeHead(404);
    res.end('Arquivo não encontrado');
    return;
  }
  const file = path.resolve(ROOT, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end('Arquivo não encontrado');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    if (!mime[ext]) {
      res.writeHead(403);
      res.end();
      return;
    }
    res.setHeader('Content-Type', mime[ext]);
    res.setHeader('Accept-Ranges', 'bytes');
    let start = 0,
      end = stat.size - 1;
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || (!match[1] && !match[2])) {
        res.writeHead(416, {'Content-Range': `bytes */${stat.size}`});
        res.end();
        return;
      }
      if (match[1]) {
        start = Number(match[1]);
        if (match[2]) end = Math.min(Number(match[2]), end);
      } else start = Math.max(0, stat.size - Number(match[2]));
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= stat.size) {
        res.writeHead(416, {'Content-Range': `bytes */${stat.size}`});
        res.end();
        return;
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    }
    res.setHeader('Content-Length', end - start + 1);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const stream = fs.createReadStream(file, {start, end});
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  });
});
server.on('error', err => {
  if (WEB) {
    console.error(err);
    process.exit(1);
  }
  if (err.code !== 'EADDRINUSE') {
    log(err.message);
    process.exitCode = 1;
    return;
  }
  http
    .get(ORIGIN + '/api/health', res => {
      let body = '';
      res.on('data', x => (body += x));
      res.on('end', () => {
        try {
          if (JSON.parse(body).app !== 'MundiData3D') throw Error('Porta ocupada por outro programa.');
          openApp();
        } catch (e) {
          log(e.message);
          process.exitCode = 1;
        }
      });
    })
    .on('error', e => {
      log(e.message);
      process.exitCode = 1;
    });
});
server.listen(PORT, HOST, () => {
  log('Aplicativo iniciado em ' + ORIGIN);
  if (WEB) {
    console.log('MundiData 3D disponível na porta ' + PORT);
    return;
  }
  openApp();
  const timer = setInterval(() => {
    if (Date.now() - lastHeartbeat > 180000) {
      log('Encerrado após três minutos sem janela ativa.');
      clearInterval(timer);
      server.close();
      server.closeAllConnections();
    }
  }, 15000);
  timer.unref();
});
