"""Biblioteca de rendas do Mapa (produto pago) — versão de trabalho.

Junta, numa ficha só:
- as 48 rendas do gratuito (revisao/e1v3/dados_v3), com os campos novos do pago;
- o repertório já reservado para o pago (Doc 11A, RE101, RE102, revenda por catálogo);
- as rendas novas pesquisadas em 27/11/2026.

Campos novos da ficha (aprovados em 27/11/2026): aparelho, ferramentas, horas por
semana, vídeo/áudio, conversar com clientes, prospectar, formato, investimento,
modalidade (online = prioridade, presencial = bônus) e as opções do diagnóstico
que levam até a renda (lista de 20, versão revisada).

Uso: python3 -I revisao/mapa_pago/biblioteca_pago.py
Gera biblioteca_pago.json, descartadas_pago.json e validacao.txt nesta pasta.
"""
import json
import os
import sys
from collections import Counter, defaultdict

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
DATA = '2026-11-27'

ler = lambda *p: json.load(open(os.path.join(RAIZ, *p), encoding='utf-8'))

# --------------------------------------------------------------- as 20 opções do diagnóstico (versão revisada)
OPCOES = {
    1: 'Organizar informações, arquivos ou documentos',
    2: 'Pesquisar algo e trazer as melhores opções',
    3: 'Planejar algo do começo ao fim (viagem, festa, rotina da casa)',
    4: 'Controlar contas, gastos e orçamento',
    5: 'Escrever bem: mensagens, textos, currículos',
    6: 'Explicar coisas de um jeito fácil de entender',
    7: 'Responder mensagens e atender pessoas com paciência',
    8: 'Falar bem em vídeo ou áudio',
    9: 'Deixar algo bonito: arte, convite, post',
    10: 'Criar algo personalizado (tema de festa, presente, lembrança)',
    11: 'Editar fotos ou vídeos, no celular ou no computador',
    12: 'Cuidar de redes sociais: pensar no que postar e publicar',
    13: 'Resolver problemas de celular, computador ou aplicativos',
    14: 'Descobrir por que algo deu errado',
    15: 'Colocar tarefas e prazos em dia, sem deixar nada esquecido',
    16: 'Fazer trabalho repetitivo com capricho (cadastrar, digitar, conferir)',
    17: 'Organizar pessoas: combinar quem faz o quê (família, igreja, escola)',
    18: 'Indicar ou vender algo e a pessoa comprar',
    19: 'Garimpar achados e perceber oportunidades',
    20: 'Testar ideias novas e aprender coisas novas por conta própria',
}

APARELHO = ('celular', 'computador')
HORAS = ('até 5', '5 a 10', 'mais de 10')
VIDEO = ('não', 'opcional', 'obrigatório')
SIM_POUCO = ('pouco', 'sim')
FORMATO = ('avulso', 'clientes fixos', 'produto')
INVEST = ('nenhum', 'até R$ 100', 'até R$ 500')
MODALIDADE = ('online', 'presencial')


def F(aparelho, ferramentas, horas, video, clientes, prospectar, formato, investimento, modalidade, opcoes,
      remuneracao='por trabalho'):
    """Filtros do pago. `remuneracao`: por trabalho | comissão | vendas próprias."""
    return dict(aparelho=aparelho, ferramentas=ferramentas, horas_semana=horas, video_audio=video,
                conversar_clientes=clientes, prospectar=prospectar, formato=formato, investimento=investimento,
                modalidade=modalidade, opcoes_diagnostico=opcoes, remuneracao=remuneracao)


# --------------------------------------------------------------- rendas do gratuito: filtros do pago
FILTROS_GRATUITO = {
    'RE004': F('computador', ['Excel ou Google Sheets com fórmulas'], 'até 5', 'não', 'pouco', 'pouco', ['avulso'], 'nenhum', 'online', [1, 4, 16]),
    'RE006': F('computador', ['Excel ou Google Sheets com fórmulas'], 'até 5', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [4, 1], 'vendas próprias'),
    'RE009': F('computador', ['editor de documentos'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [2, 3]),
    'RE010': F('computador', ['Canva'], 'até 5', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [3, 9], 'vendas próprias'),
    'RE012': F('computador', ['editor de documentos'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [5, 16]),
    'RE021': F('computador', ['PowerPoint, Google Slides ou Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [9, 1]),
    'RE024': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [10, 9]),
    'RE025': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [9, 10]),
    'RE028': F('celular', ['app de remover fundo'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [11, 16]),
    'RE029': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [9, 11]),
    'RE030': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [5, 1]),
    'RE031': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [9, 1]),
    'RE032': F('celular', ['CapCut'], '5 a 10', 'não', 'sim', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [11, 12]),
    'RE039': F('celular', ['chamada de vídeo'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [13, 6]),
    'RE056': F('celular', ['WhatsApp Business'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [13, 1]),
    'RE062': F('celular', ['chamada de vídeo'], '5 a 10', 'obrigatório', 'sim', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [6, 8]),
    'RE067': F('celular', ['câmera do celular', 'CapCut'], 'até 5', 'obrigatório', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [8, 18]),
    'RE068': F('computador', ['Excel ou Google Sheets com fórmulas'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [14, 13]),
    'RE069': F('computador', ['painel de vendedor de marketplace'], '5 a 10', 'não', 'pouco', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [16, 1]),
    'RE075': F('celular', ['ferramentas básicas de informática'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [13, 14]),
    'RE077': F('computador', ['Perfil da Empresa no Google'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [1, 13]),
    'RE078': F('computador', ['Word ou Google Docs'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [16, 1]),
    'RE079': F('computador', ['editor de documentos'], '5 a 10', 'não', 'sim', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [5, 6]),
    'RE082': F('celular', ['scanner ou app de digitalização'], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'até R$ 100', 'presencial', [1, 16]),
    'RE083': F('computador', ['outro idioma', 'editor de documentos'], '5 a 10', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [5, 6]),
    'RE084': F('computador', ['Canva ou programa de diagramação'], '5 a 10', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [9, 1]),
    'RE085': F('celular', [], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [17, 3]),
    'RE087': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [10, 9]),
    'RE088': F('celular', ['CapCut'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [11, 10]),
    'RE089': F('celular', ['app de restauração de fotos'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [11, 14]),
    'RE090': F('celular', ['Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [10, 9, 1]),
    'RE091': F('celular', ['Android ou iPhone'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [13, 6]),
    'RE092': F('celular', ['Canva'], 'até 5', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [10, 9, 19], 'vendas próprias'),
    'RE093': F('celular', [], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [1, 3]),
    'RE094': F('celular', [], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [3, 17]),
    'RE095': F('celular', [], '5 a 10', 'não', 'sim', 'pouco', ['avulso'], 'nenhum', 'presencial', [7, 17]),
    'RE096': F('computador', ['e-mail, agenda e planilhas online'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [15, 7, 1]),
    'RE097': F('celular', ['Enjoei, Instagram'], '5 a 10', 'opcional', 'pouco', 'sim', ['produto'], 'até R$ 500', 'online', [19, 18], 'vendas próprias'),
    'RE098': F('computador', ['painel de vendedor de marketplace'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [14, 19, 20]),
    'RE099': F('celular', ['ferramentas básicas'], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'até R$ 500', 'presencial', [13, 14]),
    'RE100': F('celular', ['ferramentas básicas'], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'até R$ 500', 'presencial', [13, 16]),
    'RE103': F('celular', [], 'até 5', 'não', 'sim', 'sim', ['produto'], 'até R$ 500', 'presencial', [10, 9], 'vendas próprias'),
    'RE104': F('celular', ['máquina de costura'], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'até R$ 500', 'presencial', [10, 16]),
    'RE105': F('celular', [], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [17, 19]),
    'RE106': F('celular', [], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'presencial', [17, 15]),
    'RE107': F('computador', ['Zoom ou Google Meet'], 'até 5', 'opcional', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [17, 13, 15]),
    'RE108': F('computador', ['plataforma de cursos, planilhas online'], '5 a 10', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [15, 17]),
    'RE109': F('computador', ['Google Sheets'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [2, 19, 1]),
}

# Rendas já reservadas para o pago (RE101, RE102 têm registro completo em dados_v3).
FILTROS_PAGO_EXISTENTE = {
    'RE101': F('celular', ['WhatsApp Business'], 'mais de 10', 'não', 'sim', 'pouco', ['clientes fixos'], 'nenhum', 'online', [7, 15]),
    'RE102': F('celular', ['WhatsApp'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [18, 19], 'comissão'),
}

# --------------------------------------------------------------- Doc 11A, revisado (habilidades remapeadas para IDs ativos)
def R(**k):
    return k


DOC11A = {
    'RE071': R(title='Site de uma página para profissionais',
               delivery='Uma página simples com serviços, fotos e contato, feita em ferramentas prontas como Wix, Canva Sites ou Google Sites.',
               buyer='Profissionais autônomos.', typical_request='Quero um site simples para mandar para os meus clientes.',
               purchase_reason='Muitos autônomos querem um endereço próprio e não sabem montar.',
               channels='Profissionais autônomos, indicação, Workana.',
               public_condition='Essa possibilidade faz mais sentido se você já montou alguma página em ferramentas prontas, como Wix, Canva ou Google Sites.',
               scope_limit='Sem programação sob medida; sem prometer posição no Google; domínio e hospedagem pagos pelo cliente.',
               family='presenca_digital', anchors=['CRI_COMPOSICAO'], supports=['EST_ORG_INFO', 'COM_COMUNICACAO_ESCRITA', 'PIO_APREND_PRATICA'],
               filtros=F('computador', ['Wix, Canva Sites ou Google Sites'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [9, 13, 20])),
    'RE057': R(title='Automações simples sem programar',
               delivery='Fazer tarefas repetidas acontecerem sozinhas, como um formulário que preenche a planilha e manda e-mail.',
               buyer='Pequenos negócios e autônomos.', typical_request='Toda inscrição eu copio à mão para a planilha. Tem como automatizar?',
               purchase_reason='Tira horas de trabalho repetido do dono do negócio.',
               channels='Pequenos negócios, profissionais autônomos, Workana.',
               public_condition='Essa possibilidade faz mais sentido se você já usa Google Forms, planilhas e alguma ferramenta de automação, como Zapier ou Make.',
               scope_limit='Sem acesso a dados sensíveis sem autorização por escrito; documentar o que foi automatizado.',
               family='tecnologia_suporte', anchors=['SOL_MELHORIA_PROCESSO'], supports=['PIO_APREND_PRATICA', 'EST_ORG_INFO', 'SOL_TESTE_HIPOTESES', 'SOL_IDENT_GARGALO'],
               filtros=F('computador', ['Google Forms, planilhas, Zapier ou Make'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [14, 20, 13])),
    'RE011': R(title='Modelo pronto no Notion para vender',
               delivery='Um sistema pronto no Notion para organizar clientes, tarefas e prazos, vendido para muitas pessoas.',
               buyer='Freelancers e pequenos empreendedores.', typical_request='Quero um sistema pronto no Notion para controlar meus clientes e entregas.',
               purchase_reason='Economiza o tempo de montar um sistema do zero.',
               channels='Comunidades de freelancers, Instagram, lojas de templates.',
               public_condition='Essa possibilidade faz mais sentido se você já usa o Notion para se organizar.',
               scope_limit='Venda de produto pronto; suporte limitado ao uso do modelo.',
               family='produtos_digitais', anchors=['REA_ORGANIZACAO_TAREFAS', 'EST_ORG_INFO'], supports=['REA_GESTAO_PENDENCIAS', 'CRI_DESENV_PRODUTO'],
               filtros=F('computador', ['Notion'], 'até 5', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [1, 3, 19], 'vendas próprias')),
    'RE072': R(title='Modelos de posts no Canva para vender',
               delivery='Pacotes de modelos de posts ou stories no Canva, para outras pessoas editarem.',
               buyer='Pequenos negócios e criadores de conteúdo.', typical_request='Procuro modelos de posts prontos para a minha loja de roupas.',
               purchase_reason='Quem não sabe criar artes ganha posts bonitos só trocando o texto.',
               channels='Instagram, Pinterest, Hotmart, lojas de templates.',
               public_condition='Essa possibilidade faz mais sentido se você já cria artes bonitas no Canva.',
               scope_limit='Respeitar as regras de licença do Canva para modelos vendidos.',
               family='produtos_digitais', anchors=['CRI_COMPOSICAO'], supports=['CRI_DESENV_PRODUTO', 'CRI_IDENTIDADE'],
               filtros=F('celular', ['Canva'], 'até 5', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [9, 12, 19], 'vendas próprias')),
    'RE065': R(title='E-book prático',
               delivery='Um e-book curto que ensina algo útil, como receitas, o roteiro de uma cidade ou um passo a passo.',
               buyer='Quem procura aquele conhecimento.', typical_request='Procuro um guia de Gramado com os lugares que valem a pena.',
               purchase_reason='Conteúdo organizado e barato economiza horas de pesquisa.',
               channels='Instagram, Pinterest, Hotmart, Kiwify.',
               public_condition='Essa possibilidade faz mais sentido se você domina um assunto prático e escreve com clareza.',
               scope_limit='Sem conteúdo de saúde, finanças ou direito que exija profissional habilitado.',
               family='produtos_digitais', anchors=['COM_COMUNICACAO_ESCRITA'], supports=['CRI_DESENV_PRODUTO', 'EST_ORG_INFO', 'EST_PESQUISA_APLICADA'],
               filtros=F('computador', ['editor de documentos ou Canva'], 'até 5', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [5, 6, 2], 'vendas próprias')),
    'RE064': R(title='Minicurso gravado',
               delivery='Um curso curto gravado sobre algo prático que você sabe fazer, vendido pela internet.',
               buyer='Quem quer aprender aquela habilidade.', typical_request='Procuro um curso rápido de bolo no pote para começar a vender.',
               purchase_reason='Aprender com quem já faz, no próprio ritmo.',
               channels='Hotmart, Kiwify, Instagram, YouTube.',
               public_condition='Essa possibilidade faz mais sentido se você domina algo prático e se sente à vontade para gravar explicando.',
               scope_limit='Sem prometer resultado financeiro ao aluno.',
               family='produtos_digitais', anchors=['COM_EXPLICACAO'], supports=['CRI_DESENV_PRODUTO', 'CRI_NARRATIVA', 'REA_PRODUCAO'],
               filtros=F('computador', ['gravação e edição de vídeo', 'plataforma de cursos'], '5 a 10', 'obrigatório', 'pouco', 'sim', ['produto'], 'até R$ 100', 'online', [6, 8], 'vendas próprias')),
    'RE086': R(title='Achadinhos como afiliado',
               delivery='Divulgar produtos de lojas como Shopee e Amazon nas redes e ganhar comissão por cada venda feita pelo seu link.',
               buyer='Quem compra pelas redes sociais (quem paga a comissão é a loja).',
               typical_request='Achei um organizador de gaveta por R$ 19 que resolveu minha cozinha — link na bio.',
               purchase_reason='As lojas pagam comissão por venda indicada.',
               channels='Instagram, TikTok, grupos de ofertas.',
               public_condition='Essa possibilidade faz mais sentido se você já tem o hábito de garimpar ofertas e postar nas redes com frequência.',
               scope_limit='Ganho depende de construir público: leva meses. Indicar sempre que o link é de afiliado.',
               family='vendas_online', anchors=['PIO_DESC_OPORT'], supports=['COM_COMUNICACAO_ESCRITA', 'PIO_EXPERIMENTACAO', 'COM_PERSUASAO'],
               filtros=F('celular', ['Instagram ou TikTok'], '5 a 10', 'opcional', 'pouco', 'não', ['produto'], 'nenhum', 'online', [19, 12, 18], 'comissão')),
}

# --------------------------------------------------------------- rendas novas (pesquisa de 27/11/2026)
def EV(demanda=(), contratacao=(), riscos=(), lacuna=None):
    m = lambda l: [dict(fonte=f, url=u, achado=a) for f, u, a in l]
    return dict(data_pesquisa=DATA, demanda=m(demanda), contratacao=m(contratacao), riscos=m(riscos), lacuna=lacuna)


SEBRAE_REDES = ('Sebrae — Pulso dos Pequenos Negócios', 'https://agenciasebrae.com.br/dados/whatsapp-se-consolida-nas-vendas-on-line-enquanto-facebook-e-lojas-proprias-perdem-folego/',
                'WhatsApp é usado por 81% dos pequenos negócios e Instagram por 60%.')

NOVAS = {
    'PG001': R(title='Redes sociais para pequenos negócios',
               delivery='Posts e stories prontos e publicados no Instagram de um negócio pequeno, num pacote fechado por mês (por exemplo, 12 posts e 8 stories).',
               buyer='Lojas, salões, confeitarias e prestadores de serviço.',
               typical_request='Não tenho tempo de postar. Preciso de alguém que cuide do meu Instagram.',
               purchase_reason='O dono sabe que precisa estar nas redes e não tem tempo nem jeito para isso.',
               channels='Negócios do bairro, indicação, Workana, Instagram.',
               public_condition='Essa possibilidade faz mais sentido se você já usa o Instagram com frequência e sabe criar posts no Canva ou em outro aplicativo.',
               scope_limit='Não prometer vendas nem seguidores; anúncios pagos só se combinados à parte; escopo do pacote por escrito.',
               family='redes_sociais', anchors=['CRI_COMPOSICAO', 'CRI_NARRATIVA'],
               supports=['REA_PRODUCAO', 'REA_ENTREGA_RECORRENTE', 'COM_COMUNICACAO_ESCRITA', 'PIO_EXPERIMENTACAO'],
               filtros=F('celular', ['Instagram', 'Canva'], '5 a 10', 'opcional', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [12, 9, 5]),
               evidence=EV([SEBRAE_REDES],
                           [('mLabs — preço de pacote de social media', 'https://www.mlabs.com.br/blog/gestao-de-redes-sociais-preco', 'Em pesquisa citada, iniciantes cobram de R$ 500 a R$ 1.000 por mês no pacote básico.'),
                            ('Sebrae PR — gestão de redes sociais', 'https://sebraepr.com.br/comunidade/artigo/gestao-de-redes-sociais-como-funciona-e-quanto-custa-investir-5986', 'Exemplo de planos de R$ 650 e R$ 850 por mês.'),
                            ('Workana — redes sociais para negócios locais', 'https://www.workana.com/job/gestao-de-redes-sociais-para-pequenos-negocios-locais', 'Pedido de gestão de redes para pequenos negócios locais.')],
                           [('Kontentino — pacotes para pequenas empresas', 'https://www.kontentino.com/pt/blog/social-media-packages-pequenas-empresas-guia-precos/', 'Sem lista de entregáveis por escrito, o escopo cresce.')])),
    'PG002': R(title='Secretária de agenda por WhatsApp para autônomos',
               delivery='Responder pedidos de horário, marcar, confirmar e remarcar atendimentos de um profissional autônomo pelo WhatsApp dele.',
               buyer='Manicures, esteticistas, fisioterapeutas, professores particulares e outros autônomos com agenda cheia.',
               typical_request='Perco cliente porque não consigo responder o WhatsApp enquanto atendo.',
               purchase_reason='Quem atende o dia todo não consegue responder mensagens a tempo.',
               channels='Indicação, grupos de profissionais, Workana.',
               public_condition='Essa possibilidade faz mais sentido se você responde mensagens com rapidez e tem facilidade para organizar horários.',
               scope_limit='Para profissionais de saúde, não fazer triagem nem orientação: só agenda. Horário de resposta combinado por escrito.',
               family='atendimento_vendas', anchors=['REA_GESTAO_PENDENCIAS', 'REA_ORGANIZACAO_TAREFAS'], supports=['COM_ALINHAMENTO', 'COM_ESCUTA'],
               filtros=F('celular', ['WhatsApp Business', 'agenda online'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [15, 7]),
               evidence=EV([],
                           [('Workana — secretária virtual para agendamento', 'https://www.workana.com/job/secretaria-virtual-para-agendamento-online', 'Pedido de secretária virtual para agendamento.'),
                            ('Workana — assistente para agendamento e WhatsApp', 'https://www.workana.com/job/assistente-virtual-para-agendamento-e-gestao-de-whatsapp-1', 'Pedido de assistente para agenda e gestão do WhatsApp.')],
                           [('Hotmart — secretária com IA por R$ 89/mês', 'https://hotmart.com/pt-br/marketplace/produtos/lua-ia-pro-sua-nova-secretaria-inteligente-por-r-89-mes/H101237678T', 'Robôs de agendamento baratos concorrem com o serviço humano.'),
                            ('Agilize — WhatsApp para agendamento de consultas', 'https://agilize.com.br/artigos/?p=3867', 'Em saúde, triagem exige profissional; a secretária só cuida da agenda.')])),
    'PG003': R(title='Legendas e textos para posts',
               delivery='Escrever as legendas dos posts de um negócio ou profissional, no tom da marca, em pacote mensal ou por lote.',
               buyer='Pequenos negócios, profissionais liberais e criadores de conteúdo.',
               typical_request='Eu faço as artes, mas não sei o que escrever na legenda.',
               purchase_reason='Escrever todo dia toma tempo e trava muita gente.',
               channels='Workana, Instagram, indicação de quem faz social media.',
               public_condition='Essa possibilidade faz mais sentido se você escreve bem e gosta de adaptar o texto ao jeito de falar de cada marca.',
               scope_limit='Não prometer engajamento; o cliente aprova antes de publicar.',
               family='redes_sociais', anchors=['COM_COMUNICACAO_ESCRITA'], supports=['CRI_NARRATIVA', 'COM_ADAPTACAO_LING', 'COM_PERSUASAO'],
               filtros=F('celular', ['bloco de notas, Instagram'], 'até 5', 'não', 'sim', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [5, 12]),
               evidence=EV([],
                           [('Workana — legendas e textos para Instagram', 'https://www.workana.com/job/escrever-legendas-e-textos-para-postagens-no-instagram', 'Pedido de legendas e pequenos textos no estilo do cliente.'),
                            ('Workana — conteúdo escrito para redes sociais', 'https://www.workana.com/job/criacao-de-conteudo-escrito-para-redes-sociais', 'Pedido recorrente de conteúdo escrito.')],
                           [('Freelas em Crise — preço de conteúdo para Instagram', 'https://www.freelasemcrise.com.br/quanto-cobrar/criacao-conteudo-instagram', 'Preço por legenda não é padronizado; ferramentas de IA pressionam o valor.')])),
    'PG004': R(title='Gestão de grupos e comunidades online',
               delivery='Cuidar de grupos de WhatsApp ou Telegram de um curso, marca ou comunidade: boas-vindas, avisos, respostas e regras.',
               buyer='Infoprodutores, escolas livres, marcas e comunidades pagas.',
               typical_request='Meu grupo de alunas tem 300 pessoas e eu não dou conta de responder.',
               purchase_reason='Grupo abandonado gera reclamação e cancelamento.',
               channels='Infoprodutores, Workana, indicação.',
               public_condition='Essa possibilidade faz mais sentido se você participa de grupos com frequência e tem paciência para responder pessoas.',
               scope_limit='Seguir as regras definidas pelo dono do grupo; não divulgar dados dos membros.',
               family='atendimento_vendas', anchors=['COM_RELACIONAMENTO', 'COM_FACILITACAO'], supports=['CMD_COORD_TAREFAS', 'REA_ENTREGA_RECORRENTE'],
               filtros=F('celular', ['WhatsApp', 'Telegram'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [7, 17, 12]),
               evidence=EV([],
                           [('Jooble — assistente de creators e comunidade (100% home office)', 'https://br.jooble.org/jdp/2589649292335598917', 'Vaga remota para cuidar de comunidade.'),
                            ('Infojobs — assistente de comunidades (home office)', 'https://www.infojobs.com.br/vaga-de-assistente-comunidades-em-sao-paulo__11797795.aspx', 'Vaga home office, R$ 3.000 a R$ 3.500.')],
                           [], lacuna='A maior parte da demanda encontrada é de vaga fixa; contratação avulsa por freelancer apareceu pouco.')),
    'PG005': R(title='Locução e narração de áudios',
               delivery='Gravar narrações curtas, depoimentos, mensagens de espera e áudios de vídeos, com boa voz e sem ruído.',
               buyer='Produtores de vídeo, infoprodutores, lojas e pequenas empresas.',
               typical_request='Preciso de uma voz feminina para narrar um vídeo de 2 minutos.',
               purchase_reason='Narração bem feita deixa o vídeo profissional.',
               channels='Workana, 99Freelas, Fiverr.',
               public_condition='Essa possibilidade faz mais sentido se você tem uma voz agradável, lê com naturalidade e consegue gravar num lugar silencioso.',
               scope_limit='Projetos com exigência de estúdio ficam fora até haver equipamento.',
               family='video_imagem', anchors=['COM_APRESENTACAO_ORAL'], supports=['COM_EXPLICACAO', 'COM_ADAPTACAO_LING', 'CRI_REFINAMENTO'],
               filtros=F('celular', ['gravador do celular'], 'até 5', 'obrigatório', 'pouco', 'sim', ['avulso'], 'até R$ 100', 'online', [8, 6]),
               evidence=EV([],
                           [('Workana — depoimento de VSL gravado por celular', 'https://www.workana.com/job/gravacao-de-audio-para-depoimento-de-vsl', 'Pedido aceita gravação feita pelo celular.'),
                            ('Workana — locução feminina para VSL', 'https://www.workana.com/pt/job/locucao-para-vsl-com-voz-feminina', 'Pedidos frequentes de locução.')],
                           [('Workana — locutora profissional para VSL', 'https://www.workana.com/pt/job/locutora-profissional-para-vsl-de-produto-digital-tom-empatico-e-visceral-3min30s', 'Os projetos mais bem pagos pedem portfólio e estúdio.')])),
    'PG006': R(title='Suporte a alunos de cursos online',
               delivery='Responder dúvidas de acesso e uso da plataforma, acompanhar pedidos e encaminhar o que for de conteúdo, para um curso online.',
               buyer='Infoprodutores e escolas online.',
               typical_request='Meus alunos mandam mensagem o dia todo e eu preciso de alguém no suporte.',
               purchase_reason='Aluno sem resposta pede reembolso.',
               channels='Workana, comunidades de infoprodutores.',
               public_condition='Essa possibilidade faz mais sentido se você explica as coisas com paciência e se vira bem com aplicativos e plataformas.',
               scope_limit='Não responder sobre conteúdo técnico do curso sem orientação do professor; seguir política de reembolso do cliente.',
               family='atendimento_vendas', anchors=['COM_EXPLICACAO', 'COM_ESCUTA'], supports=['SOL_DIAGNOSTICO', 'REA_GESTAO_PENDENCIAS'],
               filtros=F('celular', ['WhatsApp', 'plataformas como Hotmart ou Kiwify'], '5 a 10', 'não', 'sim', 'pouco', ['clientes fixos'], 'nenhum', 'online', [7, 6, 13]),
               evidence=EV([],
                           [('Workana — suporte ao aluno (freelancer, home office)', 'https://www.workana.com/job/suporte-ao-aluno-curso-triade-prime-vendas-na-amazon', 'Atendimento de dúvidas por WhatsApp, e-mail e comunidade.'),
                            ('Workana — atendente de suporte para curso online', 'https://www.workana.com/pt/job/atendente-de-suporte-digital-para-curso-online-excelencia-no-atendimento-e-gestao-de-leads', 'Experiência com Hotmart, Eduzz ou Kiwify é diferencial.')],
                           [('Hotmart — suporte ao comprador', 'https://hotmart.com/pt-br/suporte-para-alunos', 'A plataforma já oferece parte do suporte e um assistente com IA.')])),
    'PG007': R(title='Pesquisa e compra de presentes por encomenda (personal shopper online)',
               delivery='Pesquisar, sugerir e comprar presentes ou produtos online para quem não tem tempo, dentro do orçamento combinado.',
               buyer='Pessoas ocupadas, empresas que dão brindes, brasileiros no exterior.',
               typical_request='Preciso de um presente de até R$ 150 para minha sogra, entregue até sexta.',
               purchase_reason='Economiza tempo e evita errar no presente.',
               channels='Instagram, indicação, GetNinjas.',
               public_condition='Essa possibilidade faz mais sentido se você gosta de pesquisar produtos e tem bom olho para escolher presentes.',
               scope_limit='Compra feita com o dinheiro do cliente, com comprovante; sem adiantar dinheiro próprio.',
               family='pesquisa_organização', anchors=['EST_PESQUISA_APLICADA', 'CRI_CURADORIA'], supports=['EST_COMPARACAO', 'CRI_PERSONALIZACAO'],
               filtros=F('celular', ['lojas online'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [2, 10, 19]),
               evidence=EV([('GetNinjas — personal shopper', 'https://www.getninjas.com.br/familia/personal-shopper', 'Categoria ativa de pedidos em vários estados.')],
                           [('Cronoshare — personal shopper online', 'https://www.cronoshare.com.br/servicos/personal-shopper-online', 'Plataforma conecta clientes a profissionais que atendem online.'),
                            ('Fiverr — personal shopper no Brasil', 'https://fiverr.com/talitapitta/be-your-personal-shopper-in-brazil', 'Serviço de compras para quem está fora do país.')],
                           [], lacuna='Pouca informação de preço para o serviço só online.')),
    'PG008': R(title='Roteiros para vídeos curtos',
               delivery='Escrever roteiros de Reels e TikTok com gancho, fala e chamada final, para quem grava os vídeos.',
               buyer='Criadores de conteúdo, especialistas e pequenos negócios.',
               typical_request='Preciso de 8 roteiros de Reels por mês para o meu perfil.',
               purchase_reason='Ter ideia e escrever roteiro toda semana é o que mais trava quem grava.',
               channels='Workana, Instagram, agências pequenas.',
               public_condition='Essa possibilidade faz mais sentido se você consome muitos vídeos curtos e escreve do jeito que as pessoas falam.',
               scope_limit='Não prometer viralização; cliente aprova os roteiros.',
               family='redes_sociais', anchors=['CRI_NARRATIVA', 'COM_COMUNICACAO_ESCRITA'], supports=['CRI_CONCEITUACAO', 'COM_PERSUASAO'],
               filtros=F('celular', ['bloco de notas'], 'até 5', 'não', 'pouco', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [12, 5]),
               evidence=EV([],
                           [('Workana — roteiros curtos (8 por mês)', 'https://www.workana.com/job/copywriter-freelancer-pra-roteiros-curtos-de-videos-sobre-inteligencia-artificial-demanda-pra-hoje', 'Pedido de 8 roteiros curtos por mês.'),
                            ('Workana — roteiros para Reels', 'https://www.workana.com/job/roteiros-para-reels-videos-verticais', 'Pedido de roteiros para vídeos verticais.')],
                           [])),
    'PG009': R(title='Coanfitrião de imóveis de temporada (Airbnb)',
               delivery='Cuidar do anúncio, das mensagens com hóspedes, das reservas e da agenda de limpeza de um imóvel de temporada, pelo aplicativo.',
               buyer='Donos de imóveis de temporada sem tempo para gerir.',
               typical_request='Tenho um apartamento no Airbnb e não consigo responder os hóspedes.',
               purchase_reason='Resposta rápida e anúncio bem cuidado aumentam as reservas.',
               channels='Rede de Coanfitriões do Airbnb, indicação, grupos de anfitriões.',
               public_condition='Essa possibilidade faz mais sentido se você já usou o Airbnb, responde mensagens com rapidez e tem facilidade para organizar agenda.',
               scope_limit='Limpeza e entrega de chaves ficam com equipe local contratada pelo dono; remuneração e responsabilidades em contrato.',
               family='atendimento_vendas', anchors=['CMD_COORD_TAREFAS', 'COM_ALINHAMENTO'],
               supports=['REA_GESTAO_PENDENCIAS', 'CMD_RESPOSTA_IMPREV', 'EST_ORG_INFO'],
               filtros=F('celular', ['aplicativo do Airbnb'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [17, 7, 15]),
               evidence=EV([('Airbnb — Rede de Coanfitriões no Brasil', 'https://news.airbnb.com/br/rede-de-coanfitrioes-anfitrioes-experientes-para-ajudar-na-gestao-do-seu-espaco/', 'O Airbnb conecta donos de imóveis a coanfitriões, disponível no Brasil.')],
                           [('Facilite — coanfitrião Airbnb', 'https://www.facilite.co/co-anfitriao-airbnb', 'Remuneração costuma ser percentual da receita, de 20% a 30% (estimativa de blog do setor).')],
                           [('PriceLabs — coanfitrião x gestão completa', 'https://hello.pricelabs.co/pt-br/blog/co-hospedagem-vs-gestao-propriedades/', 'Escopo flexível pode virar risco sem contrato.')],
                           lacuna='A Rede oficial exige histórico de boas avaliações; quem começa depende de indicação.')),
    'PG010': R(title='Consultoria de estilo online',
               delivery='Montar looks com as roupas que a pessoa já tem, por fotos e videochamada, e sugerir poucas compras que façam falta.',
               buyer='Pessoas que querem se vestir melhor sem gastar muito.',
               typical_request='Tenho o armário cheio e sempre acho que não tenho roupa.',
               purchase_reason='Economiza dinheiro em compras erradas e tempo para se arrumar.',
               channels='Instagram, indicação, Hotmart, GetNinjas.',
               public_condition='Essa possibilidade faz mais sentido se você já entende de combinação de roupas e cores e as pessoas pedem sua opinião sobre looks.',
               scope_limit='Sem promessa de mudança de vida; respeitar o orçamento da cliente.',
               family='personalizacao', anchors=['CRI_COMBINACAO', 'CRI_PERSONALIZACAO'], supports=['CRI_CURADORIA', 'COM_ESCUTA'],
               filtros=F('celular', ['WhatsApp', 'chamada de vídeo'], 'até 5', 'opcional', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [10, 9, 2]),
               evidence=EV([('GetNinjas — personal stylist online', 'https://www.getninjas.com.br/moda-e-beleza/personal-stylist/online', 'Categoria de pedidos de personal stylist online.')],
                           [('Cronoshare — personal stylist', 'https://www.cronoshare.com.br/croner-3896075-luana-victoria-personal-stylist', 'Análise do armário a partir de R$ 600; acompanhamento por WhatsApp R$ 250.'),
                            ('Catraca Livre — valor da consultoria de imagem', 'https://catracalivre.com.br/noticias/o-valor-real-da-consultoria-de-imagem-entre-o-pacote-basico-e-o-premio/', 'Serviços iniciais entre R$ 300 e R$ 800 em cidades médias.')],
                           [('Mercado e Consumo — bot de moda do Mercado Livre', 'https://mercadoeconsumo.com.br/19/01/2024/destaque-do-dia/mercado-livre-anuncia-bot-no-whatsapp-para-consultoria-de-moda-e-sugestao-de-compra/?noamp=mobile', 'Ferramentas automáticas de sugestão de looks concorrem com o básico.')])),
    'PG011': R(title='Peças artesanais vendidas pela internet',
               delivery='Fazer em casa peças de crochê, bordado, bijuteria ou outro artesanato e vender por Instagram, WhatsApp ou marketplaces, com envio pelo correio.',
               buyer='Quem compra presentes, decoração e acessórios feitos à mão.',
               typical_request='Vi seu bolsa de crochê no Instagram. Faz em outra cor?',
               purchase_reason='Peça única e feita à mão, com personalização.',
               channels='Instagram, WhatsApp, Shopee, Mercado Livre.',
               public_condition='Essa possibilidade faz mais sentido se você já faz algum artesanato com capricho, como crochê, bordado ou bijuteria.',
               scope_limit='Calcular material e tempo no preço; fotos reais das peças.',
               family='produto_fisico_online', anchors=['CRI_TRANSFORMACAO_MATERIAL', 'REA_PRODUCAO'], supports=['CRI_PERSONALIZACAO', 'PIO_EXPERIMENTO_COMERCIAL'],
               filtros=F('celular', ['Instagram, WhatsApp, marketplaces'], '5 a 10', 'opcional', 'pouco', 'sim', ['produto'], 'até R$ 500', 'online', [10, 16, 19], 'vendas próprias'),
               evidence=EV([('Nuvemshop — vender artesanato pela internet', 'https://www.nuvemshop.com.br/blog/por-que-vender-artesanatos-online-e-uma-otima-ideia', 'Segmento de artesanato movimentou R$ 133 milhões em 2025 na plataforma (+18%).')],
                           [('Superfrete — ateliê de crochê que vende pela internet', 'https://superfrete.com/blog/atelie-maiana-rodrigues', 'Exemplo de ateliê que começou vendendo pelo Instagram.')],
                           [('E-commerce na Prática — como vender crochê', 'https://ecommercenapratica.com/blog/como-vender-croche/', 'Preço precisa cobrir material e horas; concorrência grande.')])),
    'PG012': R(title='Fechamento de vendas por WhatsApp (closer)',
               delivery='Conversar com interessados que já chegaram até um negócio e conduzir a venda pelo WhatsApp ou por chamada, ganhando por venda fechada.',
               buyer='Infoprodutores, escolas e empresas de serviço.',
               typical_request='Tenho muitos interessados e ninguém para responder e fechar a venda.',
               purchase_reason='Interessado sem atendimento esfria e não compra.',
               channels='Infojobs, Indeed, Workana, comunidades de infoprodutores.',
               public_condition='Essa possibilidade faz mais sentido se você gosta de conversar, convence com facilidade e não se incomoda com metas.',
               scope_limit='Evitar acordo só de comissão sem lista de interessados fornecida; nunca pagar para trabalhar.',
               family='atendimento_vendas', anchors=['COM_PERSUASAO', 'COM_IDENT_OBJECÕES'], supports=['COM_ESCUTA', 'CMD_FECHAMENTO_ACORDOS'],
               filtros=F('celular', ['WhatsApp', 'chamada de vídeo'], 'mais de 10', 'opcional', 'sim', 'pouco', ['clientes fixos'], 'nenhum', 'online', [18, 7], 'comissão'),
               evidence=EV([],
                           [('Infojobs — closer 100% home office', 'https://www.infojobs.com.br/vaga-de-closer-100-home-office-em-sao-paulo__11659982.aspx', 'Vaga remota de closer com fixo mais comissão.'),
                            ('Infojobs — vendedora closer/SDR com horário flexível', 'https://www.infojobs.com.br/vaga-de-vendedora-closersdr-home-office-horarios-flexiveis-em-__11617841.aspx', 'Vaga home office com horários flexíveis.')],
                           [('Indeed — vagas de closer', 'https://br.indeed.com/q-closer-vagas.html', 'Muitas vagas são só por comissão; algumas pedem pagamento ou entrada em comunidade (golpe).')])),
    'PG013': R(title='Arrumação de perfil do Instagram para negócios',
               delivery='Reorganizar o perfil de um negócio: bio, foto, destaques com capas, link de contato e posts fixados, num serviço único.',
               buyer='Negócios e profissionais com perfil bagunçado.',
               typical_request='Meu Instagram está feio e ninguém entende o que eu vendo.',
               purchase_reason='O perfil é a vitrine: bagunçado, perde cliente.',
               channels='Instagram, Workana, negócios do bairro.',
               public_condition='Essa possibilidade faz mais sentido se você entende como um perfil bonito e claro funciona e sabe criar capas no Canva.',
               scope_limit='Serviço único com entregáveis listados; acompanhamento mensal é outro serviço.',
               family='redes_sociais', anchors=['CRI_IDENTIDADE', 'EST_ORG_INFO'], supports=['CRI_COMPOSICAO', 'COM_COMUNICACAO_ESCRITA'],
               filtros=F('celular', ['Instagram', 'Canva'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [9, 1, 12]),
               evidence=EV([],
                           [('Workana — melhoria visual do Instagram de pizzaria', 'https://www.workana.com/pt/job/melhoria-visual-e-estrategica-de-instagram-para-pizzaria', 'Pedido de reorganização de perfil de negócio local.'),
                            ('Workana — criação de perfil no Instagram', 'https://www.workana.com/pt/job/ler-com-atencao-criacao-de-perfil-no-instagram-para-arquitetura-bioclimatica', 'Pedido de bio, foto e destaques.')],
                           [], lacuna='Não há referência de preço confiável em reais para o serviço avulso.')),
    'PG014': R(title='Consultoria de milhas e passagens',
               delivery='Orientar como juntar pontos e emitir passagens com milhas ou mais baratas, em sessão por videochamada e mensagens.',
               buyer='Famílias e pessoas que viajam e não sabem usar pontos do cartão.',
               typical_request='Tenho 80 mil pontos no cartão e não sei como transformar em passagem.',
               purchase_reason='Usar bem os pontos economiza muito numa viagem.',
               channels='Instagram, Hotmart, indicação.',
               public_condition='Essa possibilidade faz mais sentido se você já emite passagens com milhas para você e para a família.',
               scope_limit='Consultoria apenas: sem comprar nem vender milhas, o que fere regras das companhias. Sem garantia de emissão.',
               family='pesquisa_organização', anchors=['EST_PESQUISA_APLICADA', 'EST_COMPARACAO'], supports=['EST_PLANEJAMENTO', 'PIO_DESC_OPORT'],
               filtros=F('celular', ['aplicativos das companhias e programas de pontos'], 'até 5', 'opcional', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [2, 3, 4]),
               evidence=EV([],
                           [('Hotmart — consultoria Todo Dia Milhas', 'https://hotmart.com/pt-br/marketplace/produtos/consultoria-todo-dia-milhas/L78737027S', 'Sessão de 1 hora por videochamada vendida online.'),
                            ('Passageiro de Primeira — Concierge dos Pontos', 'https://passageirodeprimeira.com/?p=60854', 'Consultoria personalizada de pontos e milhas.')],
                           [('O Popular — venda de milhas é arriscada', 'https://opopular.com.br/economia/negociar-venda-de-milhas-aereas-e-ilegal-e-arriscado-1.877692', 'Vender milhas é arriscado; por isso a renda é só a consultoria.')])),
    'PG015': R(title='Recuperação de vendas e pós-venda por WhatsApp',
               delivery='Falar com quem abandonou a compra ou já comprou, para tirar dúvidas, recuperar a venda e pedir avaliação, para uma loja ou curso online.',
               buyer='Lojas online e infoprodutores.',
               typical_request='Muita gente coloca no carrinho e não finaliza. Preciso de alguém para chamar essas pessoas.',
               purchase_reason='Recuperar uma parte das vendas perdidas paga o serviço.',
               channels='Workana, lojistas, infoprodutores.',
               public_condition='Essa possibilidade faz mais sentido se você escreve mensagens simpáticas e sabe insistir sem incomodar.',
               scope_limit='Seguir a LGPD: só contatar quem deixou contato com a loja; sem mensagens em massa não autorizadas.',
               family='atendimento_vendas', anchors=['COM_PERSUASAO', 'COM_RELACIONAMENTO'], supports=['REA_ENTREGA_RECORRENTE', 'REA_GESTAO_PENDENCIAS'],
               filtros=F('celular', ['WhatsApp Business'], '5 a 10', 'não', 'sim', 'pouco', ['clientes fixos'], 'nenhum', 'online', [7, 18]),
               evidence=EV([],
                           [('Workana — suporte e recuperação de vendas de infoproduto', 'https://www.workana.com/pt/job/especialista-em-suporte-e-recuperacao-de-vendas', 'Pedido de atendimento e recuperação de vendas por WhatsApp e e-mail.')],
                           [], lacuna='Só um pedido direto encontrado; o serviço muitas vezes aparece junto com suporte ao aluno.')),
    'PG016': R(title='Revenda por catálogo (venda direta)',
               delivery='Revender produtos de marcas de venda direta (cosméticos, utilidades) para conhecidos e pelo WhatsApp, ganhando a margem.',
               buyer='Conhecidos, vizinhos e clientes pelo WhatsApp.',
               typical_request='Você ainda vende aquele perfume? Me manda o catálogo.',
               purchase_reason='Comprar de alguém de confiança, com entrega e às vezes a prazo.',
               channels='WhatsApp, Instagram, círculo de conhecidos.',
               public_condition='Essa possibilidade faz mais sentido se você tem muitos contatos, gosta de vender e consegue cobrar quem compra a prazo.',
               scope_limit='Comprar pouco no começo; evitar vender a prazo para quem não conhece; ganho depende de prospecção constante.',
               family='vendas_online', anchors=['COM_PERSUASAO', 'COM_RELACIONAMENTO'], supports=['PIO_DESC_OPORT', 'COM_IDENT_OBJECÕES'],
               filtros=F('celular', ['WhatsApp'], '5 a 10', 'não', 'sim', 'sim', ['produto'], 'até R$ 500', 'online', [18, 19], 'vendas próprias'),
               evidence=EV([('Times Brasil — ABEVD', 'https://timesbrasil.com.br/brasil/adriana-colloca-da-abevd-venda-direta-esta-mais-digital-mais-jovem-e-cada-vez-mais-feminina/', 'Cerca de 3,1 milhões de revendedores ativos e R$ 50 bilhões em 2024.')],
                           [('Neon — como revender Boticário', 'https://neon.com.br/aprenda/mei/como-revender-boticario/', 'Pedido mínimo por ciclo e kit inicial de cerca de R$ 170 a R$ 200.')],
                           [('Serasa — quanto ganha uma revendedora', 'https://www.serasa.com.br/limpa-nome-online/blog/quanto-ganha-uma-revendedora/', 'Comissão de 15% a 35%; risco de calote em venda a prazo.')])),
    'PG017': R(title='Edição de vídeos para YouTube',
               delivery='Editar vídeos longos de canais do YouTube: cortes, legendas, trilha e capa, num ritmo combinado por semana.',
               buyer='Canais do YouTube, professores e podcasts.',
               typical_request='Gravo dois vídeos por semana e preciso de alguém para editar.',
               purchase_reason='Editar toma mais tempo do que gravar.',
               channels='Workana, comunidades de criadores.',
               public_condition='Essa possibilidade faz mais sentido se você já edita vídeos e tem paciência para trabalhos longos.',
               scope_limit='Número de revisões combinado; música e imagens com licença.',
               family='video_imagem', anchors=['CRI_COMPOSICAO', 'CRI_NARRATIVA'], supports=['REA_EXECUCAO_PRAZO', 'REA_ENTREGA_RECORRENTE'],
               filtros=F('computador', ['CapCut, DaVinci Resolve ou outro editor'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [11, 15]),
               evidence=EV([],
                           [('Workana — editor para YouTube a R$ 60 por vídeo', 'https://www.workana.com/job/editor-de-video-pra-youtube-r-60-video', 'R$ 60 por vídeo de cerca de 20 minutos, 2 por semana.'),
                            ('Workana — edição simples e dinâmica para canal', 'https://www.workana.com/job/editor-de-videos-oara-canal-de-youtube-edicao-simples-e-dinamica', 'R$ 30 a R$ 50 por vídeo para iniciantes.')],
                           [])),
    'PG018': R(title='Transcrição de áudios e vídeos',
               delivery='Passar para texto entrevistas, aulas e reuniões gravadas, revisando o que a ferramenta automática errou.',
               buyer='Pesquisadores, jornalistas, estudantes e empresas.',
               typical_request='Preciso transcrever 3 entrevistas de 40 minutos para o meu TCC.',
               purchase_reason='Transcrever é demorado e precisa de atenção.',
               channels='Workana, plataformas de transcrição, universidades.',
               public_condition='Essa possibilidade faz mais sentido se você digita rápido, escreve sem erros e tem atenção a detalhes.',
               scope_limit='Sigilo sobre o conteúdo; prazo por minuto de áudio combinado antes.',
               family='texto_dados', anchors=['REA_PRODUCAO', 'COM_COMUNICACAO_ESCRITA'], supports=['SOL_VERIFICACAO'],
               filtros=F('computador', ['editor de texto', 'ferramenta de transcrição automática'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [16, 5]),
               evidence=EV([],
                           [('Workana — transcrição de áudio', 'https://www.workana.com/job/transcricao-de-audio-de-20-48-minutos-para-hoje', 'Pedido de transcrição de áudio de cerca de 20 minutos.'),
                            ('GoTranscript — vagas de transcritor', 'https://gotranscript.com/pt/trabalhos-de-transcricao', 'Plataforma recruta transcritores de português.')],
                           [('Vexa Scribe — quanto custa transcrição', 'https://vexascribe.com/pt/quanto-custa-transcricao', 'Transcrição automática barata pressiona o preço; o valor está na revisão.')])),
    'PG019': R(title='Legendagem de vídeos',
               delivery='Criar legendas sincronizadas para vídeos de aulas, cursos e canais, em arquivo ou embutidas no vídeo.',
               buyer='Produtores de cursos, canais do YouTube e empresas.',
               typical_request='Preciso legendar 10 aulas de 15 minutos em português.',
               purchase_reason='Legenda aumenta alcance e acessibilidade.',
               channels='Workana, Fiverr.',
               public_condition='Essa possibilidade faz mais sentido se você escreve sem erros e tem paciência para ajustar o tempo das falas.',
               scope_limit='Legenda em outro idioma só para quem domina o idioma.',
               family='texto_dados', anchors=['REA_PRODUCAO'], supports=['SOL_VERIFICACAO', 'COM_COMUNICACAO_ESCRITA', 'CRI_REFINAMENTO'],
               filtros=F('computador', ['editor de legendas ou CapCut'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [16, 11]),
               evidence=EV([],
                           [('Workana — legendagem de vídeos educacionais', 'https://www.workana.com/job/projeto-de-legendagem-para-videos-educacionais', 'Pedido de legendas em SRT para aulas.'),
                            ('Workana — legendar 9 minutos', 'https://www.workana.com/pt/job/legendar-9-minutos', 'Oferta de R$ 2 por minuto (data não informada).')],
                           [], lacuna='Ferramentas automáticas de legenda reduzem a demanda pelo serviço simples.')),
    'PG020': R(title='Anúncios pagos para negócios locais (tráfego pago)',
               delivery='Criar e acompanhar anúncios no Instagram e no Facebook de um negócio pequeno, com verba baixa paga pelo cliente.',
               buyer='Negócios locais e prestadores de serviço.',
               typical_request='Quero anunciar para o meu bairro e não sei mexer no gerenciador de anúncios.',
               purchase_reason='Anúncio mal feito queima dinheiro.',
               channels='Negócios do bairro, Workana, indicação.',
               public_condition='Essa possibilidade faz mais sentido se você já estudou como funcionam os anúncios do Instagram e do Facebook e gosta de testar e medir.',
               scope_limit='Não prometer vendas; a verba de anúncio é do cliente, paga direto à plataforma.',
               family='marketing_digital', anchors=['PIO_EXPERIMENTACAO', 'SOL_OTIMIZACAO_FUNC'], supports=['EST_PADROES', 'PIO_VALIDACAO_PRATICA'],
               filtros=F('computador', ['Gerenciador de Anúncios da Meta'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [19, 14, 20]),
               evidence=EV([('Sebrae — propaganda paga na internet', 'https://agenciasebrae.com.br/dados/quase-metade-dos-pequenos-negocios-investe-em-propaganda-paga-na-internet', 'Quase metade dos pequenos negócios já pagou por anúncios na internet.')],
                           [('Trafius — preço de gestor de tráfego em 2026', 'https://trafius.com.br/blog/preco-de-gestor-de-trafego-em-2026-tabela-por-porte', 'A partir de cerca de R$ 500 por mês para iniciante com conta pequena.'),
                            ('Workana — gestor de tráfego iniciante', 'https://www.workana.com/job/gestor-de-trafego-iniciante-para-google-ads-e-facebook-ads-com-oportunidade-de-crescimento', 'Vaga aberta a iniciantes.')],
                           [])),
    'PG021': R(title='Controle financeiro para pequenos negócios',
               delivery='Lançar contas a pagar e a receber, conferir extratos e montar um resumo mensal do caixa de um negócio pequeno.',
               buyer='MEIs e pequenos negócios sem ninguém cuidando das finanças.',
               typical_request='Não sei quanto entra e quanto sai. Preciso de alguém para organizar.',
               purchase_reason='Sem controle, o dono não sabe se tem lucro.',
               channels='Indicação, contadores, Workana.',
               public_condition='Essa possibilidade faz mais sentido se você tem facilidade para organizar contas e usa bem planilhas ou aplicativos de controle financeiro.',
               scope_limit='Sem contabilidade, impostos ou declarações: isso é do contador. Acesso só de leitura ao banco.',
               family='pesquisa_organização', anchors=['EST_ORG_INFO', 'EST_ALOCACAO_RECURSOS'], supports=['REA_ENTREGA_RECORRENTE', 'SOL_VERIFICACAO'],
               filtros=F('computador', ['planilhas ou sistema financeiro'], '5 a 10', 'não', 'sim', 'sim', ['clientes fixos'], 'nenhum', 'online', [4, 1, 16]),
               evidence=EV([],
                           [('Workana — operador(a) de BPO financeiro', 'https://www.workana.com/pt/job/operador-a-de-bpo-financeiro', 'Contas a pagar e a receber e conciliação, remoto.'),
                            ('Santander — o que é BPO financeiro', 'https://www.santander.com.br/blog/seus-negocios/entenda-bpo-financeiro/', 'Serviço pode começar em R$ 500 por mês.')],
                           [])),
    'PG022': R(title='Edição de podcasts e áudios',
               delivery='Limpar ruídos, cortar erros e montar episódios de podcast com abertura e encerramento.',
               buyer='Podcasters, professores e empresas.',
               typical_request='Gravo um episódio por semana e preciso de alguém para editar.',
               purchase_reason='Áudio limpo segura o ouvinte.',
               channels='Workana, Fiverr, comunidades de podcast.',
               public_condition='Essa possibilidade faz mais sentido se você já mexeu com edição de áudio e tem ouvido para detalhes.',
               scope_limit='Trilhas com licença; número de revisões combinado.',
               family='video_imagem', anchors=['CRI_REFINAMENTO', 'CRI_COMPOSICAO'], supports=['REA_PRODUCAO', 'REA_EXECUCAO_PRAZO'],
               filtros=F('computador', ['Audacity ou outro editor de áudio'], 'até 5', 'não', 'pouco', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [11, 16]),
               evidence=EV([],
                           [('Workana — editor de podcast semanal', 'https://www.workana.com/job/editor-e-produtor-de-conteudo-para-podcast-semanal-de-empreendedorismo-e-inovacao', 'Pedido de edição de episódios semanais.'),
                            ('Fiverr — edição de podcast', 'https://br.fiverr.com/zsh_editor/edit-your-podcast-audio-in-24h', 'Serviço de edição em 24 horas anunciado a cerca de US$ 50.')],
                           [], lacuna='Sem referência de preço em reais.')),
    'PG023': R(title='Otimização de perfil do LinkedIn',
               delivery='Reescrever título, resumo e experiências do LinkedIn de uma pessoa, para ela ser encontrada por recrutadores.',
               buyer='Pessoas procurando emprego ou recolocação.',
               typical_request='Meu LinkedIn não aparece para ninguém. Pode arrumar?',
               purchase_reason='Perfil bem escrito aumenta as chances de entrevista.',
               channels='LinkedIn, indicação, quem faz currículo.',
               public_condition='Essa possibilidade faz mais sentido se você escreve bem e entende como os recrutadores procuram candidatos.',
               scope_limit='Sem prometer emprego; informações sempre verdadeiras.',
               family='texto_dados', anchors=['COM_COMUNICACAO_ESCRITA', 'EST_ORG_INFO'], supports=['CRI_DIFERENCIACAO'],
               filtros=F('computador', ['LinkedIn'], 'até 5', 'não', 'sim', 'sim', ['avulso'], 'nenhum', 'online', [5, 1]),
               evidence=EV([],
                           [('oHub — otimização profissional de LinkedIn', 'https://www.ohub.com.br/anuncio/otimizaaao-profissional-de-linkedin-81516', 'Serviço anunciado em plataforma brasileira.'),
                            ('Fiverr — otimização de perfil do LinkedIn', 'https://www.fiverr.com/renelsonj/create-your-professional-linkedin-profile-for-you', 'Serviço vendido em marketplace.')],
                           [], lacuna='Pouca referência de preço em reais; combina bem com a renda de currículo.')),
    'PG024': R(title='Digitação e conversão de documentos',
               delivery='Digitar ou converter documentos escaneados, PDFs e manuscritos para Word ou planilha, revisando o resultado.',
               buyer='Escritórios, autores, estudantes e pequenas empresas.',
               typical_request='Tenho um livro antigo em PDF escaneado e preciso dele em Word.',
               purchase_reason='Documento editável economiza retrabalho.',
               channels='Workana, Fiverr.',
               public_condition='Essa possibilidade faz mais sentido se você digita rápido e revisa com atenção.',
               scope_limit='Sigilo sobre documentos; prazo por página combinado.',
               family='texto_dados', anchors=['REA_PRODUCAO'], supports=['SOL_VERIFICACAO', 'EST_ORG_INFO'],
               filtros=F('computador', ['Word ou Google Docs', 'conversor de PDF'], 'até 5', 'não', 'pouco', 'sim', ['avulso'], 'nenhum', 'online', [16, 1]),
               evidence=EV([],
                           [('Workana — livro em PDF a ser digitado em Word', 'https://www.workana.com/job/livro-pdf-devera-ser-digitado-em-word', 'Pedido de digitação de livro.'),
                            ('Workana — converter PDF e revisar texto', 'https://www.workana.com/job/converter-pdf-e-revisar-texto-convertido', 'Pedido de conversão com revisão.')],
                           [('Fiverr — conversão de documentos', 'https://br.fiverr.com/arindamgh/convert-pdf-to-word-or-excel', 'Preços baixos (cerca de US$ 5 por 5 páginas) e conversão automática reduzem o valor.')])),
    'PG025': R(title='Redação de textos para blogs e sites',
               delivery='Escrever artigos para blogs e sites de empresas, a partir de um tema e de pesquisa.',
               buyer='Empresas, agências e donos de sites.',
               typical_request='Preciso de 4 artigos por mês para o blog da minha clínica.',
               purchase_reason='Conteúdo atrai visitantes do Google.',
               channels='Workana, agências de conteúdo.',
               public_condition='Essa possibilidade faz mais sentido se você escreve bem, pesquisa com cuidado e gosta de explicar assuntos.',
               scope_limit='Sem copiar textos; temas de saúde e direito com revisão de profissional do cliente.',
               family='texto_dados', anchors=['COM_COMUNICACAO_ESCRITA', 'EST_PESQUISA_APLICADA'], supports=['EST_SINTESE'],
               filtros=F('computador', ['editor de texto'], '5 a 10', 'não', 'pouco', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [5, 2]),
               evidence=EV([],
                           [('Cronoshare — quanto custa redação', 'https://www.cronoshare.com.br/quanto-custa/redacao-conteudo', 'R$ 35 a R$ 50 por artigo de 700 a 1.500 palavras.'),
                            ('Workana — redação de artigos para blog e SEO', 'https://www.workana.com/job/redacao-de-artigos-para-blog-e-seo', 'Pedidos frequentes de artigos.')],
                           [('eesel — preços de redação de blog', 'https://www.eesel.ai/pt/blog/blog-writing-rates', 'Textos gerados por IA pressionam o preço de artigos simples.')])),
    'PG026': R(title='Atividades pedagógicas para vender',
               delivery='Criar kits de atividades em PDF para professores e famílias (alfabetização, datas comemorativas) e vender pela internet.',
               buyer='Professores, escolas e pais.',
               typical_request='Procuro atividades prontas de alfabetização para imprimir.',
               purchase_reason='Economiza horas de preparação de aula.',
               channels='Hotmart, Instagram, grupos de professores.',
               public_condition='Essa possibilidade faz mais sentido se você trabalha ou já trabalhou com crianças e cria atividades bonitas no Canva.',
               scope_limit='Sem usar personagens ou imagens com direitos autorais; licença de uso clara.',
               family='produtos_digitais', anchors=['CRI_COMPOSICAO', 'COM_EXPLICACAO'], supports=['CRI_DESENV_PRODUTO', 'EST_ORG_INFO'],
               filtros=F('computador', ['Canva'], '5 a 10', 'não', 'pouco', 'sim', ['produto'], 'nenhum', 'online', [6, 9, 10], 'vendas próprias'),
               evidence=EV([('Hotmart — kits de atividades de educação infantil', 'https://hotmart.com/pt-br/marketplace/produtos/kit-100-atividades-educacao-infantil-cores-numeros-letras-e-mais-pdf/W108464403L', 'Muitos kits em PDF à venda.')],
                           [('Hotmart — material pedagógico completo', 'https://hotmart.com/pt-br/marketplace/produtos/material-pedagogico-completo-para-educacao-infantil-e-fundamental/J105993785M', 'Produtos ativos no marketplace.')],
                           [], lacuna='Mercado cheio de kits; sem dado de volume de vendas por vendedor.')),
    'PG027': R(title='Conversação em outro idioma por videochamada',
               delivery='Aulas de conversação para quem quer praticar um idioma que você domina, em plataformas ou com alunos próprios.',
               buyer='Adultos que estudam idioma e querem praticar a fala.',
               typical_request='Já estudei inglês, mas travo para falar. Quero praticar.',
               purchase_reason='Praticar com alguém é o que destrava a fala.',
               channels='Preply, indicação, Instagram.',
               public_condition='Essa possibilidade faz mais sentido se você fala outro idioma com fluência.',
               scope_limit='Conversação e prática; sem emitir certificado de proficiência.',
               family='ensino', anchors=['COM_EXPLICACAO', 'COM_ADAPTACAO_LING'], supports=['COM_ESCUTA'],
               filtros=F('computador', ['outro idioma', 'chamada de vídeo'], '5 a 10', 'obrigatório', 'sim', 'sim', ['avulso', 'clientes fixos'], 'nenhum', 'online', [6, 8]),
               evidence=EV([],
                           [('Preply — como se tornar professor', 'https://help.preply.com/pt-BR/articles/9645596-como-se-tornar-um-professor-profissional', 'Não exige qualificação oficial; o professor define o preço.')],
                           [], lacuna='Sem dado de ganho médio; depende de reputação na plataforma.')),
}

# Rendas novas que precisam de computador (o resto das NOVAS é só celular).
# (o campo aparelho já está na ficha; esta nota é só para a leitura)

HOTMART_PRODUTOS = ('Hotmart — como vender produtos digitais', 'https://hotmart.com/pt-br/blog/como-vender-produtos-digitais',
                    'Templates, planilhas e materiais que poupam tempo estão entre os produtos digitais vendidos na plataforma.')
EVID_11A = {
    'RE071': EV([], [('Workana — landing page no Wix', 'https://www.workana.com/pt/job/preciso-de-um-web-design-para-trabalhos-recorrentes', 'Pedido de página no Wix.'),
                     ('Workana — páginas no Wix', 'https://www.workana.com/job/paginas-no-wix', 'Pedido de página para apresentar serviços.')], []),
    'RE057': EV([], [('Workana — automação de e-mails com planilha e Make ou Zapier', 'https://www.workana.com/job/automacao-de-e-mails-via-google-planilhas-make-zapier-ou-similar', 'Pedido de 2025 para fluxo simples de planilha.'),
                     ('Workana — certificados com Google Forms e Autocrat', 'https://www.workana.com/job/automacao-de-emissao-de-certificados-com-google-forms-autocrat-mvp-white-label', 'Pedido de baixo custo, com chance de continuidade.')], []),
    'RE011': EV([HOTMART_PRODUTOS], [], [], lacuna='Produto próprio: não há contratação; falta dado de volume de vendas de modelos de Notion no Brasil.'),
    'RE072': EV([HOTMART_PRODUTOS,
                 ('Shopify — como ganhar dinheiro com Canva', 'https://www.shopify.com/pt/blog/como-ganhar-dinheiro-com-canva', 'Modelos de Canva são vendidos como produto digital.')], [], [],
                lacuna='Produto próprio: não há contratação; sem ranking de vendas por modelo.'),
    'RE065': EV([HOTMART_PRODUTOS], [], [], lacuna='Produto próprio: venda depende de divulgação; sem dado de volume por vendedor.'),
    'RE064': EV([HOTMART_PRODUTOS], [], [], lacuna='Produto próprio: venda depende de divulgação; sem dado de volume por vendedor.'),
    'RE086': EV([('Shopee — programa de afiliados', 'https://shopee.com.br/blog/programa-de-afiliados-shopee/', 'Programa oficial paga comissão por venda indicada.')],
                [], [('DivulgaNinja — quanto ganha um afiliado Shopee', 'https://www.divulganinja.com.br/blog/quanto-ganha-um-afiliado-shopee-por-mes-2026/', 'Iniciante que divulga em redes pessoais ganha de R$ 50 a R$ 500 por mês (estimativa de blog).')],
                lacuna='Ganho depende de construir público; números altos divulgados são casos excepcionais.'),
}

DESCARTADAS = [
    ('Cobrança terceirizada de clientes por WhatsApp',
     'Não encontrei pessoas ou negócios contratando alguém avulso para cobrar; a demanda que existe é atendida por ferramentas e empresas de cobrança.',
     ['https://www.cora.com.br/blog/cobranca-facil-ia/']),
    ('Apresentadora de live commerce',
     'As vagas são presenciais, em São Paulo, com carteira assinada ou jornada fixa. Não é renda extra remota.',
     ['https://www.infojobs.com.br/vaga-de-apresentadora-live-tiktok-shop-shopee-as-marcas-em-sao-paulo__11630237.aspx']),
    ('Controle de estoque por planilha para pequenos negócios',
     'Sem pedidos avulsos próprios; quando aparece, vem junto do controle financeiro (PG021) ou do assistente virtual (RE096).', []),
    ('Venda de milhas', 'Fere as regras das companhias aéreas e é arriscada. Fica só a consultoria (PG014).',
     ['https://opopular.com.br/economia/negociar-venda-de-milhas-aereas-e-ilegal-e-arriscado-1.877692']),
]



# --------------------------------------------------------------- pergunta 4 do diagnóstico (aprovada em 27/11/2026)
# Cada alternativa: (texto, fácil de aprender?)
Q4 = {
    1: ('Criar artes ou apresentações no Canva, PowerPoint ou Google Slides', True),
    2: ('Editar vídeos no CapCut ou outro editor', True),
    3: ('Editar fotos: remover fundo, clarear, recuperar fotos antigas', True),
    4: ('Editar áudio: cortar e tirar ruído', False),
    5: ('Montar uma página em ferramentas prontas (Wix, Google Sites)', False),
    6: ('Escrever e formatar textos no Word ou Google Docs', True),
    7: ('Gramática e normas da ABNT', False),
    8: ('Fazer contas automáticas em planilha (somar, calcular porcentagem) no Excel ou no Google Planilhas', False),
    9: ('Agenda, e-mail e planilhas simples do Google', True),
    10: ('Montar formulários ou sistemas que organizam tudo sozinhos (Google Forms, Notion, Zapier)', False),
    11: ('Criar posts, stories ou vídeos para o Instagram ou o TikTok toda semana', True),
    12: ('Usar o WhatsApp Business: catálogo de produtos, mensagens automáticas, etiquetas', True),
    13: ('Vender pela internet em sites como Shopee, Mercado Livre ou Enjoei', False),
    14: ('Criar anúncios pagos no Instagram ou no Facebook', False),
    15: ('Cadastrar um negócio no Google para aparecer no mapa e na busca', True),
    16: ('Usar sites de venda de cursos, como Hotmart ou Kiwify', True),
    17: ('Criar e conduzir reuniões no Zoom ou no Google Meet', True),
    18: ('LinkedIn', False),
    19: ('Falar outro idioma a ponto de conversar sem travar', False),
    20: ('Já ensinei alguém a fazer algo que sei muito bem (matéria da escola, música, receita, artesanato)', False),
    21: ('Combinar roupas e cores', False),
    22: ('Artesanato: crochê, bordado, bijuteria', False),
    23: ('Costura', False),
    24: ('Pequenos consertos e montagem de móveis', False),
    25: ('Configurar celular e computador, passar fotos e arquivos de um para outro e resolver travamentos', False),
    26: ('Emitir passagens com milhas', False),
    27: ('Já anunciei ou cuidei de um imóvel no Airbnb ou em site parecido', False),
}

# Requisitos de cada renda na pergunta 4: lista de grupos; todos os grupos precisam ser
# atendidos, e dentro de um grupo basta uma alternativa. Renda fora daqui não exige ferramenta.
REQUISITOS_Q4 = {
    **{r: [[1]] for r in ('RE010', 'RE021', 'RE024', 'RE025', 'RE029', 'RE030', 'RE031', 'RE084', 'RE087', 'RE090', 'RE092', 'RE072', 'PG001', 'PG013')},
    **{r: [[2]] for r in ('RE032', 'RE067', 'RE088', 'PG017', 'PG019')},
    'RE028': [[3]], 'RE089': [[3]], 'PG022': [[4]], 'RE071': [[5]],
    **{r: [[6]] for r in ('RE009', 'PG018', 'PG024', 'PG025')},
    'RE012': [[6], [7]], 'RE078': [[6], [7]], 'RE079': [[6], [7]],
    **{r: [[8]] for r in ('RE004', 'RE006', 'RE068', 'PG021')},
    **{r: [[9]] for r in ('RE096', 'RE108', 'RE109', 'PG002')},
    'RE011': [[10]], 'RE057': [[10]],
    'PG003': [[11]], 'PG008': [[11]], 'RE086': [[11]],
    'RE056': [[12]], 'RE101': [[12]], 'PG015': [[12]],
    'RE069': [[13]], 'RE098': [[13]], 'RE097': [[13, 11]], 'PG011': [[22], [11, 13]],
    'PG020': [[14]], 'RE077': [[15]], 'PG006': [[16]], 'RE107': [[17]], 'PG023': [[18]],
    'RE083': [[19], [6]], 'PG027': [[19]],
    'RE062': [[20]], 'RE064': [[20], [2]], 'RE065': [[20], [1, 6]], 'PG026': [[1], [20]],
    'PG010': [[21]], 'RE104': [[23]], 'RE099': [[24]], 'RE100': [[24]],
    'RE039': [[25]], 'RE091': [[25]], 'RE075': [[25]], 'PG014': [[26]], 'PG009': [[27]],
}

# Rendas que só funcionam com o mesmo horário reservado todos os dias (pergunta 7).
HORARIO_FIXO = {'RE101', 'PG002', 'PG006', 'PG012', 'PG015'}


# Limites do serviço das rendas do gratuito que não tinham o campo preenchido (escritos em 27/11/2026).
LIMITES = {
    'RE004': 'Planilhas simples, sem sistemas complexos; testar os cálculos antes de entregar.',
    'RE006': 'Planilha de controle, sem orientação contábil, fiscal ou de investimentos.',
    'RE009': 'Sem vender passagens ou hospedagem; checar horários e preços em fontes atualizadas.',
    'RE010': 'Produto para organização pessoal, sem promessa de resultado.',
    'RE012': 'Revisão de gramática e clareza, sem reescrever o conteúdo nem fazer trabalho acadêmico por outra pessoa.',
    'RE021': 'Formatação e visual; o conteúdo é do cliente.',
    'RE024': 'Só imagens e fontes com permissão de uso; sem personagens com direitos autorais.',
    'RE025': 'Logo simples, sem registro de marca nem manual de identidade completo.',
    'RE028': 'Tratamento de fotos enviadas pelo cliente, sem alterar o produto de forma enganosa.',
    'RE029': 'Imagens com permissão de uso; sem prometer visualizações.',
    'RE030': 'Informações sempre verdadeiras; sem prometer emprego.',
    'RE031': 'Preços e itens fornecidos pelo cliente; o cliente confere antes de publicar.',
    'RE032': 'Músicas e imagens com licença; número de ajustes combinado.',
    'RE039': 'Nunca pedir senhas ou códigos; o cliente executa as ações sensíveis; sem conserto de hardware.',
    'RE056': 'Nunca pedir senhas ou códigos de verificação; configuração feita junto com o cliente.',
    'RE062': 'Só conteúdos que você domina; sem prometer aprovação.',
    'RE067': 'Só produtos que você usaria; seguir as regras da marca e da plataforma sobre publicidade.',
    'RE068': 'Correção de fórmulas e estrutura, sem decisões financeiras pelo cliente.',
    'RE069': 'Informações e fotos fornecidas pelo cliente; sem acesso à conta além do necessário.',
    'RE075': 'Sem conserto de placas e peças; nunca pedir senhas; backup antes de mexer.',
    'RE077': 'Informações verdadeiras do negócio; sem comprar avaliações.',
    'RE078': 'Formatação nas normas, sem escrever o conteúdo do trabalho.',
    'RE079': 'Correção e comentários, sem escrever a redação pelo aluno.',
    'RE082': 'Sigilo sobre documentos e fotos; devolver os originais em ordem.',
    'RE083': 'Só idiomas que você domina; sem tradução juramentada.',
    'RE084': 'Diagramação; o conteúdo e os direitos do texto são do cliente.',
    'RE087': 'Só imagens e fontes com permissão de uso; sem personagens com direitos autorais.',
    'RE088': 'Fotos e músicas com permissão de uso; número de ajustes combinado.',
    'RE089': 'Melhoria digital da foto, sem garantir resultado em fotos muito danificadas.',
    'RE090': 'Fotos fornecidas pelo cliente; álbum digital, sem impressão.',
    'RE091': 'Nunca pedir senhas; o cliente digita códigos e senhas; backup antes de transferir.',
    'RE092': 'Só imagens e fontes com permissão de uso; sem personagens com direitos autorais.',
    'RE093': 'Organização de espaço, sem descartar nada sem autorização do cliente.',
    'RE094': 'Planejamento e organização; o transporte fica com empresa contratada pelo cliente.',
    'RE095': 'Função e horário combinados por escrito; sem assumir segurança do evento.',
}

# --------------------------------------------------------------- montagem
def main():
    gratuito = {r['opportunity_id']: r for r in ler('revisao', 'e1v3', 'dados_v3', 'rendas_extras_acessiveis.json')}
    pago = {r['opportunity_id']: r for r in ler('revisao', 'e1v3', 'dados_v3', 'rendas_movidas_para_o_pago.json')}
    ativas = {s['skill_id'] for s in ler('src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'profile_skills.json') if s['status'] == 'active'}
    ativas |= {s['combined_skill_id'] for s in ler('src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'combined_skills.json') if s['status'] == 'active'}

    lib = []
    for rid, filtros in {**FILTROS_GRATUITO, **FILTROS_PAGO_EXISTENTE}.items():
        base = gratuito.get(rid) or pago[rid]
        lib.append(dict(opportunity_id=rid, origem='gratuito' if rid in gratuito else 'reservada_pago',
                        title=base['title'], delivery=base['delivery'], buyer=base['buyer'],
                        typical_request=base['typical_request'], purchase_reason=base['purchase_reason'],
                        channels=base['channels'], public_condition=base['public_condition'],
                        scope_limit=base['scope_limit'] or LIMITES[rid], opportunity_family=base['opportunity_family'],
                        anchor_skill_ids=base['anchor_skill_ids'], support_skill_ids=base['support_skill_ids'],
                        demand_evidence=base['demand_evidence'], **filtros))
    for rid, r in DOC11A.items():
        lib.append(dict(opportunity_id=rid, origem='doc_11A', title=r['title'], delivery=r['delivery'], buyer=r['buyer'],
                        typical_request=r['typical_request'], purchase_reason=r['purchase_reason'], channels=r['channels'],
                        public_condition=r['public_condition'], scope_limit=r['scope_limit'], opportunity_family=r['family'],
                        anchor_skill_ids=r['anchors'], support_skill_ids=r['supports'],
                        demand_evidence=EVID_11A[rid], **r['filtros']))
    for rid, r in NOVAS.items():
        lib.append(dict(opportunity_id=rid, origem='nova_pago', title=r['title'], delivery=r['delivery'], buyer=r['buyer'],
                        typical_request=r['typical_request'], purchase_reason=r['purchase_reason'], channels=r['channels'],
                        public_condition=r['public_condition'], scope_limit=r['scope_limit'], opportunity_family=r['family'],
                        anchor_skill_ids=r['anchors'], support_skill_ids=r['supports'], demand_evidence=r['evidence'],
                        **r['filtros']))

    for r in lib:
        r['requisitos_q4'] = REQUISITOS_Q4.get(r['opportunity_id'], [])
        r['horario_fixo'] = r['opportunity_id'] in HORARIO_FIXO

    # ---------------- validação
    erros, avisos = [], []
    for rid, grupos in REQUISITOS_Q4.items():
        if rid not in {r['opportunity_id'] for r in lib}: erros.append(f'requisito para renda inexistente: {rid}')
        if any(o not in Q4 for g in grupos for o in g): erros.append(f'{rid}: alternativa da pergunta 4 inexistente')
    for o in Q4:
        if not any(o in g for gs in REQUISITOS_Q4.values() for g in gs): erros.append(f'alternativa {o} da pergunta 4 não libera nenhuma renda')
    ids = [r['opportunity_id'] for r in lib]
    if len(ids) != len(set(ids)):
        erros.append('IDs repetidos')
    for r in lib:
        rid = r['opportunity_id']
        for s in r['anchor_skill_ids'] + r['support_skill_ids']:
            if s not in ativas:
                erros.append(f'{rid}: habilidade {s} inexistente ou legada')
        if not r['anchor_skill_ids']:
            erros.append(f'{rid}: sem âncora')
        if r['aparelho'] not in APARELHO: erros.append(f'{rid}: aparelho')
        if r['horas_semana'] not in HORAS: erros.append(f'{rid}: horas')
        if r['video_audio'] not in VIDEO: erros.append(f'{rid}: vídeo')
        if r['conversar_clientes'] not in SIM_POUCO: erros.append(f'{rid}: clientes')
        if r['prospectar'] not in SIM_POUCO + ('não',): erros.append(f'{rid}: prospectar')
        if not r['formato'] or any(f not in FORMATO for f in r['formato']): erros.append(f'{rid}: formato')
        if r['investimento'] not in INVEST: erros.append(f'{rid}: investimento')
        if r['modalidade'] not in MODALIDADE: erros.append(f'{rid}: modalidade')
        if not r['opcoes_diagnostico'] or any(o not in OPCOES for o in r['opcoes_diagnostico']): erros.append(f'{rid}: opções')
        if not r['scope_limit']:
            erros.append(f'{rid}: sem limite do serviço')
        if not r['public_condition'].startswith('Essa possibilidade faz mais sentido se você'):
            erros.append(f'{rid}: condição pública fora do padrão')
        ev = r['demand_evidence']
        if not (ev['demanda'] or ev['contratacao'] or ev['lacuna']):
            erros.append(f'{rid}: sem evidência nem lacuna')
        if not ev['contratacao']:
            avisos.append(f'{rid} {r["title"]}: sem evidência de contratação')

    online = [r for r in lib if r['modalidade'] == 'online']
    cel = [r for r in online if r['aparelho'] == 'celular']
    por_opcao = defaultdict(list)
    for r in online:
        for o in r['opcoes_diagnostico']:
            por_opcao[o].append(r['opportunity_id'])
    for o in OPCOES:
        if len(por_opcao[o]) < 3:
            erros.append(f'opção {o} leva a só {len(por_opcao[o])} rendas online')

    json.dump(lib, open(os.path.join(AQUI, 'biblioteca_pago.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump([dict(atividade=a, motivo=m, fontes=f) for a, m, f in DESCARTADAS],
              open(os.path.join(AQUI, 'descartadas_pago.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    linhas = [
        f'Total: {len(lib)} rendas',
        f'Online: {len(online)} (só celular: {len(cel)}; computador: {len(online) - len(cel)})',
        f'Presencial (bônus): {len(lib) - len(online)}',
        f'Por origem: {dict(Counter(r["origem"] for r in lib))}',
        f'Por remuneração: {dict(Counter(r["remuneracao"] for r in lib))}',
        f'Famílias online: {dict(Counter(r["opportunity_family"] for r in online))}',
        'Rendas online por opção do diagnóstico:',
        *[f'  {o:2d} {OPCOES[o][:60]:60s} {len(por_opcao[o])}' for o in OPCOES],
        f'Sem evidência de contratação: {len(avisos)}',
        *[f'  - {a}' for a in avisos],
        'ERROS: ' + ('nenhum' if not erros else '; '.join(erros)),
    ]
    open(os.path.join(AQUI, 'validacao.txt'), 'w', encoding='utf-8').write('\n'.join(linhas) + '\n')
    print('\n'.join(linhas))
    if erros:
        sys.exit(1)


if __name__ == '__main__':
    main()
