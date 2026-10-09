// Mostra o primeiro erro de código para facilitar a edição manual.
window.addEventListener(
  'error',
  function (event) {
    if (document.getElementById('erroEdicao')) return;
    const box = document.createElement('div');
    box.id = 'erroEdicao';
    box.setAttribute('role', 'alert');
    box.style.cssText =
      'position:fixed;z-index:99999;left:16px;right:16px;bottom:16px;padding:18px;background:#7f1d1d;color:white;border:2px solid #fca5a5;border-radius:8px;font:14px/1.5 sans-serif;white-space:pre-wrap';
    const file = (event.filename || event.target?.src || '').split('/').pop();
    box.textContent =
      'Não foi possível carregar corretamente o projeto.\n' +
      file +
      (event.lineno ? ' · linha ' + event.lineno : '') +
      '\n' +
      (event.message || 'Arquivo não carregado.') +
      '\nCorrija o arquivo e pressione Ctrl+R. A visualização pode estar incompleta.';
    document.body.appendChild(box);
  },
  true
);
