// EDITE ESTE ARQUIVO para alterar este pavimento. Salve e pressione Ctrl+R no aplicativo.
// x e z: coordenadas da planta. w e d: largura/profundidade em pontos da planta.
// Escala atual: 1 ponto ≈ 0,03528 m. Para converter metros em pontos: metros / 0.0352777777778.
// h: altura em METROS. a: rotação em GRAUS. Não altere o id do pavimento.
// walls: [x1, z1, x2, z2, espessura, alturaEmMetrosOuNull]. Null usa o pé-direito inicial.
// equipment: equipamentos. rooms: destinos de navegação. labels: nomes visíveis.
// Os nomes dos equipamentos também vinculam acabamentos específicos: consulte o guia antes de renomear.
// Atenuadores: cotas explícitas da D03 (L × A × P em metros): frontal 6,47 × 2,30 × 1,20;
// lateral 8,70 × 1,00 × 1,00; CH1 1,43 × 2,40 × 1,50; CH2 2,30 × 2,40 × 1,50.
// w/d incluem 0,8 ponto para compensar o desconto de equipamento em modelo.js.
// O centro da caixa avança para fora; o eixo do vão e a face interna da parede são preservados.
// Pátio leste: passagem aberta junto à CAG e três muretas de 1,10 m, conforme revisão visual.
// Colunas podem informar uma quarta coordenada: altura fixa em metros.
window.PAVIMENTOS_EDITAVEIS = window.PAVIMENTOS_EDITAVEIS || {};
window.PAVIMENTOS_EDITAVEIS.cob = {
  "id": "cob",
  "name": "Cobertura",
  "walls": [
    [
      298,
      102,
      1704,
      581,
      14,
      1.1
    ],
    [
      1704,
      581,
      1425,
      1368,
      14,
      1.1
    ],
    [
      1425,
      1368,
      1416.4115,
      1390.3165,
      14,
      1.1
    ],
    [
      1416.4115,
      1390.3165,
      1407.142,
      1411.652,
      14,
      1.1
    ],
    [
      1407.142,
      1411.652,
      1397.1854999999998,
      1431.9854999999998,
      14,
      1.1
    ],
    [
      1397.1854999999998,
      1431.9854999999998,
      1386.5360000000003,
      1451.2960000000005,
      14,
      1.1
    ],
    [
      1386.5360000000003,
      1451.2960000000005,
      1375.1875,
      1469.5625,
      14,
      1.1
    ],
    [
      1375.1875,
      1469.5625,
      1363.1339999999998,
      1486.7639999999997,
      14,
      1.1
    ],
    [
      1363.1339999999998,
      1486.7639999999997,
      1350.3694999999998,
      1502.8794999999998,
      14,
      1.1
    ],
    [
      1350.3694999999998,
      1502.8794999999998,
      1336.888,
      1517.8879999999997,
      14,
      1.1
    ],
    [
      1336.888,
      1517.8879999999997,
      1322.6835000000003,
      1531.7685000000004,
      14,
      1.1
    ],
    [
      1322.6835000000003,
      1531.7685000000004,
      1307.75,
      1544.5,
      14,
      1.1
    ],
    [
      1307.75,
      1544.5,
      1292.0815,
      1556.0615,
      14,
      1.1
    ],
    [
      1292.0815,
      1556.0615,
      1275.672,
      1566.4320000000002,
      14,
      1.1
    ],
    [
      1275.672,
      1566.4320000000002,
      1258.5155,
      1575.5904999999998,
      14,
      1.1
    ],
    [
      1258.5155,
      1575.5904999999998,
      1240.606,
      1583.516,
      14,
      1.1
    ],
    [
      1240.606,
      1583.516,
      1221.9375,
      1590.1875,
      14,
      1.1
    ],
    [
      1221.9375,
      1590.1875,
      1202.504,
      1595.584,
      14,
      1.1
    ],
    [
      1202.504,
      1595.584,
      1182.2995,
      1599.6844999999998,
      14,
      1.1
    ],
    [
      1182.2995,
      1599.6844999999998,
      1161.318,
      1602.4680000000003,
      14,
      1.1
    ],
    [
      1161.318,
      1602.4680000000003,
      1139.5535,
      1603.9135,
      14,
      1.1
    ],
    [
      1139.5535,
      1603.9135,
      1117.0,
      1604.0,
      14,
      1.1
    ],
    [
      1117.0,
      1604.0,
      389,
      1610,
      14,
      1.1
    ],
    [
      389,
      1610,
      298,
      102,
      14,
      1.1
    ],
    [
      529.622,
      562.73,
      1061.26,
      562.77,
      8,
      null
    ],
    [
      1061.26,
      562.77,
      1061.273,
      740.308,
      8,
      null
    ],
    [
      1061.273,
      740.308,
      1009.112,
      740.304,
      8,
      null
    ],
    [
      947.924,
      740.299,
      529.635,
      740.268,
      8,
      null
    ],
    [
      529.635,
      740.268,
      529.622,
      562.73,
      8,
      null
    ],
    [
      529.635,
      741.271,
      529.64,
      792,
      8,
      null
    ],
    [
      529.66,
      1158,
      529.667,
      1164.553,
      8,
      null
    ],
    [
      529.667,
      1164.553,
      595,
      1164.56,
      8,
      null
    ],
    [
      1005,
      1164.59,
      1061.305,
      1164.593,
      8,
      null
    ],
    [
      1061.305,
      1164.593,
      1061.292,
      1098,
      8,
      null
    ],
    [
      1061.285,
      834,
      1061.273,
      741.311,
      8,
      null
    ],
    [
      1061.26,
      562.77,
      1184.64,
      562.779,
      14,
      null
    ],
    [
      1184.64,
      562.779,
      1184.656,
      777.43,
      14,
      null
    ],
    [
      1184.656,
      777.43,
      1124.471,
      777.425,
      14,
      null
    ],
    [
      1189.408,
      1003.11327,
      1310.06,
      1003.122,
      8,
      1.1
    ],
    [
      1310.06,
      1003.122,
      1310.037,
      699.202,
      8,
      1.1
    ],
    [
      1310.037,
      699.202,
      1185.653,
      699.193,
      8,
      1.1
    ],
    [
      379.213,
      1303.964,
      1445.499,
      1304.044,
      6,
      1.1
    ]
  ],
  "columns": [
    [
      969.848,
      563.395,
      23.4
    ],
    [
      530.926,
      698.833,
      23.4
    ],
    [
      750.141,
      563.048,
      23.4
    ],
    [
      529.592,
      564.205,
      23.4
    ],
    [
      531.731,
      1002.964,
      23.4
    ],
    [
      532.416,
      1304.387,
      23.4
    ],
    [
      751.822,
      1303.831,
      23.4
    ],
    [
      969.904,
      1304.119,
      23.4
    ],
    [
      1189.408,
      1001.268,
      23.4,
      1.1
    ],
    [
      1190.784,
      1303.503,
      23.4
    ],
    [
      1188.211,
      697.046,
      23.4
    ],
    [
      969.798,
      697.662,
      23.4
    ],
    [
      1313.841,
      999.442,
      23.4,
      1.1
    ],
    [
      1309.906,
      698.951,
      23.4,
      1.1
    ]
  ],
  "equipment": [
    {
      "name": "BAT-01 · UPS-B",
      "x": 571.756,
      "z": 621.913,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-02 · UPS-B",
      "x": 623.415,
      "z": 621.917,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-03 · UPS-B",
      "x": 675.074,
      "z": 621.92,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-04 · UPS-B",
      "x": 726.733,
      "z": 621.924,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-01 · UPS-A",
      "x": 582.797,
      "z": 718.205,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-02 · UPS-A",
      "x": 634.456,
      "z": 718.209,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-03 · UPS-A",
      "x": 686.115,
      "z": 718.213,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAT-04 · UPS-A",
      "x": 737.775,
      "z": 718.217,
      "w": 49.15016038755274,
      "d": 38.116450912796005,
      "h": 1.4,
      "kind": "battery",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "FC-14",
      "x": 645.982,
      "z": 582.8,
      "w": 93.2849982865797,
      "d": 36.11032191738568,
      "h": 1.9,
      "kind": "cool",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "FC-13",
      "x": 838.575,
      "z": 582.814,
      "w": 93.2849982865797,
      "d": 36.11032191738568,
      "h": 1.9,
      "kind": "cool",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "CHILLER 1",
      "x": 804.49,
      "z": 845.608,
      "w": 393.2012831004219,
      "d": 80.24515981641264,
      "h": 2.1,
      "kind": "chiller",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "CHILLER 2",
      "x": 804.502,
      "z": 1012.112,
      "w": 393.2012831004219,
      "d": 80.24515981641264,
      "h": 2.1,
      "kind": "chiller",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAG-CH-01-A",
      "x": 798.476,
      "z": 909.802,
      "w": 35.10725741968053,
      "d": 35.10725741968053,
      "h": 0.8,
      "kind": "pump",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D11",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAG-CH-01-B",
      "x": 798.479,
      "z": 944.908,
      "w": 35.10725741968053,
      "d": 35.10725741968053,
      "h": 0.8,
      "kind": "pump",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D11",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAG-CH-02-A",
      "x": 798.488,
      "z": 1075.303,
      "w": 35.10725741968053,
      "d": 35.10725741968053,
      "h": 0.8,
      "kind": "pump",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D11",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "BAG-CH-02-B",
      "x": 798.491,
      "z": 1110.409,
      "w": 35.10725741968053,
      "d": 35.10725741968053,
      "h": 0.8,
      "kind": "pump",
      "a": 0,
      "docs": [
        "D03",
        "D10",
        "D11",
        "D05"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QDAR-A-CT",
      "x": 987.034,
      "z": 594.862,
      "w": 20.06128995410316,
      "d": 57.174676369194,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D15",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QDAR-B-CT",
      "x": 1043.206,
      "z": 591.857,
      "w": 21.064354451808317,
      "d": 57.174676369194,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D16",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QDS-A/B-CT",
      "x": 1043.212,
      "z": 661.067,
      "w": 20.06128995410316,
      "d": 32.098063926565054,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D38",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QD-BAG-CH-01",
      "x": 838.574,
      "z": 563.757,
      "w": 25.07661244262895,
      "d": 14.04290296787221,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D11",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QD-BAG-CH-02",
      "x": 869.67,
      "z": 563.759,
      "w": 25.07661244262895,
      "d": 14.04290296787221,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D11",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QD-AUT-CH-01",
      "x": 896.765,
      "z": 730.265,
      "w": 25.07661244262895,
      "d": 14.04290296787221,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "QD-AUT-CH-02",
      "x": 858.648,
      "z": 730.262,
      "w": 25.07661244262895,
      "d": 14.04290296787221,
      "h": 1.8,
      "kind": "panel",
      "a": 0,
      "docs": [
        "D03",
        "D12"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "Rack de automação",
      "x": 969.786,
      "z": 675.104,
      "w": 26.079676940334107,
      "d": 22.067418949513474,
      "h": 1.8,
      "kind": "rack",
      "a": 0,
      "docs": [
        "D03"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "Atenuador lateral",
      "x": 519.4767716535433,
      "z": 975,
      "w": 29.14645669291339,
      "d": 247.41417322834647,
      "h": 1.0,
      "kind": "louver",
      "a": 0,
      "docs": [
        "D03"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "Atenuador frontal",
      "x": 800,
      "z": 1177.577874015748,
      "w": 184.2015748031496,
      "d": 34.815748031496064,
      "h": 2.3,
      "kind": "louver",
      "a": 0,
      "docs": [
        "D03"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "Atenuador CH1",
      "x": 1078.559842519685,
      "z": 868,
      "w": 43.31968503937008,
      "d": 41.33543307086614,
      "h": 2.4,
      "kind": "louver",
      "a": 0,
      "docs": [
        "D03"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    },
    {
      "name": "Atenuador CH2",
      "x": 1078.559842519685,
      "z": 1043,
      "w": 43.31968503937008,
      "d": 65.99685039370078,
      "h": 2.4,
      "kind": "louver",
      "a": 0,
      "docs": [
        "D03"
      ],
      "detail": "Posição em planta conforme layout civil. Altura e acabamento ilustrativos."
    }
  ],
  "labels": [
    [
      "Sala de baterias",
      679.09,
      666.054
    ],
    [
      "CAG / chillers",
      944.931,
      953.946
    ],
    [
      "Área externa",
      1215.782,
      1178.647
    ]
  ],
  "rooms": [
    {
      "name": "Sala de baterias",
      "x": 825.542,
      "z": 670.078
    },
    {
      "name": "CAG / chillers",
      "x": 928.88,
      "z": 935.89
    },
    {
      "name": "Área externa",
      "x": 1215.782,
      "z": 1178.647
    }
  ],
  "footprint": [
    [
      298,
      102
    ],
    [
      1704,
      581
    ],
    [
      1425,
      1368
    ],
    [
      1416.4115,
      1390.3165
    ],
    [
      1407.142,
      1411.652
    ],
    [
      1397.1854999999998,
      1431.9854999999998
    ],
    [
      1386.5360000000003,
      1451.2960000000005
    ],
    [
      1375.1875,
      1469.5625
    ],
    [
      1363.1339999999998,
      1486.7639999999997
    ],
    [
      1350.3694999999998,
      1502.8794999999998
    ],
    [
      1336.888,
      1517.8879999999997
    ],
    [
      1322.6835000000003,
      1531.7685000000004
    ],
    [
      1307.75,
      1544.5
    ],
    [
      1292.0815,
      1556.0615
    ],
    [
      1275.672,
      1566.4320000000002
    ],
    [
      1258.5155,
      1575.5904999999998
    ],
    [
      1240.606,
      1583.516
    ],
    [
      1221.9375,
      1590.1875
    ],
    [
      1202.504,
      1595.584
    ],
    [
      1182.2995,
      1599.6844999999998
    ],
    [
      1161.318,
      1602.4680000000003
    ],
    [
      1139.5535,
      1603.9135
    ],
    [
      1117.0,
      1604.0
    ],
    [
      389,
      1610
    ]
  ],
  "sensors": [
    {
      "x": 649.128,
      "z": 676.875,
      "type": "piso",
      "doc": "D46",
      "name": "Detector piso 01"
    },
    {
      "x": 901.486,
      "z": 676.894,
      "type": "piso",
      "doc": "D46",
      "name": "Detector piso 02"
    },
    {
      "x": 649.128,
      "z": 676.875,
      "type": "forro",
      "doc": "D47",
      "name": "Detector forro 01"
    },
    {
      "x": 901.486,
      "z": 676.894,
      "type": "forro",
      "doc": "D47",
      "name": "Detector forro 02"
    }
  ],
  "stairs": [
    1117,
    650,
    106,
    138
  ]
};
