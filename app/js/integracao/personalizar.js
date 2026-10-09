// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Usa de modelo.js: DATA, $, building, factor, height, fit
// Usa de visual.js: visualRunning (altera)
// ----
// Aplica a personalização depois da construção dos acabamentos.
const customConfig = window.CONFIGURACAO_3D;
document.title = customConfig.nome + ' · MundiData';
const productTitle = document.querySelector('.productTitle');
if (productTitle) {
  productTitle.replaceChildren();
  const name = customConfig.nome;
  if (name.endsWith(' 3D')) {
    productTitle.append(document.createTextNode(name.slice(0, -3) + ' '));
    const suffix = document.createElement('span');
    suffix.textContent = '3D';
    productTitle.append(suffix);
  } else productTitle.textContent = name;
}
// Contagens exibidas na interface, calculadas a partir dos dados (marcadas com data-contagem no index.html).
const contagens = {
  pavimentos: DATA.floors.length,
  documentos: DATA.catalog.length,
  paginas: DATA.catalog.reduce((total, doc) => total + (Number(doc.pages) || 0), 0)
};
for (const el of document.querySelectorAll('[data-contagem]')) el.textContent = contagens[el.dataset.contagem];
const toolbarTitle =document.querySelector('#viewToolbar strong');
if (toolbarTitle) toolbarTitle.textContent = customConfig.nome;
for (const [key, color] of Object.entries(customConfig.interface || {}))
  if (key.startsWith('--ui-') && CSS.supports('color', color)) document.documentElement.style.setProperty(key, color);
$('height').value = height;
$('scale').value = factor;
building.scale.set(factor, 1, factor);
fit();
if (!customConfig.animacoes) {
  visualRunning = false;
  $('animateEquipment').checked = false;
}
