// CONFIGURAÇÕES GERAIS — arquivo de entrada para personalizar o simulador.
// Salve e use Ctrl+R no aplicativo. As preferências já salvas de fundo escuro têm prioridade.
window.CONFIGURACAO_3D = {
  nome: "Virtual Simulator - Conatus Core", // Título da janela, do cabeçalho e da tela cheia.
  peDireito: 2.70,              // Metros; intervalo aceito: 2.2 a 6.
  escalaHorizontal: 1.0,       // Multiplicador da escala da planta; 0.25 a 2.
  animacoes: true,
  fundoClaro: "#e2e8f0",
  fundoEscuro: "#161f3d",
  fundoEscuroGradiente: ["#111a2d", "#192452", "#111a2d"], // Diagonal: canto superior esquerdo, faixa central, canto inferior direito.
  interface: {
    "--ui-bg": "#020617",
    "--ui-panel": "#0f172a",
    "--ui-raised": "#1e293b",
    "--ui-border": "#334155",
    "--ui-text": "#f8fafc",
    "--ui-muted": "#94a3b8",
    "--ui-primary": "#0369a1",
    "--ui-primary-hover": "#075985",
    "--ui-ring": "#38bdf8"
  }
};
