"""Gera o protótipo navegável do produto pago (caderno.html) com dados reais.

Usa a regra de montagem (montar_mapa.py) e os planos (sprints.py) para a pessoa
de exemplo "Ana". Só para visualização: não grava nada em servidor; o progresso
fica no próprio navegador.

Uso: python3 -I revisao/prototipo_caderno/gerar.py
"""
import importlib.util
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
MAPA = os.path.join(AQUI, '..', 'mapa_pago')


def carregar(nome):
    spec = importlib.util.spec_from_file_location(nome, os.path.join(MAPA, nome + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


M = carregar('montar_mapa')
SP = carregar('sprints')
B = M.B

pessoa = M.PESSOAS['Ana — só celular, pouco tempo, criativa']
resp = pessoa['resp']
mapa = M.montar_mapa(resp, pessoa['perfis'])
lib = {r['opportunity_id']: r for r in json.load(open(os.path.join(MAPA, 'biblioteca_pago.json'), encoding='utf-8'))}


def card(x, com_plano):
    r = lib[x['id']]
    c = dict(id=x['id'], titulo=r['title'], entrega=r['delivery'], condicao=r['public_condition'],
             pedido=r['typical_request'], avisos=x['avisos'], motivos=x['motivos'])
    if com_plano:
        exigidas = {o for g in r['requisitos_q4'] for o in g}
        perfil = dict(horas=resp['horas'], a_vontade=resp['a_vontade'], ja_faz=bool(exigidas & set(resp['ja_recebeu'])),
                      aprender=[a.replace('precisa aprender antes: ', '') for a in x['avisos'] if a.startswith('precisa aprender')])
        c['plano'] = SP.montar_sprint(r, perfil)
    return c


dados = dict(
    nome='Ana',
    feito_em='27/11/2026',
    anterior_em='12/11/2026',
    opcoes=B.OPCOES,
    q4=B.Q4,
    mapa=dict(
        aviso=mapa['aviso_topo'],
        prioritarias=[card(x, True) for x in mapa['prioritarias']],
        fortes=[card(x, True) for x in mapa['fortes']],
        adicionais=[card(x, False) for x in mapa['adicionais']],
        bonus=[card(x, False) for x in mapa['bonus']],
    ),
)

modelo = open(os.path.join(AQUI, 'caderno.template.html'), encoding='utf-8').read()
html = modelo.replace('__DADOS__', json.dumps(dados, ensure_ascii=False))
open(os.path.join(AQUI, 'caderno.html'), 'w', encoding='utf-8').write(html)
print('ok:', len(html), 'bytes')
