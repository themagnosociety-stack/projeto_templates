"""Modelos de plano de 30 dias (T16), com tempo e "pronto quando" em cada tarefa.

Cada tarefa: {"t": texto, "tempo": texto, "pronto": critério, "min": minutos (para a soma da semana),
"p": true quando é principal (fica mesmo se a semana estiver cheia)}.
Campos entre chaves são preenchidos por src/pago/planos.mjs com a ficha e as respostas.
"""
from base import MODELO_PLATAFORMA

def T(t, tempo, pronto, minutos, p=True):
    return {"t": t, "tempo": tempo, "pronto": pronto, "min": minutos, "p": p}

PESQUISA = {
    "servico_avulso": T("Veja 10 pessoas que já oferecem este serviço e anote o que você gostou e quanto cobram.", "40 min", "você tiver 10 nomes anotados, com o preço de cada um.", 40),
    "clientes_fixos": T("Veja 10 pessoas que já oferecem este serviço e anote o que entregam por mês e quanto cobram.", "40 min", "você tiver 10 nomes anotados, com o que entregam e o preço.", 40),
    "produto_digital": T("Veja 10 produtos parecidos à venda e anote o formato, o preço e o que os compradores comentam.", "40 min", "você tiver 10 produtos anotados, com o preço de cada um.", 40),
    "ensino_consultoria": T("Veja 10 pessoas que já oferecem isso e anote o formato, a duração e o preço.", "40 min", "você tiver 10 nomes anotados, com o formato e o preço.", 40),
}
COMECAR = T("Escolha por onde começar: {comecar}.", "10 min", "a escolha estiver anotada.", 10)
LIMITE = T("Defina o que você não faz neste teste: {limite}.", "5 min", "a lista estiver anotada.", 5)
TUTORIAL = T("Aprenda o básico de {ferramenta}. Reserve de 2 a 3 horas: assista a um tutorial gratuito e refaça o exemplo do vídeo antes de criar suas amostras.", "2 a 3 horas", "você tiver refeito o exemplo do vídeo.", 120)
PRECO = T("Defina o seu preço. {preco}", "20 min", "você tiver o preço do pacote e o do pacote menor.", 20)

# Etapa 4 (dias 16 a 23), igual para todos os modelos com mensagens (T16, Parte 2).
def CONTATO(produto=False):
    publicar = "Dia 18: publique o produto e uma amostra gratuita em {onde}." if produto else "Dia 18: publique as amostras em {onde}."
    return [
        T("Dias 16 e 17: mande a mensagem pronta para {rodada} pessoas, começando pelas que você já conhece.", "30 a 45 min", "o contador mostrar {rodada} mensagens enviadas.", 40),
        T(publicar, "30 min", "as amostras estiverem publicadas.", 30),
        T("Dias 19 e 20: mande para mais {rodada} pessoas, agora de fora do seu círculo ({publico}).", "30 a 45 min", "o contador mostrar {total} mensagens.", 40),
        T("Dia 21: mande a mensagem 2 para quem não respondeu na rodada 1.", "20 min", "todos sem resposta tiverem recebido a mensagem 2.", 20),
        T("Dia 22: responda todo mundo usando as respostas prontas.", "30 min", "ninguém estiver sem resposta.", 30),
        T("Dia 23: mande a mensagem 2 da rodada 2 e confira a regra do plano B.", "20 min", "você tiver lido a regra do plano B.", 20),
    ]

COMBINADO_AVULSO = ("Salve o combinado: “Combinado: {pacote}. Valor: {seu preço}, metade agora no Pix para reservar e metade na entrega. "
                    "Prazo: {prazo} depois que eu receber as informações. Inclui {ajustes}; pedido extra é orçado à parte. Pode confirmar com um ok?”")

MODELOS = {
 "servico_avulso": {"nome": "Serviço avulso", "etapas": [
   [PESQUISA["servico_avulso"], COMECAR, LIMITE],
   [T("Defina o pacote: {pacote}.", "10 min", "o pacote estiver escrito em uma frase.", 10), PRECO,
    T("Escreva a lista do que o cliente precisa te mandar para você começar: {manda}.", "15 min", "a lista estiver salva para copiar e colar.", 15),
    T(COMBINADO_AVULSO, "10 min", "o combinado estiver salvo para copiar e colar.", 10)],
   [T("Crie {amostras}.", "2 a 4 horas", "as amostras estiverem numa pasta com link que você consegue mandar pelo WhatsApp.", 120),
    T("Junte as amostras num lugar fácil de mostrar: destaque do Instagram, álbum do WhatsApp ou uma pasta com link.", "20 min", "o lugar estiver pronto para mostrar.", 20, False)],
   CONTATO(),
   [T("Faça a primeira entrega. Se ainda não houver venda, faça uma pelo preço de amigo, em troca de um depoimento.", "varia", "o cliente tiver recebido a entrega.", 120),
    T("Anote quanto tempo levou e o que o cliente achou.", "10 min", "o tempo e o comentário estiverem anotados.", 10)],
 ]},
 "clientes_fixos": {"nome": "Clientes fixos por mês", "etapas": [
   [PESQUISA["clientes_fixos"], COMECAR, LIMITE],
   [T("Defina o pacote mensal: {pacote}.", "15 min", "o pacote estiver escrito em uma frase.", 15), PRECO,
    T("Escreva um combinado simples: o que está incluído, o horário de resposta e como você recebe: “O pagamento é mensal e adiantado, todo dia {dia}, no Pix. O primeiro mês começa quando o pagamento cair.”", "20 min", "o combinado estiver salvo para copiar e colar.", 20)],
   [T("Crie {amostras}.", "2 a 3 horas", "as amostras estiverem numa pasta com link.", 120),
    T("Prepare um resumo de uma página explicando o pacote, para mandar a quem se interessar.", "30 min", "o resumo estiver pronto para mandar pelo WhatsApp.", 30, False)],
   CONTATO(),
   [T("Comece com o primeiro cliente, mesmo que seja em teste.", "varia", "você tiver feito a primeira semana de trabalho.", 120),
    T("No fim da primeira semana, pergunte ao cliente o que está bom e o que ajustar.", "15 min", "os ajustes estiverem anotados.", 15),
    T("Anote quantas horas por semana o cliente toma de verdade.", "10 min", "as horas estiverem anotadas.", 10)],
 ]},
 "produto_digital": {"nome": "Produto pronto para vender", "etapas": [
   [PESQUISA["produto_digital"], T("Escolha o tema do primeiro produto: {comecar}.", "10 min", "o tema estiver escolhido.", 10), LIMITE],
   [T("Defina o produto mínimo: {pacote}.", "15 min", "o produto estiver descrito em uma frase.", 15), PRECO,
    T("Escolha como vai receber: se for vender só para conhecidos no começo, Pix e envio do arquivo pelo WhatsApp bastam. Se for vender para quem não conhece você, use uma plataforma de venda de produto digital (como Hotmart ou Kiwify), que recebe o pagamento e entrega o arquivo sozinha. Confira a taxa por venda antes de definir o preço.", "20 min", "você souber como vai receber e entregar.", 20)],
   [T("Crie {amostras}.", "3 a 6 horas", "o produto estiver pronto num arquivo ou link.", 240),
    T("Peça para 3 conhecidos usarem e dizerem o que não ficou claro.", "varia", "você tiver a opinião dos 3.", 30, False)],
   CONTATO(produto=True),
   [T("Registre quantas pessoas viram, perguntaram e compraram.", "15 min", "os três números estiverem anotados.", 15),
    T("Ajuste a descrição ou o preço com o que você ouviu.", "30 min", "a descrição nova estiver publicada.", 30)],
 ]},
 "comissao": {"nome": "Comissão ou afiliado", "etapas": [
   [T("Entenda exatamente como e quando você recebe, e desconfie de quem pede pagamento para você começar.", "30 min", "você souber o prazo de pagamento da comissão.", 30), COMECAR, LIMITE],
   [T("Defina como vai trabalhar: {pacote}.", "10 min", "estiver escrito em uma frase.", 10),
    T("Veja quanto se ganha por venda nas regras do programa ou da empresa e anote.", "20 min", "a comissão estiver anotada.", 20),
    T("Anote a data em que a empresa promete pagar cada comissão, para conferir depois se o valor caiu certo.", "10 min", "as datas estiverem anotadas.", 10),
    T("Combine por escrito as regras de comissão (ou leia as regras do programa) e avise quem compra que o link é de afiliada.", "15 min", "as regras estiverem salvas e o aviso publicado.", 15)],
   [T("Confira se a empresa é confiável: CNPJ ativo (consulta gratuita no site da Receita Federal), reclamações no Reclame Aqui e se ela paga comissão sem cobrar nada para você entrar.", "30 min", "os três itens estiverem conferidos.", 30),
    T("Experimente o produto ou serviço antes de indicar, para falar dele com verdade.", "varia", "você souber dizer do que gostou e para quem ele serve.", 30),
    T("Prepare {amostras}.", "1 a 2 horas", "estiverem salvas para publicar.", 90),
    T("Escreva respostas para as três perguntas mais comuns de quem compra: preço, prazo e troca.", "20 min", "as respostas estiverem salvas para copiar e colar.", 20)],
   CONTATO(),
   [T("Registre quantas pessoas você abordou, quantas responderam e quantas compraram.", "15 min", "os três números estiverem anotados.", 15),
    T("Confira se as comissões caíram nas datas anotadas na etapa 2.", "10 min", "cada data estiver conferida.", 10),
    T("Calcule quantas horas você trabalhou no mês.", "10 min", "o total de horas estiver anotado.", 10)],
 ]},
 "ensino_consultoria": {"nome": "Ensino ou consultoria por videochamada", "etapas": [
   [PESQUISA["ensino_consultoria"], COMECAR, LIMITE],
   [T("Defina o formato: {pacote}.", "10 min", "o formato estiver escrito em uma frase.", 10), PRECO,
    T("Monte um roteiro simples do primeiro encontro.", "30 min", "o roteiro estiver salvo.", 30),
    T(COMBINADO_AVULSO, "10 min", "o combinado estiver salvo para copiar e colar.", 10)],
   [T("Faça {amostras}.", "2 a 3 horas", "os encontros de teste estiverem feitos.", 120),
    T("Peça um depoimento curto para quem participou.", "10 min", "o depoimento estiver salvo.", 10, False)],
   CONTATO(),
   [T("Faça o primeiro atendimento pago.", "1 hora", "o atendimento estiver feito.", 60),
    T("Anote o que funcionou e o que mudaria no roteiro.", "15 min", "as anotações estiverem salvas.", 15)],
 ]},
}

def plataforma():
    etapas = []
    for nome, dias, tarefas in MODELO_PLATAFORMA["etapas"]:
        lst = []
        for t, tempo, pronto in tarefas:
            mins = 30
            if "hora" in tempo: mins = 60
            if "1 a 2 horas" in tempo: mins = 90
            if "por dia" in tempo: mins = 30 * 6
            lst.append(T(t, tempo, pronto, mins))
        etapas.append(lst)
    return {"nome": MODELO_PLATAFORMA["nome"], "etapas": etapas, "nomes_etapas": [[n, d] for n, d, _ in MODELO_PLATAFORMA["etapas"]],
            "contador": MODELO_PLATAFORMA["contador"], "avaliacao": MODELO_PLATAFORMA["dia_30"]}
MODELOS["plataforma"] = plataforma()

ETAPAS = [["Preparar", "1–5"], ["Montar a oferta", "6–10"], ["Provar que sabe", "11–15"], ["Mostrar para o mundo", "16–23"], ["Primeira validação", "24–30"]]
AVALIACAO = ["Alguém se interessou?", "Quanto tempo levou cada entrega (ou cada peça)?", "Você gostou de fazer?", "Pediram de novo ou indicaram você?"]
SAIDAS = ["Continuar, com metas para o próximo mês", "Ajustar (público, pacote ou preço) e repetir", "Trocar por outra renda do seu Mapa"]
AVISO_IA = "A IA faz o rascunho, você faz a entrega. Revise tudo antes de mandar ao cliente, e nunca use a IA para decidir o seu preço."
PLANO_B = ("Se até hoje ninguém respondeu, isso não quer dizer que você não serve para esse trabalho. Quer dizer que a mensagem ainda não chegou nas pessoas certas. "
           "Mude uma coisa só e mande uma nova rodada: outro público (por exemplo, sair dos conhecidos e ir para os negócios do bairro), outro canal ou uma mensagem mais curta.")
SEMANA_CHEIA = "Esta semana está mais cheia. Se não der tempo, faça só as tarefas marcadas como principais."
MEDIDA = "Amostras feitas, ofertas enviadas e respostas recebidas. A primeira venda é o objetivo, não a condição: sem venda, você sai com informação para ajustar."
PRECO_TXT = {
    "faixa_comecando": "Comece perto do menor valor que você encontrou na pesquisa, dentro da faixa de {faixa}.",
    "faixa_ja_faz": "Como você já fez isso por dinheiro, use o que já cobra como base e compare com a faixa de {faixa}.",
    "pesquisa": "Faça a pesquisa da etapa 1 e use o menor valor que encontrar como base, nunca abaixo de R$ 50 por serviço.",
    "comissao": "Aqui você não cobra de ninguém: a loja ou a empresa paga a comissão.",
    "produto_pesquisa": "Faça a pesquisa da etapa 1 e use os preços dos produtos parecidos como base.",
}
CONTA = "Conta de quanto cobrar: {seu preço} × {quantos clientes por mês você quer atender}."
