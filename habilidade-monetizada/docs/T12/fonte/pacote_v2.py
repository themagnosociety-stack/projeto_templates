"""Gera src/data/pago/HM_MAPA_V2 (T12, T13, T14, T16) a partir das fichas aprovadas.

Uso: python3 pacote_v2.py   (da pasta docs/T12/fonte)
A pasta gerada não muda depois de publicada: mudar conteúdo é criar a V3.
"""
import hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import FICHAS, PROFISSOES, NA
import f1, f2, f3, f4  # noqa: F401
import entrevista_v2 as E
import planos_v2 as PL
import gerar  # noqa: F401  (confere as fichas; para com erro se houver problema)

# HM_MAPA_V2 foi publicada em 27/12/2026 e não muda mais; o gerador agora escreve a V3.
VERSAO = "HM_MAPA_V3"
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "src", "data", "pago", VERSAO)
CODIGO = {"Estrategista": "EST", "Criador": "CRI", "Realizador": "REA", "Comunicador": "COM", "Comandante": "CMD", "Pioneiro": "PIO", "Solucionador": "SOL"}
REMUN = {"comissao": "comissão", "produto_digital": "produto", "plataforma": "plataforma"}

if gerar.problemas:
    sys.exit("fichas com problema: " + "; ".join(gerar.problemas))

def par_de(texto):
    a, b = [CODIGO[x.strip()] for x in texto.split("+")]
    return a, b

def nivel(cel):
    for k in ("Não", "Dá", "Sim"):
        if cel.startswith(k): return k

# caminhos por par (ordem da aba) e perfis de cada renda
caminhos, perfis_da_renda = {}, {}
for par, prof, cel, forca, cam in PROFISSOES:
    a, b = par_de(par)
    chave = "_".join(sorted([a, b]))
    caminhos[chave] = {"par": par, "profissao": prof, "rendas": [i for i, _ in cam], "papeis": {i: p for i, p in cam}}
    for i, _ in cam:
        perfis_da_renda.setdefault(i, set()).update([a, b])
for i, f in FICHAS.items():
    if f.get("perfil"):
        perfis_da_renda.setdefault(i, set()).add(CODIGO[f["perfil"].split(" ")[0]])

def faixa(f):
    if f["conf"] == "baixa" or f["preco"].startswith("a pesquisar"):
        return None
    return f["preco"]

biblioteca, fichas_plano = [], {}
for i, f in FICHAS.items():
    lig = E.L[i]
    biblioteca.append({
        "opportunity_id": i,
        "title": f["t"],
        "delivery": f["entrega"],
        "typical_request": f["pedido"],
        "public_condition": f["para"],
        "scope_limit": f["nao"],
        "channels": f["onde"],
        "modelo_plano": f["modelo"],
        "remuneracao": REMUN.get(f["modelo"], "por trabalho"),
        "so_celular": nivel(f["cel"]),
        "forca": f["forca"],
        "principal": f["principal"],
        "perfis": sorted(perfis_da_renda.get(i, [])),
        "segundo_plano": bool(f.get("perfil")),
        "habilidades": lig["hab"], "experiencia": lig["exp"], "rede": lig["rede"], "temas": lig["tema"],
        "pede": lig["pede"], "travas": lig["trava"],
        "modalidade": "online",
    })
    fichas_plano[i] = {
        "comecar": f["comecar"], "amostras": f["amostras"], "pacote": f["pacote"], "pacote_menor": f["menor"],
        "prazo": f["prazo"], "manda": f["manda"], "ajustes": f["ajustes"], "ferramenta": f["ferr"],
        "ia": f["ia"], "preco": f["preco"], "faixa": faixa(f), "confianca_baixa": f["conf"] == "baixa",
        "publico": f["para"][0].lower() + f["para"][1:], "mensagem": f["msg"],
        "respostas": gerar.saida[i]["respostas"], "obs": f["obs"],
    }

diagnostico = {
    "situacao": E.SITUACAO,
    "areas": [[a, t] for a, t, _ in E.AREAS],
    **{f"faz_bem_{a}": ops for a, _, ops in E.AREAS},
    "experiencia": E.EXPERIENCIA, "formacao": E.FORMACAO, "ajudar": E.AJUDAR, "temas": E.TEMAS, "rede": E.REDE,
    "objetivo": E.OBJETIVO, "horas": E.HORAS, "horario_fixo": E.HORARIO_FIXO, "investimento": E.INVESTIMENTO,
    "aparelho": E.APARELHO, "a_vontade": E.A_VONTADE, "formato": E.FORMATO,
    "textos": {"abertura": E.ABERTURA},
}

regra = {
    "caminhos": caminhos,
    "travas": E.TRAVAS,
    "comeco_possivel": E.COMECO_POSSIVEL,
    "pesos": {"faz_bem": 1, "pedem": 2, "dinheiro": 3, "cansa": -3, "experiencia": 2, "rede": 1, "tema": 1,
              "formato": 1, "caminho": 2, "forca": 0.5},
    "principais": 3, "outras": 4, "folga_excecao": 2,
}

modelos = {k: v for k, v in PL.MODELOS.items()}
planos = {
    "etapas": PL.ETAPAS, "avaliacao": PL.AVALIACAO, "saidas": PL.SAIDAS, "modelos": modelos, "fichas": fichas_plano,
    "medida_de_sucesso": PL.MEDIDA, "aviso_ia": PL.AVISO_IA, "plano_b": PL.PLANO_B, "semana_cheia": PL.SEMANA_CHEIA,
    "preco": PL.PRECO_TXT, "conta": PL.CONTA,
}

os.makedirs(SAIDA, exist_ok=True)
arquivos = {"biblioteca.json": biblioteca, "regra.json": regra, "planos.json": planos, "diagnostico.json": diagnostico}
manifest = {"versao": VERSAO, "files": {}}
for nome, dado in arquivos.items():
    bruto = json.dumps(dado, ensure_ascii=False, indent=1).encode("utf-8")
    open(os.path.join(SAIDA, nome), "wb").write(bruto)
    manifest["files"][nome] = hashlib.sha256(bruto).hexdigest()
open(os.path.join(SAIDA, "manifest.json"), "w").write(json.dumps(manifest, indent=1) + "\n")
print(VERSAO, len(biblioteca), "rendas,", len(caminhos), "caminhos")
