/**
 * Estrutura do banco para o resultado E1: só acréscimos.
 *
 * Roda sozinho quando o servidor sobe, como o resto da preparação. Nunca
 * apaga, renomeia nem altera uma coluna ou tabela que já existe: só cria o
 * que falta. Por isso a versão anterior do código continua funcionando contra
 * um banco que já passou por aqui (ela ignora as colunas novas).
 *
 * Confere cada coluna no information_schema antes de criar, em vez de usar
 * "ADD COLUMN IF NOT EXISTS", que o MySQL não aceita (só o MariaDB).
 */

/** Colunas acrescentadas em quiz_results, na ordem em que são criadas. */
const COLUNAS_RESULTADO = [
  ['result_version', 'VARCHAR(32) NULL'],
  ['content_version', 'VARCHAR(32) NULL'],
  ['selection_version', 'VARCHAR(32) NULL'],
  ['result_snapshot', 'LONGTEXT NULL'],
  ['snapshot_at', 'DATETIME(3) NULL'],
]

async function colunaExiste(db, tabela, coluna) {
  const linhas = await db.$queryRawUnsafe(
    'SELECT COUNT(*) AS n FROM information_schema.COLUMNS ' +
      'WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    tabela,
    coluna,
  )
  return Number(linhas[0].n) > 0
}

async function indiceExiste(db, tabela, indice) {
  const linhas = await db.$queryRawUnsafe(
    'SELECT COUNT(*) AS n FROM information_schema.STATISTICS ' +
      'WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?',
    tabela,
    indice,
  )
  return Number(linhas[0].n) > 0
}

/**
 * Cria o que falta. Devolve a lista do que criou (vazia quando já estava tudo
 * no lugar), para o log dizer exatamente o que mudou no banco.
 */
export async function garantirEstruturaE1(db, log = console.log) {
  const criado = []

  for (const [coluna, tipo] of COLUNAS_RESULTADO) {
    if (!(await colunaExiste(db, 'quiz_results', coluna))) {
      await db.$executeRawUnsafe(`ALTER TABLE quiz_results ADD COLUMN ${coluna} ${tipo}`)
      criado.push(`quiz_results.${coluna}`)
    }
  }

  if (!(await indiceExiste(db, 'quiz_results', 'quiz_results_result_version_idx'))) {
    await db.$executeRawUnsafe(
      'CREATE INDEX quiz_results_result_version_idx ON quiz_results (result_version)',
    )
    criado.push('índice quiz_results.result_version')
  }

  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS map_interest (
      id VARCHAR(191) NOT NULL,
      email VARCHAR(190) NOT NULL,
      first_name VARCHAR(120) NULL,
      lead_id VARCHAR(191) NULL,
      quiz_result_id VARCHAR(191) NULL,
      source VARCHAR(32) NOT NULL DEFAULT 'result_page',
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL,
      UNIQUE INDEX map_interest_email_key (email),
      PRIMARY KEY (id)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `)

  // Link pessoal de cada resultado (09/12/2026): permanente, com o primeiro nome.
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS result_shares (
      code VARCHAR(64) NOT NULL,
      quiz_result_id VARCHAR(191) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      UNIQUE INDEX result_shares_result_key (quiz_result_id),
      PRIMARY KEY (code)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `)

  if (criado.length) log(`estrutura E1 acrescentada: ${criado.join(', ')}.`)
  return criado
}
