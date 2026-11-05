// Gera o cabeçalho "Dependências" no início de cada script de app/js.
// Uso (na pasta MundiData3D): npm i acorn acorn-walk  e  node ferramentas/atualizar-dependencias.cjs app
// A lista de scripts e sua ordem vêm do app/index.html; não é preciso alterar este arquivo ao incluir um script.
const fs = require('fs'),
  path = require('path'),
  acorn = require('acorn'),
  walk = require('acorn-walk');
const base = process.argv[2];
// Ordem lida do index.html: os scripts marcados com type="text/x-depois-do-three", na ordem em que aparecem.
const order = [
  ...fs.readFileSync(path.join(base, 'index.html'), 'utf8').matchAll(/type="text\/x-depois-do-three" src="([^"]+)"/g)
].map(m => m[1]);
if (!order.length) throw new Error('Nenhum script encontrado em ' + path.join(base, 'index.html'));
const decl = {},
  uses = {},
  assigns = {},
  src = {};
for (const f of order) {
  src[f] = fs.readFileSync(path.join(base, f), 'utf8');
  const ast = acorn.parse(src[f], {ecmaVersion: 'latest'});
  decl[f] = new Set();
  for (const s of ast.body) {
    if (s.type === 'VariableDeclaration')
      for (const d of s.declarations)
        walk.fullAncestor(d.id, n => {
          if (n.type === 'Identifier') decl[f].add(n.name);
        });
    if (s.type === 'FunctionDeclaration') decl[f].add(s.id.name);
  }
  uses[f] = new Set();
  assigns[f] = new Set();
  walk.fullAncestor(ast, (n, _st, anc) => {
    const p = anc[anc.length - 2];
    if (
      n.type === 'Identifier' &&
      !(p && p.type === 'MemberExpression' && p.property === n && !p.computed) &&
      !(
        p &&
        (p.type === 'Property' || p.type === 'MethodDefinition' || p.type === 'PropertyDefinition') &&
        p.key === n &&
        !p.computed &&
        !p.shorthand
      )
    )
      uses[f].add(n.name);
    if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier') assigns[f].add(n.left.name);
    if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') assigns[f].add(n.argument.name);
  });
}
const short = f => path.basename(f);
const wrap = (prefix, items) => {
  const lines = [];
  let cur = '// ' + prefix;
  for (const it of items) {
    if ((cur + ' ' + it).length > 118) {
      lines.push(cur.replace(/,$/, ','));
      cur = '//     ' + it;
    } else cur += (cur.endsWith(': ') || cur.endsWith('     ') ? '' : ' ') + it;
  }
  lines.push(cur);
  return lines.join('\n');
};
for (const f of order) {
  const head = ['// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----'];
  for (const g of order) {
    if (g === f) continue;
    const s = [...decl[g]].filter(x => !decl[f].has(x) && uses[f].has(x));
    if (s.length)
      head.push(
        wrap(
          'Usa de ' + short(g) + ': ',
          s.map((x, i) => x + (assigns[f].has(x) ? ' (altera)' : '') + (i < s.length - 1 ? ',' : ''))
        )
      );
  }
  const users = order.filter(g => g !== f && [...decl[f]].some(x => !decl[g].has(x) && uses[g].has(x))).map(short);
  if (users.length)
    head.push(
      '// Usado por: ' +
        users.join(', ') +
        '. Renomear ou remover variáveis globais deste arquivo exige ajustar esses arquivos.'
    );
  if (head.length === 1) head.push('// Não usa variáveis globais de outros scripts do projeto.');
  head.push('// ----');
  let s = src[f];
  // Preserva a quebra de linha do arquivo (CRLF no Windows) e aceita cabeçalhos antigos em LF ou CRLF.
  const eol = s.includes('\r\n') ? '\r\n' : '\n';
  s = s.replace(/^\/\/ ---- Dependências[\s\S]*?\r?\n\/\/ ----\r?\n/, '');
  fs.writeFileSync(path.join(base, f), head.join('\n').replace(/\n/g, eol) + eol + s);
}
console.log('ok');
