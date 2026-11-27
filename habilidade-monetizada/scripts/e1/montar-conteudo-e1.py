"""Monta o conteúdo versionado do resultado gratuito E1.

Entradas (todas no repositório):
- docs/e1/02_PERFIS.md e docs/e1/05_INTERPRETACOES_DIRECIONAIS.md: textos dos perfis e das 42 direções;
- revisao/e1v3/dados_v3/: habilidades, rendas e curadoria aprovadas em 25/11/2026.

Saída: src/data/e1/<versão>/, mais o manifest.json com a impressão digital de cada arquivo.

Uma versão publicada não muda. Se o conteúdo precisar mudar, crie outra versão
(outra pasta) e aponte o servidor para ela. O teste de integridade falha se
alguém editar uma pasta que já existe.

Uso: python3 scripts/e1/montar-conteudo-e1.py
"""
import hashlib
import json
import os
import re
import sys

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
DOCS = os.path.join(RAIZ, 'docs', 'e1')
APROVADO = os.path.join(RAIZ, 'revisao', 'e1v3', 'dados_v3')

CONTENT_VERSION = 'HM_CONTENT_E1_V3'
SELECTION_VERSION = 'HM_SELECTION_E1_V3'
RESULT_VERSION = 'HM_FREE_E1_V3'
QUIZ_VERSION = 'HM_QUIZ_V2_21_PILOT'

SAIDA = os.path.join(RAIZ, 'src', 'data', 'e1', CONTENT_VERSION)

ler = lambda nome: json.load(open(os.path.join(APROVADO, nome), encoding='utf-8'))


def paragrafos(bloco):
    """Junta as linhas de cada parágrafo e devolve a lista de parágrafos."""
    partes = [re.sub(r'\s+', ' ', p).strip() for p in re.split(r'\n\s*\n', bloco.strip())]
    return [p for p in partes if p]


def secao(texto, titulo, nivel):
    """Texto entre um cabeçalho e o próximo cabeçalho de nível igual ou maior."""
    marca = '#' * nivel
    m = re.search(rf'^{marca} {re.escape(titulo)}\s*$', texto, re.M)
    if not m:
        return None
    resto = texto[m.end():]
    fim = re.search(rf'^#{{1,{nivel}}} ', resto, re.M)
    return resto[: fim.start()] if fim else resto


def perfis():
    doc = open(os.path.join(DOCS, '02_PERFIS.md'), encoding='utf-8').read()
    blocos = re.split(r'^# \d+\. ', doc, flags=re.M)[1:]
    saida = []
    for b in blocos:
        nome = b.split('\n', 1)[0].strip()
        codigo = re.search(r'\*\*Código:\*\* `([A-Z]{3})`', b)
        if not codigo:
            continue
        frase = paragrafos(secao(b, 'Frase de identidade', 2))
        curta = paragrafos(secao(b, 'Definição curta', 2))
        if len(frase) != 1 or len(curta) != 1:
            sys.exit(f'02_PERFIS: {nome} sem frase de identidade ou definição curta única')
        saida.append(dict(code=codigo.group(1), name=nome, identity_phrase=frase[0], short_definition=curta[0]))
    if len(saida) != 7:
        sys.exit(f'02_PERFIS: esperado 7 perfis, encontrado {len(saida)}')
    return saida


def direcoes(pares):
    doc = open(os.path.join(DOCS, '05_INTERPRETACOES_DIRECIONAIS.md'), encoding='utf-8').read()
    blocos = re.split(r'^# \d+\. ', doc, flags=re.M)[1:]
    par_de = {}
    for p in pares:
        par_de[(p['profile_a'], p['profile_b'])] = p['pair_id']
        par_de[(p['profile_b'], p['profile_a'])] = p['pair_id']
    saida = []
    for b in blocos:
        m = re.search(r'\*\*Combination ID:\*\* `([A-Z]{3})_([A-Z]{3})`', b)
        if not m:
            continue
        dom, sec = m.group(1), m.group(2)
        titulo = re.search(r'^## (.+)$', b, re.M).group(1).strip()
        sintese = paragrafos(secao(b, 'Síntese direcional', 3))
        if not sintese:
            sys.exit(f'05: {dom}_{sec} sem síntese direcional')
        saida.append(dict(combination_id=f'{dom}_{sec}', pair_id=par_de[(dom, sec)], dominant_profile=dom,
                          secondary_profile=sec, title=titulo, directional_summary=sintese))
    if len(saida) != 42 or len({d['combination_id'] for d in saida}) != 42:
        sys.exit(f'05: esperado 42 direções únicas, encontrado {len(saida)}')
    return saida


def main():
    if os.path.exists(SAIDA) and '--refazer' not in sys.argv:
        sys.exit(f'{SAIDA} já existe. Uma versão publicada não muda: crie uma versão nova.')
    os.makedirs(SAIDA, exist_ok=True)

    pares = json.load(open(os.path.join(RAIZ, 'src', 'data', 'seed', 'profile_pairs.json'), encoding='utf-8'))

    skills = ler('profile_skills.json')
    combined = ler('combined_skills.json')
    rendas = ler('rendas_extras_acessiveis.json')
    curadoria = ler('curadoria_por_par_v3.json')
    correcoes = ler('correcoes_importacao.json')

    # Só o que a tela e a reabertura precisam: o resto fica no registro editorial (revisao/).
    arquivos = {
        'profiles.json': perfis(),
        'directional_interpretations.json': direcoes(pares),
        'profile_skills.json': [
            {k: s[k] for k in ('skill_id', 'primary_profile', 'name', 'description', 'public_phrase',
                               'free_display', 'free_order', 'status')} for s in skills],
        'combined_skills.json': [
            {k: s.get(k) for k in ('combined_skill_id', 'pair_id', 'name', 'description', 'public_phrase',
                                   'public_example', 'free_display', 'free_order', 'status')} for s in combined],
        'opportunities.json': [
            {k: r[k] for k in ('opportunity_id', 'title', 'delivery', 'typical_request', 'public_condition',
                               'opportunity_family', 'anchor_skill_ids', 'support_skill_ids', 'status')}
            for r in rendas],
        'pair_curations.json': [
            dict(pair_id=c['pair_id'], selection_version=c['selection_version'], approval_status=c['approval_status'],
                 approved_at=c.get('approved_at'), highlight_ids=c['highlight_ids'], additional_ids=c['additional_ids'],
                 highlight_skill_names={d['opportunity_id']: d['highlight_skill_names'] for d in c['detail']
                                        if d['layer'] == 'destaque'},
                 coverage_exception=c.get('coverage_exception'))
            for c in curadoria],
        'import_corrections.json': correcoes,
    }

    manifesto = dict(content_version=CONTENT_VERSION, selection_version=SELECTION_VERSION,
                     result_version=RESULT_VERSION, quiz_version=QUIZ_VERSION, approved_at='2026-11-25',
                     files={})
    for nome, dados in arquivos.items():
        corpo = json.dumps(dados, ensure_ascii=False, indent=1) + '\n'
        with open(os.path.join(SAIDA, nome), 'w', encoding='utf-8') as f:
            f.write(corpo)
        manifesto['files'][nome] = hashlib.sha256(corpo.encode('utf-8')).hexdigest()
    with open(os.path.join(SAIDA, 'manifest.json'), 'w', encoding='utf-8') as f:
        f.write(json.dumps(manifesto, ensure_ascii=False, indent=1) + '\n')

    print('ok:', {k: len(v) for k, v in arquivos.items()})


if __name__ == '__main__':
    main()
