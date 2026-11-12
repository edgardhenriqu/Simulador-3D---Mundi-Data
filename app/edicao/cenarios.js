// CENÁRIOS DE TREINAMENTO — dados DEMONSTRATIVOS exibidos na barra inferior e no painel direito.
// Não há ligação com sensores, supervisório ou sistemas reais: o tempo corre só dentro do simulador.
// t: segundos desde o início. equipamento: nome exato de um equipamento (a ação "Aprovar" leva a câmera até ele).
// Salve e use Ctrl+R no aplicativo. Para mais de um cenário, acrescente outro objeto na lista.
//
// sistemas: o que o cenário acompanha na vista 3D e no quadro "Estado dos sistemas".
//   rotulos: nomes exatos das etiquetas de ambiente cujo ponto muda de cor.
//   equipamentos: início do nome dos equipamentos que recebem sinalizador e brilho (ex.: "Gerador" pega G1 a G4).
// estados (em cada evento): a partir daquele momento, o sistema passa ao nível indicado e fica assim até outro evento mudá-lo.
//   nivel: "normal" (verde), "alerta" (âmbar) ou "falha" (vermelho, pisca). texto: descrição curta do estado.
//   Antes de iniciar o cenário, todos os sistemas aparecem como normais.
window.CENARIOS_EDITAVEIS = [
  {
    id: "falha-alimentacao",
    nome: "Falha da alimentação principal",
    descricao: "Simulação de perda da rede da concessionária e transferência para geradores",
    duracao: 300,
    sistemas: [
      {nome: "Rede da concessionária", rotulos: ["Subestação"], equipamentos: ["Cubículos de MT", "QGBT-REDE"]},
      {nome: "Geradores", rotulos: ["Geradores"], equipamentos: ["Gerador"], parados: "falha"}, // parados: no nível indicado o motor não vibra.
      {nome: "UPS e baterias", rotulos: ["Sala UPS", "Sala de baterias"], equipamentos: ["UPS-", "BAT-"]}
    ],
    eventos: [
      {t: 0, titulo: "Falha na rede principal",
        estados: {
          "Rede da concessionária": {nivel: "falha", texto: "Sem tensão"},
          "Geradores": {nivel: "falha", texto: "Parados — sem partida"},
          "UPS e baterias": {nivel: "alerta", texto: "Em bateria"}
        }},
      {t: 12, titulo: "Detectada a falha", detalhe: "automático",
        alerta: "Foi detectada a perda da alimentação principal no momento T+00:12."},
      {t: 20, titulo: "Início da transferência", detalhe: "automático",
        estados: {"Geradores": {nivel: "alerta", texto: "Partida e sincronismo"}}},
      {t: 40, titulo: "Geradores em carga", detalhe: "estimado",
        estados: {
          "Geradores": {nivel: "normal", texto: "Em carga"},
          "UPS e baterias": {nivel: "alerta", texto: "Recarregando baterias"}
        }},
      {t: 120, titulo: "Estabilização total", detalhe: "do sistema",
        estados: {
          "Rede da concessionária": {nivel: "normal", texto: "Tensão restabelecida"},
          "UPS e baterias": {nivel: "normal", texto: "Operação normal"}
        }}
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
