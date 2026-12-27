FICHAS = {}

NA = "Não se aplica"

def F(**k):
    assert k["id"] not in FICHAS, k["id"]
    m = k["modelo"]
    k.setdefault("conf", None)
    k.setdefault("nova", False)
    k.setdefault("escrever", False)
    k.setdefault("obs", "")
    k.setdefault("exemplo_ficha", False)
    k.setdefault("principal", True)
    if m in ("comissao", "plataforma"):
        for c in ("menor", "prazo", "manda", "ajustes"):
            k.setdefault(c, NA)
    if m == "produto_digital":
        k.setdefault("menor", "Não se aplica: produto pronto tem preço único")
        for c in ("prazo", "manda", "ajustes"):
            k.setdefault(c, NA)
    FICHAS[k["id"]] = k
    return k

# Par, profissão, caminho (ids na ordem, com papel), só celular e força da aba
PROFISSOES = [
 ("Estrategista + Criador", "Identidade e posicionamento para pequenos negócios", "Sim", "Forte",
   [("RE025","porta de entrada"),("HM01",""),("PG013",""),("RE031",""),("HM02",""),("HM03","produto")]),
 ("Estrategista + Comunicador", "Posicionamento profissional", "Dá", "Forte",
   [("PG023","porta de entrada"),("HM02",""),("PG025",""),("HM03","produto")]),
 ("Estrategista + Realizador", "Organização e controle para pequenos negócios", "Não", "Média",
   [("RE004","porta de entrada"),("PG021",""),("HM04","produto")]),
 ("Estrategista + Pioneiro", "Viagens planejadas online", "Sim", "Média",
   [("HM05","porta de entrada (produto)"),("RE009",""),("HM06","")]),
 ("Estrategista + Solucionador", "Presença digital de negócios locais", "Sim", "Forte",
   [("RE056","porta de entrada"),("RE077",""),("HM07",""),("HM08","")]),
 ("Estrategista + Comandante", "Gestão de programas de afiliados e indicação", "Dá", "Média",
   [("HM09","porta de entrada"),("HM10",""),("HM11","")]),
 ("Criador + Comunicador", "Conteúdo para pequenos negócios", "Sim", "Forte",
   [("RE032","porta de entrada"),("PG008",""),("PG001",""),("HM12","renda a mais"),("PG026","produto")]),
 ("Criador + Realizador", "Materiais e fotos para lojas online", "Sim", "Forte",
   [("RE028","porta de entrada"),("RE031",""),("HM13","")]),
 ("Criador + Pioneiro", "Conteúdo com IA para marcas", "Sim", "Forte",
   [("HM14","porta de entrada"),("HM15",""),("HM16","comissão")]),
 ("Criador + Solucionador", "Páginas digitais para profissionais", "Não", "Média",
   [("HM17","porta de entrada"),("RE071",""),("HM07","")]),
 ("Criador + Comandante", "Campanhas com criadoras para marcas", "Sim", "Forte",
   [("HM18","porta de entrada"),("HM19",""),("HM09","")]),
 ("Realizador + Comunicador", "Atendimento e pós-venda para lojas online", "Sim", "Forte",
   [("HM20","porta de entrada"),("RE101",""),("PG015","")]),
 ("Realizador + Pioneiro", "Operação de lojas online", "Dá", "Forte",
   [("RE069","porta de entrada"),("HM21",""),("RE098",""),("HM22",""),("HM23","renda a mais")]),
 ("Realizador + Solucionador", "Memórias de família digitais", "Sim", "Média",
   [("RE089","porta de entrada"),("RE090",""),("RE088",""),("HM24","complemento, nunca principal")]),
 ("Realizador + Comandante", "Assistente virtual para autônomos", "Sim", "Média",
   [("PG002","porta de entrada"),("RE096",""),("HM10","")]),
 ("Comunicador + Pioneiro", "Criadora de UGC e afiliada, ou professora de IA", "Sim (ramo 1), Dá (ramo 2)", "Forte",
   [("RE067","ramo 1, porta de entrada"),("RE086","ramo 1, comissão"),("HM16","ramo 1, comissão"),("HM26","ramo 2"),("HM25","alternativa extra, nunca principal")]),
 ("Comunicador + Solucionador", "Suporte e reputação online", "Dá", "Média",
   [("RE039","porta de entrada"),("HM27",""),("HM28","")]),
 ("Comunicador + Comandante", "Vendas pelo WhatsApp", "Sim", "Forte",
   [("HM29","porta de entrada"),("PG012","comissão"),("PG015",""),("PG004",""),("HM30","renda a mais")]),
 ("Pioneiro + Solucionador", "IA e ferramentas para pequenos negócios", "Não", "Forte",
   [("HM31","porta de entrada"),("RE057",""),("HM32",""),("PG020","só para quem já estudou")]),
 ("Pioneiro + Comandante", "Afiliados e mobilização", "Sim", "Forte",
   [("HM09","porta de entrada paga"),("HM11",""),("RE086","renda paralela"),("HM16","renda paralela")]),
 ("Solucionador + Comandante", "Reputação e reclamações de lojas online, com equipe", "Sim", "Média",
   [("HM28","porta de entrada"),("HM33","")]),
]

# Plano de 30 dias das rendas de plataforma (teste de sites, treinamento de IA):
# sem mensagens e sem prospecção. Cada tarefa: (texto, tempo, pronto quando).
MODELO_PLATAFORMA = {
 "nome": "Plataforma (tarefas pagas por uma plataforma)",
 "etapas": [
  ["Preparar", "1–5", [
   ("Entenda exatamente como e quando cada plataforma paga, e desconfie de quem pede pagamento para você começar.", "30 min", "você souber a forma e o prazo de pagamento de cada plataforma."),
   ("Escolha por onde começar: {comecar}.", "20 min", "você tiver 2 ou 3 plataformas escolhidas."),
   ("Defina o que você não faz: {limite}", "5 min", "a lista estiver anotada."),
   ("Aprenda o básico de {ferramenta}. Reserve de 1 a 2 horas: leia o tutorial de cada plataforma.", "1 a 2 horas", "você souber como uma tarefa é feita e aprovada."),
  ]],
  ["Montar o perfil", "6–10", [
   ("Crie a conta em cada plataforma com os seus dados verdadeiros e complete o perfil.", "1 hora", "os perfis estiverem 100% preenchidos."),
   ("Configure como vai receber (conta no seu nome) e anote a data prevista de cada pagamento.", "20 min", "as datas estiverem anotadas."),
   ("Escolha um horário fixo do dia para olhar se há tarefas novas.", "10 min", "o horário estiver na sua agenda."),
  ]],
  ["Provar que sabe", "11–15", [
   ("Faça {amostras}.", "1 a 2 horas", "os testes de prática estiverem concluídos."),
   ("Faça os testes de qualificação que aparecerem, com calma e seguindo as regras de cada plataforma.", "varia", "você tiver feito todos os testes disponíveis."),
  ]],
  ["Fazer as primeiras tarefas", "16–23", [
   ("Todo dia, no horário escolhido, confira as tarefas disponíveis e faça as que aparecerem.", "30 min a 1 hora por dia", "o contador mostrar as tarefas feitas na semana."),
   ("Anote cada tarefa feita, aprovada e recusada, e o motivo da recusa.", "10 min por dia", "a planilha estiver em dia."),
   ("Dia 23: se nenhuma tarefa apareceu até hoje, isso não quer dizer que você não serve para esse trabalho. Cadastre-se em mais uma plataforma e refaça os testes de qualificação que ficaram pendentes.", "1 hora", "você tiver feito o cadastro novo ou confirmado que já há tarefas chegando."),
  ]],
  ["Primeira validação", "24–30", [
   ("Confira se o primeiro pagamento caiu na data anotada na etapa 2.", "10 min", "cada data estiver conferida."),
   ("Calcule quantas horas você trabalhou no mês.", "10 min", "o total de horas estiver anotado."),
  ]],
 ],
 "contador": "tarefas feitas e tarefas aprovadas",
 "dia_30": ["Apareceram tarefas?", "Quanto tempo levou cada tarefa?", "Você gostou de fazer?", "O pagamento caiu na data?"],
}
