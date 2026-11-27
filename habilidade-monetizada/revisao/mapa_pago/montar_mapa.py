"""Regra que transforma as respostas do diagnóstico nas rendas do Mapa (proposta).

Etapas:
1. Filtros: tiram o que a pessoa não consegue ou não aceita fazer.
2. Pontuação: soma os sinais das respostas sobre cada renda.
3. Camadas: 5 prioritárias, 5 fortes e 11 adicionais, sem completar artificialmente.

Uso: python3 -I revisao/mapa_pago/montar_mapa.py   (roda as pessoas de exemplo)
"""
import json
import os
from collections import Counter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))

import importlib.util
_spec = importlib.util.spec_from_file_location('biblioteca_pago', os.path.join(AQUI, 'biblioteca_pago.py'))
B = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(B)

HORAS_ORDEM = {'até 5': 1, '5 a 10': 2, 'mais de 10': 3}
INVEST_ORDEM = {'nenhum': 0, 'até R$ 100': 1, 'até R$ 500': 2}

# Pesos (proposta, ajustáveis depois do piloto)
P_FACIL = 3          # opção marcada em "faço com facilidade" (pergunta 2)
P_PEDEM = 2          # opção marcada em "me pedem ajuda" (pergunta 1)
P_CANSA = -3         # opção marcada em "me cansa" (pergunta 3)
P_DINHEIRO = 4       # já recebeu dinheiro por uma ferramenta exigida (pergunta 5)
P_APRENDER = -2      # falta uma ferramenta fácil de aprender
P_FORMATO = 1        # formato preferido (pergunta 11)
P_PROSPECTAR = -2    # precisa oferecer o trabalho e a pessoa não se sente à vontade
P_PERFIL = 1         # âncora entre as habilidades dos dois perfis do quiz gratuito (só desempate)
P_SEM_EVID = -1      # serviço sem evidência de contratação

MAX_FAMILIA_PRIORITARIAS = 2

# As 20 opções em forma curta, para explicar o porquê de cada renda com as palavras da pessoa.
OPCOES_CURTAS = {o: (lambda s: s[0].lower() + s[1:])(t.split(' (')[0].split(':')[0]) for o, t in B.OPCOES.items()}


def _carregar():
    lib = json.load(open(os.path.join(AQUI, 'biblioteca_pago.json'), encoding='utf-8'))
    hab = json.load(open(os.path.join(RAIZ, 'src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'profile_skills.json'), encoding='utf-8'))
    comb = json.load(open(os.path.join(RAIZ, 'src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'combined_skills.json'), encoding='utf-8'))
    return lib, hab, comb


def montar_mapa(resp, perfis):
    """resp: dict com as respostas; perfis: (principal, secundário) do quiz gratuito."""
    lib, hab, comb = _carregar()
    do_perfil = {s['skill_id'] for s in hab if s['primary_profile'] in perfis and s['status'] == 'active'}
    par = {'_'.join(sorted(perfis))}
    do_perfil |= {s['combined_skill_id'] for s in comb if set(s['pair_id'].split('_')[1:]) == set(perfis)}

    q4 = set(resp['sabe_usar'])
    q5 = set(resp['ja_recebeu'])
    vontade = set(resp['a_vontade'])
    online, bonus, fora = [], [], []

    for r in lib:
        rid, motivo = r['opportunity_id'], None
        # ---------------- filtros
        if resp['aparelho'] == 'celular' and r['aparelho'] == 'computador':
            motivo = 'precisa de computador'
        elif HORAS_ORDEM[r['horas_semana']] > HORAS_ORDEM[resp['horas']] + 1:
            motivo = 'pede muito mais horas'
        elif r['horario_fixo'] and not resp['horario_fixo']:
            motivo = 'pede horário fixo'
        elif INVEST_ORDEM[r['investimento']] > INVEST_ORDEM[resp['investimento']]:
            motivo = 'pede mais investimento'
        elif r['video_audio'] == 'obrigatório' and not ({'video', 'audio'} & vontade):
            motivo = 'exige aparecer em vídeo ou áudio'
        elif rid == 'PG005' and 'audio' not in vontade:
            motivo = 'exige gravar a própria voz'
        elif r['conversar_clientes'] == 'sim' and 'mensagem' not in vontade:
            motivo = 'exige conversar com clientes'
        elif r['remuneracao'] == 'comissão' and not ({'oferecer', 'vender'} & vontade):
            motivo = 'paga só por comissão'
        aprender = []
        if not motivo:
            for grupo in r['requisitos_q4']:
                if q4 & set(grupo):
                    continue
                faceis = [o for o in grupo if B.Q4[o][1]]
                if faceis:
                    aprender.append(B.Q4[faceis[0]][0])
                else:
                    motivo = 'exige: ' + B.Q4[grupo[0]][0]
                    break
        if motivo:
            fora.append((rid, motivo))
            continue

        # ---------------- pontuação
        opc = set(r['opcoes_diagnostico'])
        facil, pedem, cansa = opc & set(resp['facil']), opc & set(resp['pedem']), opc & set(resp['cansa'])
        exigidas = {o for g in r['requisitos_q4'] for o in g}
        dinheiro = bool(exigidas & q5) or bool(resp.get('dinheiro_sem_ferramenta', set()) & opc)
        s = P_FACIL * len(facil) + P_PEDEM * len(pedem) + P_CANSA * len(cansa)
        s += P_DINHEIRO * dinheiro + P_APRENDER * len(aprender)
        s += P_FORMATO * bool(set(r['formato']) & {resp['formato']}) if resp['formato'] != 'tanto faz' else 0
        avisos = [f'precisa aprender antes: {a}' for a in aprender]
        mais_horas = HORAS_ORDEM[r['horas_semana']] > HORAS_ORDEM[resp['horas']]
        if mais_horas:
            avisos.append(f"pede {r['horas_semana']} horas por semana para começar")
        if r['prospectar'] == 'sim' and 'oferecer' not in vontade:
            s += P_PROSPECTAR   # o aviso sai uma vez só, no topo do Mapa
        if r['remuneracao'] == 'comissão':
            avisos.append('ganho só por comissão')
        if set(r['anchor_skill_ids']) & do_perfil:
            s += P_PERFIL
        if r['remuneracao'] == 'por trabalho' and not r['demand_evidence']['contratacao']:
            s += P_SEM_EVID
        sinais = len(facil) + len(pedem) + dinheiro   # sinais vindos das respostas, não do perfil
        motivos = []
        if dinheiro:
            motivos.append('você já ganhou dinheiro com ' + ', '.join(B.Q4[o][0][0].lower() + B.Q4[o][0][1:] for o in sorted(exigidas & q5)))
        if facil:
            motivos.append('você faz com facilidade: ' + '; '.join(OPCOES_CURTAS[o] for o in sorted(facil)))
        if pedem:
            motivos.append('as pessoas te pedem ajuda para ' + '; '.join(OPCOES_CURTAS[o] for o in sorted(pedem)))
        motivos = motivos[:2]   # na tela, no máximo dois motivos, para a nota não ficar longa
        item = dict(id=rid, titulo=r['title'], pontos=s, motivos=motivos, sinais=sinais, facil=bool(facil), dinheiro=dinheiro,
                    familia=r['opportunity_family'], comissao=r['remuneracao'] == 'comissão',
                    aprender=bool(aprender), cansa=bool(cansa), mais_horas=mais_horas, avisos=avisos)
        (bonus if r['modalidade'] == 'presencial' else online).append(item)

    online.sort(key=lambda x: (-x['pontos'], -x['sinais'], x['id']))
    bonus.sort(key=lambda x: (-x['pontos'], x['id']))

    # ---------------- camadas
    prioritarias, fortes, adicionais = [], [], []
    fam = Counter()
    for x in online:
        apta_prio = ((x['facil'] or x['dinheiro']) and x['sinais'] >= 2 and not x['comissao'] and not x['aprender']
                     and not x['cansa'] and not x['mais_horas'])
        if len(prioritarias) < 5 and apta_prio and fam[x['familia']] < MAX_FAMILIA_PRIORITARIAS:
            prioritarias.append(x); fam[x['familia']] += 1
    resto = [x for x in online if x not in prioritarias]
    for x in resto:
        if len(fortes) < 5 and x['sinais'] >= 1 and not x['comissao'] and not x['cansa'] and not x['mais_horas']:
            fortes.append(x)
    resto = [x for x in resto if x not in fortes]
    for x in resto:
        if len(adicionais) < 11 and x['sinais'] >= 1 and x['pontos'] > 0:
            adicionais.append(x)
    aviso_topo = ('Quase todas estas rendas pedem que você ofereça seu trabalho para quem ainda não conhece. '
                  'O plano de 30 dias mostra como fazer isso passo a passo.') if 'oferecer' not in vontade else None
    return dict(prioritarias=prioritarias, fortes=fortes, adicionais=adicionais, bonus=[x for x in bonus if x['sinais'] >= 1 and x['pontos'] > 0][:3], fora=fora, aviso_topo=aviso_topo)


# --------------------------------------------------------------- pessoas de exemplo
PESSOAS = {
    'Ana — só celular, pouco tempo, criativa': dict(
        perfis=('CRI', 'COM'),
        resp=dict(pedem=[9, 10, 1], facil=[9, 10, 12, 5], cansa=[18, 4],
                  sabe_usar=[1, 11], ja_recebeu=[1],
                  horas='até 5', horario_fixo=False, investimento='nenhum', aparelho='celular',
                  a_vontade=['mensagem'], formato='avulso')),
    'Bia — computador, organizada, já fez planilhas por dinheiro': dict(
        perfis=('EST', 'REA'),
        resp=dict(pedem=[1, 4, 2], facil=[1, 4, 16, 14, 15], cansa=[8, 18],
                  sabe_usar=[6, 8, 9], ja_recebeu=[8],
                  horas='5 a 10', horario_fixo=True, investimento='até R$ 100', aparelho='computador',
                  a_vontade=['mensagem', 'chamada'], formato='clientes fixos')),
}


def mostrar(nome, m):
    linhas = [f'### {nome}', '']
    if m['aviso_topo']:
        linhas += [f"> {m['aviso_topo']}", '']
    for camada, titulo in (('prioritarias', '5 prioritárias'), ('fortes', '5 fortes'), ('adicionais', '11 adicionais'), ('bonus', 'Bônus presencial')):
        linhas.append(f'**{titulo}** ({len(m[camada])})')
        for x in m[camada]:
            av = f" — _{'; '.join(x['avisos'])}_" if x['avisos'] else ''
            linhas.append(f"- {x['titulo']} ({x['pontos']} pts){av}")
        linhas.append('')
    motivos = Counter(m2 for _, m2 in m['fora'])
    linhas.append('**Fora do Mapa, por motivo:** ' + '; '.join(f'{k}: {v}' for k, v in motivos.most_common()))
    return '\n'.join(linhas)


if __name__ == '__main__':
    saida = []
    for nome, p in PESSOAS.items():
        saida.append(mostrar(nome, montar_mapa(p['resp'], p['perfis'])))
    texto = '\n\n'.join(saida)
    open(os.path.join(AQUI, 'simulacao_mapa.md'), 'w', encoding='utf-8').write(texto + '\n')
    print(texto)
