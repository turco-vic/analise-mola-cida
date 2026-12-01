# Análise de molas zigue-zague (CIDA)

Site de apresentação do projeto de molas zigue-zague da disciplina **Ciência de Dados (CIDA)**, curso de Análise e Desenvolvimento de Sistemas, UniSENAI Campinas.

**Grupo 2:** Enzo Alves Turcovic, Henrique de Paula Valim Melo, Bruno Henrique da Silva Pereira e Maicon Oliveira de Santana.
**Orientação:** Prof. Hugo Sakai Idagawa.

## O que o projeto faz

- Analisa 17 molas zigue-zague impressas em PLA: 8 medidas e ensaiadas pelo grupo e 9 com dados do professor.
- Mostra cada mola em 3D, reconstruída a partir das medidas, e reproduz o ensaio de tração (carga × alongamento até plastificar).
- Faz a estatística descritiva (boxplots, média, mediana, desvio, IC 95%) e a correlação de Pearson entre a geometria e os resultados.
- Usa os modelos de potência da etapa 2 (19 molas) para projetar a mola do grupo 2: **K = 0,075 kgf/mm** e dutilidade o mais perto possível de **10%**, dentro dos limites do professor.

## Como abrir

Não precisa instalar nada. Basta abrir o `index.html` no navegador.

O site também roda no **GitHub Pages**: no repositório, abra a aba **Settings** (no topo), depois **Pages** (no menu da esquerda). Em **Source**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)` e clique em **Save**. Em alguns minutos o link aparece no topo dessa mesma página.

## Estrutura

```
index.html          página e textos de cada seção
css/estilo.css      visual
js/dados.js         dados das 17 molas, modelos da etapa 2, alvo e limites
js/app.js           gráficos, 3D, estatística e cálculo da mola
dados/              planilha original com medidas e ensaios
```

Para atualizar um número (uma medida, um coeficiente de modelo ou o alvo), edite só o `js/dados.js`. O resto da página recalcula sozinho.

## Definições usadas

| Símbolo | Significado |
|---|---|
| h | Espessura do fio. Os modelos usam o h nominal (1,5, 2,0, 2,5 ou 3,0 mm) |
| t | Altura da mola (profundidade impressa) |
| L | Comprimento do braço reto |
| n | Número de espiras |
| Ltot | Largura total |
| C | Comprimento da mola, só a parte ondulada, sem as bases |
| m | Massa |
| K | Rigidez: média de carga ÷ alongamento dos pontos do ensaio |
| A | Dutilidade: alongamento até plastificar ÷ C |

## Tecnologias

HTML, CSS e JavaScript puro, com [Three.js](https://threejs.org/) (r128, carregado de CDN) para o 3D. Os gráficos são SVG feitos à mão, sem biblioteca.
