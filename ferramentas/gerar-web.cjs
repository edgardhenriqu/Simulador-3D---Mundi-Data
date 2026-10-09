// Gera a pasta "web" (versão para hospedagem) a partir de "app", SEM os documentos confidenciais.
// Uso (na pasta MundiData3D): runtime\node.exe ferramentas\gerar-web.cjs
// - Não copia app/MundiData-arquivos (PDFs, prévias JPG e inventário).
// - Remove "url" e "preview" do catálogo em edicao/documentos.js; a biblioteca mostra só nome, disciplina e observações.
// - Ao final, confere que nenhum .pdf/.jpg de documento nem referência a MundiData-arquivos ficou na pasta gerada.
// Publique somente a pasta "web". Nunca publique a pasta "app".
const fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..');
const src = path.join(root, 'app');
const out = path.join(root, 'web');
const PRIVATE = 'MundiData-arquivos';

fs.rmSync(out, {recursive: true, force: true});
fs.cpSync(src, out, {
  recursive: true,
  filter: file => path.relative(src, file).split(path.sep)[0] !== PRIVATE
});

const docsFile = path.join(out, 'edicao', 'documentos.js');
const sandbox = {window: {}};
new Function('window', fs.readFileSync(docsFile, 'utf8'))(sandbox.window);
const docs = sandbox.window.DOCUMENTOS_EDITAVEIS;
if (!Array.isArray(docs)) throw new Error('Catálogo inválido em edicao/documentos.js');
const publicDocs = docs.map(({url, preview, ...d}) => d);
fs.writeFileSync(
  docsFile,
  '// Catálogo da versão web: sem url/preview (documentos confidenciais não são publicados).\n' +
    'window.DOCUMENTOS_EDITAVEIS = ' +
    JSON.stringify(publicDocs, null, 2) +
    ';\n'
);

// Conferência: nada da pasta privada pode ter sido incluído.
const problems = [];
(function scan(dir) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (/\.(pdf|jpe?g)$/i.test(e.name)) problems.push(path.relative(out, p));
    else if (/\.(js|html|css|json)$/i.test(e.name) && fs.readFileSync(p, 'utf8').includes(PRIVATE))
      problems.push(path.relative(out, p) + ' (referência a ' + PRIVATE + ')');
  }
})(out);
if (problems.length) {
  fs.rmSync(out, {recursive: true, force: true});
  throw new Error('Versão web cancelada; arquivos confidenciais encontrados:\n' + problems.join('\n'));
}
console.log('Pasta "web" gerada sem documentos confidenciais (' + publicDocs.length + ' itens no catálogo).');
