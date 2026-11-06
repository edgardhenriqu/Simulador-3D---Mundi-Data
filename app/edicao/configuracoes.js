// CONFIGURAÇÕES GERAIS — arquivo de entrada para personalizar o simulador.
// Salve e use Ctrl+R no aplicativo. As preferências já salvas de fundo escuro têm prioridade.
window.CONFIGURACAO_3D = {
  nome: "Virtual Simulator",           // Título da janela e do menu lateral; se houver "3D" no nome, ele fica destacado.
  marca: "Conatus Core",               // Nome no canto superior esquerdo.
  local: "São Paulo • DC01",           // Unidade exibida no cabeçalho e na barra da vista.
  localDescricao: "Data Center Principal",
  voltarAoCore: "",                    // Endereço do Conatus Core para o botão "Voltar ao Core"; vazio: botão visível, ainda sem destino.
  usuario: {nome: "Operador", funcao: "Simulação"}, // Identificação exibida no cabeçalho (não há login).
  modoEscuroPadrao: true,              // Fundo escuro quando o usuário ainda não escolheu o modo.
  peDireito: 2.70,              // Metros; intervalo aceito: 2.2 a 6.
  escalaHorizontal: 1.0,       // Multiplicador da escala da planta; 0.25 a 2.
  animacoes: true,
  fundoClaro: "#e2e8f0",
  fundoEscuro: "#0b1424",
  fundoEscuroGradiente: ["#0a1222", "#14223d", "#0a1222"], // Diagonal: canto superior esquerdo, faixa central, canto inferior direito.
  interface: {
    "--ui-bg": "#060b16",
    "--ui-panel": "#0b1220",
    "--ui-raised": "#152036",
    "--ui-border": "#1f2c44",
    "--ui-text": "#f1f5f9",
    "--ui-muted": "#8b9ab3",
    "--ui-primary": "#2563eb",
    "--ui-primary-hover": "#1d4ed8",
    "--ui-ring": "#60a5fa"
  }
};
