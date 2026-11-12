// CONFIGURAÇÕES GERAIS — arquivo de entrada para personalizar o simulador.
// Salve e use Ctrl+R no aplicativo. As preferências já salvas de fundo escuro têm prioridade.
window.CONFIGURACAO_3D = {
  nome: "Virtual Simulator", // Título da janela e do menu lateral; o primeiro "3D" fica destacado.
  marca: "Conatus Core",               // Nome no canto superior esquerdo.
  local: "São Paulo • DC01",           // Unidade exibida no cabeçalho e na barra da vista.
  localDescricao: "Data Center Principal",
  voltarAoCore: "",                    // Endereço do Conatus Core para o link "Voltar ao Core"; vazio oculta o link.
  usuario: {nome: "Operador", funcao: "Simulação"}, // Identificação exibida no cabeçalho (não há login).
  modoEscuroPadrao: true,              // Fundo escuro quando o usuário ainda não escolheu o modo.
  peDireito: 2.70,              // Metros; intervalo aceito: 2.2 a 6.
  escalaHorizontal: 1.0,       // Multiplicador da escala da planta; 0.25 a 2.
  animacoes: true,
  fundoClaro: "#e2e8f0",
  fundoEscuro: "#020617",
  fundoEscuroGradiente: ["#020617", "#0f172a", "#020617"], // Diagonal: canto superior esquerdo, faixa central, canto inferior direito.
  // Paleta do Conatus Core (/coord): fundo slate-950, painéis slate-900, destaque sky-400, ícones sky-300.
  interface: {
    "--ui-bg": "#020617",
    "--ui-panel": "#0f172a",
    "--ui-raised": "#1e293b",
    "--ui-border": "rgb(255 255 255 / 10%)",
    "--ui-text": "#ffffff",
    "--ui-muted": "#94a3b8",
    "--ui-primary": "#075985",
    "--ui-primary-hover": "#0369a1",
    "--ui-ring": "#38bdf8"
  }
};
