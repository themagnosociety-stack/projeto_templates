"""Entrevista nova do Mapa pago (T13) e as ligações de cada renda com as respostas.

As perguntas e alternativas são as aprovadas no Plano HM (T13, 22 e 23/12/2026).
"""

ABERTURA = ("Antes de começar: responda pensando em como você é hoje, e não em como gostaria de ser. "
            "Não existe resposta certa ou errada. Quanto mais sincera você for, mais certeiro fica o seu Mapa. "
            "Leva cerca de 8 minutos.")

SITUACAO = [
    ["A", "Uma renda extra, sem largar o que faço hoje"],
    ["B", "Começar algo meu que possa virar um negócio"],
    ["C", "Já tenho um trabalho ou negócio e quero ganhar mais com ele"],
]

# Parte 1: uma pergunta por área, até 6 opções cada.
AREAS = [
    ["criar", "Criar e deixar bonito", [
        ["canva", "Artes no Canva"], ["fotos", "Editar fotos"], ["videos", "Editar vídeos"],
        ["personalizado", "Criar algo personalizado (convite, tema de festa)"],
        ["apresentacoes", "Deixar apresentações bonitas"], ["pagina", "Montar uma página simples"]]],
    ["escrever", "Escrever", [
        ["textos", "Textos sem erros de português"], ["persuasao", "Mensagens que convencem e vendem"],
        ["revisar", "Revisar textos de outras pessoas"], ["abnt", "Normas da ABNT"],
        ["legendas", "Legendas para redes sociais"], ["idioma", "Entender e escrever em inglês ou outro idioma"]]],
    ["falar", "Falar e ensinar", [
        ["explicar", "Explicar de um jeito fácil"], ["video", "Aparecer em vídeo"],
        ["audio", "Gravar áudio com a minha voz"], ["chamada", "Conversar por chamada de vídeo"],
        ["atender", "Atender por mensagem com paciência"], ["ensinar", "Ensinar uma matéria ou idioma"]]],
    ["organizar", "Organizar e controlar", [
        ["organizar", "Organizar informações e arquivos"], ["planilhas", "Planilhas com contas"],
        ["contas", "Controlar gastos e contas"], ["planejar", "Planejar do começo ao fim (viagem, festa)"],
        ["prazos", "Colocar tarefas e prazos em dia"], ["repetitivo", "Trabalho repetitivo com capricho"]]],
    ["pessoas", "Pessoas e vendas", [
        ["vender", "Vender e a pessoa comprar"], ["negociar", "Negociar preço e prazo"],
        ["combinar", "Combinar quem faz o quê"], ["grupo", "Cuidar de grupo de WhatsApp"],
        ["oferecer", "Oferecer meu trabalho para quem não conheço"], ["reclamacoes", "Responder reclamações com calma"]]],
    ["tecnologia", "Tecnologia", [
        ["problemas", "Resolver problemas de celular e computador"], ["descobrir", "Descobrir por que algo deu errado"],
        ["whatsapp_business", "Configurar WhatsApp Business"], ["google", "Cadastrar negócio no Google"],
        ["automatizar", "Automatizar tarefas (formulários, planilhas automáticas)"], ["dominio", "Configurar e-mail ou domínio"]]],
    ["internet", "Vender pela internet", [
        ["marketplace", "Vender na Shopee ou no Mercado Livre"], ["pedidos", "Cuidar de pedidos e envios"],
        ["ifood", "Cardápio ou loja no iFood"], ["anuncios", "Criar anúncios pagos"],
        ["afiliada", "Ser afiliada"], ["achados", "Garimpar achados e ofertas"]]],
    ["ia", "IA e novidades", [
        ["ia_trabalho", "Usar ChatGPT ou outra IA no trabalho"], ["ia_imagem", "Criar imagens ou vídeos com IA"],
        ["ferramentas", "Testar ferramentas novas sozinha"], ["aprender", "Aprender coisas novas pela internet"]]],
]

EXPERIENCIA = [
    ["comercio", "Comércio ou loja"], ["atendimento", "Atendimento, recepção ou telemarketing"],
    ["escritorio", "Escritório ou administrativo"], ["escola", "Escola ou aulas"],
    ["salao_saude", "Salão, estética ou saúde"], ["alimentacao", "Restaurante, lanchonete ou confeitaria"],
    ["nunca", "Nunca trabalhei fora"],
]
FORMACAO = [["sim", "Sim"], ["nao", "Não"]]
AJUDAR = [["sim", "Sim, gostaria"], ["nao", "Agora não"]]
TEMAS = [
    ["comida", "Comida e confeitaria"], ["beleza", "Beleza e estética"], ["moda", "Moda"],
    ["festas", "Festas e eventos"], ["educacao", "Educação e estudos"], ["saude", "Saúde e bem-estar"],
    ["tecnologia", "Tecnologia"], ["viagens", "Viagens"], ["familia", "Maternidade e família"],
    ["negocios", "Negócios e vendas"],
]
REDE = [
    ["negocios", "Donos de pequenos negócios"], ["liberais", "Profissionais liberais"],
    ["estudantes", "Estudantes"], ["familias", "Famílias e amigos"], ["criadores", "Criadores de conteúdo"],
    ["lojas", "Lojas online"], ["nao_sei", "Ainda não sei"],
]
# V3 (27/12/2026): o valor mais alto vai até R$ 1.500, para ninguém marcar o maior número por ser o maior.
OBJETIVO = [["ate300", "Até R$ 300"], ["300a700", "R$ 300 a R$ 700"], ["700a1000", "R$ 700 a R$ 1.000"], ["1000a1500", "R$ 1.000 a R$ 1.500"]]
HORAS = [["até 5", "Até 5 horas"], ["5 a 10", "De 5 a 10 horas"], ["10 a 20", "De 10 a 20 horas"], ["mais de 20", "Mais de 20 horas"]]
HORARIO_FIXO = [[True, "Sim, consigo cumprir um horário fixo"], [False, "Não, preciso de horários livres"]]
INVESTIMENTO = [["nenhum", "Nada por enquanto"], ["até 100", "Até R$ 100"], ["até 500", "Até R$ 500"]]
APARELHO = [["celular", "Só celular"], ["celular_computador", "Celular e computador meu"], ["computador_as_vezes", "Computador às vezes, emprestado ou do trabalho"]]
A_VONTADE = [["video", "Aparecer em vídeo"], ["audio", "Gravar áudio"], ["chamada", "Chamada de vídeo"],
             ["ir_cliente", "Ir até o cliente de vez em quando"], ["oferecer", "Oferecer para quem não conhece"]]
FORMATO = [["avulso", "Um trabalho de cada vez"], ["mensal", "Clientes fixos todo mês"], ["produto", "Algo pronto para vender várias vezes"]]

# ------------------------------------------------------------------ ligações de cada renda
# hab: opções da Parte 1 que a renda usa · exp: experiência que ajuda · rede: para quem oferecer primeiro
# tema: assuntos que combinam · pede: o que a pessoa precisa aceitar fazer (a_vontade)
# trava: escrita | idioma | ia | anuncios_dinheiro
L = {}
def R(i, hab, exp=(), rede=(), tema=(), pede=(), trava=()):
    L[i] = dict(hab=list(hab), exp=list(exp), rede=list(rede), tema=list(tema), pede=list(pede), trava=list(trava))

R("RE025", ["canva", "personalizado"], rede=["negocios", "familias"], tema=["negocios", "comida", "beleza", "moda"])
R("HM01", ["canva", "personalizado", "planejar"], rede=["negocios"], tema=["negocios", "beleza", "moda", "comida"])
R("PG013", ["canva", "legendas", "organizar"], rede=["negocios", "liberais"], tema=["negocios", "beleza", "moda"])
R("RE031", ["canva", "organizar"], exp=["alimentacao", "comercio"], rede=["negocios"], tema=["comida", "beleza"])
R("HM02", ["explicar", "planejar", "persuasao", "chamada"], exp=["comercio"], rede=["negocios", "liberais"], tema=["negocios"], pede=["chamada"])
R("HM03", ["textos", "canva", "explicar"], rede=["liberais", "negocios"], tema=["negocios", "beleza", "saude"], trava=["escrita"])
R("PG023", ["textos", "persuasao", "revisar"], exp=["escritorio"], rede=["liberais", "estudantes"], tema=["negocios"], trava=["escrita"])
R("PG025", ["textos", "revisar"], rede=["negocios", "liberais"], tema=["negocios", "saude", "beleza", "tecnologia"], trava=["escrita"])
R("RE004", ["planilhas", "organizar", "contas", "prazos"], exp=["escritorio", "comercio"], rede=["negocios"], tema=["negocios"])
R("PG021", ["contas", "planilhas", "organizar", "prazos"], exp=["escritorio"], rede=["negocios", "liberais", "familias"], tema=["negocios"])
R("HM04", ["organizar", "prazos", "planilhas"], exp=["escritorio"], rede=["liberais", "estudantes"], tema=["negocios", "educacao"])
R("HM05", ["planejar", "organizar", "canva"], rede=["familias"], tema=["viagens"])
R("RE009", ["planejar", "organizar"], rede=["familias"], tema=["viagens", "familia"])
R("HM06", ["planejar", "combinar", "contas"], rede=["familias"], tema=["viagens", "festas"])
R("RE056", ["whatsapp_business", "atender", "organizar"], exp=["comercio", "atendimento", "salao_saude"], rede=["negocios", "liberais"], tema=["negocios"])
R("RE077", ["google", "organizar"], exp=["comercio", "salao_saude", "alimentacao"], rede=["negocios", "liberais"], tema=["negocios"])
R("HM07", ["dominio", "problemas", "descobrir"], exp=["escritorio"], rede=["liberais", "negocios"], tema=["tecnologia", "negocios"])
R("HM08", ["google", "atender", "reclamacoes"], exp=["atendimento", "comercio"], rede=["negocios"], tema=["negocios"])
R("HM09", ["combinar", "negociar", "canva", "grupo"], exp=["comercio"], rede=["negocios", "lojas"], tema=["negocios"])
R("HM10", ["combinar", "organizar", "negociar"], exp=["escritorio"], rede=["negocios", "criadores"], tema=["negocios"])
R("HM11", ["combinar", "planilhas", "vender", "grupo"], rede=["lojas", "criadores"], tema=["negocios"])
R("RE032", ["videos"], rede=["negocios", "liberais", "criadores"], tema=["negocios", "beleza", "comida"])
R("PG008", ["persuasao", "textos", "explicar"], rede=["negocios", "liberais", "criadores"], tema=["negocios"], trava=["escrita"])
R("PG001", ["canva", "legendas", "planejar"], rede=["negocios"], tema=["negocios", "comida", "beleza", "moda"])
R("HM12", ["videos", "legendas"], rede=["criadores", "liberais"], tema=["educacao", "negocios"])
R("PG026", ["ensinar", "canva", "explicar"], exp=["escola"], rede=["familias", "estudantes"], tema=["educacao", "familia"])
R("RE028", ["fotos"], exp=["comercio"], rede=["lojas", "negocios"], tema=["moda", "beleza"])
R("HM13", ["canva", "personalizado"], rede=["negocios", "familias"], tema=["comida", "beleza"])
R("HM14", ["ia_imagem", "fotos"], rede=["lojas", "negocios"], tema=["moda", "beleza", "tecnologia"])
R("HM15", ["ia_imagem", "videos"], rede=["lojas", "negocios"], tema=["moda", "beleza", "tecnologia"])
R("HM16", ["afiliada", "achados", "videos", "video"], rede=["familias"], tema=["beleza", "moda", "familia", "tecnologia"], pede=["video"])
R("HM17", ["pagina", "canva"], rede=["liberais"], tema=["negocios", "beleza", "saude"])
R("RE071", ["pagina", "textos", "canva"], rede=["liberais", "negocios"], tema=["negocios", "saude"])
R("HM18", ["combinar", "negociar", "prazos", "videos"], rede=["lojas", "criadores"], tema=["beleza", "moda"])
R("HM19", ["combinar", "negociar", "planejar"], rede=["lojas", "negocios", "criadores"], tema=["moda", "beleza", "comida"])
R("HM20", ["atender", "pedidos", "organizar"], exp=["atendimento", "comercio"], rede=["lojas"], tema=["moda", "beleza"])
R("RE101", ["atender", "vender", "pedidos"], exp=["atendimento", "comercio"], rede=["lojas", "negocios"], tema=["moda", "beleza", "negocios"])
R("PG015", ["vender", "persuasao", "atender"], exp=["atendimento", "comercio"], rede=["lojas"], tema=["negocios"])
R("RE069", ["marketplace", "repetitivo", "organizar"], exp=["comercio", "escritorio"], rede=["lojas"], tema=["moda", "negocios"])
R("HM21", ["marketplace", "pedidos", "ferramentas"], exp=["comercio"], rede=["lojas", "negocios"], tema=["moda", "negocios"])
R("RE098", ["marketplace", "textos", "fotos"], exp=["comercio"], rede=["lojas"], tema=["moda", "negocios"])
R("HM22", ["marketplace", "pedidos", "prazos", "atender"], exp=["comercio", "atendimento"], rede=["lojas"], tema=["moda", "negocios"])
R("HM23", ["ifood", "organizar", "canva"], exp=["alimentacao"], rede=["negocios"], tema=["comida"])
R("HM24", ["fotos", "organizar", "repetitivo"], rede=["familias"], tema=["familia"], pede=["ir_cliente"])
R("RE089", ["fotos"], rede=["familias"], tema=["familia"])
R("RE090", ["fotos", "canva", "organizar"], rede=["familias"], tema=["familia", "festas"])
R("RE088", ["videos", "personalizado"], rede=["familias"], tema=["festas", "familia"])
R("PG002", ["atender", "prazos", "organizar"], exp=["atendimento", "salao_saude"], rede=["liberais"], tema=["beleza", "saude"])
R("RE096", ["organizar", "prazos", "planilhas", "atender"], exp=["escritorio", "atendimento"], rede=["liberais", "negocios"], tema=["negocios"])
R("HM25", ["idioma", "ferramentas", "explicar"], tema=["tecnologia"], trava=["idioma"])
R("RE067", ["video", "videos"], rede=["lojas", "negocios"], tema=["beleza", "moda", "comida", "familia"], pede=["video"])
R("RE086", ["achados", "afiliada", "grupo"], rede=["familias"], tema=["familia", "beleza", "moda"])
R("HM26", ["ia_trabalho", "ensinar", "explicar", "chamada"], exp=["escola"], rede=["liberais", "negocios"], tema=["tecnologia", "educacao"], pede=["chamada"], trava=["ia"])
R("RE039", ["problemas", "descobrir", "explicar", "chamada"], rede=["familias", "negocios"], tema=["tecnologia"], pede=["chamada"])
R("HM27", ["descobrir", "legendas", "explicar"], rede=["negocios", "liberais"], tema=["negocios"])
R("HM28", ["reclamacoes", "atender", "textos"], exp=["atendimento"], rede=["lojas"], tema=["negocios"])
R("HM29", ["persuasao", "vender", "textos"], exp=["comercio", "atendimento"], rede=["negocios", "criadores"], tema=["negocios"])
R("PG012", ["vender", "negociar", "atender"], exp=["comercio", "atendimento"], rede=["negocios", "criadores", "lojas"], tema=["negocios", "beleza", "moda"])
R("PG004", ["grupo", "atender", "combinar"], rede=["negocios", "criadores"], tema=["negocios", "educacao"])
R("HM30", ["negociar", "vender", "combinar"], rede=["criadores"], tema=["negocios", "beleza", "moda"])
R("HM31", ["ferramentas", "automatizar", "problemas"], rede=["negocios", "liberais"], tema=["tecnologia", "negocios"])
R("RE057", ["automatizar", "planilhas", "descobrir"], exp=["escritorio"], rede=["negocios"], tema=["tecnologia", "negocios"])
R("HM32", ["ia_trabalho", "automatizar", "organizar"], rede=["negocios", "liberais"], tema=["tecnologia", "negocios"], trava=["ia"])
R("PG020", ["anuncios", "planilhas"], rede=["negocios"], tema=["negocios"], trava=["anuncios_dinheiro"])
R("HM33", ["reclamacoes", "combinar", "prazos"], exp=["atendimento"], rede=["lojas"], tema=["negocios"])
# segundo plano
R("RE006", ["planilhas", "contas"], rede=["familias", "negocios"], tema=["negocios", "familia"])
R("RE078", ["abnt", "textos"], exp=["escola", "escritorio"], rede=["estudantes"], tema=["educacao"], trava=["escrita"])
R("RE021", ["apresentacoes", "canva"], exp=["escola", "escritorio"], rede=["liberais", "estudantes"], tema=["educacao", "negocios"])
R("RE084", ["canva", "organizar", "apresentacoes"], rede=["liberais", "criadores"], tema=["educacao", "comida"])
R("RE010", ["planejar", "organizar", "canva"], rede=["familias"], tema=["festas"])
R("HM34", ["planejar", "personalizado", "canva"], rede=["familias"], tema=["festas", "familia"])
R("RE024", ["canva", "personalizado"], rede=["familias"], tema=["festas", "familia"])
R("RE087", ["canva", "personalizado"], rede=["familias"], tema=["festas", "familia"])
R("RE092", ["canva", "personalizado"], rede=["familias"], tema=["festas", "familia"])
R("PG017", ["videos"], rede=["criadores", "liberais"], tema=["educacao", "tecnologia", "comida"])
R("RE072", ["canva", "legendas"], rede=["negocios", "liberais"], tema=["negocios", "beleza"])
R("PG024", ["repetitivo", "organizar"], exp=["escritorio"], rede=["familias", "negocios", "estudantes"], tema=["educacao"])
R("HM35", ["idioma", "textos", "ferramentas"], tema=["tecnologia"], trava=["idioma"])
R("RE062", ["ensinar", "explicar", "chamada"], exp=["escola"], rede=["familias", "estudantes"], tema=["educacao"], pede=["chamada"])
R("RE079", ["textos", "revisar", "ensinar"], exp=["escola"], rede=["estudantes", "familias"], tema=["educacao"], trava=["escrita"])
R("HM36", ["prazos", "explicar", "planejar", "chamada"], exp=["escola"], rede=["estudantes", "familias"], tema=["educacao"], pede=["chamada"])
R("RE012", ["revisar", "textos"], exp=["escola", "escritorio"], rede=["estudantes", "liberais"], tema=["educacao"], trava=["escrita"])
R("PG003", ["legendas", "persuasao", "textos"], rede=["negocios"], tema=["negocios", "beleza", "comida"], trava=["escrita"])
R("RE083", ["idioma", "textos"], rede=["negocios", "liberais"], tema=["viagens", "negocios"], trava=["escrita", "idioma"])
R("PG006", ["atender", "explicar", "organizar"], exp=["atendimento", "escola"], rede=["criadores"], tema=["educacao"])
R("HM37", ["textos", "grupo", "combinar"], exp=["escritorio", "atendimento"], rede=["familias"], tema=["familia"])
R("HM38", ["problemas", "descobrir", "marketplace"], exp=["comercio"], rede=["lojas"], tema=["tecnologia", "negocios"])

# Opções da Parte 1 que liberam cada trava.
TRAVAS = {
    "escrita": {"qualquer": ["textos", "persuasao", "revisar", "abnt", "legendas", "idioma"]},
    "idioma": {"qualquer": ["idioma"]},
    "ia": {"qualquer": ["ia_trabalho"]},
    "anuncios_dinheiro": {"qualquer": ["anuncios"], "dinheiro": ["anuncios"]},
}

# Começo possível para quem só tem celular e nenhuma experiência (conclusão 3 do teste de mesa).
COMECO_POSSIVEL = ["RE086", "RE101", "PG002"]
