# Como colocar no ar — Hostinger Cloud Professional

São 3 etapas. Nenhuma exige linha de comando nem phpMyAdmin.

O sistema monta o banco sozinho na primeira vez que iniciar.

Se travar em alguma etapa, me diga em qual e o que apareceu na tela.

---

## 1. Criar um banco vazio

**hPanel → Bancos de Dados → MySQL**

Crie um banco novo. A Hostinger gera nomes com prefixo, algo assim:

| Campo | Exemplo |
|---|---|
| Nome do banco | `u123456789_habilidade` |
| Usuário | `u123456789_hm` |
| Senha | a que você escolher |
| Servidor | `localhost` |

**Anote os quatro.** Não precisa fazer mais nada aqui — o banco fica vazio
mesmo. As tabelas e o conteúdo entram sozinhos na etapa 3.

> Guarde a senha num lugar seguro. A Hostinger não mostra de novo.
>
> **Dica:** use senha só com letras e números. Caracteres como `@`, `:`, `/`
> e `#` precisam de conversão especial no endereço de conexão e costumam
> causar erro.

---

## 2. Preparar a configuração

Na pasta do projeto, copie o arquivo `.env.example` e renomeie a cópia para
`.env`.

Abra e preencha a primeira linha com os dados da etapa 1:

```
DATABASE_URL="mysql://u123456789_hm:SUA_SENHA@localhost:3306/u123456789_habilidade"
```

O formato é: `mysql://usuário:senha@servidor:3306/nome_do_banco`

Preencha também o endereço do site:

```
SITE_URL="https://seudominio.com.br"
PORT=3000
```

As chaves de e-mail podem ficar vazias — o quiz funciona sem elas.

---

## 3. Subir a aplicação

**hPanel → Node.js** (ou **Aplicações**)

Crie uma aplicação nova:

| Campo | O que colocar |
|---|---|
| Versão do Node | **20** ou superior |
| Pasta da aplicação | onde você vai enviar os arquivos |
| Arquivo de início | `src/server.mjs` |
| Domínio | o seu |

Envie o ZIP pelo **Gerenciador de Arquivos** e descompacte na pasta escolhida.
Não esqueça de colocar o `.env` que você preparou na etapa 2.

Clique em **NPM Install** e depois em **Iniciar**.

> O ZIP não inclui a pasta `node_modules` de propósito. A Hostinger instala as
> dependências sozinha no NPM Install. É mais rápido do que enviar tudo.

---

## Pronto. Como conferir

Abra no navegador:

```
https://seudominio.com.br/api/health
```

Deve aparecer:

```json
{"ok":true,"quiz_version":"HM_QUIZ_V2_21_PILOT","profiles":7}
```

Se `profiles` vier **7**, o banco se montou sozinho e está tudo certo.
Abra o domínio direto e faça o quiz.

**Na primeira vez, a aplicação demora uns 30 segundos para responder.** É o
tempo de criar as tabelas e carregar os 642 registros. Nas vezes seguintes
inicia na hora, porque ele detecta que já está tudo no lugar.

Nos logs da primeira execução você vê:

```
primeira execução: banco vazio detectado.
criando 27 estruturas no banco…
tabelas criadas.
conteúdo carregado: 642 registros.
banco pronto.
Habilidade Monetizada rodando em http://localhost:3000
```

---

## Se der errado

### A página não abre / erro 503

A aplicação não iniciou. Veja os logs no painel. As causas mais comuns:

- **`Não foi possível preparar o banco de dados`** → a linha `DATABASE_URL`
  está errada. Confira usuário, senha e nome do banco, incluindo o prefixo
  `u123456789_`. A mensagem de erro mostra o formato esperado.
- **`Cannot find module`** → o NPM Install não rodou. Clique nele de novo.

### `PrismaClient did not initialize yet`

A instalação não gerou o cliente do banco. No painel, rode:

```
npm run db:generate
```

Se o painel não permitir rodar comandos, me avise — existe um caminho
alternativo que dispensa essa etapa.

### `/api/health` responde, mas `profiles` vem 0

O conteúdo não carregou. Reinicie a aplicação: ele tenta de novo sozinho.
Persistindo, rode `npm run seed` pelo painel.

### Acentos aparecem quebrados (Ã©, Ã£)

O banco não está em `utf8mb4`. No phpMyAdmin, aba **Operações** do banco,
mude o **Agrupamento** para `utf8mb4_unicode_ci`, apague as tabelas e
reinicie a aplicação para ela recriar tudo.

---

## Depois que estiver no ar

### Ver os dados

**hPanel → phpMyAdmin.** Tabelas úteis:

| Tabela | O que tem |
|---|---|
| `leads` | quem se identificou |
| `quiz_sessions` | cada tentativa, com origem da campanha (UTM) |
| `quiz_results` | resultados calculados |
| `quiz_answers` | resposta a resposta |

Para exportar para Excel: selecione a tabela → aba **Exportar** → formato CSV.

### Trocar um texto do quiz

O conteúdo vem dos documentos em `docs/final/`. O caminho certo é:

1. editar o documento correspondente
2. rodar `npm run seed:extract` (converte para dados)
3. rodar `npm run seed:validate` (confere a integridade)
4. rodar `npm run seed` (atualiza o banco)

Depois é só publicar a versão nova: ao iniciar, a aplicação percebe que os
documentos mudaram e atualiza o banco sozinha. No log aparece:

```
os documentos oficiais mudaram: atualizando o conteúdo…
conteúdo carregado: 642 registros.
banco pronto.
```

Resultados já gerados não mudam: cada um guarda a seleção que recebeu
(§30). A atualização vale para quem fizer o quiz daqui em diante.

Se preferir, edite direto pelo phpMyAdmin — mas reflita a mesma mudança no
documento, senão a próxima atualização desfaz sua edição.

### Ajustar o visual

- **Cores e espaçamentos:** `public/css/styles.css`, bloco `:root` do topo.
  Toda cor do site está lá, num lugar só.
- **Textos das telas:** `public/index.html`
- **Comportamento:** `public/js/app.js`

Não existe etapa de compilação: salvou, recarregou, mudou.

### Atualizar depois

Envie os arquivos novos pelo Gerenciador de Arquivos, substituindo os antigos,
e clique em **Reiniciar**. O `.env` e o banco não são afetados.

**Guarde os ZIPs antigos numa pasta.** Se uma versão nova der problema, você
volta subindo a anterior.

---

## Ligar o envio do resultado por e-mail

O código já está pronto e fica desligado enquanto a chave estiver vazia. Para
ligar, preencha três variáveis no painel e reinicie:

| Nome | Valor |
|---|---|
| `RESEND_API_KEY` | a chave que o Resend gera em API Keys |
| `EMAIL_FROM_ADDRESS` | `acesso@mail.seudominio.com` |
| `SITE_URL` | `https://seudominio.com` |

O domínio do remetente precisa estar verificado no Resend, senão ele recusa o
envio. `SITE_URL` é o endereço que vai no link — sem barra no final.

Para conferir se funcionou, faça o quiz com um e-mail seu. Depois, no
phpMyAdmin, abra a tabela `communication_logs`:

| Coluna | O que olhar |
|---|---|
| `status` | `sent` deu certo, `failed` não |
| `error_message` | quando falha, diz o motivo |
| `sent_at` | quando saiu |

O e-mail leva um resumo e um link que abre o resultado completo por 90 dias.
Ninguém recebe duas vezes pela mesma tentativa, mesmo recarregando a página.

Se o Resend estiver fora do ar, a pessoa vê o resultado na tela normalmente e
a falha fica registrada — o quiz não para por causa do e-mail.

---

## O que ainda não existe

Para não haver surpresa:

- login com senha
- painel administrativo próprio (por ora, phpMyAdmin)
- o Mapa de Habilidades Monetizáveis (o botão está lá, sem destino)

---

## Resultado gratuito novo (E1)

**O que muda ao publicar esta versão:**

- **No banco:** ao subir, o servidor acrescenta 5 colunas em `quiz_results` e cria a tabela `map_interest`. Não apaga, renomeia nem altera nada que já existe.
- **Resultados antigos:** em seguida, o servidor grava em cada resultado antigo uma cópia fixa do texto que a pessoa viu (snapshot). Isso protege o link do e-mail contra qualquer mudança futura no conteúdo.
  - Os três textos com defeito de importação aparecem corrigidos.
  - O texto original de cada um fica guardado no próprio snapshot.
- **Quem termina o quiz a partir daí** recebe o resultado novo. O conteúdo dele fica em `src/data/e1/HM_CONTENT_E1_V3/` e não pode ser editado: o servidor confere a impressão digital de cada arquivo.

**Para voltar ao resultado antigo sem mexer no código:**
1. No painel, crie a variável `RESULT_VERSION` com o valor `HM_FREE_LEGACY_V1`.
2. Reinicie a aplicação.

Resultados já gravados não mudam em nenhum dos dois sentidos.

**Conferência depois de publicar:**
- `/api/health` responde `"ok":true`.
- `/api/quiz/config` responde `{"layout":"e1"}`.
- Um link de resultado antigo, de um e-mail, abre o mesmo texto de antes.
