# Análise de molas zigue-zague (CIDA)

Site de apresentação do projeto de molas zigue-zague da disciplina **Ciência de Dados (CIDA)**, curso de Análise e Desenvolvimento de Sistemas, UniSENAI Campinas. O site conta a mesma história do relatório final da etapa 2 (`docs/relatorio/relatorio_final.md`).

**Grupo 2:** Bruno Henrique da Silva Pereira, Enzo Alves Turcovic, Henrique de Paula Valim Melo e Maicon Oliveira de Santana.
**Orientação:** Prof. Hugo Sakai Idagawa.

## O que o projeto faz

- Usa 23 molas zigue-zague impressas em PLA: 8 do nosso grupo, 9 do professor e 6 de outros grupos.
- Ajusta modelos de potência linearizados com ln (regressão linear múltipla) para a rigidez K e a dutilidade A, escolhe as variáveis pelo erro de validação deixa-uma-fora e testa o superajuste com as 6 molas de outros grupos.
- Projeta a mola do grupo 2 (K = 0,075 kgf/mm, dutilidade o mais perto possível de 10%), compara a mola indicada pelo modelo com a mola entregue e mostra o ensaio da mola entregue.
- Prevê as molas 1 e 2 propostas pelo professor e compara com o ensaio dele.
- Mostra cada mola em 3D, reconstruída a partir das medidas, e reproduz o ensaio de tração na bancada.

## Como abrir

Não precisa instalar nada. Na pasta do site, rode:

```
python -m http.server 8000
```

e abra http://localhost:8000. Também dá para abrir o `index.html` direto no navegador.

O site também roda no **GitHub Pages**: no repositório, abra **Settings**, depois **Pages**. Em **Source**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)` e clique em **Save**.

## De onde vêm os números

Todos os resultados (coeficientes, R², erros, previsões, intervalos e medidas) estão em `js/dados.js` (`const ETAPA2`). Esse arquivo é **gerado**, não se edita à mão: ele sai do programa entregue ao professor, `etapa2_modelo.py`, do repositório [henriqueVMdev/projeto-molas-cida](https://github.com/henriqueVMdev/projeto-molas-cida). Assim o site e o relatório mostram os mesmos números.

Para regerar depois de uma mudança no programa ou nos dados:

1. Clone o repositório do programa ao lado desta pasta (`../projeto-molas-cida`) e instale as dependências dele (pandas, numpy, scikit-learn, scipy e matplotlib).
2. Nesta pasta, rode:

   ```
   python ferramentas/exportar_dados.py ../projeto-molas-cida
   ```

O exportador roda o `etapa2_modelo.py`, lê as variáveis e o texto que ele imprime (intervalo dos expoentes e teste com 7 variáveis) e escreve um `js/dados.js` novo. A página lê tudo dele e recalcula sozinha.

## Estrutura

```
index.html                  seções e textos fixos
css/estilo.css              visual
js/dados.js                 dados e resultados da etapa 2 (gerado)
js/app.js                   gráficos em SVG, 3D, bancada de ensaio e navegação
ferramentas/exportar_dados.py   gera o js/dados.js a partir do programa
docs/relatorio/             relatório final (.md e .docx) e figuras
dados/                      planilha original da etapa 1
```

## Definições usadas

| Símbolo | Significado |
|---|---|
| h | Espessura do fio. Os modelos usam o h nominal (1,5, 2,0, 2,5 ou 3,0 mm) |
| t | Altura da mola (profundidade impressa) |
| L | Trecho reto do braço |
| n | Número de espiras |
| Ltot | Largura total |
| C | Comprimento da mola, só a parte ondulada, sem as bases |
| m | Massa |
| K | Rigidez: média de carga ÷ alongamento dos pontos do ensaio |
| A | Dutilidade: alongamento na falha ÷ C |

## Tecnologias

HTML, CSS e JavaScript puro, com [Three.js](https://threejs.org/) (r128, carregado de CDN) para o 3D. Os gráficos são SVG feitos à mão, sem biblioteca.
