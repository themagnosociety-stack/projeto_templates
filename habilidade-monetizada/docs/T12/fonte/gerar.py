import json, re, sys
sys.path.insert(0, sys.path[0])
from base import FICHAS, PROFISSOES, NA, MODELO_PLATAFORMA
import f1, f2, f3, f4  # noqa

ORD = {"Não": 0, "Dá": 1, "Sim": 2}
def nivel(cel):
    for k in ("Não", "Dá", "Sim"):
        if cel.startswith(k): return k
    return None

problemas = []
def P(msg): problemas.append(msg)

# --- caminho de cada ficha
onde_aparece = {}
for par, prof, cel, forca, cam in PROFISSOES:
    for i, (fid, papel) in enumerate(cam):
        if fid not in FICHAS: P(f"{par}: ficha {fid} não existe"); continue
        onde_aparece.setdefault(fid, []).append((par, prof, cel, forca, i, papel))
for fid in FICHAS:
    if fid not in onde_aparece and not FICHAS[fid].get("perfil"): P(f"{fid} não está em nenhum caminho")

proibidas = ["elo7", "ganhe ", "garantid", "fature", "fique rica", "renda extra garantida", "sem esforço", "lucro de"]
campos = ["t","entrega","pedido","nao","para","onde","preco","cel","forca","pacote","menor","prazo","manda","ajustes","amostras","comecar","ferr","ia"]
for fid, f in FICHAS.items():
    for c in campos:
        if not str(f.get(c, "")).strip(): P(f"{fid}: campo vazio {c}")
    if f["modelo"] != "plataforma":
        if not f["msg"]: P(f"{fid}: sem mensagem")
        if len(f["msg"]) > 230: P(f"{fid}: mensagem com {len(f['msg'])} caracteres")
    texto = json.dumps(f, ensure_ascii=False).lower()
    for w in proibidas:
        if w in texto: P(f"{fid}: palavra proibida '{w}'")
    if len(re.findall(r"[.!?](\s|$)", f["ia"])) != 1: P(f"{fid}: 'como a IA ajuda' não tem uma frase só")
    # pacote menor com valor >= 50 quando há preço confiável
    servico = f["modelo"] in ("servico_avulso", "clientes_fixos", "ensino_consultoria")
    confiavel = f["conf"] != "baixa" and not f["preco"].startswith("a pesquisar")
    if servico:
        vals = [int(v.replace(".", "")) for v in re.findall(r"R\$ ([\d.]+)", f["menor"])]
        if confiavel and not vals: P(f"{fid}: pacote menor sem valor")
        if not confiavel and vals: P(f"{fid}: pacote menor com valor, mas preço não é confiável")
        if any(v < 50 for v in vals): P(f"{fid}: pacote menor abaixo de R$ 50")
    # só celular = o mais restritivo dos caminhos; força = a mais alta
    aps = onde_aparece.get(fid, [])
    if aps:
        niveis = []
        for par, prof, cel, forca, i, papel in aps:
            if "ramo" in cel:
                niveis.append("Dá" if "ramo 2" in papel else "Sim")
            else:
                niveis.append(nivel(cel))
        esperado = min(niveis, key=lambda x: ORD[x])
        if nivel(f["cel"]) != esperado: P(f"{fid}: só celular {f['cel']} mas os caminhos pedem {esperado}")
        if not f['principal'] and any(a[4]==0 for a in aps): P(f"{fid}: nunca principal, mas é porta de entrada")
        fe = "Forte" if any(a[3] == "Forte" for a in aps) else "Média"
        if f["forca"] != fe: P(f"{fid}: força {f['forca']} mas os caminhos dão {fe}")

# --- respostas prontas montadas pelo modelo
def respostas(f):
    if f["modelo"] in ("plataforma",): return {}
    r = {"mensagem_2": f"Oi, {{nome}}! Passando só para saber se você viu minha mensagem sobre {f['assunto']}. Se não for o momento, tudo bem. E se você conhecer alguém que precise, fico feliz com a indicação."}
    if f["modelo"] in ("comissao", "produto_digital"):
        if f["modelo"] == "produto_digital":
            r["vou_pensar"] = f"Claro, fica à vontade! Se ajudar a decidir, te mando {f['exemplo']}. Posso te chamar na semana que vem para saber o que você achou?"
        return r
    r["quanto_custa"] = f"{f['curto']} sai por {{seu preço}}. {f['prazo']}. Quer ver um exemplo parecido com o que você precisa?"
    r["vou_pensar"] = f"Claro, fica à vontade! Se ajudar a decidir, te mando {f['exemplo']}. Posso te chamar na semana que vem para saber o que você achou?"
    menor = f["menor"]
    if f["conf"] == "baixa" or f["preco"].startswith("a pesquisar"):
        menor = menor + ", por {preço do pacote menor}"
    r["esta_caro"] = f"Entendo. Posso fazer uma versão menor: {menor}. Assim você conhece o meu trabalho e, se gostar, seguimos com o pacote completo."
    return r

saida = {}
for fid, f in FICHAS.items():
    d = {k: v for k, v in f.items()}
    d["respostas"] = respostas(f)
    d["caminhos"] = [{"par": a[0], "profissao": a[1], "posicao": a[4] + 1, "papel": a[5]} for a in onde_aparece.get(fid, [])]
    saida[fid] = d

if __name__ == "__main__":
  json.dump({"modelos_novos": {"plataforma": MODELO_PLATAFORMA}, "profissoes": [{"par": p[0], "profissao": p[1], "so_celular": p[2], "forca": p[3], "caminho": [c[0] for c in p[4]]} for p in PROFISSOES],
           "fichas": saida}, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    print(len(FICHAS), "fichas;", len(problemas), "problemas")
    for p in problemas: print(" -", p)
