/* Dados das 17 molas (8 do grupo e 9 do professor).
   Fonte: planilha CIDA_Resultados. K = média de (carga ÷ alongamento) dos pontos do ensaio.
   Ff = carga de plastificação (carga limite). dLf = alongamento até plastificar. duct = dutilidade A em %.
   hnom = espessura nominal (de projeto), deduzida de C ÷ n ≈ 13,7·h e Ltot − L ≈ 8·h. */
const MOLAS = [
 {
  "id": 107,
  "origem": "professor",
  "h": 2.95,
  "hnom": 3.0,
  "t": 9.94,
  "L": 14.92,
  "n": 3,
  "Ltot": 38.58,
  "C": 122.93,
  "m": 13.8,
  "K": 0.19206,
  "R2": 1.0,
  "Ff": 4.8,
  "dLf": 24.64,
  "duct": 20.04,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.2,
    1.05
   ],
   [
    0.6,
    3.12
   ],
   [
    0.8,
    4.17
   ],
   [
    1.5,
    7.86
   ],
   [
    4.8,
    24.64
   ]
  ]
 },
 {
  "id": 101,
  "origem": "professor",
  "h": 2.98,
  "hnom": 3.0,
  "t": 5.94,
  "L": 14.9,
  "n": 3,
  "Ltot": 39.22,
  "C": 122.98,
  "m": 8.5,
  "K": 0.11659,
  "R2": 0.9999,
  "Ff": 3.125,
  "dLf": 26.4,
  "duct": 21.47,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.6,
    5.28
   ],
   [
    0.8,
    6.82
   ],
   [
    1.0,
    8.67
   ],
   [
    1.5,
    12.68
   ],
   [
    3.125,
    26.4
   ]
  ]
 },
 {
  "id": 111,
  "origem": "professor",
  "h": 1.96,
  "hnom": 2.0,
  "t": 8.0,
  "L": 31.8,
  "n": 3,
  "Ltot": 47.79,
  "C": 82.32,
  "m": 11.8,
  "K": 0.02848,
  "R2": 0.9998,
  "Ff": 1.245,
  "dLf": 44.0,
  "duct": 53.45,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.4,
    14.07
   ],
   [
    0.6,
    21.03
   ],
   [
    0.8,
    28.03
   ],
   [
    1.0,
    34.97
   ],
   [
    1.245,
    44.0
   ]
  ]
 },
 {
  "id": 82,
  "origem": "professor",
  "h": 2.01,
  "hnom": 2.0,
  "t": 8.02,
  "L": 31.85,
  "n": 4,
  "Ltot": 47.8,
  "C": 110.06,
  "m": 8.9,
  "K": 0.02345,
  "R2": 0.9998,
  "Ff": 1.403,
  "dLf": 62.15,
  "duct": 56.47,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.4,
    16.31
   ],
   [
    0.6,
    25.25
   ],
   [
    0.8,
    34.45
   ],
   [
    1.0,
    43.14
   ],
   [
    1.403,
    62.15
   ]
  ]
 },
 {
  "id": 94,
  "origem": "professor",
  "h": 1.99,
  "hnom": 2.0,
  "t": 4.0,
  "L": 39.95,
  "n": 4,
  "Ltot": 55.72,
  "C": 109.36,
  "m": 14.4,
  "K": 0.0073,
  "R2": 0.9989,
  "Ff": 0.604,
  "dLf": 89.1,
  "duct": 81.47,
  "estourou": false,
  "aviso": "massa suspeita: não combina com a geometria",
  "pts": [
   [
    0.1,
    12.06
   ],
   [
    0.2,
    27.87
   ],
   [
    0.3,
    42.38
   ],
   [
    0.4,
    55.8
   ],
   [
    0.604,
    89.1
   ]
  ]
 },
 {
  "id": 113,
  "origem": "professor",
  "h": 2.93,
  "hnom": 3.0,
  "t": 8.05,
  "L": 31.95,
  "n": 4,
  "Ltot": 56.18,
  "C": 164.6,
  "m": 19.9,
  "K": 0.03898,
  "R2": 0.9999,
  "Ff": 2.108,
  "dLf": 55.0,
  "duct": 33.41,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.4,
    10.1
   ],
   [
    0.6,
    15.47
   ],
   [
    0.8,
    20.41
   ],
   [
    1.0,
    25.64
   ],
   [
    2.108,
    55.0
   ]
  ]
 },
 {
  "id": 105,
  "origem": "professor",
  "h": 1.48,
  "hnom": 1.5,
  "t": 8.01,
  "L": 22.95,
  "n": 5,
  "Ltot": 34.76,
  "C": 104.42,
  "m": 10.0,
  "K": 0.01903,
  "R2": 0.9991,
  "Ff": 1.1,
  "dLf": 61.05,
  "duct": 58.47,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.2,
    9.91
   ],
   [
    0.4,
    20.79
   ],
   [
    0.6,
    31.59
   ],
   [
    0.8,
    42.69
   ],
   [
    1.1,
    61.05
   ]
  ]
 },
 {
  "id": 112,
  "origem": "professor",
  "h": 1.44,
  "hnom": 1.5,
  "t": 4.01,
  "L": 22.85,
  "n": 5,
  "Ltot": 34.8,
  "C": 102.98,
  "m": 5.2,
  "K": 0.00959,
  "R2": 0.9982,
  "Ff": 0.549,
  "dLf": 61.71,
  "duct": 59.92,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.1,
    9.2
   ],
   [
    0.2,
    21.35
   ],
   [
    0.3,
    31.91
   ],
   [
    0.4,
    42.43
   ],
   [
    0.549,
    61.71
   ]
  ]
 },
 {
  "id": 122,
  "origem": "professor",
  "h": 2.98,
  "hnom": 3.0,
  "t": 5.95,
  "L": 40.0,
  "n": 5,
  "Ltot": 63.95,
  "C": 205.8,
  "m": 20.9,
  "K": 0.0168,
  "R2": 0.9999,
  "Ff": 1.544,
  "dLf": 92.95,
  "duct": 45.17,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.4,
    23.85
   ],
   [
    0.5,
    29.37
   ],
   [
    0.6,
    35.9
   ],
   [
    0.8,
    47.41
   ],
   [
    1.544,
    92.95
   ]
  ]
 },
 {
  "id": 56,
  "origem": "grupo",
  "h": 1.6,
  "hnom": 1.5,
  "t": 9.96,
  "L": 40.01,
  "n": 5,
  "Ltot": 51.68,
  "C": 103.01,
  "m": 18.9,
  "K": 0.00767,
  "R2": 0.9995,
  "Ff": 1.1,
  "dLf": 150.0,
  "duct": 145.62,
  "estourou": false,
  "aviso": "dutilidade de 146%, muito acima das outras",
  "pts": [
   [
    0.41,
    50.0
   ],
   [
    0.7,
    90.0
   ],
   [
    1.0,
    135.75
   ],
   [
    1.1,
    150.0
   ]
  ]
 },
 {
  "id": 73,
  "origem": "grupo",
  "h": 3.26,
  "hnom": 3.0,
  "t": 8.06,
  "L": 15.35,
  "n": 4,
  "Ltot": 37.75,
  "C": 161.0,
  "m": 14.2,
  "K": 0.11618,
  "R2": 1.0,
  "Ff": 6.5,
  "dLf": 55.0,
  "duct": 34.16,
  "estourou": false,
  "aviso": "carga final anotada como intervalo de 6 a 7 kgf; usado 6,5",
  "pts": [
   [
    0.5,
    4.33
   ],
   [
    1.0,
    8.68
   ],
   [
    1.5,
    12.96
   ],
   [
    2.0,
    17.2
   ],
   [
    6.5,
    55.0
   ]
  ]
 },
 {
  "id": 71,
  "origem": "grupo",
  "h": 3.22,
  "hnom": 3.0,
  "t": 4.37,
  "L": 14.19,
  "n": 5,
  "Ltot": 39.9,
  "C": 260.1,
  "m": 8.8,
  "K": 0.04694,
  "R2": 1.0,
  "Ff": 2.108,
  "dLf": 45.38,
  "duct": 17.45,
  "estourou": false,
  "aviso": "C = 260,1 provavelmente errado (C ÷ n = 52); a folha de anotação mostra 202,2",
  "pts": [
   [
    0.2,
    4.11
   ],
   [
    0.5,
    10.77
   ],
   [
    0.8,
    17.25
   ],
   [
    1.2,
    25.64
   ],
   [
    2.108,
    45.38
   ]
  ]
 },
 {
  "id": 60,
  "origem": "grupo",
  "h": 3.25,
  "hnom": 3.0,
  "t": 10.31,
  "L": 23.21,
  "n": 4,
  "Ltot": 47.81,
  "C": 160.5,
  "m": 21.56,
  "K": 0.08657,
  "R2": 0.9996,
  "Ff": 4.76,
  "dLf": 55.55,
  "duct": 34.61,
  "estourou": false,
  "aviso": "uma leitura de h (6,25 mm) foi eliminada como erro de digitação",
  "pts": [
   [
    1.0,
    11.64
   ],
   [
    1.75,
    20.14
   ],
   [
    3.0,
    34.12
   ],
   [
    4.0,
    46.27
   ],
   [
    4.76,
    55.55
   ]
  ]
 },
 {
  "id": 12,
  "origem": "grupo",
  "h": 2.24,
  "hnom": 2.0,
  "t": 4.47,
  "L": 10.14,
  "n": 5,
  "Ltot": 26.52,
  "C": 138.47,
  "m": 4.5,
  "K": 0.05084,
  "R2": 0.9977,
  "Ff": 2.275,
  "dLf": 48.95,
  "duct": 35.35,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.25,
    4.68
   ],
   [
    0.5,
    9.24
   ],
   [
    1.0,
    19.56
   ],
   [
    2.0,
    40.74
   ],
   [
    2.275,
    48.95
   ]
  ]
 },
 {
  "id": 36,
  "origem": "grupo",
  "h": 3.29,
  "hnom": 3.0,
  "t": 10.07,
  "L": 23.16,
  "n": 5,
  "Ltot": 47.9,
  "C": 260.1,
  "m": 24.9,
  "K": 0.0672,
  "R2": 0.9998,
  "Ff": 4.05,
  "dLf": 61.46,
  "duct": 23.63,
  "estourou": false,
  "aviso": "C = 260,1 provavelmente errado (C ÷ n = 52)",
  "pts": [
   [
    0.5,
    7.45
   ],
   [
    0.8,
    11.78
   ],
   [
    1.2,
    17.83
   ],
   [
    2.0,
    29.51
   ],
   [
    4.05,
    61.46
   ]
  ]
 },
 {
  "id": 80,
  "origem": "grupo",
  "h": 2.27,
  "hnom": 2.0,
  "t": 9.97,
  "L": 32.03,
  "n": 3,
  "Ltot": 47.93,
  "C": 82.14,
  "m": 14.9,
  "K": 0.03854,
  "R2": 0.9997,
  "Ff": 2.0,
  "dLf": 52.5,
  "duct": 63.92,
  "estourou": false,
  "aviso": null,
  "pts": [
   [
    0.5,
    12.92
   ],
   [
    1.0,
    25.86
   ],
   [
    1.7,
    43.92
   ],
   [
    2.0,
    52.5
   ]
  ]
 },
 {
  "id": 65,
  "origem": "grupo",
  "h": 1.71,
  "hnom": 1.5,
  "t": 8.09,
  "L": 40.19,
  "n": 3,
  "Ltot": 51.67,
  "C": 66.67,
  "m": 12.2,
  "K": 0.01057,
  "R2": null,
  "Ff": 0.315,
  "dLf": 31.5,
  "duct": 47.25,
  "estourou": true,
  "aviso": "estourou no 2º ponto, por isso tem só 2 pontos",
  "pts": [
   [
    0.25,
    22.46
   ],
   [
    0.315,
    31.5
   ]
  ]
 }
];

/* Modelos da etapa 2: potência linearizada com ln, regressão linear múltipla.
   erro = erro médio de validação deixa-uma-fora. */
const MODELOS = {
  m19: {
    nome: 'Modelo final (19 molas)',
    K: {c: 97.18,   e: {h: 2.70, t: 0.97, n: -1.07, Ltot: -2.79}, r2: 0.998, erro: 4.7},
    A: {c: 0.01549, e: {h: -1.59, Ltot: 1.23},                  r2: 0.877, erro: 16.5},
    F: {c: 14.84,   e: {h: 2.11, t: 0.95, Ltot: -1.50},          r2: 0.959, erro: 15.9},
    m: {c: 0.007366,e: {h: 0.45, t: 0.95, n: 0.58, Ltot: 1.16},  r2: 0.996, erro: 3.6},
    C: {c: 13.78,   e: {h: 0.98, n: 1.01},                       r2: 0.999, erro: 0.8}
  },
  m17: {
    nome: 'Modelo só com as 17 molas',
    K: {c: 88.14,   e: {h: 2.70, t: 0.99, n: -1.04, Ltot: -2.79}},
    A: {c: 0.01603, e: {h: -1.43, n: 0.27, Ltot: 1.09}}
  }
};

/* Alvo e limites do professor para o grupo 2 */
const ALVO = {K: 0.075, A: 10};
const LIMITES = {h: [1.5, 3.0], t: [4, 10], L: [6, 45], Ltot: [6, 45], C: [10, 200], n: [3, 5]};
