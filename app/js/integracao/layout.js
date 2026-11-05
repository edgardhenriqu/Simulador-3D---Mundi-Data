// ---- Dependências (gerado a partir do código; os scripts compartilham variáveis globais) ----
// Não usa variáveis globais de outros scripts do projeto.
// ----
// Organiza os controles existentes sem duplicar IDs ou seus eventos.
(() => {
  const sidebar = document.querySelector('.layout > aside');
  const navigation = document.getElementById('navSection');
  const floorSection = sidebar.querySelector('section');
  floorSection.classList.add('floorControls');
  floorSection.after(navigation);
  for (const section of sidebar.querySelectorAll(':scope > section')) {
    if (section === floorSection || section === navigation) continue;
    const heading = section.querySelector('h2');
    if (!heading) continue;
    const details = document.createElement('details');
    details.className = 'controlGroup';
    const summary = document.createElement('summary');
    summary.textContent = heading.textContent;
    heading.remove();
    const content = document.createElement('div');
    content.className = 'controlGroupContent';
    while (section.firstChild) content.append(section.firstChild);
    details.append(summary, content);
    section.append(details);
    section.classList.add('collapsibleSection');
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      for (const other of sidebar.querySelectorAll('.controlGroup')) {
        if (other !== details) other.open = false;
      }
    });
  }
})();
