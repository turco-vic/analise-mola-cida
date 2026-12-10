"""Gera js/dados.js do site a partir do programa entregue ao professor (etapa2_modelo.py).

Uso (na pasta do site):
    python ferramentas/exportar_dados.py ../projeto-molas-cida

O programa do Henrique roda sem nenhuma alteração; este script só lê as variáveis que ele calcula
(dados, ensaios, modelos, busca, molas pedidas e mola escolhida) e grava tudo em js/dados.js.
Assim o site mostra exatamente os mesmos números do Python. Rode de novo sempre que o programa mudar.
"""
import contextlib
import io
import json
import math
import os
import re
import runpy
import sys

import matplotlib
matplotlib.use("Agg")

# Medidas da mola entregue que estão só no relatório final (seção 4.6). O programa guarda só C e m.
MEDIDAS_ENTREGUE_RELATORIO = {"h": 3.23, "t": 4.11, "n": 3, "L": 15.98, "Ltot": 39.7}

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def limpo(v):
    """Converte tipos do numpy/pandas para JSON; NaN vira null."""
    if hasattr(v, "item"):
        v = v.item()
    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
        return None
    return v


def linhas(df, colunas=None):
    df = df if colunas is None else df[colunas]
    return [{k: limpo(v) for k, v in r.items()} for r in df.to_dict("records")]


def num(s):
    """Número impresso pelo programa ('+0.65', '5.8%') para float ('5.8%' vira 0.058)."""
    return float(s.rstrip("%")) / 100 if s.endswith("%") else float(s)


def intervalo_expoentes(texto, modelos):
    """IC de 95% dos expoentes de K e A, lido das linhas que o programa imprime (ele não guarda em variável)."""
    bloco = texto.split("=== Intervalo de confiança de 95% dos expoentes", 1)
    if len(bloco) < 2:
        sys.exit("O programa não imprimiu o intervalo de confiança dos expoentes (commit 8c8123c ou mais novo).")
    achados = re.findall(r"^\s+.+?\s+(\S+)\s+([+-]\d+\.\d+)\s+\(95%: ([+-]\d+\.\d+) a ([+-]\d+\.\d+)\)", bloco[1], re.M)
    resultado, i = {}, 0
    for saida in ["K", "A"]:
        resultado[saida] = {}
        for variavel in modelos[saida]["variaveis"]:
            nome, expoente, minimo, maximo = achados[i]
            i += 1
            if nome != variavel or abs(num(expoente) - modelos[saida]["expoentes"][variavel]) > 5e-4:
                sys.exit(f"Intervalo dos expoentes fora de ordem: esperava {saida}/{variavel}, li {nome} {expoente}")
            resultado[saida][variavel] = [num(minimo), num(maximo)]
    return resultado


def teste_mais_variaveis(texto):
    """Modelo das 17 originais com 4 e com 7 variáveis, previsto nas 6 novas, lido das linhas impressas pelo programa."""
    achados = re.findall(r"^\s+(\d+) variáveis \(([^)]*)\): R² no ajuste = (\S+) \| erro nas 6 novas = (\S+)$", texto, re.M)
    if len(achados) != 2:
        sys.exit("Não achei as linhas do teste com 4 e 7 variáveis na saída do programa.")
    return [{"variaveis": v.split(", "), "R2_ajuste": num(r2), "erro_6_novas": num(erro)} for _, v, r2, erro in achados]


def main():
    if len(sys.argv) < 2:
        sys.exit("Informe a pasta do projeto-molas-cida. Ex.: python ferramentas/exportar_dados.py ../projeto-molas-cida")
    pasta_py = os.path.abspath(sys.argv[1])
    programa = os.path.join(pasta_py, "etapa2_modelo.py")
    if not os.path.exists(programa):
        sys.exit(f"Não achei {programa}")

    origem_cwd, origem_argv = os.getcwd(), sys.argv
    os.chdir(pasta_py)
    sys.argv = [programa]
    saida_programa = io.StringIO()
    try:
        with contextlib.redirect_stdout(saida_programa):
            g = runpy.run_path(programa, run_name="__main__")
    finally:
        os.chdir(origem_cwd)
        sys.argv = origem_argv

    dados, ensaios, modelos = g["dados"], g["ensaios"], g["modelos"]
    pontos = {int(i): [[limpo(c), limpo(a)] for c, a in zip(grp["carga"], grp["alongamento"])]
              for i, grp in ensaios.groupby("ID")}
    molas = []
    for r in linhas(dados, ["ID", "origem", "h", "h_medido", "t", "L", "n", "Ltot", "C", "m", "K", "A", "forca", "esbeltez"]):
        r["pts"] = pontos.get(int(r["ID"]), [])
        molas.append(r)

    def modelo_json(m):
        return {
            "variaveis": list(m["variaveis"]), "molas": int(m["molas"]),
            "alfa": limpo(m["alfa"]), "ln_alfa": limpo(m["regressao"].intercept_),
            "expoentes": {k: limpo(v) for k, v in m["expoentes"].items()},
            "R2": limpo(m["R2"]), "R2_ajustado": limpo(m["R2_ajustado"]), "erro_validacao": limpo(m["erro_validacao"]),
            "fora_por_residuo": [int(i) for i in m["fora_padrao"]],
            "residuos_antes": linhas(m["antes"]["residuos"]),
            "residuos_final": linhas(m["residuos"]),
        }

    escolhida = dict(g["MOLA_ESCOLHIDA"])
    escolhida["esbeltez"] = escolhida["Ltot"] / escolhida["h"]
    for s in ["K", "A", "forca", "m", "C"]:
        prev, mn, mx = g["intervalo_previsao"](modelos[s], escolhida)
        escolhida.update({f"{s}_previsto": limpo(prev), f"{s}_min": limpo(mn), f"{s}_max": limpo(mx)})

    melhor = {k: limpo(v) for k, v in g["melhor"].items()}
    for s in ["K", "A", "forca", "m", "C"]:
        prev, mn, mx = g["intervalo_previsao"](modelos[s], g["indicada"])
        melhor.update({f"{s}_previsto": limpo(prev), f"{s}_min": limpo(mn), f"{s}_max": limpo(mx)})

    # Ensaios feitos depois do ajuste: mola entregue e molas 1 e 2 (ensaio do professor).
    medidas_entregue = {k: limpo(v) for k, v in g["MEDIDAS_ENTREGUE"].items()}
    for k, v in MEDIDAS_ENTREGUE_RELATORIO.items():
        medidas_entregue.setdefault(k, v)
    pedidas = linhas(__import__("pandas").DataFrame(g["linhas_pedidas"]))
    for p in pedidas:
        p["medido"] = {k: limpo(v) for k, v in g["RESULTADOS_PROFESSOR"].get(p["mola"], {}).items()}
    modelo_A = modelos["A"]
    coef_A = dict(zip(modelo_A["variaveis"], modelo_A["regressao"].coef_))
    esbeltez_10 = {}
    if set(coef_A) == {"esbeltez", "n"}:
        for n_ in range(g["LIMITES"]["n"][0], g["LIMITES"]["n"][1] + 1):
            esbeltez_10[str(n_)] = limpo(math.exp((math.log(g["A_ALVO"]) - modelo_A["regressao"].intercept_
                                                   - coef_A["n"] * math.log(n_)) / coef_A["esbeltez"]))
    menor_A = g["menor_A"]
    h_max = g["LIMITES"]["h"][1]
    texto_programa = saida_programa.getvalue()
    resultado_modelos = {s: modelo_json(m) for s, m in modelos.items()}
    resultado = {
        "fonte": "etapa2_modelo.py (henriqueVMdev/projeto-molas-cida, branch etapa2-modelo-preditivo)",
        "alvo": {"K": g["K_ALVO"], "A": g["A_ALVO"]},
        "limites": {k: list(v) for k, v in g["LIMITES"].items()},
        "curvas_por_h": limpo(g["CURVAS_POR_H"]),
        "exclusoes": {s: {str(i): motivo for i, motivo in d.items()} for s, d in g["EXCLUSOES"].items()},
        "molas": molas,
        "correlacoes_ln": [{"variavel": i, **{k: limpo(v) for k, v in r.items()}}
                           for i, r in g["correlacoes_ln"].to_dict("index").items()],
        "retas": linhas(g["retas_df"], ["saida", "variaveis", "molas", "R2", "R2_ajustado", "erro_validacao", "formula"]),
        "candidatos": linhas(g["candidatos_df"]),
        "modelos": resultado_modelos,
        "teste_outros_grupos": linhas(g["teste"]) if "teste" in g else [],
        "diagnostico": linhas(g["diagnostico_df"]) if "diagnostico_df" in g else [],
        "busca": {"geometrias": int(len(g["grade"])), "aprovadas": linhas(g["aprovadas"]), "primeira": melhor},
        "escolhida": escolhida,
        "pedidas": pedidas,
        "entregue": {
            "medidas": medidas_entregue,
            "pts": [[limpo(c), limpo(a)] for c, a in zip(g["ENSAIO_ENTREGUE"]["carga"], g["ENSAIO_ENTREGUE"]["alongamento"])],
            "ultima_carga_sem_alongamento": 3.5,
            "medido": {k: limpo(v) for k, v in g["medido_entregue"].items()},
            "K_reta_origem": limpo(g["K_entregue_reta"]),
            # Previsão com a altura e a largura medidas (t 4,11; Ltot 39,7), seção 4.6.
            "como_impressa": {"t": limpo(g["como_impressa"]["t"]), "Ltot": limpo(g["como_impressa"]["Ltot"]),
                              "K_previsto": limpo(g["K_impressa"]), "K_min": limpo(g["K_impressa_min"]),
                              "K_max": limpo(g["K_impressa_max"])},
        },
        # Figura 4: as 17 molas originais previstas pelo modelo feito só com elas (pontos cinza do gráfico do programa).
        "teste_ajuste_17": [{"ID": int(i), "origem": o, "K_real": limpo(k), "K_previsto": limpo(p)}
                            for i, o, k, p in zip(g["dados"].loc[g["ORIGINAIS"], "ID"], g["dados"].loc[g["ORIGINAIS"], "origem"],
                                                  g["dados"].loc[g["ORIGINAIS"], "K"], g["previsto_ajuste"])],
        # Modelos ajustados só com as 17 originais (antes de juntar as molas de outros grupos).
        "modelos_17": {s: {"molas": int(m["molas"]), "alfa": limpo(m["alfa"]),
                           "expoentes": {k: limpo(v) for k, v in m["expoentes"].items()}} for s, m in g["modelos_17"].items()},
        "intervalo_expoentes": intervalo_expoentes(texto_programa, resultado_modelos),
        "teste_mais_variaveis": teste_mais_variaveis(texto_programa),
        "erro_medio_3_novas": {k: limpo(sum(abs(x) for x in v) / len(v)) for k, v in g["erros_novas"].items()},
        "maior_dif_media_reta": {"valor": limpo(g["dif_formas"].max()), "mola": int(g["dif_formas"].idxmax())},
        "limite_10": {"esbeltez_para_10": esbeltez_10,
                      "menor_esbeltez_desenho": limpo((g["LIMITES"]["L"][0] + g["CURVAS_POR_H"] * h_max) / h_max),
                      "menor_A_limites": {k: limpo(menor_A[k]) for k in ["h", "t", "n", "Ltot", "esbeltez", "A"]},
                      "menor_A_faixa_ensaiada": limpo(g["aprovadas"]["A"].min())},
        "antes_depois": linhas(g["comparacao"]) if "comparacao" in g else [],
    }
    destino = os.path.join(SITE, "js", "dados.js")
    with open(destino, "w", encoding="utf-8") as f:
        f.write("/* Gerado por ferramentas/exportar_dados.py a partir do etapa2_modelo.py. Não edite à mão. */\n")
        f.write("const ETAPA2 = " + json.dumps(resultado, ensure_ascii=False) + ";\n")
    print(f"OK: {len(molas)} molas, {len(resultado['busca']['aprovadas'])} molas aprovadas na busca -> {destino}")


if __name__ == "__main__":
    main()
