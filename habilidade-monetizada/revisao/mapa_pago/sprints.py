"""Planos de 30 dias (Sprints) das rendas do Mapa.

Estrutura aprovada em 27/11/2026:
- 5 etapas do Doc 11 §10 (sem calendário de tarefa diária);
- 7 modelos, um por tipo de renda;
- uma ficha curta por renda, que deixa o modelo específico;
- ajuste pelo diagnóstico da pessoa (horas, ferramenta a aprender, conforto para oferecer o trabalho);
- preço: a pessoa pesquisa e decide; o plano dá só a base (começando ou já faz por dinheiro), sem valores da internet;
- sucesso medido pelo que a pessoa controla; a primeira venda é objetivo, não condição.

Uso:
  python3 -I revisao/mapa_pago/sprints.py        valida as 84 fichas e gera exemplos em sprints_exemplos.md
"""
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))

ETAPAS = [
    ('Preparar', '1–5'),
    ('Montar a oferta', '6–10'),
    ('Provar que sabe', '11–15'),
    ('Mostrar para o mundo', '16–23'),
    ('Primeira validação', '24–30'),
]

AVALIACAO = [
    'Alguém se interessou?',
    'Quanto tempo levou cada entrega (ou cada peça)?',
    'Você gostou de fazer?',
    'Pediram de novo ou indicaram você?',
]
SAIDAS = ('Continuar, com metas para o próximo mês', 'Ajustar (público, pacote ou preço) e repetir',
          'Trocar por outra renda do seu Mapa')

# --------------------------------------------------------------- os 7 modelos
# Marcadores: {comecar} {amostras} {pacote} {publico} {mensagem} {onde} {limite} {preco} {qtd_ofertas}
MODELOS = {
    'servico_avulso': dict(nome='Serviço avulso', etapas=[
        ['Veja 10 pessoas que já oferecem este serviço e anote o que você gostou e quanto cobram.',
         'Escolha por onde começar: {comecar}.',
         'Defina o que você não faz neste teste: {limite}'],
        ['Defina o pacote: {pacote}.',
         'Defina o seu preço. {preco}',
         'Escreva a lista do que o cliente precisa te mandar para você começar.'],
        ['Crie {amostras}.',
         'Junte as amostras num lugar fácil de mostrar: destaque do Instagram, álbum do WhatsApp ou uma pasta com link.'],
        ['Mande a mensagem pronta para {qtd_ofertas} pessoas ({publico}): "{mensagem}"',
         'Publique as amostras em {onde}.',
         'Responda todo mundo que perguntar, mesmo quem não fechar.'],
        ['Faça a primeira entrega. Se ainda não houver venda, faça uma pelo preço de amigo, em troca de um depoimento.',
         'Anote quanto tempo levou e o que o cliente achou.'],
    ]),
    'clientes_fixos': dict(nome='Clientes fixos por mês', etapas=[
        ['Veja 10 pessoas que já oferecem este serviço e anote o que entregam por mês e quanto cobram.',
         'Escolha por onde começar: {comecar}.',
         'Defina o que você não faz: {limite}'],
        ['Defina o pacote mensal: {pacote}.',
         'Defina o seu preço. {preco}',
         'Escreva um combinado simples: o que está incluído, horário de resposta, como e quando você recebe.'],
        ['Crie {amostras}.',
         'Prepare um resumo de uma página explicando o pacote, para mandar a quem se interessar.'],
        ['Mande a mensagem pronta para {qtd_ofertas} contatos ({publico}): "{mensagem}"',
         'Ofereça também em {onde}.',
         'Proponha um primeiro mês de teste, com combinado por escrito.'],
        ['Comece com o primeiro cliente, mesmo que seja em teste.',
         'No fim da primeira semana, pergunte ao cliente o que está bom e o que ajustar.',
         'Anote quantas horas por semana o cliente toma de verdade.'],
    ]),
    'produto_digital': dict(nome='Produto digital para vender', etapas=[
        ['Veja 10 produtos parecidos à venda e anote o formato, o preço e o que os compradores comentam.',
         'Escolha o tema do primeiro produto: {comecar}.',
         'Defina o que você não faz: {limite}'],
        ['Defina o produto mínimo: {pacote}.',
         'Defina o seu preço. {preco}',
         'Escolha onde vender: {onde}.'],
        ['Crie {amostras}.',
         'Peça para 3 conhecidos usarem e dizerem o que não ficou claro.'],
        ['Publique o produto e uma amostra gratuita em {onde}.',
         'Mande a mensagem pronta para {qtd_ofertas} pessoas ({publico}): "{mensagem}"',
         'Poste três vezes, de jeitos diferentes, mostrando o produto sendo usado.'],
        ['Registre quantas pessoas viram, perguntaram e compraram.',
         'Ajuste a descrição ou o preço com o que você ouviu.'],
    ]),
    'produto_fisico': dict(nome='Produto físico vendido online', etapas=[
        ['Veja 10 vendedores parecidos e anote preço, fotos e como entregam.',
         'Escolha por onde começar: {comecar}.',
         'Defina seu limite de gasto neste teste e o que você não faz: {limite}'],
        ['Defina o que vai vender primeiro: {pacote}.',
         'Defina o seu preço somando material ou custo, frete e seu tempo. {preco}',
         'Combine as formas de pagamento e de envio ou entrega.'],
        ['Prepare {amostras}.',
         'Tire boas fotos com luz natural e fundo limpo.'],
        ['Publique em {onde}.',
         'Mande a mensagem pronta para {qtd_ofertas} pessoas ({publico}): "{mensagem}"',
         'Responda rápido quem perguntar.'],
        ['Faça a primeira venda e a primeira entrega com capricho.',
         'Anote quanto você ganhou de verdade, tirando custos.'],
    ]),
    'comissao': dict(nome='Comissão ou afiliado', etapas=[
        ['Entenda exatamente como e quando você recebe, e desconfie de quem pede pagamento para você começar.',
         'Escolha por onde começar: {comecar}.',
         'Defina o que você não faz: {limite}'],
        ['Defina como vai trabalhar: {pacote}.',
         'Veja quanto se ganha por venda nas regras do programa ou da empresa, e calcule quantas vendas você precisa por mês.',
         'Combine por escrito as regras de comissão.'],
        ['Prepare {amostras}.'],
        ['Comece por {publico}: mande a mensagem pronta para {qtd_ofertas} pessoas: "{mensagem}"',
         'Divulgue também em {onde}.'],
        ['Registre quantas pessoas você abordou, quantas responderam e quantas compraram.',
         'Calcule quanto ganhou por hora de trabalho.'],
    ]),
    'ensino_consultoria': dict(nome='Ensino ou consultoria por videochamada', etapas=[
        ['Veja 10 pessoas que já oferecem isso e anote formato, duração e preço.',
         'Escolha por onde começar: {comecar}.',
         'Defina o que você não faz: {limite}'],
        ['Defina o formato: {pacote}.',
         'Defina o seu preço. {preco}',
         'Monte um roteiro simples do primeiro encontro.'],
        ['Faça {amostras}.',
         'Peça um depoimento curto para quem participou.'],
        ['Mande a mensagem pronta para {qtd_ofertas} pessoas ({publico}): "{mensagem}"',
         'Divulgue em {onde}.'],
        ['Faça o primeiro atendimento pago.',
         'Anote o que funcionou e o que mudaria no roteiro.'],
    ]),
    'presencial': dict(nome='Bônus presencial', etapas=[
        ['Veja 10 pessoas que já oferecem isso na sua região e anote o preço.',
         'Escolha por onde começar: {comecar}.',
         'Defina o que você não faz: {limite}'],
        ['Defina o serviço: {pacote}.',
         'Defina o seu preço, contando o deslocamento. {preco}',
         'Defina os bairros e horários em que você atende.'],
        ['Prepare {amostras}.'],
        ['Mande a mensagem pronta para {qtd_ofertas} pessoas ({publico}): "{mensagem}"',
         'Divulgue em {onde}.'],
        ['Faça o primeiro atendimento.',
         'Anote o tempo real, incluindo o deslocamento.'],
    ]),
}

# --------------------------------------------------------------- ficha por renda
# (por onde começar, amostras, pacote, público inicial, mensagem pronta)
def S(comecar, amostras, pacote, publico, mensagem):
    return dict(comecar=comecar, amostras=amostras, pacote=pacote, publico=publico, mensagem=mensagem)


FICHAS = {
    'RE004': S('um tipo de controle só, como encomendas, estoque ou mensalidades',
               '2 planilhas de exemplo com dados inventados, uma de encomendas e uma de controle de gastos',
               '1 planilha simples com até 3 abas, uma explicação em vídeo curto e 1 rodada de ajuste',
               'conhecidos que têm negócio pequeno', 'Estou montando planilhas simples para controlar encomendas, estoque ou gastos. Se você ainda anota tudo no caderno, me chama que te mostro um exemplo.'),
    'RE006': S('uma necessidade bem específica, como controle de gastos de confeiteira ou de manicure',
               'a planilha pronta com instruções de uso e 3 prints mostrando como fica',
               '1 planilha com instruções, vendida como arquivo para baixar',
               'pessoas do nicho que você escolheu', 'Criei uma planilha para quem é [nicho] controlar os gastos em 10 minutos por semana. Quer ver como ela funciona?'),
    'RE009': S('um destino que você conhece bem ou pesquisou muito',
               '2 roteiros de exemplo, de 3 dias, para destinos diferentes',
               'roteiro de até 5 dias com passeios, horários, deslocamentos e estimativa de custos, em PDF',
               'conhecidos que vão viajar nos próximos meses', 'Estou fazendo roteiros de viagem personalizados, dia a dia, com custos estimados. Se você tem viagem marcada, posso montar o seu.'),
    'RE010': S('um planner para uma rotina específica, como estudos para concurso ou cardápio da semana',
               'o planner pronto com 5 páginas e um vídeo curto mostrando o uso',
               'planner digital em PDF com páginas para preencher',
               'pessoas da rotina que você escolheu', 'Fiz um planner para quem [rotina] se organizar sem complicação. Quer ver as páginas?'),
    'RE012': S('um tipo de texto, como trabalhos escolares, posts ou textos de sites',
               '2 exemplos de antes e depois, com textos inventados ou com autorização',
               'revisão de até 5 páginas com correções marcadas, entregue em até 3 dias',
               'estudantes e pequenos negócios conhecidos', 'Estou fazendo revisão de textos: gramática, clareza e digitação. Se você tem um trabalho ou texto importante para entregar, posso revisar.'),
    'RE021': S('um tipo de apresentação, como trabalhos de faculdade ou propostas de pequenos negócios',
               '2 apresentações de exemplo, uma antes e uma depois de reformatadas',
               'até 15 slides reformatados com o conteúdo do cliente, com 1 rodada de ajuste',
               'estudantes e profissionais conhecidos', 'Estou deixando apresentações bonitas e organizadas. Você me manda o conteúdo e eu devolvo os slides prontos.'),
    'RE024': S('um tipo de evento, como aniversário infantil, chá de bebê ou casamento',
               '2 convites de exemplo com nomes inventados, no tema que você escolheu',
               '1 convite com até 2 rodadas de ajuste, entregue em até 3 dias',
               'conhecidos que têm filhos pequenos ou festas marcadas', 'Estou fazendo convites digitais personalizados. Se você tem festa chegando, me chama que te mostro os modelos.'),
    'RE025': S('um tipo de negócio, como confeitaria, salão ou loja de roupas',
               '2 logos de exemplo para negócios inventados, com cores e fontes',
               '2 opções de logo, 1 rodada de ajuste e os arquivos para usar no Instagram e no WhatsApp',
               'conhecidos que estão começando um negócio', 'Estou criando logos simples para quem está começando um negócio. Se o seu ainda não tem marca, posso fazer a sua.'),
    'RE028': S('um tipo de produto, como roupas, doces ou artesanato',
               '5 fotos de antes e depois de produtos seus ou de conhecidos',
               'até 20 fotos com fundo limpo e luz corrigida, entregues em até 3 dias',
               'pequenos vendedores de Instagram e marketplace', 'Estou deixando fotos de produtos com fundo branco e boa luz, prontas para vender. Quer ver um antes e depois?'),
    'RE029': S('um tipo de canal, como receitas, games ou educação',
               '3 capas de exemplo para vídeos inventados',
               'pacote de 4 capas por mês ou capa avulsa, com 1 rodada de ajuste',
               'criadores pequenos que você acompanha', 'Faço capas para vídeos do YouTube que chamam atenção na busca. Posso te mostrar como ficaria a capa do seu próximo vídeo?'),
    'RE030': S('um público, como primeiro emprego ou quem quer mudar de área',
               '2 currículos de exemplo com dados inventados',
               'currículo de 1 página reorganizado, com 1 rodada de ajuste, em PDF e Word',
               'conhecidos procurando emprego', 'Estou refazendo currículos para deixar claros e com cara profissional. Se você está procurando emprego, posso arrumar o seu.'),
    'RE031': S('um tipo de negócio, como lanchonete, confeitaria ou marmitaria',
               '2 cardápios de exemplo para negócios inventados',
               'cardápio de 1 a 2 páginas para WhatsApp e Instagram, com 1 rodada de ajuste',
               'negócios de comida do seu bairro', 'Estou fazendo cardápios digitais bonitos para mandar no WhatsApp. Se o seu cardápio ainda é foto de papel, posso montar um novo.'),
    'RE032': S('um tipo de cliente, como pequenos negócios ou criadores de conteúdo',
               '3 vídeos curtos de exemplo, editados a partir de gravações suas ou de bancos gratuitos',
               'até 4 vídeos de até 60 segundos com cortes, legendas e música, entregues em até 4 dias',
               'pequenos negócios e criadores conhecidos', 'Estou editando vídeos curtos para Reels e TikTok, com legenda e cortes. Você grava e eu deixo pronto para postar.'),
    'RE039': S('os problemas que você mais resolve, como celular lento, WhatsApp que não faz backup ou impressora',
               'uma lista dos problemas que você resolve e dos que não aceita, e 2 atendimentos de teste com conhecidos',
               'atendimento de até 1 hora por videochamada para resolver um problema',
               'conhecidos mais velhos ou que vivem pedindo ajuda com tecnologia', 'Estou ajudando por videochamada com problemas de celular, WhatsApp e computador. Se algo está travando aí, me chama.'),
    'RE056': S('um tipo de negócio, como salão, loja ou confeitaria',
               'um WhatsApp Business de exemplo configurado, com catálogo, mensagens automáticas e etiquetas, e prints',
               'configuração completa do WhatsApp Business do cliente em até 1 hora, por videochamada',
               'pequenos negócios que atendem pelo WhatsApp', 'Estou configurando WhatsApp Business: catálogo, mensagem de ausência e respostas rápidas. Seu atendimento fica mais organizado em uma tarde.'),
    'RE062': S('uma matéria ou habilidade e uma faixa de idade',
               '2 aulas de teste gratuitas para conhecidos',
               'aula de 1 hora por videochamada, avulsa ou em pacote de 4',
               'pais e estudantes conhecidos', 'Estou dando aulas particulares de [matéria] por videochamada. Se você ou seu filho precisa de reforço, posso ajudar.'),
    'RE067': S('um tipo de produto que você já usa, como cosméticos, utilidades ou comida',
               '3 vídeos de exemplo mostrando produtos que você já tem em casa',
               '1 vídeo de até 60 segundos mostrando o produto em uso, com 1 regravação',
               'marcas pequenas que você acompanha e plataformas de UGC', 'Gravo vídeos mostrando produtos em uso, do jeito que cliente de verdade mostra. Posso fazer um para a sua marca?'),
    'RE068': S('erros comuns, como fórmula quebrada, soma errada ou planilha lenta',
               '2 planilhas com erros que você corrigiu, com antes e depois',
               'correção de 1 planilha com explicação do que foi arrumado',
               'conhecidos e pequenos negócios que usam planilhas', 'Estou corrigindo planilhas com fórmulas erradas ou bagunçadas. Se a sua não fecha a conta, me manda que eu olho.'),
    'RE069': S('um marketplace, como Shopee ou Mercado Livre',
               '5 anúncios de exemplo bem cadastrados, com título, fotos e descrição',
               'cadastro de até 20 produtos com título, descrição e categoria corretos',
               'pequenos vendedores conhecidos', 'Estou cadastrando produtos na Shopee e no Mercado Livre, com título e descrição que ajudam a vender. Quer que eu cadastre os seus?'),
    'RE075': S('os problemas que você mais resolve, como computador lento, vírus ou impressora',
               'uma lista do que você resolve e do que não aceita, e 2 atendimentos de teste com vizinhos',
               'visita de até 1 hora e meia, com o problema resolvido ou o diagnóstico explicado',
               'vizinhos e grupos do bairro', 'Estou atendendo no bairro problemas de computador, internet e impressora. Se algo está dando dor de cabeça, me chama.'),
    'RE077': S('um tipo de negócio local, como salão, oficina ou restaurante',
               'um perfil de exemplo bem configurado (seu ou de um conhecido, com autorização) e prints',
               'cadastro ou revisão completa do perfil no Google, com fotos, horários e serviços',
               'negócios do bairro que não aparecem bem no Google Maps', 'Seu negócio aparece no Google Maps com fotos e horário certo? Estou configurando perfis no Google para negócios do bairro.'),
    'RE078': S('um tipo de trabalho, como TCC, artigo ou trabalho de disciplina',
               '1 trabalho de exemplo formatado, com antes e depois',
               'formatação de 1 trabalho de até 40 páginas nas normas ABNT',
               'estudantes conhecidos e grupos de faculdade', 'Estou formatando trabalhos nas normas ABNT: capa, sumário, citações e referências. Se você tem trabalho para entregar, posso deixar no padrão.'),
    'RE079': S('um público, como ENEM ou vestibular de uma faculdade específica',
               '2 redações corrigidas com comentários, de conhecidos ou temas antigos',
               'correção de 1 redação com nota estimada e comentários por competência',
               'estudantes e pais conhecidos', 'Estou corrigindo redações no padrão do ENEM, com comentários por competência. Quer mandar uma para eu corrigir?'),
    'RE082': S('um tipo de acervo, como fotos antigas de família ou documentos da casa',
               '1 álbum ou pasta de exemplo digitalizado e organizado',
               'digitalização e organização de até 200 fotos ou documentos, entregues em pastas na nuvem',
               'famílias conhecidas com caixas de fotos antigas', 'Estou digitalizando e organizando fotos antigas e documentos de família. Suas memórias ficam guardadas na nuvem, em pastas.'),
    'RE083': S('um par de idiomas e um tipo de texto',
               '2 trechos traduzidos de textos públicos, com o original ao lado',
               'tradução de até 5 páginas, com revisão, entregue em até 4 dias',
               'estudantes e pequenos negócios conhecidos', 'Estou traduzindo textos entre [idiomas]. Se você precisa de algo traduzido com cuidado, posso ajudar.'),
    'RE084': S('um tipo de material, como apostila de curso ou e-book curto',
               '1 e-book de exemplo de 10 páginas diagramado',
               'diagramação de até 30 páginas com capa, sumário e padrão visual',
               'professores e criadores de conteúdo conhecidos', 'Estou diagramando e-books e apostilas para deixar com cara profissional. Você me manda o texto e eu devolvo o material pronto.'),
    'RE085': S('um tipo de festa, como aniversários ou casamentos pequenos',
               'um checklist do dia da festa e 1 festa de conhecidos acompanhada de graça',
               'acompanhamento do dia da festa, de até 6 horas, com cronograma e contato com fornecedores',
               'conhecidos com festas marcadas e assessorias da região', 'Estou cuidando do dia de festas para os donos só aproveitarem: horários, fornecedores e imprevistos. Se você tem festa marcada, posso ajudar.'),
    'RE087': S('um tema de festa infantil que está em alta',
               '1 kit de exemplo com convite, tag e topo de bolo, com nome inventado',
               'kit com 4 peças personalizadas, com 1 rodada de ajuste, em arquivo para imprimir',
               'conhecidos com festas infantis marcadas', 'Estou fazendo kits de festa personalizados: convite, tags e topo de bolo com o nome da criança. Quer ver os temas?'),
    'RE088': S('um tipo de vídeo, como aniversário ou retrospectiva de casal',
               '1 vídeo de exemplo com fotos suas ou com autorização',
               'vídeo de até 3 minutos com fotos, música e textos, com 1 rodada de ajuste',
               'conhecidos com aniversários e datas especiais chegando', 'Estou montando vídeos de homenagem com fotos e música, para aniversário ou casamento. Quer fazer uma surpresa para alguém?'),
    'RE089': S('fotos de família antigas, rasgadas ou desbotadas',
               '3 fotos restauradas com antes e depois',
               'restauração de até 5 fotos, entregues em alta qualidade',
               'conhecidos e grupos de família', 'Estou recuperando fotos antigas: rasgadas, manchadas ou desbotadas. Tem alguma foto de família que você queria ver como nova?'),
    'RE090': S('um tipo de álbum, como primeiro ano do bebê ou viagem',
               '1 álbum de exemplo com 10 páginas, com fotos suas ou com autorização',
               'álbum digital de até 30 páginas com fotos organizadas e textos curtos',
               'mães, casais e famílias conhecidas', 'Estou montando álbuns digitais com as fotos que estão perdidas no celular. Quer transformar as suas em um álbum de verdade?'),
    'RE091': S('aparelhos que você conhece bem, como Android ou iPhone',
               'um passo a passo da transferência e 2 atendimentos de teste com conhecidos',
               'configuração do celular novo com transferência de contatos, fotos e WhatsApp',
               'conhecidos que acabaram de trocar de celular', 'Trocou de celular? Eu passo tudo para o novo: contatos, fotos e conversas do WhatsApp.'),
    'RE092': S('um tema de festa infantil que está em alta',
               '1 kit completo de exemplo para imprimir e 3 fotos dele montado',
               'kit imprimível com 8 a 10 peças, vendido como arquivo para baixar',
               'mães e grupos de festa', 'Criei um kit de festa [tema] pronto para imprimir em casa. Quer ver as peças?'),
    'RE093': S('um tipo de espaço, como guarda-roupa ou cozinha',
               'fotos de antes e depois de 2 espaços organizados (seus ou de conhecidos)',
               'organização de 1 cômodo em até 4 horas, com sugestão de itens para comprar',
               'vizinhos e conhecidos', 'Estou organizando guarda-roupas, cozinhas e despensas. Se tem um canto da casa que te tira do sério, posso ajudar.'),
    'RE094': S('mudanças pequenas, de apartamento ou casa de até 2 quartos',
               'um checklist de mudança e 1 mudança de conhecido acompanhada',
               'planejamento e organização da embalagem de uma mudança pequena',
               'conhecidos que vão se mudar', 'Estou organizando mudanças: lista do que levar, caixas etiquetadas e ordem de arrumação. Vai se mudar? Posso ajudar.'),
    'RE095': S('um tipo de evento, como festas infantis ou eventos de empresa',
               'um perfil curto com sua experiência e 2 indicações',
               'diária de recepção ou apoio, com horário e função combinados',
               'buffets, assessorias e conhecidos que organizam eventos', 'Estou disponível para trabalhar como recepção ou apoio em eventos, por diária. Se precisarem de alguém, me chamem.'),
    'RE096': S('um tipo de cliente, como profissional liberal ou pequeno negócio',
               'uma lista do que você faz (agenda, e-mails, planilhas, cobranças) e uma rotina semanal de exemplo',
               'até 5 horas por semana de tarefas combinadas, com relatório semanal curto',
               'profissionais liberais e pequenos negócios conhecidos', 'Estou trabalhando como assistente virtual: agenda, e-mails, planilhas e lembretes. Se a parte administrativa está te atrasando, posso assumir.'),
    'RE097': S('o que você tem parado em casa ou um tipo de peça, como roupa infantil',
               '10 peças bem fotografadas e com descrição',
               'primeiras 10 peças anunciadas com preço, medidas e fotos',
               'conhecidos e seguidores', 'Abri um brechó online com peças conservadas e preço justo. Quer ver as peças desta semana?'),
    'RE098': S('um marketplace e um tipo de produto',
               '2 anúncios de exemplo melhorados, com antes e depois',
               'revisão de até 10 anúncios com título, fotos, descrição e palavras de busca',
               'pequenos vendedores de marketplace', 'Estou melhorando anúncios de Shopee e Mercado Livre para aparecerem mais na busca. Quer que eu olhe os seus?'),
    'RE099': S('os consertos que você faz com segurança, como prateleiras, portas e sifões',
               'uma lista do que você faz e do que não faz (nada de elétrica ou gás) e 2 serviços para conhecidos',
               'visita para pequenos reparos, com orçamento antes',
               'vizinhos e grupos do bairro', 'Faço pequenos reparos em casa: prateleiras, portas, torneiras e sifões. Se tem algo esperando conserto, me chama.'),
    'RE100': S('móveis de caixa mais comuns, como guarda-roupa e rack',
               'fotos de 2 móveis montados e um kit básico de ferramentas',
               'montagem de 1 móvel com orçamento combinado antes',
               'vizinhos e grupos do bairro', 'Estou montando móveis de caixa com cuidado e no prazo. Comprou algo e não quer passar raiva montando? Me chama.'),
    'RE103': S('uma data comemorativa próxima, como Dia das Mães ou Natal',
               '2 cestas de exemplo montadas e bem fotografadas',
               '3 opções de cesta com preço fechado, por encomenda, com prazo de pedido',
               'conhecidos e colegas de trabalho', 'Estou montando cestas de presente por encomenda para [data]. Quer ver as opções e os preços?'),
    'RE104': S('os ajustes mais pedidos, como barra, bainha e cintura',
               'uma tabela de serviços com preço e 3 ajustes feitos para conhecidos',
               'ajustes simples com prazo de entrega combinado',
               'vizinhos e grupos do bairro', 'Estou fazendo ajustes de roupa: barra, bainha e cintura. Se tem roupa parada esperando conserto, me chama.'),
    'RE105': S('um condomínio ou espaço que você conhece',
               'um plano de feira com data, regras para expositores e custo da vaga',
               '1 feira ou bazar com até 10 expositores, com autorização do condomínio',
               'síndicos, vizinhos e pequenos vendedores', 'Estou organizando uma feira de pequenos negócios no condomínio. Quer expor seus produtos?'),
    'RE106': S('um buffet ou assessoria que já faz eventos',
               'um perfil curto com experiência em eventos e um checklist de equipe',
               'diária como líder de equipe contratada pelo buffet ou pela assessoria',
               'buffets e assessorias de eventos da região', 'Tenho experiência em eventos e estou disponível como líder de equipe por diária. Se precisarem, me chamem.'),
    'RE107': S('um tipo de evento online, como workshops ou aulas ao vivo',
               'um checklist de apoio à sessão (sala, chat, salas de grupo, problemas de acesso)',
               'apoio a 1 sessão online de até 3 horas',
               'professores, mentores e quem vende cursos ao vivo', 'Estou cuidando da sala em workshops e aulas online: entrada, chat e problemas de acesso. Assim você só se preocupa em ensinar.'),
    'RE108': S('um tipo de lançamento pequeno, como curso de um professor',
               'um cronograma de lançamento de exemplo com tarefas e prazos',
               'organização das tarefas de 1 lançamento, com acompanhamento semanal',
               'professores e especialistas que vendem cursos', 'Estou organizando lançamentos de cursos: cronograma, materiais e prazos. Se você vai lançar e está perdido, posso ajudar.'),
    'RE109': S('um tipo de cliente, como clínicas ou lojas de uma cidade',
               '1 lista de exemplo com 20 empresas e dados públicos de contato',
               'lista de 100 empresas no perfil pedido, com dados públicos verificados',
               'agências e prestadores de serviço', 'Monto listas de empresas no perfil que você procura, com contatos públicos verificados. Quer uma amostra?'),
    'RE101': S('um tipo de loja, como roupas ou cosméticos',
               'um roteiro de atendimento com respostas para as 10 perguntas mais comuns',
               'atendimento em horário fixo combinado, com relatório semanal',
               'lojas online pequenas que você conhece', 'Estou atendendo clientes de lojas online pelo WhatsApp em horário fixo. Se as mensagens estão acumulando, posso assumir.'),
    'RE102': S('um tipo de empresa, como agências ou prestadores de serviço',
               'um roteiro de abordagem e uma planilha de acompanhamento de contatos',
               'contatos com uma lista fornecida pelo cliente, com agendamento de reuniões',
               'pequenas empresas conhecidas', 'Estou fazendo contato com potenciais clientes e agendando reuniões para pequenas empresas. Se falta tempo para prospectar, posso ajudar.'),
    'RE071': S('um tipo de profissional, como manicure, fotógrafo ou professor',
               '1 página de exemplo para um profissional inventado',
               'página única com serviços, fotos e contato, com 1 rodada de ajuste',
               'autônomos conhecidos', 'Estou criando sites simples de uma página para autônomos mostrarem os serviços. Quer ter um link para mandar aos clientes?'),
    'RE057': S('uma tarefa repetida comum, como inscrições que viram planilha',
               '1 automação de exemplo funcionando, com um vídeo curto mostrando',
               'automação de 1 tarefa, com explicação de como funciona',
               'pequenos negócios e autônomos conhecidos', 'Estou automatizando tarefas repetidas, como inscrições que vão sozinhas para a planilha. Tem algo que você copia à mão todo dia?'),
    'RE011': S('um tipo de usuário, como freelancer ou estudante',
               'o modelo pronto no Notion, com instruções e um vídeo curto de uso',
               'modelo do Notion vendido como link para duplicar',
               'freelancers e estudantes que você acompanha', 'Criei um sistema no Notion para [público] organizar clientes e prazos. Quer ver como ele funciona?'),
    'RE072': S('um nicho, como lojas de roupa ou confeitarias',
               'um pacote de 10 modelos de posts editáveis e 3 prints',
               'pacote de 10 a 20 modelos editáveis no Canva, vendido como link',
               'pequenos negócios do nicho escolhido', 'Criei modelos de posts no Canva para [nicho]: é só trocar o texto e postar. Quer ver?'),
    'RE065': S('um assunto prático que você domina',
               'o sumário e as primeiras 5 páginas do e-book',
               'e-book de 15 a 30 páginas, vendido como arquivo para baixar',
               'pessoas interessadas no assunto', 'Escrevi um guia prático sobre [assunto]. Quer ver as primeiras páginas?'),
    'RE064': S('uma habilidade prática que você domina',
               'a primeira aula gravada e o roteiro das outras',
               'minicurso de 3 a 5 aulas curtas, vendido numa plataforma de cursos',
               'pessoas que já te pediram para ensinar', 'Gravei um minicurso de [assunto] para quem quer começar do zero. Quer ver a primeira aula?'),
    'RE086': S('um tipo de produto, como utilidades de cozinha ou organização',
               '10 posts de achadinhos com link de afiliado',
               '1 perfil ou grupo de ofertas com posts frequentes',
               'amigos e seguidores', 'Criei um perfil com achadinhos que eu testo e recomendo. Se você gosta de oferta boa, segue lá.'),
    'PG001': S('um tipo de negócio, como salão, confeitaria ou loja de roupas',
               'um calendário de posts de 1 mês para um negócio inventado e 4 posts prontos',
               '12 posts e 8 stories por mês, com calendário aprovado pelo cliente',
               'negócios do bairro e conhecidos', 'Estou cuidando do Instagram de pequenos negócios: posts e stories prontos, com calendário. Se você não tem tempo de postar, posso assumir.'),
    'PG002': S('um tipo de profissional, como manicure, esteticista ou professor particular',
               'um roteiro de respostas para marcar, confirmar e remarcar horários',
               'atendimento da agenda pelo WhatsApp em horário combinado, com resumo semanal',
               'autônomos conhecidos com agenda cheia', 'Estou cuidando da agenda de profissionais pelo WhatsApp: marco, confirmo e remarco horários. Assim você atende sem perder cliente.'),
    'PG003': S('um tipo de negócio ou profissional',
               '10 legendas de exemplo para posts de um negócio inventado',
               '12 legendas por mês no tom do cliente, entregues com antecedência',
               'pequenos negócios e quem faz social media', 'Estou escrevendo legendas para posts no tom de cada marca. Você faz a arte e eu escrevo o texto.'),
    'PG004': S('um tipo de grupo, como alunos de curso ou clientes de uma marca',
               'regras do grupo, mensagem de boas-vindas e um calendário de avisos de exemplo',
               'gestão de 1 grupo com respostas em horários combinados',
               'infoprodutores e marcas que têm grupos grandes', 'Estou cuidando de grupos de WhatsApp e Telegram: boas-vindas, avisos e respostas. Se o seu grupo está abandonado, posso assumir.'),
    'PG005': S('um tipo de áudio, como narração de vídeo ou mensagem de espera',
               '3 gravações de exemplo de 30 segundos com textos diferentes',
               'gravação de até 2 minutos de texto, com 1 regravação',
               'produtores de vídeo e plataformas de freelancer', 'Faço locução e narração para vídeos, anúncios e mensagens. Quer ouvir minha voz em um exemplo?'),
    'PG006': S('um tipo de curso, como cursos de beleza, culinária ou concursos',
               'um roteiro de respostas para as 15 dúvidas mais comuns de alunos',
               'suporte aos alunos em horário fixo, com resumo semanal para o professor',
               'infoprodutores que você acompanha', 'Estou fazendo suporte a alunos de cursos online pelo WhatsApp. Se as dúvidas estão tomando seu tempo, posso assumir.'),
    'PG007': S('um tipo de presente, como aniversário infantil ou datas comemorativas',
               '3 listas de sugestões de presentes por faixa de preço',
               'pesquisa e compra de 1 presente dentro do orçamento, com envio para o endereço',
               'conhecidos ocupados e empresas pequenas', 'Estou escolhendo e comprando presentes para quem não tem tempo, dentro do orçamento. Tem algum presente difícil para resolver?'),
    'PG008': S('um tipo de criador, como especialistas ou pequenos negócios',
               '5 roteiros de Reels de exemplo, com gancho, fala e chamada final',
               'pacote de 8 roteiros por mês ou roteiros avulsos',
               'criadores e pequenos negócios que você acompanha', 'Escrevo roteiros de Reels e TikTok com começo que prende e fala natural. Quer ver um roteiro para o seu perfil?'),
    'PG009': S('um imóvel de um conhecido, ou ajudando um anfitrião que já tem experiência',
               'um roteiro de mensagens para hóspedes e um checklist de limpeza e entrega de chaves',
               'gestão do anúncio, das reservas e das mensagens de 1 imóvel, com repasse combinado',
               'donos de imóveis de temporada conhecidos', 'Estou cuidando de anúncios no Airbnb: mensagens, reservas e agenda de limpeza. Se o seu imóvel dá trabalho demais, posso ajudar.'),
    'PG010': S('um público, como mulheres que voltaram a trabalhar ou quem quer gastar menos com roupas',
               '2 consultorias de teste com conhecidos, com fotos de looks montados',
               'consultoria com montagem de 10 looks com o que a pessoa já tem, por fotos e videochamada',
               'conhecidos e seguidores', 'Estou montando looks com as roupas que você já tem, por fotos e videochamada. Quer descobrir quantos looks tem parado no armário?'),
    'PG011': S('um tipo de peça que você já faz bem',
               '5 peças prontas e bem fotografadas',
               'as primeiras 5 peças à venda, com preço, medidas e prazo',
               'conhecidos e seguidores', 'Estou vendendo [peças] feitas à mão por mim. Quer ver as peças desta semana?'),
    'PG012': S('um tipo de produto, como cursos ou serviços que você já conhece',
               'um roteiro de conversa de venda com as 5 objeções mais comuns e as respostas',
               'atendimento dos interessados enviados pelo cliente, com fechamento pelo WhatsApp',
               'infoprodutores e empresas que buscam closer', 'Faço fechamento de vendas pelo WhatsApp com interessados que já chegaram até vocês. Tenho disponibilidade para começar.'),
    'PG013': S('um tipo de negócio, como salão ou loja de bairro',
               '1 perfil de exemplo reorganizado, com antes e depois',
               'revisão de bio, foto, capas de destaques e posts fixados, em até 3 dias',
               'negócios do bairro com perfil bagunçado', 'Estou reorganizando perfis do Instagram de negócios: bio, destaques e posts fixados. Quer ver como o seu ficaria?'),
    'PG014': S('um tipo de cliente, como famílias que viajam nas férias',
               '2 simulações de emissão com milhas, com o passo a passo',
               'consultoria de 1 hora por videochamada, com resumo do que fazer',
               'conhecidos que acumulam pontos e não usam', 'Estou ajudando a transformar pontos do cartão em passagens. Se você tem pontos parados, posso te mostrar como usar.'),
    'PG015': S('um tipo de loja ou curso',
               'mensagens de exemplo para carrinho abandonado, pós-compra e pedido de avaliação',
               'contato com clientes da lista da loja em horário fixo, com relatório semanal',
               'lojas online e infoprodutores conhecidos', 'Estou recuperando vendas pelo WhatsApp: chamo quem abandonou o carrinho e cuido do pós-venda. Quer testar na sua loja?'),
    'PG016': S('uma marca que você já usa e recomenda',
               'o catálogo da marca e 5 posts mostrando produtos de que você gosta',
               'primeiro pedido pequeno, com a margem calculada',
               'amigos, vizinhos e colegas', 'Comecei a revender [marca]. Se você usa, me pede pelo WhatsApp que eu entrego.'),
    'PG017': S('um tipo de canal, como aulas, receitas ou entrevistas',
               '2 vídeos de exemplo editados a partir de gravações livres',
               'edição de 2 vídeos por semana com cortes, legendas e capa',
               'criadores pequenos e professores', 'Estou editando vídeos para YouTube: cortes, legendas e capa. Você grava e eu deixo pronto para publicar.'),
    'PG018': S('um tipo de áudio, como entrevistas de pesquisa ou aulas',
               '2 transcrições de exemplo de áudios públicos de 10 minutos',
               'transcrição revisada, cobrada por minuto de áudio',
               'estudantes de pós-graduação e pesquisadores conhecidos', 'Estou transcrevendo entrevistas e aulas com revisão cuidadosa. Se você tem áudios para passar para texto, posso ajudar.'),
    'PG019': S('um tipo de vídeo, como aulas ou vídeos de YouTube',
               '2 vídeos de exemplo legendados',
               'legendagem de até 30 minutos de vídeo, em arquivo SRT ou embutida',
               'produtores de cursos e criadores', 'Estou legendando vídeos de aulas e canais, com o tempo certinho. Quer ver um exemplo?'),
    'PG020': S('um tipo de negócio local, como salão, clínica ou restaurante',
               '1 campanha de teste com verba baixa para um negócio seu ou de um conhecido',
               'criação e acompanhamento de 1 campanha por mês, com relatório simples',
               'negócios do bairro', 'Estou criando anúncios no Instagram para negócios do bairro, com verba baixa e relatório simples. Quer testar?'),
    'PG021': S('um tipo de negócio, como MEI de serviços',
               'uma planilha de controle de caixa de exemplo e um resumo mensal',
               'lançamentos semanais e resumo mensal do caixa',
               'MEIs e pequenos negócios conhecidos', 'Estou organizando as contas de pequenos negócios: o que entra, o que sai e quanto sobra. Se você não sabe se tem lucro, posso ajudar.'),
    'PG022': S('um tipo de podcast, como entrevistas ou aulas',
               '2 trechos de exemplo editados, com antes e depois',
               'edição de 1 episódio de até 1 hora, com limpeza de ruídos e cortes',
               'podcasters e professores', 'Estou editando podcasts: tiro ruído, corto erros e deixo o episódio pronto. Quer ouvir um antes e depois?'),
    'PG023': S('um público, como quem procura o primeiro emprego ou recolocação',
               '1 perfil de exemplo reescrito, com antes e depois',
               'reescrita de título, resumo e experiências, em até 3 dias',
               'conhecidos procurando emprego', 'Estou reescrevendo perfis do LinkedIn para aparecer para recrutadores. Quer que eu olhe o seu?'),
    'PG024': S('um tipo de documento, como livros antigos ou PDFs escaneados',
               '2 páginas de exemplo convertidas e revisadas',
               'digitação ou conversão de até 30 páginas, com revisão',
               'estudantes, escritórios e autores conhecidos', 'Estou digitando e convertendo PDFs escaneados para Word, com revisão. Tem algum documento que precisa virar texto editável?'),
    'PG025': S('um assunto que você conhece e um tipo de empresa',
               '2 artigos de exemplo de 800 palavras sobre o assunto escolhido',
               'artigo de 800 a 1.200 palavras com pesquisa, entregue em até 4 dias',
               'pequenas empresas e agências de conteúdo', 'Escrevo artigos para blogs e sites com pesquisa e linguagem clara. Quer ver um exemplo no seu assunto?'),
    'PG026': S('uma faixa de idade e um tema, como alfabetização ou datas comemorativas',
               'um kit de 10 atividades pronto e 3 fotos de páginas',
               'kit de 15 a 30 atividades em PDF, vendido como arquivo para baixar',
               'professores e mães conhecidos e grupos de educação', 'Criei um kit de atividades de [tema] prontas para imprimir. Quer ver algumas páginas?'),
    'PG027': S('um nível, como quem já estudou e trava para falar',
               '2 conversas de teste gratuitas com conhecidos',
               'aula de conversação de 45 minutos, avulsa ou em pacote de 4',
               'conhecidos que estudam o idioma', 'Estou dando aulas de conversação em [idioma] por videochamada, para quem trava na hora de falar. Quer praticar comigo?'),
}


def modelo_de(r):
    if r['modalidade'] == 'presencial':
        return 'presencial'
    if r['remuneracao'] == 'comissão':
        return 'comissao'
    if r['opportunity_id'] in ('RE062', 'PG027', 'PG010', 'PG014'):
        return 'ensino_consultoria'
    if r['formato'][0] == 'produto':
        return 'produto_fisico' if r['opportunity_id'] in ('RE097', 'PG011', 'PG016') else 'produto_digital'
    if r['formato'][0] == 'clientes fixos':
        return 'clientes_fixos'
    return 'servico_avulso'


def base_de_preco(ja_faz):
    """Roteiro para a própria pessoa definir o preço. Sem valores tirados da internet (decisão de 27/11/2026)."""
    pesquisa = ('Faça sua própria pesquisa: veja quanto 10 pessoas que oferecem isso cobram e anote o menor e o maior valor. '
                'Anote também quantas horas leva cada entrega, para conferir se o valor paga o seu tempo.')
    if ja_faz:
        base = ('Como você já fez isso por dinheiro, use o que você já cobra como base e compare com a sua pesquisa: '
                'se estiver bem abaixo, este é um bom momento para ajustar.')
    else:
        base = ('Como você está começando, uma boa base é um valor perto do menor que você encontrou, '
                'enquanto monta seu portfólio. Depois das primeiras entregas, reveja o preço.')
    return f'{pesquisa} {base}'


def _minuscula(s):
    return s[:1].lower() + s[1:] if s and not s[:2].isupper() else s


def montar_sprint(r, perfil=None):
    """Monta o plano de uma renda. `perfil`: respostas do diagnóstico (horas, aprender, a_vontade)."""
    perfil = perfil or {}
    f = FICHAS[r['opportunity_id']]
    poucas_horas = perfil.get('horas') == 'até 5'
    timida = 'oferecer' not in set(perfil.get('a_vontade', ['oferecer']))
    amostras = f['amostras']
    if poucas_horas:
        amostras = re.sub(r'\b(3|4|5)\b', '2', amostras, count=1)
    valores = dict(comecar=f['comecar'], amostras=amostras, pacote=f['pacote'], publico=f['publico'],
                   mensagem=f['mensagem'], onde=_minuscula(r['channels'].rstrip('.')),
                   limite=r['scope_limit'] or 'nada além do pacote combinado; pedido extra é orçado à parte.',
                   preco=base_de_preco(perfil.get('ja_faz', False)), qtd_ofertas=5 if poucas_horas else 10)
    modelo = MODELOS[modelo_de(r)]
    etapas = []
    for i, ((nome, dias), tarefas) in enumerate(zip(ETAPAS, modelo['etapas'])):
        lista = [t.format(**valores) for t in tarefas]
        if i == 0:
            for ferramenta in perfil.get('aprender', []):
                lista.insert(0, f'Aprenda o básico de: {ferramenta}. Um tutorial gratuito de 1 hora no YouTube basta para este teste.')
        if i == 3 and timida:
            lista.insert(0, 'Comece pelas pessoas que você já conhece: é mais fácil, e conhecidos indicam para outros.')
        etapas.append(dict(nome=nome, dias=dias, tarefas=lista))
    return dict(opportunity_id=r['opportunity_id'], titulo=r['title'], modelo=modelo['nome'], etapas=etapas,
                avaliacao=AVALIACAO, saidas=SAIDAS,
                medida_de_sucesso=('Amostras feitas, ofertas enviadas e respostas recebidas. '
                                   'A primeira venda é o objetivo, não a condição: sem venda, você sai com informação para ajustar.'))


def texto(sp):
    L = [f"## {sp['titulo']}", f"*Modelo: {sp['modelo']}*", '']
    for e in sp['etapas']:
        L.append(f"**{e['nome']} (dias {e['dias']})**")
        L += [f'- [ ] {t}' for t in e['tarefas']]
        L.append('')
    L.append('**No fim, responda:** ' + ' · '.join(sp['avaliacao']))
    L.append('')
    L.append('**Depois:** ' + ' · '.join(sp['saidas']))
    L.append('')
    L.append(f"*Como medir: {sp['medida_de_sucesso']}*")
    return '\n'.join(L)


def main():
    lib = json.load(open(os.path.join(AQUI, 'biblioteca_pago.json'), encoding='utf-8'))
    ids = {r['opportunity_id'] for r in lib}
    erros = [f'sem ficha: {i}' for i in ids - set(FICHAS)] + [f'ficha sobrando: {i}' for i in set(FICHAS) - ids]
    contagem = {}
    todos = {}
    for r in lib:
        if r['opportunity_id'] not in FICHAS:
            continue
        sp = montar_sprint(r)
        todos[r['opportunity_id']] = sp
        contagem[sp['modelo']] = contagem.get(sp['modelo'], 0) + 1
        for e in sp['etapas']:
            if not e['tarefas']:
                erros.append(f"{r['opportunity_id']}: etapa vazia")
            for t in e['tarefas']:
                if '{' in t or '}' in t:
                    erros.append(f"{r['opportunity_id']}: marcador sem valor")
        for campo, v in FICHAS[r['opportunity_id']].items():
            if not v.strip():
                erros.append(f"{r['opportunity_id']}: {campo} vazio")
    json.dump(todos, open(os.path.join(AQUI, 'sprints.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    exemplos = [
        ('Convites digitais — só celular, até 5 horas, prefere não oferecer para desconhecidos',
         'RE024', dict(horas='até 5', a_vontade=['mensagem'])),
        ('Redes sociais para pequenos negócios — precisa aprender Canva',
         'PG001', dict(horas='5 a 10', aprender=['Canva'], a_vontade=['mensagem', 'oferecer'])),
        ('Planilhas simples sob encomenda — computador, já fez por dinheiro',
         'RE004', dict(horas='5 a 10', a_vontade=['mensagem', 'oferecer'], ja_faz=True)),
    ]
    por_id = {r['opportunity_id']: r for r in lib}
    md = ['# Planos de 30 dias — exemplos montados para pessoas diferentes', '']
    for titulo, rid, perfil in exemplos:
        md += [f'> {titulo}', '', texto(montar_sprint(por_id[rid], perfil)), '', '---', '']
    open(os.path.join(AQUI, 'sprints_exemplos.md'), 'w', encoding='utf-8').write('\n'.join(md))

    print('Planos por modelo:', contagem)
    print('Total:', len(todos))
    print('ERROS:', erros or 'nenhum')
    if erros:
        sys.exit(1)


if __name__ == '__main__':
    main()
