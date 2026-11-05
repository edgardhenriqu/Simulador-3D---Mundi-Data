// CENÁRIOS DE TREINAMENTO — dados DEMONSTRATIVOS exibidos na barra inferior e no painel direito.
// Não há ligação com sensores, supervisório ou sistemas reais: o tempo corre só dentro do simulador.
// t: segundos desde o início. equipamento: nome exato de um equipamento (a ação "Aprovar" leva a câmera até ele).
// Salve e use Ctrl+R no aplicativo. Para mais de um cenário, acrescente outro objeto na lista.
window.CENARIOS_EDITAVEIS = [
  {
    id: "falha-alimentacao",
    nome: "Falha da alimentação principal",
    descricao: "Simulação de perda da rede da concessionária e transferência para geradores",
    duracao: 300,
    eventos: [
      {t: 0, titulo: "Falha na rede principal"},
      {t: 12, titulo: "Detectada a falha", detalhe: "automático",
        alerta: "Foi detectada a perda da alimentação principal no momento T+00:12."},
      {t: 20, titulo: "Início da transferência", detalhe: "automático"},
      {t: 40, titulo: "Geradores em carga", detalhe: "estimado"},
      {t: 120, titulo: "Estabilização total", detalhe: "do sistema"}
    ],
    objetivos: [
      "Identificar a falha na alimentação principal",
      "Acompanhar a transição para os geradores",
      "Verificar o status dos UPS e baterias",
      "Confirmar a continuidade das cargas críticas",
      "Executar o procedimento de normalização"
    ],
    insights: [
      {t: 12, texto: "Transferência para geradores em andamento (estimativa: 8 segundos)."},
      {t: 20, texto: "UPS sustentando as cargas críticas conforme esperado."},
      {t: 40, texto: "Sistemas de refrigeração operando normalmente."}
    ],
    acoes: [
      {t: 12, titulo: "Verificar status dos geradores", detalhe: "Levar a vista até os geradores", equipamento: "Gerador G1"},
      {t: 20, titulo: "Executar checklist de contingência", detalhe: "Levar a vista até o QGBT", equipamento: "QGBT-REDE A"},
      {t: 40, titulo: "Notificar equipe de plantão", detalhe: "Registro apenas nesta simulação"}
    ]
  }
];
