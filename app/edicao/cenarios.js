// CENÁRIOS DE TREINAMENTO — dados DEMONSTRATIVOS exibidos na barra inferior e no painel direito.
// Não há ligação com sensores, supervisório ou sistemas reais: o tempo corre só dentro do simulador.
// Tempos, temperaturas e autonomias são exemplos para treinamento, não valores medidos do prédio.
// Salve e use Ctrl+R no aplicativo. Para outro cenário, acrescente um objeto na lista do fim do arquivo.
//
// CADA CENÁRIO
//   id, nome, descricao, duracao (segundos).
//   sistemas: o que o cenário acompanha na vista 3D e no quadro "Estado dos sistemas" (lista SISTEMAS abaixo).
//   caminhos: linhas de energia desenhadas entre equipamentos; a cor segue o estado do sistema indicado.
//   eventos: marcos da linha do tempo. t = segundos desde o início.
//     estados: a partir do evento, o sistema passa ao nível indicado e fica assim até outro evento mudá-lo.
//       nivel: "normal" (verde), "alerta" (âmbar) ou "falha" (vermelho, pisca). texto: descrição curta.
//       autonomia: segundos de bateria a partir deste evento (aparece em contagem regressiva).
//       aoEsgotar: efeito aplicado se a autonomia chegar a zero antes de outro evento mudar o sistema.
//     luz: iluminação da vista, de 0.3 (penumbra) a 1 (normal). alerta: texto que vai para o sino e o Copilot.
//   insights: observações do Copilot. acoes: sugestões que o operador aprova ou recusa.
//     equipamento: nome exato de um equipamento (ao aprovar, a câmera vai até ele).
//     recomendado: "aprovar" ou "recusar" — a resposta esperada, usada na nota do relatório.
//     prazo: segundos para responder; depois disso a ação conta como "sem resposta".
//     seAprovar / seRecusar / seIgnorar: EFEITO da decisão (seIgnorar vale seRecusar quando não informado).
//
// EFEITO (em seAprovar, seRecusar, seIgnorar e aoEsgotar)
//   atraso: segundos somados a todos os eventos que ainda não aconteceram.
//   estados: muda sistemas na hora (mesmo formato dos eventos). alerta e insight: textos exibidos na hora.

// Sistemas disponíveis. rotulos: etiquetas de ambiente cujo ponto muda de cor (nomes exatos).
// equipamentos: início do nome dos equipamentos que recebem sinalizador e brilho ("Gerador" pega G1 a G4).
// parados: nível em que os motores deixam de vibrar. sinalizadores: false = sem luz no topo (para grupos grandes).
const SISTEMAS = {
  rede: {nome: "Rede da concessionária", rotulos: ["Subestação"], equipamentos: ["Cubículos de MT", "QGBT-REDE", "TRAFO"]},
  geradores: {nome: "Geradores", rotulos: ["Geradores"], equipamentos: ["Gerador"], parados: "falha"},
  ups: {nome: "UPS e baterias", rotulos: ["Sala UPS", "Sala de baterias"], equipamentos: ["UPS-", "BAT-"]},
  cargas: {nome: "Cargas críticas (TI)", rotulos: ["Servidores", "WAN", "LAN", "Área IBM"], equipamentos: ["Rack "], sinalizadores: false}
};
const CAMINHO_REDE = {sistema: "Rede da concessionária", pontos: ["Cubículos de MT", "TRAFO 1", "QGBT-REDE A", "UPS-A"]};
const CAMINHO_GERADORES = {sistema: "Geradores", pontos: ["Gerador G1", "USCA A", "QGBT-REDE A"]};

window.CENARIOS_EDITAVEIS = [
  {
    id: "falha-alimentacao",
    nome: "Falha da alimentação principal",
    descricao: "Perda da rede da concessionária e transferência para geradores",
    duracao: 150,
    sistemas: [SISTEMAS.rede, SISTEMAS.geradores, SISTEMAS.ups, SISTEMAS.cargas],
    caminhos: [CAMINHO_REDE, CAMINHO_GERADORES],
    eventos: [
      {t: 0, titulo: "Falha na rede principal", luz: 0.5,
        estados: {
          "Rede da concessionária": {nivel: "falha", texto: "Sem tensão"},
          "Geradores": {nivel: "falha", texto: "Parados — sem partida"},
          "UPS e baterias": {nivel: "alerta", texto: "Em bateria", autonomia: 600},
          "Cargas críticas (TI)": {nivel: "normal", texto: "Alimentadas pelo UPS"}
        }},
      {t: 12, titulo: "Detectada a falha", detalhe: "automático",
        alerta: "Foi detectada a perda da alimentação principal."},
      {t: 20, titulo: "Início da transferência", detalhe: "automático",
        estados: {"Geradores": {nivel: "alerta", texto: "Partida e sincronismo"}}},
      {t: 40, titulo: "Geradores em carga", detalhe: "estimado", luz: 1,
        estados: {
          "Geradores": {nivel: "normal", texto: "Em carga"},
          "UPS e baterias": {nivel: "alerta", texto: "Recarregando baterias"}
        }},
      {t: 120, titulo: "Estabilização total", detalhe: "do sistema",
        estados: {
          "Rede da concessionária": {nivel: "normal", texto: "Tensão restabelecida"},
          "UPS e baterias": {nivel: "normal", texto: "Operação normal"},
          "Cargas críticas (TI)": {nivel: "normal", texto: "Operação normal"}
        }}
    ],
    insights: [
      {t: 12, texto: "Transferência para geradores em andamento (estimativa: 8 segundos)."},
      {t: 20, texto: "UPS sustentando as cargas críticas conforme esperado."},
      {t: 40, texto: "Sistemas de refrigeração operando normalmente."}
    ],
    acoes: [
      {t: 12, titulo: "Verificar status dos geradores", detalhe: "Levar a vista até os geradores", equipamento: "Gerador G1",
        recomendado: "aprovar", prazo: 25,
        seRecusar: {atraso: 15, alerta: "Partida dos geradores sem acompanhamento: a transferência atrasou 15 segundos."}},
      {t: 20, titulo: "Executar checklist de contingência", detalhe: "Levar a vista até o QGBT", equipamento: "QGBT-REDE A",
        recomendado: "aprovar",
        seRecusar: {alerta: "Checklist de contingência não executado."}},
      {t: 26, titulo: "Desligar o UPS-B para poupar baterias", detalhe: "Sugestão a avaliar — nem toda sugestão deve ser aceita",
        recomendado: "recusar",
        seAprovar: {
          estados: {"UPS e baterias": {nivel: "falha", texto: "UPS-B desligado — sem redundância"}},
          alerta: "UPS-B desligado durante a contingência: as cargas ficaram sem redundância."
        }},
      {t: 40, titulo: "Notificar equipe de plantão", detalhe: "Registro apenas nesta simulação",
        recomendado: "aprovar",
        seRecusar: {alerta: "Equipe de plantão não notificada."}}
    ]
  }
];
