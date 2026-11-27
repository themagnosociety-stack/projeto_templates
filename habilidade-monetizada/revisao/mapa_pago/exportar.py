"""Exporta o pacote do produto pago para o servidor: src/data/pago/<versão>/.

O servidor (src/pago/) lê só este pacote. A regra é a mesma de montar_mapa.py e
sprints.py; o teste tests/pago.test.mjs compara o resultado do servidor com o
gerado aqui para as pessoas de exemplo (casos_de_referencia.json).

Uma versão publicada não muda: para mudar conteúdo ou regra, gere outra versão.

Uso: python3 -I revisao/mapa_pago/exportar.py [--refazer]
"""
import hashlib
import importlib.util
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
VERSAO = 'HM_MAPA_V1'
SAIDA = os.path.join(RAIZ, 'src', 'data', 'pago', VERSAO)


def carregar(nome):
    spec = importlib.util.spec_from_file_location(nome, os.path.join(AQUI, nome + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main():
    if os.path.exists(SAIDA) and '--refazer' not in sys.argv:
        sys.exit(f'{SAIDA} já existe. Uma versão publicada não muda: crie outra.')
    M = carregar('montar_mapa')
    SP = carregar('sprints')
    B = M.B
    lib = json.load(open(os.path.join(AQUI, 'biblioteca_pago.json'), encoding='utf-8'))

    campos = ('opportunity_id', 'title', 'delivery', 'typical_request', 'public_condition', 'scope_limit', 'channels',
              'opportunity_family', 'anchor_skill_ids', 'aparelho', 'horas_semana', 'video_audio', 'conversar_clientes',
              'prospectar', 'formato', 'investimento', 'modalidade', 'opcoes_diagnostico', 'remuneracao',
              'requisitos_q4', 'horario_fixo')
    biblioteca = []
    for r in lib:
        item = {k: r[k] for k in campos}
        item['tem_evidencia_contratacao'] = bool(r['demand_evidence']['contratacao'])
        item['modelo_plano'] = SP.modelo_de(r)
        biblioteca.append(item)

    hab = json.load(open(os.path.join(RAIZ, 'src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'profile_skills.json'), encoding='utf-8'))
    comb = json.load(open(os.path.join(RAIZ, 'src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'combined_skills.json'), encoding='utf-8'))
    habilidades_por_perfil = {}
    for s in hab:
        if s['status'] == 'active':
            habilidades_por_perfil.setdefault(s['primary_profile'], []).append(s['skill_id'])
    combinadas_por_par = {}
    for s in comb:
        if s['status'] == 'active':
            combinadas_por_par.setdefault(s['pair_id'], []).append(s['combined_skill_id'])

    regra = dict(
        pesos=dict(facil=M.P_FACIL, pedem=M.P_PEDEM, cansa=M.P_CANSA, dinheiro=M.P_DINHEIRO, aprender=M.P_APRENDER,
                   formato=M.P_FORMATO, prospectar=M.P_PROSPECTAR, perfil=M.P_PERFIL, sem_evidencia=M.P_SEM_EVID),
        max_familia_prioritarias=M.MAX_FAMILIA_PRIORITARIAS,
        horas=M.HORAS_ORDEM, investimento=M.INVEST_ORDEM,
        opcoes_curtas={str(k): v for k, v in M.OPCOES_CURTAS.items()},
        habilidades_por_perfil=habilidades_por_perfil, combinadas_por_par=combinadas_por_par,
    )
    planos = dict(etapas=SP.ETAPAS, avaliacao=SP.AVALIACAO, saidas=SP.SAIDAS, modelos=SP.MODELOS, fichas=SP.FICHAS,
                  medida_de_sucesso=SP.montar_sprint(lib[0])['medida_de_sucesso'],
                  preco=dict(ja_faz=SP.base_de_preco(True), comecando=SP.base_de_preco(False)))
    diagnostico = dict(
        opcoes={str(k): v for k, v in B.OPCOES.items()},
        q4={str(k): dict(texto=t, facil=f) for k, (t, f) in B.Q4.items()},
        blocos_q4=[['Criar e editar', 1, 5], ['Escrever e organizar', 6, 10], ['Redes e vendas online', 11, 18],
                   ['Conhecimentos e habilidades manuais', 19, 27]],
        horas=[['até 5', 'Até 5 horas (menos de 1 por dia)'], ['5 a 10', '5 a 10 horas'], ['mais de 10', 'Mais de 10 horas']],
        horario_fixo=[[True, 'Sim'], [False, 'Não']],
        investimento=[['nenhum', 'Nada'], ['até R$ 100', 'Até R$ 100'], ['até R$ 500', 'Até R$ 500']],
        aparelho=[['celular', 'Só tenho celular'], ['computador', 'Tenho celular e computador']],
        a_vontade=[['video', 'Aparecer em vídeo'], ['audio', 'Gravar áudios com a minha voz'],
                   ['mensagem', 'Conversar com clientes por mensagem'], ['chamada', 'Conversar por chamada de vídeo'],
                   ['oferecer', 'Oferecer meu trabalho para quem não conheço'], ['vender', 'Vender produtos']],
        formato=[['avulso', 'Um trabalho de cada vez'], ['clientes fixos', 'Clientes fixos todo mês'],
                 ['produto', 'Criar algo pronto para vender várias vezes'], ['tanto faz', 'Tanto faz']],
    )

    # Casos de referência: o servidor tem de chegar exatamente ao mesmo Mapa e aos mesmos planos.
    import random
    sorteio = random.Random(20261127)
    pessoas = dict(M.PESSOAS)
    perfis_todos = ['EST', 'CRI', 'COM', 'REA', 'SOL', 'CMD', 'PIO']
    for n in range(60):   # respostas sorteadas, para conferir a regra além das duas pessoas de exemplo
        def algumas(lista, ate):
            return sorted(sorteio.sample(lista, sorteio.randint(0, ate)))
        q4 = algumas(list(range(1, 28)), 8)
        pessoas[f'sorteio {n + 1}'] = dict(perfis=tuple(sorteio.sample(perfis_todos, 2)), resp=dict(
            pedem=algumas(list(range(1, 21)), 6), facil=algumas(list(range(1, 21)), 7), cansa=algumas(list(range(1, 21)), 5),
            sabe_usar=q4, ja_recebeu=algumas(q4, min(3, len(q4))),
            horas=sorteio.choice(list(M.HORAS_ORDEM)), horario_fixo=sorteio.random() < .5,
            investimento=sorteio.choice(list(M.INVEST_ORDEM)), aparelho=sorteio.choice(['celular', 'computador']),
            a_vontade=algumas(['video', 'audio', 'mensagem', 'chamada', 'oferecer', 'vender'], 6),
            formato=sorteio.choice(['avulso', 'clientes fixos', 'produto', 'tanto faz'])))
    casos = []
    for nome, p in pessoas.items():
        m = M.montar_mapa(p['resp'], p['perfis'])
        resp = dict(p['resp'])
        casos.append(dict(nome=nome, perfis=list(p['perfis']), respostas=resp,
                          mapa={k: [x['id'] for x in m[k]] for k in ('prioritarias', 'fortes', 'adicionais', 'bonus')},
                          pontos={x['id']: x['pontos'] for k in ('prioritarias', 'fortes', 'adicionais') for x in m[k]},
                          aviso_topo=m['aviso_topo'],
                          itens={x['id']: dict(motivos=x['motivos'], avisos=x['avisos']) for k in ('prioritarias', 'fortes', 'adicionais', 'bonus') for x in m[k]},
                          fora=dict(m['fora'])))
    por_id = {r['opportunity_id']: r for r in lib}
    # Planos das prioritárias e fortes, do jeito que o produto monta (mesma regra do protótipo, gerar.py).
    for c, (nome, p) in list(zip(casos, pessoas.items()))[:12]:
        m = M.montar_mapa(p['resp'], p['perfis'])
        c['planos'] = {}
        for x in m['prioritarias'] + m['fortes']:
            r = por_id[x['id']]
            exigidas = {o for g in r['requisitos_q4'] for o in g}
            perfil = dict(horas=p['resp']['horas'], a_vontade=p['resp']['a_vontade'],
                          ja_faz=bool(exigidas & set(p['resp']['ja_recebeu'])),
                          aprender=[a.replace('precisa aprender antes: ', '') for a in x['avisos'] if a.startswith('precisa aprender')])
            c['planos'][x['id']] = SP.montar_sprint(r, perfil)
    casos_planos = [dict(id=rid, perfil=perfil, plano=SP.montar_sprint(por_id[rid], perfil)) for rid, perfil in [
        ('RE024', dict(horas='até 5', a_vontade=['mensagem'], ja_faz=True)),
        ('PG001', dict(horas='5 a 10', aprender=['Canva'], a_vontade=['mensagem', 'oferecer'])),
        ('PG016', dict(horas='5 a 10', a_vontade=['mensagem', 'vender'])),
    ]]

    os.makedirs(SAIDA, exist_ok=True)
    arquivos = {'biblioteca.json': biblioteca, 'regra.json': regra, 'planos.json': planos, 'diagnostico.json': diagnostico}
    manifesto = dict(versao=VERSAO, files={})
    for nome, dados in arquivos.items():
        corpo = json.dumps(dados, ensure_ascii=False, indent=1) + '\n'
        open(os.path.join(SAIDA, nome), 'w', encoding='utf-8').write(corpo)
        manifesto['files'][nome] = hashlib.sha256(corpo.encode('utf-8')).hexdigest()
    open(os.path.join(SAIDA, 'manifest.json'), 'w', encoding='utf-8').write(json.dumps(manifesto, indent=1) + '\n')
    os.makedirs(os.path.join(RAIZ, 'tests', 'fixtures'), exist_ok=True)
    json.dump(dict(casos=casos, planos=casos_planos), open(os.path.join(RAIZ, 'tests', 'fixtures', 'pago_referencia.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print('ok:', {k: len(v) for k, v in arquivos.items()})


if __name__ == '__main__':
    main()
