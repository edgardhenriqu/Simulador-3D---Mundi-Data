// Integração dos arquivos editáveis com o modelo. Normalmente não precisa ser alterado.
(function () {
  const config = window.CONFIGURACAO_3D;
  if (
    !config ||
    !Number.isFinite(config.peDireito) ||
    config.peDireito < 2.2 ||
    config.peDireito > 6 ||
    !Number.isFinite(config.escalaHorizontal) ||
    config.escalaHorizontal < 0.25 ||
    config.escalaHorizontal > 2
  )
    throw new Error('Configuração inválida em edicao/configuracoes.js');
  const merged = window.PROJECT_DATA.floors.map(f => {
    const edited = window.PAVIMENTOS_EDITAVEIS?.[f.id];
    if (!edited) throw new Error('Falta o arquivo editável do pavimento ' + f.id);
    // Estes campos existem somente nos arquivos de app/edicao (não há cópia em dados/model-data.js).
    const missing = ['walls', 'columns', 'equipment', 'sensors', 'labels', 'rooms', 'footprint', 'stairs'].filter(
      k => !Array.isArray(edited[k])
    );
    if (edited.id !== f.id || typeof edited.name !== 'string' || missing.length)
      throw new Error('Dados inválidos no pavimento ' + f.id + (missing.length ? ': falta ' + missing.join(', ') : ''));
    for (const e of edited.equipment)
      if (!['x', 'z', 'w', 'd', 'h', 'a'].every(k => Number.isFinite(e[k])) || e.w <= 0 || e.d <= 0 || e.h <= 0)
        throw new Error('Medidas inválidas: ' + e.name);
    for (const wall of edited.walls)
      if (
        wall.length !== 6 ||
        !wall.slice(0, 5).every(Number.isFinite) ||
        wall[4] <= 0 ||
        (wall[5] !== null && (!Number.isFinite(wall[5]) || wall[5] <= 0))
      )
        throw new Error('Parede inválida em ' + f.id);
    return {...f, ...edited, equipmentCount: edited.equipment.length};
  });
  window.PROJECT_DATA.floors = merged;
  if (!Array.isArray(window.DOCUMENTOS_EDITAVEIS))
    throw new Error('Catálogo inválido ou ausente em edicao/documentos.js');
  window.PROJECT_DATA.catalog = window.DOCUMENTOS_EDITAVEIS;
})();
