"""
Monta a planilha de revisão editorial a partir dos dados oficiais.

Uma aba por tipo de conteúdo, mais uma com os textos das telas.

Identificadores e ligações internas vão em cinza, para quem revisa saber o que
não tocar: um identificador alterado quebra o sistema sem dar erro visível.

Precisa de openpyxl, e de um Python onde ele esteja instalado:

    python3.13 scripts/montar-planilha-revisao.py

Gera: revisao/conteudo-habilidade-monetizada.xlsx
"""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

SEED = '/home/user/projeto_templates/habilidade-monetizada/src/data/seed'
SAIDA = '/home/user/projeto_templates/habilidade-monetizada/revisao/conteudo-habilidade-monetizada.xlsx'

AZUL   = '171C63'
LIMAO  = 'CFF033'
CINZA  = 'EFEFEF'
BORDA  = 'C8CCDD'
FONTE  = 'Arial'

def ler(nome):
    return json.load(open(os.path.join(SEED, nome)))

def junta(v, sep='\n'):
    if isinstance(v, list):
        return sep.join(str(x) for x in v)
    if isinstance(v, bool):
        return 'sim' if v else 'não'
    return '' if v is None else str(v)

# (titulo da aba, arquivo, [(cabecalho, campo, editavel, largura)])
ABAS = [
    ('1. Perfis', 'profiles.json', [
        ('Código', 'code', False, 9),
        ('Nome', 'name', True, 16),
        ('Frase de identidade', 'identity_phrase', True, 38),
        ('Definição curta', 'short_definition', True, 50),
        ('Definição completa', 'full_definition', True, 60),
        ('Mecanismo central', 'central_mechanism', True, 24),
        ('Pergunta típica', 'typical_question', True, 20),
        ('Pontos de atenção', 'attention_points', True, 28),
        ('Movimentos naturais', 'natural_movements', True, 28),
        ('Como gera valor', 'value_generation', True, 50),
        ('Critério de sucesso', 'success_criterion', True, 40),
        ('Características', 'characteristics', True, 28),
        ('Quando funciona bem', 'functional_expression', True, 50),
        ('Sob pressão', 'pressure_expression', True, 50),
        ('Excesso típico', 'typical_excess', True, 24),
        ('Possíveis bloqueios', 'possible_blockers', True, 32),
        ('O que NÃO significa', 'not_meaning', True, 50),
    ]),
    ('2. Perguntas', 'quiz_questions.json', [
        ('ID', 'question_id', False, 8),
        ('Nº', 'position', False, 5),
        ('Texto da pergunta', 'question_text', True, 90),
    ]),
    ('3. Alternativas', 'quiz_options.json', [
        ('ID', 'option_id', False, 10),
        ('Pergunta', 'question_id', False, 10),
        ('Letra', 'option_key', False, 7),
        ('Texto da alternativa', 'option_text', True, 90),
        ('Perfil', 'profile_code', False, 8),
        ('Evidência', 'evidence_tag', False, 22),
    ]),
    ('4. Duplas', 'profile_pairs.json', [
        ('ID', 'pair_id', False, 16),
        ('Título', 'title', True, 26),
        ('O que significa', 'meaning', True, 60),
        ('Como interagem', 'interaction', True, 60),
        ('Pontos de valor', 'value_points', True, 40),
        ('Tensão natural', 'natural_tension', True, 50),
    ]),
    ('5. Interpretações', 'directional_interpretations.json', [
        ('ID', 'combination_id', False, 11),
        ('Dominante', 'dominant_profile', False, 10),
        ('Complementar', 'secondary_profile', False, 12),
        ('Título', 'title', True, 26),
        ('Resumo direcional', 'directional_summary', True, 60),
        ('O que o complementar muda', 'secondary_modifier', True, 60),
        ('Características (3)', 'characteristics', True, 34),
        ('Tensão direcional', 'directional_tension', True, 50),
    ]),
    ('6. Habilidades por perfil', 'profile_skills.json', [
        ('ID', 'skill_id', False, 22),
        ('Perfil', 'primary_profile', False, 8),
        ('Nome', 'name', True, 26),
        ('Descrição', 'description', True, 70),
        ('Evidências', 'evidence_tags', False, 22),
    ]),
    ('7. Habilidades combinadas', 'combined_skills.json', [
        ('ID', 'combined_skill_id', False, 16),
        ('Dupla', 'pair_id', False, 16),
        ('Ordem', 'display_order', False, 7),
        ('Nome', 'name', True, 28),
        ('Descrição', 'description', True, 70),
        ('Evidências', 'evidence_tags', False, 30),
    ]),
    ('8. Pontos fortes', 'directional_strengths.json', [
        ('ID', 'strength_id', False, 16),
        ('Combinação', 'combination_id', False, 12),
        ('Ordem', 'display_order', False, 7),
        ('Título', 'title', True, 28),
        ('Descrição', 'description', True, 60),
        ('Possível bloqueio', 'blocker', True, 55),
    ]),
    ('9. Profissões', 'applications.json', [
        ('ID', 'application_id', False, 10),
        ('Título', 'title', True, 34),
        ('Descrição', 'description', True, 70),
        ('Tipo', 'type', False, 14),
        ('Contexto', 'context', False, 26),
        ('Perfis', 'primary_profiles', False, 16),
        ('Duplas compatíveis', 'compatible_pairs', False, 34),
        ('Evidências', 'evidence_tags', False, 30),
        ('Entrada', 'entry_level', False, 9),
        ('Formalização', 'formalization_level', False, 12),
        ('Exige formação', 'requires_specific_training', False, 13),
        ('Regulamentada', 'regulated_activity', False, 12),
        ('Prioridade', 'base_priority', False, 10),
    ]),
]

wb = Workbook()
wb.remove(wb.active)

cab_fill  = PatternFill('solid', fgColor=AZUL)
trav_fill = PatternFill('solid', fgColor=CINZA)
borda = Border(*[Side(style='thin', color=BORDA)] * 4)

# ---------------------------------------------------------------- LEIA-ME
ws = wb.create_sheet('LEIA-ME')
ws.sheet_properties.tabColor = LIMAO
linhas = [
    ('Revisão de conteúdo — Habilidade Monetizada', 'titulo'),
    ('', None),
    ('São 642 registros, separados por tipo, uma aba para cada.', None),
    ('', None),
    ('COMO REVISAR', 'secao'),
    ('', None),
    ('Colunas de fundo BRANCO: pode editar à vontade. É o texto que a pessoa lê.', None),
    ('Colunas de fundo CINZA: não mexa. São identificadores e ligações internas —', None),
    ('   mudar um deles quebra o sistema sem dar erro visível.', None),
    ('', None),
    ('A última coluna de cada aba, "Comentário", é sua. Escreva ali o que quiser me dizer', None),
    ('sobre aquele registro: uma dúvida, um pedido de reescrita, um "isso aqui está errado".', None),
    ('Eu leio tudo.', None),
    ('', None),
    ('Onde uma célula tem várias linhas (características, pontos de valor), cada linha é um', None),
    ('item. Mantenha um por linha. Para ver ou editar, clique na célula e use a barra de fórmulas.', None),
    ('', None),
    ('O QUE NÃO DÁ PARA MUDAR POR AQUI', 'secao'),
    ('', None),
    ('Quantidades são fixas pela metodologia: 7 perfis, 21 perguntas, 4 alternativas por', None),
    ('pergunta, 21 duplas, 42 combinações, 3 características por combinação, 5 habilidades', None),
    ('por dupla, 3 pontos fortes por combinação, 96 profissões.', None),
    ('', None),
    ('Não apague nem acrescente linhas. Se quiser trocar uma profissão por outra, reescreva', None),
    ('o título e a descrição da linha existente e me avise no comentário.', None),
    ('', None),
    ('Se achar que alguma quantidade precisa mudar, escreva no comentário em vez de mexer —', None),
    ('isso mexe no cálculo do resultado e a gente conversa antes.', None),
    ('', None),
    ('COMO ME DEVOLVER', 'secao'),
    ('', None),
    ('Salve e me mande o arquivo. Eu comparo com o que está no ar hoje, aplico só o que você', None),
    ('mudou, rodo as validações e te digo exatamente o que entrou antes de publicar.', None),
    ('', None),
    ('Pode mandar em partes. Se revisar só as profissões, me mande assim mesmo.', None),
]
for i, (txt, tipo) in enumerate(linhas, start=1):
    c = ws.cell(row=i, column=1, value=txt)
    if tipo == 'titulo':
        c.font = Font(name=FONTE, size=16, bold=True, color=AZUL)
    elif tipo == 'secao':
        c.font = Font(name=FONTE, size=11, bold=True, color=AZUL)
    else:
        c.font = Font(name=FONTE, size=11)
ws.column_dimensions['A'].width = 100

# legenda visual
base = len(linhas) + 2
ws.cell(row=base, column=1, value='Exemplo das cores:').font = Font(name=FONTE, size=11, bold=True)
e1 = ws.cell(row=base + 1, column=1, value='APP001   ← cinza: identificador, não mexer')
e1.fill, e1.font, e1.border = trav_fill, Font(name=FONTE, size=11, color='5C6489'), borda
e2 = ws.cell(row=base + 2, column=1, value='Venda de brigadeiros por encomenda   ← branco: pode editar')
e2.font, e2.border = Font(name=FONTE, size=11), borda

# ---------------------------------------------------------------- abas
total = 0
for titulo, arquivo, colunas in ABAS:
    dados = ler(arquivo)
    total += len(dados)
    ws = wb.create_sheet(titulo[:31])

    for j, (cab, _campo, _ed, larg) in enumerate(colunas, start=1):
        c = ws.cell(row=1, column=j, value=cab)
        c.font = Font(name=FONTE, size=10, bold=True, color='FFFFFF')
        c.fill = cab_fill
        c.alignment = Alignment(vertical='center', wrap_text=True)
        c.border = borda
        ws.column_dimensions[get_column_letter(j)].width = larg

    jc = len(colunas) + 1
    c = ws.cell(row=1, column=jc, value='Comentário')
    c.font = Font(name=FONTE, size=10, bold=True, color=AZUL)
    c.fill = PatternFill('solid', fgColor=LIMAO)
    c.alignment = Alignment(vertical='center', wrap_text=True)
    c.border = borda
    ws.column_dimensions[get_column_letter(jc)].width = 40

    for i, reg in enumerate(dados, start=2):
        for j, (_cab, campo, editavel, _l) in enumerate(colunas, start=1):
            c = ws.cell(row=i, column=j, value=junta(reg.get(campo)))
            c.font = Font(name=FONTE, size=10, color='000000' if editavel else '5C6489')
            c.alignment = Alignment(vertical='top', wrap_text=True)
            c.border = borda
            if not editavel:
                c.fill = trav_fill
        c = ws.cell(row=i, column=jc)
        c.border = borda
        c.alignment = Alignment(vertical='top', wrap_text=True)
        c.font = Font(name=FONTE, size=10)

    ws.row_dimensions[1].height = 30
    ws.freeze_panes = 'B2'
    ws.auto_filter.ref = f'A1:{get_column_letter(jc)}{len(dados) + 1}'

os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
wb.save(SAIDA)
print(f'{total} registros em {len(ABAS)} abas → {SAIDA}')

# ---------------------------------------------------------------- textos das telas
import re
from openpyxl import load_workbook

HTML = '/home/user/projeto_templates/habilidade-monetizada/public/index.html'
bruto = open(HTML).read()
sem_codigo = re.sub(r'<(script|style)[^>]*>.*?</\1>', lambda m: '\n' * m.group(0).count('\n'), bruto, flags=re.S)

TELAS = {
    'tela-inicio': 'Página inicial',
    'tela-lead': 'Antes de começar (nome e e-mail)',
    'tela-quiz': 'Durante o quiz',
    'tela-resultado': 'Tela do resultado',
    'tela-empate': 'Tela de empate técnico',
    'tela-erro': 'Tela de erro',
    'tela-carregando': 'Carregando',
}

tela_atual = 'Cabeçalho e rodapé'
achados = []
for n, linha in enumerate(sem_codigo.split('\n'), start=1):
    m = re.search(r'id="(tela-[a-z]+)"', linha)
    if m:
        tela_atual = TELAS.get(m.group(1), m.group(1))
    for t in re.findall(r'>([^<>]+)<', linha):
        t = ' '.join(t.split())
        if len(t) > 2 and not t.startswith('&'):
            achados.append((n, tela_atual, t))

wb = load_workbook(SAIDA)
ws = wb.create_sheet('10. Textos das telas')
colunas = [('Linha', 8), ('Onde aparece', 26), ('Texto como está hoje', 80), ('Comentário', 40)]
for j, (cab, larg) in enumerate(colunas, start=1):
    c = ws.cell(row=1, column=j, value=cab)
    ultimo = j == len(colunas)
    c.font = Font(name=FONTE, size=10, bold=True, color=AZUL if ultimo else 'FFFFFF')
    c.fill = PatternFill('solid', fgColor=LIMAO if ultimo else AZUL)
    c.alignment = Alignment(vertical='center', wrap_text=True)
    c.border = borda
    ws.column_dimensions[get_column_letter(j)].width = larg

for i, (n, tela, texto) in enumerate(achados, start=2):
    for j, v in enumerate([n, tela, texto, None], start=1):
        c = ws.cell(row=i, column=j, value=v)
        editavel = j >= 3
        c.font = Font(name=FONTE, size=10, color='000000' if editavel else '5C6489')
        c.alignment = Alignment(vertical='top', wrap_text=True)
        c.border = borda
        if not editavel:
            c.fill = trav_fill

ws.row_dimensions[1].height = 30
ws.freeze_panes = 'C2'
ws.auto_filter.ref = f'A1:D{len(achados) + 1}'
wb.save(SAIDA)
print(f'{len(achados)} textos de tela na aba 10')
