import json,sys
d=json.load(open('../fichas.json')); F=d['fichas']; NA="Não se aplica"
def preco(f):
    if f['preco'].startswith('a pesquisar') and f['conf']!='baixa': return 'Faça a pesquisa da etapa 1 (sem preço publicado)'
    if f['conf']=='baixa':
        est=f['preco'].replace('a pesquisar (','').rstrip(')')
        return f'Faça a pesquisa da etapa 1 (estimativa interna, não aparece: {est})'
    return f['preco']
def curto_preco(f):
    if f['conf']=='baixa' or f['preco'].startswith('a pesquisar'): return 'faça a pesquisa da etapa 1'
    return f['preco'].split(' (')[0]
vistos=set(); out=[]
for i,p in enumerate(d['profissoes'],1):
    L=[f"### {i}. {p['par']}: {p['profissao']}",""]
    cam=p['caminho']
    L.append("Caminho: "+" → ".join(F[x]['t'] for x in cam)+".")
    L.append("")
    for j,fid in enumerate(cam):
        f=F[fid]
        if fid in vistos:
            L.append(f"**{f['t']}:** já descrita em {f['caminhos'][0]['profissao']}."); L.append(""); continue
        vistos.add(fid)
        papel=[c['papel'] for c in f['caminhos'] if c['par']==p['par']][0]
        tag=f" ({papel})" if papel else ""
        nova=" Renda nova." if f['nova'] else ""
        ex=" Ficha de exemplo já aprovada." if f['exemplo_ficha'] else ""
        L.append(f"#### {f['t']}{tag}")
        L.append("")
        L.append(("**Nunca como renda principal.** " if not f.get("principal",True) else "")+f"Modelo de plano: {dict(servico_avulso='serviço avulso',clientes_fixos='clientes fixos por mês',produto_digital='produto pronto',comissao='comissão ou afiliado',ensino_consultoria='ensino ou consultoria por videochamada',plataforma='plataforma, sem mensagens nem prospecção')[f['modelo']]}.{nova}{ex}")
        L.append("")
        rows=[("O que é entregue",f['entrega']),("Pedido típico",f['pedido']),("O que não entra",f['nao'][0].upper()+f['nao'][1:]),
              ("Para quem",f['para']),("Onde oferecer",f['onde']),("Preço de iniciante",preco(f)),
              ("Só celular · força (interna)",f"{f['cel']} · {f['forca']}"),("Pacote",f['pacote'][0].upper()+f['pacote'][1:]),
              ("Pacote menor",f['menor'][0].upper()+f['menor'][1:])]
        if f['prazo']!=NA: rows.append(("Prazo · ajustes incluídos",f"{f['prazo']} · {f['ajustes']}"))
        if f['manda']!=NA: rows.append(("O que o cliente manda",f['manda']))
        rows+= [("Amostras",f['amostras'][0].upper()+f['amostras'][1:]),("Por onde começar",f['comecar'][0].upper()+f['comecar'][1:]),
              ("Ferramenta para aprender",f['ferr']),("Como a IA ajuda",f['ia'])]
        prox=cam[j+1:]
        if prox: rows.append(("Próximos passos do caminho","; ".join(f"{F[x]['t']} ({curto_preco(F[x])})" for x in prox)))
        if f['obs']: rows.append(("Observação",f['obs']))
        rows=[r for r in rows if not r[1].startswith(NA) or r[0]=="Pacote menor"]
        L.append("| Campo | Conteúdo |"); L.append("| --- | --- |")
        for a,b in rows: L.append(f"| {a} | {b.replace('|','/')} |")
        L.append("")
        if f['msg']: L.append(f"Mensagem 1: “{f['msg']}”"); L.append("")
    out.append("\n".join(L).strip())
for i,s in enumerate(out,1): open(f'md/p{i:02d}.md','w').write(s)
SP=[f for f in F.values() if f.get('perfil')]
L=[]
for f in SP:
    L.append(f"### {f['t']} ({f['perfil']})"); L.append("")
    nova=" Renda nova." if f['nova'] else ""
    L.append(("**Nunca como renda principal.** " if not f.get("principal",True) else "")+f"Modelo de plano: {dict(servico_avulso='serviço avulso',clientes_fixos='clientes fixos por mês',produto_digital='produto pronto',comissao='comissão ou afiliado',ensino_consultoria='ensino ou consultoria por videochamada',plataforma='plataforma, sem mensagens nem prospecção')[f['modelo']]}.{nova}"); L.append("")
    rows=[("O que é entregue",f['entrega']),("Pedido típico",f['pedido']),("O que não entra",f['nao'][0].upper()+f['nao'][1:]),
          ("Para quem",f['para']),("Onde oferecer",f['onde']),("Preço de iniciante",preco(f)),
          ("Só celular · força (proposta)",f"{f['cel']} · {f['forca']}"),("Pacote",f['pacote'][0].upper()+f['pacote'][1:]),
          ("Pacote menor",f['menor'][0].upper()+f['menor'][1:])]
    if f['prazo']!=NA: rows.append(("Prazo · ajustes incluídos",f"{f['prazo']} · {f['ajustes']}"))
    if f['manda']!=NA: rows.append(("O que o cliente manda",f['manda']))
    rows+=[("Amostras",f['amostras'][0].upper()+f['amostras'][1:]),("Por onde começar",f['comecar'][0].upper()+f['comecar'][1:]),("Ferramenta para aprender",f['ferr']),("Como a IA ajuda",f['ia'])]
    if f['obs']: rows.append(("Observação",f['obs']))
    L.append("| Campo | Conteúdo |"); L.append("| --- | --- |")
    for a,b in rows: L.append(f"| {a} | {b.replace('|','/')} |")
    L.append("")
    if f['msg']: L.append(f"Mensagem 1: “{f['msg']}”"); L.append("")
open('md/segundo.md','w').write("\n".join(L).strip())
print([len(s) for s in out], sum(len(s) for s in out))
