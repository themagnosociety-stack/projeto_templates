#!/usr/bin/env bash
# Prova de atualização, num MariaDB/MySQL local (nunca em produção):
#   1. a versão que está no ar cria resultados num banco vazio;
#   2. a versão nova sobe no MESMO banco: os resultados antigos têm de reabrir iguais;
#   3. o código volta para a versão do ar (rollback nível 2) no mesmo banco.
#
# Uso: ESTAVEL=<checkout da versão no ar, com node_modules próprio> \
#      OPCOES=<tsv question_id, option_id, profile_code> SAIDA=<pasta> \
#      M="mysql -uroot -h127.0.0.1 -P3307 --protocol=TCP" bash scripts/e1/prova-atualizacao.sh
# O usuário hm/teste precisa ter acesso ao banco hm_upgrade.
set -uo pipefail
OLD=${ESTAVEL:?informe ESTAVEL}
NEW=$(cd "$(dirname "$0")/../.." && pwd)
M=${M:-"mysql -uroot -h127.0.0.1 -P3307 --protocol=TCP"}
D=${SAIDA:?informe SAIDA}; rm -rf $D; mkdir -p $D/antes $D/depois $D/volta
$M -e "DROP DATABASE IF EXISTS hm_upgrade; CREATE DATABASE hm_upgrade CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
export DATABASE_URL=mysql://hm:teste@127.0.0.1:3307/hm_upgrade NODE_ENV=development
sobe() { (cd $1 && PORT=$2 node src/server.mjs > $D/server-$2.log 2>&1 &); for i in $(seq 1 40); do curl -s localhost:$2/api/health | grep -q '"ok":true' && return; sleep 1; done; echo "não subiu $2"; }
para() { pkill -f "node src/server.mjs" ; sleep 1; }
OPC=${OPCOES:?informe OPCOES}
quiz() { # $1 porta $2 perfis (ex: EST,CRI) $3 email
  local tok; tok=$(curl -s -XPOST localhost:$1/api/quiz/session -H 'content-type: application/json' -d "{\"firstName\":\"Pessoa\",\"email\":\"$3\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).session_token')
  node -e '
    const [opc, perfis] = process.argv.slice(1); const p = perfis.split(",")
    const l = require("fs").readFileSync(opc, "utf8").trim().split("\n").map(x => x.split("\t")); const q = {}
    for (const [a,b,c] of l) (q[a] ??= []).push([b,c])
    for (const [k, ops] of Object.entries(q)) { const o = p.map(x => ops.find(y => y[1] === x)).find(Boolean) || ops[0]; console.log(k + " " + o[0]) }' $OPC "$2" |
  while read -r qid oid; do curl -s -XPOST localhost:$1/api/quiz/answer -H 'content-type: application/json' -d "{\"session_token\":\"$tok\",\"question_id\":\"$qid\",\"selected_option_id\":\"$oid\"}" >/dev/null; done
  curl -s -XPOST localhost:$1/api/quiz/finalize -H 'content-type: application/json' -d "{\"session_token\":\"$tok\"}" >/dev/null
  echo $tok
}
para
echo "== 1. versão que está no ar (6d3baf4): cria resultados"
sobe $OLD 3410
for par in EST,CRI CRI,EST REA,CMD CMD,PIO PIO,SOL SOL,COM COM,REA EST,SOL PIO,CRI SOL,PIO; do
  t=$(quiz 3410 $par "antes-${par/,/-}@exemplo.invalid"); echo "$par $t" >> $D/tokens.txt
  curl -s "localhost:3410/api/quiz/result?token=$t" > $D/antes/${par/,/-}.json
done
$M hm_upgrade -N -e "SELECT COUNT(*) FROM quiz_results" | sed 's/^/   resultados gravados pela versão no ar: /'
para
echo "== 2. versão nova sobe no MESMO banco"
sobe $NEW 3411; sleep 3
grep -E "estrutura E1|protegidos|problema" $D/server-3411.log | sed 's/^/   log: /'
iguais=0; difs=0
while read -r par t; do
  curl -s "localhost:3411/api/quiz/result?token=$t" > $D/depois/${par/,/-}.json
  if node -e 'const [a,b]=process.argv.slice(1).map(f=>JSON.parse(require("fs").readFileSync(f)));delete b.layout;process.exit(require("node:util").isDeepStrictEqual(a,b)?0:1)' $D/antes/${par/,/-}.json $D/depois/${par/,/-}.json
  then iguais=$((iguais+1)); else difs=$((difs+1)); echo "   DIFERENTE: $par"; fi
done < $D/tokens.txt
echo "   resultados antigos reabertos com texto idêntico: $iguais (diferentes: $difs)"
$M hm_upgrade -N -e "SELECT result_version, COUNT(*) FROM quiz_results GROUP BY result_version" | sed 's/^/   no banco: /'
tn=$(quiz 3411 EST,CRI "depois@exemplo.invalid")
curl -s "localhost:3411/api/quiz/result?token=$tn" | node -pe 'const r=JSON.parse(require("fs").readFileSync(0)); "   resultado novo: layout="+r.layout+", "+r.income.title' 
para
echo "== 3. volta do código para a versão no ar (rollback nível 2), mesmo banco"
sobe $OLD 3412
ok=0; while read -r par t; do curl -s "localhost:3412/api/quiz/result?token=$t" > $D/volta/${par/,/-}.json; cmp -s $D/antes/${par/,/-}.json $D/volta/${par/,/-}.json && ok=$((ok+1)); done < $D/tokens.txt
echo "   resultados antigos abertos pela versão antiga, idênticos: $ok de $(wc -l < $D/tokens.txt)"
echo "   resultado NOVO aberto pela versão antiga: HTTP $(curl -s -o /dev/null -w '%{http_code}' "localhost:3412/api/quiz/result?token=$tn")"
tv=$(quiz 3412 SOL,COM "volta@exemplo.invalid"); echo "   quiz novo na versão antiga: $(curl -s "localhost:3412/api/quiz/result?token=$tv" | node -pe 'JSON.parse(require("fs").readFileSync(0)).status')"
para
